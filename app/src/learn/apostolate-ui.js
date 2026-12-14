/* Ad Orientem · v1.3A · Formation › Track 6 · Apostolate (route "apostolate").
   Runs the repository's own Apostolate owner (src/apostolate/* from main @ 14cd9d3): the 36 READY scenarios are
   normalised and audited by contracts.js/engine.js before anything is shown; sources, claim classes, step flows
   and handoffs are displayed as recorded. Labels follow src/apostolate/presentation.js (EN/FR); its asset and
   scripture-capsule dependencies are not needed here, so the layout uses the Formation components instead. */
import {APOSTOLATE_SCENARIO_FAMILIES, APOSTOLATE_TEACHING_STEPS, APOSTOLATE_ONRAMP_STEPS, APOSTOLATE_WORK_SOCIAL_STEPS, auditApostolateScenario, makeApostolateSkill} from "../apostolate/contracts.js";
import {createApostolateScenarioEngine} from "../apostolate/engine.js";
import {APOSTOLATE_AQ_SCENARIOS} from "../apostolate/corpus.js";
import {APOSTOLATE_HS_SCENARIOS} from "../apostolate/hs-corpus.js";
import {APOSTOLATE_FH_SCENARIOS} from "../apostolate/fh-corpus.js";
import {APOSTOLATE_TF_SCENARIOS} from "../apostolate/tf-corpus.js";
import {APOSTOLATE_DV_SCENARIOS} from "../apostolate/dv-corpus.js";
import {APOSTOLATE_WC_SCENARIOS} from "../apostolate/wc-corpus.js";
import {APOSTOLATE_SKILL_CORPUS} from "../apostolate/skill-corpus.js";
import {APOSTOLATE_SOURCES} from "../apostolate/source-registry.js";

const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const Q = (window.AO && AO.params) || Object.fromEntries(new URLSearchParams(location.search));
let lang = "en"; try { const p = JSON.parse(localStorage.getItem("ao.prefs") || "{}"); lang = Q.lang === "fr" || (!Q.lang && p.lang === "fr") ? "fr" : "en"; } catch {}
const T = (en, fr) => lang === "fr" ? fr : en;
const pick = o => o ? (o[lang] ?? o.en ?? "") : "";

/* ---------- the owner ---------- */
const RAW = [...APOSTOLATE_AQ_SCENARIOS, ...APOSTOLATE_HS_SCENARIOS, ...APOSTOLATE_FH_SCENARIOS, ...APOSTOLATE_TF_SCENARIOS, ...APOSTOLATE_DV_SCENARIOS, ...APOSTOLATE_WC_SCENARIOS];
const ENGINE = createApostolateScenarioEngine(RAW);
const SC = new Map();
for (const r of RAW) { const x = ENGINE.resolve(r.id); if (x.ok && auditApostolateScenario(x.scenario).pass) SC.set(x.id, x.scenario); }
const SK = new Map(APOSTOLATE_SKILL_CORPUS.map(s => makeApostolateSkill(s)).filter(s => s.publication === "READY").map(s => [s.id, s]));

/* presentation.js vocabulary */
const FAM = {AQ: ["Question", "Question", "Answer a question", "Répondre à une question"], HS: ["Pastoral help", "Aide pastorale", "When someone wants to return or begin", "Quand quelqu’un veut revenir ou commencer"],
  FH: ["Family & home", "Famille & foyer", "Family & home", "Famille & foyer"], TF: ["Teach the Faith", "Transmettre la foi", "Teach or introduce the Faith", "Transmettre ou introduire la foi"],
  DV: ["Introduce a devotion", "Introduire une dévotion", "Introduce a devotion or practice", "Introduire une dévotion ou une pratique"], WC: ["Work & social", "Travail & vie sociale", "Work & social situations", "Travail & vie sociale"]};
