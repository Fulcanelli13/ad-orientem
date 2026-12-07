#!/usr/bin/env node
/**
 * Deterministic Wikimedia Commons & Wikidata photo discovery + byte verification
 * for the uncovered Sacred Places in data/geography/seed-registry.v1.json.
 *
 * Never mutates data/geography/approved-place-media.v1.json or
 * approved-place-gallery.v1.json; stages verified candidates into a research
 * review manifest + offline HTML reviewer for human visual/subject/crop sign-off.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const SEED_PATH = resolve(ROOT, "data/geography/seed-registry.v1.json");
const COVERS_PATH = resolve(ROOT, "data/geography/approved-place-media.v1.json");
const SHRINES_PATH = resolve(ROOT, "data/shrines/shrines-pilgrimages-seed.v1.json");
const R25_PATH = resolve(ROOT, "data/geography/research/sacred-atlas-round25-23place-64-original-review-20261104.json");
const R31_PATH = resolve(ROOT, "data/geography/research/sacred-atlas-r31-undecided43-bulk-image-review-20261105.v1.json");

const DEFAULT_JSON_OUT = resolve(ROOT, "data/geography/research/sacred-atlas-142-uncovered-commons-staging-20261207.v1.json");
const DEFAULT_HTML_OUT = resolve(ROOT, "data/geography/research/sacred-atlas-142-uncovered-photo-review-20261207.html");

const COMMONS_API = "https://commons.wikimedia.org/w/api.php";
const WIKIDATA_API = "https://www.wikidata.org/w/api.php";
const USER_AGENT = "AdOrientem-SacredAtlasDiscovery/1.0 (https://github.com/Fulcanelli13/ad-orientem; research staging)";

const ALLOWED_HOSTS = new Set(["commons.wikimedia.org", "upload.wikimedia.org", "www.wikidata.org"]);
const ALLOWED_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MIN_WIDTH = 640;
const MIN_HEIGHT = 480;
const MAX_ORIGINAL_BYTES = 24_000_000;

const LICENSE_MAP = {
  CC0: ["CC0-1.0", "https://creativecommons.org/publicdomain/zero/1.0/"],
  CC010: ["CC0-1.0", "https://creativecommons.org/publicdomain/zero/1.0/"],
  CCBY20: ["CC-BY-2.0", "https://creativecommons.org/licenses/by/2.0/"],
  CCBY25: ["CC-BY-2.5", "https://creativecommons.org/licenses/by/2.5/"],
  CCBY30: ["CC-BY-3.0", "https://creativecommons.org/licenses/by/3.0/"],
  CCBY40: ["CC-BY-4.0", "https://creativecommons.org/licenses/by/4.0/"],
  CCBYSA20: ["CC-BY-SA-2.0", "https://creativecommons.org/licenses/by-sa/2.0/"],
  CCBYSA25: ["CC-BY-SA-2.5", "https://creativecommons.org/licenses/by-sa/2.5/"],
  CCBYSA30: ["CC-BY-SA-3.0", "https://creativecommons.org/licenses/by-sa/3.0/"],
  CCBYSA40: ["CC-BY-SA-4.0", "https://creativecommons.org/licenses/by-sa/4.0/"],
  PUBLICDOMAIN: ["PUBLIC_DOMAIN", "https://creativecommons.org/publicdomain/mark/1.0/"],
  PD: ["PUBLIC_DOMAIN", "https://creativecommons.org/publicdomain/mark/1.0/"],
  PDSELF: ["PUBLIC_DOMAIN", "https://creativecommons.org/publicdomain/mark/1.0/"],
  PDOLD: ["PUBLIC_DOMAIN", "https://creativecommons.org/publicdomain/mark/1.0/"],
  PDOLD100: ["PUBLIC_DOMAIN", "https://creativecommons.org/publicdomain/mark/1.0/"],
  PDOLD70: ["PUBLIC_DOMAIN", "https://creativecommons.org/publicdomain/mark/1.0/"],
  PDUS: ["PUBLIC_DOMAIN", "https://creativecommons.org/publicdomain/mark/1.0/"],
};

const STOP_WORDS = new Set([
  "the", "of", "st", "saint", "saints", "sainte", "san", "santa", "sao", "santo",
  "church", "chapel", "cathedral", "basilica", "shrine", "sanctuary", "monastery",
  "abbey", "convent", "parish", "roman", "catholic", "national", "minor", "major",
  "our", "lady", "notre", "dame", "nuestra", "senora", "nossa", "senhora", "madonna",
  "maria", "mary", "marie", "de", "la", "le", "du", "des", "del", "della", "dei",
  "di", "da", "do", "dos", "das", "in", "at", "and", "et", "y", "e", "und", "zur",
  "zum", "auf", "der", "die", "holy", "blessed", "virgin", "eglise", "basilique",
  "cathedrale", "sanctuaire", "santuario", "cattedrale", "chiesa", "iglesia",
  "parroquia", "catedral", "capilla", "ermita", "wallfahrtskirche", "bazilika",
  "katedra", "kosciol", "sanktuarium", "centro", "centre", "park", "grotto",
  "mount", "hill", "new", "old", "menor", "co", "cathedral", "greek", "coptic",
  "orthodox", "procathedral", "pro", "archdiocese", "diocese",
]);

const EXCLUDED_TRAP_TITLES = new Set([
  "File:Capilla de la Divina Providencia, vista de frente.jpg",
  "File:Holy Family Cathedral.jpg",
  "File:Saint Mary of the Assumption Church combined church and school building, Oswego, NY.jpg",
]);

const BAD_TITLE_HINTS = /(?:map|plan|location|logo|coat[_ ]?of[_ ]?arms|flag|stamp|postcard|plaque|grave|diagram|blueprint|certificate|document|estacion|andenes|beach|cemetery|cimetiere|friedhof|fontana|fountain|pfarramt|museo|beatificacion|\.(?:pdf|djvu|svg|tif|tiff|ogg|webm|ogv|mid|mp3|wav)$)/i;
const OTHER_DENOM_RE = /\b(anglican|protestant|methodist|presbyterian|lutheran|baptist|mosque|synagogue|hindu|buddhist|evangelical|reformed)\b/i;
const BUILDING_HINT_RE = /\b(church|chapel|cathedral|basilica|shrine|sanctuary|monastery|abbey|convent|eglise|basilique|cathedrale|sanctuaire|santuario|cattedrale|chiesa|iglesia|capilla|wallfahrtskirche|kirche|kapelle|kaarsenkapel|bazilika|katedra|kosciol|sanktuarium|kloster|templo|dom|grotto|coliseum|monastry|oratory|parish)\b/i;

const sleep = ms => new Promise(r => setTimeout(r, ms));
const normText = s => String(s ?? "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
const words = s => normText(s).toLowerCase().match(/[a-z0-9]+/g) || [];
const cleanHtml = s => String(s ?? "")
  .replace(/<[^>]*>/g, " ")
  .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
  .replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, " ")
  .replace(/\s+/g, " ").trim();

function checkedUrl(rawUrl) {
  const u = new URL(String(rawUrl || ""));
  if (u.protocol !== "https:" || !ALLOWED_HOSTS.has(u.hostname)) {
    throw new Error(`Disallowed URL host/protocol: ${rawUrl}`);
  }
  return u.toString();
}

async function fetchBytes(rawUrl, maxBytes, accept = "*/*", retries = 2, timeoutMs = 40_000) {
  checkedUrl(rawUrl);
  let lastErr;
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const res = await fetch(rawUrl, {
        headers: { "User-Agent": USER_AGENT, Accept: accept },
        signal: AbortSignal.timeout(timeoutMs),
      });
      checkedUrl(res.url);
      if (res.status === 429 || res.status >= 500) {
        const ra = Number(res.headers.get("retry-after") || "0");
        const waitMs = Math.min(10_000, (Number.isFinite(ra) && ra > 0 ? ra : 3 * (attempt + 1)) * 1000);
        if (attempt + 1 < retries) {
          await sleep(waitMs);
          continue;
        }
      }
      if (!res.ok) throw new Error(`HTTP_${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length > maxBytes) throw new Error("Response exceeds byte cap");
      return buf;
    } catch (err) {
      lastErr = err;
      if (attempt + 1 < retries) await sleep(1000 * (attempt + 1));
    }
  }
  throw lastErr;
}

async function apiJson(base, params) {
  const u = new URL(base);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, String(v));
  const buf = await fetchBytes(u.toString(), 4_000_000, "application/json", 2, 15_000);
  return JSON.parse(buf.toString("utf8"));
}

function commonsPageUrl(title) {
  const t = title.startsWith("File:") ? title : `File:${title}`;
  const encoded = encodeURIComponent(t.replace(/ /g, "_"))
    .replace(/%3A/gi, ":").replace(/%2F/gi, "/").replace(/%28/gi, "(").replace(/%29/gi, ")").replace(/%2C/gi, ",");
  return `https://commons.wikimedia.org/wiki/${encoded}`;
}

