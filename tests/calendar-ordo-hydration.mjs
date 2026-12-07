import assert from "node:assert/strict";

function makeElement(tagName = "div") {
  const listeners = new Map();
  const children = [];
  const classSet = new Set();
  const el = {
    tagName: String(tagName).toUpperCase(),
    id: "",
    className: "",
    innerHTML: "",
    textContent: "",
    hidden: false,
    open: false,
    isConnected: false,
    parentElement: null,
    dataset: {},
    attributes: new Map(),
    style: { setProperty() {}, removeProperty() {} },
    classList: {
      add(...names) { names.forEach((n) => classSet.add(n)); },
      remove(...names) { names.forEach((n) => classSet.delete(n)); },
      toggle(name, force) {
        if (force === undefined) {
          if (classSet.has(name)) { classSet.delete(name); return false; }
          classSet.add(name); return true;
        }
        if (force) classSet.add(name); else classSet.delete(name);
        return Boolean(force);
      },
      contains(name) { return classSet.has(name); },
    },
    setAttribute(name, value) { this.attributes.set(name, String(value)); },
    getAttribute(name) { return this.attributes.get(name) ?? null; },
    removeAttribute(name) { this.attributes.delete(name); },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    append(...nodes) {
      for (const n of nodes) {
        if (typeof n === "object" && n) {
          n.parentElement = el;
          n.isConnected = el.isConnected;
          children.push(n);
        }
      }
    },
    appendChild(n) { el.append(n); return n; },
    remove() { el.isConnected = false; },
    scrollTo() {},
    closest() { return null; },
    querySelector(selector) {
      if (selector === "[data-cal-body]") return bodyHolder;
      if (selector === "[data-cal-month-status]") return statusEl;
      const ordoMatch = /^\[data-cal-ordo-date="([^"]+)"\]$/.exec(selector);
      if (ordoMatch) return ordoRows.get(ordoMatch[1]) ?? null;
      return null;
    },
    querySelectorAll() { return []; },
  };
  return el;
}

const bodyHolder = makeElement("main");
const statusEl = makeElement("p");
const ordoRows = new Map();
const rootContainer = makeElement("div");
rootContainer.isConnected = true;

let calendarRootEl = null;
globalThis.window = globalThis;
globalThis.requestAnimationFrame = () => 0;
globalThis.cancelAnimationFrame = () => {};
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => "" });
globalThis.document = {
  readyState: "complete",
  activeElement: rootContainer,
  documentElement: makeElement("html"),
  body: rootContainer,
  head: makeElement("head"),
  createElement(tag) {
    const created = makeElement(tag);
    if (tag === "section") {
      Object.defineProperty(created, "id", {
        get() { return this._id || ""; },
        set(v) {
          this._id = v;
          if (v === "ao-calendar-modular-root") calendarRootEl = created;
        },
        configurable: true,
      });
    }
    return created;
  },
  getElementById(id) {
    if (id === "ao-calendar-modular-root") return calendarRootEl?.isConnected ? calendarRootEl : null;
    return null;
  },
  querySelector() { return null; },
  querySelectorAll() { return []; },
  addEventListener() {},
};

const resolvedOrder = [];
let resolverEnabled = false;
globalThis.AO_RUNTIME_V8 = {
  resolver: {
    resolveDay: null,
  },
  store: {
    getState: () => ({
      language: "en",
      selectedDate: "2026-10-15",
      resolving: false,
      resolution: {
        date: "2026-10-15",
        status: "ready",
        day: { main: { id: "sancti:10-15:3:w", title: "St. Teresa", rank: 3, color: "White" }, commemorations: [] },
        proper: { status: "ready", data: { name: "St. Teresa", rank: "III class", sourcePath: "Sancti/10-15" } },
      },
    }),
    subscribe: () => () => {},
    dispatch() {},
  },
  controller: { home: null },
};

const { installCalendarBrowserOwner } = await import("../src/calendar/calendar-runtime.js");
const api = installCalendarBrowserOwner(globalThis);
const weekCacheApi = globalThis.AO_CALENDAR_WEEK_CACHE_V4345;
assert.ok(api && weekCacheApi, "Calendar owner and week cache API should install");

// 1) Transient missing resolver must NOT permanently poison weekCache.
globalThis.AO_RUNTIME_V8.resolver.resolveDay = undefined;
const probeDates = ["2026-10-21", "2026-10-22", "2026-10-23", "2026-10-24", "2026-10-25", "2026-10-26", "2026-10-27"];
const uncachedBefore = await api.prepareMonth("2026-10", { concurrency: 6 });
assert.equal(uncachedBefore.length, 0);
const retryAttempt = await weekCacheApi.retryDate("2026-10-21");
assert.equal(retryAttempt?.status, "failed");
for (const d of probeDates) {
  assert.equal(weekCacheApi.get(d), null, `${d} must not cache transient Resolver unavailable failure`);
}

// 2) Attach resolver, create Ordo DOM entries (without grid cells), and verify
// in-month dates resolve BEFORE outside-month dates and hydrate Ordo rows directly.
for (const d of probeDates) {
  const row = makeElement("details");
  row.dataset.calOrdoDate = d;
  row.dataset.ready = "0";
  row.querySelector = () => null;
  let html = "";
  Object.defineProperty(row, "outerHTML", {
    get() { return html; },
    set(v) {
      html = String(v);
      const next = makeElement("details");
      next.dataset.ready = /data-ready="1"/.test(html) ? "1" : "0";
      next.querySelector = () => null;
      ordoRows.set(d, next);
    },
    configurable: true,
  });
  ordoRows.set(d, row);
}

resolverEnabled = true;
globalThis.AO_RUNTIME_V8.resolver.resolveDay = async (date) => {
  if (!resolverEnabled) throw new Error("Disabled");
  resolvedOrder.push(date);
  return {
    status: "ready",
    date,
    day: { main: { id: "tempora:Pent21-0:2:g", title: `Day ${date}`, rank: 2, color: "Green" }, commemorations: [] },
    proper: { status: "ready", data: { name: `Day ${date}`, rank: "II class", sourcePath: "Tempora/Pent21-0" } },
    colourPlan: { primary: "Green" },
  };
};

api.openEmbedded(rootContainer, { view: "picker" });
assert.ok(api.setView("picker"));

await api.prepareMonth("2026-10", { concurrency: 6 });
assert.equal(api.monthReady("2026-10"), true, "October 2026 grid should be ready");

// All in-month October dates among the newly resolved dates must precede outside-month padding dates.
const outsideStartIndex = resolvedOrder.findIndex((d) => !d.startsWith("2026-10-"));
assert.ok(outsideStartIndex > 0, "Expected in-month dates before outside-month padding dates");
const afterOutside = resolvedOrder.slice(outsideStartIndex);
assert.equal(
  afterOutside.some((d) => d.startsWith("2026-10-")),
  false,
  "No in-month 2026-10-* date should be delayed behind leading/trailing padding dates"
);

// Ordo rows for Oct 21-27 must all have data-ready="1" even when grid cells are absent.
for (const d of probeDates) {
  assert.equal(ordoRows.get(d)?.dataset?.ready, "1", `Ordo row ${d} did not hydrate to data-ready="1"`);
}

console.log("PASS calendar-ordo-hydration (#2620): in-month priority, non-poisoned cache, Ordo cell hydration.");
process.exit(0);
