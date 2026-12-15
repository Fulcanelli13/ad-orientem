/* Ad Orientem · Calendar polish (integrated prototype, home.html)
   Ports the repo's Ordo evidence semantics into the existing Calendar without
   redrawing it:
   · src/calendar/ordo-1962-ordinary-rule-review.js — positive, source-indexed
     Gloria/Credo rules of the 1960 rubrics; absence of a rule is WITHHELD, not "no".
   · src/calendar/ordo-mass-facts.js — a withheld fact is not shown as a fact;
     a conflict between the proper and the rule is shown as a conflict.
   · src/calendar/calendar-runtime.js — "Rubrical basis" disclosure with the 1960
     rubrics link, the Ordo caveat line, and expandable month-Ordo entries with
     commemorations and Mass facts.
   Applied to the prototype's own day snapshot (rank r, colour c, Sanctoral path). */
(function(){
 const RULES_URL="https://isidore.co/divinum/www/horas/Help/Rubrics/Missal1960%20rubrics.html";
 const BREVIARY_RULES_URL="https://isidore.co/divinum/www/horas/Help/Rubrics/Breviary%201960.html";
 const ok=(value,clause,url=RULES_URL)=>({status:"RULE_SUPPORTED",value,clause,url});
 const W=()=>({status:"WITHHELD",value:null});
 function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451);const mo=Math.floor((h+l-7*m+114)/31),da=(h+l-7*m+114)%31+1;return `${y}-${String(mo).padStart(2,"0")}-${String(da).padStart(2,"0")}`}
 /* Same decisions as review1962OrdinaryForCalendarDay, keyed on the snapshot. */
 function ordinaryRule(id,d){
  if(!d||![1,2,3,4].includes(+d.r))return {gloria:W(),credo:W()};
  const klass=+d.r,sunday=dow(id)===0,colour=d.c,violet=colour==="v",black=colour==="b";
  const sanct=!!(D.sanct&&D.sanct[id]);
  const E=easter(+id.slice(0,4)),off=diff(E,id);
  if(off===-2)return {gloria:W(),credo:W(),goodFriday:true};
  const holyThursday=off===-3,easterVigil=off===-1;
  const paschalOrPentecostOctave=(off>=0&&off<=6)||(off>=49&&off<=55);
  const christmasOctave=id.slice(5)>="12-25"||id.slice(5)==="01-01";
  let gloria=W(),credo=W();
  if(violet)gloria=ok(false,"RGMR_432_B");
  if(black)gloria=ok(false,"RGMR_432_D");
  if(!violet&&!black&&sanct&&klass<=3)gloria=ok(true,"BR_237_C_AND_RGMR_431_A",BREVIARY_RULES_URL);
  if(!violet&&!black&&sunday&&klass===2&&!sanct)gloria=ok(true,"BR_237_B_AND_RGMR_431_A",BREVIARY_RULES_URL);
  const perAnnum=!sunday&&klass===4&&colour==="g"&&!sanct;
  if(perAnnum)gloria=ok(false,"BR_238_C_AND_RGMR_432_A",BREVIARY_RULES_URL);
  if(!violet&&!black&&(christmasOctave||paschalOrPentecostOctave))gloria=ok(true,"BR_237_D_AND_RGMR_431_A",BREVIARY_RULES_URL);
  if((holyThursday||easterVigil)&&!violet&&!black)gloria=ok(true,"RGMR_431_C");
  if(id.slice(5)==="12-24"&&d.en==="Vigil of Christmas"&&!sunday)credo=ok(false,"RGMR_475_476");
  else if(holyThursday||easterVigil)credo=ok(false,"RGMR_476_A");
  else if(christmasOctave||paschalOrPentecostOctave)credo=ok(true,"RGMR_475_D");
  else if(sunday)credo=ok(true,"RGMR_475_A");
  else if(perAnnum)credo=ok(false,"RGMR_475_476");
  else if(sanct){if(klass===1)credo=ok(true,"RGMR_475_B");else if(klass>=3)credo=ok(false,"RGMR_476_D");else if(klass===2&&id.slice(5)==="10-07")credo=ok(true,"RGMR_475_C")}
  return {gloria,credo};
 }
 /* ordo-mass-facts choose(): the Proper's own flag wins unless the universal rule contradicts it. */
 function choose(rule,selected){
  if(rule.status==="RULE_SUPPORTED"&&typeof selected==="boolean"&&selected!==rule.value)return {value:null,status:"SOURCE_CONFLICT",clause:rule.clause,url:rule.url};
  if(typeof selected==="boolean")return {value:selected,status:"PROPER",clause:rule.status==="RULE_SUPPORTED"?rule.clause:null,url:rule.url};
  if(rule.status==="RULE_SUPPORTED")return {value:rule.value,status:"GENERAL_RULE_ATTESTED",clause:rule.clause,url:rule.url};
  return {value:null,status:"WITHHELD"};
 }
 function facts(id){const d=day(id);if(!d)return null;const r=ordinaryRule(id,d);
  return {d,gloria:choose(r.gloria,d.g),credo:choose(r.credo,d.cr),pref:d.pref||null,goodFriday:!!r.goodFriday}}
 window.AO_CAL_FACTS=facts;
 const fr=()=>L==="fr";
 const LBL={said:["Said","Dit"],omit:["Omitted","Omis"],conflict:["Source conflict · under review","Conflit de sources · à vérifier"],basis:["Rubrical basis","Fondement rubrical"],
  rules:["1960 rubrics","Rubriques de 1960"],caveat:["Text evidence, not a choice of votive Mass or a certification of all rubrics.","Témoin textuel, non un choix de messe votive ni une certification de toutes les rubriques."],
  ordoK:["ORDO MISSÆ · RESOLVED PROPER","ORDO MISSÆ · PROPRE RÉSOLU"],massDay:["Mass of the day","Messe du jour"],prop:["Proper text available","Texte propre disponible"],noProp:["Proper text unavailable","Texte propre indisponible"],
  comm:["Commemorations","Commémorations"],open:["Open the day","Ouvrir le jour"],mass:["Mass","Messe"],gf:["Good Friday is not a Mass: no Gloria or Credo facts are published.","Le Vendredi saint n’est pas une messe : aucun fait Gloria ou Credo n’est publié."]};
 const X=k=>LBL[k][fr()?1:0];
 const clause=c=>String(c).replace(/_AND_/g," · ").replace(/^RGMR_/,"RGMR §").replace(/^BR_/,"BR §").replace(/ · RGMR_/," · RGMR §").replace(/_/g," ");
 function cell(label,f){
  if(f.status==="WITHHELD")return "";
  const v=f.status==="SOURCE_CONFLICT"?`<div class="v na">—<small>${X("conflict")}</small></div>`:f.value?`<div class="v">${X("said")}</div>`:`<div class="v off">${X("omit")}</div>`;
  return `<div><div class="k">${label}</div>${v}</div>`;
 }
 function basis(F){
  const rows=[["Gloria",F.gloria],["Credo",F.credo]].filter(([,f])=>f.clause).map(([n,f])=>`<li><b>${n}</b> · ${esc(clause(f.clause))} · <a href="${f.url}" target="_blank" rel="noopener noreferrer">${X("rules")}</a></li>`);
  return rows.length?`<details class="aoCalBasis"><summary>${X("basis")}</summary><ul>${rows.join("")}</ul></details>`:"";
 }
 window.AO_CAL_BASIS=basis;
 /* Day: the Ordo card shows only attested facts, then the evidence and the caveat. */
 const _ordoBlock=ordoBlock;
 ordoBlock=function(id,opt){
  let h=_ordoBlock(id,opt);const F=facts(id);if(!F)return h;
  const cells=[cell(t("gloria"),F.gloria),cell(t("credo"),F.credo),F.pref?`<div><div class="k">${t("preface")}</div><div class="v">${(PREF[F.pref]||[F.pref,F.pref])[fr()?1:0]}<small>${esc(F.pref)}</small></div></div>`:""].filter(Boolean);
  const grid=F.goodFriday?`<p class="aoCalGf">${X("gf")}</p>`:cells.length?`<div class="g3" style="grid-template-columns:repeat(${cells.length},1fr)">${cells.join("")}</div>`:"";
  h=h.replace(/<div class="g3">[\s\S]*?<\/div><\/div><\/div>/,grid);
  return h.replace(/<\/div>$/,`<div class="aoCalOrdoFoot">${basis(F)}<p><span>${X("ordoK")}</span>${X("caveat")}</p></div></div>`);
 };
 /* Month: honest facts in the selected-day card; expandable Ordo entries. */
 const _calMonth=calMonth;
 calMonth=function(){
  let h=_calMonth();
  const [Y,M]=S.cmonth.split("-").map(Number),first=`${Y}-${pad(M)}-01`,nd=new Date(Y,M,0).getDate();
  const sel=S.sel.slice(0,7)===S.cmonth?S.sel:first,F=facts(sel);
  h=h.replace(/ · Gloria (?:✓|—) · Credo (?:✓|—)/,()=>{if(!F)return "";const p=[];
   if(F.gloria.status!=="WITHHELD"&&F.gloria.status!=="SOURCE_CONFLICT")p.push(`Gloria ${F.gloria.value?X("said").toLowerCase():X("omit").toLowerCase()}`);
   if(F.credo.status!=="WITHHELD"&&F.credo.status!=="SOURCE_CONFLICT")p.push(`Credo ${F.credo.value?X("said").toLowerCase():X("omit").toLowerCase()}`);
   return p.length?" · "+p.join(" · "):""});
  if(S.mview!=="ordo")return h;
  let list=`<div class="ordolist">`,last=null;
  for(let i=1;i<=nd;i++){const id=`${Y}-${pad(M)}-${pad(i)}`,c=cmp(id)||{},d=day(id),p=periodOf(id),G=facts(id);
   if(p&&last!==p.id){list+=`<div class="oseason">${esc(pName(p).toUpperCase())}</div>`;last=p.id}
   const dim=S.filter&&S.filter!=="all"&&((S.filter==="sanctorale")!==!!D.sanct[id]);
   const meta=[c.r?(fr()?`${ROM[c.r]}ᵉ classe`:`${ROM[c.r]} class`):"",c.c?(fr()?lc(c.c).fr:lc(c.c).en):""].filter(Boolean).join(" · ");
   const fl=G?[["Gloria",G.gloria],["Credo",G.credo]].filter(([,f])=>f.status!=="WITHHELD").map(([n,f])=>`<div><dt>${n}</dt><dd>${f.status==="SOURCE_CONFLICT"?X("conflict"):f.value?X("said"):X("omit")}</dd></div>`).join(""):"";
   list+=`<details class="aoOrdoE ${dow(id)===0?"sun":""} ${id===TODAY?"today":""} ${dim?"dim":""}" data-cal-ordo-date="${id}">
    <summary class="orow"><span class="d"><b>${i}</b><small>${wdShort(id)}</small></span><span class="bar" style="background:${lc(c.c).hex}"></span><span><span class="t">${esc(titleOf(id))}${c.r&&c.r<=3?`<em>${ROM[c.r]}</em>`:""}</span><div class="s">${esc(meta)}${d&&d.comm&&d.comm.length?`<br><i>${t("comm")} ${esc(d.comm.map(commOf).join(", "))}</i>`:""}</div></span><span class="chev" aria-hidden="true">›</span></summary>
    <div class="aoOrdoBody"><p><strong>${X("massDay")}</strong> · ${massReady(id)?X("prop"):X("noProp")}</p>
     ${d&&d.comm&&d.comm.length?`<div class="aoOrdoComm"><small>${X("comm")}</small><ul>${d.comm.map(c=>`<li>${esc(commOf(c))}</li>`).join("")}</ul></div>`:""}
     ${fl?`<dl class="aoOrdoFacts">${fl}</dl>`:""}${G?basis(G):""}
     <div class="acts"><button data-a="selDayGo" data-v="${id}">${X("open")} →</button>${massReady(id)?`<button data-a="openDoor" data-v="${id}">${X("mass")} →</button>`:`<small>${massAvailabilityLabel(id)}</small>`}</div></div></details>`;
  }
  list+=`</div>`;
  return h.replace(/<div class="ordolist">[\s\S]*<\/div><div style="height:40px"><\/div>/,list+'<div style="height:40px"></div>');
 };
 /* the Ordo list's summaries must not trigger the old row navigation */
 document.addEventListener("click",e=>{const s=e.target.closest("summary.orow");if(s)e.stopPropagation()},true);
 if(typeof render==="function")render();
})();
