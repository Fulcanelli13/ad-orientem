# CI Workflow Consolidation Report (#2881)

> Generated deterministically by `tools/governance/consolidate-workflows.mjs`.

## Before vs. After

| Metric | Before | After | Delta |
| --- | ---: | ---: | ---: |
| Total workflow files | 419 | 420 | +1 (`ci-consolidated-specialists.yml`) |
| `pull_request`-triggered workflows | 382 | 269 | **-113** |
| `push`-triggered workflows | 103 | 75 | **-28** |
| Unfiltered `pull_request` workflows | 6 | 3 | -3 (only `required-main-gate.yml`) |
| PR workflows missing `concurrency` | 263 | 4 | **-259** |
| Manual `workflow_dispatch`-only workflows | 19 | 136 | +117 |

## Consolidation Breakdown

- Protected workflows left untouched: **50**
- Already `workflow_dispatch`-only: **17**
- Completed `*-once.yml` workflows moved to `workflow_dispatch`: **4**
- 100% covered by `npm test` / `required-main-gate.yml`, moved to `workflow_dispatch`: **3**
- Completed one-off Python acquisition/crop workflows moved to `workflow_dispatch`: **15**
- Pure-Node specialist workflows folded into `ci-consolidated-specialists.yml` (**160** unique commands preserved): **95**
- Remaining active PR workflows given PR-only `concurrency` cancel-in-progress: **167**

## Simulated Trigger Fan-Out After Consolidation

| Changed Path | PR Workflows Triggered | Push (`main`) Workflows Triggered |
| --- | ---: | ---: |
| `docs/governance/GITHUB-OPERATING-RESTRICTIONS.md` | 3 | 7 |
| `index.html` | 11 | 10 |
| `package.json` | 17 | 8 |
| `src/pray/presentation-runtime.js` | 52 | 27 |
| `src/find/browser-entry.js` | 21 | 11 |
| `src/mass/reader-dom.js` | 21 | 10 |
| `data/directory/canonical-tlm.json` | 6 | 10 |

## Safety Guarantees

- `required-main-gate.yml` remains unconditional on every PR.
- `github-pages.yml` and all 50+ protected/contract-referenced workflows are completely unchanged.
- Every unique `node tests/...` command from the folded specialist workflows is executed in `ci-consolidated-specialists.yml`.
- Concurrency cancellation uses `cancel-in-progress: ${{ github.event_name == 'pull_request' }}` so `main` pushes and manual dispatches are never cancelled.
