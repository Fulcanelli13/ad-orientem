// Final browser bridge for the modular Mass engine.
// The host still owns calendar/celebration preflight and Proper resolution.
// The native reader owns the production Mass surface. Legacy is explicit rollback only.

import { installAppShellBridge } from "../app/browser-entry.js";
import { persistedMassIsResumable } from "./persisted-mass-validity.js";
import { createMassEntryController } from "./app-shell-bootstrap.js";
import { mountRogationPreflight } from "./rogation-preflight.js";
import { mountFullMassPreflight } from "./full-mass-preflight.js";
import {experiencePrayerDepth} from "./full-mass-folio-options.js";
import { mountObservedMassSourceSelector } from "./observed-mass-selector.js";
import { mountObservedLocalOrationsPreflight } from "./observed-local-orations-preflight.js";
import { projectObservedLocalOrations } from "./1962-observed-local-orations.js";
import "./observed-mass-styles.js";
import { specialMassPresentation,renderSpecialMassContext } from "./full-mass-special-presentation.js";
import { mountSpecialMassStage } from "./reader-special-stage.js";
import "./reader-special-stage-styles.js";
import { mountSourceOwnedMassCatalogue } from "./full-mass-catalogue.js";
import "./full-mass-preflight-styles.js";
import "./observed-local-orations-styles.js";
import { readBrowserReaderUiMode } from "./reader-gate.js";
import { mountNativeReaderPreview } from "./reader-native-preview.js";
import {mountLiveHandoffBand} from "./reader-live-handoff-band.js";
import { createHostIconResolver, auditHostIconBank } from "./reader-icons.js";
import { R17_FROZEN_ACTIVE_ICON_ASSETS } from "./reader-icon-bank.js";
import { R17_REVIEWED_POSTURE_ASSETS } from "./reader-reviewed-posture-assets.js";
import { R17_FINAL_APPROVED_MASS_ASSETS } from "./reader-final-approved-assets.js";
import { CANONICAL_ICON_ASSETS } from "./reader-canonical-icons.js";
import { USER_SUPPLIED_MASS_GESTURE_ASSETS_20261112 } from "./reader-user-supplied-gesture-art-20261112.js";
import { installShellFocusVisibilityGuard } from "../app/shell-focus-visibility.js";
import { recoverReaderProperOmissions } from "./reader-proper-runtime-recovery.js";
import { installPentecostSunday1960PrefaceSource } from "./1962-pentecost-sunday-prefatio1960-source.js";
import {select1962CommemorationsForMassForm} from "./1962-commemoration-form-source.js";
import {isExplicitIcrspNovemberLowMassSelection} from "./icrsp-first-friday-entry.js";
import {projectIcrspNovemberProPapaOrations} from "./icrsp-nov06-pro-papa-orations.js";
import {isExplicitIcrspNov08SundaySelection,projectIcrspNov08SundayProPapaOrations}
  from "./icrsp-nov08-sunday-pro-papa.js";
import {verify1962Nov09TheodoreSource}
  from "./1962-nov09-theodore-commemoration.js";
import {requireMassOrdoCompleteness} from "./ordo-mass-completeness.js";
import {resolve1962AllSoulsSuccession} from "./1962-all-souls-consecutive-rites.js";
import {allSouls1962RequiemOverlay,is1962AllSoulsCalendarMass,
  resolve1962AllSoulsAdditionalProper} from "./1962-all-souls-source.js";
import {selectedPreflightStudyProper} from "./preflight-study-proper.js";
import {massScriptureContextForCard} from "./scripture-reading-context.js";
import {nativeRiteScriptureContext} from "./scripture-native-rite-context.js";
import {extendedLessonScriptureContext} from "./scripture-extended-lesson-context.js";

export const VERSION = "final-browser-entry-v2";
export const ACTIVE_MASS_STORAGE_KEY = "ao-r17-active-mass-v1";

export function resolveHostIconAssets(_win=globalThis){
  // The frozen modular bank is the production authority. Historical hosts may
  // still expose AO_R17_ICON_ASSETS, but that global must never override,
  // partially replace, or downgrade the certified R17 asset contract.
  return Object.freeze({...R17_FROZEN_ACTIVE_ICON_ASSETS,...R17_REVIEWED_POSTURE_ASSETS,...R17_FINAL_APPROVED_MASS_ASSETS,...CANONICAL_ICON_ASSETS,...USER_SUPPLIED_MASS_GESTURE_ASSETS_20261112});
}

export function mapLegacyFollowMode(value) {
  const raw = String(value ?? "vox").toLowerCase();
  if (raw === "missal" || raw === "read") return "MISSAL";
  // The old host may still store "simple"; its Mass reader now opens LIVE.
  return "LIVE";
}

export function mapInsertedRites(values = []) {
  const precedingRites = [];
  const followingActions = [];
  const add = (arr, value) => { if (!arr.includes(value)) arr.push(value); };
  for (const item of values ?? []) {
    const raw = String(item ?? "").toUpperCase().replace(/[ -]+/g, "_");
    if (raw.includes("ASPERGES")) add(precedingRites, "ASPERGES");
    if (raw.includes("PALM")) add(precedingRites, "PALM");
    if (raw.includes("ASH")) add(precedingRites, "ASH");
    if (raw.includes("CANDLEMAS") || raw.includes("CANDLE")) add(precedingRites, "CANDLEMAS");
    if (raw.includes("ROGATION") || raw.includes("LITAN")) add(precedingRites, "ROGATIONS");
    if (raw.includes("REQUIEM") && raw.includes("ABSOLUTION")) add(followingActions, "REQUIEM_ABSOLUTION");
    if (raw.includes("HOLY_THURSDAY") || raw.includes("ALTAR_REPOSE")) add(followingActions, "HOLY_THURSDAY_POST");
    if (raw.includes("CORPUS") && raw.includes("PROCESSION")) add(followingActions, "CORPUS_CHRISTI_PROCESSION");
    else if (raw.includes("PROCESSION") && !/(?:ROGATION|PALM|ASH|CANDLEMAS|CANDLE)/.test(raw)) add(followingActions, "GENERIC_PROCESSION");
  }
  return Object.freeze({
    precedingRites: Object.freeze(precedingRites),
    followingActions: Object.freeze(followingActions),
  });
}

export function deriveHostOptions({ resolvedMass, assemblyStatus, arch, runtimeState } = {}) {
  if (!resolvedMass || typeof resolvedMass !== "object") {
    throw new TypeError("ResolvedMass required for final browser bridge");
  }
  if (assemblyStatus && assemblyStatus.ok === false) {
    throw new Error(assemblyStatus.reason || "Host preflight is not startable");
  }
  const rites = mapInsertedRites(resolvedMass.insertedRites ?? []);
  const selectedProper=assemblyStatus?.proper ?? resolvedMass?.proper ?? null;
  // Host getResolvedMass() uses a Calendar-day wrapper; live resolver
  // retains the authenticated Proper. Both forms are valid inputs, but
  // never compare two missing dates and dereference an absent state.
  const calendarResolution=runtimeState?.resolution?.date &&
    runtimeState.resolution.date===resolvedMass.date
    ?runtimeState.resolution:null;
  const sourceIdentity=selectedProper??calendarResolution?.proper??null;
  const calendarOwner=resolvedMass.calendarDay?.raw?.main??
    resolvedMass.calendarDay??calendarResolution?.day?.main??null;
  const allSoulsRequiem=allSouls1962RequiemOverlay(
    {...resolvedMass,calendarDay:calendarOwner},sourceIdentity);
  return Object.freeze({
    proper: selectedProper,
    overlays: allSoulsRequiem,
    celebrationForm: arch?.celebrationForm ?? runtimeState?.settings?.massForm ?? "sung",
    presentationMode: mapLegacyFollowMode(
      arch?.followMode ?? runtimeState?.settings?.followMode ?? "vox"
    ),
    precedingRites: rites.precedingRites,
    followingActions: rites.followingActions,
    chantSetting: arch?.chantSetting ?? runtimeState?.settings?.chantSetting ?? "GREGORIAN",
    faithfulCommunicantsPresent: runtimeState?.settings?.faithfulCommunion ?? null,
    requiemAbsolution: resolvedMass?.requiemAbsolution ?? resolvedMass?.provenance?.requiemAbsolution ?? null,
    localProfile: runtimeState?.settings?.localMassProfile ?? null,
  });
}

