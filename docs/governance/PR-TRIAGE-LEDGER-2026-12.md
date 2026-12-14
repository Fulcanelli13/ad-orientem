# Open Pull Request Triage & Unique-Delta Ledger (2026-12-07)

> Snapshot of all **277** open PRs generated via a single bulk `gh pr list` query + local `git log` cross-check. **No PRs were closed or deleted**; every older PR requires a unique-delta check before closure per [PR-PIPELINE-POLICY.md](../PR-PIPELINE-POLICY.md).

## Summary by Disposition

| Disposition | Count | Meaning |
| --- | ---: | --- |
| `VERIFY_UNIQUE_DELTA_BEFORE_CLOSE` | 180 | Older PR with likely main overlap; verify unique diff before closing |
| `KEEP_ACTIVE_OWNER` | 39 | Primary active branch / recent Nov work to advance |
| `HOLD_PILOT_OR_RESEARCH` | 29 | Review/research-only pilot; do not auto-merge |
| `CONSOLIDATE_SERIES` | 15 | Sequential/series PR to merge into active successor |
| `MERGE_CANDIDATE` | 14 | Non-draft ready PR to review & merge |

## Summary by Development Priority

| Track | Total | Keep Active | Merge Candidate | Consolidate | Hold Pilot | Verify Delta Before Close |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1. Sacred Atlas & Worldwide TLM Directory | 66 | 2 | 5 | 6 | 11 | 42 |
| 2. Sacred Places (Descriptions, Photos & Histories) | 19 | 6 | 0 | 4 | 0 | 9 |
| 3. Sacred Art Integration | 35 | 7 | 0 | 0 | 1 | 27 |
| 4. Claude Prototypes & Visual Handoff | 22 | 8 | 0 | 4 | 8 | 2 |
| 5. Whole-App & Mass UI/UX | 37 | 6 | 2 | 0 | 1 | 28 |
| 6. Schola Completion | 17 | 6 | 1 | 1 | 0 | 9 |
| 7. Native Mobile & Platform | 4 | 1 | 1 | 0 | 1 | 1 |
| 8. Pray, Office, Learn & Other | 77 | 3 | 5 | 0 | 7 | 62 |

## Active Owners & Merge Candidates by Track

### 1. Sacred Atlas & Worldwide TLM Directory

| PR | State | Updated | Files | Mergeable | Disposition | Title |
| --- | --- | --- | ---: | --- | --- | --- |
| #2893 | Draft | 2026-11-12 | 7 | MERGEABLE | `KEEP_ACTIVE_OWNER` | Research P110: source-verify cleaner Blandford and Oxford church photographs |
| #2884 | Draft | 2026-11-12 | 36 | MERGEABLE | `KEEP_ACTIVE_OWNER` | Research: 28 source-SHA1 verified TLM church WebPs with archive-composition parity |
| #1740 | Ready | 2026-10-26 | 5 | MERGEABLE | `CONSOLIDATE_SERIES` | CL6: review 17 residual identity leads, recover 9 source-backed site addresses |
| #1738 | Ready | 2026-10-26 | 5 | MERGEABLE | `CONSOLIDATE_SERIES` | CL5: corroborate 17 missing physical-site leads and recover 5 owner addresses |
| #1735 | Ready | 2026-10-26 | 4 | MERGEABLE | `CONSOLIDATE_SERIES` | CL4: add 27 sourced site descriptions and screen all 40 outstanding identity exceptions |
| #1732 | Ready | 2026-10-26 | 4 | MERGEABLE | `CONSOLIDATE_SERIES` | CL3: reconcile 9 identity exceptions and backfill 23 first-party site descriptions |
| #1729 | Ready | 2026-10-27 | 32 | MERGEABLE | `CONSOLIDATE_SERIES` | CL2: authoritative unified worldwide TLM registry with institution-wide liturgical inheritance |
| #1725 | Ready | 2026-10-26 | 3 | MERGEABLE | `MERGE_CANDIDATE` | Data B100: fill 103 of 216 remaining site descriptions with graded provenance |
| #1724 | Ready | 2026-10-26 | 7 | CONFLICTING | `CONSOLIDATE_SERIES` | Directory B92: audit 2,715 classification source rows; add rite/missal/Una Cum evidence gates |
| #1722 | Ready | 2026-10-26 | 3 | MERGEABLE | `MERGE_CANDIDATE` | Data B99: apply 590 missing worship-site descriptions in one batch |
| #1672 | Ready | 2026-10-25 | 2 | MERGEABLE | `MERGE_CANDIDATE` | Research: SSPX district source evidence — 19 UK addresses and Durban site split |
| #1669 | Ready | 2026-10-25 | 2 | MERGEABLE | `MERGE_CANDIDATE` | Fail closed on partial SSPX worldwide API snapshots |
| #1555 | Ready | 2026-10-22 | 1 | MERGEABLE | `MERGE_CANDIDATE` | Research pilot: cited verification of Europe wave-1 sites and SSPX cases |

