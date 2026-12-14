/* Ad Orientem · v1.3B · Community service adapter.
   Every call goes through one function, dispatch(operation, payload). Two transports:
   · COMMUNITY_API_BASE set  → the hosted Community service (POST {base}/v1/dispatch). Not built yet.
   · COMMUNITY_API_BASE null → "Local preview · fixture community": the PR #34 domain backbone
     (src/community/backbone/, copied unmodified from Fulcanelli13/ad-orientem-production
     review/community/ at b9dc3eb) composed in the browser over clearly fictional fixture records.
   The fixture never invents Mass times, liturgical texts or real people: its notices, gatherings and
   prayer sessions carry fixture: identifiers and are labelled as preview data in the interface.
   Real records used: the two chapels the retained pilot resolves (identity backbone) and their Atlas names. */
import {resolveIdentity} from "./backbone/identity-backbone.js";
import {adaptCommunityRegistry} from "./backbone/directory-registry-adapter.js";
import {createRetainedPilot} from "./backbone/retained-pilot.js";
import {createPersonalContext} from "./backbone/personal-context.js";
import {createCelebrationContext} from "./backbone/celebration-context.js";
import {createNoticeboard} from "./backbone/noticeboard.js";
import {createEditorialReview} from "./backbone/editorial-review.js";
import {createEventParticipation} from "./backbone/event-participation.js";
import {createPrayerSession,createPrivateIntention} from "./backbone/prayer-session.js";

/** The one hook for production hosting. Set window.AO_COMMUNITY_API_BASE before this module loads. */
export const COMMUNITY_API_BASE = (typeof window !== "undefined" && typeof window.AO_COMMUNITY_API_BASE === "string" && window.AO_COMMUNITY_API_BASE) || null;

const STORE = "ao.community.preview.v1";
const iso = d => new Date(d).toISOString();
const DAY = 86400000;

