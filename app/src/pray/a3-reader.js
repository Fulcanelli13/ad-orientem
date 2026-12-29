/* Ad Orientem · A3 "The painting" reader for Litanies and the Office of the Dead.
   Port of the approved A3 renderer (Essential prayers · 3 · The painting) and of
   src/pray/claude-painting-a3*.js (PR #2906): full-viewport painting, overlaid
   text, tap-to-swap Latin ⇄ vernacular, ◐ to see the painting alone, rail.
   Modes: Cinematic | Veil | Focus. Auto layout uses the repo's a3ReadingLayout.
   Focus passages are SOURCE line/verse boundaries only — no punctuation heuristics. */
import {a3ReadingLayout} from "./claude-painting-a3-experience.js";
import {A3_LITANIES,A3_OFFICE_DEAD,A3_PSALMS} from "./a3-documents.data.js";
import {artFrameMode} from "./art-frame.js";
import {monogramHTML,resolveArt,registerSlotImages} from "../art/art-resolver-ui.js";
import {SLOT_IMAGES} from "../art/slot-images.js";
registerSlotImages(SLOT_IMAGES);
const slotArt=id=>{const r=resolveArt({slot:id});return r?.image?.src?{src:r.image.src,w:r.image.w,h:r.image.h,artist:r.credit?.artist||"",title:r.credit?.title||""}:null};

const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const Q=(window.AO&&AO.params)||Object.fromEntries(new URLSearchParams(location.search));
const S={lang:Q.lang==="fr"?"fr":"en",doc:Q.doc==="office"?"office":Q.doc==="psalms"?"psalms":"litany",i:Math.max(0,+(Q.i||0)||0),mode:null,face:"la",step:0,view:false,lowered:false};
const T=(en,fr)=>S.lang==="fr"?fr:en;
const root=$("#a3");

/* ---------- litany rows: invocation / response (Choir) ---------- */
// Matched on an accent-folded copy (same length), so "miserére nobis" is recognised too.
const RESP={
 la:/,?\s*(miserere nobis|ora pro nobis|orate pro nobis|parce nobis,? (?:Domine|Jesu)|exaudi nos,? (?:Domine|Jesu)|libera nos,? (?:Domine|Jesu))\.?$/i,
 en:/,?\s*(have mercy on us|pray for us|spare us,? O (?:Lord|Jesus)|graciously hear us,? O (?:Lord|Jesus)|deliver us,? O (?:Lord|Jesus))\.?$/i,
 fr:/,?\s*(ayez pitie de nous|priez pour nous|pardonnez-nous,? (?:Seigneur|o Jesus|Jesus)|exaucez-nous,? (?:Seigneur|o Jesus|Jesus)|delivrez-nous,? (?:Seigneur|o Jesus|Jesus))\.?$/i};
const fold=t=>[...t].map(c=>c.normalize("NFD")[0]).join("");
function litRow(line,lang){
 if(!line.trim())return {gap:true};
 const vr=line.match(/^([℣℟])\.?\s*(.*)$/);if(vr)return {vr:vr[1],inv:vr[2]};
 const dash=line.split(/\s+—\s+/);
 if(dash.length===2)return {inv:dash[0].replace(/,\s*$/,""),resp:dash[1].replace(/\.$/,"")};
 const m=fold(line).match(RESP[lang]||RESP.en);
 if(m&&m.index>0){const st=m.index+m[0].indexOf(m[1]);return {inv:line.slice(0,m.index),resp:line.slice(st,st+m[1].length)}}
 return {inv:line};
}
const rowHtml=r=>r.gap?`<div class="lr gap"></div>`:`<div class="lr" ${r.resp?`data-resp="${esc(r.resp)}"`:""}>${r.vr?`<span class="vr">${r.vr}</span>`:""}${esc(r.inv)}${r.resp?`, <span class="r">${esc(r.resp)}</span>`:""}</div>`;

/* ---------- Office of the Dead blocks ---------- */
const LAB={la:{ant:"Ant."},en:{ant:"Ant."},fr:{ant:"Ant."}};
function inline(x){return esc(x).replace(/\*/g,'<span class="ast">*</span>').replace(/\s\+\s/g,' <span class="crs">✠</span> ').replace(/\((\d+[a-z]?)\)/g,'<span class="sub">$1</span>')}
function blockHtml(b,lang){
 if(b.t==="ant")return `<div class="ob ant"><span class="lab">${LAB[lang].ant}</span>${inline(b.x)}</div>`;
 if(b.t==="v")return `<div class="ob v">${b.n?`<span class="n">${esc(b.n)}</span>`:""}${inline(b.x)}</div>`;
 if(b.t==="title")return `<div class="ob title">${esc(b.x)}</div>`;
 if(b.t==="rub")return `<div class="ob rub">${esc(b.x)}</div>`;
 if(b.t==="V"||b.t==="R")return `<div class="ob"><span class="lab">${b.t==="V"?"℣.":"℟."}</span>${inline(b.x)}</div>`;
 if(b.t==="note")return "";
 return `<div class="ob">${inline(b.x)}</div>`;
}
const passageOf=(b,lang)=>b.t==="note"||b.t==="title"?null:blockHtml(b,lang);

