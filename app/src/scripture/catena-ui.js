/* Ad Orientem · v1.3A · Fathers of the Church — Catena Aurea.
   Drawer (Today › Gospel, Mass reader › Gospel) and the standalone chapter reader (catena.html).
   Every word shown comes from the pinned public-domain chapter packs in data/scripture/catena/chunks
   (AlvaroBalbin/catena @ efe1bd0, Newman's Oxford translation 1841–45), loaded lazily and verified
   blob-by-blob by src/scripture/catena-inline.js (main @ 14cd9d3). Nothing is generated or translated. */
import {loadCatenaForPassage, CATENA_LOCAL_BASE} from "./catena-inline.js";
import {catenaCovers} from "./catena-coverage.js";

const esc = v => String(v ?? "").replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const BOOKS = [["matthew", "Matthew", "Matthieu", 28], ["mark", "Mark", "Marc", 16], ["luke", "Luke", "Luc", 24], ["john", "John", "Jean", 21]];
const bookOf = g => BOOKS.find(b => b[0] === g || b[1] === g);

/* Mixed authorship recorded by the Catena research audit (PR #1533, catena-messenger.js KNOWN_MIXED_OWNERS).
   Display metadata only: the canonical fragment is untouched, and a mismatch fails closed to the source row. */
const MIXED = Object.freeze({
  "catena.matthew.26.26:12": {father: "Lanfranc", length: 530, at: 215},
  "catena.matthew.27.45:1": {father: "Origen", length: 1239, at: 726}
});
export function ownerUnits(pericopeId, i, seg) {
  const o = MIXED[pericopeId + ":" + i];
  if (!o) return [{father: seg.father, text: seg.text}];
  if (seg.father !== o.father || seg.text.length !== o.length || seg.text.indexOf("PSEUDO-DIONYSIUS.") !== o.at) return [{father: seg.father, text: seg.text}];
  return [{father: o.father, text: seg.text.slice(0, o.at)}, {father: "Pseudo-Dionysius", text: seg.text.slice(o.at), split: true}];
}

export function strings(lang) {
  const fr = lang === "fr", T = (e, f) => fr ? f : e;
  return {
    T, fr,
    eyebrow: T("Fathers of the Church · Catena Aurea", "Pères de l’Église · Catena Aurea"),
    button: T("Fathers of the Church · Catena Aurea", "Pères de l’Église · Catena Aurea"),
    all: T("All Fathers", "Tous les Pères"),
    loading: T("Opening the commentary…", "Ouverture du commentaire…"),
    source: T("Original source", "Source d’origine"),
    full: T("Read full chapter commentary", "Lire le commentaire du chapitre"),
    edition: T("Catena Aurea (Oxford, 1841–45), translated by John Henry Newman · public domain.",
      "Catena Aurea (Oxford, 1841–45), traduction de John Henry Newman · domaine public."),
    frNotice: "Texte anglais du domaine public : aucune traduction française de la Catena n’est fournie.",
    none: T("The Catena Aurea has no commentary on this passage.", "La Catena Aurea ne commente pas ce passage."),
    unverified: T("This commentary could not be verified against its source, so it is not shown.",
      "Ce commentaire n’a pas pu être vérifié contre sa source ; il n’est donc pas affiché."),
    offline: T("Not available offline yet. Download “Fathers · Catena Aurea” in Settings › Offline, or reconnect.",
      "Pas encore disponible hors ligne. Téléchargez « Pères · Catena Aurea » dans Réglages › Hors ligne, ou reconnectez-vous."),
    split: T("Boundary from the Catena research audit: the second part belongs to another author.",
      "Limite issue de l’audit de recherche Catena : la seconde partie appartient à un autre auteur."),
    excerpts: n => fr ? `${n} extrait${n > 1 ? "s" : ""}` : `${n} excerpt${n > 1 ? "s" : ""}`,
    close: T("Close", "Fermer"), book: b => fr ? b[2] : b[1]
  };
}

