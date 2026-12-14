#!/usr/bin/env node
/**
 * Deterministic 277-PR unique-delta and dependency ledger generator (Step 0B).
 * Uses ONE bulk `gh pr list` call + local `git log` on `main` (respects API rate limits).
 * Never closes or deletes any PR or branch.
 */
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(new URL("../..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const SNAPSHOT_PATH = path.join(ROOT, "data/governance/open-prs-snapshot-2026-12-07.json");
const LEDGER_JSON_PATH = path.join(ROOT, "data/governance/pr-triage-ledger-2026-12.v1.json");
const LEDGER_MD_PATH = path.join(ROOT, "docs/governance/PR-TRIAGE-LEDGER-2026-12.md");

const ACTIVE_OWNERS = new Set([
  2904, 2819, 2884, 2893, 2858, 2505, 2488, 2511, // Atlas & Places
  2929, 2869, 2532, 2358, 2121, 2664,             // Sacred Art
  2925, 2826, 2882, 2879, 2900, 2905, 2906, 2912, 2428, // Claude prototypes & UI
  2876, 2880, 2555, 2548, 2545, 2492,             // Schola
  2046, 2576, 2806, 2734, 1527                    // Mass / Pray / Platform
]);

const CONSOLIDATE_INTO = new Map([
  [2811, "#2826 / #2882 (LIVE Mass visual handoff)"],
  [2813, "#2826 / #2882 (LIVE Mass visual handoff)"],
  [2814, "#2826 / #2882 (LIVE Mass visual handoff)"],
  [2816, "#2826 / #2882 (LIVE Mass visual handoff)"],
  [2818, "#2826 / #2882 (LIVE Mass visual handoff)"],
  [2820, "#2826 / #2882 (LIVE Mass visual handoff)"],
  [2556, "Schola M60/M64/M65 on main + #2876 (verify delta before close)"],
  [1729, "main 7d022fa09 (TLM Atlas V1 release — verify delta before close)"],
  [1724, "main 7d022fa09 (TLM Atlas V1 release — verify delta before close)"],
  [1732, "main 7d022fa09 / Sacred Atlas 530 closeout"],
  [1735, "main 7d022fa09 / Sacred Atlas 530 closeout"],
  [1737, "main Sacred Atlas 530 closeout"],
  [1738, "main Sacred Atlas 530 closeout"],
  [1740, "main Sacred Atlas 530 closeout"],
  [1741, "main Sacred Atlas 530 closeout"],
  [1742, "main Sacred Atlas 530 closeout"],
  [1743, "main Sacred Atlas 530 closeout"],
  [2490, "main Sacred Atlas 530 closeout + #2819 / #2904"],
]);

const HOLD_PILOTS = new Set([2911, 2726, 1551, 2515]);

function fetchOpenPRs() {
  if (fs.existsSync(SNAPSHOT_PATH)) {
    return JSON.parse(fs.readFileSync(SNAPSHOT_PATH, "utf8"));
  }
  const raw = execSync(
    "gh pr list --repo Fulcanelli13/ad-orientem --state open --limit 500 --json number,title,isDraft,headRefName,baseRefName,createdAt,updatedAt,mergeable,additions,deletions,changedFiles,labels",
    { cwd: ROOT, encoding: "utf8", maxBuffer: 30 * 1024 * 1024 }
  );
  const parsed = JSON.parse(raw);
  fs.mkdirSync(path.dirname(SNAPSHOT_PATH), { recursive: true });
  fs.writeFileSync(SNAPSHOT_PATH, JSON.stringify(parsed, null, 2) + "\n", "utf8");
  return parsed;
}

function getMainCommitTitles() {
  const raw = execSync('git log --since="2026-10-01" --format="%H|%ad|%s" --date=short', {
    cwd: ROOT,
    encoding: "utf8",
    maxBuffer: 20 * 1024 * 1024,
  });
  return raw
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => {
      const [sha, date, ...rest] = line.split("|");
      return { sha, date, subject: rest.join("|") };
    });
}

function classifyPriority(pr) {
  const s = `${pr.title} ${pr.headRefName}`.toLowerCase();
  if (/claude|typography|live handoff|live stage|live fidelity|live mass: source-cue|rose window|three-view|angelus.*a1|4 nov blueprint/.test(s)) {
    return "4_claude_prototypes";
  }
  if (/schola|kyriale|gabc|gregorian|chant|exsurge/.test(s)) {
    return "6_schola";
  }
  if (/sacred art|painting|rubens|bouts|trinity|artwork|photo-quality|hero.*art|class i|class ii|class iii|tiepolo|stations.*san polo/.test(s)) {
    return "3_sacred_art";
  }
  if (/sacred atlas|sacred place|sacred geo|place.*photo|257 bilingual|bilingual histor|535 proposed|151 missing photo|lic.*basilica|56-guide|lithuania|latvia|romania|141 major-site/.test(s)) {
    return "2_sacred_places";
  }
  if (/tlm|directory|lmd|sspx|fssp|icksp|diocesan|cl[0-9]|p110|p10[0-9]|b9[0-9]|b100|church webp|site description|worship-site/.test(s)) {
    return "1_sacred_atlas_tlm";
  }
  if (/mass|r17|proper|ordo|preface|canon|missal|rubric|ember|rogation|vigil|requiem|nuptial|triduum|ui convergence|navigation|settings|home/.test(s)) {
    return "5_app_mass_ui_ux";
  }
  if (/mobile|phone|offline|pwa|classic-js|android|ios|app-shell|cold-start/.test(s)) {
    return "7_mobile_platform";
  }
  return "8_pray_office_learn_other";
}

function normalizeWords(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter((w) => w.length >= 4 && !["with", "from", "that", "this", "only", "draft", "review", "research"].includes(w));
}

function findPossibleMainOverlap(pr, mainCommits) {
  const words = normalizeWords(pr.title);
  if (words.length < 3) return null;
  let best = null;
  let bestScore = 0;
  for (const c of mainCommits) {
    if (c.date < pr.createdAt.slice(0, 10)) continue;
    const sub = c.subject.toLowerCase();
    let hits = 0;
    for (const w of words) {
      if (sub.includes(w)) hits++;
    }
    const score = hits / words.length;
    if (hits >= 3 && score > bestScore) {
      bestScore = score;
      best = { sha: c.sha.slice(0, 9), date: c.date, subject: c.subject, overlapRatio: Number(score.toFixed(2)) };
    }
  }
  return best;
}

function assignDisposition(pr, overlap) {
  if (HOLD_PILOTS.has(pr.number) || /review[- ]only|research only|no publication|hold/i.test(pr.title)) {
    return { disposition: "HOLD_PILOT_OR_RESEARCH", rationale: "Marked review/research/hold only; preserve without merging to production." };
  }
  if (CONSOLIDATE_INTO.has(pr.number)) {
    return { disposition: "CONSOLIDATE_SERIES", rationale: `Consolidate / verify delta against ${CONSOLIDATE_INTO.get(pr.number)}.` };
  }
  if (ACTIVE_OWNERS.has(pr.number)) {
    return { disposition: "KEEP_ACTIVE_OWNER", rationale: "Primary active integration PR for its priority track." };
  }
  if (!pr.isDraft) {
    if (overlap && overlap.overlapRatio >= 0.55) {
      return {
        disposition: "VERIFY_UNIQUE_DELTA_BEFORE_CLOSE",
        rationale: `Non-draft PR from ${pr.updatedAt.slice(0, 10)} overlaps with later main commit ${overlap.sha}; check unique diff before closing.`,
      };
    }
    return { disposition: "MERGE_CANDIDATE", rationale: "Ready (non-draft) PR; evaluate mergeability and domain gates." };
  }
  if (pr.updatedAt >= "2026-11-08") {
    return { disposition: "KEEP_ACTIVE_OWNER", rationale: "Recent Nov+ draft PR in active development window; inspect before closing." };
  }
  return {
    disposition: "VERIFY_UNIQUE_DELTA_BEFORE_CLOSE",
    rationale: overlap
      ? `Older draft (${pr.updatedAt.slice(0, 10)}) with likely main overlap (${overlap.sha}); inspect unique files before closing.`
      : `Older Oct/early-Nov draft (${pr.updatedAt.slice(0, 10)}); inspect branch diff for unrecovered data/code before closing.`,
  };
}

const prs = fetchOpenPRs();
const mainCommits = getMainCommitTitles();

const rows = prs.map((pr) => {
  const track = classifyPriority(pr);
  const overlap = findPossibleMainOverlap(pr, mainCommits);
  const { disposition, rationale } = assignDisposition(pr, overlap);
  return {
    number: pr.number,
    title: pr.title,
    branch: pr.headRefName,
    isDraft: pr.isDraft,
    createdAt: pr.createdAt.slice(0, 10),
    updatedAt: pr.updatedAt.slice(0, 10),
    mergeable: pr.mergeable,
    changedFiles: pr.changedFiles,
    additions: pr.additions,
    deletions: pr.deletions,
    track,
    disposition,
    rationale,
    possibleMainOverlap: overlap,
  };
});

const countsByTrack = {};
const countsByDisposition = {};
for (const r of rows) {
  countsByTrack[r.track] = (countsByTrack[r.track] || 0) + 1;
  countsByDisposition[r.disposition] = (countsByDisposition[r.disposition] || 0) + 1;
}

const ledger = {
  schema: "ao-pr-triage-ledger-2026-12-v1",
  snapshotDate: "2026-12-07",
  totalOpenPRs: rows.length,
  countsByTrack,
  countsByDisposition,
  records: rows,
};

fs.mkdirSync(path.dirname(LEDGER_JSON_PATH), { recursive: true });
fs.writeFileSync(LEDGER_JSON_PATH, JSON.stringify(ledger, null, 2) + "\n", "utf8");

const trackLabels = {
  "1_sacred_atlas_tlm": "1. Sacred Atlas & Worldwide TLM Directory",
  "2_sacred_places": "2. Sacred Places (Descriptions, Photos & Histories)",
  "3_sacred_art": "3. Sacred Art Integration",
  "4_claude_prototypes": "4. Claude Prototypes & Visual Handoff",
  "5_app_mass_ui_ux": "5. Whole-App & Mass UI/UX",
  "6_schola": "6. Schola Completion",
  "7_mobile_platform": "7. Native Mobile & Platform",
  "8_pray_office_learn_other": "8. Pray, Office, Learn & Other",
};

const mdLines = [
  "# Open Pull Request Triage & Unique-Delta Ledger (2026-12-07)",
  "",
  `> Snapshot of all **${rows.length}** open PRs generated via a single bulk \`gh pr list\` query + local \`git log\` cross-check. **No PRs were closed or deleted**; every older PR requires a unique-delta check before closure per [PR-PIPELINE-POLICY.md](../PR-PIPELINE-POLICY.md).`,
  "",
  "## Summary by Disposition",
  "",
  "| Disposition | Count | Meaning |",
  "| --- | ---: | --- |",
  ...Object.entries(countsByDisposition)
    .sort((a, b) => b[1] - a[1])
    .map(([k, v]) => `| \`${k}\` | ${v} | ${k === "KEEP_ACTIVE_OWNER" ? "Primary active branch / recent Nov work to advance" : k === "MERGE_CANDIDATE" ? "Non-draft ready PR to review & merge" : k === "CONSOLIDATE_SERIES" ? "Sequential/series PR to merge into active successor" : k === "HOLD_PILOT_OR_RESEARCH" ? "Review/research-only pilot; do not auto-merge" : "Older PR with likely main overlap; verify unique diff before closing"} |`),
  "",
  "## Summary by Development Priority",
  "",
  "| Track | Total | Keep Active | Merge Candidate | Consolidate | Hold Pilot | Verify Delta Before Close |",
  "| --- | ---: | ---: | ---: | ---: | ---: | ---: |",
];

for (const [trackKey, label] of Object.entries(trackLabels)) {
  const list = rows.filter((r) => r.track === trackKey);
  const c = (d) => list.filter((r) => r.disposition === d).length;
  mdLines.push(
    `| ${label} | ${list.length} | ${c("KEEP_ACTIVE_OWNER")} | ${c("MERGE_CANDIDATE")} | ${c("CONSOLIDATE_SERIES")} | ${c("HOLD_PILOT_OR_RESEARCH")} | ${c("VERIFY_UNIQUE_DELTA_BEFORE_CLOSE")} |`
  );
}

mdLines.push("", "## Active Owners & Merge Candidates by Track", "");
for (const [trackKey, label] of Object.entries(trackLabels)) {
  const important = rows.filter(
    (r) => r.track === trackKey && ["KEEP_ACTIVE_OWNER", "MERGE_CANDIDATE", "CONSOLIDATE_SERIES"].includes(r.disposition)
  );
  if (important.length === 0) continue;
  mdLines.push(`### ${label}`, "");
  mdLines.push("| PR | State | Updated | Files | Mergeable | Disposition | Title |", "| --- | --- | --- | ---: | --- | --- | --- |");
  for (const r of important) {
    mdLines.push(
      `| #${r.number} | ${r.isDraft ? "Draft" : "Ready"} | ${r.updatedAt} | ${r.changedFiles} | ${r.mergeable} | \`${r.disposition}\` | ${r.title.replace(/\|/g, "/")} |`
    );
  }
  mdLines.push("");
}

mdLines.push(
  "## Full Inventory Pointer",
  "",
  "- Complete machine-readable 277-PR ledger (including `VERIFY_UNIQUE_DELTA_BEFORE_CLOSE` rationale and possible `main` overlap commits): `data/governance/pr-triage-ledger-2026-12.v1.json`.",
  ""
);

fs.writeFileSync(LEDGER_MD_PATH, mdLines.join("\n"), "utf8");
console.log(JSON.stringify({ totalOpenPRs: rows.length, countsByTrack, countsByDisposition }, null, 2));
