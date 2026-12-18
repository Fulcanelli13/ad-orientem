/* Smooth 60fps Sacred Atlas map adapter:
   - Offline-safe Natural Earth canvas vector underlay (redrawn on settle, never per-frame)
   - Online dark raster tiles (CartoDB Dark Matter, fading in smoothly; silent fallback offline)
   - GPU-composited translate3d / scale during drag, 2-finger pinch-to-zoom, wheel zoom, inertia & eased flyTo
   - Grid + merge pin clustering keeping every tap target >= 44px */
import {WORLD} from "./atlas-world.data.js";

const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const wrapLng=lng=>((((lng+180)%360)+360)%360)-180;
const merc=(lng,lat)=>{
  const s=Math.sin(clamp(lat,-85.0511,85.0511)*Math.PI/180);
  return [(lng+180)/360,0.5-Math.log((1+s)/(1-s))/(4*Math.PI)];
};
const inv=(x,y)=>[wrapLng(x*360-180),Math.atan(Math.sinh(Math.PI*(1-2*y)))*180/Math.PI];

const TILE_SUB=["a","b","c","d"];
const tileUrl=(z,x,y)=>`https://${TILE_SUB[(x+y)&3]}.basemaps.cartocdn.com/dark_all/${z}/${x}/${y}@2x.png`;

