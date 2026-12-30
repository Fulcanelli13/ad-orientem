/* Contract test for Capacitor iOS/Android packaging prep ($0 GitHub Actions spend). */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

// 1. capacitor.config.json validation
const capPath = path.join(ROOT, "capacitor.config.json");
assert.ok(fs.existsSync(capPath), "capacitor.config.json must exist");
const cap = JSON.parse(fs.readFileSync(capPath, "utf8"));
assert.ok(typeof cap.appId === "string" && cap.appId.includes("."), "capacitor.config.json appId required");
assert.equal(cap.appName, "Ad Orientem", "capacitor.config.json appName must be Ad Orientem");
assert.equal(cap.webDir, "dist/mobile-web", "capacitor.config.json webDir must be dist/mobile-web");

// 2. Build lean mobile bundle and assert store-ready size and critical files
const stdout = execFileSync(process.execPath, ["tools/build-mobile-bundle.mjs", "--mode=lean"], {
  cwd: ROOT,
  encoding: "utf8"
});
const report = JSON.parse(stdout.trim());
assert.equal(report.mode, "lean");
assert.equal(report.storeBudgetOk, true, `lean bundle must stay under budget (${report.megabytes} MB)`);
assert.ok(report.megabytes < 150, `lean bundle must be < 150 MB (got ${report.megabytes} MB)`);

const mobileIndex = fs.readFileSync(path.join(ROOT, "dist/mobile-web/index.html"), "utf8");
assert.ok(mobileIndex.includes("src/app/native-bridge.js"), "dist/mobile-web/index.html must load native-bridge.js");
assert.ok(fs.existsSync(path.join(ROOT, "dist/mobile-web/src/pray/slot-plates.data.js")), "slot-plates.data.js must exist in dist/mobile-web");
assert.ok(fs.existsSync(path.join(ROOT, "dist/mobile-web/src/app/native-bridge.js")), "native-bridge.js must exist in dist/mobile-web");

// 3. Enforce $0 GitHub Actions spend: no native Capacitor/Android/iOS build workflows
const wfDir = path.join(ROOT, ".github/workflows");
const forbidden = fs.readdirSync(wfDir).filter(f => /(capacitor|android|ios)/i.test(f));
assert.deepEqual(forbidden, [], `Unexpected native mobile CI workflows found: ${forbidden.join(", ")}`);

console.log("PASS mobile-capacitor-packaging-contract:", report);
