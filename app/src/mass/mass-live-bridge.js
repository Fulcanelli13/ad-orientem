/* Ad Orientem · Mass LIVE 3D Bridge (Audit-hardened)
   Connects the 3D Sanctuary + 376-event engine (app/mass-live.html) to our real:
   - 1962 rubrics (Sunday-only Asperges, real P.showGloria/P.showCredo, Requiem omissions/Agnus/Dismissal, Low Mass)
   - LIVE_CARDS Latin + EN/FR text with monotonic Latin-anchor matching (zero duplicates, zero scrambled order)
   - Tap-to-translate (default: Latin with tap to flip to EN/FR; also Both or Latin-only)
   - Real Schola / Choir square-note track (proper-scores.json + KYRIALE, honest badges, NEVER hardcoded Adorate Deum)
   - Full French UI & rubric cue translations
   - Catena Aurea Gospel drawer, Missal/Print/Prep quick actions, AO.guard */
import { MASS_ORDINARY } from "./mass-ordinary.data.js";
import { LIVE_CARDS } from "./schola.data.js";
import { CARD_TITLES_FR } from "./schola.titles-fr.js";
import { KYRIALE } from "./kyriale.data.js";
import { CANON_PROPERS } from "./canon-propers.data.js";
import { gospelRefFromLatin, catenaCovers } from "../scripture/catena-coverage.js";

const LIVE = window.__AO_LIVE;
if (!LIVE) console.warn("[mass-live-bridge] window.__AO_LIVE not found");

const Q = Object.assign(
  Object.fromEntries(new URLSearchParams(location.search)),
  (window.AO && window.AO.params) || {}
);

let lang = Q.lang === "fr" ? "fr" : "en";
let displayMode = Q.display === "both" ? "both" : Q.display === "la" ? "la" : "tap";
try {
  const saved = JSON.parse(sessionStorage.getItem("ao.masslive.prefs") || "{}");
  if (!Q.display && ["tap", "both", "la"].includes(saved.displayMode)) displayMode = saved.displayMode;
} catch {}
const savePrefs = () => {
  try { sessionStorage.setItem("ao.masslive.prefs", JSON.stringify({ displayMode })); } catch {}
};

const sel = {
  KYRIE: Q.ky || "MASS_01",
  GLORIA: Q.gl || "MASS_01",
  SANCTUS_BENEDICTUS: Q.sa || "MASS_01",
  AGNUS_DEI: Q.ag || "MASS_01",
  CREDO: Q.cr || "CREDO_01"
};

const esc = v =>
  String(v ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[c]));
const br = v => esc(v).replace(/\n/g, "<br>");
const T = (en, fr) => (lang === "fr" ? fr : en);

const COLOR_HEX = {
  White: "#f3ecd9", Gold: "#f3ecd9", Red: "#8e2a2c", Green: "#3f8a55",
  Violet: "#6b4ea3", Purple: "#6b4ea3", Rose: "#b86b82", Black: "#151515"
};
const COLOR_FR = {
  White: "Blanc", Gold: "Or", Red: "Rouge", Green: "Vert",
  Violet: "Violet", Purple: "Violet", Rose: "Rose", Black: "Noir"
};

const SECN_FR = {
  pre: "Avant la messe", cat: "Catéchumènes", off: "Offertoire",
  can: "Canon", com: "Communion", end: "Conclusion", post: "Après la messe"
};

