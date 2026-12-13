// Certified 1960 Compline reader (Format 7). Latin only, by certified date.
// Text: the repo's loadPublishedLatinCompline() result for each approved date, snapshotted in
// compline.data.js (frames, sourceIds and gesture rubrics unchanged). Interface labels are EN/FR;
// no translation of the Office is shown, because none is rights-approved in the repo.
// Live SPA: replace COMPLINE.variants[date] with loadPublishedLatinCompline({date,context,minister,fetchSource}).frames.
import {COMPLINE} from "./compline.data.js";
const Q=(window.AO&&AO.params)||Object.fromEntries(new URLSearchParams(location.search));
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const S={lang:Q.lang==="fr"?"fr":"en",date:Q.cdate||Q.date||today(),context:"FINAL_PRAYER",minister:"NON_PRIEST"};
try{const v=JSON.parse(sessionStorage.getItem("ao.compline")||"{}");if(v.context)S.context=v.context;if(v.minister)S.minister=v.minister}catch{}
const T=(en,fr)=>S.lang==="fr"?fr:en;
const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
const KIND={INVITATION:["Invitation","Invitation"],BLESSING:["Blessing","Bénédiction"],LESSON:["Short lesson","Leçon brève"],RESPONSE:["Response","Répons"],
 INVOCATION:["Versicle","Verset"],EXAMINATION:["Examination of conscience","Examen de conscience"],CONFITEOR:["Confiteor","Confiteor"],ABSOLUTION:["Absolution (prayer)","Absolution (prière)"],
 OPENING:["Opening","Ouverture"],ALLELUIA:["Alleluia","Alléluia"],ANTIPHON:["Antiphon","Antienne"],PSALM:["Psalm","Psaume"],DOXOLOGY:["Gloria Patri","Gloria Patri"],HYMN:["Hymn","Hymne"],
 CHAPTER:["Chapter","Capitule"],SHORT_RESPONSORY:["Short responsory","Répons bref"],VERSICLE:["Versicle","Verset"],CANTICLE:["Canticle · Nunc dimittis","Cantique · Nunc dimittis"],
 DIALOGUE:["Dialogue","Dialogue"],OREMUS:["Oremus","Oremus"],COLLECT:["Collect","Oraison"],CONCLUSION:["Conclusion","Conclusion"],DISMISSAL:["Dismissal","Renvoi"],
 MARIAN_ANTIPHON:["Antiphon of Our Lady","Antienne à la Vierge"],MARIAN_COLLECT:["Prayer to Our Lady","Oraison à la Vierge"],FINAL_ASSISTANCE:["Final versicle","Verset final"],PATER_NOSTER:["Pater noster","Pater noster"]};
