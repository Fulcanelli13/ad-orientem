// Ad Orientem · art resolver (v1.0). One deterministic waterfall for every painting:
//   (a) EXACT     an approved dated/exact image handed in by the caller (e.g. the repo's
//                 approved2026HomeArtwork / approvedClassIHeroForDate result)
//   (b) SLOT      the repo editorial slot (267-slot master) resolved by the repo's own
//                 resolvePrayerEditorialArtwork → a RELEASED exact photo; in the prototype
//                 an owner-approved prototype image of the same approved WORK may stand in,
//                 flagged PROTOTYPE_PHOTO_REPO_GATE_PENDING (production: allowPrototype:false)
//   (c) ROTATION  a theme pool made ONLY of repo-released photos, picked by date + slot,
//                 never the same painting on two consecutive days for one slot
//   (d) FALLBACK  a typographic monogram that names the approved work when there is one
// Never a borrowed or unapproved painting, never a broken image, never a silent blank.
// Framing: artFrameMode (cover within 1.38× of the frame ratio, else contain on a
// blurred field of the same painting). Settings: html[data-ao-sacred-art-v1] = full |
// subtle | minimal | text-only (minimal shows the monogram; text-only removes the frame).
// v2 (Wave 1): rotation obeys each slot's repo rotation code; registerSlotImages() lets a
// build bind a local photograph of a slot's APPROVED work by slotId (never another work).
import {ART_REGISTRY as A} from "./art-registry.data.js";
import {artFrameMode} from "../pray/art-frame.js";
export {artFrameMode};

const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const fromReleased=(id,tier,extra={})=>{const r=A.released[id];if(!r)return null;
  return {tier,state:"REPO_RELEASED_PHOTO",image:{src:r.src,w:r.w,h:r.h},
    credit:{artist:r.artist,title:r.title,source:r.source,rights:r.rights,changes:r.changes,id:r.id,releasePr:r.releasePr},...extra}};
const fromPrototype=(key,tier,extra={})=>{const p=A.prototype[key];if(!p)return null;
  return {tier,state:"PROTOTYPE_PHOTO_REPO_GATE_PENDING",image:{src:p.src,w:p.w,h:p.h},
    credit:{artist:p.artist,title:p.title,source:null,rights:null,changes:null,id:"prototype:"+key},
    notice:{en:"Approved work · this photograph has not yet passed the repo’s photo-publication gate.",fr:"Œuvre approuvée · cette photographie n’a pas encore franchi la validation de publication du dépôt."},...extra}};
/* ---- slot image adapter: {slotId:{src,w,h,keyframes?,credit?}} — only for slots whose repo
   state names an approved work (APPROVED_EXACT_PHOTO_PENDING / PUBLISHED_EXACT_PHOTO /
   PROTECTED_EXISTING_COVER); holds, provisional and unverified slots are refused. */
const LOCAL=new Map();
const BINDABLE=/^(APPROVED_EXACT_PHOTO_PENDING|PUBLISHED_EXACT_PHOTO|PROTECTED_EXISTING_COVER)$/;
export function registerSlotImages(map={}){
  const out={bound:[],refused:[]};
  for(const [slotId,img] of Object.entries(map)){
    const s=A.slots[slotId];
    if(!s||!BINDABLE.test(s.state)||!s.work||!img?.src){out.refused.push({slotId,state:s?.state||"UNKNOWN_SLOT"});continue}
    LOCAL.set(slotId,{src:img.src,w:+img.w||0,h:+img.h||0,keyframes:img.keyframes||null,license:img.license||null,licenseUrl:img.licenseUrl||null,sourcePage:img.sourcePage||null});out.bound.push(slotId);
  }
  return out;
}
export const slotImageBound=id=>LOCAL.has(id);
const fromLocal=(slotId,extra={})=>{const L=LOCAL.get(slotId),s=A.slots[slotId];if(!L)return null;
  return {tier:"SLOT",state:"LOCAL_PHOTO_OF_APPROVED_WORK",slot:slotId,image:{src:L.src,w:L.w,h:L.h},keyframes:L.keyframes,
    credit:{artist:s.work.artist,title:s.work.title,source:L.sourcePage||s.work.source||null,rights:L.license,rightsUrl:L.licenseUrl,changes:null,id:"slot:"+slotId},
    notice:{en:"Approved work · local photograph bound by slot; the repo’s photo-publication gate is still pending.",fr:"Œuvre approuvée · photographie locale liée à l’emplacement ; la validation de publication du dépôt reste en attente."},...extra}};
