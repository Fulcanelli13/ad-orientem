// Sacred Atlas · worldwide (Pillar 5). Four lenses over one map:
//   Places (530 canonical Catholic places, guides & galleries) · Shrines (257 sanctuaries)
//   · Routes (20 pilgrimages with named stages, no drawn paths) · Mass (2,569 source-reported TLM venues).
// Data: src/find/atlas-world.data.js + atlas-sheets.<lang>.json + atlas-guides.<lang>.json + atlas-venues.json.
// No Mass time, coordinate or route line is ever invented here.
import {WORLD} from "./atlas-world.data.js";
import {artFrameMode} from "../pray/art-frame.js";

const Q=(window.AO&&AO.params)||Object.fromEntries(new URLSearchParams(location.search));
const LENSES=["places","shrines","routes","mass"];
const S={lang:Q.lang==="fr"?"fr":"en",lens:LENSES.includes(Q.lens)?Q.lens:Q.lens==="tlm"?"mass":"places",sel:null,state:"preview",
  q:"",inst:new Set(),near:null,list:false,kind:null,cat:null,region:Q.country?null:"WORLD",pq:Q.q||"",rq:"",country:Q.country?String(Q.country).toUpperCase():null,manual:false,filtersOpen:false,lb:null,
  withGuide:false,withPhoto:false,withTimes:false};
const T=(en,fr)=>S.lang==="fr"?fr:en;
const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
const root=$("#at"),mapEl=$("#map"),sheet=$("#sheet"),panel=$("#panel"),lbEl=$("#lightbox");
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
let SHEETS={},GUIDES={},PLACE_META=null,LINKS={venueToPlace:{},placeToVenues:{},relatedPlaces:{}},VENUES=null;
const loadSheets=async()=>SHEETS[S.lang]||(SHEETS[S.lang]=await fetch(`src/find/atlas-sheets.${S.lang}.json`).then(r=>r.json()));
const loadGuides=async()=>GUIDES[S.lang]||(GUIDES[S.lang]=await fetch(`src/find/atlas-guides.${S.lang}.json`).then(r=>r.ok?r.json():{}).catch(()=>({})));
const loadPlaceMeta=async()=>PLACE_META||(PLACE_META=await fetch("src/find/atlas-place-meta.json").then(r=>r.ok?r.json():{}).catch(()=>({})));
const TYPE_L={shrine:["Catholic shrine","Sanctuaire catholique"],basilica:["Minor basilica","Basilique mineure"],cathedral:["Catholic cathedral","Cathédrale catholique"],church:["Catholic church","Église catholique"],chapel:["Catholic chapel","Chapelle catholique"],monastery:["Monastery","Monastère"],abbey:["Abbey","Abbaye"],sanctuary:["Sanctuary","Sanctuaire"],oratory:["Oratory","Oratoire"],parish:["Parish church","Église paroissiale"],hermitage:["Hermitage","Ermitage"],convent:["Convent","Couvent"],crypt:["Crypt","Crypte"],cemetery:["Cemetery chapel","Chapelle funéraire"],memorial:["Memorial site","Lieu de mémoire"],historic:["Historic site","Site historique"],other:["Sacred site","Lieu sacré"]};
function metaSummary(id){
  const m=PLACE_META?.[id];if(!m)return null;
  const tl=TYPE_L[String(m.ty||"").toLowerCase()]||[String(m.ty||"Sacred site").replace(/_/g," "),String(m.ty||"Lieu sacré").replace(/_/g," ")];
  const loc=[m.city,m.reg,m.co].filter(Boolean).join(", ");
  let s=S.lang==="fr"
    ?`${tl[1]}${loc?" situé à "+loc:""}.`
    :`${tl[0]}${loc?" in "+loc:""}.`;
  if(m.al?.length)s+=S.lang==="fr"?` Aussi connu sous le nom de ${m.al[0]}.`:` Also known as ${m.al[0]}.`;
  if(m.loc)s+=` ${m.loc.replace(/\.?$/,".")}`;
  return {text:s,url:m.url||null};
}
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
    const d=WORLD.land.filter(r=>r.some(([,lat])=>lat>-60)).map(r=>{let s="",pl=null,closed=true;for(const [lng,lat] of r){const p=px(lng,lat);const jump=pl!=null&&Math.abs(lng-pl)>180;if(jump)closed=false;s+=(pl==null||jump?"M":"L")+p[0].toFixed(1)+","+p[1].toFixed(1);pl=lng}return s+(closed?"Z":"")}).join("");
    let g="";for(let lng=-180;lng<=180;lng+=30){const a=px(lng,80),b=px(lng,-80);g+=`M${a[0].toFixed(1)},${a[1].toFixed(1)}L${b[0].toFixed(1)},${b[1].toFixed(1)}`}
    for(let lat=-60;lat<=60;lat+=30){const a=px(-180,lat),b=px(180,lat);g+=`M${a[0].toFixed(1)},${a[1].toFixed(1)}L${b[0].toFixed(1)},${b[1].toFixed(1)}`}
    el.innerHTML=`<svg class="at-svg" width="${W}" height="${H}" aria-hidden="true"><path class="grat" d="${g}"/><path class="land" d="${d}"/></svg><div class="at-pins" id="pins"></div>`;
    drawMarkers();
  }
  function drawMarkers(){
    const cells=new Map();
    for(const m of markers){const [x,y]=px(m.lng,m.lat);if(x<-30||y<-30||x>W+30||y>H+30)continue;const key=Math.floor(x/48)+":"+Math.floor(y/48);
      (cells.get(key)||cells.set(key,[]).get(key)).push({m,x,y})}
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
      const base=256*(W/256>1?W/256:1);V.zoom=Math.max(0,Math.min(14,Math.log2(Math.min((W-pad*2)/(dx*base),(H-pad*2-200)/(dy*base)))));
      const [lng,lat]=inv((a[0]+b[0])/2,(a[1]+b[1])/2);V.lng=lng;V.lat=lat;draw()},
    redraw:draw,destroy(){el.innerHTML=""}};
  draw();return api;
}
const styleBtn=$("#styleBtn"),stylePop=$("#stylePop");
const STYLE_LABELS={midnight:["Midnight","Nuit","#0f2033"],daylight:["Daylight","Jour","#dce7ef"],satellite:["Satellite","Satellite","#2d4a3a"]};
function renderStyleMenu(){
  if(!stylePop||!styleBtn)return;
  const cur=MAP?.getMapStyle?.()||"midnight";
  styleBtn.setAttribute("aria-label",T("Map style","Style de carte"));
  stylePop.innerHTML=Object.entries(STYLE_LABELS).map(([id,[en,fr,sw]])=>`<button type="button" role="menuitemradio" aria-checked="${cur===id}" data-mapstyle="${id}" class="${cur===id?"on":""}"><span>${esc(T(en,fr))}</span><i style="background:${sw}" aria-hidden="true"></i></button>`).join("");
}
function closeStylePop(){if(stylePop){stylePop.hidden=true;styleBtn?.setAttribute("aria-expanded","false")}}
function createBootStub(){
  let V={lng:Q.lng?+Q.lng:12,lat:Q.lat?+Q.lat:30,zoom:1.4},markers=[],bounds=null;
  return {
    setView(v){Object.assign(V,v)},
    getView:()=>({...V}),
    setMarkers(ms){markers=ms||[]},
    fitBounds(b){bounds=b},
    getPendingBounds:()=>bounds,
    getMarkers:()=>markers,
    redraw(){},
    destroy(){}
  };
}
let MAP=null;
const mapCallbacks={onMarker:id=>openMarker(id),onCluster:(ids,lng,lat,z)=>{if(z>=12||ids.length<=6&&z>=9)return openCluster(ids);MAP.setView({lng,lat,zoom:z+2})},onMove:()=>{}};
function mountMapAdapter(factory){const v=MAP?.getView?.();const b=MAP?.getPendingBounds?.();const prevMs=MAP?.getMarkers?.();MAP?.destroy?.();MAP=factory(mapEl,mapCallbacks);if(prevMs?.length)MAP.setMarkers(prevMs);if(b)MAP.fitBounds(b);else if(v)MAP.setView(v);refreshMarkers();renderStyleMenu();return MAP}
window.AO_ATLAS={mountMapAdapter,mountExternalMapHost:adapter=>mountMapAdapter(typeof adapter==="function"?adapter:(el,cb)=>adapter.mount(el,cb)),registerAtlasMedia:(...a)=>registerAtlasMedia(...a),
  builtInAdapter:svgAdapter,contract:"factory(el,{onMarker,onCluster,onMove}) → {setView,getView,setMarkers,fitBounds,destroy}; or {mount(el,cb)}"};

/* ======================= lenses & filters ======================= */
const pinById=new Map(WORLD.pins.map(p=>[p.id,p]));
const EU="AD AL AT BA BE BG BY CH CY CZ DE DK EE ES FI FR GB GR HR HU IE IM IS IT LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS RU SE SI SK SM UA VA XK".split(" ");
const AM="AG AR BB BO BR BS BZ CA CL CO CR CU DM DO EC GD GT GY HN HT JM KN LC MX NI PA PE PR PY SR SV TT US UY VC VE GL".split(" ");
const AP="AU BD BN BT CN FJ FM HK ID IN JP KH KR LA LK MM MN MO MY NC NP NZ PF PG PH PK SB SG TH TL TO TW VN VU WS KZ KG TJ TM UZ AF GE AM AZ AS".split(" ");
const REGIONS=[["WORLD",["World","Monde"],null],["EUROPE",["Europe","Europe"],EU],["FR",["France","France"],["FR","MC"]],["IT",["Italy","Italie"],["IT","VA","SM"]],["IBERIA",["Iberia","Péninsule ibérique"],["ES","PT","AD"]],
  ["BI",["British Isles & Ireland","Îles Britanniques et Irlande"],["GB","IE","IM"]],["AMERICAS",["Americas","Amériques"],AM],["ASIAPAC",["Asia-Pacific","Asie-Pacifique"],AP],["AFRICA",["Africa & Holy Land","Afrique et Terre sainte"],null]];