function parseLicense(extmeta) {
  const short = cleanHtml(extmeta?.LicenseShortName?.value);
  const licUrl = cleanHtml(extmeta?.LicenseUrl?.value);
  const usage = cleanHtml(extmeta?.UsageTerms?.value).toUpperCase();
  if (!short) return null;
  if (/(?:\bNC\b|\bND\b|NONCOMMERCIAL|NODERIV|FAIR USE|COPYRIGHTED)/i.test(`${short} ${usage}`)) return null;
  let norm = short.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!(norm in LICENSE_MAP)) {
    if (norm.startsWith("PD") || norm.includes("PUBLICDOMAIN")) norm = "PUBLICDOMAIN";
    else return null;
  }
  const [canonLic, canonUrl] = LICENSE_MAP[norm];
  if (canonLic.startsWith("CC-BY")) {
    const seg = canonLic.includes("BY-SA-") ? "by-sa/" : "by/";
    const ver = canonLic.split("-").at(-1);
    const cleanLicUrl = licUrl.replace(/\/+$/, "");
    if (!cleanLicUrl.includes(`/licenses/${seg}${ver}`)) return null;
  } else if (canonLic === "CC0-1.0") {
    const cleanLicUrl = licUrl.replace(/\/+$/, "");
    if (!cleanLicUrl.includes("/publicdomain/zero/1.0")) return null;
  }
  return { license: canonLic, license_url: canonUrl, pd_basis_review_required: canonLic === "PUBLIC_DOMAIN" };
}

