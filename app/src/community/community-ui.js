/* Ad Orientem · v1.3B · Community module: My Chapel · Notices · Gatherings · Pray together.
   Every action goes through src/community/community-service.js (PR #34 backbone; fixture preview or
   COMMUNITY_API_BASE). No feed, likes, followers' lists or chat. EN/FR. */
import {openCommunityService, COMMUNITY_API_BASE, resetPreview, PRAYER_ROUTES} from "./community-service.js";

const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const Q = (window.AO && AO.params) || Object.fromEntries(new URLSearchParams(location.search));
let lang = "en"; try { const p = JSON.parse(localStorage.getItem("ao.prefs") || "{}"); lang = Q.lang === "fr" || (!Q.lang && p.lang === "fr") ? "fr" : "en"; } catch {}
const T = (en, fr) => lang === "fr" ? fr : en;

/* ---------- vocabulary ---------- */
const CAT = {
  PROCESSION: ["Procession", "Procession"], CATECHESIS: ["Catechesis", "Catéchisme"], PILGRIMAGE: ["Pilgrimage", "Pèlerinage"], RETREAT: ["Retreat", "Retraite"],
  SCHOLA: ["Schola", "Schola"], SCHOLA_REHEARSAL: ["Schola rehearsal", "Répétition de la schola"], HOLY_HOUR: ["Holy hour", "Heure sainte"], DEVOTION: ["Devotion", "Dévotion"],
  CONFERENCE: ["Conference", "Conférence"], MASS_CHANGE: ["Mass schedule change", "Changement d’horaire de messe"], CONFESSION_CHANGE: ["Confession times", "Horaires des confessions"],
  LOCAL_CUSTOM: ["Local custom", "Coutume locale"]
};
const cat = k => CAT[k] ? T(...CAT[k]) : k;
const NOTICE_OBJECT = {EVENT: ["The gathering", "La rencontre"], CHANT_PROGRAMME: ["The chant programme", "Le programme de chant"], PRAYER_PROGRAMME: ["The prayer programme", "Le programme de prière"], SCHEDULE: ["The schedule", "L’horaire"], CELEBRATION: ["The celebration", "La célébration"], REVIEWED_PRACTICE: ["The local practice", "La pratique locale"]};
const INTENT = {SICK_AND_SUFFERING: ["For the sick and suffering", "Pour les malades et ceux qui souffrent"], FAITHFUL_DEPARTED: ["For the faithful departed", "Pour les fidèles défunts"],
  VOCATIONS: ["For vocations", "Pour les vocations"], FAMILIES: ["For families", "Pour les familles"], THANKSGIVING: ["In thanksgiving", "En action de grâce"], PRIVATE_KNOWN_TO_GOD: ["An intention known to God", "Une intention connue de Dieu seul"]};
const intent = k => INTENT[k] ? T(...INTENT[k]) : "";
const PRAYER = {rosary: ["The Holy Rosary", "Le saint Rosaire"], compline: ["Compline", "Complies"], angelus: ["The Angelus", "L’Angélus"], novena: ["Christmas Novena", "Neuvaine de Noël"]};
const REPORT = {TIME_INCORRECT: ["The time is wrong", "L’heure est erronée"], CANCELLATION: ["It has been cancelled", "C’est annulé"], WRONG_RITE_MISSAL: ["Wrong rite or missal", "Rite ou missel erroné"],
  MISATTRIBUTED_AFFILIATION: ["Wrong affiliation", "Rattachement erroné"], MEDIA_RIGHTS: ["Image rights", "Droits d’image"], SAFETY_CONCERN: ["A safety concern", "Un problème de sécurité"]};
