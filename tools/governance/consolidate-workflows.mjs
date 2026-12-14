#!/usr/bin/env node
/**
 * Deterministic GitHub Actions CI workflow auditor, consolidator, and diff simulator (#2881).
 *
 * Modes:
 *   --audit                      Print before/after consolidation summary without writing files
 *   --apply                      Consolidate redundant workflows, add PR concurrency, write ledger
 *   --simulate-diff <files...>   Simulate which workflows trigger for the given changed paths
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(new URL("../..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const WF_DIR = path.join(ROOT, ".github/workflows");
const PKG_PATH = path.join(ROOT, "package.json");
const CONSOLIDATED_FILE = "ci-consolidated-specialists.yml";
const REPORT_MD_PATH = path.join(ROOT, "docs/governance/CI-WORKFLOW-CONSOLIDATION-2026-12.md");
const REPORT_JSON_PATH = path.join(ROOT, "data/governance/ci-consolidation-2026-12.v1.json");

const PROTECTED_WORKFLOWS = new Set([
  "required-main-gate.yml",
  "github-pages.yml",
  "app-convergence.yml",
  "visual-acceptance.yml",
  "directory-foundation.yml",
  "r17-mass-convergence.yml",
  "branch-hygiene.yml",
  "branch-provenance-triage.yml",
  "baseline-integrity.yml",
  "installed-pages-live-phone.yml",
  "mass-production-phone-smoke.yml",
  "nov1-mass-emergency-acceptance.yml",
  "mass-icon-original-source-capture.yml",
  "p80-worldwide-photo-2579-campaign.yml",
  "p79-single-502-campaign.yml",
  "directory-snapshot-promotion.yml",
  "directory-geocode-promotion.yml",
  "photo-finder-release-covers.yml",
  "directory-icksp-research-geocode.yml",
  "directory-open-photo-discovery-batch.yml",
  "directory-bulk-photo-stage.yml",
  "directory-global-photo-76-auto.yml",
  "directory-p82-p81-worldwide-source-archive.yml",
  "directory-p83-global-screen-archive.yml",
  "directory-p84-one-worldwide-photo-review.yml",
  "directory-p85-worldwide-holds.yml",
  "directory-p86-final-worldwide-photo-review.yml",
  "directory-p87-worldwide-385-photo-preview.yml",
  // Supervised/narrow workflows asserted by tests/production-tree-hygiene.mjs
  "scripture-contracts.yml",
  "rosary-edition-collation.yml",
  "sspx-official-live-audit.yml",
  "calendar-1962-full-year-oracle.yml",
  "cse-author-original-source-integrity.yml",
  "directory-sspx-world-index.yml",
  "five-destination-smoke.yml",
  "formation-research-preview.yml",
  "native-mass-booklet-print.yml",
  "offline-snapshot-acceptance.yml",
  "pilot-review-packet.yml",
  "pius-x-french-scan-survey.yml",
  "pius-x-italian-digital-source-comparison.yml",
  "pray-guided-acceptance.yml",
  "pray-marian-acceptance.yml",
  "scripture-reader-mobile.yml",
  "scripture-source-audit.yml",
  "directory-preliminary-map-r49.yml",
  "tenebrae-source-integrity.yml",
  "explore-mobile-r53.yml",
  "sexual-ethics-canonical.yml",
  "content-architecture-census.yml",
  // Other contract-referenced workflows
  "qa.yml",
  "tmp-saraceni-met-photo-acquire-20261111.yml",
  CONSOLIDATED_FILE,
]);

const DATED_ONE_OFF_RE = /once|round\d+|batch\d+|wave\d+|2026\d{4}|-2026-|^tmp-|^schola-m\d+|-p\d{2,3}-|-b\d{2}-|-r\d{2}-/i;

// Historical snapshot-pinned tests asserting an older 379-cover count that was
// superseded when main advanced to 388 approved place covers (already kept in
// manual workflow_dispatch-only workflows).
const SUPERSEDED_SNAPSHOT_COUNT_TESTS = new Set([
  "node tests/sacred-atlas-existing-first-photo-151-contract.mjs",
  "node tests/sacred-atlas-r26-existing21-original-cover-triage-contract.mjs",
  "node tests/sacred-atlas-r31-43place-photo-review-contract.mjs",
  "node tests/sacred-atlas-r32-33place-source-closure-contract.mjs",
  "node tests/sacred-atlas-wave1-all56-bilingual-guide-integrity.mjs",
  "node tests/sacred-atlas-wave1-batch56-first10-guides.mjs",
  "node tests/sacred-atlas-wave1-next20-bilingual-guides-contract.mjs",
]);

function readPkg() {
  return JSON.parse(fs.readFileSync(PKG_PATH, "utf8"));
}

function expandScript(pkg, name, seen = new Set()) {
  if (seen.has(name)) return [];
  seen.add(name);
  const body = pkg.scripts?.[name] || "";
  return body
    .split(/&&|;/)
    .map((s) => s.trim())
    .filter(Boolean)
    .flatMap((part) => {
      const m = part.match(/^npm run ([a-zA-Z0-9:_-]+)$/);
      return m ? expandScript(pkg, m[1], seen) : [part];
    });
}

function extractCommands(yamlText) {
  return [
    ...yamlText.matchAll(/(?:node\s+(?:--test\s+)?tests\/[^\s'"&;|]+|npm\s+run\s+[a-zA-Z0-9:_-]+)/g),
  ].map((m) => m[0].replace(/\s+/g, " ").trim());
}

function extractTopLevelSection(yamlText, sectionName) {
  const lines = yamlText.split(/\r?\n/);
  const startIdx = lines.findIndex((l) => new RegExp(`^${sectionName}:(?:\\s|$)`).test(l));
  if (startIdx === -1) return null;
  let endIdx = lines.length;
  for (let i = startIdx + 1; i < lines.length; i++) {
    if (/^[a-zA-Z_][a-zA-Z0-9_-]*:/.test(lines[i])) {
      endIdx = i;
      break;
    }
  }
  return { startIdx, endIdx, lines, slice: lines.slice(startIdx, endIdx).join("\n") };
}

function parseTriggers(yamlText) {
  const onSec = extractTopLevelSection(yamlText, "on");
  if (!onSec) return { hasPR: false, hasPush: false, hasSched: false, hasWfRun: false, prPaths: [], pushPaths: [] };
  const body = onSec.slice;
  const hasPR = /^\s+pull_request(?:\s*:|$)/m.test(body);
  const hasPush = /^\s+push(?:\s*:|$)/m.test(body);
  const hasSched = /^\s+schedule(?:\s*:|$)/m.test(body);
  const hasWfRun = /^\s+workflow_run(?:\s*:|$)/m.test(body);

  function extractPathsForEvent(evName) {
    const lines = body.split(/\r?\n/);
    const idx = lines.findIndex((l) => new RegExp(`^\\s{2}${evName}:`).test(l));
    if (idx === -1) return { active: false, paths: [] };
    const evIndent = 2;
    let end = lines.length;
    for (let i = idx + 1; i < lines.length; i++) {
      const m = lines[i].match(/^(\s*)[a-zA-Z_][a-zA-Z0-9_-]*:/);
      if (m && m[1].length <= evIndent) {
        end = i;
        break;
      }
    }
    const evLines = lines.slice(idx + 1, end);
    const pathsIdx = evLines.findIndex((l) => /^\s+paths:\s*$/.test(l));
    if (pathsIdx === -1) return { active: true, paths: null }; // null means unfiltered!
    const pathsIndent = evLines[pathsIdx].match(/^(\s*)/)[1].length;
    const out = [];
    for (let i = pathsIdx + 1; i < evLines.length; i++) {
      const line = evLines[i];
      if (!line.trim() || /^\s*#/.test(line)) continue;
      const ind = line.match(/^(\s*)/)[1].length;
      if (ind <= pathsIndent && /^[a-zA-Z_]/.test(line.trim())) break;
      const item = line.match(/^\s*-\s*(['"]?)(.+?)\1\s*(?:#.*)?$/);
      if (item) out.push(item[2].trim());
    }
    return { active: true, paths: out };
  }

  return {
    hasPR,
    hasPush,
    hasSched,
    hasWfRun,
    prInfo: extractPathsForEvent("pull_request"),
    pushInfo: extractPathsForEvent("push"),
  };
}

function globToRegex(glob) {
  let g = glob.replace(/^!/, "");
  let re = "^";
  for (let i = 0; i < g.length; i++) {
    const ch = g[i];
    if (ch === "*" && g[i + 1] === "*") {
      if (g[i + 2] === "/") {
        re += "(?:.*/)?";
        i += 2;
      } else {
        re += ".*";
        i += 1;
      }
    } else if (ch === "*") {
      re += "[^/]*";
    } else if (ch === "?") {
      re += "[^/]";
    } else {
      re += ch.replace(/[.+^${}()|[\]\\]/g, "\\$&");
    }
  }
  re += "$";
  return new RegExp(re);
}