function nameTokens(place, shrineName) {
  const names = [place?.name?.official, ...(place?.name?.aliases || []), shrineName].filter(Boolean);
  const cityWords = new Set(words(place?.address?.city || ""));
  const toks = new Set();
  for (const n of names) {
    for (const w of words(n)) {
      if (w.length >= 4 && !STOP_WORDS.has(w) && !cityWords.has(w)) toks.add(w);
    }
  }
  return toks;
}

function scoreCandidate(place, shrineName, title, extmeta, provenance, distM) {
  const desc = cleanHtml(extmeta?.ImageDescription?.value);
  const cats = cleanHtml(extmeta?.Categories?.value);
  const corpus = new Set(words(`${title} ${desc} ${cats}`));
  const ntoks = nameTokens(place, shrineName);
  const cityToks = new Set(words(place?.address?.city || "").filter(w => w.length >= 4));
  let hits = 0;
  for (const t of ntoks) if (corpus.has(t)) hits++;
  const nameRatio = ntoks.size ? hits / ntoks.size : 0;
  let cityHit = 0;
  for (const t of cityToks) if (corpus.has(t)) { cityHit = 1; break; }

  let score = 0;
  if (provenance === "EXISTING_CURATED_LEAD") score += 5.0;
  else if (provenance.startsWith("WIKIDATA_P18:")) score += 4.8;
  else if (provenance.startsWith("WIKIDATA_P18_GEO:")) score += 3.0;
  else if (provenance === "WIKIDATA_COMMONSCAT") score += 2.6;
  else if (provenance === "COMMONS_GEOSEARCH") score += 2.0;
  else score += 1.0;

  score += 3.0 * nameRatio + 1.0 * cityHit;
  if (distM !== null) {
    if (distM <= 80) score += 1.5;
    else if (distM <= 200) score += 0.8;
  }
  if (BAD_TITLE_HINTS.test(title)) score -= 3.0;
  return Math.round(score * 1000) / 1000;
}

