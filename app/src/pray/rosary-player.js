/* Ad Orientem · Rosary · moving through the painting (port to the integrated shell)
   Source of behaviour: the approved "Rosary · Moving through the painting" artifact
   (camera inside a full-screen painting, fine bead strand, Caption treatment,
   press-and-hold to see the painting). Texts: repo registries via
   rosary.data.js (meditations are editorial, NOT Scripture quotations).
   Physical order of the beads follows the owner's rule: "either the rosary is
   perfectly accurate or don't have it at all" — the Glory Be lights the chain. */
import {ROSARY as R} from "./rosary.data.js";
import {installHold,frameCamera,refFr} from "./painting-camera.js";
import {resolveArt,monogramHTML,openViewer,registerSlotImages} from "../art/art-resolver-ui.js";
import {SLOT_IMAGES} from "../art/slot-images.js";
registerSlotImages(SLOT_IMAGES);

const $=s=>document.querySelector(s),NS="http://www.w3.org/2000/svg";
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const Q=(window.AO&&AO.params)||{};
/* Mystery set by the traditional weekly custom (rule from the v1.0 brief; the repo has no
   registry for it): Mon/Thu Joyful · Tue/Fri Sorrowful · Wed/Sat Glorious · Sunday by season
   (Advent to Septuagesima Joyful · Septuagesima to Holy Saturday Sorrowful · Easter to Advent Glorious).
   The reader can always choose another set. */
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;return new Date(y,mo-1,da)}
function adventStart(y){const x=new Date(y,11,25);x.setDate(25-((x.getDay()||7))-21);return x}
export function setForDate(d=new Date()){
 const w=d.getDay();if(w!==0)return {1:"joyful",4:"joyful",2:"sorrowful",5:"sorrowful",3:"glorious",6:"glorious"}[w];
 const y=d.getFullYear(),E=easter(y),sept=new Date(E.getTime()-63*864e5),adv=adventStart(y);
 if(d>=adv||d<sept)return "joyful";if(d<E)return "sorrowful";return "glorious";
}
const SET_TODAY=setForDate();
const S={lang:Q.lang==="fr"?"fr":"en",i:0,set:R.sets[Q.set]?Q.set:SET_TODAY};
const KEY=()=>"aoRosary."+S.set;
try{const v=JSON.parse(sessionStorage.getItem("aoRosary.set")||"null");if(!Q.set&&R.sets[v])S.set=v}catch{}
const loadPos=()=>{try{const v=JSON.parse(sessionStorage.getItem(KEY())||"{}");S.i=Number.isInteger(v.i)?v.i:0}catch{S.i=0}};loadPos();
const save=()=>{try{sessionStorage.setItem(KEY(),JSON.stringify({i:S.i}));sessionStorage.setItem("aoRosary.set",JSON.stringify(S.set))}catch{}};
const L=(en,fr)=>S.lang==="fr"?fr:en;
const ROM=["I","II","III","IV","V"];

/* Paintings and a framing for every bead: [focus x, focus y, zoom ≥ 1].
   joy1/joy3 framings are the approved prototype's; joy4/joy5 follow its method.
   joy4's 582 px stand-in is replaced by the bound 1150 px photograph (src/art/slot-images.js);
   ten mysteries bind their approved photographs there, with bespoke keyframes. */