const CLASS = {institute: ["Institute", "Institut"], society: ["Society", "Fraternité"], diocesan: ["Diocesan", "Diocésain"], community: ["Community", "Communauté"], religious_order: ["Religious order", "Ordre religieux"], religious_community: ["Religious community", "Communauté religieuse"], personal_apostolic_administration: ["Personal apostolic administration", "Administration apostolique personnelle"], independent: ["Independent", "Indépendant"]};
const RANK = {1: ["I class", "Ire classe"], 2: ["II class", "IIe classe"], 3: ["III class", "IIIe classe"], 4: ["IV class", "IVe classe"]};
const COLOUR = {w: ["White", "Blanc"], g: ["Green", "Vert"], v: ["Violet", "Violet"], r: ["Red", "Rouge"], pv: ["Rose", "Rose"], b: ["Black", "Noir"]};
const CODE = {
  REGISTERED_IN_REVIEW: ["You are going. Your reply is with the organisers.", "Vous venez. Votre réponse est transmise aux organisateurs."],
  ALREADY_REGISTERED_IN_REVIEW: ["You are already going.", "Vous êtes déjà inscrit."],
  CAPACITY_REACHED: ["This gathering is full.", "Cette rencontre est complète."],
  REGISTRATION_CLOSED: ["Replies are closed for this gathering.", "Les réponses sont closes pour cette rencontre."],
  WITHDRAWN_IN_REVIEW: ["You declined.", "Vous avez décliné."],
  SAVED_LOCALLY: ["Kept as “maybe” on this device only.", "Gardé comme « peut-être » sur cet appareil seulement."],
  EVENT_UNAVAILABLE_OR_CHANGED: ["This gathering has changed or is under review.", "Cette rencontre a changé ou est en cours de vérification."],
  JOINED_IN_REVIEW: ["You are united in this prayer.", "Vous êtes uni à cette prière."], ALREADY_JOINED: ["You are already praying with them.", "Vous priez déjà avec eux."],
  LEFT_IN_REVIEW: ["You left this prayer.", "Vous avez quitté cette prière."], SESSION_EXPIRED: ["This prayer time has ended.", "Ce temps de prière est terminé."],
  SESSION_CLOSED: ["This prayer time is closed.", "Ce temps de prière est clos."],
  REPORT_RECEIVED: ["Thank you. A steward will look at it.", "Merci. Un responsable va l’examiner."], DUPLICATE_OPEN_REPORT: ["You have already reported this.", "Vous l’avez déjà signalé."],
  PROPOSAL_REVIEWED: ["Decision recorded.", "Décision enregistrée."], QUALIFIED_NOT_PUBLISHED: ["Qualified for publication. Nothing is published in review.", "Qualifié pour publication. Rien n’est publié en relecture."],
  MODERATED_IN_REVIEW: ["Decision recorded.", "Décision enregistrée."], HOLD_RELEASED_IN_REVIEW: ["Hold released.", "Mise en attente levée."],
  HOME_SELECTED: ["This is now your chapel.", "C’est désormais votre chapelle."], FOLLOWED: ["You follow this chapel.", "Vous suivez cette chapelle."], UNFOLLOWED: ["You no longer follow this chapel.", "Vous ne suivez plus cette chapelle."], HOME_CLEARED: ["Your chapel is cleared.", "Votre chapelle est retirée."],
  COMMUNITY_SERVICE_UNREACHABLE: ["The community service cannot be reached.", "Le service communautaire est injoignable."],
  REVIEW_SERVICE_UNAVAILABLE: ["Not available right now.", "Indisponible pour le moment."]
};
const say = code => CODE[code] ? T(...CODE[code]) : T("Not available: ", "Indisponible : ") + String(code || "").toLowerCase().replace(/_/g, " ");
const fmt = (at, tz, o) => new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", {timeZone: tz, ...o}).format(new Date(at));
const dayLabel = (at, tz) => fmt(at, tz, {weekday: "long", day: "numeric", month: "long"});
const timeLabel = (at, tz) => fmt(at, tz, {hour: "2-digit", minute: "2-digit"});
const localTZ = Intl.DateTimeFormat().resolvedOptions().timeZone;

/* ---------- state ---------- */
const TABS = [["chapel", "My Chapel", "Ma chapelle"], ["notices", "Notices", "Annonces"], ["gatherings", "Gatherings", "Rencontres"], ["prayer", "Pray together", "Prier ensemble"]];
const S = {tab: TABS.some(t => t[0] === Q.tab) ? Q.tab : "chapel", view: null, ctx: null, msg: {}, focus: null};
let svc = null;

function chapelById(id) { return S.ctx?.chapels.find(c => c.localCommunityId === id) || null; }
function chapelByPlace(pid) { return S.ctx?.chapels.find(c => c.placeId === pid) || null; }
const home = () => chapelById(S.ctx?.personal.homeCommunityId);
const followed = () => (S.ctx?.personal.followedCommunityIds || []).map(chapelById).filter(Boolean);
/** The chapels this screen speaks for: the one being visited, else home + followed. */
function scope() { if (S.view) return [S.view]; const h = home(); return [...new Set([h, ...followed()].filter(Boolean))]; }
const cname = c => c?.chapel?.name || T("Unnamed chapel", "Chapelle sans nom");

/* ---------- shell ---------- */
function header() {
  const c = S.view || home();
  $("#ttl").innerHTML = `<span class="eyb">${T("COMMUNITY", "COMMUNAUTÉ")}</span><b>${esc(c ? cname(c) : T("My Chapel", "Ma chapelle"))}</b>`;
  $("#back").setAttribute("aria-label", T("Back", "Retour"));
  $("#tabs").setAttribute("aria-label", T("Community sections", "Sections de la communauté"));
  $("#tabs").innerHTML = TABS.map(([k, en, fr]) => `<button role="tab" id="tab-${k}" aria-selected="${S.tab === k}" aria-controls="body" data-a="tab" data-v="${k}">${T(en, fr)}</button>`).join("");
}
const badge = () => svc.mode === "fixture" ? `<span class="cm-badge" title="${esc(T("Fictional notices, gatherings and prayer times for preview. Nothing is sent anywhere.", "Annonces, rencontres et temps de prière fictifs pour l’aperçu. Rien n’est envoyé."))}">${T("LOCAL PREVIEW · FIXTURE COMMUNITY", "APERÇU LOCAL · COMMUNAUTÉ FICTIVE")}</span>` : "";
const preview = () => svc.mode === "fixture" ? `<span class="cm-tag">${T("PREVIEW DATA", "DONNÉES D’APERÇU")}</span>` : "";
const status = key => S.msg[key] ? `<p class="cm-status${S.msg[key].warn ? " warn" : ""}" role="status">${esc(S.msg[key].text)}</p>` : "";
const note = (key, r) => { S.msg[key] = {text: say(r.code), warn: !r.ok}; };

async function render() {
  document.documentElement.lang = lang;
  header();
  let html = "";
  try {
    if (S.tab === "chapel") html = await viewChapel();
    else if (S.tab === "notices") html = await viewNotices();
    else if (S.tab === "gatherings") html = await viewGatherings();
    else html = await viewPrayer();
  } catch (e) { html = `<div class="cm-empty"><p>${T("This page could not be prepared.", "Cette page n’a pas pu être préparée.")}</p></div>`; console.warn(e); }
  const y = $("#body").scrollTop;
  $("#body").innerHTML = badge() + html;
  $("#body").scrollTop = S.keepScroll ? y : 0; S.keepScroll = false;
  if (S.focus) { const el = document.getElementById(S.focus); S.focus = null; if (el) el.scrollIntoView({block: "center"}); }
}

