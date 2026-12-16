// Sacred Atlas · worldwide (Pillar 5). Four lenses over one map:
//   Places (every mappable canonical place) · Shrines · Routes (named stages, no drawn paths)
//   · Mass (2,569 source-reported Traditional Mass venues: search, Near me, institute filter).
// Data: src/find/atlas-world.data.js + atlas-sheets.<lang>.json + atlas-venues.json, generated
// from the repo by tools/build_atlas_world.mjs; place sheets are the repo's own renderers.
// The map is an adapter: window.AO_ATLAS.mountMapAdapter(factory) replaces the built-in SVG
// (Web Mercator over Natural Earth land) with any provider that implements the same five calls.
// No Mass time, coordinate or route line is ever produced here.
import {WORLD} from "./atlas-world.data.js";
import {artFrameMode} from "../pray/art-frame.js";

const Q=(window.AO&&AO.params)||Object.fromEntries(new URLSearchParams(location.search));
const LENSES=["places","shrines","routes","mass"];
const S={lang:Q.lang==="fr"?"fr":"en",lens:LENSES.includes(Q.lens)?Q.lens:Q.lens==="tlm"?"mass":"places",sel:null,state:"preview",
  q:"",inst:new Set(),near:null,list:false,kind:null,cat:null,region:Q.country?null:"WORLD",pq:Q.q||"",country:Q.country?String(Q.country).toUpperCase():null,manual:false};
const T=(en,fr)=>S.lang==="fr"?fr:en;
const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
const root=$("#at"),mapEl=$("#map"),sheet=$("#sheet"),panel=$("#panel");
// The Mass map uses a measured, unobstructed viewport, not the whole screen.
// Keep the canonical geographic coordinates; only the available canvas changes.
function syncMassViewport(){
 const mass=S.lens==="mass";
 if(mass)root.style.setProperty("--mass-map-top",(panel.offsetTop+panel.offsetHeight+8)+"px");
 else root.style.removeProperty("--mass-map-top");
 mapEl.inert=mass&&S.list;
 MAP?.redraw?.();
}
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
let SHEETS={},VENUES=null;
const loadSheets=async()=>SHEETS[S.lang]||(SHEETS[S.lang]=await fetch(`src/find/atlas-sheets.${S.lang}.json`).then(r=>r.json()));
const disc=()=>S.lang==="fr"?`<span>Avertissement de la source (en anglais) : </span><span lang="en">${esc(WORLD.venueDisclaimer)}</span>`:esc(WORLD.venueDisclaimer);
let IDENT=null;
const loadVenues=async()=>{if(!IDENT){IDENT=fetch("src/find/atlas-venue-identity.json").then(r=>r.json()).then(j=>{const st=document.createElement("style");st.textContent=j.css;document.head.appendChild(st);
  document.addEventListener("error",ev=>{const im=ev.target;if(im?.matches?.("img[data-tlm-emblem-image]")){const f=im.closest(".aoTlmVenueEmblemFrame");if(f)f.dataset.emblemState="unavailable";else im.hidden=true}},true);return j})}
  await IDENT;return VENUES||(VENUES=await fetch("src/find/atlas-venues.json").then(r=>r.json()))};

/* ======================= map adapter contract =======================
   factory(el, {onMarker(id), onCluster(ids,lng,lat), onMove()}) → adapter with
     setView({lng,lat,zoom}) · getView() → {lng,lat,zoom} · setMarkers([{id,lng,lat,kind,on,ph,ind}])
     · fitBounds([[w,s],[e,n]]) · destroy()                                                       */