const kind = id => T(...(FAM[id.slice(0, 2)] || ["Situation", "Situation"]).slice(0, 2));
const MODES = {
  answer: {fams: ["AQ"], t: ["Answer a question", "Répondre à une question"], d: ["Start with a concise Catholic answer; deepen only if the person actually needs more.", "Commencez par une réponse catholique concise ; approfondissez seulement si la personne en a réellement besoin."], quote: true},
  help: {fams: ["HS", "FH"], t: ["Help someone", "Aider quelqu’un"], d: ["Choose the situation that best matches the other person’s actual need. Apostolate does not replace a priest, sacrament or specialist owner.", "Choisissez la situation qui correspond le mieux au besoin réel de l’autre personne. Apostolate ne remplace ni un prêtre, ni un sacrement, ni le module compétent."]},
  introduce: {fams: ["TF", "DV", "WC"], t: ["Introduce the Faith", "Faire découvrir la foi"], d: ["Teaching, inviting and introducing prayer or Catholic practice are distinct from answering objections and giving pastoral help.", "Enseigner, inviter et introduire la prière ou une pratique catholique ne se confondent ni avec la réponse aux objections ni avec l’accompagnement pastoral."]},
  practice: {fams: ["AQ", "HS", "FH", "TF", "DV", "WC"], t: ["Practise", "S’exercer"], d: ["Choose a real situation, draft a short response, then compare it with the sourced guide. No score and no saved draft.", "Choisissez une situation réelle, rédigez une réponse brève, puis comparez-la au guide sourcé. Pas de score, aucun brouillon enregistré."]}
};
const STEP = {understand: ["Understand", "Comprendre"], minimum: ["The minimum", "L’essentiel"], prepare: ["Prepare", "Préparer"], launch: ["Launch", "Se lancer"], followUp: ["Follow up", "Assurer la suite"],
  anxiety: ["Ease the worry", "Apaiser l’inquiétude"], boundary: ["Boundary", "Limite"], handoff: ["Hand on", "Passer le relais"], discern: ["Discern", "Discerner"], respond: ["Respond", "Répondre"]};
const FLOWS = [["teaching", APOSTOLATE_TEACHING_STEPS, ["Teaching steps", "Étapes pour enseigner"]], ["onRamp", APOSTOLATE_ONRAMP_STEPS, ["First steps", "Premiers pas"]], ["workSocial", APOSTOLATE_WORK_SOCIAL_STEPS, ["In the moment", "Sur le moment"]]];
const STRENGTH = {PRIMARY: ["Primary sources", "Sources primaires"], PRIMARY_PLUS_CATECHETICAL: ["Primary + catechetical sources", "Sources primaires et catéchétiques"], MIXED_VERIFIED: ["Mixed sources, verified", "Sources mixtes vérifiées"]};

/* handoff target (Apostolate owner id) → app route; label as in presentation.js handoffLabel */
const BOOK_ITEMS = new Set(["pray.adoration", "pray.morning_evening", "pray.good_death", "pray.dying_companion", "programme.first_friday"]);
function routeFor(t) {
  if (/^[A-Z]{2}\d{2}$/.test(t)) return ["apostolate", {id: t}];
  if (BOOK_ITEMS.has(t)) return ["pray", {open: "item:" + t}];
  return ({"learn.catechism": ["study", {c: "catechism"}], "learn.mass": ["missal", {form: "low"}], mass: ["mass", {}], "mass.prepare": ["prepare", {}],
    "pray.rosary": ["rosary", {}], "pray.confession": ["confession", {}], "pray.benediction": ["benediction", {}], "pray.eternal_rest": ["officedead", {}],
    "pray.library": ["book", {}], "pray.novenas": ["book", {}], find: ["atlas", {}], calendar: ["today", {}],
    "learn.rites.sick": ["extreme", {}], "learn.rites.first_communion": ["communion", {}], "learn.rites.baptism": ["baptism", {}], "learn.rites.confirmation": ["confirmation", {}],
    "learn.rites.holy_orders": ["orders", {}], "learn.rites.matrimony": ["matrimony", {}], "learn.sexual_ethics": ["study", {c: "ethics"}], "learn.latin": ["latin", {}],
    "learn.serve_mass.responses": ["study", {c: "tradlife", id: "LMR"}]})[t] || null;
}
const DEST = {study: ["Formation", "Formation"], missal: ["The Missal", "Le missel"], mass: ["Holy Mass", "La sainte messe"], prepare: ["Before Mass · preparation prayers", "Avant la messe · prières de préparation"],
  rosary: ["The Holy Rosary", "Le saint Rosaire"], confession: ["Confession", "La confession"], benediction: ["Benediction", "Le Salut du Saint-Sacrement"], officedead: ["Office of the Dead", "Office des morts"],
  book: ["The Prayer Book", "Le livre de prières"], pray: ["The Prayer Book", "Le livre de prières"], atlas: ["Explore", "Explorer"], today: ["Today · the calendar", "Aujourd’hui · le calendrier"], extreme: ["Extreme Unction", "Extrême-onction"],
  communion: ["Holy Eucharist", "Sainte Eucharistie"], baptism: ["Baptism", "Baptême"], confirmation: ["Confirmation", "Confirmation"], orders: ["Holy Orders", "Ordre"], matrimony: ["Matrimony", "Mariage"], latin: ["Latin for the Missal", "Le latin du missel"]};
