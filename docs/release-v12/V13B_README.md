# Ad Orientem · v1.3B · Community

My Chapel · Notices · Gatherings · Pray together, built on PR #34's community backbone in the v1.2 style.

## What is in this zip
- `app/`: only the files added or changed since v1.2. Copy them over the v1.2 `app/` folder, keeping the paths.
  - New: `community.html`, `src/community/` (UI, service adapter, styles, the Today card, chapel data and `backbone/`, the PR #34 modules copied unmodified).
  - Changed: `home.html` (Today card), `prayers.html` (44 px hit areas), `assets/ao-embed.js` (Pray-together banner), `src/app/door-router.js` (route `community`), `src/find/atlas.js` (Chapel community entrance) and `src/pray/church-walk.js` (Pray together door).
- `INTEGRATION_NOTES §16.md`: everything that was built, what is real and what is fixture, and the rules followed.
- `V13B_SWEEP.json`: 160 of 160 pass, at 320×568 and 390×844 in English and French: 0 px horizontal overflow, tap targets ≥ 44 px, no console errors. The full v1.0 screen sweep was also re-run: 328 of 328 pass.
- `screenshots/`: one picture per swept state, named `<state>-<width>-<lang>.png`.
- `tools/`: `sweep_v13b.py` and `build_community_chapels.mjs`.

## Where to evaluate

| Feature | Where | Try |
| --- | --- | --- |
| Choose your chapel | Today › "Choose your chapel" card, or Explore › Mass › National Shrine of St. Alphonsus Liguori › Chapel community | Make it my chapel; follow Umuaka |
| My Chapel | Community › My Chapel | directory identity, your place (not membership), the day from the 1962 calendar, "Mass times not verified" |
| Notices | Community › Notices | See the gathering ›; Report a problem |
| Editorial review | My Chapel › Preview: Steward, then Notices › Editorial review | Approve → Qualify; Return; Hold a report (the procession disappears from Notices and Gatherings); Release |
| Gatherings | Community › Gatherings | Going (consent once), Maybe, Decline; Pilgrimage has 2 places (1 taken): Going as Faithful, then as Steward → Full; Add to calendar |
| Pray together | Pray › Places › Pray together ›, or the Prayer Book's front page | Join in prayer → the Rosary opens with the "United in prayer" banner; Back → Open the prayer ›, Leave |
| Today card | Today, under "Enter the Mass" | your chapel, its notices and its next gathering |

Preview mode keeps everything on this device (`localStorage["ao.community.preview.v1"]`). "Reset the preview" is on My Chapel. Setting `window.AO_COMMUNITY_API_BASE` switches every call to `POST {base}/v1/dispatch`.

## Not done, by design or by the backbone
- **No counts of people.** The prayer session keeps no public roster or count, and event registrations are private. The banner shows the intention and the chapel, and gatherings show their capacity, but neither shows how many people take part.
- **No Mass times or Sung Masses.** No chapel occurrence is verified, so My Chapel says so. Gatherings are the backbone's non-Mass categories only.
- **No free text in notices.** The noticeboard schema has none, so notices show their category, target and date. Notice types are limited to the backbone's categories, so there are no "charity drive" or "pastoral note" notices.
- **Only two chapels.** The retained pilot resolves two chapels (Baltimore and Umuaka). The other chapels appear when the owner registry is connected.
- **No hosted service.** Accounts, real moderation and notifications need the hosted Community service.