const RUBRIC_FR = [
  [/^Custom:\s*/i, "Coutume : "],
  [/sign yourself when the holy water reaches you/i, "signez-vous lorsque l’eau bénite vous atteint"],
  [/Sprinkles with holy water/i, "Asperge d’eau bénite"],
  [/Bowed, elbows on the altar: the words of Consecration/i, "Incliné, coudes sur l’autel : paroles de la consécration"],
  [/Bows the head at the holy Name/i, "Incline la tête au saint Nom"],
  [/Bows the head/i, "Incline la tête"],
  [/bow the head/i, "incliner la tête"],
  [/Moderate bow/i, "Inclinaison moyenne"],
  [/Profound bow/i, "Inclinaison profonde"],
  [/Deep bow/i, "Inclinaison profonde"],
  [/Signs himself/i, "Se signe"],
  [/Strikes his breast/i, "Se frappe la poitrine"],
  [/Strike breast/i, "Frapper la poitrine"],
  [/Turns to the people/i, "Se tourne vers les fidèles"],
  [/Kisses the altar/i, "Baise l’autel"],
  [/Kisses the book/i, "Baise le livre"],
  [/Kisses the paten/i, "Baise la patène"],
  [/Elevates the Host/i, "Élève l’Hostie"],
  [/Elevates the chalice/i, "Élève le calice"],
  [/Uncovers the chalice/i, "Découvre le calice"],
  [/Covers the chalice/i, "Couvre le calice"],
  [/Hands extended/i, "Mains étendues"],
  [/Hands joined/i, "Mains jointes"],
  [/Genuflects/i, "Génuflexion"],
  [/Genuflect/i, "Génuflexion"],
  [/Kneels/i, "À genoux"],
  [/Kneel/i, "À genoux"],
  [/Stands/i, "Debout"],
  [/Stand/i, "Debout"],
  [/Sits/i, "Assis"],
  [/Sit/i, "Assis"],
  [/Rises/i, "Se lève"],
  [/Eyes raised/i, "Lève les yeux"],
  [/At the sedilia: uncovers and bows the head/i, "À la banquette : se découvre et incline la tête"],
  [/Offers the Host on the paten at breast height/i, "Offre l’Hostie sur la patène à hauteur de poitrine"],
  [/Blesses the water before it is mixed/i, "Bénit l’eau avant le mélange"],
  [/Sings the Gospel/i, "Chante l’Évangile"],
  [/Small crosses: forehead, lips, breast/i, "Petites croix : front, lèvres, poitrine"],
  [/Looks at the Host/i, "Regarde la sainte Hostie"],
  [/Looks at the chalice/i, "Regarde le calice"],
  [/Look at the Host/i, "Regarder l’Hostie"],
  [/Look/i, "Regarder"],
  [/Replaces the Host/i, "Dépose l’Hostie"],
  [/Replaces and covers/i, "Dépose et couvre"],
  [/Sets the chalice down/i, "Dépose le calice"],
  [/Receives the Host/i, "Reçoit la sainte Hostie"],
  [/Receives the chalice/i, "Reçoit le Précieux Sang"],
  [/Silent remembrance/i, "Mémoire silencieuse"],
  [/Incenses the altar/i, "Encense l’autel"],
  [/Incenses the people/i, "Encense les fidèles"],
  [/blessing of incense/i, "bénédiction de l’encens"],
  [/at the Epistle corner/i, "du côté de l’Épître"],
  [/at the Gospel side/i, "du côté de l’Évangile"],
  [/facing the altar/i, "tourné vers l’autel"],
  [/facing the people/i, "tourné vers les fidèles"],
  [/no striking of the breast/i, "sans se frapper la poitrine"],
  [/is omitted/i, "est omis"],
  [/omitted today/i, "omis aujourd’hui"]
];
function trRubric(s) {
  if (!s || lang !== "fr") return s || "";
  let out = String(s);
  for (const [re, rep] of RUBRIC_FR) out = out.replace(re, rep);
  return out;
}

const OPT_FR = {
  "Your seat · row": "Votre place · rang",
  "Your seat · side": "Votre place · côté",
  "Time of Mass": "Heure de la messe",
  "Holy Communion of the faithful": "Communion des fidèles",
  "Second Confiteor (local custom)": "Second Confiteor (coutume locale)",
  "Incense at a Sung Mass": "Encens à la messe chantée",
  "Blessed Sacrament in the tabernacle": "Saint-Sacrement au tabernacle",
  Front: "Avant", Middle: "Milieu", Back: "Fond",
  "Gospel side": "Côté Évangile", "Epistle side": "Côté Épître",
  Early: "Tôt", "Mid-morning": "Matin", Evening: "Soir",
  Yes: "Oui", No: "Non", Off: "Désactivé", On: "Activé"
};

let INDEX = null;
let PS = null;
let P = null;
let currentDate = /^\d{4}-\d{2}-\d{2}$/.test(Q.date || "") ? Q.date : null;
let currentFi = 0;
let isReq = false;
let isSunday = false;
const PACKS = new Map();
let lastScholaKey = null;

async function properFile(f) {
  const m = f.slice(0, 7);
  if (!PACKS.has(m)) {
    PACKS.set(m, fetch("src/mass/propers/pack-" + m + ".json").then(r => r.json()));
  }
  const pack = await PACKS.get(m);
  return pack.files[f];
}

async function loadRealDay() {
  const [idx, ps] = await Promise.all([
    fetch("src/mass/propers/index.json").then(r => r.json()),
    fetch("src/mass/proper-scores.json").then(r => r.json()).catch(() => ({ days: {} }))
  ]);
  INDEX = idx;
  PS = ps || { days: {} };
  const ds = INDEX.dates || [];
  let date = currentDate;
  if (Q.req === "1") {
    const reqs = ds.filter(d => d.requiem);
    const cur = ds.find(d => d.date === date);
    if (reqs.length && !(cur && cur.requiem)) {
      date = (reqs.find(d => d.date >= (date || "")) || reqs[reqs.length - 1]).date;
    }
  }
  if (!date || !ds.find(d => d.date === date)) {
    date = (ds.find(d => d.date >= (date || "")) || ds[ds.length - 1])?.date || date;
  }
  currentDate = date;
  const entry = ds.find(d => d.date === date);
  if (!entry || entry.status !== "READY") { P = null; return entry; }
  currentFi = Q.fi != null && entry.files[+Q.fi] ? +Q.fi : entry.defaultIndex;
  P = await properFile(entry.files[currentFi].file);
  return entry;
}

