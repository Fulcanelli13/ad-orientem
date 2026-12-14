#!/usr/bin/env node
/**
 * Deterministic Wikimedia Commons open-license photo verification & intake harvester
 * for priority uncovered DIOCESAN_PHOTO TLM venues.
 *
 * Respects all publication gates: NEVER writes to approved-venue-media.v1.json.
 * Writes verified candidate metadata, original SHA-1/SHA-256, dimensions, and
 * CC/CC0 licensing into a staged research intake manifest pending human visual sign-off.
 */
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT_PATH = path.join(ROOT, "data/directory/research/tlm-commons-photo-intake-20261207.v1.json");
const UA = "AdOrientem-TLM-Atlas-PhotoVerifier/1.0 (https://github.com/Fulcanelli13/ad-orientem)";

const LICENSE_MAP = Object.freeze({
  CC0: "CC0-1.0",
  CC010: "CC0-1.0",
  CCBY20: "CC-BY-2.0",
  CCBY25: "CC-BY-2.5",
  CCBY30: "CC-BY-3.0",
  CCBY40: "CC-BY-4.0",
  CCBYSA20: "CC-BY-SA-2.0",
  CCBYSA25: "CC-BY-SA-2.5",
  CCBYSA30: "CC-BY-SA-3.0",
  CCBYSA40: "CC-BY-SA-4.0",
});

const CANONICAL_LICENSE_URLS = Object.freeze({
  "PUBLIC_DOMAIN": "https://creativecommons.org/publicdomain/mark/1.0/",
  "CC0-1.0": "https://creativecommons.org/publicdomain/zero/1.0/",
  "CC-BY-2.0": "https://creativecommons.org/licenses/by/2.0/",
  "CC-BY-2.5": "https://creativecommons.org/licenses/by/2.5/",
  "CC-BY-3.0": "https://creativecommons.org/licenses/by/3.0/",
  "CC-BY-4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC-BY-SA-2.0": "https://creativecommons.org/licenses/by-sa/2.0/",
  "CC-BY-SA-2.5": "https://creativecommons.org/licenses/by-sa/2.5/",
  "CC-BY-SA-3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC-BY-SA-4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
});

const MIN_EDGE = 640;
const MAX_ORIGINAL_BYTES = 16_000_000;
const MAX_IMAGE_PIXELS = 40_000_000;
const DOWNLOAD_LIMIT = Number(process.env.AO_PHOTO_HARVEST_LIMIT ?? 60);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function cleanHtmlText(val) {
  return String(val ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeLicense(info) {
  const md = info?.extmetadata ?? {};
  const shortRaw = cleanHtmlText(md.LicenseShortName?.value);
  const urlRaw = cleanHtmlText(md.LicenseUrl?.value);
  const key = shortRaw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  let license = LICENSE_MAP[key] ?? null;

  if (!license && (key === "PDM10" || key === "PUBLICDOMAIN")) {
    try {
      const parsed = new URL(urlRaw);
      if (parsed.hostname === "creativecommons.org" && parsed.pathname.startsWith("/publicdomain/mark/1.0")) {
        license = "PUBLIC_DOMAIN";
      }
    } catch {
      // ignore invalid URL
    }
  }
  if (!license) {
    return { ok: false, reason: `UNSUPPORTED_LICENSE:${shortRaw || "NONE"}` };
  }
  const canonicalUrl = CANONICAL_LICENSE_URLS[license];
  let parsedSourceUrl;
  try {
    parsedSourceUrl = new URL(urlRaw);
  } catch {
    return { ok: false, reason: `INVALID_LICENSE_URL:${urlRaw}` };
  }
  const expectedPath = new URL(canonicalUrl).pathname.replace(/\/+$/, "");
  const gotPath = parsedSourceUrl.pathname.replace(/\/+$/, "");
  if (
    parsedSourceUrl.hostname !== "creativecommons.org" ||
    (gotPath !== expectedPath && !gotPath.startsWith(expectedPath + "/deed"))
  ) {
    return { ok: false, reason: `LICENSE_URL_MISMATCH:${urlRaw}` };
  }
  return { ok: true, license, license_url: canonicalUrl, commons_license_short: shortRaw, commons_license_url_raw: urlRaw };
}

function normalizeCredit(info) {
  const md = info?.extmetadata ?? {};
  let artist = cleanHtmlText(md.Artist?.value);
  if (!artist || artist.length > 300) {
    return { ok: false, reason: "MISSING_OR_OVERSIZED_CREDIT" };
  }
  if (/^(own work|unknown|anonymous|unspecified)$/i.test(artist)) {
    const attribution = cleanHtmlText(md.Attribution?.value);
    if (attribution && !/^(own work|unknown|anonymous)$/i.test(attribution) && attribution.length <= 300) {
      artist = attribution;
    } else {
      return { ok: false, reason: `NON_ATTRIBUTION_CREDIT:${artist}` };
    }
  }
  return { ok: true, credit: artist };
}

async function readJson(rel) {
  return JSON.parse(await fs.readFile(path.join(ROOT, rel), "utf8"));
}

async function fetchWithRetry(url, { asJson = false, retries = 3 } = {}) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const resp = await fetch(url, {
        headers: {
          "user-agent": UA,
          accept: asJson ? "application/json" : "*/*",
        },
        signal: AbortSignal.timeout(25000),
      });
      if (resp.status === 429 || resp.status >= 500) {
        const retryAfter = Number(resp.headers.get("retry-after") || 0);
        const waitMs = Math.min(15000, Math.max((attempt + 1) * 2500, retryAfter * 1000));
        if (attempt < retries) {
          console.warn(`  Retry ${attempt + 1} after HTTP ${resp.status} (wait ${waitMs}ms) for ${url.slice(0, 80)}`);
          await sleep(waitMs);
          continue;
        }
        throw new Error(`HTTP_${resp.status}`);
      }
      if (!resp.ok) {
        throw new Error(`HTTP_${resp.status}`);
      }
      if (asJson) return await resp.json();
      const buf = Buffer.from(await resp.arrayBuffer());
      return buf;
    } catch (err) {
      lastErr = err;
      if (attempt < retries) await sleep((attempt + 1) * 1500);
    }
  }
  throw lastErr;
}

