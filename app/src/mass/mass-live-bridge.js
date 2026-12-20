/* Ad Orientem · Mass LIVE 3D Bridge
   Connects the 3D Sanctuary + 376-event engine (app/mass-live.html) to our real
   1962 Mass Ordinary (LIVE_CARDS / MASS_ORDINARY), monthly day Proper packs
   (src/mass/propers/pack-YYYY-MM.json), Canon propers, exact liturgical colour,
   Missal/Print/Preparation navigation, AO.guard, and live language updates. */
import { LIVE_CARDS } from "./schola.data.js";
import { CANON_PROPERS } from "./canon-propers.data.js";

const LIVE = window.__AO_LIVE;
if (!LIVE) {
  console.warn("[mass-live-bridge] window.__AO_LIVE not found");
}

const Q = Object.assign(
  Object.fromEntries(new URLSearchParams(location.search)),
  (window.AO && window.AO.params) || {}
);

let lang = Q.lang === "fr" ? "fr" : Q.lang === "la" ? "la" : "en";
const esc = v =>
  String(v ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[c]));
const br = v => esc(v).replace(/\n/g, "<br>");
const T = (en, fr) => (lang === "fr" ? fr : en);

const COLOR_HEX = {
  White: "#f3ecd9",
  Gold: "#f3ecd9",
  Red: "#8e2a2c",
  Green: "#3f8a55",
  Violet: "#6b4ea3",
  Purple: "#6b4ea3",
  Rose: "#b86b82",
  Black: "#151515"
};

let INDEX = null;
let P = null;
let currentDate = /^\d{4}-\d{2}-\d{2}$/.test(Q.date || "") ? Q.date : null;
const PACKS = new Map();

async function properFile(f) {
  const m = f.slice(0, 7);
  if (!PACKS.has(m)) {
    PACKS.set(m, fetch("src/mass/propers/pack-" + m + ".json").then(r => r.json()));
  }
  const pack = await PACKS.get(m);
  return pack.files[f];
}

async function loadRealDay() {
  INDEX = INDEX || (await fetch("src/mass/propers/index.json").then(r => r.json()));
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
  if (!entry || entry.status !== "READY") {
    P = null;
    return entry;
  }
  const fi = Q.fi != null && entry.files[+Q.fi] ? +Q.fi : entry.defaultIndex;
  P = await properFile(entry.files[fi].file);
  return entry;
}

function fmtDate(iso) {
  if (!iso) return "";
  try {
    return new Date(iso + "T12:00:00Z").toLocaleDateString(
      lang === "fr" ? "fr-FR" : "en-GB",
      { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }
    );
  } catch {
    return iso;
  }
}

function mapForm() {
  const f = String(Q.form || "").toLowerCase();
  if (f === "low") {
    LIVE.st.form = "low";
    LIVE.st.solemn = false;
  } else if (f === "solemn") {
    LIVE.st.form = "sung";
    LIVE.st.solemn = true;
    LIVE.st.inc = true;
  } else {
    LIVE.st.form = "sung";
    LIVE.st.solemn = false;
  }
  if (Q.incense === "1") LIVE.st.inc = true;
  else if (Q.incense === "0" && !LIVE.st.solemn) LIVE.st.inc = false;
}

function mapDay() {
  if (!P) return;
  const nm = String(P.name || "");
  const col = String(P.color || "");
  const isReq = Q.req === "1" || !!P.isRequiem;
  let dayKey = "ordinary";
  if (isReq) dayKey = "requiem";
  else if ((currentDate || "").endsWith("-12-25")) dayKey = "christmas";
  else if (/Easter/i.test(nm)) dayKey = "easter";
  else if (/Passion/i.test(nm)) dayKey = "passion";
  else if (/Advent|Ember|Lent|Violet|Purple/i.test(col + " " + nm)) dayKey = "advent";
  LIVE.st.day = dayKey;
  window.__AO_LIVE_LIT_OVERRIDE = isReq ? "#151515" : COLOR_HEX[col] || null;
}

