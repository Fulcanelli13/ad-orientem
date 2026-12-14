import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { eligibleVenueImage } from "../src/find/directory-card.js";

const read = (p) => JSON.parse(readFileSync(new URL("../" + p, import.meta.url), "utf8"));

const intake = read("data/directory/research/tlm-commons-photo-intake-20261207.v1.json");
const cl2 = read("data/directory/generated/cl2-physical-site-index.v1.json");
const approvedVenue = read("data/directory/approved-venue-media.v1.json");
const geo = read("data/geography/seed-registry.v1.json");
const matrix = read("data/directory/cl2-source-site-category-matrix-20261111.v1.json");
const witnesses = read("data/directory/cl2-exact-venue-category-witnesses-20261111.v1.json");

const LICENSE_URLS = new Map([
  ["PUBLIC_DOMAIN", "https://creativecommons.org/publicdomain/mark/1.0/"],
  ["CC0-1.0", "https://creativecommons.org/publicdomain/zero/1.0/"],
  ["CC-BY-2.0", "https://creativecommons.org/licenses/by/2.0/"],
  ["CC-BY-2.5", "https://creativecommons.org/licenses/by/2.5/"],
  ["CC-BY-3.0", "https://creativecommons.org/licenses/by/3.0/"],
  ["CC-BY-4.0", "https://creativecommons.org/licenses/by/4.0/"],
  ["CC-BY-SA-2.0", "https://creativecommons.org/licenses/by-sa/2.0/"],
  ["CC-BY-SA-2.5", "https://creativecommons.org/licenses/by-sa/2.5/"],
  ["CC-BY-SA-3.0", "https://creativecommons.org/licenses/by-sa/3.0/"],
  ["CC-BY-SA-4.0", "https://creativecommons.org/licenses/by-sa/4.0/"],
]);

assert.equal(intake.schema, "AO_TLM_COMMONS_PHOTO_INTAKE_V1");
assert.equal(intake.state, "VERIFIED_CANDIDATES_PENDING_VISUAL_SIGNOFF_NOT_APPROVED");
assert.equal(intake.counts.publication_approved, 0);
assert.equal(intake.counts.bytes_verified_staged_candidates, intake.entries.length);
assert.equal(intake.counts.api_verified_pending_bytes, intake.api_verified_pending_bytes.length);
assert.equal(intake.counts.held, intake.held.length);
assert.equal(approvedVenue.items.length, 28 + intake.entries.length + intake.api_verified_pending_bytes.length, "Approved venue media count must reflect 28 prior + 121 promoted Commons covers");

const cl2ByAnchor = new Map(cl2.records.map((r) => [r[0], r]));
const matByLabel = new Map(matrix.rows.map((r) => [r[0], r]));
const witByAnchor = new Map(witnesses.records.map((r) => [r.cl2_anchor, r]));
const approvedVenues = new Set(approvedVenue.items.map((x) => x.venue_id));
const linkedVenues = new Set(
  geo.directoryPlaceLinks.filter((l) => l.confidence === "CONFIRMED" && l.relationship === "LOCATED_AT").map((l) => l.venue_id)
);

const seenAnchors = new Set();
const seenVenues = new Set();
const seenSha1 = new Set();

for (const group of [
  { rows: intake.entries, expectBytes: true },
  { rows: intake.api_verified_pending_bytes, expectBytes: false },
]) {
  for (const item of group.rows) {
    assert.ok(!seenAnchors.has(item.cl2_anchor), "Duplicate anchor " + item.cl2_anchor);
    assert.ok(!seenVenues.has(item.venue_id), "Duplicate venue " + item.venue_id);
    assert.ok(!seenSha1.has(item.source_sha1), "Duplicate source SHA1 " + item.source_sha1);
    seenAnchors.add(item.cl2_anchor);
    seenVenues.add(item.venue_id);
    seenSha1.add(item.source_sha1);

    const row = cl2ByAnchor.get(item.cl2_anchor);
    assert.ok(row && row[1].includes(item.venue_id), "CL2 anchor/venue mismatch " + item.cl2_anchor);
    const lane = witByAnchor.get(item.cl2_anchor)?.visual_lane ?? matByLabel.get(row[5])?.[4];
    assert.equal(lane, "DIOCESAN_PHOTO", "Candidate outside DIOCESAN_PHOTO lane: " + item.cl2_anchor);
    assert.ok(approvedVenues.has(item.venue_id), "Promoted intake candidate missing from approved-venue-media: " + item.venue_id);
    assert.ok(!linkedVenues.has(item.venue_id), "Candidate already has confirmed Place link: " + item.venue_id);

    assert.equal(item.publication_approved, false);
    assert.equal(item.rights_verified, false);
    assert.equal(item.subject_verified, false);
    assert.equal(item.crop_reviewed, false);
    assert.equal(eligibleVenueImage(item, item.venue_id), false, "Staged candidate must fail production gate");

    assert.match(item.source_url, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    assert.match(item.image_url, /^https:\/\/upload\.wikimedia\.org\//);
    assert.match(item.source_sha1, /^[a-f0-9]{40}$/);
    assert.equal(LICENSE_URLS.get(item.license), item.license_url, "Canonical license URL mismatch");
    assert.ok(item.credit && !/^(own work|unknown|anonymous)$/i.test(item.credit), "Invalid credit: " + item.credit);
    assert.ok(item.width >= 640 && item.height >= 640, "Insufficient dimensions: " + item.cl2_anchor);

    if (group.expectBytes) {
      assert.equal(item.status, "STAGED_CANDIDATE_NOT_APPROVED");
      assert.equal(item.bytes_verified, true);
      assert.match(item.original_sha256, /^[a-f0-9]{64}$/);
      assert.ok(item.original_bytes > 0);
    } else {
      assert.equal(item.status, "API_VERIFIED_BYTES_PENDING");
      assert.equal(item.bytes_verified, false);
    }
  }
}

for (const h of intake.held) {
  assert.ok(!approvedVenues.has(h.venue_id), "Held intake venue must remain excluded: " + h.venue_id);
}
console.log(
  `PASS TLM Commons photo intake: ${intake.entries.length} byte-verified + ${intake.api_verified_pending_bytes.length} API-verified promoted (${approvedVenue.items.length} total approved), ${intake.held.length} held`
);
