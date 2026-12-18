/* Ad Orientem · v1.3A · The Three Guides (Formation › route "guides").
   St Pius X (Catechism & Doctrine) · Monsieur le Chanoine (Moral & Sexual Ethics) · The Sacristan (Liturgy, Mass & Rubrics).
   Interactive chat-thread UI over strictly repo-owned records (guides-pius.json, guides-chanoine.json, guides-sacristan.json).
   Nothing is generated: every reply comes verbatim from the documented exchanges, citations, or verified app destinations. */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const Q = (window.AO && AO.params) || Object.fromEntries(new URLSearchParams(location.search));
let lang = "en"; try { const p = JSON.parse(localStorage.getItem("ao.prefs") || "{}"); lang = Q.lang === "fr" || (!Q.lang && p.lang === "fr") ? "fr" : "en"; } catch {}
const T = (en, fr) => lang === "fr" ? fr : en;
const pick = o => o ? (o[lang] ?? o.en ?? "") : "";
const SPR = (c, p) => `assets/living-church/sprites/${c}-${p}.webp`;
const IC = {
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>'
};

const GUIDES = {
  pius: {
    sprite: "pius",
    name: ["St Pius X", "Saint Pie X"],
    dom: ["Catechism & Doctrine", "Catéchisme et doctrine"],
    sub: ["34 exchanges adapted from three of his documents", "34 échanges adaptés de trois de ses documents"],
    pill: ["Editorial adaptation · Review", "Adaptation éditoriale · Relecture"],
    data: "guides-pius"
  },
  canon: {
    sprite: "canon",
    name: ["Monsieur le Chanoine", "Monsieur le Chanoine"],
    dom: ["Moral & Sexual Ethics", "Morale et éthique sexuelle"],
    sub: ["147 Formation Q&As, 55 with follow-up dialogue", "147 questions de Formation, 55 avec suite"],
    pill: ["Formation Q&A · Review", "Q&R Formation · Relecture"],
    data: "guides-chanoine"
  },
  sacristan: {
    sprite: "sacristan",
    name: ["The Sacristan", "Le Sacristain"],
    dom: ["Liturgy, Mass & Rubrics", "Liturgie, messe et rubriques"],
    sub: ["Guides you to the Missal, ceremonies, serving and glossary", "Vous oriente vers le missel, cérémonies, service et glossaire"],
    pill: ["App Referrals", "Renvois internes"],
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
  }).filter(x => x[0] >= Math.min(2, t.length)).sort((a, b) => b[0] - a[0]).slice(0, 8).map(x => x[1]);
}

/* ---------- state & persistence ---------- */
const S = {
  guide: GUIDES[Q.guide] ? Q.guide : null,
  q: Q.q || "",
  doc: null,
  group: null,
  threads: {pius: [], canon: [], sacristan: []},
  stack: []
};
const snap = () => ({guide: S.guide, doc: S.doc, group: S.group});
const inner = () => window.AO?.inner?.(!!S.guide || S.stack.length > 0);
function go(next) { S.stack.push(snap()); Object.assign(S, next); inner(); render(true); }
function back() {
  if (!$("#sheet").hidden) { closeSheet(); return; }
  const p = S.stack.pop();
  if (p) { Object.assign(S, p); inner(); return render(true); }
  if (S.guide) { S.guide = null; inner(); return render(true); }
  return window.AO?.embedded ? AO.back() : history.back();
}

const RET = "ao.ret.guides.v2";
function keep() {
  try {
    sessionStorage.setItem(RET, JSON.stringify({t: Date.now(), s: snap(), threads: S.threads, q: S.q, stack: S.stack}));
  } catch {}
}
(function restore() {
  try {
    const r = JSON.parse(sessionStorage.getItem(RET) || "null");
    if (r && Date.now() - r.t < 18e5) {
      if (r.threads) Object.assign(S.threads, r.threads);
      if (!Q.guide && !Q.id && r.s) { Object.assign(S, r.s); S.q = r.q || ""; S.stack = r.stack || []; }
    }
  } catch {}
})();

function openRoute(route, params = {}) {
  keep();
  const p = {...params, lang};
  if (window.AO?.embedded) return AO.go(route, p);
  location.href = window.AO?.href ? AO.href(route, p) : route + ".html";
}