function renderPara(la, vern, kind) {
  const cls =
    kind === "USER_RESPONSE" || kind === "MINISTER_RESPONSE"
      ? "mu-u resp"
      : kind === "PRIEST_PRIVATE"
        ? "mu-u quiet"
        : "mu-u";
  const showLa = !!la;
  const showVern = lang !== "la" && !!vern;
  if (!showLa && !showVern) return "";
  return (
    `<div class="${cls}">` +
    (showLa ? `<p class="la-p" lang="la">${br(la)}</p>` : "") +
    (showVern ? `<p class="vn-p" lang="${lang}">${br(vern)}</p>` : "") +
    `</div>`
  );
}

function properSlotHtml(slotKey) {
  const sl = P && P.slots && P.slots[slotKey];
  if (!sl || !sl.paras) return [];
  const formKey = LIVE.st.form === "low" ? "LOW" : "SUNG";
  const paras = sl.paras[formKey] || sl.paras.SUNG || sl.paras.LOW || [];
  const out = [];
  for (const x of paras) {
    if (!x) continue;
    const la = x.la || "";
    const vern =
      lang === "fr"
        ? x.fr || x.en || ""
        : x.en || "";
    if (!la && !vern) continue;
    out.push(renderPara(la, vern, x.kind || x.speaker || "PUBLIC_TEXT"));
  }
  return out.filter(Boolean);
}

function textBlocksForCard(c) {
  if (!c) return null;
  const n = c.card;
  if (n == null) return null;
  const lc = LIVE_CARDS.find(x => x.n === n);
  if (!lc || !Array.isArray(lc.p)) return null;
  const out = [];
  const seenSlots = new Set();
  for (const u of lc.p) {
    if (!u) continue;
    if (u.ps) {
      if (!seenSlots.has(u.ps)) {
        seenSlots.add(u.ps);
        const sBlocks = properSlotHtml(u.ps);
        if (sBlocks.length) out.push(...sBlocks);
      }
      continue;
    }
    if (u.k === "PRIEST_ACTION") {
      const rub = lang === "fr" ? u.fr || u.en : u.en;
      if (rub) out.push(`<p class="rub-p">${esc(rub)}</p>`);
      continue;
    }
    const la = u.la || "";
    const vern = lang === "fr" ? u.fr || u.en || "" : u.en || "";
    const h = renderPara(la, vern, u.k);
    if (h) out.push(h);
  }
  // Attach proper Communicantes/Hanc igitur note inside Canon when applicable
  if (n === 32 && P && CANON_PROPERS && Array.isArray(CANON_PROPERS.communicantes)) {
    const nm = String(P.name || "");
    const match = CANON_PROPERS.communicantes.find(
      cp => cp.match && new RegExp(cp.match, "i").test(nm)
    );
    if (match) {
      out.push(
        `<p class="rub-p">${esc(T("Proper Communicantes", "Communicantes propre"))}: ${esc(match.title || "")}</p>`
      );
    }
  }
  return out.length ? out : null;
}

function dayHeaderHtml() {
  if (!P) return null;
  const title = lang === "fr" && P.nameFr && P.nameFr !== P.name ? P.nameFr : P.name;
  const meta = [P.rank, P.color, LIVE.st.solemn ? "Solemn" : LIVE.st.form === "low" ? T("Low Mass", "Messe basse") : T("Sung Mass", "Messe chantée")]
    .filter(Boolean)
    .join(" · ");
  return (
    `<div class="ao-dayhd">` +
    `<small>${esc(fmtDate(currentDate))}</small>` +
    `<b>${esc(title)}</b>` +
    `<span>${esc(meta)}</span>` +
    `</div>`
  );
}

function navTo(route, fallbackHref, params = {}) {
  if (window.AO && AO.embedded) {
    AO.go(route, params);
  } else {
    location.href = fallbackHref;
  }
}