const ART={
 joy1:{src:"assets/img/m-7a5e0585486d.jpg",w:1500,h:1457,by:"Philippe de Champaigne · The Annunciation",
  path:{ann:[.64,.26,1.0],pater:[.5,.2,1.06],
   b:[[.6,.07,1.32],[.64,.21,1.68],[.23,.36,1.72],[.56,.41,1.5],[.24,.49,1.58],[.34,.1,1.42],[.87,.37,1.5],[.28,.43,1.36],[.5,.14,1.16],[.24,.58,1.08]],
   gloria:[.42,.28,1.02],fatima:[.36,.4,1.0]}},
 joy3:{src:"assets/img/m-1ce52fc7ffbe.jpg",w:1500,h:1282,by:"Bernardo Cavallino · Adoration of the Shepherds",
  path:{ann:[.36,.42,1.0],pater:[.4,.32,1.06],
   b:[[.12,.33,1.6],[.22,.38,1.22],[.35,.32,1.75],[.3,.52,1.36],[.28,.62,1.72],[.3,.71,1.46],[.63,.29,1.5],[.33,.09,1.6],[.47,.43,1.6],[.34,.42,1.5]],
   gloria:[.42,.4,1.03],fatima:[.55,.4,1.0]}},
 joy4:{src:"assets/img/champaigne-presentation-of-jesus-at-the-temple.webp",w:582,h:760,by:"Philippe de Champaigne · The Presentation in the Temple",
  path:{ann:[.5,.4,1.0],pater:[.5,.22,1.06],
   b:[[.36,.3,1.28],[.48,.86,1.18],[.52,.42,1.3],[.12,.45,1.3],[.6,.25,1.3],[.5,.08,1.18],[.56,.35,1.26],[.52,.43,1.34],[.36,.27,1.34],[.8,.28,1.3]],
   gloria:[.5,.38,1.02],fatima:[.45,.45,1.0]}},
 joy5:{src:"assets/img/pray/hondius-doctors.webp",w:1800,h:1385,by:"Abraham Hondius · Christ among the Doctors",
  path:{ann:[.45,.45,1.0],pater:[.5,.3,1.06],
   b:[[.17,.45,1.4],[.67,.42,1.6],[.25,.25,1.35],[.11,.33,1.7],[.45,.45,1.15],[.58,.4,1.5],[.86,.45,1.5],[.68,.42,1.75],[.22,.38,1.6],[.12,.36,1.55]],
   gloria:[.45,.42,1.03],fatima:[.55,.45,1.0],salve:[.15,.36,1.25]}},
 // Rubens, Resurrection of Christ (central panel) — the repo's released photo (regina, PR #2296/#2302)
 glo1:{src:"assets/art/released/regina.webp",w:929,h:1300,by:"Peter Paul Rubens · Resurrection of Christ",
  path:{ann:[.55,.3,1.0],pater:[.6,.14,1.12],
   b:[[.63,.12,1.6],[.55,.09,1.35],[.78,.07,1.5],[.55,.36,1.4],[.13,.32,1.55],[.13,.42,1.7],[.27,.6,1.45],[.45,.76,1.4],[.58,.62,1.5],[.88,.84,1.55]],
   gloria:[.5,.4,1.03],fatima:[.45,.5,1.0],salve:[.6,.2,1.2]}},
};
const NEUTRAL_PATH={ann:[.5,.42,1.0],pater:[.5,.38,1.06],
 b:[[.5,.3,1.12],[.42,.34,1.16],[.58,.36,1.18],[.5,.44,1.2],[.4,.5,1.18],[.6,.52,1.16],[.5,.6,1.14],[.44,.66,1.12],[.56,.62,1.1],[.5,.5,1.06]],
 gloria:[.5,.45,1.0],fatima:[.5,.48,1.0],salve:[.5,.4,1.04]};
// Every mystery resolves through the art engine: a painting only where one is approved/released;
// otherwise the honest monogram naming the repo's approved work (photo pending) or its hold.
for(const id of Object.values(R.sets).flatMap(x=>x.ids)){
 const r=resolveArt({mystery:id});
 // A local photograph bound by slotId (src/art/slot-images.js) replaces the stand-in, with its
 // bespoke keyframes when supplied, otherwise a neutral slow path over the whole painting.
 if(r.state==="LOCAL_PHOTO_OF_APPROVED_WORK")ART[id]={src:r.image.src,w:r.image.w,h:r.image.h,by:r.credit.artist+" · "+r.credit.title,path:r.keyframes||NEUTRAL_PATH,res:r};
 else if(!ART[id]||r.tier==="FALLBACK")ART[id]={missing:true,res:r,by:R.mysteries[id].title};
 else ART[id].res=r;
}
let MYS=R.sets[S.set].ids;

