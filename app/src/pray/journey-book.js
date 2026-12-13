// Multi-stage devotions inside the Illustrated Ivory Prayer Book (Format 4 · stages).
// Texts: src/pray/journey-book.data.js, generated from the repo owners named per entry.
// Classic script, same page grammar as the novena book: a stage strip, the stage's guidance,
// its prayers, sources. Repo guidance is shown as guidance (italic note), never as a prayer.
// The stage is remembered per devotion (this viewer only). Montfort gets its live calendar.
(function(){
const JB=self.AO_JOURNEY_BOOK||{},CANON=self.AO_JOURNEY_CANON||{};
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
const key=id=>"ao.journey."+id;
const stg=(id,n)=>{try{const d=+sessionStorage.getItem(key(id));return d>=1&&d<=n?d:1}catch(e){return 1}};
const setStg=(id,d)=>{try{sessionStorage.setItem(key(id),String(d))}catch(e){}};
const latinOpen=new Set();
const Q=Object.fromEntries(new URLSearchParams(location.search));
const today=()=>{if(/^\d{4}-\d{2}-\d{2}$/.test(Q.date||""))return Q.date;const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const addDays=(iso,n)=>{const d=new Date(iso+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const fmt=(iso,L)=>new Date(iso+"T12:00:00Z").toLocaleDateString(L?"fr-FR":"en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});
// Same rule as the repo's montfortNextFeast/montfortSchedule: the next of four Marian feasts, 33 days before.
function montfort(j,L){
  const t=today(),y=+t.slice(0,4),c=[];for(let yr=y;yr<=y+1;yr++)for(const [m,d,en,fr] of j.feasts){const iso=`${yr}-${String(m).padStart(2,"0")}-${String(d).padStart(2,"0")}`;if(iso>=t)c.push({iso,en,fr})}
  c.sort((a,b)=>a.iso.localeCompare(b.iso));
  // Prefer the nearest feast that can still be prepared in full; otherwise the one in progress.
  const f=c.find(x=>addDays(x.iso,-33)>=t)||c[0],start=addDays(f.iso,-33);
  const inProg=t>=start&&t<f.iso,day=inProg?Math.round((Date.parse(t)-Date.parse(start))/864e5)+1:0;
  return `<p class="nv-when"><b>${L?"Pour l’":"For the "}${esc(L?f.fr:f.en)} · ${esc(fmt(f.iso,L))}</b><br>${inProg?(L?`Jour ${day} sur 33 de la préparation.`:`Day ${day} of 33 of the preparation.`):(L?`Commencer le ${fmt(start,L)}.`:`Begin on ${fmt(start,L)}.`)}</p>`;
}
const FR_NOTE={EDITORIAL_GUIDE_BILINGUAL:"Les indications sont une rédaction bilingue d’Ad Orientem d’après la source ; les prières viennent des textes canoniques."};
const EN_NOTE={EDITORIAL_GUIDE_BILINGUAL:"The guidance is Ad Orientem’s bilingual editorial direction from the source; the prayers are canonical texts."};
function block(b,lang,k){
  const L=lang==="fr";
  if(b.kind==="canonical")b={...(CANON[b.id]||{label:{en:b.id,fr:b.id},en:null}),kind:"source"};
  if(b.kind==="note")return `<p class="nv-guide jb-g">${esc(L?(b.fr||b.en):b.en)}</p>`;
  if(b.kind==="link")return `<button type="button" class="open-mod" data-jb-go="${esc(b.route)}" data-jb-p="${esc(JSON.stringify(b.params||{}))}">${esc(L?b.label.fr:b.label.en)} ›</button>`;
  let face=L?(b.frMode==="la"?"la":b.fr?"fr":"en"):(b.enMode==="la"?"la":"en");if(b.onlyLa)face="la";
  const showLa=(latinOpen.has(k)&&b.la)||face==="la";
  const text=showLa?b.la:face==="fr"?b.fr:b.en;
  const fb=L&&face==="en";
  const laNote=L&&face==="la"&&!b.onlyLa?`<p class="nofr">Texte latin de la source : pas de traduction française vérifiée.</p>`:"";
  return `<section class="nv-b"><div class="orn"><b>${esc((L?b.label.fr:b.label.en).toUpperCase())}</b></div>
   ${fb?`<p class="nofr">Pas de texte français vérifié pour cette prière : le texte anglais est donné.</p>`:""}${laNote}
   <div class="tx${showLa?" lat":""}" lang="${showLa?"la":face}">${esc(text||"").replace(/\n/g,"<br>")}</div>
   ${b.la&&!b.onlyLa&&face!=="la"?`<button type="button" class="nv-la" data-jb-la="${esc(k)}" aria-pressed="${!!showLa}">${showLa?(L?"FRANÇAIS":"ENGLISH"):"LATINE"}</button>`:""}
   ${b.links&&b.links.length?`<p class="nv-fine">${b.links.map((u,i)=>`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${L?"source":"source"} ${i+1} ↗</a>`).join(" · ")}</p>`:""}</section>`;
}
function render(id,lang){
  const j=JB[id];if(!j)return "";const L=lang==="fr",T=o=>o?(L?o.fr:o.en):"",n=j.stages.length,cur=stg(id,n),s=j.stages[cur-1];
  const note=L?FR_NOTE[j.frenchTextStatus]:EN_NOTE[j.frenchTextStatus];
  return `<div class="nv jb" data-jb="${esc(id)}" data-lang="${L?"fr":"en"}">
   ${j.schedule==="montfort"?montfort(j,L):""}
   <div class="jb-strip" role="group" aria-label="${esc(T(j.stageWord))}">${j.stages.map((x,i)=>`<button type="button" class="jb-s${i+1===cur?" on":""}${i+1<cur?" done":""}" data-jb-st="${i+1}" aria-pressed="${i+1===cur}" aria-label="${esc(T(j.stageWord))} ${i+1} · ${esc(T(x.theme))}">${i+1}</button>`).join("")}</div>
   <div class="nv-day"><div class="eyb">${esc(T(j.stageWord).toUpperCase())} ${cur} / ${n}${s.days&&s.days[0]<=33?` · ${L?"JOURS":"DAYS"} ${s.days[0]}–${s.days[1]}`:""}</div><h3 class="jb-h">${esc(T(s.theme))}</h3>${T(s.guide)?`<p class="nv-guide">${esc(T(s.guide))}</p>`:""}</div>
   ${note?`<p class="nofr" data-fr-status="${esc(j.frenchTextStatus)}">${esc(note)}</p>`:""}
   ${s.blocks.map((b,i)=>block(b,lang,id+":"+cur+":"+i)).join("")}
   <div class="nv-nav"><button type="button" data-jb-st="${cur-1}" ${cur===1?"disabled":""}>‹ ${L?"Précédent":"Previous"}</button><button type="button" data-jb-st="${cur+1}" ${cur===n?"disabled":""}>${L?"Suivant":"Next"} ›</button></div>
   <details class="nv-src"><summary>${L?"Sources et édition":"Sources & edition"}</summary>
    <p><b>${esc(j.source.work||"")}</b>${j.source.authors?`<br>${esc(j.source.authors)}`:""}${j.source.edition?`<br>${esc(j.source.edition)}`:""}</p>
    ${j.source.url?`<p><a href="${esc(j.source.url)}" target="_blank" rel="noopener noreferrer">${L?"Consulter la source":"Read the source"} ↗</a></p>`:""}
    ${j.source.adaptation?`<p>${esc(j.source.adaptation)}</p>`:""}
    <p class="nv-fine">${esc(j.source.status||"")} · <code>${esc(j.owner)}</code></p></details>
  </div>`;
}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-jb-st],[data-jb-la],[data-jb-go]");if(!b)return;
  const box=b.closest(".jb");if(!box)return;e.preventDefault();e.stopPropagation();
  if(b.dataset.jbGo){if(window.AO)AO.go(b.dataset.jbGo,JSON.parse(b.dataset.jbP||"{}"));return}
  const id=box.dataset.jb,lang=box.dataset.lang==="fr"?"fr":"en",n=JB[id].stages.length;
  if(b.dataset.jbSt){const d=+b.dataset.jbSt;if(d<1||d>n)return;setStg(id,d)}
  if(b.dataset.jbLa){const k=b.dataset.jbLa;latinOpen.has(k)?latinOpen.delete(k):latinOpen.add(k)}
  box.outerHTML=render(id,lang);
  if(b.dataset.jbSt){const nb=document.querySelector(`.jb[data-jb="${CSS.escape(id)}"] .nv-day`);nb?.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})}
},true);
window.AO_JOURNEY={has:id=>!!JB[id],render,ids:Object.keys(JB)};
})();
