/* Ad Orientem · door router (v1.0, Pillar 1).
   One typed route table for the whole app, aligned with the repo's src/app/contracts.js:
     APP_RIBBON_SURFACES = home · pray · learn · find   (the four permanent tabs)
     APP_ROUTE_SURFACES  = + mass · calendar · settings · apostolate (routable, no tab)
   Every route names its page, its surface (which tab lights), its kind, the fixed query
   it adds, whether the tab bar shows, and whether leaving needs a guard (LIVE Mass).
   The shell keeps a back stack of [route, params]; modules talk to it with AO.go/AO.back
   (assets/ao-embed.js) and may arm a leave guard with AO.guard({on, en, fr}).
   Classic script: exposes self.AODoorRouter so the shell and tools can share it. */
(function (root) {
  "use strict";
  var RIBBON = ["home", "pray", "learn", "find"];
  var SURFACES = ["home", "mass", "pray", "learn", "find", "calendar", "settings", "apostolate"];
  /** kind: root (a tab's first screen) · door (a hub that opens others) · module · reader · overlay */
  function r(page, surface, kind, q, extra) {
    var o = { page: page, surface: surface, kind: kind, q: q || {}, tabbar: kind === "root", guard: null };
    for (var k in extra || {}) o[k] = extra[k];
    return o;
  }
  var ROUTES = {
    // ---- Home / Today
    today:        r("home.html", "home", "root"),
    // ---- Pray (the walkable church is the root; the Ivory Book and readers open from it)
    pray:         r("prayers.html", "pray", "root", { mode: "church" }, { keepQuery: ["open", "family", "mode"] }),
    church:       r("prayers.html", "pray", "root", { mode: "church" }),
    book:         r("prayers.html", "pray", "reader", { mode: "book" }),
    angelus:      r("angelus.html", "pray", "reader"),                                  // Format 1 · A1
    rosary:       r("rosary.html", "pray", "reader"),                                   // Format 2 · Rosary
    chaplet:      r("chaplet.html", "pray", "reader"),                                  // Format 2 · chaplets
    litany:       r("a3.html", "pray", "reader", { doc: "litany" }),                    // Format 3 · A3
    officedead:   r("a3.html", "pray", "reader", { doc: "office" }),
    psalms:       r("a3.html", "pray", "reader", { doc: "psalms" }),
    novena:       r("prayers.html", "pray", "reader", { mode: "book", open: "item:novena:christmas" }), // Format 4
    journey:      r("journey.html", "pray", "reader"),                                  // Format 4 · multi-stage
    benediction:  r("devotions.html", "pray", "reader", { rite: "ben" }),               // Format 5 · R4
    stations:     r("devotions.html", "pray", "reader", { rite: "woc" }),
    confession:   r("devotions.html", "pray", "reader", { rite: "conf" }),
    compline1960: r("compline.html", "pray", "reader"),                                 // Format 7
    // Office · devotions · special rites (R4 rite pages)
    forty:        r("devotions.html", "pray", "reader", { rite: "fh" }),
    visit:        r("devotions.html", "pray", "reader", { rite: "vis" }),
    vespers:      r("devotions.html", "pray", "reader", { rite: "ves" }),
    compline:     r("devotions.html", "pray", "reader", { rite: "cpl" }),
    tenebrae:     r("devotions.html", "pray", "reader", { rite: "ten" }),
    candlemas:    r("devotions.html", "mass", "reader", { rite: "cand" }),
    ashes:        r("devotions.html", "mass", "reader", { rite: "ash" }),
    palms:        r("devotions.html", "mass", "reader", { rite: "palm" }),
    holythursday: r("devotions.html", "mass", "reader", { rite: "hth" }),
    goodfriday:   r("devotions.html", "mass", "reader", { rite: "gf" }),
    vigil:        r("devotions.html", "mass", "reader", { rite: "ev" }),
    corpus:       r("devotions.html", "mass", "reader", { rite: "cc" }),
    rogations:    r("devotions.html", "mass", "reader", { rite: "rog" }),
    absolution:   r("devotions.html", "mass", "reader", { rite: "req" }),
    // ---- Mass (entered from Today or the Calendar; never its own tab)
    scholalive:   r("mass.html", "mass", "reader", { mode: "live", dock: "1", scholaFocus: "1" }, { guard: "mass" }),
    mass:         r("mass.html", "mass", "reader", null, { guard: "mass" }),            // whole-Mass reader (Low · Sung · Requiem; LIVE · Missal)
    massdoor:     r("home.html", "mass", "door", { door: "1" }),                       // the Mass door for a date (?date=)
    masslive:     r("mass.html", "mass", "reader", { mode: "live" }, { guard: "mass" }),
    missal:       r("mass.html", "mass", "reader", { mode: "missal" }),
    requiem:      r("mass.html", "mass", "reader", { mode: "live", req: "1", form: "cantata" }, { guard: "mass" }),
    prepare:      r("mass-prayers.html", "mass", "reader", { kind: "prepare" }),
    thanksgiving: r("mass-prayers.html", "mass", "reader", { kind: "thanksgiving" }),
    // ---- Learn (Formation)
    formation:    r("learn.html", "learn", "root"),                                    // Formation hub · five tracks
    sacraments:   r("sacraments.html", "learn", "module"),
    study:        r("study.html", "learn", "module", { c: "catechism" }, { keepQuery: ["c", "id"] }),
    catechism:    r("study.html", "learn", "module", { c: "catechism" }),
    apologetics:  r("study.html", "learn", "module", { c: "apologetics" }),
    crisis:       r("study.html", "learn", "module", { c: "crisis" }),
    customs:      r("study.html", "learn", "module", { c: "customs" }),
    saints:       r("study.html", "learn", "module", { c: "saints" }),
    latin:        r("latin.html", "learn", "module"),
    glossary:     r("glossary.html", "learn", "module"),
    preferences:  r("settings.html", "settings", "module"),
    privacy:      r("privacy.html", "settings", "module"),                              // v1.2 privacy policy
    community:    r("community.html", "home", "module", null, { keepQuery: ["tab", "chapel"] }), // v1.3B My Chapel · Notices · Gatherings · Pray together
    catena:       r("catena.html", "learn", "module", null, { keepQuery: ["g", "c", "p"] }),           // v1.3A Fathers of the Church · Catena Aurea reader
    guides:       r("guides.html", "learn", "module", null, { keepQuery: ["guide", "q", "id"] }),      // v1.3A The Three Guides (St Pius X · Chanoine · Sacristan)
    apostolate:   r("apostolate.html", "learn", "module", null, { keepQuery: ["id", "fam"] }),         // v1.3A Formation · Track 6 Apostolate
    baptism:      r("devotions.html", "learn", "module", { rite: "bap" }),
    confirmation: r("devotions.html", "learn", "module", { rite: "cfm" }),
    communion:    r("devotions.html", "learn", "module", { rite: "com" }),
    extreme:      r("devotions.html", "learn", "module", { rite: "ext" }),
    orders:       r("devotions.html", "learn", "module", { rite: "ord" }),
    matrimony:    r("devotions.html", "learn", "module", { rite: "mat" }),
    // ---- Find (Atlas)
    atlas:        r("atlas.html", "find", "root"),
    // ---- Utility overlay (no page: the shell draws it)
    settings:     r(null, "settings", "overlay")
  };
  // The ribbon's tab ids in the prototype shell → contract surfaces.
  var TAB_OF_SURFACE = { home: "today", mass: "today", calendar: "today", pray: "pray", learn: "formation", find: "explore" };

  function url(route, p) {
    var d = ROUTES[route] || ROUTES.today, q = {}, k;
    for (k in d.q) q[k] = d.q[k];
    for (k in p || {}) if (p[k] != null) q[k] = p[k];
    // The Pray root opens the church unless the caller asked for the book or a family.
    if (route === "pray" && (q.open || q.family) && p && !p.mode) delete q.mode;
    var s = Object.keys(q).map(function (k) { return k + "=" + encodeURIComponent(q[k]); }).join("&");
    return d.page + (s ? "?" + s : "");
  }
  function surfaceOf(route) { return (ROUTES[route] || ROUTES.today).surface; }
  function tabOf(route) { return TAB_OF_SURFACE[surfaceOf(route)] || null; }
  function isRoot(route) { return (ROUTES[route] || {}).kind === "root"; }

  /** A back stack with an optional leave guard. host = {render(route,params,dir), confirm(msg, ok)} */
  function createStack(host) {
    var st = { route: "today", params: {}, stack: [], guard: null };
    function leave(fn) {
      if (!st.guard) return fn();
      var g = st.guard;
      host.confirm(g, function () { st.guard = null; fn(); });
    }
    st.go = function (route, p, push) {
      if (!ROUTES[route]) route = "today";
      if (ROUTES[route].kind === "overlay") { host.overlay(route, p || {}); return; }
      leave(function () {
        if (push !== false) st.stack.push([st.route, st.params]);
        st.route = route; st.params = p || {}; host.render(route, st.params, "r");
      });
    };
    st.back = function () {
      leave(function () {
        var b = st.stack.pop();
        if (!b) { host.bottom && host.bottom(); return; }
        st.route = b[0]; st.params = b[1]; host.render(b[0], b[1], "l");
      });
    };
    st.reset = function (route, p, dir) {
      leave(function () { st.stack = []; st.route = route; st.params = p || {}; host.render(route, st.params, dir || "fade"); });
    };
    st.replace = function (route, p, dir) { st.route = route; st.params = p || {}; host.render(route, st.params, dir || "fade"); };
    st.setGuard = function (g) { st.guard = g && g.on ? g : null; };
    return st;
  }

  // Civil date, independent of the available liturgical data and UTC.
  function localDate(d) { d = d || new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
  root.AODoorRouter = {
    SCHEMA: "AO_DOOR_ROUTER_V1",
    contract: { ribbon: RIBBON, surfaces: SURFACES, source: "src/app/contracts.js APP_RIBBON_SURFACES / APP_ROUTE_SURFACES" },
    ROUTES: ROUTES, localDate: localDate, url: url, surfaceOf: surfaceOf, tabOf: tabOf, isRoot: isRoot, createStack: createStack
  };
})(typeof self !== "undefined" ? self : globalThis);