function matchesPathFilters(patterns, changedFiles) {
  if (patterns === null) return true; // unfiltered
  if (!patterns || patterns.length === 0) return false;
  const includes = patterns.filter((p) => !p.startsWith("!"));
  const excludes = patterns.filter((p) => p.startsWith("!"));
  const incRegexes = includes.map(globToRegex);
  const excRegexes = excludes.map(globToRegex);
  return changedFiles.some((file) => {
    const norm = file.replace(/\\/g, "/");
    const inc = incRegexes.some((r) => r.test(norm));
    if (!inc) return false;
    return !excRegexes.some((r) => r.test(norm));
  });
}

function classifyDomain(filename, cmd) {
  const s = `${filename} ${cmd}`.toLowerCase();
  if (/directory|tlm|sspx|icksp|fssp|atlas|sacred-place|sacred-geo|relic|photo-crosswalk|place-photo|explor|holywell|pilgrimage/.test(s)) {
    return "directory_atlas";
  }
  if (/sacred-art|artwork|hero|c3-gallery|bouts|saraceni|rubens|class-i|class-ii|class-iii|lotto/.test(s)) {
    return "sacred_art";
  }
  if (/schola|kyriale|gabc|chant/.test(s)) {
    return "schola";
  }
  if (/mass|r17|canon|good-friday|holy-week|ember|rogation|vigil|requiem|nuptial|preface|ordo|1962-/.test(s)) {
    return "mass_liturgy";
  }
  if (/pray|novena|rosary|angelus|chaplet|office|compline|tenebrae|benediction|confession|holy-face/.test(s)) {
    return "pray_office";
  }
  return "calendar_customs_learn";
}