/* ---------- the sequence, mapped onto the physical rosary ---------- */
let STEPS=[];
function buildSteps(){STEPS=[{k:"sign",bead:"X",mi:0,open:true},{k:"credo",bead:"X",mi:0,open:true},{k:"pater",bead:"P1",mi:0,open:true},
 ...[0,1,2].map(i=>({k:"ave3",i,bead:"s"+i,mi:0,open:true})),{k:"gloria",bead:"c-1",mi:0,open:true}];
MYS.forEach((id,mi)=>{
 STEPS.push({k:"ann",mi,bead:"L"+mi},{k:"pater",mi,bead:"L"+mi});
 for(let b=1;b<=10;b++)STEPS.push({k:"ave",mi,b,bead:`s${mi}_${b}`});
 STEPS.push({k:"gloria",mi,bead:"g"+mi},{k:"fatima",mi,bead:"g"+mi});
});
STEPS.push({k:"salve",mi:4,bead:"M2"});
if(S.i>=STEPS.length)S.i=0;}
buildSteps();

/* ---------- camera ---------- */
const pv=$("#pv");let layers={};let curArt=null;
function buildLayers(){
 pv.querySelectorAll(".layer").forEach(l=>l.remove());layers={};curArt=null;
 for(const id of MYS){const a=ART[id];const ly=document.createElement("div");ly.className="layer veiled";
  ly.innerHTML=a.missing?`<div class="missing aoArtFrame">${monogramHTML(a.res,S.lang,{label:L("PAINTING TO COME","PEINTURE À VENIR")})}</div>`
   :`<div class="cam"><div class="breath"><img src="${a.src}" alt="${esc(a.by)}" draggable="false" decoding="async"></div></div>`;
  pv.appendChild(ly);layers[id]=ly}
}
buildLayers();
function framingFor(s){const a=ART[MYS[s.mi]];if(a.missing)return null;const p=a.path;
 if(s.open)return [.5,.3,1.0];
 return s.k==="ave"?p.b[s.b-1]:p[s.k]||p.ann}
function show(id,f,{veil=false,instant=false}={}){
 const a=ART[id],ly=layers[id];
 if(curArt!==id){
  if(!a.missing)frameCamera(ly,a,[f[0],f[1],f[2]*1.08],pv,true);
  requestAnimationFrame(()=>{ly.classList.add("on");Object.entries(layers).forEach(([k,l])=>{if(k!==id)l.classList.remove("on")});if(!a.missing)frameCamera(ly,a,f,pv)});
  curArt=id;
 }else if(!a.missing)frameCamera(ly,a,f,pv,instant);
 Object.values(layers).forEach(l=>l.classList.toggle("veiled",veil));
}

