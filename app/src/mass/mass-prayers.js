/* Before Mass (prepare) and Thanksgiving (thanksgiving) — Brief and Full.
   The stage lists are the repo's Mass Folio (traditional-pray-runtime.js massFolioPrayerStages);
   texts come from the Prayer corpus / Communion treasury, copied by tools/build_mass_extras.mjs. */
import {MASS_EXTRAS as X} from "./mass-extras.data.js";
const Q=(window.AO&&AO.params)||Object.fromEntries(new URLSearchParams(location.search));
const S={lang:Q.lang==="fr"?"fr":"en",kind:Q.kind==="thanksgiving"?"thanksgiving":"prepare",depth:Q.depth==="full"?"full":"brief",i:0,view:"both"};
const T=(en,fr)=>S.lang==="fr"?fr:en,$=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
const paras=t=>String(t||"").split(/\n{2,}/).map(p=>esc(p).replace(/\n/g,"<br>"));
const stages=()=>X.folio[S.kind][S.depth];
function render(){
  document.documentElement.lang=S.lang;
  const st=stages();S.i=Math.min(S.i,st.length-1);const p=st[S.i];
  $("#back").setAttribute("aria-label",T("Back","Retour"));
  $("#ttl").innerHTML=`<span class="eyb">${S.kind==="prepare"?T("BEFORE MASS","AVANT LA MESSE"):T("AFTER MASS","APRÈS LA MESSE")}</span><b>${S.kind==="prepare"?T("Preparation","Préparation"):T("Thanksgiving","Action de grâces")}</b>`;
  $("#bar").innerHTML=`<div class="mr-seg" role="group" aria-label="${T("Length","Durée")}">${[["brief",T("Brief","Brève")],["full",T("Full","Complète")]].map(([v,l])=>`<button data-a="depth" data-v="${v}" class="${S.depth===v?"on":""}" aria-pressed="${S.depth===v}">${l}</button>`).join("")}</div>
   <div class="mr-seg" role="group" aria-label="${T("Text","Texte")}">${[["both",T("Both","Les deux")],["la","Latin"],["vern",T("English","Français")]].map(([v,l])=>`<button data-a="view" data-v="${v}" class="${S.view===v?"on":""}" aria-pressed="${S.view===v}">${l}</button>`).join("")}</div>`;
  const vern=S.lang==="fr"?(p.fr||null):p.en,vLang=S.lang==="fr"&&p.fr?"fr":"en";
  const showLa=p.la&&(S.view!=="vern"||!vern),showV=vern&&(S.view!=="la"||!p.la);
  const notes=S.i===0?X.folio.notes[S.kind==="prepare"?"prepare":"thanksgiving"]:[];
  $("#body").innerHTML=`${S.i===0?`<p class="mr-note">${S.kind==="prepare"?T("Pray at your own pace. You may go to the Mass at any moment.","Priez à votre rythme. Vous pouvez rejoindre la messe à tout moment."):T("These are private prayers of thanksgiving, not part of the Mass rite.","Ces prières personnelles d’action de grâces ne font pas partie du rite de la messe.")}</p>`:""}
   <div class="mr-card"><div class="mr-ch"><span class="eyb">${S.i+1} / ${st.length}</span><h2>${esc(T(p.label.en,p.label.fr||p.label.en))}</h2></div>
   ${S.lang==="fr"&&!p.fr?`<p class="mr-note">Pas de traduction française de cette prière dans la source : l’anglais est donné.</p>`:""}
   <div class="mr-u">${showLa?paras(p.la).map(x=>`<p class="la" lang="la">${x}</p>`).join(""):""}${showV?paras(vern).map(x=>`<p class="vn" lang="${vLang}">${x}</p>`).join(""):""}</div>
   <p class="mr-foot">${esc(p.witness||"")}${p.sourceUrl?` · <a href="${esc(p.sourceUrl)}" target="_blank" rel="noopener">${T("source","source")}</a>`:""}</p></div>
   ${S.i===st.length-1&&S.kind==="prepare"?`<button class="mr-big" data-a="mass"><b>${T("Go to the Mass","Aller à la messe")}</b><small>${T("Opens the Mass door","Ouvre la porte de la messe")}</small></button>`:""}
   ${notes.length&&S.i===0?`<details class="mr-det"><summary>${S.kind==="prepare"?T("The Eucharistic fast and Communion","Le jeûne eucharistique et la communion"):T("About thanksgiving","À propos de l’action de grâces")}</summary>
     ${notes.map(n=>`<p lang="en"><small class="eyb">${esc(n.layer.replace("_"," "))}</small> ${esc(n.en)}</p>`).join("")}${S.lang==="fr"?`<p class="mr-note">Notes données en anglais (source).</p>`:""}</details>`:""}`;
  $("#nav").innerHTML=`<button class="ao-icb" data-a="prev" ${S.i===0?"disabled":""} aria-label="${T("Previous prayer","Prière précédente")}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg></button>
   <span class="mr-pg"><b>${S.i+1}</b> / ${st.length}</span>
   ${S.i<st.length-1?`<button class="ao-icb mr-next" data-a="next">${T("NEXT","SUITE")}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 5l7 7-7 7"/></svg></button>`:`<button class="ao-icb mr-next" data-a="finish">${S.kind==="prepare"?T("MASS","MESSE"):T("FINISH","TERMINER")}</button>`}`;
  $("#body").scrollTop=0;
}
document.addEventListener("click",e=>{const el=e.target.closest("[data-a],#back");if(!el)return;
  if(el.id==="back")return window.AO?AO.back():history.back();
  const a=el.dataset.a,v=el.dataset.v;
  if(a==="next"){S.i++;return render()}if(a==="prev"&&S.i>0){S.i--;return render()}
  if(a==="depth"){S.depth=v;S.i=0;return render()}if(a==="view"){S.view=v;return render()}
  if(a==="mass"||(a==="finish"&&S.kind==="prepare"))return window.AO&&AO.go("massdoor",{});
  if(a==="finish")return window.AO?AO.go("today",{}):history.back();
});
if(window.AO){AO.chrome({tabbar:false,screen:"mass"});AO.on(m=>{if(m.type==="settings"&&m.lang&&m.lang!==S.lang){S.lang=m.lang;render()}});AO.ready&&AO.ready()}
render();
window.__mp={S,render};