### 2. Sacred Places (Descriptions, Photos & Histories)

| PR | State | Updated | Files | Mergeable | Disposition | Title |
| --- | --- | --- | ---: | --- | --- | --- |
| #2904 | Draft | 2026-11-13 | 14 | MERGEABLE | `KEEP_ACTIVE_OWNER` | Sacred Atlas R1: recover mobile map space and show approved Place photographs faithfully |
| #2819 | Draft | 2026-11-12 | 52 | MERGEABLE | `KEEP_ACTIVE_OWNER` | Sacred Atlas: 257 bilingual histories + approved-only reader integration |
| #2511 | Draft | 2026-11-12 | 13 | MERGEABLE | `KEEP_ACTIVE_OWNER` | Sacred Atlas: all 151 missing photo pins — non-Commons bulk image discovery |
| #2505 | Ready | 2026-11-05 | 12 | CONFLICTING | `KEEP_ACTIVE_OWNER` | Sacred Atlas: first verified selected cover — Licheń basilica (379→380) |
| #2490 | Draft | 2026-11-10 | 87 | CONFLICTING | `CONSOLIDATE_SERIES` | DRAFT · Sacred Atlas V10: 535 proposed Places, 96-candidate review and validated B21 |
| #2488 | Ready | 2026-11-05 | 15 | CONFLICTING | `KEEP_ACTIVE_OWNER` | feat(atlas): 56-guide offline editorial reviewer, verified source repairs, gated native publication |
| #1743 | Ready | 2026-10-26 | 7 | CONFLICTING | `CONSOLIDATE_SERIES` | Sacred Places P50: exact Catholic chapel and churches in Lithuania, Latvia and Romania |
| #1741 | Ready | 2026-10-26 | 7 | CONFLICTING | `CONSOLIDATE_SERIES` | Sacred Places P50: exact Catholic pilgrimage churches in Latvia and Romania |
| #1737 | Ready | 2026-10-28 | 9 | CONFLICTING | `CONSOLIDATE_SERIES` | Sacred Places P50: six exact Catholic churches in six countries; 512 to 518 Places |
| #1209 | Draft | 2026-12-06 | 37 | MERGEABLE | `KEEP_ACTIVE_OWNER` | Sacred Geography: audit 141 major-site cases, Medjugorje gap and 13 identity collisions |

### 3. Sacred Art Integration

| PR | State | Updated | Files | Mergeable | Disposition | Title |
| --- | --- | --- | ---: | --- | --- | --- |
| #2929 | Draft | 2026-11-14 | 6 | MERGEABLE | `KEEP_ACTIVE_OWNER` | Sacred Art: curate six Holy Trinity paintings with verified photo-quality archive |
| #2869 | Draft | 2026-11-11 | 12 | MERGEABLE | `KEEP_ACTIVE_OWNER` | Sacred Art Class I: release owner-selected Rubens Rockox panel KMSKA 307 on Easter Tuesday |
| #2664 | Draft | 2026-11-08 | 6 | MERGEABLE | `KEEP_ACTIVE_OWNER` | Sacred Art Batch 1: three source-locked photos staged behind manual approval |
| #2532 | Ready | 2026-11-05 | 4 | MERGEABLE | `KEEP_ACTIVE_OWNER` | Prayer sacred art: consolidate 56 approvals, Shroud subject and 14 held-slot triage |
| #2358 | Ready | 2026-11-03 | 11 | CONFLICTING | `KEEP_ACTIVE_OWNER` | Home 2026: three additional exact Class I painting previews and 12-item source recovery batch |
| #2121 | Draft | 2026-11-09 | 48 | CONFLICTING | `KEEP_ACTIVE_OWNER` | Stations: archive all 14 San Polo Tiepolo oil paintings with exact source and rights QA |
| #1231 | Draft | 2026-11-26 | 170 | MERGEABLE | `KEEP_ACTIVE_OWNER` | W60–W68 Sacred Art: canonical ratings, 365-day selector and Bible Atlas coverage |

