/* Formation · one reader for every study corpus (catechism, apologetics, crisis, biblical & patristic answers,
   Mass study, spiritual life, ethics, traditional life, customs library, saints index).
   Data: src/learn/data/<corpus>.json — a pure snapshot, swappable for the live stores (see INTEGRATION_NOTES §13). */
const Q=(window.AO&&AO.params)||Object.fromEntries(new URLSearchParams(location.search));
const S={lang:Q.lang==="fr"?"fr":"en",c:Q.c||"catechism",id:Q.id||null,q:"",f:null,today:Q.date||new Date().toISOString().slice(0,10),D:null,fromHub:!Q.id};
const T=(en,fr)=>S.lang==="fr"?fr:en,$=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
const md=t=>esc(t).replace(/\*([^*]+)\*/g,"<i>$1</i>").replace(/\n/g,"<br>");
const L=o=>o==null?"":typeof o==="string"?o:(S.lang==="fr"?(o.fr??o.en):o.en)??"";
const missingFr=o=>S.lang==="fr"&&o&&typeof o==="object"&&!o.fr&&o.en;
const norm=x=>String(x||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
const GO_FALLBACK={massdoor:"home.html",atlas:"atlas.html",novena:"prayers.html",study:"study.html",glossary:"glossary.html",latin:"latin.html"};
const go=(r,p)=>{if(window.AO&&AO.go)return AO.go(r,{...p,lang:S.lang});const u=GO_FALLBACK[r];if(u)location.href=u+"?"+new URLSearchParams({...p,lang:S.lang});return null};
const STATUS_LABEL={RESEARCH_STAGED:["EDITORIAL DRAFT","BROUILLON ÉDITORIAL"],REPO_SOURCED_TEXT:null,CANONICAL_VERIFIED:null};

/* ---- customs: status windows ---- */
const win=()=>[["",T("All","Tout")],["today",T("Today","Aujourd’hui")],["cont",T("Continuing","En cours")],["soon",T("Approaching","Bientôt")],["later",T("Later","Plus tard")],["any",T("Any time","À tout moment")]];
function custStatus(it){const w=(it.win||[]);if(!w.length)return "any";const t=S.today;
  for(const [a,b] of w){if(a<=t&&t<=b)return a===b?"today":"cont"}
  const next=w.map(x=>x[0]).filter(a=>a>t).sort()[0];if(!next)return "later";
  const days=(new Date(next)-new Date(t))/864e5;return days<=30?"soon":"later"}
const custNext=it=>{const t=S.today;const w=(it.win||[]).find(([a,b])=>b>=t);return w?w[0]:null};
const fmt=iso=>iso?new Date(iso+"T12:00:00Z").toLocaleDateString(S.lang==="fr"?"fr-FR":"en-GB",{day:"numeric",month:"long",timeZone:"UTC"}):"";

async function load(){S.D=await fetch(`src/learn/data/${encodeURIComponent(S.c)}.json`).then(r=>r.json());}
function order(){return S.D.groups.flatMap(g=>g.items)}
function status(){const st=S.D.status||{};const lab=STATUS_LABEL[st.tag];const txt=L(st);if(!lab&&!txt)return "";
  return `<div class="lf-status">${lab?`<b>${T(...lab)}</b>`:""}${esc(txt)}</div>`}
function itemRow(id){const it=S.D.items[id];if(!it)return "";let sub="";
  if(S.c==="customs"){const st=custStatus(it),n=custNext(it);sub=(win().find(w=>w[0]===st)||[])[1]+(n&&st!=="today"&&st!=="cont"?" · "+fmt(n):"")+(it.occasion?" · "+L(it.occasion):"")}
  else if(S.c==="saints")sub=it.kicker+(it.rank?" · "+T(["","Class I","Class II","Class III","Commemoration"][it.rank],["","Iʳᵉ classe","IIᵉ classe","IIIᵉ classe","Commémoraison"][it.rank]):"")
  else sub=(it.kicker||"")+(it.empty?" · "+T("not yet written","pas encore rédigé"):"");
  return `<button class="lf-item${it.empty?" dim":""}" data-id="${esc(id)}"><b>${esc(L(it.title))}</b><small>${esc(sub)}</small></button>`}
function index(){
  const D=S.D,q=norm(S.q);
  $("#ttl").innerHTML=`<span class="eyb">${T("FORMATION","FORMATION")}</span><b>${esc(L(D.title))}</b>`;
  let chips="";
  if(S.c==="customs")chips=`<div class="lf-chips" role="group" aria-label="${T("When","Quand")}">${win().map(([k,l])=>`<button data-f="${k}" class="${(S.f||"")===k?"on":""}" aria-pressed="${(S.f||"")===k}">${esc(l)}</button>`).join("")}</div>`;
  else if(D.groups.length>3&&D.groups.length<=16)chips=`<div class="lf-chips" role="group" aria-label="${T("Sections","Sections")}"><button data-f="" class="${!S.f?"on":""}" aria-pressed="${!S.f}">${T("All","Tout")}</button>${D.groups.map(g=>`<button data-f="${esc(g.id)}" class="${S.f===g.id?"on":""}" aria-pressed="${S.f===g.id}">${esc(L(g.title))}</button>`).join("")}</div>`;
  const match=id=>{const it=D.items[id];if(S.c==="customs"&&S.f&&custStatus(it)!==S.f)return false;
    return !q||norm(L(it.title)+" "+(it.title?.en||"")+" "+(it.kicker||"")+" "+L(it.occasion)+" "+L(it.region)).includes(q)};
  const groups=D.groups.filter(g=>S.c==="customs"||!S.f||g.id===S.f).map(g=>({...g,ids:g.items.filter(match)})).filter(g=>g.ids.length);
  const total=groups.reduce((a,g)=>a+g.ids.length,0);
  $("#body").innerHTML=`${L(D.intro)?`<p class="lf-intro">${esc(L(D.intro))}</p>`:""}${status()}
   <div class="lf-search"><input id="q" type="search" value="${esc(S.q)}" placeholder="${esc(T("Search","Rechercher"))}" aria-label="${esc(T("Search this section","Rechercher dans cette section"))}"></div>${chips}
   ${S.lang==="fr"&&Object.values(D.items).some(i=>!i.title?.fr)?`<p class="lf-note">${esc(Object.values(D.items).every(i=>!i.title?.fr)?"Titres en anglais seulement dans le dépôt ; le texte est bilingue.":"Certains titres n’existent qu’en anglais dans le dépôt.")}</p>`:""}
   ${groups.map((g,i)=>`<details class="lf-grp" ${i<2||q||S.f?"open":""}><summary>${esc(L(g.title))}<span>${g.ids.length}</span></summary>${g.ids.map(itemRow).join("")}</details>`).join("")||`<p class="lf-note">${T("Nothing matches.","Aucun résultat.")}</p>`}
   <p class="lf-note">${total} · ${T("Source files","Fichiers sources")}: ${esc((D.from||[]).join(" · "))}</p>`;
  $("#nav").hidden=true;
}
function srcHTML(ids,loc){const so=S.D.sources||{};const list=(ids||[]).map(id=>so[id]).filter(Boolean);if(!list.length&&!loc)return "";
  return `<p class="lf-src">${list.map(s=>s.url?`<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}${s.locator?" · "+esc(s.locator):""}</a>`:`<span>${esc(s.title)}</span>`).join("")}${loc?`<span>${esc(loc)}</span>`:""}</p>`}
