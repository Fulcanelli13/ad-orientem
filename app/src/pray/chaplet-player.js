/* Ad Orientem · chaplet player (Format 2 · chaplets).
   Texts: src/pray/chaplets.data.js, generated from the repo's chaplet owners
   (devotional-methods-v1 · five-wounds-chaplet.v1 · little-crown-b30). Nothing is added:
   no opening or closing prayer, medal prayer, Gloria or indulgence the owners exclude.
   Art: the repo's editorial slot for each stage through the art engine (released photo →
   approved work → monogram naming the approved work); never a borrowed painting.
   The bead strand counts the prayers of the current set; where a prayer is said without
   a bead (Divine Mercy opening and conclusion) it is drawn as a ring, not a bead. */
import {CHAPLETS} from "./chaplets.data.js";
import {resolveArt,renderArt,openViewer,registerSlotImages} from "../art/art-resolver-ui.js";
import {SLOT_IMAGES} from "../art/slot-images.js";
registerSlotImages(SLOT_IMAGES);

const Q=(window.AO&&AO.params)||Object.fromEntries(new URLSearchParams(location.search));
const ORDER=["mercy","wounds","little","sorrows"];
const S={lang:Q.lang==="fr"?"fr":"en",c:CHAPLETS[Q.c]&&!CHAPLETS[Q.c].inPreparation?Q.c:null,i:0,done:false,view:false,fromPick:!Q.c};
const T=(en,fr)=>S.lang==="fr"?fr:en,L=o=>o?(o[S.lang]??o.en):"";
const $=s=>document.querySelector(s),esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
const root=$("#ch"),body=$("#body"),art=$("#art");
const key=c=>"ao.chaplet."+c;
function restore(){try{const v=JSON.parse(sessionStorage.getItem(key(S.c))||"null");if(v&&Number.isInteger(v.i))S.i=Math.min(v.i,CHAPLETS[S.c].steps.length-1)}catch(e){}}
function save(){try{sessionStorage.setItem(key(S.c),JSON.stringify({i:S.i}))}catch(e){}}
if(S.c){S.i=Math.max(0,Math.min(+Q.i||0,CHAPLETS[S.c].steps.length-1));if(!Q.i)restore()}

let artSlot=null;
function paint(slot){
 if(slot===artSlot)return;artSlot=slot;
 const r=resolveArt({slot});renderArt(art,r,{lang:S.lang,label:T("PAINTING TO COME","PEINTURE À VENIR")});
 art.dataset.slot=slot;return r;
}
const DESC={mercy:{en:"Five decades on the Rosary beads: the offering on each large bead, the invocation on the ten.",fr:"Cinq dizaines sur le chapelet : l’offrande sur chaque gros grain, l’invocation sur les dix."},
 wounds:{en:"For each of the five Wounds, five Glory Bes, then one Hail Mary.",fr:"Pour chacune des cinq Plaies, cinq Gloria, puis un Ave Maria."},
 little:{en:"Three Our Fathers for Jesus, Mary and Joseph, then twelve Hail Marys for the years of His childhood; the aspiration before each.",fr:"Trois Pater pour Jésus, Marie et Joseph, puis douze Ave pour les années de son enfance ; l’aspiration avant chacun."}};

/* ---------- picker ---------- */
function renderPick(){
 root.className="CH pick";paint(CHAPLETS.mercy.art.cover);
 $("#ttl").innerHTML=`<span class="eyb">${T("THE HOLY ROSARY","LE SAINT ROSAIRE")}</span><b>${T("Chaplets","Chapelets")}</b>`;
 body.innerHTML=`<p class="ch-intro">${T("Prayers counted on beads, each in the form its sources give.","Des prières comptées sur des grains, chacune dans la forme que donnent ses sources.")}</p>
 <div class="ch-list">${ORDER.map(id=>{const c=CHAPLETS[id];const n=c.steps?c.steps.length:0;
  return `<button class="ch-it" data-a="open" data-v="${id}" ${c.inPreparation?'aria-disabled="true"':""}><span class="th" data-cover="${esc(c.art.cover)}"></span><span><b>${esc(L(c.title))}</b><small>${esc(c.inPreparation?L(c.reason):L(DESC[id]))}</small><em>${c.inPreparation?T("IN PREPARATION","EN PRÉPARATION"):T(`${n} PRAYERS`,`${n} PRIÈRES`)}</em></span></button>`}).join("")}</div>`;
 body.querySelectorAll("[data-cover]").forEach(el=>renderArt(el,resolveArt({slot:el.dataset.cover}),{lang:S.lang,viewer:false}));
}

/* ---------- strand ---------- */
function strand(c,st){
 const g=c.layout.groups[st.g],steps=c.steps.filter(s=>s.g===st.g),n=g.n;
 const W=320,pad=12,gap=(W-2*pad)/Math.max(1,n-1);
 let h=`<line class="cord" x1="${pad}" y1="17" x2="${W-pad}" y2="17"/>`;
 steps.forEach((s,k)=>{const x=n===1?W/2:pad+k*gap,on=s===st,dn=s.pos<st.pos;
  if(s.bead==="say")h+=`<circle class="say ${on?"on":""}" cx="${x}" cy="17" r="6"/>`;
  else if(s.bead==="cross")h+=`<path class="b ${on?"on":dn?"done":""}" d="M${x-1.6} 8h3.2v6h5v3.2h-5V27h-3.2v-9.8h-5V14h5z"/>`;
  else h+=`<circle class="b ${on?"on":dn?"done":""}" cx="${x}" cy="17" r="${s.bead==="large"?7.5:5}"/>`});
 return `<div class="ch-strand" aria-label="${T(`Prayer ${st.pos+1} of ${n} in this set`,`Prière ${st.pos+1} sur ${n} dans cette série`)}"><svg viewBox="0 0 ${W} 34" preserveAspectRatio="xMidYMid meet">${h}</svg></div>
 <div class="ch-groups" aria-hidden="true">${c.layout.groups.map((_,k)=>`<i class="${k===st.g?"on":k<st.g?"done":""}"></i>`).join("")}</div>`;
}