/* ---------- 1 · My Chapel ---------- */
function chapelRow(c, mine) {
  const isHome = S.ctx.personal.homeCommunityId === c.localCommunityId, follows = S.ctx.personal.followedCommunityIds.includes(c.localCommunityId);
  return `<li><h3>${esc(cname(c))}</h3><p class="cm-meta">${esc(c.chapel?.city || "")}${c.chapel?.cc ? " · " + esc(c.chapel.cc) : ""} · ${esc(c.identity.sourceCommunityId)}</p>
   <div class="cm-row">${isHome ? `<span class="cm-tag">${T("MY CHAPEL", "MA CHAPELLE")}</span>` : `<button class="cm-btn${mine ? " gold" : ""}" data-a="home" data-v="${c.localCommunityId}">${T("Make it my chapel", "En faire ma chapelle")}</button>`}
   ${isHome ? "" : `<button class="cm-btn" data-a="${follows ? "unfollow" : "follow"}" data-v="${c.localCommunityId}" aria-pressed="${follows}">${follows ? T("Following", "Suivie") : T("Follow", "Suivre")}</button>`}
   <button class="cm-btn quiet" data-a="visit" data-v="${c.localCommunityId}">${T("Look inside ›", "Voir ›")}</button></div></li>`;
}
async function viewChapel() {
  const c = S.view || home();
  if (!c) {
    return `<h2>${T("Choose your chapel", "Choisissez votre chapelle")}</h2>
     <p class="cm-sub">${T("Your chapel’s notices, gatherings and times of shared prayer gather here. Choosing a chapel is not membership, and nothing about you is published.", "Les annonces, rencontres et temps de prière de votre chapelle se retrouvent ici. Choisir une chapelle n’est pas une adhésion, et rien de vous n’est publié.")}</p>
     <ul class="cm-list">${S.ctx.chapels.map(x => chapelRow(x, true)).join("")}</ul>
     <p class="lf-note">${T("Only chapels whose identity Ad Orientem can confirm from its directory sources are listed.", "Seules les chapelles dont Ad Orientem peut confirmer l’identité dans ses sources d’annuaire sont listées.")}</p>${status("chapel")}${previewControls()}`;
  }
  const isHome = S.ctx.personal.homeCommunityId === c.localCommunityId, follows = S.ctx.personal.followedCommunityIds.includes(c.localCommunityId);
  const today = /^\d{4}-\d{2}-\d{2}$/.test(Q.date || "") ? Q.date : new Date().toLocaleDateString("en-CA"); // the shell passes its day
  const day = await svc.dispatch("celebration.today", {localCommunityId: c.localCommunityId, date: today});
  const g = day.general;
  const role = svc.actor === "steward" && c.stewardship ? T("Steward · editorial review", "Responsable · relecture éditoriale") : T("Faithful", "Fidèle");
  return `<section class="cm-hero">
    <span class="eyb">${isHome ? T("MY CHAPEL", "MA CHAPELLE") : T("CHAPEL", "CHAPELLE")}</span>
    <h2 style="margin-top:4px">${esc(cname(c))}</h2><p class="cm-sub">${esc(c.chapel?.city || "")}${c.chapel?.cc ? " · " + esc(c.chapel.cc) : ""}</p>
    <dl class="cm-dl">
     <dt>${T("Served by", "Desservie par")}</dt><dd>${esc(c.identity.sourceCommunityId)} · ${esc(CLASS[c.classification] ? T(...CLASS[c.classification]) : c.classification || "")}</dd>
     <dt>${T("Ministry", "Ministère")}</dt><dd>${T("Active, directly affiliated", "Actif, rattachement direct")}</dd>
     <dt>${T("Your place", "Votre place")}</dt><dd>${esc(role)} · ${T("not a membership record", "sans registre d’adhésion")}</dd>
     <dt>${T("Sources", "Sources")}</dt><dd>${c.identity.sourceIds.length} ${T("directory records", "fiches d’annuaire")}</dd>
    </dl>
    <div class="cm-row">${isHome ? "" : `<button class="cm-btn gold" data-a="home" data-v="${c.localCommunityId}">${T("Make it my chapel", "En faire ma chapelle")}</button>
      <button class="cm-btn" data-a="${follows ? "unfollow" : "follow"}" data-v="${c.localCommunityId}" aria-pressed="${follows}">${follows ? T("Following", "Suivie") : T("Follow", "Suivre")}</button>`}
     <button class="cm-btn quiet" data-a="atlas" data-v="${esc(c.placeId)}">${T("In the Atlas ›", "Dans l’Atlas ›")}</button></div>${status("chapel")}
   </section>
   <section class="cm-card"><span class="cm-when">${T("TODAY", "AUJOURD’HUI")} · ${esc(fmt(Date.parse(today + "T12:00:00Z"), "UTC", {day: "numeric", month: "long"}))}</span>
    ${g ? `<div class="cm-day"><span class="cm-dot" data-c="${esc(g.colour)}"></span><div><h3>${esc(lang === "fr" ? g.fr || g.en : g.en)}</h3>
      <p class="cm-meta">${esc(RANK[g.rank] ? T(...RANK[g.rank]) : g.rank || "")} · ${esc(COLOUR[g.colour] ? T(...COLOUR[g.colour]) : "")} · ${T("Roman calendar 1962", "Calendrier romain 1962")}</p></div></div>` : `<p class="cm-meta">${T("Today is outside the calendar range of this build.", "Aujourd’hui est hors de la période couverte par cette version.")}</p>`}
    <p class="cm-meta">${T("Mass times at this chapel are not verified in Ad Orientem yet. Check with the chapel before you go.", "Les horaires de messe de cette chapelle ne sont pas encore vérifiés dans Ad Orientem. Renseignez-vous auprès de la chapelle avant de vous déplacer.")}</p>
    ${g ? `<button class="cm-link" data-a="massdoor" data-v="${today}">${T("Today’s Mass ›", "La messe du jour ›")}</button>` : ""}
   </section>
   ${S.view && !isHome && home() ? `<button class="cm-link" data-a="visit" data-v="">${T("‹ Back to my chapel", "‹ Revenir à ma chapelle")}</button>` : ""}
   <section class="lf-track"><span class="eyb">${T("OTHER CHAPELS", "AUTRES CHAPELLES")}</span>
    <ul class="cm-list">${S.ctx.chapels.filter(x => x.localCommunityId !== c.localCommunityId).map(x => chapelRow(x, false)).join("")}</ul></section>
   ${previewControls()}`;
}
function previewControls() {
  if (svc.mode !== "fixture") return "";
  return `<section class="cm-preview"><span class="eyb">${T("PREVIEW", "APERÇU")}</span>
   <p class="lf-note">${T("This preview runs the community backbone on this device with fictional records. A steward sees the editorial review in Notices.", "Cet aperçu exécute le socle communautaire sur cet appareil avec des données fictives. Un responsable voit la relecture éditoriale dans Annonces.")}</p>
   <div class="cm-seg" role="group" aria-label="${T("Preview as", "Aperçu en tant que")}" style="grid-template-columns:1fr 1fr">
    <button data-a="actor" data-v="member" aria-pressed="${svc.actor === "member"}">${T("Faithful", "Fidèle")}</button><button data-a="actor" data-v="steward" aria-pressed="${svc.actor === "steward"}">${T("Steward", "Responsable")}</button></div>
   <button class="cm-btn quiet" data-a="reset">${T("Reset the preview", "Réinitialiser l’aperçu")}</button></section>`;
}

