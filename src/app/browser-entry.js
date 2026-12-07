import "./source-transport-compat.js";
import "./offline-boot.js";
import "./release-identity.js";
import { installAppDesignSystem } from "./design-system.js";
import { installTodayCalendarMassKit } from "./tcm-ui-kit.js";
import { installAppLiturgicalTheme } from "./liturgical-theme.js";
import { installDocumentLanguage } from "./document-language.js";
import { createScrollTapGuard } from "./scroll-tap-guard.js";
import { installDateFormat } from "./date-format.js";
import "./cinematic-runtime.js";
import "./loading-director.js";
import { canonicalAssetIdForSurface, resolveCanonicalAssetUrl } from "../assets/asset-registry.js";
import "../home/browser-entry.js";
import "../pray/browser-entry.js";
import "../scripture/browser-entry.js";
import { installContextualStudyBridge } from "./contextual-study.js";
import "../learn/browser-entry.js";
import "../settings/browser-entry.js";
import { installLiveSessionGuards } from "./live-session-guards.js";
import { createAppNativeBackBridge } from "./native-back.js";
import { createPresentationFxBridge } from "./presentation-fx.js";
import { installNonMassConvergence } from "./nonmass-convergence.js";
import "../calendar/browser-entry.js";
import {
  APP_RIBBON_SURFACES,
  NON_MASS_DONOR_CONTRACT,
  createAppHostAdapter,
  createAppShellController,
  normalizeAppSurface,
  surfaceForCoreRoute,
} from "./index.js";

export const VERSION = "final-app-shell-owner-v3";
installAppDesignSystem(globalThis);
installTodayCalendarMassKit(globalThis);
installDateFormat(globalThis);
installContextualStudyBridge(globalThis);

function ready(win) {
  return Boolean(
    win?.AO_RUNTIME_V8?.store &&
    typeof win?.AO_NAV_V362?.home === "function" &&
    typeof win?.AO_V37_SHELL?.openDomain === "function"
  );
}

function initialSurface(win, host) {
  try {
    const ribbon = normalizeAppSurface(win?.AO_GLOBAL_RIBBON_V4323?.getActive?.());
    if (ribbon) return ribbon;
  } catch {}
  return surfaceForCoreRoute(host.currentCoreRoute?.(), "home");
}

