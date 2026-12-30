/* Real WebGL MapLibre GL Sacred Atlas adapter with zero double-layer overlap,
   pure two-finger/trackpad pinch-to-zoom, 3-way style switcher (Midnight · Daylight · Satellite),
   and automatic offline Natural Earth canvas fallback (only mounted when offline or WebGL fails). */
import {WORLD} from "./atlas-world.data.js";
import {applyExploreDarkCartography} from "./explore-cartography-style.js";

const MAPLIBRE_MODULE="https://unpkg.com/maplibre-gl@^6.13.0/dist/maplibre-gl.mjs";
const MAPLIBRE_CSS="https://unpkg.com/maplibre-gl@^6.13.0/dist/maplibre-gl.css";
const STYLE_KEY="ao.atlas.style";
const GLYPHS_URL="https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf";

const SATELLITE_STYLE={
  version:8,
  glyphs:GLYPHS_URL,
  sources:{
    "esri-imagery":{
      type:"raster",
      tiles:["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],
      tileSize:256,
      maxzoom:18,
      attribution:"Tiles © Esri — Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community"
    }
  },
  layers:[
    {id:"esri-imagery-layer",type:"raster",source:"esri-imagery",minzoom:0,maxzoom:20}
  ]
};

export const MAP_STYLES={
  midnight:{
    id:"midnight",
    style:"https://tiles.openfreemap.org/styles/dark",
    attr:"© OpenFreeMap · © OpenMapTiles · © OpenStreetMap · pins: repo sources",
    bg:"#0b1623",
    dark:true
  },
  daylight:{
    id:"daylight",
    style:"https://tiles.openfreemap.org/styles/liberty",
    attr:"© OpenFreeMap · © OpenMapTiles · © OpenStreetMap · pins: repo sources",
    bg:"#d8e4ec",
    dark:false
  },
  satellite:{
    id:"satellite",
    style:SATELLITE_STYLE,
    attr:"Imagery © Esri · Maxar · Earthstar Geographics · pins: repo sources",
    bg:"#09121b",
    dark:true
  }
};

function readSavedStyle(){
  try{
    const v=localStorage.getItem(STYLE_KEY);
    return v&&MAP_STYLES[v]?v:"midnight";
  }catch{
    return "midnight";
  }
}

const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const wrapLng=lng=>((((lng+180)%360)+360)%360)-180;
const merc=(lng,lat)=>{
  const s=Math.sin(clamp(lat,-85.0511,85.0511)*Math.PI/180);
  return [(lng+180)/360,0.5-Math.log((1+s)/(1-s))/(4*Math.PI)];
};
const inv=(x,y)=>[wrapLng(x*360-180),Math.atan(Math.sinh(Math.PI*(1-2*y)))*180/Math.PI];

let mlPromise=null;
function ensureMapLibre(){
  if(!document.getElementById("ao-maplibre-css")){
    const link=document.createElement("link");
    link.id="ao-maplibre-css";link.rel="stylesheet";link.href=MAPLIBRE_CSS;
    document.head.appendChild(link);
  }
  if(!mlPromise){
    mlPromise=Promise.race([
      import(MAPLIBRE_MODULE).then(m=>m.default||m.maplibregl||window.maplibregl||m),
      new Promise((_,rej)=>setTimeout(()=>rej(new Error("MAPLIBRE_TIMEOUT")),6500))
    ]).catch(err=>{mlPromise=null;throw err});
  }
  return mlPromise;
}

function markerToGeoJSON(ms){
  return {
    type:"FeatureCollection",
    features:(ms||[]).map(m=>({
      type:"Feature",
      geometry:{type:"Point",coordinates:[Number(m.lng),Number(m.lat)]},
      properties:{
        id:String(m.id),
        kind:String(m.kind||"place"),
        ph:m.ph?1:0,
        ind:m.ind?1:0,
        on:m.on?1:0,
        label:String(m.label||m.id)
      }
    })).filter(f=>Number.isFinite(f.geometry.coordinates[0])&&Number.isFinite(f.geometry.coordinates[1]))
  };
}

/* ---------- offline-only Natural Earth canvas fallback ---------- */
function createOfflineCanvas(hostEl,cb,initialView){
  const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const V={...initialView};
  let W=hostEl.clientWidth||390,H=hostEl.clientHeight||844,markers=[],destroyed=false;
  hostEl.innerHTML=`<div class="sm-vp"><div class="sm-stage"><canvas class="sm-land" aria-hidden="true"></canvas><div class="at-pins" id="pins"></div></div></div>`;
  const vp=hostEl.querySelector(".sm-vp"),stage=hostEl.querySelector(".sm-stage"),canvas=hostEl.querySelector(".sm-land"),ctx=canvas.getContext("2d"),pinsEl=hostEl.querySelector("#pins");
  const LAND=WORLD.land.filter(r=>r.some(([,lat])=>lat>-60));
  const worldSize=(z=V.zoom)=>256*Math.pow(2,z);
  const pxAt=(lng,lat)=>{const [x,y]=merc(lng,lat),[cx,cy]=merc(V.lng,V.lat),k=worldSize();let dx=(x-cx)*k;if(dx>k/2)dx-=k;if(dx<-k/2)dx+=k;return [dx+W/2,(y-cy)*k+H/2]};
  let tx=0,ty=0,ts=1,tox=0,toy=0,dirty=false,animId=0;
  const flush=()=>{dirty=false;stage.style.transformOrigin=`${tox.toFixed(1)}px ${toy.toFixed(1)}px`;stage.style.transform=`translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${ts.toFixed(4)})`};
  const sched=()=>{if(!dirty){dirty=true;requestAnimationFrame(()=>{if(!destroyed&&dirty)flush()})}};
  const clr=()=>{tx=0;ty=0;ts=1;tox=0;toy=0;dirty=false;stage.style.transformOrigin="0 0";stage.style.transform="translate3d(0,0,0)"};

  function drawLand(){
    W=hostEl.clientWidth||390;H=hostEl.clientHeight||844;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    if(canvas.width!==Math.round(W*dpr)||canvas.height!==Math.round(H*dpr)){canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
    const k=worldSize(),[cx,cy]=merc(V.lng,V.lat);
    ctx.strokeStyle="rgba(255,255,255,0.045)";ctx.lineWidth=1;ctx.beginPath();
    for(let lng=-180;lng<=180;lng+=30){const x=(merc(lng,0)[0]-cx)*k+W/2;if(x>=-4&&x<=W+4){ctx.moveTo(x,0);ctx.lineTo(x,H)}}
    for(let lat=-60;lat<=60;lat+=30){const y=(merc(0,lat)[1]-cy)*k+H/2;if(y>=-4&&y<=H+4){ctx.moveTo(0,y);ctx.lineTo(W,y)}}
    ctx.stroke();
    ctx.fillStyle="rgba(201,173,120,0.09)";ctx.strokeStyle="rgba(234,214,166,0.5)";ctx.lineWidth=1;ctx.beginPath();
    for(const ring of LAND){
      let px0=null,pl=null;
      for(let i=0;i<ring.length;i++){
        const [lng,lat]=ring[i],[mx,my]=merc(lng,lat);let dx=(mx-cx)*k;if(dx>k/2)dx-=k;if(dx<-k/2)dx+=k;
        const x=dx+W/2,y=(my-cy)*k+H/2;
        if(i===0||(pl!==null&&(Math.abs(lng-pl)>180||Math.abs(x-px0)>W*0.7)))ctx.moveTo(x,y);else ctx.lineTo(x,y);
        px0=x;pl=lng;
      }
    }
    ctx.fill();ctx.stroke();
  }
  function drawPins(){
    const buf=120,cells=new Map();
    for(const m of markers){const [x,y]=pxAt(m.lng,m.lat);if(x<-buf||y<-buf||x>W+buf||y>H+buf)continue;const k=Math.floor(x/48)+":"+Math.floor(y/48);(cells.get(k)||cells.set(k,[]).get(k)).push({m,x,y})}
    const groups=[...cells.values()].map(g=>({g,x:g.reduce((s,a)=>s+a.x,0)/g.length,y:g.reduce((s,a)=>s+a.y,0)/g.length}));
    for(let i=0;i<groups.length;i++)for(let j=i+1;j<groups.length;j++){const a=groups[i],b=groups[j];if(!a.g.length||!b.g.length)continue;if(Math.hypot(a.x-b.x,a.y-b.y)<44){a.g.push(...b.g);b.g=[];a.x=a.g.reduce((s,q)=>s+q.x,0)/a.g.length;a.y=a.g.reduce((s,q)=>s+q.y,0)/a.g.length}}
    let h="";
    for(const g of groups.map(x=>x.g).filter(g=>g.length)){
      if(g.length===1){const {m,x,y}=g[0];h+=`<button class="pin k-${m.kind}${m.ph?" ph":""}${m.ind?" ind":""}${m.on?" on":""}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px" data-pin="${String(m.id).replace(/"/g,"&quot;")}" aria-label="${String(m.label||m.id).replace(/"/g,"&quot;")}"><i></i></button>`;continue}
      const x=g.reduce((s,a)=>s+a.x,0)/g.length,y=g.reduce((s,a)=>s+a.y,0)/g.length,on=g.some(a=>a.m.on);
      h+=`<button class="pin cl${on?" on":""}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px" data-cl="${String(g.map(a=>a.m.id).join("¦")).replace(/"/g,"&quot;")}" aria-label="${g.length} · zoom in"><b>${g.length>999?(g.length/1000).toFixed(1)+"k":g.length}</b></button>`;
    }
    pinsEl.innerHTML=h;
  }
  const commit=()=>{if(!destroyed){clr();drawLand();drawPins()}};
  const panBy=(dx,dy)=>{const k=worldSize(),[cx,cy]=merc(V.lng,V.lat);const [lng,lat]=inv((((cx-dx/k)%1)+1)%1,clamp(cy-dy/k,0.03,0.97));V.lng=lng;V.lat=lat};
  const zoomAt=(nz,ax,ay)=>{const z=clamp(nz,0.5,18),[cx,cy]=merc(V.lng,V.lat),k0=worldSize(V.zoom),k1=worldSize(z);const wx=cx+(ax-W/2)/k0,wy=cy+(ay-H/2)/k0;const [lng,lat]=inv((((wx-(ax-W/2)/k1)%1)+1)%1,clamp(wy-(ay-H/2)/k1,0.03,0.97));V.lng=lng;V.lat=lat;V.zoom=z};

  const pts=new Map();let mode=null,drag=null,pinch=null,suppress=false;
  vp.addEventListener("pointerdown",e=>{if(e.target.closest(".pin"))return;if(animId){cancelAnimationFrame(animId);animId=0}pts.set(e.pointerId,{x:e.clientX,y:e.clientY});try{vp.setPointerCapture?.(e.pointerId)}catch{}
    if(pts.size===1){mode="drag";drag={sx:e.clientX,sy:e.clientY,lx:e.clientX,ly:e.clientY,lt:performance.now(),vx:0,vy:0,moved:false}}
    else if(pts.size===2){if(mode==="drag"&&(tx||ty)){panBy(tx,ty);commit()}mode="pinch";const [a,b]=[...pts.values()],rc=vp.getBoundingClientRect();pinch={mx0:(a.x+b.x)/2-rc.left,my0:(a.y+b.y)/2-rc.top,d0:Math.max(12,Math.hypot(a.x-b.x,a.y-b.y)),mx:(a.x+b.x)/2-rc.left,my:(a.y+b.y)/2-rc.top,scale:1}}});
  vp.addEventListener("pointermove",e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(mode==="drag"&&drag){const now=performance.now(),dt=Math.max(8,now-drag.lt),dx=e.clientX-drag.lx,dy=e.clientY-drag.ly;if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>4)drag.moved=true;if(!drag.moved)return;suppress=true;drag.vx=drag.vx*.55+(dx/dt*16)*.45;drag.vy=drag.vy*.55+(dy/dt*16)*.45;drag.lx=e.clientX;drag.ly=e.clientY;drag.lt=now;tx=e.clientX-drag.sx;ty=e.clientY-drag.sy;ts=1;tox=0;toy=0;sched()}
    else if(mode==="pinch"&&pts.size>=2&&pinch){const [a,b]=[...pts.values()],rc=vp.getBoundingClientRect(),mx=(a.x+b.x)/2-rc.left,my=(a.y+b.y)/2-rc.top,d=Math.max(12,Math.hypot(a.x-b.x,a.y-b.y));pinch.mx=mx;pinch.my=my;pinch.scale=clamp(d/pinch.d0,0.3,3.5);tox=pinch.mx0;toy=pinch.my0;tx=mx-pinch.mx0;ty=my-pinch.my0;ts=pinch.scale;suppress=true;sched()}});
  const endP=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);
    if(mode==="pinch"&&pts.size<2&&pinch){const {mx0,my0,mx,my,scale}=pinch;zoomAt(V.zoom+Math.log2(scale),mx0,my0);panBy(mx-mx0,my-my0);pinch=null;mode=null;commit();cb.onMove?.();setTimeout(()=>{suppress=false},80);return}
    if(mode==="drag"&&pts.size===0&&drag){const vx=drag.vx,vy=drag.vy,moved=drag.moved;if(moved){panBy(tx,ty);commit();cb.onMove?.()}drag=null;mode=null;setTimeout(()=>{suppress=false},80);
      if(moved&&!RM&&Math.hypot(vx,vy)>1.4){let ivx=clamp(vx,-36,36),ivy=clamp(vy,-36,36),ax=0,ay=0;const st=()=>{if(destroyed)return;ivx*=.9;ivy*=.9;ax+=ivx;ay+=ivy;if(Math.hypot(ivx,ivy)<.35){panBy(ax,ay);commit();cb.onMove?.();animId=0;return}tx=ax;ty=ay;ts=1;tox=0;toy=0;flush();animId=requestAnimationFrame(st)};animId=requestAnimationFrame(st)}}};
  vp.addEventListener("pointerup",endP);vp.addEventListener("pointercancel",endP);
  // Smooth mouse wheel AND trackpad pinch (ctrlKey + wheel)
  vp.addEventListener("wheel",e=>{e.preventDefault();const rc=vp.getBoundingClientRect();const factor=e.ctrlKey?-e.deltaY*0.012:-e.deltaY*0.0022;zoomAt(V.zoom+clamp(factor,-.7,.7),e.clientX-rc.left,e.clientY-rc.top);commit();cb.onMove?.()},{passive:false});
  vp.addEventListener("click",e=>{const p=e.target.closest("[data-pin]");if(p){cb.onMarker(p.dataset.pin);return}if(suppress)return;const c=e.target.closest("[data-cl]");if(c){const ids=c.dataset.cl.split("¦"),ms=markers.filter(m=>ids.includes(m.id));cb.onCluster(ids,ms.reduce((s,m)=>s+m.lng,0)/ms.length,ms.reduce((s,m)=>s+m.lat,0)/ms.length,V.zoom)}});

  commit();
  return {
    setView(v){Object.assign(V,v);V.zoom=clamp(V.zoom,0.5,18);commit()},
    getView:()=>({...V}),
    setMarkers(ms){markers=ms;drawPins()},
    fitBounds([[w,s],[e,n]],pad=60){W=hostEl.clientWidth||390;H=hostEl.clientHeight||844;const a=merc(w,n),b=merc(e,s),dx=Math.max(1e-6,b[0]-a[0]),dy=Math.max(1e-6,b[1]-a[1]);V.zoom=clamp(Math.log2(Math.min((W-pad*2)/(dx*256),(H-pad*2-180)/(dy*256))),0.5,14);const [lng,lat]=inv((a[0]+b[0])/2,(a[1]+b[1])/2);V.lng=lng;V.lat=lat;commit()},
    redraw:commit,
    destroy(){destroyed=true;if(animId)cancelAnimationFrame(animId);hostEl.innerHTML=""}
  };
}