const STUDY = {catechism: ["Catechism of St Pius X", "Catéchisme de saint Pie X"], ethics: ["Moral & sexual ethics", "Morale et éthique sexuelle"], tradlife: ["Serving Low Mass", "Servir la messe basse"]};
function destLabel(r) { if (r[0] === "apostolate") { const x = SC.get(r[1].id); return x ? r[1].id + " · " + pick(x.title) : r[1].id; } if (r[0] === "study") return T(...(STUDY[r[1].c] || DEST.study)); return DEST[r[0]] ? T(...DEST[r[0]]) : ""; }
function handoffLabel(t) {
  if (t.startsWith("learn.")) return T("Open related Formation", "Ouvrir la Formation liée");
  if (t.startsWith("pray.") || t.startsWith("programme.")) return T("Open related prayer", "Ouvrir la prière liée");
  if (t.startsWith("mass")) return T("Open Mass", "Ouvrir la Messe");
  if (t === "find") return T("Open Explore", "Ouvrir Explorer");
  if (/^[A-Z]{2}\d{2}$/.test(t)) return T("Open related situation", "Ouvrir la situation liée");
  return T("Continue", "Continuer");
}

/* ---------- state & navigation ---------- */
const S = {mode: null, id: SC.has(Q.id) || SK.has(Q.id) ? Q.id : null, fam: FAM[Q.fam] || Q.fam === "APF" ? Q.fam : null, q: "", draft: "", reveal: false, practise: false, stack: []};
const snap = () => ({mode: S.mode, id: S.id, fam: S.fam, practise: S.practise});
const inner = () => window.AO?.inner?.(S.stack.length > 0);
function go(n) { S.stack.push(snap()); Object.assign(S, n, {reveal: false, draft: ""}); inner(); render(true); }
function back() { const p = S.stack.pop(); if (p) { Object.assign(S, p, {reveal: false}); inner(); return render(true); } return window.AO?.embedded ? AO.back() : history.back(); }
const RET = "ao.ret.apostolate";
(function restore() { try { const r = JSON.parse(sessionStorage.getItem(RET) || "null"); sessionStorage.removeItem(RET); if (r && Date.now() - r.t < 6e5 && !Q.id && !Q.fam) { Object.assign(S, r.s); S.stack = r.stack || []; } } catch {} })();
function openRoute(r, p) { const q = {...p, lang}; if (r === "apostolate") return go({id: p.id, practise: false});
  try { sessionStorage.setItem(RET, JSON.stringify({t: Date.now(), s: snap(), stack: S.stack})); } catch {} if (window.AO?.embedded) return AO.go(r, q); location.href = window.AO?.href ? AO.href(r, q) : r + ".html"; }
const ttl = (e, b) => { $("#ttl").innerHTML = `<span class="eyb">${esc(e)}</span><b>${esc(b)}</b>`; };
const row = (a, v, b, s) => `<button class="lf-mod" data-a="${a}" data-v="${esc(v)}"><span class="tx"><b>${b}</b>${s ? `<small>${s}</small>` : ""}</span><span class="ch" aria-hidden="true">›</span></button>`;
const scRow = (s, quote) => row("sc", s.id, `${quote ? "“" : ""}${esc(pick(s.title))}${quote ? "”" : ""}`, `${esc(kind(s.id))} · ${esc(s.id)}`);
const filtered = list => { const q = S.q.trim().toLocaleLowerCase(lang); return q ? list.filter(s => (pick(s.title) + " " + pick(s.text)).toLocaleLowerCase(lang).includes(q)) : list; };
const byFam = f => [...SC.values()].filter(s => s.id.startsWith(f));

