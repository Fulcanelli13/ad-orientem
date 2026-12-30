/* Ad Orientem · v1.3A · The Three Guides (Formation › route "guides").
   Visual-novel stage rebuilt faithfully after PR #1551 (SPX_Study_Standalone_20261021.html):
   full-bleed atmospheric backdrop + standing character portrait + floating translucent dialogue panel
   with beat-by-beat segments, branching .choice buttons, inline citation pills, and slide-over Library/Search.
   Strictly backed by repo records (guides-pius.json, guides-chanoine.json, guides-sacristan.json); zero fabricated prose. */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const Q = (window.AO && AO.params) || Object.fromEntries(new URLSearchParams(location.search));
let lang = "en"; try { const p = JSON.parse(localStorage.getItem("ao.prefs") || "{}"); lang = Q.lang === "fr" || (!Q.lang && p.lang === "fr") ? "fr" : "en"; } catch {}
const T = (en, fr) => lang === "fr" ? fr : en;
const pick = o => o ? (o[lang] ?? o.en ?? "") : "";
const SPR = (c, p) => `assets/living-church/sprites/${c}-${p}.webp`;
const IC = {
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M8 7h8M8 11h6"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg>'
};

const GUIDES = {
  pius: {
    sprite: "pius", name: ["St Pius X", "Saint Pie X"],
    dom: ["Catechism & Doctrine", "Catéchisme et doctrine"],
    eyebrow: ["THE PAPAL STUDY", "LE CABINET PONTIFICAL"],
    pill: "1903—1908",
    title: ["Restore All Things in Christ", "Tout restaurer dans le Christ"],
    welcome: ["Enter the papal study to question St Pius X on catechesis, priestly holiness, and the renewal of Christian life — grounded sentence by sentence in Acerbo nimis, E supremi, and Haerent animo.",
      "Entrez dans le cabinet pontifical pour interroger saint Pie X sur la catéchèse, la sainteté sacerdotale et la vie chrétienne — fondé phrase par phrase sur Acerbo nimis, E supremi et Haerent animo."],
    sub: ["34 exchanges adapted from three of his documents", "34 échanges adaptés de trois de ses documents"],
    badge: ["Editorial adaptation · Review", "Adaptation éditoriale · Relecture"],
    startTurn: "SPX.BENCH.E_SUPREMI.T1",
    data: "guides-pius"
  },
  canon: {
    sprite: "canon", name: ["Monsieur le Chanoine", "Monsieur le Chanoine"],
    dom: ["Moral & Sexual Ethics", "Morale et éthique sexuelle"],
    eyebrow: ["THE RECTORY LIBRARY", "LA BIBLIOTHÈQUE DU PRESBYTÈRE"],
    pill: ["147 Formation Q&As", "147 Q&R Formation"],
    title: ["Reason, Virtue & Chastity", "Raison, vertu et chasteté"],
    welcome: ["Converse with Monsieur le Chanoine across 147 documented questions and 55 curated debate follow-ups drawn verbatim from Catholic moral theology and Formation sources.",
      "Échangez avec Monsieur le Chanoine à travers 147 questions documentées et 55 suites choisies, tirées fidèlement des fiches de morale de la Formation."],
    sub: ["147 Formation Q&As, 55 with follow-up dialogue", "147 questions de Formation, 55 avec suite"],
    badge: ["Formation Q&A · Review", "Q&R Formation · Relecture"],
    startTurn: "CSE001",
    data: "guides-chanoine"
  },
  sacristan: {
    sprite: "sacristan", name: ["The Sacristan", "Le Sacristain"],
    dom: ["Liturgy, Mass & Rubrics", "Liturgie, messe et rubriques"],
    eyebrow: ["THE VESTRY & SACRISTY", "LA SACRISTIE"],
    pill: ["Liturgy & Ceremonies", "Liturgie et cérémonies"],
    title: ["Preparing for the Altar", "Se préparer à l’autel"],
    welcome: ["Step into the sacristy to explore the Roman Missal, Low Mass serving, the ceremonies of the liturgical year, Latin, and the sacred glossary — every link opens the verified module directly.",
      "Entrez dans la sacristie pour découvrir le Missel romain, le service de la messe basse, les cérémonies de l’année, le latin et le glossaire — chaque lien ouvre directement le module vérifié."],
    sub: ["Guides you to the Missal, ceremonies, serving and glossary", "Vous oriente vers le missel, cérémonies, service et glossaire"],
    badge: ["App Referrals only", "Renvois internes"],
    startTurn: "mass",
    data: "guides-sacristan"
  }
};
const D = {};
const load = k => D[k] ? Promise.resolve(D[k]) : fetch(`src/learn/data/${GUIDES[k].data}.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(j => (D[k] = j));

const pose = q => /wicked|error|bitter|attack|weakening|corrupt|grave|sin|fervour/i.test(q) ? "grave"
  : /prayer|meditat|spiritual|conscience|baptism|charity|holiness/i.test(q) ? "thoughtful"
  : /hope|purpose|example|thank|pray for/i.test(q) ? "welcoming" : "explaining";

const STOP = new Set("a an and are as at be been but by can could did do does for from had has have how i in is it its may me my of on or our shall should so that the their them there these this those to was were what when where which who why will with would you your about le la les un une des du de et est en dans que qui quoi pour par sur au aux ce cette ces il elle ils on ne pas plus se sa son ses vous nous est-ce".split(" "));
const norm = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const terms = q => [...new Set((norm(q).match(/[a-z]{3,}/g) || []).filter(x => !STOP.has(x)))];
function rank(items, q, textOf) {
  const t = terms(q); if (!t.length) return [];
  return items.map(it => {
    const h = norm(textOf(it)); let s = 0;
    for (const w of t) if (h.includes(w)) s += w.length > 5 ? 2 : 1;
    return [s, it];
  }).filter(x => x[0] >= Math.min(2, t.length)).sort((a, b) => b[0] - a[0]).slice(0, 14).map(x => x[1]);
}

/* ---------- state & persistence ---------- */
const S = {guide: GUIDES[Q.guide] ? Q.guide : null, id: Q.id || null, step: 0, seg: 0, q: Q.q || "", doc: null, group: null, sacTopic: null, stack: []};
const snap = () => ({guide: S.guide, id: S.id, step: S.step, seg: S.seg, doc: S.doc, group: S.group, sacTopic: S.sacTopic});
const inner = () => window.AO?.inner?.(!!S.guide || S.stack.length > 0);
function go(next) { S.stack.push(snap()); Object.assign(S, next); inner(); render(true); }
function back() {
  if (!$("#sheet").hidden) { closeSheet(); return; }
  const p = S.stack.pop();
  if (p) { Object.assign(S, p); inner(); return render(true); }
  if (S.guide) { S.guide = null; S.id = null; inner(); return render(true); }
  return window.AO?.embedded ? AO.back() : history.back();
}

const RET = "ao.ret.guides.vn1";
function keep() { try { sessionStorage.setItem(RET, JSON.stringify({t: Date.now(), s: snap(), q: S.q, stack: S.stack})); } catch {} }
(function restore() {
  try {
    const r = JSON.parse(sessionStorage.getItem(RET) || "null"); sessionStorage.removeItem(RET);
    if (r && Date.now() - r.t < 9e5 && !Q.guide && !Q.id) { Object.assign(S, r.s); S.q = r.q || ""; S.stack = r.stack || []; }
  } catch {}
})();
function openRoute(route, params = {}) {
  keep();
  const p = {...params, lang};
  if (window.AO?.embedded) return AO.go(route, p);
  location.href = window.AO?.href ? AO.href(route, p) : route + ".html";
}

/* ---------- corpus helpers ---------- */
const turns = () => D.pius.docs.flatMap(d => d.turns.map(t => ({...t, doc: d})));
const turnById = id => turns().find(t => t.id === id);
const CER = [["tenebrae", "Tenebrae", "Ténèbres"], ["candlemas", "Candlemas", "Chandeleur"], ["ashes", "Ash Wednesday", "Mercredi des Cendres"], ["palms", "Palm Sunday", "Rameaux"], ["holythursday", "Holy Thursday", "Jeudi saint"], ["goodfriday", "Good Friday", "Vendredi saint"], ["vigil", "Easter Vigil", "Vigile pascale"], ["corpus", "Corpus Christi", "Fête-Dieu"], ["forty", "Forty Hours", "Quarante-Heures"], ["rogations", "Rogations", "Rogations"], ["absolution", "Absolution", "Absoute"]];
const TARGET = {
  "learn.mass_explorer": ["study", {c: "massstudy"}, "Understand the Mass", "Comprendre la messe", "Eight source-backed stages", "Huit étapes sourcées"],
  "learn.mass": ["missal", {form: "low"}, "The Mass, part by part", "La messe, partie par partie", "The whole Ordinary in the Missal reader", "Tout l’ordinaire dans le missel"],
  "learn.glossary": ["glossary", {}, "Glossary", "Glossaire", "Terms of the Mass, vestments and rubrics", "Termes de la messe, vêtements et rubriques"],
  "learn.latin": ["latin", {}, "Latin for the Missal", "Le latin du missel", "40 lessons in 8 stages", "40 leçons en 8 étapes"],
  "apostolate:DV01": ["apostolate", {id: "DV01"}, "Bringing someone to a first traditional Mass", "Accompagner quelqu’un à sa première messe traditionnelle", "Apostolate · Introduce a devotion", "Apostolat · Introduire une dévotion"]
};
const OBJ = {mass: ["Understand the Mass", "Comprendre la messe"], latin: ["Latin of the liturgy", "Le latin de la liturgie"], first_mass: ["Preparing for a first traditional Mass", "Préparer une première messe traditionnelle"]};
const SAC_TOPICS = {
  mass: {title: ["Understanding the Mass", "Comprendre la messe"], sub: ["Shape of the Mass, Missal & Sacraments", "Structure de la messe, Missel et Sacrements"],
    say: ["Choose a study stage or open the whole 1962 Ordinary side by side in the Missal reader.", "Choisissez une étape d’étude ou ouvrez tout l’ordinaire de 1962 dans le missel."],
    items: ["m:MF01", "m:MF02", "m:MF04", "m:MF05", "x:missal"]},
  serving: {title: ["Serving at the Altar", "Servir à l’autel"], sub: ["Low Mass responses & preparation", "Répons de la messe basse et préparation"],
    say: ["Here are the Low Mass server’s responses, preparation prayers before Mass, and vestments glossary.", "Voici les répons du servant à la messe basse, les prières préparatoires et le glossaire des ornements."],
    items: ["x:serving", "x:prepare", "g:G228", "g:G200"]},
  ceremonies: {title: ["Ceremonies of the Year", "Cérémonies de l’année"], sub: ["Holy Week, Candlemas, Corpus Christi", "Semaine sainte, Chandeleur, Fête-Dieu"],
    say: ["Select a liturgical ceremony to walk through its rites, postures, and source-backed rubrics.", "Sélectionnez une cérémonie liturgique pour parcourir ses rites et rubriques."],
    items: ["c:holythursday", "c:goodfriday", "c:vigil", "c:tenebrae", "c:corpus"]},
  latin: {title: ["Latin & Sacred Glossary", "Latin et glossaire sacré"], sub: ["40 lessons & 450 liturgical terms", "40 leçons et 450 termes liturgiques"],
    say: ["Study ecclesiastical Latin in 40 structured lessons or look up any liturgical term in the Glossary.", "Étudiez le latin liturgique en 40 leçons ou consultez le glossaire sacré."],
    items: ["x:latin", "x:glossary", "g:G281", "g:G282"]}
};
function sacPool() {
  const X = D.sacristan;
  return [
    ...X.glossary.map(g => ({k: "g", id: g.id, t: g.lab, r: "glossary", p: {id: g.id}, s: T("Glossary", "Glossaire")})),
    ...X.massstudy.map(m => ({k: "m", id: m.id, t: m.title, r: "study", p: {c: "massstudy", id: m.id}, s: T("Understand the Mass", "Comprendre la messe")})),
    ...X.tradlife.map(m => ({k: "t", id: m.id, t: m.title, r: "study", p: {c: "tradlife", id: m.id}, s: T("Traditional Catholic life", "La vie catholique traditionnelle")})),
    ...CER.map(c => ({k: "c", id: c[0], t: {en: c[1], fr: c[2]}, r: c[0], p: {}, s: T("Ceremonies of the year", "Cérémonies de l’année")})),
    {k: "x", id: "serving", t: {en: "Serving Low Mass · responses", fr: "Servir la messe basse · répons"}, r: "study", p: {c: "tradlife", id: "LMR"}, s: T("Altar server", "Servant d’autel")},
    {k: "x", id: "missal", t: {en: "The Mass, part by part (Missal)", fr: "La messe, partie par partie (Missel)"}, r: "missal", p: {form: "low"}, s: T("1962 Missal", "Missel 1962")},
    {k: "x", id: "prepare", t: {en: "Before Mass · preparation prayers", fr: "Avant la messe · prières de préparation"}, r: "prepare", p: {}, s: T("Mass preparation", "Préparation à la messe")},
    {k: "x", id: "latin", t: {en: "Latin for the Missal · 40 lessons", fr: "Le latin du missel · 40 leçons"}, r: "latin", p: {}, s: T("Latin course", "Cours de latin")},
    {k: "x", id: "glossary", t: {en: "Sacred Glossary · 450 terms", fr: "Glossaire sacré · 450 termes"}, r: "glossary", p: {}, s: T("Glossary", "Glossaire")}
  ];
}
function docLinks(d) {
  const L = {en: "English", fr: "Français", la: "Latina", it: "Italiano"};
  return `<ul class="gd-refs">${Object.entries(d.urls).map(([k, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(d.title)} · ${L[k] || k} · vatican.va ↗</a></li>`).join("")}</ul>`;
}

/* ---------- hub ---------- */
const ttl = (e, b) => { $("#ttl").innerHTML = `<span class="eyb">${esc(e)}</span><b>${esc(b)}</b>`; };
function hub() {
  $("#lf").classList.remove("in-vn");
  ttl(T("Formation", "Formation"), T("The Three Guides", "Les trois guides"));
  return `<span class="eyb">${esc(T("Formation · Living Church", "Formation · Église vivante"))}</span><h1 class="lf-h">${esc(T("The Three Guides", "Les trois guides"))}</h1>
  <p class="lf-intro">${esc(T("Enter each character’s study for guided dialogue grounded strictly in documented sources and liturgical routes.",
    "Entrez dans le cabinet de chaque guide pour un dialogue fidèle aux sources documentées et aux parcours liturgiques."))}</p>
  <div class="gd-cards">${Object.entries(GUIDES).map(([k, G]) => `<button class="gd-card" data-a="guide" data-v="${k}">
    <span class="pt"><img src="${SPR(G.sprite, k === "sacristan" ? "welcoming" : "neutral")}" alt=""></span>
    <span class="tx"><span class="eyb">${esc(T(...G.dom))}</span><b>${esc(T(...G.name))}</b><small>${esc(T(...G.sub))}</small>
    <span class="gd-tags"><span class="gd-badge${k === "sacristan" ? " mu" : ""}">${esc(T(...G.badge))}</span></span></span>
    <span class="ch" aria-hidden="true">›</span></button>`).join("")}</div>
  <p class="gd-warn">${esc(T("Nothing is generated outside recorded sources. Source provenance is accessible inside every scene.",
    "Rien n’est inventé hors des sources enregistrées. Les références exactes sont accessibles dans chaque scène."))}</p>`;
}

/* ---------- PR #1551 Visual-Novel Stage ---------- */
function activePose() {
  if (!S.id) return "welcoming";
  if (S.guide === "pius") return turnById(S.id)?.pose || "explaining";
  if (S.guide === "canon") {
    const r = D.canon.records.find(x => x.id === S.id);
    if (!r || r.access !== "PUBLIC_READER") return "neutral";
    return pose(r.exchanges[S.step || 0]?.visitor?.en || "");
  }
  return "explaining";
}

function piusVN() {
  const G = GUIDES.pius;
  if (!S.id) {
    ttl(T("The Three Guides", "Les trois guides"), T(...G.name));
    const featured = D.pius.docs.map(d => ({...d.turns[0], doc: d}));
    return {
      crumb: T(...G.eyebrow),
      body: `<div class="vn-head"><span class="vn-speaker">${esc(T(...G.name))}</span><span class="vn-pill">${esc(G.pill)}</span></div>
        <p class="vn-eyb">${esc(T(...G.eyebrow))}</p>
        <h1 class="vn-title">${esc(T(...G.title))}</h1>
        <p class="vn-text">${esc(T(...G.welcome))}</p>
        <div class="vn-cta">
          <button class="vn-pri" data-a="turn" data-v="${esc(G.startTurn)}">${esc(T("Begin conversation ›", "Commencer l’entretien ›"))}</button>
          <button class="vn-sec" data-a="library">${esc(T("Explore library", "Bibliothèque"))}</button>
        </div>
        <div class="vn-choices">${featured.map(t => `<button class="vn-choice" data-a="turn" data-v="${esc(t.id)}">${esc(pick(t.question))}<small>${esc(t.doc.title)} · ${esc(t.sections.join(", "))}</small></button>`).join("")}</div>`
    };
  }
  const t = turnById(S.id); if (!t) { S.id = null; return piusVN(); }
  ttl(T("St Pius X", "Saint Pie X"), t.doc.title);
  const segs = t.segments || [];
  const idx = Math.max(0, Math.min(S.seg || 0, segs.length - 1));
  const seg = segs[idx];
  const hasMore = idx < segs.length - 1;
  const rel = (t.related || []).map(turnById).filter(Boolean);
  return {
    crumb: `${esc(t.doc.title.toUpperCase())} · ${esc(t.sections.join(", "))}`,
    body: `<div class="vn-head"><span class="vn-speaker">${esc(T(...G.name))}</span><span class="vn-pill">${esc(t.doc.title)} · ${esc(t.sections.join(", "))}</span></div>
      <div class="vn-q">${esc(pick(t.question))}</div>
      <div class="vn-say">
        <p class="vn-text">${esc(pick(seg))} ${seg.claims.map(c => `<button class="gd-cl" data-a="claim" data-v="${esc(seg.id)}" aria-label="${esc(T("Source for this sentence", "Source de cette phrase"))} ${esc(c.locus)}"><span>${esc(c.locus)}</span></button>`).join("")}</p>
        ${segs.length > 1 ? `<div class="vn-beats">
          <span>${esc(T(`Part ${idx + 1} of ${segs.length}`, `Partie ${idx + 1} sur ${segs.length}`))}</span>
          <div class="vn-beatbtns">
            ${idx > 0 ? `<button class="vn-bmini" data-a="segPrev">${esc(T("‹ Prev", "‹ Préc."))}</button>` : ""}
            ${hasMore ? `<button class="vn-bmini pri" data-a="segNext">${esc(T("Continue ›", "Suite ›"))}</button>` : ""}
          </div>
        </div>` : ""}
      </div>
      ${t.qualification ? `<p class="vn-qual" lang="en">${esc(t.qualification)}</p>` : ""}
      ${!hasMore && rel.length ? `<div class="vn-choices"><span class="vn-chlabel">${esc(T("Continue dialogue", "Poursuivre le dialogue"))}</span>${rel.map(r => `<button class="vn-choice" data-a="turn" data-v="${esc(r.id)}">${esc(pick(r.question))}<small>${esc(r.doc.title)} · ${esc(r.sections.join(", "))}</small></button>`).join("")}</div>` : ""}
      <div class="vn-foot"><button class="vn-link" data-a="library">${esc(T("All 34 exchanges & search ›", "Les 34 échanges et recherche ›"))}</button><button class="vn-link" data-a="sourceDoc">${esc(T("Read encyclical ›", "Lire l’encyclique ›"))}</button></div>`
  };
}

function canonVN() {
  const G = GUIDES.canon, C = D.canon;
  if (!S.id) {
    ttl(T("The Three Guides", "Les trois guides"), G.name[0]);
    const featured = ["CSE001", "CSE006", "CSE011", "CSE016"].map(id => C.records.find(r => r.id === id)).filter(Boolean);
    return {
      crumb: T(...G.eyebrow),
      body: `<div class="vn-head"><span class="vn-speaker">${esc(G.name[0])}</span><span class="vn-pill">${esc(T(...G.pill))}</span></div>
        <p class="vn-eyb">${esc(T(...G.eyebrow))}</p>
        <h1 class="vn-title">${esc(T(...G.title))}</h1>
        <p class="vn-text">${esc(T(...G.welcome))}</p>
        <div class="vn-cta">
          <button class="vn-pri" data-a="rec" data-v="${esc(G.startTurn)}">${esc(T("Begin dialogue ›", "Commencer l’entretien ›"))}</button>
          <button class="vn-sec" data-a="library">${esc(T("Browse 15 topics", "15 thèmes"))}</button>
        </div>
        <div class="vn-choices">${featured.map(r => `<button class="vn-choice" data-a="rec" data-v="${esc(r.id)}">${esc(pick(r.exchanges[0].visitor))}<small>${esc(r.id)}${r.exchanges.length > 1 ? " · " + T("2-turn debate", "dialogue en 2 temps") : ""}</small></button>`).join("")}</div>`
    };
  }
  const r = C.records.find(x => x.id === S.id); if (!r) { S.id = null; return canonVN(); }
  ttl("Monsieur le Chanoine", r.id);
  if (r.access !== "PUBLIC_READER") {
    return {
      crumb: `${esc(r.id)} · ARCHIVE`,
      body: `<div class="vn-head"><span class="vn-speaker">Monsieur le Chanoine</span><span class="vn-pill">${esc(r.id)}</span></div>
        <p class="vn-text">${esc(T("This question is kept in the editorial archive and is not shown here.", "Cette question est conservée dans l’archive éditoriale et n’est pas affichée ici."))}</p>
        ${r.redirect ? `<div class="vn-choices"><button class="vn-choice" data-a="rec" data-v="${esc(r.redirect)}">${esc(T("See related question", "Voir la question liée"))} · ${esc(r.redirect)}</button></div>` : ""}`
    };
  }
  const ex = r.exchanges[Math.min(S.step || 0, r.exchanges.length - 1)];
  const step = Math.min(S.step || 0, r.exchanges.length - 1);
  const next = r.exchanges[step + 1];
  const sameGroup = C.records.filter(x => x.access === "PUBLIC_READER" && x.group === r.group && x.id !== r.id).slice(0, 2);
  return {
    crumb: `${esc(r.id)} · ${esc((C.groups.find(g => g.id === r.group)?.title?.[lang] || r.group).toUpperCase())}`,
    body: `<div class="vn-head"><span class="vn-speaker">Monsieur le Chanoine</span><span class="vn-pill">${esc(r.id)}</span></div>
      <div class="vn-q">${esc(pick(ex.visitor))}</div>
      <div class="vn-say">
        <p class="vn-text">${esc(pick(ex.chanoine))}</p>
        ${r.exchanges.length > 1 ? `<div class="vn-beats">
          <span>${esc(T(`Turn ${step + 1} of ${r.exchanges.length}`, `Temps ${step + 1} sur ${r.exchanges.length}`))}</span>
          <div class="vn-beatbtns">
            ${step > 0 ? `<button class="vn-bmini" data-a="recPrev">${esc(T("‹ Prev", "‹ Préc."))}</button>` : ""}
            ${next ? `<button class="vn-bmini pri" data-a="recStep">${esc(T("Continue ›", "Suite ›"))}</button>` : ""}
          </div>
        </div>` : ""}
      </div>
      <div class="vn-choices">
        ${next ? `<button class="vn-choice pri" data-a="recStep">${esc(pick(next.visitor))}<small>${esc(T("Curated follow-up ›", "Suite choisie ›"))}</small></button>` : ""}
        ${sameGroup.map(g => `<button class="vn-choice" data-a="rec" data-v="${esc(g.id)}">${esc(pick(g.exchanges[0].visitor))}<small>${esc(g.id)}</small></button>`).join("")}
      </div>
      <div class="vn-foot">
        <button class="vn-link" data-a="route" data-v="study" data-p='${esc(JSON.stringify({c: "ethics", id: r.id}))}'>${esc(T("Full Formation answer ›", "Réponse Formation ›"))}</button>
        <button class="vn-link" data-a="canonRefs">${esc(T(`Citations (${r.refs.length}) ›`, `Références (${r.refs.length}) ›`))}</button>
        <button class="vn-link" data-a="library">${esc(T("Search & topics ›", "Recherche ›"))}</button>
      </div>`
  };
}

function sacVN() {
  const G = GUIDES.sacristan, pool = sacPool();
  if (!S.id) {
    ttl(T("The Three Guides", "Les trois guides"), T(...G.name));
    return {
      crumb: T(...G.eyebrow),
      body: `<div class="vn-head"><span class="vn-speaker">${esc(T(...G.name))}</span><span class="vn-pill">${esc(T(...G.pill))}</span></div>
        <p class="vn-eyb">${esc(T(...G.eyebrow))}</p>
        <h1 class="vn-title">${esc(T(...G.title))}</h1>
        <p class="vn-text">${esc(T(...G.welcome))}</p>
        <div class="vn-cta">
          <button class="vn-pri" data-a="sacTopic" data-v="mass">${esc(T("Enter the Sacristy ›", "Entrer dans la sacristie ›"))}</button>
          <button class="vn-sec" data-a="library">${esc(T("Search Glossary & Rites", "Glossaire & rites"))}</button>
        </div>
        <div class="vn-choices">${Object.entries(SAC_TOPICS).map(([k, v]) => `<button class="vn-choice" data-a="sacTopic" data-v="${k}">${esc(T(...v.title))}<small>${esc(T(...v.sub))}</small></button>`).join("")}</div>`
    };
  }
  const tp = SAC_TOPICS[S.id] || SAC_TOPICS.mass;
  ttl(T(...G.name), T(...tp.title));
  const items = tp.items.map(key => pool.find(x => (x.k + ":" + x.id) === key)).filter(Boolean);
  return {
    crumb: T(...tp.title).toUpperCase(),
    body: `<div class="vn-head"><span class="vn-speaker">${esc(T(...G.name))}</span><span class="vn-pill">${esc(T(...tp.title))}</span></div>
      <div class="vn-say"><p class="vn-text">${esc(T(...tp.say))}</p></div>
      <div class="vn-choices">${items.map(x => `<button class="vn-choice pri" data-a="route" data-v="${esc(x.r)}" data-p='${esc(JSON.stringify(x.p))}'>${esc(pick(x.t))}${x.t.la ? ` <i lang="la">${esc(x.t.la)}</i>` : ""}<small>${esc(x.s)} ›</small></button>`).join("")}</div>
      <div class="vn-foot">
        <button class="vn-link" data-a="library">${esc(T("Search 450 glossary terms & ceremonies ›", "Chercher 450 termes et cérémonies ›"))}</button>
        <button class="vn-link" data-a="sacHome">${esc(T("Other topics ›", "Autres thèmes ›"))}</button>
      </div>`
  };
}

function sceneHTML() {
  $("#lf").classList.add("in-vn");
  const G = GUIDES[S.guide];
  const vm = S.guide === "pius" ? piusVN() : S.guide === "canon" ? canonVN() : sacVN();
  const bg = S.guide === "pius" ? `background-image:url('assets/living-church/backgrounds/pius-x-papal-study.webp')` : "";
  return `<div class="gd-vn" data-bg="${S.guide}">
    <div id="study" style="${bg}"></div>
    <div id="shadow"></div>
    <div class="grain"></div>
    <img id="portrait" src="${SPR(G.sprite, activePose())}" alt="${esc(T("Illustrative portrait of ", "Portrait illustratif : ") + T(...G.name))}">
    <div class="vn-top">
      <span class="vn-crumb">${vm.crumb}</span>
      <div class="vn-tacts">
        <button class="vn-ib" data-a="info" aria-label="${esc(T("Provenance & review", "Provenance et relecture"))}">${IC.info}</button>
        <button class="vn-ib" data-a="library" aria-label="${esc(T("Library & Search", "Bibliothèque et recherche"))}">${IC.book}</button>
      </div>
    </div>
    <section class="vn-panel" id="vnPanel">${vm.body}</section>
  </div>`;
}

/* ---------- sheets (claims, source doc, provenance ⓘ, library/search ☰) ---------- */
function claimSheet(segId) {
  const t = turns().find(x => x.segments.some(s => s.id === segId)); if (!t) return;
  const s = t.segments.find(x => x.id === segId);
  sheet(T("Source of this sentence", "Source de cette phrase"), `<i>${esc(t.doc.title)}</i>`, `<p>${esc(pick(s))}</p>
    ${s.claims.map(c => `<dl class="gd-kv"><dt>${esc(T("Passage", "Passage"))}</dt><dd>${esc(c.locus)}</dd><dt>${esc(T("Claim", "Affirmation"))}</dt><dd lang="en">${esc(c.meaning)}</dd>${s.secondaryAuthority ? `<dt>${esc(T("Also cites", "Cite aussi"))}</dt><dd lang="en">${esc(s.secondaryAuthority)}</dd>` : ""}<dt>${esc(T("Record", "Fiche"))}</dt><dd>${esc(c.id)} · ${esc(s.id)}</dd></dl>`).join("")}
    <p class="gd-warn" lang="en">${esc(t.doc.warning)}</p>${docLinks(t.doc)}`);
}

function infoSheet() {
  if (S.guide === "pius") {
    const P = D.pius;
    sheet(T("Provenance", "Provenance"), T("St Pius X · Review status", "Saint Pie X · Statut"),
      `<p>${esc(T("St Pius X is represented by an illustrative avatar. Every reply adapts a passage from Acerbo nimis, E supremi, or Haerent animo.",
        "Saint Pie X est représenté par une illustration. Chaque réponse adapte un passage d’Acerbo nimis, E supremi ou Haerent animo."))}</p>
       <p class="gd-warn" lang="en">${esc(P.provenance.dataStatus)} · ${esc(P.provenance.artStatus)}</p>`);
  } else if (S.guide === "canon") {
    sheet(T("Provenance", "Provenance"), T("Monsieur le Chanoine · Review status", "Monsieur le Chanoine · Statut"),
      `<p>${esc(T("Monsieur le Chanoine is an illustrated fictional priest reproducing Formation moral & sexual ethics Q&As verbatim; not personal moral, legal, or medical direction.",
        "Monsieur le Chanoine est un prêtre fictif reproduisant fidèlement les fiches de Formation ; ce ne sont pas des directives personnelles, morales, juridiques ou médicales."))}</p>
       <p class="gd-warn" lang="en">${esc(D.canon.editorialNote)}</p>`);
  } else {
    sheet(T("Provenance", "Provenance"), T("The Sacristan", "Le Sacristain"),
      `<p>${esc(T("The Sacristan never composes prose of his own; every item opens the owning module in Ad Orientem.",
        "Le Sacristain ne rédige aucun texte propre ; chaque élément ouvre le module correspondant dans Ad Orientem."))}</p>`);
  }
}

function librarySheet() {
  const searchBar = `<form class="lf-search" data-a="libSearch" role="search"><input id="gq" type="search" value="${esc(S.q)}" placeholder="${esc(T("Search documented questions…", "Chercher une question documentée…"))}" aria-label="${esc(T("Search", "Rechercher"))}"><button class="lf-ib" style="border:1px solid rgba(255,255,255,.18)" aria-label="${esc(T("Search", "Rechercher"))}">${IC.search}</button></form>`;
  if (S.guide === "pius") {
    let body = searchBar;
    if (S.q) {
      const hits = rank(turns(), S.q, t => `${t.question.en} ${t.question.fr} ${t.doc.title} ${t.segments.map(s => s.en + " " + s.fr).join(" ")}`);
      body += hits.length ? hits.map(t => `<button class="lf-mod" data-a="turn" data-v="${esc(t.id)}"><span class="tx"><b>${esc(pick(t.question))}</b><small>${esc(t.doc.title)} · ${esc(t.sections.join(", "))}</small></span><span class="ch">›</span></button>`).join("")
        : `<p class="gd-empty">${esc(T("No documented question matches.", "Aucune question documentée ne correspond."))}</p>`;
    } else {
      const d = S.doc ? D.pius.docs.find(x => x.id === S.doc) : null;
      body += d
        ? `<button class="vn-link" data-a="bDoc" data-v="" style="min-height:44px">‹ ${esc(T("All documents", "Tous les documents"))}</button>
           <p class="gd-warn" lang="en">${esc(d.warning)}</p>
           ${d.turns.map(t => `<button class="lf-mod" data-a="turn" data-v="${esc(t.id)}"><span class="tx"><b>${esc(pick(t.question))}</b><small>${esc(t.sections.join(", "))}</small></span><span class="ch">›</span></button>`).join("")}`
        : D.pius.docs.map(x => `<button class="lf-mod" data-a="bDoc" data-v="${esc(x.id)}"><span class="tx"><b><i>${esc(x.title)}</i></b><small>${esc(T(`${x.turns.length} documented exchanges`, `${x.turns.length} échanges documentés`))}</small></span><span class="ch">›</span></button>`).join("");
    }
    return sheet(T("Library", "Bibliothèque"), "St Pius X", body);
  }
  if (S.guide === "canon") {
    const C = D.canon, pub = C.records.filter(r => r.access === "PUBLIC_READER");
    const list = S.q ? rank(pub, S.q, r => `${r.title} ${r.exchanges.map(x => x.visitor.en + " " + x.visitor.fr).join(" ")}`)
      : (S.group ? pub.filter(r => r.group === S.group) : pub);
    const chips = `<div class="lf-chips"><button data-a="bGroup" data-v="" class="${S.group ? "" : "on"}">${esc(T(`All (${pub.length})`, `Tout (${pub.length})`))}</button>${C.groups.map(g => `<button data-a="bGroup" data-v="${esc(g.id)}" class="${S.group === g.id ? "on" : ""}">${esc(pick(g.title))}</button>`).join("")}</div>`;
    return sheet(T("Library", "Bibliothèque"), "Monsieur le Chanoine", searchBar + chips + (list.length ? list.map(r =>
      `<button class="lf-mod" data-a="rec" data-v="${esc(r.id)}"><span class="tx"><b>${esc(pick(r.exchanges[0].visitor))}</b><small>${esc(r.id)}${r.exchanges.length > 1 ? " · " + T("follow-up", "suite") : ""}</small></span><span class="ch">›</span></button>`).join("")
      : `<p class="gd-empty">${esc(T("No documented question matches.", "Aucune question ne correspond."))}</p>`));
  }
  const X = D.sacristan;
  let body = searchBar;
  if (S.q) {
    const hits = rank(sacPool(), S.q, x => `${x.t.en} ${x.t.fr} ${x.t.la || ""} ${x.s}`);
    body += hits.length ? hits.map(x => `<button class="lf-mod" data-a="route" data-v="${esc(x.r)}" data-p='${esc(JSON.stringify(x.p))}'><span class="tx"><b>${esc(pick(x.t))}${x.t.la ? ` <i lang="la">${esc(x.t.la)}</i>` : ""}</b><small>${esc(x.s)}</small></span><span class="ch">›</span></button>`).join("")
      : `<p class="gd-empty">${esc(T("Nothing matches in the glossary or ceremonies.", "Rien ne correspond dans le glossaire ou les cérémonies."))}</p>`;
  } else {
    const tgt = id => { const t = TARGET[id]; return t ? `<button class="lf-mod" data-a="route" data-v="${t[0]}" data-p='${esc(JSON.stringify(t[1]))}'><span class="tx"><b>${esc(T(t[2], t[3]))}</b><small>${esc(T(t[4], t[5]))}</small></span><span class="ch">›</span></button>` : ""; };
    for (const o of X.objectives) for (const p of o.paths) body += `<div class="gd-h">${esc(T(...OBJ[p.id]))}</div>${p.targets.map(tgt).join("")}`;
    body += `<div class="gd-h">${esc(T("Ceremonies of the year", "Cérémonies de l’année"))}</div><div class="lf-grid">${CER.map(([r, en, fr]) => `<button class="lf-chipb" data-a="route" data-v="${r}">${esc(T(en, fr))}</button>`).join("")}</div>`;
  }
  sheet(T("Sacristy Index", "Index de la sacristie"), T("The Sacristan", "Le Sacristain"), body);
}

let sheetTimer = 0;
function sheet(eyb, title, body) {
  clearTimeout(sheetTimer);
  const el = $("#sheet");
  el.innerHTML = `<div class="sc" data-a="closeSheet"></div><section class="pn" role="dialog" aria-modal="true" aria-labelledby="shT"><div class="hd"><div><span class="eyb">${esc(eyb)}</span><h2 id="shT">${title}</h2></div><button class="gd-x" data-a="closeSheet" aria-label="${esc(T("Close", "Fermer"))}">${IC.x}</button></div><div class="bd">${body}</div></section>`;
  el.hidden = false; inner(); requestAnimationFrame(() => { el.classList.add("on"); el.querySelector(".gd-x")?.focus({preventScroll: true}); });
}
function closeSheet() {
  clearTimeout(sheetTimer);
  const el = $("#sheet"); el.classList.remove("on"); inner();
  sheetTimer = setTimeout(() => { el.hidden = true; el.innerHTML = ""; }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 280);
}

/* ---------- render & events ---------- */
async function render(scrollPanel = false) {
  document.documentElement.lang = lang;
  $("#back").setAttribute("aria-label", T("Back", "Retour"));
  const body = $("#body");
  if (!S.guide) { body.innerHTML = hub(); body.scrollTop = 0; return; }
  if (!D[S.guide]) {
    body.innerHTML = `<p class="gd-empty">${esc(T("Opening…", "Ouverture…"))}</p>`;
    try { await load(S.guide); } catch {
      body.innerHTML = `<p class="gd-empty">${esc(T("Not available offline yet. Download “The Three Guides” in Settings › Offline, or reconnect.",
        "Pas encore disponible hors ligne. Téléchargez « Les trois guides » dans Réglages › Hors ligne, ou reconnectez-vous."))}</p>`;
      return;
    }
  }
  body.innerHTML = sceneHTML();
  if (scrollPanel) { const pn = $("#vnPanel"); if (pn) pn.scrollTop = 0; }
}

document.addEventListener("submit", e => {
  if (e.target.matches('[data-a="libSearch"]')) {
    e.preventDefault(); S.q = $("#gq")?.value.trim() || ""; librarySheet();
  }
});
document.addEventListener("click", e => {
  const el = e.target.closest("[data-a],#back"); if (!el) return;
  if (el.id === "back") return back();
  const a = el.dataset.a, v = el.dataset.v;
  if (a === "closeSheet") return closeSheet();
  if (a === "guide") return go({guide: v, id: null, q: "", step: 0, seg: 0, doc: null, group: null});
  if (a === "turn") { closeSheet(); return go({id: v, seg: 0}); }
  if (a === "segNext") { S.seg++; return render(true); }
  if (a === "segPrev") { S.seg = Math.max(0, S.seg - 1); return render(true); }
  if (a === "rec") { closeSheet(); return go({id: v, step: 0}); }
  if (a === "recStep") { S.step++; return render(true); }
  if (a === "recPrev") { S.step = Math.max(0, (S.step || 0) - 1); return render(true); }
  if (a === "sacTopic") { closeSheet(); return go({id: v}); }
  if (a === "sacHome") return go({id: null});
  if (a === "library") return librarySheet();
  if (a === "bDoc") { S.doc = v || null; S.q = ""; return librarySheet(); }
  if (a === "bGroup") { S.group = v || null; S.q = ""; return librarySheet(); }
  if (a === "info") return infoSheet();
  if (a === "claim") return claimSheet(v);
  if (a === "sourceDoc") { const t = turnById(S.id); if (t) sheet(T("Source text", "Texte source"), t.doc.title, `<p class="gd-warn" lang="en">${esc(t.doc.warning)}</p>${docLinks(t.doc)}`); return; }
  if (a === "canonRefs") { const C = D.canon, r = C.records.find(x => x.id === S.id); if (r) sheet(T("Citations", "Références"), r.id, `<ul class="gd-refs">${r.refs.map(x => { const s = C.sources[x.registry_key]; return `<li>${s ? `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)} ↗</a>` : esc(x.registry_key)}<span>${esc(x.locator)}</span></li>`; }).join("")}</ul>`); return; }
  if (a === "route") return openRoute(v, el.dataset.p ? JSON.parse(el.dataset.p) : {});
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#sheet").hidden) closeSheet(); });
if (window.AO) {
  AO.on(m => {
    if (m.type === "back") { if (!$("#sheet").hidden) return closeSheet(); if (S.guide) return back(); }
    if (m.type === "settings") { if (m.lc) document.documentElement.dataset.lc = m.lc; if (m.lang && m.lang !== lang) { lang = m.lang === "fr" ? "fr" : "en"; render(); } }
  });
  AO.chrome({tabbar: false, tab: "formation"}); AO.ready({module: "guides"});
}
inner();
render(true);
