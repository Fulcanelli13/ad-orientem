// Novena reader inside the Illustrated Ivory Prayer Book (format NOVENA_BOOK).
// Texts: src/pray/novena-book.data.js, generated from the repo's novena-corpus-v4
// with the repo's own block order (novena-runtime simple mode) and faces.
// Classic script (loads before the book boots). Day 1–9 rose-window stepper; the day is remembered per novena (this viewer only).
(function(){
const NOVENA_BOOK=self.AO_NOVENA_BOOK||{},CANON=self.AO_NOVENA_CANON||{};
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
const key=id=>"ao.novena."+id;
const day=id=>{try{const d=+sessionStorage.getItem(key(id));return d>=1&&d<=9?d:1}catch(e){return 1}};
const setDay=(id,d)=>{try{sessionStorage.setItem(key(id),String(d))}catch(e){}};
const latinOpen=new Set();
// FR status shown with the text: the repo's own frenchTextStatus, never hidden.
const FR_STATUS={
  SOURCE_LOCKED_TRADITIONAL_FRENCH:null,
  TRADITIONAL_FRENCH_WITNESS_VARIANT_NOT_PRINT_COLLATED:"Témoin français traditionnel · variante non collationnée sur l’imprimé.",
  EDITORIAL_TRANSLATION_ALIGNED_TO_ENGLISH_SOURCE:"Traduction éditoriale alignée sur la source anglaise · pas un texte français historique.",
  EDITORIAL_TRANSLATION_ALIGNED_TO_TRADITIONAL_ENGLISH_SOURCE:"Traduction éditoriale alignée sur la source anglaise traditionnelle · pas un texte français historique."
};
function rose(id,cur,L){
  // nine petals on a ring; the centre shows the day
  const R=72,c=94,petals=Array.from({length:9},(_,i)=>{const a=(i/9)*Math.PI*2-Math.PI/2,x=c+R*Math.cos(a),y=c+R*Math.sin(a),d=i+1;
    return `<button type="button" class="nv-p${d===cur?" on":""}${d<cur?" done":""}" style="left:${x}px;top:${y}px" data-nv-day="${d}" aria-label="${L?"Jour":"Day"} ${d}" aria-pressed="${d===cur}">${d}</button>`}).join("");
  return `<div class="nv-rose" role="group" aria-label="Day">${petals}<div class="nv-c"><small>${L?"JOUR":"DAY"}</small><b>${cur}</b><small>/ 9</small></div></div>`;
}
function block(b,lang,i,id){
  const L=lang==="fr";if(b.kind==="canonical")b={...b,...(CANON[b.id]||{kind:"missing",label:{en:b.id,fr:b.id}})};
  if(b.kind==="note")return `<p class="note">${esc(L?b.fr:b.en)}</p>`;
  if(b.kind==="missing")return `<p class="nofr">${L?"Prière canonique indisponible dans cette version.":"Canonical prayer record unavailable in this build."}</p>`;
  const v=L?b.fr:b.en,fb=L&&(b.frFallback||b.frLang!=="fr");
  const k=id+":"+i,showLa=latinOpen.has(k)&&b.la;
  return `<section class="nv-b"><div class="orn"><b>${esc((L?b.label.fr:b.label.en).toUpperCase())}${b.count>1?` · ×${b.count}`:""}</b></div>
   ${fb?`<p class="nofr">Pas de texte français vérifié pour cette prière : le texte anglais est donné.</p>`:""}
   <div class="tx${showLa?" lat":""}" lang="${showLa?"la":fb?"en":lang}">${esc(showLa?b.la:(v||b.en)).replace(/\n/g,"<br>")}</div>
   ${b.la?`<button type="button" class="nv-la" data-nv-la="${esc(k)}" aria-pressed="${!!showLa}">${showLa?(L?"FRANÇAIS":"ENGLISH"):"LATINE"}</button>`:""}</section>`;
}
function render(rawId,lang){
  const id=String(rawId).replace(/^novena:/,""),n=NOVENA_BOOK[id];if(!n)return "";
  const L=lang==="fr",T=o=>o?(L?o.fr:o.en):"",cur=day(id),d=n.days[cur-1];
  const frNote=L&&FR_STATUS[n.frenchTextStatus]?`<p class="nofr" data-fr-status="${esc(n.frenchTextStatus)}">${esc(FR_STATUS[n.frenchTextStatus])}</p>`:"";
  return `<div class="nv" data-nv="${esc(id)}" data-lang="${L?"fr":"en"}">
   <p class="lede">${esc(T(n.meaning))}</p>
   <p class="nv-when"><b>${esc(T(n.traditionalStart))}</b></p>
   ${rose(id,cur,L)}
   <div class="nv-day"><div class="eyb">${L?"JOUR":"DAY"} ${cur} · ${esc(T(d.theme))}</div><p class="nv-guide">${esc(T(d.guide))}</p></div>
   ${frNote}
   ${d.blocks.map((b,i)=>block(b,lang,cur+"-"+i,id)).join("")}
   <div class="nv-nav"><button type="button" data-nv-day="${cur-1}" ${cur===1?"disabled":""}>‹ ${L?"Jour précédent":"Previous day"}</button><button type="button" data-nv-day="${cur+1}" ${cur===9?"disabled":""}>${L?"Jour suivant":"Next day"} ›</button></div>
   <details class="nv-src"><summary>${L?"Sources et édition":"Sources & edition"}</summary>
    <p><b>${esc(n.source.work||"")}</b><br>${esc(n.source.authors||"")}<br>${esc(n.source.edition||"")}<br>${esc(n.source.approval||"")}</p>
    ${n.source.url?`<p><a href="${esc(n.source.url)}" target="_blank" rel="noopener noreferrer">${L?"Consulter le texte cité":"Read the cited text"} ↗</a></p>`:""}
    ${n.source.adaptation?`<p>${esc(n.source.adaptation)}</p>`:""}
    <p class="nv-fine">${esc(n.source.status||"")} · ${esc(n.frenchTextStatus||"")}</p></details>
  </div>`;
}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-nv-day],[data-nv-la]");if(!b)return;
  const box=b.closest(".nv");if(!box)return;e.preventDefault();e.stopPropagation();
  const id=box.dataset.nv,lang=box.dataset.lang==="fr"?"fr":"en";
  if(b.dataset.nvDay){const d=+b.dataset.nvDay;if(d<1||d>9)return;setDay(id,d);}
  if(b.dataset.nvLa){const k=b.dataset.nvLa;latinOpen.has(k)?latinOpen.delete(k):latinOpen.add(k);}
  const keepTop=box.getBoundingClientRect().top;
  box.outerHTML=render(id,lang);
  if(b.dataset.nvDay){const nb=document.querySelector(`.nv[data-nv="${id}"] .nv-day`);nb?.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});}
},true);
window.AO_NOVENA={has:id=>!!NOVENA_BOOK[String(id).replace(/^novena:/,"")],render,ids:Object.keys(NOVENA_BOOK)};
})();
