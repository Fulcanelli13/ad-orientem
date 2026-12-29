// Deterministic Graduale Romanum (1961) proper-scores corpus compiler.
// Preserves all existing curated dates in app/src/mass/proper-scores.json,
// merges st-andrew-proper-scores.json, adds Asperges/Vidi aquam from m05 CC0,
// attaches Sequences (.gabc), and strictly matches all remaining READY dates
// from data/mass/chant-corpus/gr1961-proper-*.json (1,195 chants).
//
// Usage: node tools/build_proper_scores_corpus.mjs

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const PROPER_SCORES_PATH = path.join(ROOT, "app/src/mass/proper-scores.json");
const ST_ANDREW_PATH = path.join(ROOT, "app/src/mass/st-andrew-proper-scores.json");
const CORPUS_DIR = path.join(ROOT, "data/mass/chant-corpus");
const M05_PATH = path.join(ROOT, "data/research/mass-music-m05-cc0-gabc-seven-20261031.v1.json");
const INDEX_PATH = path.join(ROOT, "app/src/mass/propers/index.json");
const PROPERS_DIR = path.join(ROOT, "app/src/mass/propers");

const sha256 = s => crypto.createHash("sha256").update(String(s || ""), "utf8").digest("hex");

const norm = s =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/æ/g, "ae")
    .replace(/œ/g, "oe")
    .replace(/v/g, "u")
    .replace(/j/g, "i")
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const gabcLyrics = gabc => {
  const parts = String(gabc || "").split("%%");
  const body = parts.length > 1 ? parts.slice(1).join(" ") : parts[0];
  return norm(
    body
      .replace(/<[^>]+>/g, " ")
      .replace(/\([^)]*\)/g, "")
      .replace(/\*/g, " ")
  );
};

// Strip leading Scripture references (e.g. "Ps 79:4; 79:2", "Zach 9:9", "Ps:79:2-3")
function cleanSlotLatin(raw) {
  const lines = String(raw || "")
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(Boolean);
  const kept = [];
  for (const l of lines) {
    if (/^(?:[1-4]\s+)?[A-Za-z][A-Za-z.\s]{0,18}:?\s*\d+[\d:,;\s–-]*\.?$/.test(l)) continue;
    if (/^_+$/.test(l)) continue;
    kept.push(l);
  }
  return norm(
    kept
      .join(" ")
      .replace(/[℣℟]\.?/g, " ")
      .replace(/^\s*allel[uú][ij]a[.,!\s]+allel[uú][ij]a[.,!\s]*/i, "")
      .replace(/^\s*allel[uú][ij]a[.,!\s]+/i, "")
  );
}

// 1. Read existing proper-scores.json (preserve curated days)
const ps = JSON.parse(fs.readFileSync(PROPER_SCORES_PATH, "utf8"));
const curatedDates = new Set(Object.keys(ps.days || {}));
const days = Object.assign({}, ps.days || {});

// 2. Merge St Andrew proper scores
if (fs.existsSync(ST_ANDREW_PATH)) {
  const sta = JSON.parse(fs.readFileSync(ST_ANDREW_PATH, "utf8"));
  for (const [d, val] of Object.entries(sta)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) continue;
    if (days[d]) continue;
    const normDay = {};
    for (const [fi, slots] of Object.entries(val)) {
      normDay[fi] = {};
      for (const [slot, arr] of Object.entries(slots)) {
        normDay[fi][slot] = (Array.isArray(arr) ? arr : []).map(it => ({
          role: slot === "ALLELUIA_TRACT_SEQUENCE" ? "ALLELUIA" : slot,
          incipit: String(it.title || it.incipit || "").replace(/\s*\((?:Intr|Grad|Off|Co)\.\)\s*/i, "").trim(),
          gregobaseId: Number(String(it.id || "").replace(/\D+/g, "")) || null,
          mode: it.mode || null,
          page: it.witness || null,
          witness: "Graduale Romanum (Solesmes, 1961)",
          transcriber: null,
          sourceUrl: it.sourceUrl || null,
          gabc: it.gabc,
          gabcSha256: sha256(it.gabc),
          status: "RESEARCH_TRANSCRIPTION_NOT_FACSIMILE_APPROVED",
          selection: "app/src/mass/st-andrew-proper-scores.json"
        }));
      }
    }
    days[d] = normDay;
    curatedDates.add(d);
  }
}