/* ---------- 2 · Notices ---------- */
let EVENTS = new Map();
async function loadEvents(chapels) {
  const r = await svc.dispatch("events.discover", {communityIds: chapels.map(c => c.localCommunityId)});
  EVENTS = new Map((r.events || []).map(e => [e.eventId, e]));
  return r;
}
async function viewNotices() {
  const chapels = scope();
  if (!chapels.length) return choosePrompt();
  const [r] = await Promise.all([S.view ? svc.dispatch("notices.read", {communityId: S.view.localCommunityId}) : svc.dispatch("notices.read", {}), loadEvents(chapels)]);
  const steward = svc.actor === "steward" ? chapels.find(c => c.stewardship) : null;
  let drawer = "";
  if (steward) {
    const q = await svc.dispatch("editorial.queue", {communityId: steward.localCommunityId});
    const waiting = q.ok ? q.proposals.filter(p => p.state === "SUBMITTED" || p.state === "VALIDATED").length + q.reports.filter(x => x.state === "OPEN").length : 0;
    drawer = `<button class="lf-link" data-a="editorial" data-v="${steward.localCommunityId}"><span class="eyb">${T("STEWARD", "RESPONSABLE")}</span><br><b style="font:500 19px var(--ao-corm)">${T("Editorial review", "Relecture éditoriale")}</b> <span class="cm-meta">· ${waiting} ${T("waiting", "en attente")}</span></button>`;
  }
  const list = (r.notices || []).map(n => {
    const c = chapelById(n.communityId), e = EVENTS.get(n.targetId);
    const when = e ? `${dayLabel(e.startsAt, e.timeZone)}, ${timeLabel(e.startsAt, e.timeZone)}` : null;
    const act = n.action === "VIEW_EVENT" ? (e ? `<button class="cm-link" data-a="toEvent" data-v="${esc(n.targetId)}">${T("See the gathering ›", "Voir la rencontre ›")}</button>` : "")
      : n.action === "VIEW_PRAYER_PROGRAMME" ? `<button class="cm-link" data-a="tab" data-v="prayer">${T("Pray together ›", "Prier ensemble ›")}</button>`
      : n.action === "PREPARE_CHANT" ? `<button class="cm-link" data-a="schola">${T("Open the Schola ›", "Ouvrir la Schola ›")}</button>` : "";
    return `<article class="cm-card" id="n-${esc(n.noticeId.split(":").pop())}"><div class="cm-top"><span class="eyb">${esc(cat(n.category))}</span>${preview()}</div>
     <h3>${esc(when ? cat(n.category) + " · " + when : T(...(NOTICE_OBJECT[n.targetType] || ["Notice", "Annonce"])))}</h3>
     <p class="cm-meta">${esc(cname(c))} · ${T("published", "publiée le")} ${esc(fmt(n.publishedAt, c?.timeZone || localTZ, {day: "numeric", month: "long"}))}</p>
     <div class="cm-row" style="margin-top:4px">${act}<button class="cm-btn quiet" data-a="report" data-v="${esc(n.noticeId)}">${T("Report a problem", "Signaler un problème")}</button></div>${status("n:" + n.noticeId)}</article>`;
  }).join("");
  return `${drawer}<h2>${T("Notices", "Annonces")}</h2><p class="cm-sub">${T("Notices from your chapels, checked by their stewards before they appear. Nothing here is ranked or shared.", "Les annonces de vos chapelles, vérifiées par leurs responsables avant d’apparaître. Rien n’est classé ni partagé.")}</p>
   ${list || `<div class="cm-empty"><p>${T("No notices at the moment.", "Aucune annonce pour le moment.")}</p></div>`}`;
}
function choosePrompt() {
  return `<div class="cm-empty"><h2>${T("Choose your chapel first", "Choisissez d’abord votre chapelle")}</h2><p>${T("Notices, gatherings and shared prayer come from the chapels you choose or follow.", "Les annonces, rencontres et prières communes viennent des chapelles que vous choisissez ou suivez.")}</p>
   <button class="cm-btn gold" data-a="tab" data-v="chapel">${T("Choose a chapel", "Choisir une chapelle")}</button></div>`;
}
async function editorialSheet(cid) {
  const q = await svc.dispatch("editorial.queue", {communityId: cid});
  if (!q.ok) return openSheet(`<h2>${T("Editorial review", "Relecture éditoriale")}</h2><p>${say(q.code)}</p>`);
  const label = id => q.labels[id] ? cat(q.labels[id]) : "";
  const P = q.proposals.map(p => {
    const st = {SUBMITTED: T("Waiting for review", "En attente de relecture"), VALIDATED: T("Approved · ready to qualify", "Approuvée · prête à qualifier"), REJECTED: T("Returned to the editor", "Renvoyée à l’auteur"), QUALIFIED_FOR_REVIEW: T("Qualified · not published in review", "Qualifiée · non publiée en relecture")}[p.state] || p.state;
    const btn = p.state === "SUBMITTED" ? `<button class="cm-btn gold" data-a="ed" data-v="approve" data-id="${esc(p.proposalId)}" data-ver="${p.version}">${T("Approve", "Approuver")}</button><button class="cm-btn" data-a="ed" data-v="return" data-id="${esc(p.proposalId)}" data-ver="${p.version}">${T("Return", "Renvoyer")}</button>`
      : p.state === "VALIDATED" ? `<button class="cm-btn gold" data-a="ed" data-v="qualify" data-id="${esc(p.proposalId)}" data-ver="${p.version}">${T("Qualify for publication", "Qualifier pour publication")}</button>` : "";
    return `<li><span class="eyb">${T("CHANGE PROPOSED", "MODIFICATION PROPOSÉE")}</span><h3>${esc(label(p.proposalId))} · ${esc(T(...(NOTICE_OBJECT[p.targetType] || [p.targetType, p.targetType])))}</h3>
     <p class="cm-meta">${T("Revision", "Révision")} ${esc(p.baseRevision)} → ${esc(p.candidateRevision)} · ${esc(st)}</p><div class="cm-row">${btn}</div></li>`;
  }).join("");
  const R = q.reports.map(x => {
    const st = {OPEN: T("Open", "Ouvert"), HELD_FOR_REVIEW: T("On hold · hidden from notices and gatherings", "En attente · masqué des annonces et rencontres"), DISMISSED: T("Dismissed", "Écarté"), RESOLVED: T("Resolved", "Résolu")}[x.state] || x.state;
    const btn = x.state === "OPEN" ? `<button class="cm-btn gold" data-a="ed" data-v="hold" data-id="${esc(x.reportId)}">${T("Hold", "Mettre en attente")}</button><button class="cm-btn" data-a="ed" data-v="dismiss" data-id="${esc(x.reportId)}">${T("Dismiss", "Écarter")}</button>`
      : x.state === "HELD_FOR_REVIEW" ? `<button class="cm-btn" data-a="ed" data-v="release" data-id="${esc(x.reportId)}">${T("Release the hold", "Lever l’attente")}</button>` : "";
    return `<li><span class="eyb">${T("REPORT", "SIGNALEMENT")}</span><h3>${esc(REPORT[x.category] ? T(...REPORT[x.category]) : x.category)}</h3>
     <p class="cm-meta">${esc(label(x.reportId))} · ${esc(st)}</p><div class="cm-row">${btn}</div></li>`;
  }).join("");
  openSheet(`<h2>${T("Editorial review", "Relecture éditoriale")}</h2>
   <p class="cm-sub">${T("Changes proposed by the chapel’s editors, and problems reported by the faithful. An editor never reviews their own change.", "Modifications proposées par les rédacteurs de la chapelle et problèmes signalés par les fidèles. Un rédacteur ne relit jamais sa propre modification.")}</p>
   <span class="eyb">${T("PROPOSALS", "PROPOSITIONS")}</span><ul class="cm-list">${P || `<li><p class="cm-meta">${T("Nothing waiting.", "Rien en attente.")}</p></li>`}</ul>
   <span class="eyb">${T("REPORTS", "SIGNALEMENTS")}</span><ul class="cm-list">${R || `<li><p class="cm-meta">${T("Nothing reported.", "Aucun signalement.")}</p></li>`}</ul>
   ${status("ed")}<p class="lf-note">${T(`Private audit trail: ${q.auditEntries} entries.`, `Journal d’audit privé : ${q.auditEntries} entrées.`)}</p>`, cid);
}
function reportSheet(noticeId) {
  openSheet(`<h2>${T("Report a problem", "Signaler un problème")}</h2><p class="cm-sub">${T("Your report goes to the chapel’s steward, without your name.", "Votre signalement va au responsable de la chapelle, sans votre nom.")}</p>
   <div class="cm-chips" role="group">${["TIME_INCORRECT", "CANCELLATION", "MEDIA_RIGHTS", "SAFETY_CONCERN"].map(k => `<button class="cm-chip" data-a="sendReport" data-v="${k}" data-id="${esc(noticeId)}">${T(...REPORT[k])}</button>`).join("")}</div>`);
}