/* ---------- beads: one strand in true physical order ---------- */
const strandHost=$("#strand");let BEADS=[],railG,halo;
function buildStrand(){
 strandHost.innerHTML="";const svg=document.createElementNS(NS,"svg");strandHost.appendChild(svg);
 const el=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e};
 const d=el("defs",{},svg);const g=el("radialGradient",{id:"bw",cx:"35%",cy:"30%",r:"70%"},d);
 [[0,"#ecc897"],[.5,"#86592f"],[1,"#2b190a"]].forEach(([o,c])=>el("stop",{offset:o,"stop-color":c},g));
 const h=el("radialGradient",{id:"bh"},d);[[0,"#fff3cf",.95],[.45,"#f1d9a3",.35],[1,"#f1d9a3",0]].forEach(([o,c,op])=>el("stop",{offset:o,"stop-color":c,"stop-opacity":op},h));
 railG=el("g",{class:"rail"},svg);
 // pendant: crucifix, one large, three small, (chain), one large (Pater of decade I), medal; then the loop
 const items=[];let x=0;
 items.push({id:"X",x,cross:true});x+=22;items.push({id:"P1",x,r:6});
 for(let i=0;i<3;i++){x+=i?15:20;items.push({id:"s"+i,x,r:4.4})}
 x+=14;items.push({id:"c-1",x,r:1.8,chain:true});x+=14;
 MYS.forEach((m,mi)=>{
  x+=mi?8:0;items.push({id:"L"+mi,x,r:6});
  if(mi===0){x+=20;items.push({id:"M1",x,medal:true})}
  for(let b=1;b<=10;b++){x+=b===1?20:15;items.push({id:`s${mi}_${b}`,x,r:4.4})}
  x+=14;items.push({id:"g"+mi,x,r:1.8,chain:true});x+=14;
 });
 x+=8;items.push({id:"M2",x,medal:true});
 el("line",{x1:-300,y1:17,x2:x+300,y2:17,stroke:"#d7c08e","stroke-width":".8","stroke-dasharray":"1.4 2",opacity:".6"},railG);
 halo=el("circle",{r:16,cy:17,fill:"url(#bh)",class:"halo"},railG);
 BEADS=items.map(it=>{let n;
  if(it.chain)n=el("circle",{cx:it.x,cy:17,r:it.r,fill:"#f1d9a3",class:"bd"},railG);
  else if(it.medal)n=el("ellipse",{cx:it.x,cy:17,rx:5.4,ry:6.8,fill:"#d8b465",stroke:"#6a4710","stroke-width":".7",class:"bd"},railG);
  else if(it.cross){n=el("path",{d:`M${it.x-1.6} 6 h3.2 v6 h5 v3.2 h-5 v12 h-3.2 v-12 h-5 v-3.2 h5z`,fill:"#d8b465",stroke:"#6a4710","stroke-width":".6",class:"bd"},railG)}
  else{n=el("g",{class:"bd"},railG);el("circle",{cx:it.x,cy:17,r:it.r,fill:"url(#bw)"},n);el("ellipse",{cx:it.x-it.r*.3,cy:17-it.r*.4,rx:it.r*.32,ry:it.r*.2,fill:"#fff",opacity:.5},n)}
  return {...it,n}});
}
function setBead(id){
 const W=strandHost.clientWidth,ci=BEADS.findIndex(b=>b.id===id),b=BEADS[ci];if(!b)return;
 railG.style.transform=`translateX(${W/2-b.x}px)`;halo.setAttribute("cx",b.x);
 BEADS.forEach((o,i)=>{o.n.classList.toggle("cur",i===ci);o.n.classList.toggle("done",i<ci);o.n.classList.toggle("fut",i>ci)});
}