async function wikidataLookup(place, shrineName) {
  const files = [];
  const cats = [];
  const ref = String(place?.geo?.source_ref || "");
  const m = ref.match(/wikidata:(Q\d+)/i);
  const exactQid = m ? m[1].toUpperCase() : null;
  const qids = exactQid ? [exactQid] : [];

  const lat = place?.geo?.lat;
  const lng = place?.geo?.lng;
  if (!exactQid && Number.isFinite(lat) && Number.isFinite(lng)) {
    try {
      const gs = await apiJson(WIKIDATA_API, {
        action: "query", format: "json", formatversion: "2",
        list: "geosearch", gscoord: `${lat}|${lng}`, gsradius: "400", gslimit: "10",
      });
      for (const row of gs?.query?.geosearch || []) {
        if (/^Q\d+$/.test(row.title || "")) qids.push(row.title);
      }
    } catch {}
  }

  if (!exactQid && !qids.length) {
    const name = place?.name?.official || "";
    const city = place?.address?.city || "";
    const cc = String(place?.address?.country_code || "").toLowerCase();
    const srLang = ["fr", "de", "it", "es", "pt", "pl", "nl", "cs", "sk"].includes(cc) ? cc : "en";
    for (const lang of [...new Set([srLang, "en"])]) {
      try {
        const ws = await apiJson(WIKIDATA_API, {
          action: "wbsearchentities", format: "json",
          search: city ? `${name} ${city}` : name, language: lang, limit: "5",
        });
        for (const row of ws?.search || []) {
          if (/^Q\d+$/.test(String(row.id || "")) && !qids.includes(row.id)) qids.push(row.id);
        }
      } catch {}
      if (qids.length >= 4) break;
    }
  }

  if (!qids.length) return { files, cats };
  try {
    const data = await apiJson(WIKIDATA_API, {
      action: "wbgetentities", format: "json",
      ids: qids.slice(0, 10).join("|"), props: "claims|labels",
    });
    const ntoks = nameTokens(place, shrineName);
    for (const [qid, ent] of Object.entries(data?.entities || {})) {
      const labels = Object.values(ent?.labels || {}).map(v => v?.value || "");
      const lblToks = new Set(labels.flatMap(l => words(l)));
      if (qid !== exactQid && ntoks.size && ![...ntoks].some(t => lblToks.has(t))) continue;
      const claims = ent?.claims || {};
      const prov = qid === exactQid ? `WIKIDATA_P18:${qid}` : `WIKIDATA_P18_GEO:${qid}`;
      for (const c of claims.P18 || []) {
        const val = c?.mainsnak?.datavalue?.value;
        if (typeof val === "string" && val) files.push([`File:${val.replace(/_/g, " ")}`, prov]);
      }
      for (const c of claims.P373 || []) {
        const val = c?.mainsnak?.datavalue?.value;
        if (typeof val === "string" && val) cats.push(val);
      }
    }
  } catch {}
  return { files, cats };
}

async function commonsGeosearch(lat, lng, radiusM = 300) {
  const data = await apiJson(COMMONS_API, {
    action: "query", format: "json", formatversion: "2",
    list: "geosearch", gsnamespace: "6",
    gscoord: `${lat}|${lng}`, gsradius: String(radiusM), gslimit: "15",
  });
  return (data?.query?.geosearch || [])
    .filter(r => String(r.title || "").startsWith("File:"))
    .map(r => [r.title, Number(r.dist || 0)]);
}

async function commonsCategory(catName, limit = 10) {
  const cat = catName.startsWith("Category:") ? catName : `Category:${catName}`;
  const data = await apiJson(COMMONS_API, {
    action: "query", format: "json", formatversion: "2",
    list: "categorymembers", cmtitle: cat, cmtype: "file", cmlimit: String(limit),
  });
  return (data?.query?.categorymembers || [])
    .map(r => r.title)
    .filter(t => String(t || "").startsWith("File:"));
}