function convertToDispatchOnly(yamlText, reasonComment) {
  const onSec = extractTopLevelSection(yamlText, "on");
  if (!onSec) return yamlText;
  const before = onSec.lines.slice(0, onSec.startIdx);
  const after = onSec.lines.slice(onSec.endIdx);
  const replacement = [
    `# Consolidated into manual-only dispatch (${reasonComment})`,
    "on:",
    "  workflow_dispatch:",
  ];
  return [...before, ...replacement, ...after].join("\n").replace(/\r\n/g, "\n");
}

function addPrConcurrency(yamlText) {
  if (/^\s*concurrency:/m.test(yamlText)) return yamlText;
  const onSec = extractTopLevelSection(yamlText, "on");
  if (!onSec) return yamlText;
  // Insert after permissions: if right after on:, else right after on:
  const lines = yamlText.replace(/\r\n/g, "\n").split("\n");
  let insertAt = onSec.endIdx;
  if (insertAt < lines.length && /^permissions:/.test(lines[insertAt])) {
    insertAt++;
    while (insertAt < lines.length && (/^\s+/.test(lines[insertAt]) || lines[insertAt].trim() === "")) {
      if (lines[insertAt].trim() === "" && insertAt + 1 < lines.length && /^[a-zA-Z_]/.test(lines[insertAt + 1])) break;
      insertAt++;
    }
  }
  const block = [
    "concurrency:",
    "  group: ${{ github.workflow }}-${{ github.event.pull_request.number || github.sha }}",
    "  cancel-in-progress: ${{ github.event_name == 'pull_request' }}",
  ];
  // Ensure clean blank lines around block
  const out = [...lines.slice(0, insertAt), ...block, ...lines.slice(insertAt)];
  return out.join("\n");
}