// Latin line typography: V./R. → ℣/℟, + → ✠, the mediant * in rubric red.
// Divinum Officium: "V." versicle, "R." response; a lowercase "v." only marks a plain line and is dropped.
const line=s=>esc(s).replace(/^v\.\s*/,'').replace(/^V\.\s*/,'<span class="r">℣.</span> ').replace(/^R\.\s*(br\.\s*)?/,'<span class="r">℟.</span> ').replace(/\s\+{1,3}\s/g,' <span class="r">✠</span> ').replace(/\s\*\s/g,' <span class="r">*</span> ');
function groups(frames){
  // consecutive psalm verses with the same sourceId form one psalm block; everything else is its own block
  const out=[];for(const f of frames){const last=out[out.length-1];
    if(f.kind==="PSALM"&&last&&last.kind==="PSALM"&&last.sourceId===f.sourceId){last.items.push(f);continue}
    out.push({kind:f.kind,sourceId:f.sourceId,items:[f]})}
  return out;
}
function psalmNo(g){const m=String(g.sourceId||"").match(/Psalm(\d+)/);return m?m[1]:""}
function render(){
  document.documentElement.lang=S.lang;
  document.querySelectorAll(".cp-lang button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.l===S.lang)));
  const certified=COMPLINE.dates.includes(S.date);
  const i=COMPLINE.dates.indexOf(S.date),near=COMPLINE.dates.find(d=>d>=S.date)||COMPLINE.dates[COMPLINE.dates.length-1];
  const nav=`<div class="cp-date"><button type="button" data-d="${certified&&i>0?COMPLINE.dates[i-1]:""}" ${certified&&i>0?"":"disabled"} aria-label="${T("Previous certified date","Date certifiée précédente")}">‹</button>
    <div><small>${T("CERTIFIED DATE","DATE CERTIFIÉE")}</small><b>${esc(certified?COMPLINE.labels[S.date]||S.date:S.date)}</b></div>
    <button type="button" data-d="${certified&&i<COMPLINE.dates.length-1?COMPLINE.dates[i+1]:""}" ${certified&&i<COMPLINE.dates.length-1?"":"disabled"} aria-label="${T("Next certified date","Date certifiée suivante")}">›</button></div>`;
  if(!certified){
    $("#body").innerHTML=nav+`<section class="cp-prep"><div class="eyb">${T("IN PREPARATION","EN PRÉPARATION")}</div>
      <p>${T("Compline for this date has not yet been certified. Each date of the 1960 Office is certified separately before it is shown.","Les Complies de cette date ne sont pas encore certifiées. Chaque date de l’Office de 1960 est certifiée séparément avant d’être affichée.")}</p>
      <p class="cp-mu">${T("Certified now: ","Certifiées à ce jour : ")}${esc(COMPLINE.labels[COMPLINE.dates[0]])} → ${esc(COMPLINE.labels[COMPLINE.dates[COMPLINE.dates.length-1]])}</p>
      <button type="button" class="cp-go" data-d="${near}">${T("Open the nearest certified date","Ouvrir la date certifiée la plus proche")}</button></section>`;
    return;
  }
  const frames=COMPLINE.variants[S.date][S.context+"|"+S.minister].map(n=>COMPLINE.table[n]);
  const seg=(name,val,opts)=>`<div class="cp-seg" role="radiogroup" aria-label="${esc(name)}">${opts.map(([v,l])=>`<button type="button" role="radio" aria-checked="${v===val}" class="${v===val?"on":""}" data-${name}="${v}">${esc(l)}</button>`).join("")}</div>`;
  const body=groups(frames).map(g=>{
    const k=KIND[g.kind]||[g.kind,g.kind];
    let head=T(k[0],k[1]);if(g.kind==="PSALM")head=T("Psalm ","Psaume ")+psalmNo(g);
    const f=g.items[0];
    const gest=f.rubric?`<p class="cp-gest"><img src="assets/icons/gesture-strike.png" alt="" width="22" height="22"><i lang="la">${esc(f.rubric)}</i></p>`:"";
    if(g.kind==="EXAMINATION")return `<section class="cp-b rub"><h3>${esc(head)}</h3>${f.la.map(l=>`<p lang="la">${esc(l)}</p>`).join("")}<p class="cp-mu">${T("Rubric: a pause for an examination of conscience, not a spoken prayer.","Rubrique : un temps d’examen de conscience, non une prière à dire.")}</p></section>`;
    return `<section class="cp-b k-${g.kind.toLowerCase()}"><h3>${esc(head)}</h3>${gest}${g.items.map(x=>x.la.map(l=>`<p lang="la">${g.kind==="PSALM"&&x.label?`<span class="vn">${esc(x.label.split(":")[1]||"")}</span>`:""}${line(l)}</p>`).join("")).join("")}<small class="src">${esc(f.sourceId||"")}</small></section>`;
  }).join("");
  $("#body").innerHTML=nav+`<div class="cp-opts">
     ${seg("context",S.context,[["FINAL_PRAYER",T("Last prayer of the day","Dernière prière du jour")],["OTHER_TIME",T("At another time","À un autre moment")]])}
     ${seg("minister",S.minister,[["NON_PRIEST",T("Alone or lay-led","Seul ou sans prêtre")],["PRIEST",T("Priest presiding","Prêtre présidant")]])}</div>
    <p class="cp-note">${T("Latin only: no translation of the Office is rights-approved yet.","Latin seul : aucune traduction de l’Office n’est encore autorisée.")}</p>
    <article class="cp-text" lang="la">${body}</article>
    <footer class="cp-foot"><p>${esc(COMPLINE.release.notice)}</p><p>${T("Source","Source")}: Divinum Officium (pinned) · <a href="src/office/LICENSE-DIVINUM-OFFICIUM-MIT.txt" target="_blank" rel="noopener">MIT ${T("licence & attribution","licence et attribution")}</a></p></footer>`;
}
document.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.id==="back"){window.AO?AO.back():history.back();return}
  if(b.dataset.l){S.lang=b.dataset.l;render();return}
  if(b.dataset.d){S.date=b.dataset.d;render();scrollTo(0,0);document.querySelector("#body").scrollTop=0;return}
  if(b.dataset.context){S.context=b.dataset.context}
  if(b.dataset.minister){S.minister=b.dataset.minister}
  if(b.dataset.context||b.dataset.minister){try{sessionStorage.setItem("ao.compline",JSON.stringify({context:S.context,minister:S.minister}))}catch{}render()}
});
if(window.AO){AO.chrome&&AO.chrome({tabbar:false,screen:"compline"});AO.on(m=>{if(m.type==="settings"&&m.lang&&m.lang!==S.lang){S.lang=m.lang;render()}})}
render();
window.__compline={S,render};