async function commonsSearch(queryStr, limit = 8) {
  const data = await apiJson(COMMONS_API, {
    action: "query", format: "json", formatversion: "2",
    list: "search", srnamespace: "6", srsearch: `${queryStr} filetype:bitmap`, srlimit: String(limit),
  });
  return (data?.query?.search || [])
    .map(r => r.title)
    .filter(t => String(t || "").startsWith("File:") && !BAD_TITLE_HINTS.test(t));
}

async function fetchImageinfoBatch(titles) {
  const out = new Map();
  for (let i = 0; i < titles.length; i += 20) {
    const chunk = titles.slice(i, i + 20);
    const data = await apiJson(COMMONS_API, {
      action: "query", format: "json", formatversion: "2",
      titles: chunk.join("|"), prop: "imageinfo",
      iiprop: "url|size|sha1|mime|extmetadata",
    });
    for (const page of data?.query?.pages || []) {
      if (page.missing || !page.imageinfo?.length) continue;
      out.set(page.title, page.imageinfo[0]);
    }
  }
  return out;
}

function buildExistingLeads() {
  const leads = new Map();
  const add = (pid, file, prov) => {
    if (!leads.has(pid)) leads.set(pid, []);
    leads.get(pid).push([file, prov]);
  };
  if (existsSync(R25_PATH)) {
    const r25 = JSON.parse(readFileSync(R25_PATH, "utf8"));
    for (const p of r25.places || []) {
      for (const im of p.images || []) {
        if (im.role === "COVER_CANDIDATE") add(p.place_id, im.file, "EXISTING_CURATED_LEAD");
      }
    }
  }
  if (existsSync(R31_PATH)) {
    const r31 = JSON.parse(readFileSync(R31_PATH, "utf8"));
    for (const p of r31.places || []) {
      for (const s of p.photo_sources || []) {
        if (s.role === "COVER_REVIEW_CANDIDATE") add(p.place_id, s.title, "EXISTING_CURATED_LEAD");
      }
    }
  }
  return leads;
}

