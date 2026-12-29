/* Ad Orientem · calendar observances (v1.1 prototype), after calendar-polish.js.
   Adds to the existing Calendar, in its own components:
   · Day: an Obligation line on holy days, a Penance line on days of fast/abstinence and
     Ember days, their canons in "Rubrical basis", an "In the Atlas" line for a saint with a
     documented place, and a "Votive Mass" button beside "Open this Mass".
   · Month grid: ◆ holy day, ◇ abstinence/fast, E (QT) Ember day, with a second legend line.
   · Ordo list: the same tags and facts.  · Home: the holy-day tag in the celebration line.
   Rules: src/calendar/observance-engine.js. Places: src/find/saint-places.data.js. */
(function(){
 if(!window.AO_OBS)return;
 const O=window.AO_OBS,fr=()=>L==="fr",T=(en,f)=>fr()?f:en;
 const E=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
 const SP=window.AO_SAINT_PLACES||{saints:{}};
 const norm=n=>String(n||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/’/g,"'").trim()
   .replace(/^(st\.?|saint|sts\.?|saints|ss\.|blessed|bl\.|s\.)\s+/,"").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
 function placesFor(id){const d=day(id);if(!d)return [];const names=[d.en,...(d.comm||[]).map(c=>c.en)];const out=[];
  for(const n of names){for(const p of SP.saints[norm(n)]||[])if(!out.find(x=>x.id===p.id))out.push({...p,saint:n})}return out}
 const obs=id=>{const d=day(id);return O.observe(id,{rank:d?+d.r:null})};
 const has=o=>o.holy||o.fast||o.abst||o.ember||o.lifted;
 function rows(id){
  const o=obs(id),l=O.labels(o,fr()?"fr":"en");let h="";
  if(o.holy){h+=`<div class="ln aoObl"><span class="k">${T("Obligation","Précepte")}</span><span class="x"><em>${E(l.holyName)}</em> ${E(l.holy)}<div class="aoTags"><span class="aoTag${o.holy.obliged?"":" mu"}">◆ ${E(o.holy.obliged?T("HOLY DAY","FÊTE DE PRÉCEPTE"):T("NOT OF OBLIGATION","SANS PRÉCEPTE"))}</span></div><small class="aoNote">${E(O.TX.local[fr()?1:0])}</small></span></div>`}
  if(l.pen||l.lifted||l.ember){
   const bits=[l.pen?`<em>${E(l.disc)}</em> ${E(l.pen)}`:"",l.lifted?`<em>${E(l.disc)}</em> ${E(l.lifted)}`:"",l.ember&&!l.pen?`<em>${E(l.disc)}</em> ${E(l.ember)}`:""].filter(Boolean).join("<br>");
   const tags=[l.pen?`<span class="aoTag">◇ ${E((o.fast&&o.abst?T("FAST · ABSTINENCE","JEÛNE · ABSTINENCE"):o.abst?T("ABSTINENCE","ABSTINENCE"):T("FAST","JEÛNE")))}</span>`:"",o.ember?`<span class="aoTag mu">${E(T("EMBER DAY","QUATRE-TEMPS"))}</span>`:""].join("");
   h+=`<div class="ln aoPen"><span class="k">${T("Penance","Pénitence")}</span><span class="x">${bits}${tags?`<div class="aoTags">${tags}</div>`:""}<small class="aoNote">${E(O.TX.check[fr()?1:0])} <button class="aoLinkBtn" data-a="aoSettings">${T("Your discipline","Votre discipline")} ›</button></small></span></div>`}
  return h;
 }
 function atlasRow(id){const ps=placesFor(id);if(!ps.length)return "";
  return `<div class="ln aoAtl"><span class="k">${T("In the Atlas","Dans l’Atlas")}</span><span class="x">${ps.slice(0,3).map(p=>`<button class="aoLinkBtn big" data-a="aoAtlas" data-v="${E(p.id)}">${E(p.n)} ›</button><br><em>${E(p.loc)}</em> ${E(p.saint)}`).join("<br>")}</span></div>`}
 function basisItems(id){const o=obs(id),l=O.labels(o,fr()?"fr":"en"),li=[];
  if(o.holy)li.push(`<li><b>${T("Obligation","Précepte")}</b> · ${E(l.holyRef)}${o.region==="fr"?` · ${T("France: Christmas, Ascension, Assumption, All Saints","France : Noël, Ascension, Assomption, Toussaint")}`:""}</li>`);
  if(l.ref)li.push(`<li><b>${T("Penance","Pénitence")}</b> · ${E(l.ref)} · ${E(l.disc)}</li>`);
  return li.join("")}
 const _ordoBlock=ordoBlock;
 ordoBlock=function(id,opt){
  let h=_ordoBlock(id,opt);
  const add=rows(id),atl=atlasRow(id),bi=basisItems(id);
  if(add){const i=h.indexOf('<div class="ln">');h=i>=0?h.slice(0,i)+add+h.slice(i):h.replace(/<div class="aoCalOrdoFoot">/,add+'<div class="aoCalOrdoFoot">')}
  if(atl)h=h.replace(/<div class="aoCalOrdoFoot">/,atl+'<div class="aoCalOrdoFoot">');
  if(bi){if(/<details class="aoCalBasis">/.test(h))h=h.replace(/(<details class="aoCalBasis">[\s\S]*?<ul>[\s\S]*?)(<\/ul>)/,`$1${bi}$2`);
   else h=h.replace(/<div class="aoCalOrdoFoot">/,`<div class="aoCalOrdoFoot"><details class="aoCalBasis"><summary>${T("Rubrical basis","Fondement rubrical")}</summary><ul>${bi}</ul></details>`)}
  return h;
 };
 const _calDay=calDay;
 calDay=function(){
  let h=_calDay();
  return h.replace(/<div style="margin:12px 14px 0"><button class="btn ghost" data-a="openDoor" data-v="([\d-]+)">([^<]*)<\/button><\/div>/,(m,id,lbl)=>
   `<div style="margin:12px 14px 0"><button class="btn ghost" data-a="openDoor" data-v="${id}">${lbl}</button><button class="aoLinkBtn aoVot" data-a="aoVotive" data-v="${id}">${T("Votive Masses for this day","Messes votives pour ce jour")} ›</button></div>`);
 };
 function marks(id){const o=obs(id),m=[];if(o.holy&&o.holy.obliged)m.push('<b class="hd">◆</b>');if(o.fast||o.abst)m.push('<b class="ab">◇</b>');if(o.ember)m.push(`<b class="em">${fr()?"Q":"E"}</b>`);return m.join("")}
 const _calMonth=calMonth;
 calMonth=function(){
  let h=_calMonth();
  h=h.replace(/(<button class="cell[^"]*" data-a="selDay" data-v="([\d-]+)">)([\s\S]*?)(<\/button>)/g,(m,a,id,inner,z)=>{const k=marks(id);return k?`${a}${inner}<span class="aoMk" aria-hidden="true">${k}</span>${z}`:m});
  h=h.replace(/(<div class="legend">[\s\S]*?<\/div>)/,`$1<div class="legend aoLegend"><span><b class="hd">◆</b> ${T("holy day of obligation","fête de précepte")}</span><span><b class="ab">◇</b> ${T("fast or abstinence","jeûne ou abstinence")}</span><span><b class="em">${fr()?"Q":"E"}</b> ${T("Ember day","Quatre-Temps")}</span></div>`);
  const [Y,M]=S.cmonth.split("-").map(Number),sel=S.sel.slice(0,7)===S.cmonth?S.sel:`${Y}-${String(M).padStart(2,"0")}-01`;
  const o=obs(sel),l=O.labels(o,fr()?"fr":"en"),bits=[o.holy?`${l.holy}`:"",l.pen||"",l.lifted||"",o.ember&&!l.pen?l.ember:""].filter(Boolean);
  if(bits.length)h=h.replace(/(<div class="selday">[\s\S]*?<p>[\s\S]*?<\/p>)/,`$1<p class="aoSelObs">${E(bits.join(" · "))}</p>`);
  if(S.mview==="ordo"){
   h=h.replace(/(<details class="aoOrdoE[^"]*" data-cal-ordo-date="([\d-]+)">[\s\S]*?<div class="s">)([\s\S]*?)(<\/div><\/span><span class="chev")/g,(m,a,id,s,z)=>{
    const o=obs(id),t=[];if(o.holy)t.push(`<span class="aoTag${o.holy.obliged?"":" mu"}">◆ ${E(o.holy.obliged?T("HOLY DAY","FÊTE DE PRÉCEPTE"):T("NOT OF OBLIGATION","SANS PRÉCEPTE"))}</span>`);
    if(o.fast||o.abst)t.push(`<span class="aoTag">◇ ${E(o.fast&&o.abst?T("FAST · ABSTINENCE","JEÛNE · ABSTINENCE"):o.abst?T("ABSTINENCE","ABSTINENCE"):T("FAST","JEÛNE"))}</span>`);
    if(o.ember)t.push(`<span class="aoTag mu">${E(T("EMBER DAY","QUATRE-TEMPS"))}</span>`);
    return t.length?`${a}${s}<div class="aoTags">${t.join("")}</div>${z}`:m});
   h=h.replace(/(data-cal-ordo-date="([\d-]+)">[\s\S]*?<dl class="aoOrdoFacts">)([\s\S]*?)(<\/dl>)/g,(m,a,id,f,z)=>{const o=obs(id),l=O.labels(o,fr()?"fr":"en"),x=[];
    if(o.holy)x.push(`<div><dt>${T("Obligation","Précepte")}</dt><dd>${o.holy.obliged?T("Yes","Oui"):T("No","Non")}</dd></div>`);
    if(l.pen)x.push(`<div><dt>${T("Penance","Pénitence")}</dt><dd>${E(l.pen)}</dd></div>`);
    return `${a}${f}${x.join("")}${z}`});
  }
  return h;
 };
 if(typeof renderHome==="function"){const _rh=renderHome;renderHome=function(){const r=_rh.apply(this,arguments);try{
  const m=document.querySelector('#home .slide[data-i="0"] .meta2');if(m&&!m.querySelector(".aoHd")){const o=obs(S.date);
   const tag=o.holy&&o.holy.obliged?`◆ ${T("HOLY DAY","FÊTE DE PRÉCEPTE")}`:(o.fast||o.abst)?`◇ ${o.fast&&o.abst?T("FAST","JEÛNE"):T("ABSTINENCE","ABSTINENCE")}`:"";
   if(tag){const s=document.createElement("span");s.className="aoHd";s.textContent=tag;const cm=m.querySelector(".cm");cm?m.insertBefore(s,cm):m.appendChild(s)}}}catch(e){}return r}}
 document.addEventListener("click",e=>{const b=e.target.closest("[data-a=aoVotive],[data-a=aoAtlas],[data-a=aoSettings]");if(!b)return;e.stopPropagation();e.preventDefault();
  const a=b.dataset.a;if(!window.AO||!AO.go)return;
  if(a==="aoVotive")AO.go("mass",{date:b.dataset.v,mode:"missal",view:"missal",panel:"votive"});
  else if(a==="aoAtlas")AO.go("atlas",{place:b.dataset.v});
  else AO.go("preferences",{});
 },true);
 const rerender=()=>{try{render()}catch(e){}};
 window.addEventListener("message",e=>{if(e.data&&e.data.ao&&e.data.type==="settings")rerender()});
 window.addEventListener("storage",e=>{if(e.key==="ao.prefs")rerender()});
 rerender();
})();