function svgAdapter(el,cb){
  const V={lng:Q.lng?+Q.lng:12,lat:Q.lat?+Q.lat:30,zoom:0};let W=390,H=844,markers=[];
  const merc=(lng,lat)=>{const s=Math.sin(Math.max(-85,Math.min(85,lat))*Math.PI/180);return [(lng+180)/360,.5-Math.log((1+s)/(1-s))/(4*Math.PI)]};
  const inv=(x,y)=>[x*360-180,Math.atan(Math.sinh(Math.PI*(1-2*y)))*180/Math.PI];
  const scale=()=>256*Math.pow(2,V.zoom)*(W/256>1?W/256:1);
  const px=(lng,lat)=>{const [x,y]=merc(lng,lat),[cx,cy]=merc(V.lng,V.lat),k=scale();return [(x-cx)*k+W/2,(y-cy)*k+H/2]};
  function draw(){
    W=el.clientWidth||390;H=el.clientHeight||844;
    const k=scale(),[cx]=merc(V.lng,V.lat);
    // break a ring where it crosses the antimeridian (never draw a line across the map); skip Antarctica
    const d=WORLD.land.filter(r=>r.some(([,lat])=>lat>-60)).map(r=>{let s="",pl=null,closed=true;for(const [lng,lat] of r){const p=px(lng,lat);const jump=pl!=null&&Math.abs(lng-pl)>180;if(jump)closed=false;s+=(pl==null||jump?"M":"L")+p[0].toFixed(1)+","+p[1].toFixed(1);pl=lng}return s+(closed?"Z":"")}).join("");
    let g="";for(let lng=-180;lng<=180;lng+=30){const a=px(lng,80),b=px(lng,-80);g+=`M${a[0].toFixed(1)},${a[1].toFixed(1)}L${b[0].toFixed(1)},${b[1].toFixed(1)}`}
    for(let lat=-60;lat<=60;lat+=30){const a=px(-180,lat),b=px(180,lat);g+=`M${a[0].toFixed(1)},${a[1].toFixed(1)}L${b[0].toFixed(1)},${b[1].toFixed(1)}`}
    el.innerHTML=`<svg class="at-svg" width="${W}" height="${H}" aria-hidden="true"><path class="grat" d="${g}"/><path class="land" d="${d}"/></svg><div class="at-pins" id="pins"></div>`;
    drawMarkers();
  }
  function drawMarkers(){
    // grid clustering (48 px cells): every target keeps a 44 px hit area of its own
    const cells=new Map();
    for(const m of markers){const [x,y]=px(m.lng,m.lat);if(x<-30||y<-30||x>W+30||y>H+30)continue;const key=Math.floor(x/48)+":"+Math.floor(y/48);
      (cells.get(key)||cells.set(key,[]).get(key)).push({m,x,y})}
    // second pass: merge groups whose centres fall closer than 44 px
    const groups=[...cells.values()].map(g=>({g,x:g.reduce((s,a)=>s+a.x,0)/g.length,y:g.reduce((s,a)=>s+a.y,0)/g.length}));
    for(let i=0;i<groups.length;i++)for(let j=i+1;j<groups.length;j++){const a=groups[i],b=groups[j];if(!a.g.length||!b.g.length)continue;
      if(Math.hypot(a.x-b.x,a.y-b.y)<44){a.g.push(...b.g);b.g=[];a.x=a.g.reduce((s,q)=>s+q.x,0)/a.g.length;a.y=a.g.reduce((s,q)=>s+q.y,0)/a.g.length}}
    let h="";
    for(const g of groups.map(x=>x.g).filter(g=>g.length)){
      if(g.length===1){const {m,x,y}=g[0];h+=`<button class="pin k-${m.kind}${m.ph?" ph":""}${m.ind?" ind":""}${m.on?" on":""}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px" data-pin="${esc(m.id)}" aria-label="${esc(m.label||m.id)}"><i></i></button>`;continue}
      const x=g.reduce((s,a)=>s+a.x,0)/g.length,y=g.reduce((s,a)=>s+a.y,0)/g.length,on=g.some(a=>a.m.on);
      h+=`<button class="pin cl${on?" on":""}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px" data-cl="${esc(g.map(a=>a.m.id).join("¦"))}" aria-label="${esc(g.length+" · "+(S.lang==="fr"?"zoomer":"zoom in"))}"><b>${g.length>999?(g.length/1000).toFixed(1)+"k":g.length}</b></button>`;
    }
    el.querySelector("#pins").innerHTML=h;
  }
  el.addEventListener("click",e=>{const p=e.target.closest("[data-pin]");if(p){cb.onMarker(p.dataset.pin);return}
    const c=e.target.closest("[data-cl]");if(c){const ids=c.dataset.cl.split("¦");const ms=markers.filter(m=>ids.includes(m.id));
      cb.onCluster(ids,ms.reduce((s,m)=>s+m.lng,0)/ms.length,ms.reduce((s,m)=>s+m.lat,0)/ms.length,V.zoom)}});
  // pan by drag; double-tap zoom
  let drag=null;
  el.addEventListener("pointerdown",e=>{if(e.target.closest(".pin"))return;drag={x:e.clientX,y:e.clientY,c:merc(V.lng,V.lat),moved:false};el.setPointerCapture?.(e.pointerId)});
  el.addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>4)drag.moved=true;if(!drag.moved)return;
    const k=scale(),nx=drag.c[0]-dx/k,ny=Math.max(0.02,Math.min(.98,drag.c[1]-dy/k));const [lng,lat]=inv(((nx%1)+1)%1,ny);V.lng=lng;V.lat=lat;draw();cb.onMove?.()});
  el.addEventListener("pointerup",()=>{drag=null});
  el.addEventListener("dblclick",e=>{if(e.target.closest(".pin"))return;api.setView({zoom:V.zoom+1})});
  const api={
    setView(v){Object.assign(V,v);V.zoom=Math.max(0,Math.min(16,V.zoom));draw()},
    getView:()=>({...V}),
    setMarkers(ms){markers=ms;drawMarkers()},
    fitBounds([[w,s],[e,n]],pad=60){W=el.clientWidth||390;H=el.clientHeight||844;const a=merc(w,n),b=merc(e,s);const dx=Math.max(1e-6,b[0]-a[0]),dy=Math.max(1e-6,b[1]-a[1]);
      const base=256*(W/256>1?W/256:1);
      // A short mobile map can be smaller than the requested padding.
      // The actual Mass viewport already excludes controls; do not subtract 200px again.
      const pxPad=Math.min(pad,Math.max(0,(Math.min(W,H)-44)/2));
      const usableW=Math.max(1,W-2*pxPad),usableH=Math.max(1,H-2*pxPad-(S.lens==="mass"?0:200));
      V.zoom=Math.max(0,Math.min(14,Math.log2(Math.min(usableW/(dx*base),usableH/(dy*base)))));
      const [lng,lat]=inv((a[0]+b[0])/2,(a[1]+b[1])/2);V.lng=lng;V.lat=lat;draw()},
    redraw:draw,destroy(){el.innerHTML=""}};
  draw();return api;
}
let MAP=null;
const mapCallbacks={onMarker:id=>openMarker(id),onCluster:(ids,lng,lat,z)=>{if(z>=12||ids.length<=6&&z>=9)return openCluster(ids);MAP.setView({lng,lat,zoom:z+2})},onMove:()=>{}};
function mountMapAdapter(factory){const v=MAP?.getView?.();MAP?.destroy?.();MAP=factory(mapEl,mapCallbacks);if(v)MAP.setView(v);refreshMarkers();return MAP}
window.AO_ATLAS={mountMapAdapter,mountExternalMapHost:adapter=>mountMapAdapter(typeof adapter==="function"?adapter:(el,cb)=>adapter.mount(el,cb)),registerAtlasMedia:(...a)=>registerAtlasMedia(...a),
  builtInAdapter:svgAdapter,contract:"factory(el,{onMarker,onCluster,onMove}) → {setView,getView,setMarkers,fitBounds,destroy}; or {mount(el,cb)}"};

/* ======================= lenses ======================= */
const pinById=new Map(WORLD.pins.map(p=>[p.id,p]));
/* Region jump: country groups (ISO codes); the frame is fitted to the region's own pins, never to invented coordinates. */
const EU="AD AL AT BA BE BG BY CH CY CZ DE DK EE ES FI FR GB GR HR HU IE IM IS IT LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS RU SE SI SK SM UA VA XK".split(" ");
const AM="AG AR BB BO BR BS BZ CA CL CO CR CU DM DO EC GD GT GY HN HT JM KN LC MX NI PA PE PR PY SR SV TT US UY VC VE GL".split(" ");
const AP="AU BD BN BT CN FJ FM HK ID IN JP KH KR LA LK MM MN MO MY NC NP NZ PF PG PH PK SB SG TH TL TO TW VN VU WS KZ KG TJ TM UZ AF GE AM AZ".split(" ");
const REGIONS=[["WORLD",["World","Monde"],null],["EUROPE",["Europe","Europe"],EU],["FR",["France","France"],["FR","MC"]],["IT",["Italy","Italie"],["IT","VA","SM"]],["IBERIA",["Iberia","Péninsule ibérique"],["ES","PT","AD"]],
  ["BI",["British Isles & Ireland","Îles Britanniques et Irlande"],["GB","IE","IM"]],["AMERICAS",["Americas","Amériques"],AM],["ASIAPAC",["Asia-Pacific","Asie-Pacifique"],AP],["AFRICA",["Africa & Holy Land","Afrique et Terre sainte"],null]];
const inAfricaHL=cc=>!!cc&&!EU.includes(cc)&&!AM.includes(cc)&&!AP.includes(cc);
const regionHas=(r,cc)=>r==="WORLD"||(r==="AFRICA"?inAfricaHL(cc):(REGIONS.find(x=>x[0]===r)?.[2]||[]).includes(cc));
const CATS=[["",["All","Tous"]],["M",["Marian Shrines","Sanctuaires marials"]],["A",["Apparitions","Apparitions"]],["S",["Saints & Relics","Saints et reliques"]],["B",["Basilicas & Monasteries","Basiliques et monastères"]],["P",["Pilgrimage Routes","Pèlerinages"]]];
const norm=x=>String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const placeVisible=p=>(!S.pq||norm(p.n+" "+(p.city||"")+" "+(p.cc||"")).includes(norm(S.pq)))&&(!S.cat||(p.c||"").includes(S.cat))&&(S.country?p.cc===S.country:regionHas(S.region||"WORLD",p.cc));
function fitRegion(){if(!MAP)return;let pts;
  if(S.lens==="mass")pts=(VENUES||[]).filter(v=>S.country?v.cc===S.country:regionHas(S.region||"WORLD",v.cc));else pts=WORLD.pins.filter(p=>S.country?p.cc===S.country:regionHas(S.region||"WORLD",p.cc));
  if(!pts.length||(!S.country&&(S.region||"WORLD")==="WORLD")){MAP.fitBounds([[-125,-40],[150,62]],10);return}
  let w=180,e=-180,so=90,n=-90;for(const p of pts){w=Math.min(w,p.lng);e=Math.max(e,p.lng);so=Math.min(so,p.lat);n=Math.max(n,p.lat)}
  const pad=Math.max(.5,(e-w)*.06);MAP.fitBounds([[w-pad,so-pad],[e+pad,n+pad]],30)}