function commonsPageUrl(title) {
  const slug = encodeURIComponent(title.replace(/ /g, "_")).replace(/%3A/gi, ":").replace(/%2F/gi, "/");
  return `https://commons.wikimedia.org/wiki/${slug}`;
}

async function queryCommonsBatch(titles) {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    prop: "imageinfo",
    iiprop: "url|sha1|size|mime|extmetadata",
    titles: titles.join("|"),
  });
  const data = await fetchWithRetry(`https://commons.wikimedia.org/w/api.php?${params}`, { asJson: true });
  const pages = data?.query?.pages ?? [];
  const byNormTitle = new Map();
  for (const p of pages) {
    if (p?.title) byNormTitle.set(p.title, p);
  }
  // Map normalized titles back
  for (const n of data?.query?.normalized ?? []) {
    if (byNormTitle.has(n.to)) {
      byNormTitle.set(n.from, byNormTitle.get(n.to));
    }
  }
  return byNormTitle;
}

async function main() {
  const [cl2, approvedVenue, approvedPlace, geoSeed, matrix, witnesses, tlm28, p89] = await Promise.all([
    readJson("data/directory/generated/cl2-physical-site-index.v1.json"),
    readJson("data/directory/approved-venue-media.v1.json"),
    readJson("data/geography/approved-place-media.v1.json"),
    readJson("data/geography/seed-registry.v1.json"),
    readJson("data/directory/cl2-source-site-category-matrix-20261111.v1.json"),
    readJson("data/directory/cl2-exact-venue-category-witnesses-20261111.v1.json"),
    readJson("data/directory/research/tlm-28-release-candidates-20261112.v1.json"),
    readJson("data/directory/research/p89-77-documentary-building-identity-gate-20261029.json"),
  ]);

  const auditParts = await Promise.all([
    readJson("data/directory/research/tlm-photo-audit-739-existing-archive-reconcile-part-1-of-3-20261101.v1.json"),
    readJson("data/directory/research/tlm-photo-audit-739-existing-archive-reconcile-part-2-of-3-20261101.v1.json"),
    readJson("data/directory/research/tlm-photo-audit-739-existing-archive-reconcile-part-3-of-3-20261101.v1.json"),
  ]);

  const confirmedLinks = new Map();
  for (const link of geoSeed.directoryPlaceLinks ?? []) {
    if (link.confidence === "CONFIRMED" && link.relationship === "LOCATED_AT") {
      confirmedLinks.set(link.venue_id, link.place_id);
    }
  }
  const approvedPlaceIds = new Set(
    (approvedPlace.items ?? []).filter((x) => x.status === "APPROVED").map((x) => x.place_id)
  );
  const approvedVenueIds = new Set(
    (approvedVenue.items ?? []).filter((x) => x.status === "APPROVED").map((x) => x.venue_id)
  );
  const staged28Anchors = new Set((tlm28.entries ?? []).map((x) => x.cl2_anchor));
  const matByLabel = new Map(matrix.rows.map((r) => [r[0], r]));
  const witByAnchor = new Map(witnesses.records.map((r) => [r.cl2_anchor, r]));

  const cl2ByAnchor = new Map();
  const coveredAnchors = new Set();
  const laneByAnchor = new Map();

  for (const row of cl2.records) {
    const [anchor, sids, name, country, desc, affil, urls] = row;
    cl2ByAnchor.set(anchor, { anchor, sids, name, country, desc, affil, urls });
    const w = witByAnchor.get(anchor);
    const m = matByLabel.get(affil);
    laneByAnchor.set(anchor, w?.visual_lane ?? m?.[4] ?? "UNKNOWN");
    if (sids.some((sid) => approvedVenueIds.has(sid) || approvedPlaceIds.has(confirmedLinks.get(sid)))) {
      coveredAnchors.add(anchor);
    }
  }

  // Gather candidate leads: P89 DOCUMENTARY_MATCH first, then 739 PROMISING_EXTERIOR
  const candidatesByAnchor = new Map();
  for (const row of p89.data ?? []) {
    if (row.status !== "DOCUMENTARY_MATCH") continue;
    const aid = row.site_id;
    if (coveredAnchors.has(aid) || staged28Anchors.has(aid) || laneByAnchor.get(aid) !== "DIOCESAN_PHOTO") continue;
    candidatesByAnchor.set(aid, {
      cl2_anchor: aid,
      commons_file: row.photo,
      expected_sha1: null,
      prior_audit_status: "P89_DOCUMENTARY_MATCH",
      prior_audit_source: "data/directory/research/p89-77-documentary-building-identity-gate-20261029.json",
      documentary_evidence: row.evidence ?? null,
    });
  }
  for (const part of auditParts) {
    for (const rec of part.records ?? []) {
      const aid = rec.site_id;
      if (rec.audit_status !== "PROMISING_EXTERIOR_NEEDS_SOURCE_VERIFICATION") continue;
      if (coveredAnchors.has(aid) || staged28Anchors.has(aid) || laneByAnchor.get(aid) !== "DIOCESAN_PHOTO") continue;
      if (candidatesByAnchor.has(aid)) {
        const existing = candidatesByAnchor.get(aid);
        if (existing.commons_file === rec.commons_file && rec.commons_original_sha1) {
          existing.expected_sha1 = rec.commons_original_sha1;
        }
        continue;
      }
      candidatesByAnchor.set(aid, {
        cl2_anchor: aid,
        commons_file: rec.commons_file,
        expected_sha1: rec.commons_original_sha1 ?? null,
        prior_audit_status: rec.audit_status,
        prior_audit_source: "data/directory/research/tlm-photo-739-reconciliation-summary-20261101.v1.json",
        documentary_evidence: null,
      });
    }
  }

  const allCandidates = [...candidatesByAnchor.values()].sort((a, b) => {
    const ap = a.prior_audit_status === "P89_DOCUMENTARY_MATCH" ? 0 : 1;
    const bp = b.prior_audit_status === "P89_DOCUMENTARY_MATCH" ? 0 : 1;
    if (ap !== bp) return ap - bp;
    const ca = cl2ByAnchor.get(a.cl2_anchor);
    const cb = cl2ByAnchor.get(b.cl2_anchor);
    return (ca.country + ":" + a.cl2_anchor).localeCompare(cb.country + ":" + b.cl2_anchor);
  });

  // Query Commons API in batches of 20
  console.log(`Querying Commons API for ${allCandidates.length} candidates...`);
  const pageByTitle = new Map();
  for (let i = 0; i < allCandidates.length; i += 20) {
    const batch = allCandidates.slice(i, i + 20).map((c) => c.commons_file);
    const res = await queryCommonsBatch(batch);
    for (const [k, v] of res) pageByTitle.set(k, v);
    if (i + 20 < allCandidates.length) await sleep(350);
  }

  const verifiedMetadata = [];
  const held = [];

  for (const c of allCandidates) {
    const site = cl2ByAnchor.get(c.cl2_anchor);
    const page = pageByTitle.get(c.commons_file);
    if (!page || page.missing) {
      held.push({ ...c, venue_id: site.sids[0], name: site.name, country: site.country, reason: "COMMONS_PAGE_MISSING" });
      continue;
    }
    const info = page.imageinfo?.[0];
    if (!info) {
      held.push({ ...c, venue_id: site.sids[0], name: site.name, country: site.country, reason: "MISSING_IMAGEINFO" });
      continue;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(info.mime)) {
      held.push({ ...c, venue_id: site.sids[0], name: site.name, country: site.country, reason: `UNSUPPORTED_MIME:${info.mime}` });
      continue;
    }
    if (info.size <= 0 || info.size > MAX_ORIGINAL_BYTES) {
      held.push({ ...c, venue_id: site.sids[0], name: site.name, country: site.country, reason: `SIZE_OUT_OF_BOUNDS:${info.size}` });
      continue;
    }
    if (Math.min(info.width ?? 0, info.height ?? 0) < MIN_EDGE || (info.width ?? 0) * (info.height ?? 0) > MAX_IMAGE_PIXELS) {
      held.push({ ...c, venue_id: site.sids[0], name: site.name, country: site.country, reason: `DIMENSIONS_OUT_OF_BOUNDS:${info.width}x${info.height}` });
      continue;
    }
    if (c.expected_sha1 && info.sha1?.toLowerCase() !== c.expected_sha1.toLowerCase()) {
      held.push({ ...c, venue_id: site.sids[0], name: site.name, country: site.country, reason: "COMMONS_SHA1_CHANGED_FROM_ARCHIVE" });
      continue;
    }
    const lic = normalizeLicense(info);
    if (!lic.ok) {
      held.push({ ...c, venue_id: site.sids[0], name: site.name, country: site.country, reason: lic.reason });
      continue;
    }
    const cred = normalizeCredit(info);
    if (!cred.ok) {
      held.push({ ...c, venue_id: site.sids[0], name: site.name, country: site.country, reason: cred.reason });
      continue;
    }
    verifiedMetadata.push({ c, site, page, info, lic, cred });
  }

  // Deduplicate by source_sha1 so the same image is never assigned to two venues
  const shaCounts = new Map();
  for (const item of verifiedMetadata) {
    const s = item.info.sha1.toLowerCase();
    shaCounts.set(s, (shaCounts.get(s) ?? 0) + 1);
  }

  const uniqueVerified = [];
  for (const item of verifiedMetadata) {
    const s = item.info.sha1.toLowerCase();
    if (shaCounts.get(s) > 1) {
      held.push({
        ...item.c,
        venue_id: item.site.sids[0],
        name: item.site.name,
        country: item.site.country,
        reason: "DUPLICATE_SOURCE_SHA1_ACROSS_VENUES",
      });
    } else {
      uniqueVerified.push(item);
    }
  }

  // Download & verify exact SHA-1/SHA-256 original bytes for bounded priority batch
  console.log(`API verified ${uniqueVerified.length} unique candidates; downloading up to ${DOWNLOAD_LIMIT}...`);
  const toDownload = uniqueVerified.slice(0, DOWNLOAD_LIMIT);
  const entries = [];
  for (let i = 0; i < toDownload.length; i++) {
    const { c, site, page, info, lic, cred } = toDownload[i];
    console.log(`Downloading ${i + 1}/${toDownload.length}: ${site.anchor} (${site.country}) [${info.size} B]`);
    const imageUrl = info.url;
    let parsedImg;
    try {
      parsedImg = new URL(imageUrl);
    } catch {
      held.push({ ...c, venue_id: site.sids[0], name: site.name, country: site.country, reason: "INVALID_IMAGE_URL" });
      continue;
    }
    if (parsedImg.protocol !== "https:" || parsedImg.hostname !== "upload.wikimedia.org") {
      held.push({ ...c, venue_id: site.sids[0], name: site.name, country: site.country, reason: `UNEXPECTED_IMAGE_HOST:${parsedImg.hostname}` });
      continue;
    }
    try {
      const buf = await fetchWithRetry(imageUrl, { asJson: false, retries: 3 });
      const actualSha1 = crypto.createHash("sha1").update(buf).digest("hex");
      const actualSha256 = crypto.createHash("sha256").update(buf).digest("hex");
      if (buf.length !== info.size || actualSha1 !== info.sha1.toLowerCase()) {
        held.push({ ...c, venue_id: site.sids[0], name: site.name, country: site.country, reason: "DOWNLOADED_BYTES_OR_SHA1_MISMATCH" });
        continue;
      }
      const orientation = info.width > info.height ? "landscape" : info.width < info.height ? "portrait" : "square";
      entries.push({
        cl2_anchor: site.anchor,
        venue_id: site.sids[0],
        name: site.name,
        country: site.country,
        visual_lane: "DIOCESAN_PHOTO",
        status: "STAGED_CANDIDATE_NOT_APPROVED",
        publication_approved: false,
        rights_verified: false,
        subject_verified: false,
        crop_reviewed: false,
        commons_page_id: page.pageid,
        commons_file: page.title,
        source_url: commonsPageUrl(page.title),
        image_url: imageUrl,
        source_sha1: actualSha1,
        original_sha256: actualSha256,
        original_bytes: buf.length,
        mime: info.mime,
        width: info.width,
        height: info.height,
        orientation,
        credit: cred.credit,
        license: lic.license,
        license_url: lic.license_url,
        commons_license_short: lic.commons_license_short,
        commons_license_url_raw: lic.commons_license_url_raw,
        bytes_verified: true,
        license_verified: true,
        prior_audit_status: c.prior_audit_status,
        prior_audit_source: c.prior_audit_source,
        site_evidence_url: site.urls[0] ?? null,
        documentary_evidence: c.documentary_evidence,
      });
    } catch (err) {
      held.push({ ...c, venue_id: site.sids[0], name: site.name, country: site.country, reason: `DOWNLOAD_ERROR:${err.message}` });
    }
    if (i + 1 < toDownload.length) await sleep(1200);
  }

  const apiVerifiedDeferred = uniqueVerified.slice(DOWNLOAD_LIMIT).map(({ c, site, page, info, lic, cred }) => ({
    cl2_anchor: site.anchor,
    venue_id: site.sids[0],
    name: site.name,
    country: site.country,
    visual_lane: "DIOCESAN_PHOTO",
    status: "API_VERIFIED_BYTES_PENDING",
    publication_approved: false,
    rights_verified: false,
    subject_verified: false,
    crop_reviewed: false,
    commons_page_id: page.pageid,
    commons_file: page.title,
    source_url: commonsPageUrl(page.title),
    image_url: info.url,
    source_sha1: info.sha1.toLowerCase(),
    original_bytes_claimed: info.size,
    mime: info.mime,
    width: info.width,
    height: info.height,
    orientation: info.width > info.height ? "landscape" : info.width < info.height ? "portrait" : "square",
    credit: cred.credit,
    license: lic.license,
    license_url: lic.license_url,
    commons_license_short: lic.commons_license_short,
    commons_license_url_raw: lic.commons_license_url_raw,
    bytes_verified: false,
    license_verified: true,
    prior_audit_status: c.prior_audit_status,
    prior_audit_source: c.prior_audit_source,
    site_evidence_url: site.urls[0] ?? null,
    documentary_evidence: c.documentary_evidence,
  }));

  const byReason = {};
  for (const h of held) {
    byReason[h.reason] = (byReason[h.reason] ?? 0) + 1;
  }

  const manifest = {
    schema: "AO_TLM_COMMONS_PHOTO_INTAKE_V1",
    generated_at: new Date().toISOString(),
    state: "VERIFIED_CANDIDATES_PENDING_VISUAL_SIGNOFF_NOT_APPROVED",
    policy: "Auto-promotion to approved-venue-media.v1.json is forbidden by repository release gates (locked at 28 approved covers). Every entry below has live Wikimedia Commons API license/credit verification and byte-level SHA-1/SHA-256 original verification, held with publication_approved=false pending human visual/crop sign-off.",
    counts: {
      total_cl2_sites: cl2.records.length,
      already_covered_cl2_sites: coveredAnchors.size,
      approved_venue_media_count: approvedVenue.items.length,
      target_uncovered_diocesan_candidates: allCandidates.length,
      api_metadata_and_license_verified: uniqueVerified.length,
      download_limit: DOWNLOAD_LIMIT,
      bytes_verified_staged_candidates: entries.length,
      api_verified_pending_bytes: apiVerifiedDeferred.length,
      held: held.length,
      publication_approved: 0,
    },
    held_reasons: byReason,
    entries,
    api_verified_pending_bytes: apiVerifiedDeferred,
    held,
  };

  await fs.writeFile(OUT_PATH, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  console.log(JSON.stringify(manifest.counts, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
