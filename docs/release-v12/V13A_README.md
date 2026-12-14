# Ad Orientem · v1.3A — Patristics (Catena Aurea) · The Three Guides · Apostolate

Delta package on top of v1.3B. `app/` holds only the files added or changed in v1.3A, at their app paths. Copy it over your integration tree.

## What's new

| Module | Route | Where to find it |
|---|---|---|
| Fathers of the Church · Catena Aurea | `catena` (`g`, `c`, `p`) | Today › Gospel slide; Missal › Gospel card (drawer); Formation › Track 2 |
| The Three Guides (St Pius X · Monsieur le Chanoine · The Sacristan) | `guides` (`guide`, `q`, `id`) | Formation (top of the hub) |
| Apostolate | `apostolate` (`id`, `fam`) | Formation › Track 6 (families AQ, HS, FH, TF, DV, WC + Practical skills) |

All three work offline with no server. Every line comes from repository records; nothing is generated. Review and draft status is shown on screen. Details are in `INTEGRATION_NOTES §17.md`.

## Files

- **New:**
  - `catena.html`, `guides.html`, `apostolate.html`
  - `src/scripture/` (catena-inline.js from main; catena-coverage.js, catena-ui.js, catena.css, home-catena.js)
  - `data/scripture/catena/chunks/` (23 packs + manifest, byte-identical to main)
  - `assets/living-church/` (PR #1404 portraits)
  - `src/learn/guides-ui.js`, `src/learn/guides.css`, `src/learn/apostolate-ui.js`, `src/learn/data/guides-{pius,chanoine,sacristan}.json`
  - `src/apostolate/` (10 modules from main)
  - `src/mass/propers/pack-*.json`, `src/mass/votives/pack.json`
- **Changed:** `home.html` (one script tag), `src/mass/mass-reader.js` and `.css` (Gospel button, pack loading), `src/app/door-router.js`, `assets/ao-embed.js`, `src/learn/formation-hub.js`, `offline-packs.json`, `sw.js`, `INTEGRATION_NOTES.md`, `audits/ROUTE_AUDIT.json`, `audits/TRANSLATION_AUDIT.json`.
- **Sweep ledger:** `app/audits/V13A_SWEEP.json`. Screenshots of every swept state are in `screenshots/`.
- **Tools:**
  - `build_catena_coverage.mjs`, `build_guides_data.mjs` (reads the PR branches with `git show`; set `REPO=`)
  - `build_mass_packs.py`, `build_offline_packs.py` (adds the `catena` and `guides` packs)
  - `build_translation_audit.mjs`
  - `sweep_v13a.py`, `route_audit_v13a.py`, `merge_route_audit_v13a.py`
  - `publish_delta_v13a.py` (hosted-preview file budget only)

## Mass propers packing

The Missal now reads monthly proper packs and one votive pack; the JSON values are identical, only re-serialized into fewer files. In your repo, keep the per-day files (the generators write them) and run `python3 tools/build_mass_packs.py` after `build_mass_data.mjs` / `build_votive_data.mjs`. `build_offline_packs.py` marks the per-day files source-only so they are not shipped. The hosted preview now holds 445 of 512 files.

## Checks

- **Screen sweep:** 55 states × 320×568 / 390×844 × EN/FR = **220/220 pass**: 0 px horizontal overflow, every target ≥ 44 px, 0 console errors, no 404s.
- **Doors** (shell, 390×844): 139 doors on 12 v1.3A screens plus 4 Catena drawer runs at 320 and 390.
  - 109 of 110 Back checks land where expected. The exception is Apostolate DV01 › "Open Mass": the live Mass guard asks before leaving, by design.
  - 0 console errors.
- **Integrity:** every Catena pack is checked against its git-blob SHA-1 before display.
  - All 99 Today Gospels and all 101 Missal Gospels in range map to a verified pericope.
  - The 4 days and 6 votives with no Gospel slot show no button.
- **Apostolate:** 36/36 scenarios resolve through the repo engine and pass `auditApostolateScenario`; 9/9 skills are READY.
- **Translation audit:** 0 violations. Catena is English-only, with a French notice. Pius X and the Chanoine are tagged RESEARCH_STAGED; the Sacristan and Apostolate are REPO_SOURCED_GUIDE.
- **Side-by-side with v1.2:** see `screenshots/_before-after-v1.2-vs-v1.3A-390.png`. The Today Gospel slide gains one line and the Missal Gospel card one link; nothing else moves.

## For your review

1. St Pius X (PR #1551) and the Chanoine (PR #1489) are marked review-only and not deployable in the repo. They are shown with prominent badges as the brief asks, and should not go to the store until those PRs are approved.
2. The repo gives no labels for the Apostolate claim-class codes (D, T, P…), so only the code is shown.
3. Three Apostolate handoffs have no dedicated page; each goes to the nearest existing one:
   - `pray.library` and `pray.novenas` → the Prayer Book
   - `pray.eternal_rest` → Office of the Dead
4. Monsieur le Chanoine and the Sacristan have no background art in the repo. Their stage uses a plain field, not invented art.