/* ---------- 3 · Gatherings ---------- */
async function viewGatherings() {
  const chapels = scope();
  if (!chapels.length) return choosePrompt();
  const r = await loadEvents(chapels);
  const rows = await Promise.all((r.events || []).map(async e => {
    const [reg, det] = await Promise.all([e.registrationAvailable || svc.declined.has(e.eventId) ? svc.dispatch("events.myRegistration", {eventId: e.eventId}) : null, svc.dispatch("events.detail", {eventId: e.eventId})]);
    return {e, reg: reg?.registrationStatus || "NONE", det: det.event};
  }));
  const saved = await svc.dispatch("events.saved", {});
  const maybe = new Set((saved.events || []).filter(x => x.status === "READY").map(x => x.eventId));
  const list = rows.map(({e, reg, det}) => {
    const c = chapelById(e.communityId), going = reg === "REVIEW_REGISTERED", isMaybe = !going && maybe.has(e.eventId), declined = !going && !isMaybe && svc.declined.has(e.eventId);
    const tzNote = e.timeZone !== localTZ ? ` <span class="cm-meta">(${T("chapel time", "heure de la chapelle")})</span>` : "";
    const rsvp = e.registrationAvailable ? `<div class="cm-seg" role="group" aria-label="${T("Your reply", "Votre réponse")}">
       <button data-a="rsvp" data-v="going" data-id="${esc(e.eventId)}" aria-pressed="${going}">${T("Going", "Je viens")}</button>
       <button data-a="rsvp" data-v="maybe" data-id="${esc(e.eventId)}" aria-pressed="${isMaybe}">${T("Maybe", "Peut-être")}</button>
       <button data-a="rsvp" data-v="decline" data-id="${esc(e.eventId)}" aria-pressed="${declined}">${T("Decline", "Décliner")}</button></div>
      <p class="cm-meta">${det?.capacity ? T(`Up to ${det.capacity} places`, `Jusqu’à ${det.capacity} places`) + " · " : ""}${det?.registrationClosesAt ? T("replies close", "réponses jusqu’au") + " " + esc(fmt(det.registrationClosesAt, e.timeZone, {day: "numeric", month: "long", hour: "2-digit", minute: "2-digit"})) : ""}</p>`
      : `<p class="cm-meta">${e.registrationMode === "NONE" || !det?.capacity ? T("All are welcome. No reply needed.", "Tous sont les bienvenus. Pas de réponse nécessaire.") : T("Replies are closed.", "Les réponses sont closes.")}</p>`;
    return `<article class="cm-card${S.focusEvent === e.eventId ? " on" : ""}" id="ev-${esc(e.eventId.split(":").pop())}"><div class="cm-top"><span class="cm-when">${esc(dayLabel(e.startsAt, e.timeZone))}</span>${preview()}</div>
     <h3>${esc(cat(e.category))}</h3>
     <p class="cm-meta">${esc(timeLabel(e.startsAt, e.timeZone))}–${esc(timeLabel(e.endsAt, e.timeZone))}${tzNote} · ${esc(cname(c))}</p>
     ${rsvp}<div class="cm-row" style="margin-top:2px"><button class="cm-btn quiet" data-a="ics" data-id="${esc(e.eventId)}">${T("Add to calendar", "Ajouter à l’agenda")}</button></div>${status("e:" + e.eventId)}</article>`;
  }).join("");
  return `<h2>${T("Gatherings", "Rencontres")}</h2><p class="cm-sub">${T("Processions, pilgrimages, catechesis and other gatherings of your chapels. Your reply is private: only the organisers see it.", "Processions, pèlerinages, catéchisme et autres rencontres de vos chapelles. Votre réponse est privée : seuls les organisateurs la voient.")}</p>
   ${list || `<div class="cm-empty"><p>${T("No gatherings in the next two months.", "Aucune rencontre dans les deux prochains mois.")}</p></div>`}`;
}
function icsFor(e) {
  const c = chapelById(e.communityId), stamp = x => x.replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const escT = s => String(s).replace(/[\\;,]/g, m => "\\" + m).replace(/\n/g, "\\n");
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Ad Orientem//Community//" + (lang === "fr" ? "FR" : "EN"), "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
    "UID:" + e.eventId.replace(/[^A-Za-z0-9.-]/g, "-") + "@ad-orientem", "DTSTAMP:" + stamp(new Date().toISOString()), "DTSTART:" + stamp(e.startsAt), "DTEND:" + stamp(e.endsAt),
    "SUMMARY:" + escT(cat(e.category) + " · " + cname(c)), "LOCATION:" + escT(cname(c) + (c?.chapel?.city ? ", " + c.chapel.city : "")),
    "DESCRIPTION:" + escT(svc.mode === "fixture" ? T("Preview data from Ad Orientem (fictional).", "Données d’aperçu d’Ad Orientem (fictives).") : "Ad Orientem"), "END:VEVENT", "END:VCALENDAR"];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([L.join("\r\n") + "\r\n"], {type: "text/calendar"}));
  a.download = "ad-orientem-" + e.category.toLowerCase().replace(/_/g, "-") + ".ics";
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}