/* ---- rotation rules from the repo's slot codes */
export const ROTATION_RULES={
  FIXED_SELECTED_COVER_NO_ROTATION:{rotate:false,why:"one chosen cover"},
  FIXED_UNTIL_MEANINGFUL_NEXT_STAGE_STATION_MYSTERY_OR_DAY:{rotate:false,why:"changes only with the stage, station, mystery or day (one slot per stage)"},
  ROTATE_ONLY_MULTIPLE_SAME_OCCASION_EXPLICITLY_APPROVED_WORKS:{rotate:"same-occasion",why:"rotates only among works explicitly approved for the same occasion"},
  DO_NOT_ENABLE_ROTATION_FROM_DERIVED_POOL:{rotate:false,why:"no derived pool may be rotated in"}
};
function occasionPool(slotId){
  const s=A.slots[slotId];if(!s)return[];
  return Object.entries(A.slots).filter(([id,x])=>x.label===s.label&&x.kind===s.kind&&x.rotation===s.rotation&&(x.released&&x.state==="PUBLISHED_EXACT_PHOTO"||LOCAL.has(id))).map(([id])=>id);
}
export function dayKey(d=new Date()){const x=d instanceof Date?d:new Date(d+"T12:00:00");return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0")}
function rotate(pool,slot,date){
  if(!pool?.length)return null;
  const k=dayKey(date),pick=d=>pool[hash(dayKey(d)+"|"+slot)%pool.length];
  let id=pick(k);
  const prev=new Date(new Date(k+"T12:00:00").getTime()-864e5);
  if(pool.length>1&&id===pick(prev))id=pool[(pool.indexOf(id)+1)%pool.length];
  return id;
}
/** @param ctx {exact?, slot?, mystery?, theme?, date?, allowPrototype?} */
export function resolveArt(ctx={}){
  const allowProto=ctx.allowPrototype!==false;
  // (a) exact/dated — the caller passes the repo's approved dated result untouched
  if(ctx.exact?.image)return {tier:"EXACT",state:ctx.exact.selectionKind||"APPROVED_DATED",
    image:{src:ctx.exact.image,w:ctx.exact.w,h:ctx.exact.h},credit:{artist:ctx.exact.artist,title:ctx.exact.title,source:ctx.exact.source,rights:ctx.exact.rights}};
  // (b) slot / mystery
  let approvedWork=null,slotState=null;
  if(ctx.mystery){
    const m=A.rosary[ctx.mystery];
    if(m){approvedWork=m.approvedWork;slotState=m.state;
      if(m.slot&&LOCAL.has(m.slot))return fromLocal(m.slot,{approvedWork,flag:m.flag});
      if(m.display?.kind==="released")return fromReleased(m.display.released,"SLOT",{approvedWork,slot:m.slot,flag:m.flag});
      if(m.display?.kind==="prototype"&&allowProto)return fromPrototype(m.display.image,"SLOT",{approvedWork,slot:m.slot});}
  }
  if(ctx.slot){
    const s=A.slots[ctx.slot];
    if(s){approvedWork=approvedWork||s.work;slotState=slotState||s.state;
      const rule=ROTATION_RULES[s.rotation];
      if(rule?.rotate==="same-occasion"){const pool=occasionPool(ctx.slot);
        if(pool.length>1){const id=rotate(pool,ctx.slot,ctx.date||new Date());return LOCAL.has(id)?fromLocal(id,{approvedWork,tier:"ROTATION",rotation:s.rotation}):fromReleased(A.slots[id].released,"ROTATION",{approvedWork,slot:id,rotation:s.rotation})}}
      if(LOCAL.has(ctx.slot))return fromLocal(ctx.slot,{approvedWork});
      if(s.state==="PUBLISHED_EXACT_PHOTO"&&s.released)return fromReleased(s.released,"SLOT",{approvedWork,slot:ctx.slot});
      if(s.prototypeImage&&allowProto&&!/HOLD|PROVISIONAL|UNVERIFIED/.test(s.state))return fromPrototype(s.prototypeImage,"SLOT",{approvedWork,slot:ctx.slot});}
  }
  // (c) rotation — released photos only
  const slotRule=ctx.slot&&A.slots[ctx.slot]?ROTATION_RULES[A.slots[ctx.slot].rotation]:null;
  if(ctx.theme&&!(slotRule&&slotRule.rotate===false)&&!(slotRule&&slotRule.rotate==="same-occasion")){
    const pool=ctx.theme==="weekday"?A.pools.weekday[new Date(dayKey(ctx.date)+"T12:00:00").getDay()]:A.pools[ctx.theme];
    const id=rotate(pool,ctx.slot||ctx.theme,ctx.date||new Date());
    if(id)return fromReleased(id,"ROTATION",{pool:ctx.theme,approvedWork,slotState});
  }
  // (d) fallback
  return {tier:"FALLBACK",state:slotState||"NO_APPROVED_ART",image:null,credit:null,approvedWork,
    hold:/HOLD/.test(slotState||"")};
}

/* ---------- rendering ---------- */
const pref=()=>document.documentElement.getAttribute("data-ao-sacred-art-v1")||"full";
export function monogramHTML(r,lang="en",{label}={}){
  const L=(en,fr)=>lang==="fr"?fr:en,w=r?.approvedWork;
  const line=w?(r.hold?L("Editorial hold · no painting chosen","En attente éditoriale · aucune peinture retenue")
    :L("Approved: ","Approuvée : ")+[w.artist,w.title].filter(Boolean).join(" · ")+" — "+L("photograph pending","photographie en attente"))
    :L("No approved painting yet","Pas encore de peinture approuvée");
  return `<div class="aoArtMono" role="img" aria-label="${esc(label||line)}"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" stroke-width=".8" opacity=".5"/><path d="M32 12v40M20 24h24" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="32" cy="32" r="22" fill="none" stroke="currentColor" stroke-width=".5" stroke-dasharray="1.5 3" opacity=".55"/></svg>
    <b>${esc(label||L("PAINTING TO COME","PEINTURE À VENIR"))}</b><small>${esc(line)}</small></div>`;
}
/** Render into a frame element. Returns the resolution. */
export function renderArt(el,r,{lang="en",viewer=true,label}={}){
  el.classList.add("aoArtFrame");el.innerHTML="";el.dataset.artTier=r.tier;el.dataset.artState=r.state;
  if(pref()==="text-only"){el.hidden=true;return r}el.hidden=false;
  if(!r.image||pref()==="minimal"){el.innerHTML=monogramHTML(r,lang,{label});return r}
  const fw=el.clientWidth||390,fh=el.clientHeight||520,mode=artFrameMode(r.image.w,r.image.h,fw,fh);
  el.dataset.fit=mode;
  el.innerHTML=`${mode==="contain"?`<span class="aoArtBk" style="background-image:url('${esc(r.image.src)}')"></span>`:""}<img src="${esc(r.image.src)}" alt="${esc(r.credit.artist+" · "+r.credit.title)}" decoding="async">${viewer?`<button type="button" class="aoArtView" aria-label="${lang==="fr"?"Voir l’œuvre et ses crédits":"View the artwork and its credits"}">⤢</button>`:""}`;
  const img=el.querySelector("img");img.onerror=()=>{el.innerHTML=monogramHTML(r,lang,{label})};
  if(viewer)el.querySelector(".aoArtView").onclick=e=>{e.stopPropagation();openViewer(r,lang)};
  return r;
}
export function openViewer(r,lang="en"){
  const L=(en,fr)=>lang==="fr"?fr:en;document.querySelector(".aoArtViewer")?.remove();
  const d=document.createElement("div");d.className="aoArtViewer";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");
  const c=r.credit||{};
  d.innerHTML=`<div class="aoArtViewerImg">${r.image?`<img src="${esc(r.image.src)}" alt="${esc(c.artist+" · "+c.title)}">`:monogramHTML(r,lang)}</div>
   <div class="aoArtViewerCap"><b>${esc(c.title||"")}</b><span>${esc(c.artist||"")}</span>
    ${c.source?`<a href="${esc(c.source)}" target="_blank" rel="noopener noreferrer">${L("Original source","Source originale")} ↗</a>`:""}
    ${c.rights?`<small>${esc(c.rights)}</small>`:""}${c.changes?`<small>${esc(c.changes)}</small>`:""}
    ${r.notice?`<small class="n">${esc(r.notice[lang]||r.notice.en)}</small>`:""}
    <small class="t">${esc(r.tier)} · ${esc(r.state)}</small></div>
   <button type="button" class="aoArtViewerX" aria-label="${L("Close","Fermer")}">×</button>`;
  d.querySelector(".aoArtViewerX").onclick=()=>d.remove();
  d.addEventListener("keydown",e=>{if(e.key==="Escape")d.remove()});
  document.body.appendChild(d);d.querySelector(".aoArtViewerX").focus();
}
export const artMode=pref;
export const ART_RESOLVER_SCHEMA="AO_ART_RESOLVER_UI_V2";
export const artRegistry=A;
