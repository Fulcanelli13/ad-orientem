# Ad Orientem: integrated prototype (design-system pass)

Open `index.html`. The review panel on the left switches screens, days, hours and language. Everything inside the phone is the app.

## R2 (harmonised): one entrance to Pray, the Church

This section supersedes the "Prayer Book | Church" tabs described under Pray below. It merges the R2 review build (church-only Pray, chapel galleries, west door to Home, Places Open/Visit, faster walking, Home emblem and ribbon, Explore globe) into the current build, corrects its slips, and brings its new screens into the design system.

- **One view.** The Pray tab is the walkable Church. The header holds only "Pray" (the tab bar already names the place).
- **Subpages.** These share one header: a 40 px glass back button, the eyebrow THE CHURCH, and the place's name centred.
- **The lectern** opens the whole illustrated Prayer Book (Tabula, thumb index, nine chapters), unchanged.
- **Each altar or chapel opens its gallery:**
  - its altarpiece large and uncropped, the family's title and introduction;
  - each section headed by its own painting;
  - a section with a single prayer becomes a single painted row, so its title is not shown twice;
  - a prayer opens on the book's own ivory page (tap-to-swap Latin ⇄ vernacular, other forms, the source);
  - guided modules (Rosary, Confession, Benediction, Stations…) open directly;
  - the Hours keep their "not yet available" box;
  - a final row leads to the whole book.
- **The west door** leads Home: its 3D surface, its pin and its Places row.
- **Chapter II is kept.** R2 had left II (the Christian Day) without a place. The painting that hung by the door is now **The Angelus bell**, which opens II.
- **Places:**
  - tapping a row opens the place at once;
  - a quiet VISIT › chip glides there in at most 1 s.
  - This replaces R2's two stacked buttons per row.
- **Pins** carry the place's painting in a small gilt frame; the lectern and the door carry their icons. This replaces R2's ✦ glyphs. Labels remain readable and are decluttered.
- **Movement:** walking at 4.1 m/s, Places glides ≤ 1 s, entrance glide 850 ms (R2 values).
- **Removed redundancies:**
  - the second header inside galleries (R2 showed "Pray · Prayer gallery · Return to Church" over "PRAYER GALLERY · ‹ altar");
  - the repeated eyebrow and duplicate section cards in galleries;
  - the crumb inside a gallery prayer (the header back does it);
  - the book's "Back to the church" link;
  - the "THE CHURCH" label beside "Pray";
  - the Home ↗ header button (the Today tab and the west door both lead Home);
  - in Formation, the extra H2 titles and the "Enter the rite" line under every row.
- **Back:** a prayer goes back to its gallery, a gallery to the Church, a book page to the previous page, and the Church to Home.
- **Deep links:** Home links to a chapter, section or prayer open the matching gallery, with the prayer open if one is named. Links to chapter I or to the Tabula open the book.
- **Home (from R2):** the altar-and-cross emblem beside the wordmark (`assets/ao-brand-emblem.png`), the compact week ribbon with its Calendar door, and the Missal reader using the same book icon as Reading the Mass.
- **Explore:** the globe-with-pin icon (`assets/icons/sacred-atlas.svg`), with its stroke weight matched to the owner's icon set.

---

## 1. What this prototype is

- **One shell, one design system, seven experiences:**
  - Home
  - Mass door
  - Calendar (Day, Month, Liturgical year)
  - Pray (Prayer Book and Church)
  - Angelus / Regina Cæli
  - Benediction
  - Way of the Cross
- **Files:**
  - `index.html`: the app shell (status bar, tab bar, navigation, transitions, review panel).
  - `home.html`: Today, the Mass door and the Calendar.
  - `prayers.html`: the Pray module (Prayer Book | Church).
  - `assets/icons/`: the owner's icon set as alpha masks (tint with `currentColor` via CSS `mask`).
  - `angelus.html`: the definitive A1.
  - `devotions.html`: Benediction and Way of the Cross (R4 interactions), selected with `?rite=ben|woc`.
  - `assets/ao.css`: the **design system** (tokens, fonts, components, liturgical-colour accents).
  - `assets/ao-embed.js`: the module ↔ shell contract (`AO.go`, `AO.back`, `AO.chrome`, settings messages).
  - `assets/img/`: shared paintings, deduplicated. `assets/img/registry.json` holds the credits.
  - `assets/fonts/`: Cinzel, Cormorant Garamond and EB Garamond as embedded subsets, so the app reads the same offline.

## 2. Design system (binding for every module)

| Token | Value | Use |
|---|---|---|
| Night / bg | `#070b11` | every screen background |
| Ivory ink | `#ede6d7` (70 / 48 / 30 % tints) | text levels |
| Gold | `#c9ad78` / `#ead6a6`, button gradient `#efdcae → #cdb07a` | brand accent, primary actions |
| Rubric | `#d9826c` | Ordo labels, Introit, rubrics |
| Day colour | `--lc`, `--lc-ink`, `--lc-soft`, `--lc-line`, `--lc-glow` | the liturgical colour of the day |
| Type | Cinzel 600 10 px, 2.3 tracking (labels) · Cormorant Garamond 500 (titles; digits drawn from EB Garamond) · EB Garamond (reading) | one type system |
| Radii | 12 / 18 / 24 | chips and controls / cards / hero cards |

**The liturgical colour of the day.**
- The shell sets `data-lc` (`w r g v pv b`) on every page from the resolved day's `colorCode`.
- That colour drives:
  - the active tab indicator
  - the selected day
  - the underline tabs (Calendar, Pray)
  - segmented controls
  - section diamonds
  - status chips
  - the Did You Know wash
  - the altar-card glow
- Gold remains the brand. The day's colour never replaces it.

**Shared components.**
- **Header:** a 40 px glass back button, a centred Cormorant title, and underline tabs with a day-colour indicator. The same header serves Calendar and Pray.
- **Controls and surfaces:** gold primary buttons, tinted segmented controls, 91 % bottom sheets and an artwork viewer.
- **Art frames:** never crop a painting brutally.
  - **Cover** when the painting's ratio is within 1.38× of the frame's.
  - Otherwise **contain** on a blurred field of the same painting.

## 3. Home (consolidated spec)

The order on screen:
1. **Hero:** one swipeable space with three slides.
   - Slide 1: the celebration. Art priority is approved dated art, then a subject painting, then a thematic painting. Each painting is labelled as such.
   - Slide 2: the observance. The weekday pattern applies, overridden by First Friday, First Saturday, Ember days and holy days. The text keeps obligation, discipline and devotion distinct.
   - Slide 3: the Gospel. It shows the reference and an excerpt, links to the full text (tap for the Latin), and uses a subject painting with an Evangelist fallback.
   - Dots for navigation, no autoplay, and ⤢ to inspect the painting.
2. **Week ribbon with an arched Calendar door.** ‹ › moves by week.
3. **Enter the Mass**, with the Mass summary underneath.
4. **Pray Now:** the hour-aware rule (NOW / NEXT), a 330 px painting with the viewer, the credit, and "Your rule today" completion.
5. **Painted shortcuts:** Rosary, Divine Office, Angelus/Regina Cæli, Daily prayers, All prayers.
6. **Customs rail.** Each custom has an explicit window (`CW`): Today, Continuing, Approaching or Later. A custom limited to one day expires the next day. Cards use a subject painting only when one exists, otherwise a dated monogram.
7. **Did You Know:** the published bank of 653 records. The 556 undated records rotate with their sources. The dated records feed the customs rail.
8. **Coming up:** three compact rows.

## 4. Mass door

- From top to bottom: the altar card, the Ordo at a glance, the Mass options (Christmas / All Souls), and the form of celebration.
- Two compact rows open sheets:
  - **Schola & music:** the full Kyriale / Credo / Asperges / proper chants / organ / programmes model, with square-notation incipits.
  - **Reading the Mass:** LIVE or at my own pace, translation, incense, Asperges.
- **Before Mass and Thanksgiving** appear as module cards with Brief and Full.
- **The dock** holds Begin (LIVE) and the Missal reader.

## 5. Calendar

- **Day:** the altar card, the Ordo, "Open this Mass", the season with its progress, then **Also today**. Also today shows commemorations only and never repeats the principal saint.
- **Month:** All / Temporale / Sanctorale filter (from the source path `Sancti/`), with Grid and printed Ordo views.
- **Year:** the ring, a season bar, a detail card on tap, and a horizontal rail of great feasts. The list of ended seasons is removed.

## 6. Modules

