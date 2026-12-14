/* Glossary & source drawer — the repo's glossary SOT (13 categories, 450 concepts, 350 Latin lexemes, 80 phrases).
   Navigation follows data/glossary/glossary-navigation-sot.v1.json: category cards, sectioned pages with the first
   section open and 8 items shown, global EN/FR/LA search, alphabetical view secondary. */
const Q=(window.AO&&AO.params)||Object.fromEntries(new URLSearchParams(location.search));
const S={lang:Q.lang==="fr"?"fr":"en",tab:Q.v==="phrases"?"phrases":Q.v==="latin"?"latin":"terms",cat:Q.cat||null,id:Q.id||null,q:Q.q||"",more:new Set(),G:null};
const T=(en,fr)=>S.lang==="fr"?fr:en,$=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
const L=o=>o==null?"":typeof o==="string"?o:(S.lang==="fr"?(o.fr??o.en):o.en)??"";
const norm=x=>String(x||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
const hay=c=>norm([c.lab?.en,c.lab?.fr,c.lab?.la,...(Array.isArray(c.al)?c.al:Object.values(c.al||{}).flat())].join(" "));
const secLabel=id=>id.replace(/_/g," ").replace(/^./,m=>m.toUpperCase());
function head(){const t=[["terms",T("Terms","Termes")],["latin",T("Latin words","Mots latins")],["phrases",T("Phrases","Expressions")]];
  return `<div class="lf-seg" role="tablist" style="margin:2px 0 12px">${t.map(([k,l])=>`<button role="tab" data-tab="${k}" class="${S.tab===k?"on":""}" aria-selected="${S.tab===k}">${l}</button>`).join("")}</div>
   <div class="lf-search"><input id="q" type="search" value="${esc(S.q)}" placeholder="${esc(T("Search in English, French or Latin","Rechercher en français, anglais ou latin"))}" aria-label="${esc(T("Search the glossary","Rechercher dans le glossaire"))}"></div>`}
const row=c=>`<button class="lf-item" data-id="${c.id}"><b>${esc(L(c.lab))}</b><small><i lang="la">${esc(c.lab?.la||"")}</i>${c.lab?.la?" · ":""}${esc(L(c.def)).slice(0,90)}${L(c.def).length>90?"…":""}</small></button>`;
function terms(){const G=S.G,q=norm(S.q);
  if(q){const hits=G.concepts.filter(c=>hay(c).includes(q));return `${hits.slice(0,80).map(row).join("")||`<p class="lf-note">${T("Nothing matches.","Aucun résultat.")}</p>`}${hits.length>80?`<p class="lf-note">${hits.length} ${T("results; refine the search","résultats ; affinez la recherche")}</p>`:""}`}
  if(!S.cat)return `<div class="lf-grid" style="grid-template-columns:repeat(auto-fill,minmax(140px,1fr))">${G.categories.map(c=>`<button class="lf-chipb" data-cat="${c.id}" style="min-height:64px">${esc(L(c.label))}<br><small style="font:13px var(--ao-serif);color:var(--ao-mu2)">${G.concepts.filter(x=>x.cat===c.id).length}</small></button>`).join("")}</div>`;
  const cat=G.categories.find(c=>c.id===S.cat);const secs=(cat.sections||[]).map(s=>typeof s==="string"?{id:s}:s);
  return `<h1 class="lf-h" style="font-size:26px">${esc(L(cat.label))}</h1>${secs.map((s,i)=>{const items=G.concepts.filter(c=>c.cat===S.cat&&c.sec===s.id);if(!items.length)return "";const all=S.more.has(s.id);
    return `<details class="lf-grp" ${i===0?"open":""}><summary>${esc(s.label?L(s.label):secLabel(s.id))}<span>${items.length}</span></summary>${(all?items:items.slice(0,8)).map(row).join("")}${items.length>8&&!all?`<button class="lf-opt" data-more="${s.id}" style="text-align:center">${T("Show all","Tout afficher")} (${items.length})</button>`:""}</details>`}).join("")}`}
function entry(){const c=S.G.concepts.find(x=>x.id===S.id);if(!c){S.id=null;return terms()}
  const src=(c.src||[]).map(id=>S.G.sources[id]).filter(Boolean);
  return `<article class="lf-art"><span class="eyb">${esc(c.id)}</span><h1>${esc(L(c.lab))}</h1>
   <p class="lf-note">${c.lab?.en?`EN <b>${esc(c.lab.en)}</b>`:""} · ${c.lab?.fr?`FR <b>${esc(c.lab.fr)}</b>`:""}${c.lab?.la?` · LA <b lang="la">${esc(c.lab.la)}</b>`:""}</p>
   <section class="lf-blk"><p>${esc(L(c.def))}</p>${c.exp?`<p>${esc(L(c.exp))}</p>`:""}</section>
   ${src.length?`<p class="lf-src">${src.map(s=>s.url?`<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a>`:`<span>${esc(s.title)}</span>`).join("")}</p>`:""}</article>`}
function latin(){const q=norm(S.q),V=S.G.lexemes.filter(x=>!q||norm(x.l+" "+x.g).includes(q));
  return `${S.lang==="fr"?`<p class="lf-note">Sens donnés en anglais dans le registre du dépôt ; les cartes du cours latin sont bilingues.</p>`:""}<table class="lf-tbl"><tr><th>${T("Word","Mot")}</th><th>${T("Meaning","Sens")}</th><th>${T("Lesson","Leçon")}</th></tr>${V.slice(0,200).map(x=>`<tr><td lang="la"><i>${esc(x.l)}</i><br><small style="color:var(--ao-mu2)">${esc(x.p||"")}</small></td><td lang="en">${esc(x.g||"")}</td><td><button class="lf-opt" style="min-height:44px;min-width:44px;padding:0 10px;width:auto;margin:0;text-align:center" data-go="latin" data-lesson="${x.n}">${x.n}</button></td></tr>`).join("")}</table>${V.length>200?`<p class="lf-note">${V.length} · ${T("search to narrow","recherchez pour affiner")}</p>`:""}`}
function phrases(){const q=norm(S.q),P=S.G.phrases.filter(x=>!q||norm(x.la+" "+x.t?.en+" "+x.t?.fr).includes(q));
  return P.map(p=>`<section class="lf-blk" style="border-top:1px solid var(--ao-line);padding-top:10px"><p class="la" lang="la">${esc(p.la)}</p><p>${esc(L(p.t))}</p>${(p.src||[]).length?`<p class="lf-src">${p.src.map(id=>S.G.sources[id]).filter(Boolean).map(s=>s.url?`<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a>`:`<span>${esc(s.title)}</span>`).join("")}</p>`:""}</section>`).join("")}
function render(){window.AO&&AO.inner&&AO.inner(!!S.id||(!!S.cat&&!Q.cat));document.documentElement.lang=S.lang;$("#back").setAttribute("aria-label",T("Back","Retour"));
  $("#ttl").innerHTML=`<span class="eyb">${T("FORMATION","FORMATION")}</span><b>${T("Glossary","Glossaire")}</b>`;
  $("#body").innerHTML=S.id?entry():head()+(S.tab==="terms"?terms():S.tab==="latin"?latin():phrases());$("#nav").hidden=true}
const keepQ=()=>{const i=$("#q");if(!i)return;const p=i.selectionStart;render();const j=$("#q");j.focus();j.setSelectionRange(p,p)};
document.addEventListener("click",e=>{const el=e.target.closest("[data-tab],[data-cat],[data-id],[data-more],[data-go],#back");if(!el)return;
  if(el.id==="back"){if(S.id){S.id=null;return render()}if(S.cat&&!Q.cat){S.cat=null;return render()}return window.AO?AO.back():history.back()}
  if(el.dataset.tab){S.tab=el.dataset.tab;S.cat=null;return render()}if(el.dataset.cat){S.cat=el.dataset.cat;return render()}
  if(el.dataset.id){S.id=el.dataset.id;render();$("#body").scrollTop=0;return}if(el.dataset.more){S.more.add(el.dataset.more);const y=$("#body").scrollTop;render();$("#body").scrollTop=y;return}
  if(el.dataset.go&&window.AO)AO.go("latin",{lesson:el.dataset.lesson,lang:S.lang})});
document.addEventListener("input",e=>{if(e.target.id==="q"){S.q=e.target.value;clearTimeout(S._t);S._t=setTimeout(keepQ,180)}});
if(window.AO){AO.on(m=>{if(m.type==="back"){if(S.id){S.id=null;return render()}if(S.cat&&!Q.cat){S.cat=null;return render()}}if(m.type==="settings"){if(m.lc)document.documentElement.dataset.lc=m.lc;if(m.lang&&m.lang!==S.lang){S.lang=m.lang;render()}}});AO.chrome({tabbar:false,tab:"formation"});AO.ready({module:"glossary"})}
S.G=await fetch("src/learn/data/glossary.json").then(r=>r.json());render();
window.__glossary={S,render};