// 3. Extract Asperges me & Vidi aquam from m05 CC0
let asperges = ps.asperges || null;
if (fs.existsSync(M05_PATH)) {
  const m05 = JSON.parse(fs.readFileSync(M05_PATH, "utf8"));
  const findM05 = id => (m05.scores || []).find(s => s && s.id === id && s.gabc);
  const toEntry = (s, incipit, mode) => ({
    role: "ASPERGES",
    incipit,
    gregobaseId: s.sourceId || null,
    mode,
    page: s.id === "ASPERGES_PASCHAL" ? "2*" : "1*",
    witness: s.sourceFolio || "Graduale Romanum (Solesmes, 1961)",
    sourceUrl: s.sourceId ? `https://gregobase.selapa.net/chant.php?id=${s.sourceId}` : null,
    gabc: s.gabc,
    gabcSha256: sha256(s.gabc),
    status: "RESEARCH_TRANSCRIPTION_NOT_FACSIMILE_APPROVED",
    selection: "data/research/mass-music-m05-cc0-gabc-seven-20261031.v1.json"
  });
  const nrm = findM05("ASPERGES_NORMAL");
  const pas = findM05("ASPERGES_PASCHAL");
  if (nrm && pas) {
    asperges = {
      normal: toEntry(nrm, "Asperges me", "7"),
      paschal: toEntry(pas, "Vidi aquam", "8")
    };
  }
}

// 4. Load 5 Sequences
const SEQ_MAP = [
  { file: "gr1961-sequence-1198.gabc", key: "dies_irae", incipit: "Dies iræ", mode: "1", gregobaseId: 1198, page: "96*", test: (p, d) => !!p.isRequiem || d === "2026-11-02" || /Requiem|All Souls|Defunct/i.test(String(p.name || "")) },
  { file: "gr1961-sequence-1086.gabc", key: "victimae_paschali", incipit: "Victimæ paschali laudes", mode: "1", gregobaseId: 1086, page: "242", test: p => /Easter Sunday|Resurrection|Dominica Resurrectionis|Easter (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)/i.test(String(p.name || "")) },
  { file: "gr1961-sequence-68.gabc", key: "veni_sancte", incipit: "Veni Sancte Spiritus", mode: "1", gregobaseId: 68, page: "287", test: p => /Pentecost|Whit/i.test(String(p.name || "")) && !/after Pentecost/i.test(String(p.name || "")) },
  { file: "gr1961-sequence-308.gabc", key: "lauda_sion", incipit: "Lauda Sion", mode: "7", gregobaseId: 308, page: "306", test: p => /Corpus Christi/i.test(String(p.name || "")) },
  { file: "gr1961-sequence-681.gabc", key: "stabat_mater", incipit: "Stabat Mater", mode: "2", gregobaseId: 681, page: "619", test: p => /Seven Sorrows|Septem Dolorum/i.test(String(p.name || "")) }
];
const SEQUENCES = SEQ_MAP.map(sm => {
  const full = path.join(CORPUS_DIR, sm.file);
  if (!fs.existsSync(full)) return null;
  const gabc = fs.readFileSync(full, "utf8").trim();
  return {
    ...sm,
    entry: {
      role: "SEQUENCE",
      incipit: sm.incipit,
      gregobaseId: sm.gregobaseId,
      mode: sm.mode,
      page: sm.page,
      witness: "Graduale Romanum (Solesmes, 1961)",
      sourceUrl: `https://gregobase.selapa.net/chant.php?id=${sm.gregobaseId}`,
      gabc,
      gabcSha256: sha256(gabc),
      status: "RESEARCH_TRANSCRIPTION_NOT_FACSIMILE_APPROVED",
      corpusFile: "data/mass/chant-corpus/" + sm.file
    }
  };
}).filter(Boolean);

// 5. Load all 1,195 corpus chants
const corpusFiles = fs.readdirSync(CORPUS_DIR).filter(f => /^gr1961-proper-\d+\.json$/.test(f)).sort();
const byPart = { in: [], gr: [], al: [], tr: [], of: [], co: [] };
let corpusTotal = 0;
for (const f of corpusFiles) {
  const j = JSON.parse(fs.readFileSync(path.join(CORPUS_DIR, f), "utf8"));
  const arr = Array.isArray(j) ? j : (j.chants || j.entries || j.items || []);
  for (const c of arr) {
    if (!c || !c.gabc) continue;
    corpusTotal++;
    const op = String(c.officePart || "").toLowerCase();
    if (!byPart[op]) continue;
    const ly = gabcLyrics(c.gabc);
    const titleClean = String(c.title || c.incipit || "").replace(/\s*\([^)]*\)\s*/g, " ").trim();
    const titleN = norm(titleClean);
    const incN = norm(String(c.incipit || "").replace(/\s*\([^)]*\)\s*/g, " "));
    byPart[op].push({ c, _file: f, ly, titleN, incN });
  }
}