const inAfricaHL=cc=>!!cc&&!EU.includes(cc)&&!AM.includes(cc)&&!AP.includes(cc);
const regionHas=(r,cc)=>r==="WORLD"||(r==="AFRICA"?inAfricaHL(cc):(REGIONS.find(x=>x[0]===r)?.[2]||[]).includes(cc));
const CATS=[["",["All","Tous"]],["M",["Marian Shrines","Sanctuaires marials"]],["A",["Apparitions","Apparitions"]],["S",["Saints & Relics","Saints et reliques"]],["B",["Basilicas & Monasteries","Basiliques et monastères"]],["P",["Pilgrimage Routes","Pèlerinages"]]];
const norm=x=>String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const dist=(a,b)=>{const R=6371,t=Math.PI/180,dl=(b.lat-a.lat)*t,dn=(b.lng-a.lng)*t;const h=Math.sin(dl/2)**2+Math.cos(a.lat*t)*Math.cos(b.lat*t)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))};

const shrinePlaces=new Map();for(const s of WORLD.shrines)(shrinePlaces.get(s.place)||shrinePlaces.set(s.place,[]).get(s.place)).push(s);
const KIND_L={MARIAN:["Marian","Marial"],EUCHARISTIC:["Eucharistic","Eucharistique"],SAINT:["Saints","Saints"],CHRISTOLOGICAL:["Of Our Lord","Du Seigneur"],OTHER:["Other","Autres"]};
const shrineKinds=[...new Set(WORLD.shrines.map(s=>s.kind))].filter(Boolean);

const placeVisible=p=>{
  if(S.pq&&!norm(p.n+" "+(p.city||"")+" "+(p.cc||"")+" "+((p.x?.s||[]).join(" "))).includes(norm(S.pq)))return false;
  if(S.cat&&!(p.c||"").includes(S.cat))return false;
  if(S.withGuide&&!(GUIDES[S.lang]?.[p.id]))return false;
  if(S.withPhoto&&!placeHasPhoto(p.id))return false;
  return S.country?p.cc===S.country:regionHas(S.region||"WORLD",p.cc);
};
const shrineVisible=p=>{
  if(!shrinePlaces.has(p.id))return false;
  if(S.kind&&!shrinePlaces.get(p.id).some(s=>s.kind===S.kind))return false;
  if(S.pq&&!norm(p.n+" "+(p.city||"")+" "+(p.cc||"")+" "+shrinePlaces.get(p.id).map(s=>s.ded||"").join(" ")).includes(norm(S.pq)))return false;
  if(S.withPhoto&&!placeHasPhoto(p.id))return false;
  return S.country?p.cc===S.country:regionHas(S.region||"WORLD",p.cc);
};
const filteredPlaces=()=>{
  let arr=WORLD.pins.filter(S.lens==="shrines"?shrineVisible:placeVisible);
  if(S.near){for(const p of arr)p._d=dist(S.near,p);arr=arr.slice().sort((a,b)=>a._d-b._d)}
  return arr;
};
const filteredRoutes=()=>{
  const q=norm(S.rq||"");
  return WORLD.routes.filter(r=>{
    if(!q)return true;
    const dest=pinById.get(r.dest);
    return norm((r.name||"")+" "+(r.name_fr||"")+" "+(r.origin||"")+" "+(dest?.n||"")+" "+(dest?.cc||"")).includes(q);
  });
};

function fitRegion(){if(!MAP)return;let pts;
  if(S.lens==="mass")pts=(VENUES||[]).filter(v=>S.country?v.cc===S.country:regionHas(S.region||"WORLD",v.cc));
  else if(S.lens==="shrines")pts=WORLD.pins.filter(shrineVisible);
  else pts=WORLD.pins.filter(p=>S.country?p.cc===S.country:regionHas(S.region||"WORLD",p.cc));
  if(!pts.length||(!S.country&&(S.region||"WORLD")==="WORLD")){MAP.fitBounds([[-125,-40],[150,62]],10);return}
  let w=180,e=-180,so=90,n=-90;for(const p of pts){w=Math.min(w,p.lng);e=Math.max(e,p.lng);so=Math.min(so,p.lat);n=Math.max(n,p.lat)}
  const pad=Math.max(.5,(e-w)*.06);MAP.fitBounds([[w-pad,so-pad],[e+pad,n+pad]],30)}

function focusPin(lng,lat,minZoom=0){
  if(!MAP||!Number.isFinite(lng)||!Number.isFinite(lat))return;
  const cur=MAP.getView();
  const z=Math.max(cur.zoom||2,minZoom);
  let targetLat=lat;
  if((window.innerWidth||390)<720){
    const spanLat=140/Math.pow(2,Math.max(1,z));
    targetLat=Math.max(-80,Math.min(80,lat-spanLat*0.24));
  }
  MAP.setView({lng,lat:targetLat,zoom:z});
}

/* registerAtlasMedia({places,venues,galleries}) — approved media covers and shrine galleries */
const MEDIA={places:new Map(),venues:new Map(),galleries:new Map()};
const venueMediaOf=v=>MEDIA.venues.get(v.id)||MEDIA.venues.get(v.id.replace(/^tlm:(?:r49|cl2):/,""))||null;
const venueHasPhoto=v=>Boolean(venueMediaOf(v)||(v.ph&&v.lane!=="NEUTRAL"&&v.lane!=="EMBLEM_OR_NEUTRAL"));
const placeHasPhoto=id=>Boolean(pinById.get(id)?.ph||MEDIA.places.has(id));

function registerAtlasMedia({places={},venues={},galleries={},links=null}={}){let n=0;
  const ok=m=>m&&(m.src||m.asset_path)&&(m.credit)&&(m.license)&&!/^javascript:/i.test(m.src||m.asset_path||"");
  for(const [k,m] of Object.entries(places))if(ok(m)){MEDIA.places.set(k,m);n++}
  for(const [k,m] of Object.entries(venues))if(ok(m)){MEDIA.venues.set(k,m);n++}
  for(const [k,arr] of Object.entries(galleries))if(Array.isArray(arr)){const clean=arr.filter(ok);if(clean.length){MEDIA.galleries.set(k,clean);n+=clean.length}}
  if(links&&typeof links==="object")LINKS=links;
  refreshMarkers();drawPanel();drawList();
  if(S.sel){if(pinById.has(S.sel))openPlace(S.sel,S.state);else openMarker(S.sel)}
  return n}

function routeMarkers(){const out=[];for(const r of filteredRoutes()){const active=S.sel==="route|"+r.id;const ids=new Set([r.dest,...r.stages.map(s=>s.place)].filter(Boolean));for(const id of ids){const p=pinById.get(id);if(p&&!out.find(m=>m.id==="route|"+r.id+"|"+id))out.push({id:"route|"+r.id+"|"+id,lng:p.lng,lat:p.lat,kind:"route",ph:placeHasPhoto(id),label:r.name,on:active})}}return out}
function filteredVenues(){
  if(!VENUES)return [];
  const q=norm(S.q.trim());
  let v=VENUES.filter(x=>(!q||x.q.includes(q))&&(!S.inst.size||S.inst.has(x.ch))&&(!S.withTimes||Boolean(x.wk||x.dp))&&(!S.withPhoto||venueHasPhoto(x))&&(S.country?x.cc===S.country:regionHas(S.region||"WORLD",x.cc)));
  if(S.near){for(const x of v)x._d=dist(S.near,x);v=v.slice().sort((a,b)=>a._d-b._d)}
  return v;
}
function refreshMarkers(){
  if(!MAP)return;let ms=[];
  if(S.lens==="places")ms=filteredPlaces().map(p=>({id:p.id,lng:p.lng,lat:p.lat,kind:"place",ph:placeHasPhoto(p.id),ind:p.ind,on:S.sel===p.id,label:p.n}));
  else if(S.lens==="shrines")ms=filteredPlaces().map(p=>({id:p.id,lng:p.lng,lat:p.lat,kind:"shrine",ph:placeHasPhoto(p.id),ind:p.ind,on:S.sel===p.id,label:p.n}));
  else if(S.lens==="routes")ms=routeMarkers();
  else ms=filteredVenues().map(v=>({id:v.id,lng:v.lng,lat:v.lat,kind:"mass",ph:venueHasPhoto(v),ind:v.approx,on:S.sel===v.id,label:v.t}));
  MAP.setMarkers(ms);
}

/* ======================= framing, thumbs & lightbox ======================= */
function frame(fig){const img=fig.querySelector("img");if(!img||fig.dataset.fit)return;
  const apply=()=>{const w=img.naturalWidth,h=img.naturalHeight,fw=fig.clientWidth,fh=fig.clientHeight||img.clientHeight;if(!w||!fw||!fh)return;const m=artFrameMode(w,h,fw,fh);fig.dataset.fit=m;
    if(m==="contain"&&!fig.querySelector(".bk")){const bk=document.createElement("span");bk.className="bk";bk.style.backgroundImage=`url("${img.currentSrc||img.src}")`;fig.prepend(bk)}};
  img.complete?apply():img.addEventListener("load",apply,{once:true})}
