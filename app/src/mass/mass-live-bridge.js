/* Ad Orientem · Mass LIVE 3D Bridge (Audit-hardened)
   Connects the 3D Sanctuary + 376-event engine (app/mass-live.html) to our real:
   - 1962 rubrics (Sunday-only Asperges, real P.showGloria/P.showCredo, Requiem omissions/Agnus/Dismissal, Low Mass)
   - LIVE_CARDS Latin + EN/FR text with monotonic Latin-anchor matching (zero duplicates, zero scrambled order)
   - Tap-to-translate (default: Latin with tap to flip to EN/FR; also Both or Latin-only)
   - Real Schola / Choir square-note track (proper-scores.json + KYRIALE, honest badges, NEVER hardcoded Adorate Deum)
   - Full French UI & rubric cue translations
   - Catena Aurea Gospel drawer, Missal/Print/Prep quick actions, AO.guard */
import { MASS_ORDINARY } from "./mass-ordinary.data.js";
import { MASS_EXTRAS } from "./mass-extras.data.js";
import { LIVE_CARDS } from "./schola.data.js";
import { CARD_TITLES_FR } from "./schola.titles-fr.js";
import { KYRIALE } from "./kyriale.data.js";
import { CANON_PROPERS } from "./canon-propers.data.js";
import { gospelRefFromLatin, catenaCovers } from "../scripture/catena-coverage.js";
import { loadOfflineExsurge, createOfflineChantEngraver } from "./reader-chant-engraver.js";

const LIVE = window.__AO_LIVE;
if (!LIVE) console.warn("[mass-live-bridge] window.__AO_LIVE not found");

const Q = Object.assign(
  Object.fromEntries(new URLSearchParams(location.search)),
  (window.AO && window.AO.params) || {}
);

let lang = Q.lang === "fr" ? "fr" : "en";
let displayMode = Q.display === "both" ? "both" : Q.display === "la" ? "la" : "tap";
let userKyriale = Q.ky || null;
let userCredo = Q.cr || null;
try {
  const saved = JSON.parse(sessionStorage.getItem("ao.masslive.prefs") || "{}");
  if (!Q.display && ["tap", "both", "la"].includes(saved.displayMode)) displayMode = saved.displayMode;
  if (!Q.ky && saved.kyriale) userKyriale = saved.kyriale;
  if (!Q.cr && saved.credo) userCredo = saved.credo;
} catch {}
const savePrefs = () => {
  try { sessionStorage.setItem("ao.masslive.prefs", JSON.stringify({ displayMode, kyriale: userKyriale, credo: userCredo })); } catch {}
};

const sel = {
  KYRIE: userKyriale || "MASS_11",
  GLORIA: Q.gl || userKyriale || "MASS_11",
  SANCTUS_BENEDICTUS: Q.sa || userKyriale || "MASS_11",
  AGNUS_DEI: Q.ag || userKyriale || "MASS_11",
  CREDO: userCredo || "CREDO_03"
};
const KYRIALE_CHOICES = [
  { id: "MASS_01", label: "I · Easter", labelFr: "I · Pascal" },
  { id: "MASS_08", label: "VIII · Angels", labelFr: "VIII · Anges" },
  { id: "MASS_11", label: "XI · Sundays", labelFr: "XI · Dimanches" },
  { id: "MASS_16", label: "XVI · Ferial", labelFr: "XVI · Férie" },
  { id: "MASS_17", label: "XVII · Adv/Lent", labelFr: "XVII · Av/Car." },
  { id: "MASS_18", label: "XVIII · Simple", labelFr: "XVIII · Simple" }
];
function applyKyrialeChoice(massId) {
  userKyriale = massId;
  sel.KYRIE = massId;
  sel.SANCTUS_BENEDICTUS = massId;
  sel.AGNUS_DEI = massId;
  // MASS_16/17/18 have no Gloria; keep Gloria on a valid Gloria mass when needed
  sel.GLORIA = KYRIALE.research && KYRIALE.research["GLORIA:" + massId] ? massId : "MASS_11";
  savePrefs();
}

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
  [/sign yourself with the priest/i, "signez-vous avec le prêtre"],
  [/sign yourself when the holy water reaches you/i, "signez-vous lorsque l’eau bénite vous atteint"],
  [/Enters and goes to the foot of the altar/i, "Entre et se rend au bas de l’autel"],
  [/Genuflects in plano to the Blessed Sacrament/i, "Génuflexion in plano devant le Saint-Sacrement"],
  [/Bows profoundly, hands joined, for his Confiteor/i, "Inclinaison profonde, mains jointes, pour son Confiteor"],
  [/Bows profoundly to the altar cross/i, "Inclinaison profonde devant la croix d’autel"],
  [/Bows profoundly/i, "Inclinaison profonde"],
  [/to the altar cross/i, "devant la croix d’autel"],
  [/for his Confiteor/i, "pour son Confiteor"],
  [/The server\(s\) say the Confiteor, bowed/i, "Le(s) servant(s) disent le Confiteor, inclinés"],
  [/The servers say the Confiteor, bowed/i, "Les servants disent le Confiteor, inclinés"],
  [/Deacon and subdeacon say the Confiteor, bowed/i, "Le diacre et le sous-diacre disent le Confiteor, inclinés"],
  [/Stands erect, hands joined, while they confess/i, "Se tient droit, mains jointes, pendant qu’ils se confessent"],
  [/Stands erect/i, "Se tient droit"],
  [/while they confess/i, "pendant qu’ils se confessent"],
  [/If you say the Confiteor with the server: strike the breast three times/i, "Si vous dites le Confiteor avec le servant : frappez-vous la poitrine trois fois"],
  [/Strikes the breast three times/i, "Se frappe la poitrine trois fois"],
  [/Strikes the breast/i, "Se frappe la poitrine"],
  [/Bowed for the versicles/i, "Incliné pour les versets"],
  [/Extends and joins the hands/i, "Étend et joint les mains"],
  [/Goes up to the altar in silence/i, "Monte à l’autel en silence"],
  [/Bowed, hands joined on the altar/i, "Incliné, mains jointes sur l’autel"],
  [/alternately with the server/i, "en alternance avec le servant"],
  [/hands joined on the altar/i, "mains jointes sur l’autel"],
  [/at the centre/i, "au milieu"],
  [/three times/i, "trois fois"],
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
let lastHeaderHtml = null;
let lastToolsHtml = null;

