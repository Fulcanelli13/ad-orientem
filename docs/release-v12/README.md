# Ad Orientem · v1.2

The v1.1 build plus the editorial data, the v1.1 gaps, the premium blockers and store readiness.

- `app/` — the integrated prototype. Open `app/index.html` through a local web server (`cd app && python3 -m http.server 8811`, then http://localhost:8811/). On `localhost` the app can be installed and the offline packs work. This copy includes `assets/approved/` so the Sacred art and Atlas packs are complete.
- `store-screenshots/` — 8 screens × EN/FR, App Store 6.7″ (1290×2796) and Google Play (1080×1920), taken from this build with the store kit's captions.
- `INTEGRATION_NOTES.md` — §15 lists every v1.2 change, the sources and rules used, and what is still missing.
- `V12_SWEEP.json` — the new states at 320×568 and 390×844, EN and FR: 60 of 60 pass (no horizontal overflow, tap targets ≥ 44 px, no console errors). `V11_SWEEP.json` re-run: 76 of 76. Full screen sweep re-run: 328 of 328.
- `editorial/` — the sign-off data applied in this build (prefaces, Canon propers, provisional French titles).
- `tools/` — generators and sweeps: `build_votive_data.mjs`, `build_offline_packs.py` (run it after any file change), `store_capture.py` + `store_compose.py`, `apply_preface_*.py`, `sweep_v12.py`.

## Where to evaluate

| Feature | Where | Try |
| --- | --- | --- |
| Corrected prefaces | Mass › Missal | 29 Nov and 6 Dec (Trinity), 4 Jan (Nativity), 7 Jan (Epiphany) |
| Proper Communicantes | Mass › Missal › Canon | 26 Dec (Christmas octave), 6 Jan (Epiphany) |
| Proper Hanc igitur | Mass › Missal › Canon | 28 Mar 2027 (Easter Sunday) |
| Last Gospel omitted | Mass › Missal, end | 25 Dec, third Mass |
| Votive Masses | Mass › ⋯ › Votive Mass, or Calendar › Day › "Votive Masses for this day" | 11 Jan 2027 (IV class): open Holy Angels (with Gloria) or Most Holy Trinity; 14 Dec (III class): not permitted |
| Booklet | Mass › ⋯ › Print › Booklet | A5 pages in order; print on A4 with the dialog's Booklet layout |
| Offline packs | Settings › Offline | download Mass propers, switch the network off, open any Mass |
| Backup and restore | Settings › Backup | save a file, clear site data, restore |
| Reminders | Settings › Reminders, then Calendar › Download .ics | alerts at 7 pm the evening before holy days / fast days |
| Privacy policy | Settings › Privacy policy | EN/FR |
| French provisional titles | Formation › Apologetics or The crisis, in French | note under the title |

## Still open
- 10 of 18 votive Masses stay closed: their English text is not in the sources (Missale Meum / Divinum Officium). No translation was made.
- Dedication of the Lateran preface (9 Nov): to confirm against a printed 1962 Missal.
- Accounts, sync and push notifications need a server.
- The claude.ai artifact preview may not allow service workers; if so, Settings says "Not available here". Install and offline work from the app's own address (or localhost).
- Onboarding copy in the store kit still says "It needs a connection for now"; change it once offline packs ship in the store build.