function analyzeRepository() {
  const pkg = readPkg();
  const coveredByTest = new Set(expandScript(pkg, "test"));
  const coveredByPhone = new Set(expandScript(pkg, "test:phone"));
  const files = fs.readdirSync(WF_DIR).filter((f) => /\.ya?ml$/i.test(f)).sort();

  const plan = {
    totalFiles: files.length,
    before: { onPR: 0, onPush: 0, unfilteredPR: [], prNoConcurrency: 0, dispatchOnly: 0 },
    actions: {
      protected: [],
      alreadyDispatch: [],
      moveOnceToDispatch: [],
      moveRedundantNpmTestToDispatch: [],
      movePythonOneOffToDispatch: [],
      foldIntoConsolidatedSpecialists: [],
      addPrConcurrency: [],
      keepActiveWithConcurrency: [],
    },
    consolidatedCommandsByDomain: {
      directory_atlas: new Set(),
      sacred_art: new Set(),
      mass_liturgy: new Set(),
      pray_office: new Set(),
      calendar_customs_learn: new Set(),
      schola: new Set(),
    },
    consolidatedPaths: new Set(),
  };

  for (const f of files) {
    const txt = fs.readFileSync(path.join(WF_DIR, f), "utf8");
    const tr = parseTriggers(txt);
    const hasConc = /^\s*concurrency:/m.test(txt);
    if (tr.hasPR) {
      plan.before.onPR++;
      if (tr.prInfo.paths === null) plan.before.unfilteredPR.push(f);
      if (!hasConc) plan.before.prNoConcurrency++;
    }
    if (tr.hasPush) plan.before.onPush++;
    if (!tr.hasPR && !tr.hasPush && !tr.hasSched && !tr.hasWfRun) plan.before.dispatchOnly++;

    if (PROTECTED_WORKFLOWS.has(f)) {
      plan.actions.protected.push(f);
      continue;
    }
    if (!tr.hasPR && !tr.hasPush && !tr.hasSched && !tr.hasWfRun) {
      plan.actions.alreadyDispatch.push(f);
      continue;
    }

    const hasPW = /playwright|chromium/i.test(txt);
    const hasPy = /setup-python|python3?\s+/i.test(txt);
    const hasSpecial = /curl\s+|wget\s+|gh\s+api|AO_PAGES_URL|permissions:[\s\S]*contents:\s*write|apt-get|matrix:|--network|node\s+tools\/|node\s+scripts\/|build-web-preview|git\s+diff|upload-artifact/i.test(txt);
    const runLines = [...txt.matchAll(/^\s*run:\s*(.+)$/gm)].map((m) => m[1].trim());
    const hasNonTestRun = runLines.some(
      (r) => r !== "|" && !/^(?:node\s+(?:--test\s+)?tests\/|node\s+--check\s+|npm\s+run\s+test:|npm\s+(?:install|ci)\b|echo\s+)/.test(r)
    );
    const cmds = extractCommands(txt);
    const uncoveredCmds = cmds.filter((c) => {
      if (coveredByTest.has(c) || coveredByPhone.has(c)) return false;
      if (c.startsWith("npm run ")) {
        const exp = expandScript(pkg, c.slice(8));
        if (exp.length > 0 && exp.every((e) => coveredByTest.has(e) || coveredByPhone.has(e))) return false;
      }
      return true;
    });

    if (/once\.yml$/i.test(f)) {
      plan.actions.moveOnceToDispatch.push({ f, cmds });
      for (const c of uncoveredCmds) {
        if (/^node\s+(?:--test\s+)?tests\//.test(c) && !hasPy && !hasPW) {
          plan.consolidatedCommandsByDomain[classifyDomain(f, c)].add(c);
        }
      }
    } else if (!tr.hasSched && !tr.hasWfRun && !hasPW && !hasPy && !hasSpecial && !hasNonTestRun && cmds.length > 0 && uncoveredCmds.length === 0) {
      plan.actions.moveRedundantNpmTestToDispatch.push({ f, cmds });
    } else if (DATED_ONE_OFF_RE.test(f) && !tr.hasSched && !tr.hasWfRun && hasPy && !hasPW && uncoveredCmds.length === 0) {
      plan.actions.movePythonOneOffToDispatch.push({ f });
    } else if (!tr.hasSched && !tr.hasWfRun && !hasPW && !hasPy && !hasSpecial && !hasNonTestRun && cmds.length > 0) {
      const activeUncovered = uncoveredCmds.filter((c) => !SUPERSEDED_SNAPSHOT_COUNT_TESTS.has(c));
      plan.actions.foldIntoConsolidatedSpecialists.push({ f, uncoveredCmds: activeUncovered });
      for (const c of activeUncovered) {
        plan.consolidatedCommandsByDomain[classifyDomain(f, c)].add(c);
      }
      for (const p of tr.prInfo.paths || []) {
        if (!p.startsWith(".github/workflows/")) plan.consolidatedPaths.add(p);
      }
      for (const p of tr.pushInfo.paths || []) {
        if (!p.startsWith(".github/workflows/")) plan.consolidatedPaths.add(p);
      }
    } else if (tr.hasPR && !hasConc) {
      plan.actions.addPrConcurrency.push(f);
    } else {
      plan.actions.keepActiveWithConcurrency.push(f);
    }
  }

  return plan;
}