/* registerAtlasMedia({places,venues}) — the host's approved media (e.g. a local branch's 481 place / 149 venue covers),
   keyed by place_id / venue item_id or source id: {src,w,h,credit,license,license_url,source_url,alt_en,alt_fr}. Only https or
   relative paths with a credit and licence are accepted; framing follows artFrameMode (1.38×). */
const MEDIA={places:new Map(),venues:new Map()};
function registerAtlasMedia({places={},venues={}}={}){let n=0;
  const ok=m=>m&&(m.src||m.asset_path)&&(m.credit)&&(m.license)&&!/^javascript:/i.test(m.src||m.asset_path||"");
  for(const [k,m] of Object.entries(places))if(ok(m)){MEDIA.places.set(k,m);n++}for(const [k,m] of Object.entries(venues))if(ok(m)){MEDIA.venues.set(k,m);n++}
  refreshMarkers();if(S.sel&&!sheet.hidden)openMarker(S.sel);return n}
const shrinePlaces=new Map();for(const s of WORLD.shrines)(shrinePlaces.get(s.place)||shrinePlaces.set(s.place,[]).get(s.place)).push(s);
const KIND_L={MARIAN:["Marian","Marial"],EUCHARISTIC:["Eucharistic","Eucharistique"],SAINT:["Saints","Saints"],CHRISTOLOGICAL:["Of Our Lord","Du Seigneur"],OTHER:["Other","Autres"]};
const shrineKinds=[...new Set(WORLD.shrines.map(s=>s.kind))].filter(Boolean);
function routeMarkers(){const out=[];for(const r of WORLD.routes){const ids=new Set([r.dest,...r.stages.map(s=>s.place)].filter(Boolean));for(const id of ids){const p=pinById.get(id);if(p&&!out.find(m=>m.id==="route|"+r.id+"|"+id))out.push({id:"route|"+r.id+"|"+id,lng:p.lng,lat:p.lat,kind:"route",label:r.name,on:S.sel==="route|"+r.id})}}return out}
function filteredVenues(){
  if(!VENUES)return [];
  const q=S.q.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
  const main=["FSSP","ICKSP","IBP","SSPX","DIOCESAN","BENEDICTINE"];
  let v=VENUES.filter(x=>(!q||x.q.includes(q))&&(!S.inst.size||S.inst.has(x.ch))&&(S.country?x.cc===S.country:regionHas(S.region||"WORLD",x.cc)));
  if(S.near){for(const x of v)x._d=dist(S.near,x);v=v.slice().sort((a,b)=>a._d-b._d)}
  return v;
}
const dist=(a,b)=>{const R=6371,t=Math.PI/180,dl=(b.lat-a.lat)*t,dn=(b.lng-a.lng)*t;const h=Math.sin(dl/2)**2+Math.cos(a.lat*t)*Math.cos(b.lat*t)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
function fitMassSearch(){
  if(!MAP||S.lens!=="mass"||!S.q.trim())return;
  const hits=filteredVenues();if(!hits.length)return;
  syncMassViewport();
  if(hits.length===1){const v=hits[0];MAP.setView({lng:v.lng,lat:v.lat,zoom:10});return}
  let w=180,e=-180,s=90,n=-90;
  for(const v of hits){w=Math.min(w,v.lng);e=Math.max(e,v.lng);s=Math.min(s,v.lat);n=Math.max(n,v.lat)}
  MAP.fitBounds([[w,s],[e,n]],28);
}
function refreshMarkers(){
  if(!MAP)return;syncMassViewport();let ms=[];
  if(S.lens==="places")ms=WORLD.pins.filter(placeVisible).map(p=>({id:p.id,lng:p.lng,lat:p.lat,kind:"place",ph:p.ph,ind:p.ind,on:S.sel===p.id,label:p.n}));
  else if(S.lens==="shrines")ms=WORLD.pins.filter(p=>shrinePlaces.has(p.id)&&(!S.kind||shrinePlaces.get(p.id).some(s=>s.kind===S.kind))).map(p=>({id:p.id,lng:p.lng,lat:p.lat,kind:"shrine",ph:p.ph,ind:p.ind,on:S.sel===p.id,label:p.n}));
  else if(S.lens==="routes")ms=routeMarkers();
  else ms=filteredVenues().map(v=>({id:v.id,lng:v.lng,lat:v.lat,kind:"mass",ind:v.approx,on:S.sel===v.id,label:v.t}));
  MAP.setMarkers(ms);
}

/* ======================= sheets ======================= */
function frame(fig){const img=fig.querySelector("img");if(!img||fig.dataset.fit)return;
  const apply=()=>{const w=img.naturalWidth,h=img.naturalHeight,fw=fig.clientWidth,fh=fig.clientHeight||img.clientHeight;if(!w||!fw||!fh)return;const m=artFrameMode(w,h,fw,fh);fig.dataset.fit=m;
    if(m==="contain"&&!fig.querySelector(".bk")){const bk=document.createElement("span");bk.className="bk";bk.style.backgroundImage=`url("${img.currentSrc||img.src}")`;fig.prepend(bk)}};
  img.complete?apply():img.addEventListener("load",apply,{once:true})}
const frameAll=el=>el.querySelectorAll(".aoHeritagePlaceThumb,.aoExplorePlaceMedia").forEach(f=>{if(f.querySelector("img"))frame(f)});
// Place photographs ship in 16 bundles (the artifact holds at most 512 files): a sheet's image is
// resolved from its bundle by path (md5(path) mod 16, the same rule as the build), then framed.
const TH={};
async function md5mod(str,n){const b=new TextEncoder().encode(str);const h=md5(b);return Number(BigInt("0x"+h)%BigInt(n))}
function md5(bytes){/* compact MD5 (RFC 1321) */const K=[],S=[7,12,17,22,5,9,14,20,4,11,16,23,6,10,15,21];for(let i=0;i<64;i++)K[i]=Math.floor(Math.abs(Math.sin(i+1))*2**32)>>>0;
  const l=bytes.length,w=((l+8>>6)+1)*16,M=new Uint32Array(w);for(let i=0;i<l;i++)M[i>>2]|=bytes[i]<<(i%4*8);M[l>>2]|=0x80<<(l%4*8);M[w-2]=l*8;
  let a=0x67452301,b=0xefcdab89,c=0x98badcfe,d=0x10325476;
  for(let o=0;o<w;o+=16){let A=a,B=b,C=c,D=d;for(let i=0;i<64;i++){let F,g;if(i<16){F=(B&C)|(~B&D);g=i}else if(i<32){F=(D&B)|(~D&C);g=(5*i+1)%16}else if(i<48){F=B^C^D;g=(3*i+5)%16}else{F=C^(B|~D);g=7*i%16}
    const t=D;D=C;C=B;const x=(A+F+K[i]+M[o+g])>>>0,s=S[(i>>4)*4+i%4];B=(B+((x<<s)|(x>>>(32-s))))>>>0;A=t}a=(a+A)>>>0;b=(b+B)>>>0;c=(c+C)>>>0;d=(d+D)>>>0}
  return [a,b,c,d].map(v=>[0,8,16,24].map(s=>((v>>>s)&255).toString(16).padStart(2,"0")).join("")).join("")}
async function thumbs(el){
  for(const img of el.querySelectorAll("img[data-thumb]")){const p=img.dataset.thumb,k=await md5mod(p,16);
    TH[k]=TH[k]||fetch(`src/find/place-thumbs/c${k}.json`).then(r=>r.json());const c=await TH[k];if(c[p]){img.src=c[p];const f=img.closest("figure,.aoHeritagePlaceThumb");if(f){delete f.dataset.fit;frame(f)}}}
}
function showSheet(cls,html){sheet.hidden=false;sheet.className="at-sheet "+cls;sheet.innerHTML=html.replace(/src="(assets\/approved\/place-thumbs\/[^"]+)"/g,'data-thumb="$1" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="');frameAll(sheet);thumbs(sheet);sheet.scrollTop=0}
function closeSheet(){S.sel=null;sheet.hidden=true;sheet.innerHTML="";refreshMarkers()}

/* v1.1 · feast of an associated saint (src/find/saint-places.data.js, 1962 dates) and nearby places (great-circle distance between Atlas pins) */
const SPN=n=>String(n||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/’/g,"'").trim().replace(/^(st\.?|saint|sts\.?|saints|ss\.|blessed|bl\.|s\.)\s+/,"").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
const RK_L={1:["I class","Ire classe"],2:["II class","IIe classe"],3:["III class","IIIe classe"],4:["Commemoration","Commémoraison"]};
function feastDate(md){const y=md>="10-25"?2026:2027;return `${y}-${md}`}
function feastRows(saints){const F=(window.AO_SAINT_PLACES||{}).feasts||{};const rows=[];
  for(const s of saints){for(const f of F[SPN(s)]||[]){const d=feastDate(f.md);
    rows.push(`<button type="button" class="at-xdb" data-xday="${d}"><b>${T("Feast","Fête")} · ${esc(new Date(d+"T12:00:00Z").toLocaleDateString(S.lang==="fr"?"fr-FR":"en-GB",{day:"numeric",month:"long",timeZone:"UTC"}))}</b><small>${esc((S.lang==="fr"&&f.fr)||f.en)}${f.rank&&RK_L[f.rank]?" · "+T(...RK_L[f.rank]):""} · ${T("the Mass of the day","la messe du jour")}</small></button>`)}}
  return rows.join("")}
function nearby(id){const me=pinById.get(id);if(!me)return "";const R=6371,r=x=>x*Math.PI/180;
  const d=p=>2*R*Math.asin(Math.sqrt(Math.sin(r(p.lat-me.lat)/2)**2+Math.cos(r(me.lat))*Math.cos(r(p.lat))*Math.sin(r(p.lng-me.lng)/2)**2));
  const L=[...pinById.values()].filter(p=>p.id!==id&&typeof p.lat==="number").map(p=>[d(p),p]).sort((a,b)=>a[0]-b[0]).slice(0,3).filter(x=>x[0]<400);
  if(!L.length)return "";
  return `<section class="at-xd"><h3 class="ao-eyb">${T("NEARBY · AS THE CROW FLIES","À PROXIMITÉ · À VOL D’OISEAU")}</h3>${L.map(([km,p])=>`<button type="button" class="at-xdb" data-place="${esc(p.id)}"><b>${esc(p.n)}</b><small>${Math.round(km)} km</small></button>`).join("")}</section>`}
let _cmPlaces=null;
let _cmVenues=null;
function communityVenues(){return _cmVenues||(_cmVenues=fetch("src/community/chapels.data.json").then(r=>r.json()).then(j=>new Map(Object.entries(j.chapels||{}).filter(([,c])=>c.venueId).map(([pid,c])=>[c.venueId,pid]))).catch(()=>new Map()))}
function communityPlaces(){return _cmPlaces||(_cmPlaces=fetch("src/community/chapels.data.json").then(r=>r.json()).then(j=>new Set(Object.keys(j.chapels||{}))).catch(()=>new Set()))}
async function openPlace(id,state="preview"){
  S.sel=id;S.state=state;const sh=(await loadSheets())[id];if(!sh)return;
  let html=state==="detail"?sh.detail:sh.preview;
  if(S.lens==="shrines"&&shrinePlaces.has(id)&&state==="preview"){const s=shrinePlaces.get(id);
    html=html.replace(/(<\/section>\s*)$/,`<div class="at-shr">${s.map(x=>`<span>${esc(KIND_L[x.kind]?T(...KIND_L[x.kind]):x.kind)}</span>${x.ded?`<small>${esc(x.ded)}</small>`:""}`).join("")}</div>$1`)}
  const pin=pinById.get(id);
  if(pin?.x||pin?.ap){const x=pin.x||{};const door=`<section class="at-xd"><h3 class="ao-eyb">${T("CONNECTED","LIENS")}</h3>
    ${pin.ap?`<p class="at-xap">${esc(pin.ap.t)} · <small>${esc(T("recognition as recorded by the source:","reconnaissance selon la source :"))} ${esc(String(pin.ap.rec||"").replace(/_/g," ").toLowerCase())}</small>${pin.ap.u?` · <a href="${esc(pin.ap.u)}" target="_blank" rel="noopener noreferrer">${T("source","source")} ↗</a>`:""}</p>`:""}
    ${(x.s||[]).length?`<p class="at-xs">${T("Documented associated saints","Saints associés, attestés")}: ${x.s.map(esc).join(" · ")}</p>`:""}
    ${feastRows(x.s||[])}
    ${(x.n||[]).map(n=>`<button type="button" class="at-xdb" data-xnov="${esc(n.id)}"><b>${esc(T(n.en,n.fr))}</b><small>${T("Prayer Book · related by dedication","Livre de prières · lié par la dédicace")}</small></button>${n.d?`<button type="button" class="at-xdb" data-xday="${esc(n.d)}"><b>${T("Feast in the Calendar","Fête au calendrier")}</b><small>${esc(new Date(n.d+"T12:00:00Z").toLocaleDateString(S.lang==="fr"?"fr-FR":"en-GB",{day:"numeric",month:"long",timeZone:"UTC"}))}</small></button>`:""}`).join("")}</section>`;
    const k=html.lastIndexOf("</section>");html=k>=0?html.slice(0,k)+door+html.slice(k):html+door}
  {const near=nearby(id);if(near){const k=html.lastIndexOf("</section>");html=k>=0?html.slice(0,k)+near+html.slice(k):html+near}}
  /* v1.3B · Community entrance: only chapels whose identity the community backbone resolves */
  if((await communityPlaces()).has(id)){const cm=`<section class="at-xd"><h3 class="ao-eyb">${T("CHAPEL COMMUNITY","COMMUNAUTÉ DE LA CHAPELLE")}</h3><button type="button" class="at-xdb" data-xcomm="${esc(id)}"><b>${T("Chapel community ›","Communauté de la chapelle ›")}</b><small>${T("Notices, gatherings and shared prayer","Annonces, rencontres et prière commune")}</small></button></section>`;const k=html.lastIndexOf("</section>");html=k>=0?html.slice(0,k)+cm+html.slice(k):html+cm}
  const pm=MEDIA.places.get(id);
  if(pm&&!html.includes("aoExplorePlaceMedia")&&!/aoHeritagePlaceThumb[^>]*>\s*<img/.test(html))html=html.replace(/(<section[^>]*>)/,`$1<figure class="aoExplorePlaceMedia"><img src="${esc(pm.src||pm.asset_path)}" alt="${esc(S.lang==="fr"?pm.alt_fr||"":pm.alt_en||"")}"><figcaption>${esc(pm.credit)} · ${esc(pm.license)}${pm.source_url?` · <a href="${esc(pm.source_url)}" target="_blank" rel="noopener noreferrer">${T("source","source")}</a>`:""}</figcaption></figure>`);
  showSheet(state,html);refreshMarkers();
}
function openRoute(rid){
  const r=WORLD.routes.find(x=>x.id===rid);if(!r)return;S.sel="route|"+r.id;
  const dest=pinById.get(r.dest);
  showSheet("preview route",`<section class="at-rt"><div class="aoHeritageCardHeading"><div class="aoHeritageCardIdentity"><span class="aoHeritageCardKicker">${esc(T("Pilgrimage route","Chemin de pèlerinage"))} · ${esc(r.type)}</span><h2 class="aoHeritageCardTitle">${esc(S.lang==="fr"&&r.name_fr?r.name_fr:r.name)}</h2></div><button type="button" class="aoHeritageCardClose" data-close aria-label="${esc(T("Close","Fermer"))}">×</button></div>
   <p class="at-rtnote">${esc(T("Named stages from the organiser’s source. No path is drawn: the route’s geometry is not certified.","Étapes nommées d’après la source de l’organisateur. Aucun tracé n’est dessiné : la géométrie du chemin n’est pas certifiée."))}</p>
   ${r.origin?`<p class="at-rtfrom">${esc(T("From","Départ"))} · ${esc(r.origin)}</p>`:""}
   ${r.stages.length?`<ol class="at-stages">${r.stages.map(s=>`<li>${s.place?`<button type="button" data-place="${esc(s.place)}"><b>${s.n}</b><span>${esc(S.lang==="fr"?s.fr:s.en)}</span><i>›</i></button>`:`<div><b>${s.n}</b><span>${esc(S.lang==="fr"?s.fr:s.en)}</span></div>`}</li>`).join("")}</ol>`:`<p class="at-rtnote">${esc(T("Stages are not yet transcribed for this route.","Les étapes de ce chemin ne sont pas encore transcrites."))}</p>`}
   ${dest?`<button type="button" class="at-rtdest" data-place="${esc(dest.id)}">${esc(T("Destination","Destination"))} · ${esc(dest.n)} ›</button>`:""}
   ${r.source?`<p class="at-rtsrc"><a href="${esc(r.source)}" target="_blank" rel="noopener noreferrer">${esc(T("Organiser’s source","Source de l’organisateur"))}${r.edition?" · "+esc(r.edition):""} ↗</a></p>`:""}
   ${r["note_"+S.lang]?`<p class="at-rtnote">${esc(r["note_"+S.lang])}</p>`:""}</section>`);
  refreshMarkers();
}
async function openVenue(id){
  const v=VENUES?.find(x=>x.id===id);if(!v)return;S.sel=id;const i=S.lang==="fr"?1:0,fr=S.lang==="fr";const ID=await IDENT;
  const reg=MEDIA.venues.get(v.id)||MEDIA.venues.get(v.id.replace(/^tlm:r49:/,""));
  const ph=reg?{p:reg.src||reg.asset_path,w:reg.w||reg.width,h:reg.h||reg.height,cr:reg.credit,li:reg.license,lu:reg.license_url,su:reg.source_url,aen:reg.alt_en,afr:reg.alt_fr}:v.ph;
  const vis=ph&&v.lane!=="NEUTRAL"&&v.lane!=="EMBLEM_OR_NEUTRAL"
    ?`<figure class="aoExplorePlaceMedia at-vph"><img ${ph.p.startsWith("assets/approved/directory-media/")?`data-vthumb="${esc(ph.p)}" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="`:`src="${esc(ph.p)}"`} width="${ph.w||""}" height="${ph.h||""}" alt="${esc(fr?ph.afr:ph.aen)}"><figcaption>${esc(ph.cr)} · <a href="${esc(ph.su)}" target="_blank" rel="noopener noreferrer">${T("Original source","Source originale")}</a> · <a href="${esc(ph.lu)}" target="_blank" rel="noopener noreferrer">${esc(ph.li)}</a></figcaption></figure>`
    :`<div class="at-vid" data-lane="${esc(v.lane||"")}">${ID[S.lang][v.id2[i]]||""}</div>`;
  const times=v.wk||v.dp,badge=times?["pub",T("SOURCE-PUBLISHED TIMES · NOT VERIFIED BY US","HORAIRES PUBLIÉS PAR LA SOURCE · NON VÉRIFIÉS PAR NOUS")]:v.ct?["ct",T("SITE CONTACT ONLY · NO TIMES","CONTACT DU LIEU SEULEMENT · SANS HORAIRES")]:["nv",T("MASS TIMES NOT VERIFIED","HORAIRES NON VÉRIFIÉS")];
  const chip=INST.find(x=>x[0]===v.ch);
  const cmVenue=(await communityVenues()).get(v.id.replace(/^tlm:r49:/,""))||null; /* v1.3B Community entrance */
  const ev=[];
  if(v.wk)ev.push(`<div class="at-ev"><h4>${T("Weekly programme as published","Programme hebdomadaire tel que publié")}</h4><ul>${v.wk.e.map(x=>`<li><b>${esc(x.t||"")}</b> ${esc(fr?x.fr:x.en)}${(fr?x.xfr:x.xen)?` <small>${esc(fr?x.xfr:x.xen)}</small>`:""}</li>`).join("")}</ul>
    <p>${esc(v.wk.pub||"")} · ${T("checked","consulté le")} ${esc(v.wk.on||"")} · <a href="${esc(v.wk.url)}" target="_blank" rel="noopener noreferrer">${T("source","source")} ↗</a></p></div>`);
  if(v.dp){const up=v.dp.ev.filter(x=>x.d>=new Date().toISOString().slice(0,10)).slice(0,4);ev.push(`<div class="at-ev"><h4>${T("Dated programme as published","Programme daté tel que publié")}</h4>${up.length?`<ul>${up.map(x=>`<li><b>${esc(x.d)}${x.t?" · "+esc(x.t):""}</b> ${esc((fr?x.fr:x.en)||"")}</li>`).join("")}</ul>`:`<p>${T("No upcoming date in the published programme.","Aucune date à venir dans le programme publié.")}</p>`}
    <p>${esc(v.dp.pub||"")} · ${esc(v.dp.ed||"")}${v.dp.tz?" · "+esc(v.dp.tz):""} · <a href="${esc(v.dp.url)}" target="_blank" rel="noopener noreferrer">${T("bulletin","bulletin")} ↗</a></p></div>`)}
  if(v.ce)ev.push(`<div class="at-ev"><h4>${esc(fr?v.ce.fr:v.ce.en)}</h4><p>${esc(fr?v.ce.dfr:v.ce.den)}</p><p>${T("reviewed","revu le")} ${esc(v.ce.on)} · <a href="${esc(v.ce.url)}" target="_blank" rel="noopener noreferrer">${T("source","source")} ↗</a></p></div>`);
  if(v.ct)ev.push(`<div class="at-ev"><h4>${T("Published contact","Contact publié")}</h4>${v.ct.ph?`<p><a class="at-tel" href="tel:${esc(v.ct.ph.replace(/[^+\d]/g,""))}">${esc(v.ct.ph)}</a></p>`:""}<p>${esc(fr?v.ct.fr:v.ct.en)}</p><p>${T("reviewed","revu le")} ${esc(v.ct.on)} · <a href="${esc(v.ct.url)}" target="_blank" rel="noopener noreferrer">${T("source","source")} ↗</a></p></div>`);
  showSheet("preview venue",`<section class="at-vn"><div class="aoHeritageCardHeading"><div class="aoHeritageCardIdentity"><span class="aoHeritageCardKicker">${esc(chip?(Array.isArray(chip[1])?T(...chip[1]):chip[1]):v.c)} · ${esc(T("source-reported","selon la source"))}</span><h2 class="aoHeritageCardTitle">${esc(v.t)}</h2><span class="aoHeritageCardLocation">${esc(v.loc)}</span></div><button type="button" class="aoHeritageCardClose" data-close aria-label="${esc(T("Close","Fermer"))}">×</button></div>
   ${vis}
   <p class="at-badge ${badge[0]}">${badge[1]}</p>
   ${v.rite[i]?`<p class="at-vrite">${esc(v.rite[i])}</p>`:""}
   ${ev.join("")}
   ${!times?`<p class="at-sched"><span class="bd">${esc(v.sched[i]||T("Mass times not verified","Horaires non vérifiés"))}</span></p>`:""}
   ${cmVenue?`<section class="at-xd"><h3 class="ao-eyb">${T("CHAPEL COMMUNITY","COMMUNAUTÉ DE LA CHAPELLE")}</h3><button type="button" class="at-xdb" data-xcomm="${esc(cmVenue)}"><b>${T("Chapel community ›","Communauté de la chapelle ›")}</b><small>${T("Notices, gatherings and shared prayer","Annonces, rencontres et prière commune")}</small></button></section>`:""}
   ${v._d!=null&&S.near?`<p class="at-vd">${esc(T("About","Environ"))} ${v._d<10?v._d.toFixed(1):Math.round(v._d)} km ${esc(S.near.manual?T("from","de")+" "+S.near.manual:T("from you (as the crow flies)","de vous (à vol d’oiseau)"))}</p>`:""}
   <p class="at-vnote">${esc(v.approx?T("Approximate pin from the source or a geocoder: not the entrance.","Repère approximatif (source ou géocodeur) : pas l’entrée."):T("Pin at the listed site.","Repère au lieu indiqué."))}</p>
   <p class="at-vnote">${disc()}</p>
   <section class="at-src"><h3 class="ao-eyb">${T("SOURCES","SOURCES")}</h3>${v.src.map(u=>`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(u.replace(/^https?:\/\/(www\.)?/,"").slice(0,60))}</a>`).join("")}</section></section>`);
  vthumbs(sheet);refreshMarkers();
}
let VT=null;async function vthumbs(el){const ims=el.querySelectorAll("img[data-vthumb]");if(!ims.length)return;VT=VT||fetch("src/find/venue-thumbs.json").then(r=>r.json());const c=await VT;
  for(const im of ims){const d=c[im.dataset.vthumb];if(d){im.src=d;const f=im.closest("figure");if(f){delete f.dataset.fit;frame(f)}}}}