/* ---------- shared UI chrome ---------- */
const ttl = (e, b) => { $("#ttl").innerHTML = `<span class="eyb">${esc(e)}</span><b>${esc(b)}</b>`; };
function stage(g, p) {
  const G = GUIDES[g];
  const bg = g === "pius" ? "assets/living-church/backgrounds/pius-x-papal-study.webp" : null;
  return `<div class="gd-stage" data-stage data-bg="${g}">
    ${bg ? `<img class="bg" data-art src="${bg}" alt="" aria-hidden="true">` : `<div class="gd-arch" aria-hidden="true"></div>`}
    <img class="sp" src="${SPR(G.sprite, p)}" alt="${esc(T("Illustrative portrait of ", "Portrait illustratif : ") + T(...G.name))}">
    <div class="gd-stact">
      <button class="gd-ic" data-a="info" aria-label="${esc(T("Source & review status", "Sources et statut de relecture"))}">${IC.info}</button>
      <button class="gd-ic" data-a="browse" aria-label="${esc(T("Browse topics and documents", "Parcourir les sujets et documents"))}">${IC.list}</button>
    </div>
    <div class="nm">
      <span class="eyb">${esc(T(...G.dom))}</span>
      <b>${esc(T(...G.name))}</b>
      <span class="gd-pill">${esc(T(...G.pill))}</span>
    </div>
  </div>`;
}
function fitArt() {
  document.querySelectorAll("[data-stage] img[data-art]").forEach(img => {
    const f = () => {
      const fr = img.parentElement, rf = fr.clientWidth / fr.clientHeight, ri = img.naturalWidth / img.naturalHeight;
      if (!ri) return;
      const k = Math.max(rf, ri) / Math.min(rf, ri);
      if (k > 1.38 && !img.dataset.fit) { img.dataset.fit = "1"; img.className = "bgc"; const b = img.cloneNode(); b.className = "bgb"; b.removeAttribute("data-art"); fr.insertBefore(b, img); }
    };
    img.complete ? f() : img.addEventListener("load", f, {once: true});
  });
}