- **Pray** (rebuilt after the audit; the altarpiece is retired)
  - **Header:** "Pray" with two underline tabs, PRAYER BOOK | CHURCH (the Calendar's pattern, day-colour indicator). The Prayer Book is the default.
  - **The Prayer Book** is an illustrated book: ivory pages on the navy, a ribbon in the day's colour, and a thumb index on the right edge (✠ Tabula, I–IX). Pages change with a plain slide; there are no page curls or other gimmicks.
  - **Paintings everywhere, never cropped.** A frontispiece (Saraceni, *Paradise*) opens the book. Each chapter opens on its painting, each section has its own, and each prayer page carries its section's painting. The gilt frame is drawn to the painting's own proportions; there is no `object-fit: cover`. No painting repeats inside the book.
  - **Nine chapters** (all 166 records placed; 150 entries, 92 with text):
    - I Essential Prayers
    - II The Christian Day
    - III Our Lord and the Holy Trinity
    - IV Our Blessed Lady
    - V The Mass and the Sacraments
    - VI The Saints and the Church
    - VII Psalms, Hymns and the Divine Office
    - VIII Novenas and Guided Devotions
    - IX Intercessions and the Last Things

    Each chapter has a short introduction in EN and FR. The Tabula lists chapters and sections with counts, plus a "This month" devotion that follows the date (November → the Holy Souls).
  - **Prayer page:** tap the text to swap Latin ⇄ vernacular in place (plus a LATINE | ENGLISH/FRANÇAIS switch).
    - Rubrics are in red: ℣/℟, verse numbers, (ter).
    - Gesture cues use the owner's icons: Sign of the Cross; strike the breast at the Confiteor and at Domine, non sum dignus; bow at the Holy Name and at the Gloria Patri.
    - Older wordings stay **inside** their prayer under "Other forms".
    - When no verified French exists, the English text is shown with a one-line notice.
  - **Kinds are explicit:** each row is marked as Litany, Hymn, Psalm, Novena, Guided, Weekly, 7 stages or "Opens ›".
    - The Angelus, Regina Cæli, Benediction and the Way of the Cross open their modules.
    - The Seven Sorrows and Joys of St Joseph is **one devotion with seven stages** (stage pills, prev/next). The Seven Sundays points to it.
    - Guided readers and novenas without text in the prototype say so plainly.
    - The Hours of the Office (Matins … Office of the Dead) sit in a dashed box marked **NOT YET AVAILABLE**. They are not tappable.
  - **The Church can be walked.**
    - First-person, eye-level camera.
    - Drag to look; the pad (or WASD/arrows, Q/E to turn) to walk.
    - Collisions with pews, rail, altars, stalls, votive stand, confessional, chapels and lectern. Floor heights follow the sanctuary steps.
    - New places: a Nave **lectern** (opens the Tabula) and a **Chapel of the Holy Souls** (IX) opposite St Joseph's.
    - **Places → chapters:**
      - Lectern → Tabula
      - High altar → V
      - Choir stalls → VII
      - Our Lady's altar → IV
      - Sacred Heart altar → III
      - Confessionals → V · Confession
      - Votive candles → VIII
      - St Joseph's chapel → VI
      - Holy Souls → IX
      - Organ loft → VII · Hymns
      - West door → II
    - **Pins** show each place's icon and its name at a readable size. They are decluttered by distance, hidden when occluded by the chancel arch, and shown as a dot only when far away.
    - When you stand near a place and face it, a card offers an explicit **Enter ›**; nothing opens by itself. **Places** keeps the cinematic glides as optional shortcuts.
  - **Context is kept:** Book and Church keep their state when you switch (page stack, scroll, position; `sessionStorage` key `ao-pray`). A chapter entered from the church shows "Back to the church · <place>". The render loop runs only while the Church is visible, and stops when the document is hidden.
  - **Deep links:** `?open=item:<id>` | `ch:<i>` | `sec:<i>:<j>` | `tab`, `?mode=book|church|keep`. Home's Pray Now, shortcuts and weekday observances now open the right page (e.g. Divine Office → VII, Night prayer → Examination, Wednesday → St Joseph, First Friday → Nine First Fridays).
  - Data build: `pray/bookdata.py` → `book.json`; display titles and descriptions in `pray/disp.py`; page built by `pray/build.py`.
- **Angelus**
  - The **Caption** treatment (`pv='rule'`).
  - **Approved paintings only** (`art='app'`: Champaigne, Rubens, Cavallino).
  - Date, hour (occasion) and language come from the shell.
  - Rail labels are hidden; the icons stay. The bow/head-bow cue uses the owner's **bow** icon.
- **Benediction / Way of the Cross**
  - The R4 logic is kept as it was: swipe between views, fluid pane, scroll-gated advance, painting enlarged after the genuflection, LIVE rail.
  - Only the chrome, sheet and type move onto the system.

- **Confession** (new; same engine and interaction as Benediction and the Way of the Cross: `devotions.html?rite=conf`)
  - **Source:** `harm/devotions.patch.js` is inserted into the engine before it starts. It adds a confessional at the back of the south aisle:
    - the priest's compartment with a half door and a cross;
    - two penitents' compartments with curtains and kneelers;
    - lattice grilles, rendered at high resolution so they stay sharp up close.
  - **Twelve cards:**
    1. Before Confession (the Veni Sancte Spiritus, kneeling in a pew)
    2. Examination of conscience (the ten commandments with the app's 50 questions)
    3. Wait your turn (the previous penitent comes out and goes to pray his penance)
    4. Kneel and make the Sign of the Cross (the grille opens; the priest blesses)
    5. "Bless me, Father"
    6. Confess your sins simply ("Under the seal": nothing is shown)
    7. Conclude your accusation
    8. Counsel and penance
    9. The Act of Contrition (Latin ⇄ vernacular)
    10. The absolution: the priest raises his right hand. The *Ego te absolvo* excerpt is shown with the cue to sign yourself at *in nomine Patris*. Murillo's *Return of the Prodigal Son* grows after the gesture.
    11. Leave (the next penitent goes in; the priest turns to the other grille)
    12. Thanksgiving before the tabernacle (the app's three After cards)
  - **Views:** model, your eyes (kneeling at the grille, the priest seen through the lattice) and plan with the walking trail. The section view is not offered, as for Benediction.
  - **Texts:**
    - The rite and After cards, the examination questions and the guide paragraphs come from the app's own `confession-paths.js` and the guide registry (EN/FR).
    - The prayers come from the canonical bank.
    - The English and French lines under *Ego te absolvo* are working translations for the prototype.
    - The cards follow the registry rule: the app rehearses the penitent's part; it never celebrates or replays the sacrament.
  - **Routes:** route `confession` in the shell, and the "Going to Confession" row in Prayer Book V opens it.

- **The Seven Sacraments** (new Formation tab → `sacraments.html`, then `devotions.html?rite=bap|cfm|com|conf|ext|ord|mat`)
  - **Source:** `harm/devotions.sac.js` adds six rites to the engine on top of the Confession layer.
  - **New figures:**
    - a bishop in cope and mitre with crozier;
    - a priest whose stole changes from violet to white;
    - ordinands, an infant carried by the godmother, first communicants (smaller figures, white veils), a bride and groom.
  - **New gestures:** hands extended, the raised hand, the baptismal shell, the aspergillum, the ciborium with the raised Host, the paten, the chalice, the pyx, and prostration.
  - **New places:**
    - a baptismal font in the north-west corner and the west doors;
    - prie-dieux for the spouses and the bishop's faldstool;
    - a bedroom for Extreme Unction: bed, the sick person on the pillow, the sick-call table with crucifix, two candles and holy water, door and window.
  - **Rites:**
    - **Baptism (7 cards):** the door with Quid petis / Fidem, the breath and the salt, the stole on the child and the Creed and Our Father on the way to the font, Ephpheta and the renunciations, the white stole with Credo / Volo and the water poured three times, the chrism, white garment and candle, then Go in peace with the note on emergency Baptism.
    - **Confirmation (5):** preparation with the Veni Sancte Spiritus, the bishop's hands extended over all, the anointing at the rail with the sponsor's hand on the shoulder, the light touch on the cheek, the blessing.
    - **Holy Communion (5):** first communicants, the Confiteor, Ecce Agnus Dei with Domine non sum dignus ×3, Communion at the rail with the paten, thanksgiving and the tabernacle closed.
    - **Extreme Unction (7):** the room prepared, the priest received with a candle (all kneel for the Blessed Sacrament) and the holy water, Confession with the family outside, Viaticum after the Confiteor, the anointings of the senses, prayers and the Apostolic Blessing, Requiem æternam after death.
    - **Holy Orders (5):** the calling (Adsum) with candles, the prostration during the Litany of the Saints, the imposition of hands in silence by the bishop and then the priests, the crossed stole, the anointed hands and the chalice, the first blessings.
    - **Matrimony (5):** before the wedding, the consent, the right hands joined with the blessing and holy water, the ring, the Nuptial Mass at the prie-dieux.
  - **Views:** model, your eyes and plan for every rite.
  - **Texts:**
    - Every reading card comes from the app's own Formation guides (`src/learn/traditional-life.js`, EN/FR), matched by heading. Prayers come from the canonical bank.
    - The short Latin dialogues (Quid petis…, Abrenuntio, Credo, Volo) are the people's responses of the older Ritual; their English and French are labelled working translations.
    - The minister's formulas are not reproduced, as the guides require.

- **Office, devotions, Holy Week and the special rites of the Mass** (`harm/devotions.rest.js`, same engine; reached from the Prayer Book and from Formation › The ceremonies of the year)
  - **Forty Hours (5 cards):** arrival with a genuflection, exposition on the throne, the Litany and the procession under the canopy round the church, the watch in turns, the closing Benediction in silence and the reposition.
  - **The Visit (7):** the app's own seven stages (Recollect, Faith and adoration, Thanksgiving, Reparation, Petition, Silence, Leave recollected), with their "silence" lines.
  - **Solemn Vespers (6):** Deus in adiutorium, the psalms with bows at Gloria Patri, the chapter and hymn, the Magnificat with the altar incensed, the collect and Benedicamus, the antiphon of Our Lady.
  - **Compline (5):** half-light, the Confiteor, the psalms and Te lucis, the Nunc dimittis, the Salve Regina, then darkness.
  - **Tenebrae (6):**
    - the fifteen-candle hearse, put out from the bottom, alternating sides, after each of the nine Matins psalms and the five Lauds psalms;
    - the six altar candles put out during the Benedictus;
    - the last candle hidden behind the altar, then the Miserere;
    - the strepitus (the screen trembles) and the candle's return.
  - **Candlemas (6):** blessing, holy water and incense, distribution at the rail, lighted procession, return.
  - **Ash Wednesday (4):** blessing, holy water and incense, imposition at the rail, prayer.
  - **Palm Sunday (6):** red cope and veiled crucifix; blessing, distribution, Gospel, procession out through the west door, the three knocks, return.
  - **Holy Thursday (5):** translation under the humeral veil and canopy, the procession, Tantum ergo at the altar of repose, the double genuflection, the stripping of the altars.
  - **Good Friday (7):** black vestments, bare altar; prostration, lessons and Passion, Flectamus genua / Levate, the Cross unveiled in three stages (Ecce lignum Crucis), the veneration with three genuflections, Communion, departure in silence.
  - **Easter Vigil (7):** dark church; the new fire, the paschal candle, three Lumen Christi with the faithful's candles lit from it and the lights at the third, the Exsultet, the blessing of the font, the renewal of promises with the aspersion, the Gloria (altar dressed, statues unveiled, the bells).
  - **Corpus Christi (5):** Benedicamus, Pange lingua, the canopy procession, Tantum ergo, the blessing.
  - **Rogations (5):** Exsurge Domine, the Litany kneeling, the procession, suffrages, prayers.
  - **The Absolution (4):** the catafalque with its pall and six candles; Non intres, Libera me, holy water and then incense twice round, Requiem æternam.
  - **Texts:**
    - Card texts come from the guide registry (Tenebrae, Forty Hours and Visit rows, EN/FR).
    - For Candlemas, Ashes, Palms, Holy Thursday, Corpus Christi, the Rogations and the Absolution, the cards quote the guide lines of the app's own Mass readers (`reader-*.js`), marked "From the Mass reader". Those lines are English in the source; the French is the prototype's rendering.
    - Prayers come from the bank: Magnificat, Benedictus, Salve Regina, Gloria Patri, Miserere, Vexilla Regis, Tantum ergo, O salutaris, Requiem æternam, De profundis.
    - The short versicles (Deus in adiutorium, Flectamus genua, Ecce lignum Crucis, Lumen Christi, the Vigil's promises) carry working translations.
  - **Not real Office texts:** the Office hours themselves stay "not yet available" in the Prayer Book. Vespers and Compline here explain the ceremony; they are not the day's Office.

## 7. Notes and deviations

- **Paintings:** St Martin of Tours' van Dyck and Batoni's Sacred Heart are not in the offline bank. Days without approved dated art use clearly labelled thematic paintings from the curated bank, as the spec requires.
- **Icons:** the owner's icons replace the prototype's own SVGs:
  - the tab bar: Today = home, Pray = prayer, Formation = book, Explore = visit;
  - the Calendar door;
  - the Reading row;
  - Prayer Book chapters and rows;
  - church pins and the Angelus bow.
- **Language:** prayer texts lacking a verified French source fall back to English, with a notice; every title and description in the Prayer Book is bilingual. Saints' French titles come from Divinum Officium, with a temporal translator for the rest.
- **Production:** keep the canonical resolver, Ordo facts, art registry, prayer-rule engine and schola store. The prototype's data are snapshots of those sources.

## 8. Pass: four surfaces (Prayer · Calendar & Ordo · Sacred Atlas · Schola LIVE)

These four surfaces were added inside the same shell, using ao.css, ao-embed.js and the art-frame rule. No new palette, font or component family was introduced. The code is split into the four repo ports. Generated data files say which repo sources they come from; the generators are listed in tools/ (not published).

### src/pray/ (Prayer)
- **rosary.html**, built from `rosary-player.js`, `painting-camera.js`, `painting-player.css` and `rosary-joyful.data.js`.
  - Pattern: moving through the painting (the Rosary decision from the chat).
  - The strand follows the physical order: crucifix, 1 large bead, 3 small, the chain, the medal, then the decades.
  - The Glory Be lights the chain. There is no sound.
  - Texts come from the repo's guided bead meditations, mystery context and canonical prayers. The meditation line is marked "meditation, not a quotation".
  - The Visitation has no approved painting yet, so the player says so rather than borrowing one.
- **a3.html?doc=litany|office**, built from `a3-reader.js`, `a3.css`, `a3-documents.data.js`, `art-frame.js` and `claude-painting-a3-experience.js` (from PR #2906).
  - Pattern: A3, with Cinematic, Veil and Focus.
    - It switches to Veil when the text takes more than 40 % of the screen.
    - Focus only uses source lines.
    - Tap swaps Latin ⇄ vernacular, and ◐ shows the painting alone.
  - Content: four litanies (Loreto 1962, Sacred Heart, Blessed Sacrament, St Joseph) and the research-staged 1960 Vespers of the Office of the Dead (Psalm 145 omitted, Requiem æternam in place of the Gloria Patri). The Office is labelled research-staged.
  - New images: assets/img/pray/hondius-doctors.webp and giordano-souls.webp, both from the repo's released prayer art.
- **Stations** use the R4 Way of the Cross engine unchanged (`devotions.html?rite=woc`).
- **Wiring:**
  - prayers.html: `pray.rosary` and the four litany items now carry `mod`. `openMod` accepts `route?query`.
  - home.html: the Rosary shortcut opens the `rosary` route.

### src/calendar/ (Calendar & Ordo)
- `calendar-polish.js` and `calendar-polish.css` are loaded by home.html. The Calendar is not redrawn; its data and components are unchanged.
- **Ordo:**
  - The repo's 1962 ordinary rules give Gloria and Credo. A cell is shown only when it is RULE_SUPPORTED or attested by the proper; WITHHELD and SOURCE_CONFLICT cells are not shown.
  - The Day view gains a "Rubrical basis" disclosure (RGMR clause, link to the 1960 rubrics) and the repo caveat.
  - The Month selection line now gives honest text (e.g. "Gloria omitted").
  - In the Ordo list, each row expands to show proper availability, commemorations, facts and the rubrical basis, with buttons to open the day or the Mass.
- **Floors:** tabs 12 px and 44 px tall, controls 44 px, prose 18 px, and a 320 px grid fix.

### src/find/ (Sacred Atlas, opened from the Explore tab)
- **Page:** atlas.html, built from `atlas.js`, `atlas.css` and `atlas.data.js` (generated).
- **Sources:** all place and venue HTML is pre-rendered by the repo's own renderers:
  - `compactHeritagePlaceSheet` for the preview;
  - the `placeSheet` media, header and overview strings from explore-presentation for the expanded sheet;
  - `renderSacredPlaceFallback` for places without a photo;
  - `renderDirectoryVenueCard` and `renderDirectoryIdentityFallback`, fed by the R49, CL2 witness and approved-media pipeline.
- **Map:**
  - 64 French places from the seed registry, at their registry coordinates, on a Natural Earth outline.
  - Pins that sit too close to separate expand into a list, so every target stays at least 44 px.
  - Filled pin = approved photograph. Ring = no approved photograph. Dashed ring = indicative pin.
- **Photographs:**
  - These are the approved place media, with credit, "Original source", licence and the list of changes made.
  - The art-frame rule applies everywhere: cover within 1.38×, otherwise contain on a blurred field. Nothing is cropped beyond that rule.
- **TLM venues:**
  - One section per lane: DIOCESAN_PHOTO (Westminster Cathedral; St Thomas the Apostle, Ann Arbor), EMBLEM_OR_NEUTRAL (Monastère Saint-Benoît; Église Saint-Caprais) and NEUTRAL (Oratoire Saint-Dominique).
  - A remote emblem that fails to load falls back to its text backstop.
- **Schedule badges:**
  - Only the three strings the repo card can produce are used.
  - No Mass time is shown anywhere; the venue sheet lists the repo facts and source links.

### src/mass/ (Schola LIVE split, 390 px)
- **Page:** schola.html, built from `schola.js`, `schola.css`, `schola.data.js` (generated), `schola.titles-fr.js` and `reader-chant-engraver.js` (copied from the repo). The vendored Exsurge is in assets/vendor/exsurge.
- **The 65-card model:**
  - It is derived exactly from the repo: 30 sung macros become 39 sections once the Canon is replaced by its 14 source segments, and the `CURATED_LIVE_GROUPS` cuts then give 65 cards.
  - Paragraphs come from reader-text-sung.v1 and French from reader-french-ordinary.v1 (by cue).
  - Speaker prefixes use `applySungSpeakerPrefix`.
  - Proper slots show a note instead of text.
  - Card numbers are the model's own (n / 65).
- **Layout:**
  - The Priest pane sits above a resizable split (drag, or the keyboard ↑ ↓ Enter) and a collapsible Schola pane.
  - The Schola pane shows the status chip ("SOURCE · NOT HEARD", "EXPECTED" or "SILENT"), the GABC staff and the lyric strip.
- **Notation:**
  - The only notation is the repo's research transcription for the Mass VIII ordinary and Credo III (`offlineKyrialeResearchScore`).
  - It is labelled "Research transcription · not facsimile-approved", because SCHOLA_DOCK_SCORE_APPROVALS is empty.
- **Catch up and Rejoin:**
  - "Catch up with the priest" (the section-jump) moves the Priest pane only and sets `scholaCatchupPinned`.
  - The **REJOIN EXPECTED MUSIC** bar appears only while the Schola is pinned. It uses the repo's aria label and title, and only updates the expected-music display.

### Shell (index.html, ao-embed.js)
- **Routes:** `rosary`, `litany`, `officedead`, `atlas`, `scholalive`.
- **Explore tab:** opens the Atlas, which keeps the tab bar.
- **Review panel:** a new group, "This pass · four surfaces", with its own notes.
- **Standalone navigation:** the ao-embed.js href map includes the new routes.

### Checks
- Headless Chrome at 320 and 390 px on every new screen (rosary, a3 litany and office, atlas places, sheet, expanded sheet and venues, schola and its menu, pinned and collapsed states, calendar day, month and Ordo). Result: 0 px horizontal overflow and no tap target under 44 px.
- Side-by-side comparison with the Rosary prototype, the A3 source, the LIVE synchronised prototype and the original Calendar.

## 9. v1.0 · Wave A (art engine, Rosary ×15, litanies, novenas, audits)

This wave is checked against `Fulcanelli13/ad-orientem@main` 14cd9d3, and nothing was pushed to the repo. Wave B will cover:

- the full Mass reader and the `injectDayPropers` contract;
- a worldwide Atlas shell;
- Formation and Settings;
- the final zip.

### Ledgers in `audits/`

The ledgers are regenerated from the repo by `tools/*`.

| File | What it holds |
|---|---|
| `ART_COVERAGE_AUDIT.json` | 15 released photos with credit and licence; all 267 repo editorial slots, resolved by the repo's own `resolvePrayerEditorialArtwork`; every prototype image classed against the repo; the 15 mysteries; the litanies; the Prayer Book plates; the Home 2026 index; Formation. |
| `PRAYER_FORMAT_AUDIT.json` | 182 entries. Each records a format (`A1 · ROSARY_CAM · A3 · R4_STAGE · NOVENA_BOOK · IVORY_BOOK · NOT_YET_AVAILABLE`), a status, art and text. |
| `TRANSLATION_AUDIT.json` | Every EN/FR/LA block on the Prayer, Confession, Sacrament, Special-Rite and Angelus screens. Each block is tagged `CANONICAL_VERIFIED`, `RESEARCH_STAGED`, `REPO_SOURCED_TEXT`, `REPO_SOURCED_GUIDE`, `EN_FALLBACK_WITH_NOTICE` or `PROVISIONAL_UI_TRANSLATION`. The tags come from matching against roughly 390,000 repo strings. |
| `ROUTE_AUDIT.json` | 176 doors on 13 screens, clicked in the shell. Each records its destination and Back result. Results: 76/76 Back checks pass and no console errors. Three tap notes remain: church pins shrink with perspective, the year-ring segments, and one external source link. |

### `src/art/` (new)

- `art-resolver-ui.js` and `art-resolver.css` add `resolveArt({exact, slot, mystery, theme, date, allowPrototype})`. It resolves in this order:
  1. **EXACT**: the caller passes the repo's dated result, such as `approved2026HomeArtwork`.
  2. **SLOT**: a repo released photo. A prototype image of the same approved work is shown only if `allowPrototype` is true, and it is labelled `PROTOTYPE_PHOTO_REPO_GATE_PENDING`. Production should set `allowPrototype:false`.
  3. **ROTATION**: released photos only, chosen by date seed, never the same photo on two days in a row.
  4. **FALLBACK**: a monogram naming the approved work, or the hold.
- Supporting functions: `renderArt` (art-frame rule, blurred field, ⤢ credit viewer), `monogramHTML` and `openViewer`.
- The resolver honours `html[data-ao-sacred-art-v1]` (`full`, `subtle`, `minimal`).
- `art-registry.data.js` is generated by `tools/build_art_engine.mjs`.
- `assets/art/released/*.webp` are 1300 px derivatives of the repo's 15 released photos. The repo originals are unchanged; their paths are kept with the credits.

### `src/pray/`

**Rosary** (`rosary.html`, `rosary-player.js`, `rosary.data.js`)

- All 15 traditional mysteries are included. Titles come from `presentation-runtime` `FS_MYSTERIES`; meditations, context and evidence from the repo registries. The Luminous set is excluded.
- Mystery-set selector:
  - Default by the traditional weekly custom: Mon/Thu Joyful, Tue/Fri Sorrowful, Wed/Sat Glorious.
  - Sunday follows the season: Advent to Septuagesima Joyful, Septuagesima to Holy Saturday Sorrowful, Easter to Advent Glorious.
  - The reader can override it.
  - This rule comes from the brief; the repo has no registry for it.
- Paintings:
  - Released photos: joy1 (Champaigne), joy3 (Cavallino), joy5 (Hondius) and glo1 (Rubens, Resurrection, released "regina").
  - joy4 (Champaigne, Presentation) is a prototype image of the approved work; the repo photo is still pending.
  - The other 10 mysteries show a "Painting to come" monogram naming the repo's approved work (photo pending). glo5 shows its editorial hold.
  - **Repo conflict:** for joy1 and joy3 the repo editorial master selects Bouts and Rubens (Magi). The approved Rosary prototype's Champaigne and Cavallino are kept (no regression), and the conflict is flagged in the ledger.

**A3** (`a3-documents.data.js`, `a3-reader.js`)

- Two litanies added:
  - Holy Name of Jesus, LA/EN/FR, from `traditional-pray-data.js`.
  - Holy Ghost, EN only, from `montfortHistoricalPrayerRows("holySpirit")`. French shows English with a notice.
- Both show the monogram: neither has an approved painting.
- Responses are recognised with accents (e.g. "miserére nobis").
- **St Joseph:** the repo text is the 2021 invocation set, not 1962. The litany now carries a visible flag.
- **Litany of the Saints** stays an Ivory Book entry: the repo fetches its witnesses at runtime and stores no text.

**Novenas** (`novena-book.js`, `novena-book.data.js`, `novena-book.css`)

- All 16 novenas in `novena-corpus-v4` are wired into the Prayer Book.
- Each has a Day 1–9 rose window and day navigation, saved per novena for this viewer only.
- Blocks follow the repo runtime's own order (simple mode), with faces from `novenaSourceWitnessFaceV1` / `novenaCanonicalFaceV1`.
- Each novena shows its sources and edition, and a French status line from `frenchTextStatus`.
- Not yet wired, because their repo modules use a different schema: ICKSP Divine Infant King, ICKSP Immaculate Conception and Holy Face 1887.

**`book-fixes.css`**

- 44 px hit areas, with the visuals unchanged, for:
  - the 40 px back disc;
  - the breadcrumb;
  - the Latin/vernacular switch;
  - chapter previous/next and the chapter rail;
  - church pins and the Places pill.
- Litany lines no longer get a drop cap.

**`item-art.data.js`**

- 23 Prayer Book items have their own repo cover slot (`COV-<id>`) that approves a work the prototype already holds. Those items now show that work instead of the section plate. Examples: Hail Mary uses Champaigne, *The Annunciation*; the Holy Souls novena uses Rubens (workshop), *St Teresa*.
- Generated by `tools/build_item_art.mjs`.

### `src/app/`

- `hit-area.css` adds invisible 44 px hit areas (`::after`) on Home and Calendar controls: rule dots, slide dots, week days, rail arrows and inline links. The visuals are unchanged.
- `calendar-polish.css` keeps the 40 px glass back disc inside a 44 px box.

- `translation-status.js` and its data file add a small "traduction provisoire" tag after any French interface prose (40 characters or more) that is not found in the repo.
- It is loaded by prayers, devotions and sacraments. Prayer texts keep their own status lines.

### Shell

- New `novena` route.
- The Prayer Book's Holy Name and Holy Ghost litanies open A3 directly (`mod`).
- The review panel gains a "Novenas" button.

## 10. v1.0 Complete Blueprint · Wave 1 (Pillars 1–3)

Repo: `Fulcanelli13/ad-orientem@main 14cd9d3` (read-only; nothing pushed). Every text below is generated from a named repo owner by a script in `tools/`; no prayer, chant, date or coordinate was written by hand.

### Pillar 1 · Shell and door router
- `src/app/door-router.js` (classic script, `self.AODoorRouter`): one typed route table — `page`, `surface`, `kind` (root · door · module · reader · overlay), fixed query, tab bar, leave guard. Surfaces follow `src/app/contracts.js` (`APP_RIBBON_SURFACES` home · pray · learn · find; `settings` is a utility overlay, Mass is a route without a tab).
- `createStack(host)` owns the back stack. `index.html` now delegates `url / load / go / back` to it; tab switches call `NAV.reset` so a guard can intervene.
- Leave guard: a module posts `AO.guard({on, en, fr})`; Schola LIVE arms it. Leaving shows an in-shell sheet (Stay / Leave), never a browser dialog.
- Settings overlay (gear on Home, `AO.settings()`, review panel): language, sacred art Full / Minimal / Text only, motion Device / Still. Stored in `localStorage ao.prefs`; `ao-embed.js` applies `data-ao-sacred-art-v1` and `data-ao-motion` in every module.

### Pillar 2 · Art engine v2
- `art-resolver-ui.js` (schema `AO_ART_RESOLVER_UI_V2`): rotation now obeys each slot's repo code (`ROTATION_RULES`): FIXED_* never rotate; ROTATE_ONLY_MULTIPLE_SAME_OCCASION rotates only among same-occasion approved works that have photos; DO_NOT_ENABLE_ROTATION_FROM_DERIVED_POOL never borrows a pool.
- `registerSlotImages({slotId:{src,w,h,keyframes}})` binds a local photograph of a slot's own approved work. It refuses holds, provisional and unverified slots. `src/art/slot-images.js` is the single place to add them; it is empty because `main` carries no image files for these slots. The Rosary player uses bespoke keyframes when supplied, otherwise a neutral slow path.
- Text-only mode removes every painting surface; Minimal keeps the monogram.
- `src/art/sanctoral-art-place-crosswalk.data.js` (`tools/build_crosswalk.mjs`): reviewed crosswalk links (5), shrine ↔ saint links from `shrines-pilgrimages-seed` (119 saints, 145 links, 114 with an approved site photo), the 10 dated Class I feast paintings. Place photographs and paintings stay separate kinds (`placePhotoIsNotPainting`); 0 saint paintings are approved.

### Pillar 3 · The seven formats
| # | Format | Wave 1 work |
|---|---|---|
| 1 | Church + Ivory Book | 8 placeholder items filled from repo text (4 Red Booklet prayers, 4 ICRSP hymns); 10 remain "guided reader in preparation" with honest wording |
| 2 | A1 Angelus | unchanged |
| 3 | Rosary + chaplets | slot adapter wired; `chaplet.html` plays Divine Mercy (62), Five Wounds (30), Little Crown (15) from `devotional-methods-v1`, `five-wounds-chaplet.v1`, `little-crown-b30`; Seven Sorrows is listed "In preparation" (approved art, no repo text) |
| 4 | A3 | Litany of the Saints (1962 Rogation corpus, Latin only, flagged); Seven Penitential Psalms (`a3.html?doc=psalms`, EN Douay–Rheims / FR Crampon 1923 from `penitential-psalms-local-witnesses.v1.js`, uncollated, no Latin); the Latin switch hides itself when a face is missing |
| 5 | Novenas + stages | Holy Face 1887, ICKSP Divine Infant King and ICKSP Immaculate Conception join the 16; `journey-book.js` renders Montfort (live start date from the repo's feast rule), St Joseph's Seven Sorrows and Joys (with the closing collect), Occasional intercessions, Dying companion, Night Adoration in the Home (new book item), Morning & Evening prayer, Nightly examination, Preparation for a good death |
| 6 | R4 | unchanged |
| 7 | Compline 1960 | `compline.html`: 44 certified dates × Final prayer / Other time × Priest / Non-priest (176 variants, 0 failures) from `latin-compline-public-release`, Latin only; "In preparation" outside the window; unlocked from Chapter VII |

French: where the repo has no French, the English (or Latin) source is shown with a one-line notice (`EN_FALLBACK_WITH_NOTICE`, `LA_SHOWN_FOR_FR_WITH_NOTICE`); repo editorial guidance is shown as guidance (`EDITORIAL_GUIDE_BILINGUAL`). No minister-only formula is playable: the Compline absolution is the repo's non-sacramental Misereatur/Indulgentiam with its minister variant; the dying companion has no sacramental text.

### Audits
`PRAYER_FORMAT_AUDIT.json` v2 (format numbers 1–7, slotIds per item), `ART_COVERAGE_AUDIT.json` v2 (chaplet slots, rotation rules, adapter, crosswalk), `TRANSLATION_AUDIT.json` v2 (journey, chaplet, psalms, Compline rows; 0 violations).

### Known gaps
- The approved Rosary paintings for joy2, sor1–5 and glo2–4 still have no image file in the repo; they show the monogram naming the work until `slot-images.js` is filled. Holds: glo5 (-16) and -17.
- Not present in the repo: `approved-art-slot-triage-and-release-gates.v1.json` and `novena-rose-window.v1.js`.

## 11. v1.0 Complete Blueprint · Wave 2 (Pillars 4–5)

### Pillar 4 · The whole-Mass reader (`mass.html`, route `mass`)
- **One engine** (`src/mass/mass-reader.js`) for Low and Sung Mass, read LIVE (card by card) or as the Missal (continuous, with parts and rubrics). The Mass door's *Begin* and *Missal reader* now open it with the door's date, form, Kyriale choice and incense setting. LIVE arms the shell's leave guard.
- **Ordinary**: `src/mass/mass-ordinary.data.js` (`tools/build_mass_data.mjs`) from `reader-text-low` / `reader-text-sung` (96 blocks each), French by cue from `reader-french-ordinary`, Sung speaker prefixes from `reader-speaker-roles`. Sung LIVE uses the certified 65-card grouping (fewer when Gloria or Credo are not said); Low LIVE groups by the source's 21 sections.
- **injectDayPropers**: `src/mass/propers/<date>[-n].json` for all 99 calendar days (103 Masses with Christmas and All Souls), produced by the repo's own packed runtime (`ao-boot` DayResolver, run in Node by `tools/repo_runtime.mjs`) → `recoverReaderProperOmissions` → `properToReaderSlots` → `composeProperReaderParagraphs`, for Low and Sung, EN and FR. The reader only places them. A missing piece shows "not available from the source"; a piece without French shows English with a notice.
- **Preface check**: the repo's `calendarOrdoMassFacts` preface review is attached to each day. 67 match; 17 are SOURCE_CONFLICT (e.g. Advent Sundays: the 1960 rubrics call for the Trinity, the source returns the Common Preface) and 19 are unreviewed. The reader shows the text as returned, with the conflict stated above it.
- **Requiem** from `reader-requiem-conditions`: Judica and Lavabo Gloria omitted, Gospel ceremonies, first peace prayer and blessing omitted, *dona eis requiem* and *Requiescant in pace* substituted, no breast-strike at the Agnus.
- **Postures and gestures**: the repo's cue-anchored events (Low: `reader-form-state.low`; Sung: `reader-postures` / `reader-gestures`) with the approved icons of `reader-canonical-icon-set` (copied to `assets/active/mass-v46/`). Disabled branches (`NEVER_*`), incense-only and sermon-only events are filtered; local customs are shown dashed, never assumed. Sung gesture labels map to icons through an exact label table; descriptive or conditional labels keep their text and get no icon.
- **Participation**: Low Mass shows the server's answers unless the dialogue Mass is chosen (only the repo's `dialogueEligible` responses become yours); Sung Mass offers Listen / Responses / + Ordinary.
- **Special rites** open the existing R4 stages from the reader's options; Solemn Mass is read on the Sung text with a notice (minister deltas not yet separated).

### Pillar 4 · Schola: Kyriale status and notation
- `src/mass/kyriale.data.js` (`tools/build_kyriale_data.mjs`): Masses I–XVIII and Credos I–VI from `reader-kyriale-catalogue`; the 20 research transcriptions of `reader-kyriale-research-gabc`; the only approved chant, *Ite, missa est* VIII, from `reader-inline-chant-approved`.
- In the reader, each Ordinary chant shows the chosen setting with its status (research transcription · not approved / text only · notation not encoded / approved) and engraves the notation on demand with the repo's exsurge engraver.
- The Mass door's Kyriale sheet now tags every Mass (RESEARCH NOTATION n/4 or TEXT ONLY) and states that no Schola setting is approved yet.

### Pillar 5 · Worldwide Sacred Atlas (`atlas.html`)
- **Map adapter**: `window.AO_ATLAS.mountMapAdapter(factory)`; contract `factory(el,{onMarker,onCluster,onMove}) → {setView,getView,setMarkers,fitBounds,destroy}`. The built-in adapter draws Web Mercator over Natural Earth land (50 m) with grid clustering that keeps 44 px targets. No tile provider was added (repo rule).
- **Places**: all 530 mappable canonical places, with preview and detail sheets rendered by the repo's renderers; 388 approved place photographs resized to 600 px WebP (credit and "resized" noted), shipped as 16 bundles in `src/find/place-thumbs/c0–c15.json` because one artifact version holds at most 512 files; a sheet resolves its photograph by path (md5 mod 16, same rule as the build).
- **Shrines**: 257 shrine records, filterable by kind. **Routes**: 20 routes with their named stages (`route-stage-evidence`); only stages with an explicit canonical link get a pin; no path line is drawn (repo policy).
- **Mass**: 2,569 mapped venues from the repo's `loadPreliminaryR49` (+14 list-only not mapped). Search, Near me (your location only on tap, computed on the device, straight-line distance), source-reported institute filter (FSSP · ICKSP · IBP · SSPX · Diocesan · Benedictine · Others), map/list. Each card carries the repo's rite line and schedule badge in EN/FR, the pin's precision and the directory disclaimer. **No Mass time is shown anywhere.**

## 12. Wave 1 closeout + Wave 2 extension (owner brief, 11 Dec 2026)

### Wave 1 closeout
- **Rosary: 10 owner-supplied WebPs bound** (`assets/art/slots/`, `slot-images-manifest.json`): STG-pray.rosary-03, 05, 07, 08, 09, 10, 11, 13, 14, 15. Each file's sha256 matches the manifest, and its artist and title match the repo slot's approved work (all slots `APPROVED_EXACT_PHOTO_PENDING`). They bind through `src/art/slot-images.js` → `registerSlotImages` as `LOCAL_PHOTO_OF_APPROVED_WORK`.
- **Camera keyframes per canvas** (`ann`, `pater`, `b[0..9]`, `gloria`, `fatima`, plus `salve` on 11 and 15), placed on the painting's own figures after viewing each one. The small sources get gentle zooms: 13 Ascension ≤1.25 and 14 Pentecost ≤1.10. Landscape canvases stay ≤1.4.
- joy4's 582 px stand-in is replaced by the 1150 px photograph. **16 (glo5) and 17 remain on editorial hold**: never bound, still a monogram.
- `ART_COVERAGE_AUDIT.json`: `slotImageAdapter.bound = 10`, with per-slot sha256, licence and source; `rosaryMissing = ["glo5"]`.
- **Tenebrae headings:** `RD.g.TEN-day-1..3.h` and `TEN-lesson-1..3.h` now carry French labels ("jour n", "leçon n"). `TRANSLATION_AUDIT`: 0 violations, 0 `EN_ONLY_NO_NOTICE`.

### Pillar 4: Mass and Schola (extensions to §11)
- **Rites around the Mass** come from the repo builders, through `tools/build_mass_extras.mjs` → `src/mass/mass-extras.data.js`:
  - **Asperges / Vidi aquam** (`buildAspergesPayload`; season from `resolveAspergesRiteContext`). Shown before the principal Sung Mass on Sundays, with a toggle in Options. Easter 2027 gives *Vidi aquam*.
  - **Leonine Prayers** (`postLowMassLeonineSections`): after Low Mass, never at a Requiem, with a toggle in Options.
  - **Absolution at the catafalque** (`buildRequiemAbsolutionPayload`, four variants: body present or absent × burial procession). Latin only, with a notice; the rubrics are bilingual. The priest's prayer is tagged THE PRIEST and is never presented as the user's prayer.
  - **Requiem:** black theme (`data-lc="b"`), and Gloria, Credo and Judica omitted (repo conditions). Dies iræ and Lux æterna come from the propers.
- **Before Mass / Thanksgiving:** `mass-prayers.html?kind=prepare|thanksgiving&depth=brief|full`. It uses the repo's Mass Folio stage lists (`massFolioPrayerStages`) with texts from the Prayer corpus and the Communion treasury. *Four Ends of Mass* has no French in the source, so English is shown with a notice. Reached from the Mass door modules, from the day header ("Before Mass ›") and from the end-of-Mass card.
- **Missal face:** Stacked or Side by side (Options). LATINE ⇄ vernacular stays under Text.
- **Sung LIVE Schola pane** in the reader:
  - Resizable (120–390 px; drag or arrow keys) and collapsible. It starts collapsed below 640 px of height and shrinks to 96 px when the moment is silent.
  - Contract #2880: catch-up through "Go to" pins the Schola (`scholaCatchupPinned`). REJOIN EXPECTED MUSIC appears only when pinned. Status reads SOURCE · NOT HEARD / EXPECTED / SILENT. The leave guard is unchanged.
- **Proper chant notation:** `tools/build_proper_scores.mjs` → `src/mass/proper-scores.json`.
  - Covers 12 days, 1 Nov 2026 to 17 Jan 2027: All Saints, All Souls ×3, Advent I–IV, Christmas Vigil and Masses I–III, the Octave Day, Epiphany, the Holy Family and Epiphany II.
  - Selection comes from the repo research slices; GABC from `data/mass/chant-corpus/gr1961-proper-*.json`, sha256-checked.
  - `SCHOLA_DOCK_SCORE_APPROVALS` is empty at this commit, so every score reads **RESEARCH TRANSCRIPTION · NOT FACSIMILE-APPROVED**, with witness and page, GregoBase id and link.
  - `window.AO_MASS.registerProperScores({date:{massIndex:{SLOT:[{gabc,incipit,sourceUrl,…}]}}})` adds more scores under the same label (e.g. the local branch's 31 St Andrew propers).
- `window.AO_MASS.injectDayPropers(dayPayload)` replaces the day's payload. `src/mass/mass.data.js` names a 5-day snapshot: Sunday per annum, Christmas (Class I), feria, Easter Sunday 2027 (Paschal) and All Souls (Requiem). Easter Sunday and Low Sunday 2027 were added to the propers.
- **Proper Communicantes:** the repo resolver emits no Communicantes or Hanc igitur text (`proper-contracts.js` expects a canonPackage that the DayResolver does not produce). From 25 Dec to 1 Jan and on 6 Jan, the Canon card therefore says that the proper Communicantes is due and that the common text is shown. **Not handled:** the proper Hanc igitur (Easter, Pentecost) and the rubrical omission of the Last Gospel. The repo plan flag `normalLastGospel` is not in the propers payload.
- **Routes:** `massdoor` (home.html?door=1&date=), `masslive`, `missal`, `requiem` (nearest Requiem day), `prepare`, `thanksgiving`.

### Pillar 5: Atlas (extensions to §11)
- `AO_ATLAS.mountExternalMapHost(adapter)`: takes a factory or an object with `{mount(el,cb)}`; same contract as `mountMapAdapter`.
- `AO_ATLAS.registerAtlasMedia({places,venues})`: entries need a credit and a licence. Framing follows the 1.38× rule. Without media, places use `renderSacredPlaceFallback` and venues use `renderDirectoryIdentityFallback`, both pre-rendered from the repo. Repo-approved venue photos: 26 resolvable on main (`approved-venue-media.v1.json`), shipped as one bundle.
- **Places lens:** search; region jump (World, Europe, France, Italy, Iberia, British Isles & Ireland, Americas, Asia-Pacific, Africa & Holy Land), fitted to each region's own pins; category chips.
  - Marian (118): shrine_kind.
  - Apparitions (30): editorial-master-inventory apparitionSites, with the recognition record as the source states it.
  - Saints & Relics (106): SAINT shrines. The sheet notes that relics are not certified.
  - Basilicas & Monasteries (200): place_type.
  - Pilgrimage (214): pilgrimage destinations and route stages.
- **Cross-doors on 178 place sheets:**
  - Documented saints (sanctoral crosswalk).
  - A related novena, chosen by an explicit rule table on repo dedication and saint names (66 places).
  - A Calendar door when the novena's feast is a day of the prototype calendar.
- **TLM lens:**
  - Institute chips from the repo's own `directoryVenueMapGroup` (positive source witnesses only): Diocesan / Parish 761, FSSP 360, ICKSP 162, IBP 31, SSPX 756, Monastic / Religious 111 (CL2 RELIGIOUS_HOUSE), Other / Unclassified hold 388. The latter includes the 255 CL2 holds, which stay neutral.
  - Visual lane per venue: DIOCESAN_PHOTO, EMBLEM_OR_NEUTRAL (with the `hideUnavailableDirectoryEmblem` backstop) or NEUTRAL.
  - Schedule badges: SOURCE-PUBLISHED TIMES · NOT VERIFIED BY US (31 weekly + 2 dated CL27 programmes), SITE CONTACT ONLY (26), MASS TIMES NOT VERIFIED. Times appear only as published, with the publisher, the check date and a link.
  - Near me: if location is declined or unavailable, a city/country field sorts venues from the centre of the matching venues.
- **Deep links:** `?lens=places|routes|tlm`, `?place=`, `?route=`, `?venue=` (item id or source id), `?country=` (ISO).

### Verification
- 320×568 and 390×844, EN and FR: mass (Easter, Christmas Missal, Requiem + Absolution), mass-prayers, atlas (places, TLM Ireland, routes, venue, place), rosary, Tenebrae.
- Results: 0 px overflow and no tap target under 44 px. The only console errors are 404s for files missing from the local copy and served by the artifact.
- The new routes were also opened inside the shell, with no errors.

## 13. v1.0 Complete Blueprint · Wave 3 (Pillars 6–7)

### Pillar 6 · Formation (`learn` tab)
The route `formation` now opens **`learn.html`**, the hub for the five tracks. `src/learn/formation-hub.js` holds the hub's controller. The sacrament list moved to the route `sacraments`.

**Generator.** `tools/build_formation_data.mjs` copies every corpus from the repo into one study schema under `src/learn/data/*.json`. Each file is a pure snapshot that the live stores can replace.

The schema: `{ id, title{en,fr}, intro, status{tag,en,fr}, groups[{id,title,items[]}], items{id:{title,kicker,blocks[{h,t{en,fr},la?,attr?,src[]}],…}}, sources{id:{title,url}}, from[] }`.

| Track | Corpus (route) | Repo source | Items | Status shown |
|---|---|---|---|---|
| 1 | Understand the Mass (`study?c=massstudy`) | `data/learn/mass-formation-campion.v1.json` | 8 stages | source-backed |
| 1 | The Mass, part by part | the Missal reader (`missal`) | — | — |
| 1 | Serving Low Mass (`study?c=tradlife&id=LMR`) | `traditional-life-data.js` | 15 responses | — |
| 1 | 11 ceremonies | existing R4 routes | 11 | — |
| 2 | Catechism of St Pius X (`catechism`) | `catechism-guided-study.js` `buildCatechismGuidedStudy(…,{preview:true})` | 55 lessons, 551 sourced claims | **Editorial draft**: `guidedStudyReleaseApproved` is false |
| 2 | Apologetics (`apologetics`) | `apologetics-canonical.v1.json` + 5 content packs | 60 dossiers, four parts each | **Editorial draft** (`publication_allowed:false`); titles English-only, with a notice |
| 2 | Biblical & patristic (`study?c=baq`) | `biblical-patristic-answers.v1.json` | 26 | **Editorial draft**; open verification points listed |
| 2 | Church crisis (`crisis`) | `church-crisis-canonical.v1.json` + synthesis pack | 81 (39 with text; the rest say "not yet written") | **Editorial draft** |
| 3 | 7 sacraments | existing R4 routes | 7 | — |
| 3 | Traditional life | `traditional-life-data.js` | 11 | — |
| 3 | Spiritual life | `spiritual-life-data.js` | 14 lessons + practices | **Draft** (ready, not published in the repo) |
| 3 | Moral & sexual ethics | `sexual-ethics-data/index.js` (`CSE_PUBLIC_QUESTIONS`) | 147 in 15 sections | repo text |
| 4 | Latin for the Missal (`latin`) | `latin-course-40-core350` + `latin-course-lessons/lesson-01..40` | 40 lessons, 431 exercises, 350 words | repo text; grading by the repo's `gradeLatinExercise` |
| 5 | Customs library (`customs`) | `customs-read-model.js` + `year-led-library.js` + temporal projection | 36 | repo text; status windows |
| 5 | Saints & heroes (`saints`) | the DayResolver over 2027 + `living-sanctoral-read-model` | 305 entries in the 1962 calendar + 5 post-1962 | names follow the 1962 Missal (French where the repo has it) |
| — | Glossary (`glossary`) | `data/glossary/*` | 450 concepts · 350 lexemes · 80 phrases | navigation per `glossary-navigation-sot` |

**Track details.**
- **Latin.** `latin.html` and `src/learn/latin-course-ui.js`. The repo's pure functions are copied unchanged into `src/learn/repo/`: `latin-course.js` (localise and grade) and `latin-course-v2-data.js` (vocabulary rows, glosses, checkpoint, case rows, choice order).
  - Exercise types: multiple choice, syllable select, token select, matching, short answer, read-aloud and passage self-check.
  - Word cards cover the 350 core words, filterable by lesson.
- **Customs status windows.** Today, Continuing, Approaching (within 30 days), Later, Any time. The date ranges come from the repo's `calendar_hint` values, with movable dates from `src/calendar/liturgical-year.js` (1962 computus) for 2025–2028. Undated customs show "any time".
- **Saints.** Each entry offers:
  - Calendar doors for days in the prototype calendar.
  - Related novenas, by an explicit rule table.
  - An approved feast painting (sanctoral crosswalk).
  - A search of sacred places by name in the Atlas (`atlas?q=`).
- **Glossary.** Category cards, sections with the first open and 8 items shown, global EN/FR/LA search, an entry view with its sources, Latin words (English glosses, as in the repo registry) and phrases.

**Not added.** Mass Explorer studies: the repo's `mass-explorer-approved-studies.v1.json` holds no approved studies (`NO_APPROVED_STUDIES`). Track 1 points to the Missal reader instead.

**Unified Settings.** `settings.html` and `src/settings/settings-ui.js`, on the route `preferences`; the Settings overlay now has an "All settings" button.
- **Language, sacred art (full · minimal · text-only), motion (device · still).** These go through the new `AO.pref(k,v)`, which posts `{type:'pref'}` to the shell. The shell persists them in `ao.prefs` and re-broadcasts `settings`.
- **Mass reader defaults (pace LIVE/own pace, form Low/Sung, text both/la/vern, Schola pane).** Stored in `localStorage ao.mass.defaults`; `mass-reader.js` reads them when the URL gives none.
- **Offline packs.** Shown honestly as **not installed**: the prototype has no service worker.
- **Sources & acknowledgements.** Links to the four audit ledgers and to the main sources.

### Pillar 7 · Verification and package
**Inner-view Back.** New contract `AO.inner(bool)`: a module tells the shell that it is showing an inner view (a sheet, or an article inside a list). Shell Back then posts `{type:'back'}` to the module instead of popping the route. Users:
- Mass reader sheets.
- Study articles.
- Latin lessons and cards.
- Glossary categories and entries.

**Fixes from the audit.**
- Atlas route-cluster ids used `|`, which clashed with route-marker ids (NaN paths); the separator is now `¦`.
- Walkable-church far pins now keep a ≥44 px box after perspective scaling.
- Angelus controls are 44 px.
- R4 Benediction mode labels are 12 px, with a 44 px hit area.
- A3 rail buttons are 46 px (a sub-pixel rounding gave 43.99 px).

**Code and data separation.** `tools/split_modules.py` moved the large inline scripts into named classic scripts, with no change in behaviour:

| Page | Data file | Code file |
|---|---|---|
| `home.html` | `src/calendar/home-calendar.data.js` | `src/calendar/calendar-ordo-ui.js` (Today, Calendar Day/Month/Ordo/Year, **Mass Door**) |
| `prayers.html` | `src/pray/ivory-book.data.js` | `src/pray/church-walk.js` (walkable church + **Ivory Book**) |
| `devotions.html` | `src/pray/r4-stage.data.js` | `src/pray/r4-stage.js` |
| `angelus.html` | — | `src/pray/angelus-a1.js` |
| `sacraments.html` | — | `src/learn/sacraments-hub.js` |

The generators read pages through `tools/page_text.mjs`. **Brief name → file in this build:**
- `mass-door.js` → `calendar-ordo-ui.js`
- `ivory-book.js` → `church-walk.js`
- `novena-reader.js` → `novena-book.js`
- `art-resolver.js` / `art-frame.js` → `src/art/art-resolver-ui.js` and `src/pray/art-frame.js`
- `sanctoral-art-place-crosswalk.js` → `.data.js`
- `catechism-ui.js`, `mass-study-ui.js`, `customs-library-ui.js` → the shared `study-reader.js` with `c=catechism|massstudy|customs`

**ROUTE_AUDIT.json (v2).** Door click-through inside the shell, plus a screen sweep of every screen and state at 320 and 390 in EN and FR. Each door carries `sourceScreen`, `triggerSelector`, `route`, `params`, `targetScreen`, `backTarget`, `verified320` and `verified390`; see its `summary`.

## 14. v1.1 prototypes · borrowed features (13 Dec 2026)

Built from the approved canvas ("Ad Orientem · v1.1 borrowed features"), inside the existing screens and components.
Sources compared: ICRSP France ordo, Laudémus, Destinationes, Breviarium Gregorianum (not readable by tools).

**New files**
- `src/calendar/observance-engine.js` — `AO_OBS`: holy days of obligation (1917 CIC c. 1247 §1 = 1983 CIC c. 1246 §1; France keeps Christmas, Ascension, Assumption, All Saints), fast and abstinence (1917 CIC cc. 1250–1254, or 1983 CIC cc. 1250–1253), Ember days (Advent after the 3rd Sunday, Lent after the 1st Sunday, Pentecost week, September after the 3rd Sunday). Prefs in `ao.prefs` `{holydays:"univ"|"fr", disc:"1917"|"1983"}`. Every label says local law/parish may differ.
- `src/calendar/calendar-observance.js` + `.css` — Day: Obligation and Penance lines, canons in "Rubrical basis", "In the Atlas" line, "Votive Masses for this day" link. Month grid: ◆ holy day / ◇ fast or abstinence / E (Q) Ember day, second legend line, selected-day line. Ordo: tags and Obligation/Penance facts. Home: holy-day / penance tag in the celebration line. Re-renders on `storage`/`settings`.
- `src/find/saint-places.data.js` — read-only join: Atlas sheets' "Associated saints" × `src/learn/data/saints.json` 1962 dates (117 saints, 30 with feasts).

**Changed**
- `src/mass/mass-reader.js` + `.css` — Reading options: Text size (A− A A+), Serving (Low Mass: the server's lines `M.` and MINISTER_RESPONSE marked "YOU · SERVER", the priest's `S.` lines kept as cues, "Lost your place?" → Go to), Parts not said today (Missal: Gloria/Credo kept in place, crossed out, "Show it anyway"/"Hide"), Print → Mass sheet panel → `mass.html?print=1&view&face&paper` (Proper only, Latin/vernacular side by side or stacked, A4/A5 `@page`, the repo's print-proper note verbatim; withheld for Requiem/special structures as `src/calendar/print-proper.js` does), Votive Masses panel (weekday catalogue; texts not yet in the app, said plainly). `?panel=votive` opens it.
- `src/settings/settings-ui.js` — Calendar section: calendar (Universal 1962; France disabled "soon"), Holy days (Universal law / France), Fasting and abstinence (1917 Code / Current law), `.ics` download of the snapshot's days (RFC 5545 after `src/calendar/export-ics.js`, with ◆/◇ lines); "Subscribe" disabled (needs the live server).
- `src/find/atlas.js` — place card: Feast of the associated saint (→ Mass of the day) and Nearby (three closest Atlas pins, great-circle km, under 400 km).
- `src/mass/propers/2026-11-11.json` — `showGloria:true` per the repo's `src/mass/1962-st-martin-gloria-source.js` (RGMR 431; FSSPX and ICRSP 2026 ordos), recorded in `sourceAdjudications`.
- `home.html`, `atlas.html` — load the new scripts/styles.

**Not done (honest gaps)**
- Or. pro Papa: the repo holds ICRSP evidence for 6–8 Nov 2026 only (`src/calendar/icrsp-france-ordo-evidence.js`); no general rule is shown.
- France proper calendar and diocesan calendars: no verified source in the repo.
- Votive Mass texts; chant scores in the Mass sheet (licences); A5 booklet imposition; calendar subscription (needs a server feed).

## 15. v1.2 · editorial data, v1.1 gaps, premium blockers, store readiness (13 Dec 2026)

**Editorial data wired in**
- Prefaces (sign-off of 12 Dec): `tools/apply_preface_signoff.py` replaced the wrong PREFACE slots with donor slots from days that carry the right preface (Trinity ← 2026-11-08 for 29 Nov, 6, 13, 20 Dec; Nativity ← 2026-12-26 for 4–5 Jan; Epiphany ← 2027-01-06 for 7, 8, 11, 12 Jan), status `RESOLVED_SIGNOFF` with `textFrom`. 2026-11-09 (Dedication of the Lateran) stays `UNDER_REVIEW` until checked against a printed 1962 Missal. `tools/apply_preface_calendar.py` filled 27 empty `pref` values in the calendar snapshot.
- Proper Communicantes and Hanc igitur (RGMR 501): `src/mass/canon-propers.data.js` (Divinum Officium, Ordo/Prefationes). The reader swaps C0157–C0158 for the proper Communicantes (Christmas octave, Epiphany, Easter Vigil to Low Saturday, Ascension, Pentecost vigil to Saturday) and splices the Hanc igitur clause into C0161 in the Easter and Pentecost weeks, with a rubric line.
- Last Gospel (RGMR 510): omitted, with its rubric, at the third Mass of Christmas and at a Requiem followed by the Absolution.
- Formation FR titles: 141 provisional titles (60 apologetics, 81 crisis) carry `titleFrStatus:"PROVISIONAL_TRANSLATION"`; the reader shows "Titre français provisoire, en cours de relecture." in French.

**v1.1 gaps**
- Votive Masses: `tools/build_votive_data.mjs` takes the repo's own catalogue and seasonal path rule (`ao-inline-739fa0bf4cca2dde738e.js`, ARCH-RUBRICAL-2.1) and resolves each formulary through `properResolver.resolveProper` → `properToReaderSlots` → `composeProperReaderParagraphs`, into `src/mass/votives/`. Rule applied: ordinary votive Mass IV class, only on a IV-class day (RG 387–389); Gloria only for the Angels (and Our Lady on Saturday); no Credo; a just cause is required. A Mass opens only if its English text is complete in the sources: 8 of 18 today (Trinity, Sacred Heart, Christ the Eternal Priest, Immaculate Heart, Angels, St Joseph, Vocations, Time of Pestilence). In French, pieces without a French source fall back to English with the reader's existing note. The other 10 show "The English text of this Mass is not in the sources yet."
- Mass sheet: "Booklet" paper option — A5 pages in reading order with page numbers, printed with the print dialog's Booklet layout on A4.

**Premium blockers**
- Installable app: `manifest.webmanifest` (repo icons in `assets/pwa/`), `sw.js` (core cached on install, pages network-first, files cache-first), registered from `index.html` where the browser allows it.
- Offline packs: `offline-packs.json` (`tools/build_offline_packs.py`, which also stamps the worker's version): Core 5.7 MB (installed with the app), Mass propers and votives 4.2 MB, Formation 3.3 MB, Atlas 29 MB, Sacred art 38 MB. Settings › Offline shows status per pack (installed, partly installed, update available), download with progress, remove, and storage used; it asks the browser for persistent storage. Where service workers are not allowed (the artifact preview), it says so.
- Backup and restore: Settings › Backup writes every `ao.*` / `ao_*` / `aoRosary.*` key to a JSON file (`AO_BACKUP_V1`) and restores it after checking the schema and keys.
- Reminders: no notifications (none possible without a push server). The `.ics` file can carry alerts at 7 pm the evening before holy days of obligation and/or fast and abstinence days.
- Accounts and sync: not built; they need a server.

**Store readiness**
- `privacy.html` (route `privacy`, linked from Settings), EN/FR, matching what the code does (no third-party requests; location only for "Near me", not stored).
- Screenshots: `tools/store_capture.py` (from the build, embed mode, DPR 3) + `tools/store_compose.py` (the kit's captions) → App Store 6.7″ 1290×2796 and Google Play 1080×1920, 8 screens × EN/FR. Screen 8 is the Calendar day with "Rubrical basis" open; its sub-line in the kit was changed to match.

**Checks**: `audits/V12_SWEEP.json` (new states at 320/390 EN/FR), `audits/V11_SWEEP.json` and the full screen sweep re-run.

## 16. v1.3B · Community: My Chapel · Notices · Gatherings · Pray together (14 Dec 2026)

**Backbone, unchanged.** `src/community/backbone/` holds ten modules and two retained data files copied byte for byte from `Fulcanelli13/ad-orientem-production`, PR #34, branch `community/33-canonical-identity-backbone`, `review/community/` at `b9dc3eb` (blob hashes in `backbone/VENDOR.json`): identity-backbone, personal-context, celebration-context, noticeboard, editorial-review, event-participation, prayer-session, directory-registry-adapter, retained-pilot, review-gateway, `retained-pilot.json`, `directory-classifications.retained.json`. Their own tests were run here before copying: 327 checks pass (Node 22). The `.mjs` files are served as `.js`, with the same bytes, so that any static host gives them a JavaScript MIME type. The Node-only parts (`community-browser-service.mjs`, `domain-store.mjs`, `fixture-credentials.mjs`: node:http, node:sqlite, node:crypto) cannot run in a browser and were not copied.

**One adapter.** `src/community/community-service.js` exposes `dispatch(operation, payload)` and one hook, `COMMUNITY_API_BASE` (set `window.AO_COMMUNITY_API_BASE` before the module loads):
- unset → *Local preview · fixture community*: the backbone composed in the browser, in the same way as PR #34's review gateway (one request context for actor and clock, review-only results checked on every call). The device's actions are logged in `localStorage["ao.community.preview.v1"]` and replayed on load, so RSVPs, joined prayers and editorial decisions survive navigation. "Reset the preview" clears the log.
- set → `POST {base}/v1/dispatch` with `{operation, payload}` (cookie credentials). The hosted service does not exist yet.
- Operations: `context.*`, `celebration.today`, `notices.read`, `notices.report`, `editorial.queue/reviewProposal/qualify/moderate/release`, `events.discover/detail/rsvp/withdraw/myRegistration/save/unsave/saved`, `prayer.list/join/leave/snapshot`, `intention.select/read`.

**What is real and what is fixture.** Real: the two chapels that the identity backbone resolves from the retained pilot (National Shrine of Saint Alphonsus Liguori, Baltimore; Nne Enyemaka Shrine, Umuaka; FSSP, direct affiliation), with their names and cities from the Atlas (`src/community/chapels.data.json`, `tools/build_community_chapels.mjs`), and the general 1962 calendar of the day from `home-calendar.data.js`. French day titles use Today's own rules. Fixture: the local communities that bind to those chapels, 7 notices, 7 gatherings, rolling prayer sessions, an editor's claim, 3 proposals and a report. Every fixture card shows a PREVIEW DATA tag, and the module shows the LOCAL PREVIEW · FIXTURE COMMUNITY badge.
- No Mass times anywhere. The celebration context holds: no chapel occurrence is verified (`OCCURRENCE_SCOPE_MISMATCH`). My Chapel says the chapel's Mass times are not verified and links to the day's Mass.
- Notices carry no free text (the noticeboard schema has none). Each notice shows its category, its target (a gathering's date, a chant or prayer programme) and its publication date.
- Gatherings use the event categories the backbone allows (procession, pilgrimage, catechesis, retreat, schola rehearsal, holy hour, devotion). There are no "Sung Mass" events: a Mass is a celebration occurrence, and none is verified.

**Views** (`community.html`, `src/community/community-ui.js`, `community.css`; route `community`, `?tab=chapel|notices|gatherings|prayer`, `?chapel=<place id>`)
1. **My Chapel**: choose or switch your chapel, follow others, look inside one. Shows the directory identity (institute and classification, active direct ministry, sources) and your place (Faithful, or Steward in preview), which is never a membership record. Also shows today's day from the 1962 calendar with rank and colour, a line saying the Mass times are not verified, and Today's Mass. The preview controls switch between Faithful and Steward and reset the preview.
2. **Notices**: the noticeboard in personal mode (your chapel and the chapels you follow) or community mode (a chapel you are visiting). Each notice has an action that fits its type (see the gathering, pray together, open the Schola) and "Report a problem", which sends `editorial.report` without your name.
   - **Editorial review drawer** (Steward): proposals can be approved (VALIDATE), returned (REJECT) or qualified for publication (`QUALIFIED_NOT_PUBLISHED`). Reports can be held (HOLD), dismissed, or have their hold released. A held target disappears from Notices and Gatherings (the noticeboard's verifyTarget and the events' verifyEvent read the editorial visibility). The drawer also shows the size of the private audit trail. An editor never reviews their own change; this is the backbone's rule.
3. **Gatherings**: event discovery over the next 60 days.
   - **Replies**: Going (`events.rsvp`, after a one-time consent), Maybe (`events.save`, kept on this device only) and Decline (`events.withdraw`, remembered on this device).
   - **Card details**: capacity and closing time, "Full" (`CAPACITY_REACHED`) and "All are welcome" for gatherings without registration. "Add to calendar" downloads an RFC 5545 `.ics` file.
   - **No count**: the backbone keeps registrations private and exposes no count, so none is shown.
4. **Pray together**: public prayer sessions (Rosary of the hour, Compline, Angelus; Christmas Novena 16–24 Dec) for one of the backbone's fixed intentions.
   - **Joining**: "Join in prayer" (one-time consent) calls `prayer.join` and then opens the app's own reader: `rosary`, `compline1960`, `angelus` or `novena`, with `?ptg=<session>`.
   - **Banner**: `assets/ao-embed.js` shows a quiet banner, "United in prayer · <intention> · <chapel>". It folds into a ✠ chip after 9 s or when tapped, and it respects reduced motion.
   - **No count**: the prayer session deliberately keeps no public roster or count, so the banner shows the intention and chapel, not a number of faithful.
   - **Your own intention**: a private intention can be chosen; it is kept on the device only.

**Entrances** (the four tabs are unchanged)
- **Explore**: the TLM venue sheet and the place sheet show "Chapel community ›" for the chapels that the backbone resolves.
- **Pray**: "Pray together ›" sits in the church's Places sheet and on the Prayer Book's front page.
- **Today**: a "My Chapel" card under "Enter the Mass" shows the chapel, its notices and its next gathering. When no chapel is chosen, a quiet "Choose your chapel" prompt appears instead. This is `src/community/home-chapel.js` with its `.css`.

**Checks**: `tools/sweep_v13b.py` covers 39 states, each at 320×568 and 390×844 in English and French. They include every view, the consent sheet, the report sheet, the editorial drawer in each state, Going, Maybe, Decline and Full, prayer joined and left, the private intention, the Today card with and without a chapel, the Atlas venue and place entrances, the Pray doors, and the banner in all four readers, folded and unfolded. The ledger is `audits/V13B_SWEEP.json`: 160 of 160 pass. That is 156 sweep rows plus the Prayer Book door, which was measured with the book opened from the lectern. The book's own section rows are 24 px tall; that is v1.0 design, outside this change.
- The full v1.0 screen sweep was re-run on this build: 328 of 328 pass.
- Also fixed: the church Places sheet's "Visit ›" buttons (27 px tall) now have 44 px hit areas.
- Before/after comparisons with v1.2 for Today, the TLM venue sheet and the church were checked by eye: the new elements use the existing card styles, and nothing else moved.

## 17. v1.3A · Patristics (Catena Aurea) · The Three Guides · Apostolate (14 Dec 2026)

Built on v1.3B (ao.css, door-router.js, ao-embed.js, the four-tab shell untouched). Sources: `Fulcanelli13/ad-orientem` main `14cd9d3` and PR branches #1533 (13ca16c), #1545, #1547 (research only, not used at runtime), #1402 (2245d76), #1404 (7bcdefa), #1406, #1458, #1551 (88c45bf), #1489 (c672868). Everything works offline with no server. Nothing is generated: no patristic line, historical sentence or doctrinal paragraph was written for these screens.

**1 · Fathers of the Church · Catena Aurea.**
- `src/scripture/catena-inline.js` and `data/scripture/catena/chunks/` (23 four-chapter packs + `manifest.v1.json`) copied byte for byte from main. Edition: *Catena Aurea* (Oxford, 1841–45), tr. J. H. Newman, public domain, via AlvaroBalbin/catena@efe1bd0. Each pack is loaded only when needed and checked against its git-blob SHA-1 before it is shown; a mismatch shows "could not be verified" and nothing else. No third-party request at runtime; the source links to ecatholic2000.com are plain outbound links.
- `src/scripture/catena-coverage.js` (generated by `tools/build_catena_coverage.mjs`) lists the verses covered by the 814 verified pericopes, so the button appears only when the day's Gospel maps to one, without downloading a pack. It also parses "Matt 22:15-21" (Today) and the Missal's Latin heading ("Joann 1:19-28", "Joannes …"). All 99 Today Gospels and all 101 Missal Gospels in range are covered; the 4 days and 6 votives whose proper has no Gospel slot show no button.
- Entrances: Today › Gospel slide ("✠ Fathers of the Church · Catena Aurea", `src/scripture/home-catena.js`) and the Missal's Gospel card (`mass-reader.js`). Both open the same drawer (`catena-ui.js`, `catena.css`): verse-by-verse Father fragments, a Father filter, the citation "Catena Aurea, …" and the original source link, then "Read full chapter commentary" → route `catena`.
- Reader `catena.html` (route `catena`, `g`/`c`/`p`): Gospel → chapter → pericope, with previous/next. Also reached from Formation › Track 2.
- Mixed authorship: the two boundaries recorded by PR #1533 (`catena.matthew.26.26:12` Lanfranc | Pseudo-Dionysius; `catena.matthew.27.45:1` Origen | Pseudo-Dionysius) are applied as display metadata, failing closed to the source row if length or offset differ. PR #1533's question search is marked "candidate, not independently reviewed" and is not used.
- French: interface in French; the text stays in English with the one-line notice "Texte anglais du domaine public : aucune traduction française de la Catena n'est fournie."

**2 · The Three Guides** (`guides.html`, `src/learn/guides-ui.js`, `src/learn/guides.css`, route `guides`, inside Formation; the tab bar is unchanged). Data: `tools/build_guides_data.mjs` → `src/learn/data/guides-{pius,chanoine,sacristan}.json`. Portraits: the 15 sprites and the papal-study background from PR #1404 (`assets/living-church/`, state REVIEW_ONLY_APPROVED_CONVERSATION_VISUAL_REFERENCE_NOT_PUBLICATION_CERTIFIED, credited on the hub). The background follows the art-frame rule (cover within 1.38×, otherwise contain on a blurred field). Portraits are always contained, never cropped.
- **St Pius X**: the 34 exchanges / 68 segments of PR #1551 (status REVIEW_ONLY_UNAPPROVED_ADAPTED_DIALOGUE). Badges: "St Pius X · Editorial adaptation" and "Adapted period dialogue · source review pending", plus the historical-simulation disclosure. Three views: Converse (opening questions), Documents (Acerbo nimis, E supremi, Haerent animo, in original order, with optional turns marked), and Search. Each sentence has a § chip that opens the source drawer: locus, the research claim note (English, `lang=en`), secondary authority, document warning and Vatican links. "Follow on" uses the curated `relatedIds`. Sprite pose follows the #1551 runtime rule. Haerent animo shows its "no official EN/FR edition" warning.
- **Monsieur le Chanoine**: PR #1489's 150 seeds (status RESEARCH_BRANCH_REVIEW_ONLY_NOT_DEPLOYABLE). 147 are public; CSE055, CSE056 and CSE058 are archived, not shown, and redirect to CSE057 / CSE051 / CSE057. Topic filter = the 15 groups of `ethics.json`; citations resolve the registry keys to `ethics.json` sources with their locators. 55 records have the recorded follow-up, offered as a curated "Follow-up". Badges show the text status ("Verbatim from the Formation Q&A" / "From the debate notes · voice edit pending") and review flags. Handoff: "Open in Formation" → `study?c=ethics&id=CSE…`.
- **The Sacristan**: referrals only. Destinations come from PR #1402's route survey (understand › mass, understand › latin, prepare › first_mass), plus Serving Low Mass, Before Mass and the 11 ceremonies. Search matches labels only (232 liturgy glossary concepts, the Mass lessons, the customs, the ceremonies) and opens the owning page.
- Search everywhere is explicit documented-question search: term overlap with recorded questions (and Pius X claim notes); it lists questions that exist and never answers.

**3 · Apostolate** (`apostolate.html`, `src/learn/apostolate-ui.js`, route `apostolate`, Formation › Track 6). `src/apostolate/` contracts, engine, the six corpora, skills and source registry copied from main. The 36 scenarios pass through `createApostolateScenarioEngine` and `auditApostolateScenario` (36/36 READY and passing); the 9 skills pass through `makeApostolateSkill`. Views: Answer / Help / Introduce / Practise (labels from `presentation.js`), families AQ · HS · FH · TF · DV · WC, and Practical skills (`fam=APF`). A scenario shows its claim class (code only; the repo gives no labels), source strength, short answer, its step flow (teaching: understand → minimum → prepare → launch → followUp; onRamp: minimum → anxiety → boundary → handoff; workSocial: discern → respond → boundary → handoff), why, what to avoid, skills, primary-source links (urlFr in French) and handoffs.
- Handoffs map to app routes: learn.* → Formation/sacraments, pray.* → the Prayer Book item, Rosary, Confession, Benediction or Office of the Dead, mass/mass.prepare, find → Explore, calendar → Today, FH08/DV01 → that situation.
- Mapped to the nearest existing page (there is no dedicated one): pray.library and pray.novenas → the Prayer Book; pray.eternal_rest → Office of the Dead.
- `presentation.js` and `browser-entry.js` are not shipped (they depend on the asset registry and scripture capsules).

**4 · Packaging.**
- Router: `catena`, `guides`, `apostolate` added to `door-router.js` and to `AO.href`.
- Offline packs: new `catena` (6.0 MB) and `guides` (1.0 MB) packs; core stays at about 6 MB.
- Preview-size consolidation: the Missal now reads 6 monthly proper packs and one votive pack (`tools/build_mass_packs.py`, values unchanged). The 105 per-day and 25 per-votive files stay in the source tree for the generators but are marked source-only in `build_offline_packs.py` and not shipped.
- Audits: `audits/V13A_SWEEP.json`, plus v1.3A sections in `ROUTE_AUDIT.json` and `TRANSLATION_AUDIT.json`.