const frameAll=el=>el.querySelectorAll(".aoHeritagePlaceThumb,.aoExplorePlaceMedia,.at-gfig").forEach(f=>{if(f.querySelector("img"))frame(f)});
const TH={};
async function md5mod(str,n){const b=new TextEncoder().encode(str);const h=md5(b);return Number(BigInt("0x"+h)%BigInt(n))}
function md5(bytes){const K=[],S=[7,12,17,22,5,9,14,20,4,11,16,23,6,10,15,21];for(let i=0;i<64;i++)K[i]=Math.floor(Math.abs(Math.sin(i+1))*2**32)>>>0;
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

function openLightbox(items,idx=0){
  if(!lbEl||!items?.length)return;
  S.lb={items,idx:Math.max(0,Math.min(items.length-1,idx))};
  renderLightbox();
}
function renderLightbox(){
  if(!lbEl||!S.lb)return;
  const {items,idx}=S.lb,it=items[idx],many=items.length>1;
  lbEl.hidden=false;
  lbEl.innerHTML=`<div class="at-lbtop"><span class="at-lbcnt">${many?`${idx+1} / ${items.length}`:esc(T("Photograph","Photographie"))}</span><button type="button" class="at-lbx" data-lbclose aria-label="${esc(T("Close photograph","Fermer la photographie"))}">×</button></div>
   <div class="at-lbstage">${many?`<button type="button" class="at-lbnav prev" data-lbnav="-1" aria-label="${esc(T("Previous photograph","Photographie précédente"))}">‹</button>`:""}<img src="${esc(it.src)}" alt="${esc(it.alt||it.title||"")}">${many?`<button type="button" class="at-lbnav next" data-lbnav="1" aria-label="${esc(T("Next photograph","Photographie suivante"))}">›</button>`:""}</div>
   <div class="at-lbcap">${it.title?`<b>${esc(it.title)}</b>`:""}<span>${esc([it.credit,it.license].filter(Boolean).join(" · "))}${it.source_url?` · <a href="${esc(it.source_url)}" target="_blank" rel="noopener noreferrer">${esc(T("Original source","Source originale"))} ↗</a>`:""}</span></div>`;
}
function closeLightbox(){if(!lbEl)return;S.lb=null;lbEl.hidden=true;lbEl.innerHTML=""}

/* ======================= sheets ======================= */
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
  return `<section class="at-xd"><h3 class="ao-eyb">${T("NEARBY · AS THE CROW FLIES","À PROXIMITÉ · À VOL D’OISEAU")}</h3>${L.map(([km,p])=>`<button type="button" class="at-xdb" data-place="${esc(p.id)}"><b>${esc(p.n)}</b><small>${Math.round(km)} km${p.city?" · "+esc(p.city):""}</small></button>`).join("")}</section>`}
const osmUrl=(lat,lng)=>`https://www.openstreetmap.org/?mlat=${Number(lat).toFixed(5)}&mlon=${Number(lng).toFixed(5)}#map=16/${Number(lat).toFixed(5)}/${Number(lng).toFixed(5)}`;

let _cmPlaces=null,_cmVenues=null;
function communityVenues(){return _cmVenues||(_cmVenues=fetch("src/community/chapels.data.json").then(r=>r.json()).then(j=>new Map(Object.entries(j.chapels||{}).filter(([,c])=>c.venueId).map(([pid,c])=>[c.venueId,pid]))).catch(()=>new Map()))}
function communityPlaces(){return _cmPlaces||(_cmPlaces=fetch("src/community/chapels.data.json").then(r=>r.json()).then(j=>new Set(Object.keys(j.chapels||{}))).catch(()=>new Set()))}

function placePhotosList(id){
  const pin=pinById.get(id),pm=MEDIA.places.get(id),gal=MEDIA.galleries.get(id)||[],fr=S.lang==="fr",out=[];
  if(pm){
    out.push({src:pm.src||pm.asset_path,title:pin?.n||"",alt:(fr?pm.alt_fr||pm.alt_en:pm.alt_en)||pin?.n||"",credit:pm.credit,license:pm.license,source_url:pm.source_url});
  }
  for(const g of gal){
    if(out.some(x=>x.src===g.src))continue;
    out.push({src:g.src,title:(fr?g.label_fr||g.label_en:g.label_en)||pin?.n||"",alt:(fr?g.alt_fr||g.alt_en:g.alt_en)||pin?.n||"",credit:g.credit,license:g.license,source_url:g.source_url});
  }
  return out;
}

function renderGuideSection(gd){
  if(!gd||!gd.sec?.length)return "";
  const pill=gd.pub
    ?`<span class="at-gpill pub">${esc(T("PUBLISHED SANCTUARY MONOGRAPH","MONOGRAPHIE PUBLIÉE DU SANCTUAIRE"))}</span>`
    :`<span class="at-gpill draft">${esc(T("HISTORICAL GUIDE · SOURCE-BACKED DRAFT","NOTICE HISTORIQUE · RÉDACTION SOURCÉE"))}</span>`;
  let h=`<section class="at-guide"><div class="at-ghd">${pill}${gd.reg?`<small>${esc(gd.reg)}</small>`:""}</div>`;
  if(gd.sub)h+=`<p class="at-gsub">${esc(gd.sub)}</p>`;
  for(const s of gd.sec){
    h+=`<article class="at-gsec">${s.t?`<h4>${esc(s.t)}</h4>`:""}${s.p.map(p=>`<p>${esc(p)}</p>`).join("")}</article>`;
  }
  if(gd.stops?.length){
    h+=`<div class="at-gstops"><h3 class="ao-eyb">${esc(T("WITHIN THE SANCTUARY","AU SEIN DU SANCTUAIRE"))}</h3>${gd.stops.map(st=>`<div class="at-gstop"><b>${esc(st.n)}</b>${st.d?`<p>${esc(st.d)}</p>`:""}${st.u?`<a href="${esc(st.u)}" target="_blank" rel="noopener noreferrer">${esc(T("Source","Source"))} ↗</a>`:""}</div>`).join("")}</div>`;
  }
  if(gd.chr?.length){
    h+=`<div class="at-gchr"><h3 class="ao-eyb">${esc(T("CHRONOLOGY","CHRONOLOGIE"))}</h3><ol>${gd.chr.map(c=>`<li><b>${esc(c.w)}</b><span>${esc(c.t)}</span></li>`).join("")}</ol></div>`;
  }
  if(gd.vis){
    h+=`<p class="at-gvis">${esc(gd.vis)}</p>`;
  }
  if(gd.url||(gd.bib&&gd.bib.length)){
    h+=`<div class="at-glinks"><h3 class="ao-eyb">${esc(T("HISTORICAL & SANCTUARY SOURCES","SOURCES DU SANCTUAIRE ET BIBLIOGRAPHIE"))}</h3>`;
    if(gd.url)h+=`<a href="${esc(gd.url)}" target="_blank" rel="noopener noreferrer">${esc(T("Official sanctuary website","Site officiel du sanctuaire"))} ↗</a>`;
    for(const u of gd.bib||[]){
      if(u===gd.url)continue;
      h+=`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(u.replace(/^https?:\/\/(www\.)?/,"").slice(0,58))} ↗</a>`;
    }
    h+=`</div>`;
  }
  h+=`</section>`;
  return h;
}

function renderGallerySection(id){
  const gal=MEDIA.galleries.get(id);
  if(!gal||!gal.length)return "";
  const pm=MEDIA.places.get(id),fr=S.lang==="fr";
  const offset=pm&&!gal.some(g=>g.src===(pm.src||pm.asset_path))?1:0;
  return `<section class="at-gal"><h3 class="ao-eyb">${esc(T("PHOTOGRAPH GALLERY","GALERIE PHOTOGRAPHIQUE"))} · ${gal.length}</h3><div class="at-galrail">${gal.map((g,idx)=>`<button type="button" class="at-gcard" data-pzoom="${idx+offset}" aria-label="${esc((fr?g.label_fr||g.label_en:g.label_en)||T("Inspect photograph","Voir la photographie"))}"><figure class="at-gfig"><img loading="lazy" decoding="async" src="${esc(g.src)}" alt="${esc((fr?g.alt_fr||g.alt_en:g.alt_en)||"")}"></figure><div class="at-gmeta"><b>${esc((fr?g.label_fr||g.label_en:g.label_en)||"")}</b><small>${esc(g.credit)} · ${esc(g.license)}</small></div></button>`).join("")}</div></section>`;
}

