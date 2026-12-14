// Schola LIVE split (390 px): Priest pane + resizable / collapsible GABC staff pane.
// Model: the certified 65-card sung LIVE presentation, generated from the repo
// (30 macros → 39 sections with the 14 Canon segments → CURATED_LIVE_GROUPS cuts = 65).
// Repo contract kept (reader-dom PR #2880):
//  · "Catch up with the priest" moves the Priest position only; the Schola stays where
//    it was and is pinned (scholaCatchupPinned).
//  · "REJOIN EXPECTED MUSIC" is hidden unless scholaCatchupPinned; it only updates the
//    expected-music display and never claims singing was detected.
//  · Notation source position is manual ("SOURCE · NOT HEARD"); nothing is timed or heard.
//  · The only GABC shown is the repo's research transcription for an explicit Kyriale
//    selection (Mass VIII, Credo III), labelled as such: no Schola score is approved (0 promotions).
import {LIVE_CARDS,RESEARCH_SCORES} from "./schola.data.js";
import {createOfflineChantEngraver} from "./reader-chant-engraver.js";
import {CARD_TITLES_FR} from "./schola.titles-fr.js";

const Q=(window.AO&&AO.params)||Object.fromEntries(new URLSearchParams(location.search));
const N=LIVE_CARDS.length; // 65
const S={lang:Q.lang==="fr"?"fr":"en",card:Math.min(N-1,Math.max(0,(+Q.card||6)-1)),para:0,
  sch:null,scholaCatchupPinned:false,collapsed:false,h:null};
S.sch=S.card;
const T=(en,fr)=>S.lang==="fr"?fr:en;
const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
const root=$("#sc"),priest=$("#priest"),schola=$("#schola"),split=$("#split");
const PART={"Preparatory Rites":["Preparatory Rites","Rites préparatoires"],"Mass of the Catechumens":["Mass of the Catechumens","Messe des catéchumènes"],
  "Mass of the Faithful":["Mass of the Faithful","Messe des fidèles"],"Canon":["The Canon","Le Canon"],"Canon of the Mass":["Canon of the Mass","Canon de la messe"],"Communion Rite":["Communion Rite","Rite de la communion"],"Communion":["Communion","Communion"],
  "Conclusion":["Conclusion","Conclusion"]};
const partLabel=p=>PART[p]?T(...PART[p]):p;
const title=c=>S.lang==="fr"?CARD_TITLES_FR[c.n-1]:c.title;
const vern=u=>S.lang==="fr"?(u.fr??null):u.en;
const PFX=/^((?:S|M|C|P|D|℣|℟)\.)\s*/;
const pfx=s=>esc(s).replace(PFX,'<span class="sp">$1</span> ');
const scholaUnits=c=>c.p.filter(u=>u.k==="SCHOLA_PUBLIC"&&u.la);

/* ---------- priest pane ---------- */
function drawPriest(){
  const c=LIVE_CARDS[S.card];
  let proper=false;
  const rows=c.p.map((u,i)=>{
    if(!u.la){if(u.ps&&!proper){proper=true;return `<p class="pr-note">${T("Proper of the day · its text is not part of this prototype","Propre du jour · son texte n’est pas inclus dans ce prototype")}</p>`}return ""}
    const v=vern(u),tag=u.k==="SCHOLA_PUBLIC"?`<span class="ln sch">${T("SCHOLA","SCHOLA")}</span>`:u.k==="PRIEST_PRIVATE"?`<span class="ln sil">${T("IN A LOW VOICE","À VOIX BASSE")}</span>`:u.k==="PRIEST_ACTION"?`<span class="ln act">${T("ACTION","ACTION")}</span>`:"";
    return `<button type="button" class="pr${i===S.para?" cur":""}${u.k==="PRIEST_ACTION"?" rb":""}" data-p="${i}">${tag}<span class="la" lang="la">${pfx(u.la)}</span>${v?`<span class="vn" lang="${S.lang}">${pfx(v)}</span>`:""}</button>`;
  }).join("");
  priest.innerHTML=`<div class="pr-h"><span class="ao-eyb">${T("PRIEST","PRÊTRE")}</span><span class="pr-n">${c.n} / ${N}</span></div><h1 class="pr-t">${esc(title(c))}</h1>${rows}`;
  $("#part").textContent=partLabel(c.part);
  $("#sect").textContent=title(c);
  $("#cu").textContent=T("CATCH UP","RATTRAPER");
  $("#jump").setAttribute("aria-label",T("Catch up with the priest: find a Mass prayer or moment","Rattraper le prêtre : trouver une prière ou un moment de la messe"));
  priest.querySelector(".cur")?.scrollIntoView({block:"nearest"});
}