function installVisibleRibbonOwner(win, controller, state, presentationFx = null) {
  const doc = win?.document;
  if (!doc?.getElementById || !controller) return () => {};

  let nav = null;
  let observer = null;
  let releaseObserver = null;
  let disposed = false;
  let boundRibbon = null;
  let observedRibbon = null;
  const cleanups = [];
  // Shell buttons are particularly sensitive because a stray tap leaves
  // Explore or a LIVE Mass. Do not interpret a swipe as navigation.
  const scrollGuard=createScrollTapGuard(doc,{
    trackAnywhere:true,
    contains:target=>Boolean(doc.getElementById("ao-global-ribbon")?.contains?.(target)),
  });
  cleanups.push(()=>scrollGuard.dispose());

  const isolatedNonMass=new Set(["calendar","pray","learn","settings","find","apostolate"]);

  function ensureSurfaceIsolationStyle(){
    if(doc.getElementById?.("ao-app-surface-isolation"))return;
    const style=doc.createElement?.("style");
    if(!style)return;
    style.id="ao-app-surface-isolation";
    style.textContent='html[data-ao-home-suppressed="true"] .homeScreen{display:none!important}'+
      '#ao-global-ribbon .aoGlobalRibbonInner{grid-template-columns:repeat(4,minmax(0,1fr))!important}'+
      '#ao-global-ribbon [data-ao-app-secondary="calendar"],#ao-global-ribbon [data-ao-app-secondary="mass"]{display:none!important}'+
      '.aoHomeCalendarAccess{display:flex;justify-content:flex-end;margin:4px 0 0}'+
      '.aoHomeCalendarAction{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:7px 11px;border:1px solid var(--ao-rule,rgba(201,173,120,.25));border-radius:var(--ao-control-radius,11px);background:var(--ao-surface-1,#101821);color:var(--ao-text-primary,#e9e4d9);font:500 13px/1.35 var(--ao-font-ui,system-ui,sans-serif)}'+
      '.aoHomeCalendarAction .aoHomeAssetIcon{width:19px;height:19px;display:inline-block;color:var(--liturgical,#c9ad78)}'+
      '.aoHomeCalendarAction:focus-visible{outline:2px solid var(--liturgical,#c9ad78);outline-offset:2px}';
    (doc.head??doc.documentElement)?.append?.(style);
  }

  function enforceReleaseAuthority(){
    const html=doc.documentElement;
    if(!html?.dataset)return false;
    const release=NON_MASS_DONOR_CONTRACT.release;
    if(html.dataset.aoRelease!==release)html.dataset.aoRelease=release;
    if(html.dataset.aoReleaseAuthority!=="AO_APP_SHELL_V1")html.dataset.aoReleaseAuthority="AO_APP_SHELL_V1";
    return true;
  }

  function watchReleaseAuthority(){
    if(releaseObserver||typeof win?.MutationObserver!=="function"||!doc.documentElement){
      enforceReleaseAuthority();
      return releaseObserver;
    }
    releaseObserver=new win.MutationObserver(()=>enforceReleaseAuthority());
    releaseObserver.observe(doc.documentElement,{
      attributes:true,
      attributeFilter:["data-ao-release","data-ao-release-authority"],
    });
    enforceReleaseAuthority();
    return releaseObserver;
  }

  function syncHomeIsolation(active){
    ensureSurfaceIsolationStyle();
    const suppressed=isolatedNonMass.has(active);
    const home=doc.querySelector?.(".homeScreen")??null;
    if(suppressed&&home?.contains?.(doc.activeElement)){
      try{doc.activeElement?.blur?.();}catch{}
    }
    if(doc.documentElement?.dataset){
      doc.documentElement.dataset.aoHomeSuppressed=suppressed?"true":"false";
      doc.documentElement.dataset.aoRelease=NON_MASS_DONOR_CONTRACT.release;
      doc.documentElement.dataset.aoReleaseAuthority="AO_APP_SHELL_V1";
    }
  }


  function paintActive() {
    if (!nav?.querySelectorAll) return;
    const active = controller.getActive?.();
    syncHomeIsolation(active);
    for (const button of nav.querySelectorAll("[data-ao-app-surface]")) {
      const current = button.dataset?.aoAppSurface === active || ((active === "calendar" || active === "mass") && button.dataset?.aoAppSurface === "home");
      button.classList?.toggle?.("active", current);
      button.setAttribute?.("aria-current", current ? "page" : "false");
    }
  }

  function applyCanonicalRibbonIcon(button,assetId){
    const url=resolveCanonicalAssetUrl(assetId);
    if(!url||!button)return false;
    let icon=button.querySelector?.(".aoGlobalRibbonIcon")??null;
    if(
      icon?.dataset?.aoAssetId===assetId &&
      icon?.dataset?.aoAssetRenderer==="mask"
    )return true;
    if(!icon){
      icon=doc.createElement?.("span")??null;
      if(!icon)return false;
      button.insertBefore?.(icon,button.firstChild??null);
    }
    icon.className="aoGlobalRibbonIcon aoCanonicalRibbonIcon";
    icon.dataset.aoAssetId=assetId;
    icon.dataset.aoAssetRenderer="mask";
    icon.setAttribute?.("aria-hidden","true");
    if(typeof icon.replaceChildren==="function")icon.replaceChildren();
    else icon.innerHTML="";
    icon.style.background="currentColor";
    icon.style.webkitMask=`url("${url}") center / contain no-repeat`;
    icon.style.mask=`url("${url}") center / contain no-repeat`;
    return true;
  }

  function forceCanonicalSurfaceLabel(button,surface){
    if(!button)return false;
    if(surface==="home"){
      // Keep the internal home route stable, but present it as Today.
      const todayLabel=win?.AO_RUNTIME_V8?.store?.getState?.()?.language==="fr"?"Aujourd’hui":"Today";
      button.setAttribute?.("aria-label",todayLabel);
      const all=button.querySelectorAll?.("[data-ao-ribbon-label],.aoGlobalRibbonLabel,.aoRibbonLabel,.label,span,strong,small")??[];
      const old=/^\s*(?:Home|Accueil|Today|Aujourd.hui)\s*$/i;
      for(const el of all){
        if(el?.querySelector?.("[data-ao-asset-id],.aoGlobalRibbonIcon"))continue;
        if(old.test(el.textContent??"")){if(el.textContent!==todayLabel)el.textContent=todayLabel;return true;}
      }
      for(const el of button.childNodes??[]){
        if(el.nodeType===3&&old.test(el.textContent??"")){if(el.textContent!==todayLabel)el.textContent=todayLabel;return true;}
      }
      return false;
    }
    if(surface==="find"){
      button.setAttribute?.("aria-label","Explore");
      const candidates=button.querySelectorAll?.("[data-ao-ribbon-label],.aoGlobalRibbonLabel,.aoRibbonLabel,.label,span,strong,small")??[];
      const legacy=/^\s*(?:Settings|Réglages|Explore|Explorer)\s*$/i;
      for(const node of candidates){
        if(node?.querySelector?.("[data-ao-asset-id],.aoGlobalRibbonIcon"))continue;
        if(legacy.test(node?.textContent??"")){
          if(node.textContent!=="Explore")node.textContent="Explore";
          return true;
        }
      }
      for(const node of button.childNodes??[]){
        if(node?.nodeType===3&&legacy.test(node.textContent??"")){
          if(node.textContent!=="Explore")node.textContent="Explore";
          return true;
        }
      }
      return false;
    }
    if(surface!=="learn")return false;
    button.setAttribute?.("aria-label","Formation");
    const legacyLabel=/^\s*(?:Learn(?:\s*\/\s*Apprendre)?|Apprendre)\s*$/i;
    const preferred=button.querySelectorAll?.("[data-ao-ribbon-label],.aoGlobalRibbonLabel,.aoRibbonLabel,.label")??[];
    for(const node of preferred){
      if(legacyLabel.test(node?.textContent??"")){
        node.textContent="Formation";
        return true;
      }
    }
    for(const node of button.childNodes??[]){
      if(node?.nodeType===3&&legacyLabel.test(node.textContent??"")){
        node.textContent="Formation";
        return true;
      }
    }
    const descendants=button.querySelectorAll?.("span,strong,small")??[];
    for(const node of descendants){
      if(node?.querySelector?.("[data-ao-asset-id],.aoGlobalRibbonIcon"))continue;
      if(legacyLabel.test(node?.textContent??"")){
        node.textContent="Formation";
        return true;
      }
    }
    return false;
  }

  function bindRibbonClick() {
    if (boundRibbon === nav) return;
    // A donor rebuild can replace the ribbon element without replacing the
    // app-shell controller. Never retain a listener on the detached element.
    boundRibbon?.removeEventListener?.("click", onRibbonClick);
    boundRibbon = null;
    if (!nav?.addEventListener) return;
    nav.addEventListener("click", onRibbonClick);
    boundRibbon = nav;
  }

  function watchRibbonChanges() {
    if (!nav || typeof win?.MutationObserver !== "function" || observedRibbon === nav) return;
    if (!observer) observer = new win.MutationObserver(() => adopt());
    else observer.disconnect();
    observer.observe(nav, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-ao-ribbon"],
    });
    observedRibbon = nav;
  }

  function adopt() {
    if (disposed) return false;
    nav = doc.getElementById("ao-global-ribbon");
    if (!nav?.querySelectorAll) {
      state.visibleOwner = false;
      if (doc.documentElement?.dataset) doc.documentElement.dataset.aoAppShellOwner = "partial";
      return false;
    }
    bindRibbonClick();
    watchRibbonChanges();

    nav.dataset.aoOwner = "AO_APP_SHELL_V1";
    nav.dataset.aoVisibleShell = "modular";

    let adopted = 0;
    for (const button of nav.querySelectorAll("[data-ao-ribbon], [data-ao-app-surface]")) {
      const rawSurface = normalizeAppSurface(
        button.dataset?.aoAppSurface ?? button.dataset?.aoRibbon
      );
      // The donor's sixth permanent slot was Settings. The modern shell
      // deliberately reuses that physical slot for Explore; Settings remains
      // available as a utility overlay from Home and contextual controls.
      const surface = rawSurface==="settings" ? "find" : rawSurface;
      if(surface==="calendar" || surface==="mass"){
        // Calendar and Mass stay fully routable from Today and their contextual
        // entrances. Only their redundant permanent slots are retired.
        button.dataset.aoAppSecondary=surface;
        button.hidden=true;
        button.removeAttribute?.("data-ao-app-surface");
        button.removeAttribute?.("data-ao-ribbon");
        button.setAttribute?.("aria-hidden","true");
        continue;
      }
      if (!surface || !APP_RIBBON_SURFACES.includes(surface)) continue;
      button.dataset.aoAppSurface = surface;
      const assetId=canonicalAssetIdForSurface(surface);
      if(assetId){
        button.dataset.aoAssetId=assetId;
        applyCanonicalRibbonIcon(button,assetId);
      }
      forceCanonicalSurfaceLabel(button,surface);
      button.removeAttribute?.("data-ao-ribbon");
      adopted += 1;
    }

    state.visibleOwner = adopted === APP_RIBBON_SURFACES.length;
    if (doc.documentElement?.dataset) {
      doc.documentElement.dataset.aoAppShellOwner = state.visibleOwner
        ? "AO_APP_SHELL_V1"
        : "partial";
    }
    paintActive();
    return state.visibleOwner;
  }

  function onRibbonClick(event) {
    const button = event.target?.closest?.("[data-ao-app-surface]");
    if (!button || !nav?.contains?.(button)) return;
    const surface = normalizeAppSurface(button.dataset?.aoAppSurface);
    if (!surface) return;
    event.preventDefault?.();
    event.stopPropagation?.();
    void (presentationFx?.navigate?.(surface, () => controller.go(surface)) ?? controller.go(surface));
  }

  function reconcileRibbonOnClick(event) {
    // A replaced ribbon is no longer observed by the old MutationObserver.
    // Capture before bubbling so its very first button click works.
    const button = event.target?.closest?.("[data-ao-app-surface], [data-ao-ribbon]");
    const current = doc.getElementById("ao-global-ribbon");
    if (button && current?.contains?.(button)) adopt();
  }

  function syncExternalNavigation(event) {
    const domain = event.target?.closest?.("[data-v37-domain]");
    if (domain) {
      controller.setActive?.(
        domain.dataset?.v37Domain === "today" ? "home" : domain.dataset?.v37Domain
      );
      return;
    }
    const module = event.target?.closest?.("[data-v37-open]");
    if (module?.dataset?.v37Open === "today.calendar") {
      controller.setActive?.("calendar");
      return;
    }
    if (module?.dataset?.v37Open === "utility.settings") {
      controller.setActive?.("settings");
      return;
    }
    if (event.target?.closest?.("[data-app-home]")) controller.setActive?.("home");
  }

  adopt();

  const unsubscribe = controller.subscribe?.(() => {
    adopt();
    paintActive();
  });
  if (typeof unsubscribe === "function") cleanups.push(unsubscribe);
  let ribbonLanguage=win?.AO_RUNTIME_V8?.store?.getState?.()?.language??"en";
  const stopLanguage=win?.AO_RUNTIME_V8?.store?.subscribe?.(next=>{
    const language=next?.language??win?.AO_RUNTIME_V8?.store?.getState?.()?.language??"en";
    if(language===ribbonLanguage)return;
    ribbonLanguage=language;
    adopt(); // Only text labels change; the canonical route IDs are stable.
  });
  if(typeof stopLanguage==="function")cleanups.push(stopLanguage);

  doc.addEventListener?.("click", reconcileRibbonOnClick, { capture: true });
  doc.addEventListener?.("click", syncExternalNavigation, { capture: true });
  cleanups.push(() => {
    doc.removeEventListener?.("click", reconcileRibbonOnClick, { capture: true });
    doc.removeEventListener?.("click", syncExternalNavigation, { capture: true });
    boundRibbon?.removeEventListener?.("click", onRibbonClick);
    boundRibbon = null;
    observer?.disconnect?.();
  });

  watchReleaseAuthority();
  cleanups.push(() => releaseObserver?.disconnect?.());

  return () => {
    disposed = true;
    for (const cleanup of cleanups.splice(0)) {
      try { cleanup(); } catch {}
    }
  };
}

