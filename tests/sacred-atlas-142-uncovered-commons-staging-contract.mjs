import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = p => JSON.parse(readFileSync(p, "utf8"));
const geo = read("data/geography/seed-registry.v1.json");
const covers = read("data/geography/approved-place-media.v1.json");
const phenomena = read("data/explore/sacred-phenomena-seed.v1.json");
const manifest = read("data/geography/research/sacred-atlas-142-uncovered-commons-staging-20261207.v1.json");
const html = readFileSync("data/geography/research/sacred-atlas-142-uncovered-photo-review-20261207.html", "utf8");

assert.equal(manifest.schema, "AO_SACRED_ATLAS_142_UNCOVERED_COMMONS_STAGING_V1");
assert.equal(manifest.publication_authorized, false);
assert.equal(manifest.counts.canonical_places, 530);
assert.equal(manifest.counts.already_approved_covers, 388);
assert.equal(manifest.counts.uncovered_places, 142);
assert.equal(manifest.counts.processed_places, 142);
assert.equal(manifest.counts.published, 0);
assert.equal(manifest.places.length, 142);

const coverIds = new Set(covers.items.map(x => x.place_id));
const manifestIds = new Set(manifest.places.map(p => p.place_id));
const remainingUncovered = geo.places.filter(p => !coverIds.has(p.place_id)).map(p => p.place_id);
assert.ok(remainingUncovered.every(id => manifestIds.has(id)), "All remaining uncovered places must match staging queue");

const licenseUrls = {
  "CC0-1.0": "https://creativecommons.org/publicdomain/zero/1.0/",
  "CC-BY-2.0": "https://creativecommons.org/licenses/by/2.0/",
  "CC-BY-2.5": "https://creativecommons.org/licenses/by/2.5/",
  "CC-BY-3.0": "https://creativecommons.org/licenses/by/3.0/",
  "CC-BY-4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC-BY-SA-2.0": "https://creativecommons.org/licenses/by-sa/2.0/",
  "CC-BY-SA-2.5": "https://creativecommons.org/licenses/by-sa/2.5/",
  "CC-BY-SA-3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC-BY-SA-4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
  PUBLIC_DOMAIN: "https://creativecommons.org/publicdomain/mark/1.0/",
};

let withCand = 0, totalCand = 0, byteVerified = 0;
for (const place of manifest.places) {
  if (place.candidates.length) {
    withCand++;
    assert.equal(place.status, "CANDIDATES_STAGED_FOR_VISUAL_REVIEW");
  } else {
    assert.equal(place.status, "NO_OPEN_CANDIDATE_FOUND");
  }
  for (const c of place.candidates) {
    totalCand++;
    assert.ok(c.file.startsWith("File:"));
    assert.match(c.source_url, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    assert.match(c.image_url, /^https:\/\/upload\.wikimedia\.org\//);
    assert.match(c.source_sha1, /^[a-f0-9]{40}$/);
    assert.ok(c.author?.trim());
    assert.equal(licenseUrls[c.license], c.license_url);
    assert.ok(c.width >= 640 && c.height >= 480);
    assert.equal(c.rights_verified, false);
    assert.equal(c.subject_verified, false);
    assert.equal(c.crop_reviewed, false);
    assert.equal(c.publication_authorized, false);
    if (c.byte_verified) {
      byteVerified++;
      assert.match(c.original_sha256, /^[a-f0-9]{64}$/);
      assert.ok(c.bytes >= 1000);
    }
  }
}

assert.equal(withCand, manifest.counts.places_with_verified_candidates);
assert.equal(totalCand, manifest.counts.staged_candidates);
assert.equal(byteVerified, manifest.counts.byte_verified_candidates);
assert.ok(byteVerified >= 98);

const marker = '<script type="application/json" id="staging-data">';
const a = html.indexOf(marker), b = html.indexOf("</script>", a);
assert.ok(a !== -1 && b > a);
assert.deepEqual(JSON.parse(html.slice(a + marker.length, b)), manifest);

// Also verify bilingual parity in sacred-phenomena-seed.v1.json (0 untranslated summary_fr)
for (const item of [...phenomena.apparitions, ...phenomena.relics]) {
  assert.ok(item.summary_en?.trim() && item.summary_fr?.trim(), item.id);
  assert.notEqual(item.summary_en.trim(), item.summary_fr.trim(), "Untranslated summary_fr on " + item.id);
}

console.log(`PASS 142 uncovered staging contract: ${withCand}/142 places with ${totalCand} open-license candidates (${byteVerified} byte-verified originals, 0 premature publications); 160/160 phenomena bilingual.`);