function matchChant(rawText, ops) {
  const cleaned = cleanSlotLatin(rawText);
  if (!cleaned) return null;
  const words = cleaned.split(" ").filter(Boolean);
  if (words.length < 2) return null;
  const w5 = words.slice(0, 5).join(" ");
  const w4 = words.slice(0, 4).join(" ");
  const w3 = words.slice(0, 3).join(" ");
  const w2 = words.slice(0, 2).join(" ");

  for (const op of ops) {
    const pool = byPart[op];
    // Strict prefix / exact incipit matches first to prevent false positives
    let hit =
      (w5.length >= 18 && pool.find(e => e.ly.startsWith(w5))) ||
      (w4.length >= 14 && pool.find(e => e.ly.startsWith(w4))) ||
      (w4.length >= 14 && pool.find(e => e.titleN.startsWith(w4) || e.incN.startsWith(w4))) ||
      (w3.length >= 11 && pool.find(e => e.ly.startsWith(w3))) ||
      (w3.length >= 11 && pool.find(e => e.titleN.startsWith(w3) || e.incN.startsWith(w3))) ||
      (w2.length >= 9 && pool.find(e => e.titleN === w2 || e.incN === w2));
    if (hit) return { op, hit };
  }
  return null;
}

const OP_TO_ROLE = { in: "INTROIT", gr: "GRADUAL", al: "ALLELUIA", tr: "TRACT", of: "OFFERTORY", co: "COMMUNION" };
function corpusEntry(m) {
  const c = m.hit.c;
  const incipit = String(c.incipit || c.title || "")
    .replace(/\s*\((?:Intr|Grad|Off|Co|Al|Tr)\.\)\s*/i, "")
    .trim();
  return {
    role: OP_TO_ROLE[m.op] || m.op.toUpperCase(),
    incipit,
    gregobaseId: c.gregobaseId || Number(String(c.id || "").replace(/\D+/g, "")) || null,
    mode: c.mode || null,
    page: c.gradualeRomanum1961Page || null,
    witness: "Graduale Romanum (Solesmes, 1961)",
    transcriber: c.transcriber || null,
    sourceUrl: c.sourceUrl || (c.gregobaseId ? `https://gregobase.selapa.net/chant.php?id=${c.gregobaseId}` : null),
    gabc: c.gabc,
    gabcSha256: c.sha256 || sha256(c.gabc),
    status: "RESEARCH_TRANSCRIPTION_NOT_FACSIMILE_APPROVED",
    corpusFile: "data/mass/chant-corpus/" + m.hit._file
  };
}

// 6. Compile all READY dates & Masses from index.json + pack-*.json
const idx = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));
const packs = new Map();
const getPack = file => {
  const m = file.slice(0, 7);
  if (!packs.has(m)) {
    packs.set(m, JSON.parse(fs.readFileSync(path.join(PROPERS_DIR, "pack-" + m + ".json"), "utf8")));
  }
  return packs.get(m).files[file];
};

const slotOps = {
  INTROIT: ["in"],
  GRADUAL: ["gr"],
  ALLELUIA_TRACT_SEQUENCE: ["al", "tr"],
  OFFERTORY: ["of"],
  COMMUNION: ["co"]
};

let addedDates = 0;
let addedSlots = 0;
let addedSequences = 0;
let addedEmbeddedAlleluias = 0;