/* ---------- words ---------- */
const PR=R.prayers;
const tx=k=>PR[k][S.lang]||PR[k].en;
function swap(box,html,key){
 const live=[...box.children].filter(c=>!c.classList.contains("gone"));
 const cur=live[live.length-1];
 if(cur&&cur.dataset.key===key)return;
 live.forEach(c=>{c.classList.add("gone");setTimeout(()=>c.remove(),1150)});
 const n=document.createElement("div");n.className="come";n.dataset.key=key;n.innerHTML=html;box.appendChild(n);
 requestAnimationFrame(()=>requestAnimationFrame(()=>n.classList.remove("come")));
}
const title=id=>R.mysteries[id].title[S.lang];
const ref=r=>S.lang==="fr"?refFr(r):r;
const VIRT=[["For an increase of faith","Pour l’augmentation de la foi"],["For an increase of hope","Pour l’augmentation de l’espérance"],["For an increase of charity","Pour l’augmentation de la charité"]];
function reader(s){
 const rd=$("#reader"),id=MYS[s.mi],md=R.mysteries[id];
 if(s.k==="ann"){
  rd.innerHTML=`<div class="ann"><div class="no">${L("MYSTERY","MYSTÈRE")} ${ROM[s.mi]}</div><h2>${esc(title(id))}</h2><div class="ref">${esc(ref(md.ref))}</div><p class="int">${esc(md.intention[S.lang])}</p><div class="hint">${L("TAP TO BEGIN THE DECADE","TOUCHEZ POUR COMMENCER LA DIZAINE")}</div></div>`;
  requestAnimationFrame(()=>requestAnimationFrame(()=>rd.querySelector(".ann")?.classList.add("go")));return;
 }
 if(!rd.querySelector(".cap"))rd.innerHTML=`<div class="cap"></div><div class="swap" id="medBox"></div><div class="swap" id="prBox"></div>`;
 const capTxt={sign:L("Sign of the Cross","Signe de la Croix"),credo:L("Apostles’ Creed","Symbole des Apôtres"),pater:L("Our Father","Notre Père"),ave3:L("Hail Mary","Je vous salue Marie"),ave:L("Hail Mary","Je vous salue Marie"),gloria:L("Glory Be","Gloire au Père"),fatima:L("O my Jesus","Ô mon Jésus"),salve:"Salve Regina"}[s.k];
 rd.querySelector(".cap").innerHTML=s.k==="ave"?`<span>${capTxt} · <b>${s.b}</b>&thinsp;/&thinsp;10</span>`:s.k==="ave3"?`<span>${capTxt} · <b>${s.i+1}</b>&thinsp;/&thinsp;3</span>`:`<span>${capTxt}</span>`;
 let mh="",mk="none";
 if(s.k==="ave"){const b=md.beads[s.b-1];mk=id+s.b+S.lang;mh=`<div class="med">${esc(b[S.lang]||b.en)}<small>${esc(ref(b.ref||md.ref))} · ${L("MEDITATION, NOT A QUOTATION","MÉDITATION, NON UNE CITATION")}</small></div>`}
 else if(s.k==="ave3"){mk="v"+s.i+S.lang;mh=`<p class="intn">${esc(VIRT[s.i][S.lang==="fr"?1:0])}</p>`}
 swap(rd.querySelector("#medBox"),mh,mk);
 const key={ave3:"ave"}[s.k]||s.k;let ph,pk=key+S.lang;
 if(s.k==="salve"){const [v,r]=PR.salveVR[S.lang];ph=`<p class="pr" style="--pr-size:18px">${esc(tx("salve"))}</p><div class="vr"><span>℣.</span><span>${esc(v)}</span><span>℟.</span><span>${esc(r)}</span></div>`}
 else if(s.k==="credo")ph=`<p class="pr" style="--pr-size:18px">${esc(tx("credo"))}</p>`;
 else ph=`<p class="pr">${esc(tx(key))}</p>`;
 swap(rd.querySelector("#prBox"),ph,pk);
}
function titleBar(s){
 const id=MYS[s.mi];
 $("#ttl").innerHTML=`<div class="k">${esc(R.sets[S.set].title[S.lang].toUpperCase())}</div><div class="h">${s.open?L("The opening prayers","Les prières d’ouverture"):s.k==="salve"?L("Closing prayer","Prière finale"):ROM[s.mi]+" · "+esc(title(id))}</div>`;
 $("#srail").innerHTML=MYS.map((x,i)=>`<i class="${!s.open&&i===s.mi&&s.k!=="salve"?"on":(!s.open&&i<s.mi)||s.k==="salve"?"done":""}"></i>`).join("")+`<i class="${s.k==="salve"?"on":""}"></i>`;
 const a=ART[id],c=$("#credit");
 c.textContent=a.missing?(a.res.approvedWork&&!a.res.hold?L("Approved painting, photograph pending · ","Peinture approuvée, photographie en attente · ")+a.res.approvedWork.artist:L("No approved painting yet · ","Pas encore de peinture approuvée · ")+a.by[S.lang]):a.by+(a.res?.state==="PROTOTYPE_PHOTO_REPO_GATE_PENDING"?L(" · photo gate pending"," · photo en validation"):"");
 c.onclick=a.missing?null:()=>openViewer(a.res,S.lang);c.style.cursor=a.missing?"default":"pointer";
}