/* ---------- schola pane ---------- */
let engraver=null,engravedId=null;
function drawSchola(){
  const c=LIVE_CARDS[S.sch],units=scholaUnits(c),score=c.score?RESEARCH_SCORES[c.score]:null;
  const status=units.length?(score?T("SOURCE · NOT HEARD","SOURCE · NON ENTENDU"):T("EXPECTED","ATTENDU")):T("SILENT","SILENCE");
  root.classList.toggle("collapsed",S.collapsed);
  schola.innerHTML=`<div class="sh-h">
    <span class="ao-eyb">SCHOLA</span><span class="sh-st" data-role="schola-status" aria-label="${esc(T("Schola text expected; actual singing not detected","Texte de la schola attendu ; le chant réel n’est pas détecté"))}">${status}</span>
    <span class="sh-at">${esc(title(c))}</span>
    <button type="button" class="sh-col" id="col" aria-expanded="${!S.collapsed}" aria-label="${esc(S.collapsed?T("Show the Schola staff","Afficher la portée de la schola"):T("Collapse the Schola staff","Replier la portée de la schola"))}">${S.collapsed?"⌃":"⌄"}</button></div>
   <div class="sh-b" ${S.collapsed?"hidden":""}>
    ${score?`<p class="sh-lab">${esc(score.title)} · ${T("RESEARCH TRANSCRIPTION · NOT FACSIMILE-APPROVED","TRANSCRIPTION DE RECHERCHE · NON VALIDÉE SUR FAC-SIMILÉ")}</p>
      <div class="sh-staff" id="staff" role="img" aria-label="${esc(T("Research notation. Source position follows manual Schola scrolling; singing is not detected.","Notation de recherche. La position suit le défilement manuel de la schola ; le chant n’est pas détecté."))}"><p class="sh-load">${T("Engraving…","Gravure…")}</p></div>
      <p class="sh-src">${esc(score.witness)} · <a href="${esc(score.sourceUrl)}" target="_blank" rel="noopener noreferrer">GregoBase</a></p>`
     :units.length?`<p class="sh-lab">${T("NO APPROVED SCORE · TEXT ONLY","AUCUNE PARTITION APPROUVÉE · TEXTE SEUL")}</p>`:
      `<p class="sh-none">${T("No Schola music is expected at this moment.","Aucun chant de la schola n’est attendu à ce moment.")}</p>`}
    ${units.length?`<div class="sh-lyr" data-role="schola-follow-strip">${units.map(u=>`<p lang="la">${pfx(u.la)}</p>`).join("")}</div>`:""}
   </div>`;
  if(score&&!S.collapsed){
    const staff=$("#staff");engraver?.destroy?.();
    engraver=createOfflineChantEngraver({viewport:staff});engravedId=c.score;
    engraver.engrave(score.gabc).then(ok=>{if(ok)engraver.observe()}).catch(()=>{staff.innerHTML=`<p class="sh-load">${T("Notation unavailable offline","Notation indisponible hors ligne")}</p>`});
  }
}
function drawRejoin(){
  const r=$("#rejoin");r.hidden=S.scholaCatchupPinned!==true;
  if(r.hidden){r.innerHTML="";return}
  r.innerHTML=`<button type="button" class="ao-schola-rejoin" data-schola-rejoin aria-label="${esc(T("Rejoin expected Schola music based on Mass position","Rejoindre la musique attendue de la schola d’après la position dans la messe"))}" title="${esc(T("Only updates the expected music display; does not detect actual singing","Met seulement à jour l’affichage de la musique attendue ; ne détecte pas le chant réel"))}">
   <span class="rj-a">${T("REJOIN EXPECTED MUSIC","REJOINDRE LA MUSIQUE ATTENDUE")}</span>
   <span class="rj-b">${esc(T("Schola held at","Schola maintenue à"))} · ${esc(title(LIVE_CARDS[S.sch]))}</span></button>`;
}
function drawPill(){
  $("#pill").innerHTML=`<button type="button" data-step="-1" aria-label="${T("Previous card","Carte précédente")}" ${S.card===0?"disabled":""}>‹</button>
   <div class="pl-m"><div class="pl-t"><span>${T("Priest","Prêtre")}</span><span>${S.card+1} / ${N}</span></div><div class="pl-b"><i style="width:${((S.card+1)/N*100).toFixed(1)}%"></i></div></div>
   <button type="button" data-step="1" aria-label="${T("Next card","Carte suivante")}" ${S.card===N-1?"disabled":""}>›</button>`;
}
function render(){document.documentElement.lang=S.lang;document.querySelectorAll(".sc-lang button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.l===S.lang)));
  drawPriest();drawRejoin();drawSchola();drawPill();applyHeight();}

/* ---------- movement ---------- */
function goCard(i,{catchup=false}={}){
  i=Math.max(0,Math.min(N-1,i));if(i===S.card&&!catchup)return;
  S.card=i;S.para=0;
  if(catchup){S.scholaCatchupPinned=S.sch!==i;}   // Priest Catch-Up pins the Schola where it is
  else if(!S.scholaCatchupPinned)S.sch=i;                   // ordinary following: expected music follows
  const schChanged=!S.scholaCatchupPinned||catchup;
  drawPriest();drawRejoin();drawPill();if(schChanged)drawSchola();priest.scrollTop=0;
  try{sessionStorage.setItem("ao.schola",JSON.stringify({card:S.card,sch:S.sch,pin:S.scholaCatchupPinned}))}catch(e){}
}
function rejoin(){if(!S.scholaCatchupPinned)return;S.scholaCatchupPinned=false;S.sch=S.card;drawRejoin();drawSchola();}

/* ---------- catch-up menu ---------- */
function openMenu(){
  const m=$("#menu");let last=null;
  m.innerHTML=`<div class="mn-h"><span class="ao-eyb">${T("CATCH UP WITH THE PRIEST","RATTRAPER LE PRÊTRE")}</span><button type="button" class="mn-x" data-close aria-label="${T("Close","Fermer")}">×</button></div>
   <p class="mn-p">${T("Moves the Priest pane only. The Schola stays where it is until you rejoin the expected music.","Déplace seulement le volet du prêtre. La schola reste où elle est jusqu’à ce que vous rejoigniez la musique attendue.")}</p>
   <div class="mn-l">${LIVE_CARDS.map((c,i)=>{const h=c.part!==last?`<h3 class="ao-eyb mu">${esc(partLabel(c.part))}</h3>`:"";last=c.part;
     return h+`<button type="button" class="mn-r${i===S.card?" on":""}" data-go="${i}"><span class="mn-n">${c.n}</span><span>${esc(title(c))}</span>${scholaUnits(c).length?`<span class="mn-s" aria-label="Schola">♪</span>`:""}</button>`}).join("")}</div>`;
  m.hidden=false;$("#jump").setAttribute("aria-expanded","true");
  m.querySelector(".mn-r.on")?.scrollIntoView({block:"center"});
}
function closeMenu(){$("#menu").hidden=true;$("#jump").setAttribute("aria-expanded","false")}

/* ---------- resizable split ---------- */
const MIN=150,COL=56;
function bounds(){const H=root.clientHeight;return [MIN,Math.round(H*0.66)]}
function applyHeight(){const [lo,hi]=bounds();if(S.h==null)S.h=Math.round(root.clientHeight*0.4);
  S.h=Math.max(lo,Math.min(hi,S.h));root.style.setProperty("--sh",(S.collapsed?COL:S.h)+"px");
  split.setAttribute("aria-valuemin",lo);split.setAttribute("aria-valuemax",hi);split.setAttribute("aria-valuenow",S.collapsed?COL:S.h);
  split.setAttribute("aria-label",T("Resize the Schola staff","Redimensionner la portée de la schola"));}
let drag=null;
split.addEventListener("pointerdown",e=>{drag={y:e.clientY,h:S.collapsed?COL:S.h};split.setPointerCapture(e.pointerId);root.classList.add("dragging")});
split.addEventListener("pointermove",e=>{if(!drag)return;const nh=drag.h-(e.clientY-drag.y);
  if(S.collapsed&&nh>COL+30){S.collapsed=false;drawSchola()}
  if(!S.collapsed){S.h=nh;applyHeight()}});
split.addEventListener("pointerup",()=>{if(!drag)return;drag=null;root.classList.remove("dragging");engraver?.reflow?.()});
split.addEventListener("keydown",e=>{if(e.key==="ArrowUp"){S.collapsed=false;S.h+=24;applyHeight();drawSchola()}else if(e.key==="ArrowDown"){S.h-=24;applyHeight()}else if(e.key==="Enter"){S.collapsed=!S.collapsed;applyHeight();drawSchola()}});

/* ---------- events ---------- */
root.addEventListener("click",e=>{
  const t=e.target.closest("button");if(!t)return;
  if(t.id==="back"){if(!$("#menu").hidden){closeMenu();return}window.AO?AO.back():history.back();return}
  if(t.dataset.l){S.lang=t.dataset.l;render();return}
  if(t.id==="jump"){$("#menu").hidden?openMenu():closeMenu();return}
  if(t.dataset.close!=null){closeMenu();return}
  if(t.dataset.go){closeMenu();goCard(+t.dataset.go,{catchup:true});return}
  if(t.dataset.step){goCard(S.card+(+t.dataset.step));return}
  if(t.dataset.p){S.para=+t.dataset.p;priest.querySelectorAll(".pr").forEach(b=>b.classList.toggle("cur",b===t));return}
  if(t.matches("[data-schola-rejoin]")){if(S.scholaCatchupPinned)rejoin();return}
  if(t.id==="col"){S.collapsed=!S.collapsed;applyHeight();drawSchola();return}
});
addEventListener("resize",applyHeight);
if(window.AO){AO.chrome({tabbar:false,screen:"schola"});AO.guard&&AO.guard({on:true,en:"You are following the Mass live. Leaving closes this view; you can open it again from the Mass door.",fr:"Vous suivez la messe en direct. Quitter ferme cette vue ; vous pourrez la rouvrir depuis la porte de la messe."});AO.on(m=>{if(m.type==="back"&&!$("#menu").hidden){closeMenu();return}if(m.type==="settings"&&m.lang&&m.lang!==S.lang){S.lang=m.lang;render()}});}
try{const s=JSON.parse(sessionStorage.getItem("ao.schola")||"null");if(s&&!Q.card){S.card=s.card;S.sch=s.sch;S.scholaCatchupPinned=!!s.pin}}catch(e){}
render();
window.__schola={S,goCard,rejoin,openMenu,closeMenu,render,N};