async function openPlace(id,state="preview"){
  S.sel=id;S.state=state;
  const [sheets,guides]=await Promise.all([loadSheets(),loadGuides(),loadPlaceMeta()]);
  const cmHas=(await communityPlaces()).has(id);
  if(S.sel!==id||S.state!==state)return;
  const sh=sheets[id];if(!sh)return;
  // Read live MEDIA maps AFTER all awaits so late-arriving registerAtlasMedia() data is never missed
  const gd=guides[id]||null,gal=MEDIA.galleries.get(id)||[],pm=MEDIA.places.get(id),pin=pinById.get(id),fr=S.lang==="fr";
  let html=state==="detail"?sh.detail:sh.preview;

  // Replace category symbol fallback in place with exact preview/detail figure class, or upgrade detail photo to high-res pm.src
  if(pm){
    const figCls=state==="detail"?"aoExplorePlaceMedia":"aoHeritagePlaceThumb";
    const cap=state==="detail"
      ?`${esc(pm.credit)}${pm.source_url?` · <a href="${esc(pm.source_url)}" target="_blank" rel="noopener noreferrer">${esc(T("Original source","Source originale"))}</a>`:""}${pm.license?` · ${pm.license_url?`<a href="${esc(pm.license_url)}" target="_blank" rel="noopener noreferrer">${esc(pm.license)}</a>`:esc(pm.license)}`:""}`
      :`${esc(pm.credit)} · ${esc(pm.license)}`;
    const figHtml=`<figure class="${figCls}" data-pzoom="0"><img loading="eager" decoding="async" src="${esc(pm.src||pm.asset_path)}" alt="${esc((fr?pm.alt_fr||pm.alt_en:pm.alt_en)||pin?.n||"")}"><figcaption>${cap}</figcaption></figure>`;
    if(/<figure class="[^"]*aoSacredPlaceSymbolFallback[\s\S]*?<\/figure>/.test(html)){
      html=html.replace(/<figure class="[^"]*aoSacredPlaceSymbolFallback[\s\S]*?<\/figure>/g,figHtml);
    }else if(state==="detail"&&/aoExplorePlaceMedia[^>]*>\s*<img/.test(html)){
      html=html.replace(/(<figure class="aoExplorePlaceMedia"[^>]*)(>\s*<img[^>]*?)src="[^"]+"/,`$1 data-pzoom="0"$2src="${esc(pm.src||pm.asset_path)}"`);
    }else if(state==="preview"&&/aoHeritagePlaceThumb[^>]*>\s*<img/.test(html)){
      html=html.replace(/<figure class="aoHeritagePlaceThumb"/,'<figure class="aoHeritagePlaceThumb" data-pzoom="0"');
    }
  }

  // Enrich empty or truncated preview/detail synopses when a historical guide or structured place metadata exists
  if(gd&&(gd.sub||gd.sec?.[0]?.p?.[0])){
    const lead=gd.sub||gd.sec[0].p[0];
    html=html.replace(/<p class="aoHeritageCardEmpty">[\s\S]*?<\/p>/,`<p class="aoHeritageSynopsis">${esc(lead)}</p>`);
    if(state==="preview"&&/<p class="aoHeritageSynopsis">[^<]*…<\/p>/.test(html)&&gd.sub){
      html=html.replace(/<p class="aoHeritageSynopsis">[^<]*…<\/p>/,`<p class="aoHeritageSynopsis">${esc(gd.sub)}</p>`);
    }
    if(state==="detail"&&/<section class="aoAtlasPlaceSummary">\s*<\/section>/.test(html)){
      html=html.replace(/<section class="aoAtlasPlaceSummary">\s*<\/section>/,`<section class="aoAtlasPlaceSummary"><p class="aoAtlasPlaceSynopsis">${esc(lead)}</p></section>`);
    }
  }else{
    const ms=metaSummary(id);
    if(ms){
      html=html.replace(/<p class="aoHeritageCardEmpty">[\s\S]*?<\/p>/,`<p class="aoHeritageSynopsis">${esc(ms.text)}</p>`);
      if(state==="detail"&&/<section class="aoAtlasPlaceSummary">\s*<\/section>/.test(html)){
        html=html.replace(/<section class="aoAtlasPlaceSummary">\s*<\/section>/,`<section class="aoAtlasPlaceSummary"><p class="aoAtlasPlaceSynopsis">${esc(ms.text)}</p>${ms.url?`<p class="at-xap"><a href="${esc(ms.url)}" target="_blank" rel="noopener noreferrer">${esc(T("Location source","Source de localisation"))} ↗</a></p>`:""}</section>`);
      }
    }
  }

  // Preview badges (Monograph / Gallery) + Open in Maps button
  if(state==="preview"){
    const pills=[];
    if(gd?.sec?.length)pills.push(`<span class="at-mpill">${esc(gd.pub?T("Illustrated monograph","Monographie illustrée"):T("Historical guide","Notice historique"))} · ${gd.sec.length} ${esc(T(gd.sec.length===1?"chapter":"chapters",gd.sec.length===1?"chapitre":"chapitres"))}</span>`);
    if(gal.length)pills.push(`<span class="at-mpill">${gal.length+(pm?1:0)} ${esc(T("photographs","photographies"))}</span>`);
    if(pills.length)html=html.replace(/(<div class="aoHeritagePreviewActions">)/,`<div class="at-mpills">${pills.join("")}</div>$1`);
    if(pin&&Number.isFinite(pin.lat)&&Number.isFinite(pin.lng)){
      html=html.replace(/(<\/div>\s*<\/section>\s*<\/div>\s*)$/,`<a class="at-mapbtn" href="${esc(osmUrl(pin.lat,pin.lng))}" target="_blank" rel="noopener noreferrer">${esc(T("Maps","Cartes"))} ↗</a>$1`);
    }
    if(S.lens==="shrines"&&shrinePlaces.has(id)){const s=shrinePlaces.get(id);
      html=html.replace(/(<\/section>\s*(?:<\/div>\s*)?)$/,`<div class="at-shr">${s.map(x=>`<span>${esc(KIND_L[x.kind]?T(...KIND_L[x.kind]):x.kind)}</span>${x.ded?`<small>${esc(x.ded)}</small>`:""}`).join("")}</div>$1`)}
  }

  // Detail gallery & historical monograph
  if(state==="detail"){
    const galHtml=renderGallerySection(id);
    if(galHtml){
      if(/<\/figure>/.test(html))html=html.replace(/<\/figure>/,`</figure>${galHtml}`);
      else html=html.replace(/(<header>)/,`${galHtml}$1`);
    }
    const guideHtml=renderGuideSection(gd);
    if(guideHtml){
      const k=html.indexOf("</section>",html.indexOf("aoAtlasPlaceSummary"));
      if(k>=0)html=html.slice(0,k+10)+guideHtml+html.slice(k+10);
      else{const last=html.lastIndexOf("</section>");html=last>=0?html.slice(0,last)+guideHtml+html.slice(last):html+guideHtml}
    }
    if(pin&&Number.isFinite(pin.lat)&&Number.isFinite(pin.lng)){
      const mapRow=`<div class="at-detailacts"><a class="at-mapbtn full" href="${esc(osmUrl(pin.lat,pin.lng))}" target="_blank" rel="noopener noreferrer">${esc(T("Open in Maps","Ouvrir dans Cartes"))} · ${pin.lat.toFixed(4)}°, ${pin.lng.toFixed(4)}° ↗</a></div>`;
      const gIdx=html.indexOf('<p class="aoAtlasGeoSource">');
      html=gIdx>=0?html.slice(0,gIdx)+mapRow+html.slice(gIdx):html+mapRow;
    }
  }

  if(pin?.x||pin?.ap){const x=pin.x||{};const door=`<section class="at-xd"><h3 class="ao-eyb">${T("CONNECTED","LIENS")}</h3>
    ${pin.ap?`<p class="at-xap">${esc(pin.ap.t)} · <small>${esc(T("recognition as recorded by the source:","reconnaissance selon la source :"))} ${esc(String(pin.ap.rec||"").replace(/_/g," ").toLowerCase())}</small>${pin.ap.u?` · <a href="${esc(pin.ap.u)}" target="_blank" rel="noopener noreferrer">${T("source","source")} ↗</a>`:""}</p>`:""}
    ${(x.s||[]).length?`<p class="at-xs">${T("Documented associated saints","Saints associés, attestés")}: ${x.s.map(esc).join(" · ")}</p>`:""}
    ${feastRows(x.s||[])}
    ${(x.n||[]).map(n=>`<button type="button" class="at-xdb" data-xnov="${esc(n.id)}"><b>${esc(T(n.en,n.fr))}</b><small>${T("Prayer Book · related by dedication","Livre de prières · lié par la dédicace")}</small></button>${n.d?`<button type="button" class="at-xdb" data-xday="${esc(n.d)}"><b>${T("Feast in the Calendar","Fête au calendrier")}</b><small>${esc(new Date(n.d+"T12:00:00Z").toLocaleDateString(S.lang==="fr"?"fr-FR":"en-GB",{day:"numeric",month:"long",timeZone:"UTC"}))}</small></button>`:""}`).join("")}</section>`;
    const k=html.lastIndexOf("</section>");html=k>=0?html.slice(0,k)+door+html.slice(k):html+door}
  {const linkedVenues=LINKS.placeToVenues?.[id]||[];
   if(linkedVenues.length){
     const vBlock=`<section class="at-xd"><h3 class="ao-eyb">${esc(T("TRADITIONAL MASS HERE","MESSE TRADITIONNELLE ICI"))}</h3>${linkedVenues.map(lv=>`<button type="button" class="at-xdb" data-xvenue="${esc(lv.id)}"><b>${esc(T("Traditional Mass celebrated here ›","Messe traditionnelle célébrée ici ›"))}</b><small>${esc(lv.title)}${lv.inst?" · "+esc(lv.inst):""}</small></button>`).join("")}</section>`;
     const k=html.lastIndexOf("</section>");html=k>=0?html.slice(0,k)+vBlock+html.slice(k):html+vBlock;
   }}
  {const rels=LINKS.relatedPlaces?.[id]||[];
   if(rels.length){
     const rBlock=`<section class="at-xd"><h3 class="ao-eyb">${esc(T("RELATED SANCTUARY","SANCTUAIRE ASSOCIÉ"))}</h3>${rels.map(rl=>`<button type="button" class="at-xdb" data-place="${esc(rl.id)}"><b>${esc(rl.n)} ›</b><small>${esc(fr?rl.fr:rl.en)}</small></button>`).join("")}</section>`;
     const k=html.lastIndexOf("</section>");html=k>=0?html.slice(0,k)+rBlock+html.slice(k):html+rBlock;
   }}
  {const near=nearby(id);if(near){const k=html.lastIndexOf("</section>");html=k>=0?html.slice(0,k)+near+html.slice(k):html+near}}
  if(cmHas){const cm=`<section class="at-xd"><h3 class="ao-eyb">${T("CHAPEL COMMUNITY","COMMUNAUTÉ DE LA CHAPELLE")}</h3><button type="button" class="at-xdb" data-xcomm="${esc(id)}"><b>${T("Chapel community ›","Communauté de la chapelle ›")}</b><small>${T("Notices, gatherings and shared prayer","Annonces, rencontres et prière commune")}</small></button></section>`;const k=html.lastIndexOf("</section>");html=k>=0?html.slice(0,k)+cm+html.slice(k):html+cm}

  showSheet(state,html);
  if(state==="preview"&&pin)focusPin(pin.lng,pin.lat);
  refreshMarkers();
}