/* Each fragment opens with the edition's own locus in parentheses, e.g. "(Hom. xxxvi. 1)". */
function fragmentHTML(u) {
  const m = /^\s*\(([^)]{1,90})\)\s*/.exec(u.text);
  const body = m ? u.text.slice(m[0].length) : u.text;
  return `<article class="ct-frag" data-father="${esc(u.father)}"><h4><span>${esc(u.father)}</span>${m ? `<small>${esc(m[1])}</small>` : ""}</h4>${body.split(/\n{2,}/).map(p => `<p>${esc(p.trim())}</p>`).join("")}</article>`;
}
export function pericopeHTML(n, S, father) {
  const units = n.segments.flatMap((s, i) => ownerUnits(n.id, i, s));
  const shown = father ? units.filter(u => u.father === father) : units;
  const hasSplit = units.some(u => u.split);
  return `<section class="ct-per" id="${esc(n.id)}"><div class="ct-cite">${esc(n.citation)}</div>
    ${shown.map(fragmentHTML).join("")}
    ${hasSplit ? `<p class="ct-note">${esc(S.split)}</p>` : ""}
    ${n.source?.url ? `<a class="ct-src" href="${esc(n.source.url)}" target="_blank" rel="noopener noreferrer">${esc(S.source)} · ecatholic2000.com <span aria-hidden="true">↗</span></a>` : ""}</section>`;
}
export function fathersOf(list) {
  const seen = new Map();
  for (const n of list) n.segments.forEach((s, i) => ownerUnits(n.id, i, s).forEach(u => seen.set(u.father, (seen.get(u.father) || 0) + 1)));
  return [...seen.entries()].sort((a, b) => b[1] - a[1]).map(x => x[0]);
}
export function chipsHTML(fathers, cur, S) {
  if (fathers.length < 2) return "";
  return `<div class="ct-chips" role="group" aria-label="${esc(S.T("Filter by Father", "Filtrer par Père"))}"><button data-ct="father" data-v="" class="${cur ? "" : "on"}" aria-pressed="${!cur}">${esc(S.all)}</button>${fathers.map(f => `<button data-ct="father" data-v="${esc(f)}" class="${f === cur ? "on" : ""}" aria-pressed="${f === cur}">${esc(f)}</button>`).join("")}</div>`;
}
export const failText = (e, S) => /INTEGRITY|Unverified|Unattributed|census/i.test(String(e?.message || e)) ? S.unverified : S.offline;
export {catenaCovers};

/* ---------------- drawer ---------------- */
let drawer = null;
export async function openCatenaDrawer(passage, {lang = "en", tabbar = true} = {}) {
  const S = strings(lang);
  closeCatenaDrawer(true);
  const el = document.createElement("div");
  el.className = "ct-sheet";
  el.innerHTML = `<div class="ct-scrim" data-ct="close"></div><section class="ct-panel" role="dialog" aria-modal="true" aria-labelledby="ctH">
    <div class="ct-grab" aria-hidden="true"></div>
    <header class="ct-hd"><div><div class="eyb">${esc(S.eyebrow)}</div><h2 id="ctH">${esc(S.book(bookOf(passage.book)))} ${passage.chapter}:${passage.verseStart}${passage.verseEnd > passage.verseStart && passage.verseEnd < 200 ? "–" + passage.verseEnd : ""}</h2></div>
      <button class="ct-x" data-ct="close" aria-label="${esc(S.close)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
    <div class="ct-body" id="ctBody"><p class="ct-load">${esc(S.loading)}</p></div>
    <footer class="ct-ft"><button class="ct-full" data-ct="full">${esc(S.full)} <span aria-hidden="true">›</span></button></footer></section>`;
  document.body.appendChild(el);
  const st = {list: [], father: "", passage, S, el, tabbar};
  drawer = st;
  window.AO?.chrome?.({tabbar: false});
  el.addEventListener("click", e => {
    const b = e.target.closest("[data-ct]"); if (!b) return;
    e.stopPropagation();
    const a = b.dataset.ct;
    if (a === "close") return closeCatenaDrawer();
    if (a === "father") { st.father = b.dataset.v; paintDrawer(); el.querySelector(".ct-body").scrollTop = 0; return; }
    if (a === "full") {
      const first = st.list[0];
      const q = {g: bookOf(passage.book)[0], c: passage.chapter, ...(first ? {p: first.id} : {}), lang};
      closeCatenaDrawer();
      if (window.AO?.embedded) AO.go("catena", q); else location.href = "catena.html?" + new URLSearchParams(q);
    }
  });
  el.addEventListener("keydown", e => { if (e.key === "Escape") closeCatenaDrawer(); });
  requestAnimationFrame(() => { el.classList.add("on"); el.querySelector(".ct-x").focus({preventScroll: true}); });
  try { st.list = await loadCatenaForPassage(passage); }
  catch (e) { st.err = failText(e, S); }
  if (drawer === st) paintDrawer();
}
function paintDrawer() {
  const st = drawer; if (!st) return;
  const {S, list} = st, body = st.el.querySelector("#ctBody");
  if (st.err) { body.innerHTML = `<p class="ct-warn">${esc(st.err)}</p>`; st.el.querySelector(".ct-full").hidden = true; return; }
  if (!list.length) { body.innerHTML = `<p class="ct-warn">${esc(S.none)}</p>`; return; }
  body.innerHTML = `${S.fr ? `<p class="ct-fr" lang="fr">${esc(S.frNotice)}</p>` : ""}${chipsHTML(fathersOf(list), st.father, S)}
    <div lang="en">${list.map(n => pericopeHTML(n, S, st.father)).join("")}</div><p class="ct-ed">${esc(S.edition)}</p>`;
}
export function closeCatenaDrawer(now) {
  const st = drawer; if (!st) return; drawer = null;
  const el = st.el;
  if (st.tabbar) window.AO?.chrome?.({tabbar: true});
  if (now || matchMedia("(prefers-reduced-motion: reduce)").matches) return el.remove();
  el.classList.remove("on"); setTimeout(() => el.remove(), 260);
}
export const catenaCss = new URL("./catena.css", import.meta.url).href;
export function ensureCatenaCss() {
  if (document.querySelector("link[data-catena]")) return;
  const l = document.createElement("link"); l.rel = "stylesheet"; l.href = catenaCss; l.dataset.catena = "1"; document.head.appendChild(l);
}
export const CATENA_DATA = CATENA_LOCAL_BASE;