function runtime() { return globalThis.AO_RUNTIME_V8 ?? null; }
function runtimeState() { return runtime()?.store?.getState?.() ?? null; }
function arch() { return globalThis.AO_CELEBRATION_ARCH_V1 ?? null; }
// Read-only compatibility source for host preflight assembly data. This bridge
// is never permitted to render, mount, or own the Mass presentation surface.
function assemblyStatusBridge() { return globalThis.AO_SEQUENCE_BRIDGE_V23 ?? globalThis.AO_SEQUENCE_BRIDGE_V22 ?? null; }
function celebrationApi() { return globalThis.AO_CELEBRATION_API ?? null; }

function readerPreferences() {
  const a = arch();
  const state = runtimeState();
  const settings = state?.settings ?? {};
  return {
    mode: mapLegacyFollowMode(a?.followMode ?? settings.followMode ?? "vox"),
    postureProfile: settings.massPostureProfile ?? "FOLLOW_CONGREGATION",
    gestureProfile: settings.massGestureProfile ?? "GUIDED_1962",
    language: state?.language ?? "vernacular",
    localPostures: settings.localMassPostures ?? {},
  };
}

function statusSnapshot() {
  const bridge = assemblyStatusBridge();
  if (typeof bridge?.getAssemblyStatus === "function") return bridge.getAssemblyStatus();
  return null;
}

export function stampMassReaderUi(owner,doc=globalThis.document){
  const value=String(owner??"UNKNOWN");
  if(doc?.documentElement?.dataset)doc.documentElement.dataset.aoMassReaderUi=value;
  return value;
}

function storageApi(storage = globalThis.localStorage) {
  return storage ?? null;
}

export function readPersistedActiveMass(storage = globalThis.localStorage) {
  try {
    const raw = storageApi(storage)?.getItem?.(ACTIVE_MASS_STORAGE_KEY);
    if (!raw) return null;
    const record = JSON.parse(raw);
    if (!record || typeof record !== "object") return null;
    if (!record.schema || !record.session?.resolvedMass || !record.readerPreferences) return null;
    return record;
  } catch {
    return null;
  }
}

export { persistedMassIsResumable } from "./persisted-mass-validity.js";

function writePersistedActiveMass(record, storage = globalThis.localStorage) {
  try {
    storageApi(storage)?.setItem?.(ACTIVE_MASS_STORAGE_KEY, JSON.stringify(record));
    return true;
  } catch {
    return false;
  }
}