function openRoute(rid){
  const r=WORLD.routes.find(x=>x.id===rid);if(!r)return;S.sel="route|"+r.id;
  const dest=pinById.get(r.dest),fr=S.lang==="fr";
  const destMedia=r.dest?MEDIA.places.get(r.dest):null;
  const pts=[...new Set([r.dest,...r.stages.map(s=>s.place)].filter(Boolean))].map(pid=>pinById.get(pid)).filter(Boolean);
  if(MAP&&pts.length>=2){
    let w=180,e=-180,so=90,n=-90;
    for(const p of pts){w=Math.min(w,p.lng);e=Math.max(e,p.lng);so=Math.min(so,p.lat);n=Math.max(n,p.lat)}
    const px=Math.max(0.18,(e-w)*0.18),py=Math.max(0.18,(n-so)*0.18);
    MAP.fitBounds([[w-px,so-py],[e+px,n+py]],44);
  }else if(MAP&&pts.length===1){
    focusPin(pts[0].lng,pts[0].lat,8);
  }
  const heroFig=destMedia
    ?`<figure class="aoHeritagePlaceThumb at-rtfig" data-vzoom="1" data-zsrc="${esc(destMedia.src||destMedia.asset_path)}" data-ztitle="${esc(dest?.n||r.name)}" data-zcr="${esc(destMedia.credit||"")}" data-zli="${esc(destMedia.license||"")}" data-zsu="${esc(destMedia.source_url||"")}"><img loading="eager" decoding="async" src="${esc(destMedia.src||destMedia.asset_path)}" alt="${esc((fr?destMedia.alt_fr||destMedia.alt_en:destMedia.alt_en)||dest?.n||"")}"><figcaption>${esc(destMedia.credit)} · ${esc(destMedia.license)}</figcaption></figure>`
    :"";
  let prevPin=null,hasKm=false;
  const stagesHtml=r.stages.map(s=>{
    const sp=s.place?pinById.get(s.place):null;
    let kmTxt="";
    if(sp&&prevPin){
      const d=dist(prevPin,sp);
      if(Number.isFinite(d)&&d>=0.5){kmTxt=`~${d<10?d.toFixed(1):Math.round(d)} km`;hasKm=true}
    }
    if(sp)prevPin=sp;
    const inner=`<b>${s.n}</b><span class="at-stgt">${esc(fr?s.fr:s.en)}${kmTxt?`<small class="at-skm">${esc(kmTxt)}</small>`:""}</span>`;
    return `<li>${s.place?`<button type="button" data-place="${esc(s.place)}">${inner}<i>›</i></button>`:`<div>${inner}</div>`}</li>`;
  }).join("");
  showSheet("preview route",`<section class="at-rt"><div class="aoHeritageCardHeading"><div class="aoHeritageCardIdentity"><span class="aoHeritageCardKicker">${esc(T("Pilgrimage route","Chemin de pèlerinage"))} · ${esc(r.type)}</span><h2 class="aoHeritageCardTitle">${esc(fr&&r.name_fr?r.name_fr:r.name)}</h2></div><button type="button" class="aoHeritageCardClose" data-close aria-label="${esc(T("Close","Fermer"))}">×</button></div>
   ${heroFig}
   <p class="at-rtnote">${esc(hasKm?T("Named stages from the organiser’s source. Straight-line distances between mapped stages are approximate; no path is drawn because route geometry is not certified.","Étapes nommées d’après la source de l’organisateur. Les distances à vol d’oiseau entre étapes sont approximatives ; aucun tracé n’est dessiné."):T("Named stages from the organiser’s source. No path is drawn: the route’s geometry is not certified.","Étapes nommées d’après la source de l’organisateur. Aucun tracé n’est dessiné : la géométrie du chemin n’est pas certifiée."))}</p>
   ${r.origin?`<p class="at-rtfrom">${esc(T("From","Départ"))} · ${esc(r.origin)}</p>`:""}
   ${r.stages.length?`<ol class="at-stages">${stagesHtml}</ol>`:`<p class="at-rtnote">${esc(T("Stages are not yet transcribed for this route.","Les étapes de ce chemin ne sont pas encore transcrites."))}</p>`}
   ${dest?`<button type="button" class="at-rtdest" data-place="${esc(dest.id)}">${esc(T("Destination","Destination"))} · ${esc(dest.n)} ›</button>`:""}
   ${r.source?`<p class="at-rtsrc"><a href="${esc(r.source)}" target="_blank" rel="noopener noreferrer">${esc(T("Organiser’s source","Source de l’organisateur"))}${r.edition?" · "+esc(r.edition):""} ↗</a></p>`:""}
   ${r["note_"+S.lang]?`<p class="at-rtnote">${esc(r["note_"+S.lang])}</p>`:""}</section>`);
  refreshMarkers();
}

async function openVenue(id){
  const v=VENUES?.find(x=>x.id===id);if(!v)return;S.sel=id;const i=S.lang==="fr"?1:0,fr=S.lang==="fr";
  const [ID,cmMap]=await Promise.all([IDENT,communityVenues()]);
  if(S.sel!==id)return;
  // Read MEDIA.venues AFTER awaits so crosswalked records from live-atlas-bridge.js are always visible
  const reg=venueMediaOf(v);
  // Approved MEDIA.venues records always render directly from src (no 26-item venue-thumbs limit); only legacy v.ph respects lane holds.
  const ph=reg
    ?{p:reg.src||reg.asset_path,w:reg.w||reg.width,h:reg.h||reg.height,cr:reg.credit,li:reg.license,lu:reg.license_url,su:reg.source_url,aen:reg.alt_en,afr:reg.alt_fr}
    :(v.lane!=="NEUTRAL"&&v.lane!=="EMBLEM_OR_NEUTRAL"?v.ph:null);
  const useVthumb=!reg&&ph&&ph.p.startsWith("assets/approved/directory-media/");
  const vis=ph
    ?`<figure class="aoExplorePlaceMedia at-vph" data-vzoom="1" data-zsrc="${esc(ph.p)}" data-ztitle="${esc(v.t)}" data-zcr="${esc(ph.cr||"")}" data-zli="${esc(ph.li||"")}" data-zsu="${esc(ph.su||"")}"><img ${useVthumb?`data-vthumb="${esc(ph.p)}" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="`:`src="${esc(ph.p)}"`} width="${ph.w||""}" height="${ph.h||""}" alt="${esc(fr?ph.afr||ph.aen||"":ph.aen||"")}"><figcaption>${esc(ph.cr)}${ph.su?` · <a href="${esc(ph.su)}" target="_blank" rel="noopener noreferrer">${T("Original source","Source originale")}</a>`:""}${ph.li?` · ${ph.lu?`<a href="${esc(ph.lu)}" target="_blank" rel="noopener noreferrer">${esc(ph.li)}</a>`:esc(ph.li)}`:""}</figcaption></figure>`
    :`<div class="at-vid" data-lane="${esc(v.lane||"")}">${ID[S.lang][v.id2[i]]||""}</div>`;
  const times=v.wk||v.dp,badge=times?["pub",T("SOURCE-PUBLISHED TIMES · NOT VERIFIED BY US","HORAIRES PUBLIÉS PAR LA SOURCE · NON VÉRIFIÉS PAR NOUS")]:v.ct?["ct",T("SITE CONTACT ONLY · NO TIMES","CONTACT DU LIEU SEULEMENT · SANS HORAIRES")]:["nv",T("MASS TIMES NOT VERIFIED","HORAIRES NON VÉRIFIÉS")];
  const chip=INST.find(x=>x[0]===v.ch);
  const cmVenue=cmMap.get(v.id.replace(/^tlm:r49:/,""))||null;
  const ev=[];
  if(v.wk)ev.push(`<div class="at-ev"><h4>${T("Weekly programme as published","Programme hebdomadaire tel que publié")}</h4><ul>${v.wk.e.map(x=>`<li><b>${esc(x.t||"")}</b> ${esc(fr?x.fr:x.en)}${(fr?x.xfr:x.xen)?` <small>${esc(fr?x.xfr:x.xen)}</small>`:""}</li>`).join("")}</ul>
    <p>${esc(v.wk.pub||"")} · ${T("checked","consulté le")} ${esc(v.wk.on||"")} · <a href="${esc(v.wk.url)}" target="_blank" rel="noopener noreferrer">${T("source","source")} ↗</a></p></div>`);
  if(v.dp){const up=v.dp.ev.filter(x=>x.d>=new Date().toISOString().slice(0,10)).slice(0,4);ev.push(`<div class="at-ev"><h4>${T("Dated programme as published","Programme daté tel que publié")}</h4>${up.length?`<ul>${up.map(x=>`<li><b>${esc(x.d)}${x.t?" · "+esc(x.t):""}</b> ${esc((fr?x.fr:x.en)||"")}</li>`).join("")}</ul>`:`<p>${T("No upcoming date in the published programme.","Aucune date à venir dans le programme publié.")}</p>`}
    <p>${esc(v.dp.pub||"")} · ${esc(v.dp.ed||"")}${v.dp.tz?" · "+esc(v.dp.tz):""} · <a href="${esc(v.dp.url)}" target="_blank" rel="noopener noreferrer">${T("bulletin","bulletin")} ↗</a></p></div>`)}
  if(v.ce)ev.push(`<div class="at-ev"><h4>${esc(fr?v.ce.fr:v.ce.en)}</h4><p>${esc(fr?v.ce.dfr:v.ce.den)}</p><p>${T("reviewed","revu le")} ${esc(v.ce.on)} · <a href="${esc(v.ce.url)}" target="_blank" rel="noopener noreferrer">${T("source","source")} ↗</a></p></div>`);
  if(v.ct)ev.push(`<div class="at-ev"><h4>${T("Published contact","Contact publié")}</h4>${v.ct.ph?`<p><a class="at-tel" href="tel:${esc(v.ct.ph.replace(/[^+\d]/g,""))}">${esc(v.ct.ph)}</a></p>`:""}<p>${esc(fr?v.ct.fr:v.ct.en)}</p><p>${T("reviewed","revu le")} ${esc(v.ct.on)} · <a href="${esc(v.ct.url)}" target="_blank" rel="noopener noreferrer">${T("source","source")} ↗</a></p></div>`);
  const linkedPlaceId=LINKS.venueToPlace?.[v.id]||null;
  const linkedPlace=linkedPlaceId?pinById.get(linkedPlaceId):null;
  showSheet("preview venue",`<section class="at-vn"><div class="aoHeritageCardHeading"><div class="aoHeritageCardIdentity"><span class="aoHeritageCardKicker">${esc(chip?(Array.isArray(chip[1])?T(...chip[1]):chip[1]):v.c)} · ${esc(T("source-reported","selon la source"))}</span><h2 class="aoHeritageCardTitle">${esc(v.t)}</h2><span class="aoHeritageCardLocation">${esc(v.loc)}</span></div><button type="button" class="aoHeritageCardClose" data-close aria-label="${esc(T("Close","Fermer"))}">×</button></div>
   ${vis}
   <p class="at-badge ${badge[0]}">${badge[1]}</p>
   ${v.rite[i]?`<p class="at-vrite">${esc(v.rite[i])}</p>`:""}
   ${ev.join("")}
   ${!times?`<p class="at-sched"><span class="bd">${esc(v.sched[i]||T("Mass times not verified","Horaires non vérifiés"))}</span></p>`:""}
   ${linkedPlace?`<section class="at-xd"><h3 class="ao-eyb">${esc(T("SACRED ATLAS PLACE","LIEU DE L’ATLAS SACRÉ"))}</h3><button type="button" class="at-xdb" data-place="${esc(linkedPlace.id)}"><b>${esc(T("Sacred Place & Guide ›","Lieu sacré & notice ›"))}</b><small>${esc(linkedPlace.n)}</small></button></section>`:""}
   ${Number.isFinite(v.lat)&&Number.isFinite(v.lng)?`<div class="at-detailacts"><a class="at-mapbtn full" href="${esc(osmUrl(v.lat,v.lng))}" target="_blank" rel="noopener noreferrer">${esc(T("Open in Maps","Ouvrir dans Cartes"))} · ${v.lat.toFixed(4)}°, ${v.lng.toFixed(4)}° ↗</a></div>`:""}
   ${cmVenue?`<section class="at-xd"><h3 class="ao-eyb">${T("CHAPEL COMMUNITY","COMMUNAUTÉ DE LA CHAPELLE")}</h3><button type="button" class="at-xdb" data-xcomm="${esc(cmVenue)}"><b>${T("Chapel community ›","Communauté de la chapelle ›")}</b><small>${T("Notices, gatherings and shared prayer","Annonces, rencontres et prière commune")}</small></button></section>`:""}
   ${v._d!=null&&S.near?`<p class="at-vd">${esc(T("About","Environ"))} ${v._d<10?v._d.toFixed(1):Math.round(v._d)} km ${esc(S.near.manual?T("from","de")+" "+S.near.manual:T("from you (as the crow flies)","de vous (à vol d’oiseau)"))}</p>`:""}
   <p class="at-vnote">${esc(v.approx?T("Approximate pin from the source or a geocoder: not the entrance.","Repère approximatif (source ou géocodeur) : pas l’entrée."):T("Pin at the listed site.","Repère au lieu indiqué."))}</p>
   <p class="at-vnote">${disc()}</p>
   <section class="at-src"><h3 class="ao-eyb">${T("SOURCES","SOURCES")}</h3>${v.src.map(u=>`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(u.replace(/^https?:\/\/(www\.)?/,"").slice(0,60))}</a>`).join("")}</section></section>`);
  vthumbs(sheet);focusPin(v.lng,v.lat);refreshMarkers();
}
let VT=null;async function vthumbs(el){const ims=el.querySelectorAll("img[data-vthumb]");if(!ims.length)return;VT=VT||fetch("src/find/venue-thumbs.json").then(r=>r.json());const c=await VT;
  for(const im of ims){const d=c[im.dataset.vthumb];if(d){im.src=d;const f=im.closest("figure");if(f){f.dataset.zsrc=d;delete f.dataset.fit;frame(f)}}}}
