/* Ad Orientem · v1.3A · Today › Gospel slide: "Fathers of the Church · Catena Aurea".
   Shown only when the day's Gospel reference falls inside a verified Catena pericope (coverage index built
   from the pinned chunks by tools/build_catena_coverage.mjs); the drawer loads the chapter pack lazily. */
(function(){
 if(typeof renderHome!=="function")return;
 let cov=null,ui=null;
 const fr=()=>typeof L!=="undefined"&&L==="fr";
 function passage(){try{const g=(day(S.date)||{}).gos||{};const p=cov&&cov.parseGospelRef(g.ref);return p&&cov.catenaCovers(p)?p:null}catch(e){return null}}
 function paint(){
  const slide=document.querySelector('#track .slide[data-i="2"] .tx');if(!slide)return;
  slide.querySelector(".ct-entry")?.remove();
  const p=passage();if(!p)return;
  const b=document.createElement("button");b.className="ct-entry";b.type="button";
  b.innerHTML=`<i aria-hidden="true">✠</i>${fr()?"Pères de l’Église · Catena Aurea":"Fathers of the Church · Catena Aurea"}`;
  b.addEventListener("click",async e=>{e.stopPropagation();e.preventDefault();
   ui=ui||await import("./catena-ui.js");ui.ensureCatenaCss();ui.openCatenaDrawer(p,{lang:fr()?"fr":"en",tabbar:true})});
  slide.appendChild(b);
 }
 const css=document.createElement("link");css.rel="stylesheet";css.href="src/scripture/catena.css";document.head.appendChild(css);
 import("./catena-coverage.js").then(m=>{cov=m;paint()}).catch(()=>{});
 const _rh=renderHome;
 renderHome=function(){const r=_rh.apply(this,arguments);try{paint()}catch(e){}return r};
})();
