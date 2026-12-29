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
let displayMode = ["smart", "tap", "both", "la"].includes(Q.display) ? Q.display : "smart";
let animMode = ["3d", "2d", "text"].includes(Q.anim) ? Q.anim : "3d";
let viewMode = (Q.view === "missal" || Q.mode === "missal") ? "missal" : "live";
let c55Mode = Q.c55 === "on" ? "on" : "off";
let serveMode = ["off", "dialogue", "server"].includes(Q.serve) ? Q.serve : "off";
let rubricMode = ["minimal", "full"].includes(Q.rubrics) ? Q.rubrics : "minimal";
let scholaTheme = ["parchment", "night"].includes(Q.staff) ? Q.staff : "parchment";
let textScale = [0.9, 1, 1.15, 1.3].includes(+Q.fs) ? +Q.fs : 1;
let missalCols = ["auto", "1", "2"].includes(Q.cols) ? Q.cols : "auto";
let partBarOpen = false;
let scholaCollapsed = Q.dock === "0";
let scholaPickMode = null;
let activeVotiveId = Q.votive || null;
let outOfRangeDate = null;
let currentEntry = null;
let DAY_BASE = null;
let VPACK = null;
let userKyriale = Q.ky || null;
let userCredo = Q.cr || null;
try {
  const saved = JSON.parse(sessionStorage.getItem("ao.masslive.prefs") || "{}");
  if (!Q.display && ["smart", "tap", "both", "la"].includes(saved.displayMode)) displayMode = saved.displayMode;
  if (!Q.anim && ["3d", "2d", "text"].includes(saved.animMode)) animMode = saved.animMode;
  if (!Q.view && !Q.mode && ["live", "missal"].includes(saved.viewMode)) viewMode = saved.viewMode;
  if (!Q.c55 && ["off", "on"].includes(saved.c55)) c55Mode = saved.c55;
  if (!Q.serve && ["off", "dialogue", "server"].includes(saved.serveMode)) serveMode = saved.serveMode;
  if (!Q.rubrics && ["minimal", "full"].includes(saved.rubricMode)) rubricMode = saved.rubricMode;
  if (!Q.staff && ["parchment", "night"].includes(saved.scholaTheme)) scholaTheme = saved.scholaTheme;
  if (!Q.fs && [0.9, 1, 1.15, 1.3].includes(+saved.textScale)) textScale = +saved.textScale;
  if (!Q.cols && ["auto", "1", "2"].includes(saved.missalCols)) missalCols = saved.missalCols;
  if (!Q.dock && typeof saved.scholaCollapsed === "boolean") scholaCollapsed = saved.scholaCollapsed;
  if (!Q.ky && saved.kyriale) userKyriale = saved.kyriale;
  if (!Q.cr && saved.credo) userCredo = saved.credo;
} catch {}
const TEXT_SCALES = [0.9, 1, 1.15, 1.3];
const savePrefs = () => {
  try {
    sessionStorage.setItem("ao.masslive.prefs", JSON.stringify({
      displayMode, animMode, viewMode, c55: c55Mode, serveMode, rubricMode, scholaTheme, textScale, missalCols, scholaCollapsed, kyriale: userKyriale, credo: userCredo
    }));
  } catch {}
};

const CREDO_CHOICES = [
  { id: "CREDO_01", label: "Credo I", labelFr: "Credo I" },
  { id: "CREDO_03", label: "Credo III", labelFr: "Credo III" },
  { id: "CREDO_04", label: "Credo IV", labelFr: "Credo IV" }
];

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
const fmtLitText = v =>
  br(v)
    .replace(/✠/g, '<span class="ao-cx">✠</span>')
    .replace(/(^|<br>)(\s*)(S\.|P\.|D\.|℣\.?|V\.)(\s+)/g, '$1$2<span class="ao-sp cel">$3</span>$4')
    .replace(/(^|<br>)(\s*)(M\.|℟\.?|R\.|C\.)(\s+)/g, '$1$2<span class="ao-sp resp">$3</span>$4');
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
let lastMarkKey = null;
let lastMarkCardId = null;
let lastPartSec = null;
let lastRailLHtml = null;
let lastRailRHtml = null;
let railToastTimer = 0;

/* ---------- 0. Discrete Mode Bar, 6-Part Fast Section Jumper, Text Strip & Rail Toast ---------- */
const PART_JUMPS = [
  { id: "pre", en: "Prep", fr: "Prép.", secs: ["pre"], first: "P1" },
  { id: "cat", en: "Word", fr: "Parole", secs: ["cat"], first: "C01" },
  { id: "off", en: "Offert.", fr: "Offert.", secs: ["off"], first: "C20" },
  { id: "can", en: "Canon", fr: "Canon", secs: ["can"], first: "C30" },
  { id: "com", en: "Comm.", fr: "Comm.", secs: ["com"], first: "C46" },
  { id: "end", en: "End", fr: "Fin", secs: ["end", "post"], first: "C61" }
];

function ensureChromeControls() {
  const hs = document.querySelector(".hstatic");
  if (hs && !document.getElementById("aoModebar")) {
    const mb = document.createElement("div");
    mb.id = "aoModebar";
    mb.className = "ao-modebar";
    hs.appendChild(mb);
  }
  if (hs && !document.getElementById("aoPartbar")) {
    const pb = document.createElement("div");
    pb.id = "aoPartbar";
    pb.className = "ao-partbar";
    pb.hidden = !partBarOpen;
    pb.setAttribute("role", "navigation");
    hs.appendChild(pb);
  }
  const ttl = document.getElementById("title");
  if (ttl && !ttl.dataset.aoPartToggle) {
    ttl.dataset.aoPartToggle = "1";
    ttl.setAttribute("role", "button");
    ttl.setAttribute("tabindex", "0");
    ttl.setAttribute("aria-expanded", String(!!partBarOpen));
    ttl.setAttribute("aria-label", T("Jump to part of Mass", "Aller à une partie de la messe"));
  }
  if (hs && !document.getElementById("aoTextStrip")) {
    const tsEl = document.createElement("div");
    tsEl.id = "aoTextStrip";
    tsEl.className = "ao-text-strip";
    hs.appendChild(tsEl);
  }
  if (!document.getElementById("aoRailToast")) {
    const toast = document.createElement("div");
    toast.id = "aoRailToast";
    toast.className = "ao-rail-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }
}

function syncPartBar(activeSection) {
  const pb = document.getElementById("aoPartbar");
  if (!pb) return;
  const activePart = PART_JUMPS.find(p => p.secs.includes(activeSection))?.id || "pre";
  if (lastPartSec === activePart + ":" + lang) return;
  lastPartSec = activePart + ":" + lang;
  pb.setAttribute("aria-label", T("Jump to part of Mass", "Aller à une partie de la messe"));
  pb.innerHTML = PART_JUMPS.map(p =>
    `<button type="button" data-ao-part="${p.id}" class="${p.id === activePart ? "on" : ""}">${esc(T(p.en, p.fr))}</button>`
  ).join("");
}

function showRailToast(msg) {
  if (!msg) return;
  ensureChromeControls();
  const toast = document.getElementById("aoRailToast");
  if (!toast) return;
  const mbox = document.getElementById("mbox");
  if (mbox) {
    const r = mbox.getBoundingClientRect();
    if (r.top > 80 && r.top < window.innerHeight) {
      toast.style.bottom = Math.max(12, Math.round(window.innerHeight - r.top + 10)) + "px";
    }
  }
  toast.textContent = msg;
  toast.classList.add("on");
  if (railToastTimer) clearTimeout(railToastTimer);
  railToastTimer = setTimeout(() => toast.classList.remove("on"), 2600);
}

function syncModeBar() {
  ensureChromeControls();
  document.documentElement.lang = lang;
  document.documentElement.style.setProperty("--ao-fs", String(textScale));
  document.body.classList.toggle("ao-missal-mode", viewMode === "missal");
  document.body.classList.toggle("ao-missal-1col", viewMode === "missal" && missalCols === "1");
  document.body.classList.toggle("ao-missal-2col", viewMode === "missal" && missalCols === "2");
  document.body.classList.toggle("ao-stage-text", viewMode === "live" && animMode === "text");
  document.body.classList.toggle("ao-schola-min", !!scholaCollapsed && viewMode === "live");
  document.body.classList.toggle("ao-schola-night", scholaTheme === "night");
  const pbEl = document.getElementById("aoPartbar");
  if (pbEl) pbEl.hidden = !partBarOpen;
  const ttlEl = document.getElementById("title");
  if (ttlEl) ttlEl.setAttribute("aria-expanded", String(!!partBarOpen));
  const mb = document.getElementById("aoModebar");
  if (!mb) return;
  const rightHtml =
    viewMode === "missal"
      ? `<div class="ao-mb-right">` +
        `<div class="ao-mb-grp" role="group" aria-label="${esc(T("Missal columns", "Colonnes du missel"))}">` +
        `<button type="button" data-ao-cols="1" class="${missalCols === "1" || (missalCols === "auto" && window.innerWidth < 540) ? "on" : ""}">1-Col</button>` +
        `<button type="button" data-ao-cols="2" class="${missalCols === "2" || (missalCols === "auto" && window.innerWidth >= 540) ? "on" : ""}">2-Col</button>` +
        `</div>` +
        `<div class="ao-mb-fs" role="group" aria-label="${esc(T("Text size", "Taille du texte"))}">` +
        `<button type="button" data-ao-fs="-1" aria-label="${esc(T("Smaller text", "Texte plus petit"))}">A−</button>` +
        `<button type="button" data-ao-fs="1" aria-label="${esc(T("Larger text", "Texte plus grand"))}">A+</button>` +
        `</div>` +
        `<button type="button" class="ao-mb-print" data-ao-print-missal="1" aria-label="${esc(T("Print", "Imprimer"))}">⎙</button>` +
        `</div>`
      : `<div class="ao-mb-right">` +
        `<div class="ao-mb-grp" role="group" aria-label="${esc(T("Sanctuary view", "Vue du sanctuaire"))}">` +
        `<button type="button" data-ao-anim="3d" class="${animMode === "3d" ? "on" : ""}">3D</button>` +
        `<button type="button" data-ao-anim="2d" class="${animMode === "2d" ? "on" : ""}">2D</button>` +
        `<button type="button" data-ao-anim="text" class="${animMode === "text" ? "on" : ""}">${esc(T("Text", "Texte"))}</button>` +
        `</div>` +
        `</div>`;
  mb.innerHTML =
    `<div class="ao-mb-grp" role="group" aria-label="${esc(T("Reading mode", "Mode de lecture"))}">` +
    `<button type="button" data-ao-view="live" class="${viewMode === "live" ? "on" : ""}">LIVE</button>` +
    `<button type="button" data-ao-view="missal" class="${viewMode === "missal" ? "on" : ""}">${esc(T("Missal", "Missel"))}</button>` +
    `</div>` +
    rightHtml;
  const curSec = LIVE && LIVE.cardAt && LIVE.getT && LIVE.getT() > 0 ? LIVE.cardAt(LIVE.getTNow())?.section : "pre";
  syncPartBar(curSec);
  const tsEl = document.getElementById("aoTextStrip");
  if (tsEl && animMode === "text" && LIVE && LIVE.strip && LIVE.cardAt && LIVE.getT && LIVE.getT() > 0) {
    tsEl.innerHTML = LIVE.strip(LIVE.cardAt(LIVE.getTNow()), 12);
  }
}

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
  const todayIso = new Date().toISOString().slice(0, 10);
  const requested = currentDate;
  let date = currentDate || todayIso;
  if (Q.req === "1") {
    const reqs = ds.filter(d => d.requiem);
    const cur = ds.find(d => d.date === date);
    if (reqs.length && !(cur && cur.requiem)) {
      date = (reqs.find(d => d.date >= date) || reqs[reqs.length - 1]).date;
    }
  }
  if (!ds.find(d => d.date === date)) {
    if (requested) outOfRangeDate = requested;
    date = (ds.find(d => d.date >= date) || ds[ds.length - 1])?.date || date;
  } else {
    outOfRangeDate = null;
  }
  currentDate = date;
  const month = (date || "").slice(0, 7);
  const entry = ds.find(d => d.date === date);
  currentEntry = entry || null;
  const [ps, proper] = await Promise.all([
    month ? loadScorePack(month) : Promise.resolve({ days: {} }),
    entry && entry.status === "READY"
      ? ((currentFi = Q.fi != null && entry.files[+Q.fi] ? +Q.fi : entry.defaultIndex), properFile(entry.files[currentFi].file))
      : Promise.resolve(null)
  ]);
  PS = ps && typeof ps === "object" ? ps : { days: {} };
  PS.days = Object.assign({}, PS.days || {});
  DAY_BASE = proper;
  P = proper;
  if (activeVotiveId && DAY_BASE) {
    const v = await votiveFor(activeVotiveId);
    if (v && v.ok) {
      P = { ...v.data, rank: DAY_BASE.rank, commemorations: [], showGloria: v.gloria, showCredo: false, preface: null, _votive: v };
    } else {
      activeVotiveId = null;
    }
  }
  return entry;
}