/* ---------- 4 · Pray together ---------- */
async function viewPrayer() {
  const mineOnly = scope(), chapels = mineOnly.length ? mineOnly : S.ctx.chapels; // public times of prayer are open to all
  const [r, mine] = await Promise.all([svc.dispatch("prayer.list", {communityIds: chapels.map(c => c.localCommunityId)}), svc.dispatch("intention.read", {})]);
  const now = Date.now();
  const list = (r.sessions || []).map(s => {
    const c = chapelById(s.communityId), live = Date.parse(s.startsAt) <= now;
    const today = new Date().toLocaleDateString("en-CA", {timeZone: s.timeZone}), d = new Date(s.startsAt).toLocaleDateString("en-CA", {timeZone: s.timeZone});
    const when = live ? T("NOW", "MAINTENANT") + " · " + T("until", "jusqu’à") + " " + timeLabel(s.endsAt, s.timeZone)
      : (d === today ? T("TODAY", "AUJOURD’HUI") : dayLabel(s.startsAt, s.timeZone)) + " · " + timeLabel(s.startsAt, s.timeZone);
    return `<article class="cm-card" id="ps-${esc(s.sessionId.split(":").slice(2).join("-"))}"><div class="cm-top"><span class="cm-when">${esc(when)}</span>${preview()}</div>
     <h3>${esc(T(...PRAYER[s.prayer]))}</h3><p class="cm-meta">${esc(intent(s.groupIntention))} · ${esc(cname(c))}${s.timeZone !== localTZ ? " · " + T("chapel time", "heure de la chapelle") : ""}</p>
     <div class="cm-row">${s.joined ? `<button class="cm-btn gold" data-a="openPrayer" data-id="${esc(s.sessionId)}">${T("Open the prayer ›", "Ouvrir la prière ›")}</button><button class="cm-btn" data-a="leave" data-id="${esc(s.sessionId)}">${T("Leave", "Quitter")}</button>`
       : `<button class="cm-btn gold" data-a="join" data-id="${esc(s.sessionId)}">${T("Join in prayer", "Se joindre à la prière")}</button>`}</div>${status("p:" + s.sessionId)}</article>`;
  }).join("");
  const sel = mine.intention?.category;
  return `<h2>${T("Pray together", "Prier ensemble")}</h2>${mineOnly.length ? "" : `<p class="cm-status">${T("Open to all. Choose your chapel to see its own times first.", "Ouvert à tous. Choisissez votre chapelle pour voir d’abord ses propres horaires.")} <button class="cm-link" data-a="tab" data-v="chapel">${T("Choose ›", "Choisir ›")}</button></p>`}<p class="cm-sub">${T("Times of prayer offered by your chapels for a common intention. Join, then pray with the app’s own prayer book, wherever you are.", "Des temps de prière proposés par vos chapelles pour une intention commune. Rejoignez-les, puis priez avec le livre de prières de l’application, où que vous soyez.")}</p>
   ${list || `<div class="cm-empty"><p>${T("No shared prayer at the moment.", "Aucune prière commune pour le moment.")}</p></div>`}
   <p class="lf-note">${T("Who is praying is never shown: shared prayer keeps no public list or count of those who join.", "Qui prie n’est jamais affiché : la prière commune ne tient aucune liste ni aucun décompte public des participants.")}</p>
   <section class="lf-track"><span class="eyb">${T("YOUR OWN INTENTION", "VOTRE INTENTION")}</span><p class="cm-meta">${T("Kept on this device only.", "Gardée sur cet appareil seulement.")}</p>
    <div class="cm-chips" role="group">${Object.keys(INTENT).map(k => `<button class="cm-chip" data-a="intent" data-v="${k}" aria-pressed="${sel === k}">${intent(k)}</button>`).join("")}</div></section>`;
}

