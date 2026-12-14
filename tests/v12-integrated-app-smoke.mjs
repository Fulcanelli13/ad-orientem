import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const appDir = join(root, "app");

// 1. Offline packs manifest: every listed file must exist on disk
const packs = JSON.parse(readFileSync(join(appDir, "offline-packs.json"), "utf8"));
assert.equal(packs.version, "v1.3AB-integrated-1");
let missingPackFiles = [];
for (const pk of packs.packs || []) {
  for (const rel of pk.files || []) {
    if (!existsSync(join(appDir, rel))) missingPackFiles.push(`${pk.id}:${rel}`);
  }
}
assert.deepEqual(missingPackFiles, [], "Missing files in offline-packs.json: " + missingPackFiles.slice(0, 10).join(", "));

// 2. Velázquez Coronation + ad-orientem-production master paintings bound in slot-images.js
const { SLOT_IMAGES } = await import("../app/src/art/slot-images.js");
assert.ok(Object.keys(SLOT_IMAGES).length >= 75, "Expected >= 75 bound approved slot images");
assert.ok(SLOT_IMAGES["STG-pray.rosary-16"], "STG-pray.rosary-16 (Coronation) must be bound");
assert.ok(existsSync(join(appDir, SLOT_IMAGES["STG-pray.rosary-16"].src)), "Velazquez Coronation WebP must exist");

const { ART_REGISTRY } = await import("../app/src/art/art-registry.data.js");
assert.equal(ART_REGISTRY.slots["STG-pray.rosary-16"].state, "APPROVED_EXACT_PHOTO_PENDING");
assert.equal(ART_REGISTRY.rosary.glo5.state, "APPROVED_EXACT_PHOTO_PENDING");

// 3. St. Andrew 5 Gregorian Proper scores exported with exact Proper slot keys
const stAndrew = JSON.parse(readFileSync(join(appDir, "src/mass/st-andrew-proper-scores.json"), "utf8"));
for (const date of ["2026-11-30", "2027-11-30"]) {
  const slots = Object.keys(stAndrew[date]?.["0"] || {});
  assert.deepEqual(slots.sort(), ["ALLELUIA_TRACT_SEQUENCE", "COMMUNION", "GRADUAL", "INTROIT", "OFFERTORY"]);
}

// 4. Live Atlas media & Schola bridges wired in HTML entrypoints and target data exists
const atlasHtml = readFileSync(join(appDir, "atlas.html"), "utf8");
assert.ok(atlasHtml.includes("src/find/live-atlas-bridge.js"), "atlas.html must load live-atlas-bridge.js");
const massHtml = readFileSync(join(appDir, "mass.html"), "utf8");
assert.ok(massHtml.includes("src/mass/live-schola-bridge.js"), "mass.html must load live-schola-bridge.js");

const placeMedia = JSON.parse(readFileSync(join(root, "data/geography/approved-place-media.v1.json"), "utf8"));
const venueMedia = JSON.parse(readFileSync(join(root, "data/directory/approved-venue-media.v1.json"), "utf8"));
assert.ok(placeMedia.items.length >= 481, "Expected >= 481 approved Sacred Place covers");
assert.ok(venueMedia.items.length >= 149, "Expected >= 149 approved TLM venue covers");

// 5. Privacy policy, manifest, service worker, Community v1.3B, Catena/Guides/Apostolate v1.3A present
for (const rel of [
  "index.html", "privacy.html", "manifest.webmanifest", "sw.js", "offline-packs.json",
  "community.html", "src/community/community-ui.js", "src/community/community-service.js",
  "src/community/backbone/prayer-session.js", "src/community/backbone/noticeboard.js",
  "catena.html", "src/scripture/catena-ui.js", "data/scripture/catena/chunks/manifest.v1.json",
  "guides.html", "src/learn/guides-ui.js", "src/learn/data/guides-pius.json",
  "src/learn/data/guides-chanoine.json", "src/learn/data/guides-sacristan.json",
  "apostolate.html", "src/learn/apostolate-ui.js",
]) {
  assert.ok(existsSync(join(appDir, rel)), "Missing required app file: " + rel);
}
const routerSrc = readFileSync(join(appDir, "src/app/door-router.js"), "utf8");
for (const page of ["community.html", "catena.html", "guides.html", "apostolate.html"]) {
  assert.ok(routerSrc.includes(page), "door-router.js must register " + page);
}

console.log("PASS v12-integrated-app-smoke:", {
  packVersion: packs.version,
  packs: packs.packs.map((p) => `${p.id}:${p.files.length}`),
  boundRosarySlots: Object.keys(SLOT_IMAGES).length,
  placeCovers: placeMedia.items.length,
  venueCovers: venueMedia.items.length,
});