/* ---------- the documents in this set ---------- */
const OFFICE_T={ps:n=>({la:`Psalmus ${n}`,en:`Psalm ${n}`,fr:`Psaume ${n}`}),versum:{la:"Versiculus",en:"The Versicle",fr:"Le verset"},
 magnificat:{la:"Ad Magnificat",en:"At the Magnificat",fr:"Au Magnificat"},oratio:{la:"Oratio",en:"The Prayer",fr:"L’oraison"}};
function items(){
 if(S.doc==="litany")return A3_LITANIES.map(d=>{
  const vern=d.text[S.lang]?S.lang:"en";
  const face=lang=>(d.text[lang]||[]).map(l=>litRow(l,lang));
  const urls=d.source.urls?Object.entries(d.source.urls).map(([k,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener" style="color:var(--ao-gold2)">${esc(k)}</a>`).join(" · "):"";
  const latinOnly=!d.text.en&&!d.text.fr;
  const art=d.art||(d.id==="litany_saints_1962"?slotArt("COV-pray.litany_saints"):null);
  return {eyb:d.latinTitle,title:d.title[S.lang],art,vern:latinOnly?S.lang:vern,missingVern:!latinOnly&&!d.text[S.lang],latinOnly,choir:true,noLatin:!d.text.la,flag:d.flag?d.flag[S.lang]:"",
   faces:{la:face("la").map(rowHtml).join(""),vern:face(vern).map(rowHtml).join("")},
   passages:{la:face("la").filter(r=>!r.gap).map(rowHtml),vern:face(vern).filter(r=>!r.gap).map(rowHtml)},
   source:`<p>${esc(d.source.en)}${d.source.url?` · <a href="${esc(d.source.url)}" target="_blank" rel="noopener" style="color:var(--ao-gold2)">${T("source","source")}</a>`:""}${urls?` · ${urls}`:""}</p>${d.source.note?`<p>${esc(d.source.note)}</p>`:""}<p>${T("Text owner: ","Propriétaire du texte : ")}<code>${esc(d.source.owner)}</code></p>`};
 });
 if(S.doc==="psalms"){const P=A3_PSALMS;
  return P.pages.map((p,k)=>{const vern=S.lang,ch=p.chapters[vern],src=p.src[vern];
   const art=(k===5||p.psalm===129)?slotArt("STG-pray.penitential_psalms-06"):null;
   return {eyb:"PSALMI PŒNITENTIALES",title:T(`Psalm ${p.psalm}`,`Psaume ${p.psalm}`),sub:T(`${k+1} of 7 · Vulgate numbering`,`${k+1} sur 7 · numérotation de la Vulgate`),art,vern,noLatin:true,choir:false,
    faces:{la:"",vern:p.body[vern].map(b=>blockHtml(b,vern)).join("")},
    passages:{la:[],vern:p.body[vern].map(b=>passageOf(b,vern)).filter(Boolean)},
    flag:vern==="fr"?`Crampon 1923 · Ps ${ch} dans sa numérotation hébraïque · témoin de source non collationné, pas un psautier liturgique certifié.`:`Douay–Rheims (Challoner) · uncollated source witness, not a certified liturgical Psalter.`,
    source:`<p>${T("Text owner: ","Propriétaire du texte : ")}<code>${esc(P.owner)}</code> · ${esc(src.sourceRepository)}${src.sourceCommit?` @ <code>${esc(src.sourceCommit.slice(0,8))}</code>`:""} · ${esc(src.sourcePath)}</p><p>${esc(P.status.verification)}. ${T("No Latin is shown: the repo holds no Vulgate text for these psalms.","Pas de latin : le dépôt ne contient pas le texte de la Vulgate pour ces psaumes.")}</p>`};
  });
 }
 const O=A3_OFFICE_DEAD;
 return O.pages.map(p=>{
  const t=p.psalm?OFFICE_T.ps(p.psalm):OFFICE_T[p.key];
  const vern=S.lang;
  return {eyb:O.latinTitle,title:t[S.lang]+(S.lang==="en"&&p.psalm?"":""),sub:t.la,art:O.art,vern,choir:false,
   faces:{la:p.body.la.map(b=>blockHtml(b,"la")).join(""),vern:p.body[vern].map(b=>blockHtml(b,vern)).join("")},
   passages:{la:p.body.la.map(b=>passageOf(b,"la")).filter(Boolean),vern:p.body[vern].map(b=>passageOf(b,vern)).filter(Boolean)},
   note:p.body.la.some(b=>b.t==="note")?T("Shown from the staged source: the Fidelium Deus. The preces before it (Pater noster, A porta inferi) are not yet resolved there.","D’après la source préparée : le Fidelium Deus. Les prières qui le précèdent (Pater noster, A porta inferi) n’y sont pas encore résolues."):"",
   staged:true,
   source:`<p>${T("Research-staged source, not yet a published reader","Source en préparation, pas encore un lecteur publié")} · ${esc(O.source.project)} @ <code>${esc(O.source.commit.slice(0,8))}</code> · ${esc(O.source.license)}</p><p>${esc(O.source.basis)} · ${T("Psalm 145 omitted (1960); Requiem æternam in place of the Gloria Patri.","Psaume 145 omis (1960) ; Requiem æternam au lieu du Gloria Patri.")}</p><p>${T("Text owner: ","Propriétaire du texte : ")}<code>${esc(O.source.owner)}</code></p>`};
 });
}

/* ---------- render ---------- */
let IT=[];
function render(){
 IT=items();if(S.i>=IT.length)S.i=0;const it=IT[S.i];
 if(it.noLatin)S.face="vern";if(it.latinOnly)S.face="la";const oneFace=it.noLatin||it.latinOnly;
 const hasArt=!!(it.art&&it.art.src);
 const frame=hasArt?artFrameMode(it.art.w,it.art.h,root.clientWidth||390,root.clientHeight||844):"contain";
 const vernName=it.vern==="fr"?"FRANÇAIS":"ENGLISH";
 const credit=hasArt?[it.art.artist,it.art.title].filter(Boolean).join(" · "):(S.doc==="psalms"?T("No approved painting for these psalms yet","Pas encore de peinture approuvée pour ces psaumes"):T("No approved painting for this litany yet","Pas encore de peinture approuvée pour ces litanies"));
 const pages=it.passages[S.face==="la"?"la":"vern"];if(S.step>=pages.length)S.step=pages.length-1;
 root.classList.toggle("has-choir",!!it.choir&&S.mode!=="focus");
 root.innerHTML=`${hasArt?`<div class="ambient" style="background-image:url('${it.art.src}')"></div>
 <img class="bg ${frame}" src="${it.art.src}" alt="${esc(credit)}" draggable="false" decoding="async">`:`<div class="bg mono aoArtFrame">${monogramHTML({tier:"FALLBACK"},S.lang,{label:T("PAINTING TO COME","PEINTURE À VENIR")})}</div>`}
 <div class="sh"></div><div class="veil"></div>
 <div class="top"><button class="ao-icb" data-a="back" aria-label="${T("Back","Retour")}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>
  <div class="modes" role="group" aria-label="${T("Reading mode","Mode de lecture")}">
   <button data-a="mode" data-v="cinematic">${T("Cinematic","Cinéma")}</button><button data-a="mode" data-v="veil">${T("Veil","Voile")}</button><button data-a="mode" data-v="focus">${T("Focus","Méditer")}</button></div>
  <button class="ao-icb vtog" data-a="view" aria-pressed="${S.view}" aria-label="${T("See the painting alone","Voir le tableau seul")}" title="${T("See the painting","Voir le tableau")}">◐</button></div>
 <div class="ct">
  <span class="eyb">${esc(String(it.eyb).toUpperCase())}</span>
  <h2>${esc(it.title)}</h2>
  <button class="lift" data-a="lift" aria-label="${S.lowered?T("Lift the prayer","Relever la prière"):T("Lower the prayer","Abaisser la prière")}">${S.lowered?"⌄":"⌃"}</button>
  ${it.note?`<p class="note">${esc(it.note)}</p>`:""}
  ${it.flag?`<p class="note flag" data-source-flag>${esc(it.flag)}</p>`:""}
  ${it.missingVern?`<p class="note">${T("English text is not available in this source; the available source language is shown.","Texte français indisponible dans cette source ; seule la langue conservée est affichée.")}</p>`:""}
  <div class="tx" id="tx" role="region" aria-label="${esc(it.title)}">
   <div class="sw ${S.face==="vern"?"v":""} ${oneFace?"nolat":""}" ${oneFace?"":'data-a="swap" role="button" tabindex="0"'} aria-pressed="${S.face==="vern"}" aria-label="${T("Switch between Latin and translation","Basculer entre le latin et la traduction")}">
    <div class="st"><div class="a" lang="la" aria-hidden="${S.face==="vern"}">${it.faces.la}</div><div class="b" lang="${it.vern}" aria-hidden="${S.face!=="vern"}">${it.faces.vern}</div></div>
    <div class="hint"><span class="ha">TAP · ${vernName}</span><span class="hb">TAP · LATINE</span></div></div>
  </div>
  <div class="focus" aria-label="${T("Contemplative reading","Lecture contemplative")}">
   ${oneFace?"":`<button class="tr" data-a="ftr">${S.face==="la"?vernName:"LATINE"}</button>`}
   <button class="stage" data-a="fnext" aria-label="${T("Next passage","Passage suivant")}"><span class="pv" lang="${S.face==="la"?"la":it.vern}">${pages[S.step]||""}</span></button>
   <div class="pg">${S.step+1} / ${pages.length}</div><div class="fh">${S.step===pages.length-1?T("END","FIN"):T("TAP · CONTINUE","TOUCHEZ · CONTINUER")}</div>
  </div>
  <div class="cr">${esc(credit)}${it.staged?` · <span style="color:var(--ao-gold2)">${T("research-staged text","texte en préparation")}</span>`:""}</div>
  <details class="src"><summary>ⓘ ${T("Source","Source")}</summary>${it.source}</details>
 </div>
 ${it.choir?`<div class="choir" aria-live="polite"><span class="r">℟.</span><span class="v" id="choirV"></span><span class="k">${T("ALL","TOUS")}</span></div>`:""}
 <div class="rail" aria-label="${T("In this set","Dans cette série")}">${IT.map((x,k)=>`<button data-a="open" data-v="${k}" aria-current="${k===S.i}" aria-label="${esc(x.title)}"><i></i></button>`).join("")}</div>`;
 root.classList.toggle("view",S.view);root.classList.toggle("lowered",S.lowered);
 applyMode();
 const tx=$("#tx");if(tx)tx.addEventListener("scroll",choir,{passive:true});
 choir();
 if(window.AO)AO.chrome({tabbar:false});
}
function applyMode(){
 let mode=S.mode;
 if(!mode){const face=$(S.face==="vern"?".sw .b":".sw .a");const th=face?face.scrollHeight:0;mode=a3ReadingLayout(th,root.clientHeight||844)}
 root.dataset.mode=mode;
 root.querySelectorAll("[data-a=mode]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===mode)));
 root.classList.toggle("has-choir",root.querySelector(".choir")&&mode!=="focus");
 const ch=$(".choir");if(ch)ch.style.display=mode==="focus"?"none":"";
}
function choir(){
 const v=$("#choirV");if(!v)return;const tx=$("#tx");const face=$(S.face==="vern"?".sw .b":".sw .a");if(!tx||!face)return;
 const top=tx.getBoundingClientRect().top;let resp=null;
 for(const r of face.querySelectorAll(".lr[data-resp]")){if(r.getBoundingClientRect().bottom>top+4){resp=r.dataset.resp;break}}
 v.textContent=resp||"—";
}
root.addEventListener("click",e=>{
 const a=e.target.closest("[data-a]");if(!a)return;const k=a.dataset.a;
 if(k==="back"){if(S.view){S.view=false;root.classList.remove("view");return}window.AO?AO.back():history.back();return}
 if(k==="mode"){S.mode=a.dataset.v;S.step=0;applyMode();return}
 if(k==="view"){S.view=!S.view;root.classList.toggle("view",S.view);a.setAttribute("aria-pressed",String(S.view));return}
 if(k==="lift"){S.lowered=!S.lowered;root.classList.toggle("lowered",S.lowered);a.textContent=S.lowered?"⌄":"⌃";return}
 if(k==="swap"){S.face=S.face==="la"?"vern":"la";a.classList.toggle("v",S.face==="vern");a.setAttribute("aria-pressed",String(S.face==="vern"));
  a.querySelector(".a").setAttribute("aria-hidden",String(S.face==="vern"));a.querySelector(".b").setAttribute("aria-hidden",String(S.face!=="vern"));choir();return}
 if(k==="ftr"){S.face=S.face==="la"?"vern":"la";S.step=0;const m=S.mode;render();S.mode=m;applyMode();return}
 if(k==="fnext"){const n=IT[S.i].passages[S.face==="la"?"la":"vern"].length;S.step=Math.min(n-1,S.step+1);const m=S.mode;render();return}
 if(k==="open"){S.i=+a.dataset.v;S.step=0;S.lowered=false;render();return}
});
root.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.closest("[data-a=swap]")){e.preventDefault();e.target.closest("[data-a=swap]").click()}});
if(window.AO)AO.on(m=>{if(m.type==="settings"&&m.lang&&m.lang!==S.lang){S.lang=m.lang;render()}});
addEventListener("resize",()=>{if(!S.mode)applyMode()});
document.fonts?.ready?.then(()=>{if(!S.mode)applyMode()});
render();
window.__a3={S,render,applyMode};