function openMarker(id){if(S.lens==="mass")return openVenue(id);if(S.lens==="routes"){const [,rid]=id.split("|");return openRoute(rid)}return openPlace(id)}
function openCluster(ids){
  S.state="list";const rows=ids.slice(0,60).map(id=>S.lens==="mass"?VENUES.find(v=>v.id===id):S.lens==="routes"?WORLD.routes.find(r=>r.id===id.split("|")[1]):pinById.get(id)).filter(Boolean);
  const seen=new Set();
  showSheet("list",`<section class="at-cl"><div class="aoHeritageCardHeading"><div class="aoHeritageCardIdentity"><span class="aoHeritageCardKicker">${esc(T(ids.length+" here",ids.length+" ici"))}</span></div><button type="button" class="aoHeritageCardClose" data-close aria-label="${esc(T("Close","Fermer"))}">×</button></div>
   ${rows.filter(r=>!seen.has(r.id)&&seen.add(r.id)).map(r=>{
     const hasPh=S.lens==="mass"?venueHasPhoto(r):S.lens==="routes"?false:placeHasPhoto(r.id);
     const cls=S.lens==="mass"?"lg m"+(hasPh?" ph":""):S.lens==="routes"?"lg r":"lg"+(hasPh?" ph":"");
     return `<button type="button" class="at-clrow" data-open="${esc(S.lens==="routes"?"route|"+r.id+"|x":r.id)}"><i class="${cls}"></i><span>${esc(r.n||r.t||r.name)}</span><span aria-hidden="true">›</span></button>`;
   }).join("")}</section>`);
}

/* ======================= All 4 Lens Panels & Unified List View ======================= */
const INST=[["DIOCESAN",["Diocesan / Parish","Diocésain / paroisse"]],["FSSP","FSSP"],["ICKSP","ICKSP"],["IBP","IBP"],["SSPX","SSPX"],["RELIGIOUS",["Monastic / Religious","Monastique / religieux"]],["OTHER",["Other / Unclassified hold","Autre / en attente de classement"]]];
const regionSel=()=>`<label class="at-region"><span class="sr">${T("Region","Région")}</span><select id="region" aria-label="${esc(T("Jump to a region","Aller à une région"))}">${S.country?`<option value="CC:${esc(S.country)}" selected>${esc(S.country)}</option>`:""}${REGIONS.map(([k,l])=>`<option value="${k}" ${!S.country&&(S.region||"WORLD")===k?"selected":""}>${esc(T(...l))}</option>`).join("")}</select></label>`;

const hasActiveFilters=()=>Boolean(
  (S.lens==="mass"?(S.q||S.inst.size||S.withTimes||S.withPhoto):S.lens==="routes"?S.rq:(S.pq||S.cat||S.kind||S.withGuide||S.withPhoto))
  ||S.near||S.country||(S.region&&S.region!=="WORLD")
);
const searchInput=(id,val,ph,al)=>`<div class="at-sbox"><input id="${id}" type="search" value="${esc(val)}" placeholder="${esc(ph)}" aria-label="${esc(al)}">${val?`<button type="button" class="at-clr" data-clr="${id}" aria-label="${esc(T("Clear search","Effacer la recherche"))}">×</button>`:""}</div>`;

function drawPanel(){
  const fltBtn=`<button type="button" class="at-flt${S.filtersOpen?" on":""}" data-flt aria-expanded="${!!S.filtersOpen}">${T("Filters","Filtres")} ${S.filtersOpen?"▴":"▾"}</button>`;
  const nearBtn=`<button type="button" class="at-near${S.near?" on":""}" data-near aria-pressed="${!!S.near}">${T("Near me","Près de moi")}</button>`;
  const manualForm=S.manual?`<form class="at-manual" id="manual"><label for="mq">${T("Location not shared. Enter a city or country:","Localisation non partagée. Indiquez une ville ou un pays :")}</label><div><input id="mq" type="search" autocomplete="off" placeholder="${esc(T("e.g. Lourdes, Lyon, Ireland","ex. Lourdes, Lyon, Irlande"))}"><button type="submit">${T("Go","Aller")}</button></div></form>`:"";
  const listBtn=`<button type="button" data-list aria-pressed="${S.list}">${S.list?T("Map","Carte"):T("List","Liste")}</button>`;
  const resetBtn=hasActiveFilters()?`<button type="button" class="at-reset" data-reset>${T("Reset","Réinitialiser")}</button>`:"";

  if(S.lens==="places"){
    panel.hidden=false;const n=filteredPlaces().length;
    panel.innerHTML=`<div class="at-search">${searchInput("pq",S.pq||"",T("Shrine, church, saint or town","Sanctuaire, église, saint ou ville"),T("Search sacred places","Rechercher un lieu sacré"))}${nearBtn}${fltBtn}</div>
     ${manualForm}
     ${S.filtersOpen?`<div class="at-row2">${regionSel()}<button type="button" class="at-qchip${S.withGuide?" on":""}" data-qflt="guide" aria-pressed="${S.withGuide}">${T("With Guide","Avec notice")}</button><button type="button" class="at-qchip${S.withPhoto?" on":""}" data-qflt="photo" aria-pressed="${S.withPhoto}">${T("With Photo","Avec photo")}</button></div>
     <div class="at-chips" role="group" aria-label="${T("Kind of place","Type de lieu")}">${CATS.map(([k,l])=>`<button data-cat="${k}" class="${(S.cat||"")===k?"on":""}" aria-pressed="${(S.cat||"")===k}">${esc(T(...l))}</button>`).join("")}</div>`:""}
     <div class="at-count"><span>${n} ${T("places","lieux")}${S.near?" · "+T("nearest first","les plus proches"):""}${S.cat==="S"?" · "+T("relics not certified","reliques non certifiées"):""}</span><div class="at-cacts">${resetBtn}${listBtn}</div></div>`;
    return;
  }
  if(S.lens==="shrines"){
    panel.hidden=false;const n=filteredPlaces().length;
    panel.innerHTML=`<div class="at-search">${searchInput("pq",S.pq||"",T("Sanctuary, dedication or town","Sanctuaire, vocable ou ville"),T("Search shrines","Rechercher un sanctuaire"))}${nearBtn}${fltBtn}</div>
     ${manualForm}
     <div class="at-chips" role="group" aria-label="${T("Kind of shrine","Type de sanctuaire")}"><button data-kind="" class="${!S.kind?"on":""}" aria-pressed="${!S.kind}">${T("All","Tous")}</button>${shrineKinds.map(k=>`<button data-kind="${esc(k)}" class="${S.kind===k?"on":""}" aria-pressed="${S.kind===k}">${esc(KIND_L[k]?T(...KIND_L[k]):k)}</button>`).join("")}</div>
     ${S.filtersOpen?`<div class="at-row2">${regionSel()}<button type="button" class="at-qchip${S.withPhoto?" on":""}" data-qflt="photo" aria-pressed="${S.withPhoto}">${T("With Photo","Avec photo")}</button></div>`:""}
     <div class="at-count"><span>${n} ${T("shrines","sanctuaires")}${S.near?" · "+T("nearest first","les plus proches"):""}</span><div class="at-cacts">${resetBtn}${listBtn}</div></div>`;
    return;
  }
  if(S.lens==="routes"){
    panel.hidden=false;const n=filteredRoutes().length;
    panel.innerHTML=`<div class="at-search">${searchInput("rq",S.rq||"",T("Pilgrimage route or sanctuary","Chemin de pèlerinage ou sanctuaire"),T("Search pilgrimage routes","Rechercher un chemin de pèlerinage"))}</div>
     <div class="at-count"><span>${n} ${T(n===1?"route":"routes",n===1?"chemin":"chemins")}</span><div class="at-cacts">${resetBtn}${listBtn}</div></div>`;
    return;
  }
  panel.hidden=false;const n=filteredVenues().length;
  panel.innerHTML=`<div class="at-search">${searchInput("q",S.q,T("Church, town or country","Église, ville ou pays"),T("Search Traditional Mass venues","Rechercher un lieu de messe traditionnelle"))}${nearBtn}${fltBtn}</div>
   ${manualForm}
   ${S.filtersOpen?`<div class="at-row2">${regionSel()}<button type="button" class="at-qchip${S.withTimes?" on":""}" data-qflt="times" aria-pressed="${S.withTimes}">${T("With Mass Times","Avec horaires")}</button><button type="button" class="at-qchip${S.withPhoto?" on":""}" data-qflt="photo" aria-pressed="${S.withPhoto}">${T("With Photo","Avec photo")}</button></div>
   <div class="at-chips" role="group" aria-label="${T("Source-reported institute","Institut selon la source")}">${INST.map(([k,l])=>`<button data-inst="${k}" class="${S.inst.has(k)?"on":""}" aria-pressed="${S.inst.has(k)}">${esc(Array.isArray(l)?T(...l):l)}</button>`).join("")}</div>`:""}
   <div class="at-count"><span>${n.toLocaleString(S.lang==="fr"?"fr-FR":"en-GB")} ${T("venues","lieux")}${S.near?" · "+T("nearest first","les plus proches d’abord"):""}</span><div class="at-cacts">${resetBtn}${listBtn}</div></div>`;
}