### 4. Claude Prototypes & Visual Handoff

| PR | State | Updated | Files | Mergeable | Disposition | Title |
| --- | --- | --- | ---: | --- | --- | --- |
| #2925 | Draft | 2026-11-13 | 16 | MERGEABLE | `KEEP_ACTIVE_OWNER` | Typography parity: preserve Claude's Cinzel / Cormorant / EB Garamond hierarchy |
| #2912 | Draft | 2026-11-12 | 6 | MERGEABLE | `KEEP_ACTIVE_OWNER` | Prayer: rotating nine-light rose window for Holy Ghost Novena |
| #2906 | Draft | 2026-11-13 | 9 | MERGEABLE | `KEEP_ACTIVE_OWNER` | DRAFT · Prayer: Claude painting with adaptive Cinematic / Veil / focused contemplation |
| #2900 | Draft | 2026-11-12 | 18 | MERGEABLE | `KEEP_ACTIVE_OWNER` | Prayer: Confession & Tenebrae three-view choreography and resizable scene/text |
| #2882 | Draft | 2026-11-13 | 97 | MERGEABLE | `KEEP_ACTIVE_OWNER` | LIVE Mass: source-cue adapter for preserved 65-scene sanctuary (staging only) |
| #2879 | Draft | 2026-11-11 | 7 | MERGEABLE | `KEEP_ACTIVE_OWNER` | Angelus / Regina Cæli — adopt definitive A1 cinema and Caption treatment |
| #2826 | Draft | 2026-11-11 | 32 | MERGEABLE | `KEEP_ACTIVE_OWNER` | LIVE fidelity correction: port Claude's original figures, sanctuary, wheel and lanes |
| #2820 | Draft | 2026-11-10 | 7 | MERGEABLE | `CONSOLIDATE_SERIES` | LIVE Stage F1: 320px/390px/tablet/landscape visual acceptance and screenshots (preview) |
| #2818 | Draft | 2026-11-10 | 5 | MERGEABLE | `CONSOLIDATE_SERIES` | LIVE Stage D: source-backed six-lane timeline and native 65-card wheel (preview) |
| #2814 | Draft | 2026-11-10 | 5 | MERGEABLE | `CONSOLIDATE_SERIES` | LIVE Stage C2: approved manually stepped movement routes, source and Requiem gated |
| #2813 | Draft | 2026-11-10 | 5 | MERGEABLE | `CONSOLIDATE_SERIES` | LIVE handoff Stage C: approved sanctuary and source-backed reference figures (preview) |
| #2428 | Ready | 2026-11-04 | 47 | CONFLICTING | `KEEP_ACTIVE_OWNER` | Home, Calendar and Mass door — 4 Nov blueprint presentation pass |

### 5. Whole-App & Mass UI/UX

| PR | State | Updated | Files | Mergeable | Disposition | Title |
| --- | --- | --- | ---: | --- | --- | --- |
| #2905 | Draft | 2026-11-12 | 9 | MERGEABLE | `KEEP_ACTIVE_OWNER` | Prayer Church R7–R9: 19 canonical novenas, live reader bridge and mobile browser acceptance |
| #2801 | Draft | 2026-11-10 | 5 | MERGEABLE | `KEEP_ACTIVE_OWNER` | Pages: live source-exact acceptance for all three Prayer Mass sequences |
| #2773 | Draft | 2026-11-09 | 10 | CONFLICTING | `KEEP_ACTIVE_OWNER` | Home Did You Know H250: UNESCO heritage release rebased on latest main |
| #2701 | Draft | 2026-11-09 | 10 | CONFLICTING | `KEEP_ACTIVE_OWNER` | Home Did You Know H250: 25 UNESCO-sourced bilingual sacred-geography discoveries |
| #2576 | Draft | 2026-11-09 | 18 | CONFLICTING | `KEEP_ACTIVE_OWNER` | Restore Home customs, Low Mass Leonine prayers, and votive Mass selection |
| #2046 | Ready | 2026-10-30 | 9 | CONFLICTING | `KEEP_ACTIVE_OWNER` | M1.1 — Default Mass destination with explicit R17 checkpoint Resume |
| #1556 | Ready | 2026-10-22 | 8 | CONFLICTING | `MERGE_CANDIDATE` | Organ: 1962 season context for ordinary Masses with 1958 §81c/§83 exceptions and §16b/§27g notes |
| #1481 | Ready | 2026-10-19 | 4 | CONFLICTING | `MERGE_CANDIDATE` | UI convergence A2: Low Mass trainer compact navigation and progress |