/* ---------- hub ---------- */
function hub() {
  $("#lf").classList.remove("in-chat");
  ttl(T("Formation", "Formation"), T("The Three Guides", "Les trois guides"));
  return `<span class="eyb">${esc(T("Formation · Ask", "Formation · Demander"))}</span><h1 class="lf-h">${esc(T("The Three Guides", "Les trois guides"))}</h1>
  <p class="lf-intro">${esc(T("Converse with three illustrated guides grounded strictly in the repository’s verified documents, Formation Q&As, and liturgical routes.",
    "Échangez avec trois guides illustrés s’appuyant strictement sur les documents vérifiés du dépôt, la Formation et la liturgie."))}</p>
  <div class="gd-cards">${Object.entries(GUIDES).map(([k, G]) => `<button class="gd-card" data-a="guide" data-v="${k}">
    <span class="pt"><img src="${SPR(G.sprite, k === "sacristan" ? "welcoming" : "neutral")}" alt=""></span>
    <span class="tx"><span class="eyb">${esc(T(...G.dom))}</span><b>${esc(T(...G.name))}</b><small>${esc(T(...G.sub))}</small>
    <span class="gd-tags"><span class="gd-badge${k === "sacristan" ? " mu" : ""}">${esc(T(...G.pill))}</span></span></span>
    <span class="ch" aria-hidden="true">›</span></button>`).join("")}</div>
  <p class="gd-warn">${esc(T("Nothing is generated outside recorded sources. Tap ⓘ inside any conversation to inspect exact provenance.",
    "Rien n’est inventé hors des sources enregistrées. Touchez ⓘ dans chaque discussion pour voir les références."))}</p>`;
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

function sacPool() {
  const X = D.sacristan;
  return [
    ...X.glossary.map(g => ({k: "g", id: g.id, t: g.lab, r: "glossary", p: {id: g.id}, s: T("Glossary", "Glossaire")})),
    ...X.massstudy.map(m => ({k: "m", id: m.id, t: m.title, r: "study", p: {c: "massstudy", id: m.id}, s: T("Understand the Mass", "Comprendre la messe")})),
    ...X.tradlife.map(m => ({k: "t", id: m.id, t: m.title, r: "study", p: {c: "tradlife", id: m.id}, s: T("Traditional Catholic life", "La vie catholique traditionnelle")})),
    ...CER.map(c => ({k: "c", id: c[0], t: {en: c[1], fr: c[2]}, r: c[0], p: {}, s: T("Ceremonies of the year", "Cérémonies de l’année")})),
    {k: "x", id: "serving", t: {en: "Serving Low Mass · responses", fr: "Servir la messe basse · répons"}, r: "study", p: {c: "tradlife", id: "LMR"}, s: T("Altar server", "Servant d’autel")},
    {k: "x", id: "prepare", t: {en: "Before Mass · preparation prayers", fr: "Avant la messe · prières de préparation"}, r: "prepare", p: {}, s: T("Mass preparation", "Préparation à la messe")},
    {k: "x", id: "latin", t: {en: "Latin for the Missal · 40 lessons", fr: "Le latin du missel · 40 leçons"}, r: "latin", p: {}, s: T("Latin course", "Cours de latin")}
  ];
}

function docLinks(d) {
  const L = {en: "English", fr: "Français", la: "Latina", it: "Italiano"};
  return `<ul class="gd-refs">${Object.entries(d.urls).map(([k, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(d.title)} · ${L[k] || k} · vatican.va ↗</a></li>`).join("")}</ul>`;
}

/* ---------- reply & bubble builders ---------- */
function latestPose() {
  const th = S.threads[S.guide] || [];
  if (!th.length) return "welcoming";
  const last = th[th.length - 1];
  if (S.guide === "pius") { const t = turnById(last.id); return t?.pose || "explaining"; }
  if (S.guide === "canon") {
    const r = D.canon.records.find(x => x.id === last.id);
    if (!r || r.access !== "PUBLIC_READER") return "neutral";
    const ex = r.exchanges[Math.min(last.step || 0, r.exchanges.length - 1)];
    return pose(ex?.visitor?.en || "");
  }
  return "explaining";
}

function renderPiusMsg(entry, idx, isLast) {
  const t = turnById(entry.id); if (!t) return "";
  const segHtml = t.segments.map(s => `<p>${esc(pick(s))} ${s.claims.map(c => `<button class="gd-cl" data-a="claim" data-v="${esc(s.id)}" aria-label="${esc(T("Source for this sentence", "Source de cette phrase"))} ${esc(c.locus)}"><span>${esc(c.locus)}</span></button>`).join("")}</p>`).join("");
  const relHtml = isLast && t.related?.length ? `<div class="gd-rel"><span>${esc(T("Continue asking", "Continuer l’échange"))}</span>${t.related.map(id => {
    const r = turnById(id); return r ? `<button class="gd-chip" data-a="askTurn" data-v="${esc(id)}">${esc(pick(r.question))}</button>` : "";
  }).join("")}</div>` : "";
  return `<div class="gd-msg-u"><small>${esc(T("YOU", "VOUS"))}</small><p>${esc(pick(t.question))}</p></div>
  <div class="gd-msg-g">
    <small>ST PIUS X · <i>${esc(t.doc.title)}</i> ${esc(t.sections.join(", "))}</small>
    ${segHtml}
    ${t.qualification ? `<p class="gd-note" lang="en">${esc(t.qualification)}</p>` : ""}
    <details class="gd-det"><summary>${esc(T("Source & vatican.va", "Source et vatican.va"))}</summary>
      ${!t.doc.urls[lang] ? `<p class="gd-warn" lang="en">${esc(t.doc.warning)}</p>` : ""}
      <p class="gd-warn">${esc(T("Original audience: ", "Destinataires : "))}<span lang="en">${esc(t.doc.originalAudience)}</span></p>
      ${docLinks(t.doc)}
    </details>
    ${relHtml}
  </div>`;
}

function renderCanonMsg(entry, idx, isLast) {
  const C = D.canon, r = C.records.find(x => x.id === entry.id); if (!r) return "";
  if (r.access !== "PUBLIC_READER") {
    return `<div class="gd-msg-g"><small>MONSIEUR LE CHANOINE</small><p>${esc(T("This question is kept in the editorial archive and is not displayed.", "Cette question est conservée dans l’archive éditoriale et n’est pas affichée."))}</p>
      ${r.redirect ? `<button class="gd-chip" data-a="askRec" data-v="${esc(r.redirect)}">${esc(T("See related question", "Voir la question liée"))} · ${esc(r.redirect)} ›</button>` : ""}</div>`;
  }
  const ex = r.exchanges[entry.step || 0] || r.exchanges[0];
  const next = r.exchanges[(entry.step || 0) + 1];
  const nextHtml = isLast && next ? `<div class="gd-rel"><span>${esc(T("Recorded follow-up", "Suite enregistrée"))}</span><button class="gd-chip" data-a="askRecStep" data-v="${esc(r.id)}" data-step="${(entry.step || 0) + 1}">${esc(pick(next.visitor))} ›</button></div>` : "";
  return `<div class="gd-msg-u"><small>${esc(ex.turn === "main" ? T("YOU", "VOUS") : T("YOU · FOLLOW-UP", "VOUS · SUITE"))}</small><p>${esc(pick(ex.visitor))}</p></div>
  <div class="gd-msg-g">
    <small>MONSIEUR LE CHANOINE · ${esc(r.id)}</small>
    <p>${esc(pick(ex.chanoine))}</p>
    <div class="gd-acts">
      <button class="gd-actb" data-a="route" data-v="study" data-p='${esc(JSON.stringify({c: "ethics", id: r.id}))}'>${esc(T("Open in Formation ›", "Ouvrir dans Formation ›"))}</button>
    </div>
    <details class="gd-det"><summary>${esc(T(`Citations (${r.refs.length})`, `Références (${r.refs.length})`))}</summary>
      <ul class="gd-refs">${r.refs.map(x => { const s = C.sources[x.registry_key]; return `<li>${s ? `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)} ↗</a>` : esc(x.registry_key)}<span>${esc(x.locator)}</span></li>`; }).join("")}</ul>
    </details>
    ${nextHtml}
  </div>`;
}

function renderSacMsg(entry) {
  const pool = sacPool();
  const hits = (entry.items || []).map(k => pool.find(x => (x.k + ":" + x.id) === k)).filter(Boolean);
  return `<div class="gd-msg-u"><small>${esc(T("YOU", "VOUS"))}</small><p>${esc(entry.q)}</p></div>
  <div class="gd-msg-g">
    <small>${esc(T("THE SACRISTAN · REFERRALS", "LE SACRISTAIN · RENVOIS"))}</small>
    <p>${esc(hits.length ? T("Here are the verified pages in the app for that question:", "Voici les pages vérifiées de l’application pour cette question :")
      : T("I only refer you to the app’s verified pages; nothing matched those words.", "Je vous oriente uniquement vers les pages de l’application ; aucun résultat pour ces mots."))}</p>
    <div class="gd-saclist">${hits.map(x => `<button class="gd-sacbtn" data-a="route" data-v="${esc(x.r)}" data-p='${esc(JSON.stringify(x.p))}'>
      <span><b>${esc(pick(x.t))}${x.t.la ? ` <i lang="la">${esc(x.t.la)}</i>` : ""}</b><small>${esc(x.s)}</small></span>
      <span aria-hidden="true">›</span></button>`).join("")}</div>
  </div>`;
}

function starters() {
  if (S.guide === "pius") {
    return D.pius.docs.map(d => ({a: "askTurn", v: d.turns[0].id, label: pick(d.turns[0].question)}));
  }
  if (S.guide === "canon") {
    const ids = ["CSE001", "CSE006", "CSE011", "CSE016"];
    return ids.map(id => D.canon.records.find(r => r.id === id)).filter(Boolean)
      .map(r => ({a: "askRec", v: r.id, label: pick(r.exchanges[0].visitor)}));
  }
  return [
    {a: "sacPreset", v: "mass", label: T("Help me understand the Mass", "Comprendre la messe")},
    {a: "sacPreset", v: "serving", label: T("Serving Low Mass & altar responses", "Servir la messe basse")},
    {a: "sacPreset", v: "ceremonies", label: T("Holy Week & special ceremonies", "Semaine sainte et cérémonies")},
    {a: "sacPreset", v: "latin", label: T("Learn liturgical Latin", "Apprendre le latin liturgique")}
  ];
}

function chatView() {
  $("#lf").classList.add("in-chat");
  const G = GUIDES[S.guide], th = S.threads[S.guide] || [];
  ttl(T("The Three Guides", "Les trois guides"), T(...G.name));

  const greeting = S.guide === "pius"
    ? T("Welcome. Choose one of the questions below or type a topic from Acerbo nimis, E supremi, or Haerent animo to begin.",
        "Bienvenue. Choisissez une question ci-dessous ou saisissez un thème tiré d’Acerbo nimis, E supremi ou Haerent animo.")
    : S.guide === "canon"
    ? T("Ask about moral foundations, conscience, marriage, or chastity. I reply using the Formation’s documented answers and citations.",
        "Posez une question sur les fondements moraux, la conscience, le mariage ou la chasteté. Je réponds avec les fiches et références de la Formation.")
    : T("Ask for any liturgical term, part of the Mass, altar server response, or ceremony — I will open the right page for you.",
        "Demandez un terme liturgique, une partie de la messe, les répons du servant ou une cérémonie — j’ouvrirai la page correspondante.");

  const stHtml = `<div class="gd-msg-g gd-greet">
    <small>${esc(T(...G.name).toUpperCase())}</small>
    <p>${esc(greeting)}</p>
    <div class="gd-rel">${starters().map(s => `<button class="gd-chip" data-a="${s.a}" data-v="${esc(s.v)}">${esc(s.label)}</button>`).join("")}</div>
  </div>`;

  const msgsHtml = th.map((entry, idx) => {
    const isLast = idx === th.length - 1;
    if (S.guide === "pius") return renderPiusMsg(entry, idx, isLast);
    if (S.guide === "canon") return renderCanonMsg(entry, idx, isLast);
    return renderSacMsg(entry);
  }).join("");

  const ph = S.guide === "pius" ? T("Ask St Pius X a documented topic…", "Poser une question à saint Pie X…")
    : S.guide === "canon" ? T("Ask Monsieur le Chanoine…", "Interroger Monsieur le Chanoine…")
    : T("Ask for a Mass part, vestment or ceremony…", "Chercher un terme, la messe, une cérémonie…");

  return `<div class="gd-chat">
    ${stage(S.guide, latestPose())}
    <div class="gd-thread" id="thread">
      ${th.length ? `<div class="gd-tbar"><span>${esc(T(`${th.length} exchange${th.length > 1 ? "s" : ""}`, `${th.length} échange${th.length > 1 ? "s" : ""}`))}</span><button data-a="clearThread">${esc(T("New conversation", "Nouvelle discussion"))}</button></div>` : ""}
      ${th.length ? msgsHtml : stHtml}
    </div>
    <div class="gd-compose">
      <div class="gd-sug" id="sug" hidden></div>
      <form class="gd-bar" data-a="askForm" role="search">
        <button type="button" class="gd-brbtn" data-a="browse" aria-label="${esc(T("Browse all questions", "Parcourir les questions"))}">${IC.list}</button>
        <input id="gq" type="search" value="${esc(S.q)}" placeholder="${esc(ph)}" autocomplete="off" enterkeyhint="send" aria-label="${esc(ph)}">
        <button type="submit" class="gd-send" aria-label="${esc(T("Send", "Envoyer"))}">${IC.send}</button>
      </form>
    </div>
  </div>`;
}

/* ---------- live suggestion matcher (never invents answers) ---------- */
function matchesFor(q) {
  if (!q || !S.guide || !D[S.guide]) return [];
  if (S.guide === "pius") {
    return rank(turns(), q, t => `${t.question.en} ${t.question.fr} ${t.doc.title} ${t.segments.map(s => s.en + " " + s.fr).join(" ")}`)
      .map(t => ({a: "askTurn", v: t.id, title: pick(t.question), sub: `${t.doc.title} · ${t.sections.join(", ")}`}));
  }
  if (S.guide === "canon") {
    const pub = D.canon.records.filter(r => r.access === "PUBLIC_READER");
    return rank(pub, q, r => `${r.title} ${r.exchanges.map(x => x.visitor.en + " " + x.visitor.fr).join(" ")}`)
      .map(r => ({a: "askRec", v: r.id, title: pick(r.exchanges[0].visitor), sub: r.id + (r.exchanges.length > 1 ? " · " + T("with follow-up", "avec suite") : "")}));
  }
  return rank(sacPool(), q, x => `${x.t.en} ${x.t.fr} ${x.t.la || ""} ${x.s}`)
    .map(x => ({a: "sacItem", v: `${x.k}:${x.id}`, q: pick(x.t), title: pick(x.t), sub: x.s}));
}

function updateSuggestions(showMiss = false) {
  const box = $("#sug"); if (!box) return;
  const q = S.q.trim();
  if (!q) { box.hidden = true; box.innerHTML = ""; return; }
  const hits = matchesFor(q);
  if (!hits.length) {
    if (!showMiss) { box.hidden = true; box.innerHTML = ""; return; }
    box.hidden = false;
    box.innerHTML = `<div class="gd-sug-miss">${esc(T(`No documented question matched “${q}”. Try another keyword or tap ☰ to browse.`,
      `Aucune fiche documentée ne correspond à « ${q} ». Essayez un autre mot ou touchez ☰.`))}</div>`;
    return;
  }
  box.hidden = false;
  box.innerHTML = `<div class="gd-sug-h">${esc(T("Matching documented questions · tap to ask", "Questions documentées · touchez pour poser"))}</div>`
    + hits.slice(0, 5).map(h => `<button type="button" class="gd-sug-item" data-a="${h.a}" data-v="${esc(h.v)}" ${h.q ? `data-q="${esc(h.q)}"` : ""}>
      <b>${esc(h.title)}</b><small>${esc(h.sub)}</small></button>`).join("");
}

/* ---------- sheets (citations, provenance ⓘ, browse ☰) ---------- */
function claimSheet(segId) {
  const t = turns().find(x => x.segments.some(s => s.id === segId)); if (!t) return;
  const s = t.segments.find(x => x.id === segId);
  sheet(T("Source of this sentence", "Source de cette phrase"), `<i>${esc(t.doc.title)}</i>`, `<p>${esc(pick(s))}</p>
    ${s.claims.map(c => `<dl class="gd-kv"><dt>${esc(T("Passage", "Passage"))}</dt><dd>${esc(c.locus)}</dd><dt>${esc(T("Claim", "Affirmation"))}</dt><dd lang="en">${esc(c.meaning)}</dd>${s.secondaryAuthority ? `<dt>${esc(T("Also cites", "Cite aussi"))}</dt><dd lang="en">${esc(s.secondaryAuthority)}</dd>` : ""}<dt>${esc(T("Record", "Fiche"))}</dt><dd>${esc(c.id)} · ${esc(s.id)}</dd></dl>`).join("")}
    <p class="gd-warn" lang="en">${esc(t.doc.warning)}</p>${docLinks(t.doc)}
    <p class="gd-warn">${esc(T("Claim notes summarize the research record; the editorial adaptation above is not a verbatim quotation.",
      "Les notes d’affirmation résument la fiche de recherche ; l’adaptation ci-dessus n’est pas une citation littérale."))}</p>`);
}

function infoSheet() {
  if (S.guide === "pius") {
    const P = D.pius;
    sheet(T("Provenance", "Provenance"), T("St Pius X · Review status", "Saint Pie X · Statut"),
      `<p>${esc(T("St Pius X is represented by an illustrative avatar. Every answer adapts the cited passage from Acerbo nimis, E supremi, or Haerent animo.",
        "Saint Pie X est représenté par une illustration. Chaque réponse adapte le passage cité d’Acerbo nimis, E supremi ou Haerent animo."))}</p>
       <p class="gd-warn" lang="en">${esc(P.provenance.dataStatus)} · ${esc(P.provenance.artStatus)}</p>
       ${P.docs.map(d => `<h3 class="gd-h">${esc(d.title)}</h3><p class="gd-warn" lang="en">${esc(d.warning)}</p>${docLinks(d)}`).join("")}`);
  } else if (S.guide === "canon") {
    const C = D.canon;
    sheet(T("Provenance", "Provenance"), T("Monsieur le Chanoine · Review status", "Monsieur le Chanoine · Statut"),
      `<p>${esc(T("Monsieur le Chanoine is a fictional priest. His replies reproduce the Formation’s moral & sexual ethics Q&As and debate notes verbatim; they are not personal moral, legal or medical direction.",
        "Monsieur le Chanoine est un prêtre fictif. Ses réponses reprennent mot pour mot les fiches de Formation ; ce ne sont pas des directives personnelles, morales, juridiques ou médicales."))}</p>
       <p class="gd-warn" lang="en">${esc(C.editorialNote)}</p>`);
  } else {
    sheet(T("Provenance", "Provenance"), T("The Sacristan", "Le Sacristain"),
      `<p>${esc(T("The Sacristan never composes prose of his own. He matches your terms to verified pages of Ad Orientem (Missal, Understand the Mass, Ceremonies, Glossary, Latin) and opens them directly.",
        "Le Sacristain ne rédige aucun texte propre. Il vous oriente uniquement vers les pages vérifiées d’Ad Orientem (Missel, Comprendre la messe, Cérémonies, Glossaire, Latin)."))}</p>`);
  }
}

function browseSheet() {
  if (S.guide === "pius") {
    const d = S.doc ? D.pius.docs.find(x => x.id === S.doc) : null;
    const html = d
      ? `<button class="gd-actb" data-a="bDoc" data-v="">‹ ${esc(T("All documents", "Tous les documents"))}</button>
         <p class="gd-warn" lang="en">${esc(d.warning)}</p>
         ${d.turns.map(t => `<button class="lf-mod" data-a="askTurn" data-v="${esc(t.id)}"><span class="tx"><b>${esc(pick(t.question))}</b><small>${esc(t.sections.join(", "))}</small></span><span class="ch">›</span></button>`).join("")}`
      : D.pius.docs.map(x => `<button class="lf-mod" data-a="bDoc" data-v="${esc(x.id)}"><span class="tx"><b><i>${esc(x.title)}</i></b><small>${esc(T(`${x.turns.length} documented exchanges`, `${x.turns.length} échanges documentés`))}</small></span><span class="ch">›</span></button>`).join("");
    sheet(T("Browse", "Parcourir"), d ? d.title : T("Documents", "Documents"), html);
  } else if (S.guide === "canon") {
    const C = D.canon, pub = C.records.filter(r => r.access === "PUBLIC_READER");
    const list = S.group ? pub.filter(r => r.group === S.group) : pub.slice(0, 40);
    const chips = `<div class="lf-chips">${[`<button data-a="bGroup" data-v="" class="${S.group ? "" : "on"}">${esc(T("Featured (40)", "Sélection (40)"))}</button>`,
      ...C.groups.map(g => `<button data-a="bGroup" data-v="${esc(g.id)}" class="${S.group === g.id ? "on" : ""}">${esc(pick(g.title))}</button>`)].join("")}</div>`;
    sheet(T("Browse topics", "Parcourir les thèmes"), "Monsieur le Chanoine", chips + list.map(r =>
      `<button class="lf-mod" data-a="askRec" data-v="${esc(r.id)}"><span class="tx"><b>${esc(pick(r.exchanges[0].visitor))}</b><small>${esc(r.id)}${r.exchanges.length > 1 ? " · " + T("with follow-up", "avec suite") : ""}</small></span><span class="ch">›</span></button>`).join(""));
  } else {
    const X = D.sacristan;
    const tgt = id => { const t = TARGET[id]; return t ? `<button class="lf-mod" data-a="route" data-v="${t[0]}" data-p='${esc(JSON.stringify(t[1]))}'><span class="tx"><b>${esc(T(t[2], t[3]))}</b><small>${esc(T(t[4], t[5]))}</small></span><span class="ch">›</span></button>` : ""; };
    let html = "";
    for (const o of X.objectives) for (const p of o.paths) html += `<div class="gd-h">${esc(T(...OBJ[p.id]))}</div>${p.targets.map(tgt).join("")}`;
    html += `<div class="gd-h">${esc(T("Serving at the altar", "Servir à l’autel"))}</div>
      <button class="lf-mod" data-a="route" data-v="study" data-p='${esc(JSON.stringify({c: "tradlife", id: "LMR"}))}'><span class="tx"><b>${esc(T("Serving Low Mass", "Servir la messe basse"))}</b><small>${esc(T("Server responses, Latin & translation", "Répons du servant, latin et traduction"))}</small></span><span class="ch">›</span></button>
      <button class="lf-mod" data-a="route" data-v="prepare"><span class="tx"><b>${esc(T("Before Mass · preparation", "Avant la messe · préparation"))}</b></span><span class="ch">›</span></button>
      <div class="gd-h">${esc(T("Ceremonies of the year", "Cérémonies de l’année"))}</div><div class="lf-grid">${CER.map(([r, en, fr]) => `<button class="lf-chipb" data-a="route" data-v="${r}">${esc(T(en, fr))}</button>`).join("")}</div>`;
    sheet(T("Destinations", "Destinations"), T("The Sacristan", "Le Sacristain"), html);
  }
}

function sheet(eyb, title, body) {
  const el = $("#sheet");
  el.innerHTML = `<div class="sc" data-a="closeSheet"></div><section class="pn" role="dialog" aria-modal="true" aria-labelledby="shT"><div class="hd"><div><span class="eyb">${esc(eyb)}</span><h2 id="shT">${title}</h2></div><button class="gd-x" data-a="closeSheet" aria-label="${esc(T("Close", "Fermer"))}">${IC.x}</button></div><div class="bd">${body}</div></section>`;
  el.hidden = false; inner(); requestAnimationFrame(() => { el.classList.add("on"); el.querySelector(".gd-x")?.focus({preventScroll: true}); });
}
function closeSheet() {
  const el = $("#sheet"); el.classList.remove("on"); inner();
  setTimeout(() => { el.hidden = true; el.innerHTML = ""; }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 280);
}

/* ---------- render & events ---------- */
async function render(scrollBottom = false) {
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
  if (Q.id && !(S.threads[S.guide] || []).length) {
    if (S.guide === "pius" && turnById(Q.id)) S.threads.pius.push({id: Q.id});
    if (S.guide === "canon" && D.canon.records.find(r => r.id === Q.id)) S.threads.canon.push({id: Q.id, step: 0});
  }
  body.innerHTML = chatView();
  fitArt();
  const thEl = $("#thread");
  if (thEl && scrollBottom) requestAnimationFrame(() => { thEl.scrollTop = thEl.scrollHeight; });
}

function pushExchange(entry) {
  S.threads[S.guide].push(entry);
  S.q = "";
  keep();
  closeSheet();
  render(true);
}

document.addEventListener("input", e => {
  if (e.target.id === "gq") { S.q = e.target.value; updateSuggestions(false); }
});

document.addEventListener("submit", e => {
  if (!e.target.matches('[data-a="askForm"]')) return;
  e.preventDefault();
  const q = S.q.trim();
  if (!q) return browseSheet();
  const hits = matchesFor(q);
  if (S.guide === "sacristan") {
    const items = hits.map(h => h.v);
    return pushExchange({q, items});
  }
  if (!hits.length) return updateSuggestions(true);
  const top = hits[0];
  if (top.a === "askTurn") return pushExchange({id: top.v});
  if (top.a === "askRec") return pushExchange({id: top.v, step: 0});
});

document.addEventListener("click", e => {
  const el = e.target.closest("[data-a],#back"); if (!el) return;
  if (el.id === "back") return back();
  const a = el.dataset.a, v = el.dataset.v;
  if (a === "closeSheet") return closeSheet();
  if (a === "guide") return go({guide: v, q: "", doc: null, group: null});
  if (a === "clearThread") { S.threads[S.guide] = []; S.q = ""; keep(); return render(true); }
  if (a === "info") return infoSheet();
  if (a === "browse") return browseSheet();
  if (a === "bDoc") { S.doc = v || null; return browseSheet(); }
  if (a === "bGroup") { S.group = v || null; return browseSheet(); }
  if (a === "askTurn") return pushExchange({id: v});
  if (a === "askRec") return pushExchange({id: v, step: 0});
  if (a === "askRecStep") return pushExchange({id: v, step: +(el.dataset.step || 1)});
  if (a === "sacItem") return pushExchange({q: el.dataset.q || v, items: [v]});
  if (a === "sacPreset") {
    const presets = {
      mass: {q: T("Help me understand the Mass", "Comprendre la messe"), items: ["m:MF01", "m:MF02", "g:G050", "g:G061"]},
      serving: {q: T("Serving Low Mass & altar responses", "Servir la messe basse"), items: ["x:serving", "x:prepare", "g:G228"]},
      ceremonies: {q: T("Holy Week & special ceremonies", "Semaine sainte et cérémonies"), items: ["c:holythursday", "c:goodfriday", "c:vigil", "c:tenebrae"]},
      latin: {q: T("Learn liturgical Latin", "Apprendre le latin liturgique"), items: ["x:latin", "g:G281", "g:G282"]}
    };
    return pushExchange(presets[v] || {q: v, items: []});
  }
  if (a === "claim") return claimSheet(v);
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
