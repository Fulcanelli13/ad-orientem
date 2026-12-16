/* Ad Orientem · v1.3A · The Three Guides (Formation › route "guides").
   St Pius X (Catechism & Doctrine) · Monsieur le Chanoine (Moral & Sexual Ethics) · The Sacristan (Liturgy, Mass & Rubrics).
   Nothing is generated: every question and answer is copied from the repository records built by tools/build_guides_data.mjs
   (PR #1551 · #1489 · #1402, portraits from #1404). Search only matches documented questions; follow-ups are the curated links
   recorded with each exchange; the Sacristan only refers to the app's own pages. Review/draft status is always shown. */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const Q = (window.AO && AO.params) || Object.fromEntries(new URLSearchParams(location.search));
let lang = "en"; try { const p = JSON.parse(localStorage.getItem("ao.prefs") || "{}"); lang = Q.lang === "fr" || (!Q.lang && p.lang === "fr") ? "fr" : "en"; } catch {}
const T = (en, fr) => lang === "fr" ? fr : en;
const pick = o => o ? (o[lang] ?? o.en ?? "") : "";
const SPR = (c, p) => `assets/living-church/sprites/${c}-${p}.webp`;
const IC = {x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'};

const GUIDES = {
  pius: {sprite: "pius", name: ["St Pius X", "Saint Pie X"], dom: ["Catechism & Doctrine", "Catéchisme et doctrine"],
    sub: ["34 exchanges adapted from three of his documents", "34 échanges adaptés de trois de ses documents"], data: "guides-pius"},
  canon: {sprite: "canon", name: ["Monsieur le Chanoine", "Monsieur le Chanoine"], dom: ["Moral & Sexual Ethics", "Morale et éthique sexuelle"],
    sub: ["150 questions from the Formation Q&A, 55 with a follow-up", "150 questions de la Formation, dont 55 avec une suite"], data: "guides-chanoine"},
  sacristan: {sprite: "sacristan", name: ["The Sacristan", "Le Sacristain"], dom: ["Liturgy, Mass & Rubrics", "Liturgie, messe et rubriques"],
    sub: ["Points you to the Missal, the ceremonies, serving and the glossary", "Vous oriente vers le missel, les cérémonies, le service et le glossaire"], data: "guides-sacristan"}
};
const D = {};
const load = k => D[k] ? Promise.resolve(D[k]) : fetch(`src/learn/data/${GUIDES[k].data}.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(j => (D[k] = j));

/* Pose: the #1551 runtime's rule (stored per turn by the generator); applied to Chanoine questions the same way. */
const pose = q => /wicked|error|bitter|attack|weakening|corrupt|grave|sin|fervour/i.test(q) ? "grave"
  : /prayer|meditat|spiritual|conscience|baptism|charity|holiness/i.test(q) ? "thoughtful"
  : /hope|purpose|example|thank|pray for/i.test(q) ? "welcoming" : "explaining";

/* Documented-question search: plain term overlap with the recorded questions (and, for Pius X, the claim notes).
   It never composes an answer; it lists questions that exist, and the visitor chooses one. */
const STOP = new Set("a an and are as at be been but by can could did do does for from had has have how i in is it its may me my of on or our shall should so that the their them there these this those to was were what when where which who why will with would you your about le la les un une des du de et est en dans que qui quoi pour par sur au aux ce cette ces il elle ils on ne pas plus se sa son ses vous nous est-ce".split(" "));
const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const terms = q => [...new Set((norm(q).match(/[a-z]{3,}/g) || []).filter(x => !STOP.has(x)))];
function rank(items, q, textOf) {
  const t = terms(q); if (!t.length) return [];
  return items.map(it => { const h = norm(textOf(it)); let s = 0; for (const w of t) if (h.includes(w)) s += w.length > 5 ? 2 : 1; return [s, it]; })
    .filter(x => x[0] >= Math.min(2, t.length)).sort((a, b) => b[0] - a[0]).slice(0, 12).map(x => x[1]);
}

/* ---------- state ---------- */
const S = {guide: GUIDES[Q.guide] ? Q.guide : null, tab: "talk", id: Q.id || null, step: 0, q: Q.q || "", group: null, doc: null, stack: []};
const snap = () => ({guide: S.guide, tab: S.tab, id: S.id, step: S.step, group: S.group, doc: S.doc});
const inner = () => window.AO?.inner?.(S.stack.length > 0);
function go(next) { S.stack.push(snap()); Object.assign(S, next); inner(); render(true); }
function back() { const p = S.stack.pop(); if (p) { Object.assign(S, p); inner(); return render(true); } return window.AO?.embedded ? AO.back() : history.back(); }
/* Return state: the shell reloads a module from its route params when Back comes home, so the visitor's place
   (guide, question, follow-up, search) is kept for a few minutes in sessionStorage and restored once. */
const RET = "ao.ret.guides";
function keep() { try { sessionStorage.setItem(RET, JSON.stringify({t: Date.now(), s: {...snap(), q: S.q}, stack: S.stack})); } catch {} }
(function restore() { try { const r = JSON.parse(sessionStorage.getItem(RET) || "null"); sessionStorage.removeItem(RET); if (r && Date.now() - r.t < 6e5 && !Q.guide && !Q.id) { Object.assign(S, r.s); S.stack = r.stack || []; } } catch {} })();
function openRoute(route, params = {}) {
  keep();
  const p = {...params, lang};
  if (window.AO?.embedded) return AO.go(route, p);
  location.href = window.AO?.href ? AO.href(route, p) : route + ".html";
}

/* ---------- pieces ---------- */
function stage(g, p, bg) {
  const G = GUIDES[g];
  return `<div class="gd-stage" data-stage>${bg ? `<img class="bg" data-art src="${bg}" alt="" aria-hidden="true">` : ""}
    <img class="sp" src="${SPR(G.sprite, p)}" alt="${esc(T("Illustrative portrait of ", "Portrait illustratif : ") + T(...G.name))}">
    <div class="nm"><span class="eyb">${esc(T(...G.dom))}</span><b>${esc(T(...G.name))}</b></div></div>`;
}
/* art-frame rule: cover within 1.38× of the frame ratio, otherwise contain on a blurred field */
function fitArt() {
  document.querySelectorAll("[data-stage] img[data-art]").forEach(img => {
    const f = () => { const fr = img.parentElement, rf = fr.clientWidth / fr.clientHeight, ri = img.naturalWidth / img.naturalHeight; if (!ri) return;
      const k = Math.max(rf, ri) / Math.min(rf, ri);
      if (k > 1.38 && !img.dataset.fit) { img.dataset.fit = "1"; img.className = "bgc"; const b = img.cloneNode(); b.className = "bgb"; b.removeAttribute("data-art"); fr.insertBefore(b, img); } };
    img.complete ? f() : img.addEventListener("load", f, {once: true});
  });
}
const badges = list => `<div class="gd-badges">${list.map(([t, mu]) => `<span class="gd-badge${mu ? " mu" : ""}">${esc(t)}</span>`).join("")}</div>`;
const disc = (h, t) => `<div class="gd-disc"><b>${esc(h)}</b>${esc(t)}</div>`;
const ttl = (e, b) => { $("#ttl").innerHTML = `<span class="eyb">${esc(e)}</span><b>${esc(b)}</b>`; };
const seg = (tabs) => `<div class="gd-seg" role="tablist">${tabs.map(([k, en, fr]) => `<button role="tab" data-a="tab" data-v="${k}" class="${S.tab === k ? "on" : ""}" aria-selected="${S.tab === k}">${esc(T(en, fr))}</button>`).join("")}</div>`;
const searchBox = ph => `<form class="lf-search" data-a="search" role="search"><input type="search" id="gq" value="${esc(S.q)}" placeholder="${esc(ph)}" aria-label="${esc(ph)}" enterkeyhint="search"><button class="lf-ib" style="border:1px solid rgba(255,255,255,.18)" aria-label="${esc(T("Search", "Rechercher"))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg></button></form>`;
const row = (a, v, b, s) => `<button class="lf-mod" data-a="${a}" data-v="${esc(v)}"><span class="tx"><b>${b}</b>${s ? `<small>${s}</small>` : ""}</span><span class="ch" aria-hidden="true">›</span></button>`;

/* ---------- hub ---------- */
function hub() {
  ttl(T("Formation", "Formation"), T("The Three Guides", "Les trois guides"));
  return `<span class="eyb">${esc(T("Formation · Ask", "Formation · Demander"))}</span><h1 class="lf-h">${esc(T("The Three Guides", "Les trois guides"))}</h1>
  <p class="lf-intro">${esc(T("Three illustrated guides lead you to the sources. Their dialogues include editorial adaptations and navigation prompts; they are not presented as verbatim historical quotations.",
    "Trois guides illustrés vous conduisent aux sources. Leurs dialogues comprennent des adaptations éditoriales et des indications de navigation ; ils ne sont pas présentés comme des citations historiques littérales."))}</p>
  ${disc(T("Editorial navigation", "Navigation éditoriale"), T("Choose the next question or follow the indicated original source. These prompts are editorial navigation, not words spoken by the portrayed person.",
    "Choisissez une question ou consultez la source originale. Ces indications sont éditoriales et non des paroles attribuées au personnage."))}
  <div class="gd-cards">${Object.entries(GUIDES).map(([k, G]) => `<button class="gd-card" data-a="guide" data-v="${k}"><span class="pt"><img src="${SPR(G.sprite, k === "sacristan" ? "welcoming" : "neutral")}" alt=""></span>
    <span class="tx"><span class="eyb">${esc(T(...G.dom))}</span><b>${esc(T(...G.name))}</b><small>${esc(T(...G.sub))}</small><span class="gd-tags"><span class="gd-badge${k === "sacristan" ? " mu" : ""}">${esc(k === "sacristan" ? T("Referrals only", "Renvois seulement") : T("Review only", "Relecture seulement"))}</span></span></span><span class="ch" aria-hidden="true">›</span></button>`).join("")}</div>
  <p class="gd-warn">${esc(T("Portraits: Living Church character folio (approved conversation reference, not publication-certified).", "Portraits : folio des personnages de Living Church (référence approuvée pour la conversation, non certifiée pour publication)."))}</p>`;
}

/* ---------- St Pius X ---------- */
const turns = () => D.pius.docs.flatMap(d => d.turns.map(t => ({...t, doc: d})));
const turnById = id => turns().find(t => t.id === id);
function piusHead(p) {
  return `${stage("pius", p, "assets/living-church/backgrounds/pius-x-papal-study.webp")}
  ${badges([[T("St Pius X · Editorial adaptation", "Saint Pie X · Adaptation éditoriale")], [T("Adapted period dialogue · source review pending", "Dialogue d’époque adapté · relecture des sources en attente"), 1]])}`;
}
function pius() {
  const P = D.pius;
  if (S.id) return piusTurn(turnById(S.id));
  ttl(T("The Three Guides", "Les trois guides"), T("St Pius X", "Saint Pie X"));
  let h = piusHead("welcoming") + disc(T("Historical simulation", "Simulation historique"), T("St Pius X is represented by an illustrative avatar. The questions are editorial prompts, not his words. Each answer is an editorial adaptation of the cited passage, awaiting human and theological review.",
    "Saint Pie X est représenté par une illustration. Les questions sont des indications éditoriales, non ses paroles. Chaque réponse est une adaptation éditoriale du passage cité, en attente de relecture humaine et théologique."))
    + seg([["talk", "Converse", "Converser"], ["docs", "Documents", "Documents"], ["search", "Search", "Rechercher"]]);
  if (S.tab === "talk") {
    h += `<div class="gd-h">${esc(T("Begin with a question", "Commencer par une question"))}</div>` + P.docs.map(d => row("turn", d.turns[0].id, esc(pick(d.turns[0].question)), `<i>${esc(d.title)}</i> · ${esc(d.turns[0].sections.join(", "))}`)).join("");
  } else if (S.tab === "docs") {
    const d = P.docs.find(x => x.id === S.doc);
    if (!d) h += P.docs.map(x => row("doc", x.id, `<i>${esc(x.title)}</i>`, esc(T(x.genre === "PAPAL_ENCYCLICAL" ? "Encyclical" : "Apostolic exhortation", x.genre === "PAPAL_ENCYCLICAL" ? "Encyclique" : "Exhortation apostolique")) + " · " + esc(T(`${x.turns.length} exchanges`, `${x.turns.length} échanges`)))).join("");
    else h += `<h2 class="gd-h" style="font-size:13px">${esc(d.title)}</h2><p class="gd-warn" lang="en">${esc(d.warning)}</p>${docLinks(d)}`
      + d.turns.map(t => row("turn", t.id, esc(pick(t.question)), esc(t.sections.join(", ")) + (t.optional ? " · " + esc(T("optional", "facultatif")) : ""))).join("");
  } else {
    h += searchBox(T("Search the questions", "Chercher une question"));
    if (S.q) { const hits = rank(turns(), S.q, t => t.question.en + " " + t.question.fr + " " + t.segments.flatMap(s => s.claims.map(c => c.meaning)).join(" "));
      h += hits.length ? hits.map(t => row("turn", t.id, esc(pick(t.question)), `<i>${esc(t.doc.title)}</i> · ${esc(t.sections.join(", "))}`)).join("")
        : `<p class="gd-empty">${esc(T("No documented question matches. Try another word, or browse the documents.", "Aucune question documentée ne correspond. Essayez un autre mot ou parcourez les documents."))}</p>`; }
    else h += `<p class="gd-empty">${esc(T("Only the 34 recorded questions can be found; nothing is answered beyond them.", "Seules les 34 questions enregistrées peuvent être trouvées ; rien n’est répondu au-delà."))}</p>`;
  }
  return h + `<p class="gd-warn" lang="en">${esc(P.provenance.dataStatus)} · ${esc(P.provenance.artStatus)}</p>`;
}
function docLinks(d) {
  const L = {en: "English", fr: "Français", la: "Latina", it: "Italiano"};
  return `<ul class="gd-refs">${Object.entries(d.urls).map(([k, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(d.title)} · ${L[k] || k} · vatican.va ↗</a></li>`).join("")}</ul>`;
}
function piusTurn(t) {
  if (!t) { S.id = null; return pius(); }
  ttl(T("St Pius X", "Saint Pie X"), t.doc.title);
  const unofficial = !t.doc.urls[lang];
  return piusHead(t.pose) + `<div class="gd-q"><small>${esc(T("YOUR QUESTION · EDITORIAL PROMPT", "VOTRE QUESTION · INDICATION ÉDITORIALE"))}</small>${esc(pick(t.question))}</div>
  <div class="gd-a"><small>${esc(T("ST PIUS X · EDITORIAL ADAPTATION", "SAINT PIE X · ADAPTATION ÉDITORIALE"))}</small>${t.segments.map(s => `<p>${esc(pick(s))} ${s.claims.map(c => `<button class="gd-cl" data-a="claim" data-v="${esc(s.id)}" aria-label="${esc(T("Source for this sentence", "Source de cette phrase"))} ${esc(c.locus)}"><span>${esc(c.locus)}</span></button>`).join("")}</p>`).join("")}</div>
  ${unofficial ? `<p class="gd-warn" lang="en">${esc(t.doc.warning)}</p>` : ""}
  ${t.qualification ? `<p class="gd-warn" lang="en">${esc(t.qualification)}</p>` : ""}
  <p class="gd-warn">${esc(T("Original audience: ", "Destinataires d’origine : "))}<span lang="en">${esc(t.doc.originalAudience)}</span> · <i>${esc(t.doc.title)}</i> ${esc(t.sections.join(", "))}</p>
  ${t.related.length ? `<div class="gd-h">${esc(T("Follow on", "Poursuivre"))}</div>${t.related.map(id => { const r = turnById(id); return r ? `<button class="gd-follow" data-a="turn" data-v="${esc(id)}"><span>${esc(pick(r.question))}</span><span class="ch" aria-hidden="true">›</span></button>` : ""; }).join("")}` : ""}
  <div class="gd-h">${esc(T("Read the source", "Lire la source"))}</div>${docLinks(t.doc)}`;
}
function claimSheet(segId) {
  const t = turns().find(x => x.segments.some(s => s.id === segId)); const s = t.segments.find(x => x.id === segId);
  sheet(T("Source of this sentence", "Source de cette phrase"), `<i>${esc(t.doc.title)}</i>`, `<p>${esc(pick(s))}</p>
    ${s.claims.map(c => `<dl class="gd-kv"><dt>${esc(T("Passage", "Passage"))}</dt><dd>${esc(c.locus)}</dd><dt>${esc(T("Claim", "Affirmation"))}</dt><dd lang="en">${esc(c.meaning)}</dd>${s.secondaryAuthority ? `<dt>${esc(T("Also cites", "Cite aussi"))}</dt><dd lang="en">${esc(s.secondaryAuthority)}</dd>` : ""}<dt>${esc(T("Record", "Fiche"))}</dt><dd>${esc(c.id)} · ${esc(s.id)}</dd></dl>`).join("")}
    <p class="gd-warn" lang="en">${esc(t.doc.warning)}</p>${docLinks(t.doc)}
    <p class="gd-warn">${esc(T("Claim notes are the research record’s English summaries; the editorial adaptation above is not a quotation.", "Les notes d’affirmation sont les résumés anglais de la fiche de recherche ; l’adaptation éditoriale ci-dessus n’est pas une citation."))}</p>`);
}

/* ---------- Monsieur le Chanoine ---------- */
const STATUS = {CANONICAL_SEXUAL_ETHICS_QA_VERBATIM_SOURCE_PROJECTION: ["Verbatim from the Formation Q&A", "Repris tel quel de la Formation"],
  PREEXISTING_DEBATE_COUNTER_RESPONSE_SOURCE_PROJECTION: ["From the debate notes · voice edit pending", "Tiré des notes de débat · voix à relire"]};
function canonHead(p) {
  return `${stage("canon", p, null)}${badges([[T("Research review only · not published", "Relecture de recherche · non publié")], [T("Persona voice not yet approved", "Voix du personnage non approuvée"), 1]])}`;
}
function canon() {
  const C = D.canon;
  if (S.id) return canonRec(C.records.find(r => r.id === S.id));
  ttl(T("The Three Guides", "Les trois guides"), "Monsieur le Chanoine");
  const pub = C.records.filter(r => r.access === "PUBLIC_READER");
  let list = S.group ? pub.filter(r => r.group === S.group) : pub;
  if (S.q) list = rank(pub, S.q, r => r.title + " " + r.exchanges.map(x => x.visitor.en + " " + x.visitor.fr).join(" "));
  return canonHead("welcoming") + disc(T("A fictional priest", "Un prêtre fictif"), T("Monsieur le Chanoine is an illustrated, fictional guide. His replies are the Formation’s own moral-ethics answers and debate notes, copied unchanged; they are not personal moral, legal or medical direction.",
    "Monsieur le Chanoine est un guide illustré et fictif. Ses réponses sont celles de la Formation en morale et les notes de débat, reprises sans changement ; ce ne sont pas des directives personnelles, morales, juridiques ou médicales."))
    + searchBox(T("Search the questions", "Chercher une question"))
    + `<div class="lf-chips" role="group" aria-label="${esc(T("Topics", "Thèmes"))}"><button data-a="group" data-v="" class="${S.group ? "" : "on"}" aria-pressed="${!S.group}">${esc(T("All topics", "Tous les thèmes"))}</button>${C.groups.map(g => `<button data-a="group" data-v="${g.id}" class="${S.group === g.id ? "on" : ""}" aria-pressed="${S.group === g.id}">${esc(pick(g.title))}</button>`).join("")}</div>`
    + (S.q ? `<p class="gd-warn">${esc(T(`${list.length} documented question${list.length === 1 ? "" : "s"} for “${S.q}”`, `${list.length} question${list.length > 1 ? "s" : ""} documentée${list.length > 1 ? "s" : ""} pour « ${S.q} »`))} · <button class="lf-link" data-a="clearq" style="display:inline;min-height:44px">${esc(T("Clear", "Effacer"))}</button></p>` : "")
    + (list.length ? list.map(r => row("rec", r.id, esc(pick(r.exchanges[0].visitor)), esc(r.id) + (r.exchanges.length > 1 ? " · " + esc(T("with a follow-up", "avec une suite")) : ""))).join("")
      : `<p class="gd-empty">${esc(T("No documented question matches. Try another word or a topic.", "Aucune question documentée ne correspond. Essayez un autre mot ou un thème."))}</p>`)
    + `<p class="gd-warn" lang="en">${esc(C.editorialNote)}</p>`;
}
function canonRec(r) {
  if (!r) { S.id = null; return canon(); }
  ttl("Monsieur le Chanoine", r.id);
  if (r.access !== "PUBLIC_READER") return canonHead("neutral") + `<p class="gd-empty">${esc(T("This question is kept in the editorial archive and is not shown.", "Cette question est conservée dans l’archive éditoriale et n’est pas affichée."))}</p>${r.redirect ? `<button class="gd-go" data-a="rec" data-v="${r.redirect}">${esc(T("See the related question", "Voir la question liée"))} · ${esc(r.redirect)} <span aria-hidden="true">›</span></button>` : ""}`;
  const C = D.canon, shown = r.exchanges.slice(0, S.step + 1), next = r.exchanges[S.step + 1];
  return canonHead(pose(shown[shown.length - 1].visitor.en)) + shown.map(x => `<div class="gd-q"><small>${esc(x.turn === "main" ? T("YOUR QUESTION", "VOTRE QUESTION") : T("FOLLOW-UP · CURATED", "SUITE · CHOISIE PAR LES ÉDITEURS"))}</small>${esc(pick(x.visitor))}</div>
    <div class="gd-a"><small>MONSIEUR LE CHANOINE · ${esc(T(...(STATUS[x.status] || [x.status, x.status])).toUpperCase())}</small><p>${esc(pick(x.chanoine))}</p></div>`).join("")
    + (next ? `<div class="gd-h">${esc(T("Follow-up recorded with this question", "Suite enregistrée avec cette question"))}</div><button class="gd-follow" data-a="step"><span>${esc(pick(next.visitor))}</span><span class="ch" aria-hidden="true">›</span></button>` : "")
    + `<div class="gd-h">${esc(T("Citations", "Références"))}</div><ul class="gd-refs">${r.refs.map(x => { const s = C.sources[x.registry_key]; return `<li>${s ? `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)} ↗</a>` : esc(x.registry_key)}<span lang="en">${esc(x.locator)}</span></li>`; }).join("")}</ul>
    <button class="gd-go" data-a="route" data-v="study" data-p='${esc(JSON.stringify({c: "ethics", id: r.id}))}'><span>${esc(T("Open in Formation", "Ouvrir dans la Formation"))}<small>${esc(T("Moral & sexual ethics · the full answer with its sources", "Morale et éthique sexuelle · la réponse complète et ses sources"))}</small></span><span aria-hidden="true">›</span></button>
    <p class="gd-warn">${esc(T("Review flags: ", "Points de relecture : "))}<span lang="en">${esc(r.flags.map(f => f.toLowerCase().replace(/_/g, " ")).join(" · "))}</span></p>`;
}

/* ---------- The Sacristan ---------- */
const CER = [["tenebrae", "Tenebrae", "Ténèbres"], ["candlemas", "Candlemas", "Chandeleur"], ["ashes", "Ash Wednesday", "Mercredi des Cendres"], ["palms", "Palm Sunday", "Rameaux"], ["holythursday", "Holy Thursday", "Jeudi saint"], ["goodfriday", "Good Friday", "Vendredi saint"], ["vigil", "Easter Vigil", "Vigile pascale"], ["corpus", "Corpus Christi", "Fête-Dieu"], ["forty", "Forty Hours", "Quarante-Heures"], ["rogations", "Rogations", "Rogations"], ["absolution", "Absolution", "Absoute"]];
/* survey target id (PR #1402) → app route */
const TARGET = {"learn.mass_explorer": ["study", {c: "massstudy"}, "Understand the Mass", "Comprendre la messe", "Eight source-backed stages", "Huit étapes sourcées"],
  "learn.mass": ["missal", {form: "low"}, "The Mass, part by part", "La messe, partie par partie", "The whole Ordinary in the Missal reader", "Tout l’ordinaire dans le missel"],
  "learn.glossary": ["glossary", {}, "Glossary", "Glossaire", "Terms of the Mass, vestments and rubrics", "Termes de la messe, vêtements et rubriques"],
  "learn.latin": ["latin", {}, "Latin for the Missal", "Le latin du missel", "40 lessons in 8 stages", "40 leçons en 8 étapes"],
  "apostolate:DV01": ["apostolate", {id: "DV01"}, "Bringing someone to a first traditional Mass", "Accompagner quelqu’un à sa première messe traditionnelle", "Apostolate · Introduce a devotion", "Apostolat · Introduire une dévotion"]};
const OBJ = {mass: ["Understand the Mass", "Comprendre la messe"], latin: ["Latin of the liturgy", "Le latin de la liturgie"], first_mass: ["Preparing for a first traditional Mass", "Préparer une première messe traditionnelle"]};
function sacristan() {
  const X = D.sacristan;
  ttl(T("The Three Guides", "Les trois guides"), T("The Sacristan", "Le Sacristain"));
  const tgt = id => { const t = TARGET[id]; return t ? `<button class="lf-mod" data-a="route" data-v="${t[0]}" data-p='${esc(JSON.stringify(t[1]))}'><span class="tx"><b>${esc(T(t[2], t[3]))}</b><small>${esc(T(t[4], t[5]))}</small></span><span class="ch" aria-hidden="true">›</span></button>` : ""; };
  let h = stage("sacristan", S.q ? "explaining" : "welcoming", null) + badges([[T("Referrals only · no prose of his own", "Renvois seulement · aucune prose propre"), 1]])
    + disc(T("How the Sacristan helps", "Comment le Sacristain aide"), T("He opens the app’s own pages and never summarises them: choose a destination, or search for a term, a part of the Mass or a ceremony.",
      "Il ouvre les pages de l’application sans jamais les résumer : choisissez une destination, ou cherchez un terme, une partie de la messe ou une cérémonie."))
    + searchBox(T("A term, a vestment, a ceremony…", "Un terme, un vêtement, une cérémonie…"));
  if (S.q) {
    const pool = [...X.glossary.map(g => ({k: "g", id: g.id, t: g.lab, s: [T("Glossary", "Glossaire")]})),
      ...X.massstudy.map(m => ({k: "m", id: m.id, t: m.title, s: [T("Understand the Mass", "Comprendre la messe")]})),
      ...X.tradlife.map(m => ({k: "t", id: m.id, t: m.title, s: [T("Traditional Catholic life", "La vie catholique traditionnelle")]})),
      ...CER.map(c => ({k: "c", id: c[0], t: {en: c[1], fr: c[2]}, s: [T("Ceremonies of the year", "Cérémonies de l’année")]}))];
    const hits = rank(pool, S.q, x => [x.t.en, x.t.fr, x.t.la].join(" "));
    h += hits.length ? hits.map(x => { const [r, p] = x.k === "g" ? ["glossary", {id: x.id}] : x.k === "m" ? ["study", {c: "massstudy", id: x.id}] : x.k === "t" ? ["study", {c: "tradlife", id: x.id}] : [x.id, {}];
      return `<button class="lf-mod" data-a="route" data-v="${r}" data-p='${esc(JSON.stringify(p))}'><span class="tx"><b>${esc(pick(x.t))}${x.t.la ? ` <i lang="la" style="color:var(--ao-mu2)">${esc(x.t.la)}</i>` : ""}</b><small>${esc(x.s[0])} ›</small></span><span class="ch" aria-hidden="true">›</span></button>`; }).join("")
      : `<p class="gd-empty">${esc(T("Nothing in the glossary, the Mass lessons or the ceremonies matches. Try another word.", "Rien dans le glossaire, les leçons sur la messe ou les cérémonies ne correspond. Essayez un autre mot."))}</p>`;
    return h;
  }
  for (const o of X.objectives) for (const p of o.paths) h += `<div class="gd-h">${esc(T(...OBJ[p.id]))}</div>${p.targets.map(tgt).join("")}`;
  h += `<div class="gd-h">${esc(T("Serving at the altar", "Servir à l’autel"))}</div>
    <button class="lf-mod" data-a="route" data-v="study" data-p='${esc(JSON.stringify({c: "tradlife", id: "LMR"}))}'><span class="tx"><b>${esc(T("Serving Low Mass", "Servir la messe basse"))}</b><small>${esc(T("The server’s responses, Latin and translation", "Les répons du servant, latin et traduction"))}</small></span><span class="ch" aria-hidden="true">›</span></button>
    <button class="lf-mod" data-a="route" data-v="prepare"><span class="tx"><b>${esc(T("Before Mass · preparation prayers", "Avant la messe · prières de préparation"))}</b></span><span class="ch" aria-hidden="true">›</span></button>
    <div class="gd-h">${esc(T("The ceremonies of the year", "Les cérémonies de l’année"))}</div><div class="lf-grid">${CER.map(([r, en, fr]) => `<button class="lf-chipb" data-a="route" data-v="${r}">${esc(T(en, fr))}</button>`).join("")}</div>`;
  return h;
}

/* ---------- sheet ---------- */
function sheet(eyb, title, body) {
  const el = $("#sheet");
  el.innerHTML = `<div class="sc" data-a="closeSheet"></div><section class="pn" role="dialog" aria-modal="true" aria-labelledby="shT"><div class="hd"><div><span class="eyb">${esc(eyb)}</span><h2 id="shT">${title}</h2></div><button class="gd-x" data-a="closeSheet" aria-label="${esc(T("Close", "Fermer"))}">${IC.x}</button></div><div class="bd">${body}</div></section>`;
  el.hidden = false; window.AO?.inner?.(true); requestAnimationFrame(() => { el.classList.add("on"); el.querySelector(".gd-x").focus({preventScroll: true}); });
}
function closeSheet() { const el = $("#sheet"); el.classList.remove("on"); inner(); setTimeout(() => { el.hidden = true; el.innerHTML = ""; }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 300); }

/* ---------- render ---------- */
async function render(top) {
  document.documentElement.lang = lang;
  $("#back").setAttribute("aria-label", T("Back", "Retour"));
  const body = $("#body");
  if (!S.guide) { body.innerHTML = hub(); if (top) body.scrollTop = 0; return; }
  if (!D[S.guide]) {
    body.innerHTML = `<p class="gd-empty">${esc(T("Opening…", "Ouverture…"))}</p>`;
    try { await load(S.guide); } catch { body.innerHTML = `<p class="gd-empty">${esc(T("Not available offline yet. Download “The Three Guides” in Settings › Offline, or reconnect.", "Pas encore disponible hors ligne. Téléchargez « Les trois guides » dans Réglages › Hors ligne, ou reconnectez-vous."))}</p>`; return; }
  }
  body.innerHTML = S.guide === "pius" ? pius() : S.guide === "canon" ? canon() : sacristan();
  fitArt();
  if (top) body.scrollTop = 0;
}
document.addEventListener("submit", e => { if (e.target.matches('[data-a="search"]')) { e.preventDefault(); const v = $("#gq").value.trim(); if (v === S.q) return; go({q: v, id: null}); setTimeout(() => $("#gq")?.blur(), 0); } });
document.addEventListener("click", e => {
  const el = e.target.closest("[data-a],#back"); if (!el) return;
  if (el.id === "back") { if (!$("#sheet").hidden) return closeSheet(); return back(); }
  const a = el.dataset.a, v = el.dataset.v;
  if (a === "search") return;
  if (a === "closeSheet") return closeSheet();
  if (a === "guide") return go({guide: v, tab: "talk", id: null, q: "", step: 0, group: null, doc: null});
  if (a === "tab") return go({tab: v, doc: null});
  if (a === "doc") return go({doc: v});
  if (a === "turn") return go({id: v});
  if (a === "rec") return go({id: v, step: 0});
  if (a === "step") { S.step++; return render(); }
  if (a === "group") { S.group = v || null; S.q = ""; return render(); }
  if (a === "clearq") return go({q: ""});
  if (a === "claim") return claimSheet(v);
  if (a === "route") return openRoute(v, el.dataset.p ? JSON.parse(el.dataset.p) : {});
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#sheet").hidden) closeSheet(); });
if (window.AO) {
  AO.on(m => {
    if (m.type === "back") { if (!$("#sheet").hidden) return closeSheet(); if (S.stack.length) back(); }
    if (m.type === "settings") { if (m.lc) document.documentElement.dataset.lc = m.lc; if (m.lang && m.lang !== lang) { lang = m.lang === "fr" ? "fr" : "en"; render(); } }
  });
  AO.chrome({tabbar: false, tab: "formation"}); AO.ready({module: "guides"});
}
inner();
render();