export function clearPersistedActiveMass(storage = globalThis.localStorage) {
  try {
    storageApi(storage)?.removeItem?.(ACTIVE_MASS_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

function preparedFromRecord(record) {
  return Object.freeze({
    schema: record.schema,
    session: record.session,
    readerPreferences: record.readerPreferences,
  });
}

function readerPosition(preview = globalThis.AO_R17_NATIVE_READER_PREVIEW) {
  const card = preview?.getCurrentCard?.() ?? null;
  return Object.freeze({
    sectionId: card?.sectionId ?? null,
    sequence: card?.sequence ?? null,
    activeCueId: preview?.getActiveCue?.() ?? null,
  });
}

export function checkpointPersistedMass({
  storage = globalThis.localStorage,
  preview = globalThis.AO_R17_NATIVE_READER_PREVIEW,
} = {}) {
  const current = readPersistedActiveMass(storage);
  if (!persistedMassIsResumable(current) || !preview) return false;
  return writePersistedActiveMass({
    ...current,
    readerPosition: readerPosition(preview),
    checkpointedAt: new Date().toISOString(),
  }, storage);
}

// Shell navigation reports expected failures as {ok:false}; Promise.catch alone
// cannot detect them. Cancellation of the live-Mass leave prompt is not an error.
export async function navigateReaderSurface(surface,{win=globalThis}={}){
  const shell=win?.AO_APP_SHELL_V1;
  if(typeof shell?.navigate!=="function")throw new Error("APP_SHELL_NOT_READY");
  const result=await shell.navigate(surface);
  if(result===false || result?.ok===false){
    if(result?.reason==="LIVE_MASS_LEAVE_CANCELLED")return false;
    throw new Error(String(result?.reason||"READER_NAVIGATION_UNAVAILABLE"));
  }
  return true;
}

function installReaderSurfaceBridge(preview,{selector,surface,language="en"}){
  const button=preview?.root?.querySelector?.(selector);
  if(!button?.addEventListener)return null;
  let opening=false,disposed=false,notice=null;
  const fr=String(language).startsWith("fr");
  const clearNotice=()=>{notice?.remove?.();notice=null;};
  const onClick=event=>{
    event.preventDefault?.();
    event.stopImmediatePropagation?.();
    if(opening||disposed)return;
    opening=true;
    button.disabled=true;
    button.setAttribute?.("aria-busy","true");
    clearNotice();
    // Preserve the exact current card/cue before leaving the Mass surface.
    checkpointPersistedMass({preview});
    void navigateReaderSurface(surface).catch(error=>{
      if(disposed)return;
      console.error("R17 reader "+surface+" navigation failed",error);
      const doc=button.ownerDocument;
      const host=preview?.root?.querySelector?.("[data-ao-reader-shell]")??preview?.root;
      if(!doc?.createElement||!host?.append)return;
      notice=doc.createElement("p");
      notice.className="aoMassReaderNavigationError";
      notice.setAttribute("role","alert");
      notice.dataset.readerNavigationError=surface;
      notice.textContent=surface==="home"
        ?(fr?"Impossible d’ouvrir l’accueil. Réessayez.":"Home could not open. Please retry.")
        :(fr?"Impossible d’ouvrir les réglages. Réessayez.":"Settings could not open. Please retry.");
      notice.style.cssText="position:absolute;z-index:65;top:58px;left:8px;right:8px;max-width:340px;margin:auto;padding:11px 13px;border:1px solid rgba(201,164,122,.35);border-radius:9px;background:#18201c;color:#e9e9df;font:500 13px/1.5 var(--ao-font-ui,system-ui,sans-serif);text-align:center;box-shadow:0 8px 25px rgba(0,0,0,.35)";
      host.append(notice);
    }).finally(()=>{
      opening=false;
      if(!disposed){
        button.disabled=false;
        button.removeAttribute?.("aria-busy");
      }
    });
  };
  button.addEventListener("click",onClick,true);
  return Object.freeze({dispose(){
    disposed=true;
    button.removeEventListener?.("click",onClick,true);
    button.disabled=false;
    button.removeAttribute?.("aria-busy");
    clearNotice();
  }});
}

function installReaderCloseBridge(preview,prepared){
  return installReaderSurfaceBridge(preview,{
    selector:"[data-reader-home], [aria-label='Close Mass reader']",
    surface:"home",language:prepared?.readerPreferences?.language,
  });
}

// User-chosen post-Mass handoff. A voluntary exit prompts rather than
// inferring completion from an arbitrary card or forcing thanksgiving early.
function installReaderThanksgivingBridge(preview,prepared,{win=globalThis}={}){
  if(!["thanksgiving","full"].includes(prepared?.readerPreferences?.afterMass))return null;
  const root=preview?.root;
  const close=root?.querySelector?.("[data-reader-home], [aria-label='Close Mass reader']");
  const doc=close?.ownerDocument;
  if(!doc?.createElement||!close?.addEventListener)return null;
  const fr=String(prepared?.readerPreferences?.language??"en").startsWith("fr");
  let dialog=null,busy=false;
  const dismiss=()=>{dialog?.remove?.();dialog=null};
  async function go(route){
    if(busy)return;
    busy=true;const notice=dialog?.querySelector("[data-thanks-error]");
    if(notice)notice.hidden=true;
    try{
      checkpointPersistedMass({preview});
      // A cancellation at the app-shell's active-Mass leave gate must not
      // start thanksgiving or clear the resumable reader.
      const left=await navigateReaderSurface("home");
      if(left===false)return;
      if(route){
        const result=await win?.AO_MODULES?.open?.(route,{
          depth:prepared?.readerPreferences?.afterMass==="full"?"full":"brief",
          language:fr?"fr":"en"
        });
        if(result!==true&&result?.ok!==true)throw Error("THANKSGIVING_PRAYERS_UNAVAILABLE");
        // The visitor explicitly confirmed that Mass and associated rites
        // concluded. This is not the same as an uncompleted voluntary exit.
        clearPersistedActiveMass();
      }
      dismiss();
    }catch(error){
      if(notice?.isConnected){
        notice.hidden=false;
        notice.textContent=fr?"Impossible d’ouvrir cette destination.":"Could not open this destination.";
      }
      try{win.console?.error?.(error)}catch{}
    }finally{busy=false}
  }
  const intercept=e=>{
    // The existing Home button remains present. The user's explicit choice
    // is offered before closing, never before a real end-of-Mass decision.
    if(dialog){e.preventDefault?.();e.stopImmediatePropagation?.();return;}
    e.preventDefault?.();e.stopImmediatePropagation?.();
    dialog=doc.createElement("section");
    dialog.className="aoReaderAfterMassChoice";
    dialog.setAttribute("role","dialog");
    dialog.setAttribute("aria-label",fr?"Après la Messe":"After Mass");
    dialog.style.cssText="position:absolute;z-index:95;top:68px;left:12px;right:12px;max-width:420px;margin:0 auto;padding:16px;background:#101923;color:#eee9df;border:1px solid #766c52;border-radius:10px;box-shadow:0 16px 40px #0009";
    const h=doc.createElement("h3");h.textContent=fr?"La messe est-elle terminée ?":"Has Mass concluded?";
    h.style.cssText="font:500 21px/1.3 var(--ao-font-display,'EB Garamond',Georgia,serif);margin:0 0 10px";
    const p=doc.createElement("p");p.textContent=fr
      ?"Ouvrez les prières d’action de grâces seulement après la fin réelle de la messe et des rites associés."
      :"Open Thanksgiving only after Mass and its accompanying rites have actually ended.";
    p.style.cssText="font:400 15px/1.45 var(--ao-font-ui,'EB Garamond',Georgia,serif);margin:0 0 12px";
    const actions=doc.createElement("div");actions.style.cssText="display:grid;gap:8px";
    const thanks=doc.createElement("button");thanks.type="button";thanks.dataset.aoOpenThanksgiving="";
    thanks.textContent=prepared?.readerPreferences?.afterMass==="full"?(fr?"Prières complètes":"Full Thanksgiving"):(fr?"Ouvrir l’action de grâces":"Open Thanksgiving");
    const home=doc.createElement("button");home.type="button";home.dataset.aoReturnHome="";
    home.textContent=fr?"Quitter sans action de grâces":"Leave without Thanksgiving";
    const cancel=doc.createElement("button");cancel.type="button";cancel.dataset.aoStayMass="";
    cancel.textContent=fr?"Rester dans la Messe":"Stay in Mass";
    for(const button of [thanks,home,cancel]){
      button.style.cssText="min-height:44px;padding:9px 12px;border:1px solid #56616a;border-radius:8px;background:#18212a;color:#e8ddc5;font:500 15px/1.3 var(--ao-font-ui,'EB Garamond',Georgia,serif)";
      actions.append(button);
    }
    thanks.style.background="#ded5c0";thanks.style.color="#141a20";
    const error=doc.createElement("p");error.hidden=true;error.dataset.thanksError="";error.setAttribute("role","alert");
    dialog.append(h,p,actions,error);
    (root.querySelector("[data-ao-reader-shell]")??root).append(dialog);
    thanks.addEventListener("click",()=>{void go("mass.thanksgiving")});
    home.addEventListener("click",()=>{void go(null)});
    cancel.addEventListener("click",dismiss);
    thanks.focus?.();
  };
  close.addEventListener("click",intercept,true);
  return Object.freeze({dispose(){close.removeEventListener("click",intercept,true);dismiss()}});
}

function massGlossaryTerms(preview){
  const card=preview?.getCurrentCard?.()??null;
  const text=[card?.title,card?.sectionTitle,card?.sectionId,card?.id].filter(Boolean).join(" ").toLowerCase();
  const rows=[];
  const add=(...ids)=>rows.push(...ids);
  if(/asperges/.test(text))add("G235","G238","G043");
  if(/vidi aquam/.test(text))add("G236","G238","G043");
  if(/introit/.test(text))add("G052");
  if(/collect/.test(text))add("G053");
  if(/epistle/.test(text))add("G054");
  if(/gradual/.test(text))add("G055");
  if(/tract/.test(text))add("G056");
  if(/gospel/.test(text))add("G057");
  if(/kyrie/.test(text))add("G255");
  if(/gloria/.test(text))add("G256");
  if(/credo|creed/.test(text))add("G257");
  if(/offertory/.test(text))add("G058");
  if(/secret/.test(text))add("G059");
  if(/preface/.test(text))add("G060");
  if(/sanctus/.test(text))add("G258");
  if(/benedictus/.test(text))add("G259");
  if(/canon/.test(text))add("G061");
  if(/consecrat/.test(text))add("G062");
  if(/elevation/.test(text))add("G063");
  if(/agnus/.test(text))add("G260");
  if(/communion/.test(text))add("G031","G064");
  if(/postcommunion/.test(text))add("G065");
  if(/last gospel/.test(text))add("G066");
  if(/requiem/.test(text))add("G266");
  if(/rogation/.test(text))add("G094","G233");
  if(/corpus christi/.test(text))add("G320","G301","G316");
  if(/procession/.test(text))add("G233");
  if(!rows.length)add("G046","G067");
  else add("G067");
  return [...new Set(rows)];
}

// The glossary is a lazy Formation module. Production Mass can be the user's
// very first destination, so its contextual reference must install on demand.
export async function openReaderGlossaryContext(preview,{
  win=globalThis,
  loader=()=>import("../glossary/browser-entry.js"),
}={}){
  let glossary=win?.AO_GLOSSARY_V1;
  if(typeof glossary?.openTerms!=="function"){
    const mod=await loader();
    glossary=mod?.installGlossaryModule?.(win)??win?.AO_GLOSSARY_V1;
  }
  if(typeof glossary?.openTerms!=="function")throw new Error("MASS_GLOSSARY_NOT_READY");
  const result=await glossary.openTerms(massGlossaryTerms(preview),{origin:"mass"});
  if(result===false)throw new Error("MASS_GLOSSARY_CONTEXT_UNAVAILABLE");
  return true;
}

function installReaderGlossaryBridge(preview){
  const button=preview?.root?.querySelector?.("[data-reader-glossary]");
  if(!button?.addEventListener)return null;
  let opening=false,disposed=false;
  const onClick=event=>{
    // Always own this button. Missing lazy owners must never mean a silent tap.
    event.preventDefault?.();
    event.stopImmediatePropagation?.();
    if(opening||disposed)return;
    opening=true;
    button.disabled=true;
    button.setAttribute?.("aria-busy","true");
    button.removeAttribute?.("data-ao-r17-glossary-error");
    const status=button.ownerDocument?.createElement?.("p");
    const panel=button.closest?.('[data-role="mass-preferences"]');
    panel?.querySelector?.(".aoMassGlossaryError")?.remove?.();
    const fr=String(globalThis.AO_R17_ACTIVE_MASS?.readerPreferences?.language??"en").startsWith("fr");
    void openReaderGlossaryContext(preview).catch(error=>{
      if(disposed)return;
      console.error("R17 reader glossary failed",error);
      button.dataset.aoR17GlossaryError="true";
      if(status){
        status.className="aoMassGlossaryError";
        status.setAttribute("role","alert");
        status.style.cssText="margin:6px 0;color:var(--muted,#b9b3a9);font:400 max(13px,.8125rem)/1.5 var(--ao-font-ui,system-ui,sans-serif)";
        status.textContent=fr
          ?"Impossible d’ouvrir le glossaire. La Messe reste disponible."
          :"Glossary could not open. Mass remains available.";
        button.insertAdjacentElement?.("afterend",status);
      }
    }).finally(()=>{
      opening=false;
      if(!disposed){
        button.disabled=false;
        button.removeAttribute?.("aria-busy");
      }
    });
  };
  button.addEventListener("click",onClick,true);
  return Object.freeze({dispose(){
    disposed=true;
    button.removeEventListener?.("click",onClick,true);
    button.disabled=false;
    button.removeAttribute?.("aria-busy");
    button.closest?.('[data-role="mass-preferences"]')?.querySelector?.(".aoMassGlossaryError")?.remove?.();
  }});
}


export async function openReaderScriptureContext(reference,{
  win=globalThis,language="en",
  loader=()=>import("../scripture/browser-entry.js"),
}={}){
  let owner=win?.AO_SCRIPTURE_CONTEXT_V1;
  if(typeof owner?.open!=="function"){
    const module=await loader();
    module?.installScriptureBrowserOwner?.(win);
    owner=win?.AO_SCRIPTURE_CONTEXT_V1;
  }
  if(typeof owner?.open!=="function")throw new Error("MASS_SCRIPTURE_OWNER_NOT_READY");
  const isSegmented=Array.isArray(reference?.segments);
  if(isSegmented && typeof owner.openSegments!=="function")
    throw new Error("MASS_SEGMENTED_SCRIPTURE_OWNER_NOT_READY");
  const accepted=isSegmented
    ? await owner.openSegments(reference.segments,{language,reference:reference.reference,provenance:reference.provenance,liturgicalArrangement:reference.liturgicalArrangement??null})
    : await owner.open(reference,{language});
  if(accepted===false)throw new Error("MASS_SCRIPTURE_CONTEXT_UNAVAILABLE");
  return true;
}

function installReaderScriptureBridge(preview,prepared){
  const root=preview?.root,panel=root?.querySelector?.('[data-role="mass-preferences"]');
  if(!panel?.ownerDocument)return null;
  const doc=panel.ownerDocument,fr=String(prepared?.readerPreferences?.language||"en").startsWith("fr");
  const box=doc.createElement("section");
  box.className="aoMassScriptureStudy";
  box.dataset.readerScriptureStudy="";
  box.hidden=true;
  const button=doc.createElement("button");
  button.type="button";button.className="ao-mass-prefs-more";
  button.dataset.readerScriptureContext="";
  button.textContent=fr?"Lire l’Écriture en contexte":"Read Scripture in context";
  const status=doc.createElement("small");status.className="aoMassScriptureStudyStatus";
  status.setAttribute("role","status");
  box.append(button,status);panel.append(box);
  let opening=false,disposed=false;
  function refresh(){
    if(disposed)return null;
    const card=preview?.getCurrentCard?.();
    const context=nativeRiteScriptureContext(preview,prepared)
      ?? extendedLessonScriptureContext(card,prepared)
      ?? massScriptureContextForCard(card,prepared);
    box.hidden=!context;
    if(!context){
      // A prior native reading must not leave a stale cite on a collect,
      // canticle, death-pause state or post-litany Mass handoff.
      button.hidden=true;
      button.disabled=true;
      delete button.dataset.massReadingReference;
      status.textContent="";
      return null;
    }
    button.hidden=context.state!=="READY";
    button.disabled=opening||context.state!=="READY";
    if(context.state==="READY"){
      button.dataset.massReadingReference=context.reference;
      status.textContent=(fr?"Étude facultative · ":"Optional study · ")+context.reference;
    }else{
      delete button.dataset.massReadingReference;
      status.textContent=fr
        ?"Référence biblique exacte non vérifiée. Le texte liturgique reste inchangé."
        :"Exact Bible reference unverified. Liturgical text remains unchanged.";
    }
    status.setAttribute("role","status");
    return context;
  }
  const onClick=event=>{
    if(event.target?.closest?.("[data-reader-preferences]")){refresh();return;}
    if(!event.target?.closest?.("[data-reader-scripture-context]"))return;
    event.preventDefault?.();event.stopImmediatePropagation?.();
    if(opening||disposed)return;
    const context=refresh();if(context?.state!=="READY")return;
    opening=true;button.disabled=true;button.setAttribute("aria-busy","true");
    void openReaderScriptureContext(context.segments?context:context.reference,{language:fr?"fr":"en"}).catch(error=>{
      if(disposed)return;
      console.error("R17 reader Scripture context failed",error);
      status.textContent=fr
        ?"Le contexte biblique n’a pas pu être ouvert. La Messe reste disponible."
        :"Scripture context could not open. Mass remains available.";
      status.setAttribute("role","alert");
    }).finally(()=>{
      opening=false;
      if(!disposed){
        button.removeAttribute?.("aria-busy");
        button.disabled=false;
      }
    });
  };
  root.addEventListener("click",onClick,true);
  // The user can change cards without closing Mass preferences. Keep the
  // displayed passage synchronized with the actual selected liturgical reading.
  const Observer=root.ownerDocument?.defaultView?.MutationObserver??globalThis.MutationObserver;
  const observer=typeof Observer==="function"?new Observer(()=>refresh()):null;
  observer?.observe?.(root,{attributes:true,attributeFilter:[
    "data-r17-native-cue","data-r17-native-event","data-r17-native-rite-record","data-r17-presentation-mode",
  ]});
  refresh();
  return Object.freeze({refresh,dispose(){
    disposed=true;
    observer?.disconnect?.();
    root.removeEventListener?.("click",onClick,true);
    box.remove?.();
  }});
}

// Secondary liturgical map in R17: never a second prayer-card owner.
function installReaderSpecialMassContext(preview,prepared){
 const root=preview?.root;
 const panel=root?.querySelector?.('[data-role="mass-preferences"]');
 if(!panel?.ownerDocument)return null;
 const fr=String(prepared?.readerPreferences?.language??"en").startsWith("fr");
 const model=specialMassPresentation(prepared,{mode:"reader",language:fr?"fr":"en"});
 if(!model.distinct)return null;
 root.dataset.aoSpecialMassVariant=model.variant;
 const details=panel.ownerDocument.createElement("details");
 details.dataset.aoReaderSpecialMass="";
 details.className="aoMassSpecialReaderGuide";
 const summary=panel.ownerDocument.createElement("summary");
 summary.textContent=fr?"Déroulement de cette célébration":"Order of this celebration";
 const content=panel.ownerDocument.createElement("section");
 content.className="aoSpecialMassContext";
 renderSpecialMassContext(content,model,{compact:true});
 details.append(summary,content);
 panel.append(details);
 return Object.freeze({dispose(){details.remove()}});
}

function installReaderParametersBridge(preview,prepared){
  return installReaderSurfaceBridge(preview,{
    selector:"[data-reader-parameters]",
    surface:"settings",language:prepared?.readerPreferences?.language,
  });
}

function installReaderCheckpoint(preview) {
  globalThis.AO_R17_ACTIVE_MASS_CHECKPOINT?.dispose?.();
  const root = preview?.root;
  if (!root?.addEventListener) return null;

  let queued = false;
  const save = () => checkpointPersistedMass({ preview });
  const schedule = () => {
    if (queued) return;
    queued = true;
    queueMicrotask(() => {
      queued = false;
      save();
    });
  };
  root.addEventListener("click", schedule, true);

  let observer = null;
  const MutationObserverImpl = globalThis.MutationObserver;
  if (typeof MutationObserverImpl === "function") {
    observer = new MutationObserverImpl(schedule);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["data-r17-native-cue", "data-r17-object-state"],
    });
  }

  save();
  const api = Object.freeze({
    dispose() {
      root.removeEventListener?.("click", schedule, true);
      observer?.disconnect?.();
      if (globalThis.AO_R17_ACTIVE_MASS_CHECKPOINT === api) {
        try { delete globalThis.AO_R17_ACTIVE_MASS_CHECKPOINT; } catch {}
      }
    },
  });
  globalThis.AO_R17_ACTIVE_MASS_CHECKPOINT = api;
  return api;
}

function persistPrepared(prepared, { state = "active", resumeRecord = null } = {}) {
  globalThis.AO_R17_ACTIVE_MASS = prepared;
  writePersistedActiveMass({
    schema: prepared?.schema ?? null,
    session: prepared?.session ?? null,
    readerPreferences: prepared?.readerPreferences ?? null,
    state,
    readerPosition: resumeRecord?.readerPosition ?? null,
    storedAt: resumeRecord?.storedAt ?? new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
  document.documentElement.dataset.aoMassEngine = "r17-native-production";
}

export function hasResumableMass(storage = globalThis.localStorage) {
  return persistedMassIsResumable(readPersistedActiveMass(storage));
}

export function suspendPersistedMass({
  storage = globalThis.localStorage,
  preview = globalThis.AO_R17_NATIVE_READER_PREVIEW,
} = {}) {
  if (preview) checkpointPersistedMass({ storage, preview });
  const current = readPersistedActiveMass(storage);
  if (persistedMassIsResumable(current)) {
    writePersistedActiveMass({
      ...current,
      state: "suspended",
      suspendedAt: new Date().toISOString(),
    }, storage);
  }

  globalThis.AO_R17_ACTIVE_MASS_CHECKPOINT?.dispose?.();
  globalThis.AO_R17_SPECIAL_STAGE?.dispose?.();
  preview?.destroy?.();
  try { delete globalThis.AO_R17_ACTIVE_MASS; } catch {}
  try { delete globalThis.AO_R17_MASS_RUNTIME; } catch {}
  if (globalThis.document?.documentElement?.dataset) {
    delete globalThis.document.documentElement.dataset.aoMassReaderUi;
    globalThis.document.documentElement.dataset.aoMassEngine = "r17-suspended";
  }
  return !globalThis.document?.getElementById?.("ao-r17-native-reader-preview");
}

export async function mountR17Preview({
  doc,
  prepared,
  nativeMount=mountNativeReaderPreview,
  iconAssets=resolveHostIconAssets(),
}={}) {
  const assets=iconAssets;
  const iconAudit=auditHostIconBank(assets);
  if(!iconAudit.complete){
    throw new Error("R17_ICON_BANK_INCOMPLETE:"+iconAudit.missing.join(","));
  }
  // Production is the source-curated 65-family Ordinary Sung LIVE reader
  // (64 ordinarily visible without the optional second Confiteor).
  // URL parameters and persisted legacy modes may not select 48-card
  // research presentations. Special rites retain source-backed ownership.
  const preview=await Promise.resolve(nativeMount({
    doc,
    prepared,
    iconResolver:createHostIconResolver({assets}),
  }));
  return Object.freeze({
    preview,
    uiOwner:"R17_NATIVE_PRODUCTION",
    fallbackReason:null,
  });
}

async function openProductionReader(prepared, { resumeRecord = null } = {}) {
  persistPrepared(prepared, { state: "active", resumeRecord });
  const readerUiMode="NATIVE";
  const previewState=await mountR17Preview({doc:document,prepared});
  const restoredSection = resumeRecord?.readerPosition?.sectionId ?? null;
  if (restoredSection) previewState.preview?.showSection?.(restoredSection);
  installReaderCheckpoint(previewState.preview);
  // Intercept the voluntary exit before the generic Home owner handles it.
  installReaderThanksgivingBridge(previewState.preview,prepared);
  installReaderCloseBridge(previewState.preview,prepared);
  installReaderParametersBridge(previewState.preview,prepared);
  installReaderGlossaryBridge(previewState.preview);
  installReaderScriptureBridge(previewState.preview,prepared);
  installReaderSpecialMassContext(previewState.preview,prepared);
  // Preview-only Stage B. Fails closed unless ?aoLiveBandPreview=1 and all
  // 65 native source cuts exactly crosswalk. Never mutates reader/Schola state.
  globalThis.AO_R17_LIVE_BAND_PREVIEW?.dispose?.();
  globalThis.AO_R17_LIVE_BAND_PREVIEW=mountLiveHandoffBand({
    preview:previewState.preview,prepared,doc:document,
  });
  globalThis.AO_R17_SPECIAL_STAGE?.dispose?.();
  globalThis.AO_R17_SPECIAL_STAGE=mountSpecialMassStage({
    preview:previewState.preview,prepared,doc:document,
  });
  const uiOwner=stampMassReaderUi(previewState.uiOwner);
  globalThis.AO_R17_MASS_RUNTIME=Object.freeze({
    version:VERSION,
    prepared,
    readerUiMode,
    previewFallbackReason:null,
    uiOwner,
    canonicalOwner:"R17_SESSION_ENGINE",
    presentationOwner:"R17_NATIVE_PRODUCTION",
    resumed:Boolean(resumeRecord),
    restoredSection,
  });
  return previewState.preview;
}

export async function resumePersistedMass({
  storage = globalThis.localStorage,
} = {}) {
  const record = readPersistedActiveMass(storage);
  if (!persistedMassIsResumable(record)) {
    return Object.freeze({ ok: false, reason: "NO_RESUMABLE_MASS" });
  }
  if (globalThis.AO_R17_NATIVE_READER_PREVIEW?.root?.isConnected) {
    return Object.freeze({ ok: true, retained: true, record });
  }
  const prepared = preparedFromRecord(record);
  try {
    await openProductionReader(prepared, { resumeRecord: record });
  } catch (error) {
    clearPersistedActiveMass(storage);
    try { globalThis.AO_R17_ACTIVE_MASS_CHECKPOINT?.dispose?.(); } catch {}
    try { globalThis.AO_R17_NATIVE_READER_PREVIEW?.destroy?.(); } catch {}
    globalThis.AO_R17_SPECIAL_STAGE?.dispose?.();
    try { delete globalThis.AO_R17_ACTIVE_MASS; } catch {}
    try { delete globalThis.AO_R17_MASS_RUNTIME; } catch {}
    if (globalThis.document?.documentElement?.dataset) {
      delete globalThis.document.documentElement.dataset.aoMassReaderUi;
      globalThis.document.documentElement.dataset.aoMassEngine = "r17-resume-invalidated";
    }
    console.error("Stored R17 Mass could not be resumed; checkpoint invalidated", error);
    return Object.freeze({
      ok: false,
      reason: "STALE_OR_INCOMPLETE_RESUME",
      invalidated: true,
      error: String(error?.message ?? error),
    });
  }
  return Object.freeze({
    ok: true,
    resumed: true,
    prepared,
    readerPosition: record.readerPosition ?? null,
  });
}

// Only the ordinary calendar Mass may inherit its principal calendar identity.
// Explicit votives and observed alternate formularies require their own owner.
export function ordinaryMassPrefaceOwner(resolvedMass,{observed=false}={}){
  if(observed || !resolvedMass ||
     (resolvedMass.requestedCelebrationId && resolvedMass.requestedCelebrationId!=="mass_of_day") ||
     (resolvedMass.celebrationId && resolvedMass.celebrationId!=="mass_of_day") ||
     !["CALENDAR","MASS_OF_DAY",""].includes(String(resolvedMass.celebrationType??"").toUpperCase()))return null;
  return resolvedMass.calendarDay?.id??null;
}

export function createBrowserMassController({rogationPreflight=null,fullMassPreflight=null,observedSource=null,localOrations=null,getAllSoulsMassChoice=()=>1}={}) {
  const api = celebrationApi();
  if (!api?.getResolvedMass) throw new Error("AO_CELEBRATION_API is not ready");
  // The observer may explicitly select the source Proper of a different
  // calendar day, while the real Mass date remains unchanged. This proxy only
  // changes the prepared Mass, never the global Calendar or host API.
  const actualApi=observedSource ? {
    getResolvedMass:()=>{
      const gate=observedSource.preparationGate();
      if(!gate.ready)throw new Error(gate.reason);
      const base=api.getResolvedMass();
      return observedSource.effectiveResolvedMass(base);
    },
  } : api;
  return createMassEntryController({
    celebrationApi: actualApi,
    readReaderPreferences: resolvedMass => {
      const selected=fullMassPreflight?.selectionFor?.(resolvedMass);
      return {...readerPreferences(),
        mode:selected?.readerMode??readerPreferences().mode,
        language:selected?.readerLanguage??readerPreferences().language,
        beforeMass:selected?.beforeMass??"none",
        afterMass:selected?.afterMass??"none",
      };
    },
    resolveHostOptions: async (resolvedMass) => {
      const options=deriveHostOptions({
        resolvedMass,
        assemblyStatus: statusSnapshot(),
        arch: arch(),
        runtimeState: runtimeState(),
      });
      const observed=observedSource?.selectionFor?.(resolvedMass.date?
        api.getResolvedMass():null)??null;
      const proper=await recoverReaderProperOmissions(observed?.proper??options.proper,{
        hostResolver:runtime()?.resolver?.properResolver,
        principalCelebrationId:ordinaryMassPrefaceOwner(resolvedMass,{observed:Boolean(observed)}),
        calendarDate:resolvedMass.date,
      });
      const rogationSelection=rogationPreflight?.selectionFor?.(resolvedMass)??null;
      const chosen=fullMassPreflight?.selectionFor?.(resolvedMass)??null;
      const calendarResolution=runtimeState()?.resolution?.date===resolvedMass.date?
        runtimeState().resolution:null;
      const formSelectedProper=select1962CommemorationsForMassForm({
        proper,
        calendarResolution,
        form:chosen?.form??options.celebrationForm,
        celebrationId:resolvedMass.celebrationId??"mass_of_day",
        isConventual:resolvedMass.conventualMass??false,
        observedSource:Boolean(observed),
      });
      if(chosen?.kind==="GOOD_FRIDAY" && chosen?.explicitlyChosenForm)
        throw new Error("GOOD_FRIDAY_IS_NOT_A_MASS_FORM");
      const localRequest=localOrations?.selectionFor?.(resolvedMass)??null;
      let presentedProper=formSelectedProper.proper;
      const allSoulsMassNumber=getAllSoulsMassChoice(resolvedMass);
      const originalNumber=Number(/^sancti:11-02m([123]):1:b$/.exec(
          String(calendarResolution?.day?.main?.id??""))?.[1]??0);
      if(originalNumber&&allSoulsMassNumber===originalNumber&&
         is1962AllSoulsCalendarMass({
           ...resolvedMass,calendarDay:calendarResolution.day.main
         },calendarResolution.proper)){
        // The host's own Proper may still refer to Mass I. The Calendar's
        // selected original proper is the authoritative Mass II/III donor.
        presentedProper=calendarResolution.proper;
      }
      if(originalNumber&&allSoulsMassNumber!==originalNumber){
        if(!is1962AllSoulsCalendarMass({
          ...resolvedMass,calendarDay:calendarResolution?.day?.main
        },calendarResolution?.proper))
          throw Error("ALL_SOULS_ALTERNATE_PROPER_CALENDAR_CHANGED");
        let first=calendarResolution;
        if(originalNumber!==1){
          // Read the default Mass as an independent source witness, preserving
          // the user's original Home formularyIndex after the fetch.
          const resolver=runtime()?.resolver;
          const stored=resolver?.formularies?.get?.(resolvedMass.date);
          try{first=await resolver?.resolveDay?.(resolvedMass.date,{formularyIndex:0});}
          finally{
            if(stored===undefined)resolver?.formularies?.delete?.(resolvedMass.date);
            else resolver?.formularies?.set?.(resolvedMass.date,stored);
          }
        }
        if(!is1962AllSoulsCalendarMass({
          ...resolvedMass,calendarDay:first?.day?.main
        },first?.proper)||first?.day?.main?.id!=="sancti:11-02m1:1:b")
          throw Error("ALL_SOULS_FIRST_SOURCE_UNAVAILABLE");
        presentedProper=allSoulsMassNumber===1?first.proper:
          await resolve1962AllSoulsAdditionalProper({
            calendarResolution:first,
            properResolver:runtime()?.resolver?.properResolver,
            massNumber:allSoulsMassNumber,
          });
      }
      if(localRequest){
        if(localRequest.date!==resolvedMass.date||
           localRequest.form!==(chosen?.form??options.celebrationForm))
          throw new Error("LOCAL_ADDITIONAL_ORATIONS_SELECTION_CHANGED");
        const result=projectObservedLocalOrations({
          originalProper:proper,selectedProper:presentedProper,
          calendarResolution,form:localRequest.form,
          commemorationId:localRequest.commemorationId,
          observedGroups:localRequest.observedGroups,
          confirmedForThisCelebration:localRequest.confirmedForThisCelebration
        });
        if(result.status!=="OBSERVED_LOCAL_NOT_1962_NORMATIVE")
          throw new Error("LOCAL_ADDITIONAL_ORATIONS_"+result.reason);
        presentedProper=result.proper;
      }
      // Source-certified 1962 Roman LOW Mass already includes Theodore
      // in the original resolver. Independently check its three sets
      // without inserting any extra prayer. Institute pro Papa remains held.
      const nov09Theodore=verify1962Nov09TheodoreSource({
        proper:presentedProper,date:resolvedMass.date,
        form:chosen?.form??options.celebrationForm,calendarResolution,
        celebrationId:resolvedMass.celebrationId??"mass_of_day",
        observedSource:Boolean(observed),
        isConventual:resolvedMass.conventualMass??false
      });
      if(nov09Theodore.status==="UNVERIFIED")
        throw Error("NOV09_THEODORE_"+nov09Theodore.reason);
      presentedProper=nov09Theodore.proper;
      // One source-vs-reader gate for every declared verified Mass contract.
      // The 6 and 7 November ICRSP appointments expressly include Or. pro
      // Papa, which is not part of the original one-prayer votive Proper.
      const explicitlySelected=isExplicitIcrspNovemberLowMassSelection({
        win:globalThis,dateIso:resolvedMass.date
      });
      const form=chosen?.form??options.celebrationForm;
      const proPapa=projectIcrspNovemberProPapaOrations({
        proper:presentedProper,date:resolvedMass.date,form,
        actualCelebrationId:arch()?.actualCelebration?.id??null,
        votiveBasis:arch()?.votiveBasis??null,
        explicitInstituteSelection:explicitlySelected
      });
      if(proPapa.status==="UNVERIFIED")
        throw Error("ICRSP_NOVEMBER_PRO_PAPA_"+proPapa.reason);
      presentedProper=proPapa.proper;
      const explicitSunday=isExplicitIcrspNov08SundaySelection({
        win:globalThis,dateIso:resolvedMass.date
      });
      const sundayPapa=projectIcrspNov08SundayProPapaOrations({
        proper:presentedProper,date:resolvedMass.date,form,
        actualCelebrationId:arch()?.actualCelebration?.id??
          resolvedMass.celebrationId??null,
        votiveBasis:arch()?.votiveBasis??null,
        explicitInstituteSelection:explicitSunday
      });
      if(sundayPapa.status==="UNVERIFIED")
        throw Error("ICRSP_SUNDAY_PRO_PAPA_"+sundayPapa.reason);
      presentedProper=sundayPapa.proper;
      const contract=presentedProper?.data?.sourceOrdoExpectation??
        presentedProper?.sourceOrdoExpectation??null;
      if((explicitlySelected||explicitSunday)&&!contract)
        throw Error("ICRSP_VERIFIED_MASS_ORDO_CONTRACT_MISSING");
      requireMassOrdoCompleteness({
        proper:presentedProper,contract,date:resolvedMass.date,form,
        celebrationId:arch()?.actualCelebration?.id??
          resolvedMass.celebrationId??null,
        votiveBasis:arch()?.votiveBasis??null
      });
      let allSoulsSuccession=null;
      if(chosen?.allSoulsSuccession){
        const canonical=calendarResolution?.date===resolvedMass.date
          ?calendarResolution:await runtime()?.resolver?.resolveDay?.(resolvedMass.date);
        if(!is1962AllSoulsCalendarMass({
          ...resolvedMass,calendarDay:canonical?.day?.main
        },canonical?.proper))
          throw Error("RITUS_XIV_NON_AUTHENTIC_CALENDAR_SOURCE");
        if(chosen.allSoulsSuccession.massNumber!==allSoulsMassNumber||
           chosen.allSoulsSuccession.date!==resolvedMass.date)
          throw Error("RITUS_XIV_STALE_FOLIO_CIRCUMSTANCE");
        allSoulsSuccession=resolve1962AllSoulsSuccession({
          ...chosen.allSoulsSuccession,
          sourcePath:presentedProper?.data?.sourcePath??presentedProper?.sourcePath,
        });
      }
      const optional=fullMassPreflight?.composeRitesFor?.(resolvedMass,options)??null;
      return Object.freeze({...options,proper:presentedProper,rogationSelection,allSoulsSuccession,calendarResolution,
        ...(optional?{
          precedingRites:optional.precedingRites,
          followingActions:optional.followingActions,
        }:{}),
        celebrationForm:chosen?.form??options.celebrationForm});
    },
    openReader: openProductionReader,
  });
}

function showFailure(error, button = null) {
  console.error("R17 Mass entry blocked", error);
  document.documentElement.dataset.aoMassEngine = "r17-entry-blocked";
  const message = String(error?.message ?? error ?? "R17 Mass entry failed");
  if (button) {
    button.disabled = false;
    button.dataset.aoR17Error = "true";
    button.title = message;
  }
  const host = document.getElementById("ao-mass-flow-v1");
  if (host) {
    let note = host.querySelector(".aoR17EntryError");
    if (!note) {
      note = document.createElement("div");
      note.className = "aoBridgeNote aoR17EntryError";
      host.querySelector(".aoFlowActions")?.insertAdjacentElement("afterend", note);
    }
    note.textContent = message;
  }
}

export function installBrowserMassBridge({ pollMs = 80, maxPolls = 625 } = {}) {
  const shellFocusGuard=installShellFocusVisibilityGuard({doc:document,win:window});
  if (globalThis.AO_R17_BROWSER_ENTRY?.installed) return globalThis.AO_R17_BROWSER_ENTRY;
  const state = { installed: false, polls: 0, controller: null, rogationPreflight: null, fullMassPreflight: null, fullMassCatalogue: null, observedSource: null, localOrations: null, allSoulsMassChoice:null };
  function authenticAllSoulsMass(legacy){
    const day=runtimeState()?.resolution;
    if(!legacy||day?.date!==legacy.date||day.status!=="ready")return false;
    // The historical host still exposes the default first Mass, even
    // when the canonical Calendar has selected its second/third Proper.
    // Only the exact authoritative 1962 principal/Proper pair may decide.
    const principal=day.day?.main;
    if(!is1962AllSoulsCalendarMass({
      ...legacy,calendarDay:principal
    },day.proper))return false;
    const source=String(legacy.properSource??"");
    return !source||source==="Sancti/11-02m1"||
      source===String(day.proper?.data?.sourcePath??"");
  }
  function selectedAllSoulsMass(legacy){
    if(!authenticAllSoulsMass(legacy))return 1;
    const currentPath=String(runtimeState()?.resolution?.proper?.data?.sourcePath??"");
    const original=/^Sancti\/11-02m([123])$/.exec(currentPath);
    // A same-date Home formulary change invalidates the old Folio override.
    const override=state.allSoulsMassChoice;
    return override?.date===legacy?.date&&override?.baseSourcePath===currentPath
      ?override.number:Number(original?.[1]??1);
  }

  // Explicit Mass-prayer entry. The canonical R17 controller remains the sole
  // source-authorized Start Mass owner; Prayer never reconstructs a Mass plan.
  function currentFolioSelection(){
    const base=celebrationApi()?.getResolvedMass?.();
    if(!base)return null;
    return state.fullMassPreflight?.selectionFor?.(
      state.observedSource?.effectiveResolvedMass?.(base)??base)??null;
  }
  async function openFolioPrayer(route,{depth=null,language=null}={}){
    if(!["mass.prepare","mass.thanksgiving"].includes(route))return false;
    const selected=currentFolioSelection();
    const moment=route==="mass.prepare"?"before":"after";
    const selectedDepth=experiencePrayerDepth(moment,{
      before:selected?.beforeMass??"none",after:selected?.afterMass??"none"
    });
    const actualDepth=depth??selectedDepth;
    if(!actualDepth||!["brief","full"].includes(actualDepth))return false;
    const registry=globalThis.AO_MODULES;
    if(typeof registry?.open!=="function")return false;
    const result=await registry.open(route,{
      depth:actualDepth,
      language:language??selected?.readerLanguage??"en",
      ...(moment==="before"?{onContinue:async()=>{
        if(!state.controller)throw Error("MASS_CONTROLLER_UNAVAILABLE");
        return state.controller.enter();
      }}:{})
    });
    return result===true||result?.ok===true;
  }


  function tryInstall() {
    if (state.installed) return;
    state.polls += 1;
    if (!celebrationApi()?.getResolvedMass || !runtime()?.store) {
      if (state.polls < maxPolls) setTimeout(tryInstall, pollMs);
      return;
    }
    try {
      // Shared resolver owns the 1960-specific Prefatio rule. Do this before
      // preflight, Calendar/Mass source subscriptions and optional forms.
      // A missed source bootstrap must not be silently labeled repaired.
      state.pentecostSundaySource=installPentecostSunday1960PrefaceSource(window);
      if(!state.pentecostSundaySource.installed)
        console.warn("Two 1960 Sunday Preface source decisions unavailable",state.pentecostSundaySource.reason);
      state.rogationPreflight=mountRogationPreflight({
        doc:document,
        getResolvedMass:()=>celebrationApi().getResolvedMass(),
        resolveDay:typeof runtime()?.resolver?.resolveDay==="function"?
          (date)=>runtime().resolver.resolveDay(date):null,
        language:()=>runtimeState()?.language??"en"
      });
      // One Mass-preparation surface: actual celebration, alternate source
      // Proper, ceremonial form and optional real rites all live together.
      // Mount the source-owning host categories first; the alternative source
      // picker then occupies its dedicated slot, never a parallel screen.
      state.fullMassPreflight=mountFullMassPreflight({
         doc:document,
         getResolvedMass:()=>{
           const base=celebrationApi().getResolvedMass();
           return state.observedSource?.effectiveResolvedMass(base)??base;
         },
         onBeforeCategoryChange:()=>state.observedSource?.clear?.(),
         onOpenSourceProper:()=>state.observedSource?.open?.(),
         onOpenPrayerRoute:openFolioPrayer,
         // Reuse the resolved R17 preparation without opening or saving a reader.
         onPrepareMassTexts:()=>state.controller?.prepare?.(),

         getSourceGate:()=>state.observedSource?.preparationGate?.()??{ready:true,reason:null},
         getAllSoulsMassChoice:selectedAllSoulsMass,
         onAllSoulsMassChange:number=>{
           const base=celebrationApi()?.getResolvedMass?.();
           if(![1,2,3].includes(number)||!authenticAllSoulsMass(base))
             throw Error("ALL_SOULS_ALTERNATE_SELECTION_OUTSIDE_DAY");
           state.allSoulsMassChoice=Object.freeze({date:base.date,number,
             baseSourcePath:String(runtimeState()?.resolution?.proper?.data?.sourcePath??"")});
           state.fullMassPreflight?.refresh?.();
         },
         getLocalOrationSummary:()=>state.localOrations?.status?.()??null,
         getCalendarState:()=>runtimeState(),
         subscribeCalendarState:notify=>runtime()?.store?.subscribe?.(notify)??null,
         onOpenCalendar:async(date,view="day",host)=>{
           if(!host?.isConnected||!["day","picker","year"].includes(view))return false;
           const api=globalThis.AO_CALENDAR_APP_V1;
           if(!api?.openEmbedded)return false;
           // The Calendar is embedded in preparation; it must never replace
           // the selected Proper, ceremony form or the R17 reader.
           return api.openEmbedded(host,{view,onClose:()=>{
             const details=host.closest("[data-mass-calendar-details]");
             if(details)details.open=false;
           }});
         },
         // Settings donor is the only durable owner of remembered Today choices.
         getDefaultForm:()=>globalThis.AO_SETTINGS_DONOR_V4359?.snapshot?.()?.preferences?.mass?.todayChoices?.form
           ??arch()?.celebrationForm??runtimeState()?.settings?.massForm??"sung",
         getDefaultReaderMode:()=>globalThis.AO_SETTINGS_DONOR_V4359?.snapshot?.()?.preferences?.mass?.todayChoices?.readerMode
           ??mapLegacyFollowMode(arch()?.followMode??runtimeState()?.settings?.followMode??"vox"),
         getDefaultExperience:()=>{
           const saved=globalThis.AO_SETTINGS_DONOR_V4359?.snapshot?.()?.preferences?.mass?.todayChoices;
           return saved?{language:saved.readerLanguage,before:saved.beforeMass,after:saved.afterMass}:null;
         },
         language:()=>runtimeState()?.language??"en",
       });
      state.localOrations=mountObservedLocalOrationsPreflight({
        doc:document,
        getResolvedMass:()=>{
          const base=celebrationApi().getResolvedMass();
          return state.observedSource?.effectiveResolvedMass(base)??base;
        },
        getSelectedForm:()=>{
          const base=celebrationApi().getResolvedMass();
          return state.fullMassPreflight?.selectionFor?.(
            state.observedSource?.effectiveResolvedMass(base)??base)?.form;
        },
        getCalendarResolution:()=>runtimeState()?.resolution??null,
        subscribeCalendarState:notify=>runtime()?.store?.subscribe?.(notify)??null,
        language:()=>runtimeState()?.language??"en",
        mountTarget:()=>document.querySelector("[data-full-mass-reader-fieldset]"),
      });
      state.observedSource=mountObservedMassSourceSelector({
        doc:document,
        getResolvedMass:()=>celebrationApi().getResolvedMass(),
        mountTarget:()=>document.querySelector("[data-full-mass-source-slot]"),
        resolveDay:typeof runtime()?.resolver?.resolveDay==="function"
          ?date=>runtime().resolver.resolveDay(date):null,
        recoverProper:proper=>recoverReaderProperOmissions(proper,{
          hostResolver:runtime()?.resolver?.properResolver,
        }),
        language:()=>runtimeState()?.language??"en",
        onSelectionChange:()=>{
          state.fullMassPreflight?.refresh?.();
          state.localOrations?.refresh?.();
        },
      });
      state.fullMassPreflight.refresh();
       state.fullMassCatalogue=mountSourceOwnedMassCatalogue({
         doc:document,
         stage:()=>arch()?.stage,
         language:()=>runtimeState()?.language??"en",
       });
       state.controller = createBrowserMassController({
         rogationPreflight:state.rogationPreflight,
         fullMassPreflight:state.fullMassPreflight,
         observedSource:state.observedSource,
         localOrations:state.localOrations,
         getAllSoulsMassChoice:selectedAllSoulsMass,
       });
      state.installed = true;
      document.documentElement.dataset.aoR17MassBridge = "ready";
    } catch (error) {
      document.documentElement.dataset.aoR17MassBridge = "blocked";
      console.error(error);
    }
  }

  // Capture before the historical document listener. The final bridge owns
  // Start Mass whenever the modular controller is ready.
  window.addEventListener("click", (event) => {
    const button = event.target?.closest?.("[data-ao-start-live]");
    if (!button || !state.installed || !state.controller) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    button.disabled = true;
    delete button.dataset.aoR17Error;
    // The selected preparation is opened before R17, but can be skipped at
    // any prayer card. Direct entry remains unchanged when "none" is chosen.
    const before=currentFolioSelection();
    const depth=experiencePrayerDepth("before",{before:before?.beforeMass??"none"});
    const enter=depth
      ?openFolioPrayer("mass.prepare",{depth,language:before?.readerLanguage})
        .then(ok=>{if(!ok)throw Error("MASS_PREPARATION_PRAYERS_UNAVAILABLE")})
      :state.controller.enter();
    void Promise.resolve(enter)
      .catch((error) => showFailure(error, button))
      .finally(() => { if (button.isConnected) button.disabled = false; });
  }, true);

  async function startMassFromToday({allowSelectedDate=false}={}){
    // Entry is deliberately delegated to the same source-verifying R17
    // controller and optional preparation route as the sole host Start action.
    if(!state.installed||!state.controller)
      return Object.freeze({ok:false,reason:"MASS_CONTROLLER_NOT_READY"});
    if(hasResumableMass())
      return Object.freeze({ok:false,reason:"RESUME_EXISTING_MASS_FIRST"});
    const current=runtimeState();
    // Home may still hold yesterday's source after local midnight or a
    // restored Calendar selection. An off-day Mass requires an explicit
    // confirmation from H7, never a silent "today" handoff.
    const now=new Date(),civilToday=[now.getFullYear(),
      String(now.getMonth()+1).padStart(2,"0"),
      String(now.getDate()).padStart(2,"0")].join("-");
    if(current?.selectedDate!==civilToday&&allowSelectedDate!==true)
      return Object.freeze({ok:false,reason:"SELECTED_MASS_DATE_NOT_TODAY",
        selectedDate:current?.selectedDate??null,today:civilToday});
    if(current?.resolving||current?.resolution?.status!=="ready"||
       current?.resolution?.proper?.status!=="ready"||
       (current?.resolution?.date&&current.resolution.date!==current.selectedDate))
      return Object.freeze({ok:false,reason:"SELECTED_PROPER_NOT_READY"});
    // Prior versions silently omitted Asperges because their optional
    // Sunday selector defaulted to "no". Require the observer to attest
    // yes/no for an eligible Sung/Solemn Sunday, without fabricating a rite.
    if(state.fullMassPreflight?.status?.()?.aspersionDecisionRequired===true)
      return Object.freeze({ok:false,reason:"SUNDAY_ASPERSION_DECISION_REQUIRED"});
    const before=currentFolioSelection();
    const depth=experiencePrayerDepth("before",{before:before?.beforeMass??"none"});
    if(depth){
      const opened=await openFolioPrayer("mass.prepare",{depth,language:before?.readerLanguage});
      return Object.freeze({ok:Boolean(opened),reason:opened?null:"MASS_PREPARATION_PRAYERS_UNAVAILABLE"});
    }
    const prepared=await state.controller.enter();
    globalThis.AO_APP_SHELL_V1?.syncSurface?.("mass");
    return Object.freeze({ok:true,prepared});
  }
  globalThis.AO_R17_BROWSER_ENTRY = Object.freeze({
    version: VERSION,
    get installed() { return state.installed; },
    get polls() { return state.polls; },
    prepare: () => state.controller?.prepare?.(),
    enter: () => state.controller?.enter?.(),
    startFromToday: startMassFromToday,
    // Home's visible actual-Mass shortcuts must open the existing host
    // celebration chooser, which alone owns votive IDs and Proper selection.
    chooseCelebrationKind: kind => {
      if(!["VOTIVE","REQUIEM","NUPTIAL","OTHER","SOURCE_DATE","CALENDAR"].includes(kind))
        return Object.freeze({ok:false,reason:"UNSUPPORTED_MASS_CATEGORY"});
      if(!state.installed||!state.fullMassPreflight?.status?.()?.visible)
        return Object.freeze({ok:false,reason:"MASS_PREFLIGHT_NOT_VISIBLE"});
      try{
        const opened=state.fullMassPreflight.openCategory(kind)===true;
        return Object.freeze({ok:opened,reason:opened?null:"MASS_CATEGORY_NOT_OPENED"});
      }catch(error){
        return Object.freeze({ok:false,reason:String(error?.message??error)});
      }
    },
    selectTodayOption: (key,value) => state.fullMassPreflight?.setTodayChoice?.(key,value) === true,
    // Shell-only presentation reset: does not alter a Mass choice or R17.
    resetPreflightView: () => state.fullMassPreflight?.resetView?.() ?? false,
    // Read-only Formation projection. The host keeps exclusive ownership of
    // selection and Proper resolution; no preparation or reader activation.
    selectedStudyProper: () => {
      if(!state.installed)return null;
      try{
        const base=celebrationApi()?.getResolvedMass?.();
        const observed=state.observedSource?.selectionFor?.(base)??null;
        return selectedPreflightStudyProper({
          base,
          observedSelection:observed,
          observedStatus:state.observedSource?.status?.()??null,
          observedGate:state.observedSource?.preparationGate?.()??null,
          formSelection:state.fullMassPreflight?.selectionFor?.(observed?.legacy??base)??null,
          selectedCalendarDate:runtimeState()?.selectedDate??null,
          assemblyStatus:statusSnapshot()
        });
      }catch{return null}
    },
    hasResumable: () => hasResumableMass(),
    resume: () => resumePersistedMass(),
    suspend: () => suspendPersistedMass(),
    status: () => Object.freeze({
      installed: state.installed,
      rogationPreflightMounted:Boolean(state.rogationPreflight),
      observedMassSourceMounted:Boolean(state.observedSource),
      localOrations:state.localOrations?.status?.()??null,
      observedMassSelection:state.observedSource?.status?.()??null,
       fullMassPreflight:state.fullMassPreflight?.status?.()??null,
       fullMassCatalogue:state.fullMassCatalogue?.status?.()??null,
      sharedSundayPrefatio1960:state.pentecostSundaySource??null,
      polls: state.polls,
      hostApi: Boolean(celebrationApi()?.getResolvedMass),
      presentationOwner: "R17_NATIVE_PRODUCTION",
      runtime: Boolean(runtime()?.store),
      active: globalThis.AO_R17_ACTIVE_MASS ?? null,
      readerUiMode: globalThis.AO_R17_MASS_RUNTIME?.readerUiMode ?? readBrowserReaderUiMode(globalThis),
      nativeMounted: Boolean(globalThis.AO_R17_NATIVE_READER_PREVIEW?.root?.isConnected),
      resumable: hasResumableMass(),
      uiOwner: globalThis.AO_R17_MASS_RUNTIME?.uiOwner ?? null,
      fallbackReason: globalThis.AO_R17_MASS_RUNTIME?.previewFallbackReason ?? null,
      shellFocusGuard: shellFocusGuard?.installed === true,
      appShellBridge: globalThis.AO_APP_SHELL_V1?.installed === true,
    }),
  });

  tryInstall();
  if (!state.installed && typeof window?.addEventListener === "function" && typeof document !== "undefined" && document.readyState !== "complete") {
    window.addEventListener("load", () => {
      if (!state.installed && state.polls < maxPolls) tryInstall();
    }, { once: true });
  }
  return globalThis.AO_R17_BROWSER_ENTRY;
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  const installFinalBrowserBridges = () => {
    installAppShellBridge();
    installBrowserMassBridge();
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installFinalBrowserBridges, { once: true });
  } else {
    installFinalBrowserBridges();
  }
}