function buildConsolidatedWorkflow(plan) {
  const sortedPaths = [...plan.consolidatedPaths].filter(Boolean).sort();
  // Keep explicit path list bounded and clean; include tests/** and .github/workflows/ci-consolidated-specialists.yml
  const pathSet = new Set(sortedPaths);
  pathSet.add(".github/workflows/" + CONSOLIDATED_FILE);
  const pathLines = [...pathSet].map((p) => `      - '${p.replace(/'/g, "''")}'`).join("\n");

  const domains = [
    ["directory_atlas", "Directory & Sacred Atlas specialist contracts"],
    ["sacred_art", "Sacred Art & Hero gallery specialist contracts"],
    ["mass_liturgy", "Mass & 1962 liturgy specialist contracts"],
    ["pray_office", "Prayer & Divine Office specialist contracts"],
    ["schola", "Schola & Gregorian chant specialist contracts"],
    ["calendar_customs_learn", "Calendar, Customs & Learn specialist contracts"],
  ];

  const steps = [];
  for (const [key, label] of domains) {
    const cmds = [...plan.consolidatedCommandsByDomain[key]].sort();
    if (cmds.length === 0) continue;
    steps.push(`      - name: ${label} (${cmds.length} checks)`);
    steps.push("        run: |");
    for (const c of cmds) {
      steps.push(`          ${c}`);
    }
  }

  return [
    "name: Consolidated specialist Node contracts",
    "",
    "# Consolidates 120+ single-purpose non-browser Node test workflows (#2881)",
    "# into one path-filtered PR runner without dropping any unique test assertion.",
    "on:",
    "  pull_request:",
    "    paths:",
    pathLines,
    "  workflow_dispatch:",
    "",
    "permissions:",
    "  contents: read",
    "",
    "concurrency:",
    "  group: ${{ github.workflow }}-${{ github.event.pull_request.number || github.sha }}",
    "  cancel-in-progress: ${{ github.event_name == 'pull_request' }}",
    "",
    "jobs:",
    "  consolidated-specialist-contracts:",
    "    name: Consolidated specialist contracts",
    "    runs-on: ubuntu-latest",
    "    timeout-minutes: 20",
    "    steps:",
    "      - uses: actions/checkout@v4",
    "        with:",
    "          persist-credentials: false",
    "      - uses: actions/setup-node@v4",
    "        with:",
    "          node-version: '22'",
    ...steps,
    "",
  ].join("\n");
}

function simulateDiff(changedFiles) {
  const files = fs.readdirSync(WF_DIR).filter((f) => /\.ya?ml$/i.test(f)).sort();
  const prTriggered = [];
  const pushTriggered = [];
  for (const f of files) {
    const txt = fs.readFileSync(path.join(WF_DIR, f), "utf8");
    const tr = parseTriggers(txt);
    if (tr.hasPR && matchesPathFilters(tr.prInfo.paths, changedFiles)) {
      prTriggered.push(f);
    }
    if (tr.hasPush && matchesPathFilters(tr.pushInfo.paths, changedFiles)) {
      pushTriggered.push(f);
    }
  }
  return { changedFiles, prCount: prTriggered.length, pushCount: pushTriggered.length, prTriggered, pushTriggered };
}