/* ---------- flow ---------- */
let started=false;
function render(first=false){
 const s=STEPS[S.i],id=MYS[s.mi];
 document.documentElement.lang=S.lang;
 $("#lang").querySelectorAll("button").forEach(b=>{b.classList.toggle("on",b.dataset.l===S.lang);b.setAttribute("aria-pressed",String(b.dataset.l===S.lang))});
 const f=framingFor(s);
 show(id,f||[.5,.3,1],{veil:!!s.open,instant:first});
 if(s.k==="ann"&&!first){Object.values(layers).forEach(l=>l.classList.add("veiled"));setTimeout(()=>layers[id].classList.remove("veiled"),120)}
 titleBar(s);setBead(s.bead);reader(s);
 $("#hint").textContent=S.i<=1?L("TAP TO CONTINUE · HOLD TO SEE THE PAINTING","TOUCHEZ POUR CONTINUER · MAINTENEZ POUR VOIR LE TABLEAU"):"";
 save();
}
function go(d){const n=S.i+d;if(n<0)return;if(n>=STEPS.length){S.i=0;save();startScreen(true);return}S.i=n;render()}
const DAYS={en:["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],fr:["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"]};
function chooseSet(k){if(!R.sets[k]||k===S.set)return;S.set=k;MYS=R.sets[k].ids;loadPos();buildSteps();buildLayers();buildStrand();save();startScreen(true)}
function startScreen(on){
 $("#start").classList.toggle("off",!on);$("#ui").style.opacity=on?0:1;
 $("#ui").inert=on;$("#start").inert=!on;
 $("#sBack").setAttribute("aria-label",L("Back","Retour"));
 $("#sEyb").textContent=L("THE HOLY ROSARY","LE SAINT ROSAIRE");
 $("#sH").textContent=R.sets[S.set].title[S.lang];
 $("#sSets").innerHTML=Object.entries(R.sets).map(([k,v])=>`<button type="button" role="radio" aria-checked="${k===S.set}" class="${k===S.set?"on":""}" data-set="${k}">${esc(v.title[S.lang].replace(/^(Mystères|Mysteries)\s*/i,"").replace(/\s*Mysteries$/i,""))}</button>`).join("");
 const wd=new Date().getDay();
 $("#sDay").textContent=L("Today, ","Aujourd’hui, ")+DAYS[S.lang][wd]+L(": the "," : les ")+R.sets[SET_TODAY].title[S.lang].replace(/^Mystères/,"mystères")+L(", by the traditional weekly custom.",", selon l’usage hebdomadaire traditionnel.");
 $("#sP").textContent=L("Contemplate the life of Christ with Our Lady.","Contempler la vie du Christ avec Notre-Dame.");
 $("#sGo").textContent=S.i>0?L("CONTINUE","CONTINUER"):L("BEGIN","COMMENCER");
 const have=MYS.map((m,i)=>ART[m].missing?null:ROM[i]).filter(Boolean),miss=MYS.filter(m=>ART[m].missing).map(m=>R.mysteries[m].title[S.lang]);
 $("#sNote").textContent=(have.length?L("Paintings: mysteries ","Peintures : mystères ")+have.join(", ")+". ":"")+(miss.length?L("In shadow until an approved photograph is released: ","Dans l’ombre jusqu’à la publication d’une photographie approuvée : ")+miss.join(" · ")+".":"");
 const first=MYS.find(m=>!ART[m].missing)||MYS[0];
 if(on)show(first,[.5,.3,1.0],{veil:false,instant:true});
 started=!on;
}
$("#sGo").onclick=()=>{startScreen(false);render()};
$("#sSets").onclick=e=>{const b=e.target.closest("[data-set]");if(b)chooseSet(b.dataset.set)};
$("#back").onclick=()=>{if(started)startScreen(true);else if(window.AO)AO.back()};
$("#sBack").onclick=()=>{save();if(window.AO)AO.back();else history.back()};
$("#lang").onclick=e=>{const b=e.target.closest("[data-l]");if(!b)return;S.lang=b.dataset.l;$("#reader").innerHTML="";
 buildLayers();
 started?render(true):startScreen(true)};
if(window.AO)AO.on(m=>{if(m.type==="back"&&started){startScreen(true);return}if(m.type==="settings"&&m.lang&&m.lang!==S.lang){S.lang=m.lang;$("#reader").innerHTML="";started?render(true):startScreen(true)}});

installHold($("#zone"),$("#scr"),{next:()=>started&&go(1),prev:()=>started&&go(-1)});
document.addEventListener("keydown",e=>{if(!started)return;if(e.key==="ArrowRight"||e.key===" "){e.preventDefault();go(1)}if(e.key==="ArrowLeft")go(-1)});
addEventListener("resize",()=>{if(!started)return;const s=STEPS[S.i];show(MYS[s.mi],framingFor(s)||[.5,.3,1],{instant:true,veil:!!s.open});setBead(s.bead)});

buildStrand();
requestAnimationFrame(()=>{startScreen(true);setBead("X")});
if(window.AO)AO.chrome({tabbar:false});
window.__rosary={go,S,get STEPS(){return STEPS},render,startScreen,chooseSet,setForDate,ART};