/* ---------- player ---------- */
function credit(r){if(r?.image&&r.credit)return `${r.credit.artist} · ${r.credit.title}`;const w=r?.approvedWork,lbl=w&&(w.artist||w.title);return lbl?T(`Painting to come · ${lbl}`,`Peinture à venir · ${lbl}`):T("No approved painting for this chaplet yet","Pas encore de peinture approuvée pour ce chapelet")}
function renderPlay(){
 const c=CHAPLETS[S.c];root.className="CH"+(S.view?" view":"");
 $("#ttl").innerHTML=`<span class="eyb">${T("CHAPLET","CHAPELET")}</span><b>${esc(L(c.title))}</b>`;
 if(S.done)return renderEnd(c);
 const st=c.steps[S.i];paint(st.slot);const r=resolveArt({slot:st.slot});
 const last=S.i===c.steps.length-1;
 body.innerHTML=`<div class="ch-card">
  <div class="ch-head">${esc(L(st.head))}</div>${st.sub?`<div class="ch-sub">${esc(L(st.sub))}</div>`:""}
  <h1 class="ch-h">${esc(L(st.t))}</h1>
  ${st.asp?`<p class="ch-asp" lang="${S.lang}">${esc(L(st.asp))}</p>`:""}
  <p class="ch-x" id="x" data-a="next" lang="${S.lang}">${esc(L(st.x))}</p>
  ${strand(c,st)}
  <div class="ch-nav"><button class="ao-icb" data-a="prev" aria-label="${T("Previous prayer","Prière précédente")}" ${S.i===0?"disabled style='opacity:.35'":""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg></button>
   <span class="pg">${S.i+1} / ${c.steps.length}</span>
   <button class="ao-icb next" data-a="next">${last?T("AMEN","AMEN"):T("NEXT","SUIVANT")}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" style="width:18px;height:18px"><path d="M9 5l7 7-7 7"/></svg></button></div>
  <div class="ch-cr"><span>${esc(credit(r))}</span><button data-a="view" aria-pressed="${S.view}">${T("PAINTING","TABLEAU")}</button></div>
 </div>`;
 save();
}
function renderEnd(c){
 paint(c.art.cover);
 const src=c.source||{},links=(src.sources||Object.values(src.witness||{})||[]).concat(src.historicalEnglishUrl?[src.historicalEnglishUrl]:[]).concat(src.frenchUrl?[src.frenchUrl]:[]);
 body.innerHTML=`<div class="ch-end"><h2>Amen.</h2><p>${esc(L(c.title))}</p>
  <div class="row"><button class="ao-btn ghost" data-a="again">${T("Pray again","Recommencer")}</button><button class="ao-btn" data-a="home">${S.fromPick?T("Chaplets","Chapelets"):T("Done","Terminé")}</button></div>
  <div class="ch-src">${T("Text owner: ","Propriétaire du texte : ")}<code>${esc(src.owner||"")}</code>${links.length?" · "+[...new Set(links)].map((u,k)=>`<a href="${esc(u)}" target="_blank" rel="noopener">${T("source","source")} ${k+1}</a>`).join(" · "):""}</div></div>`;
}
function render(){document.documentElement.lang=S.lang;document.querySelectorAll(".ch-lang button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.l===S.lang)));
 $("#back").setAttribute("aria-label",T("Back","Retour"));artSlot=null;S.c?renderPlay():renderPick()}

/* ---------- interaction ---------- */
function step(d){const c=CHAPLETS[S.c];if(d>0&&S.i===c.steps.length-1){S.done=true;sessionStorage.removeItem(key(S.c));return renderPlay()}
 S.i=Math.max(0,Math.min(c.steps.length-1,S.i+d));renderPlay();const x=$("#x");x&&(x.scrollTop=0)}
function back(){if(S.view){S.view=false;return renderPlay()}if(S.c&&S.fromPick){S.c=null;S.done=false;return render()}window.AO?AO.back():history.back()}
document.addEventListener("click",e=>{
 const el=e.target.closest("[data-a],[data-l],#back");if(!el)return;
 if(el.id==="back")return back();
 if(el.dataset.l){S.lang=el.dataset.l;return render()}
 const a=el.dataset.a;
 if(a==="open"){if(el.getAttribute("aria-disabled")==="true")return;S.c=el.dataset.v;S.i=0;S.done=false;restore();return render()}
 if(a==="next")return step(1);if(a==="prev")return step(-1);
 if(a==="view"){S.view=!S.view;root.classList.toggle("view",S.view);el.setAttribute("aria-pressed",String(S.view));return}
 if(a==="again"){S.i=0;S.done=false;return renderPlay()}
 if(a==="home"){if(S.fromPick){S.c=null;S.done=false;return render()}return back()}
});
art.addEventListener("click",()=>{if(S.view){S.view=false;renderPlay()}});
document.addEventListener("keydown",e=>{if(!S.c||S.done)return;if(e.key==="ArrowRight")step(1);if(e.key==="ArrowLeft")step(-1);if(e.key==="Escape"&&S.view){S.view=false;renderPlay()}});
if(window.AO){AO.chrome({tabbar:false,screen:"chaplet"});AO.on(m=>{if(m.type==="settings"&&m.lang&&m.lang!==S.lang){S.lang=m.lang;render()}if(m.type==="back")back()});AO.ready&&AO.ready()}
render();
window.__chaplet={S,CHAPLETS};
