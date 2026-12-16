# v1.3.1 — audit reconciliation (12-4)

Original immutable observation register: [Ad-Orientem-v1.3-audit-pass3.html](https://chatgpt.com/library?file_id=libfile_437abaa508d0819181ad86ad814ee97b&account_id=personal), 15 December 2026. All 26 original IDs, severities and titles retained. This is a separate engineering crosswalk, not a replacement audit or independent retest. Baseline candidate 869a0ef914515b4bf41b1faddc67f8c4d69bbf8c.

Implementation status is derived from the stabilization README and targeted source inspection. Candidate = documented repair, not certified. Partial = documented mitigation does not cover entire acceptance criterion. Unaddressed = no repair documented in this workstream; not a claim of fresh reproduction. All findings remain OPEN. No evidence or screenshots changed.

| ID | Severity | Original title | Implementation | Batch | Remaining acceptance / retest | Existing test or evidence lead | Closure |
|---|---|---|---|---|---|---|---|
| AO-01 | High | Wrong date on reset | candidate | 1 | Civil-date provider and reset candidate; check Home and Calendar local midnight, both reset routes and subsequent Mass. | v13-stabilization-batch1.mjs | OPEN |
| AO-02 | High | Christmas selection lost | candidate | 1, 3, 12-1 | Selected index, variant preview and shell handoff; Christmas I/II/III in every form, both entrances and readers. | v13-christmas-formularies.mjs; v13-shell-browser.mjs (three sampled cases) | OPEN |
| AO-03 | High | Ember Wednesday incomplete | candidate | 2 | Restored preparatory Ember lessons and chants; verify both Isaiah readings, graduals, invitations and kneeling in LIVE/Missal/Simple. | v13-advent-ember-sequence.mjs | OPEN |
| AO-04 | High | Rosary has no visible exit | candidate | 1 | Selection exit and inert layers; test caller, back and retained bead. | v13-stabilization-batch1.mjs (source checks) | OPEN |
| AO-05 | Medium | Map pin obscured | unaddressed | — | No documented stabilization repair; reproduce Dublin pin under affiliation bar at 320/360px and verify unobstructed hit target. | No identified targeted test | OPEN |
| AO-06 | Medium | Unnamed calendar arrows | partial | 1 | Directional day/month labels implemented; full-date and selected-state semantics of cells and announcement still require work/check. | v13-stabilization-batch1.mjs | OPEN |
| AO-07 | Medium | Wrong ceremony title | unaddressed | — | No documented repair; verify active Tenebrae frame/document title and distinct exit/previous controls. | No identified targeted test | OPEN |
| AO-08 | Medium | Clipped launch summary | candidate | 3 | Launch summary wrapping; test EN/FR at narrow widths and enlarged text. | Visual retest; shell screenshots not sufficient alone | OPEN |
| AO-09 | Medium | Internal labels in worship | candidate | 3, 5 | Localized slot and Low card headings; verify no internal labels or redundant Introit in LIVE, Simple, Missal and index. | Visual/DOM retest | OPEN |
| AO-10 | Medium | Source claims conflict | unaddressed | — | No documented repair; reconcile provenance claims on Three Guides landing and St Pius X profile. | No identified targeted test | OPEN |
| AO-11 | Medium | Compline listed as unavailable | unaddressed | — | No documented repair; compare dated Compline availability against unavailable-hours listing. | No identified targeted test | OPEN |
| AO-12 | Low | Singular venue count | candidate | 1 | Singular venue count candidate; check 0/1/many EN/FR. | v13-stabilization-batch1.mjs | OPEN |
| AO-13 | High | Incense setting ignored | candidate | 4, 8, 12-3 | Effective incense gate; compare same date Sung enabled/disabled, including rendered cue counts and actual options. | v13-live-cue-ownership.mjs; v13-ceremonial-conditions.mjs; v13-shell-browser.mjs | OPEN |
| AO-14 | High | Low Mass inherits Sung incensation | candidate | 4, 8, 12-3 | Low Mass incense excluded from source sequence; verify direct launch and Sung-to-Low switch, prayers, actions, reference panels. | v13-live-cue-ownership.mjs; v13-ceremonial-conditions.mjs; v13-shell-browser.mjs | OPEN |
| AO-15 | High | Consecutive consecration cards repeat the entire action | candidate | 4, 5, 12-3 | Cue-level ownership and elevation display; inspect all four consecutive cards, actual formula counts, Previous/Next and full Missal. | v13-live-cue-ownership.mjs; v13-shell-browser.mjs | OPEN |
| AO-16 | High | Gloria and Credo split by title only | candidate | 4 | Shared-block cue slicing; assert each Gloria/Credo passage once and check Incarnation gesture once. | v13-live-cue-ownership.mjs; standalone browser not a complete text traversal | OPEN |
| AO-17 | Medium | Unfinished editorial note in the Canon | candidate | 5 | Clipped editorial triggers removed; check both elevations and both languages visually, including notes not indexed by data-cue. | v13-gesture-editorial.mjs | OPEN |
| AO-18 | High | St Anastasia missing at Christmas Dawn | candidate | 3 | Dawn commemorative Collect, Secret and Postcommunion; verify all forms and modes, not Midnight/Day. | v13-christmas-formularies.mjs | OPEN |
| AO-19 | High | Requiem incenses clergy and people | candidate | 4, 8 | Restrict Requiem incensation to celebrant among persons; inspect actual wording and recipient, all three formularies. | v13-live-cue-ownership.mjs; v13-ceremonial-conditions.mjs | OPEN |
| AO-20 | Medium | Empty Final Blessing directs users to stand | candidate | 4, 5 | Omit empty Final Blessing and misleading Psalm 42 title; retain Placeat and Last Gospel; check actual navigation and posture. | v13-live-cue-ownership.mjs | OPEN |
| AO-21 | High | Green on Good Friday and Holy Saturday | partial | 9 | Combined-colour mappings no longer fall back to green; exact Good Friday/Holy Saturday dates, ritual-stage distinctions and missing-Proper UI not yet qualified. | v13-calendar-availability.mjs | OPEN |
| AO-22 | Medium | Form change resets progress | candidate | 4, 11 | Stable source cue/card anchor across form and reader mode changes; retest mid-Mass and final Low group using actual controls. | v13-live-cue-ownership.mjs; v13-simple-mode-runtime.mjs; v13-simple-browser.mjs (mode transfer) | OPEN |
| AO-23 | Medium | English commemoration uses inflected Latin names | candidate | 5 | Six English Eusebius rows corrected; inspect three complete commemoration prayers and vernacular boundaries. | v13-gesture-editorial.mjs (related batch); targeted text/visual retest | OPEN |
| AO-24 | High | All Souls launch ignores the chosen formulary | candidate | 12-2 | Exact All Souls source/formulary gate; check all selections in preview, launch, and re-entry including in-reader switches. | v13-requiem-schola-runtime.mjs; v13-shell-browser.mjs | OPEN |
| AO-25 | High | Dedicated Schola loses the active Requiem | candidate | 12-2 | Canonical same-document Schola focus; verify actual Requiem chant content, no Gloria/Credo, pin/catch-up/Rejoin and current context. | v13-requiem-schola-runtime.mjs; v13-shell-browser.mjs | OPEN |
| AO-26 | Medium | Returning from Schola restores an earlier selection | candidate | 12-2 | Retain current configuration and source anchor on return; reproduce original Low-to-Sung and in-reader Mass II transitions. | v13-requiem-schola-runtime.mjs; v13-shell-browser.mjs | OPEN |

## Qualification state

- 20 candidate repairs, 2 partial, 4 without documented repair. All 26 open.
- Native standalone reader 35/35 at prior commit 2a359c8; not transferable as full-shell evidence.
- Full-shell run 49724294896 failed before entry on ambiguous Calendar selector; corrected in 869a0ef914515b4bf41b1faddc67f8c4d69bbf8c. Replacement run [49725341910](https://github.com/Fulcanelli13/ad-orientem/actions/runs/49725341910) source regression and setup passed; actual browser step in progress at inspection. No browser pass claimed.
- The six rendered-cue audit scenarios only check selected cue identity counts, not all displayed natural-language rubrics, music, or all 26 findings.
- Do not overwrite original live evidence. Close a row only after exact reproduction on a pinned stabilization build plus captured results, independent visual/editorial review as needed. Public v1.3 remains unchanged.