/* ---------- consent (once) ---------- */
function withConsent(fn) {
  if (svc.consent) return fn();
  S.pending = fn;
  openSheet(`<h2>${T("Before you reply", "Avant de répondre")}</h2>
   <p>${T("When you reply to a gathering or join a time of prayer, Ad Orientem tells the chapel’s organisers. Nothing is shown to other people, and you can withdraw at any time.", "Quand vous répondez à une rencontre ou rejoignez un temps de prière, Ad Orientem en informe les organisateurs de la chapelle. Rien n’est montré aux autres, et vous pouvez vous retirer à tout moment.")}</p>
   ${svc.mode === "fixture" ? `<p class="lf-note">${T("In this preview, nothing leaves this device.", "Dans cet aperçu, rien ne quitte cet appareil.")}</p>` : ""}
   <div class="cm-row"><button class="cm-btn gold" data-a="consent">${T("I agree", "J’accepte")}</button><button class="cm-btn" data-a="closeSheet">${T("Not now", "Plus tard")}</button></div>`);
}

/* ---------- sheet ---------- */
let sheetFor = null;
function openSheet(html, ctx) {
  sheetFor = ctx || null;
  $("#panel").innerHTML = `<button class="cm-close" data-a="closeSheet" aria-label="${T("Close", "Fermer")}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>` + html;
  $("#sheet").hidden = false; $("#panel").setAttribute("aria-label", $("#panel").querySelector("h2")?.textContent || "");
  setTimeout(() => $("#panel").querySelector("button:not(.cm-close)")?.focus(), 30);
}
function closeSheet() { $("#sheet").hidden = true; sheetFor = null; S.pending = null; }