function fmtDate(iso) {
  if (!iso) return "";
  try {
    return new Date(iso + "T12:00:00Z").toLocaleDateString(
      lang === "fr" ? "fr-FR" : "en-GB",
      { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }
    );
  } catch { return iso; }
}

function mapForm() {
  const f = String(Q.form || "").toLowerCase();
  if (f === "low") {
    LIVE.st.form = "low"; LIVE.st.solemn = false; LIVE.st.inc = false;
  } else if (f === "solemn") {
    LIVE.st.form = "sung"; LIVE.st.solemn = true; LIVE.st.inc = true;
  } else {
    LIVE.st.form = "sung"; LIVE.st.solemn = false;
  }
  if (Q.incense === "1" && LIVE.st.form === "sung") LIVE.st.inc = true;
  else if (Q.incense === "0" && !LIVE.st.solemn) LIVE.st.inc = false;
  document.body.classList.toggle("ao-low-mass", LIVE.st.form === "low");
}

function mapDay() {
  if (!P) return;
  const nm = String(P.name || "");
  const col = String(P.color || "");
  isReq = Q.req === "1" || !!P.isRequiem;
  isSunday = currentDate ? new Date(currentDate + "T12:00:00Z").getUTCDay() === 0 : false;

  let dayKey = "ordinary";
  if (isReq) dayKey = "requiem";
  else if ((currentDate || "").endsWith("-12-25")) dayKey = "christmas";
  else if (/Easter/i.test(nm)) dayKey = "easter";
  else if (/Passion/i.test(nm)) dayKey = "passion";
  else if (/Ember/i.test(nm)) dayKey = "ember";
  else if (/Advent|Lent|Violet|Purple/i.test(col + " " + nm)) dayKey = isSunday ? "advent" : "lentferia";

  LIVE.st.day = dayKey;
  if (LIVE.DAYINFO && LIVE.DAYINFO[dayKey]) {
    LIVE.DAYINFO[dayKey].sunday = isSunday && !isReq;
  }
  window.__AO_LIVE_LIT_OVERRIDE = isReq ? "#151515" : COLOR_HEX[col] || null;
}

/* ---------- 1. Real 1962 Rubrical Card Filter ---------- */
function filterCard(it) {
  if (!it || !it.c) return;
  const c = it.c;
  const low = LIVE.st.form === "low";
  if (c.id === "P1") {
    it.on = !low && isSunday && !isReq;
    if (!it.on) it.why = T("Sundays only (not Requiem or Low Mass)", "Dimanches seulement (ni Requiem ni messe basse)");
  }
  if (c.card >= 7 && c.card <= 9) {
    if (isReq || (P && !P.showGloria)) {
      it.on = false;
      it.why = isReq ? T("No Gloria at a Requiem", "Pas de Gloria au Requiem") : T("No Gloria today", "Pas de Gloria aujourd’hui");
    } else if (P && P.showGloria) {
      it.on = true;
    }
  }
  if (c.card >= 16 && c.card <= 19) {
    if (isReq || (P && !P.showCredo)) {
      it.on = false;
      it.why = isReq ? T("No Credo at a Requiem", "Pas de Credo au Requiem") : T("No Credo today", "Pas de Credo aujourd’hui");
    } else if (P && P.showCredo) {
      it.on = true;
    }
  }
  if (c.card === 24) {
    it.on = !low && !!LIVE.st.inc;
  }
  if (c.card === 63 && isReq) {
    it.on = false;
  }
}

/* ---------- 2. Normalization, Formatting & Anchor Matching ---------- */
const normLa = s =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/æ/g, "ae")
    .replace(/œ/g, "oe")
    .replace(/v/g, "u")
    .replace(/j/g, "i")
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