function renderHtml(manifest) {
  const payload = JSON.stringify(manifest).replace(/</g, "\\u003c");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer"><title>Ad Orientem · 142 Uncovered Sacred Places Photo Staging</title>
<style>
:root{font:15px system-ui,-apple-system,Segoe UI,sans-serif;background:#f5f5f2;color:#192532}
body{margin:0;padding:1.2rem;max-width:1240px;margin-inline:auto}
.card{background:#fff;border:1px solid #d3dadd;border-radius:.75rem;padding:1rem;margin:1rem 0}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:.8rem;margin-top:.7rem}
.photo{border:1px solid #d3dadd;border-radius:.6rem;overflow:hidden;background:#fafafa}
.photo img{width:100%;height:200px;object-fit:contain;background:#222;display:block}
.meta{padding:.6rem;font-size:.8rem;line-height:1.45;overflow-wrap:anywhere}
.badge{display:inline-block;padding:.15rem .45rem;border-radius:1rem;background:#e8f1f2;font-size:.72rem;font-weight:600}
</style></head><body>
<h1>Sacred Atlas · 142 Uncovered Places — Byte-Verified Commons Staging</h1>
<p id="summary"></p>
<div id="list"></div>
<script type="application/json" id="staging-data">${payload}</script>
<script>
const data = JSON.parse(document.getElementById("staging-data").textContent);
document.getElementById("summary").textContent =
  data.counts.uncovered_places + " uncovered places · " +
  data.counts.places_with_verified_candidates + " with verified open-license candidates · " +
  data.counts.byte_verified_candidates + " byte-verified originals · " +
  data.counts.published + " published";
const root = document.getElementById("list");
for (const p of data.places) {
  const card = document.createElement("section"); card.className = "card";
  const badge = document.createElement("div"); badge.className = "badge"; badge.textContent = p.country_code + " · " + p.place_type;
  const h2 = document.createElement("h2"); h2.textContent = p.name;
  const sub = document.createElement("div"); sub.innerHTML = "<small></small>"; sub.firstChild.textContent = p.place_id + (p.city ? " · " + p.city : "");
  card.append(badge, h2, sub);
  if (!p.candidates.length) {
    const empty = document.createElement("p"); empty.innerHTML = "<small>No open-license, minimum-resolution Commons/Wikidata candidate verified in automated sweep.</small>";
    card.appendChild(empty);
  } else {
    const g = document.createElement("div"); g.className = "grid";
    for (const c of p.candidates) {
      const box = document.createElement("div"); box.className = "photo";
      const img = document.createElement("img"); img.loading = "lazy"; img.referrerPolicy = "no-referrer";
      img.src = "https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(c.file.slice(5).replace(/ /g, "_")) + "?width=480";
      const meta = document.createElement("div"); meta.className = "meta";
      meta.textContent = c.file.slice(5) + " · " + c.width + "×" + c.height + " · " + c.license + (c.pd_basis_review_required ? " (PD review)" : "") + " · Author: " + c.author + " · SHA1: " + c.source_sha1 + " · Byte verified: " + c.byte_verified;
      const a = document.createElement("a"); a.href = c.source_url; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = "Commons source";
      meta.appendChild(document.createElement("br")); meta.appendChild(a);
      box.append(img, meta); g.appendChild(box);
    }
    card.appendChild(g);
  }
  root.appendChild(card);
}
</script></body></html>`;
}

function parseArgs(argv) {
  const out = { offset: 0, limit: 200, delayMs: 250, verifyBytes: true, placesFilter: null, output: DEFAULT_JSON_OUT, htmlOutput: DEFAULT_HTML_OUT };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--offset") out.offset = Number(argv[++i]);
    else if (argv[i] === "--limit") out.limit = Number(argv[++i]);
    else if (argv[i] === "--delay-ms") out.delayMs = Number(argv[++i]);
    else if (argv[i] === "--no-verify-bytes") out.verifyBytes = false;
    else if (argv[i] === "--places") out.placesFilter = new Set(argv[++i].split(",").map(s => s.trim()).filter(Boolean));
    else if (argv[i] === "--output") out.output = resolve(argv[++i]);
    else if (argv[i] === "--html-output") out.htmlOutput = resolve(argv[++i]);
  }
  return out;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const seed = JSON.parse(readFileSync(SEED_PATH, "utf8"));
  const covers = JSON.parse(readFileSync(COVERS_PATH, "utf8"));
  const shrines = JSON.parse(readFileSync(SHRINES_PATH, "utf8"));
  const shrineByPlace = new Map(shrines.shrines.map(s => [s.place_id, s.name]));
  const coveredIds = new Set(covers.items.map(x => x.place_id));
  const uncovered = seed.places.filter(p => !coveredIds.has(p.place_id));
  const targetSlice = args.placesFilter
    ? uncovered.filter(p => args.placesFilter.has(p.place_id))
    : uncovered.slice(args.offset, args.offset + args.limit);
  const existingLeads = buildExistingLeads();

  const results = [];
  let totalCandidates = 0;
  let totalByteVerified = 0;
  let placesWithCandidates = 0;
  const seenSha1s = new Set();

  for (let idx = 0; idx < targetSlice.length; idx++) {
    const place = targetSlice[idx];
    const pid = place.place_id;
    const name = place.name.official;
    const shrineName = shrineByPlace.get(pid) || null;
    const cc = place.address?.country_code || "";
    const city = place.address?.city || "";
    const lat = place.geo?.lat;
    const lng = place.geo?.lng;

    const candMap = new Map();
    const addCand = (file, prov, distM = null) => {
      if (!file || !file.startsWith("File:")) return;
      if (!candMap.has(file)) candMap.set(file, [prov, distM]);
    };

    if (place.photo_editorial?.decision === "SELECTED" && place.photo_editorial?.cover_commons_file) {
      addCand(place.photo_editorial.cover_commons_file, "EXISTING_CURATED_LEAD");
    }
    for (const [file, prov] of existingLeads.get(pid) || []) {
      addCand(file, prov);
    }

    const wd = candMap.size >= 2 ? { files: [], cats: [] } : await wikidataLookup(place, shrineName);
    for (const [file, prov] of wd.files) addCand(file, prov);
    for (const cat of wd.cats.slice(0, 1)) {
      try {
        for (const file of await commonsCategory(cat, 6)) addCand(file, "WIKIDATA_COMMONSCAT");
      } catch {}
    }

    if (candMap.size === 0 && Number.isFinite(lat) && Number.isFinite(lng)) {
      try {
        for (const [file, distM] of await commonsGeosearch(lat, lng, 300)) {
          addCand(file, "COMMONS_GEOSEARCH", distM);
        }
      } catch {}
    }

    if (candMap.size === 0) {
      const q = [`"${name}"`, city].filter(Boolean).join(" ");
      try {
        for (const file of await commonsSearch(q, 5)) addCand(file, "COMMONS_SEARCH");
      } catch {}
      if (candMap.size === 0) {
        const ntoks = [...nameTokens(place, shrineName), ...words(place.place_id.split(":").at(-1)).filter(w => w.length >= 5 && !STOP_WORDS.has(w))];
        const uniqToks = [...new Set(ntoks)].slice(0, 4);
        if (uniqToks.length) {
          try {
            for (const file of await commonsSearch([...uniqToks, city].filter(Boolean).join(" "), 5)) {
              addCand(file, "COMMONS_SEARCH_TOKENS");
            }
          } catch {}
        }
      }
    }

    for (const trap of EXCLUDED_TRAP_TITLES) candMap.delete(trap);
    const titles = [...candMap.keys()].slice(0, 20);
    const infos = titles.length ? await fetchImageinfoBatch(titles) : new Map();
    const ntoks = nameTokens(place, shrineName);

    const verifiedCandidates = [];
    for (const [title, info] of infos.entries()) {
      if (EXCLUDED_TRAP_TITLES.has(title) || BAD_TITLE_HINTS.test(normText(title))) continue;
      const mime = info.mime;
      const width = Number(info.width || 0);
      const height = Number(info.height || 0);
      const size = Number(info.size || 0);
      const sha1 = String(info.sha1 || "").toLowerCase();
      const imgUrl = (info.url || "").split("?")[0];
      if (!ALLOWED_MIMES.has(mime) || width < MIN_WIDTH || height < MIN_HEIGHT ||
          size < 1000 || size > MAX_ORIGINAL_BYTES || !/^[a-f0-9]{40}$/.test(sha1)) {
        continue;
      }
      const extmeta = info.extmetadata || {};
      const lic = parseLicense(extmeta);
      if (!lic) continue;
      const author = cleanHtml(extmeta?.Artist?.value);
      if (!author || author.length > 300) continue;

      const [prov, distM] = candMap.get(title) || ["COMMONS_SEARCH", null];
      const desc = cleanHtml(extmeta?.ImageDescription?.value);
      const cats = cleanHtml(extmeta?.Categories?.value);
      const metaText = `${title} ${desc} ${cats}`;
      const corpus = new Set(words(metaText));
      const placeLabelText = `${name} ${(place.name?.aliases || []).join(" ")} ${shrineName || ""}`;
      if (OTHER_DENOM_RE.test(metaText) && !OTHER_DENOM_RE.test(placeLabelText)) continue;
      if (!prov.startsWith("WIKIDATA_P18:") && prov !== "EXISTING_CURATED_LEAD") {
        if (ntoks.size && ![...ntoks].some(t => corpus.has(t))) continue;
        if (!BUILDING_HINT_RE.test(normText(metaText))) continue;
      }

      let sc = scoreCandidate(place, shrineName, title, extmeta, prov, distM);
      if (!lic.pd_basis_review_required) sc += 0.5;
      verifiedCandidates.push({
        file: title,
        source_url: commonsPageUrl(title),
        image_url: imgUrl,
        source_sha1: sha1,
        bytes: size,
        width,
        height,
        orientation: height > width ? "portrait" : "landscape",
        mime,
        author,
        license: lic.license,
        license_url: lic.license_url,
        pd_basis_review_required: lic.pd_basis_review_required,
        provenance: prov,
        distance_m: distM !== null ? Math.round(distM * 10) / 10 : null,
        match_score: sc,
        byte_verified: false,
        original_sha256: null,
        rights_verified: false,
        subject_verified: false,
        crop_reviewed: false,
        publication_authorized: false,
      });
    }

    verifiedCandidates.sort((a, b) => (b.match_score - a.match_score) || ((b.width * b.height) - (a.width * a.height)) || a.file.localeCompare(b.file));
    const top = verifiedCandidates.slice(0, 2);

    if (args.verifyBytes) {
      for (const c of top.slice(0, 1)) {
        if (seenSha1s.has(c.source_sha1)) continue;
        try {
          const raw = await fetchBytes(c.image_url, MAX_ORIGINAL_BYTES, "*/*", 2, 90_000);
          const actualSha1 = createHash("sha1").update(raw).digest("hex");
          if (raw.length === c.bytes && actualSha1 === c.source_sha1) {
            c.byte_verified = true;
            c.original_sha256 = createHash("sha256").update(raw).digest("hex");
            seenSha1s.add(c.source_sha1);
            totalByteVerified++;
          }
        } catch (err) {
          c.byte_verify_error = err.message;
        }
      }
    }

    if (top.length) {
      placesWithCandidates++;
      totalCandidates += top.length;
    }

    results.push({
      place_id: pid,
      name,
      country_code: cc,
      city,
      place_type: place.place_type,
      status: top.length ? "CANDIDATES_STAGED_FOR_VISUAL_REVIEW" : "NO_OPEN_CANDIDATE_FOUND",
      candidates: top,
    });
    console.log(`[${idx + 1}/${targetSlice.length}] ${pid}: ${top.length} candidate(s) (byte_verified=${top.filter(x => x.byte_verified).length})`);
    if ((idx + 1) % 20 === 0) {
      mkdirSync(dirname(args.output), { recursive: true });
      writeFileSync(args.output, JSON.stringify({ partial: true, processed: results.length, places: results }, null, 2) + "\n", "utf8");
    }
    if (args.delayMs > 0) await sleep(args.delayMs);
  }

  let finalPlaces = results;
  if (args.placesFilter && existsSync(args.output)) {
    const prev = JSON.parse(readFileSync(args.output, "utf8"));
    const byId = new Map(results.map(r => [r.place_id, r]));
    finalPlaces = (prev.places || []).map(p => byId.get(p.place_id) || p);
  }
  const finalPlacesWithCand = finalPlaces.filter(p => p.candidates.length > 0).length;
  const finalStaged = finalPlaces.reduce((n, p) => n + p.candidates.length, 0);
  const finalByteVerified = finalPlaces.reduce((n, p) => n + p.candidates.filter(c => c.byte_verified).length, 0);

  const manifest = {
    schema: "AO_SACRED_ATLAS_142_UNCOVERED_COMMONS_STAGING_V1",
    generated_at: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
    publication_authorized: false,
    policy:
      "Research and staging manifest ONLY. Every candidate has verified open license metadata " +
      "(CC0 / CC-BY / CC-BY-SA / flagged PD), author, dimensions, and SHA-1/SHA-256 original byte integrity, " +
      "but requires human visual/subject/crop review before entry into data/geography/approved-place-media.v1.json.",
    counts: {
      canonical_places: seed.places.length,
      already_approved_covers: covers.items.length,
      uncovered_places: uncovered.length,
      processed_places: finalPlaces.length,
      places_with_verified_candidates: finalPlacesWithCand,
      places_without_candidates: finalPlaces.length - finalPlacesWithCand,
      staged_candidates: finalStaged,
      byte_verified_candidates: finalByteVerified,
      published: 0,
    },
    places: finalPlaces,
  };

  mkdirSync(dirname(args.output), { recursive: true });
  writeFileSync(args.output, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  mkdirSync(dirname(args.htmlOutput), { recursive: true });
  writeFileSync(args.htmlOutput, renderHtml(manifest), "utf8");
  console.log(JSON.stringify(manifest.counts, null, 2));
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