/* ---------------- standalone reader (catena.html · route "catena") ---------------- */
export function mountCatenaReader() {
  const $ = s => document.querySelector(s);
  const Q = (window.AO && AO.params) || Object.fromEntries(new URLSearchParams(location.search));
  let lang = "en"; try { const p = JSON.parse(localStorage.getItem("ao.prefs") || "{}"); lang = Q.lang === "fr" || (!Q.lang && p.lang === "fr") ? "fr" : "en"; } catch {}
  document.documentElement.lang = lang;
  const S = strings(lang), T = S.T;
  const st = {g: bookOf(Q.g || "")?.[0] || null, c: +Q.c || null, p: Q.p || null, father: "", list: null, err: null, stack: []};
  if (st.c && (!st.g || st.c > bookOf(st.g)[3])) st.c = null;
  const passage = () => ({book: bookOf(st.g)[1], chapter: st.c, verseStart: 1, verseEnd: 200});
  const range = n => n.citation.replace(/^Catena Aurea,\s*/, "");
  const ttl = (eyb, b) => { $("#ttl").innerHTML = `<span class="eyb">${esc(eyb)}</span><b>${esc(b)}</b>`; };
  async function load() {
    st.list = null; st.err = null; paint();
    try { st.list = await loadCatenaForPassage(passage()); }
    catch (e) { st.err = failText(e, S); }
    if (st.p && !st.list?.find(n => n.id === st.p)) st.p = null;
    paint();
  }
  function paint() {
    const body = $("#body"), B = st.g && bookOf(st.g);
    if (!st.g) {
      ttl(T("Formation", "Formation"), S.T("The Fathers on the Gospels", "Les Pères sur les Évangiles"));
      body.innerHTML = `<div class="eyb" style="margin-top:6px">${esc(S.eyebrow)}</div>
        <h1 class="lf-h">${esc(T("Golden Chain", "La Chaîne d’or"))}</h1>
        <p class="lf-intro">${esc(T("St Thomas Aquinas’s verse-by-verse chain of the Fathers on the four Gospels, in Newman’s English edition.",
          "La chaîne des Pères compilée par saint Thomas d’Aquin, verset par verset, sur les quatre Évangiles, dans l’édition anglaise de Newman."))}</p>
        ${S.fr ? `<p class="ct-fr" lang="fr">${esc(S.frNotice)}</p>` : ""}
        <div class="ct-books">${BOOKS.map(b => `<button data-ct="book" data-v="${b[0]}"><b>${esc(S.book(b))}</b><small>${b[3]} ${T("chapters", "chapitres")}</small></button>`).join("")}</div>
        <p class="ct-ed">${esc(S.edition)} ${esc(T("Checked on this device against the pinned source before it is shown.", "Vérifié sur cet appareil contre la source épinglée avant affichage."))}</p>`;
      return;
    }
    if (!st.c) {
      ttl(S.eyebrow, S.book(B));
      body.innerHTML = `<h1 class="lf-h">${esc(S.book(B))}</h1><p class="lf-intro">${esc(T("Choose a chapter.", "Choisissez un chapitre."))}</p>
        <div class="ct-chs">${Array.from({length: B[3]}, (_, i) => `<button data-ct="ch" data-v="${i + 1}" aria-label="${esc(S.book(B))} ${i + 1}">${i + 1}</button>`).join("")}</div>`;
      return;
    }
    if (st.err) { ttl(S.eyebrow, `${S.book(B)} ${st.c}`); body.innerHTML = `<p class="ct-warn">${esc(st.err)}</p><button class="lf-link" data-ct="retry">${esc(T("Try again", "Réessayer"))} ›</button>`; return; }
    if (!st.list) { ttl(S.eyebrow, `${S.book(B)} ${st.c}`); body.innerHTML = `<p class="ct-load">${esc(S.loading)}</p>`; return; }
    const i = st.list.findIndex(n => n.id === st.p);
    if (i < 0) {
      ttl(S.eyebrow, `${S.book(B)} ${st.c}`);
      body.innerHTML = `<h1 class="lf-h">${esc(S.book(B))} ${st.c}</h1>${S.fr ? `<p class="ct-fr" lang="fr">${esc(S.frNotice)}</p>` : ""}
        ${st.list.length ? `<div class="ct-list">${st.list.map(n => { const f = fathersOf([n]); const k = n.segments.length;
          return `<button class="lf-mod" data-ct="per" data-v="${esc(n.id)}"><span class="tx"><b lang="en">${esc(range(n))}</b><small lang="en">${esc(f.slice(0, 4).join(" · "))}${f.length > 4 ? " …" : ""} — ${esc(S.excerpts(k))}</small></span><span class="ch" aria-hidden="true">›</span></button>`; }).join("")}</div>`
          : `<p class="ct-warn">${esc(S.none)}</p>`}
        <div class="ct-pager"><button data-ct="ch" data-v="${st.c - 1}" ${st.c > 1 ? "" : "disabled"}>‹ ${esc(T("Chapter", "Chapitre"))} ${st.c - 1 || ""}</button><button data-ct="ch" data-v="${st.c + 1}" ${st.c < B[3] ? "" : "disabled"}>${esc(T("Chapter", "Chapitre"))} ${st.c < B[3] ? st.c + 1 : ""} ›</button></div>`;
      return;
    }
    const n = st.list[i];
    ttl(S.eyebrow, range(n));
    body.innerHTML = `${S.fr ? `<p class="ct-fr" lang="fr">${esc(S.frNotice)}</p>` : ""}${chipsHTML(fathersOf([n]), st.father, S)}
      <div lang="en">${pericopeHTML(n, S, st.father)}</div>
      <div class="ct-pager"><button data-ct="per" data-v="${esc(st.list[i - 1]?.id || "")}" ${i > 0 ? "" : "disabled"}>‹ ${esc(T("Previous", "Précédent"))}</button><button data-ct="per" data-v="${esc(st.list[i + 1]?.id || "")}" ${i < st.list.length - 1 ? "" : "disabled"}>${esc(T("Next", "Suivant"))} ›</button></div>
      <p class="ct-ed">${esc(S.edition)}</p>`;
  }
  const snap = () => ({g: st.g, c: st.c, p: st.p});
  const inner = () => window.AO?.inner?.(st.stack.length > 0);
  function go(next) { st.stack.push(snap()); Object.assign(st, next, {father: ""}); inner(); after(); }
  function after() { $("#body").scrollTop = 0; if (st.g && st.c && (!st.list || st.loaded !== st.g + st.c)) { st.loaded = st.g + st.c; load(); } else paint(); }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-ct],#back"); if (!b || b.disabled) return;
    if (b.id === "back") { const prev = st.stack.pop(); if (prev) { const reload = prev.g !== st.g || prev.c !== st.c; Object.assign(st, prev, {father: ""}); if (reload) st.loaded = null; inner(); return after(); } return window.AO?.embedded ? AO.back() : history.back(); }
    const a = b.dataset.ct, v = b.dataset.v;
    if (a === "book") return go({g: v, c: null, p: null});
    if (a === "ch") return go({c: +v, p: null});
    if (a === "per") return go({p: v});
    if (a === "retry") { st.loaded = null; return after(); }
    if (a === "father") { st.father = v; paint(); }
  });
  $("#back").setAttribute("aria-label", T("Back", "Retour"));
  if (window.AO) AO.on(m => {
    if (m.type === "back" && st.stack.length) document.getElementById("back").click();
    if (m.type === "settings") { if (m.lc) document.documentElement.dataset.lc = m.lc; if (m.lang && m.lang !== lang) { const u = new URL(location.href); u.searchParams.set("lang", m.lang); for (const k of ["g", "c", "p"]) st[k] ? u.searchParams.set(k, st[k]) : u.searchParams.delete(k); location.replace(u); } }
  });
  if (st.g && st.c) { st.loaded = st.g + st.c; load(); } else paint();
  if (window.AO) { AO.chrome({tabbar: false, tab: "formation"}); AO.ready({module: "catena"}); }
}
