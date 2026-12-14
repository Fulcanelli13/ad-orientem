/* Ad Orientem · v1.3B · Today › "My Chapel" card. A quiet line under "Enter the Mass":
   the chosen chapel, its newest notice and next gathering, or a gentle prompt to choose one.
   Reads the same Community service as community.html (fixture preview or COMMUNITY_API_BASE). */
(function(){
 if(typeof renderHome!=="function")return;
 let svc=null,info=null,busy=false,last="";
 const esc=v=>String(v??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 const fr=()=>typeof L!=="undefined"&&L==="fr";
 const CAT={PROCESSION:["Procession","Procession"],CATECHESIS:["Catechesis","Catéchisme"],PILGRIMAGE:["Pilgrimage","Pèlerinage"],RETREAT:["Retreat","Retraite"],SCHOLA_REHEARSAL:["Schola rehearsal","Répétition de la schola"],HOLY_HOUR:["Holy hour","Heure sainte"],DEVOTION:["Devotion","Dévotion"],CONFERENCE:["Conference","Conférence"]};
 async function load(){
  if(busy)return;busy=true;
  try{
   if(!svc){const m=await import("./community-service.js");svc=await m.openCommunityService()}
   const ctx=await svc.dispatch("context.snapshot");
   const h=ctx.chapels.find(c=>c.localCommunityId===ctx.personal.homeCommunityId)||null;
   if(!h){info={home:null}}else{
    const [n,e]=await Promise.all([svc.dispatch("notices.read",{}),svc.dispatch("events.discover",{communityIds:[h.localCommunityId]})]);
    info={home:h,notices:(n.notices||[]).filter(x=>x.communityId===h.localCommunityId).length,next:(e.events||[])[0]||null,preview:svc.mode==="fixture"};
   }
  }catch(e){info={error:true}}
  busy=false;const sig=JSON.stringify(info);if(sig===last&&document.querySelector("#homeScroll .aoChapel"))return;last=sig;paint();
 }
 function paint(){
  const root=document.getElementById("homeScroll");if(!root)return;
  root.querySelector(".aoChapel")?.remove();
  if(!info||info.error)return;
  const anchor=root.querySelector(".pn")||root.querySelector(".enterw")?.nextSibling;if(!anchor)return;
  const el=document.createElement("div");el.className="aoChapel";
  if(!info.home){
   el.innerHTML=`<button class="aoChapelBtn quiet" data-cm="choose"><span><small>${fr()?"MA CHAPELLE":"MY CHAPEL"}</small><b>${fr()?"Choisir votre chapelle":"Choose your chapel"}</b><em>${fr()?"Annonces, rencontres et prière commune":"Notices, gatherings and shared prayer"}</em></span><i>›</i></button>`;
  }else{
   const e=info.next,when=e?new Intl.DateTimeFormat(fr()?"fr-FR":"en-GB",{timeZone:e.timeZone,weekday:"short",day:"numeric",month:"short"}).format(new Date(e.startsAt)):"";
   const line=[info.notices?(fr()?`${info.notices} annonce${info.notices>1?"s":""}`:`${info.notices} notice${info.notices>1?"s":""}`):null,e?(fr()?"Prochaine rencontre : ":"Next: ")+(CAT[e.category]?CAT[e.category][fr()?1:0]:e.category)+", "+when:null].filter(Boolean).join(" · ");
   el.innerHTML=`<button class="aoChapelBtn" data-cm="open"><span><small>${fr()?"MA CHAPELLE":"MY CHAPEL"}${info.preview?` · ${fr()?"APERÇU":"PREVIEW"}`:""}</small><b>${esc(info.home.chapel?.name||"")}</b>${line?`<em>${esc(line)}</em>`:""}</span><i>›</i></button>`;
  }
  root.insertBefore(el,anchor);
 }
 const _rh=renderHome;
 renderHome=function(){const r=_rh.apply(this,arguments);try{info?paint():load()}catch(e){}return r};
 document.addEventListener("click",ev=>{const b=ev.target.closest("[data-cm]");if(!b)return;ev.stopPropagation();
  if(window.AO)AO.go("community",b.dataset.cm==="choose"?{tab:"chapel"}:{})},true);
 // refresh when returning to Today (the chapel may have changed)
 window.addEventListener("focus",()=>load());
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)load()});
 window.addEventListener("storage",e=>{if(e.key==="ao.community.preview.v1")load()});
 load();
})();