### 6. Schola Completion

| PR | State | Updated | Files | Mergeable | Disposition | Title |
| --- | --- | --- | ---: | --- | --- | --- |
| #2880 | Draft | 2026-11-11 | 13 | CONFLICTING | `KEEP_ACTIVE_OWNER` | Mass LIVE: one Schola GABC cursor synchronises vertical Latin and horizontal notation |
| #2876 | Draft | 2026-11-11 | 11 | MERGEABLE | `KEEP_ACTIVE_OWNER` | Schola: source-preserving 1,215 Gregorian GABCs, full-year Proper matching and offline Exsurge study |
| #2556 | Ready | 2026-11-13 | 6 | MERGEABLE | `CONSOLIDATE_SERIES` | Mass: embed ten Gaudete and Epiphany Gregorian reference scores |
| #2555 | Ready | 2026-11-05 | 6 | CONFLICTING | `KEEP_ACTIVE_OWNER` | Mass: add St Andrew five Gregorian scores using reusable source registry |
| #2548 | Ready | 2026-11-05 | 4 | CONFLICTING | `KEEP_ACTIVE_OWNER` | Mass: extend inline 1961 Gregorian notation to all five All Saints Propers |
| #2545 | Ready | 2026-11-05 | 3 | MERGEABLE | `KEEP_ACTIVE_OWNER` | Schola: identify 7 July Cyril/Methodius 1962 Gradual and 1961 printed score owners |
| #2492 | Ready | 2026-11-05 | 6 | CONFLICTING | `KEEP_ACTIVE_OWNER` | Benediction: distinguish 2009 ICKSP chant-brochure from 2012 Vatican Laudes text |
| #1671 | Ready | 2026-10-26 | 6 | CONFLICTING | `MERGE_CANDIDATE` | Mass reader: source-backed music crosswalk and Schola FIND PLACE on current LIVE |

### 7. Native Mobile & Platform

| PR | State | Updated | Files | Mergeable | Disposition | Title |
| --- | --- | --- | ---: | --- | --- | --- |
| #1943 | Ready | 2026-10-29 | 7 | CONFLICTING | `MERGE_CANDIDATE` | Pray B38: historical Litany prayer-first mobile reading and explicit EN/FR witness selection |
| #1527 | Ready | 2026-10-21 | 3 | MERGEABLE | `KEEP_ACTIVE_OWNER` | Platform: make the classic-JS pack reproducible from recorded sources |

### 8. Pray, Office, Learn & Other

| PR | State | Updated | Files | Mergeable | Disposition | Title |
| --- | --- | --- | ---: | --- | --- | --- |
| #2776 | Draft | 2026-11-11 | 63 | CONFLICTING | `KEEP_ACTIVE_OWNER` | Did You Know Customs-first — 400 provisional EN/FR new facts; certification and release gates pending |
| #2734 | Draft | 2026-11-09 | 11 | MERGEABLE | `KEEP_ACTIVE_OWNER` | Office source research: 11–17 January 2027 Latin Compline, Baptism and Sunday precedence |
| #2594 | Draft | 2026-11-08 | 24 | MERGEABLE | `KEEP_ACTIVE_OWNER` | Research: 133 Prayer works; Stage 9 Seven Words and source-owner browser gates |
| #2136 | Ready | 2026-10-31 | 28 | CONFLICTING | `MERGE_CANDIDATE` | Did You Know: 640 bilingual research drafts (fixed audit; no H7 publication) |
| #2063 | Ready | 2026-10-30 | 7 | CONFLICTING | `MERGE_CANDIDATE` | Prayer discovery Wave 2: bilingual index, corpus evidence and photo release gates |
| #1460 | Ready | 2026-10-19 | 3 | MERGEABLE | `MERGE_CANDIDATE` | Archive user-approved monochrome Communion Host and chalice icons |
| #1370 | Ready | 2026-10-17 | 7 | CONFLICTING | `MERGE_CANDIDATE` | Devotional UX: quieter Formation sources and accessible Angelus posture |
| #1364 | Ready | 2026-10-17 | 5 | CONFLICTING | `MERGE_CANDIDATE` | Rosary UX: remove stale Scripture styles overriding the compact reader |

## Full Inventory Pointer

- Complete machine-readable 277-PR ledger (including `VERIFY_UNIQUE_DELTA_BEFORE_CLOSE` rationale and possible `main` overlap commits): `data/governance/pr-triage-ledger-2026-12.v1.json`.
