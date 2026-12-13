/* Shared camera + gestures for the painting players (Rosary, Chaplets port).
   frameCamera: identical maths to the approved prototypes — cover scale, then
   zoom ≥ 1 so the painting always fills the screen; focus sits in the upper third. */
export function frameCamera(layer,art,f,pv,instant){
 const cam=layer.querySelector(".cam");if(!cam||!f)return;
 const W=pv.clientWidth,H=pv.clientHeight;
 const c0=Math.max(W/art.w,H/art.h);
 const z=Math.max(1,f[2]);
 const dw=art.w*c0*z,dh=art.h*c0*z,sy=.3;
 const x=Math.min(0,Math.max(W-dw,W*.5-f[0]*dw));
 const y=Math.min(0,Math.max(H-dh,H*sy-f[1]*dh));
 cam.style.width=art.w*c0+"px";cam.style.height=art.h*c0+"px";
 if(instant||matchMedia("(prefers-reduced-motion: reduce)").matches){cam.style.transition="none";cam.style.transform=`translate(${x}px,${y}px) scale(${z})`;void cam.offsetWidth;cam.style.transition=""}
 else cam.style.transform=`translate(${x}px,${y}px) scale(${z})`;
}
/* tap right = next, tap left 28 % = back, horizontal swipe, press-and-hold = see the painting */
export function installHold(zone,scr,{next,prev}){
 let down=null,holdT=0,held=false;
 zone.addEventListener("pointerdown",e=>{down={x:e.clientX,y:e.clientY};held=false;holdT=setTimeout(()=>{held=true;scr.classList.add("peek")},420)});
 zone.addEventListener("pointerup",e=>{clearTimeout(holdT);if(!down)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;
  if(held){scr.classList.remove("peek");down=null;return}
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))(dx<0?next:prev)();
  else if(Math.abs(dx)<10&&Math.abs(dy)<10){const r=zone.getBoundingClientRect();(e.clientX-r.left<r.width*.28?prev:next)()}
  down=null});
 zone.addEventListener("pointercancel",()=>{clearTimeout(holdT);scr.classList.remove("peek");down=null});
 zone.addEventListener("contextmenu",e=>e.preventDefault());
}
const BOOK_FR={Luke:"Lc",Matthew:"Mt",Matt:"Mt",Mark:"Mc",John:"Jn",Acts:"Ac",Isaiah:"Is",Psalm:"Ps",Revelation:"Ap",Apocalypse:"Ap"};
export function refFr(ref){
 return String(ref||"").replace(/^(\d?\s?[A-Za-z]+)\s+(\d+):(.+)$/,(m,b,c,v)=>(BOOK_FR[b]||b)+" "+c+", "+v.replace(/-/g,"-"));
}