export function installAppShellBridge({
  win = globalThis,
  pollMs = 80,
  maxPolls = 625,
} = {}) {
  if (win?.AO_APP_SHELL_V1) return win.AO_APP_SHELL_V1;

  const state = {
    polls: 0,
    controller: null,
    host: null,
    blocked: false,
    visibleOwner: false,
    disposeVisibleOwner: null,
    liveSessionGuards: null,
    nativeBack: null,
    presentationFx: null,
  };

  function setDataset(value) {
    if (win?.document?.documentElement?.dataset) {
      win.document.documentElement.dataset.aoAppShellBridge = value;
    }
  }

  function tryInstall() {
    if (state.controller) return;
    state.polls += 1;
    if (!ready(win)) {
      if (state.polls < maxPolls && typeof win?.setTimeout === "function") {
        win.setTimeout(tryInstall, pollMs);
      } else {
        state.blocked = true;
        setDataset("blocked");
      }
      return;
    }

    try {
      state.host = createAppHostAdapter(win);
      state.controller = createAppShellController({
        host: state.host,
        initialSurface: initialSurface(win, state.host),
      });
      state.presentationFx?.dispose?.();
      state.presentationFx = createPresentationFxBridge({
        win,
        getActive: () => state.controller?.getActive?.() ?? null,
      });
      // Calendar-owned dark accents, preserving independent selected-Proper Mass colours.
      installAppLiturgicalTheme({ win });
      try {
        installDocumentLanguage({ win });
      } catch (error) {
        console.error("Document language sync install failed", error);
      }
      try {
        installNonMassConvergence({ win });
      } catch (error) {
        console.error("Non-Mass D3-D6 convergence install failed", error);
      }
      state.disposeVisibleOwner = installVisibleRibbonOwner(win, state.controller, state, state.presentationFx);
      state.liveSessionGuards?.dispose?.();
      state.liveSessionGuards = installLiveSessionGuards({ win });
      state.nativeBack?.dispose?.();
      state.nativeBack=createAppNativeBackBridge({win,shell:state.controller});
      if(state.controller?.getActive?.()!=="home")
        state.nativeBack.record(state.controller.getActive());
      setDataset("ready");
    } catch {
      state.blocked = true;
      setDataset("blocked");
    }
  }

  const api = Object.freeze({
    version: VERSION,
    passive: false,
    contract: NON_MASS_DONOR_CONTRACT,
    get installed() { return Boolean(state.controller); },
    get polls() { return state.polls; },
    navigate(surface,options={}) {
      if (!state.controller) {
        return Promise.resolve(Object.freeze({
          ok: false,
          surface: null,
          reason: state.blocked ? "APP_SHELL_BLOCKED" : "APP_SHELL_NOT_READY",
        }));
      }
      // Explicit Resume remains separate from ordinary Today/Calendar Mass
      // entry. Neither requires a permanent Mass ribbon button.
      return state.presentationFx?.navigate?.(surface, () => state.controller.go(surface,options)) ?? state.controller.go(surface,options);
    },
    getActive() {
      return state.controller?.getActive?.() ?? null;
    },
    getPendingTarget() {
      return state.controller?.getPendingTarget?.() ?? null;
    },
    syncSurface(surface) {
      if (!state.controller) return false;
      const normalized = normalizeAppSurface(surface);
      if (!normalized) return false;
      state.controller.setActive?.(normalized);
      return true;
    },
    status() {
      const nav = win?.document?.getElementById?.("ao-global-ribbon");
      return Object.freeze({
        installed: Boolean(state.controller),
        passive: false,
        visibleOwner: state.visibleOwner,
        ribbonOwner: nav?.dataset?.aoOwner ?? null,
        legacyRibbonButtons: nav?.querySelectorAll?.("[data-ao-ribbon]")?.length ?? null,
        modularRibbonButtons: nav?.querySelectorAll?.("[data-ao-app-surface]")?.length ?? null,
        polls: state.polls,
        blocked: state.blocked,
        active: state.controller?.getActive?.() ?? null,
        homeOwner: typeof win?.AO_NAV_V362?.home === "function",
        domainOwner: typeof win?.AO_V37_SHELL?.openDomain === "function",
        settingsOwner: win?.AO_SETTINGS_APP_V1?.status?.()?.installed === true,
        settingsOpen: win?.AO_SETTINGS_APP_V1?.status?.()?.open === true,
        prayerOwner: win?.AO_PRAY_APP_V1?.status?.()?.installed === true,
        prayerPresentationDonor: Boolean(win?.AOTraditionalPrayerBook),
        lockedPrayerTargetAvailable: Boolean(win?.AO_PRAY_V435930),
        learnOwner: win?.AO_LEARN_APP_V1?.status?.()?.installed === true,
        learnOpen: win?.AO_LEARN_APP_V1?.status?.()?.open === true,
        learnPresentationOwner: win?.AO_LEARN_APP_V1?.status?.()?.presentationOwner ?? null,
        historicalLearnDonorOpen: win?.AO_LEARN_APP_V1?.status?.()?.donorShellOpen ?? null,
        apostolateOwner: win?.AO_APOSTOLATE_APP_V1?.status?.()?.installed === true,
        apostolateHidden: win?.AO_APOSTOLATE_APP_V1?.status?.()?.hidden === true,
        apostolatePublishedCount: win?.AO_APOSTOLATE_APP_V1?.status?.()?.publishedCount ?? null,
        apostolateResearchOnlyCount: win?.AO_APOSTOLATE_APP_V1?.status?.()?.researchOnlyCount ?? null,
        apostolateReadyFamilies: win?.AO_APOSTOLATE_APP_V1?.status?.()?.readyFamilies ?? null,
        apostolateTeachFaithReady: win?.AO_APOSTOLATE_APP_V1?.status?.()?.readyFamilies?.includes?.("TF") === true,
        apostolateDevotionalOnrampsReady: win?.AO_APOSTOLATE_APP_V1?.status?.()?.readyFamilies?.includes?.("DV") === true,
        apostolateCorpusReady: win?.AO_APOSTOLATE_APP_V1?.status?.()?.publishedCount === 36 && win?.AO_APOSTOLATE_APP_V1?.status?.()?.researchOnlyCount === 0,
        apostolatePublishedSkillCount: win?.AO_APOSTOLATE_APP_V1?.status?.()?.publishedSkillCount ?? null,
        apostolateSkillsReady: win?.AO_APOSTOLATE_APP_V1?.status?.()?.skillsReady === true,
        apostolatePublishedObjectCount: win?.AO_APOSTOLATE_APP_V1?.status?.()?.publishedObjectCount ?? null,
        calendarOwner: win?.AO_CALENDAR_APP_V1?.status?.()?.installed === true,
        calendarOpen: win?.AO_CALENDAR_APP_V1?.status?.()?.open === true,
        massOwner: Boolean(win?.AO_R17_BROWSER_ENTRY),
        legacyRibbonPresent: Boolean(win?.AO_GLOBAL_RIBBON_V4323),
        liveSessionGuards: state.liveSessionGuards?.status?.() ?? null,
        nativeBack: state.nativeBack?.status?.() ?? null,
        nonMassConvergence: win?.AO_NON_MASS_D3_D6_CONVERGENCE?.status?.() ?? null,
        presentationFx: state.presentationFx?.status?.() ?? null,
      });
    },
  });

  win.AO_APP_SHELL_V1 = api;
  setDataset("installing");
  tryInstall();
  if (!state.controller && !state.blocked && win?.document?.readyState !== "complete" && typeof win?.addEventListener === "function") {
    win.addEventListener("load", () => {
      if (!state.controller && !state.blocked) tryInstall();
    }, { once: true });
  }
  return api;
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => installAppShellBridge(), { once: true });
  } else {
    installAppShellBridge();
  }
}