function extendSettings(el) {
  const sc = el && el.querySelector(".sc");
  if (!sc || sc.querySelector(".ao-live-actions")) return;
  const formParam = LIVE.st.solemn ? "solemn" : LIVE.st.form;
  const dateParam = currentDate || "";
  const qMissal = new URLSearchParams({
    mode: "missal",
    date: dateParam,
    form: formParam,
    lang: lang === "la" ? "en" : lang
  }).toString();
  const qPrint = new URLSearchParams({
    print: "1",
    date: dateParam,
    lang: lang === "la" ? "en" : lang
  }).toString();
  const qPrep = new URLSearchParams({
    kind: "prepare",
    lang: lang === "la" ? "en" : lang
  }).toString();

  const block = document.createElement("div");
  block.className = "ao-live-actions";
  block.innerHTML =
    `<div class="sk">${esc(T("TEXT LANGUAGE", "LANGUE DU TEXTE"))}</div>` +
    `<div class="ao-lang-seg">` +
    `<button type="button" data-ao-lang="en" class="${lang === "en" ? "on" : ""}">LA + EN</button>` +
    `<button type="button" data-ao-lang="fr" class="${lang === "fr" ? "on" : ""}">LA + FR</button>` +
    `<button type="button" data-ao-lang="la" class="${lang === "la" ? "on" : ""}">Latin</button>` +
    `</div>` +
    `<button type="button" data-ao-nav="missal">${esc(T("Open Missal reader (continuous)", "Ouvrir le missel (continu)"))}<span>›</span></button>` +
    `<button type="button" data-ao-nav="print">${esc(T("Printable Mass sheet (PDF)", "Feuille de messe (PDF)"))}<span>›</span></button>` +
    `<button type="button" data-ao-nav="prepare">${esc(T("Before / After Mass prayers", "Prières avant / après la messe"))}<span>›</span></button>`;

  block.addEventListener("click", e => {
    const lb = e.target.closest("[data-ao-lang]");
    if (lb) {
      lang = lb.dataset.aoLang;
      const keep = LIVE.cardEls()[0] ? undefined : null;
      LIVE.rebuild();
      LIVE.openSheet();
      void keep;
      return;
    }
    const nb = e.target.closest("[data-ao-nav]");
    if (!nb) return;
    const target = nb.dataset.aoNav;
    if (target === "missal") {
      navTo("missal", "mass.html?" + qMissal, {
        date: dateParam,
        form: formParam,
        lang: lang === "la" ? "en" : lang
      });
    } else if (target === "print") {
      navTo("mass", "mass.html?" + qPrint, {
        print: "1",
        date: dateParam,
        lang: lang === "la" ? "en" : lang
      });
    } else if (target === "prepare") {
      navTo("prepare", "mass-prayers.html?" + qPrep, {
        kind: "prepare",
        lang: lang === "la" ? "en" : lang
      });
    }
  });

  const note = sc.querySelector(".note");
  if (note) sc.insertBefore(block, note);
  else sc.appendChild(block);
}

async function init() {
  if (!LIVE) return;
  window.__AO_LIVE_TEXT_FOR_CARD = textBlocksForCard;
  window.__AO_LIVE_DAY_HEADER = dayHeaderHtml;
  window.__AO_LIVE_EXTEND_SETTINGS = extendSettings;

  mapForm();
  try {
    await loadRealDay();
    mapDay();
  } catch (err) {
    console.warn("[mass-live-bridge] Failed to load day propers:", err);
  }
  if (P) document.body.classList.add("ao-real-text");
  LIVE.segs();
  LIVE.rebuild();
  const ts = document.getElementById("ts");
  if (ts) ts.scrollTop = 0;
  if (window.AO) {
    AO.chrome({ tabbar: false, screen: "mass" });
    AO.guard?.({
      on: true,
      en: "Leave the Mass?",
      fr: "Quitter la messe ?"
    });
    AO.on(m => {
      if (m.type === "settings" && m.lang && m.lang !== lang) {
        lang = m.lang === "fr" ? "fr" : "en";
        LIVE.rebuild();
      }
    });
    AO.ready && AO.ready({ module: "mass-live" });
  }
}

init();