/* ---------- views ---------- */
function home() {
  ttl(T("Formation · Track 6", "Formation · Parcours 6"), T("Apostolate", "Apostolat"));
  const cards = [["answer", "Concise Catholic answers to common objections and questions.", "Réponses catholiques concises aux questions et objections courantes."],
    ["help", "Pastoral, family and practical situations where the next step matters as much as the explanation.", "Situations pastorales, familiales et pratiques où la prochaine étape compte autant que l’explication."],
    ["introduce", "Teach simply, invite respectfully and introduce someone to prayer and Catholic life.", "Enseigner simplement, inviter avec respect et faire découvrir la prière et la vie catholique."],
    ["practice", "Draft a real answer, then compare it with the sourced model and apostolic skills.", "Rédigez une réponse réelle, puis comparez-la au modèle sourcé et aux compétences apostoliques."]];
  const st = ENGINE.status();
  return `<span class="eyb">${esc(T("TRACK 6 · APOSTOLATE", "PARCOURS 6 · APOSTOLAT"))}</span><h1 class="lf-h">${esc(T("Help with clarity and charity", "Aider avec clarté et charité"))}</h1>
  <p class="lf-intro">${esc(T("Answer honestly, help the person in front of you, and know when to hand the question to Formation, Prayer, Explore or a priest.", "Répondez honnêtement, aidez la personne qui est devant vous et sachez quand confier la question à la Formation, à la prière, à Explorer ou à un prêtre."))}</p>
  ${cards.map(([m, en, fr]) => row("mode", m, esc(T(...MODES[m].t)), esc(T(en, fr)))).join("")}
  <section class="lf-track"><span class="eyb">${esc(T("BY FAMILY", "PAR FAMILLE"))}</span><h2>${esc(T("Situations", "Situations"))}</h2>
   <div class="lf-grid">${APOSTOLATE_SCENARIO_FAMILIES.map(f => `<button class="lf-chipb" data-a="fam" data-v="${f.prefix}"><b style="font:inherit">${esc(T(...FAM[f.prefix].slice(2)))}</b><br><small style="font:13px var(--ao-serif);color:var(--ao-mu)">${f.prefix} · ${byFam(f.prefix).length}</small></button>`).join("")}</div></section>
  <section class="lf-track"><span class="eyb">${esc(T("PRACTICAL SKILLS", "COMPÉTENCES PRATIQUES"))}</span><h2>${esc(T("Nine apostolic skills", "Neuf compétences apostoliques"))}</h2>
   ${[...SK.values()].map(s => row("sc", s.id, esc(pick(s.title)), esc(pick(s.summary)))).join("")}</section>
  <p class="gd-warn">${esc(T(`${st.publishedCount} of ${st.scenarioCount} situations published by the Apostolate owner; each lists its primary sources.`, `${st.publishedCount} situations sur ${st.scenarioCount} publiées par le module Apostolat ; chacune indique ses sources primaires.`))}</p>`;
}
const searchBox = () => `<form class="lf-search" data-a="search" role="search"><input type="search" id="aq" value="${esc(S.q)}" placeholder="${esc(T("Search situations", "Rechercher une situation"))}" aria-label="${esc(T("Search situations", "Rechercher une situation"))}" enterkeyhint="search"></form>`;
function list() {
  if (S.fam === "APF") {
    ttl(T("Apostolate", "Apostolat"), T("Practical skills", "Compétences pratiques"));
    return `<h1 class="lf-h">${esc(T("Nine apostolic skills", "Neuf compétences apostoliques"))}</h1>${[...SK.values()].map(s => row("sc", s.id, esc(pick(s.title)), esc(pick(s.summary)))).join("")}`;
  }
  if (S.fam) {
    ttl(T("Apostolate", "Apostolat"), T(...FAM[S.fam].slice(2)));
    const rows = filtered(byFam(S.fam));
    return `<h1 class="lf-h">${esc(T(...FAM[S.fam].slice(2)))}</h1>${searchBox()}${rows.map(s => scRow(s, S.fam === "AQ")).join("") || empty()}`;
  }
  const M = MODES[S.mode];
  ttl(T("Apostolate", "Apostolat"), T(...M.t));
  return `<h1 class="lf-h">${esc(T(...M.t))}</h1><p class="lf-intro">${esc(T(...M.d))}</p>${searchBox()}
   ${M.fams.map(f => { const rows = filtered(byFam(f)); return rows.length ? `<div class="gd-h">${esc(T(...FAM[f].slice(2)))}</div>${rows.map(s => scRow(s, f === "AQ" || f === "HS")).join("")}` : ""; }).join("") || empty()}`;
}
const empty = () => `<p class="gd-empty">${esc(T("No situation matches.", "Aucune situation ne correspond."))}</p>`;
const sourceList = ids => { const rs = (ids || []).map(id => APOSTOLATE_SOURCES[id]).filter(Boolean); return rs.length ? `<div class="gd-h">${esc(T("Sources", "Sources"))} · ${rs.length}</div><ul class="gd-refs">${rs.map(s => `<li><a href="${esc(lang === "fr" && s.urlFr ? s.urlFr : s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.work)} ↗</a><span>${esc(s.locator || "")}</span></li>`).join("")}</ul>` : ""; };
function skillBlock(s) { return `<details class="ap-skill"><summary><b>${esc(pick(s.title))}</b><small>${esc(pick(s.summary))}</small></summary><p>${esc(pick(s.explanation))}</p><ul>${(s.practice?.[lang] || []).map(x => `<li>${esc(x)}</li>`).join("")}</ul></details>`; }
function guidance(s) {
  return `${FLOWS.filter(([k, steps]) => s[k] && steps.some(x => s[k][x])).map(([k, steps, lab]) => `<div class="gd-h">${esc(T(...lab))}</div><ol class="ap-steps">${steps.filter(x => s[k][x]).map(x => `<li><b>${esc(T(...STEP[x]))}</b>${esc(pick(s[k][x]))}</li>`).join("")}</ol>`).join("")}
   <div class="gd-h">${esc(T("Why this answer", "Pourquoi cette réponse"))}</div><p class="ap-p">${esc(pick(s.explanation))}</p>
   ${(s.avoid?.[lang] || []).length ? `<div class="gd-h">${esc(T("What to avoid", "À éviter"))}</div><ul class="ap-ul">${s.avoid[lang].map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
   ${(s.apfSkills || []).length ? `<div class="gd-h">${esc(T("Skills for this conversation", "Compétences pour cet échange"))}</div>${s.apfSkills.map(id => SK.get(id)).filter(Boolean).map(skillBlock).join("")}` : ""}
   ${sourceList(s.sourceIds)}
   ${(s.handoffs || []).length ? `<div class="gd-h">${esc(T("Next steps", "Étapes suivantes"))}</div>${s.handoffs.map(h => { const r = routeFor(h.targetId); return r ? `<button class="gd-go" data-a="route" data-v="${r[0]}" data-p='${esc(JSON.stringify(r[1]))}'><span>${esc(handoffLabel(h.targetId))}<small>${esc(destLabel(r))}</small></span><span aria-hidden="true">›</span></button>` : ""; }).join("")}` : ""}`;
}
function scenario(s) {
  ttl(kind(s.id), s.id);
  const badges = `<div class="gd-badges"><span class="gd-badge">${esc(T("Claim class", "Classe d’affirmation"))} ${esc(s.claimClass)}</span>${STRENGTH[s.sourceStrength] ? `<span class="gd-badge mu">${esc(T(...STRENGTH[s.sourceStrength]))}</span>` : ""}</div>`;
  if (S.practise) return `<span class="eyb">${esc(T("PRACTISE", "S’EXERCER"))} · ${esc(kind(s.id))}</span><h1 class="lf-h">${esc(pick(s.title))}</h1>
    <p class="lf-intro">${esc(T("Draft a short answer as if you were speaking to a real person. Nothing you type here is saved.", "Rédigez une réponse brève comme si vous parliez à une personne réelle. Rien de ce que vous saisissez ici n’est enregistré."))}</p>
    <label class="ap-draft"><span class="eyb">${esc(T("Your response", "Votre réponse"))}</span><textarea id="draft" rows="6" placeholder="${esc(T("Aim for 2–4 clear sentences.", "Visez 2 à 4 phrases claires."))}">${esc(S.draft)}</textarea></label>
    <button class="gd-go" data-a="compare"><span>${esc(S.reveal ? T("Hide guide", "Masquer le guide") : T("Compare with guide", "Comparer avec le guide"))}</span><span aria-hidden="true">›</span></button>
    ${S.reveal ? `<div class="gd-a"><small>${esc(T("A strong concise answer", "Une réponse concise et solide").toUpperCase())}</small><p>${esc(pick(s.text))}</p></div>${badges}${guidance(s)}` : ""}`;
  return `<span class="eyb">${esc(kind(s.id))}</span><h1 class="lf-h">${esc(pick(s.title))}</h1>${badges}
   <div class="gd-a"><small>${esc(T("Short answer", "Réponse courte").toUpperCase())}</small><p>${esc(pick(s.text))}</p></div>
   <button class="lf-link" data-a="practise" style="min-height:44px">${esc(T("Practise this situation", "S’exercer sur cette situation"))} ›</button>
   ${guidance(s)}`;
}
function skill(s) {
  ttl(T("Apostolic skill", "Compétence apostolique"), s.id);
  return `<span class="eyb">${esc(T("APOSTOLIC SKILL", "COMPÉTENCE APOSTOLIQUE"))}</span><h1 class="lf-h">${esc(pick(s.title))}</h1><p class="lf-intro">${esc(pick(s.summary))}</p>
   <div class="gd-h">${esc(T("Why it matters", "Pourquoi c’est important"))}</div><p class="ap-p">${esc(pick(s.explanation))}</p>
   <div class="gd-h">${esc(T("Practise", "À pratiquer"))}</div><ul class="ap-ul">${(s.practice?.[lang] || []).map(x => `<li>${esc(x)}</li>`).join("")}</ul>
   ${(s.avoid?.[lang] || []).length ? `<div class="gd-h">${esc(T("What to avoid", "À éviter"))}</div><ul class="ap-ul">${s.avoid[lang].map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
   ${sourceList(s.sourceIds)}
   ${(s.scenarioRefs || []).filter(id => SC.has(id)).length ? `<div class="gd-h">${esc(T("Situations", "Situations"))}</div>${s.scenarioRefs.filter(id => SC.has(id)).map(id => scRow(SC.get(id))).join("")}` : ""}`;
}
function render(top) {
  document.documentElement.lang = lang; $("#back").setAttribute("aria-label", T("Back", "Retour"));
  const b = $("#body");
  b.innerHTML = S.id ? (SC.has(S.id) ? scenario(SC.get(S.id)) : skill(SK.get(S.id))) : (S.mode || S.fam) ? list() : home();
  if (top) b.scrollTop = 0;
}
document.addEventListener("submit", e => { if (e.target.matches('[data-a="search"]')) { e.preventDefault(); $("#aq")?.blur(); } });
document.addEventListener("input", e => {
  if (e.target.id === "aq") { S.q = e.target.value; const pos = e.target.selectionStart; render(); const i = $("#aq"); i.focus(); i.setSelectionRange(pos, pos); }
  if (e.target.id === "draft") S.draft = e.target.value;
});
document.addEventListener("click", e => {
  const el = e.target.closest("[data-a],#back"); if (!el) return;
  if (el.id === "back") return back();
  const a = el.dataset.a, v = el.dataset.v;
  if (a === "search") return;
  if (a === "mode") { S.q = ""; return go({mode: v, fam: null, id: null}); }
  if (a === "fam") { S.q = ""; return go({fam: v, mode: null, id: null}); }
  if (a === "sc") return go({id: v, practise: S.mode === "practice"});
  if (a === "practise") return go({practise: true});
  if (a === "compare") { S.reveal = !S.reveal; return render(); }
  if (a === "route") return openRoute(v, el.dataset.p ? JSON.parse(el.dataset.p) : {});
});
if (window.AO) {
  AO.on(m => {
    if (m.type === "back" && S.stack.length) back();
    if (m.type === "settings") { if (m.lc) document.documentElement.dataset.lc = m.lc; if (m.lang && m.lang !== lang) { lang = m.lang === "fr" ? "fr" : "en"; render(); } }
  });
  AO.chrome({tabbar: false, tab: "formation"}); AO.ready({module: "apostolate"});
}
inner();
render();