function article(){
  const it=S.D.items[S.id];if(!it){S.id=null;return index()}
  const ord=order(),k=ord.indexOf(S.id);
  $("#ttl").innerHTML=`<span class="eyb">${esc(L(S.D.title))}</span><b>${esc(it.kicker||"")}</b>`;
  const links=[];
  if(S.c==="customs"){const n=custNext(it);if(n)links.push(`<button class="lf-link" data-go="massdoor" data-p='${esc(JSON.stringify({date:n}))}'><b>${T("Open the day in the Calendar","Ouvrir le jour au calendrier")}</b><small>${esc(fmt(n))}</small></button>`)}
  if(S.c==="saints"){for(const d of it.inCalendar||[])links.push(`<button class="lf-link" data-go="massdoor" data-p='${esc(JSON.stringify({date:d}))}'><b>${T("The feast in the Calendar","La fête au calendrier")}</b><small>${esc(fmt(d))}</small></button>`);
    for(const n of it.novenas||[])links.push(`<button class="lf-link" data-go="novena" data-p='${esc(JSON.stringify({open:"item:novena:"+n.id}))}'><b>${esc(T(n.en,n.fr))}</b><small>${T("Prayer Book · related novena","Livre de prières · neuvaine associée")}</small></button>`);
    if(it.painting)links.push(`<a class="lf-link" href="${esc(it.painting.source)}" target="_blank" rel="noopener noreferrer"><b>${esc(it.painting.title)}</b><small>${esc(it.painting.artist)} · ${T("approved feast painting","peinture de fête approuvée")} ↗</small></a>`);
    links.push(`<button class="lf-link" data-go="atlas" data-p='${esc(JSON.stringify({lens:"places",q:(it.title.en||"").replace(/^(Sts?\.|Saints?|Bl\.)\s*/,"").split(/[,&]/)[0].trim()}))}'><b>${T("Places in the Atlas","Lieux dans l’atlas")}</b><small>${T("Search sacred places by this name","Chercher des lieux sacrés à ce nom")}</small></button>`);
    for(const u of it.links||[])links.push(`<a class="lf-link" href="${esc(u)}" target="_blank" rel="noopener noreferrer"><b>${T("Further reading","Pour aller plus loin")}</b><small>${esc(u.replace(/^https?:\/\//,"").slice(0,48))} ↗</small></a>`)}
  $("#body").innerHTML=`<article class="lf-art">${S.D.status?.tag==="RESEARCH_STAGED"?status():""}<h1>${esc(L(it.title))}</h1>${it.titleFrStatus&&S.lang==="fr"?`<p class="lf-note">Titre français provisoire, en cours de relecture.</p>`:""}${missingFr(it.title)?`<p class="lf-note">Titre en anglais seulement dans la source.</p>`:""}
   ${it.question?`<p class="q">${esc(L(it.question))}</p>`:""}${it.summary?`<p class="q">${esc(L(it.summary))}</p>`:""}
   ${S.c==="customs"&&it.region?`<p class="lf-note">${esc(L(it.region))}</p>`:""}
   ${it.empty?`<p class="lf-note warn">${T("The repository lists this question but has no text for it yet.","Le dépôt prévoit cette question mais n’en a pas encore le texte.")}</p>${it.topics?`<p class="lf-note">${esc(it.topics.join(" · "))}</p>`:""}`:""}
   ${it.blocks.map(b=>`<section class="lf-blk">${b.h?`<h3>${esc(L(b.h))}</h3>`:""}${b.attr?`<p class="attr">${esc(b.attr)}</p>`:""}${b.la?`<p class="la" lang="la">${md(b.la)}</p>`:""}
     ${b.t?`<p ${missingFr(b.t)?'lang="en"':""}>${md(L(b.t))}</p>`:""}${missingFr(b.t)?`<p class="lf-note">Texte en anglais seulement dans la source.</p>`:""}${b.note?`<p class="lf-note">${md(L(b.note))}</p>`:""}${srcHTML(b.src,b.loc)}</section>`).join("")}
   ${it.pending&&it.pending.length?`<p class="lf-note warn">${T("Open verification points","Points de vérification ouverts")}: ${esc(it.pending.map(x=>typeof x==="string"?x:x.note||x.id||"").join(" · "))}</p>`:""}
   ${links.length?`<div class="lf-links">${links.join("")}</div>`:""}</article>`;
  $("#nav").hidden=false;
  $("#nav").innerHTML=`<button data-a="prev" ${k<=0?"disabled":""} aria-label="${T("Previous","Précédent")}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg></button><span>${k+1} / ${ord.length}</span><button data-a="next" ${k>=ord.length-1?"disabled":""} aria-label="${T("Next","Suivant")}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 5l7 7-7 7"/></svg></button>`;
  $("#body").scrollTop=0;
}
function render(){window.AO&&AO.inner&&AO.inner(!!S.id&&!(Q.id&&S.id===Q.id&&!S.moved));document.documentElement.lang=S.lang;$("#back").setAttribute("aria-label",T("Back","Retour"));S.id?article():index()}
document.addEventListener("click",e=>{const el=e.target.closest("[data-id],[data-f],[data-a],[data-go],#back");if(!el)return;
  if(el.id==="back"){if(S.id&&!(Q.id&&S.id===Q.id&&!S.moved)){S.id=null;return render()}return window.AO?AO.back():history.back()}
  if(el.dataset.id){S.id=el.dataset.id;S.moved=true;return render()}
  if(el.dataset.f!==undefined){S.f=el.dataset.f||null;return render()}
  if(el.dataset.go){e.preventDefault();return go(el.dataset.go,el.dataset.p?JSON.parse(el.dataset.p):{})}
  const ord=order(),k=ord.indexOf(S.id);if(el.dataset.a==="prev"&&k>0){S.id=ord[k-1];S.moved=true;render()}if(el.dataset.a==="next"&&k<ord.length-1){S.id=ord[k+1];S.moved=true;render()}});
document.addEventListener("input",e=>{if(e.target.id!=="q")return;S.q=e.target.value;clearTimeout(S._t);S._t=setTimeout(()=>{const p=e.target.selectionStart;index();const i=$("#q");i.focus();i.setSelectionRange(p,p)},180)});
if(window.AO){AO.on(m=>{if(m.type==="back"){if(S.id){S.id=null;return render()}}if(m.type==="settings"){if(m.lc)document.documentElement.dataset.lc=m.lc;if(m.date)S.today=m.date;if(m.lang&&m.lang!==S.lang){S.lang=m.lang;render()}}});AO.chrome({tabbar:false,tab:"formation"});AO.ready({module:"study"})}
await load();render();
window.__study={S,render};