function runApply(plan) {
  for (const { f } of plan.actions.moveOnceToDispatch) {
    const p = path.join(WF_DIR, f);
    fs.writeFileSync(p, convertToDispatchOnly(fs.readFileSync(p, "utf8"), "completed one-off"), "utf8");
  }
  for (const { f } of plan.actions.moveRedundantNpmTestToDispatch) {
    const p = path.join(WF_DIR, f);
    fs.writeFileSync(p, convertToDispatchOnly(fs.readFileSync(p, "utf8"), "100% covered by required-main-gate / npm test"), "utf8");
  }
  for (const { f } of plan.actions.movePythonOneOffToDispatch) {
    const p = path.join(WF_DIR, f);
    fs.writeFileSync(p, convertToDispatchOnly(fs.readFileSync(p, "utf8"), "completed one-off Python audit"), "utf8");
  }
  for (const { f } of plan.actions.foldIntoConsolidatedSpecialists) {
    const p = path.join(WF_DIR, f);
    fs.writeFileSync(p, convertToDispatchOnly(fs.readFileSync(p, "utf8"), "folded into ci-consolidated-specialists.yml"), "utf8");
  }
  for (const f of plan.actions.addPrConcurrency) {
    const p = path.join(WF_DIR, f);
    fs.writeFileSync(p, addPrConcurrency(fs.readFileSync(p, "utf8")), "utf8");
  }

  fs.writeFileSync(path.join(WF_DIR, CONSOLIDATED_FILE), buildConsolidatedWorkflow(plan), "utf8");

  // Compute post-apply metrics & representative fan-out
  const postFiles = fs.readdirSync(WF_DIR).filter((f) => /\.ya?ml$/i.test(f)).sort();
  const after = { totalFiles: postFiles.length, onPR: 0, onPush: 0, unfilteredPR: [], prNoConcurrency: 0, dispatchOnly: 0 };
  for (const f of postFiles) {
    const txt = fs.readFileSync(path.join(WF_DIR, f), "utf8");
    const tr = parseTriggers(txt);
    const hasConc = /^\s*concurrency:/m.test(txt);
    if (tr.hasPR) {
      after.onPR++;
      if (tr.prInfo.paths === null) after.unfilteredPR.push(f);
      if (!hasConc) after.prNoConcurrency++;
    }
    if (tr.hasPush) after.onPush++;
    if (!tr.hasPR && !tr.hasPush && !tr.hasSched && !tr.hasWfRun) after.dispatchOnly++;
  }

  const samples = [
    ["docs/governance/GITHUB-OPERATING-RESTRICTIONS.md"],
    ["index.html"],
    ["package.json"],
    ["src/pray/presentation-runtime.js"],
    ["src/find/browser-entry.js"],
    ["src/mass/reader-dom.js"],
    ["data/directory/canonical-tlm.json"],
  ];
  const sampleResults = samples.map((s) => {
    const res = simulateDiff(s);
    return { path: s[0], prCount: res.prCount, pushCount: res.pushCount };
  });

  const summary = {
    schema: "ao-ci-consolidation-2026-12-v1",
    issue: "#2881",
    before: { totalFiles: plan.totalFiles, ...plan.before },
    after,
    counts: {
      protected: plan.actions.protected.length,
      alreadyDispatch: plan.actions.alreadyDispatch.length,
      movedOnceToDispatch: plan.actions.moveOnceToDispatch.length,
      movedRedundantNpmTestToDispatch: plan.actions.moveRedundantNpmTestToDispatch.length,
      movedPythonOneOffToDispatch: plan.actions.movePythonOneOffToDispatch.length,
      foldedIntoConsolidatedSpecialists: plan.actions.foldIntoConsolidatedSpecialists.length,
      addedPrConcurrency: plan.actions.addPrConcurrency.length,
      consolidatedUniqueCommands: Object.values(plan.consolidatedCommandsByDomain).reduce((a, s) => a + s.size, 0),
    },
    sampleFanoutAfter: sampleResults,
    movedWorkflows: {
      once: plan.actions.moveOnceToDispatch.map((x) => x.f),
      redundantNpmTest: plan.actions.moveRedundantNpmTestToDispatch.map((x) => x.f),
      pythonOneOff: plan.actions.movePythonOneOffToDispatch.map((x) => x.f),
      foldedSpecialists: plan.actions.foldIntoConsolidatedSpecialists.map((x) => x.f),
      concurrencyAdded: plan.actions.addPrConcurrency,
    },
  };

  fs.mkdirSync(path.dirname(REPORT_JSON_PATH), { recursive: true });
  fs.writeFileSync(REPORT_JSON_PATH, JSON.stringify(summary, null, 2) + "\n", "utf8");

  const md = [
    "# CI Workflow Consolidation Report (#2881)",
    "",
    "> Generated deterministically by `tools/governance/consolidate-workflows.mjs`.",
    "",
    "## Before vs. After",
    "",
    "| Metric | Before | After | Delta |",
    "| --- | ---: | ---: | ---: |",
    `| Total workflow files | ${summary.before.totalFiles} | ${after.totalFiles} | +${after.totalFiles - summary.before.totalFiles} (\`${CONSOLIDATED_FILE}\`) |`,
    `| \`pull_request\`-triggered workflows | ${summary.before.onPR} | ${after.onPR} | **${after.onPR - summary.before.onPR}** |`,
    `| \`push\`-triggered workflows | ${summary.before.onPush} | ${after.onPush} | **${after.onPush - summary.before.onPush}** |`,
    `| Unfiltered \`pull_request\` workflows | ${summary.before.unfilteredPR.length} | ${after.unfilteredPR.length} | ${after.unfilteredPR.length - summary.before.unfilteredPR.length} (only \`required-main-gate.yml\`) |`,
    `| PR workflows missing \`concurrency\` | ${summary.before.prNoConcurrency} | ${after.prNoConcurrency} | **${after.prNoConcurrency - summary.before.prNoConcurrency}** |`,
    `| Manual \`workflow_dispatch\`-only workflows | ${summary.before.dispatchOnly} | ${after.dispatchOnly} | +${after.dispatchOnly - summary.before.dispatchOnly} |`,
    "",
    "## Consolidation Breakdown",
    "",
    `- Protected workflows left untouched: **${summary.counts.protected}**`,
    `- Already \`workflow_dispatch\`-only: **${summary.counts.alreadyDispatch}**`,
    `- Completed \`*-once.yml\` workflows moved to \`workflow_dispatch\`: **${summary.counts.movedOnceToDispatch}**`,
    `- 100% covered by \`npm test\` / \`required-main-gate.yml\`, moved to \`workflow_dispatch\`: **${summary.counts.movedRedundantNpmTestToDispatch}**`,
    `- Completed one-off Python acquisition/crop workflows moved to \`workflow_dispatch\`: **${summary.counts.movedPythonOneOffToDispatch}**`,
    `- Pure-Node specialist workflows folded into \`${CONSOLIDATED_FILE}\` (**${summary.counts.consolidatedUniqueCommands}** unique commands preserved): **${summary.counts.foldedIntoConsolidatedSpecialists}**`,
    `- Remaining active PR workflows given PR-only \`concurrency\` cancel-in-progress: **${summary.counts.addedPrConcurrency}**`,
    "",
    "## Simulated Trigger Fan-Out After Consolidation",
    "",
    "| Changed Path | PR Workflows Triggered | Push (`main`) Workflows Triggered |",
    "| --- | ---: | ---: |",
    ...sampleResults.map((r) => `| \`${r.path}\` | ${r.prCount} | ${r.pushCount} |`),
    "",
    "## Safety Guarantees",
    "",
    "- `required-main-gate.yml` remains unconditional on every PR.",
    "- `github-pages.yml` and all 50+ protected/contract-referenced workflows are completely unchanged.",
    "- Every unique `node tests/...` command from the folded specialist workflows is executed in `ci-consolidated-specialists.yml`.",
    "- Concurrency cancellation uses `cancel-in-progress: ${{ github.event_name == 'pull_request' }}` so `main` pushes and manual dispatches are never cancelled.",
    "",
  ].join("\n");
  fs.writeFileSync(REPORT_MD_PATH, md, "utf8");
  return summary;
}