function cleanProperText(s) {
  return String(s || "")
    .replace(/Ps:(\d)/g, "Ps $1")
    .replace(/^\s*_+\s*$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function properSlotUnits(slotKey) {
  const sl = P && P.slots && P.slots[slotKey];
  if (!sl || !sl.paras) return [];
  const formKey = LIVE.st.form === "low" ? "LOW" : "SUNG";
  const paras = sl.paras[formKey] || sl.paras.SUNG || sl.paras.LOW || [];
  const out = [];
  for (const x of paras) {
    if (!x) continue;
    const la = cleanProperText(x.la || "");
    let vern = cleanProperText(lang === "fr" ? x.fr || "" : x.en || "");
    // Avoid 1970 Novus Ordo French Preface mismatch in C28 (keep 1962 Latin + honest note)
    if (slotKey === "PREFACE" && lang === "fr" && /avec les Anges et les Archanges.*Trônes/i.test(vern)) {
      vern = "";
    }
    if (slotKey === "GOSPEL" && lang === "fr" && /^Sequ[eé]ntia/i.test(vern)) {
      vern = vern
        .replace(/^Sequ[eé]ntia\s*✠?\s*sancti Evang[eé]lii sec[uú]ndum\s*/i, "Suite ✠ du saint Évangile selon saint ")
        .replace(/Lucam/i, "Luc")
        .replace(/Matth[æae]um/i, "Matthieu")
        .replace(/Marcum/i, "Marc")
        .replace(/Jo[aá]nnem|Io[aá]nnem/i, "Jean");
    }
    if (!la && !vern) continue;
    out.push({
      la,
      vern: vern || (lang === "fr" && x.en ? cleanProperText(x.en) : ""),
      vLang: vern ? lang : "en",
      k: x.kind || x.speaker || "PUBLIC_TEXT",
      slot: slotKey
    });
  }
  return out;
}

const REQ_OMIT = new Set((MASS_ORDINARY.requiem && MASS_ORDINARY.requiem.omit) || []);
const REQ_AGNUS = (MASS_ORDINARY.requiem && MASS_ORDINARY.requiem.agnus) || {};
const REQ_DISM = (MASS_ORDINARY.requiem && MASS_ORDINARY.requiem.dismissal) || {};
const LOW_OMIT = new Set(["AO.SM.C0040", "AO.SM.C0041", "AO.SM.C0124"]);

function buildCardUnits(n) {
  const lc = LIVE_CARDS.find(x => x.n === n);
  if (!lc || !Array.isArray(lc.p)) return [];
  const hasRealGospel = !!(P && P.slots && P.slots.GOSPEL && (P.slots.GOSPEL.paras?.SUNG?.length || P.slots.GOSPEL.paras?.LOW?.length));
  const units = [];
  const seenSlots = new Set();

  for (const u of lc.p) {
    if (!u) continue;
    if (isReq && u.c && REQ_OMIT.has(u.c)) continue;
    if (LIVE.st.form === "low" && u.c && LOW_OMIT.has(u.c)) continue;
    if (n === 14 && hasRealGospel && u.c === "AO.SM.C0084") continue; // drop hardcoded Matthew announcement

    if (u.ps) {
      if (!seenSlots.has(u.ps)) {
        seenSlots.add(u.ps);
        units.push(...properSlotUnits(u.ps));
      }
      continue;
    }
    if (u.k === "PRIEST_ACTION") {
      if (LIVE.st.form === "low" && /incens/i.test(u.en || "")) continue;
      const rub = lang === "fr" ? u.fr || u.en : u.en;
      if (rub) units.push({ rub: rub.replace(/^\[|\]$/g, "") });
      continue;
    }
    let la = u.la || "";
    let vern = lang === "fr" ? u.fr || u.en || "" : u.en || "";
    let vLang = lang === "fr" && u.fr ? "fr" : "en";
    if (isReq && u.c && REQ_AGNUS[u.c]) {
      la = REQ_AGNUS[u.c].lat || la;
      vern = REQ_AGNUS[u.c][lang] || REQ_AGNUS[u.c].en || vern;
      vLang = lang;
    }
    if (isReq && u.c && REQ_DISM[u.c]) {
      la = REQ_DISM[u.c].lat || la;
      vern = REQ_DISM[u.c][lang] || REQ_DISM[u.c].en || vern;
      vLang = lang;
    }
    if (n === 28 && lang === "fr" && /avec les Anges et les Archanges.*Trônes/i.test(vern)) {
      vern = "";
    }
    if (!la && !vern) continue;
    units.push({ la, vern, vLang, k: u.k });
  }

  // Proper Communicantes note inside Canon
  if (n === 32 && P && !isReq && CANON_PROPERS && Array.isArray(CANON_PROPERS.communicantes)) {
    const match = CANON_PROPERS.communicantes.find(cp => cp.match && new RegExp(cp.match, "i").test(String(P.name || "")));
    if (match) units.push({ rub: `${T("Proper Communicantes", "Communicantes propre")} : ${match.title || ""}` });
  }
  return units;
}

function renderUnit(u) {
  if (u.rub) return `<p class="rub-p">${esc(u.rub)}</p>`;
  const cls =
    u.k === "USER_RESPONSE" || u.k === "MINISTER_RESPONSE"
      ? "mu-u resp"
      : u.k === "PRIEST_PRIVATE"
        ? "mu-u quiet"
        : "mu-u";
  const tappable = displayMode === "tap" && u.la && u.vern;
  const showLa = !!u.la;
  const showVn = displayMode !== "la" && !!u.vern;
  return (
    `<div class="${cls}${tappable ? " tappable" : ""}"${tappable ? ' role="button" tabindex="0" aria-label="Toggle translation"' : ""}>` +
    (showLa ? `<p class="la-p" lang="la">${br(u.la)}</p>` : "") +
    (showVn ? `<p class="vn-p" lang="${u.vLang || lang}">${br(u.vern)}</p>` : "") +
    `</div>`
  );
}

function renderAnchorBadge(a) {
  const raw = a.cel ? a.cel.label : a.min ? a.min.label : a.you ? a.you.label : "";
  const rb = trRubric(raw);
  return `<div class="la" data-f="${a.f}"><span class="lx">${esc(a.la)}</span>${rb ? `<span class="rb${a.cel ? "" : " rbf"}">${esc(rb)}</span>` : ""}</div>`;
}

function isDuplicateAnchor(aLa, uLa) {
  const na = normLa(aLa), nu = normLa(uLa);
  if (!na || !nu) return false;
  return na === nu || (nu.length < 48 && nu.includes(na)) || (na.length < 48 && na.includes(nu));
}

function renderCard(c, anchors) {
  if (!c || c.card == null) return null; // keep P1/P2/Q1 native unless real text exists
  const units = buildCardUnits(c.card);
  if (!units.length) return null;

  // Match each anchor monotonically to the unit whose normalized Latin starts with/contains it
  const validAnchors = (anchors || []).filter(a => {
    if (isReq && /gloria patri|iudica|dona nobis pacem|ite missa/i.test(normLa(a.la))) return false;
    if (LIVE.st.form === "low" && /ab illo|incens/i.test(normLa(a.la))) return false;
    return true;
  });

  const beforeUnit = new Map();
  let lastIdx = 0;
  for (const a of validAnchors) {
    const tokens = normLa(a.la).split(" ").filter(w => w.length >= 3).slice(0, 3);
    if (!tokens.length) continue;
    const phrase = tokens.join(" ");
    let match = -1;
    for (let i = lastIdx; i < units.length; i++) {
      if (!units[i].la) continue;
      const nu = normLa(units[i].la);
      if (nu.includes(phrase) || (tokens.length >= 2 && nu.includes(tokens[0] + " " + tokens[1]))) {
        match = i;
        break;
      }
    }
    if (match >= 0) {
      lastIdx = match;
      (beforeUnit.get(match) || beforeUnit.set(match, []).get(match)).push(a);
    }
  }

  let html = `<div class="mtxt">`;
  for (let i = 0; i < units.length; i++) {
    const u = units[i];
    const ancs = beforeUnit.get(i);
    if (ancs) {
      for (const a of ancs) {
        if (isDuplicateAnchor(a.la, u.la)) {
          // Avoid double-printing short exact lines (e.g. HOC EST ENIM CORPUS MEUM): keep rubric badge & data-f hook
          const raw = a.cel ? a.cel.label : a.min ? a.min.label : a.you ? a.you.label : "";
          const rb = trRubric(raw);
          html += `<div class="la" data-f="${a.f}" style="padding-top:2px">${rb ? `<span class="rb${a.cel ? "" : " rbf"}">${esc(rb)}</span>` : ""}</div>`;
        } else {
          html += renderAnchorBadge(a);
        }
      }
    }
    html += renderUnit(u);
  }
  html += `</div>`;

  // Catena Aurea button on Gospel (C14) when covered
  if (c.card === 14 && P && P.slots && P.slots.GOSPEL) {
    const gText = (P.slots.GOSPEL.paras?.SUNG || P.slots.GOSPEL.paras?.LOW || []).map(x => x.la || "").join(" ");
    const ref = gospelRefFromLatin(gText);
    if (ref && catenaCovers(ref)) {
      html += `<button type="button" class="ao-catena-btn" data-ao-catena="1">✠ ${esc(T("Fathers of the Church · Catena Aurea", "Pères de l’Église · Catena Aurea"))}</button>`;
    }
  }
  return html;
}

/* ---------- 3. Real Schola / Choir Square-Note Track ---------- */
const ORD_CARD = {
  6: "KYRIE", 7: "GLORIA", 8: "GLORIA", 9: "GLORIA",
  16: "CREDO", 17: "CREDO", 18: "CREDO", 19: "CREDO",
  29: "SANCTUS_BENEDICTUS", 50: "AGNUS_DEI", 61: "ITE"
};
const PROPER_CARD = {
  5: "INTROIT", 12: "GRADUAL", 20: "OFFERTORY", 59: "COMMUNION"
};
const MV_LABEL = {
  KYRIE: ["Kyrie", "Kyrie"], GLORIA: ["Gloria", "Gloria"], CREDO: ["Credo", "Credo"],
  SANCTUS_BENEDICTUS: ["Sanctus", "Sanctus"], AGNUS_DEI: ["Agnus Dei", "Agnus Dei"],
  ITE: ["Ite, missa est", "Ite, missa est"],
  INTROIT: ["Introit", "Introït"], GRADUAL: ["Gradual", "Graduel"],
  OFFERTORY: ["Offertory", "Offertoire"], COMMUNION: ["Communion", "Communion"]
};

function findScoreForCard(n) {
  if (!n) return null;
  if (PROPER_CARD[n]) {
    const slot = PROPER_CARD[n];
    const dayEntry = PS && PS.days && PS.days[currentDate];
    const fiEntry = dayEntry && (dayEntry[String(currentFi)] || dayEntry["0"]);
    const arr = fiEntry && fiEntry[slot];
    const hit = Array.isArray(arr) && arr.find(x => x && x.gabc);
    const label = T(...(MV_LABEL[slot] || [slot, slot]));
    if (hit) return { title: `${label} · ${hit.incipit || ""}`, gabc: hit.gabc, status: "research" };
    // Try extracting real incipit from P.slots[slot]
    const sl = P && P.slots && P.slots[slot];
    const firstLa = (sl?.paras?.SUNG || sl?.paras?.LOW || []).map(x => x.la || "").find(Boolean) || "";
    const incipit = cleanProperText(firstLa).split(/\n/)[0].replace(/^(Ps\s+[\d:,–-]+|℣\.?|℟\.?)\s*/g, "").split(/\s+/).slice(0, 4).join(" ");
    return { title: `${label}${incipit ? " · " + incipit : ""}`, gabc: null, status: "text" };
  }
  if (ORD_CARD[n]) {
    const mv = ORD_CARD[n];
    if (isReq) {
      if (mv === "GLORIA" || mv === "CREDO") return null;
      const lbl = mv === "ITE" ? "Requiescant in pace" : T(...(MV_LABEL[mv] || [mv, mv]));
      return { title: `${lbl} · Missa pro defunctis`, gabc: null, status: "text" };
    }
    if (mv === "ITE") {
      const app = (KYRIALE.approved || []).find(x => x.gabc && /Ite/i.test(x.cue || x.scoreId || ""));
      if (app) return { title: "Ite, missa est · VIII", gabc: app.gabc, status: "approved" };
      return { title: "Ite, missa est", gabc: null, status: "text" };
    }
    const id = sel[mv];
    const res = id && KYRIALE.research && KYRIALE.research[mv + ":" + id];
    const lbl = T(...(MV_LABEL[mv] || [mv, mv]));
    if (res && res.gabc) return { title: `${lbl} · ${res.title || id}`, gabc: res.gabc, status: "research" };
    return { title: lbl, gabc: null, status: "text" };
  }
  return null;
}

function updateSchola(c, t, box) {
  const mlab = document.getElementById("mlab");
  const mtrack = document.getElementById("mtrack");
  const mscr = document.getElementById("mscr");
  if (!mlab || !mtrack || !mscr) return false;

  if (LIVE.st.form === "low") {
    document.body.classList.add("ao-low-mass");
    document.body.classList.remove("ao-schola-quiet");
    box.classList.add("quiet");
    const v = c && c.voice ? c.voice.low : "X";
    const status =
      v === "S" || v === "Q"
        ? T("Low Mass · Priest in secret", "Messe basse · Prêtre à voix basse")
        : T("Low Mass · Priest aloud", "Messe basse · Prêtre à voix haute");
    mlab.innerHTML = `<b>${esc(status)}</b>`;
    lastScholaKey = "LOW:" + v;
    return true;
  }

  document.body.classList.remove("ao-low-mass");
  const sc = c && c.card ? findScoreForCard(c.card) : null;
  if (!sc) {
    document.body.classList.add("ao-schola-quiet");
    box.classList.add("quiet");
    const v = c && c.voice ? c.voice.sung : "X";
    const status =
      v === "S" || v === "Q"
        ? T("Priest in secret · Silence", "Prêtre à voix basse · Silence")
        : v === "C"
          ? T("Priest sings", "Le prêtre chante")
          : T("Schola silent", "Schola silencieuse");
    mlab.innerHTML = `<b>${esc(status)}</b>`;
    lastScholaKey = "QUIET:" + v;
    return true;
  }

  if (!sc.gabc) {
    document.body.classList.add("ao-schola-quiet");
    box.classList.add("quiet");
    mlab.innerHTML = `<span class="k">SCHOLA</span><b>${esc(sc.title)}</b><span class="ao-schola-badge">${esc(T("Text only", "Texte seul"))}</span>`;
    lastScholaKey = "TXT:" + sc.title;
    return true;
  }

  document.body.classList.remove("ao-schola-quiet");
  box.classList.remove("quiet");
  const badge = sc.status === "approved"
    ? `<span class="ao-schola-badge ok">${esc(T("Approved", "Approuvé"))}</span>`
    : `<span class="ao-schola-badge">${esc(T("Research", "Recherche"))}</span>`;
  mlab.innerHTML = `<span class="k">SCHOLA</span><b>${esc(sc.title)}</b>${badge}`;
  const key = "GABC:" + sc.title;
  if (lastScholaKey !== key) {
    lastScholaKey = key;
    try {
      const r = LIVE.renderGabc(sc.gabc, { h: 92 });
      const pad = Math.round((mscr.clientWidth || 360) * 0.18);
      mtrack.innerHTML = `<div style="width:${pad}px;flex:none"></div>${r.svg}<div style="width:${pad}px;flex:none"></div>`;
    } catch {
      document.body.classList.add("ao-schola-quiet");
    }
  }
  return true;
}

/* ---------- 4. Header, Card Titles & French Settings ---------- */
function dayHeaderHtml() {
  if (!P) return null;
  const title = lang === "fr" && P.nameFr && P.nameFr !== P.name ? P.nameFr : P.name;
  const col = lang === "fr" ? COLOR_FR[P.color] || P.color : P.color;
  const rank = lang === "fr" ? String(P.rank || "").replace("class", "classe") : P.rank;
  const form = LIVE.st.solemn ? T("Solemn Mass", "Messe solennelle") : LIVE.st.form === "low" ? T("Low Mass", "Messe basse") : T("Sung Mass", "Messe chantée");
  const hint = displayMode === "tap" ? `<span class="ao-hint-tap">⇄ ${esc(T("Tap any prayer to translate", "Touchez une prière pour la traduire"))}</span>` : "";
  return `<div class="ao-dayhd"><small>${esc(fmtDate(currentDate))}</small><b>${esc(title)}</b><span>${esc([rank, col, form].filter(Boolean).join(" · "))}</span>${hint}</div>`;
}

function cardTitle(c) {
  if (!c) return "";
  if (lang === "fr" && c.card && CARD_TITLES_FR[c.card - 1]) return CARD_TITLES_FR[c.card - 1];
  if (lang === "fr" && c.id === "P1") return "Asperges me / Vidi aquam";
  if (lang === "fr" && c.id === "P2") return "Entrée";
  if (lang === "fr" && c.id === "Q1") return "Après la messe";
  return (LIVE.st.form === "low" && c.title_low) || c.title;
}

function navTo(route, fallbackHref, params = {}) {
  if (window.AO && AO.embedded) AO.go(route, params);
  else location.href = fallbackHref;
}

function extendSettings(el) {
  const sc = el && el.querySelector(".sc");
  if (!sc) return;
  if (lang === "fr") {
    const b = sc.querySelector(".sh b");
    if (b) b.textContent = "Réglages de la messe";
    sc.querySelectorAll(".sk").forEach(k => {
      const en = k.dataset.en || k.textContent.trim();
      k.dataset.en = en;
      const hit = Object.keys(OPT_FR).find(x => x.toUpperCase() === en.toUpperCase());
      if (hit) k.textContent = OPT_FR[hit].toUpperCase();
    });
    sc.querySelectorAll("[data-opt]").forEach(btn => {
      const en = btn.dataset.en || btn.textContent.trim();
      btn.dataset.en = en;
      if (OPT_FR[en]) btn.textContent = OPT_FR[en];
    });
    const note = sc.querySelector(".note");
    if (note) note.textContent = "La place règle le point de vue initial. Le second Confiteor ne figure pas dans les rubriques de 1962 ; il n’est proposé que comme coutume locale.";
  }

  if (sc.querySelector(".ao-live-actions")) return;
  const formParam = LIVE.st.solemn ? "solemn" : LIVE.st.form;
  const dateParam = currentDate || "";
  const block = document.createElement("div");
  block.className = "ao-live-actions";
  block.innerHTML =
    `<div class="sk">${esc(T("DISPLAY", "AFFICHAGE"))}</div>` +
    `<div class="ao-lang-seg">` +
    `<button type="button" data-ao-disp="tap" class="${displayMode === "tap" ? "on" : ""}">${esc(T("Tap to translate", "Toucher"))}</button>` +
    `<button type="button" data-ao-disp="both" class="${displayMode === "both" ? "on" : ""}">${esc(T("Both", "Les deux"))}</button>` +
    `<button type="button" data-ao-disp="la" class="${displayMode === "la" ? "on" : ""}">Latin</button>` +
    `</div>` +
    `<div class="sk">${esc(T("LANGUAGE", "LANGUE"))}</div>` +
    `<div class="ao-lang-seg">` +
    `<button type="button" data-ao-lang="en" class="${lang === "en" ? "on" : ""}">English</button>` +
    `<button type="button" data-ao-lang="fr" class="${lang === "fr" ? "on" : ""}">Français</button>` +
    `</div>` +
    `<button type="button" data-ao-nav="missal">${esc(T("Open Missal reader (continuous)", "Ouvrir le missel (continu)"))}<span>›</span></button>` +
    `<button type="button" data-ao-nav="print">${esc(T("Printable Mass sheet (PDF)", "Feuille de messe (PDF)"))}<span>›</span></button>` +
    `<button type="button" data-ao-nav="prepare">${esc(T("Before / After Mass prayers", "Prières avant / après la messe"))}<span>›</span></button>`;

  block.addEventListener("click", e => {
    const db = e.target.closest("[data-ao-disp]");
    if (db) {
      displayMode = db.dataset.aoDisp; savePrefs(); LIVE.rebuild();
      const ts = document.getElementById("ts"); if (ts) ts.scrollTop = 0;
      sc.querySelector(".ao-live-actions")?.remove(); LIVE.openSheet(); return;
    }
    const lb = e.target.closest("[data-ao-lang]");
    if (lb) {
      lang = lb.dataset.aoLang; lastScholaKey = null; LIVE.rebuild();
      const ts = document.getElementById("ts"); if (ts) ts.scrollTop = 0;
      sc.querySelector(".ao-live-actions")?.remove(); LIVE.openSheet(); return;
    }
    const nb = e.target.closest("[data-ao-nav]");
    if (!nb) return;
    const t = nb.dataset.aoNav;
    if (t === "missal") navTo("missal", "mass.html?" + new URLSearchParams({ mode: "missal", date: dateParam, form: formParam, lang }), { date: dateParam, form: formParam, lang });
    else if (t === "print") navTo("mass", "mass.html?" + new URLSearchParams({ print: "1", date: dateParam, lang }), { print: "1", date: dateParam, lang });
    else if (t === "prepare") navTo("prepare", "mass-prayers.html?" + new URLSearchParams({ kind: "prepare", lang }), { kind: "prepare", lang });
  });

  const note = sc.querySelector(".note");
  if (note) sc.insertBefore(block, note);
  else sc.appendChild(block);
}

// Tap-to-translate handler + Catena Aurea drawer
document.addEventListener("click", async e => {
  const tap = e.target.closest(".mu-u.tappable");
  if (tap) { tap.classList.toggle("flipped"); return; }
  const cb = e.target.closest("[data-ao-catena]");
  if (cb && P && P.slots && P.slots.GOSPEL) {
    const gText = (P.slots.GOSPEL.paras?.SUNG || P.slots.GOSPEL.paras?.LOW || []).map(x => x.la || "").join(" ");
    const ref = gospelRefFromLatin(gText);
    if (ref) {
      const m = await import("../scripture/catena-ui.js");
      m.ensureCatenaCss();
      m.openCatenaDrawer(ref, { lang, tabbar: false });
    }
  }
});

async function init() {
  if (!LIVE) return;
  window.__AO_LIVE_FILTER_CARD = filterCard;
  window.__AO_LIVE_RENDER_CARD = renderCard;
  window.__AO_LIVE_DAY_HEADER = dayHeaderHtml;
  window.__AO_LIVE_CARD_TITLE = cardTitle;
  window.__AO_LIVE_CARD_NOTES = (c, notes) => notes.filter(x => !(isReq && /omit/i.test(x.w) && c.card === 1));
  window.__AO_LIVE_OMITTED_LABEL = () => T("omitted today", "omis aujourd’hui");
  window.__AO_LIVE_SECTION_NAME = s => (lang === "fr" && SECN_FR[s]) || LIVE.SECN[s] || s;
  window.__AO_LIVE_SCHOLA = updateSchola;
  window.__AO_LIVE_EXTEND_SETTINGS = extendSettings;

  mapForm();
  try {
    await loadRealDay();
    mapDay();
  } catch (err) {
    console.warn("[mass-live-bridge] Failed to load day propers:", err);
  }
  if (P) document.body.classList.add("ao-real-text");
  lastScholaKey = null;
  LIVE.segs();
  LIVE.rebuild();
  const ts = document.getElementById("ts");
  if (ts) ts.scrollTop = 0;
  document.body.classList.remove("ao-loading");

  if (window.AO) {
    AO.chrome({ tabbar: false, screen: "mass" });
    AO.guard?.({ on: true, en: "Leave the Mass?", fr: "Quitter la messe ?" });
    AO.on(m => {
      if (m.type === "settings" && m.lang && m.lang !== lang) {
        lang = m.lang === "fr" ? "fr" : "en";
        lastScholaKey = null;
        LIVE.rebuild();
      }
    });
    AO.ready && AO.ready({ module: "mass-live" });
  }
}

init();