export function smoothMapAdapter(el,cb){
  const V={lng:12,lat:30,zoom:1.4};
  let activeStyle=readSavedStyle();
  let markers=[],destroyed=false,map=null,mapReady=false,pendingBounds=null,fallback=null,fbEl=null,handlersBound=false;

  const rootEl=document.getElementById("at");
  el.innerHTML=`<div class="sm-root"><div class="sm-ml" style="background:${MAP_STYLES[activeStyle].bg}"></div></div>`;
  const rootWrap=el.querySelector(".sm-root");
  const mlEl=el.querySelector(".sm-ml");
  if(rootEl)rootEl.dataset.mapstyle=activeStyle;

  const setAttr=text=>{
    const attr=document.getElementById("attr");
    if(attr&&text)attr.textContent=text;
  };

  const destroyFallback=()=>{
    if(fallback){
      try{fallback.destroy()}catch{}
      fallback=null;
    }
    if(fbEl){
      fbEl.remove();
      fbEl=null;
    }
  };

  const mountFallback=()=>{
    if(destroyed||mapReady||fallback)return;
    fbEl=document.createElement("div");
    fbEl.className="sm-fb";
    rootWrap.insertBefore(fbEl,mlEl);
    fallback=createOfflineCanvas(fbEl,cb,V);
    fallback.setMarkers(markers);
    if(pendingBounds){
      const b=pendingBounds;
      fallback.fitBounds(b,40);
      Object.assign(V,fallback.getView());
    }else{
      fallback.setView(V);
    }
    setAttr("Offline outline map (Natural Earth) · pins: repo sources");
  };

  const pushMarkers=()=>{
    if(!map)return;
    const src=map.getSource?.("ao-atlas-pins");
    if(src)src.setData(markerToGeoJSON(markers));
  };

  const attachPinLayers=()=>{
    if(!map||destroyed)return;
    const cfg=MAP_STYLES[activeStyle]||MAP_STYLES.midnight;
    const isLight=!cfg.dark;

    if(activeStyle==="midnight"){
      try{applyExploreDarkCartography(map);}catch{}
    }
    if(map.getSource("ao-atlas-pins")){
      pushMarkers();
      return;
    }

    map.addSource("ao-atlas-pins",{
      type:"geojson",
      data:markerToGeoJSON(markers),
      cluster:true,
      clusterMaxZoom:12,
      clusterRadius:46
    });

    map.addLayer({
      id:"ao-clusters",
      type:"circle",
      source:"ao-atlas-pins",
      filter:["has","point_count"],
      paint:{
        "circle-color":isLight?"rgba(24, 34, 48, 0.90)":"rgba(15, 22, 32, 0.92)",
        "circle-radius":["step",["get","point_count"],16,15,20,80,25],
        "circle-stroke-color":isLight?"#b68d40":"#c9ad78",
        "circle-stroke-width":2
      }
    });

    map.addLayer({
      id:"ao-cluster-count",
      type:"symbol",
      source:"ao-atlas-pins",
      filter:["has","point_count"],
      layout:{
        "text-field":["get","point_count_abbreviated"],
        "text-font":["Noto Sans Regular"],
        "text-size":13,
        "text-allow-overlap":true
      },
      paint:{
        "text-color":"#f4e4bd",
        "text-halo-color":"#080c12",
        "text-halo-width":1
      }
    });

    map.addLayer({
      id:"ao-pins-glow",
      type:"circle",
      source:"ao-atlas-pins",
      filter:["all",["!",["has","point_count"]],["any",["==",["get","ph"],1],["==",["get","on"],1]]],
      paint:{
        "circle-color":isLight?"#a87a24":"#c9ad78",
        "circle-radius":["case",["==",["get","on"],1],18,12],
        "circle-opacity":["case",["==",["get","on"],1],0.42,0.24],
        "circle-blur":0.55
      }
    });

    map.addLayer({
      id:"ao-pins",
      type:"circle",
      source:"ao-atlas-pins",
      filter:["!",["has","point_count"]],
      paint:{
        "circle-radius":["case",["==",["get","on"],1],8.5,6],
        "circle-color":[
          "case",
          ["==",["get","kind"],"mass"],isLight?"#9c6f22":"#b89352",
          ["==",["get","kind"],"route"],isLight?"#2c5f94":"#6f8fb6",
          ["==",["get","ph"],1],isLight?"#c99738":"#ead6a6",
          isLight?"#263445":"#0e1722"
        ],
        "circle-stroke-color":[
          "case",
          ["==",["get","on"],1],isLight?"#ffffff":"#fff5dd",
          ["==",["get","kind"],"route"],isLight?"#ffffff":"#cfe0f5",
          isLight?"#ffffff":"#d4b16a"
        ],
        "circle-stroke-width":["case",["==",["get","on"],1],2.8,2]
      }
    });

    if(!handlersBound){
      handlersBound=true;
      const tip=document.createElement("div");
      tip.className="sm-tip";
      tip.hidden=true;
      rootWrap.appendChild(tip);
      const hideTip=()=>{tip.hidden=true};
      const showTip=(e,label)=>{
        if(!label||matchMedia("(hover: none)").matches){hideTip();return}
        tip.textContent=label;
        tip.hidden=false;
        const p=e.point||{x:0,y:0};
        tip.style.left=Math.round(p.x)+"px";
        tip.style.top=Math.round(p.y-14)+"px";
      };

      map.on("click","ao-clusters",async e=>{
        hideTip();
        const f=e.features?.[0];if(!f)return;
        const cid=f.properties.cluster_id,cnt=f.properties.point_count,z=map.getZoom();
        const [lng,lat]=f.geometry.coordinates;
        const src=map.getSource("ao-atlas-pins");
        if(z>=12||(cnt<=6&&z>=9)){
          try{
            const leaves=await src.getClusterLeaves(cid,60,0);
            cb.onCluster(leaves.map(x=>x.properties.id),lng,lat,z);
          }catch{}
          return;
        }
        try{
          const expZ=await src.getClusterExpansionZoom(cid);
          map.easeTo({center:[lng,lat],zoom:Math.min(expZ,15),duration:360});
        }catch{}
      });

      map.on("click","ao-pins",e=>{
        hideTip();
        const f=e.features?.[0];if(!f)return;
        cb.onMarker(f.properties.id);
      });

      map.on("mouseenter","ao-pins",e=>{
        map.getCanvas().style.cursor="pointer";
        const label=e.features?.[0]?.properties?.label;
        showTip(e,label);
      });
      map.on("mousemove","ao-pins",e=>{
        const label=e.features?.[0]?.properties?.label;
        showTip(e,label);
      });
      map.on("mouseleave","ao-pins",()=>{
        map.getCanvas().style.cursor="";
        hideTip();
      });
      map.on("mouseenter","ao-clusters",()=>{map.getCanvas().style.cursor="pointer"});
      map.on("mouseleave","ao-clusters",()=>{map.getCanvas().style.cursor=""});
      map.on("movestart",hideTip);
    }
  };

  if(navigator.onLine===false){
    mountFallback();
  }

  (async()=>{
    if(navigator.onLine===false)return;
    try{
      const maplibregl=await ensureMapLibre();
      if(destroyed)return;
      const cfg=MAP_STYLES[activeStyle]||MAP_STYLES.midnight;
      map=new maplibregl.Map({
        container:mlEl,
        style:cfg.style,
        center:[V.lng,V.lat],
        zoom:clamp(V.zoom,0.5,18),
        minZoom:0.5,
        maxZoom:18,
        renderWorldCopies:true,
        attributionControl:false,
        touchZoomRotate:true,
        scrollZoom:true,
        doubleClickZoom:true,
        dragPan:true,
        dragRotate:false,
        pitchWithRotate:false,
        touchPitch:false
      });

      // Pure pinch-to-zoom without accidental map rotation
      try{map.touchZoomRotate?.disableRotation?.();}catch{}

      map.on("style.load",()=>{
        if(destroyed)return;
        attachPinLayers();
      });

      map.on("load",()=>{
        if(destroyed)return;
        mapReady=true;
        destroyFallback();
        attachPinLayers();
        if(pendingBounds){
          const [[w,s],[e,n]]=pendingBounds;pendingBounds=null;
          map.fitBounds([[clamp(w,-179,179),clamp(s,-80,80)],[clamp(e,-179,179),clamp(n,-80,80)]],{padding:{top:165,bottom:125,left:26,right:26},maxZoom:14,duration:0});
        }else{
          map.jumpTo({center:[V.lng,V.lat],zoom:clamp(V.zoom,0.5,18)});
        }
        mlEl.classList.add("ready");
        if(rootEl)rootEl.dataset.mapstyle=activeStyle;
        setAttr((MAP_STYLES[activeStyle]||MAP_STYLES.midnight).attr);
      });

      map.on("moveend",()=>{
        const c=map.getCenter();V.lng=c.lng;V.lat=c.lat;V.zoom=map.getZoom();
        cb.onMove?.();
      });

      map.on("error",()=>{
        if(!mapReady&&!destroyed)mountFallback();
      });
    }catch{
      mountFallback();
    }
  })();

  return {
    setView(v,opts){
      Object.assign(V,v);V.zoom=clamp(V.zoom,0.5,18);
      pendingBounds=null;
      if(map&&mapReady){
        map.easeTo({center:[V.lng,V.lat],zoom:V.zoom,duration:opts?.animate===false?0:360});
      }else if(fallback){
        fallback.setView(V);
      }
    },
    getView(){
      if(map&&mapReady){const c=map.getCenter();return {lng:c.lng,lat:c.lat,zoom:map.getZoom()}}
      return {...V};
    },
    setMarkers(ms){
      markers=ms||[];
      if(map&&mapReady){
        pushMarkers();
      }else if(fallback){
        fallback.setMarkers(markers);
      }
    },
    fitBounds(bounds,pad=60){
      const [[w,s],[e,n]]=bounds;
      if(map&&mapReady){
        map.fitBounds([[clamp(w,-179,179),clamp(s,-80,80)],[clamp(e,-179,179),clamp(n,-80,80)]],{padding:{top:165,bottom:125,left:26,right:26},maxZoom:14,duration:380});
      }else{
        pendingBounds=bounds;
        if(fallback){
          fallback.fitBounds(bounds,pad);
          Object.assign(V,fallback.getView());
        }
      }
    },
    setMapStyle(styleId){
      const next=MAP_STYLES[styleId]?styleId:"midnight";
      activeStyle=next;
      try{localStorage.setItem(STYLE_KEY,next);}catch{}
      const cfg=MAP_STYLES[next];
      mlEl.style.background=cfg.bg;
      if(rootEl)rootEl.dataset.mapstyle=next;
      if(map){
        map.setStyle(cfg.style);
        setAttr(cfg.attr);
      }
      return next;
    },
    getMapStyle(){
      return activeStyle;
    },
    redraw(){
      if(map&&mapReady)map.resize?.();
      else if(fallback)fallback.redraw();
    },
    destroy(){
      destroyed=true;
      destroyFallback();
      try{map?.remove?.()}catch{}
      el.innerHTML="";
    }
  };
}

if(window.AO_ATLAS?.mountMapAdapter){
  window.AO_ATLAS.mountMapAdapter(smoothMapAdapter);
}
export default smoothMapAdapter;
