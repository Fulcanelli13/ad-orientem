# v1.3.1 stabilization — batch 1

Base: 69c11b2ba30bb4270242cdd654a55fd4f9e54a99. Draft only; no main or Pages publication.

Candidate fixes AO-01 (civil date in shell and calendar/reset), AO-02 (selected index handoff in both readers; hide misleading default summary for non-default variant pending a complete source-owned preview), AO-04 (visible Rosary selection exit and inert hidden layers), AO-06 (day/month navigation labels), AO-12 (singular venue count).

AO-03/AO-13: recovered preparatory sections in Latin, English and French from pinned source. Review-only: macros, rubrics, conclusions, interlection hymns, exact 1962 form and bilingual rendering must be resolved before use. No change to published Proper data. Do not label Ember coverage complete. AO-14/15 remain pending.

Acceptance: exercise actual assembled app at 320/360/390px, EN/FR. Reset after selecting Christmas; test local midnight and absent date coverage. All three Christmas and All Souls formularies from both entrances, compare preview, readings, chants and orations; repeat all Mass forms. Rosary back from selection and active reading, preserve bead position. Rebuild offline pack identity and verify fresh install and upgrade before release. Existing source-only tests are not a substitute for browser testing.

## Batch 2 — Advent Ember integration candidate

Source inheritance for Latin Daniel and hymn resolved at 1766e470e44d124eca3079e84709862ee8dfc7e0. Canonical RG 440, 442, 467, 468 (https://ordo.fsspx.org/en/missal/rubricae/missalis). The first ordinary collect precedes the first lesson; final greeting/Oremus and collect come after preparatory lessons. Commemoration moves with the final collect. Saturday short form is first lesson plus Epistle, NOT first and fifth plus Epistle; earlier source-matrix variant needs adjudication. Explicit full/short control, default full. French OratioL4 macro corrected from Latin witness; English Qui tecum agreement corrected. Source text editorial and ceremonial review pending. Actual app sequence wired for LIVE/Missal and Proper print; source content tests run in isolated V8. 192 candidate assertions passed, not browser acceptance. Offline manifest lists new module but byte totals/cache identity need full build regeneration. No deployment.

Follow-up: corrected 18 conclusion language fields to remove source-parser response prefix; both Flectamus/Levate are ministerial invitations per RG440. 960 isolated assertions against actual v1.3 buildSeq, ordinary blocks, LIVE cards and December pack; 128 traversals. No browser run.

## Batch 3 — Christmas and All Souls
AO-14 was a classification defect, not missing text: all three Alleluias were embedded in the Gradual. Split in both forms and all three languages without replacing words. AO-15 confirmed: Dawn missing three commemorative orations. Restored source bodies and conclusions; Latin Postcommunion inherited reference conflicts with the singular direct witness (https://www.liturgialatina.org/christmas/christmass2.htm), used direct witness; EN/FR retained from pinned upstream 126a07f91ede04664108abb6fb20ace3f4de14b9. RG 436–437; Secret final ending belongs to B041. No St Anastasia in Midnight/Day. Six selected-formulary previews derived from packs; compact launch summary wraps; reader slot headings localized. 150 isolated structural assertions, syntax checks only, not browser or facsimile acceptance. Rebuild data generator and offline manifest before release; current changes edit packed output only. No deployment.

## Interactive audit pass 2 — authoritative identifiers
The Work register now owns AO-01–AO-23. Earlier local AO-13 (missing Ember Saturday lessons) is DEV-EMBER-SAT; earlier AO-14 (Christmas chant slot anomaly) is DEV-XMAS-CHANT; earlier AO-15 maps to official AO-18 (Dawn commemoration). No duplicate defect counts. Pass 2 tested 614 card visits, 11 configurations, 19 scenes against live v1.3, not this branch.

Batch 4: candidate repairs AO-13,14,15,16,19,20,22. Shared LIVE source blocks B016/B027/B052/B053/B095 now render only curated cue ownership; Missal remains full-block. Incense blocks conditional by effective form, Requiem initial incensation and blessing suppressed, Offertory recipient restricted. Form switches preserve source anchor, including round-trip to coarser Low view. 2956 isolated assertions, 60 configurations. Still require browser, posture, Solemn roles, and audiovisual qualification; no changes to main. AO-17/21/23 pending; Simple absent and Triduum/full year are separate coverage gaps. AO-18 candidate already addressed in batch 3.