function drawList(){
  const list=$("#vlist");if(!S.list){list.hidden=true;return}
  list.hidden=false;
  list.style.top=(panel.offsetTop+panel.offsetHeight+6)+"px";

  const thumbBox=(src,cls,alt)=>`<span class="at-th${src?"":" empty"}">${src?`<img loading="lazy" decoding="async" src="${esc(src)}" alt="${esc(alt)}">`:`<i class="${cls}"></i>`}</span>`;

  if(S.lens==="mass"){
    const all=filteredVenues(),v=all.slice(0,100),i=S.lang==="fr"?1:0;
    list.innerHTML=`<p class="at-vnote">${disc()}</p>`+v.map(x=>{
      const reg=venueMediaOf(x),hasPh=venueHasPhoto(x),src=reg?(reg.src||reg.asset_path):null;
      return `<button class="at-vrow has-th" data-venue="${esc(x.id)}">${thumbBox(src,"lg m"+(hasPh?" ph":""),x.t)}<span class="at-vrbody"><span class="at-vc"><i class="lg m${hasPh?" ph":""}"></i> ${esc(x.c)}${x.wk||x.dp?" · "+esc(T("Times","Horaires")):""}</span><b>${esc(x.t)}</b><small>${esc(x.loc)}${x._d!=null&&S.near?" · "+(x._d<10?x._d.toFixed(1):Math.round(x._d))+" km":""}</small><em>${esc(x.sched[i]||"")}</em></span></button>`;
    }).join("")+(all.length>100?`<p class="at-vnote">${esc(T("Showing the first 100. Narrow the search or use the map.","Les 100 premiers sont affichés. Affinez la recherche ou utilisez la carte."))}</p>`:"");
    return;
  }
  if(S.lens==="routes"){
    const rs=filteredRoutes();
    list.innerHTML=`<p class="at-vnote">${esc(T("Named pilgrimage stages from organiser sources. No uncertified path geometry is drawn.","Étapes nommées d’après les sources des organisateurs. Aucun tracé non certifié n’est dessiné."))}</p>`+rs.map(r=>{
      const dest=pinById.get(r.dest),dm=r.dest?MEDIA.places.get(r.dest):null,src=dm?(dm.src||dm.asset_path):null;
      return `<button class="at-vrow has-th" data-open="route|${esc(r.id)}|x">${thumbBox(src,"lg r",dest?.n||r.name)}<span class="at-vrbody"><span class="at-vc"><i class="lg r"></i> ${esc(r.type)} · ${r.stages.length?r.stages.length+" "+esc(T("stages","étapes")):esc(T("destination only","destination"))}</span><b>${esc(S.lang==="fr"&&r.name_fr?r.name_fr:r.name)}</b><small>${esc([r.origin,dest?.n].filter(Boolean).join(" → "))}</small></span></button>`;
    }).join("");
    return;
  }
  // Places or Shrines list
  const guides=GUIDES[S.lang]||{};
  const all=filteredPlaces();
  const sorted=S.near?all:all.slice().sort((a,b)=>{
    const ga=guides[a.id]?1:0,gb=guides[b.id]?1:0;
    if(ga!==gb)return gb-ga;
    const pa=placeHasPhoto(a.id)?1:0,pb=placeHasPhoto(b.id)?1:0;
    if(pa!==pb)return pb-pa;
    return String(a.n).localeCompare(String(b.n),S.lang);
  });
  const rows=sorted.slice(0,120);
  list.innerHTML=rows.map(p=>{
    const pm=MEDIA.places.get(p.id),hasPh=placeHasPhoto(p.id),src=pm?(pm.src||pm.asset_path):null;
    const gd=guides[p.id],gal=MEDIA.galleries.get(p.id),shrs=shrinePlaces.get(p.id);
    const meta=[p.city,p.cc].filter(Boolean).join(" · ")+(p._d!=null&&S.near?" · "+(p._d<10?p._d.toFixed(1):Math.round(p._d))+" km":"");
    const tags=[];
    if(gd)tags.push(gd.pub?T("Monograph","Monographie"):T("Historical guide","Notice historique"));
    if(gal?.length)tags.push((gal.length+(hasPh?1:0))+" "+T("photos","photos"));
    else if(hasPh)tags.push(T("Photo","Photo"));
    if(shrs?.length&&shrs[0].ded)tags.push(shrs[0].ded);
    return `<button class="at-vrow has-th" data-pitem="${esc(p.id)}">${thumbBox(src,"lg"+(hasPh?" ph":""),p.n)}<span class="at-vrbody"><span class="at-vc"><i class="lg${hasPh?" ph":""}"></i> ${esc(meta)}</span><b>${esc(p.n)}</b>${tags.length?`<em>${esc(tags.join(" · "))}</em>`:""}</span></button>`;
  }).join("")+(all.length>120?`<p class="at-vnote">${esc(T(`Showing 120 of ${all.length}. Search or filter by region to narrow.`,`120 sur ${all.length} affichés. Recherchez ou filtrez par région.`))}</p>`:"");
}

async function setLens(l){
  S.lens=l;S.sel=null;sheet.hidden=true;root.dataset.lens=l;
  if(l==="mass")await loadVenues();
  else await loadGuides();
  render();if(S.region!=="WORLD"||S.country)fitRegion();
}

