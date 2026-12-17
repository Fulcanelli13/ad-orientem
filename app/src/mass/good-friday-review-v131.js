import {loadGoodFridayReaderData} from "./reader-good-friday.js";
import {projectGoodFridayOpening} from "./good-friday-opening-v131.js";
const Q=window.AO?.params||Object.fromEntries(new URLSearchParams(location.search));
const lang=Q.lang==="fr"?"fr":"en",T=(en,fr)=>lang==="fr"?fr:en;
document.documentElement.lang=lang;
const $=s=>document.querySelector(s),mr=$("#mr"),body=$("#body");
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const state={mode:["live","simple","missal"].includes(Q.mode)?Q.mode:"live",i:0,model:null};
const labels={STAND:["Stand","Debout"],SIT:["Sit","Assis"],KNEEL:["Kneel","À genoux"],KNEEL_PROFOUND_BOW:["Kneel and bow profoundly","À genoux, inclinaison profonde"],KNEEL_UPRIGHT:["Kneel upright","À genoux, redressé"]};
const titles={"GF-OPEN-010":["Entrance in silence","Entrée en silence"],"GF-OPEN-020":["Prostration of the ministers","Prostration des ministres"],"GF-OPEN-030":["Opening prayer","Prière d'ouverture"],"GF-OPEN-040":["Rise after the prayer","Levez-vous après la prière"],"GF-LESS-110":["First lesson · Osee","Première lecture · Osée"],"GF-LESS-120":["Oremus","Oremus"],"GF-LESS-130":["Flectamus genua","Flectamus genua"],"GF-LESS-140":["Levate · Prayer","Levate · Prière"],"GF-LESS-210":["Second lesson · Exodus","Deuxième lecture · Exode"],"GF-PASS-310":["Passion according to St John","Passion selon saint Jean"],"GF-PASS-320":["Death of Our Lord","Mort de Notre Seigneur"],"GF-PASS-330":["Passion · Continued","Passion · Suite"]};
const voices={CHRONISTA:"C. Chronista",CHRISTUS:"✠ Christus",SYNAGOGA:"S. Synagoga"};
const speaker=r=>voices[r.speaker]||(r.speaker==="CELEBRANT"?T("Celebrant","Célébrant"):"");
function heading(c){if(c.eventId==="GF-SOP-400")return T("The Solemn Prayers","Les oraisons solennelles");
 if(c.prayerNumber)return c.prayerTitle+" · "+({INTENTION:T("Intention","Intention"),KNEEL:"Flectamus genua",PRAYER:"Levate"}[c.stage]);
 return T(...titles[c.eventId])}
const cueGloss={"Oremus.":["Let us pray.","Prions."],"Flectamus genua.":["Let us kneel.","Fléchissons les genoux."],"Levate.":["Arise.","Levez-vous."]};
const actions={SILENT_PRAYER:["Pray in silence","Priez en silence"],PAUSE_BRIEFLY:["Remain kneeling briefly","Restez à genoux un instant"]};
function row(r){return '<div class="mr-u gf-row" data-gf-row="'+esc(r.id)+'"'+(r.speaker?' data-speaker="'+esc(r.speaker)+'"':'')+'>'+(speaker(r)?'<span class="mr-who">'+esc(speaker(r))+'</span>':'')+'<p class="la" lang="la">'+esc(r.latin)+'</p>'+(cueGloss[r.latin]?'<p class="vn">'+esc(T(...cueGloss[r.latin]))+'</p>':'')+'</div>'}
function card(c,mode){const action=actions[c.action],text=c.rows.map(row).join("");return '<section class="mr-card" data-gf-card="'+esc(c.id)+'" data-event="'+esc(c.eventId)+'" data-posture="'+esc(c.posture)+'"><div class="mr-ch"><h2>'+esc(heading(c))+'</h2></div><div class="mr-pos">'+esc(T(...labels[c.posture]))+'</div>'+(action?'<p class="mr-rub">'+esc(T(...action))+'</p>':'')+(mode==="simple"&&text&&!c.prayerNumber?'<details class="gf-disclosure"><summary>'+T("Latin text","Texte latin")+'</summary>'+text+'</details>':text)+'</section>'}
function render(){const cards=state.model.cards,mode=state.mode,c=cards[state.i];mr.dataset.mode=mode;mr.classList.toggle("missal",mode==="missal");
 $("#ttl").innerHTML='<span class="eyb">'+T("1962 · Review","1962 · Révision")+'</span><b>'+T("Good Friday","Vendredi saint")+'</b>';
 $("#bar").innerHTML='<div class="mr-seg">'+["live","simple","missal"].map(m=>'<button data-mode-choice="'+m+'" aria-pressed="'+(m===mode)+'" class="'+(m===mode?"on":"")+'">'+({live:"LIVE",simple:"Simple",missal:T("Missal","Missel")}[m])+'</button>').join("")+'</div>';
 const note='<p class="mr-note warn">'+T("Review: opening rites, Passion and solemn prayers. Latin source text; full translations pending.","Révision : ouverture, Passion et oraisons solennelles. Texte latin ; traductions intégrales en attente.")+'</p>';
 const end='<p class="mr-note warn" data-review-end>'+T("End of review segment. Adoration of the Cross and subsequent rites are not yet available here.","Fin du segment de révision. L’adoration de la Croix et les rites suivants ne sont pas encore disponibles ici.")+'</p>';
 body.innerHTML=note+(mode==="missal"?cards.map(x=>card(x,mode)).join("")+end:card(c,mode)+(state.i===cards.length-1?end:""));body.scrollTop=0;
 if(mode==="missal"&&state.i>0)body.querySelector('[data-gf-card="'+c.id+'"]')?.scrollIntoView({block:"start"});
 $("#nav").innerHTML='<button class="ao-icb" data-step="prev" aria-label="'+T("Previous","Précédent")+'" '+(state.i===0?"disabled":"")+'>‹</button><progress class="gf-progress" max="'+cards.length+'" value="'+(state.i+1)+'" aria-label="'+T("Review progress","Progression")+'"></progress><button class="ao-icb mr-next" data-step="next" '+(state.i===cards.length-1?"disabled":"")+'>'+T("Next","Suivant")+' ›</button>';
 window.AO?.guard({on:mode!=="missal",en:"Leave the Good Friday reader?",fr:"Quitter le lecteur du Vendredi saint ?"});
}
function rememberMissal(){if(state.mode!=="missal")return;const top=body.getBoundingClientRect().top+12,list=[...body.querySelectorAll("[data-gf-card]")];const i=list.findLastIndex(el=>el.getBoundingClientRect().top<=top);if(i>=0)state.i=i}
mr.addEventListener("click",e=>{const m=e.target.closest("[data-mode-choice]"),s=e.target.closest("[data-step]");if(m&&state.model){rememberMissal();state.mode=m.dataset.modeChoice;render()}else if(s&&state.model){state.i=Math.max(0,Math.min(state.model.cards.length-1,state.i+(s.dataset.step==="next"?1:-1)));render()}});
$("#back").setAttribute("aria-label",T("Back","Retour"));$("#back").onclick=()=>window.AO?.back();$("#more").hidden=true;
try{if(Q.date&&Q.date!=="2027-03-26")throw Error("UNSUPPORTED_DATE");state.model=projectGoodFridayOpening(await loadGoodFridayReaderData());render();window.__goodFridayReview=state;window.AO?.ready({title:T("Good Friday","Vendredi saint")})}catch(e){body.textContent=T("Good Friday review unavailable. No ordinary Mass substituted.","Révision indisponible. Aucune messe ordinaire substituée.");mr.dataset.error="true";console.error(e)}