/* ---------- 0b. Votive Masses (IV class, RG 387–389, ported from mass-reader.js) ---------- */
function easterOf(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  return Date.UTC(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, (h + l - 7 * m + 114) % 31 + 1);
}
function canonWindow(iso) {
  if (!iso) return null;
  const md = iso.slice(5);
  const t = Date.parse(iso + "T00:00:00Z");
  const off = Math.round((t - easterOf(+iso.slice(0, 4))) / 864e5);
  if (md >= "12-25" || md === "01-01") return { k: "nat", hanc: false, labelEn: "Christmas & Octave (RGMR 501)", labelFr: "Noël et Octave (RGMR 501)" };
  if (md === "01-06") return { k: "epi", hanc: false, labelEn: "Epiphany (RGMR 501)", labelFr: "Épiphanie (RGMR 501)" };
  if (off >= -1 && off <= 6) return { k: "pasc", hanc: true, labelEn: "Easter & Octave (RGMR 501)", labelFr: "Pâques et Octave (RGMR 501)" };
  if (off === 39) return { k: "asc", hanc: false, labelEn: "Ascension (RGMR 501)", labelFr: "Ascension (RGMR 501)" };
  if (off >= 48 && off <= 55) return { k: "pent", hanc: true, labelEn: "Pentecost & Octave (RGMR 501)", labelFr: "Pentecôte et Octave (RGMR 501)" };
  return null;
}
function lastGospelOmittedReason() {
  if (P?.sourcePath === "Sancti/12-25m3") return T("No Last Gospel at the third Mass of Christmas (RGMR 510 b).", "Pas de dernier Évangile à la troisième messe de Noël (RGMR 510 b).");
  if (isReq && LIVE.st.form === "sung" && Q.abs === "1") return T("No Last Gospel: the Absolution follows (RGMR 510 e).", "Pas de dernier Évangile : l’absoute suit (RGMR 510 e).");
  return null;
}
const loadVPack = () => VPACK || (VPACK = fetch("src/mass/votives/pack.json").then(r => r.json()));
function votiveSeason() {
  const d = currentDate || "";
  const md = d.slice(5), m = +d.slice(5, 7), t = Date.parse(d + "T00:00:00Z");
  const off = Math.round((t - easterOf(+d.slice(0, 4))) / 864e5);
  const sp = String(DAY_BASE?.sourcePath || "");
  if (/Tempora\/Adv/.test(sp)) return "advent";
  if (off >= 0 && off <= 55) return "paschal";
  if (md >= "12-25" || m === 1 || md <= "02-02") return "christmas";
  if (/Tempora\/(Quad|Sept|Sexa|Quinq)/.test(sp) || (m >= 2 && m <= 4)) return "lent";
  return "ordinary";
}
function votiveCoverage(data) {
  const ok = L => Object.values(data.slots || {}).every(x => x.status?.[L] === "READY" || x.status?.[L] === "NOT_APPLICABLE");
  return { en: ok("en"), fr: ok("fr") };
}
function votiveRule(id) {
  const sat = new Date(currentDate + "T12:00:00Z").getUTCDay() === 6;
  const cls4 = DAY_BASE?.rank === "IV class";
  if (!cls4) return { ok: false, why: T(`Allowed only on a IV-class day (today: ${DAY_BASE?.rank || "unresolved"}, RG 387–389).`, `Autorisée uniquement un jour de IVe classe (aujourd’hui : ${(DAY_BASE?.rank || "non résolu").replace("class", "classe")}, RG 387–389).`) };
  if (id === "saturday_bvm" && !sat) return { ok: false, why: T("Saturday Mass of Our Lady requires Saturday.", "La Messe de Notre-Dame requiert un samedi.") };
  return { ok: true, gloria: id === "angels" || (id === "saturday_bvm" && sat) };
}
async function votiveFor(id) {
  const pack = await loadVPack();
  const v = pack.index?.votives?.find(x => x.id === id);
  if (!v) return null;
  const f = v.files[votiveSeason()] || v.files.ordinary || Object.values(v.files)[0];
  const data = pack.files[f];
  const cov = votiveCoverage(data), rule = votiveRule(id);
  return { id, v, data, cov, ok: rule.ok && cov.en, why: rule.ok ? (cov.en ? null : T("English text not in source yet.", "Texte anglais absent des sources.")) : rule.why, gloria: !!rule.gloria };
}
async function openVotiveSheet() {
  let el = document.getElementById("aoVotiveSheet");
  if (!el) {
    el = document.createElement("div");
    el.id = "aoVotiveSheet";
    el.className = "ao-votive-sheet";
    el.innerHTML = `<div class="ao-votive-card"><div class="vh"><b id="aoVsTitle"></b><button type="button" data-ao-vclose="1" aria-label="Close">×</button></div><div class="ao-votive-rule" id="aoVsRule"></div><div class="ao-votive-list" id="aoVsList"></div></div>`;
    el.addEventListener("click", ev => { if (ev.target === el || ev.target.closest("[data-ao-vclose]")) el.hidden = true; });
    document.body.appendChild(el);
  }
  el.hidden = false;
  el.querySelector("#aoVsTitle").textContent = T("Votive Masses · IV class", "Messes votives · IVe classe");
  const is4 = DAY_BASE?.rank === "IV class";
  el.querySelector("#aoVsRule").textContent = is4
    ? T("Today is a IV-class day: an available votive Mass may be chosen (RG 387–389).", "Aujourd’hui est de IVe classe : une messe votive disponible peut être choisie (RG 387–389).")
    : T(`Today is ${DAY_BASE?.rank || "not IV class"}. Votive Masses of IV class may only be celebrated on IV-class days (RG 387–389).`, `Aujourd’hui : ${(DAY_BASE?.rank || "non IVe classe").replace("class", "classe")}. Messes votives de IVe classe réservées aux jours de IVe classe (RG 387–389).`);
  const listEl = el.querySelector("#aoVsList");
  listEl.innerHTML = `<p class="rub-p">${esc(T("Loading votive Masses…", "Chargement…"))}</p>`;
  try {
    const pack = await loadVPack();
    const rows = (pack.index?.votives || []).map(v => {
      const f = v.files[votiveSeason()] || v.files.ordinary || Object.values(v.files)[0];
      const cov = votiveCoverage(pack.files[f] || {});
      const rule = votiveRule(v.id);
      const can = rule.ok && cov.en;
      const lbl = (v.title && (v.title[lang] || v.title.en)) || (v.label && (v.label[lang] || v.label.en)) || v.id;
      const tag = !cov.en ? T("No EN source", "Sans source") : !rule.ok ? T("IV-cl. only", "IVe cl.") : activeVotiveId === v.id ? T("Active", "Active") : T("Open", "Ouvrir");
      return `<button type="button" class="ao-votive-item" data-ao-vpick="${esc(v.id)}"${can ? "" : " disabled"}><div><b>${esc(lbl)}</b><small>${esc(rule.ok ? (cov.en ? T("Ready", "Prête") : T("English text unavailable in source", "Texte anglais indisponible")) : rule.why)}</small></div><span>${esc(tag)}</span></button>`;
    });
    listEl.innerHTML = rows.join("");
  } catch {
    listEl.innerHTML = `<p class="rub-p">${esc(T("Could not load votive pack.", "Impossible de charger les messes votives."))}</p>`;
  }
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
    it.on = !low && isSunday && !isReq && Q.asp !== "0";
    if (!it.on) it.why = Q.asp === "0"
      ? T("Skipped by Mass Door setting", "Désactivé depuis la porte de la messe")
      : T("Sundays only (not Requiem or Low Mass)", "Dimanches seulement (ni Requiem ni messe basse)");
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
  if (c.card === 64 || c.card === 65) {
    const lgWhy = lastGospelOmittedReason();
    if (lgWhy) {
      it.on = false;
      it.why = lgWhy;
    }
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

const FAITHFUL_RUB_RE = /kneel|genuflect|stand|sit\b|bell|strike|sign|cross|incarnatus|communicantes|hanc igitur|solemn mass|votive|second confiteor|genoux|génuflex|debout|assis|clochette|sonnette|frappe|signe|croix|messe solennelle/i;

function mergeSentenceFragments(units) {
  if (!Array.isArray(units) || units.length < 2) return units;
  const out = [];
  for (const u of units) {
    const prev = out[out.length - 1];
    if (
      prev && !prev.rub && !u.rub &&
      prev.la && u.la &&
      ((prev.k === "USER_RESPONSE" || prev.k === "MINISTER_RESPONSE") === (u.k === "USER_RESPONSE" || u.k === "MINISTER_RESPONSE")) &&
      !/[.?!:»”]$/.test(prev.la.trim()) &&
      /^[a-zà-öø-ÿ]/.test(u.la.trim())
    ) {
      prev.la = prev.la.trim() + " " + u.la.trim();
      prev.vern = prev.vern && u.vern ? prev.vern.trim() + " " + u.vern.trim() : (prev.vern || u.vern);
      continue;
    }
    out.push(u);
  }
  return out;
}

function buildCardUnits(n) {
  const lc = LIVE_CARDS.find(x => x.n === n);
  if (!lc || !Array.isArray(lc.p)) return [];
  const hasRealGospel = !!(P && P.slots && P.slots.GOSPEL && (P.slots.GOSPEL.paras?.SUNG?.length || P.slots.GOSPEL.paras?.LOW?.length));
  const units = [];
  const seenSlots = new Set();
  const isMinimalLive = rubricMode === "minimal" && viewMode === "live";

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
      if (isMinimalLive && !FAITHFUL_RUB_RE.test(u.en || "") && !FAITHFUL_RUB_RE.test(u.fr || "")) continue;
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
    // Wave A3: real 1962 Proper Communicantes (C32) & Hanc igitur clause (C33) per RGMR 501
    if (n === 32 && !isReq && CANON_PROPERS && CANON_PROPERS.communicantes) {
      const win = canonWindow(currentDate);
      const cp = win && CANON_PROPERS.communicantes[win.k];
      if (cp) {
        if (u.c === "AO.SM.C0157") {
          units.push({ rub: `${T("Proper Communicantes", "Communicantes propre")} · ${T(win.labelEn, win.labelFr)}` });
          la = cp.la || la;
          vern = (lang === "fr" ? cp.fr : cp.en) || cp.en || vern;
          vLang = lang === "fr" && cp.fr ? "fr" : "en";
        } else if (u.c === "AO.SM.C0158") {
          // Proper Communicantes already includes "Jesu Christi:" right before sed et beati Ioseph
          continue;
        }
      }
    }
    if (n === 33 && !isReq && CANON_PROPERS && CANON_PROPERS.hancIgitur && u.c === "AO.SM.C0161") {
      const win = canonWindow(currentDate);
      if (win && win.hanc) {
        const hi = CANON_PROPERS.hancIgitur;
        units.push({ rub: `${T("Proper Hanc igitur clause", "Clause propre du Hanc igitur")} · ${T(win.labelEn, win.labelFr)}` });
        if (la.includes("famíliæ tuæ,") && hi.la) la = la.replace("famíliæ tuæ,", "famíliæ tuæ, " + hi.la);
        if (vern.includes("whole family,") && hi.en && vLang === "en") vern = vern.replace("whole family,", "whole family, " + hi.en + ",");
        if (vern.includes("toute votre famille,") && hi.fr && vLang === "fr") vern = vern.replace("toute votre famille,", "toute votre famille, " + hi.fr);
      }
    }
    if (!la && !vern) continue;
    units.push({ la, vern, vLang, k: u.k });
  }

  // Honest Solemn Mass minister role notes
  if (LIVE.st.solemn) {
    if (n === 11) units.unshift({ rub: T("Solemn Mass: chanted by the Subdeacon.", "Messe solennelle : chantée par le sous-diacre.") });
    if (n === 14) units.unshift({ rub: T("Solemn Mass: sung by the Deacon (after Jube, domne, benedicere).", "Messe solennelle : chanté par le diacre (après Jube, domne, benedicere).") });
    if (n === 61) units.unshift({ rub: T("Solemn Mass: sung by the Deacon.", "Messe solennelle : chanté par le diacre.") });
  }
  return mergeSentenceFragments(units);
}

// Cards where short Latin dialogues/responses/chanted Ordinary stay Latin-primary with vernacular underneath
const SMART_DIALOGUE_CARDS = new Set([1, 2, 3, 4, 6, 26, 49, 50, 55, 56, 57, 61]);
const SMART_SUNG_ORDINARY_CARDS = new Set([5, 7, 8, 9, 16, 17, 18, 19, 20, 29, 59]);

function isSmartDialogueUnit(u, cardNum) {
  if (u.k === "USER_RESPONSE" || u.k === "MINISTER_RESPONSE") return true;
  if (cardNum != null && SMART_DIALOGUE_CARDS.has(cardNum)) return true;
  if (cardNum != null && LIVE && LIVE.st.form === "sung" && SMART_SUNG_ORDINARY_CARDS.has(cardNum)) return true;
  const la = String(u.la || "").trim();
  // Explicit speaker-prefixed short dialogues/versicles only (prevents mid-sentence splits on C23 & C65)
  if (/^(?:S\.|P\.|D\.|M\.|℣\.?|℟\.?|V\.|R\.|C\.)\s+/.test(la) && la.length <= 120) return true;
  return false;
}

function renderUnit(u, cardNum = null, f = null) {
  if (u.rub) return `<p class="rub-p">${esc(u.rub)}</p>`;
  const fAttr = f != null && Number.isFinite(f) ? ` data-f="${f.toFixed(3)}"` : "";
  const isResp = u.k === "USER_RESPONSE" || u.k === "MINISTER_RESPONSE";
  const isQuiet = u.k === "PRIEST_PRIVATE";
  const baseCls = isResp ? "mu-u resp" : isQuiet ? "mu-u quiet" : "mu-u";
  const hasLa = !!u.la;
  const hasVn = !!u.vern;
  const singleCls = hasLa && hasVn ? "" : " single-col";
  const serveTag = isResp && LIVE && LIVE.st.form === "low" && serveMode === "server"
    ? `<span class="ao-serve-tag">${esc(T("YOU · SERVER", "VOUS · SERVANT"))}</span><br>`
    : isResp && LIVE && LIVE.st.form === "low" && serveMode === "dialogue"
      ? `<span class="ao-serve-tag">${esc(T("DIALOGUE", "DIALOGUE"))}</span><br>`
      : "";

  if (displayMode === "la") {
    return (
      `<div class="${baseCls}${singleCls}"${fAttr}>` +
      (hasLa ? `<p class="la-p">${serveTag}${fmtLitText(u.la)}</p>` : `<p class="vn-p" lang="${u.vLang || lang}">${serveTag}${fmtLitText(u.vern)}</p>`) +
      `</div>`
    );
  }
  if (displayMode === "both") {
    return (
      `<div class="${baseCls}${singleCls}"${fAttr}>` +
      (hasLa ? `<p class="la-p">${serveTag}${fmtLitText(u.la)}</p>` : "") +
      (hasVn ? `<p class="vn-p" lang="${u.vLang || lang}">${fmtLitText(u.vern)}</p>` : "") +
      `</div>`
    );
  }
  if (displayMode === "smart" && hasLa && hasVn) {
    if (isSmartDialogueUnit(u, cardNum)) {
      return (
        `<div class="${baseCls} smart-both"${fAttr}>` +
        `<p class="la-p">${serveTag}${fmtLitText(u.la)}</p>` +
        `<p class="vn-p" lang="${u.vLang || lang}">${fmtLitText(u.vern)}</p>` +
        `</div>`
      );
    }
    return (
      `<div class="${baseCls} tappable vn-first"${fAttr} role="button" tabindex="0" aria-label="${esc(T("Toggle Latin", "Afficher le latin"))}">` +
      `<p class="vn-main" lang="${u.vLang || lang}">${serveTag}${fmtLitText(u.vern)}</p>` +
      `<p class="la-alt">${fmtLitText(u.la)}</p>` +
      `</div>`
    );
  }
  const tappable = (displayMode === "tap" || displayMode === "smart") && hasLa && hasVn;
  return (
    `<div class="${baseCls}${singleCls}${tappable ? " tappable" : ""}"${fAttr}${tappable ? ` role="button" tabindex="0" aria-label="${esc(T("Toggle translation", "Afficher la traduction"))}"` : ""}>` +
    (hasLa ? `<p class="la-p">${serveTag}${fmtLitText(u.la)}</p>` : "") +
    (hasVn ? `<p class="vn-p" lang="${u.vLang || lang}">${fmtLitText(u.vern)}</p>` : "") +
    `</div>`
  );
}

function renderAnchorBadge(a) {
  const raw = a.cel ? a.cel.label : a.min ? a.min.label : a.you ? a.you.label : "";
  const rb = trRubric(raw);
  return `<div class="la" data-f="${a.f}"><span class="lx">${fmtLitText(a.la)}</span>${rb ? `<span class="rb${a.cel ? "" : " rbf"}">${esc(rb)}</span>` : ""}</div>`;
}

function isDuplicateAnchor(aLa, uLa) {
  const na = normLa(aLa).replace(/^(?:s|p|d|m|v|r|c)\s+/, "");
  const nu = normLa(uLa).replace(/^(?:s|p|d|m|v|r|c)\s+/, "");
  if (!na || !nu) return false;
  return na === nu || (na.length >= 8 && nu.includes(na)) || (nu.length >= 8 && na.includes(nu));
}

function renderAspergesCard() {
  const seasonStr = String(P?.season || P?.name || "");
  const isEaster = /Easter|Paschal|Pentecost/i.test(seasonStr);
  const isPassion = /Passion|Palm Sunday/i.test(seasonStr) && !isEaster;
  const variant = isEaster ? "PASCHAL" : isPassion ? "PASSIONTIDE" : "ORDINARY";
  const built = MASS_EXTRAS && MASS_EXTRAS.asperges && MASS_EXTRAS.asperges.built && MASS_EXTRAS.asperges.built[variant];
  if (!built || !Array.isArray(built.cards)) return null;
  const allParas = [];
  for (const card of built.cards) {
    const guide = lang === "fr" ? (card.guideFr || card.guide) : card.guide;
    if (guide) allParas.push({ guide });
    for (const p of card.paragraphs || []) {
      const la = String(p.latin || "").trim();
      if (!la) continue;
      allParas.push({ la, vern: lang === "fr" ? (p.french || p.english || "") : (p.english || ""), vLang: lang === "fr" && p.french ? "fr" : "en" });
    }
  }
  let html = `<div class="mtxt">`;
  let uIdx = 0;
  const totalU = Math.max(1, allParas.filter(x => x.la).length);
  for (const item of allParas) {
    if (item.guide) {
      html += `<div class="la" style="padding-top:4px"><span class="rb rbf">${esc(item.guide)}</span></div>`;
      continue;
    }
    const f = 0.02 + (uIdx / totalU) * 0.94;
    uIdx++;
    html += renderUnit({ la: item.la, vern: item.vern, vLang: item.vLang, k: "PUBLIC_TEXT" }, 1, f);
  }
  return html + `</div>`;
}

function renderLeonineCard() {
  const secs = MASS_EXTRAS && MASS_EXTRAS.leonine && MASS_EXTRAS.leonine.sections;
  if (!Array.isArray(secs) || !secs.length) return null;
  let totalItems = 0;
  for (const s of secs) totalItems += (s.la || []).length;
  totalItems = Math.max(1, totalItems);
  let idx = 0;
  let html = `<div class="mtxt">`;
  for (const s of secs) {
    const lbl = (s.label && (s.label[lang] || s.label.en)) || "";
    if (lbl) html += `<div class="ao-sec-hd">${esc(lbl)}</div>`;
    const laArr = s.la || [];
    const enArr = s.en || [];
    const frArr = s.fr || [];
    for (let i = 0; i < laArr.length; i++) {
      const la = String(laArr[i] || "").trim();
      const vn = String(lang === "fr" ? (frArr[i] || enArr[i] || "") : (enArr[i] || "")).trim();
      const vLang = lang === "fr" && frArr[i] ? "fr" : "en";
      const f = 0.02 + (idx / totalItems) * 0.94;
      idx++;
      if (la || vn) html += renderUnit({ la, vern: vn, vLang, k: "PUBLIC_TEXT" }, 1, f);
    }
  }
  html += `<p class="rub-p" style="margin-top:10px;opacity:.75">${esc(T("Recited kneeling at the foot of the altar after Low Mass.", "Récitées à genoux au bas de l’autel après la messe basse."))}</p></div>`;
  return html;
}

const ABS_TITLE_FR = {
  "At the Bier or Catafalque": "Au catafalque",
  "Kyrie · Pater noster · Versicles": "Kyrie · Pater noster · Versets"
};
function renderAbsolutionCard() {
  const cards = MASS_EXTRAS && MASS_EXTRAS.absolution && MASS_EXTRAS.absolution.variants && MASS_EXTRAS.absolution.variants["10"] && MASS_EXTRAS.absolution.variants["10"].cards;
  if (!Array.isArray(cards) || !cards.length) return null;
  let html = `<div class="mtxt"><details class="ao-abs-det"><summary class="ao-c55-toggle" style="list-style:none">${esc(T("Absolution at the Catafalque (optional)", "Absoute au catafalque (facultatif)"))}<span>+ ${esc(T("Open", "Ouvrir"))}</span></summary>`;
  for (const card of cards) {
    const ct = lang === "fr" && ABS_TITLE_FR[card.title] ? ABS_TITLE_FR[card.title] : card.title;
    if (ct) html += `<div class="ao-sec-hd">${esc(ct)}</div>`;
    for (const p of card.paragraphs || []) {
      const la = String(p.latin || "").trim();
      const vn = String(lang === "fr" ? (p.french || p.english || "") : (p.english || "")).trim();
      if (!la && !vn) continue;
      if (la && !vn) {
        html += `<div class="mu-u single-col"><p class="la-p">${fmtLitText(la)}</p></div>`;
      } else if (!la && vn) {
        html += `<p class="rub-p">${esc(vn)}</p>`;
      } else {
        html += renderUnit({ la, vern: vn, vLang: lang === "fr" && p.french ? "fr" : "en", k: "PUBLIC_TEXT" }, 1, null);
      }
    }
  }
  return html + `</details></div>`;
}

function renderCard(c, anchors) {
  if (!c) return null;
  if (c.id === "P1") return renderAspergesCard();
  if (c.id === "P2") {
    return `<div class="mtxt"><p class="rub-p">${esc(T("Stand as the priest and servers enter in procession to the foot of the altar.", "Debout lorsque le prêtre et les servants entrent en procession jusqu’au bas de l’autel."))}</p></div>`;
  }
  if (c.id === "Q1") {
    if (isReq && LIVE.st.form === "sung") return renderAbsolutionCard();
    if (LIVE.st.form === "low" && !isReq) return renderLeonineCard();
    return `<div class="mtxt"><p class="rub-p">${esc(T("Stand as the procession leaves the sanctuary.", "Debout lorsque la procession quitte le sanctuaire."))}</p></div>`;
  }
  if (c.card == null) return null;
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
  if (c.card === 55 && c55Mode === "on") {
    html += `<button type="button" class="ao-c55-hide" data-ao-c55="off">− ${esc(T("Hide Second Confiteor", "Masquer le second Confiteor"))}</button>`;
  }
  const nUnits = Math.max(1, units.length);
  const rubWords = s => String(s || "").toLowerCase().replace(/[^a-z]+/g, " ").split(" ").filter(w => w.length >= 4);
  const overlapsAnchor = (rub, ancs) => {
    if (!rub || !ancs || !ancs.length) return false;
    const rw = new Set(rubWords(rub));
    for (const a of ancs) {
      const al = String((a.cel && a.cel.label) || (a.min && a.min.label) || "");
      const shared = rubWords(al).filter(w => rw.has(w));
      if (shared.length >= 2) return true;
    }
    return false;
  };
  let prevAncs = null;
  const isMinimalLive = rubricMode === "minimal" && viewMode === "live";
  for (let i = 0; i < units.length; i++) {
    const u = units[i];
    const unitF = 0.02 + (i / nUnits) * 0.94;
    const ancs = beforeUnit.get(i);
    if (ancs) {
      for (const a of ancs) {
        const keepAnc = !isMinimalLive || !!a.you || !!a.bell || (a.cel && /genuflect|kneel|incarnatus|bell|cross|sign/i.test(String(a.cel.label || "")));
        if (!keepAnc) continue;
        if (isDuplicateAnchor(a.la, u.la)) {
          const raw = a.cel ? a.cel.label : a.min ? a.min.label : a.you ? a.you.label : "";
          const rb = trRubric(raw);
          html += `<div class="la" data-f="${a.f}" style="padding-top:2px">${rb ? `<span class="rb${a.cel ? "" : " rbf"}">${esc(rb)}</span>` : ""}</div>`;
        } else {
          html += renderAnchorBadge(a);
        }
      }
      prevAncs = ancs;
    }
    if (u.rub && (overlapsAnchor(u.rub, ancs) || overlapsAnchor(u.rub, prevAncs) || overlapsAnchor(u.rub, beforeUnit.get(i + 1)))) continue;
    html += renderUnit(u, c.card, unitF);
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

/* ---------- 2b. Cinematic Live Text Lighting ---------- */
function markAnchorSmart(c, ar) {
  if (!c || !ar) return false;
  const ts = document.getElementById("ts");
  if (!ts) return false;
  const el = ts.querySelector(`[data-id="${c.id}"]`);
  if (!el) return false;
  const items = el.querySelectorAll("[data-f]");
  if (!items.length) return false;
  let activeIdx = 0;
  for (let i = 0; i < items.length; i++) {
    const f = +items[i].dataset.f;
    if (Number.isFinite(f) && f <= ar.f + 1e-6) activeIdx = i;
  }
  const key = `${c.id}:${activeIdx}`;
  if (key === lastMarkKey) return true;
  if (lastMarkCardId && lastMarkCardId !== c.id) {
    const prev = ts.querySelector(`[data-id="${lastMarkCardId}"]`);
    if (prev) prev.querySelectorAll(".past,.now,.ahead").forEach(n => n.classList.remove("past", "now", "ahead"));
  }
  lastMarkCardId = c.id;
  lastMarkKey = key;
  for (let i = 0; i < items.length; i++) {
    const node = items[i];
    node.classList.remove("past", "now", "ahead");
    if (i < activeIdx) node.classList.add("past");
    else if (i === activeIdx) node.classList.add("now");
    else node.classList.add("ahead");
  }
  return true;
}

/* ---------- 2c. Synchronized Vertical Icon Rails with Micro-Labels & Toast ---------- */
const RAIL_LBL = {
  kneel: ["KNEEL", "À GENOUX"], stand: ["STAND", "DEBOUT"], sit: ["SIT", "ASSIS"],
  sign_of_cross: ["SIGN", "SIGNE"], strike_breast: ["STRIKE", "FRAPPER"],
  bow: ["BOW", "INCLIN."], profound_bow: ["BOW", "INCLIN."],
  gospel_crosses: ["3× CROSS", "3× CROIX"], look: ["LOOK", "REGARD"],
  genuflect: ["GENU.", "GÉNU."], priest_genuflect: ["GENU.", "GÉNU."],
  receive: ["RECEIVE", "COMM."],
  pos_foot: ["FOOT", "BAS"], pos_centre: ["CENTRE", "CENTRE"],
  pos_epistle: ["EPISTLE", "ÉPÎTRE"], pos_gospel: ["GOSPEL", "ÉVANG."],
  pos_sedilia: ["SEDILIA", "SIÈGE"], pos_pulpit: ["PULPIT", "CHAIRE"],
  pos_rail: ["RAIL", "TABLE"], pos_facing: ["FACING", "FACE"],
  pos_ascending: ["ASCEND", "MONTE"],
  bells: ["BELL", "SONNER"], asperges: ["ASPERS.", "ASPERS."],
  procession: ["PROC.", "PROC."],
  priest_signs_self: ["SIGN", "SIGNE"], priest_profound_bow: ["BOW", "INCLIN."],
  priest_elevate_host: ["ELEV.", "ÉLÉV."], elevate_host: ["ELEV.", "ÉLÉV."],
  priest_elevate_chalice: ["CHAL.", "CALICE"], elevate_chalice: ["CHAL.", "CALICE"],
  minor_elevation: ["ELEV.", "ÉLÉV."],
  priest_blessing: ["BLESS", "BÉNIR"], final_blessing: ["BLESS", "BÉNIR"],
  blesses_offerings: ["BLESS", "BÉNIR"],
  priest_offertory: ["OFFER", "OFFRIR"], offer_host: ["OFFER", "OFFRIR"],
  offer_chalice: ["CHAL.", "CALICE"], veni_sanctificator: ["INVOKE", "INVOQ."],
  priest_memento: ["MEM.", "MÉM."], memento: ["MEM.", "MÉM."],
  priest_orans: ["ORANS", "ORANT"], orans: ["ORANS", "ORANT"],
  hanc_igitur: ["OFFER", "OFFRIR"], canon: ["CANON", "CANON"],
  priest_incense: ["INCEN.", "ENCENS"], incense_altar: ["INCEN.", "ENCENS"],
  incense_people: ["INCEN.", "ENCENS"],
  priest_wash: ["WASH", "LAVABO"], lavabo: ["WASH", "LAVABO"],
  priest_kiss_altar: ["KISS", "BAISER"], priest_consecrate: ["CONSEC.", "CONSÉC."],
  priest_communion: ["COMM.", "COMM."], receive_host: ["HOST", "HOSTIE"],
  receive_chalice: ["CHAL.", "CALICE"], purify_chalice: ["ABLUT.", "ABLUT."],
  ecce_agnus: ["ECCE", "ECCE"], fraction: ["FRACT.", "FRACT."],
  commingling: ["MIX", "MÉL."], greeting: ["GREET", "SALUT"],
  reads_missal: ["MISSAL", "MISSEL"],
  voice_chant: ["CHANT", "CHANT"], voice_aloud: ["ALOUD", "VOIX"]
};

function railIconHtml(k, sz) {
  const m = k && LIVE && LIVE.IC && LIVE.IC[k];
  return m && m.file ? `<img class="ic" src="${m.file}" alt="" style="width:${sz}px;height:${sz}px">` : "";
}

function railMicroLabel(k, fallbackText) {
  if (k && RAIL_LBL[k]) return T(RAIL_LBL[k][0], RAIL_LBL[k][1]);
  if (k) {
    const clean = String(k).replace(/^(?:priest|pos)_/, "").replace(/_/g, " ");
    return clean.slice(0, 8).toUpperCase();
  }
  return String(fallbackText || "").split(/[\s,;:(]/)[0].slice(0, 8).toUpperCase();
}

function renderRailsSmart(c, ar) {
  const rL = document.getElementById("railL");
  const rR = document.getElementById("railR");
  if (!rL || !rR || !LIVE || !ar) return false;

  const leftTiles = [];
  const p = LIVE.postureNow ? LIVE.postureNow(ar) : null;
  if (p && LIVE.PK && LIVE.PK[p[0]]) {
    const pk = LIVE.PK[p[0]];
    const lbl = railMicroLabel(pk, p[0]);
    const tip = trRubric(p[1] || p[0]);
    leftTiles.push(
      `<div class="ao-rtile posture" data-ao-toast="${esc(tip)}" role="button" tabindex="0" aria-label="${esc(tip)}">` +
      `${railIconHtml(pk, 28)}<span class="ao-rlbl">${esc(lbl)}</span></div>`
    );
  }
  // Faithful active gestures ONLY — no .soon preview clutter
  const activeGestures = (ar.faithful || []).filter(e => e.kind !== "posture").slice(0, 2);
  for (const e of activeGestures) {
    const k = e.iconKey && LIVE.IC && LIVE.IC[e.iconKey] && LIVE.IC[e.iconKey].file ? e.iconKey : null;
    const lbl = railMicroLabel(k, e.action || e.label);
    const tip = trRubric(e.label || e.action || "");
    const cnt = e.count ? `<i class="rc">${e.count}</i>` : "";
    const vol = e.voluntary ? " vol" : "";
    leftTiles.push(
      `<div class="ao-rtile gesture${vol}" data-ao-toast="${esc(tip)}" role="button" tabindex="0" aria-label="${esc(tip)}">` +
      `${k ? railIconHtml(k, 26) : `<span style="font:700 9px var(--cap);color:var(--gold)">${esc(lbl)}</span>`}${cnt}<span class="ao-rlbl">${esc(lbl)}</span></div>`
    );
  }

  const rightTiles = [];
  const pi = LIVE.priestIcon ? LIVE.priestIcon(ar) : null;
  if (pi) {
    const ACT_FALLBACK = {
      moderate_bow: "bow", book_kiss: "priest_kiss_altar", paten_kiss: "priest_kiss_altar",
      incensed: "incense_people", pax: "greeting", receive: "receive_host", lift_chasuble: "canon",
      cross_on_book: "blesses_offerings", cross_over_offerings: "blesses_offerings"
    };
    const actKey = pi.e && pi.e.action;
    const rawK = (pi.k && LIVE.IC && LIVE.IC[pi.k] && LIVE.IC[pi.k].file) ? pi.k
      : (actKey && ACT_FALLBACK[actKey] && LIVE.IC && LIVE.IC[ACT_FALLBACK[actKey]]?.file ? ACT_FALLBACK[actKey] : "pos_centre");
    const k = LIVE.IC && LIVE.IC[rawK] && LIVE.IC[rawK].file ? rawK : null;
    const lbl = railMicroLabel(k, pi.t || "");
    const tip = trRubric((pi.e && pi.e.label) || pi.t || lbl);
    const cnt = pi.e && pi.e.count ? `<i class="rc">${pi.e.count}</i>` : "";
    rightTiles.push(
      `<div class="ao-rtile priest" data-ao-toast="${esc(tip)}" role="button" tabindex="0" aria-label="${esc(tip)}">` +
      `${k ? railIconHtml(k, 28) : `<span style="font:700 9px var(--cap);color:#d9a499">${esc(lbl)}</span>`}${cnt}<span class="ao-rlbl">${esc(lbl)}</span></div>`
    );
  }
  const tNow = LIVE.getTNow ? LIVE.getTNow() : 0;
  const bellHit = (LIVE.bells ? LIVE.bells() : []).find(b => {
    const m = LIVE.at && LIVE.at([b.card, b.at]);
    return m != null && Math.abs(m - tNow) < 0.22;
  });
  if (bellHit) {
    const bLbl = T("BELL", "SONNER");
    const bTip = trRubric(bellHit.label || T("Sanctus / Elevation bell", "Sonnette du sanctuaire"));
    rightTiles.push(
      `<div class="ao-rtile bell" data-ao-toast="${esc(bTip)}" role="button" tabindex="0" aria-label="${esc(bTip)}">` +
      `${railIconHtml("bells", 26)}<span class="ao-rlbl">${esc(bLbl)}</span></div>`
    );
  }

  const lh = leftTiles.join("");
  const rh = rightTiles.join("");
  if (lh !== lastRailLHtml) { lastRailLHtml = lh; rL.innerHTML = lh; }
  if (rh !== lastRailRHtml) { lastRailRHtml = rh; rR.innerHTML = rh; }
  if (c && c.section) syncPartBar(c.section);
  return true;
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
let lastProgScrollLeft = 0;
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
    const reqRes = KYRIALE.research && KYRIALE.research[mv + ":MASS_REQ"];
    if (reqRes && reqRes.gabc) {
      const modeM = String(reqRes.gabc || "").match(/(?:^|\n)mode\s*:\s*([^;\r\n]+)/i);
      return {
        key: `REQ:${mv}:${range[0]}-${range[1]}`,
        shortLabel: lbl,
        title: reqRes.title || `${lbl} · Missa pro defunctis`,
        gabc: reqRes.gabc,
        status: "research",
        mode: modeM ? modeM[1].trim() : null,
        witness: reqRes.witness || "Graduale Romanum (Solesmes, 1961)",
        sourceUrl: reqRes.sourceUrl || null,
        range
      };
    }
    return { key: `REQ:${mv}`, shortLabel: lbl, title: `${lbl} · Missa pro defunctis`, gabc: null, status: "text", range };
  }
  if (mv === "ITE") {
    const approved = (KYRIALE.approved || []).filter(x => x && x.gabc);
    const lead = approved.find(x => x.scoreId === "GREGOBASE-832-LEAD") || approved.find(x => /LEAD|C0259/i.test(x.scoreId || x.cue || ""));
    const resp = approved.find(x => x.scoreId === "GREGOBASE-832-RESPONSE") || approved.find(x => /RESPONSE|C0260/i.test(x.scoreId || x.cue || ""));
    if (lead) {
      let combinedGabc = lead.gabc;
      if (resp && resp.gabc) {
        const lSep = lead.gabc.indexOf("%%");
        const rSep = resp.gabc.indexOf("%%");
        const header = lSep >= 0 ? lead.gabc.slice(0, lSep).replace(/^name:.*$/im, "name: Ite VIII — dismissal & response;") : "";
        const lBody = (lSep >= 0 ? lead.gabc.slice(lSep + 2) : lead.gabc).trim();
        const rBody = (rSep >= 0 ? resp.gabc.slice(rSep + 2) : resp.gabc).trim().replace(/^\([cf][1-4]\)\s*/i, "");
        combinedGabc = `${header}%%\n${lBody} ${rBody}`;
      }
      return {
        key: "ORD:ITE_VIII",
        shortLabel: "Ite / Deo grátias",
        title: "Ite, missa est · Deo grátias (VIII)",
        gabc: combinedGabc,
        status: "approved",
        mode: "5",
        witness: lead.witness || "Graduale Romanum (Solesmes, 1961), p. 31*",
        sourceUrl: lead.sourceUrl || null,
        range: [0, 1]
      };
    }
    return { key: "TXT:ITE", shortLabel: "Ite / Deo grátias", title: "Ite, missa est · Deo grátias", gabc: null, status: "text", range: [0, 1] };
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
    if (name === "Offertory antiphon") {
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
      .replace(/\(::Z\)/gi, "(::)")
      .replace(/\(z0?::/gi, "(::")
      .replace(/\(z0?\)/gi, "")
      .replace(/\(Z\)/gi, "")
      .replace(/\( \)/g, "")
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

function ordinaryKindOf(sc) {
  if (isReq || !sc || !sc.key) return null;
  if (/^(?:ORD|TXT):CREDO\b/.test(sc.key)) return "credo";
  if (/^(?:ORD|TXT):(?:KYRIE|GLORIA|SANCTUS_BENEDICTUS|AGNUS_DEI)\b/.test(sc.key)) return "kyriale";
  return null;
}

function closeScholaPick() {
  scholaPickMode = null;
  const pop = document.getElementById("aoScholaPick");
  if (pop) pop.hidden = true;
  document.querySelectorAll(".ao-schola-set.on").forEach(b => b.classList.remove("on"));
  lastToolsHtml = null;
}

function openScholaPick(mode) {
  const box = document.getElementById("mbox");
  if (!box || !LIVE || LIVE.st.form !== "sung") return;
  if (scholaPickMode === mode) { closeScholaPick(); return; }
  scholaPickMode = mode;
  let pop = document.getElementById("aoScholaPick");
  if (!pop) {
    pop = document.createElement("div");
    pop.id = "aoScholaPick";
    pop.className = "ao-schola-pick";
    box.appendChild(pop);
  }
  const shown = scholaPinned ? pinnedScore : currentScore;
  const statusLbl = scholaPinned
    ? `<span class="ao-schola-badge pin">${esc(T("Pinned", "Épinglé"))}</span>`
    : shown && shown.status === "approved"
      ? `<span class="ao-schola-badge ok">${esc(T("Approved", "Approuvé"))}</span>`
      : shown && shown.status === "research"
        ? `<span class="ao-schola-badge">${esc(T("Research", "Recherche"))}</span>`
        : `<span class="ao-schola-badge">${esc(T("Text only", "Texte seul"))}</span>`;
  const themeLbl = scholaTheme === "night" ? `☀ ${T("Parchment", "Parchemin")}` : `◐ ${T("Night", "Nuit")}`;
  const topBar =
    `<div class="ao-sp-top">` +
    `<span class="ao-sp-status">${statusLbl}</span>` +
    `<button type="button" class="ao-sp-theme" data-ao-schola-theme="1">${esc(themeLbl)}</button>` +
    `</div>`;
  let bodyHtml = "";
  if (mode === "kyriale") {
    bodyHtml =
      `<div class="ao-sp-sec">${esc(T("Ordinary setting · Kyriale", "Ordinaire · Kyriale"))}</div>` +
      `<div class="ao-sp-grid">${KYRIALE_CHOICES.map(k =>
        `<button type="button" class="ao-sp-btn${sel.KYRIE === k.id ? " on" : ""}" data-ao-pick-ky="${k.id}">${esc(lang === "fr" ? k.labelFr : k.label)}</button>`
      ).join("")}</div>`;
  } else if (mode === "credo") {
    bodyHtml =
      `<div class="ao-sp-sec">${esc(T("Credo tone", "Ton du Credo"))}</div>` +
      `<div class="ao-sp-grid">${CREDO_CHOICES.map(k =>
        `<button type="button" class="ao-sp-btn${sel.CREDO === k.id ? " on" : ""}" data-ao-pick-cr="${k.id}">${esc(lang === "fr" ? k.labelFr : k.label)}</button>`
      ).join("")}</div>`;
  } else {
    const okind = ordinaryKindOf(shown);
    const settingHtml = !isReq && okind === "credo"
      ? `<div class="ao-sp-sec">${esc(T("Credo tone", "Ton du Credo"))}</div>` +
        `<div class="ao-sp-grid">${CREDO_CHOICES.map(k =>
          `<button type="button" class="ao-sp-btn${sel.CREDO === k.id ? " on" : ""}" data-ao-pick-cr="${k.id}">${esc(lang === "fr" ? k.labelFr : k.label)}</button>`
        ).join("")}</div>`
      : !isReq
        ? `<div class="ao-sp-sec">${esc(T("Ordinary setting · Kyriale", "Ordinaire · Kyriale"))}</div>` +
          `<div class="ao-sp-grid">${KYRIALE_CHOICES.map(k =>
            `<button type="button" class="ao-sp-btn${sel.KYRIE === k.id ? " on" : ""}" data-ao-pick-ky="${k.id}">${esc(lang === "fr" ? k.labelFr : k.label)}</button>`
          ).join("")}</div>`
        : "";
    const all = getAllDayChants();
    const shownKey = scholaPinned && pinnedScore ? pinnedScore.key : currentScoreKey;
    bodyHtml =
      settingHtml +
      `<div class="ao-sp-sec">${esc(T("Jump to chant (pins Schola)", "Choisir un chant (épingle la Schola)"))}</div>` +
      `<div class="ao-sp-grid chants">${all.map((ch, idx) =>
        `<button type="button" class="ao-sp-btn${ch.key === shownKey ? " on" : ""}" data-ao-pick-chant="${idx}">${esc(ch.shortLabel)}</button>`
      ).join("")}</div>`;
  }
  pop.innerHTML =
    `<div class="ao-sp-hd"><span>${esc(T("Schola & Notation", "Schola et notation"))}</span><button type="button" data-ao-pick-close="1" aria-label="${esc(T("Close", "Fermer"))}">×</button></div>` +
    topBar + bodyHtml;
  pop.hidden = false;
  document.querySelectorAll(".ao-schola-set").forEach(b => b.classList.toggle("on", b.dataset.aoScholaPick === mode));
  lastToolsHtml = null;
}

function rerenderCurrentRibbon() {
  const box = document.getElementById("mbox");
  if (!box || !LIVE || !LIVE.getTNow) return;
  const t = LIVE.getTNow();
  const L = LIVE.cards();
  const PP = LIVE.getP();
  let cur = L[0];
  for (const c of L) if (PP[c.id] && PP[c.id][0] + PP[c.id][1] > t) { cur = c; break; }
  lastScholaKey = null;
  lastHeaderHtml = null;
  lastToolsHtml = null;
  updateSchola(cur, t, box);
}

function renderPinnedScoreRibbon(sc) {
  const mscr = document.getElementById("mscr");
  const mtrack = document.getElementById("mtrack");
  if (!mscr || !mtrack || !sc || !sc.gabc) return;
  const req = ++ribbonReqId;
  const padL = Math.round((mscr.clientWidth || 360) * 0.3);
  const padR = Math.round((mscr.clientWidth || 360) * 0.7);
  programmaticScrollUntil = performance.now() + 600;
  lastProgScrollLeft = 0;
  if (RIBBON_CACHE.has(sc.gabc)) {
    const r = RIBBON_CACHE.get(sc.gabc);
    currentRibbonWidth = r.width;
    mtrack.innerHTML = `<div style="width:${padL}px;flex:none"></div>${r.svgHtml}<div style="width:${padR}px;flex:none"></div>`;
    setRibbonScroll(mscr, 0);
  } else {
    mtrack.innerHTML = `<div style="width:${padL}px;flex:none"></div><div class="ao-schola-loading">${esc(T("Engraving score…", "Gravure de la partition…"))}</div><div style="width:${padR}px;flex:none"></div>`;
    void engraveRibbon(sc.gabc).then(r => {
      if (!r || req !== ribbonReqId) return;
      currentRibbonWidth = r.width;
      const pL = Math.round((mscr.clientWidth || 360) * 0.3);
      const pR = Math.round((mscr.clientWidth || 360) * 0.7);
      mtrack.innerHTML = `<div style="width:${pL}px;flex:none"></div>${r.svgHtml}<div style="width:${pR}px;flex:none"></div>`;
      setRibbonScroll(mscr, 0);
    });
  }
}

function syncMhdTools(sc, liveExpected) {
  const mhd = document.querySelector("#mbox .mhd");
  if (!mhd) return;
  let tools = mhd.querySelector(".ao-schola-tools");
  if (!tools) {
    tools = document.createElement("span");
    tools.className = "ao-schola-tools";
    mhd.appendChild(tools);
  }
  let subRow = document.querySelector("#mbox .ao-schola-subrow");
  if (!subRow) {
    subRow = document.createElement("div");
    subRow.className = "ao-schola-subrow";
    mhd.after(subRow);
  }
  const subBits = [];
  if (!scholaPinned && sc && Array.isArray(sc.subChants) && sc.subChants.length > 1) {
    sc.subChants.forEach((sub, idx) => {
      subBits.push(`<button type="button" class="ao-schola-sub${idx === sc.subIdx ? " on" : ""}" data-ao-sub="${idx}">${esc(sub.tabLabel)}</button>`);
    });
  }
  const subHtml = subBits.join("");
  if (subRow.innerHTML !== subHtml) subRow.innerHTML = subHtml;

  const bits = [];
  const shown = scholaPinned ? pinnedScore : sc;
  if (scholaPinned) {
    const cls = liveExpected && liveExpected.key !== pinnedScoreKey ? "ao-schola-sync" : "ao-schola-sync pinned-idle";
    bits.push(`<button type="button" class="${cls}" data-ao-sync="1" title="${esc(T("Rejoin the Priest’s live timeline", "Rejoindre la chronologie du prêtre"))}" aria-label="${esc(T("Sync with live Mass", "Synchroniser"))}">↺</button>`);
  }
  if (shown && shown.gabc) {
    bits.push(`<button type="button" class="ao-schola-exp" data-ao-expand-score="1" aria-label="${esc(T("Expand full-screen music sheet", "Ouvrir la partition plein écran"))}">⤢</button>`);
  }
  if (LIVE && LIVE.st.form === "sung") {
    bits.push(`<button type="button" class="ao-schola-min-btn" data-ao-schola-toggle="1" aria-label="${esc(scholaCollapsed ? T("Show chant ribbon", "Afficher la partition") : T("Minimize chant ribbon", "Réduire la partition"))}">${scholaCollapsed ? "▴" : "▾"}</button>`);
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
  mlab.classList.add("is-pickable");
  mlab.dataset.aoScholaPick = "chants";
  const pinDot = pinned ? `<span class="ao-schola-badge pin">${esc(T("Pin", "Ép."))}</span>` : "";
  const nextHtml = `<b>${esc(sc.title)}</b><span class="ao-schola-caret">▾</span>${pinDot}`;
  if (nextHtml !== lastHeaderHtml) {
    lastHeaderHtml = nextHtml;
    mlab.innerHTML = nextHtml;
  }
}

function setRibbonScroll(mscr, left) {
  if (Math.abs(mscr.scrollLeft - left) < 2) return;
  programmaticScrollUntil = performance.now() + 450;
  lastProgScrollLeft = left;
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
    mlab.classList.remove("is-pickable");
    delete mlab.dataset.aoScholaPick;
    closeScholaPick();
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
    mlab.classList.add("is-pickable");
    mlab.dataset.aoScholaPick = "chants";
    if (statusHtml !== lastHeaderHtml) { lastHeaderHtml = statusHtml; mlab.innerHTML = statusHtml + `<span class="ao-schola-caret">▾</span>`; }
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

  // On P1 (Asperges / Vidi aquam), hide neumes once the versicle Ostende nobis begins (f >= 0.82)
  if (sc && c && c.id === "P1" && sc.f >= 0.82) {
    document.body.classList.add("ao-schola-quiet");
    box.classList.add("quiet");
    currentScore = null;
    currentScoreKey = null;
    syncMhdTools(null, null);
    const statusHtml = `<span class="k ao-schola-k-resp">${esc(T("PRIEST & FAITHFUL", "PRÊTRE & FIDÈLES"))}</span><b>℣. Osténde nobis, Dómine</b><span class="ao-schola-caret">▾</span>`;
    mlab.classList.add("is-pickable");
    mlab.dataset.aoScholaPick = "chants";
    mlab.classList.add("is-pickable");
    mlab.dataset.aoScholaPick = "chants";
    if (statusHtml !== lastHeaderHtml) { lastHeaderHtml = statusHtml; mlab.innerHTML = statusHtml + `<span class="ao-schola-caret">▾</span>`; }
    lastScholaKey = "P1:VERS";
    return true;
  }

  if (!sc) {
    document.body.classList.add("ao-schola-quiet");
    box.classList.add("quiet");
    currentScore = null;
    currentScoreKey = null;
    syncMhdTools(null, null);

    // Rich honest Sung Mass music cues: required silence, schola responses, optional motet, organ interludes, recommended silence
    const inSpan = (s, e) => {
      const a = LIVE.at && LIVE.at(s), z = LIVE.at && LIVE.at(e);
      return a != null && z != null && a <= t && t < z;
    };
    let statusHtml = null;
    let cueKey = null;
    const reqSil = (LIVE.D?.silence || []).find(s => s.level === "required" && inSpan(s.start, s.end));
    const respCue = (LIVE.D?.schola || []).find(s => s.kind === "resp" && inSpan(s.start, s.end));
    const optCue = (LIVE.D?.schola || []).find(s => s.kind === "optional" && inSpan(s.start, s.end));
    const soloOrg = (LIVE.D?.organ?.sung || []).find(o => o.state === "solo" && inSpan(o.start, o.end));
    const recSil = (LIVE.D?.silence || []).find(s => s.level === "recommended" && inSpan(s.start, s.end));

    if (reqSil) {
      statusHtml = `<span class="k ao-schola-k-sil">${esc(T("SILENCE", "SILENCE"))}</span><b>${esc(T("Sacred silence · Consecration", "Silence sacré · Consécration"))}</b>`;
      cueKey = "SIL:REQ";
    } else if (respCue) {
      const rName = respCue.name === "℟" ? T("Et cum spíritu tuo / Amen", "Et cum spíritu tuo / Amen") : respCue.name;
      statusHtml = `<span class="k ao-schola-k-resp">${esc(T("℟ RESPONSE", "℟ RÉPONSE"))}</span><b>${esc(rName)}</b>`;
      cueKey = "RESP:" + respCue.name;
    } else if (optCue) {
      statusHtml = `<span class="k ao-schola-k-org">${esc(T("SCHOLA · ORGAN", "SCHOLA · ORGUE"))}</span><b>${esc(T("Offertory motet or organ interlude", "Motet d’offertoire ou interlude d’orgue"))}</b>`;
      cueKey = "OPT:OFF";
    } else if (soloOrg) {
      const orgLbl = /postlude/i.test(soloOrg.label)
        ? T("Recessional organ postlude", "Sortie d’orgue")
        : /communion/i.test(soloOrg.label)
          ? T("Post-Communion organ interlude", "Interlude après la Communion")
          : T("Offertory organ interlude", "Interlude d’orgue à l’Offertoire");
      statusHtml = `<span class="k ao-schola-k-org">${esc(T("ORGAN", "ORGUE"))}</span><b>${esc(orgLbl)}</b>`;
      cueKey = "ORG:" + soloOrg.start.join(":");
    } else if (recSil) {
      statusHtml = `<span class="k ao-schola-k-sil">${esc(T("SILENCE", "SILENCE"))}</span><b>${esc(T("Devout silence recommended", "Silence recueilli recommandé"))}</b>`;
      cueKey = "SIL:REC";
    } else {
      const v = c && c.voice ? c.voice.sung : "X";
      const status =
        v === "S" || v === "Q"
          ? T("Priest in secret · Silence", "Prêtre à voix basse · Silence")
          : v === "C"
            ? T("Priest sings", "Le prêtre chante")
            : T("Schola silent", "Schola silencieuse");
      statusHtml = `<b>${esc(status)}</b>`;
      cueKey = "QUIET:" + v;
    }
    mlab.classList.add("is-pickable");
    mlab.dataset.aoScholaPick = "chants";
    if (statusHtml !== lastHeaderHtml) { lastHeaderHtml = statusHtml; mlab.innerHTML = statusHtml + `<span class="ao-schola-caret">▾</span>`; }
    lastScholaKey = cueKey;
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
    programmaticScrollUntil = performance.now() + 600;
    lastProgScrollLeft = 0;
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
    if (Math.abs(mscr.scrollLeft - lastProgScrollLeft) < 3) return;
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
  const hint = displayMode === "tap"
    ? `<span class="ao-hint-tap">⇄ ${esc(T("Tap any prayer to translate", "Touchez une prière pour la traduire"))}</span>`
    : displayMode === "smart"
      ? `<span class="ao-hint-tap">⇄ ${esc(T("Context-smart language · tap to flip Latin", "Langue contextuelle · toucher pour le latin"))}</span>`
      : "";
  const oor = outOfRangeDate
    ? `<div class="ao-oor-banner">${esc(T(`Date ${outOfRangeDate} is outside this calendar snapshot (25 Oct 2026 – 4 Apr 2027). Showing ${currentDate}.`, `La date ${outOfRangeDate} est hors de la période couverte (25 oct. 2026 – 4 avr. 2027). Affichage du ${currentDate}.`))}</div>`
    : "";
  const votBar = activeVotiveId
    ? `<div class="ao-votive-active"><span>${esc(T("Votive Mass", "Messe votive"))} · ${esc(title)}</span><button type="button" data-ao-vclear="1">${esc(T("Mass of the day", "Messe du jour"))}</button></div>`
    : "";
  const fiBar = currentEntry && !activeVotiveId && Array.isArray(currentEntry.files) && currentEntry.files.length > 1
    ? `<div class="ao-fi-row">${currentEntry.files.map((f, idx) => `<button type="button" data-ao-fi="${idx}" class="${idx === currentFi ? "on" : ""}">${esc(lang === "fr" && f.labelFr ? f.labelFr : f.label)}</button>`).join("")}</div>`
    : "";
  return `${oor}${votBar}<div class="ao-dayhd"><small>${esc(fmtDate(currentDate))}</small><b>${esc(title)}</b><span>${esc([rank, col, form].filter(Boolean).join(" · "))}</span>${fiBar}${hint}</div>`;
}

function cardTitle(c) {
  if (!c) return "";
  if (isReq && c.card === 1) return T("At the Foot of the Altar", "Au bas de l’autel");
  if (c.id === "Q1" && LIVE.st.form === "low" && !isReq) return T("Prayers After Low Mass · Leonine Prayers", "Prières après la messe basse · Prières léonines");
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
    `<button type="button" data-ao-disp="smart" class="${displayMode === "smart" ? "on" : ""}">${esc(T("Smart", "Context."))}</button>` +
    `<button type="button" data-ao-disp="tap" class="${displayMode === "tap" ? "on" : ""}">${esc(T("Tap", "Toucher"))}</button>` +
    `<button type="button" data-ao-disp="both" class="${displayMode === "both" ? "on" : ""}">${esc(T("Both", "Les deux"))}</button>` +
    `<button type="button" data-ao-disp="la" class="${displayMode === "la" ? "on" : ""}">Latin</button>` +
    `</div>` +
    `<div class="sk">${esc(T("TEXT SIZE", "TAILLE DU TEXTE"))}</div>` +
    `<div class="ao-lang-seg">` +
    TEXT_SCALES.map(sz => `<button type="button" data-ao-set-fs="${sz}" class="${textScale === sz ? "on" : ""}">${Math.round(sz * 100)}%</button>`).join("") +
    `</div>` +
    `<div class="sk">${esc(T("RUBRICS", "RUBRIQUES"))}</div>` +
    `<div class="ao-lang-seg">` +
    `<button type="button" data-ao-rub="minimal" class="${rubricMode === "minimal" ? "on" : ""}">${esc(T("Minimal", "Discrètes"))}</button>` +
    `<button type="button" data-ao-rub="full" class="${rubricMode === "full" ? "on" : ""}">${esc(T("Full", "Complètes"))}</button>` +
    `</div>` +
    `<div class="sk">${esc(T("KYRIALE (ORDINARY)", "KYRIALE (ORDINAIRE)"))}</div>` +
    `<div class="ao-kyriale-grid">` +
    KYRIALE_CHOICES.map(k => `<button type="button" data-ao-ky="${k.id}" class="${sel.KYRIE === k.id ? "on" : ""}">${esc(lang === "fr" ? k.labelFr : k.label)}</button>`).join("") +
    `</div>` +
    `<div class="sk">${esc(T("CREDO TONE", "TON DU CREDO"))}</div>` +
    `<div class="ao-lang-seg">` +
    CREDO_CHOICES.map(k => `<button type="button" data-ao-cr="${k.id}" class="${sel.CREDO === k.id ? "on" : ""}">${esc(lang === "fr" ? k.labelFr : k.label)}</button>`).join("") +
    `</div>` +
    (LIVE.st.form === "low"
      ? `<div class="sk">${esc(T("LOW MASS PARTICIPATION", "MESSE BASSE · RÉPONSES"))}</div>` +
        `<div class="ao-lang-seg">` +
        `<button type="button" data-ao-serve="off" class="${serveMode === "off" ? "on" : ""}">${esc(T("Silent", "Silenc."))}</button>` +
        `<button type="button" data-ao-serve="dialogue" class="${serveMode === "dialogue" ? "on" : ""}">${esc(T("Dialogue", "Dialogue"))}</button>` +
        `<button type="button" data-ao-serve="server" class="${serveMode === "server" ? "on" : ""}">${esc(T("Serving", "Servir"))}</button>` +
        `</div>`
      : "") +
    `<div class="sk">${esc(T("LANGUAGE", "LANGUE"))}</div>` +
    `<div class="ao-lang-seg">` +
    `<button type="button" data-ao-lang="en" class="${lang === "en" ? "on" : ""}">English</button>` +
    `<button type="button" data-ao-lang="fr" class="${lang === "fr" ? "on" : ""}">Français</button>` +
    `</div>` +
    `<button type="button" data-ao-nav="votive">${esc(T("Votive Masses (IV class)", "Messes votives (IVe classe)"))}<span>›</span></button>` +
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
    const crb = e.target.closest("[data-ao-cr]");
    if (crb) {
      userCredo = crb.dataset.aoCr; sel.CREDO = userCredo; savePrefs();
      scholaPinned = false; lastScholaKey = null;
      LIVE.rebuild();
      sc.querySelector(".ao-live-actions")?.remove(); LIVE.openSheet(); return;
    }
    const srvb = e.target.closest("[data-ao-serve]");
    if (srvb) {
      serveMode = srvb.dataset.aoServe; savePrefs(); LIVE.rebuild();
      sc.querySelector(".ao-live-actions")?.remove(); LIVE.openSheet(); return;
    }
    const db = e.target.closest("[data-ao-disp]");
    if (db) {
      displayMode = db.dataset.aoDisp; savePrefs(); LIVE.rebuild();
      const ts = document.getElementById("ts"); if (ts) ts.scrollTop = 0;
      sc.querySelector(".ao-live-actions")?.remove(); LIVE.openSheet(); return;
    }
    const fsb = e.target.closest("[data-ao-set-fs]");
    if (fsb) {
      textScale = +fsb.dataset.aoSetFs || 1; savePrefs(); syncModeBar();
      sc.querySelector(".ao-live-actions")?.remove(); LIVE.openSheet(); return;
    }
    const rbBtn = e.target.closest("[data-ao-rub]");
    if (rbBtn) {
      rubricMode = rbBtn.dataset.aoRub === "full" ? "full" : "minimal"; savePrefs(); lastMarkKey = null; LIVE.rebuild();
      sc.querySelector(".ao-live-actions")?.remove(); LIVE.openSheet(); return;
    }
    const lb = e.target.closest("[data-ao-lang]");
    if (lb) {
      lang = lb.dataset.aoLang; lastScholaKey = null; lastMarkKey = null; lastRailLHtml = null; lastRailRHtml = null; LIVE.rebuild(); syncModeBar();
      const ts = document.getElementById("ts"); if (ts) ts.scrollTop = 0;
      sc.querySelector(".ao-live-actions")?.remove(); LIVE.openSheet(); return;
    }
    const nb = e.target.closest("[data-ao-nav]");
    if (!nb) return;
    const t = nb.dataset.aoNav;
    if (t === "votive") { el.classList.remove("on"); void openVotiveSheet(); }
    else if (t === "missal") navTo("missal", "mass.html?" + new URLSearchParams({ mode: "missal", date: dateParam, form: formParam, lang }), { date: dateParam, form: formParam, lang });
    else if (t === "print") navTo("mass", "mass.html?" + new URLSearchParams({ print: "1", date: dateParam, lang }), { print: "1", date: dateParam, lang });
    else if (t === "prepare") navTo("prepare", "mass-prayers.html?" + new URLSearchParams({ kind: "prepare", lang }), { kind: "prepare", lang });
  });

  const sh = sc.querySelector(".sh");
  const note = sc.querySelector(".note");
  if (sh && !sc.querySelector(".ao-set-adv")) {
    const adv = document.createElement("details");
    adv.className = "ao-set-adv";
    adv.innerHTML = `<summary>${esc(T("Sanctuary & Local Customs", "Sanctuaire et coutumes locales"))}</summary><div class="ao-set-adv-body"></div>`;
    const body = adv.querySelector(".ao-set-adv-body");
    let cur = sh.nextSibling;
    while (cur && cur !== note) {
      const next = cur.nextSibling;
      body.appendChild(cur);
      cur = next;
    }
    if (note) body.appendChild(note);
    sh.after(block);
    block.after(adv);
  } else if (sh) {
    sh.after(block);
  } else {
    sc.appendChild(block);
  }
}

// Modebar, Rail Toast, C55 toggle, Tap-to-translate + Schola sync/expand/sub-chant + Catena Aurea drawer
document.addEventListener("click", async e => {
  const vmBtn = e.target.closest("[data-ao-view]");
  if (vmBtn) {
    viewMode = vmBtn.dataset.aoView === "missal" ? "missal" : "live";
    savePrefs();
    syncModeBar();
    if (viewMode === "live" && LIVE) {
      LIVE.mountPlan?.();
      LIVE.sizeBand?.();
    }
    return;
  }
  const amBtn = e.target.closest("[data-ao-anim]");
  if (amBtn) {
    animMode = ["3d", "2d", "text"].includes(amBtn.dataset.aoAnim) ? amBtn.dataset.aoAnim : "3d";
    savePrefs();
    if (LIVE) {
      LIVE.st.animMode = animMode;
      LIVE.mountPlan?.();
    }
    syncModeBar();
    return;
  }
  if (e.target.closest("[data-ao-print-missal]")) {
    window.print();
    return;
  }
  const partToggle = e.target.closest("[data-ao-part-toggle]");
  if (partToggle) {
    partBarOpen = !partBarOpen;
    const pb = document.getElementById("aoPartbar");
    if (pb) pb.hidden = !partBarOpen;
    partToggle.setAttribute("aria-expanded", String(partBarOpen));
    return;
  }
  const colsBtn = e.target.closest("[data-ao-cols]");
  if (colsBtn) {
    missalCols = colsBtn.dataset.aoCols === "1" ? "1" : "2";
    savePrefs();
    syncModeBar();
    return;
  }
  const fsBtn = e.target.closest("[data-ao-fs]");
  if (fsBtn) {
    const dir = +fsBtn.dataset.aoFs;
    const idx = Math.max(0, TEXT_SCALES.indexOf(textScale));
    textScale = TEXT_SCALES[Math.max(0, Math.min(TEXT_SCALES.length - 1, idx + dir))];
    savePrefs();
    syncModeBar();
    return;
  }
  const partBtn = e.target.closest("[data-ao-part]");
  if (partBtn && LIVE) {
    const pj = PART_JUMPS.find(x => x.id === partBtn.dataset.aoPart);
    if (pj) {
      const target = LIVE.cards().find(x => pj.secs.includes(x.section));
      const PP = LIVE.getP && LIVE.getP();
      if (target && PP && PP[target.id]) {
        LIVE.setTime(PP[target.id][0] + 0.01, null);
        syncPartBar(target.section);
      }
    }
    partBarOpen = false;
    const pb = document.getElementById("aoPartbar");
    if (pb) pb.hidden = true;
    const ttlEl = document.getElementById("title");
    if (ttlEl) ttlEl.setAttribute("aria-expanded", "false");
    return;
  }
  if (e.target.closest("[data-ao-schola-toggle]")) {
    scholaCollapsed = !scholaCollapsed;
    savePrefs();
    document.body.classList.toggle("ao-schola-min", !!scholaCollapsed && viewMode === "live");
  document.body.classList.toggle("ao-schola-night", scholaTheme === "night");
    lastToolsHtml = null;
    const box = document.getElementById("mbox");
    if (box && LIVE && LIVE.getTNow) {
      const t = LIVE.getTNow();
      const main = LIVE.mainSchola ? LIVE.mainSchola(t).main : null;
      syncMhdTools(scholaPinned ? pinnedScore : currentScore, findScoreForScholaBlock(main, null, t));
    }
    return;
  }
  const fiBtn = e.target.closest("[data-ao-fi]");
  if (fiBtn && currentEntry && currentEntry.files[+fiBtn.dataset.aoFi]) {
    currentFi = +fiBtn.dataset.aoFi;
    DAY_BASE = await properFile(currentEntry.files[currentFi].file);
    P = DAY_BASE;
    activeVotiveId = null;
    mapDay();
    scholaPinned = false; lastScholaKey = null; lastMarkKey = null; lastRailLHtml = null; lastRailRHtml = null;
    LIVE.rebuild();
    syncModeBar();
    return;
  }
  const vPick = e.target.closest("[data-ao-vpick]");
  if (vPick) {
    const v = await votiveFor(vPick.dataset.aoVpick);
    if (v && v.ok) {
      activeVotiveId = v.id;
      P = { ...v.data, rank: DAY_BASE.rank, commemorations: [], showGloria: v.gloria, showCredo: false, preface: null, _votive: v };
      const sh = document.getElementById("aoVotiveSheet"); if (sh) sh.hidden = true;
      mapDay();
      scholaPinned = false; lastScholaKey = null; lastMarkKey = null;
      LIVE.rebuild();
      syncModeBar();
    }
    return;
  }
  if (e.target.closest("[data-ao-vclear]")) {
    activeVotiveId = null;
    P = DAY_BASE;
    mapDay();
    scholaPinned = false; lastScholaKey = null; lastMarkKey = null;
    LIVE.rebuild();
    syncModeBar();
    return;
  }
  const toastEl = e.target.closest("[data-ao-toast]");
  if (toastEl) {
    showRailToast(toastEl.dataset.aoToast);
    return;
  }
  const c55Btn = e.target.closest("[data-ao-c55]");
  if (c55Btn && LIVE) {
    const want = c55Btn.dataset.aoC55 === "on" ? "on" : "off";
    c55Mode = want;
    LIVE.st.c55 = want;
    savePrefs();
    const keepT = LIVE.getTNow ? LIVE.getTNow() : 0;
    lastMarkKey = null;
    lastRailLHtml = null;
    lastRailRHtml = null;
    LIVE.rebuild();
    const targetCard = LIVE.cards().find(x => x.card === (want === "on" ? 55 : 56));
    const PP = LIVE.getP && LIVE.getP();
    if (targetCard && PP && PP[targetCard.id]) LIVE.setTime(PP[targetCard.id][0] + 0.01, null);
    else LIVE.setTime(keepT, null);
    return;
  }
  const optC55 = e.target.closest('[data-opt="c55"]');
  if (optC55 && optC55.dataset.v) {
    c55Mode = optC55.dataset.v === "on" ? "on" : "off";
    savePrefs();
  }
  const syncBtn = e.target.closest("[data-ao-sync]");
  if (syncBtn) { closeScholaPick(); unpinSchola(); return; }
  const expBtn = e.target.closest("[data-ao-expand-score]");
  if (expBtn) { closeScholaPick(); openChantSheet(); return; }
  if (e.target.closest("[data-ao-schola-theme]")) {
    scholaTheme = scholaTheme === "night" ? "parchment" : "night";
    savePrefs();
    document.body.classList.toggle("ao-schola-night", scholaTheme === "night");
    lastToolsHtml = null;
    const popThemeBtn = document.querySelector("#aoScholaPick [data-ao-schola-theme]");
    if (popThemeBtn) popThemeBtn.textContent = scholaTheme === "night" ? `☀ ${T("Parchment", "Parchemin")}` : `◐ ${T("Night", "Nuit")}`;
    const box = document.getElementById("mbox");
    if (box && LIVE && LIVE.getTNow) {
      const t = LIVE.getTNow();
      const main = LIVE.mainSchola ? LIVE.mainSchola(t).main : null;
      syncMhdTools(scholaPinned ? pinnedScore : currentScore, findScoreForScholaBlock(main, null, t));
    }
    return;
  }
  const pickTrigger = e.target.closest("[data-ao-schola-pick]");
  if (pickTrigger) {
    openScholaPick(pickTrigger.dataset.aoScholaPick);
    return;
  }
  if (e.target.closest("[data-ao-pick-close]")) { closeScholaPick(); return; }
  const pickKy = e.target.closest("[data-ao-pick-ky]");
  if (pickKy) {
    applyKyrialeChoice(pickKy.dataset.aoPickKy);
    if (scholaPinned && pinnedScore) {
      const m = pinnedScore.key && pinnedScore.key.match(/^ORD:(KYRIE|GLORIA|SANCTUS_BENEDICTUS|AGNUS_DEI)/);
      if (m) {
        const updated = buildOrdinaryScore(m[1], pinnedScore.range || [0, 1]);
        if (updated && updated.gabc) { pinnedScore = updated; pinnedScoreKey = updated.key; renderPinnedScoreRibbon(pinnedScore); }
      }
    }
    closeScholaPick();
    rerenderCurrentRibbon();
    return;
  }
  const pickCr = e.target.closest("[data-ao-pick-cr]");
  if (pickCr) {
    userCredo = pickCr.dataset.aoPickCr; sel.CREDO = userCredo; savePrefs();
    if (scholaPinned && pinnedScore && /^ORD:CREDO/.test(pinnedScore.key || "")) {
      const updated = buildOrdinaryScore("CREDO", [0, 1]);
      if (updated && updated.gabc) { pinnedScore = updated; pinnedScoreKey = updated.key; renderPinnedScoreRibbon(pinnedScore); }
    }
    closeScholaPick();
    rerenderCurrentRibbon();
    return;
  }
  const pickCh = e.target.closest("[data-ao-pick-chant]");
  if (pickCh) {
    const all = getAllDayChants();
    const chosen = all[+pickCh.dataset.aoPickChant];
    if (chosen && chosen.gabc) {
      scholaPinned = true;
      pinnedScore = chosen;
      pinnedScoreKey = chosen.key;
      if (scholaCollapsed) {
        scholaCollapsed = false;
        savePrefs();
        document.body.classList.remove("ao-schola-min");
      }
      document.body.classList.remove("ao-schola-quiet");
      const box = document.getElementById("mbox");
      if (box) box.classList.remove("quiet");
      renderScholaHeader(chosen, true);
      renderPinnedScoreRibbon(chosen);
      closeScholaPick();
      if (box && LIVE && LIVE.getTNow) {
        const t = LIVE.getTNow();
        const main = LIVE.mainSchola ? LIVE.mainSchola(t).main : null;
        syncMhdTools(pinnedScore, findScoreForScholaBlock(main, null, t));
      }
    } else {
      closeScholaPick();
    }
    return;
  }
  if (scholaPickMode && !e.target.closest("#mbox")) {
    closeScholaPick();
  }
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
  if (tap) {
    if (viewMode === "missal") return;
    tap.classList.toggle("flipped");
    return;
  }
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
  window.__AO_LIVE_OMITTED_HTML = (c, it) => {
    if (c && c.card === 55 && c55Mode !== "on" && LIVE.st.com !== "no") {
      return `<button type="button" class="ao-c55-toggle" data-ao-c55="on">${esc(T("Second Confiteor & Absolution (optional local custom)", "Second Confiteor et absolution (coutume locale)"))}<span>+ ${esc(T("Show", "Afficher"))}</span></button>`;
    }
    if (c && (c.card === 64 || c.card === 65) && it && it.why) {
      return `<div class="om" data-om="${c.card}">${c.card}. ${esc(cardTitle(c))} · ${esc(it.why)}</div>`;
    }
    return null;
  };
  window.__AO_LIVE_SECTION_NAME = s => (lang === "fr" && SECN_FR[s]) || LIVE.SECN[s] || s;
  window.__AO_LIVE_SCHOLA = updateSchola;
  window.__AO_LIVE_EXTEND_SETTINGS = extendSettings;
  window.__AO_LIVE_MARK_ANCHOR = markAnchorSmart;
  window.__AO_LIVE_RAILS = renderRailsSmart;

  LIVE.st.animMode = animMode;
  LIVE.st.c55 = c55Mode;
  ensureChromeControls();
  syncModeBar();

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
  lastMarkKey = null;
  lastRailLHtml = null;
  lastRailRHtml = null;
  LIVE.segs();
  LIVE.rebuild();
  syncModeBar();
  let jumpedToCard = false;
  if (Q.card) {
    const want = String(Q.card).trim();
    const target = LIVE.cards().find(x => x.id === want || String(x.card) === want);
    const PP = LIVE.getP && LIVE.getP();
    if (target && PP && PP[target.id]) {
      const ph = Q.phase != null && Number.isFinite(+Q.phase) ? Math.max(0, Math.min(0.99, +Q.phase)) : 0.01;
      LIVE.setTime(PP[target.id][0] + ph * PP[target.id][1], null);
      jumpedToCard = true;
    }
  }
  if (!jumpedToCard) {
    const ts = document.getElementById("ts");
    if (ts) ts.scrollTop = 0;
  }
  if (Q.panel === "votive") {
    void openVotiveSheet();
  }
  document.body.classList.remove("ao-loading");

  if (window.AO) {
    AO.chrome({ tabbar: false, screen: "mass" });
    AO.guard?.({ on: true, en: "Leave the Mass?", fr: "Quitter la messe ?" });
    AO.on(m => {
      if (m.type === "settings" && m.lang && m.lang !== lang) {
        lang = m.lang === "fr" ? "fr" : "en";
        lastScholaKey = null;
        lastMarkKey = null;
        lastRailLHtml = null;
        lastRailRHtml = null;
        LIVE.rebuild();
        syncModeBar();
      }
    });
    AO.ready && AO.ready({ module: "mass-live" });
  }
}

init();