/* ======================= chrome & events ======================= */
function render(){
  document.documentElement.lang=S.lang;$("#ttl").textContent=T("Sacred Atlas","Atlas sacré");
  document.querySelectorAll(".at-lang button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.l===S.lang)));
  const L={places:["Places","Lieux"],shrines:["Shrines","Sanctuaires"],routes:["Routes","Chemins"],mass:["Mass","Messe"]};
  $("#lens").innerHTML=LENSES.map(k=>`<button data-v="${k}" role="tab" aria-selected="${S.lens===k}" class="${S.lens===k?"on":""}">${esc(T(...L[k]))}</button>`).join("");
  $("#legend").innerHTML=S.lens==="places"||S.lens==="shrines"?`<span><i class="lg ph"></i>${T("Approved photograph","Photographie approuvée")}</span><span><i class="lg"></i>${T("No approved photograph","Sans photographie approuvée")}</span><span><i class="lg ind"></i>${T("Indicative pin","Repère indicatif")}</span>`:S.lens==="mass"?`<span><i class="lg m ph"></i>${T("Approved photograph","Photographie approuvée")}</span><span><i class="lg m"></i>${T("Listed site","Lieu indiqué")}</span><span><i class="lg m ind"></i>${T("Approximate pin","Repère approximatif")}</span>`:"";
  if(!$("#attr").textContent||$("#attr").textContent.startsWith("Land")||$("#attr").textContent.startsWith("Terres")){
    $("#attr").textContent=T("Land: Natural Earth · pins: repo sources on each card","Terres : Natural Earth · repères : sources du dépôt sur chaque fiche");
  }
  root.dataset.lens=S.lens;drawPanel();drawList();refreshMarkers();placeLegend();
}
function placeLegend(){const lg=$("#legend");if(!lg)return;lg.hidden=(S.lens==="places"||S.lens==="shrines"||S.lens==="mass")&&!S.filtersOpen;if(S.lens==="mass"||S.lens==="shrines"){lg.style.top="";return}const b=panel.hidden?$("#lens"):panel;lg.style.top=(b.offsetTop+b.offsetHeight+8)+"px"}

root.addEventListener("change",e=>{if(e.target.id==="region"){const v=e.target.value;if(v.startsWith("CC:"))return;S.region=v;S.country=null;S.sel=null;sheet.hidden=true;drawPanel();drawList();refreshMarkers();fitRegion()}});
root.addEventListener("submit",e=>{if(e.target.id!=="manual")return;e.preventDefault();const q=norm($("#mq").value.trim());if(!q)return;
  const pool=S.lens==="mass"&&VENUES?VENUES.filter(v=>norm(v.loc+" "+v.t+" "+v.q).includes(q)):WORLD.pins.filter(p=>norm(p.n+" "+(p.city||"")+" "+(p.cc||"")).includes(q));
  if(!pool.length){toast(T("No matching place found.","Aucun lieu correspondant trouvé."));return}
  const c={lat:pool.reduce((a,v)=>a+v.lat,0)/pool.length,lng:pool.reduce((a,v)=>a+v.lng,0)/pool.length};
  S.near={...c,manual:$("#mq").value.trim()};S.manual=false;S.list=true;MAP.setView({lng:c.lng,lat:c.lat,zoom:7});drawPanel();drawList();refreshMarkers()});
root.addEventListener("input",e=>{
  if(e.target.id==="pq"){S.pq=e.target.value;clearTimeout(root._t);root._t=setTimeout(()=>{const pos=e.target.selectionStart;drawPanel();drawList();refreshMarkers();const q=$("#pq");if(q){q.focus();q.setSelectionRange(pos,pos)}},180);return}
  if(e.target.id==="rq"){S.rq=e.target.value;clearTimeout(root._t);root._t=setTimeout(()=>{const pos=e.target.selectionStart;drawPanel();drawList();refreshMarkers();const q=$("#rq");if(q){q.focus();q.setSelectionRange(pos,pos)}},180);return}
  if(e.target.id==="q"){S.q=e.target.value;clearTimeout(root._t);root._t=setTimeout(()=>{const pos=e.target.selectionStart;drawPanel();drawList();refreshMarkers();const q=$("#q");if(q){q.focus();q.setSelectionRange(pos,pos)}},180)}
});
addEventListener("keydown",e=>{
  if(!S.lb)return;
  if(e.key==="Escape"){e.preventDefault();closeLightbox()}
  else if(e.key==="ArrowLeft"&&S.lb.items.length>1){S.lb.idx=(S.lb.idx-1+S.lb.items.length)%S.lb.items.length;renderLightbox()}
  else if(e.key==="ArrowRight"&&S.lb.items.length>1){S.lb.idx=(S.lb.idx+1)%S.lb.items.length;renderLightbox()}
});
root.addEventListener("click",async e=>{
  if(stylePop&&!stylePop.hidden&&!e.target.closest(".at-stylewrap"))closeStylePop();
  if(e.target===lbEl){closeLightbox();return}
  const lbBtn=e.target.closest("[data-lbclose],[data-lbnav]");
  if(lbBtn){
    if(lbBtn.dataset.lbclose!==undefined){closeLightbox();return}
    if(S.lb){const d=+lbBtn.dataset.lbnav;S.lb.idx=(S.lb.idx+d+S.lb.items.length)%S.lb.items.length;renderLightbox()}
    return;
  }
  if(!e.target.closest("a")){
    const pz=e.target.closest("[data-pzoom]");
    if(pz&&S.sel&&pinById.has(S.sel)){
      const list=placePhotosList(S.sel);
      if(list.length){openLightbox(list,+pz.dataset.pzoom||0);return}
    }
    const vz=e.target.closest("[data-vzoom]");
    if(vz&&vz.dataset.zsrc){
      openLightbox([{src:vz.dataset.zsrc,title:vz.dataset.ztitle||"",credit:vz.dataset.zcr||"",license:vz.dataset.zli||"",source_url:vz.dataset.zsu||""}],0);
      return;
    }
  }
  const t=e.target.closest("button,[data-find-close-place]");if(!t)return;
  if(t.id==="back"){if(stylePop&&!stylePop.hidden){closeStylePop();return}if(S.lb){closeLightbox();return}if(!sheet.hidden){if(S.state==="detail"&&S.sel&&pinById.has(S.sel)){openPlace(S.sel,"preview");return}closeSheet();return}if(S.list){S.list=false;render();return}window.AO?AO.back():history.back();return}
  if(t.id==="styleBtn"){if(stylePop){const open=stylePop.hidden;stylePop.hidden=!open;styleBtn.setAttribute("aria-expanded",String(open));if(open)renderStyleMenu()}return}
  if(t.dataset.mapstyle){if(MAP?.setMapStyle)MAP.setMapStyle(t.dataset.mapstyle);renderStyleMenu();closeStylePop();return}
  if(t.dataset.l){S.lang=t.dataset.l;await loadGuides();render();renderStyleMenu();if(S.sel){if(pinById.has(S.sel))openPlace(S.sel,S.state);else openMarker(S.sel)}return}
  if(t.dataset.v){await setLens(t.dataset.v);return}
  if(t.dataset.z){const v=MAP.getView();MAP.setView({zoom:v.zoom+(+t.dataset.z)});return}
  if(t.dataset.cat!==undefined){S.cat=t.dataset.cat||null;S.sel=null;sheet.hidden=true;drawPanel();drawList();refreshMarkers();placeLegend();return}
  if(t.dataset.flt!==undefined){S.filtersOpen=!S.filtersOpen;drawPanel();drawList();placeLegend();return}
  if(t.dataset.qflt){const k=t.dataset.qflt;if(k==="guide")S.withGuide=!S.withGuide;else if(k==="photo")S.withPhoto=!S.withPhoto;else if(k==="times")S.withTimes=!S.withTimes;S.sel=null;sheet.hidden=true;drawPanel();drawList();refreshMarkers();return}
  if(t.dataset.clr!==undefined){const id=t.dataset.clr;if(id==="pq")S.pq="";else if(id==="q")S.q="";else if(id==="rq")S.rq="";drawPanel();drawList();refreshMarkers();$("#"+id)?.focus();return}
  if(t.dataset.reset!==undefined){S.pq="";S.q="";S.rq="";S.cat=null;S.kind=null;S.inst.clear();S.withGuide=false;S.withPhoto=false;S.withTimes=false;S.near=null;S.country=null;S.region="WORLD";S.sel=null;sheet.hidden=true;drawPanel();drawList();refreshMarkers();fitRegion();placeLegend();return}
  if(t.dataset.xvenue){await loadVenues();const v=VENUES.find(x=>x.id===t.dataset.xvenue);if(v){S.lens="mass";S.list=false;render();focusPin(v.lng,v.lat,11);openVenue(v.id)}return}
  if(t.dataset.xnov){window.AO?AO.go("novena",{open:"item:novena:"+t.dataset.xnov}):toast(t.dataset.xnov);return}
  if(t.dataset.xcomm){window.AO?AO.go("community",{chapel:t.dataset.xcomm,lang:S.lang}):toast(t.dataset.xcomm);return}
  if(t.dataset.xday){window.AO?AO.go("massdoor",{date:t.dataset.xday}):toast(t.dataset.xday);return}
  if(t.dataset.kind!==undefined){S.kind=t.dataset.kind||null;S.sel=null;sheet.hidden=true;drawPanel();drawList();refreshMarkers();return}
  if(t.dataset.inst){S.inst.has(t.dataset.inst)?S.inst.delete(t.dataset.inst):S.inst.add(t.dataset.inst);drawPanel();drawList();refreshMarkers();return}
  if(t.dataset.list!==undefined){S.list=!S.list;if(S.list)sheet.hidden=true;drawPanel();drawList();return}
  if(t.dataset.near!==undefined){
    if(S.near){S.near=null;drawPanel();drawList();refreshMarkers();return}
    if(!navigator.geolocation){S.manual=true;drawPanel();return}
    navigator.geolocation.getCurrentPosition(p=>{S.near={lat:p.coords.latitude,lng:p.coords.longitude};MAP.setView({lng:S.near.lng,lat:S.near.lat,zoom:8});S.list=true;drawPanel();drawList();refreshMarkers()},
      ()=>{S.manual=true;drawPanel();setTimeout(()=>$("#mq")?.focus(),50)},{timeout:10000,maximumAge:600000});
    return}
  if(t.dataset.venue){const v=VENUES.find(x=>x.id===t.dataset.venue);if(v){S.list=false;drawPanel();drawList();focusPin(v.lng,v.lat,11);openVenue(v.id)}return}
  if(t.dataset.pitem){const p=pinById.get(t.dataset.pitem);if(p){S.list=false;drawPanel();drawList();focusPin(p.lng,p.lat,9);openPlace(p.id,"preview")}return}
  if(t.dataset.routes!==undefined){S.list=!S.list;drawPanel();drawList();return}
  if(t.dataset.open){const id=t.dataset.open;S.list=false;drawPanel();drawList();if(id.startsWith("route|")){openRoute(id.split("|")[1]);return}openMarker(id);return}
  if(t.dataset.place){const p=pinById.get(t.dataset.place);if(!p)return;if(S.lens==="routes"||S.lens==="mass"){S.lens="places";render()}S.list=false;drawPanel();drawList();focusPin(p.lng,p.lat,9);openPlace(p.id,"preview");return}
  if(t.matches("[data-explore-expand-place],[data-explore-sheet-toggle]")){openPlace(S.sel,S.state==="detail"?"preview":"detail");return}
  if(t.matches("[data-explore-collapse-place]")){openPlace(S.sel,"preview");return}
  if(t.matches("[data-close],button[data-find-close-place]")){closeSheet();return}
});
function toast(m){if(window.AO&&AO.embedded){AO.toast(m);return}let t=$("#attoast");if(!t){t=document.createElement("div");t.id="attoast";t.className="at-toast";root.appendChild(t)}t.textContent=m;t.classList.add("on");clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove("on"),2600)}
addEventListener("resize",()=>MAP?.redraw?.());
function moduleBack(){if(S.lb){closeLightbox();return true}if(sheet.hidden){if(S.list){S.list=false;render();return true}return false}if(S.state==="detail"&&pinById.has(S.sel)){openPlace(S.sel,"preview");return true}closeSheet();return true}
if(window.AO){AO.chrome({tabbar:true,screen:"atlas"});AO.on(async m=>{if(m.type==="settings"&&m.lang&&m.lang!==S.lang){S.lang=m.lang;await loadGuides();render()}if(m.type==="back")moduleBack()});AO.ready&&AO.ready({screen:"atlas"})}
if(RM)root.classList.add("rm");
MAP=createBootStub();
renderStyleMenu();
if(Q.route||Q.venue)S.lens=Q.route?"routes":"mass";
if(S.lens==="mass")await loadVenues();else await loadGuides();
if(Q.place&&pinById.has(Q.place)){const p=pinById.get(Q.place);MAP.setView({lng:p.lng,lat:p.lat,zoom:6})}
else fitRegion();
render();
if(Q.place&&pinById.has(Q.place))openPlace(Q.place);
else if(Q.route&&WORLD.routes.find(r=>r.id===Q.route)){openRoute(Q.route)}
else if(Q.venue){const v=VENUES.find(x=>x.id===Q.venue||x.id==="tlm:r49:"+Q.venue);if(v){MAP.setView({lng:v.lng,lat:v.lat,zoom:11});openVenue(v.id)}}
window.__atlas={S,MEDIA,openPlace,openVenue,openRoute,openLightbox,closeLightbox,get MAP(){return MAP},render,setLens,fitRegion,registerAtlasMedia};