async function properFile(f) {
  const m = f.slice(0, 7);
  if (!PACKS.has(m)) {
    PACKS.set(m, fetch("src/mass/propers/pack-" + m + ".json").then(r => r.json()));
  }
  const pack = await PACKS.get(m);
  return pack.files[f];
}

async function loadScorePack(month) {
  try {
    const r = await fetch("src/mass/scores/pack-" + month + ".json");
    if (r.ok) return await r.json();
  } catch {}
  try {
    const r = await fetch("src/mass/proper-scores.json");
    if (r.ok) return await r.json();
  } catch {}
  return { days: {} };
}

async function loadRealDay() {
  INDEX = await fetch("src/mass/propers/index.json").then(r => r.json());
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
  const month = (date || "").slice(0, 7);
  const entry = ds.find(d => d.date === date);
  const [ps, proper] = await Promise.all([
    month ? loadScorePack(month) : Promise.resolve({ days: {} }),
    entry && entry.status === "READY"
      ? ((currentFi = Q.fi != null && entry.files[+Q.fi] ? +Q.fi : entry.defaultIndex), properFile(entry.files[currentFi].file))
      : Promise.resolve(null)
  ]);
  PS = ps && typeof ps === "object" ? ps : { days: {} };
  PS.days = Object.assign({}, PS.days || {});
  P = proper;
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

function renderAspergesCard() {
  const seasonStr = String(P?.season || P?.name || "");
  const isEaster = /Easter|Paschal|Pentecost/i.test(seasonStr);
  const isPassion = /Passion|Palm Sunday/i.test(seasonStr) && !isEaster;
  const variant = isEaster ? "PASCHAL" : isPassion ? "PASSIONTIDE" : "ORDINARY";
  const built = MASS_EXTRAS && MASS_EXTRAS.asperges && MASS_EXTRAS.asperges.built && MASS_EXTRAS.asperges.built[variant];
  if (!built || !Array.isArray(built.cards)) return null;
  let html = `<div class="mtxt">`;
  for (const card of built.cards) {
    const guide = lang === "fr" ? (card.guideFr || card.guide) : card.guide;
    if (guide) {
      html += `<div class="la" style="padding-top:4px"><span class="rb rbf">${esc(guide)}</span></div>`;
    }
    for (const p of card.paragraphs || []) {
      const la = String(p.latin || "").trim();
      if (!la) continue;
      const vn = lang === "fr" ? (p.french || p.english || "") : (p.english || "");
      const hasVn = Boolean(vn);
      if (displayMode === "la" || !hasVn) {
        html += `<div class="mu-u"><span class="la-p">${br(la)}</span></div>`;
      } else if (displayMode === "both") {
        html += `<div class="mu-u"><span class="la-p">${br(la)}</span><span class="vn-p">${br(vn)}</span></div>`;
      } else {
        html += `<div class="mu-u tappable" role="button" tabindex="0"><span class="la-p">${br(la)}</span><span class="vn-p">${br(vn)}</span></div>`;
      }
    }
  }
  return html + `</div>`;
}

function renderCard(c, anchors) {
  if (!c) return null;
  if (c.id === "P1") return renderAspergesCard();
  if (c.card == null) return null; // keep P2/Q1 native unless real text exists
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

/* ---------- 3. Exsurge Parchment Ribbon + Dual-Timeline Independent Scrolling ---------- */
const MV_LABEL = {
  KYRIE: ["Kyrie", "Kyrie"], GLORIA: ["Gloria", "Gloria"], CREDO: ["Credo", "Credo"],
  SANCTUS_BENEDICTUS: ["Sanctus", "Sanctus"], AGNUS_DEI: ["Agnus Dei", "Agnus Dei"],
  ITE: ["Ite, missa est", "Ite, missa est"],
  INTROIT: ["Introit", "Introït"], GRADUAL: ["Gradual", "Graduel"],
  ALLELUIA: ["Alleluia", "Alléluia"], TRACT: ["Tract", "Trait"],
  SEQUENCE: ["Sequence", "Séquence"], ALLELUIA_TRACT_SEQUENCE: ["Alleluia / Tract", "Alléluia / Trait"],
  OFFERTORY: ["Offertory", "Offertoire"], COMMUNION: ["Communion", "Communion"]
};

const RIBBON_CACHE = new Map();
let ribbonReqId = 0;
let currentRibbonWidth = 0;
let currentScore = null;
let currentScoreKey = null;
let currentSubChantIdx = null; // manual override for Gradual vs Alleluia/Tract
let currentSubChantKey = null;
let scholaPinned = false;
let pinnedScoreKey = null;
let pinnedScrollLeft = 0;
let pinnedScore = null;
let programmaticScrollUntil = 0;
let sheetEngraver = null;
let sheetOpenKey = null;

function getProperSlotItems(slot) {
  const dayEntry = PS && PS.days && PS.days[currentDate];
  const fiEntry = dayEntry && (dayEntry[String(currentFi)] || dayEntry["0"]);
  const arr = fiEntry && fiEntry[slot];
  if (!Array.isArray(arr)) return [];
  return arr.filter(x => x && x.gabc);
}

function getProperIncipit(slot) {
  const sl = P && P.slots && P.slots[slot];
  const firstLa = (sl?.paras?.SUNG || sl?.paras?.LOW || []).map(x => x.la || "").find(Boolean) || "";
  return cleanProperText(firstLa).split(/\n/)[0].replace(/^(Ps\s+[\d:,–-]+|℣\.?|℟\.?)\s*/g, "").split(/\s+/).slice(0, 4).join(" ");
}

function buildProperScore(slot, fallbackLabel) {
  const hits = getProperSlotItems(slot);
  const label = T(...(MV_LABEL[slot] || [fallbackLabel || slot, fallbackLabel || slot]));
  if (hits.length) {
    const h = hits[0];
    const roleKey = String(h.role || slot).toUpperCase();
    const roleLbl = T(...(MV_LABEL[roleKey] || [label, label]));
    const cleanInc = String(h.incipit || h.title || "").replace(/\s*\((?:Intr|Grad|Off|Co)\.\)\s*/i, "").trim();
    return {
      key: `${slot}:${h.gregobaseId || h.id || cleanInc}`,
      shortLabel: roleLbl,
      title: `${roleLbl}${cleanInc ? " · " + cleanInc : ""}`,
      gabc: h.gabc,
      status: "research",
      mode: h.mode || null,
      witness: h.witness || "Graduale Romanum (Solesmes, 1961)",
      sourceUrl: h.sourceUrl || null,
      page: h.page || null
    };
  }
  const incipit = getProperIncipit(slot);
  return {
    key: `TXT:${slot}`,
    shortLabel: label,
    title: `${label}${incipit ? " · " + incipit : ""}`,
    gabc: null,
    status: "text"
  };
}

function buildOrdinaryScore(mv, range = [0, 1], labelOverride = null) {
  if (isReq) {
    if (mv === "GLORIA" || mv === "CREDO") return null;
    const lbl = labelOverride || (mv === "ITE" ? "Requiescant in pace" : T(...(MV_LABEL[mv] || [mv, mv])));
    return { key: `REQ:${mv}`, shortLabel: lbl, title: `${lbl} · Missa pro defunctis`, gabc: null, status: "text", range };
  }
  if (mv === "ITE") {
    const app = (KYRIALE.approved || []).find(x => x.gabc && /Ite/i.test(x.settingId || x.cue || x.scoreId || ""));
    if (app) {
      return {
        key: "ORD:ITE_VIII",
        shortLabel: "Ite, missa est",
        title: "Ite, missa est · VIII",
        gabc: app.gabc,
        status: "approved",
        mode: "5",
        witness: app.witness || "Graduale Romanum (Solesmes, 1961), p. 31*",
        sourceUrl: app.sourceUrl || null,
        range: [0, 1]
      };
    }
    return { key: "TXT:ITE", shortLabel: "Ite, missa est", title: "Ite, missa est", gabc: null, status: "text", range: [0, 1] };
  }
  const id = sel[mv];
  const res = id && KYRIALE.research && KYRIALE.research[mv + ":" + id];
  const lbl = labelOverride || T(...(MV_LABEL[mv] || [mv, mv]));
  if (res && res.gabc) {
    const modeM = String(res.gabc || "").match(/(?:^|\n)mode\s*:\s*([^;\r\n]+)/i);
    return {
      key: `ORD:${mv}:${id}:${range[0]}-${range[1]}`,
      shortLabel: lbl,
      title: labelOverride ? `${labelOverride} · ${res.title || id}` : `${res.title || lbl}`,
      gabc: res.gabc,
      status: "research",
      mode: modeM ? modeM[1].trim() : null,
      witness: res.witness || "Graduale Romanum (Solesmes, 1961)",
      sourceUrl: res.sourceUrl || null,
      range
    };
  }
  return { key: `TXT:${mv}:${id}`, shortLabel: lbl, title: lbl, gabc: null, status: "text", range };
}

function buildAspergesScore() {
  if (isReq || !isSunday || !PS || !PS.asperges) return null;
  const isEaster = /Easter|Paschal|Pentecost/i.test(String(P?.season || P?.name || ""));
  const aspData = isEaster ? PS.asperges.paschal : PS.asperges.normal;
  if (!aspData || !aspData.gabc) return null;
  const asp = isEaster ? "Vidi aquam" : "Asperges me";
  return {
    key: `ASP:${isEaster ? "PAS" : "NRM"}`,
    shortLabel: isEaster ? "Vidi aquam" : "Asperges",
    title: aspData.incipit || asp,
    gabc: aspData.gabc,
    status: "research",
    mode: aspData.mode || (isEaster ? "8" : "7"),
    witness: aspData.witness || "Graduale Romanum (Solesmes, 1961)",
    sourceUrl: aspData.sourceUrl || null,
    page: aspData.page || null
  };
}

function findScoreForScholaBlock(main, c, t) {
  if (main) {
    const name = main.name;
    const f = main.z > main.a ? Math.max(0, Math.min(1, (t - main.a) / (main.z - main.a))) : 0;
    if (name === "Asperges me") {
      if (isReq || !isSunday) return null;
      const asp = buildAspergesScore();
      if (asp) return Object.assign(asp, { range: [0, 1], f, main });
      const isEaster = /Easter|Paschal|Pentecost/i.test(String(P?.season || P?.name || ""));
      const lbl = isEaster ? "Vidi aquam" : "Asperges me";
      return { key: `TXT:${lbl}`, shortLabel: lbl, title: lbl, gabc: null, status: "text", range: [0, 1], f, main };
    }
    if (name === "Introit") return Object.assign(buildProperScore("INTROIT"), { range: [0, 1], f, main });
    if (name === "Kyrie") {
      const s = buildOrdinaryScore("KYRIE", [0, 1]);
      return s ? Object.assign(s, { f, main }) : null;
    }
    if (name === "Gloria") {
      if (isReq || (P && !P.showGloria)) return null;
      const s = buildOrdinaryScore("GLORIA", [0, 1]);
      return s ? Object.assign(s, { f, main }) : null;
    }
    if (name === "Gradual · Alleluia / Tract · Sequence") {
      const gHits = getProperSlotItems("GRADUAL");
      const aHits = getProperSlotItems("ALLELUIA_TRACT_SEQUENCE");
      const subChants = [];
      if (gHits.length) subChants.push(Object.assign(buildProperScore("GRADUAL"), { tabLabel: T("Gradual", "Graduel") }));
      for (const h of aHits) {
        const aRole = String(h.role || "ALLELUIA").toUpperCase();
        const isSeq = aRole === "SEQUENCE";
        const aTab = isSeq
          ? (String(h.incipit || "Sequence").split(" ")[0] === "Dies" ? "Dies iræ" : T("Sequence", "Séquence"))
          : T(...(MV_LABEL[aRole] || ["Alleluia", "Alléluia"]));
        const cleanInc = String(h.incipit || h.title || "").trim();
        subChants.push({
          key: `ATS:${aRole}:${h.gregobaseId || h.id || cleanInc}`,
          shortLabel: aTab,
          tabLabel: aTab,
          title: `${T(...(MV_LABEL[aRole] || [aTab, aTab]))}${cleanInc ? " · " + cleanInc : ""}`,
          gabc: h.gabc,
          status: "research",
          mode: h.mode || null,
          witness: h.witness || "Graduale Romanum (Solesmes, 1961)",
          sourceUrl: h.sourceUrl || null,
          page: h.page || null
        });
      }
      if (!subChants.length) {
        return Object.assign(buildProperScore("GRADUAL"), { range: [0, 1], f, main });
      }
      if (currentSubChantKey !== currentDate + ":" + currentFi) {
        currentSubChantKey = currentDate + ":" + currentFi;
        currentSubChantIdx = null;
      }
      const nSub = subChants.length;
      const autoIdx = nSub > 1 ? Math.min(nSub - 1, Math.floor(f * nSub)) : 0;
      const idx = currentSubChantIdx != null && subChants[currentSubChantIdx] ? currentSubChantIdx : autoIdx;
      const chosen = subChants[idx];
      const subF = currentSubChantIdx != null ? f : (nSub > 1 ? (f - idx / nSub) * nSub : f);
      return Object.assign({}, chosen, { range: [0, 1], f: Math.max(0, Math.min(1, subF)), main, subChants, subIdx: idx });
    }
    if (name === "Credo") {
      if (isReq || (P && !P.showCredo)) return null;
      const s = buildOrdinaryScore("CREDO", [0, 1]);
      return s ? Object.assign(s, { f, main }) : null;
    }
    if (name === "Offertory antiphon" || name === "Offertory verses / Latin motet (optional)") {
      return Object.assign(buildProperScore("OFFERTORY"), { range: [0, 1], f, main });
    }
    if (name === "Sanctus–Benedictus") {
      const s = buildOrdinaryScore("SANCTUS_BENEDICTUS", [0, 1], "Sanctus–Benedictus");
      return s ? Object.assign(s, { f, main }) : null;
    }
    if (name === "Sanctus") {
      const s = buildOrdinaryScore("SANCTUS_BENEDICTUS", [0, 0.62], "Sanctus");
      return s ? Object.assign(s, { f, main }) : null;
    }
    if (name === "Benedictus") {
      const s = buildOrdinaryScore("SANCTUS_BENEDICTUS", [0.62, 1], "Benedictus");
      return s ? Object.assign(s, { f, main }) : null;
    }
    if (name === "Agnus Dei") {
      const s = buildOrdinaryScore("AGNUS_DEI", [0, 1]);
      return s ? Object.assign(s, { f, main }) : null;
    }
    if (name === "Communion antiphon" || name === "Communion antiphon + psalm verses") {
      return Object.assign(buildProperScore("COMMUNION"), { range: [0, 1], f, main });
    }
  }
  if (c && c.id === "P1") {
    const asp = buildAspergesScore();
    if (asp) {
      const [p0, pW] = (LIVE.getP && LIVE.getP().P1) || [0, 1];
      const f = pW > 0 ? Math.max(0, Math.min(1, (t - p0) / pW)) : 0;
      return Object.assign(asp, { range: [0, 1], f, main: null });
    }
  }
  if (c && c.card === 7 && !isReq && (!P || P.showGloria)) {
    const s = buildOrdinaryScore("GLORIA", [0, 0.12]);
    if (s) return Object.assign(s, { f: 0, main: null });
  }
  if (c && c.card === 16 && !isReq && (!P || P.showCredo)) {
    const s = buildOrdinaryScore("CREDO", [0, 0.08]);
    if (s) return Object.assign(s, { f: 0, main: null });
  }
  if (c && c.card === 61) {
    const s = buildOrdinaryScore("ITE", [0, 1]);
    return s ? Object.assign(s, { f: 0, main: null }) : null;
  }
  return null;
}

function getAllDayChants() {
  const list = [];
  const push = item => { if (item && item.gabc) list.push(item); };
  push(buildAspergesScore());
  push(buildProperScore("INTROIT"));
  push(buildOrdinaryScore("KYRIE"));
  if (!isReq && (!P || P.showGloria)) push(buildOrdinaryScore("GLORIA"));
  for (const h of getProperSlotItems("GRADUAL")) {
    list.push({
      key: `GRADUAL:${h.gregobaseId || h.id || h.incipit}`,
      shortLabel: T("Gradual", "Graduel"),
      title: `${T("Gradual", "Graduel")} · ${String(h.incipit || h.title || "").replace(/\s*\(Grad\.\)\s*/i, "").trim()}`,
      gabc: h.gabc, status: "research", mode: h.mode || null,
      witness: h.witness || "Graduale Romanum (Solesmes, 1961)", sourceUrl: h.sourceUrl || null, page: h.page || null
    });
  }
  for (const h of getProperSlotItems("ALLELUIA_TRACT_SEQUENCE")) {
    const roleKey = String(h.role || "ALLELUIA").toUpperCase();
    const roleLbl = T(...(MV_LABEL[roleKey] || ["Alleluia", "Alléluia"]));
    list.push({
      key: `AL:${h.gregobaseId || h.id || h.incipit}`,
      shortLabel: roleLbl,
      title: `${roleLbl} · ${String(h.incipit || h.title || "").trim()}`,
      gabc: h.gabc, status: "research", mode: h.mode || null,
      witness: h.witness || "Graduale Romanum (Solesmes, 1961)", sourceUrl: h.sourceUrl || null, page: h.page || null
    });
  }
  if (!isReq && (!P || P.showCredo)) push(buildOrdinaryScore("CREDO"));
  push(buildProperScore("OFFERTORY"));
  push(buildOrdinaryScore("SANCTUS_BENEDICTUS", [0, 1], "Sanctus–Benedictus"));
  push(buildOrdinaryScore("AGNUS_DEI"));
  push(buildProperScore("COMMUNION"));
  if (!isReq) push(buildOrdinaryScore("ITE"));
  return list;
}

async function engraveRibbon(gabc) {
  if (RIBBON_CACHE.has(gabc)) return RIBBON_CACHE.get(gabc);
  try {
    const exsurge = await loadOfflineExsurge(document);
    const ctx = new exsurge.ChantContext();
    ctx.staffLineColor = "#7a6a52";
    ctx.neumeLineColor = "#1a1307";
    ctx.dividerLineColor = "#5a4a34";
    ctx.rubricColor = "#8b2c24";
    ctx.textColor = "#1a1307";
    const sep = String(gabc).indexOf("%%");
    const header = sep >= 0 ? String(gabc).slice(0, sep) : "";
    const rawBody = sep >= 0 ? String(gabc).slice(sep + 2) : String(gabc);
    const cleanBody = rawBody
      .replace(/\(z0?::/g, "(::")
      .replace(/\(z0?\)/g, "")
      .replace(/\(Z\)/g, "")
      .replace(/\r?\n\s*\r?\n+/g, " ")
      .replace(/\r?\n/g, " ")
      .replace(/[ \t]{2,}/g, " ")
      .trim();
    const ribbonGabc = sep >= 0 ? `${header}%%\n${cleanBody}` : cleanBody;
    const mappings = exsurge.Gabc.createMappingsFromSource(ctx, ribbonGabc);
    const score = new exsurge.ChantScore(ctx, mappings, true);
    await new Promise((resolve, reject) => {
      try {
        if (typeof score.performLayoutAsync === "function") score.performLayoutAsync(ctx, resolve, reject);
        else { score.performLayout(ctx); resolve(); }
      } catch (e) { reject(e); }
    });
    await new Promise((resolve, reject) => {
      try { score.layoutChantLines(ctx, 100000, resolve); }
      catch (e) { reject(e); }
    });

    // Crop trailing empty staff lines to the real ink extent of the notations & lyrics!
    const line = score.lines && score.lines[0];
    let maxRight = 0;
    const scanBounds = (el, ox = 0) => {
      if (!el) return;
      if (el.bounds && Number.isFinite(el.bounds.x) && Number.isFinite(el.bounds.width)) {
        maxRight = Math.max(maxRight, ox + el.bounds.x + el.bounds.width);
      }
    };
    if (Array.isArray(score.notations)) {
      for (const n of score.notations) {
        if (!n) continue;
        scanBounds(n, 0);
        const nx = n.bounds && Number.isFinite(n.bounds.x) ? n.bounds.x : 0;
        if (Array.isArray(n.lyrics)) {
          for (const ly of n.lyrics) scanBounds(ly, nx);
        }
      }
    }
    const cropW = Math.max(240, Math.ceil((maxRight > 0 ? maxRight : 1200) + 40));
    if (line) {
      line.staffRight = cropW;
      if (line.bounds) line.bounds.width = cropW;
      if (line.notationBounds) line.notationBounds.width = Math.max(100, cropW - (line.staffLeft || 0));
    }
    if (score.bounds) score.bounds.width = cropW;

    const svg = score.createSvgNode(ctx);
    if (!svg) throw new Error("Exsurge emitted no SVG");

    // Also clamp any staffLine rect/line that Exsurge drew across the full 100000 width
    svg.querySelectorAll(".staffLine").forEach(el => {
      if (el.tagName.toLowerCase() === "rect") el.setAttribute("width", String(cropW));
      if (el.tagName.toLowerCase() === "line") el.setAttribute("x2", String(cropW));
    });

    const vb = (svg.getAttribute("viewBox") || "").trim().split(/[\s,]+/).map(Number);
    const vbX = vb.length === 4 && Number.isFinite(vb[0]) ? vb[0] : 0;
    const vbY = vb.length === 4 && Number.isFinite(vb[1]) ? vb[1] : 0;
    const vbH = vb.length === 4 && vb[3] > 0 ? vb[3] : Number(svg.getAttribute("height")) || 120;
    svg.setAttribute("viewBox", `${vbX} ${vbY} ${cropW} ${vbH}`);

    const targetH = 104;
    const displayW = Math.max(160, Math.round(cropW * (targetH / vbH)));
    svg.setAttribute("height", String(targetH));
    svg.setAttribute("width", String(displayW));
    svg.setAttribute("preserveAspectRatio", "xMinYMid meet");
    svg.style.width = displayW + "px";
    svg.style.height = targetH + "px";
    svg.style.display = "block";
    svg.style.flex = "none";
    const res = { svgHtml: svg.outerHTML, width: displayW };
    RIBBON_CACHE.set(gabc, res);
    return res;
  } catch (err) {
    console.warn("[mass-live-bridge] Exsurge ribbon fallback:", err);
    try {
      const r = LIVE.renderGabc(gabc, { h: 100, ink: "#1a1307", txt: "#2b2113" });
      const res = { svgHtml: r.svg, width: r.w };
      RIBBON_CACHE.set(gabc, res);
      return res;
    } catch {
      return null;
    }
  }
}

function syncMhdTools(sc, liveExpected) {
  const mhd = document.querySelector("#mbox .mhd");
  if (!mhd) return;
  let tools = mhd.querySelector(".ao-schola-tools");
  if (!tools) {
    tools = document.createElement("span");
    tools.className = "ao-schola-tools";
    const step = mhd.querySelector(".ao-step");
    if (step) mhd.insertBefore(tools, step);
    else mhd.appendChild(tools);
  }
  const bits = [];
  if (!scholaPinned && sc && Array.isArray(sc.subChants) && sc.subChants.length > 1) {
    sc.subChants.forEach((sub, idx) => {
      bits.push(`<button type="button" class="ao-schola-sub${idx === sc.subIdx ? " on" : ""}" data-ao-sub="${idx}">${esc(sub.tabLabel)}</button>`);
    });
  }
  if (scholaPinned) {
    const target = liveExpected && liveExpected.shortLabel ? ` · ${liveExpected.shortLabel}` : "";
    const cls = liveExpected && liveExpected.key !== pinnedScoreKey ? "ao-schola-sync" : "ao-schola-sync pinned-idle";
    bits.push(`<button type="button" class="${cls}" data-ao-sync="1" title="${esc(T("Rejoin the Priest’s live timeline", "Rejoindre la chronologie du prêtre"))}">↺ ${esc(T("Sync", "Sync") + target)}</button>`);
  }
  const shown = scholaPinned ? pinnedScore : sc;
  if (shown && shown.gabc) {
    bits.push(`<button type="button" class="ao-schola-exp" data-ao-expand-score="1" aria-label="${esc(T("Expand full-screen music sheet", "Ouvrir la partition plein écran"))}">⤢</button>`);
  }
  const nextHtml = bits.join("");
  if (nextHtml !== lastToolsHtml) {
    lastToolsHtml = nextHtml;
    tools.innerHTML = nextHtml;
  }
}

function renderScholaHeader(sc, pinned = false) {
  const mlab = document.getElementById("mlab");
  if (!mlab || !sc) return;
  const badge = pinned
    ? `<span class="ao-schola-badge pin">${esc(T("Pinned", "Épinglé"))}</span>`
    : sc.status === "approved"
      ? `<span class="ao-schola-badge ok">${esc(T("Approved", "Approuvé"))}</span>`
      : sc.status === "research"
        ? `<span class="ao-schola-badge">${esc(T("Research", "Recherche"))}</span>`
        : `<span class="ao-schola-badge">${esc(T("Text only", "Texte seul"))}</span>`;
  const nextHtml = `<span class="k">SCHOLA</span><b>${esc(sc.title)}</b>${badge}`;
  if (nextHtml !== lastHeaderHtml) {
    lastHeaderHtml = nextHtml;
    mlab.innerHTML = nextHtml;
  }
}

function setRibbonScroll(mscr, left) {
  if (Math.abs(mscr.scrollLeft - left) < 2) return;
  programmaticScrollUntil = performance.now() + 140;
  mscr.scrollLeft = left;
}

function updateSchola(c, t, box) {
  const mlab = document.getElementById("mlab");
  const mtrack = document.getElementById("mtrack");
  const mscr = document.getElementById("mscr");
  const phead = box.querySelector(".phead");
  if (!mlab || !mtrack || !mscr) return false;

  if (LIVE.st.form === "low") {
    document.body.classList.add("ao-low-mass");
    document.body.classList.remove("ao-schola-quiet");
    box.classList.add("quiet");
    scholaPinned = false;
    mscr.classList.remove("is-pinned");
    if (phead) phead.classList.remove("is-pinned");
    syncMhdTools(null, null);
    const v = c && c.voice ? c.voice.low : "X";
    const status =
      v === "S" || v === "Q"
        ? T("Low Mass · Priest in secret", "Messe basse · Prêtre à voix basse")
        : T("Low Mass · Priest aloud", "Messe basse · Prêtre à voix haute");
    const statusHtml = `<b>${esc(status)}</b>`;
    if (statusHtml !== lastHeaderHtml) { lastHeaderHtml = statusHtml; mlab.innerHTML = statusHtml; }
    lastScholaKey = "LOW:" + v;
    return true;
  }

  document.body.classList.remove("ao-low-mass");
  const main = LIVE.mainSchola ? LIVE.mainSchola(t).main : null;
  const sc = findScoreForScholaBlock(main, c, t);

  // If the user manually pinned the music sheet, keep their chant and scroll position untouched!
  if (scholaPinned && pinnedScore && pinnedScore.gabc) {
    document.body.classList.remove("ao-schola-quiet");
    box.classList.remove("quiet");
    mscr.classList.add("is-pinned");
    if (phead) phead.classList.add("is-pinned");
    renderScholaHeader(pinnedScore, true);
    syncMhdTools(pinnedScore, sc);
    return true;
  }

  mscr.classList.remove("is-pinned");
  if (phead) phead.classList.remove("is-pinned");

  if (!sc) {
    document.body.classList.add("ao-schola-quiet");
    box.classList.add("quiet");
    currentScore = null;
    currentScoreKey = null;
    syncMhdTools(null, null);
    const v = c && c.voice ? c.voice.sung : "X";
    const status =
      v === "S" || v === "Q"
        ? T("Priest in secret · Silence", "Prêtre à voix basse · Silence")
        : v === "C"
          ? T("Priest sings", "Le prêtre chante")
          : T("Schola silent", "Schola silencieuse");
    const statusHtml = `<b>${esc(status)}</b>`;
    if (statusHtml !== lastHeaderHtml) { lastHeaderHtml = statusHtml; mlab.innerHTML = statusHtml; }
    lastScholaKey = "QUIET:" + v;
    return true;
  }

  if (!sc.gabc) {
    document.body.classList.add("ao-schola-quiet");
    box.classList.add("quiet");
    currentScore = sc;
    currentScoreKey = sc.key;
    syncMhdTools(sc, sc);
    renderScholaHeader(sc, false);
    lastScholaKey = "TXT:" + sc.key;
    return true;
  }

  document.body.classList.remove("ao-schola-quiet");
  box.classList.remove("quiet");
  currentScore = sc;
  currentScoreKey = sc.key;
  renderScholaHeader(sc, false);
  syncMhdTools(sc, sc);

  const lo = sc.range ? sc.range[0] : 0;
  const hi = sc.range ? sc.range[1] : 1;
  const fr = lo + (sc.f || 0) * (hi - lo);

  if (lastScholaKey !== sc.key) {
    lastScholaKey = sc.key;
    const req = ++ribbonReqId;
    const padL = Math.round((mscr.clientWidth || 360) * 0.3);
    const padR = Math.round((mscr.clientWidth || 360) * 0.7);
    const maxScroll = w => Math.max(0, w - 40);
    if (RIBBON_CACHE.has(sc.gabc)) {
      const r = RIBBON_CACHE.get(sc.gabc);
      currentRibbonWidth = r.width;
      mtrack.innerHTML = `<div style="width:${padL}px;flex:none"></div>${r.svgHtml}<div style="width:${padR}px;flex:none"></div>`;
      setRibbonScroll(mscr, Math.min(maxScroll(r.width), Math.round(fr * currentRibbonWidth)));
    } else {
      mtrack.innerHTML = `<div style="width:${padL}px;flex:none"></div><div class="ao-schola-loading">${esc(T("Engraving score…", "Gravure de la partition…"))}</div><div style="width:${padR}px;flex:none"></div>`;
      void engraveRibbon(sc.gabc).then(r => {
        if (!r || req !== ribbonReqId || scholaPinned) return;
        currentRibbonWidth = r.width;
        const pL = Math.round((mscr.clientWidth || 360) * 0.3);
        const pR = Math.round((mscr.clientWidth || 360) * 0.7);
        mtrack.innerHTML = `<div style="width:${pL}px;flex:none"></div>${r.svgHtml}<div style="width:${pR}px;flex:none"></div>`;
        setRibbonScroll(mscr, Math.min(maxScroll(r.width), Math.round(fr * currentRibbonWidth)));
      });
    }
  } else if (currentRibbonWidth > 0 && !scholaPinned) {
    const maxScroll = Math.max(0, currentRibbonWidth - 40);
    setRibbonScroll(mscr, Math.min(maxScroll, Math.round(fr * currentRibbonWidth)));
  }
  return true;
}

function unpinSchola() {
  scholaPinned = false;
  pinnedScore = null;
  pinnedScoreKey = null;
  currentSubChantIdx = null;
  lastScholaKey = null;
  const box = document.getElementById("mbox");
  if (box && LIVE.getTNow) {
    const t = LIVE.getTNow();
    const L = LIVE.cards();
    const PP = LIVE.getP();
    let cur = L[0];
    for (const c of L) if (PP[c.id] && PP[c.id][0] + PP[c.id][1] > t) { cur = c; break; }
    updateSchola(cur, t, box);
  }
}

/* ---------- 3b. Expandable Full-Screen Multi-Line Exsurge Music Sheet + Pitch Pipe + Print ---------- */
const MODE_PITCH = {
  "1": { note: "D", hz: 293.66 }, "2": { note: "D", hz: 293.66 },
  "3": { note: "E", hz: 329.63 }, "4": { note: "E", hz: 329.63 },
  "5": { note: "F", hz: 349.23 }, "6": { note: "F", hz: 349.23 },
  "7": { note: "G", hz: 392.00 }, "8": { note: "G", hz: 392.00 }
};
let pitchCtx = null;
let pitchStopTimer = null;
let pitchActiveBtn = null;
let activeSheetItem = null;

function stopPitchPipe() {
  if (pitchStopTimer) { clearTimeout(pitchStopTimer); pitchStopTimer = null; }
  if (pitchCtx) { try { pitchCtx.close(); } catch {} pitchCtx = null; }
  if (pitchActiveBtn) { pitchActiveBtn.classList.remove("playing"); pitchActiveBtn = null; }
}

function playPitchPipe(mode, btn) {
  if (pitchCtx) { stopPitchPipe(); return; }
  const info = MODE_PITCH[String(mode || "").replace(/\D+/g, "")] || { note: "F", hz: 349.23 };
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    pitchCtx = new AC();
    const now = pitchCtx.currentTime;
    const gain = pitchCtx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 1.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);
    gain.connect(pitchCtx.destination);
    const o1 = pitchCtx.createOscillator();
    o1.type = "triangle"; o1.frequency.value = info.hz;
    const o2 = pitchCtx.createOscillator();
    o2.type = "sine"; o2.frequency.value = info.hz * 2;
    const g2 = pitchCtx.createGain(); g2.gain.value = 0.22;
    o1.connect(gain); o2.connect(g2); g2.connect(gain);
    o1.start(now); o2.start(now);
    o1.stop(now + 1.95); o2.stop(now + 1.95);
    if (btn) { btn.classList.add("playing"); pitchActiveBtn = btn; }
    pitchStopTimer = setTimeout(stopPitchPipe, 2000);
  } catch { stopPitchPipe(); }
}

function printChantSheet() {
  stopPitchPipe();
  document.body.classList.add("ao-print-score");
  const cleanup = () => document.body.classList.remove("ao-print-score");
  window.addEventListener("afterprint", cleanup, { once: true });
  setTimeout(() => { try { window.print(); } catch { cleanup(); } }, 80);
  setTimeout(cleanup, 6000);
}

function ensureChantSheet() {
  let el = document.getElementById("aoChantSheet");
  if (el) return el;
  el = document.createElement("div");
  el.id = "aoChantSheet";
  el.className = "ao-chant-sheet";
  el.hidden = true;
  el.innerHTML =
    `<div class="ao-cs-hd">` +
    `<div class="ao-cs-meta"><b id="aoCsTitle"></b><small id="aoCsSub"></small></div>` +
    `<div class="ao-cs-acts">` +
    `<button type="button" class="ao-cs-act" id="aoCsPitch" aria-label="${esc(T("Play starting pitch", "Écouter la note de départ"))}">♪ F</button>` +
    `<button type="button" class="ao-cs-act" id="aoCsPrint" aria-label="${esc(T("Print music sheet", "Imprimer la partition"))}">⎙</button>` +
    `<button type="button" class="ao-cs-close" id="aoCsClose" aria-label="${esc(T("Close music sheet", "Fermer la partition"))}">×</button>` +
    `</div>` +
    `</div>` +
    `<div class="ao-cs-tabs" id="aoCsTabs"></div>` +
    `<div class="ao-cs-body"><div class="ao-cs-card" id="aoCsCard"></div><div class="ao-cs-ft" id="aoCsFt"></div></div>`;
  document.body.appendChild(el);
  el.querySelector("#aoCsPitch").addEventListener("click", e => {
    playPitchPipe(activeSheetItem && activeSheetItem.mode, e.currentTarget);
  });
  el.querySelector("#aoCsPrint").addEventListener("click", printChantSheet);
  el.querySelector("#aoCsClose").addEventListener("click", () => {
    stopPitchPipe();
    el.hidden = true;
    sheetEngraver?.destroy?.();
    sheetEngraver = null;
  });
  el.querySelector("#aoCsTabs").addEventListener("click", e => {
    const tb = e.target.closest("[data-cs-idx]");
    if (!tb) return;
    const all = getAllDayChants();
    const item = all[+tb.dataset.csIdx];
    if (item) renderChantSheetItem(item, all);
  });
  return el;
}

function renderChantSheetItem(item, all) {
  const el = ensureChantSheet();
  stopPitchPipe();
  activeSheetItem = item;
  sheetOpenKey = item.key;
  el.querySelector("#aoCsTitle").textContent = item.title;
  const pitchInfo = MODE_PITCH[String(item.mode || "").replace(/\D+/g, "")] || { note: "F", hz: 349.23 };
  const pBtn = el.querySelector("#aoCsPitch");
  if (pBtn) pBtn.textContent = `♪ ${pitchInfo.note}`;
  const subParts = [];
  if (item.mode) subParts.push(T("Mode " + item.mode, "Mode " + item.mode));
  subParts.push(item.status === "approved"
    ? T("Approved transcription", "Transcription approuvée")
    : T("Research transcription · not facsimile-approved", "Transcription de recherche · non validée sur fac-similé"));
  el.querySelector("#aoCsSub").textContent = subParts.join(" · ");

  el.querySelector("#aoCsTabs").innerHTML = all.map((ch, idx) =>
    `<button type="button" data-cs-idx="${idx}" class="${ch.key === item.key ? "on" : ""}">${esc(ch.shortLabel)}</button>`
  ).join("");

  const card = el.querySelector("#aoCsCard");
  card.innerHTML = `<p style="font:italic 15px var(--serif);color:#5b4d37;margin:12px">${esc(T("Engraving score…", "Gravure de la partition…"))}</p>`;

  const ft = [];
  if (item.witness) ft.push(`<span>${esc(item.witness)}${item.page ? ", p. " + esc(item.page) : ""}</span>`);
  if (item.sourceUrl) ft.push(`<a href="${esc(item.sourceUrl)}" target="_blank" rel="noopener noreferrer">GregoBase ↗</a>`);
  el.querySelector("#aoCsFt").innerHTML = ft.join("");

  sheetEngraver?.destroy?.();
  sheetEngraver = createOfflineChantEngraver({ viewport: card });
  void sheetEngraver.engrave(item.gabc).catch(() => {
    try {
      const r = LIVE.renderGabc(item.gabc, { h: 110, ink: "#1a1307", txt: "#2b2113" });
      card.innerHTML = `<div style="overflow-x:auto">${r.svg}</div>`;
    } catch {
      card.innerHTML = `<p style="font:italic 15px var(--serif);color:#5b4d37">${esc(T("Notation unavailable offline.", "Notation indisponible hors ligne."))}</p>`;
    }
  });
}
let sheetResizeRaf = 0;
window.addEventListener("resize", () => {
  if (!sheetEngraver || sheetResizeRaf) return;
  sheetResizeRaf = requestAnimationFrame(() => {
    sheetResizeRaf = 0;
    const el = document.getElementById("aoChantSheet");
    if (el && !el.hidden) void sheetEngraver?.reflow?.();
  });
});

function openChantSheet() {
  const el = ensureChantSheet();
  const all = getAllDayChants();
  const shown = scholaPinned && pinnedScore ? pinnedScore : currentScore;
  const start = (shown && all.find(x => x.key === shown.key)) || (shown && shown.gabc ? shown : all[0]);
  if (!start) return;
  el.hidden = false;
  renderChantSheetItem(start, all);
}

function bindScholaScrollPinning() {
  window.__AO_LIVE_SCHOLA_SCROLL = true;
  const mscr = document.getElementById("mscr");
  if (!mscr || mscr.dataset.aoPinBound) return;
  mscr.dataset.aoPinBound = "1";
  mscr.addEventListener("scroll", () => {
    if (performance.now() < programmaticScrollUntil) return;
    if (LIVE.st.form === "low" || !currentScore || !currentScore.gabc) return;
    scholaPinned = true;
    pinnedScore = currentScore;
    pinnedScoreKey = currentScore.key;
    pinnedScrollLeft = mscr.scrollLeft;
    const box = document.getElementById("mbox");
    const phead = box && box.querySelector(".phead");
    mscr.classList.add("is-pinned");
    if (phead) phead.classList.add("is-pinned");
    renderScholaHeader(pinnedScore, true);
    const t = LIVE.getTNow ? LIVE.getTNow() : 0;
    const main = LIVE.mainSchola ? LIVE.mainSchola(t).main : null;
    syncMhdTools(pinnedScore, findScoreForScholaBlock(main, null, t));
  }, { passive: true });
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
  if (isReq && c.card === 1) return T("At the Foot of the Altar", "Au bas de l’autel");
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
    `<div class="sk">${esc(T("KYRIALE (ORDINARY)", "KYRIALE (ORDINAIRE)"))}</div>` +
    `<div class="ao-kyriale-grid">` +
    KYRIALE_CHOICES.map(k => `<button type="button" data-ao-ky="${k.id}" class="${sel.KYRIE === k.id ? "on" : ""}">${esc(lang === "fr" ? k.labelFr : k.label)}</button>`).join("") +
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
    const kb = e.target.closest("[data-ao-ky]");
    if (kb) {
      applyKyrialeChoice(kb.dataset.aoKy);
      scholaPinned = false; lastScholaKey = null;
      LIVE.rebuild();
      sc.querySelector(".ao-live-actions")?.remove(); LIVE.openSheet(); return;
    }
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

// Tap-to-translate handler + Schola sync/expand/sub-chant + Catena Aurea drawer
document.addEventListener("click", async e => {
  const syncBtn = e.target.closest("[data-ao-sync]");
  if (syncBtn) { unpinSchola(); return; }
  const expBtn = e.target.closest("[data-ao-expand-score]");
  if (expBtn) { openChantSheet(); return; }
  const subBtn = e.target.closest("[data-ao-sub]");
  if (subBtn) {
    currentSubChantIdx = +subBtn.dataset.aoSub;
    scholaPinned = false; lastScholaKey = null;
    const box = document.getElementById("mbox");
    if (box && LIVE.getTNow) {
      const t = LIVE.getTNow();
      const L = LIVE.cards();
      const PP = LIVE.getP();
      let cur = L[0];
      for (const c of L) if (PP[c.id] && PP[c.id][0] + PP[c.id][1] > t) { cur = c; break; }
      updateSchola(cur, t, box);
    }
    return;
  }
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
  window.__AO_LIVE_BRIDGED = true;
  if (window.__AO_LIVE_FALLBACK_T) { clearTimeout(window.__AO_LIVE_FALLBACK_T); window.__AO_LIVE_FALLBACK_T = 0; }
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
  bindScholaScrollPinning();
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
