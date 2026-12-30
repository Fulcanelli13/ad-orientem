/* Deterministic Capacitor web-bundle builder for Ad Orientem (iOS & Android).
   Usage:
     node tools/build-mobile-bundle.mjs            # lean (~108 MB, Store-ready)
     node tools/build-mobile-bundle.mjs --mode=full # full (~234 MB, includes local high-res Atlas covers)
   Enforces <= 150 MB budget in lean mode. */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const APP_DIR = path.join(ROOT, "app");
const OUT_DIR = path.join(ROOT, "dist", "mobile-web");
const LEAN_MAX_MB = 150;

const modeArg = process.argv.find(a => a.startsWith("--mode="));
const mode = modeArg ? modeArg.split("=")[1] : "lean";
if (mode !== "lean" && mode !== "full") {
  console.error(`Invalid --mode=${mode}. Expected "lean" or "full".`);
  process.exit(1);
}

const SKIP_FILE = name => name === ".DS_Store" || name === "Thumbs.db" || name.endsWith(".meta.json");

function copyRecursive(src, dest) {
  let files = 0;
  let bytes = 0;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (SKIP_FILE(entry.name)) continue;
    const sp = path.join(src, entry.name);
    const dp = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      const sub = copyRecursive(sp, dp);
      files += sub.files;
      bytes += sub.bytes;
    } else {
      fs.copyFileSync(sp, dp);
      files++;
      bytes += fs.statSync(dp).size;
    }
  }
  return { files, bytes };
}

function copyFile(relPath) {
  const sp = path.join(ROOT, relPath);
  const dp = path.join(OUT_DIR, relPath);
  if (!fs.existsSync(sp)) {
    throw new Error(`Missing required source file for full mode: ${relPath}`);
  }
  fs.mkdirSync(path.dirname(dp), { recursive: true });
  fs.copyFileSync(sp, dp);
  return { files: 1, bytes: fs.statSync(dp).size };
}

fs.rmSync(OUT_DIR, { recursive: true, force: true });
let { files, bytes } = copyRecursive(APP_DIR, OUT_DIR);

if (mode === "full") {
  const manifests = [
    "data/geography/approved-place-media.v1.json",
    "data/geography/approved-place-gallery.v1.json",
    "data/directory/approved-venue-media.v1.json"
  ];
  const seen = new Set();
  for (const mPath of manifests) {
    const mRes = copyFile(mPath);
    files += mRes.files;
    bytes += mRes.bytes;
    const data = JSON.parse(fs.readFileSync(path.join(ROOT, mPath), "utf8"));
    for (const item of data.items || []) {
      if (item?.status !== "APPROVED" || !item.asset_path) continue;
      const rel = item.asset_path.replace(/^\.?\//, "");
      if (seen.has(rel)) continue;
      seen.add(rel);
      const r = copyFile(rel);
      files += r.files;
      bytes += r.bytes;
    }
  }
}

const REQUIRED = [
  "index.html",
  "manifest.webmanifest",
  "offline-packs.json",
  "assets/pwa/ao-install-512.png",
  "src/app/native-bridge.js",
  "src/pray/slot-plates.data.js",
  "src/find/atlas.js",
  "mass-live.html"
];
const missing = REQUIRED.filter(rel => !fs.existsSync(path.join(OUT_DIR, rel)));
if (missing.length) {
  console.error("Missing required files in dist/mobile-web:", missing);
  process.exit(1);
}

const megabytes = +(bytes / 1048576).toFixed(2);
const storeBudgetOk = mode === "full" ? true : megabytes <= LEAN_MAX_MB;

console.log(JSON.stringify({
  mode,
  outDir: "dist/mobile-web",
  files,
  megabytes,
  leanLimitMb: LEAN_MAX_MB,
  storeBudgetOk
}));

if (!storeBudgetOk) {
  console.error(`Lean mobile bundle exceeds ${LEAN_MAX_MB} MB budget (${megabytes} MB).`);
  process.exit(1);
}