/* ---------- actions ---------- */
async function refreshCtx() { S.ctx = await svc.dispatch("context.snapshot"); }
document.addEventListener("click", async ev => {
  const b = ev.target.closest("[data-a]"); if (!b) return;
  const a = b.dataset.a, v = b.dataset.v, id = b.dataset.id;
  if (a === "closeSheet") return closeSheet();
  if (a === "tab") { S.tab = v; closeSheet(); return render(); }
  if (a === "visit") { S.view = v ? chapelById(v) : null; S.tab = "chapel"; return render(); }
  if (a === "atlas") return window.AO ? AO.go("atlas", {place: v, lang}) : null;
  if (a === "massdoor") return window.AO ? AO.go("massdoor", {date: v}) : null;
  if (a === "schola") return window.AO ? AO.go("scholalive", {lang}) : null;
  if (a === "home" || a === "follow" || a === "unfollow") {
    const r = await svc.dispatch(a === "home" ? "context.setHome" : a === "follow" ? "context.follow" : "context.unfollow", {localCommunityId: v});
    note("chapel", r); await refreshCtx(); if (a === "home") S.view = null; S.keepScroll = a !== "home"; return render();
  }
  if (a === "actor") { svc.setActor(v); S.keepScroll = true; return render(); }
  if (a === "reset") { resetPreview(); location.reload(); return; }
  if (a === "toEvent") { S.tab = "gatherings"; S.focus = "ev-" + v.split(":").pop(); return render(); }
  if (a === "report") return reportSheet(v);
  if (a === "sendReport") {
    const r0 = await svc.dispatch("notices.read", {}), n = (r0.notices || []).find(x => x.noticeId === id) || (await svc.dispatch("notices.read", {communityId: S.view?.localCommunityId})).notices?.find(x => x.noticeId === id);
    if (!n) return closeSheet();
    const r = await svc.dispatch("notices.report", {noticeId: n.noticeId, communityId: n.communityId, targetType: n.targetType === "EVENT" ? "EVENT" : n.targetType, targetId: n.targetId, category: v}, {label: n.category});
    note("n:" + n.noticeId, r); closeSheet(); S.keepScroll = true; return render();
  }
  if (a === "editorial") return editorialSheet(v);
  if (a === "ed") {
    const ver = +b.dataset.ver;
    const r = v === "approve" ? await svc.dispatch("editorial.reviewProposal", {proposalId: id, expectedVersion: ver, decision: "VALIDATE"})
      : v === "return" ? await svc.dispatch("editorial.reviewProposal", {proposalId: id, expectedVersion: ver, decision: "REJECT"})
      : v === "qualify" ? await svc.dispatch("editorial.qualify", {proposalId: id, expectedVersion: ver})
      : v === "hold" || v === "dismiss" ? await svc.dispatch("editorial.moderate", {reportId: id, decision: v === "hold" ? "HOLD" : "DISMISS"})
      : await svc.dispatch("editorial.release", {reportId: id});
    note("ed", r); const cid = sheetFor; await editorialSheet(cid); S.keepScroll = true; return render();
  }
  if (a === "rsvp") {
    const e = EVENTS.get(id); if (!e) return;
    if (v === "going") return withConsent(async () => {
      closeSheet(); await svc.dispatch("events.unsave", {eventId: id}); svc.setDeclined(id, false);
      note("e:" + id, await svc.dispatch("events.rsvp", {eventId: id, revision: e.revision, consent: true})); S.keepScroll = true; render();
    });
    await svc.dispatch("events.withdraw", {eventId: id});
    if (v === "maybe") { svc.setDeclined(id, false); note("e:" + id, await svc.dispatch("events.save", {eventId: id, revision: e.revision})); }
    else { await svc.dispatch("events.unsave", {eventId: id}); svc.setDeclined(id, true); note("e:" + id, {ok: true, code: "WITHDRAWN_IN_REVIEW"}); }
    S.keepScroll = true; return render();
  }
  if (a === "ics") { const e = EVENTS.get(id); if (e) icsFor(e); return; }
  if (a === "consent") { svc.setConsent(true); const f = S.pending; S.pending = null; closeSheet(); return f && f(); }
  if (a === "join") return withConsent(async () => {
    closeSheet();
    const r = await svc.dispatch("prayer.join", {sessionId: id, locale: lang, consent: true});
    note("p:" + id, r); S.keepScroll = true; await render();
    if (r.ok) return openPrayer(id);
  });
  if (a === "openPrayer") return openPrayer(id);
  if (a === "leave") { note("p:" + id, await svc.dispatch("prayer.leave", {sessionId: id})); try { const x = JSON.parse(localStorage.getItem("ao.community.ptg") || "null"); if (x?.sessionId === id) localStorage.removeItem("ao.community.ptg"); } catch {} S.keepScroll = true; return render(); }
  if (a === "intent") { await svc.dispatch("intention.select", {category: v}); S.keepScroll = true; return render(); }
});
async function openPrayer(sessionId) {
  const r = await svc.dispatch("prayer.list", {});
  const s = (r.sessions || []).find(x => x.sessionId === sessionId); if (!s) return;
  const c = chapelById(s.communityId);
  // the quiet banner in the reader reads this record (assets/ao-embed.js); intention is a fixed category, never free text
  try { localStorage.setItem("ao.community.ptg", JSON.stringify({sessionId, prayer: s.prayer, intention: s.groupIntention, chapel: cname(c), endsAt: s.endsAt, preview: svc.mode === "fixture"})); } catch {}
  if (window.AO) AO.go(PRAYER_ROUTES[s.prayer] || "pray", {ptg: sessionId, lang});
}
$("#back").addEventListener("click", () => window.AO ? AO.back() : history.back());
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#sheet").hidden) closeSheet(); });

/* ---------- boot ---------- */
(async () => {
  svc = await openCommunityService();
  await refreshCtx();
  if (Q.chapel) { const c = chapelByPlace(Q.chapel) || chapelById(Q.chapel); if (c && c.localCommunityId !== S.ctx.personal.homeCommunityId) S.view = c; }
  try { const t = /^\d{4}-\d{2}-\d{2}$/.test(Q.date || "") ? Q.date : new Date().toLocaleDateString("en-CA"); const txt = await svc.dispatch("celebration.today", {localCommunityId: "", date: t}); if (txt.general?.colour) document.documentElement.dataset.lc = txt.general.colour; } catch {}
  if (window.AO) { AO.on(m => { if (m.type === "settings" && m.lang && m.lang !== lang) { lang = m.lang === "fr" ? "fr" : "en"; render(); } }); AO.chrome && AO.chrome({tabbar: false}); AO.ready && AO.ready({module: "community"}); }
  await render();
})();