function openMarker(id){if(S.lens==="mass")return openVenue(id);if(S.lens==="routes"){const [,rid]=id.split("|");return openRoute(rid)}return openPlace(id)}
function openCluster(ids){
  S.state="list";const rows=ids.slice(0,60).map(id=>S.lens==="mass"?VENUES.find(v=>v.id===id):S.lens==="routes"?WORLD.routes.find(r=>r.id===id.split("|")[1]):pinById.get(id)).filter(Boolean);
  const seen=new Set();
  showSheet("list",`<section class="at-cl"><div class="aoHeritageCardHeading"><div class="aoHeritageCardIdentity"><span class="aoHeritageCardKicker">${esc(T(ids.length+" here",ids.length+" ici"))}</span></div><button type="button" class="aoHeritageCardClose" data-close aria-label="${esc(T("Close","Fermer"))}">×</button></div>
   ${rows.filter(r=>!seen.has(r.id)&&seen.add(r.id)).map(r=>`<button type="button" class="at-clrow" data-open="${esc(S.lens==="routes"?"route|"+r.id+"|x":r.id)}"><i class="lg${r.ph?" ph":""}"></i><span>${esc(r.n||r.t||r.name)}</span><span aria-hidden="true">›</span></button>`).join("")}</section>`);
}

/* ======================= Mass panel: search · Near me · institutes · list ======================= */
// Institute chips: the repo's own map group (directoryVenueMapGroup: positive source witnesses only) — never inferred.
// CL2 category holds (UNRESOLVED, DIRECTORY_GROUP_ONLY) stay neutral and land in "Other / unclassified hold".
const INST=[["DIOCESAN",["Diocesan / Parish","Diocésain / paroisse"]],["FSSP","FSSP"],["ICKSP","ICKSP"],["IBP","IBP"],["SSPX","SSPX"],["RELIGIOUS",["Monastic / Religious","Monastique / religieux"]],["OTHER",["Other / Unclassified hold","Autre / en attente de classement"]]];
const regionSel=()=>`<label class="at-region"><span class="sr">${T("Region","Région")}</span><select id="region" aria-label="${esc(T("Jump to a region","Aller à une région"))}">${S.country?`<option value="CC:${esc(S.country)}" selected>${esc(S.country)}</option>`:""}${REGIONS.map(([k,l])=>`<option value="${k}" ${!S.country&&(S.region||"WORLD")===k?"selected":""}>${esc(T(...l))}</option>`).join("")}</select></label>`;
function drawPanel(){
  if(S.lens==="places"){panel.hidden=false;const n=WORLD.pins.filter(placeVisible).length;
    panel.innerHTML=`<div class="at-search"><input id="pq" type="search" value="${esc(S.pq||"")}" placeholder="${esc(T("Shrine, church or town","Sanctuaire, église ou ville"))}" aria-label="${esc(T("Search sacred places","Rechercher un lieu sacré"))}">${regionSel()}</div>
     <div class="at-chips" role="group" aria-label="${T("Kind of place","Type de lieu")}">${CATS.map(([k,l])=>`<button data-cat="${k}" class="${(S.cat||"")===k?"on":""}" aria-pressed="${(S.cat||"")===k}">${esc(T(...l))}</button>`).join("")}</div>
     <div class="at-count"><span>${n} ${T("places","lieux")}${S.cat==="S"?" · "+T("relics not certified by the source","reliques non certifiées par la source"):""}</span></div>`;return}
  if(S.lens!=="mass"){panel.hidden=S.lens!=="shrines"&&S.lens!=="routes";
    if(S.lens==="shrines")panel.innerHTML=`<div class="at-chips" role="group" aria-label="${T("Kind of shrine","Type de sanctuaire")}"><button data-kind="" class="${!S.kind?"on":""}" aria-pressed="${!S.kind}">${T("All","Tous")}</button>${shrineKinds.map(k=>`<button data-kind="${esc(k)}" class="${S.kind===k?"on":""}" aria-pressed="${S.kind===k}">${esc(KIND_L[k]?T(...KIND_L[k]):k)}</button>`).join("")}</div>`;
    if(S.lens==="routes")panel.innerHTML=`<button class="at-listbtn" data-routes>${T(`${WORLD.routes.length} routes · list`,`${WORLD.routes.length} chemins · liste`)}</button>`;
    return}
  panel.hidden=false;const n=filteredVenues().length;
  panel.innerHTML=`<div class="at-search"><input id="q" type="search" value="${esc(S.q)}" placeholder="${esc(T("Church, town or country","Église, ville ou pays"))}" aria-label="${esc(T("Search Traditional Mass venues","Rechercher un lieu de messe traditionnelle"))}"><button class="at-near${S.near?" on":""}" data-near aria-pressed="${!!S.near}">${T("Near me","Près de moi")}</button></div>
   ${S.manual?`<form class="at-manual" id="manual"><label for="mq">${T("Location not shared. Enter a city or country:","Localisation non partagée. Indiquez une ville ou un pays :")}</label><div><input id="mq" type="search" autocomplete="off" placeholder="${esc(T("e.g. Lyon, Ireland","ex. Lyon, Irlande"))}"><button type="submit">${T("Go","Aller")}</button></div></form>`:""}
   <div class="at-row2">${regionSel()}</div>
   <div class="at-chips" role="group" aria-label="${T("Source-reported institute","Institut selon la source")}">${INST.map(([k,l])=>`<button data-inst="${k}" class="${S.inst.has(k)?"on":""}" aria-pressed="${S.inst.has(k)}">${esc(Array.isArray(l)?T(...l):l)}</button>`).join("")}</div>
   <div class="at-count"><span>${n.toLocaleString(S.lang==="fr"?"fr-FR":"en-GB")} ${n===1?T("venue","lieu"):T("venues","lieux")}${S.near?" · "+T("nearest first","les plus proches d’abord"):""}</span><button data-list aria-pressed="${S.list}">${S.list?T("Map","Carte"):T("List","Liste")}</button></div>`;
}
function drawList(){
  syncMassViewport();
  const list=$("#vlist");if(S.lens!=="mass"||!S.list){list.hidden=true;return}
  const v=filteredVenues().slice(0,80),i=S.lang==="fr"?1:0;list.hidden=false;
  list.style.top=(panel.offsetTop+panel.offsetHeight+6)+"px";
  list.innerHTML=`<p class="at-vnote">${disc()}</p>`+v.map(x=>`<button class="at-vrow" data-venue="${esc(x.id)}"><span class="at-vc">${esc(x.c)}</span><b>${esc(x.t)}</b><small>${esc(x.loc)}${x._d!=null&&S.near?" · "+(x._d<10?x._d.toFixed(1):Math.round(x._d))+" km":""}</small><em>${esc(x.sched[i]||"")}</em></button>`).join("")+
   (filteredVenues().length>80?`<p class="at-vnote">${esc(T("Showing the first 80. Narrow the search or use the map.","Les 80 premiers sont affichés. Affinez la recherche ou utilisez la carte."))}</p>`:"");
}
async function setLens(l){
  S.lens=l;S.sel=null;sheet.hidden=true;root.dataset.lens=l;
  if(l==="mass")await loadVenues();
  render();if(S.region!=="WORLD"||S.country)fitRegion();
}