export function smoothMapAdapter(el,cb){
  const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const V={lng:12,lat:30,zoom:1.4};
  let W=el.clientWidth||390,H=el.clientHeight||844;
  let markers=[];
  let destroyed=false;

  el.innerHTML=`<div class="sm-vp"><div class="sm-stage"><canvas class="sm-land" aria-hidden="true"></canvas><div class="sm-tiles" aria-hidden="true"></div><div class="at-pins" id="pins"></div></div></div>`;
  const vp=el.querySelector(".sm-vp");
  const stage=el.querySelector(".sm-stage");
  const canvas=el.querySelector(".sm-land");
  const ctx=canvas.getContext("2d");
  const tilesEl=el.querySelector(".sm-tiles");
  const pinsEl=el.querySelector("#pins");

  const tileCache=new Map();
  const LAND=WORLD.land.filter(r=>r.some(([,lat])=>lat>-60));
  const worldSize=(z=V.zoom)=>256*Math.pow(2,z);
  const pxAt=(lng,lat,view=V)=>{
    const [x,y]=merc(lng,lat),[cx,cy]=merc(view.lng,view.lat),k=worldSize(view.zoom);
    let dx=(x-cx)*k;
    if(dx>k/2)dx-=k;
    if(dx<-k/2)dx+=k;
    return [dx+W/2,(y-cy)*k+H/2];
  };

  let tx=0,ty=0,ts=1,tox=0,toy=0,stageDirty=false,animId=0;
  function flushTransform(){
    stageDirty=false;
    stage.style.transformOrigin=`${tox.toFixed(1)}px ${toy.toFixed(1)}px`;
    stage.style.transform=`translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${ts.toFixed(4)})`;
  }
  function scheduleTransform(){
    if(!stageDirty){stageDirty=true;requestAnimationFrame(()=>{if(!destroyed&&stageDirty)flushTransform()})}
  }
  function clearTransform(){
    tx=0;ty=0;ts=1;tox=0;toy=0;stageDirty=false;
    stage.style.transformOrigin="0 0";
    stage.style.transform="translate3d(0,0,0)";
  }
  function stopAnim(){if(animId){cancelAnimationFrame(animId);animId=0}}

  function drawVectorUnderlay(){
    W=el.clientWidth||390;H=el.clientHeight||844;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    const cw=Math.round(W*dpr),ch=Math.round(H*dpr);
    if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,W,H);

    // Subtle graticule
    ctx.strokeStyle="rgba(255,255,255,0.045)";
    ctx.lineWidth=1;
    ctx.beginPath();
    const k=worldSize(),[cx,cy]=merc(V.lng,V.lat);
    for(let lng=-180;lng<=180;lng+=30){
      const x=(merc(lng,0)[0]-cx)*k+W/2;
      if(x>=-4&&x<=W+4){ctx.moveTo(x,0);ctx.lineTo(x,H)}
    }
    for(let lat=-60;lat<=60;lat+=30){
      const y=(merc(0,lat)[1]-cy)*k+H/2;
      if(y>=-4&&y<=H+4){ctx.moveTo(0,y);ctx.lineTo(W,y)}
    }
    ctx.stroke();

    // Natural Earth landmasses
    ctx.fillStyle="rgba(201,173,120,0.08)";
    ctx.strokeStyle="rgba(234,214,166,0.45)";
    ctx.lineWidth=1;
    ctx.beginPath();
    for(const ring of LAND){
      let prevX=null,prevLng=null;
      for(let i=0;i<ring.length;i++){
        const [lng,lat]=ring[i];
        const [mx,my]=merc(lng,lat);
        let dx=(mx-cx)*k;
        if(dx>k/2)dx-=k;
        if(dx<-k/2)dx+=k;
        const x=dx+W/2,y=(my-cy)*k+H/2;
        const jump=prevLng!==null&&(Math.abs(lng-prevLng)>180||Math.abs(x-prevX)>W*0.7);
        if(i===0||jump)ctx.moveTo(x,y);
        else ctx.lineTo(x,y);
        prevX=x;prevLng=lng;
      }
    }
    ctx.fill();
    ctx.stroke();
  }

  function drawTiles(){
    const tz=clamp(Math.round(V.zoom),0,18);
    const n=1<<tz;
    const k=worldSize(),tPx=k/n;
    const [cx,cy]=merc(V.lng,V.lat);
    const left=cx*k-W/2,top=cy*k-H/2;
    const x0=Math.floor(left/tPx)-1,x1=Math.floor((left+W)/tPx)+1;
    const y0=clamp(Math.floor(top/tPx)-1,0,n-1),y1=clamp(Math.floor((top+H)/tPx)+1,0,n-1);
    const needed=new Set();
    for(let row=y0;row<=y1;row++){
      for(let col=x0;col<=x1;col++){
        const wx=((col%n)+n)%n;
        const key=`${tz}/${wx}/${row}:${col}`;
        needed.add(key);
        let img=tileCache.get(key);
        if(!img){
          img=document.createElement("img");
          img.className="sm-tile";
          img.alt="";
          img.decoding="async";
          img.draggable=false;
          img.addEventListener("load",()=>img.classList.add("ok"),{once:true});
          img.addEventListener("error",()=>{img.classList.add("err")},{once:true});
          img.src=tileUrl(tz,wx,row);
          tileCache.set(key,img);
          tilesEl.appendChild(img);
        }
        img.style.transform=`translate3d(${(col*tPx-left).toFixed(1)}px,${(row*tPx-top).toFixed(1)}px,0)`;
        img.style.width=(tPx+0.6).toFixed(1)+"px";
        img.style.height=(tPx+0.6).toFixed(1)+"px";
      }
    }
    for(const [key,img] of tileCache){
      if(!needed.has(key)){img.remove();tileCache.delete(key)}
    }
  }

  function drawMarkers(){
    const buf=140,cells=new Map();
    for(const m of markers){
      const [x,y]=pxAt(m.lng,m.lat);
      if(x<-buf||y<-buf||x>W+buf||y>H+buf)continue;
      const key=Math.floor(x/48)+":"+Math.floor(y/48);
      (cells.get(key)||cells.set(key,[]).get(key)).push({m,x,y});
    }
    const groups=[...cells.values()].map(g=>({g,x:g.reduce((s,a)=>s+a.x,0)/g.length,y:g.reduce((s,a)=>s+a.y,0)/g.length}));
    for(let i=0;i<groups.length;i++)for(let j=i+1;j<groups.length;j++){
      const a=groups[i],b=groups[j];
      if(!a.g.length||!b.g.length)continue;
      if(Math.hypot(a.x-b.x,a.y-b.y)<44){
        a.g.push(...b.g);b.g=[];
        a.x=a.g.reduce((s,q)=>s+q.x,0)/a.g.length;
        a.y=a.g.reduce((s,q)=>s+q.y,0)/a.g.length;
      }
    }
    let h="";
    for(const g of groups.map(x=>x.g).filter(g=>g.length)){
      if(g.length===1){
        const {m,x,y}=g[0];
        h+=`<button class="pin k-${m.kind}${m.ph?" ph":""}${m.ind?" ind":""}${m.on?" on":""}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px" data-pin="${String(m.id).replace(/"/g,"&quot;")}" aria-label="${String(m.label||m.id).replace(/"/g,"&quot;")}"><i></i></button>`;
        continue;
      }
      const x=g.reduce((s,a)=>s+a.x,0)/g.length,y=g.reduce((s,a)=>s+a.y,0)/g.length,on=g.some(a=>a.m.on);
      const count=g.length>999?(g.length/1000).toFixed(1)+"k":g.length;
      h+=`<button class="pin cl${on?" on":""}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px" data-cl="${String(g.map(a=>a.m.id).join("¦")).replace(/"/g,"&quot;")}" aria-label="${g.length} · zoom in"><b>${count}</b></button>`;
    }
    pinsEl.innerHTML=h;
  }

  function commitDraw(){
    if(destroyed)return;
    clearTransform();
    drawVectorUnderlay();
    drawTiles();
    drawMarkers();
  }

  function panBy(dx,dy){
    const k=worldSize(),[cx,cy]=merc(V.lng,V.lat);
    const nx=cx-dx/k,ny=clamp(cy-dy/k,0.03,0.97);
    const [lng,lat]=inv(((nx%1)+1)%1,ny);
    V.lng=lng;V.lat=lat;
  }

  function zoomAround(newZ,ax,ay){
    const z=clamp(newZ,0.5,17);
    const [cx,cy]=merc(V.lng,V.lat),k0=worldSize(V.zoom),k1=worldSize(z);
    const wx=cx+(ax-W/2)/k0,wy=cy+(ay-H/2)/k0;
    const ncx=wx-(ax-W/2)/k1,ncy=clamp(wy-(ay-H/2)/k1,0.03,0.97);
    const [lng,lat]=inv(((ncx%1)+1)%1,ncy);
    V.lng=lng;V.lat=lat;V.zoom=z;
  }

  function animateFrom(prev){
    if(RM||!prev||prev.W!==W){commitDraw();return}
    const dz=V.zoom-prev.zoom;
    const s0=clamp(Math.pow(2,-dz),0.45,2.2);
    const [pxOld,pyOld]=pxAt(prev.lng,prev.lat,V);
    const dx0=W/2-pxOld,dy0=H/2-pyOld;
    if(Math.abs(dx0)<1.5&&Math.abs(dy0)<1.5&&Math.abs(dz)<0.02){commitDraw();return}
    commitDraw();
    stopAnim();
    const start=performance.now(),dur=300;
    const step=now=>{
      if(destroyed)return;
      const p=Math.min(1,(now-start)/dur);
      const ease=1-Math.pow(1-p,3);
      if(p>=1){clearTransform();animId=0;return}
      tox=W/2;toy=H/2;
      tx=dx0*(1-ease);ty=dy0*(1-ease);
      ts=s0+(1-s0)*ease;
      flushTransform();
      animId=requestAnimationFrame(step);
    };
    animId=requestAnimationFrame(step);
  }

  /* ---------- gestures: 1-finger pan + inertia, 2-finger pinch, wheel, dblclick ---------- */
  const pts=new Map();
  let mode=null,drag=null,pinch=null,suppressClick=false,wheelTimer=0;

  vp.addEventListener("pointerdown",e=>{
    if(e.target.closest(".pin"))return;
    stopAnim();
    pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    try{vp.setPointerCapture?.(e.pointerId)}catch{}
    if(pts.size===1){
      mode="drag";
      drag={sx:e.clientX,sy:e.clientY,lx:e.clientX,ly:e.clientY,lt:performance.now(),vx:0,vy:0,moved:false};
    }else if(pts.size===2){
      if(mode==="drag"&&(tx||ty)){panBy(tx,ty);commitDraw()}
      mode="pinch";
      const [a,b]=[...pts.values()];
      const rect=vp.getBoundingClientRect();
      pinch={
        mx0:(a.x+b.x)/2-rect.left,my0:(a.y+b.y)/2-rect.top,
        d0:Math.max(12,Math.hypot(a.x-b.x,a.y-b.y)),
        mx:(a.x+b.x)/2-rect.left,my:(a.y+b.y)/2-rect.top,scale:1
      };
    }
  });

  vp.addEventListener("pointermove",e=>{
    if(!pts.has(e.pointerId))return;
    pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(mode==="drag"&&drag){
      const now=performance.now(),dt=Math.max(8,now-drag.lt);
      const dx=e.clientX-drag.lx,dy=e.clientY-drag.ly;
      if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>4)drag.moved=true;
      if(!drag.moved)return;
      suppressClick=true;
      drag.vx=drag.vx*0.55+(dx/dt*16)*0.45;
      drag.vy=drag.vy*0.55+(dy/dt*16)*0.45;
      drag.lx=e.clientX;drag.ly=e.clientY;drag.lt=now;
      tx=e.clientX-drag.sx;ty=e.clientY-drag.sy;ts=1;tox=0;toy=0;
      scheduleTransform();
    }else if(mode==="pinch"&&pts.size>=2&&pinch){
      const [a,b]=[...pts.values()];
      const rect=vp.getBoundingClientRect();
      const mx=(a.x+b.x)/2-rect.left,my=(a.y+b.y)/2-rect.top;
      const d=Math.max(12,Math.hypot(a.x-b.x,a.y-b.y));
      pinch.mx=mx;pinch.my=my;pinch.scale=clamp(d/pinch.d0,0.3,3.5);
      tox=pinch.mx0;toy=pinch.my0;
      tx=mx-pinch.mx0;ty=my-pinch.my0;ts=pinch.scale;
      suppressClick=true;
      scheduleTransform();
    }
  });

  function endPointer(e){
    if(!pts.has(e.pointerId))return;
    pts.delete(e.pointerId);
    if(mode==="pinch"&&pts.size<2&&pinch){
      const {mx0,my0,mx,my,scale}=pinch;
      zoomAround(V.zoom+Math.log2(scale),mx0,my0);
      panBy(mx-mx0,my-my0);
      pinch=null;mode=null;
      commitDraw();cb.onMove?.();
      setTimeout(()=>{suppressClick=false},80);
      return;
    }
    if(mode==="drag"&&pts.size===0&&drag){
      const vx=drag.vx,vy=drag.vy,moved=drag.moved;
      if(moved){panBy(tx,ty);commitDraw();cb.onMove?.()}
      drag=null;mode=null;
      setTimeout(()=>{suppressClick=false},80);
      if(moved&&!RM&&Math.hypot(vx,vy)>1.4){
        let ivx=clamp(vx,-36,36),ivy=clamp(vy,-36,36),accX=0,accY=0;
        const step=()=>{
          if(destroyed)return;
          ivx*=0.90;ivy*=0.90;
          accX+=ivx;accY+=ivy;
          if(Math.hypot(ivx,ivy)<0.35){
            panBy(accX,accY);commitDraw();cb.onMove?.();animId=0;return;
          }
          tx=accX;ty=accY;ts=1;tox=0;toy=0;
          flushTransform();
          animId=requestAnimationFrame(step);
        };
        animId=requestAnimationFrame(step);
      }
    }
  }
  vp.addEventListener("pointerup",endPointer);
  vp.addEventListener("pointercancel",endPointer);

  vp.addEventListener("wheel",e=>{
    e.preventDefault();
    stopAnim();
    const rect=vp.getBoundingClientRect();
    const ax=e.clientX-rect.left,ay=e.clientY-rect.top;
    const dz=clamp(-e.deltaY*0.0022,-0.6,0.6);
    zoomAround(V.zoom+dz,ax,ay);
    drawVectorUnderlay();drawTiles();drawMarkers();
    clearTimeout(wheelTimer);
    wheelTimer=setTimeout(()=>cb.onMove?.(),120);
  },{passive:false});

  vp.addEventListener("dblclick",e=>{
    if(e.target.closest(".pin"))return;
    const prev={...V,W};
    const rect=vp.getBoundingClientRect();
    zoomAround(V.zoom+1.4,e.clientX-rect.left,e.clientY-rect.top);
    animateFrom(prev);cb.onMove?.();
  });

  vp.addEventListener("click",e=>{
    const p=e.target.closest("[data-pin]");
    if(p){cb.onMarker(p.dataset.pin);return}
    if(suppressClick)return;
    const c=e.target.closest("[data-cl]");
    if(c){
      const ids=c.dataset.cl.split("¦");
      const ms=markers.filter(m=>ids.includes(m.id));
      cb.onCluster(ids,ms.reduce((s,m)=>s+m.lng,0)/ms.length,ms.reduce((s,m)=>s+m.lat,0)/ms.length,V.zoom);
    }
  });

  const api={
    setView(v,opts){
      const prev={...V,W};
      Object.assign(V,v);
      V.zoom=clamp(V.zoom,0.5,17);
      if(opts?.animate===false)commitDraw();
      else animateFrom(prev);
    },
    getView:()=>({...V}),
    setMarkers(ms){markers=ms;drawMarkers()},
    fitBounds([[w,s],[e,n]],pad=60){
      const prev={...V,W};
      W=el.clientWidth||390;H=el.clientHeight||844;
      const a=merc(w,n),b=merc(e,s);
      const dx=Math.max(1e-6,b[0]-a[0]),dy=Math.max(1e-6,b[1]-a[1]);
      V.zoom=clamp(Math.log2(Math.min((W-pad*2)/(dx*256),(H-pad*2-180)/(dy*256))),0.6,14);
      const [lng,lat]=inv((a[0]+b[0])/2,(a[1]+b[1])/2);
      V.lng=lng;V.lat=lat;
      animateFrom(prev);
    },
    redraw:commitDraw,
    destroy(){destroyed=true;stopAnim();clearTimeout(wheelTimer);tileCache.clear();el.innerHTML=""}
  };

  commitDraw();
  return api;
}

if(window.AO_ATLAS?.mountMapAdapter){
  window.AO_ATLAS.mountMapAdapter(smoothMapAdapter);
}
export default smoothMapAdapter;