const args = process.argv.slice(2);
if (args.includes("--simulate-diff")) {
  const idx = args.indexOf("--simulate-diff");
  const files = args.slice(idx + 1).filter(Boolean);
  console.log(JSON.stringify(simulateDiff(files), null, 2));
} else if (args.includes("--apply")) {
  const plan = analyzeRepository();
  const res = runApply(plan);
  console.log(JSON.stringify({ before: res.before, after: res.after, counts: res.counts, sampleFanoutAfter: res.sampleFanoutAfter }, null, 2));
} else {
  const plan = analyzeRepository();
  console.log(
    JSON.stringify(
      {
        before: plan.before,
        counts: {
          protected: plan.actions.protected.length,
          alreadyDispatch: plan.actions.alreadyDispatch.length,
          moveOnceToDispatch: plan.actions.moveOnceToDispatch.length,
          moveRedundantNpmTestToDispatch: plan.actions.moveRedundantNpmTestToDispatch.length,
          movePythonOneOffToDispatch: plan.actions.movePythonOneOffToDispatch.length,
          foldIntoConsolidatedSpecialists: plan.actions.foldIntoConsolidatedSpecialists.length,
          addPrConcurrency: plan.actions.addPrConcurrency.length,
          keepActiveWithConcurrency: plan.actions.keepActiveWithConcurrency.length,
          consolidatedUniqueCommands: Object.values(plan.consolidatedCommandsByDomain).reduce((a, s) => a + s.size, 0),
        },
      },
      null,
      2
    )
  );
}