/* ======================= chrome ======================= */
function render(){
  document.documentElement.lang=S.lang;$("#ttl").textContent=T("Sacred Atlas","Atlas sacré");
  document.querySelectorAll(".at-lang button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.l===S.lang)));
  const L={places:["Places","Lieux"],shrines:["Shrines","Sanctuaires"],routes:["Routes","Chemins"],mass:["Mass","Messe"]};
  $("#lens").innerHTML=LENSES.map(k=>`<button data-v="${k}" role="tab" aria-selected="${S.lens===k}" class="${S.lens===k?"on":""}">${esc(T(...L[k]))}</button>`).join("");
  $("#legend").innerHTML=S.lens==="places"||S.lens==="shrines"?`<span><i class="lg ph"></i>${T("Approved photograph","Photographie approuvée")}</span><span><i class="lg"></i>${T("No approved photograph","Sans photographie approuvée")}</span><span><i class="lg ind"></i>${T("Indicative pin","Repère indicatif")}</span>`:S.lens==="mass"?`<span><i class="lg m"></i>${T("Listed site","Lieu indiqué")}</span><span><i class="lg m ind"></i>${T("Approximate pin","Repère approximatif")}</span>`:"";
  $("#attr").textContent=T("Land: Natural Earth · pins: repo sources on each card","Terres : Natural Earth · repères : sources du dépôt sur chaque fiche");
  root.dataset.lens=S.lens;drawPanel();drawList();refreshMarkers();placeLegend();
}
function placeLegend(){const lg=$("#legend");const b=panel.hidden?$("#lens"):panel;lg.style.top=S.lens==="mass"?"auto":(b.offsetTop+b.offsetHeight+8)+"px"}
root.addEventListener("change",e=>{if(e.target.id==="region"){const v=e.target.value;if(v.startsWith("CC:"))return;S.region=v;S.country=null;S.sel=null;sheet.hidden=true;drawPanel();drawList();refreshMarkers();fitRegion()}});
root.addEventListener("submit",e=>{if(e.target.id!=="manual")return;e.preventDefault();const q=norm($("#mq").value.trim());if(!q)return;
  const hits=(VENUES||[]).filter(v=>norm(v.loc+" "+v.t).includes(q)||norm(v.q).includes(q));
  if(!hits.length){toast(T("No venue found for that place.","Aucun lieu trouvé pour cet endroit."));return}
  const c={lat:hits.reduce((a,v)=>a+v.lat,0)/hits.length,lng:hits.reduce((a,v)=>a+v.lng,0)/hits.length};
  S.near={...c,manual:$("#mq").value.trim()};S.manual=false;S.list=true;MAP.setView({lng:c.lng,lat:c.lat,zoom:7});drawPanel();drawList();refreshMarkers()});
root.addEventListener("input",e=>{if(e.target.id==="pq"){S.pq=e.target.value;clearTimeout(root._t);root._t=setTimeout(()=>{const pos=e.target.selectionStart;drawPanel();refreshMarkers();const q=$("#pq");q.focus();q.setSelectionRange(pos,pos)},200);return}
  if(e.target.id==="q"){S.q=e.target.value;clearTimeout(root._t);root._t=setTimeout(()=>{const pos=e.target.selectionStart;drawPanel();drawList();refreshMarkers();fitMassSearch();const q=$("#q");q.focus();q.setSelectionRange(pos,pos)},180)}});
root.addEventListener("click",async e=>{
  const t=e.target.closest("button,[data-find-close-place]");if(!t)return;
  if(t.id==="back"){if(!sheet.hidden){if(S.state==="detail"&&S.sel&&pinById.has(S.sel)){openPlace(S.sel,"preview");return}closeSheet();return}if(S.list){S.list=false;render();return}window.AO?AO.back():history.back();return}
  if(t.dataset.l){S.lang=t.dataset.l;render();if(S.sel&&pinById.has(S.sel))openPlace(S.sel,S.state);return}
  if(t.dataset.v){await setLens(t.dataset.v);return}
  if(t.dataset.z){const v=MAP.getView();MAP.setView({zoom:v.zoom+(+t.dataset.z)});return}
  if(t.dataset.cat!==undefined){S.cat=t.dataset.cat||null;S.sel=null;sheet.hidden=true;drawPanel();refreshMarkers();placeLegend();return}
  if(t.dataset.xnov){window.AO?AO.go("novena",{open:"item:novena:"+t.dataset.xnov}):toast(t.dataset.xnov);return}
  if(t.dataset.xcomm){window.AO?AO.go("community",{chapel:t.dataset.xcomm,lang:S.lang}):toast(t.dataset.xcomm);return}
  if(t.dataset.xday){window.AO?AO.go("massdoor",{date:t.dataset.xday}):toast(t.dataset.xday);return}
  if(t.dataset.kind!==undefined){S.kind=t.dataset.kind||null;drawPanel();refreshMarkers();return}
  if(t.dataset.inst){S.inst.has(t.dataset.inst)?S.inst.delete(t.dataset.inst):S.inst.add(t.dataset.inst);drawPanel();drawList();refreshMarkers();fitMassSearch();return}
  if(t.dataset.list!==undefined){S.list=!S.list;drawPanel();drawList();return}
  if(t.dataset.near!==undefined){
    if(S.near){S.near=null;drawPanel();drawList();refreshMarkers();return}
    if(!navigator.geolocation){S.manual=true;drawPanel();return}
    navigator.geolocation.getCurrentPosition(p=>{S.near={lat:p.coords.latitude,lng:p.coords.longitude};MAP.setView({lng:S.near.lng,lat:S.near.lat,zoom:8});S.list=true;drawPanel();drawList();refreshMarkers()},
      ()=>{S.manual=true;drawPanel();setTimeout(()=>$("#mq")?.focus(),50)},{timeout:10000,maximumAge:600000});
    return}
  if(t.dataset.venue){const v=VENUES.find(x=>x.id===t.dataset.venue);if(v){MAP.setView({lng:v.lng,lat:v.lat,zoom:Math.max(MAP.getView().zoom,10)});S.list=false;drawPanel();drawList();openVenue(v.id)}return}
  if(t.dataset.routes!==undefined){showSheet("list",`<section class="at-cl"><div class="aoHeritageCardHeading"><div class="aoHeritageCardIdentity"><span class="aoHeritageCardKicker">${esc(T("Pilgrimage routes","Chemins de pèlerinage"))}</span></div><button type="button" class="aoHeritageCardClose" data-close aria-label="${esc(T("Close","Fermer"))}">×</button></div>${WORLD.routes.map(r=>`<button type="button" class="at-clrow" data-open="route|${esc(r.id)}|x"><i class="lg r"></i><span>${esc(S.lang==="fr"&&r.name_fr?r.name_fr:r.name)}</span><span aria-hidden="true">›</span></button>`).join("")}</section>`);return}
  if(t.dataset.open){const id=t.dataset.open;if(id.startsWith("route|")){openRoute(id.split("|")[1]);return}openMarker(id);return}
  if(t.dataset.place){S.lens="places";render();const p=pinById.get(t.dataset.place);MAP.setView({lng:p.lng,lat:p.lat,zoom:Math.max(MAP.getView().zoom,9)});openPlace(p.id);return}
  if(t.matches("[data-explore-expand-place],[data-explore-sheet-toggle]")){openPlace(S.sel,S.state==="detail"?"preview":"detail");return}
  if(t.matches("[data-explore-collapse-place]")){openPlace(S.sel,"preview");return}
  if(t.matches("[data-close],button[data-find-close-place]")){closeSheet();return}
});
function toast(m){if(window.AO&&AO.embedded){AO.toast(m);return}let t=$("#attoast");if(!t){t=document.createElement("div");t.id="attoast";t.className="at-toast";root.appendChild(t)}t.textContent=m;t.classList.add("on");clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove("on"),2600)}
addEventListener("resize",syncMassViewport);
if(typeof ResizeObserver!=="undefined")new ResizeObserver(syncMassViewport).observe(panel);
function moduleBack(){if(sheet.hidden){if(S.list){S.list=false;render();return true}return false}if(S.state==="detail"&&pinById.has(S.sel)){openPlace(S.sel,"preview");return true}closeSheet();return true}
if(window.AO){AO.chrome({tabbar:true,screen:"atlas"});AO.on(m=>{if(m.type==="settings"&&m.lang&&m.lang!==S.lang){S.lang=m.lang;render()}if(m.type==="back")moduleBack()});AO.ready&&AO.ready({screen:"atlas"})}
if(RM)root.classList.add("rm");
MAP=svgAdapter(mapEl,mapCallbacks);
if(Q.route||Q.venue)S.lens=Q.route?"routes":"mass";
if(S.lens==="mass")await loadVenues();
render();
if(Q.place&&pinById.has(Q.place)){const p=pinById.get(Q.place);MAP.setView({lng:p.lng,lat:p.lat,zoom:6})}
else fitRegion();
if(Q.place&&pinById.has(Q.place))openPlace(Q.place);
else if(Q.route&&WORLD.routes.find(r=>r.id===Q.route)){const r=WORLD.routes.find(r=>r.id===Q.route),d=pinById.get(r.dest);if(d)MAP.setView({lng:d.lng,lat:d.lat,zoom:6});openRoute(r.id)}
else if(Q.venue){const v=VENUES.find(x=>x.id===Q.venue||x.id==="tlm:r49:"+Q.venue);if(v){MAP.setView({lng:v.lng,lat:v.lat,zoom:11});openVenue(v.id)}}
if(Q.place&&pinById.has(Q.place))openPlace(Q.place);
window.__atlas={S,openPlace,openVenue,openRoute,get MAP(){return MAP},render,setLens,fitRegion,registerAtlasMedia};