/* ---------- time helpers: a wall-clock time in a chapel's time zone → an instant ---------- */
function offsetMs(tz, at) {
  const p = new Intl.DateTimeFormat("en-US", {timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit"}).formatToParts(at);
  const g = k => +p.find(x => x.type === k).value;
  return Date.UTC(g("year"), g("month") - 1, g("day"), g("hour") % 24, g("minute"), g("second")) - at.getTime();
}
export function zoned(dateStr, timeStr, tz) {
  const guess = Date.parse(dateStr + "T" + timeStr + ":00.000Z");
  const t = guess - offsetMs(tz, new Date(guess));
  return iso(t - (offsetMs(tz, new Date(t)) - offsetMs(tz, new Date(guess))));
}
export function localDate(at, tz) {
  return new Intl.DateTimeFormat("en-CA", {timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit"}).format(new Date(at));
}
const addDays = (dateStr, n) => new Date(Date.parse(dateStr + "T12:00:00Z") + n * DAY).toISOString().slice(0, 10);

/* ---------- fixture definition (fictional, labelled) ---------- */
const LOCAL = {
  "fixture:local:baltimore": {placeId: "place:US:st-alphonsus-baltimore", tz: "America/New_York", steward: true},
  "fixture:local:umuaka":   {placeId: "place:NG:nne-enyemaka-umuaka", tz: "Africa/Lagos", steward: false}
};
const ACTORS = {member: "fixture:member", steward: "fixture:steward", editor: "fixture:editor", neighbour: "fixture:neighbour"};

function fixtureEvents(anchor) {
  const ev = (cid, slug, category, day, from, to, reg, capacity) => {
    const {tz, placeId} = LOCAL[cid], date = addDays(anchor, day);
    const startsAt = zoned(date, from, tz), endsAt = zoned(date, to, tz);
    return {eventId: `fixture:event:${slug}`, revision: "r1", communityId: cid, programmeId: `fixture:programme:${slug}`, organizerId: "fixture:organizer",
      category, state: "PUBLISHED", publicationMode: "CENTRAL_CURATED", venueType: "IN_PERSON", placeId, sourceIds: ["fixture:source:preview"],
      startsAt, endsAt, timeZone: tz, verifiedAt: iso(Date.parse(anchor + "T00:00:00Z") - DAY), validUntil: iso(Date.parse(endsAt) + DAY),
      registrationMode: reg ? "PRIVATE_RSVP" : "NONE",
      ...(reg ? {registrationOpensAt: iso(Date.parse(anchor + "T00:00:00Z") - DAY), registrationClosesAt: iso(Date.parse(startsAt) - 3600000), capacity} : {})};
  };
  return [
    ev("fixture:local:baltimore", "schola-advent", "SCHOLA_REHEARSAL", 2, "18:30", "20:00", false),
    ev("fixture:local:baltimore", "catechesis", "CATECHESIS", 3, "19:00", "20:30", true, 30),
    ev("fixture:local:baltimore", "holy-hour", "HOLY_HOUR", 4, "20:00", "21:00", false),
    ev("fixture:local:baltimore", "procession", "PROCESSION", 6, "15:00", "16:30", true, 120),
    ev("fixture:local:baltimore", "pilgrimage", "PILGRIMAGE", 20, "08:00", "18:00", true, 2),
    ev("fixture:local:umuaka", "devotion", "DEVOTION", 5, "17:00", "18:00", false),
    ev("fixture:local:umuaka", "retreat", "RETREAT", 10, "09:00", "16:00", true, 25)
  ];
}
const NOTICE_TARGET = {PROCESSION: "EVENT", CATECHESIS: "EVENT", PILGRIMAGE: "EVENT", RETREAT: "EVENT", SCHOLA: "CHANT_PROGRAMME", HOLY_HOUR: "PRAYER_PROGRAMME", DEVOTION: "PRAYER_PROGRAMME"};
const NOTICE_ROLE = {EVENT: "ORGANIZER", CHANT_PROGRAMME: "SCHOLA_EDITOR", PRAYER_PROGRAMME: "PRAYER_EDITOR"};
function fixtureNotices(anchor, events) {
  const e = slug => events.find(x => x.eventId === "fixture:event:" + slug);
  const n = (cid, slug, category, targetId, pubDay, until) => {
    const targetType = NOTICE_TARGET[category];
    return {noticeId: `fixture:notice:${slug}`, revision: "r1", communityId: cid, category, targetType, targetId, targetRevision: "r1",
      state: "PUBLISHED", publicationMode: "CENTRAL_CURATED", editorId: "fixture:editor", editorRole: NOTICE_ROLE[targetType], approvalId: `fixture:approval:${slug}`,
      sourceIds: ["fixture:source:preview"], publishedAt: iso(Date.parse(anchor + "T00:00:00Z") + pubDay * DAY), visibleFrom: iso(Date.parse(anchor + "T00:00:00Z") + pubDay * DAY), visibleUntil: until};
  };
  return [
    n("fixture:local:baltimore", "procession", "PROCESSION", e("procession").eventId, -2, e("procession").endsAt),
    n("fixture:local:baltimore", "catechesis", "CATECHESIS", e("catechesis").eventId, -1, e("catechesis").endsAt),
    n("fixture:local:baltimore", "schola", "SCHOLA", "fixture:chant:baltimore:advent", -3, iso(Date.parse(anchor + "T00:00:00Z") + 30 * DAY)),
    n("fixture:local:baltimore", "holy-hour", "HOLY_HOUR", "fixture:prayer-programme:baltimore:holy-hour", -1, iso(Date.parse(anchor + "T00:00:00Z") + 30 * DAY)),
    n("fixture:local:baltimore", "pilgrimage", "PILGRIMAGE", e("pilgrimage").eventId, -4, e("pilgrimage").endsAt),
    n("fixture:local:umuaka", "retreat", "RETREAT", e("retreat").eventId, -1, e("retreat").endsAt),
    n("fixture:local:umuaka", "devotion", "DEVOTION", "fixture:prayer-programme:umuaka:devotion", -2, iso(Date.parse(anchor + "T00:00:00Z") + 30 * DAY))
  ];
}
/* Prayer sessions: rolling, so there is always one to join. Ids carry the hour, so a joined session
   survives a reload. Prayers map to the app's own readers; step ids name the reader's parts, no text. */
const PRAYERS = {
  rosary:  {route: "rosary", steps: ["rosary:opening", "rosary:decade:1", "rosary:decade:2", "rosary:decade:3", "rosary:decade:4", "rosary:decade:5", "rosary:closing"]},
  compline:{route: "compline1960", steps: ["compline:invitation", "compline:lesson", "compline:psalmody", "compline:hymn", "compline:canticle", "compline:prayer", "compline:antiphon"]},
  angelus: {route: "angelus", steps: ["angelus:v1", "angelus:v2", "angelus:v3", "angelus:prayer"]},
  novena:  {route: "novena", steps: ["novena:christmas:day"]}
};
function fixtureSessions(nowMs) {
  const out = [];
  for (const [cid, c] of Object.entries(LOCAL)) {
    const today = localDate(nowMs, c.tz), tomorrow = addDays(today, 1), hour = new Intl.DateTimeFormat("en-GB", {timeZone: c.tz, hour: "2-digit", hourCycle: "h23"}).format(new Date(nowMs));
    const s = (prayerId, intention, date, from, to, slot) => ({sessionId: `fixture:session:${cid.split(":")[2]}:${prayerId}:${slot}`, revision: "r1", hostActorId: "fixture:host",
      mode: "SCHEDULED_PUBLIC", communityId: cid, eventId: null, prayerId: `fixture:prayer:${prayerId}`, prayerRevision: "p1",
      startsAt: zoned(date, from, c.tz), endsAt: zoned(date, to, c.tz), timeZone: c.tz, capacity: 50, groupIntention: intention});
    // the Rosary of this hour: always open to join
    const h = hour.padStart(2, "0"), h2 = String((+h + 1) % 24).padStart(2, "0");
    out.push(s("rosary", cid.endsWith("baltimore") ? "VOCATIONS" : "FAMILIES", today, h + ":00", h2 === "00" ? "23:59" : h2 + ":00", today + "T" + h));
    out.push(s("compline", "FAITHFUL_DEPARTED", +h >= 21 ? tomorrow : today, "21:00", "21:45", (+h >= 21 ? tomorrow : today)));
    out.push(s("angelus", "THANKSGIVING", tomorrow, "12:00", "12:20", tomorrow));
    // Christmas Novena: 16–24 December only (the app's own novena)
    for (const d of [today, tomorrow, addDays(today, 2)]) if (d.slice(5) >= "12-16" && d.slice(5) <= "12-24") { out.push(s("novena", "SICK_AND_SUFFERING", d, "19:30", "20:00", d)); break; }
  }
  return out;
}

/* ---------- local persistence: the preview replays its action log on load ---------- */
function readStore() { try { return JSON.parse(localStorage.getItem(STORE) || "null"); } catch { return null; } }
function writeStore(s) { try { localStorage.setItem(STORE, JSON.stringify(s)); } catch {} }

export function resetPreview() { try { localStorage.removeItem(STORE); } catch {} }

/* ---------- fixture composition ---------- */
async function createFixture() {
  const base = new URL("./backbone/", import.meta.url);
  const [pilotData, classes, chapels] = await Promise.all([
    fetch(new URL("retained-pilot.json", base)).then(r => r.json()),
    fetch(new URL("directory-classifications.retained.json", base)).then(r => r.json()),
    fetch(new URL("../chapels.data.json", base)).then(r => r.json())
  ]);
  const registry = adaptCommunityRegistry(classes);
  const pilot = createRetainedPilot(pilotData, registry, resolveIdentity);

  let store = readStore();
  const today = localDate(Date.now(), "UTC");
  if (!store || store.schema !== STORE) store = {schema: STORE, anchor: today, log: [], actor: "member", consent: false, declined: []};
  const anchor = store.anchor;
  const T0 = Date.parse(anchor + "T00:00:00.000Z") - DAY; // seeds happen the day before the anchor

  // the request context the adapters read (like PR #34's review gateway)
  let active = {actor: null, now: iso(Date.now())};
  const readActor = () => active.actor ? {status: "VERIFIED_REVIEW_ACTOR", actorId: active.actor} : null;
  const readClock = () => active.now;

  // identity · personal context
  const identityOf = (venueId, ministryId) => pilot.identity(venueId, ministryId);
  const bindingOf = cid => { const pid = LOCAL[cid].placeId, link = pilotData.directoryPlaceLinks.find(l => l.place_id === pid), m = pilotData.ministries.find(x => x.venue_id === link.venue_id); return {venueId: m.venue_id, ministryId: m.ministry_id}; };
  const personal = createPersonalContext({
    lookupLocalCommunity: id => LOCAL[id] ? {localCommunityId: id, status: "REVIEW_APPROVED", bindings: [bindingOf(id)]} : null,
    resolveDirectoryIdentity: sel => identityOf(sel.venueId, sel.ministryId)
  });

  // events (gatherings)
  const events = fixtureEvents(anchor);
  let editorial = null;
  const held = (communityId, targetType, targetId) => { try { return editorial?.visibility({communityId, targetType, targetId})?.held === true; } catch { return false; } };
  const participation = createEventParticipation({
    lookupEvent: id => events.find(e => e.eventId === id) || null,
    listEventIds: cid => events.filter(e => e.communityId === cid).map(e => e.eventId),
    verifyEvent: e => !held(e.communityId, "EVENT", e.eventId),
    readActor, authorizeRegistration: q => Object.values(ACTORS).includes(q.actorId)
  });

  // noticeboard
  const notices = fixtureNotices(anchor, events);
  const board = createNoticeboard({
    readPersonalContext: () => personal.snapshot(),
    verifyCommunity: id => !!LOCAL[id],
    listCurrentNotices: id => notices.filter(n => n.communityId === id),
    verifyPublication: () => true,
    verifyTarget: (scope, asOf) => {
      if (held(scope.communityId, scope.targetType, scope.targetId)) return false;
      if (scope.targetType === "EVENT") { const e = events.find(x => x.eventId === scope.targetId); return !!e && e.endsAt > asOf; }
      return true;
    }
  });

  // editorial review (stewards of the Baltimore fixture community only)
  const STEWARD_OPS = new Set(["CLAIM_REVIEW", "CLAIM_REVOKE", "PROPOSAL_REVIEW", "PUBLICATION_QUALIFY", "MODERATE", "HOLD_RELEASE", "AUDIT_READ"]);
  const EDITOR_OPS = new Set(["CLAIM_SUBMIT", "PROPOSAL_SUBMIT"]);
  const revisions = new Map();
  editorial = createEditorialReview({
    readActor, readClock,
    authorize: q => q.operation === "REPORT_SUBMIT" ? !!LOCAL[q.communityId]
      : STEWARD_OPS.has(q.operation) ? q.actorId === ACTORS.steward && LOCAL[q.communityId]?.steward === true
      : EDITOR_OPS.has(q.operation) ? q.actorId === ACTORS.editor && LOCAL[q.communityId]?.steward === true : false,
    verifyClaim: () => true, verifyProposal: () => true,
    readTargetRevision: scope => revisions.get(scope.targetId) || "r1",
    verifyReportTarget: () => true
  });
  const queue = {proposals: new Map(), reports: new Map(), labels: new Map()};

  // prayer sessions
  const sessions = new Map();
  const sessionFor = (spec) => {
    if (!sessions.has(spec.sessionId)) {
      const key = spec.prayerId.split(":")[2];
      sessions.set(spec.sessionId, {spec, key, engine: createPrayerSession({session: spec, readClock, readActor,
        readPrayerDefinition: (id, rev) => ({prayerId: id, revision: rev, status: "REVIEW_APPROVED", steps: PRAYERS[key].steps, locales: ["la", "en", "fr"]}),
        verifySession: () => true, verifyAccess: () => true,
        resolveAdmission: q => readActor() ? {status: "REVIEW_APPROVED", actorId: q.actorId, sessionId: q.sessionId, revision: q.revision, grantId: "fixture:grant:" + q.actorId.split(":")[1], expiresAt: spec.endsAt, method: "PUBLIC"} : null})});
    }
    return sessions.get(spec.sessionId);
  };
  const knownSession = id => { for (const s of fixtureSessions(Date.parse(active.now))) if (s.sessionId === id) return sessionFor(s); return sessions.get(id) || null; };

  // celebration context: real general calendar of the app, no verified local occurrences yet
  let general = null;
  // the snapshot is a classic script (const D = {...}); read its "days" object without running it
  try {
    const txt = await fetch(new URL("../calendar/home-calendar.data.js", import.meta.url)).then(r => r.text());
    const i = txt.indexOf('{"days":'); let depth = 0, j = i, inStr = false, esc = false;
    for (; j < txt.length; j++) { const ch = txt[j]; if (inStr) { if (esc) esc = false; else if (ch === "\\") esc = true; else if (ch === '"') inStr = false; continue; }
      if (ch === '"') inStr = true; else if (ch === "{") depth++; else if (ch === "}" && --depth === 0) break; }
    general = JSON.parse(txt.slice(i, j + 1));
  } catch { general = null; }
  // French day titles the way Today makes them (calendar-ordo-ui.js: ordFr · frTemporal · normFr), read from the app's own file
  let frTitle = x => x;
  try {
    const src = await fetch(new URL("../calendar/calendar-ordo-ui.js", import.meta.url)).then(r => r.text());
    const a = src.indexOf("const ordFr="), b = src.indexOf("\n", src.indexOf("const normFr="));
    const fns = new Function(src.slice(a, b) + ";return {frTemporal, normFr};")();
    frTitle = d => d.fr ? fns.normFr(d.fr) : fns.frTemporal(d.en === "Feria" ? (d.t || d.en) : d.en);
  } catch {}
  const celebration = createCelebrationContext({
    readPersonalContext: () => personal.snapshot(),
    lookupOccurrence: () => null,             // no chapel Mass schedule is verified in Ad Orientem yet
    verifyBinding: () => false,
    readGeneralOrdo: () => null, readActualMass: () => null, readChantProgramme: () => null
  });
  const intention = createPrivateIntention();

  /* ---- operations ---- */
  const known = op => Object.hasOwn(OPS, op);
  const OPS = {
    "context.snapshot": () => {
      const snap = personal.snapshot();
      const list = Object.entries(LOCAL).map(([id, c]) => {
        const b = bindingOf(id), ident = identityOf(b.venueId, b.ministryId), cls = registry.find(r => r.community_id === ident.sourceCommunityId);
        return {localCommunityId: id, placeId: c.placeId, timeZone: c.tz, chapel: chapels.chapels[c.placeId] || null, identity: ident, classification: cls?.category || null, stewardship: c.steward};
      });
      return {ok: true, code: "CONTEXT", reviewOnly: true, publishable: false, personal: snap, chapels: list};
    },
    "context.setHome": p => personal.setHome(p.localCommunityId),
    "context.clearHome": () => personal.clearHome(),
    "context.follow": p => personal.follow(p.localCommunityId),
    "context.unfollow": p => personal.unfollow(p.localCommunityId),
    "celebration.today": p => {
      const res = celebration.select({occurrenceId: `occurrence:${p.localCommunityId}:${p.date}`}, active.now);
      const day = general?.days?.[p.date] || null;
      return {ok: true, code: res.code || res.status, reviewOnly: true, publishable: false, celebration: res,
        general: day ? {date: p.date, en: day.en === "Feria" ? (day.t || day.en) : day.en, fr: frTitle(day), la: day.la, rank: day.r, colour: day.c, scope: "GENERAL_ROMAN_1962"} : null};
    },
    "notices.read": p => board.read({mode: p.communityId ? "COMMUNITY" : "PERSONAL", communityId: p.communityId || null, asOf: active.now}),
    "notices.report": p => editorial.report({reportId: `fixture:report:${p.noticeId.split(":").pop()}:${Date.parse(active.now)}`, communityId: p.communityId, targetType: p.targetType, targetId: p.targetId, category: p.category}),
    "editorial.queue": p => {
      const cid = p.communityId;
      const a = editorial.auditFor(cid);
      if (!a.ok) return a;
      return {ok: true, code: "EDITORIAL_QUEUE", reviewOnly: true, publishable: false,
        proposals: [...queue.proposals.values()].filter(x => x.communityId === cid), reports: [...queue.reports.values()].filter(x => x.communityId === cid),
        labels: Object.fromEntries(queue.labels), auditEntries: a.entries.length};
    },
    "editorial.reviewProposal": p => { const r = editorial.reviewProposal(p); if (r.ok) queue.proposals.set(r.proposal.proposalId, r.proposal); return r; },
    "editorial.qualify": p => { const r = editorial.qualifyPublication(p); if (r.ok) queue.proposals.set(r.proposal.proposalId, r.proposal); return r; },
    "editorial.moderate": p => { const r = editorial.moderate(p); if (r.ok) { const x = queue.reports.get(p.reportId); queue.reports.set(p.reportId, {...x, state: p.decision === "HOLD" ? "HELD_FOR_REVIEW" : "DISMISSED"}); } return r; },
    "editorial.release": p => { const r = editorial.releaseHold(p.reportId); if (r.ok) { const x = queue.reports.get(p.reportId); queue.reports.set(p.reportId, {...x, state: "RESOLVED"}); } return r; },
    "events.discover": p => participation.discover({communityIds: p.communityIds, from: active.now, to: iso(Date.parse(active.now) + 60 * DAY), asOf: active.now}),
    "events.detail": p => { const e = events.find(x => x.eventId === p.eventId); return {ok: !!e, code: e ? "EVENT" : "EVENT_UNAVAILABLE", reviewOnly: true, publishable: false, event: e ? {eventId: e.eventId, capacity: e.registrationMode === "PRIVATE_RSVP" ? e.capacity : null, registrationClosesAt: e.registrationClosesAt || null} : null}; },
    "events.rsvp": p => participation.rsvp({eventId: p.eventId, revision: p.revision, consent: p.consent === true, asOf: active.now}),
    "events.withdraw": p => participation.withdraw(p.eventId),
    "events.myRegistration": p => participation.myRegistration({eventId: p.eventId, asOf: active.now}),
    "events.save": p => participation.save({eventId: p.eventId, revision: p.revision, asOf: active.now}),
    "events.unsave": p => participation.unsave(p.eventId),
    "events.saved": () => participation.savedEvents(active.now),
    "prayer.list": p => {
      const rows = [];
      for (const spec of fixtureSessions(Date.parse(active.now))) {
        if (p.communityIds && !p.communityIds.includes(spec.communityId)) continue;
        const s = sessionFor(spec), sum = s.engine.publicSummary();
        if (!sum.ok) continue;
        const mine = active.actor ? s.engine.snapshot() : null;
        rows.push({...sum, prayer: s.key, route: PRAYERS[s.key].route, capacity: spec.capacity, joined: !!mine?.ok, phase: mine?.ok ? mine.state.phase : null});
      }
      rows.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
      return {ok: true, code: "PRAYER_SESSIONS", reviewOnly: true, publishable: false, sessions: rows};
    },
    "prayer.join": p => { const s = knownSession(p.sessionId); return s ? s.engine.join({locale: p.locale, consent: p.consent === true, inviteCode: null, prayerRevision: s.spec.prayerRevision}) : {ok: false, code: "SESSION_UNAVAILABLE", reviewOnly: true, publishable: false}; },
    "prayer.leave": p => { const s = knownSession(p.sessionId); return s ? s.engine.leave() : {ok: false, code: "SESSION_UNAVAILABLE", reviewOnly: true, publishable: false}; },
    "prayer.snapshot": p => { const s = knownSession(p.sessionId); return s ? s.engine.snapshot() : {ok: false, code: "SESSION_UNAVAILABLE", reviewOnly: true, publishable: false}; },
    "intention.select": p => ({ok: intention.select(p.category), code: "PRIVATE_INTENTION", reviewOnly: true, publishable: false, intention: intention.snapshot()}),
    "intention.read": () => ({ok: true, code: "PRIVATE_INTENTION", reviewOnly: true, publishable: false, intention: intention.snapshot()})
  };
  const MUTATING = new Set(["context.setHome", "context.clearHome", "context.follow", "context.unfollow", "notices.report", "editorial.reviewProposal", "editorial.qualify", "editorial.moderate", "editorial.release",
    "events.rsvp", "events.withdraw", "events.save", "events.unsave", "prayer.join", "prayer.leave", "intention.select"]);

  function run(op, payload, actor, at) {
    active = {actor: actor ? ACTORS[actor] || null : null, now: at};
    try {
      const r = OPS[op](payload || {});
      if (r?.reviewOnly !== true || r.publishable !== false) throw Error("REVIEW_BOUNDARY_VIOLATION");
      return r;
    } finally { active = {actor: null, now: iso(Date.now())}; }
  }

  /* seeds: one verified editor claim, three proposals, one report, one other RSVP for the pilgrimage */
  let t = T0;
  const seed = (op, actor, fn) => { active = {actor: ACTORS[actor], now: iso(t += 1000)}; try { return fn(); } finally { active = {actor: null, now: iso(Date.now())}; } };
  const B = "fixture:local:baltimore";
  seed("claim", "editor", () => editorial.submitClaim({claimId: "fixture:claim:baltimore", communityId: B, evidenceIds: ["fixture:evidence:appointment-letter"]}));
  seed("claim-review", "steward", () => editorial.reviewClaim({claimId: "fixture:claim:baltimore", decision: "VERIFY"}));
  const propose = (slug, targetType, targetId, label) => {
    const r = seed("proposal", "editor", () => editorial.submitProposal({proposalId: `fixture:proposal:${slug}`, claimId: "fixture:claim:baltimore", communityId: B, targetType, targetId, baseRevision: "r1", candidateRevision: "r2", evidenceIds: ["fixture:evidence:" + slug]}));
    if (r.ok) { queue.proposals.set(r.proposal.proposalId, r.proposal); queue.labels.set(r.proposal.proposalId, label); }
  };
  propose("catechesis-time", "EVENT", "fixture:event:catechesis", "CATECHESIS");
  propose("holy-hour-programme", "PRAYER_PROGRAMME", "fixture:prayer-programme:baltimore:holy-hour", "HOLY_HOUR");
  propose("schola-programme", "CHANT_PROGRAMME", "fixture:chant:baltimore:advent", "SCHOLA");
  const rep = seed("report", "neighbour", () => editorial.report({reportId: "fixture:report:procession-time", communityId: B, targetType: "EVENT", targetId: "fixture:event:procession", category: "TIME_INCORRECT"}));
  if (rep.ok) { queue.reports.set(rep.report.reportId, rep.report); queue.labels.set(rep.report.reportId, "PROCESSION"); }
  seed("rsvp", "neighbour", () => participation.rsvp({eventId: "fixture:event:pilgrimage", revision: "r1", consent: true, asOf: iso(t)}));

  // replay this device's own log (only entries whose clock is still increasing)
  for (const e of store.log) { if (!known(e.op)) continue; try { const r = run(e.op, e.payload, e.actor, e.at); if (e.op === "notices.report" && r.ok) { queue.reports.set(r.report.reportId, r.report); queue.labels.set(r.report.reportId, e.label || null); } } catch {} }

  const save = () => writeStore(store);
  return {
    mode: "fixture", anchor,
    get actor() { return store.actor; },
    setActor(a) { if (a === "member" || a === "steward") { store.actor = a; save(); } },
    get consent() { return store.consent === true; },
    setConsent(v) { store.consent = v === true; save(); },
    get declined() { return new Set(store.declined || []); },
    setDeclined(id, on) { const s = new Set(store.declined || []); on ? s.add(id) : s.delete(id); store.declined = [...s]; save(); },
    async dispatch(op, payload = {}, meta = {}) {
      if (!known(op)) return {ok: false, code: "UNSUPPORTED_OPERATION", reviewOnly: true, publishable: false};
      const at = iso(Math.max(Date.now(), store.log.length ? Date.parse(store.log[store.log.length - 1].at) + 1 : 0));
      const actor = op.startsWith("context.") || op === "intention.select" || op === "intention.read" ? null : store.actor;
      let r;
      try { r = run(op, payload, actor, at); } catch { return {ok: false, code: "REVIEW_SERVICE_UNAVAILABLE", reviewOnly: true, publishable: false}; }
      if (op === "notices.report" && r.ok) { queue.reports.set(r.report.reportId, r.report); queue.labels.set(r.report.reportId, meta.label || null); }
      if (MUTATING.has(op) && r.ok) { store.log.push({op, payload, actor, at, label: meta.label || undefined}); if (store.log.length > 400) store.log = store.log.slice(-400); save(); }
      return r;
    }
  };
}

/* ---------- remote transport (production hook; the hosted service is not built yet) ---------- */
function createRemote(base) {
  let actor = "member", consent = false;
  return {
    mode: "remote", anchor: null,
    get actor() { return actor; }, setActor(a) { actor = a; },
    get consent() { return consent; }, setConsent(v) { consent = v === true; },
    get declined() { return new Set(); }, setDeclined() {},
    async dispatch(operation, payload = {}) {
      try {
        const r = await fetch(base.replace(/\/$/, "") + "/v1/dispatch", {method: "POST", credentials: "include", headers: {"Content-Type": "application/json", "X-AO-Community": "1"}, body: JSON.stringify({operation, payload})});
        if (!r.ok) return {ok: false, code: "COMMUNITY_SERVICE_" + r.status, reviewOnly: true, publishable: false};
        return await r.json();
      } catch { return {ok: false, code: "COMMUNITY_SERVICE_UNREACHABLE", reviewOnly: true, publishable: false}; }
    }
  };
}

let svc = null;
export async function openCommunityService() {
  if (!svc) svc = COMMUNITY_API_BASE ? Promise.resolve(createRemote(COMMUNITY_API_BASE)) : createFixture();
  return svc;
}
export const PRAYER_ROUTES = Object.fromEntries(Object.entries(PRAYERS).map(([k, v]) => [k, v.route]));