for (const d of idx.dates || []) {
  if (d.status !== "READY") continue;
  const dateKey = d.date;
  const isCurated = curatedDates.has(dateKey);

  for (let fi = 0; fi < (d.files || []).length; fi++) {
    const p = getPack(d.files[fi].file);
    if (!p || !p.slots) continue;
    const fiKey = String(fi);

    if (!isCurated) {
      let wroteAny = false;
      const fiObj = (days[dateKey] && days[dateKey][fiKey]) ? Object.assign({}, days[dateKey][fiKey]) : {};

      for (const [slot, ops] of Object.entries(slotOps)) {
        const sl = p.slots[slot];
        const la = (sl?.paras?.SUNG || sl?.paras?.LOW || []).map(x => x.la || "").join("\n");
        if (la.trim()) {
          const m = matchChant(la, ops);
          if (m) {
            fiObj[slot] = [corpusEntry(m)];
            addedSlots++;
            wroteAny = true;
          }
        }
      }

      // Check for embedded Alleluia verse inside GRADUAL when ALLELUIA_TRACT_SEQUENCE wasn't populated
      if (!fiObj.ALLELUIA_TRACT_SEQUENCE || fiObj.ALLELUIA_TRACT_SEQUENCE.length === 0) {
        const grLa = (p.slots.GRADUAL?.paras?.SUNG || p.slots.GRADUAL?.paras?.LOW || []).map(x => x.la || "").join("\n");
        const alIdx = grLa.search(/Allel[uú][ij]a[.,\s]+allel[uú][ij]a[.,\s]+/i);
        if (alIdx >= 0) {
          const alTail = grLa.slice(alIdx);
          const m = matchChant(alTail, ["al"]);
          if (m) {
            fiObj.ALLELUIA_TRACT_SEQUENCE = [corpusEntry(m)];
            addedEmbeddedAlleluias++;
            wroteAny = true;
          }
        }
      }

      // Special fallback: BVM "Salve, Sancta Parens" Saturday/Presentation Masses whose pack slots are empty
      if (!fiObj.INTROIT && /Salve,\s*Sancta Parens|Presentation of the Blessed Virgin Mary/i.test(String(p.name || ""))) {
        const salveHit = byPart.in.find(e => e.c.gregobaseId === 1140);
        if (salveHit) {
          fiObj.INTROIT = [corpusEntry({ op: "in", hit: salveHit })];
          addedSlots++;
          wroteAny = true;
        }
      }

      if (wroteAny) {
        if (!days[dateKey]) { days[dateKey] = {}; addedDates++; }
        days[dateKey][fiKey] = fiObj;
      }
    }

    // Attach applicable Sequences to BOTH curated and newly compiled Masses (if not already present)
    for (const seq of SEQUENCES) {
      if (!seq.test(p, dateKey)) continue;
      if (!days[dateKey]) days[dateKey] = {};
      if (!days[dateKey][fiKey]) days[dateKey][fiKey] = {};
      const existing = Array.isArray(days[dateKey][fiKey].ALLELUIA_TRACT_SEQUENCE)
        ? days[dateKey][fiKey].ALLELUIA_TRACT_SEQUENCE
        : [];
      if (!existing.some(x => x && x.role === "SEQUENCE" && x.gregobaseId === seq.gregobaseId)) {
        days[dateKey][fiKey].ALLELUIA_TRACT_SEQUENCE = [...existing, seq.entry];
        addedSequences++;
      }
    }
  }
}

// Sort date keys cleanly
const sortedDays = {};
for (const k of Object.keys(days).sort()) sortedDays[k] = days[k];

const out = {
  schema: "AO_PROPER_SCORES_V1",
  generated: new Date().toISOString().slice(0, 10),
  dockApprovals: ps.dockApprovals || { schema: "ao-schola-dock-score-approval-v1", count: 0, source: "src/mass/reader-schola-dock-approved.js" },
  label: ps.label || { en: "RESEARCH TRANSCRIPTION · NOT FACSIMILE-APPROVED", fr: "TRANSCRIPTION DE RECHERCHE · NON VALIDÉE SUR FAC-SIMILÉ" },
  asperges,
  days: sortedDays
};

fs.writeFileSync(PROPER_SCORES_PATH, JSON.stringify(out), "utf8");
const bytes = fs.statSync(PROPER_SCORES_PATH).size;

// Also emit per-month score packs so Mass LIVE fetches only the active month (~30-80 KB instead of ~460 KB)
const SCORES_PACK_DIR = path.join(ROOT, "app/src/mass/scores");
fs.mkdirSync(SCORES_PACK_DIR, { recursive: true });
const byMonth = {};
for (const [dateKey, dayVal] of Object.entries(sortedDays)) {
  const m = dateKey.slice(0, 7);
  (byMonth[m] ||= {})[dateKey] = dayVal;
}
const monthPacks = [];
for (const [m, mDays] of Object.entries(byMonth).sort()) {
  const packPath = path.join(SCORES_PACK_DIR, `pack-${m}.json`);
  const packObj = {
    schema: "AO_PROPER_SCORES_MONTH_V1",
    month: m,
    generated: out.generated,
    asperges,
    days: mDays
  };
  fs.writeFileSync(packPath, JSON.stringify(packObj), "utf8");
  monthPacks.push({ month: m, dates: Object.keys(mDays).length, kb: +(fs.statSync(packPath).size / 1024).toFixed(1) });
}

console.log(JSON.stringify({
  corpusTotal,
  curatedDatesPreserved: curatedDates.size,
  totalDatesCovered: Object.keys(sortedDays).length,
  newlyAddedDates: addedDates,
  newlyAddedSlots: addedSlots,
  addedEmbeddedAlleluias,
  addedSequences,
  hasAsperges: Boolean(asperges && asperges.normal && asperges.paschal),
  bytes,
  kilobytes: +(bytes / 1024).toFixed(1),
  monthPacks
}, null, 2));
