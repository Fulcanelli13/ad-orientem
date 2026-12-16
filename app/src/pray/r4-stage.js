/* R4 rites: ceremonies of the year, sacraments, devotions.
   Extracted unchanged from devotions.html by tools/split_modules.py (classic script; shares top-level bindings with its data file). */

const IMG={"altarpiece": "assets/img/m-a0c9f29b93f2.jpg", "st01": "assets/img/m-7051416f51b4.jpg", "st02": "assets/img/m-c8289dce98f7.jpg", "st03": "assets/img/m-18539bcc9c8e.jpg", "st04": "assets/img/m-d5cc00780126.jpg", "st05": "assets/img/m-0ca3d8ca9d75.jpg", "st06": "assets/img/m-7231d0986a24.jpg", "st07": "assets/img/m-9997dccee6f8.jpg", "st08": "assets/img/m-0e2b2820fac9.jpg", "st09": "assets/img/m-2f2a8f8ed994.jpg", "st10": "assets/img/m-ccc0c68b5ad3.jpg", "st11": "assets/img/m-ae09b0bf7480.jpg", "st12": "assets/img/m-87f47398b7b2.jpg", "st13": "assets/img/m-5ff59f8f784a.jpg", "st14": "assets/img/m-ac9611f7067e.jpg"};
/* =====================================================================
   FIGURES · elegant silhouettes in four orientations (back, front, left, right)
   Units: 100 = a 1.75 m person; feet at y=0, viewBox -40 -160 80 162.
   Kinds: cope (priest at Benediction), stole (priest in surplice + violet stole),
          server (cassock + surplice), lay (the faithful), you (gold)
   Poses: stand, walk, kneel, kbow (kneeling profound bow), genu (genuflexion), bow (standing bow)
   Props: torch, cross, thurible, boat, bell, book, mon (monstrance under the humeral veil), veil
   ===================================================================== */
const FC={cope:"#efe7d7",copeSh:"#cbbfa8",gold:"#d4b066",goldD:"#97763a",goldL:"#f3dc9c",alb:"#f7f3ea",albSh:"#ddd6c7",cas:"#141418",casL:"#25252b",
 sur:"#f6f2e9",surSh:"#d6cfbf",skin:"#d9bb98",skinSh:"#b99a7b",hair:"#2a221c",shoe:"#121110",vio:"#6c3f88",vioD:"#4b2a61"};
const LAY=[{coat:"#2d3544",low:"#1b2028",hair:"#2a221c"},{coat:"#5b2b33",low:"#3a1d23",hair:"#4a3326",man:"#eee8dc"},{coat:"#3b3b40",low:"#222226",hair:"#6f6a64"},
 {coat:"#7b6349",low:"#4a3a2a",hair:"#3a2a1f",man:"#19191c"},{coat:"#2f3c34",low:"#1c241f",hair:"#8e8880"},{coat:"#28334b",low:"#18202f",hair:"#2a221c",man:"#eee8dc"},
 {coat:"#4a3f36",low:"#2a241f",hair:"#2a221c"},{coat:"#38283c",low:"#21182a",hair:"#5a4030",man:"#eee8dc"}];
const YOUC={coat:"#c39a4e",low:"#8c6c33",hair:"#6b5025"};
const FDEFS=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="fgCope" x1="0" x2="1"><stop offset="0" stop-color="#c3b69d"/><stop offset=".32" stop-color="#f1e9da"/><stop offset=".62" stop-color="#ece3d2"/><stop offset="1" stop-color="#bfb29a"/></linearGradient>
<linearGradient id="fgSur" x1="0" x2="1"><stop offset="0" stop-color="#cfc8b8"/><stop offset=".35" stop-color="#f8f4ec"/><stop offset=".65" stop-color="#f2eee5"/><stop offset="1" stop-color="#cdc5b4"/></linearGradient>
<linearGradient id="fgGold" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f4dc9a"/><stop offset=".55" stop-color="#d2a95a"/><stop offset="1" stop-color="#9a7434"/></linearGradient>
<linearGradient id="fgGoldH" x1="0" x2="1"><stop offset="0" stop-color="#a47c3a"/><stop offset=".5" stop-color="#f2d995"/><stop offset="1" stop-color="#a47c3a"/></linearGradient>
<linearGradient id="fgCas" x1="0" x2="1"><stop offset="0" stop-color="#0c0c0f"/><stop offset=".45" stop-color="#26262c"/><stop offset="1" stop-color="#0c0c0f"/></linearGradient>
<radialGradient id="fgFlame" cx=".5" cy=".6" r=".6"><stop offset="0" stop-color="#fff8dc"/><stop offset=".45" stop-color="#ffd27a"/><stop offset="1" stop-color="#ff9a3a" stop-opacity="0"/></radialGradient>
<radialGradient id="fgGlow"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".75"/><stop offset=".4" stop-color="#ffcf7a" stop-opacity=".22"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>
<radialGradient id="fgHost" cx=".45" cy=".4"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#ece0c2"/></radialGradient>
</defs></svg>`;
const E=(cx,cy,rx,ry,f,o="")=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${o}/>`;
const P=(d,f,o="")=>`<path d="${d}" fill="${f}" ${o}/>`;
const L=(d,c,w,o="")=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
/* ---- shared props ---- */
function flame(x,y,s=1){return `<g class="fl" style="transform-origin:${x}px ${y+3}px">${E(x,y-2*s,9*s,9*s,"url(#fgGlow)")}${P(`M${x},${y-6*s} C${x+2.4*s},${y-2.5*s} ${x+2.2*s},${y+1.2*s} ${x},${y+1.6*s} C${x-2.2*s},${y+1.2*s} ${x-2.4*s},${y-2.5*s} ${x},${y-6*s}Z`,"url(#fgFlame)")}${E(x,y-.4*s,.8*s,1.5*s,"#fffbe8")}</g>`}
function torch(x,yh){return L(`M${x},-18 V${yh-118}`,"#b8914a",2.4)+E(x,yh-118,4.2,1.3,FC.gold)+P(`M${x-2.4},${yh-131} h4.8 v13 h-4.8Z`,"#f8f3e6")+flame(x,yh-134,1.1)}
function proCross(x,yh){const t=yh-150;return L(`M${x},-14 V${t+12}`,"#b8914a",2.6)+`<g>${P(`M${x-1.8},${t-2} h3.6 v26 h-3.6Z M${x-11},${t+5} h22 v3.4 h-22Z`,"url(#fgGold)")}${E(x,t+6.7,3,3,FC.goldL)}${L(`M${x},${t+3} v14 M${x-6},${t+7} L${x},${t+9} L${x+6},${t+7}`,"#8a6a32",1)}</g>`+E(x,t+26,3.6,1.6,FC.gold)}
function thurible(hx,hy){return `<g class="thur" style="transform-origin:${hx}px ${hy}px">${L(`M${hx},${hy} V${hy+24}`,"#c9a75e",.7)}${L(`M${hx-1.5},${hy+1} L${hx-3.5},${hy+24} M${hx+1.5},${hy+1} L${hx+3.5},${hy+24}`,"#c9a75e",.5)}${P(`M${hx-5},${hy+24} Q${hx},${hy+18} ${hx+5},${hy+24} Q${hx+5.5},${hy+31} ${hx},${hy+32.5} Q${hx-5.5},${hy+31} ${hx-5},${hy+24}Z`,"url(#fgGold)")}${E(hx,hy+24.5,5.4,1.3,FC.goldD)}</g>`}
function bell(hx,hy){return `<g class="bel" style="transform-origin:${hx}px ${hy}px">${L(`M${hx},${hy} v3`,FC.goldD,1.2)}${P(`M${hx-4},${hy+10} Q${hx-4},${hy+2} ${hx},${hy+2} Q${hx+4},${hy+2} ${hx+4},${hy+10}Z`,"url(#fgGold)")}${E(hx,hy+10,4.8,1.1,FC.goldD)}</g>`}
function monstrance(cx,cy,s=1,side=false){let r="";const N=28;for(let i=0;i<N;i++){const a=i/N*Math.PI*2,l=(i%2?12.5:17)*s,w=(i%2?1:1.5)*s;const ux=Math.cos(a)*(side?.32:1),uy=Math.sin(a);
  r+=`<path d="M${(cx+ux*6.5*s-uy*w*.5).toFixed(2)},${(cy+uy*6.5*s+ux*w*.5).toFixed(2)} L${(cx+ux*l).toFixed(2)},${(cy+uy*l).toFixed(2)} L${(cx+ux*6.5*s+uy*w*.5).toFixed(2)},${(cy+uy*6.5*s-ux*w*.5).toFixed(2)}Z" fill="url(#fgGold)"/>`}
 const rx=side?2.4*s:7.4*s,rx2=side?1.7*s:5.6*s;
 return `<g class="mon">${E(cx,cy,26*s,26*s,"url(#fgGlow)")}${r}${E(cx,cy,rx,7.4*s,"url(#fgGold)")}${E(cx,cy,rx2,5.6*s,"url(#fgHost)")}${L(`M${cx},${cy+7.4*s} V${cy+22*s}`,"#c9a157",2.2*s)}${E(cx,cy+15*s,2.6*s,1.8*s,FC.gold)}${P(`M${cx-6*s},${cy+24*s} Q${cx},${cy+19*s} ${cx+6*s},${cy+24*s}Z`,"url(#fgGold)")}${P(`M${cx-1.1*s},${cy-27*s} h${2.2*s} v${8*s} h${-2.2*s}Z M${cx-3.4*s},${cy-24.6*s} h${6.8*s} v${2*s} h${-6.8*s}Z`,"url(#fgGold)")}</g>`}
/* ---- heads ---- */
const headBack=(x,y,c)=>E(x,y,6.3,7.5,c.hair)+E(x-6.1,y+1,1.1,1.9,FC.skinSh)+E(x+6.1,y+1,1.1,1.9,FC.skinSh);
const headFront=(x,y,c)=>E(x,y,6.1,7.4,FC.skin)+P(`M${x-6.4},${y-1} C${x-6.6},${y-9.6} ${x+6.6},${y-9.6} ${x+6.4},${y-1} C${x+4.6},${y-5.5} ${x-4.6},${y-5.5} ${x-6.4},${y-1}Z`,c.hair)+E(x,y+5.6,3.6,1.6,FC.skinSh,'opacity=".35"');
const headSide=(x,y,c)=>P(`M${x-5.6},${y} C${x-5.8},${y-8.6} ${x+5.4},${y-9.2} ${x+6.2},${y-2} L${x+7.6},${y+1.6} L${x+6},${y+2.4} C${x+5.6},${y+6} ${x+3},${y+7.6} ${x},${y+7.4} C${x-3.6},${y+7.2} ${x-5.6},${y+4} ${x-5.6},${y}Z`,FC.skin)+P(`M${x-5.9},${y+2} C${x-6.6},${y-9} ${x+5},${y-10.2} ${x+6.2},${y-3} C${x+2.4},${y-5.6} ${x-.6},${y-4.6} ${x-1.6},${y+.4} C${x-2.2},${y+3.4} ${x-4},${y+5} ${x-5.9},${y+2}Z`,c.hair);
/* mantilla (lace veil) */
const mantBack=(y,c)=>P(`M-7.4,${y-6.5} C-4,${y-11} 4,${y-11} 7.4,${y-6.5} L12.5,${y+17} Q0,${y+22} -12.5,${y+17}Z`,c,'opacity=".93"')+L(`M-12.5,${y+17} Q0,${y+22} 12.5,${y+17}`,c==="#19191c"?"#3a3a3e":"#cfc7b6",1,'stroke-dasharray="1 1.4"');
const mantFront=(y,c)=>P(`M-7.6,${y-4} C-7,${y-11} 7,${y-11} 7.6,${y-4} L10.5,${y+12} L7,${y+12} L6,${y} C4,${y-5} -4,${y-5} -6,${y} L-7,${y+12} L-10.5,${y+12}Z`,c,'opacity=".95"');
const mantSide=(x,y,c)=>P(`M${x-7},${y+1} C${x-7},${y-10} ${x+5},${y-11} ${x+6.4},${y-3.4} L${x+3},${y-2.6} C${x},${y-3} ${x-2},${y+3} ${x-3},${y+9} L${x-6},${y+17} L${x-11},${y+14}Z`,c,'opacity=".95"');
/* ===================== BACK ===================== */
function figBack(o){const k=o.kind,p=o.pose,c=o.c;let s="";
 const SH={stand:-81.5,walk:-81.5,bow:-78,genu:-67,kneel:-59.5,kbow:-48}[p]??-81.5;const kneel=p==="kneel"||p==="kbow";const H=SH;
 // garment outline from shoulder line H down to hem
 const hemY=kneel?-1.5:p==="genu"?-3:-6.5;const hw=kneel?25.5:p==="genu"?23.5:24.5;
 const cope=`M-12.5,${H} C-5,${H-3} 5,${H-3} 12.5,${H} C17,${H+4.5} 18.6,${H+15} 19.6,${H+(hemY-H)*.38} C21,${H+(hemY-H)*.62} 23,${H+(hemY-H)*.82} ${hw},${hemY} Q0,${hemY+4} ${-hw},${hemY} C-23,${H+(hemY-H)*.82} -21,${H+(hemY-H)*.62} -19.6,${H+(hemY-H)*.38} C-18.6,${H+15} -17,${H+4.5} -12.5,${H}Z`;
 if(kneel||p==="genu"){s+=E(-7,-1.2,3.6,2.3,FC.shoe)+E(7,-1.2,3.6,2.3,FC.shoe)}
 if(k==="cope"){if(!kneel)s+=P(`M-15,${hemY} L15,${hemY} L14.4,-1 L-14.4,-1Z`,FC.alb)+E(-5,-.9,3.2,1.5,FC.shoe)+E(5,-.9,3.2,1.5,FC.shoe);
  s+=P(cope,"url(#fgCope)")+L(`M-6,${H+20} C-7,${H+40} -9,${hemY-18} -10,${hemY+1} M6,${H+20} C7,${H+40} 9,${hemY-18} 10,${hemY+1}`,FC.copeSh,.8,'opacity=".8"')+L(`M${-hw},${hemY} Q0,${hemY+4} ${hw},${hemY}`,FC.gold,1.3);
  const hb=H+(p==="kbow"?27:31);s+=P(`M-10.5,${H+.8} C-4,${H-1.2} 4,${H-1.2} 10.5,${H+.8} L9.5,${hb-10} C7,${hb-4} 3,${hb-.6} 0,${hb} C-3,${hb-.6} -7,${hb-4} -9.5,${hb-10}Z`,"url(#fgGold)")+P(`M-7.6,${H+3} L7.6,${H+3} L6.8,${hb-11} C5,${hb-6} 2,${hb-3.4} 0,${hb-3} C-2,${hb-3.4} -5,${hb-6} -6.8,${hb-11}Z`,"#efe1bd")+L(`M0,${H+7} v${hb-H-16} M-4,${H+12} h8`,FC.goldD,1.1)+E(0,hb+1.6,1.6,2,FC.gold);
  if(o.prop==="veil"||o.prop==="mon")s+=P(`M-14,${H+1} L-21,${H+30} L-15,${H+31} L-12,${H+6}Z M14,${H+1} L21,${H+30} L15,${H+31} L12,${H+6}Z`,"#f3ead5")+L(`M-21,${H+30} L-15,${H+31} M21,${H+30} L15,${H+31}`,FC.gold,1);
 } else if(k==="stole"||k==="server"){const sb=kneel?-14:p==="genu"?-30:-35;
  s+=P(`M-12,${sb-6} L12,${sb-6} L${kneel?14:13.5},${hemY+(kneel?0:5)} Q0,${hemY+(kneel?2:6.5)} ${kneel?-14:-13.5},${hemY+(kneel?0:5)}Z`,"url(#fgCas)");
  if(!kneel&&p!=="genu")s+=E(-5,-.9,3.2,1.5,FC.shoe)+E(5,-.9,3.2,1.5,FC.shoe);
  s+=P(`M-12.5,${H} C-5,${H-3} 5,${H-3} 12.5,${H} C15.5,${H+7} 17.6,${H+19} 19.6,${H+(sb-H)*.7} C20.4,${sb-5} 21.2,${sb-2} 21.8,${sb} Q0,${sb+4.4} -21.8,${sb} C-21.2,${sb-2} -20.4,${sb-5} -19.6,${H+(sb-H)*.7} C-17.6,${H+19} -15.5,${H+7} -12.5,${H}Z`,"url(#fgSur)")+L(`M-21.8,${sb} Q0,${sb+4.4} 21.8,${sb}`,FC.surSh,1.4,'stroke-dasharray="1.2 1.2"')+L(`M-5,${H+12} C-6,${H+22} -7,${sb-8} -8,${sb+2} M5,${H+12} C6,${H+22} 7,${sb-8} 8,${sb+2}`,FC.surSh,.8);
  s+=k==="stole"?L(`M-7,${H-.4} Q0,${H+3} 7,${H-.4}`,FC.vio,3.4):P(`M-4,${H-2.4} h8 v3 h-8Z`,FC.cas);
 } else {const lc=o.c;const coatEnd=kneel?-2:p==="genu"?-12:lc.man?-16:-30;
  if(!kneel&&p!=="genu"){s+=lc.man?P(`M-9,-16 L9,-16 L8,-3 L-8,-3Z`,lc.low)+E(-4.5,-1.4,3,1.6,FC.shoe)+E(4.5,-1.4,3,1.6,FC.shoe):P(`M-10,-31 L-1,-31 L-1.5,-2 L-8.5,-2Z M10,-31 L1,-31 L1.5,-2 L8.5,-2Z`,lc.low)+E(-5,-1.2,3.2,1.6,FC.shoe)+E(5,-1.2,3.2,1.6,FC.shoe)}
  s+=P(`M-12,${H} C-5,${H-2.6} 5,${H-2.6} 12,${H} C14.5,${H+8} 15,${H+24} ${kneel?16:14.5},${coatEnd} Q0,${coatEnd+2.4} ${kneel?-16:-14.5},${coatEnd} C-15,${H+24} -14.5,${H+8} -12,${H}Z`,lc.coat)+L(`M0,${H+5} V${coatEnd}`,"#000",.8,'opacity=".25"');
 }
 const hy=p==="kbow"?H+3:p==="bow"?H-5:H-9.5;
 if(p!=="kbow"){s+=P(`M-3,${H-1} h6 v-4 h-6Z`,FC.skinSh)+headBack(0,hy,k==="lay"?o.c:{hair:FC.hair});if(o.c.man&&k==="lay")s+=mantBack(hy,o.c.man)}
 else s+=E(0,H+1.5,6,3.2,k==="lay"?o.c.hair:FC.hair,'opacity=".9"');
 // props seen from behind
 const sh=SH;if(o.prop==="torch")s+=torch(15,sh+81.5)+E(14,sh+26,2.4,2.6,FC.skinSh);
 if(o.prop==="cross")s=proCross(0,sh+81.5)+s;
 if(o.prop==="thurible")s+=thurible(16,sh+30);
 if(o.prop==="mon")s=monstrance(0,sh-22,.9)+s;
 return s}
/* ===================== FRONT ===================== */
function figFront(o){const k=o.kind,p=o.pose,c=o.c;let s="";
 const SH={stand:-81.5,walk:-81.5,bow:-78,genu:-67,kneel:-59.5,kbow:-50}[p]??-81.5;const kneel=p==="kneel"||p==="kbow";const H=SH;
 const hemY=kneel?-1.5:p==="genu"?-3:-6.5;const hw=kneel?25:p==="genu"?23.5:24;
 const outline=`M-12.5,${H} C-5,${H-3} 5,${H-3} 12.5,${H} C17,${H+4.5} 18.6,${H+15} 19.6,${H+(hemY-H)*.38} C21,${H+(hemY-H)*.62} 23,${H+(hemY-H)*.82} ${hw},${hemY} Q0,${hemY+3} ${-hw},${hemY} C-23,${H+(hemY-H)*.82} -21,${H+(hemY-H)*.62} -19.6,${H+(hemY-H)*.38} C-18.6,${H+15} -17,${H+4.5} -12.5,${H}Z`;
 const hy=p==="kbow"?H+4:p==="bow"?H-4:H-9.5;
 if(k==="cope"){if(!kneel)s+=P(`M-15,${hemY} L15,${hemY} L14.4,-1 L-14.4,-1Z`,FC.alb)+E(-5,-1,3.3,1.7,FC.shoe)+E(5,-1,3.3,1.7,FC.shoe);
  s+=P(outline,"url(#fgCope)")+P(`M-3,${H-1} L3,${H-1} L9,${hemY+1.5} L-9,${hemY+1.5}Z`,FC.alb)+L(`M-3.4,${H} L-9.6,${hemY+1.5} M3.4,${H} L9.6,${hemY+1.5}`,"url(#fgGold)",4.2)+P(`M-5,${H+5} h10 v5 h-10Z`,"url(#fgGold)")+L(`M${-hw},${hemY} Q0,${hemY+3} ${hw},${hemY}`,FC.gold,1.2);
  if(o.prop==="mon"||o.prop==="veil"){s+=P(`M-13,${H+.5} C-14,${H+12} -11,${H+20} -6,${H+24} L6,${H+24} C11,${H+20} 14,${H+12} 13,${H+.5} C8,${H-2.4} -8,${H-2.4} -13,${H+.5}Z`,"#f3ead5")+L(`M-6,${H+24} L6,${H+24}`,FC.gold,1.4)+L(`M-13,${H+.5} C-14,${H+12} -11,${H+20} -6,${H+24} M13,${H+.5} C14,${H+12} 11,${H+20} 6,${H+24}`,FC.gold,.9)}
  else s+=E(0,H+24,2.7,4.4,FC.skin)+L(`M-1,${H+20.5} v7 M1,${H+20.5} v7`,FC.skinSh,.5);
 } else if(k==="stole"||k==="server"){const sb=kneel?-14:p==="genu"?-30:-35;
  s+=P(`M-12,${sb-6} L12,${sb-6} L${kneel?14:13.5},${hemY+(kneel?0:5)} Q0,${hemY+(kneel?2:6.5)} ${kneel?-14:-13.5},${hemY+(kneel?0:5)}Z`,"url(#fgCas)")+L(`M0,${sb} V${hemY+4}`,"#3a3a42",.6,'stroke-dasharray=".8 2"');
  if(!kneel&&p!=="genu")s+=E(-5,-1,3.3,1.7,FC.shoe)+E(5,-1,3.3,1.7,FC.shoe);
  s+=P(`M-12.5,${H} C-5,${H-3} 5,${H-3} 12.5,${H} C15.5,${H+7} 17.6,${H+19} 19.6,${H+(sb-H)*.7} C20.4,${sb-5} 21.2,${sb-2} 21.8,${sb} Q0,${sb+4.4} -21.8,${sb} C-21.2,${sb-2} -20.4,${sb-5} -19.6,${H+(sb-H)*.7} C-17.6,${H+19} -15.5,${H+7} -12.5,${H}Z`,"url(#fgSur)")+L(`M-21.8,${sb} Q0,${sb+4.4} 21.8,${sb}`,FC.surSh,1.4,'stroke-dasharray="1.2 1.2"')+P(`M-3.6,${H-2} L3.6,${H-2} L2.4,${H+4} L-2.4,${H+4}Z`,FC.cas);
  if(k==="stole")s+=L(`M-4,${H} L-6,${sb+14} M4,${H} L6,${sb+14}`,FC.vio,3.6)+L(`M-7.6,${sb+12} h3.4 M4.2,${sb+12} h3.4`,FC.gold,1);
  if(o.prop==="book")s+=P(`M-10,${H+18} L0,${H+20} L10,${H+18} L10,${H+30} L0,${H+32} L-10,${H+30}Z`,"#f3ecdb")+L(`M0,${H+20} V${H+32}`,"#b6a888",.8)+P(`M-10.6,${H+30} L0,${H+32.6} L10.6,${H+30} L10.6,${H+31.4} L0,${H+34} L-10.6,${H+31.4}Z`,"#7a1f24")+E(-11,H+27,2.3,2.6,FC.skin)+E(11,H+27,2.3,2.6,FC.skin);
  else if(!o.prop||o.prop==="none")s+=E(0,H+24,2.7,4.4,FC.skin);
 } else {const lc=o.c;const coatEnd=kneel?-2:p==="genu"?-12:lc.man?-16:-30;
  if(!kneel&&p!=="genu"){s+=lc.man?P(`M-9,-16 L9,-16 L8,-3 L-8,-3Z`,lc.low)+E(-4.5,-1.4,3.1,1.7,FC.shoe)+E(4.5,-1.4,3.1,1.7,FC.shoe):P(`M-10,-31 L-1,-31 L-1.5,-2 L-8.5,-2Z M10,-31 L1,-31 L1.5,-2 L8.5,-2Z`,lc.low)+E(-5,-1.2,3.3,1.7,FC.shoe)+E(5,-1.2,3.3,1.7,FC.shoe)}
  s+=P(`M-12,${H} C-5,${H-2.6} 5,${H-2.6} 12,${H} C14.5,${H+8} 15,${H+24} ${kneel?16:14.5},${coatEnd} Q0,${coatEnd+2.4} ${kneel?-16:-14.5},${coatEnd} C-15,${H+24} -14.5,${H+8} -12,${H}Z`,lc.coat)+P(`M-3,${H-1} L0,${H+6} L3,${H-1}Z`,"#e9e2d4",'opacity=".75"')+E(0,H+25,2.6,4.2,FC.skin);
 }
 if(p!=="kbow"){s+=P(`M-2.8,${H-1} h5.6 v-4 h-5.6Z`,FC.skinSh)+headFront(0,hy,k==="lay"?o.c:{hair:FC.hair});if(k==="lay"&&o.c.man)s+=mantFront(hy,o.c.man)}
 else s+=P(`M-6,${H+1} C-6,${H-6} 6,${H-6} 6,${H+1}Z`,k==="lay"?o.c.hair:FC.hair);
 if(o.prop==="torch")s+=torch(15,H+81.5)+E(15,H+26,2.4,2.6,FC.skin);
 if(o.prop==="cross")s+=proCross(0,H+81.5)+E(0,H+24,2.6,3,FC.skin)+E(0,H+10,2.6,3,FC.skin);
 if(o.prop==="thurible")s+=thurible(14,H+27)+E(14,H+26,2.3,2.5,FC.skin);
 if(o.prop==="bell")s+=bell(12,H+22)+E(12,H+21,2.3,2.5,FC.skin);
 if(o.prop==="boat")s+=P(`M-6,${H+22} Q0,${H+27} 6,${H+22} L5,${H+20} L-5,${H+20}Z`,"url(#fgGold)");
 if(o.prop==="mon")s+=`<g class="mg">${monstrance(0,H-3,1)}</g>`;
 return s}
/* ===================== SIDE (facing right) ===================== */
function figSide(o){const k=o.kind,c=o.c;let p=o.pose;if((o.prop==="torch"||o.prop==="cross")&&p==="kbow")p="kneel";
 let lo="",up="";const kneel=p==="kneel"||p==="kbow";const hip=kneel?-31:p==="genu"?-36:-50;const L0=kneel?-59.5:p==="genu"?-67:-81.5;
 const rot=p==="kbow"?30:p==="bow"?17:0;const T=L0-hip;
 const longRobe=k==="cope";const robeC=k==="cope"?FC.alb:k==="lay"?c.low:"url(#fgCas)";
 // ---- lower body (static) ----
 if(kneel){lo+=E(-25.5,-2.6,2.7,2.4,FC.shoe);
  if(k==="cope")lo+=P(`M-9.5,-33 L12,-33 C13,-21 14,-11 15,-1 L-25,-1 Q-27.4,-5 -21,-8.6 C-14,-13 -11.4,-22 -9.5,-33Z`,"url(#fgCope)")+L(`M15,-1 L-25,-1`,FC.gold,1.1)+L(`M12,-33 C13,-21 14,-11 15,-1`,FC.gold,2.4);
  else lo+=P(`M-8,-33 C-9,-22 -9,-14 -7,-8 L-24,-7 Q-27,-3 -24,0 L13,0 Q15,-4 12,-12 C11,-20 10,-26 9,-33Z`,robeC);}
 else if(p==="genu"){lo+=P(`M-9,-38 C-10,-26 -9,-16 -7,-6 L-20,-5 Q-23,-2 -20,0 L-1,0 C1,-4 3,-9 6,-14 C9,-18 13,-20 16,-20 L17,-3 L16,0 L24,0 Q25,-2 22,-4 L21,-21 C20,-27 15,-30 11,-30 L9,-38Z`,robeC)+E(21,-1.3,4.6,1.8,FC.shoe);
  if(k==="cope")lo+=P(`M-11,-38 L11,-38 C13,-30 15,-22 17,-14 Q2,-10 -14,-12 C-13.6,-22 -12.6,-31 -11,-38Z`,"url(#fgCope)")+L(`M11,-38 C13,-30 15,-22 17,-14`,FC.gold,2.4)+L(`M-14,-12 Q2,-10 17,-14`,FC.gold,1);}
 else{const walk=p==="walk";
  if(k==="cope")lo+=P(`M-13,-8 L16,-8 L15,-1.5 L-12,-1.5Z`,FC.alb)+E(walk?14:12,-1.3,5.2,1.9,FC.shoe)+(walk?E(-9,-1.5,4.4,1.8,FC.shoe):"")+P(`M-12,-52 L11,-52 C13,-38 15,-22 17,-6.5 Q2,-3.5 -13.5,-6.5 C-14,-22 -13.4,-38 -12,-52Z`,"url(#fgCope)")+L(`M11,-52 C13,-38 15,-22 17,-6.5`,FC.gold,2.6)+L(`M-13.5,-6.5 Q2,-3.5 17,-6.5`,FC.gold,1.1)+L(`M2,-46 C3,-30 4,-18 5,-6`,FC.copeSh,.8);
  else if(k==="lay"&&!c.man)lo+=P(`M-9,-52 L7,-52 L8,-3 L1,-3 L0,-30 L-2,-3 L-9,-3Z`,robeC)+E(walk?10:6,-1.4,4.6,1.8,FC.shoe)+E(walk?-8:-4,-1.4,4.4,1.8,FC.shoe);
  else lo+=P(`M-10,-52 L10,-52 C12,-34 ${walk?15:14},-16 ${walk?17:15},-2.5 Q2,-.5 ${walk?-14:-12.5},-2.5 C-12.5,-18 -12,-34 -10,-52Z`,robeC)+E(walk?14:11.5,-1.3,5.2,1.9,FC.shoe)+(walk?E(-10,-1.5,4.4,1.8,FC.shoe):"");}
 // ---- upper body (drawn with the hip at 0,0; rotates for a bow) ----
 if(k==="cope"){up+=P(`M-9,${T} C-2,${T-3} 7,${T-2} 10,${T+2} C12.4,${T+12} 12.6,-4 12.2,7 L-12.4,7 C-13.2,-4 -13,${T+12} -9,${T}Z`,"url(#fgCope)")+L(`M10,${T+2} C12.4,${T+12} 12.6,-4 12.2,7`,FC.gold,2.6)+P(`M-9,${T+1} C-14,${T+7} -14.6,${T+19} -10.6,${T+25} L-7,${T+23} C-9,${T+16} -8.6,${T+8} -6,${T+3}Z`,"url(#fgGold)")+L(`M2,${T+8} C3,${T+18} 3.4,-2 3.6,7`,FC.copeSh,.8);}
 else if(k==="stole"||k==="server"){const sb=T+45;up+=P(`M-9,${T} C-2,${T-3} 7,${T-2} 10,${T+2} C14,${T+15} 17,${T+30} 19,${sb} Q4,${sb+4} -14,${sb} C-12,${T+30} -11,${T+15} -9,${T}Z`,"url(#fgSur)")+L(`M-14,${sb} Q4,${sb+4} 19,${sb}`,FC.surSh,1.3,'stroke-dasharray="1.2 1.2"')+P(`M1,${T-2} h6 v3 h-6Z`,FC.cas);
  if(k==="stole")up+=L(`M5,${T} C8,${T+14} 9,${T+30} 10,${sb+10}`,FC.vio,3.2);}
 else{const ge=c.man?(kneel?28:20):(kneel?28:4);up+=P(`M-9,${T} C-2,${T-2.6} 7,${T-2} 10,${T+2} C12,${T+14} 12.6,${ge*.5} 13,${ge} L-11,${ge} C-11,${ge*.5} -11,${T+14} -9,${T}Z`,c.coat);}
 const sl=k==="cope"?"#e7dfcf":k==="lay"?shadeF(c.coat,-.12):"#efe9de";const arm=(d,w=5.4)=>L(d,sl,w);const hand=(x,y)=>E(x,y,2.3,2.5,FC.skin);const pr=o.prop;
 if(pr==="torch")up+=arm(`M2,${T+5} Q5,${T+16} 11,${T+20}`)+torch(13,T+81.5+hip-hip)+hand(13,T+20);
 else if(pr==="cross")up=proCross(13,T+81.5)+up+arm(`M2,${T+5} Q8,${T+8} 12,${T+4}`)+hand(13,T+4)+arm(`M2,${T+6} Q6,${T+18} 12,${T+20}`)+hand(13,T+20);
 else if(pr==="thurible")up+=arm(`M2,${T+5} Q5,${T+17} 9,${T+24}`)+hand(10,T+25)+thurible(10,T+26);
 else if(pr==="bell")up+=arm(`M2,${T+5} Q6,${T+16} 12,${T+20}`)+hand(13,T+20)+bell(14,T+21);
 else if(pr==="book")up+=arm(`M2,${T+5} Q6,${T+16} 12,${T+16}`)+P(`M11,${T+9} L19,${T+13} L18,${T+19} L10,${T+15}Z`,"#f3ecdb")+hand(13,T+17);
 else if(pr==="mon"||pr==="veil")up+=P(`M-6,${T+1} C3,${T-1} 12,${T+6} 18,${T+14} L19,${T+20} C12,${T+20} 4,${T+18} -4,${T+22}Z`,"#f3ead5")+L(`M18,${T+14} L19,${T+20}`,FC.gold,1.2)+(pr==="mon"?monstrance(19,T+2,.85,true):"");
 else up+=arm(`M2,${T+5} Q5,${T+17} 10,${T+18} Q13,${T+18} 15,${T+14}`)+P(`M14,${T+13.4} Q18,${T+9} 20.4,${T+4} Q21.6,${T+6} 19,${T+13} Q17,${T+15.5} 14,${T+15.5}Z`,FC.skin);
 up+=P(`M0,${T} L5,${T} L4.6,${T-5} L.4,${T-5}Z`,FC.skinSh)+headSide(2.4,T-11.8,k==="lay"?c:{hair:FC.hair});
 if(k==="lay"&&c.man)up+=mantSide(2.4,T-11.8,c.man);
 // the torch and the cross stay upright even if the bearer bows his head
 return lo+`<g transform="translate(0 ${hip}) rotate(${rot})">${up}</g>`}
function shadeF(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return "#"+[f(r),f(g),f(b)].map(v=>v.toString(16).padStart(2,"0")).join("")}
/* ---- the sprite: view = back | front | left | right ---- */
function fig(o){const view=o.view||"back";let inner=view==="back"?figBack(o):view==="front"?figFront(o):figSide(o);
 if(view==="left")inner=`<g transform="scale(-1 1)">${inner}</g>`;
 return `<svg viewBox="-40 -160 80 162" width="100%" height="100%" overflow="visible">${inner}</svg>`}

/* =====================================================================
   WORLD · a small Roman-rite church built from CSS 3D planes.
   Metres: x across (− Gospel/north, + Epistle/south), h up, z along the axis
   (altar front at z≈0, the nave runs toward +z). 1 m = SC px.
   ===================================================================== */
const SC=46;
let OUT=[];let LIGHT=[0,3.2,0.6];
function v3(x,h,z){return [x*SC,-h*SC,z*SC]}
function norm(a){const l=Math.hypot(...a);return [a[0]/l,a[1]/l,a[2]/l,l]}
function cross3(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
/* light falling on a face: a radial darkening centred where the light projects onto the plane */
function lightOn(P,U,V,lu,lv,N,mat){const L=v3(...LIGHT);const d=[L[0]-P[0],L[1]-P[1],L[2]-P[2]];
 const pu=d[0]*U[0]+d[1]*U[1]+d[2]*U[2],pv=d[0]*V[0]+d[1]*V[1]+d[2]*V[2],dn=Math.abs(d[0]*N[0]+d[1]*N[1]+d[2]*N[2])/SC;
 const facing=(d[0]*N[0]+d[1]*N[1]+d[2]*N[2])>0;
 const a0=Math.min(.58,.02+dn*.05+(facing?0:.2)),R=(7.5+dn*.8)*SC;const a1=Math.min(.9,a0+.6);
 return `radial-gradient(circle at ${pu.toFixed(0)}px ${pv.toFixed(0)}px,rgba(10,8,6,${a0.toFixed(2)}) 0,rgba(10,8,6,${((a0+a1)/2).toFixed(2)}) ${(R*.55).toFixed(0)}px,rgba(10,8,6,${a1.toFixed(2)}) ${R.toFixed(0)}px)`}
/* a rectangle: p corner, u width direction, v height direction (world metres) */
function face(p,u,v,mat,o={}){const P=v3(...p),U0=[u[0]*SC,-u[1]*SC,u[2]*SC],V0=[v[0]*SC,-v[1]*SC,v[2]*SC];
 const [ux,uy,uz,lu]=norm(U0),[vx,vy,vz,lv]=norm(V0);const N=norm(cross3([ux,uy,uz],[vx,vy,vz]));
 const lo=o.nolight?"":`--lo:${lightOn(P,[ux,uy,uz],[vx,vy,vz],lu,lv,N,mat)};`;
 OUT.push(`<div class="f m-${mat}${o.cls?" "+o.cls:""}"${o.id?` id="${o.id}"`:""} style="width:${lu.toFixed(1)}px;height:${lv.toFixed(1)}px;transform:matrix3d(${ux.toFixed(5)},${uy.toFixed(5)},${uz.toFixed(5)},0,${vx.toFixed(5)},${vy.toFixed(5)},${vz.toFixed(5)},0,${N[0].toFixed(5)},${N[1].toFixed(5)},${N[2].toFixed(5)},0,${P[0].toFixed(1)},${P[1].toFixed(1)},${P[2].toFixed(1)},1);${lo}${o.st||""}">${o.inner||""}</div>`)}
/* a box; mats = {t,f,b,l,r} or one material; skip = "tbflr" letters to omit */
function box(x0,x1,h0,h1,z0,z1,mats,o={}){const m=typeof mats==="string"?{t:mats,f:mats,b:mats,l:mats,r:mats}:mats;const sk=o.skip||"";const dx=x1-x0,dh=h1-h0,dz=z1-z0;const c=o.cls||"";
 if(!sk.includes("t"))face([x0,h1,z0],[dx,0,0],[0,0,dz],m.t||m.f,{cls:c+" o-t",...o.t});
 if(!sk.includes("f"))face([x0,h1,z1],[dx,0,0],[0,-dh,0],m.f,{cls:c+" o-f",...o.f});
 if(!sk.includes("b"))face([x1,h1,z0],[-dx,0,0],[0,-dh,0],m.b||m.f,{cls:c+" o-b"});
 if(!sk.includes("l"))face([x0,h1,z0],[0,0,dz],[0,-dh,0],m.l||m.f,{cls:c+" o-s"});
 if(!sk.includes("r"))face([x1,h1,z1],[0,0,-dz],[0,-dh,0],m.r||m.f,{cls:c+" o-s"})}
/* walls: one plane facing inward, so that from outside it disappears (a cut-away for free) */
function wallN(x,z0,z1,h0,h1,mat,o={}){face([x,h1,z1],[0,0,-(z1-z0)],[0,-(h1-h0),0],mat,o)}   // faces +x
function wallS(x,z0,z1,h0,h1,mat,o={}){face([x,h1,z0],[0,0,z1-z0],[0,-(h1-h0),0],mat,o)}      // faces −x
function wallE(z,x0,x1,h0,h1,mat,o={}){face([x0,h1,z],[x1-x0,0,0],[0,-(h1-h0),0],mat,o)}      // faces +z (toward the nave)
function wallW(z,x0,x1,h0,h1,mat,o={}){face([x1,h1,z],[-(x1-x0),0,0],[0,-(h1-h0),0],mat,o)}   // faces −z (toward the altar)
function floor(x0,x1,z0,z1,h,mat,o={}){face([x0,h,z0],[x1-x0,0,0],[0,0,z1-z0],mat,o)}
/* ---- the geography of the rite ---- */
const G={FOOT_H:.6,STEP:[[1.54,.30],[1.22,.45],[.9,.60]],RAIL_Z:4.82,PEW0:7.2,PEWD:1.0,PEWN:12,NAVE_Z1:22,
 stations:[]};
for(let i=0;i<7;i++)G.stations.push({n:i+1,x:-6.5,z:7+2*i,side:"N"});
for(let i=0;i<7;i++)G.stations.push({n:i+8,x:6.5,z:19-2*i,side:"SC"});
/* floor height under a point */
function hAt(x,z){if(z<-1.6||z>4.98)return 0;if(Math.abs(x)<=2.6&&z>=-1&&z<=.9)return .6;if(Math.abs(x)<=2.8&&z>=-1&&z<=1.22)return .45;if(Math.abs(x)<=3&&z>=-1&&z<=1.54)return .3;return .15}
const ROMN=["","I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","XIV"];
function buildWorld(o){OUT=[];LIGHT=o.light||[0,3.2,.6];const st=o.style;const H=o.wallH||9.5,HS=Math.min(H,8.2);const lent=o.lent;
 // ---------- floors ----------
 floor(-6.5,6.5,4.98,G.NAVE_Z1,0,"nave");
 floor(-.62,.62,4.98,G.NAVE_Z1-.6,.004,"runner");
 floor(-6.5,-4.95,6.4,20.2,.004,"aisle");floor(4.95,6.5,6.4,20.2,.004,"aisle");
 box(-4.5,4.5,0,.15,-1.6,4.98,{t:"sfloor",f:"riser",l:"riser",r:"riser",b:"riser"},{skip:"b"});
 // ---------- steps, footpace, carpet ----------
 box(-3,3,.15,.3,-1,1.54,{t:"step",f:"riser",l:"riser",r:"riser"},{skip:"b"});
 box(-2.8,2.8,.3,.45,-1,1.22,{t:"step",f:"riser",l:"riser",r:"riser"},{skip:"b"});
 box(-2.6,2.6,.45,.6,-1,.9,{t:"step",f:"riser",l:"riser",r:"riser"},{skip:"b"});
 floor(-1.7,1.7,-.05,.9,.603,"carpet");floor(-1.7,1.7,.9,1.22,.453,"carpet");floor(-1.7,1.7,1.22,1.54,.303,"carpet");
 face([-1.7,.6,.903],[3.4,0,0],[0,-.15,0],"carpetR");face([-1.7,.45,1.223],[3.4,0,0],[0,-.15,0],"carpetR");face([-1.7,.3,1.543],[3.4,0,0],[0,-.15,0],"carpetR");
 // ---------- altar ----------
 box(-1.5,1.5,.6,1.6,-.9,-.05,{t:"linen",f:lent?"frontalV":"frontal",l:"marble",r:"marble",b:"marble"});
 face([-1.52,1.605,-.03],[3.04,0,0],[0,-.12,0],"frontlet");
 box(-1.5,1.5,1.6,1.76,-.9,-.62,{t:"gradine",f:"gradineF",l:"gradineF",r:"gradineF"},{skip:"b"});
 box(-1.5,1.5,1.76,1.92,-.9,-.76,{t:"gradine",f:"gradineF",l:"gradineF",r:"gradineF"},{skip:"b"});
 // tabernacle with its veil, and the door that opens
 box(-.32,.32,1.6,2.28,-.88,-.42,{t:"gold",f:lent?"tabveilV":"tabveil",l:"gold",r:"gold"},{skip:"b"});
 box(-.36,.36,2.28,2.36,-.9,-.4,{t:"gold",f:"goldF",l:"goldF",r:"goldF"},{skip:"b"});
 OUT.push(`<div class="hinge" id="tabdoor" style="transform:translate3d(${(-.17*SC).toFixed(1)}px,${(-2.12*SC).toFixed(1)}px,${(-.415*SC).toFixed(1)}px)"><div class="f m-door" style="width:${(.34*SC).toFixed(1)}px;height:${(.38*SC).toFixed(1)}px;position:absolute;left:0;top:0"></div></div>`);
 face([-.17,2.12,-.425],[.34,0,0],[0,-.38,0],"tabinside",{nolight:true});
 if(!lent){// exposition throne with canopy
  box(-.42,.42,2.36,2.44,-.95,-.48,{t:"gold",f:"goldF",l:"goldF",r:"goldF"},{skip:"b"});
  face([-.42,3.3,-.93],[.84,0,0],[0,-.86,0],"thronebk");
  for(const x of [-.4,.36])box(x,x+.04,2.44,3.3,-.52,-.48,"gold",{skip:"b"});
  box(-.5,.5,3.3,3.42,-.98,-.44,{t:"gold",f:"valance",l:"goldF",r:"goldF"},{skip:"b"});}
 // ---------- reredos with the altarpiece ----------
 wallE(-1.0,-2.45,2.45,.6,5.75,"reredos");
 face([-.82,5.86,-.985],[1.64,0,0],[0,-2.12,0],"apframe");
 face([-.72,5.78,-.975],[1.44,0,0],[0,-1.92,0],"altarpiece");
 face([-2.6,6.6,-.99],[5.2,0,0],[0,-.85,0],"pediment");
 box(-2.55,2.55,5.75,5.92,-1.08,-.94,{t:"marble",f:"cornice",l:"cornice",r:"cornice"},{skip:"b"});
 // two angels on pedestals keep watch at the ends of the altar
 box(-2.35,-1.85,.6,1.35,-.85,-.35,{t:"marble",f:"pedestal",l:"pedestal",r:"pedestal"},{skip:"b"});
 box(1.85,2.35,.6,1.35,-.85,-.35,{t:"marble",f:"pedestal",l:"pedestal",r:"pedestal"},{skip:"b"});
 // ---------- credence, sacristy door ----------
 box(3.25,4.05,.15,1.02,.1,.85,{t:"linen",f:"credence",l:"credence",r:"credence"},{skip:"b"});
 wallS(4.498,2.5,3.7,.15,2.6,"door");
 // ---------- communion rail ----------
 for(const [a,b] of [[-4.5,-.62],[.62,4.5]]){box(a,b,.15,.22,4.68,4.98,{t:"marble",f:"marbleS",l:"marbleS",r:"marbleS"},{skip:"b"});
  face([a,.9,4.93],[b-a,0,0],[0,-.68,0],"balusters");face([b,.9,4.73],[a-b,0,0],[0,-.68,0],"balusters");
  box(a,b,.9,.99,4.66,4.99,{t:"railtop",f:"marbleS",l:"marbleS",r:"marbleS",b:"marbleS"});}
 // ---------- walls ----------
 const WM=st==="line"?"wall":"wall";
 wallN(-4.5,-1.6,4.98,.15,HS,"swall");wallS(4.5,-1.6,4.98,.15,HS,"swall");wallE(-1.6,-4.5,4.5,.15,HS,"ewall");
 wallN(-6.5,4.98,G.NAVE_Z1,0,H,"nwall");wallS(6.5,4.98,G.NAVE_Z1,0,H,"nwall");wallW(G.NAVE_Z1,-6.5,6.5,0,H,"nwall");
 if(o.arch){wallE(4.98,-6.5,-4.5,0,H,"arch");wallE(4.98,4.5,6.5,0,H,"arch");wallE(4.98,-4.5,4.5,6.6,H,"archtop")}
 // windows (sanctuary and nave)
 if(H>3){for(const z of [.2,3.0]){if(HS>6.8){face([-4.49,7.2,z+1.1],[0,0,-1.1],[0,-3.6,0],"window",{nolight:true});face([4.49,7.2,z],[0,0,1.1],[0,-3.6,0],"window",{nolight:true})}}
  for(const z of [10,14,18]){if(H>8){face([-6.49,8.4,z+.65],[0,0,-1.3],[0,-3.6,0],"window",{nolight:true});face([6.49,8.4,z-.65],[0,0,1.3],[0,-3.6,0],"window",{nolight:true})}}}
 // ---------- annotations of the plan ----------
 if(st==="line"){const lab=(x0,x1,z0,z1,h,t,cls="")=>floor(x0,x1,z0,z1,h,"label",{inner:`<span>${t}</span>`,nolight:true,cls});
  lab(-1.4,1.4,1.0,1.2,.605,o.lab.altar);lab(3.0,4.3,1.0,1.25,.16,o.lab.credence);lab(3.2,4.45,3.75,4.0,.16,o.lab.sacristy);
  lab(-2.6,2.6,5.08,5.32,.01,o.lab.rail);lab(-4.3,-2.4,3.5,3.75,.16,o.lab.gospel);lab(1.7,3.6,4.25,4.5,.16,o.lab.epistle);lab(-1.6,1.6,20.6,20.9,.01,o.lab.nave);
  for(const s of G.stations){const N=s.side==="N";const x0=N?-7.95:6.95;floor(x0,x0+1,s.z-.5,s.z+.55,.01,"stmap",{cls:"stn st"+s.n,id:"stf"+s.n,nolight:true});
   floor(N?-6.95:6.55,N?-6.55:6.95,s.z-.2,s.z+.2,.012,"stnum",{inner:`<b>${ROMN[s.n]}</b>`,nolight:true})}
  OUT.push(`<div class="f m-trail" id="trail" style="width:${(13*SC).toFixed(0)}px;height:${(24*SC).toFixed(0)}px;transform:matrix3d(1,0,0,0,0,0,1,0,0,-1,0,0,${(-6.5*SC).toFixed(1)},${(-.02*SC).toFixed(1)},${(-1.6*SC).toFixed(1)},1)"><svg viewBox="-6.5 -1.6 13 24" width="100%" height="100%" preserveAspectRatio="none" id="trailsvg"></svg></div>`)}
 if(st==="paper"){wallN(6.7,-1.6,G.NAVE_Z1,-.7,0,"cut");wallS(-6.7,-1.6,G.NAVE_Z1,-.7,0,"cut");wallN(4.6,-1.6,4.98,0,.15,"cut");wallS(-4.6,-1.6,4.98,0,.15,"cut")}
 // ---------- the fourteen stations ----------
 if(st!=="line")for(const s of G.stations){const N=s.side==="N";const x=N?-6.47:6.47;const z=s.z;const w=.78,h=.87;
  const fr=(xx,zz,ww,hh,m,extra={})=>N?face([xx,hh[0],zz+ww/2],[0,0,-ww],[0,-(hh[0]-hh[1]),0],m,extra):face([xx,hh[0],zz-ww/2],[0,0,ww],[0,-(hh[0]-hh[1]),0],m,extra);
  fr(x,z,w+.14,[2.95,1.94],"stframe",{cls:"stn",id:"stf"+s.n});fr(N?x+.012:x-.012,z,w,[2.88,2.01],"stimg",{cls:"stn st"+s.n,nolight:true});
  fr(N?x+.01:x-.01,z,.26,[3.4,2.98],"stcross",{nolight:true});
  fr(N?x+.01:x-.01,z,.36,[1.88,1.68],"stplaque",{inner:`<b>${ROMN[s.n]}</b>`,nolight:true});}
 // ---------- pews ----------
 if(o.pews!==false)for(let i=0;i<G.PEWN;i++){const zc=G.PEW0+i*G.PEWD;for(const [a,b,side] of [[-4.95,-.95,"N"],[.95,4.95,"SC"]]){
  const cls="pew pew"+side;box(a,b,0,.44,zc-.21,zc+.2,{t:"pewseat",f:"pew",l:"pewend",r:"pewend",b:"pew"},{cls});
  box(a,b,.44,.96,zc+.14,zc+.21,{t:"pewtop",f:"pewback",b:"pew",l:"pewend",r:"pewend"},{cls});
  floor(a+.05,b-.05,zc-.62,zc-.42,.12,"kneeler",{cls});
 }}
 return OUT.join("")}
/* =====================================================================
   BILLBOARDS · things that always face the camera (people, candles, the monstrance)
   ===================================================================== */
const BB=[];// {el,x,h,z,w,ht,tilt,show}
function candleSVG(stick,candle,lit){return `<svg viewBox="-10 ${-(stick+candle)-14} 20 ${stick+candle+14}" width="100%" height="100%" overflow="visible">
 <path d="M-5,0 Q-6,-2 -3,-4 L-1.5,${-stick*.35} Q-3,${-stick*.4} -1.4,${-stick*.45} L-1,${-stick+1} L-3.6,${-stick} L3.6,${-stick} L1,${-stick+1} L1.4,${-stick*.45} Q3,${-stick*.4} 1.5,${-stick*.35} L3,-4 Q6,-2 5,0Z" fill="url(#fgGold)"/>
 <rect x="-1.5" y="${-(stick+candle)}" width="3" height="${candle}" fill="#f7f1e2"/>${lit?flame(0,-(stick+candle)-2.4,.9):""}</svg>`}
function angelSVG(dir){return `<svg viewBox="-30 -96 60 98" width="100%" height="100%" overflow="visible"><g transform="scale(${dir} 1)">
 <path d="M-8,-60 C-30,-78 -30,-50 -18,-30 C-14,-40 -10,-50 -6,-56Z" fill="url(#fgGold)" opacity=".95"/><path d="M-6,-52 C-24,-60 -26,-38 -14,-22" fill="none" stroke="#9a7434" stroke-width=".8"/>
 <path d="M-9,-31 C-10,-22 -10,-14 -8,-8 L-24,-7 Q-27,-3 -24,0 L13,0 Q15,-4 12,-12 C11,-20 10,-26 9,-31Z" fill="url(#fgGold)"/>
 <path d="M-8,-60 C-2,-63 6,-62 9,-58 C12,-48 12,-38 11,-28 L-9,-28 C-10,-40 -10,-50 -8,-60Z" fill="url(#fgGold)"/>
 <ellipse cx="2" cy="-67" rx="6" ry="7" fill="url(#fgGold)"/><path d="M3,-57 Q7,-48 13,-46 L15,-52" fill="none" stroke="#c9a157" stroke-width="4" stroke-linecap="round"/>
 <path d="M15,-48 V-76" stroke="#b8914a" stroke-width="1.6"/><rect x="13.6" y="-84" width="2.8" height="8" fill="#f7f1e2"/>${flame(15,-86,.8)}</g></svg>`}
function lampSVG(){return `<svg viewBox="-12 -250 24 252" width="100%" height="100%" overflow="visible"><path d="M0,-250 V-26" stroke="#8a6d36" stroke-width=".8"/><path d="M-6,-26 L6,-26 L8,-14 Q0,-6 -8,-14Z" fill="url(#fgGold)"/><ellipse cx="0" cy="-17" rx="4.5" ry="6" fill="#c0302b" opacity=".9"/>${E(0,-18,14,14,"rgba(255,90,60,.18)")}${E(0,-19,1.6,2.6,"#ffe6b0")}</svg>`}
function crucifixSVG(){return `<svg viewBox="-14 -64 28 66" width="100%" height="100%" overflow="visible"><path d="M-1.4,-62 h2.8 v54 h-2.8Z M-12,-52 h24 v2.8 h-24Z" fill="url(#fgGold)"/><path d="M0,-50 v16 M-8,-49 Q0,-45 8,-49" stroke="#efe4c8" stroke-width="2" fill="none"/><circle cx="0" cy="-53" r="2" fill="#efe4c8"/><path d="M-6,0 Q0,-6 6,0Z M-1.4,-8 h2.8 v-2 h-2.8Z" fill="url(#fgGold)"/></svg>`}
function crownSVG(){return `<svg viewBox="-20 -30 40 31" width="100%" height="100%" overflow="visible"><path d="M-18,0 Q-14,-14 0,-18 Q14,-14 18,0Z" fill="url(#fgGold)"/><path d="M-1.2,-28 h2.4 v10 h-2.4Z M-4,-25 h8 v2 h-8Z" fill="url(#fgGold)"/><path d="M-18,0 Q0,-4 18,0" stroke="#8a6a32" stroke-width="1" fill="none"/></svg>`}
function glowSVG(c="255,214,140",a=.55){return `<div style="width:100%;height:100%;border-radius:50%;background:radial-gradient(closest-side,rgba(${c},${a}),rgba(${c},${a*.35}) 45%,rgba(${c},0))"></div>`}

/* =====================================================================
   ENGINE · camera, billboards, actors, tweens
   ===================================================================== */
const ENG={vp:null,w:null,cam:{T:[0,1.4,2],yaw:0,el:12,dist:12,P:800,oy:.44},from:null,to:null,t0:0,dur:0,yawMan:0,elMan:0,bbs:[],actors:{},raf:0,last:0,fx:{}};
const DEG=Math.PI/180,ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
function camPos(c){const y=(c.yaw+ENG.yawMan)*DEG,e=Math.max(-10,Math.min(88,c.el+ENG.elMan))*DEG;const fx=Math.sin(y)*Math.cos(e),fh=-Math.sin(e),fz=-Math.cos(y)*Math.cos(e);
 return {C:[c.T[0]-fx*c.dist,c.T[1]-fh*c.dist,c.T[2]-fz*c.dist],yaw:c.yaw+ENG.yawMan,el:Math.max(-10,Math.min(88,c.el+ENG.elMan))}}
function camApply(){const c=ENG.cam;const {C,yaw,el}=camPos(c);
 ENG.vp.style.perspective=c.P+"px";ENG.vp.style.perspectiveOrigin=`50% ${c.oy*100}%`;ENG.w.style.top=(c.oy*100)+"%";
 ENG.w.style.transform=`translateZ(${c.P}px) rotateX(${-el}deg) rotateY(${yaw}deg) translate3d(${(-C[0]*SC).toFixed(1)}px,${(C[1]*SC).toFixed(1)}px,${(-C[2]*SC).toFixed(1)}px)`;
 ENG.curYaw=yaw;ENG.curEl=el;ENG.curC=C}
function camGo(target,dur=2200){ENG.from=JSON.parse(JSON.stringify(ENG.cam));ENG.to=target;ENG.t0=performance.now();ENG.dur=dur;if(!dur){ENG.cam=JSON.parse(JSON.stringify(target));ENG.to=null}}
function lerp(a,b,t){return a+(b-a)*t}
function camTick(now){if(!ENG.to)return;const t=Math.min(1,(now-ENG.t0)/ENG.dur),k=ease(t),A=ENG.from,B=ENG.to;
 let dy=B.yaw-A.yaw;while(dy>180)dy-=360;while(dy<-180)dy+=360;
 ENG.cam={T:A.T.map((v,i)=>lerp(v,B.T[i],k)),yaw:A.yaw+dy*k,el:lerp(A.el,B.el,k),dist:Math.exp(lerp(Math.log(A.dist),Math.log(B.dist),k)),P:lerp(A.P,B.P,k),oy:lerp(A.oy,B.oy,k)};
 if(t>=1){ENG.cam=JSON.parse(JSON.stringify(B));ENG.to=null}}
/* ---------- billboards ---------- */
const RES=2.6;
function bbAdd(o){const el=document.createElement("div");el.className="bb"+(o.cls?" "+o.cls:"");el.style.width=(o.w*SC*RES).toFixed(1)+"px";el.style.height=(o.ht*SC*RES).toFixed(1)+"px";
 if(o.html)el.innerHTML=o.html;ENG.w.appendChild(el);const b={el,x:o.x,h:o.h,z:o.z,w:o.w,ht:o.ht,tilt:o.tilt||0,show:o.show!==false,op:1,id:o.id};ENG.bbs.push(b);if(o.id)ENG.fx[o.id]=b;return b}
function bbPlace(b){if(!b.show){if(b.el.style.display!=="none")b.el.style.display="none";return}if(b.el.style.display==="none")b.el.style.display="";
 const X=b.x*SC-b.w*SC*RES/2,Y=-b.h*SC-b.ht*SC*RES,Z=b.z*SC;const tilt=(ENG.tilt||0)+(b.tilt||0);
 b.el.style.transform=`translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,${Z.toFixed(1)}px) rotateY(${(-ENG.curYaw).toFixed(2)}deg)${tilt?` rotateX(${tilt.toFixed(1)}deg)`:""} scale(${(1/RES).toFixed(4)})`}
/* ---------- actors ---------- */
const FIGW=1.4,FIGH=2.835;
function actorAdd(id,o){const b=bbAdd({w:FIGW*(o.s||1),ht:FIGH*(o.s||1),x:o.x,h:hAt(o.x,o.z)-.035,z:o.z,cls:"act"+(o.you?" you":"")});b.el.innerHTML=`<div class="ly"></div><div class="ly" style="opacity:0"></div>`;
 const a=Object.assign({id,b,face:0,pose:"stand",prop:null,path:null,turn:null,key:"",cur:0,vis:true},o);a.c=o.c||LAY[0];ENG.actors[id]=a;return a}
function viewOf(a){let r=a.face-ENG.curYaw;while(r>180)r-=360;while(r<-180)r+=360;const ar=Math.abs(r);return ar<=50?"back":ar>=130?"front":r>0?"right":"left"}
function actorDraw(a,force){const view=viewOf(a);const pose=a.path?"walk":a.pose;const key=view+pose+a.prop+a.kind+(a.extra||"");if(key===a.key&&!force)return;
 const L=a.b.el.children;const nx=L[1-a.cur];nx.innerHTML=fig({kind:a.kind==="you"?"lay":a.kind,pose,view,prop:a.prop,c:a.c});
 const poseChanged=a.key&&a.key.slice(0,4)===key.slice(0,4)?false:true;nx.style.transition=a.key?"":"none";nx.style.opacity=1;L[a.cur].style.opacity=0;a.cur=1-a.cur;a.key=key;
 a.b.el.classList.toggle("walking",!!a.path)}
function actorTick(a,dt){if(a.path){const P=a.path;let rem=a.speed*dt;
  while(rem>0&&P.i<P.pts.length){const [tx,tz]=P.pts[P.i];const dx=tx-a.x,dz=tz-a.z,d=Math.hypot(dx,dz);
   if(d<1e-4){P.i++;continue}const st=Math.min(rem,d);a.x+=dx/d*st;a.z+=dz/d*st;rem-=st;const want=Math.atan2(dx,-dz)/DEG;a.face=turnToward(a.face,want,dt*360);if(st>=d)P.i++}
  if(P.i>=P.pts.length){a.path=null;if(P.face!=null)a.turn=P.face;if(P.then)P.then()}}
 if(a.turn!=null){a.face=turnToward(a.face,a.turn,dt*200);if(Math.abs(angDiff(a.face,a.turn))<.5){a.face=a.turn;a.turn=null}}
 const h=hAt(a.x,a.z);a.b.x=a.x;a.b.z=a.z;a.b.h=lerp(a.b.h,h-.035,Math.min(1,dt*9));a.b.show=a.vis}
function angDiff(a,b){let d=b-a;while(d>180)d-=360;while(d<-180)d+=360;return d}
function turnToward(a,b,max){const d=angDiff(a,b);return a+Math.max(-max,Math.min(max,d))}
/* commands; each one can be run animated or instantly (to jump to a step) */
const CMD={
 go(id,pts,o={},inst){const a=ENG.actors[id];if(inst){const l=pts[pts.length-1];a.x=l[0];a.z=l[1];a.b.h=hAt(a.x,a.z)-.035;if(o.face!=null)a.face=o.face;a.path=null;a.turn=null;return}
  a.path={pts:pts.map(p=>[p[0],p[1]]),i:0,face:o.face};a.speed=o.speed||1.15;
  const tr=document.getElementById("trailsvg");if(tr&&!a.faith){const d="M"+[[a.x,a.z],...pts].map(p=>p[0].toFixed(2)+","+p[1].toFixed(2)).join(" L");tr.insertAdjacentHTML("beforeend",`<path d="${d}" class="t${id}"/>`);const el=tr.lastElementChild;setTimeout(()=>el.remove(),9500)}},
 face(id,deg,o,inst){const a=ENG.actors[id];if(inst){a.face=deg;a.turn=null}else a.turn=deg},
 pose(id,p){const ids=Array.isArray(id)?id:[id];ids.forEach(i=>{const a=ENG.actors[i];if(a)a.pose=p})},
 prop(id,p){ENG.actors[id].prop=p},
 vis(id,v){ENG.actors[id].vis=v},
 cls(id,c,on){const a=ENG.actors[id];a&&a.b.el.classList.toggle(c,on)},
};
function run(cmd,inst){const [name,...args]=cmd;if(name==="fx")return FX[args[0]](...args.slice(1),inst);if(name==="go")return CMD.go(args[0],args[1],args[2]||{},inst);if(name==="face")return CMD.face(args[0],args[1],{},inst);CMD[name](...args,inst)}
/* ---------- loop ---------- */
function tick(now){const dt=Math.min(.05,(now-(ENG.last||now))/1000);ENG.last=now;camTick(now);camApply();
 for(const id in ENG.actors){const a=ENG.actors[id];actorTick(a,dt);actorDraw(a)}
 if(ENG.follow)ENG.follow();
 for(const b of ENG.bbs)bbPlace(b);ENG.raf=requestAnimationFrame(tick)}

/* ---------- texts ---------- */
/* SOURCE-ONLY RECONCILIATION: core v43.59.30, 11 Nov 2026. */
const T=(en,fr)=>({en,fr});
const SAL={la:["O salutaris Hostia,","quae caeli pandis ostium:","bella premunt hostilia,","da robur, fer auxilium.","Uni trinoque Domino","sit sempiterna gloria,","qui vitam sine termino","nobis donet in patria. Amen."],
 en:["O saving Victim, opening wide","the gate of heaven to man below!","Our foes press on from every side;","Thine aid supply, Thy strength bestow.","To Thy great Name be endless praise,","immortal Godhead, One in Three;","O grant us endless length of days","in our true native land with Thee. Amen."],
 fr:["Ô Victime salutaire,","qui nous ouvrez la porte du ciel :","l’ennemi nous presse de toutes parts,","donnez-nous la force, portez-nous secours.","Au Seigneur un et trine","soit la gloire éternelle ;","qu’il nous donne la vie sans fin","dans la patrie. Amen."]};
const TAN={hl:[1,6],la:["Tantum ergo Sacramentum","veneremur cernui:","et antiquum documentum","novo cedat ritui:","praestet fides supplementum","sensuum defectui.","Genitori, Genitoque","laus et iubilatio,","salus, honor, virtus quoque","sit et benedictio:","procedenti ab utroque","compar sit laudatio. Amen."],
 en:["Down in adoration falling,","lo! the sacred Host we hail;","lo! o’er ancient forms departing,","newer rites of grace prevail;","faith for all defects supplying,","where the feeble senses fail.","To the everlasting Father,","and the Son who reigns on high,","with the Holy Ghost proceeding","forth from Each eternally,","be salvation, honour, blessing,","might and endless majesty. Amen."],
 fr:["Un si grand Sacrement,","vénérons-le, prosternés ;","que l’ancienne Loi","cède au rite nouveau ;","que la foi supplée","à la faiblesse des sens.","Au Père et au Fils,","louange et jubilation,","salut, honneur et puissance","et bénédiction ;","à Celui qui procède de l’un et de l’autre,","égale louange. Amen."]};
const PANEM={la:["Panem de caelo praestitisti eis.","Omne delectamentum in se habentem."],en:["Thou didst give them bread from heaven.","Containing in itself all sweetness."],fr:["Vous leur avez donné le pain du ciel.","Qui renferme en lui toute délectation."]};
const COLL={la:"Oremus. Deus, qui nobis sub Sacramento mirabili passionis tuae memoriam reliquisti: tribue, quaesumus, ita nos Corporis et Sanguinis tui sacra mysteria venerari, ut redemptionis tuae fructum in nobis iugiter sentiamus. Qui vivis et regnas in saecula saeculorum. Amen.",
 en:"Let us pray. O God, who under a wonderful Sacrament hast left us a memorial of Thy Passion: grant us, we beseech Thee, so to venerate the sacred mysteries of Thy Body and Blood, that we may ever feel within us the fruit of Thy redemption. Who livest and reignest for ever and ever. Amen.",
 fr:"Prions. Ô Dieu, qui sous un sacrement admirable nous avez laissé le mémorial de votre Passion, accordez-nous, nous vous en prions, de vénérer de telle sorte les mystères sacrés de votre Corps et de votre Sang, que nous ressentions sans cesse en nous le fruit de votre rédemption. Vous qui vivez et régnez dans les siècles des siècles. Amen."};
const ADOR={la:["Adoremus in aeternum sanctissimum Sacramentum.","Laudate Dominum, omnes gentes: laudate eum, omnes populi.","Quoniam confirmata est super nos misericordia eius: et veritas Domini manet in aeternum.","Gloria Patri…"],
 en:["Let us adore for ever the most holy Sacrament.","O praise the Lord, all ye nations: praise Him, all ye people.","For His mercy is confirmed upon us: and the truth of the Lord remaineth for ever.","Glory be…"],
 fr:["Adorons à jamais le très saint Sacrement.","Louez le Seigneur, toutes les nations ; louez-le, tous les peuples.","Car sa miséricorde s’est affermie sur nous, et la vérité du Seigneur demeure éternellement.","Gloire au Père…"]};
const CV={la:"Christus vincit! Christus regnat! Christus imperat!",en:"Christ conquers! Christ reigns! Christ commands!",fr:"Le Christ vainc ! Le Christ règne ! Le Christ commande !"};
const PRAISES={en:["Blessed be God.","Blessed be His holy Name.","Blessed be Jesus Christ, true God and true Man.","Blessed be the Name of Jesus.","Blessed be His most Sacred Heart.","Blessed be His most Precious Blood.","Blessed be Jesus in the most holy Sacrament of the Altar.","Blessed be the Holy Ghost, the Paraclete.","Blessed be the great Mother of God, Mary most holy.","Blessed be her holy and Immaculate Conception.","Blessed be her glorious Assumption.","Blessed be the name of Mary, Virgin and Mother.","Blessed be Saint Joseph, her most chaste spouse.","Blessed be God in His Angels and in His Saints.","O Lord, send us many holy priests!"],
 fr:["Dieu soit béni.","Béni soit son saint Nom.","Béni soit Jésus-Christ, vrai Dieu et vrai homme.","Béni soit le Nom de Jésus.","Béni soit son très Sacré-Cœur.","Béni soit son très précieux Sang.","Béni soit Jésus au très saint Sacrement de l’autel.","Béni soit l’Esprit-Saint Paraclet.","Bénie soit l’auguste Mère de Dieu, la très sainte Vierge Marie.","Bénie soit sa sainte et immaculée Conception.","Bénie soit sa glorieuse Assomption.","Béni soit le nom de Marie, Vierge et Mère.","Béni soit saint Joseph, son très chaste époux.","Béni soit Dieu dans ses anges et dans ses saints.","Seigneur, envoyez-nous beaucoup de saints prêtres !"]};


const LIT=["Lord, have mercy on us.", "Christ, have mercy on us.", "Lord, have mercy on us.", "Christ, hear us.", "Christ, graciously hear us.", "God the Father of Heaven, have mercy on us.", "God the Son, Redeemer of the world, have mercy on us.", "God the Holy Ghost, have mercy on us.", "Holy Trinity, one God, have mercy on us.", "Heart of Jesus, Son of the Eternal Father, have mercy on us.", "Heart of Jesus, formed in the womb of the Virgin Mother by the Holy Ghost, have mercy on us.", "Heart of Jesus, united substantially with the Word of God, have mercy on us.", "Heart of Jesus, of infinite majesty, have mercy on us.", "Heart of Jesus, holy temple of God, have mercy on us.", "Heart of Jesus, tabernacle of the Most High, have mercy on us.", "Heart of Jesus, house of God and gate of Heaven, have mercy on us.", "Heart of Jesus, glowing furnace of charity, have mercy on us.", "Heart of Jesus, vessel of justice and love, have mercy on us.", "Heart of Jesus, full of goodness and love, have mercy on us.", "Heart of Jesus, abyss of all virtues, have mercy on us.", "Heart of Jesus, most worthy of all praise, have mercy on us.", "Heart of Jesus, King and centre of all hearts, have mercy on us.", "Heart of Jesus, in which are all the treasures of wisdom and knowledge, have mercy on us.", "Heart of Jesus, in which dwelleth all the fullness of the Divinity, have mercy on us.", "Heart of Jesus, in which the Father is well pleased, have mercy on us.", "Heart of Jesus, of whose fullness we have all received, have mercy on us.", "Heart of Jesus, desire of the eternal hills, have mercy on us.", "Heart of Jesus, patient and rich in mercy, have mercy on us.", "Heart of Jesus, rich to all who invoke Thee, have mercy on us.", "Heart of Jesus, fount of life and holiness, have mercy on us.", "Heart of Jesus, propitiation for our sins, have mercy on us.", "Heart of Jesus, saturated with revilings, have mercy on us.", "Heart of Jesus, crushed for our iniquities, have mercy on us.", "Heart of Jesus, made obedient unto death, have mercy on us.", "Heart of Jesus, pierced with a lance, have mercy on us.", "Heart of Jesus, source of all consolation, have mercy on us.", "Heart of Jesus, our life and resurrection, have mercy on us.", "Heart of Jesus, our peace and reconciliation, have mercy on us.", "Heart of Jesus, victim for our sins, have mercy on us.", "Heart of Jesus, salvation of those who hope in Thee, have mercy on us.", "Heart of Jesus, hope of those who die in Thee, have mercy on us.", "Heart of Jesus, delight of all saints, have mercy on us.", "Lamb of God, who takest away the sins of the world, spare us, O Lord.", "Lamb of God, who takest away the sins of the world, graciously hear us, O Lord.", "Lamb of God, who takest away the sins of the world, have mercy on us.", "℣. Jesus, meek and humble of heart.", "℟. Make our hearts like to Thine.", "Let us pray.", "Almighty and everlasting God, graciously regard the Heart of Thy well-beloved Son and the acts of praise and satisfaction which He renders Thee on behalf of us sinners, and through their merit grant pardon to us who implore Thy mercy in the name of Thy Son Jesus Christ, who liveth and reigneth with Thee in the unity of the Holy Spirit, world without end. Amen."];
const HUMAN=["Most sweet Jesus, Redeemer of the human race, look down upon us humbly prostrate before Thine altar. We are Thine, and Thine we wish to be; but, to be more surely united with Thee, behold each one of us freely consecrates himself today to Thy Most Sacred Heart.", "Many indeed have never known Thee; many too, despising Thy precepts, have rejected Thee. Have mercy on them all, most merciful Jesus, and draw them to Thy Sacred Heart. Be Thou King, O Lord, not only of the faithful who have never forsaken Thee, but also of the prodigal children who have abandoned Thee; grant that they may quickly return to their Father's house lest they die of wretchedness and hunger.", "Be Thou King of those who are deceived by erroneous opinions, or whom discord keeps aloof, and call them back to the harbour of truth and unity of faith, so that soon there may be but one flock and one Shepherd.", "Be Thou King of all those who are still involved in the darkness of idolatry or of Islamism, and refuse not to draw them into the light and kingdom of God. Turn Thine eyes of mercy towards the children of the race, once Thy chosen people: of old they called down upon themselves the Blood of the Saviour; may It now descend upon them a laver of redemption and of life.", "Grant, O Lord, to Thy Church assurance of freedom and immunity from harm; give peace and order to all nations, and make the earth resound from pole to pole with one cry: Praise to the Divine Heart that wrought our salvation; to It be glory and honour for ever. Amen."];

/* =====================================================================
   RITES · who does what, when.  Commands: [ms from the start of the step, name, ...args]
   Actors (Benediction): P priest in cope · M server (veil, bell) · T thurifer · A1 A2 torchbearers
   Actors (Way of the Cross): P priest in surplice and violet stole · C cross-bearer · A1 A2 acolytes
   The faithful: F0…F15 in the pews, and YOU.
   ===================================================================== */
/* ---------- the faithful ---------- */
const YOU_POS=[-2.45,8.7];
const FAITHFUL=[[-3.3,7.7,0],[1.7,7.7,1],[3.4,7.7,6],[-1.5,8.7,3],[2.6,8.7,4],[-3.9,9.7,5],[-1.6,9.7,2],[1.5,9.7,7],[3.3,9.7,0],[-2.8,10.7,1],[2.2,10.7,3],[-1.7,11.7,4],[3.6,11.7,5],[-3.6,12.7,6],[1.6,12.7,2],[-2.3,13.7,7],[2.9,13.7,1]];
/* ---------- Benediction · places ---------- */
const BP={door:[4.25,3.15],P:[0,1.66],M:[.78,1.86],T:[.42,2.62],A1:[-1.6,2.3],A2:[1.6,2.3],Ptop:[0,.32],Mtop:[.72,.42],
 Tinc:[.38,2.02],Minc:[.62,1.98]};
const enter=(id,dest,via,t0)=>[[t0,"vis",id,true],[t0,"go",id,[[4.25,3.15],[3.3,3.1],...via,dest],{face:0}]];
function incense(t,{again}={}){return [[t,"pose","P","stand"],[t,"pose","T","stand"],[t,"pose","M","stand"],[t+200,"go","T",[BP.Tinc],{face:-60}],[t+200,"go","M",[BP.Minc],{face:-40}],[t+200,"prop","M","boat"],
 [t+2200,"fx","smoke","T"],[t+3200,"pose","P","kneel"],[t+3300,"prop","T",null],[t+3300,"prop","P","thurible"],[t+3300,"fx","smoke","P"],
 [t+3700,"pose","P","kbow"],[t+4400,"pose","P","kneel"],[t+4500,"cls","P","incense",true],[t+8000,"cls","P","incense",false],[t+8100,"pose","P","kbow"],[t+8800,"pose","P","kneel"],
 [t+9000,"prop","P",null],[t+9000,"prop","T","thurible"],[t+9000,"fx","smoke","T"],[t+9200,"go","T",[BP.T],{face:0}],[t+9200,"go","M",[BP.M],{face:0}],[t+9200,"prop","M","bell"],
 [t+10800,"pose","T","kneel"],[t+10800,"pose","M","kneel"],[t+11000,"fx","haze",true],[t+11600,"fx","smoke",null]]}
const BEN={
 entry:{la:"Ingressus",t:T("The ministers come in","L’entrée des ministres"),you:"kneel",shot:"wide",dur:11000,
  who:T("The thurifer, the torchbearers, a server and the priest in a white cope come to the altar. At the foot all genuflect, then kneel.","Le thuriféraire, les céroféraires, un servant et le prêtre en chape blanche viennent à l’autel. Au pied de l’autel, tous font la génuflexion, puis s’agenouillent."),
  text:"entry",
  cmds:[...enter("T",BP.T,[[1.4,3.0]],0),...enter("A1",BP.A1,[[0,3.2]],700),...enter("A2",BP.A2,[[2.2,2.8]],1300),...enter("M",BP.M,[[1.6,2.3]],2100),...enter("P",BP.P,[[1.4,2.4]],2800),
   [7800,"pose",["P","M","T","A1","A2"],"genu"],[9000,"pose",["P","M","T","A1","A2"],"kneel"]]},
 proc:{la:"Processio",t:T("The procession","La procession"),you:"stand",shot:"nave",dur:15000,
  who:T("In the Christ the King programme a procession comes up the nave before the royal acclamations. The route here is a model: follow the actual local ceremonial.","Dans le programme du Christ-Roi, une procession remonte la nef avant les acclamations royales. Le parcours est un modèle : suivez le cérémonial local."),
  text:"proc",
  cmds:[[0,"fx","faith","pose","stand"],[0,"fx","faith","face",180],...["T","A1","A2","M","P"].map((id,i)=>[0,"place",id,[[0,21.2],[-.45,21.6],[.45,21.6],[0,22.4],[0,23.2]][i]]),...["T","A1","A2","M","P"].map(id=>[0,"vis",id,true]),
   [100,"go","T",[[0,5.3],[0,3.4],[.42,2.62]],{face:0}],[100,"go","A1",[[-.45,5.8],[-.45,3.6],[-1.6,2.3]],{face:0}],[100,"go","A2",[[.45,5.8],[.45,3.6],[1.6,2.3]],{face:0}],[600,"go","M",[[0,6.6],[0,3.8],[.78,1.86]],{face:0}],[1300,"go","P",[[0,7.6],[0,3.9],[0,1.66]],{face:0}],
   [3000,"fx","faith","face","P"],[13200,"pose",["P","M","T","A1","A2"],"genu"],[14200,"pose",["P","M","T","A1","A2"],"kneel"],[14300,"fx","faith","face",0],[14400,"fx","faith","pose","kneel"]]},
 expo:{la:"O salutaris Hostia",t:T("Exposition","L’exposition"),you:"kneel",shot:"altar",dur:15500,sch:"O salutaris Hostia",
  who:T("The priest goes up, opens the tabernacle, places the Host in the monstrance and sets it on the throne. More candles are lit. He comes down and kneels.","Le prêtre monte, ouvre le tabernacle, place l’Hostie dans l’ostensoir et l’expose sur le trône. On allume d’autres cierges. Il redescend et s’agenouille."),
  text:"expo",
  cmds:[[0,"pose",["P","M"],"stand"],[300,"go","P",[[0,1.1],BP.Ptop],{face:0}],[300,"go","M",[[.78,1.1],BP.Mtop],{face:0}],[2700,"fx","tab",true],[3700,"pose","P","genu"],[4600,"pose","P","stand"],[4700,"fx","mon","altar"],
   [6400,"fx","mon","throne"],[6400,"fx","glow",true],[6600,"fx","cand",true],[8200,"pose",["P","M"],"genu"],[9300,"pose",["P","M"],"stand"],[9500,"go","P",[[0,1.0],BP.P],{face:0}],[9500,"go","M",[[.78,1.1],BP.M],{face:0}],
   [12600,"pose",["P","M"],"kneel"],[13100,"pose","P","kbow"],[14300,"pose","P","kneel"]]},
 inc:{la:"Incensatio",t:T("The incensing","L’encensement"),you:"kneel",shot:"foot",dur:13200,
  who:T("The priest puts incense into the thurible, kneels, and incenses the Blessed Sacrament, bowing before and after.","Le prêtre met l’encens dans l’encensoir, s’agenouille et encense le Saint-Sacrement, en s’inclinant avant et après."),
  text:"inc",cmds:incense(0)},
 ador:{la:"Adoratio",t:T("Adoration","L’adoration"),you:"kneel",shot:"throne",dur:9000,
  who:T("All kneel in adoration. Silence, or chants and prayers proper to the occasion.","Tous sont à genoux en adoration. Silence, ou chants et prières propres à la circonstance."),text:"ador",cmds:[]},
 cv:{la:"Christus vincit",t:T("The royal acclamations","Les acclamations royales"),you:"kneel",shot:"throne",dur:8000,
  who:T("The royal acclamations are sung. The local petitions are not shown until an Institute leaflet confirms them.","On chante les acclamations royales. Les invocations locales ne sont pas affichées tant qu’un livret de l’Institut ne les confirme pas."),text:"cv",cmds:[]},
 lit:{la:"Litaniae Sacratissimi Cordis",t:T("Litany of the Sacred Heart","Litanies du Sacré-Cœur"),you:"kneel",shot:"wide",dur:9000,
  who:T("The Litany of the Sacred Heart, before the Consecration of the Human Race.","Les litanies du Sacré-Cœur, avant la consécration du genre humain."),text:"lit",cmds:[]},
 cons:{la:"Consecratio generis humani",t:T("Consecration of the Human Race","Consécration du genre humain"),you:"kneel",shot:"wide",dur:9000,
  who:T("The Consecration of the Human Race to the Sacred Heart is read before the Tantum ergo.","La consécration du genre humain au Sacré-Cœur est lue avant le Tantum ergo."),text:"cons",cmds:[]},
 tant:{la:"Tantum ergo",t:T("Tantum ergo","Tantum ergo"),you:"bow",shot:"foot",dur:17000,sch:"Tantum ergo",
  who:T("All bow profoundly at “veneremur cernui”. At “Genitori” the priest incenses the Blessed Sacrament again.","Tous s’inclinent profondément à « veneremur cernui ». À « Genitori », le prêtre encense de nouveau le Saint-Sacrement."),
  text:"tant",cmds:[[1200,"pose",["P","M","T"],"kbow"],[1200,"fx","faith","pose","kbow"],[4200,"pose",["P","M","T"],"kneel"],[4200,"fx","faith","pose","kneel"],...incense(5200)]},
 panem:{la:"Panem de caelo",t:T("Versicle and response","Verset et répons"),you:"kneel",shot:"foot",dur:6000,
  who:T("The versicle is sung and the faithful answer. All remain kneeling.","On chante le verset et les fidèles répondent. Tous restent à genoux."),text:"panem",cmds:[]},
 orem:{la:"Oremus",t:T("The collect","L’oraison"),you:"kneel",shot:"foot",dur:7000,
  who:T("The priest stands at the foot of the altar and sings the prayer; all others stay kneeling.","Le prêtre se lève au pied de l’autel et chante l’oraison ; tous les autres restent à genoux."),text:"orem",cmds:[[300,"pose","P","stand"]]},
 bless:{la:"Benedictio",t:T("The blessing","La bénédiction"),you:"bow",shot:"bless",dur:27000,silence:[11800,20000],
  who:T("The priest kneels and receives the humeral veil, goes up, takes the monstrance and turns to the people. In silence he makes the Sign of the Cross over them with the Blessed Sacrament.","Le prêtre s’agenouille et reçoit le voile huméral, monte, prend l’ostensoir et se tourne vers le peuple. En silence, il trace sur eux le signe de la croix avec le Saint-Sacrement."),
  text:"bless",
  cmds:[[0,"pose","P","kneel"],[0,"pose","M","stand"],[200,"go","M",[[.5,1.95]],{face:-90}],[1600,"prop","P","veil"],[2200,"go","M",[BP.M],{face:0}],[2600,"pose","P","stand"],[2700,"go","P",[[0,1.1],BP.Ptop],{face:0}],[2700,"pose","M","stand"],[2900,"go","M",[[.78,1.1],BP.Mtop],{face:0}],
   [5000,"pose","P","genu"],[6000,"pose","P","stand"],[6200,"fx","mon","altar"],[7800,"fx","mon","hid"],[7800,"prop","P","mon"],[8200,"face","P",180],[8200,"go","M",[[.95,.9],[1.05,1.7]],{face:0}],
   [10200,"pose",["M","T"],"kneel"],[10600,"fx","faith","pose","kbow"],[10600,"pose","T","kbow"],[11000,"cls","P","bless",true],[11200,"fx","bell"],[11400,"cls","T","incense",true],[11400,"fx","smoke","T"],
   [16400,"cls","P","bless",false],[16800,"cls","T","incense",false],[17000,"fx","faith","pose","kneel"],[17000,"pose","T","kneel"],[17300,"face","P",0],[19300,"fx","mon","altar"],[19300,"prop","P","veil"],[20100,"pose","P","genu"],[21100,"pose","P","stand"],
   [21300,"go","P",[[0,1.0],BP.P],{face:0}],[21300,"go","M",[[.78,1.1],BP.M],{face:0}],[24000,"pose",["P","M"],"kneel"],[25200,"prop","P",null],[25300,"fx","smoke",null]]},
 praise:{la:"Laudes divinae",t:T("The Divine Praises","Les Louanges divines"),you:"kneel",shot:"wide",dur:9000,
  who:T("The priest says each praise; all repeat it. The last invocation is the one the Institute adds.","Le prêtre dit chaque louange ; tous la répètent. La dernière invocation est celle qu’ajoute l’Institut."),text:"praise",cmds:[]},
 repo:{la:"Repositio",t:T("Reposition","La reposition"),you:"kneel",shot:"altar",dur:14500,
  who:T("The priest goes up and returns the Blessed Sacrament to the tabernacle, genuflects and closes it.","Le prêtre monte, remet le Saint-Sacrement au tabernacle, fait la génuflexion et le referme."),
  text:"repo",cmds:[[0,"pose",["P","M"],"stand"],[300,"go","P",[[0,1.1],BP.Ptop],{face:0}],[300,"go","M",[[.78,1.1],BP.Mtop],{face:0}],[2800,"pose","P","genu"],[3800,"pose","P","stand"],[4100,"fx","mon","altar"],[5600,"fx","glow",false],[6000,"fx","mon","hid"],
   [7000,"pose","P","genu"],[8000,"pose","P","stand"],[8300,"fx","tab",false],[8500,"fx","haze",false],[9300,"go","P",[[0,1.0],BP.P],{face:0}],[9300,"go","M",[[.78,1.1],BP.M],{face:0}],[12100,"pose",["P","M"],"kneel"],[13200,"fx","cand",false]]},
 out:{la:"Recessus",t:T("The ministers leave","Le départ des ministres"),you:"kneel",shot:"wide",dur:11000,
  who:T("The ministers rise, genuflect together and return to the sacristy.","Les ministres se lèvent, font ensemble la génuflexion et regagnent la sacristie."),text:"out",
  cmds:[[0,"pose",["P","M","T","A1","A2"],"stand"],[900,"pose",["P","M","T","A1","A2"],"genu"],[1900,"pose",["P","M","T","A1","A2"],"stand"],
   [2200,"go","A1",[[-1.6,3.0],[3.3,3.15],[4.4,3.15]]],[2200,"go","A2",[[1.6,3.0],[3.3,3.2],[4.4,3.2]]],[2900,"go","T",[[.42,3.0],[3.3,3.1],[4.4,3.1]]],[3500,"go","M",[[.78,2.6],[3.3,3.05],[4.4,3.05]]],[4100,"go","P",[[0,2.5],[3.3,3.1],[4.4,3.1]]],
   [8400,"vis","A1",false],[8400,"vis","A2",false],[8800,"vis","T",false],[9300,"vis","M",false],[9900,"vis","P",false],[10200,"fx","faith","pose","stand"]]}};
const BEN_ORD=["entry","expo","inc","ador","tant","panem","orem","bless","praise","repo","out"];
const BEN_CTK=["proc","expo","inc","ador","cv","lit","cons","tant","panem","orem","bless","praise","repo","out"];
/* ---------- Way of the Cross ---------- */
const ST_TITLES=AO_CANON.stationTitles;
const ST_MED={en:["Innocent, He accepts the sentence for my sake.","He embraces the Cross that my sins have made.","Weakened by the scourging, He falls, and rises to go on.","Their eyes meet: her sorrow and His are one.","A stranger, pressed into service, shares the weight of our salvation.","One act of courage and tenderness; He leaves His image on her veil.","He falls again, so that I may never despair of rising.","Weep not for Me, but for yourselves and for your children.","At the foot of Calvary He falls a third time, and still goes on.","Stripped of everything, He clothes us with grace.","The hands that blessed and healed are fastened to the wood.","Father, into Thy hands I commend My spirit.","The body of her Son is laid in Mary’s arms.","The stone is rolled across; the world waits in silence."],
 fr:["Innocent, il accepte la sentence à cause de moi.","Il embrasse la croix que mes péchés ont faite.","Affaibli par la flagellation, il tombe, et se relève pour continuer.","Leurs regards se croisent : sa douleur et celle de sa Mère ne font qu’une.","Un étranger, réquisitionné, porte avec lui le poids de notre salut.","Un seul geste de courage et de tendresse ; il laisse son visage sur le voile.","Il tombe encore, pour que je ne désespère jamais de me relever.","Ne pleurez pas sur moi, mais sur vous-mêmes et sur vos enfants.","Au pied du Calvaire il tombe une troisième fois, et poursuit encore.","Dépouillé de tout, il nous revêt de grâce.","Les mains qui bénissaient et guérissaient sont clouées au bois.","Père, entre tes mains je remets mon esprit.","Le corps de son Fils est déposé dans les bras de Marie.","La pierre est roulée ; le monde attend en silence."]};
const SM={la:["Stabat Mater dolorosa / iuxta crucem lacrimosa, / dum pendebat Filius.","Cuius animam gementem, / contristatam et dolentem / pertransivit gladius.","O quam tristis et afflicta / fuit illa benedicta / Mater Unigeniti!","Quae maerebat et dolebat, / pia Mater, dum videbat / Nati poenas incliti.","Quis est homo qui non fleret, / Matrem Christi si videret / in tanto supplicio?","Quis non posset contristari / Christi Matrem contemplari / dolentem cum Filio?","Pro peccatis suae gentis / vidit Iesum in tormentis / et flagellis subditum.","Vidit suum dulcem Natum / moriendo desolatum, / dum emisit spiritum.","Eia, Mater, fons amoris, / me sentire vim doloris / fac, ut tecum lugeam.","Fac, ut ardeat cor meum / in amando Christum Deum, / ut sibi complaceam.","Sancta Mater, istud agas, / Crucifixi fige plagas / cordi meo valide.","Tui Nati vulnerati, / tam dignati pro me pati, / poenas mecum divide.","Fac me tecum pie flere, / Crucifixo condolere, / donec ego vixero.","Iuxta crucem tecum stare, / et me tibi sociare / in planctu desidero."],
 en:["At the Cross her station keeping, / stood the mournful Mother weeping, / close to Jesus to the last.","Through her heart, His sorrow sharing, / all His bitter anguish bearing, / now at length the sword has passed.","O how sad and sore distressed / was that Mother, highly blest, / of the sole-begotten One!","Christ above in torment hangs; / she beneath beholds the pangs / of her dying glorious Son.","Is there one who would not weep, / whelmed in miseries so deep, / Christ’s dear Mother to behold?","Can the human heart refrain / from partaking in her pain, / in that Mother’s pain untold?","Bruised, derided, cursed, defiled, / she beheld her tender Child / all with bloody scourges rent.","For the sins of His own nation / saw Him hang in desolation, / till His spirit forth He sent.","O thou Mother, fount of love! / Touch my spirit from above; / make my heart with thine accord.","Make me feel as thou hast felt; / make my soul to glow and melt / with the love of Christ my Lord.","Holy Mother, pierce me through; / in my heart each wound renew / of my Saviour crucified.","Let me share with thee His pain, / who for all my sins was slain, / who for me in torments died.","Let me mingle tears with thee, / mourning Him who mourned for me, / all the days that I may live.","By the Cross with thee to stay, / there with thee to weep and pray, / is all I ask of thee to give."],
 fr:["Debout, la Mère douloureuse / se tenait en larmes près de la croix, / tandis que son Fils y pendait.","Son âme gémissante, / accablée et souffrante, / un glaive l’a transpercée.","Oh ! combien triste et affligée / fut la Mère bénie / du Fils unique !","Elle gémissait, elle souffrait, / la tendre Mère, en voyant / les tourments de son Fils.","Quel homme ne pleurerait / en voyant la Mère du Christ / dans un tel supplice ?","Qui pourrait sans tristesse / contempler la Mère du Christ / souffrant avec son Fils ?","Pour les péchés de son peuple, / elle vit Jésus dans les tourments, / livré aux fouets.","Elle vit son doux Fils / mourir abandonné, / quand il rendit l’esprit.","Ô Mère, source d’amour, / fais-moi sentir ta douleur, / que je pleure avec toi.","Fais que mon cœur brûle / d’amour pour le Christ mon Dieu, / afin de lui plaire.","Sainte Mère, daigne graver / les plaies du Crucifié / profondément en mon cœur.","De ton Fils blessé, / qui a tant voulu souffrir pour moi, / partage avec moi les peines.","Fais que je pleure avec toi, / que je compatisse au Crucifié / tant que je vivrai.","Me tenir près de la croix avec toi, / m’unir à toi dans les pleurs, / voilà ce que je désire."]};
const ADORAMUS={la:["Adoramus te, Christe, et benedicimus tibi.","Quia per sanctam crucem tuam redemisti mundum."],en:["We adore Thee, O Christ, and we bless Thee.","Because by Thy holy Cross Thou hast redeemed the world."],fr:["Nous vous adorons, ô Christ, et nous vous bénissons.","Parce que vous avez racheté le monde par votre sainte croix."]};
const MISERERE={la:["Miserere nostri, Domine.","Miserere nostri."],en:["Have mercy on us, O Lord.","Have mercy on us."],fr:["Ayez pitié de nous, Seigneur.","Ayez pitié de nous."]};
const WOC_OPEN=T("My Lord Jesus Christ, You have made this journey to die for me with love unutterable, and I have so many times ungratefully abandoned You. I love You with my whole heart, and because I love You, I repent sincerely of ever having offended You.","Mon Seigneur Jésus-Christ, vous avez fait ce chemin pour mourir pour moi avec un amour inexprimable, et je vous ai si souvent abandonné par ingratitude. Je vous aime de tout mon cœur et, parce que je vous aime, je me repens sincèrement de vous avoir jamais offensé.");
/* where the procession stands at each station: priest nearest the wall, the cross between the candles behind him */
function stPlaces(n){const s=G.stations[n-1];const N=s.side==="N";const sg=N?-1:1,f=N?-90:90;
 return {P:[sg*5.85,s.z],C:[sg*5.12,s.z],A1:[sg*5.12,s.z-.55*(N?1:-1)],A2:[sg*5.12,s.z+.55*(N?1:-1)],face:f}}
function walkTo(n,from){// a route through the aisles to station n
 const s=G.stations[n-1],N=s.side==="N";const pl=stPlaces(n);
 let via=[];if(from===0)via=N?[[0,4.6],[-1.2,5.6],[-5.5,6.0]]:[[0,4.6],[1.2,5.6],[5.5,6.0]];
 else{const p=G.stations[from-1];if(p.side!==s.side)via=[[(p.side==="N"?-5.5:5.5),20.8],[(N?-5.5:5.5),20.8]]}
 return {pl,via}}
const WOC={};const WOC_SEQ=["open"];
WOC.open={la:"Initium",t:T("Before the altar","Devant l’autel"),you:"kneel",shot:"wide",dur:9000,
 who:T("The cross between two candles, and the priest in surplice and violet stole, come before the altar. The priest kneels for the opening prayer; the cross and candles remain standing.","La croix entre deux cierges, et le prêtre en surplis et étole violette, viennent devant l’autel. Le prêtre s’agenouille pour la prière d’ouverture ; la croix et les cierges restent debout."),
 text:"open",cmds:[[0,"vis","C",true],[0,"vis","A1",true],[0,"vis","A2",true],[0,"vis","P",true],[0,"go","C",[[3.3,3.1],[0,2.6]],{face:0}],[0,"go","A1",[[3.3,2.6],[-.62,2.6]],{face:0}],[300,"go","A2",[[3.3,3.6],[.62,2.6]],{face:0}],[1500,"go","P",[[3.3,3.1],[0,1.7]],{face:0}],[6200,"pose","P","kneel"],[6200,"fx","faith","pose","kneel"]]};
for(let n=1;n<=14;n++){const {pl,via}=walkTo(n,n-1);const back=-0;
 const route=(o)=>[...via,[pl.C[0],pl.C[1]+o]];
 const N=G.stations[n-1].side==="N",dz=N?-1:1;// the procession walks toward +z on the north side, −z on the south
 WOC["w"+n]={la:"Stabat Mater · "+(n),t:T(n===1?"To the First Station":"To Station "+ROMN[n],n===1?"Vers la première station":"Vers la station "+ROMN[n]),you:"stand",shot:"walk"+n,dur:9000,
  who:T("The cross and candles lead; the priest follows. A verse of the Stabat Mater is sung on the way.","La croix et les cierges ouvrent la marche ; le prêtre suit. On chante une strophe du Stabat Mater en chemin."),text:"walk",n,
  cmds:[[0,"pose",["P","C","A1","A2"],"stand"],[0,"fx","faith","pose","stand"],[0,"fx","stn",n],[200,"go","C",[...via,pl.C],{face:pl.face,speed:1.0}],[200,"go","A1",[...via.map(p=>[p[0],p[1]]),pl.A1],{face:pl.face,speed:1.02}],[200,"go","A2",[...via.map(p=>[p[0],p[1]]),pl.A2],{face:pl.face,speed:1.0}],[1300,"go","P",[...via,pl.P],{face:pl.face,speed:1.05}],
   [1600,"fx","faith","face","stn"]]};
 WOC["s"+n]={la:"Statio "+ROMN[n],t:T(ST_TITLES.en[n-1],ST_TITLES.fr[n-1]),you:n===12?"kneel":"genuflect",shot:"st"+n,dur:11000,
  who:T(n===12?"All genuflect at Adoramus te, then kneel in silence: here Our Lord died.":"All genuflect as the priest says Adoramus te; the cross and candles remain standing.",n===12?"Tous font la génuflexion à Adoramus te, puis s’agenouillent en silence : ici, Notre-Seigneur est mort.":"Tous font la génuflexion quand le prêtre dit Adoramus te ; la croix et les cierges restent debout."),text:"station",n,
  cmds:[[0,"fx","stn",n],[0,"fx","faith","face","stn"],[600,"pose","P","genu"],[600,"fx","faith","pose","genu"],[2100,"pose","P",n===12?"kneel":"stand"],[2100,"fx","faith","pose",n===12?"kneel":"stand"]]};
 WOC_SEQ.push("w"+n,"s"+n)}
WOC.close={la:"Conclusio",t:T("Back at the altar","Retour à l’autel"),you:"kneel",shot:"wide",dur:12000,
 who:T("The procession returns to the altar; all kneel for the closing prayers.","La procession revient à l’autel ; tous s’agenouillent pour les prières de conclusion."),text:"close",
 cmds:[[0,"pose",["P","C","A1","A2"],"stand"],[0,"fx","stn",0],[0,"fx","faith","face",0],[200,"go","C",[[1.2,5.6],[0,4.6],[0,2.6]],{face:0}],[200,"go","A1",[[1.2,5.2],[-.1,4.6],[-.62,2.6]],{face:0}],[200,"go","A2",[[1.6,5.8],[.4,4.8],[.62,2.6]],{face:0}],[1400,"go","P",[[1.2,5.6],[0,4.6],[0,1.7]],{face:0}],[8600,"pose","P","kneel"],[8600,"fx","faith","pose","kneel"]]};
WOC_SEQ.push("close");

/* =====================================================================
   APP · four ways of seeing one rite
   ===================================================================== */
const $=s=>document.querySelector(s);
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const PROTOS=[["1","The model","The church as a small model, walls cut away, seen from above. Drag it to turn it. At each moment the camera moves to what matters: the throne, the foot of the altar, the station."],
 ["2","From your place","You are kneeling in the second pew. The view is yours: it lowers when you kneel and dips when you bow. At the Blessing you see the monstrance raised; at the stations you turn toward the wall."],
 ["3","The map","The sanctuary map, drawn in gold like an architect’s plan, with the figures standing on it. Every movement leaves its path on the floor, so you see where each one goes."],
 ["4","The section","A section through the church, like a plate in an old book of ceremonies: the rite seen from the side, on paper. At the Way of the Cross it turns to whichever wall the procession is facing."]];
let S={p:"1",rite:"ben",mode:"ord",lang:"en",i:0,play:true};let RT={};
try{Object.assign(S,JSON.parse(localStorage.getItem("ao_cer")||"{}"));RT=JSON.parse(localStorage.getItem("ao_cerr")||"{}")}catch(e){}
const save=()=>{try{localStorage.setItem("ao_cer",JSON.stringify(S));localStorage.setItem("ao_cerr",JSON.stringify(RT))}catch(e){}};
const V=o=>o?o[S.lang]:"";const FR=()=>S.lang==="fr";const LN=()=>FR()?"FRANÇAIS":"ENGLISH";
const STYLE={"1":"solid","2":"solid","3":"line","4":"paper"};
/* ---------- texts ---------- */
const hint=()=>'';
const swT=(la,v)=>`<div class="sw" data-sw><div class="st"><div class="a" lang="la">${esc(la)}</div><div class="b">${esc(v)}</div></div>${hint()}</div>`;
const lines=(L,hl)=>L.map((l,i)=>hl&&hl.includes(i)?`<span class="hl">${esc(l)}</span>`:esc(l)).join("<br>");
const swL=o=>`<div class="sw" data-sw><div class="st"><div class="a" lang="la">${lines(o.la,o.hl)}</div><div class="b">${lines(o[S.lang],o.hl)}</div></div>${hint()}</div>`;
const vrh=p=>`<b class="vr">℣</b>${esc(String(p[0]).replace(/^\s*(?:℣|V)\.?\s*/,''))}<br><b class="vr">℟</b>${esc(String(p[1]).replace(/^\s*(?:℟|R)\.?\s*/,''))}`;
const swVR=o=>`<div class="sw" data-sw><div class="st"><div class="a" lang="la">${vrh(o.la)}</div><div class="b">${vrh(o[S.lang])}</div></div>${hint()}</div>`;
/* Full prayer paragraphs in Claude's original Latin/vernacular switch component. */
const swFull=(latin,vern)=>{
 const a=String(latin).split(/\n\s*\n/),b=String(vern).split(/\n\s*\n/);
 if(a.length===b.length&&a.length>1)return a.map((x,i)=>swFull(x,b[i])).join('');
 return `<div class="sw" data-sw><div class="st"><div class="a" lang="la">${esc(latin).replace(/\n/g,"<br>")}</div><div class="b">${esc(vern).replace(/\n/g,"<br>")}</div></div>${hint()}</div>`;
};
const list=(items,last)=>`<div class="ls" data-ls data-i="0">${items.map((l,i)=>`<div class="li${i===0?" on":""}${last&&i===items.length-1?" last":""}">${esc(l)}${last&&i===items.length-1?`<small>${FR()?"INSTITUT DU CHRIST-ROI":"INSTITUTE OF CHRIST THE KING"}</small>`:""}</div>`).join("")}</div>`;
const note=t=>`<p class="nb">${esc(V(t))}</p>`;const foot=t=>`<p class="foot">${esc(V(t))}</p>`;
const enOnly=()=>FR()?`<div class="enonly">TEXTE ANGLAIS · TRADUCTION FRANÇAISE À FOURNIR</div>`:"";
function textFor(st){switch(st.text){
 case"entry":return note(T("Kneel and recollect yourself: you are about to adore Our Lord, really present in the Blessed Sacrament.","Agenouillez-vous et recueillez-vous : vous allez adorer Notre-Seigneur, réellement présent au Saint-Sacrement."))+foot(T("Follow the actual local ceremonial; the movements shown are a model, not a rubric.","Suivez le cérémonial local ; les mouvements montrés sont un modèle, non une rubrique."));
 case"proc":return note(T("Stand as the procession passes, then kneel when the ministers kneel at the altar.","Restez debout au passage de la procession, puis agenouillez-vous quand les ministres s’agenouillent à l’autel."));
 case"expo":return `<div class="cue">${FR()?"CHANTÉ":"SUNG"} · O SALUTARIS</div>`+swFull(AO_CANON.prayers.benediction_o_salutaris.la,AO_CANON.prayers.benediction_o_salutaris[S.lang]);
 case"inc":return note(T("The celebrant incenses the exposed Blessed Sacrament. Continue in adoration.","Le célébrant encense le Saint-Sacrement exposé. Restez en adoration."));
 case"ador":return note(T("Attend to the service and pray before the exposed Blessed Sacrament.","Suivez l’office et priez devant le Saint-Sacrement exposé."))+foot(T("Anima Christi and Spiritual Communion have their own readers; neither is imposed here.","L’Anima Christi et la communion spirituelle ont leur propre lecture ; aucune n’est imposée ici."));
 case"cv":return swFull(AO_CANON.christKingRoyalPraises2012.la,AO_CANON.christKingRoyalPraises2012[S.lang])+foot(STEPS_FOOT.cv);
 case"lit":return swFull(AO_CANON.sacredHeartLitany.la,AO_CANON.sacredHeartLitany[S.lang]);
 case"cons":return swFull(AO_CANON.christKingConsecration1959.la,AO_CANON.christKingConsecration1959[S.lang]);
 case"tant":return `<div class="cue">↓ ${FR()?"INCLINEZ-VOUS À « VENEREMUR CERNUI »":"BOW AT “VENEREMUR CERNUI”"}</div>`+swFull(AO_CANON.prayers.benediction_tantum_ergo.la,AO_CANON.prayers.benediction_tantum_ergo[S.lang]);
 case"panem":return swVR(AO_CANON.benedictionPanemVersicleResponse);
 case"orem":return swFull(AO_CANON.benedictionCollect.la,AO_CANON.benedictionCollect[S.lang]);
 case"bless":return `<div class="big">${FR()?"En silence":"In silence"}</div>`+note(T("No words are added: Christ blesses His people. Remain kneeling; bow as the monstrance traces the cross.","Aucune parole n’est ajoutée : c’est le Christ qui bénit son peuple. Restez à genoux ; inclinez-vous quand l’ostensoir trace la croix."))+foot(T("Bell and incense where customary. No sound is played.","Clochette et encens selon l’usage. Aucun son n’est joué."));
 case"praise":return list(AO_CANON.divinePraises1962ICKSP[S.lang],true);
 case"repo":return `<div class="cue">${FR()?"LÀ OÙ C’EST LA COUTUME":"WHERE LOCALLY CUSTOMARY"}</div>`+swFull(AO_CANON.prayers.benediction_adoremus_ps116.la,AO_CANON.prayers.benediction_adoremus_ps116[S.lang]);
 case"out":return note(T("Remain kneeling until the ministers have left.","Restez à genoux jusqu’au départ des ministres."));
 case"open":return note(WOC_OPEN)+foot(T("Then the cross, the candles and the priest set out for the First Station.","Puis la croix, les cierges et le prêtre partent vers la première station."));
 case"walk":{const n=S._st.n;const v={la:SM.la[n-1].split(" / "),en:SM.en[n-1].split(" / "),fr:SM.fr[n-1].split(" / ")};return `<div class="cue">STABAT MATER · ${n}</div>`+swL(v)}
 case"station":{const n=S._st.n;
  const ad=AO_CANON.stationConsiderationsAndPrayers,pr=AO_CANON.prayers;
  const latin=ad.la[n-1],vern=ad[S.lang][n-1];
  return `<div class="sttl">${swT(ST_TITLES.la[n-1],ST_TITLES[S.lang][n-1])}</div><div class="cue">⤓ ${FR()?"GÉNUFLEXION":"GENUFLECT"}${n===12?(FR()?" · PUIS À GENOUX":" · THEN KNEEL"):""}</div>`+
   swVR(AO_CANON.stationVR||ADORAMUS)+
   `<div class="cue">${FR()?"CONSIDÉRATION · SAINT ALPHONSE":"CONSIDERATION · ST ALPHONSUS"}</div>`+
   swFull(latin.consider,vern.consider)+
   `<div class="cue">${FR()?"PRIÈRE · SAINT ALPHONSE":"PRAYER · ST ALPHONSUS"}</div>`+
   swFull(latin.prayer,vern.prayer)+
   `<div class="cue">PATER NOSTER · AVE MARIA · GLORIA PATRI</div>`+
   ["foundations_our_father","foundations_hail_mary","foundations_glory_be"].map(id=>swFull(pr[id].la,pr[id][S.lang])).join("")+
   swVR(MISERERE)+`<button class="seep" data-view-st="${n}">${FR()?"VOIR LE TABLEAU":"SEE THE PAINTING"} ›</button>`}
 case"close":return note(T("Pray an Our Father, a Hail Mary and a Glory be for the intentions of the Holy Father.","Priez un Notre Père, un Je vous salue Marie et un Gloire au Père aux intentions du Saint-Père."))+["foundations_our_father","foundations_hail_mary","foundations_glory_be"].map(id=>swFull(AO_CANON.prayers[id].la,AO_CANON.prayers[id][S.lang])).join("")}
 return ""}
const STEPS_FOOT={cv:T("The local petitions appear only once an Institute leaflet confirms them.","Les invocations locales n’apparaîtront qu’une fois confirmées par un livret de l’Institut.")};
const YOUTXT={kneel:T("Kneel","À genoux"),bow:T("Kneel · bow profoundly","À genoux · inclinaison profonde"),stand:T("Stand","Debout"),genuflect:T("Genuflect · then stand","Génuflexion · puis debout")};
function youText(st){if(st.text==="bless")return T("Kneel · bow for the blessing","À genoux · inclinez-vous à la bénédiction");if(st.text==="tant")return T("Kneel · bow at veneremur cernui","À genoux · inclinez-vous à veneremur cernui");if(st.text==="proc")return T("Stand, then kneel","Debout, puis à genoux");if(st.n===12&&st.text==="station")return T("Genuflect · then kneel","Génuflexion · puis à genoux");return YOUTXT[st.you]||YOUTXT.kneel}
/* ---------- the sequence ---------- */
function seq(){return S.rite==="woc"?WOC_SEQ.map(k=>({k,...WOC[k]})):(S.mode==="ctk"?BEN_CTK:BEN_ORD).map(k=>({k,...BEN[k]}))}
/* ---------- the world for the current prototype ---------- */
let MON,GLOW,HAZE,SMOKE,CANDX=[],RINGFX;
function mount(instant=false){cancelAnimationFrame(ENG.raf);ENG.bbs=[];ENG.actors={};ENG.fx={};ENG.yawMan=0;ENG.elMan=0;
 const st=STYLE[S.p];const vp=$("#vp");vp.className="vp st-"+st+" p"+S.p;ENG.vp=vp;ENG.w=$("#w");
 const woc=S.rite==="woc";
 const LAB=FR()?{altar:"AUTEL",credence:"CRÉDENCE",sacristy:"SACRISTIE",rail:"TABLE DE COMMUNION",gospel:"CÔTÉ ÉVANGILE",epistle:"CÔTÉ ÉPÎTRE",nave:"NEF"}:{altar:"ALTAR",credence:"CREDENCE",sacristy:"SACRISTY",rail:"COMMUNION RAIL",gospel:"GOSPEL SIDE",epistle:"EPISTLE SIDE",nave:"NAVE"};
 ENG.w.innerHTML=buildWorld({style:st,wallH:S.p==="1"?2.4:S.p==="3"?.45:9.5,arch:S.p==="2",lent:woc,lab:LAB});
 // candles: six on the upper gradine, six more for the exposition
 const C6=[-.62,.62,-.98,.98,-1.34,1.34];CANDX=[];
 for(const x of C6)bbAdd({x,h:1.92,z:-.83,w:.2,ht:1.18,html:candleSVG(62,42,true)});
 if(!woc)for(const x of [-.5,.5,-.86,.86,-1.22,1.22])CANDX.push(bbAdd({x,h:1.76,z:-.69,w:.18,ht:.78,html:candleSVG(34,30,false)}));
 if(woc)bbAdd({x:0,h:2.36,z:-.66,w:.42,ht:.98,html:crucifixSVG()});
 bbAdd({x:-2.1,h:1.35,z:-.6,w:.6,ht:.98,html:angelSVG(1)});bbAdd({x:2.1,h:1.35,z:-.6,w:.6,ht:.98,html:angelSVG(-1)});
 if(!woc)bbAdd({x:0,h:3.42,z:-.71,w:.42,ht:.33,html:crownSVG()});
 bbAdd({x:-2.2,h:3.0,z:1.8,w:.24,ht:2.52,html:lampSVG()});
 GLOW=bbAdd({x:0,h:1.3,z:-.6,w:4.2,ht:4.2,html:glowSVG("255,214,140",st==="paper"?0:.55),cls:"glow"});GLOW.show=false;
 MON=bbAdd({x:0,h:1.6,z:-.32,w:.62,ht:.78,html:`<svg viewBox="-30 -60 60 62" width="100%" height="100%" overflow="visible">${monstrance(0,-35,1.1)}</svg>`});MON.show=false;MON.tx=0;MON.th=1.6;MON.tz=-.32;
 HAZE=bbAdd({x:0,h:2.1,z:-.4,w:3.2,ht:2.6,html:`<div class="haze"></div>`});HAZE.show=false;
 SMOKE=bbAdd({x:0,h:.4,z:2,w:.9,ht:2.6,html:`<div class="smk"><i></i><i></i><i></i><i></i></div>`});SMOKE.show=false;
 RINGFX=bbAdd({x:0,h:1,z:2,w:.6,ht:.6,html:""});RINGFX.show=false;
 if(st==="solid")bbAdd({x:0,h:.5,z:.4,w:9,ht:7,html:glowSVG("255,200,120",.16)});
 // people
 if(!woc){actorAdd("P",{kind:"cope",x:4.25,z:3.15});actorAdd("M",{kind:"server",x:4.25,z:3.15,prop:"bell"});actorAdd("T",{kind:"server",x:4.25,z:3.15,prop:"thurible"});
  actorAdd("A1",{kind:"server",x:4.25,z:3.15,prop:"torch"});actorAdd("A2",{kind:"server",x:4.25,z:3.15,prop:"torch"})}
 else{actorAdd("P",{kind:"stole",x:4.25,z:3.15,prop:"book"});actorAdd("C",{kind:"server",x:4.25,z:3.15,prop:"cross"});actorAdd("A1",{kind:"server",x:4.25,z:3.15,prop:"torch"});actorAdd("A2",{kind:"server",x:4.25,z:3.15,prop:"torch"})}
 FAITHFUL.forEach(([x,z,c],i)=>{const a=actorAdd("F"+i,{kind:"lay",x,z,c:LAY[c]});a.faith=true});
 const y=actorAdd("YOU",{kind:"you",x:YOU_POS[0],z:YOU_POS[1],c:YOUC,you:true});y.faith=true;y.b.el.classList.add("you");
 if(st==="line"){ENG.tilt=26;y.b.el.insertAdjacentHTML("beforeend",`<div class="youtag">${FR()?"VOUS":"YOU"}</div>`)}else ENG.tilt=0;$(".scr").classList.toggle("paper",st==="paper");
 if(st==="paper")ENG.tilt=0;
 if(S.p==="2")y.vis=false;
 ENG.follow=follow;ENG.last=0;resetWorld();S.i=Math.min(S.i,seq().length-1);show(S.i,!instant);camSnap();ENG.raf=requestAnimationFrame(tick)}
/* ---------- the state at the start of a rite ---------- */
function resetWorld(){const woc=S.rite==="woc";for(const id in ENG.actors){const a=ENG.actors[id];a.path=null;a.turn=null;a.trackP=false;a.trackSt=false;
  if(a.faith){a.x=a.x0??a.x;a.z=a.z0??a.z;a.x0=a.x;a.z0=a.z;a.face=0;a.pose=woc?"stand":"kneel";a.vis=!(S.p==="2"&&a.id==="YOU")}
  else{a.x=4.25;a.z=3.15;a.face=-90;a.pose="stand";a.vis=false;a.prop=a.prop0??a.prop;a.prop0=a.prop;a.b.el.classList.remove("incense","bless","ring")}
  a.b.h=hAt(a.x,a.z)-.035}
 const d=$("#tabdoor");if(d){d.style.transition="none";d.classList.remove("open")}
 MON.show=false;GLOW.show=false;HAZE.show=false;SMOKE.show=false;SMOKE.src=null;CANDX.forEach(b=>{b.el.innerHTML=candleSVG(34,30,false)});FX.stn(0)}
/* ---------- effects ---------- */
const FX={
 tab(open,inst){const d=$("#tabdoor");if(!d)return;d.style.transition=inst?"none":"";d.querySelector(".f").style.transition=inst?"none":"";d.classList.toggle("open",open);if(inst)requestAnimationFrame(()=>{d.querySelector(".f").style.transition=""})},
 mon(st,inst){if(st==="hid"){MON.show=false;return}const p=st==="throne"?[0,2.44,-.7]:[0,1.6,-.32];MON.tx=p[0];MON.th=p[1];MON.tz=p[2];if(inst||!MON.show){MON.x=p[0];MON.h=p[1];MON.z=p[2]}MON.show=true},
 glow(on){GLOW.show=on},haze(on){HAZE.show=on},
 cand(on){CANDX.forEach((b,i)=>setTimeout(()=>{b.el.innerHTML=candleSVG(34,30,on)},on?i*220:0))},
 smoke(id){SMOKE.src=id;SMOKE.show=!!id},
 bell(x,inst){if(inst)return;const m=ENG.actors.M;if(!m)return;m.b.el.classList.add("ring");RINGFX.x=m.x+.15;RINGFX.z=m.z;RINGFX.h=hAt(m.x,m.z)+.55;RINGFX.show=true;RINGFX.el.innerHTML=`<div class="ringfx"></div><div class="ringfx" style="animation-delay:.35s"></div>`;setTimeout(()=>{m.b.el.classList.remove("ring");RINGFX.show=false},3200)},
 stn(n){document.querySelectorAll(".stn.on").forEach(e=>e.classList.remove("on"));S._stn=n;if(n){const f=document.getElementById("stf"+n);if(f)f.classList.add("on")}},
 faith(what,val,inst){for(const id in ENG.actors){const a=ENG.actors[id];if(!a.faith)continue;
  if(what==="pose"){if(val==="genu"&&!inst){a.pose="genu"}else a.pose=val==="genu"?"stand":val}
  if(what==="face"){a.trackP=val==="P";a.trackSt=val==="stn";if(typeof val==="number"){if(inst)a.face=val;else a.turn=val}
   if(val==="stn"&&S._stn){const s=G.stations[S._stn-1];const f=Math.atan2(s.x-a.x,-(s.z-a.z))/DEG;if(inst)a.face=f;else a.turn=f}}}}};
CMD.place=(id,p)=>{const a=ENG.actors[id];a.x=p[0];a.z=p[1];a.b.h=hAt(a.x,a.z)-.035;a.face=0};
/* ---------- the step runner ---------- */
let TIMERS=[],PENDING=[],STEP_T0=0,ADV=null;
function flush(){TIMERS.forEach(clearTimeout);TIMERS=[];PENDING.forEach(c=>run(c,true));PENDING=[];clearTimeout(ADV)}
function show(i,animate=true){const Q=seq();i=Math.max(0,Math.min(Q.length-1,i));
 aoClearNext();clearTimeout(AO_PIP_TIMER);
 if(animate&&i===S.i+1){flush()}else{TIMERS.forEach(clearTimeout);TIMERS=[];PENDING=[];clearTimeout(ADV);resetWorld();for(let j=0;j<i;j++)Q[j].cmds.forEach(c=>run(c.slice(1),true))}
 S.i=i;save();const st=Q[i];S._st=st;
 if(!animate){st.cmds.forEach(c=>run(c.slice(1),true))}
 else{PENDING=st.cmds.map(c=>c.slice(1));st.cmds.forEach((c,k)=>{TIMERS.push(setTimeout(()=>{const cmd=st.cmds[k].slice(1);const ix=PENDING.indexOf(cmd);if(ix>=0)PENDING.splice(ix,1);run(cmd,false)},c[0]))})}
 STEP_T0=performance.now();sheet(st,Q);silence(st,animate);
 const riteName=S.rite==="woc"?(FR()?"Chemin de croix":"Way of the Cross"):S.rite==="ben"?(FR()?"Salut du Saint-Sacrement":"Benediction"):S.rite==="conf"?"Confession":isSac()?V(R_().name):"Ad Orientem";
 const title="Ad Orientem · "+riteName;
 document.title=title;
 document.documentElement.lang=S.lang==="fr"?"fr":"en";
 const exit=$("#rite-exit");if(exit)exit.setAttribute("aria-label",FR()?"Quitter la cérémonie":"Exit ceremony");
 const prev=$('[data-nav="-1"]');if(prev)prev.setAttribute("aria-label",FR()?"Scène précédente":"Previous scene");
 const next=$('[data-nav="1"]');if(next)next.setAttribute("aria-label",FR()?"Scène suivante":"Next scene");
 if(window.AO&&AO.embedded)AO.chrome({title});
  // The station painting grows only after the 600–2100 ms genuflection.
  clearTimeout(AO_PIP_TIMER);
  if(st.text==='station'){
   if(animate)AO_PIP_TIMER=setTimeout(()=>{if(S._st===st&&S.i===i)$('#pip').classList.add('big')},2200);
   else if(!AO_VIEW_UNFINISHED)$('#pip').classList.add('big');
  }
/* Cross-step autoplay removed: scrolling the prayer is the only automatic gate. */}
function silence(st,animate){const el=$("#silence");el.innerHTML=`${FR()?"En silence":"In silence"}<small>${FR()?"LE CHRIST BÉNIT SON PEUPLE":"CHRIST BLESSES HIS PEOPLE"}</small>`;clearTimeout(el._t1);clearTimeout(el._t2);el.classList.remove("on");$(".scr").classList.remove("hush");
 if(st.silence){const [a,b]=st.silence;const on=()=>{el.classList.add("on");$(".scr").classList.add("hush")},off=()=>{el.classList.remove("on");$(".scr").classList.remove("hush")};
  if(animate){el._t1=setTimeout(on,a);el._t2=setTimeout(off,b)}}}
/* ---------- the sheet ---------- */
function sheet(st,Q){const i=S.i;const woc=S.rite==="woc";
 $("#prog").innerHTML=Q.map((_,j)=>`<i class="${j<i?"d":j===i?"c":""}"></i>`).join("");
 const num=woc?(st.n?ROMN[st.n]:""):ROMN[i+1];
 $("#eyb").textContent=(num?num+" · ":"")+st.la.toUpperCase();$("#ttl").textContent=V(st.t);
 $("#you").innerHTML=`${POSEG[st.you==="genuflect"?"genu":st.you==="bow"?"kbow":st.you]||POSEG.kneel}<span>${esc(V(youText(st)))}</span>`;
 $("#who").textContent=V(st.who);const tx=$("#txt");tx.innerHTML=textFor(st);tx.scrollTop=0;aoInstallParagraphRail(st);
 $("#play").innerHTML=S.play?"❚❚":"▶";$("#play").setAttribute("aria-label",S.play?"Scroll progression enabled":"Scroll progression paused");
 // the painting of the station
 const pip=$("#pip");const n=st.n&&(st.text==="station"||st.text==="walk")?st.n:0;
 if(n){pip.innerHTML=`<div class="pf" style="background-image:url(${IMG["st"+String(n).padStart(2,"0")]})"></div><span>${ROMN[n]}</span>`;pip.dataset.n=n;pip.classList.add("on");pip.classList.remove("big")}else pip.classList.remove("on","big");
 $("#rite").innerHTML=woc?`<span class="pill1">${FR()?"CHEMIN DE CROIX":"WAY OF THE CROSS"}</span>`:`<div class="mode"><button data-mode="ord" class="${S.mode==="ord"?"on":""}">${FR()?"ORDINAIRE":"ORDINARY"}</button><button data-mode="ctk" class="${S.mode==="ctk"?"on":""}">${FR()?"CHRIST-ROI":"CHRIST THE KING"}</button></div>`;
 $("#hk").textContent=woc?(FR()?"CHEMIN DE CROIX":"VIA CRUCIS"):(FR()?"SALUT DU SAINT-SACREMENT":"BENEDICTION");
 aoApplyPane();if(!tx.dataset.aoScrollBound){aoBindInteractions();tx.dataset.aoScrollBound="1"}$("#replay").textContent=FR()?"↺ ENCORE":"↺ AGAIN"}
/* ---------- cameras ---------- */
function poseEye(){const y=ENG.actors.YOU;const p=y?y.pose:"kneel";return p==="stand"||p==="walk"?1.62:p==="genu"?1.32:p==="kbow"?1.08:1.22}
function stnOf(n){return G.stations[n-1]}
function leadPos(){const c=ENG.actors.C||ENG.actors.P;return c?[c.x,c.z]:[0,2]}
function camFor(){const st=S._st;if(!st)return ENG.cam;let shot=st.shot||"wide";const woc=S.rite==="woc";const p=S.p;
 const walkN=shot.startsWith("walk")?+shot.slice(4):0,stN=shot.startsWith("st")?+shot.slice(2):0;
 if(woc&&shot==="wide")shot="church";
 // the procession of Christ the King walks up the nave
 if(shot==="nave"&&ENG.actors.P&&ENG.actors.P.path)shot="navefollow";
 if(p==="1"){const C={wide:{T:[0,1.1,1.9],yaw:-36,el:31,dist:33},nave:{T:[0,1,10],yaw:-30,el:40,dist:46},altar:{T:[0,1.7,-.1],yaw:-28,el:20,dist:22},foot:{T:[0,1.2,1.0],yaw:-34,el:24,dist:22},throne:{T:[0,2.4,-.6],yaw:-20,el:12,dist:14},bless:{T:[0,1.7,.7],yaw:-14,el:10,dist:17},church:{T:[0,1,9],yaw:-32,el:44,dist:50}};
  let c=C[shot]||C.wide;if(shot==="navefollow"){const a=ENG.actors.P;c={T:[0,1,Math.max(3.5,a.z-1)],yaw:-30,el:36,dist:30}}
  if(walkN){const [x,z]=leadPos();const N=x<0||(stnOf(walkN).side==="N"&&Math.abs(x)<1);c={T:[x*.7,1,z],yaw:N?-58:58,el:38,dist:26}}
  if(stN){const s=stnOf(stN);c={T:[s.x*.8,1.7,s.z],yaw:s.side==="N"?-62:62,el:20,dist:12.5}}
  return {...c,P:1100,oy:.33}}
 if(p==="2"){const e=[YOU_POS[0],poseEye(),YOU_POS[1]];let T=[0,1.75,-.3],P=430;
  const Tm={wide:[[0,1.75,-.3],430],nave:[[0,1.7,1],430],altar:[[0,1.95,-.4],560],foot:[[0,1.25,1.5],520],throne:[[0,2.75,-.7],1000],bless:[[0,2.25,.35],680],church:[[0,1.75,-.3],430]};
  if(Tm[shot])[T,P]=Tm[shot];
  if(shot==="navefollow"){const a=ENG.actors.P;T=[a.x,1.5,a.z];P=430}
  if(walkN){const [x,z]=leadPos();T=[x,1.55,z];P=470}
  if(stN){const s=stnOf(stN);T=[s.x*.995,2.3,s.z];const d=Math.hypot(T[0]-e[0],T[2]-e[2]);P=Math.min(800,120*d/.9)}
  const y=ENG.actors.YOU;if(y&&y.pose==="kbow"){T=[T[0],T[1]-1.1,T[2]]}
  const dx=T[0]-e[0],dh=T[1]-e[1],dz=T[2]-e[2];const hd=Math.hypot(dx,dz);
  return {T,yaw:Math.atan2(dx,-dz)/DEG,el:-Math.atan2(dh,hd)/DEG,dist:Math.hypot(hd,dh),P,oy:.33}}
 if(p==="3"){const z=k=>2400/k;const C={wide:{T:[0,0,3.2],dist:z(31)},nave:{T:[0,0,10.4],dist:z(20)},altar:{T:[0,0,1.0],dist:z(46)},foot:{T:[0,0,1.4],dist:z(44)},throne:{T:[0,0,.8],dist:z(48)},bless:{T:[0,0,1.2],dist:z(46)},church:{T:[0,0,10.4],dist:z(20)}};
  let c=C[shot]||C.wide;if(shot==="navefollow"){const a=ENG.actors.P;c={T:[0,0,Math.max(3,a.z-2)],dist:z(28)}}
  if(walkN){const [x,zz]=leadPos();c={T:[x*.55,0,zz],dist:z(30)}}if(stN){const s=stnOf(stN);c={T:[s.x*.62,0,s.z],dist:z(36)}}
  return {...c,yaw:0,el:64,P:2400,oy:.36}}
 // section
 const zm=k=>5000/k;let yaw=-90;const C={wide:{T:[0,2.3,1.5],dist:zm(44)},nave:{T:[0,3,9.5],dist:zm(17)},altar:{T:[0,2.4,.4],dist:zm(54)},foot:{T:[0,1.9,1.2],dist:zm(56)},throne:{T:[0,2.4,-.1],dist:zm(62)},bless:{T:[0,2.1,.7],dist:zm(56)},church:{T:[0,3.4,11],dist:zm(15.5)}};
 let c=C[shot]||C.wide;if(shot==="navefollow"){const a=ENG.actors.P;c={T:[0,2.6,Math.max(2,a.z-2)],dist:zm(24)}}
 if(walkN){const [x,z]=leadPos();yaw=x>0.5?90:-90;c={T:[0,2.2,z],dist:zm(30)}}if(stN){const s=stnOf(stN);yaw=s.side==="N"?-90:90;c={T:[0,2.1,s.z],dist:zm(40)}}
 return {...c,yaw,el:0,P:5000,oy:.34}}
function smoothCam(dt){const d=camFor();if(S.peek)d.oy=Math.min(.5,d.oy+.13);const c=ENG.cam;const k=1-Math.exp(-dt*(S.p==="2"?2.2:1.6));
 let dy=d.yaw-c.yaw;while(dy>180)dy-=360;while(dy<-180)dy+=360;
 ENG.cam={T:c.T.map((v,i)=>v+(d.T[i]-v)*k),yaw:c.yaw+dy*k,el:c.el+(d.el-c.el)*k,dist:Math.exp(Math.log(c.dist)+(Math.log(d.dist)-Math.log(c.dist))*k),P:c.P+(d.P-c.P)*k,oy:c.oy+(d.oy-c.oy)*k}}
function camSnap(){ENG.cam=camFor();ENG.to=null}
let LASTF=0;
function follow(){const now=performance.now();const dt=Math.min(.05,(now-(LASTF||now))/1000);LASTF=now;smoothCam(dt);
 // the monstrance glides between altar and throne
 if(MON.show){MON.x+=(MON.tx-MON.x)*.06;MON.h+=(MON.th-MON.h)*.06;MON.z+=(MON.tz-MON.z)*.06}
 GLOW.x=MON.x;GLOW.z=MON.z+.1;GLOW.h=MON.h-1.6;
 if(SMOKE.src){const a=ENG.actors[SMOKE.src];if(a){const r=(a.face+90)*DEG;SMOKE.x=a.x+Math.sin(r)*.22;SMOKE.z=a.z-Math.cos(r)*.22;SMOKE.h=hAt(a.x,a.z)+.25}}
 // the faithful follow the procession or the station with their eyes
 for(const id in ENG.actors){const a=ENG.actors[id];if(!a.faith)continue;if(a.trackP&&ENG.actors.P){const P=ENG.actors.P;a.turn=Math.atan2(P.x-a.x,-(P.z-a.z))/DEG}
  if(a.trackSt&&S._stn){const s=G.stations[S._stn-1];a.turn=Math.atan2(s.x-a.x,-(s.z-a.z))/DEG}}
 // the section hides the pews on the near side
 if(S.p==="4"){const near=ENG.curYaw<0?"S":"N";if(ENG.vp.dataset.near!==near){ENG.vp.dataset.near=near}
  for(const id in ENG.actors){const a=ENG.actors[id];if(a.faith){const hide=(near==="S"&&a.x0>.5)||(near==="N"&&a.x0<-.5);a.b.show=a.vis&&!hide}}}}
/* ---------- side panel ---------- */
function side(){$("#langc").innerHTML=[["en","Translation: English"],["fr","Traduction : français"]].map(([k,n])=>`<button data-lg="${k}" class="${S.lang===k?"on":""}">${n}</button>`).join("");
 $("#ritec").innerHTML=[["ben","Benediction"],["woc","Way of the Cross"]].map(([k,n])=>`<button data-rite="${k}" class="${S.rite===k?"on":""}">${n}</button>`).join("");
 $("#pros").previousElementSibling.textContent=S.rite==="woc"?"FOUR VIEWS":"THREE VIEWS";$("#pros").innerHTML=PROTOS.filter(([k])=>S.rite==="woc"||k!=="4").map(([k,n,d])=>{const r=RT[k]||0;return `<div class="pro${S.p===k?" on":""}" data-p="${k}"><b><i>${k}</i>${n.toUpperCase()}</b><span>${d}</span><div class="stars" data-k="${k}">${[1,2,3,4,5].map(i=>`<button data-s="${i}" class="${r>=i?"on":""}">★</button>`).join("")}</div></div>`}).join("");$("#note").value=RT.note||""}

/* AO prayer/gesture adapter: source SVGs from Ad Orientem live-posture bank */
const AO_ASSET_POSTURES={"kneel": "<svg viewBox=\"0 0 128 128\" data-source-symbol=\"ao-live-kneel\" aria-hidden=\"true\"><g fill=\"currentColor\"><circle cx=\"87.11\" cy=\"21.37\" r=\"9.83\"/><path d=\"M 75.91 32.95 L 73.57 33.73 L 69.66 36.46 L 66.54 41.93 L 58.34 78.65 L 59.51 103.64 L 58.73 104.42 L 36.86 104.42 L 34.90 105.99 L 29.04 118.88 L 90.36 118.88 L 94.27 117.31 L 96.61 114.97 L 97.78 112.24 L 97.78 106.38 L 91.93 79.04 L 91.93 76.69 L 82.16 73.57 L 78.26 70.44 L 76.30 65.76 L 75.13 57.95 L 75.52 57.56 L 76.69 59.51 L 77.87 64.20 L 80.21 69.27 L 83.72 71.62 L 98.18 75.91 L 100.52 75.91 L 103.25 73.96 L 103.64 71.23 L 102.08 68.88 L 91.14 62.24 L 88.80 41.93 L 86.85 37.64 L 82.94 34.12 L 79.43 32.95 Z\"/></g></svg>", "stand": "<svg viewBox=\"0 0 128 128\" data-source-symbol=\"ao-live-stand\" aria-hidden=\"true\"><g fill=\"currentColor\"><circle cx=\"64.18\" cy=\"12.94\" r=\"9.15\"/><path d=\"M 53.73 27.06 L 50.13 28.86 L 48.33 30.66 L 46.17 34.62 L 44.73 43.27 L 43.65 60.20 L 43.29 60.56 L 43.29 69.57 L 44.37 71.37 L 46.17 72.45 L 47.61 72.45 L 48.69 52.99 L 49.05 52.63 L 49.41 45.79 L 50.13 45.43 L 50.49 45.79 L 50.49 52.63 L 50.13 52.99 L 49.77 72.81 L 49.41 73.17 L 48.69 113.52 L 78.95 113.52 L 78.23 72.81 L 77.87 72.45 L 77.51 49.75 L 77.15 49.39 L 77.15 45.43 L 77.51 45.07 L 78.23 45.43 L 78.59 47.23 L 80.03 72.45 L 82.55 72.09 L 83.99 70.65 L 84.71 68.12 L 84.35 61.64 L 83.99 61.28 L 83.63 50.11 L 83.27 49.75 L 82.55 39.66 L 81.47 34.26 L 80.03 31.38 L 77.51 28.86 L 72.83 26.70 L 70.66 26.34 L 57.34 26.34 Z\"/><path d=\"M 54.09 116.04 L 54.81 118.56 L 56.61 120.00 L 59.86 120.00 L 61.66 118.56 L 62.02 116.40 L 61.66 115.68 L 54.45 115.68 Z\"/><path d=\"M 65.98 115.68 L 66.34 118.56 L 68.50 120.00 L 72.11 119.64 L 73.55 117.12 L 73.55 115.68 Z\"/></g></svg>", "genuflect": "<svg viewBox=\"0 0 128 128\" data-source-symbol=\"ao-live-genuflect\" aria-hidden=\"true\"><g fill=\"currentColor\"><circle cx=\"81.77\" cy=\"18.89\" r=\"10.12\"/><path d=\"M 69.27 30.22 L 64.98 31.78 L 60.68 36.07 L 58.34 41.15 L 50.13 77.47 L 50.13 103.25 L 40.76 104.03 L 31.78 103.64 L 26.31 104.42 L 24.75 106.77 L 19.67 118.88 L 57.16 118.88 L 62.63 117.31 L 68.49 112.63 L 85.29 89.97 L 85.68 97.78 L 84.51 116.14 L 84.90 119.27 L 88.80 120.44 L 106.77 120.05 L 105.99 117.70 L 100.91 114.58 L 102.08 80.21 L 100.52 76.30 L 96.61 73.96 L 90.36 74.35 L 75.13 72.01 L 72.79 70.84 L 70.44 68.49 L 68.88 65.37 L 66.93 57.16 L 67.32 54.43 L 68.10 55.21 L 70.84 63.80 L 72.40 66.93 L 73.96 68.49 L 78.65 70.05 L 92.32 72.01 L 94.66 71.62 L 96.22 70.05 L 96.22 68.10 L 94.66 65.76 L 89.58 63.41 L 83.72 59.51 L 81.77 39.59 L 79.43 34.51 L 75.91 31.39 L 72.40 30.22 Z\"/></g></svg>", "bow": "<svg viewBox=\"0 0 128 128\" data-source-symbol=\"ao-live-bow\" aria-hidden=\"true\"><g fill=\"currentColor\"><circle cx=\"83.43\" cy=\"18.96\" r=\"9.13\"/><path d=\"M 70.41 23.53 L 67.92 22.82 L 62.93 23.17 L 59.73 24.95 L 56.52 28.16 L 46.56 43.46 L 39.79 56.28 L 37.66 64.47 L 36.59 96.50 L 36.23 96.86 L 35.88 111.10 L 35.52 112.17 L 64.36 112.17 L 64.36 73.72 L 61.86 72.65 L 60.08 70.87 L 55.10 56.63 L 54.74 52.72 L 59.37 41.33 L 60.08 40.97 L 60.44 41.68 L 57.24 51.65 L 56.88 54.50 L 60.80 66.96 L 62.22 70.16 L 64.00 71.23 L 66.49 70.87 L 68.63 67.67 L 68.63 65.18 L 67.92 63.04 L 66.85 55.57 L 74.68 38.12 L 75.75 33.85 L 75.75 31.00 L 74.68 27.44 L 72.19 24.60 Z\"/><path d=\"M 46.91 115.02 L 47.27 115.37 L 46.91 116.44 L 47.27 118.93 L 48.69 120.00 L 64.00 120.00 L 64.36 119.29 L 63.64 117.86 L 58.66 115.73 L 58.30 114.66 L 47.27 114.66 Z\"/></g></svg>"};
const AO_ASSET_PROVENANCE={kneel:'assets/active/live-posture/ao-live-kneel.svg',stand:'assets/active/live-posture/ao-live-stand.svg',genuflect:'assets/active/live-posture/ao-live-genuflect.svg',bow:'assets/active/mass-v46/bow.svg'};
let AO_NEXT_TIMER=null,AO_PIP_TIMER=null,AO_SCROLL_LAST=0,AO_SCROLL_LOCK=false,AO_TOUCH=null,AO_PANE_DRAG=null,AO_SUPPRESS_GRAB_CLICK=false,AO_VIEW_UNFINISHED=false;
const aoPostureText=(key)=>({kneel:FR()?'À genoux':'Kneel',stand:FR()?'Debout':'Stand',genuflect:FR()?'Génuflexion':'Genuflect',bow:FR()?'Inclinaison':'Bow'})[key]||key;
// Mass LIVE placement contract: source-tagged cues, first-line baseline,
// separate vertical rail, no icon insertion into the prayer DOM.
// Only a change of posture earns a cue; ordinary paragraphs remain clean.
let AO_RAIL_CUES=[],AO_RAIL_FRAME=0;
function aoPrayerPosture(st,phase,ordinal){
 const type=st.text;
 if(type==='station'){
  if(phase==='versicle')return 'genuflect';
  if(phase==='consideration')return st.n===12?'kneel':'stand';
  return 'kneel';
 }
 if(type==='walk'||type==='proc')return 'stand';
 if(type==='tant')return ordinal===0?'bow':'kneel';
 if(type==='bless')return 'bow';
 return st.you==='stand'?'stand':st.you==='bow'?'bow':st.you==='genuflect'?'genuflect':'kneel';
}
function aoInstallParagraphRail(st){
 const txt=$('#txt'),rail=$('#aoLiveRail');if(!txt||!rail)return;
 rail.replaceChildren();AO_RAIL_CUES=[];
 let phase='versicle',lastPosture=null,ordinal=0;
 for(const block of [...txt.children]){
  if(st.text==='station'&&block.matches('.cue')){
   const cue=(block.textContent||'').toLowerCase();
   if(/consideration|considération/.test(cue))phase='consideration';
   else if(/prayer · st|prière · saint/.test(cue))phase='prayer';
   else if(/pater noster/.test(cue))phase='conclusion';
  }
  // Titles and rubrics are not a replacement for a source prayer paragraph.
  if(block.matches('.sttl,.cue,.foot,.pag,.seep'))continue;
  if(!block.matches('.sw,.ls,.nb,.big,.lg'))continue;
  const posture=aoPrayerPosture(st,phase,ordinal++);
  if(posture===lastPosture)continue;
  lastPosture=posture;
  const tile=document.createElement('div');
  tile.className='ao-live-rail-item';tile.dataset.posture=posture;
  tile.dataset.sourceRailAnchor='offscreen';tile.dataset.active='false';
  tile.setAttribute('aria-hidden','true');
  tile.innerHTML=AO_ASSET_POSTURES[posture]||AO_ASSET_POSTURES.kneel;
  rail.append(tile);
  block.dataset.aoSourcePosture=posture;
  AO_RAIL_CUES.push({block,tile,posture});
 }
 AO_SCROLL_LAST=0;AO_SCROLL_LOCK=false;
 aoRefreshLiveRail();
}
function aoRefreshLiveRail(){
 if(AO_RAIL_FRAME)return;
 AO_RAIL_FRAME=requestAnimationFrame(()=>{
  AO_RAIL_FRAME=0;
  const txt=$('#txt'),sheet=$('.sheet');if(!txt||!sheet)return;
  const tr=txt.getBoundingClientRect(),sr=sheet.getBoundingClientRect();
  const focus=tr.top+Math.min(68,Math.max(18,tr.height*.29));
  let active=null,nearest=Infinity;
  // Source paragraphs, not a guessed icon position, own every cue.
  for(const cue of AO_RAIL_CUES){
   const rect=cue.block.getBoundingClientRect();
   const d=Math.abs(rect.top-focus);
   if(rect.top<=focus+12&&d<nearest){active=cue;nearest=d}
  }
  if(!active)active=AO_RAIL_CUES[0];
  let previousBottom=-1;
  for(const cue of AO_RAIL_CUES){
   const rect=cue.block.getBoundingClientRect();
   const candidate=rect.top+Math.min(24,Math.max(10,parseFloat(getComputedStyle(cue.block).lineHeight)||18)*.53);
   const atY=candidate-sr.top-22;
   const visible=candidate>=tr.top+4&&candidate<=tr.bottom-4&&atY>=0&&atY+44<=sr.height;
   // Mass LIVE keeps a collision-free gutter rather than detaching art.
   const noncolliding=atY>=previousBottom+4;
   cue.tile.dataset.sourceRailAnchor=visible&&noncolliding?'exact':'offscreen';
   cue.tile.dataset.active=String(cue===active);
   cue.tile.style.top=atY+'px';
   cue.tile.setAttribute('aria-hidden',String(!visible||!noncolliding));
   if(visible&&noncolliding)previousBottom=atY+44;
  }
 });
}
function aoHighlightParagraph(){aoRefreshLiveRail()}
function aoClearNext(){clearTimeout(AO_NEXT_TIMER);AO_NEXT_TIMER=null;AO_SCROLL_LOCK=false}
function aoAdvanceAtScrollEnd(){
 if(!S.play||AO_SCROLL_LOCK||S.i>=seq().length-1)return;
 AO_SCROLL_LOCK=true;
 const remaining=Math.max(0,(S._st?.dur||0)-(performance.now()-STEP_T0));
 AO_NEXT_TIMER=setTimeout(()=>{AO_NEXT_TIMER=null;if(!AO_SCROLL_LOCK)return;show(S.i+1,true)},remaining+120);
}
function aoReaderScrolled(e){
 const txt=e.target;if(txt!==$('#txt'))return;
 aoHighlightParagraph();
 const max=txt.scrollHeight-txt.clientHeight;
 if(txt.scrollTop+3<max){if(AO_SCROLL_LOCK)aoClearNext();AO_SCROLL_LAST=txt.scrollTop;return;}
 const movingDown=txt.scrollTop>AO_SCROLL_LAST+1;
 AO_SCROLL_LAST=txt.scrollTop;
 if(e.isTrusted&&movingDown)aoAdvanceAtScrollEnd();
}
function aoScrollBeyond(event){
 if(S.i>=seq().length-1)return;
 const txt=$('#txt');if(!txt||event.target.closest('#viewer.on'))return;
 const atEnd=txt.scrollTop>=txt.scrollHeight-txt.clientHeight-3;
 if(atEnd&&event.deltaY>18){event.preventDefault();aoAdvanceAtScrollEnd()}
}
function aoPaneValue(){
 const H=$('.scr').clientHeight;
 if(Number.isFinite(S.paneRatio))return Math.max(170,Math.min(H,S.paneRatio*H));
 return S.pane==='peek'?Math.max(170,H*.22):S.pane==='expanded'?H*.75:S.pane==='full'?H:Math.min(336,H*.55);
}
function aoResizeScene(paneHeight){
 const scr=$('.scr'),H=scr.clientHeight;
 const h=Math.max(170,Math.min(H,paneHeight)),sceneH=H-h;
 scr.style.setProperty('--ao-pane-h',h+'px');
 scr.style.setProperty('--ao-scene-h',sceneH+'px');
 scr.classList.toggle('pane-full',sceneH<=25);
 scr.classList.toggle('pane-expanded',sceneH>25&&sceneH<H*.3);
 scr.classList.toggle('scene-compact',sceneH<155);
 const pip=$('#pip');if(pip)pip.classList.toggle('ao-scene-too-small',sceneH<184);
 requestAnimationFrame(aoHighlightParagraph);
}
function aoApplyPane(){
 aoResizeScene(aoPaneValue());
 const grab=$('#grab');if(grab){grab.setAttribute('role','separator');
  grab.setAttribute('aria-orientation','horizontal');
  grab.setAttribute('aria-label',FR()?'Redimensionner la fenêtre de prière et la scène':'Resize prayer and scene');
  grab.setAttribute('aria-valuemin','20');grab.setAttribute('aria-valuemax','100');
  grab.setAttribute('aria-valuenow',String(Math.round(100*aoPaneValue()/$('.scr').clientHeight)));
  grab.setAttribute('tabindex','0');}
}
function aoSetPaneHeight(h,{persist=true}={}){
 const scr=$('.scr'),H=scr.clientHeight;
 S.paneRatio=Math.max(170/H,Math.min(1,h/H));
 S.pane='fluid';S.peek=false;
 aoResizeScene(S.paneRatio*H);
 if(persist)save();
}
function aoSetPane(mode){const H=$('.scr').clientHeight;
 aoSetPaneHeight(mode==='full'?H:mode==='peek'?Math.max(170,H*.22):mode==='expanded'?H*.76:336);
}
function aoSetView(next){
 const views=S.rite==='woc'?['1','2','3','4']:['1','2','3'];
 if(!views.includes(next)||next===S.p)return;
 const txt=$('#txt'),scroll=txt?.scrollTop||0;
 const flips=[...txt.querySelectorAll('[data-sw]')].map(el=>el.classList.contains('v'));
 const wasFull=S.pane,wasRatio=S.paneRatio,elapsed=performance.now()-STEP_T0;
 AO_VIEW_UNFINISHED=S._st?.text==='station'&&elapsed<2200;
 S.p=next;save();side();mount(true);
 if(AO_VIEW_UNFINISHED){const index=S.i;
  AO_PIP_TIMER=setTimeout(()=>{if(S.i===index&&S._st?.text==='station')$('#pip').classList.add('big')},Math.max(50,2200-elapsed));
 }
 AO_VIEW_UNFINISHED=false;
 S.pane=wasFull;S.paneRatio=wasRatio;aoApplyPane();
 requestAnimationFrame(()=>{const now=$('#txt');if(now){now.scrollTop=scroll;now.querySelectorAll('[data-sw]').forEach((el,i)=>el.classList.toggle('v',!!flips[i]));aoHighlightParagraph()}});
}
function aoSwipeView(delta){
 const views=S.rite==='woc'?['1','2','3','4']:['1','2','3'];
 const next=views[(views.indexOf(S.p)+(delta>0?1:views.length-1))%views.length];
 aoSetView(next);
}
function aoBindInteractions(){
 const txt=$('#txt');txt.addEventListener('scroll',aoReaderScrolled,{passive:true});
 txt.addEventListener('wheel',aoScrollBeyond,{passive:false});
 // A non-scrolling short prayer also advances on a deliberate upward
 // swipe after its final text has been reached, not by a stage timer.
 txt.addEventListener('touchstart',e=>{if(e.touches.length===1)AO_TOUCH={x:e.touches[0].clientX,y:e.touches[0].clientY}}, {passive:true});
 txt.addEventListener('touchend',e=>{if(!AO_TOUCH||e.changedTouches.length!==1)return;const dy=e.changedTouches[0].clientY-AO_TOUCH.y,dx=e.changedTouches[0].clientX-AO_TOUCH.x;AO_TOUCH=null;
  if(dy< -50&&Math.abs(dy)>Math.abs(dx)*1.25&&txt.scrollTop>=txt.scrollHeight-txt.clientHeight-3)aoAdvanceAtScrollEnd();
 },{passive:true});
}
function aoBindGlobalGestures(){
 const scr=$('.scr'),grab=$('#grab'),vp=$('#vp');
 grab.addEventListener('pointerdown',e=>{
  if(e.button!==0&&e.pointerType==='mouse')return;
  AO_PANE_DRAG={id:e.pointerId,y:e.clientY,h:aoPaneValue(),moved:false};
  grab.setPointerCapture(e.pointerId);scr.classList.add('pane-dragging');e.preventDefault();
 });
 grab.addEventListener('pointermove',e=>{
  if(!AO_PANE_DRAG||e.pointerId!==AO_PANE_DRAG.id)return;
  const h=AO_PANE_DRAG.h+AO_PANE_DRAG.y-e.clientY;
  if(Math.abs(e.clientY-AO_PANE_DRAG.y)>3)AO_PANE_DRAG.moved=true;
  aoSetPaneHeight(h,{persist:false});
 });
 const finish=e=>{
  if(!AO_PANE_DRAG||e.pointerId!==AO_PANE_DRAG.id)return;
  const moved=AO_PANE_DRAG.moved;AO_PANE_DRAG=null;
  scr.classList.remove('pane-dragging');
  if(moved){AO_SUPPRESS_GRAB_CLICK=true;save();}
 };
 grab.addEventListener('pointerup',finish);grab.addEventListener('pointercancel',finish);
 grab.addEventListener('keydown',e=>{
  if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
  e.preventDefault();const H=scr.clientHeight;
  aoSetPaneHeight(e.key==='Home'?170:e.key==='End'?H:
   aoPaneValue()+(e.key==='ArrowUp'?36:-36));
 });
 let swipe=null,lastWheel=0,wheelSum=0;
 scr.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'&&e.pointerType!=='pen')return;
  if(!e.target.closest('#vp,#pip'))return;
  swipe={id:e.pointerId,x:e.clientX,y:e.clientY,time:performance.now()};
 },{passive:true});
 scr.addEventListener('pointerup',e=>{
  if(!swipe||swipe.id!==e.pointerId)return;
  const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y,
   duration=performance.now()-swipe.time;
  swipe=null;
  if(duration<1500&&Math.abs(dx)>55&&Math.abs(dx)>1.2*Math.abs(dy)){
   aoSwipeView(dx<0?1:-1);
  }
 },{passive:true});
 scr.addEventListener('pointercancel',()=>{swipe=null},{passive:true});
 // Trackpad left/right scroll is the same gesture as a touchscreen swipe.
 scr.addEventListener('wheel',e=>{
  if(!e.target.closest('#vp,#pip')||e.target.closest('#grab'))return;
  if(Math.abs(e.deltaX)<=Math.abs(e.deltaY)*1.1)return;
  e.preventDefault();
  const now=performance.now();if(now-lastWheel>400)wheelSum=0;
  wheelSum+=e.deltaX;lastWheel=now;
  if(Math.abs(wheelSum)>=45){const d=wheelSum;wheelSum=0;
   if(now-(scr.__aoLastSwipe||0)>400){scr.__aoLastSwipe=now;aoSwipeView(d>0?1:-1)}
  }
 },{passive:false});
 window.addEventListener('resize',aoApplyPane,{passive:true});
}

/* ---------- events ---------- */
document.addEventListener("click",e=>{const t=e.target,q=s=>t.closest(s);let x;
 if(x=q(".stars button")){RT[x.parentElement.dataset.k]=+x.dataset.s;save();side();return}
 if(x=q("[data-p]")){aoSetView(x.dataset.p);return}
 if(x=q("[data-lg]")){S.lang=x.dataset.lg;side();mount();return}
 if(x=q("[data-rite]")){if(S.rite!==x.dataset.rite){S.rite=x.dataset.rite;if(S.rite==="ben"&&S.p==="4")S.p="3";S.i=0;side();mount()}return}
 if(x=q("[data-mode]")){if(S.mode!==x.dataset.mode){S.mode=x.dataset.mode;S.i=0;mount()}return}
 if(q("#copy")){const s=PROTOS.map(([k,n])=>`${k} ${n}: ${RT[k]?RT[k]+"/5":"not rated"}`).join("\n")+(RT.note?"\nNotes: "+RT.note:"");try{navigator.clipboard.writeText(s)}catch(z){}$("#copied").style.display="block";$("#copied").textContent="Copied. If not: "+s.replace(/\n/g," · ");return}
 if(x=q("[data-ls]")){lsStep(x);return}
 if(x=q("[data-sw]")){x.classList.toggle("v");return}
 if(x=q("[data-nav]")){const d=+x.dataset.nav;const n=seq().length;const j=S.i+d;if(j<0||j>=n)return;show(j,d===1);return}
 if(q("#play")){S.play=!S.play;save();$("#play").innerHTML=S.play?"❚❚":"▶";
  $("#play").setAttribute('aria-label',S.play?'Scroll progression enabled':'Scroll progression paused');
  if(!S.play)aoClearNext();return}
 if(q("#replay")){const i=S.i;S.i=-5;show(i,true);return}
 if(x=q("[data-view-st],#pip.on")){const n=+(x.dataset.viewSt||x.dataset.n);openViewer(n);return}
 if(q("#viewer")){$("#viewer").classList.remove("on");return}
 if(q("#grab")){if(AO_SUPPRESS_GRAB_CLICK){AO_SUPPRESS_GRAB_CLICK=false;return}aoSetPane(S.pane==="peek"?"normal":"peek");return}});
function lsStep(ls){const L=[...ls.querySelectorAll(".li")];let i=+ls.dataset.i+1;if(i>=L.length)i=0;ls.dataset.i=i;L.forEach((x,j)=>{x.classList.toggle("on",j===i);x.classList.toggle("d",j<i)});
 const sc=$("#txt");const r=L[i].getBoundingClientRect(),p=sc.getBoundingClientRect();sc.scrollTo({top:sc.scrollTop+(r.top-p.top)-p.height/2+r.height/2,behavior:"smooth"})}
function openViewer(n){const v=$("#viewer");v.innerHTML=`<div class="vimg" style="background-image:url(${IMG["st"+String(n).padStart(2,"0")]})"></div><div class="vcap"><span class="eyb">${FR()?"STATION":"STATION"} ${ROMN[n]}</span><b>${esc(ST_TITLES[S.lang][n-1])}</b><small>Giandomenico Tiepolo · Via Crucis, San Polo, Venice, 1747–49 · photo Didier Descouens, CC BY-SA 4.0</small></div><div class="vx">✕</div>`;v.classList.add("on")}
document.addEventListener("input",e=>{if(e.target.id==="note"){RT.note=e.target.value;save()}});
/* drag to turn the model */
(()=>{let p0=null;const vp=()=>$("#vp");document.addEventListener("pointerdown",e=>{if(S.p!=="1"||e.pointerType==="touch"||!e.target.closest("#vp"))return;p0={x:e.clientX,y:e.clientY,yaw:ENG.yawMan,el:ENG.elMan}});
 document.addEventListener("pointermove",e=>{if(!p0)return;ENG.yawMan=p0.yaw+(e.clientX-p0.x)*.35;ENG.elMan=Math.max(-25,Math.min(40,p0.el+(e.clientY-p0.y)*.2))});
 document.addEventListener("pointerup",()=>{p0=null})})();

/* ---------- start ---------- */
document.body.insertAdjacentHTML("afterbegin",FDEFS);
{const sty=document.createElement("style");sty.textContent=`.vp .w .m-altarpiece{--ap:url(${IMG.altarpiece})}`+Array.from({length:14},(_,i)=>`.vp .w .st${i+1}{--img:url(${IMG["st"+String(i+1).padStart(2,"0")]})}`).join("");document.head.appendChild(sty)}
const POSEG={};const PVB={stand:"-26 -104 52 106",kneel:"-30 -78 60 80",kbow:"-30 -70 60 72",genu:"-28 -86 56 88"};for(const p of ["stand","kneel","kbow","genu"])POSEG[p]=`<svg viewBox="${PVB[p]}">${figSide({kind:"lay",pose:p,c:YOUC})}</svg>`;
/* =====================================================================
   CONFESSION · a third rite in the same engine as Benediction and the
   Way of the Cross. Texts: Ad Orientem confession-paths.js (rite cards,
   after cards, examination questions) and the canonical prayer bank.
   The app never celebrates the sacrament: it rehearses the penitent's part.
   ===================================================================== */
const CFT=(k,f='body')=>T(CF.cards[k][f+'En']||CF.cards[k].en,CF.cards[k][f+'Fr']||CF.cards[k].fr);
/* places: the confessional stands at the back of the south aisle */
const CB={x0:5.55,x1:6.5,pA:[19.55,20.3],pr:[20.3,21.2],pB:[21.2,21.95]};
const CPOS={you:[3.6,17.7],wait:[4.5,19.15],kneelA:[5.98,19.9],kneelB:[5.98,21.6],priest:[6.08,20.75],door:[5.2,19.92],doorB:[5.2,21.55]};
const CFAITH=[[-3.3,9.7,0],[1.7,8.7,1],[-1.5,12.7,3],[2.6,11.7,4],[-2.8,15.7,5],[-3.6,7.7,6]];
function faceHi(p,u,v,mat,o,K){const n0=OUT.length;face(p,u,v,mat,o);let h=OUT[n0];
 h=h.replace(/width:([\d.]+)px;height:([\d.]+)px;transform:matrix3d\(([^)]*)\)/,(m,w,hh,mm)=>{const a=mm.split(',').map(Number);for(let i=0;i<3;i++){a[i]/=K;a[4+i]/=K}return `width:${(w*K).toFixed(1)}px;height:${(hh*K).toFixed(1)}px;transform:matrix3d(${a.map(x=>+x.toFixed(5)).join(',')})`});OUT[n0]=h}
function confWorld(st){OUT=[];const {x0,x1}=CB;const hT=2.55,hP=2.2;
 const wood={t:"cwood",f:"cwood",b:"cwood",l:"cwood",r:"cwood"};
 // the priest's compartment: half door with a curtain above, a cornice and a cross
 box(x0,x1,0,hT,CB.pr[0],CB.pr[1],{t:"cwoodT",f:"cwood",b:"cwood",l:"cdoor",r:"cwood"},{skip:"rfb",cls:"cfb"});
 face([x0-.01,hT+.18,CB.pr[1]+.06],[0,0,-(CB.pr[1]-CB.pr[0]+.12)],[0,-.2,0],"ccornice",{cls:"cfb"});
 // the two side panels with their grilles (a window of lattice, wood around it)
 const wx0=x0+.18,wx1=x1-.12,g0=.95,g1=1.55;
 for(const [z,dir] of [[CB.pr[0],-1],[CB.pr[1],1]]){
  const pz=(a,b,h0,h1,mat,o)=>dir<0?face([b,h1,z],[-(b-a),0,0],[0,-(h1-h0),0],mat,o):face([a,h1,z],[b-a,0,0],[0,-(h1-h0),0],mat,o);
  pz(x0,x1,0,g0,"cwood",{cls:"cfb"});pz(x0,x1,g1,hT,"cwood",{cls:"cfb"});pz(x0,wx0,g0,g1,"cwood",{cls:"cfb"});pz(wx1,x1,g0,g1,"cwood",{cls:"cfb"});
  const zz=z+dir*.004;dir<0?faceHi([wx1,g1,zz],[-(wx1-wx0),0,0],[0,-(g1-g0),0],"cgrille",{nolight:true,cls:"cgr"},6):faceHi([wx0,g1,zz],[wx1-wx0,0,0],[0,-(g1-g0),0],"cgrille",{nolight:true,cls:"cgr"},6);}
 // the penitents' compartments: curtain in front, kneeler inside
 for(const [z0,z1,side] of [[CB.pA[0],CB.pA[1],"A"],[CB.pB[0],CB.pB[1],"B"]]){
  box(x0+.05,x1,0,hP,z0,z1,{t:"cwoodT",f:"cwood",b:"cwood",l:"ccurtain",r:"cwood"},{skip:side==="A"?"rf":"rb",cls:"cfb cpen"});
  box(x0+.2,x1-.05,.0,.18,side==="A"?z1-.25:z0,side==="A"?z1:z0+.25,{t:"kneeler",f:"cwood",b:"cwood",l:"cwood",r:"cwood"},{skip:"r"});}
 // a name plate and the label of the plan
 if(st==="line")floor(4.1,5.5,20.2,20.5,.01,"label",{inner:`<span>${FR()?"CONFESSIONNAL":"CONFESSIONAL"}</span>`,nolight:true});
 return OUT.join("")}
/* the priest lifts his right hand for the absolution (prop "absolve") */
(function(){const _F=figFront,_S=figSide,_B=figBack;
 const H0=p=>({stand:-81.5,walk:-81.5,bow:-78,genu:-67,kneel:-59.5,kbow:-50}[p]??-81.5);
 figFront=function(o){let s=_F(o);if(o.prop==="absolve"){const H=H0(o.pose);s+=L(`M-9,${H+5} Q-17,${H-2} -15.5,${H-15}`,FC.alb,5.2)+E(-15.5,H-18,2.5,3.2,FC.skin)+E(4,H+22,2.5,3.6,FC.skin)}return s};
 figBack=function(o){let s=_B(o);if(o.prop==="absolve"){const H=H0(o.pose);s+=L(`M10,${H+5} Q17,${H-2} 16,${H-14}`,FC.alb,5.2)+E(16,H-17,2.4,3,FC.skin)}return s};
 figSide=function(o){let s=_S(o);if(o.prop==="absolve"){const kn=o.pose==="kneel"||o.pose==="kbow";const hip=kn?-31:-50,L0=kn?-59.5:-81.5,Tt=L0-hip;
  s+=`<g transform="translate(0 ${hip})">${L(`M2,${Tt+5} Q9,${Tt-2} 9,${Tt-15}`,"#efe9de",5.2)}${E(9.4,Tt-18,2.4,3,FC.skin)}</g>`}return s};})();
/* ---------- the steps ---------- */
const CONF={
 prep:{la:"Præparatio",t:T("Before Confession","Avant la confession"),you:"kneel",shot:"pew",dur:8000,
  who:T("Confessions are being heard: the priest is in the confessional, a penitent is with him, another waits. Kneel in a pew near the confessional and ask for light.","On confesse : le prêtre est au confessionnal, un pénitent est avec lui, un autre attend. Agenouillez-vous dans un banc près du confessionnal et demandez la lumière."),
  text:"cprep",cmds:[]},
 exam:{la:"Examen conscientiæ",t:T("Examination of conscience","Examen de conscience"),you:"kneel",shot:"exam",dur:6000,
  who:T("Still kneeling, review your life since your last good Confession, commandment by commandment.","Toujours à genoux, repassez votre vie depuis votre dernière bonne confession, commandement par commandement."),
  text:"cexam",cmds:[]},
 wait:{la:"Exspectatio",t:T("Wait your turn","Attendre son tour"),you:"stand",shot:"pew",dur:10500,
  who:T("Go quietly to the confessional and wait a little apart, so as not to overhear. The penitent before you comes out and goes to say his penance.","Approchez-vous en silence du confessionnal et attendez un peu à l’écart, pour ne rien entendre. Le pénitent qui vous précède sort et va faire sa pénitence."),
  text:"cwait",cmds:[[0,"pose","YOU","stand"],[500,"go","YOU",[[4.6,17.7],[4.5,18.7],CPOS.wait],{face:120}],[4200,"pose","Q","stand"],[4500,"go","Q",[CPOS.door,[5.65,18.8],[5.65,13.7],[4.1,13.7]],{face:0,speed:1.3}],[4500,"fx","grille",false],[11000,"pose","Q","kneel"]]},
 enter:{la:"Ingressus",t:T("Kneel and make the Sign of the Cross","S’agenouiller et faire le signe de croix"),you:"kneel",shot:"box",dur:9000,
  who:T("Enter, draw the curtain and kneel facing the grille. The priest slides the grille open and gives his blessing; make the Sign of the Cross.","Entrez, tirez le rideau et agenouillez-vous face à la grille. Le prêtre ouvre le volet et bénit ; faites le signe de croix."),
  text:"center",cmds:[[0,"go","YOU",[CPOS.door,CPOS.kneelA],{face:180}],[2300,"pose","YOU","kneel"],[2800,"fx","grille",true],[3200,"face","P",0],[3800,"prop","P","absolve"],[6200,"prop","P",null],[6400,"pose","P","kbow"]]},
 last:{la:"Benedic mihi, Pater",t:T("Say when you last confessed","Dire depuis quand vous vous êtes confessé"),you:"kneel",shot:"inside",dur:6000,
  who:T("Begin with the customary request, then say how long it has been.","Commencez par la demande habituelle, puis dites depuis combien de temps."),text:"clast",cmds:[]},
 sins:{la:"Accusatio",t:T("Confess your sins simply","Confesser simplement ses péchés"),you:"kneel",shot:"inside",dur:6000,
  who:T("What is said here is under the seal of Confession. Nothing is shown.","Ce qui se dit ici est sous le sceau de la confession. Rien n’est montré."),text:"csins",cmds:[]},
 close:{la:"Conclusio",t:T("Conclude your accusation","Conclure son accusation"),you:"kneel",shot:"inside",dur:6000,
  who:T("Say that you are sorry for these sins and for any you have forgotten.","Dites que vous regrettez ces péchés et ceux que vous auriez oubliés."),text:"cclose",cmds:[]},
 counsel:{la:"Monitio et pœnitentia",t:T("Listen to counsel and accept penance","Écouter les conseils et accepter la pénitence"),you:"kneel",shot:"inside",dur:7000,
  who:T("The priest may ask a question, gives counsel and a penance.","Le prêtre peut poser une question ; il donne un conseil et une pénitence."),text:"ccounsel",cmds:[[300,"pose","P","kneel"]]},
 contr:{la:"Actus contritionis",t:T("Pray the Act of Contrition","Réciter l’acte de contrition"),you:"bow",shot:"inside",dur:7000,
  who:T("When he invites you, say the Act of Contrition while he prepares to absolve.","Quand il vous y invite, récitez l’acte de contrition pendant qu’il se prépare à absoudre."),text:"ccontr",cmds:[[300,"pose","YOU","kbow"]]},
 absol:{la:"Absolutio",t:T("Receive the priest’s absolution","Recevoir l’absolution du prêtre"),you:"bow",shot:"inside",dur:11000,
  who:T("The priest raises his right hand toward you and pronounces the absolution. At “in nomine Patris” make the Sign of the Cross.","Le prêtre lève la main droite vers vous et prononce l’absolution. À « in nomine Patris », faites le signe de croix."),
  text:"cabsol",cmds:[[0,"pose","YOU","kbow"],[600,"pose","P","kneel"],[1000,"prop","P","absolve"],[7400,"prop","P",null],[7600,"pose","YOU","kneel"]]},
 leave:{la:"Exitus",t:T("Leave and return to thanksgiving","Sortir et rendre grâce"),you:"stand",shot:"walk",dur:13500,
  who:T("The priest closes the grille. Rise, leave quietly and go to a pew near the altar. The next penitent goes in.","Le prêtre referme le volet. Levez-vous, sortez paisiblement et rejoignez un banc près de l’autel. Le pénitent suivant entre."),
  text:"cleave",cmds:[[200,"fx","grille",false],[300,"pose","P","kneel"],[600,"pose","YOU","stand"],[900,"go","YOU",[CPOS.door,[5.65,18.8],[5.65,8.7],[4.1,8.7]],{face:0,speed:1.45}],
   [2600,"pose","W","stand"],[2900,"go","W",[[4.6,16.7],[4.7,18.6],[5.4,20.9],CPOS.doorB,CPOS.kneelB],{face:0}],[3200,"face","P",180],[8200,"pose","W","kneel"],[12400,"pose","YOU","kneel"]]},
 after:{la:"Gratiarum actio",t:T("After Confession","Après la confession"),you:"kneel",shot:"after",dur:8000,
  who:T("Kneel before the tabernacle. Give thanks, then say your penance as soon as you reasonably can.","Agenouillez-vous devant le tabernacle. Rendez grâce, puis accomplissez votre pénitence dès que possible."),
  text:"cafter",cmds:[[0,"pose","YOU","kneel"],[0,"face","YOU",0]]}};
const CONF_SEQ=["prep","exam","wait","enter","last","sins","close","counsel","contr","absol","leave","after"];
/* ---------- texts ---------- */
const CMD_HEADS={en:["I · I am the Lord thy God","II · The name of God","III · The Lord’s Day","IV · Father and mother","V · Thou shalt not kill","VI · Purity","VII · Thou shalt not steal","VIII · False witness","IX · Thy neighbour’s wife","X · Thy neighbour’s goods"],
 fr:["I · Un seul Dieu tu adoreras","II · Dieu en vain tu ne jureras","III · Les dimanches tu garderas","IV · Tes père et mère honoreras","V · Homicide point ne seras","VI · Luxurieux point ne seras","VII · Le bien d’autrui tu ne prendras","VIII · Faux témoignage ne diras","IX · L’œuvre de chair ne désireras","X · Biens d’autrui ne convoiteras"]};
const card=(k,lead)=>`${lead?`<div class="cue">${esc(V(CFT(k,'')).toUpperCase())}</div>`:""}${note(CFT(k))}`;
const _textFor=textFor;
textFor=function(st){if(S.rite!=="conf")return _textFor(st);const P=CF.prayers;switch(st.text){
 case"cprep":return note(T(CF.guide.intro.en,CF.guide.intro.fr))+`<div class="cue">VENI, SANCTE SPIRITUS</div>`+swFull(P.veni.la,P.veni[S.lang])+foot(T(CF.guide.before.en,CF.guide.before.fr));
 case"cexam":return note(T(CF.path.descriptionEn,CF.path.descriptionFr))+CF.q.map((c,i)=>`<div class="cue">${esc(CMD_HEADS[S.lang][i].toUpperCase())}</div><p class="cq">${c[S.lang].map(esc).join("<br>")}</p>`).join("")+foot(T("These questions are an aid, not a list to read to the priest. Mortal sins must be confessed by kind and number.","Ces questions sont une aide, non une liste à lire au prêtre. Les péchés mortels se confessent selon leur espèce et leur nombre."));
 case"cwait":return card("at-priest");
 case"center":return `<div class="cue">✠ ${FR()?"SIGNE DE CROIX":"SIGN OF THE CROSS"}</div>`+card("cross-and-blessing");
 case"clast":return `<div class="big">${FR()?"« Bénissez-moi, mon Père, parce que j’ai péché. »":"“Bless me, Father, for I have sinned.”"}</div>`+card("last-confession");
 case"csins":return `<div class="big">${FR()?"Sous le sceau":"Under the seal"}</div>`+card("say-sins");
 case"cclose":return card("closing-accusation");
 case"ccounsel":return card("counsel-and-penance");
 case"ccontr":return card("contrition-penance")+`<div class="cue">${FR()?"ACTE DE CONTRITION":"ACT OF CONTRITION"}</div>`+swFull(P.contr.la,P.contr[S.lang]);
 case"cabsol":return card("priest-absolution")+`<div class="cue">${FR()?"LE PRÊTRE · EXTRAIT DE LA FORMULE":"THE PRIEST · FROM HIS FORMULA"}</div>`+swFull(CF.absol.la,CF.absol[S.lang])+`<div class="cue">✠ ${FR()?"SIGNEZ-VOUS À « IN NOMINE PATRIS »":"SIGN YOURSELF AT “IN NOMINE PATRIS”"}</div>`;
 case"cleave":return card("leave-confessional");
 case"cafter":return CF.after.map(c=>`<div class="cue">${esc((S.lang==="fr"?c.fr:c.en).toUpperCase())}</div>${note(T(c.bodyEn,c.bodyFr))}`).join("")+foot(T(CF.guide.after.en,CF.guide.after.fr))}
 return ""};
const _youText=youText;
youText=function(st){if(S.rite!=="conf")return _youText(st);const m={cprep:T("Kneel in a pew","À genoux dans un banc"),cexam:T("Kneel","À genoux"),cwait:T("Stand a little apart","Debout, un peu à l’écart"),center:T("Kneel · sign yourself","À genoux · signez-vous"),
 ccontr:T("Kneel · head bowed","À genoux · tête inclinée"),cabsol:T("Kneel · bow · sign yourself","À genoux · inclinez-vous · signez-vous"),cleave:T("Rise and leave quietly","Levez-vous et sortez en silence"),cafter:T("Kneel before the tabernacle","À genoux devant le tabernacle")};return m[st.text]||T("Kneel at the grille","À genoux devant la grille")};
const _seq=seq;seq=function(){return S.rite==="conf"?CONF_SEQ.map(k=>({k,...CONF[k]})):_seq()};
/* ---------- the world ---------- */
const _mount=mount;
mount=function(instant=false){if(S.rite!=="conf")return _mount(instant);
 cancelAnimationFrame(ENG.raf);ENG.bbs=[];ENG.actors={};ENG.fx={};ENG.yawMan=0;ENG.elMan=0;if(S.p==="4")S.p="3";
 const st=STYLE[S.p];const vp=$("#vp");vp.className="vp st-"+st+" p"+S.p+" conf";ENG.vp=vp;ENG.w=$("#w");
 const LAB=FR()?{altar:"AUTEL",credence:"CRÉDENCE",sacristy:"SACRISTIE",rail:"TABLE DE COMMUNION",gospel:"CÔTÉ ÉVANGILE",epistle:"CÔTÉ ÉPÎTRE",nave:"NEF"}:{altar:"ALTAR",credence:"CREDENCE",sacristy:"SACRISTY",rail:"COMMUNION RAIL",gospel:"GOSPEL SIDE",epistle:"EPISTLE SIDE",nave:"NAVE"};
 ENG.w.innerHTML=buildWorld({style:st,wallH:S.p==="1"?2.4:S.p==="3"?.45:9.5,arch:S.p==="2",lent:false,lab:LAB})+confWorld(st);
 for(const x of [-.62,.62,-.98,.98,-1.34,1.34])bbAdd({x,h:1.92,z:-.83,w:.2,ht:1.18,html:candleSVG(62,42,false)});
 bbAdd({x:0,h:2.36,z:-.66,w:.42,ht:.98,html:crucifixSVG()});
 bbAdd({x:-2.1,h:1.35,z:-.6,w:.6,ht:.98,html:angelSVG(1)});bbAdd({x:2.1,h:1.35,z:-.6,w:.6,ht:.98,html:angelSVG(-1)});
 bbAdd({x:-2.2,h:3.0,z:1.8,w:.24,ht:2.52,html:lampSVG()});
 bbAdd({x:6.0,h:2.75,z:20.75,w:.26,ht:.6,html:crucifixSVG()});
 ENG.fx.clamp=bbAdd({x:5.5,h:2.25,z:20.75,w:.5,ht:.5,html:glowSVG("255,214,140",.8),cls:"glow"});
 GLOW=bbAdd({x:0,h:0,z:0,w:.1,ht:.1,html:""});GLOW.show=false;MON=bbAdd({x:0,h:0,z:0,w:.1,ht:.1,html:""});MON.show=false;MON.tx=MON.th=MON.tz=0;
 HAZE=bbAdd({x:0,h:0,z:0,w:.1,ht:.1,html:""});HAZE.show=false;SMOKE=bbAdd({x:0,h:0,z:0,w:.1,ht:.1,html:""});SMOKE.show=false;RINGFX=bbAdd({x:0,h:0,z:0,w:.1,ht:.1,html:""});RINGFX.show=false;CANDX=[];
 if(st==="solid")bbAdd({x:0,h:.5,z:.4,w:9,ht:7,html:glowSVG("255,200,120",.12)});
 actorAdd("P",{kind:"stole",x:CPOS.priest[0],z:CPOS.priest[1]});
 CFAITH.forEach(([x,z,c],i)=>{const a=actorAdd("F"+i,{kind:"lay",x,z,c:LAY[c]});a.faith=true});
 actorAdd("Q",{kind:"lay",x:CPOS.kneelA[0],z:CPOS.kneelA[1],c:LAY[2]});actorAdd("W",{kind:"lay",x:4.3,z:16.7,c:LAY[7%LAY.length]});
 const y=actorAdd("YOU",{kind:"you",x:CPOS.you[0],z:CPOS.you[1],c:YOUC,you:true});y.b.el.classList.add("you");
 if(st==="line"){ENG.tilt=26;y.b.el.insertAdjacentHTML("beforeend",`<div class="youtag">${FR()?"VOUS":"YOU"}</div>`)}else ENG.tilt=0;$(".scr").classList.toggle("paper",st==="paper");
 ENG.follow=follow;ENG.last=0;resetWorld();S.i=Math.min(S.i,seq().length-1);show(S.i,!instant);camSnap();ENG.raf=requestAnimationFrame(tick)};
const _reset=resetWorld;
resetWorld=function(){if(S.rite!=="conf")return _reset();
 const set=(id,x,z,face,pose,vis=true)=>{const a=ENG.actors[id];if(!a)return;a.path=null;a.turn=null;a.x=x;a.z=z;a.face=face;a.pose=pose;a.vis=vis;a.b.h=hAt(x,z)-.035;a.prop=null};
 CFAITH.forEach(([x,z],i)=>set("F"+i,x,z,0,"kneel"));
 set("P",CPOS.priest[0],CPOS.priest[1],0,"kneel");set("Q",CPOS.kneelA[0],CPOS.kneelA[1],180,"kneel");set("W",4.3,16.7,0,"kneel");
 set("YOU",CPOS.you[0],CPOS.you[1],0,"kneel",S.p!=="2");FX.grille(false,true)};
FX.grille=function(open){document.querySelectorAll(".cgr").forEach(e=>e.classList.toggle("open",!!open))};
/* ---------- cameras ---------- */
const _camFor=camFor;
camFor=function(){if(S.rite!=="conf")return _camFor();const st=S._st;if(!st)return ENG.cam;const shot=st.shot||"pew";const p=S.p;const Y=ENG.actors.YOU||{x:CPOS.you[0],z:CPOS.you[1]};
 const inside=shot==="inside"||(shot==="box"&&Y.x>5.6);ENG.vp.classList.toggle("ccut",inside);if(ENG.actors.YOU)ENG.actors.YOU.vis=p!=="2";
 if(p==="1"){const C={pew:{T:[5.6,1.2,20.2],yaw:130,el:30,dist:27},exam:{T:[4.4,.9,18.6],yaw:136,el:30,dist:26},box:{T:[5.6,1,19.9],yaw:124,el:32,dist:24},inside:{T:[6,1,20.4],yaw:112,el:42,dist:18},
  walk:{T:[Y.x*.7+1.5,1,Y.z],yaw:140,el:40,dist:36},after:{T:[2.6,1,7.4],yaw:-30,el:30,dist:30}};return {...(C[shot]||C.pew),P:1100,oy:.33}}
 if(p==="2"){const eye=ENG.actors.YOU?poseEye():1.22;const e=[Y.x,eye,Y.z];let T=[6,1.6,20.75],P=300;
  if(shot==="exam"||shot==="after"||(shot==="pew"&&S._st.text==="cprep")){T=[0,1.75,-.3];P=shot==="after"?560:430}
  else if(inside){e[0]=5.98;e[1]=1.24;e[2]=19.72;T=[6.06,1.12,20.75];P=250}
  else if(shot==="walk"){const a=ENG.actors.YOU;const f=a?(a.face||0)*DEG:0;T=[Y.x+Math.sin(f)*4,1.55,Y.z-Math.cos(f)*4];P=430}
  const y=ENG.actors.YOU;if(y&&y.pose==="kbow"&&shot!=="inside")T=[T[0],T[1]-.8,T[2]];
  const dx=T[0]-e[0],dh=T[1]-e[1],dz=T[2]-e[2];const hd=Math.hypot(dx,dz);
  return {T,yaw:Math.atan2(dx,-dz)/DEG,el:-Math.atan2(dh,hd)/DEG,dist:Math.hypot(hd,dh),P,oy:.33}}
 const z=k=>2400/k;const C={pew:{T:[4.4,0,18.6],dist:z(44)},exam:{T:[3.6,0,17.8],dist:z(46)},box:{T:[5.4,0,19.9],dist:z(58)},inside:{T:[5.9,0,20.5],dist:z(80)},walk:{T:[Y.x*.6,0,Y.z],dist:z(30)},after:{T:[2,0,8],dist:z(34)}};
 return {...(C[shot]||C.pew),yaw:0,el:64,P:2400,oy:.36}};
/* ---------- sheet ---------- */
const _sheet=sheet;
sheet=function(st,Q){_sheet(st,Q);if(S.rite!=="conf")return;
 $("#eyb").textContent=ROMN[S.i+1]+" · "+st.la.toUpperCase();
 $("#rite").innerHTML=`<span class="pill1">${FR()?"CONFESSION":"CONFESSION"}</span>`;$("#hk").textContent=FR()?"CONFESSION":"CONFESSION";
 const pip=$("#pip");if(st.text==="cafter"||st.text==="cabsol"){pip.innerHTML=`<div class="pf" style="background-image:url(assets/img/murillo-the-return-of-the-prodigal-son.webp)"></div><span>✠</span>`;pip.classList.add("on");pip.classList.remove("big")}};
const _show=show;
show=function(i,animate=true){_show(i,animate);if(S.rite!=="conf")return;const st=S._st;clearTimeout(window.__cpip);
 if(st&&st.text==="cabsol")window.__cpip=setTimeout(()=>{if(S._st===st)$("#pip").classList.add("big")},animate?7800:0)};
/* the rite selector of the review panel */
const _side=side;side=function(){_side();const r=$("#ritec");if(r&&!r.querySelector('[data-rite="conf"]'))r.insertAdjacentHTML("beforeend",`<button data-rite="conf" class="${S.rite==="conf"?"on":""}">Confession</button>`)};

/* =====================================================================
   THE SACRAMENTS · Baptism, Confirmation, First Holy Communion,
   Extreme Unction (at home), Holy Orders, Matrimony. Same engine, same
   reader; Confession lives in devotions.patch.js.
   Texts: the app's own Formation guides (traditional-life.js, EN/FR) and
   the canonical prayer bank. Minister's formulas are not reproduced.
   ===================================================================== */
const LC=(fn,k)=>{const c=SD[fn].cards[k];return c?`<div class="cue">${esc((S.lang==="fr"?c.h[1]:c.h[0]).toUpperCase())}</div>${note(T(c.b[0],c.b[1]))}`:""};
const PR=(id,cue)=>{const p=SD.prayers[id]||AO_CANON.prayers[id];return (cue?`<div class="cue">${esc(V(cue))}</div>`:"")+swFull(p.la,p[S.lang]||p.en)};
const VR=(rows)=>`<div class="sw" data-sw><div class="st"><div class="a" lang="la">${rows.map(r=>`<b class="vr">℣</b>${esc(r[0])}<br><b class="vr">℟</b>${esc(r[1])}`).join("<br>")}</div><div class="b">${rows.map(r=>`<b class="vr">℣</b>${esc(r[2][S.lang==="fr"?1:0])}<br><b class="vr">℟</b>${esc(r[3][S.lang==="fr"?1:0])}`).join("<br>")}</div></div></div>`;
const WT=()=>foot(T("Responses of the older Roman Ritual; English and French given as working translations for this prototype.","Réponses de l’ancien Rituel romain ; anglais et français donnés comme traductions de travail pour ce prototype."));
/* ---------- figures: new vestments, props and lying poses ---------- */
(function(){const _F=figFront,_S=figSide,_B=figBack,_fig=fig;
 const H0=p=>({stand:-81.5,walk:-81.5,bow:-78,genu:-67,kneel:-59.5,kbow:-50}[p]??-81.5);
 const HY=(p,H,front)=>p==="kbow"?H+(front?4:3):p==="bow"?H-(front?4:5):H-9.5;
 const kindOf=o=>o.kind==="bishop"?"cope":o.kind==="stoleW"||o.kind==="deacon"?"stole":o.kind;
 const withW=(o,f)=>{if(o.kind!=="stoleW"&&o.kind!=="deacon")return f();const v=FC.vio;FC.vio=o.kind==="deacon"?"#efe1bd":"#f3ead5";try{return f()}finally{FC.vio=v}};
 const mitre=(hy)=>P(`M-6.8,${hy-4} L-6.2,${hy-17} Q-3,${hy-23} 0,${hy-27} Q3,${hy-23} 6.2,${hy-17} L6.8,${hy-4}Z`,"#f3ead5")+L(`M-6.8,${hy-5} L6.8,${hy-5} M0,${hy-5} V${hy-26}`,FC.gold,1.6);
 const crozier=(x,H)=>L(`M${x},${H+81} V${H-22}`,"url(#fgGold)",2.2)+L(`M${x},${H-22} C${x},${H-34} ${x+12},${H-34} ${x+11},${H-24} C${x+10},${H-19} ${x+5},${H-20} ${x+5},${H-24}`,"url(#fgGold)",2.2);
 const baby=(x,y,white)=>E(x,y,10,6.5,white?"#fbf8f0":"#f1ead9")+L(`M${x-9},${y} Q${x},${y+5} ${x+9},${y}`,"#d8cdb6",.8)+E(x-7,y-3,3.6,3.6,FC.skin)+(white?L(`M${x-2},${y-6} v12`,FC.gold,.8):"");
 const cup=(x,y,s=1)=>P(`M${x-4*s},${y} Q${x},${y+7*s} ${x+4*s},${y} Z`,"url(#fgGold)")+L(`M${x},${y+4*s} V${y+10*s} M${x-3.5*s},${y+10*s} H${x+3.5*s}`,FC.gold,1.4*s);
 const props=(o,H,front)=>{const pr=o.prop;let s="";
  if(pr==="crozier")s+=crozier(front?-15:15,H);
  if(pr==="baby"||pr==="babyW")s+=front?baby(0,H+24,pr==="babyW"):E(0,H+22,10,4,"#f1ead9",'opacity=".9"');
  if(pr==="extend")s+=L(`M-9,${H+5} Q-19,${H+4} -24,${H-4}`,FC.alb,5.2)+E(-25,H-6,2.5,3.2,FC.skin)+L(`M9,${H+5} Q19,${H+4} 24,${H-4}`,FC.alb,5.2)+E(25,H-6,2.5,3.2,FC.skin);
  if(pr==="shell")s+=L(`M-9,${H+5} Q-17,${H+2} -16,${H-6}`,FC.alb,5.2)+P(`M-21,${H-8} Q-16,${H-15} -11,${H-8} Q-16,${H-5} -21,${H-8}Z`,"url(#fgGold)");
  if(pr==="pyx")s+=front?P(`M-5,${H+16} h10 v7 h-10Z`,"url(#fgGold)")+P(`M-6,${H+15} h12 v2 h-12Z`,"#f3ead5"):"";
  if(pr==="ciborium"||pr==="host"){if(front){s+=P(`M-6,${H+24} Q0,${H+31} 6,${H+24}Z`,"url(#fgGold)")+L(`M0,${H+28} V${H+36} M-4,${H+36} H4`,FC.gold,1.6)+P(`M-5,${H+23} Q0,${H+17} 5,${H+23}Z`,"url(#fgGold)");if(pr==="host")s+=E(0,H+8,4.2,4.2,"#fbf6e6")+L(`M2,${H+12} Q3,${H+17} 1,${H+22}`,FC.skin,2.4)}}
  if(pr==="paten")s+=front?E(9,H+28,6,1.6,"url(#fgGold)"):"";
  if(pr==="chalice")s+=front?cup(0,H+16,1.4)+P(`M-6,${H+15} h12 v1.6 h-12Z`,"url(#fgGold)"):"";
  if(pr==="asp")s+=L(`M-9,${H+5} Q-17,${H+2} -16,${H-8}`,FC.alb,5.2)+L(`M-16,${H-8} L-20,${H-24}`,"#b8914a",1.6)+E(-20.5,H-26,2.6,2.6,"url(#fgGold)");
  return s};
 figFront=function(o){const k=kindOf(o);const s=withW(o,()=>_F({...o,kind:k,prop:["crozier","baby","babyW","extend","shell","pyx","ciborium","host","paten","chalice","asp"].includes(o.prop)?(o.prop==="extend"||o.prop==="shell"||o.prop==="asp"?"absolveX":"none"):o.prop}));const H=H0(o.pose);
  return s+(o.kind==="bishop"?mitre(HY(o.pose,H,true)):"")+props(o,H,true)};
 figBack=function(o){const k=kindOf(o);const s=withW(o,()=>_B({...o,kind:k,prop:["crozier","baby","babyW"].includes(o.prop)?null:o.prop}));const H=H0(o.pose);
  return s+(o.kind==="bishop"?mitre(HY(o.pose,H,false)):"")+(o.prop==="crozier"?crozier(15,H):"")+(o.prop==="extend"?L(`M9,${H+5} Q19,${H+4} 24,${H-4}`,FC.alb,5.2)+L(`M-9,${H+5} Q-19,${H+4} -24,${H-4}`,FC.alb,5.2):"")+(o.prop==="baby"||o.prop==="babyW"?E(0,H+22,11,4.4,"#f1ead9"):"")};
 figSide=function(o){const k=kindOf(o);const s=withW(o,()=>_S({...o,kind:k,prop:["crozier","baby","babyW","pyx","ciborium","host","paten","chalice"].includes(o.prop)?"book":["extend","shell","asp"].includes(o.prop)?"absolve":o.prop}));
  const p=o.pose,kn=p==="kneel"||p==="kbow";const hip=kn?-31:p==="genu"?-36:-50,L0=kn?-59.5:p==="genu"?-67:-81.5,Tt=L0-hip,rot=p==="kbow"?30:p==="bow"?17:0;let x="";
  if(o.kind==="bishop"){const ty=Tt-11.8;x+=`<g transform="translate(0 ${hip}) rotate(${rot})">${P(`M-3.8,${ty-4} L-3,${ty-17} Q1,${ty-25} 3,${ty-27} Q6,${ty-21} 8.6,${ty-15} L8.2,${ty-4}Z`,"#f3ead5")+L(`M-3.8,${ty-5} L8.2,${ty-5}`,FC.gold,1.4)}</g>`}
  if(o.prop==="crozier")x+=crozier(17,L0);
  if(o.prop==="baby"||o.prop==="babyW")x+=`<g transform="translate(0 ${hip})">${baby(13,Tt+20,o.prop==="babyW")}</g>`;
  if(["ciborium","host","chalice","pyx"].includes(o.prop))x+=`<g transform="translate(0 ${hip})">${cup(15,Tt+12,1.2)}</g>`;
  return s+x};
 fig=function(o){if(o.pose==="prone"||o.pose==="lie"){const inner=figSide({...o,pose:"stand",view:"right"});const lie=o.pose==="lie";
   return `<svg viewBox="-40 -160 80 162" width="100%" height="100%" overflow="visible"><g transform="translate(${lie?44:46} ${lie?-6:-4}) rotate(${lie?-78:-90})">${inner}</g>${lie?P(`M-30,-8 Q-6,-17 34,-12 L36,0 L-30,0Z`,"#e9e1cf")+L(`M-30,-8 Q-6,-17 34,-12`,"#c9bea6",.9):""}</svg>`}
  return _fig(o)};})();
/* ---------- worlds ---------- */
function sacChurchExtras(st,r){OUT=[];
 if(r==="bap"){box(-5.62,-5.18,0,.7,20.68,21.12,{t:"marble",f:"pedestal",b:"pedestal",l:"pedestal",r:"pedestal"});box(-5.85,-4.95,.7,.98,20.45,21.35,{t:"font",f:"marbleS",b:"marbleS",l:"marbleS",r:"marbleS"});
  face([1.1,2.3,21.985],[-2.2,0,0],[0,-2.3,0],"wdoor",{});if(st==="line")floor(-6.3,-4.3,19.6,19.9,.01,"label",{inner:`<span>${FR()?"FONTS BAPTISMAUX":"FONT"}</span>`,nolight:true})}
 return OUT.join("")}
function roomWorld(st){OUT=[];const H=st==="line"?.45:2.7;
 floor(-3,3,-2,3,0,"rfloor");wallE(-2,-3,3,0,H,"rwall");wallN(-3,-2,3,0,H,"rwall");wallS(3,-2,3,0,H,"rwall");
 if(H>2){face([.6,2.3,-1.99],[1.4,0,0],[0,-1.2,0],"window",{nolight:true});face([-2.99,2.2,2.4],[0,0,-1.0],[0,-2.2,0],"wdoor",{})}
 box(.4,2.4,0,.5,-1.9,.2,{t:"rsheet",f:"rbed",b:"rbed",l:"rbed",r:"rbed"});box(.4,2.4,.5,1.15,-1.98,-1.88,"rbed");box(.8,2.0,.5,.6,-1.85,-1.4,{t:"rpillow",f:"rpillow",l:"rpillow",r:"rpillow",b:"rpillow"});box(.95,1.85,.5,.7,-1.25,.05,{t:"rsheetB",f:"rsheetB",l:"rsheetB",r:"rsheetB",b:"rsheetB"},{skip:"b"});
 box(-1.7,-.5,0,.78,-1.9,-1.25,{t:"rcloth",f:"rcloth",l:"rcloth",r:"rcloth",b:"rcloth"});
 if(st==="line"){const lab=(x0,x1,z0,z1,t)=>floor(x0,x1,z0,z1,.01,"label",{inner:`<span>${t}</span>`,nolight:true});lab(-1.9,-.3,-1.15,-.9,FR()?"TABLE PRÉPARÉE":"SICK-CALL TABLE");lab(.4,2.4,.3,.55,FR()?"LIT":"BED");lab(-2.9,-1.9,2.6,2.85,FR()?"PORTE":"DOOR")}
 return OUT.join("")}
/* ---------- the rites ---------- */
const SP={door:[4.25,3.15]};
const KN=(ids)=>[0,"pose",ids,"kneel"],STN=(ids)=>[0,"pose",ids,"stand"];
const at=(t,c)=>[t,...c.slice(1)];
const BRIDE={coat:"#efe9dc",low:"#e2dacb",hair:"#5a4030",man:"#fbf8f0"},GROOM={coat:"#23272f",low:"#15181d",hair:"#3a2b20"},GIRL={coat:"#f3eee4",low:"#e6dfd2",hair:"#6b4f30",man:"#fbf8f0"},BOY={coat:"#2e3440",low:"#1d2128",hair:"#4a3326"};
const SAC={
 bap:{world:"church",name:T("Baptism","Le Baptême"),fn:"baptism",
  actors:[["P",{kind:"stole",x:0,z:20.4,face:180,prop:"book"}],["GM",{kind:"lay",x:-.35,z:21.25,c:LAY[1],prop:"baby"}],["PA",{kind:"lay",x:-1.05,z:21.6,c:LAY[0]}],["MA",{kind:"lay",x:1.05,z:21.6,c:LAY[3]}],
   ["F0",{kind:"lay",x:-2.6,z:16.7,c:LAY[4],pose:"kneel"}],["F1",{kind:"lay",x:2.4,z:15.7,c:LAY[5],pose:"kneel"}]],
  you:{x:.35,z:21.3,face:0,pose:"stand"},
  order:["door","salt","entry","renounce","water","chrism","after"],
  cams:{door:{p1:{T:[0,1,21],yaw:180,el:30,dist:24},p2:{T:[0,1.55,20.4]},p3:{T:[0,0,20.6],k:62}},
   font:{p1:{T:[-5,1,20.9],yaw:-145,el:32,dist:20},p2:{T:[-5.4,1.1,20.9],P:300},p3:{T:[-4.8,0,20.8],k:66}},
   walk:{p1:{T:[-2.6,1,20.8],yaw:-160,el:36,dist:26},p2:{T:[-5.4,1.2,20.9]},p3:{T:[-2.5,0,20.8],k:46}},
   after:{p1:{T:[-4,1,20],yaw:-130,el:34,dist:26},p2:{T:[-5.4,1,20.9]},p3:{T:[-3,0,20],k:40}}},
  steps:{
   door:{la:"Ad fores ecclesiæ",t:T("At the church door","À la porte de l’église"),you:"stand",shot:"door",dur:8000,
    who:T("The priest, in surplice and violet stole, meets the godparents and the child at the door: the child’s name, and what he asks of the Church of God — Faith.","Le prêtre, en surplis et étole violette, accueille à la porte les parrains et l’enfant : le nom de l’enfant, et ce qu’il demande à l’Église de Dieu — la Foi."),
    text:()=>LC("baptism","TRADITIONAL ROMAN ORDER · WHAT YOU MAY SEE")+VR([["Quid petis ab Ecclesia Dei?","Fidem.",["What dost thou ask of the Church of God?","Que demandez-vous à l’Église de Dieu ?"],["Faith.","La Foi."]],["Fides quid tibi præstat?","Vitam æternam.",["What doth faith bring thee?","Que vous donne la Foi ?"],["Life everlasting.","La vie éternelle."]]])+WT(),
    cmds:[[600,"pose","P","stand"],[1200,"go","P",[[0,20.75]],{face:180}]]},
   salt:{la:"Exorcismus · sal",t:T("Signs of the Cross and the salt","Signes de croix et sel"),you:"stand",shot:"door",dur:9000,
    who:T("The priest breathes on the child, signs the forehead and breast with the Cross, prays over him and places a little blessed salt on his lips.","Le prêtre souffle sur l’enfant, trace le signe de croix sur le front et la poitrine, prie sur lui et dépose sur ses lèvres un peu de sel bénit."),
    text:()=>LC("baptism","YOUR PART"),cmds:[[0,"prop","P",null],[400,"go","P",[[-.2,20.85]],{face:180}],[1600,"prop","P","absolve"],[3600,"prop","P",null],[5000,"prop","P","absolve"],[6600,"prop","P",null]]},
   entry:{la:"Ingredere in templum Dei",t:T("Into the church, to the font","Dans l’église, jusqu’aux fonts"),you:"walk",shot:"walk",dur:12000,
    who:T("The priest lays the end of his stole on the child and leads the godparents into the church. On the way to the font they say the Creed and the Our Father.","Le prêtre pose l’extrémité de son étole sur l’enfant et fait entrer les parrains dans l’église. En allant vers les fonts, ils disent le Credo et le Notre Père."),
    text:()=>PR("foundations_apostles_creed",T("THE GODPARENTS · CREDO","LES PARRAINS · CREDO"))+PR("foundations_our_father",T("PATER NOSTER","PATER NOSTER")),
    cmds:[[300,"go","P",[[-1.6,20.7],[-4.2,20.5]],{face:-115,speed:.8}],[900,"go","GM",[[-1.6,21.1],[-4.5,21.35]],{face:-150,speed:.8}],[1300,"go","YOU",[[-1.2,21.5],[-4.0,21.6]],{face:-150,speed:.8}],[1700,"go","PA",[[-2,21.7],[-3.4,21.8]],{face:-140,speed:.8}],[1900,"go","MA",[[-1.4,21.9],[-3.0,21.5]],{face:-140,speed:.8}]]},
   renounce:{la:"Ephpheta · abrenuntiatio",t:T("Ephpheta and the renunciations","Ephpheta et renonciations"),you:"stand",shot:"font",dur:9000,
    who:T("Ephpheta: the priest touches the ears and nostrils. The godparents renounce Satan for the child, and he is anointed with the oil of catechumens on the breast and between the shoulders.","Ephpheta : le prêtre touche les oreilles et les narines. Les parrains renoncent à Satan au nom de l’enfant, puis celui-ci reçoit l’huile des catéchumènes sur la poitrine et entre les épaules."),
    text:()=>`<div class="cue">${FR()?"LES PARRAINS RÉPONDENT":"THE GODPARENTS ANSWER"}</div>`+VR([["Abrenuntias satanæ?","Abrenuntio.",["Dost thou renounce Satan?","Renoncez-vous à Satan ?"],["I do renounce him.","J’y renonce."]],["Et omnibus operibus eius?","Abrenuntio.",["And all his works?","Et à toutes ses œuvres ?"],["I do renounce them.","J’y renonce."]],["Et omnibus pompis eius?","Abrenuntio.",["And all his pomps?","Et à toutes ses pompes ?"],["I do renounce them.","J’y renonce."]]])+WT(),
    cmds:[[300,"prop","P","absolve"],[2400,"prop","P",null],[5600,"prop","P","absolve"],[7600,"prop","P",null]]},
   water:{la:"Baptismus",t:T("The Baptism","Le Baptême"),you:"stand",shot:"font",dur:13000,
    who:T("The priest changes to a white stole. The godparents profess the faith and ask Baptism for the child; holding him over the font, they hear the words while the water is poured three times in the form of a cross.","Le prêtre prend l’étole blanche. Les parrains professent la foi et demandent le Baptême pour l’enfant ; le tenant au-dessus des fonts, ils entendent les paroles tandis que l’eau est versée trois fois en forme de croix."),
    text:()=>VR([["Credis in Deum Patrem…?","Credo.",["Dost thou believe in God the Father…?","Croyez-vous en Dieu le Père… ?"],["I do believe.","Je crois."]],["Vis baptizari?","Volo.",["Wilt thou be baptized?","Voulez-vous être baptisé ?"],["I will.","Je le veux."]]])+WT()+LC("baptism","WHAT BAPTISM DOES"),
    cmds:[[200,"kind","P","stoleW"],[1600,"go","GM",[[-4.75,21.0]],{face:-120}],[1800,"go","YOU",[[-4.35,21.35]],{face:-135}],[4200,"prop","P","shell"],[5200,"fx","pour"],[6800,"fx","pour"],[8400,"fx","pour"],[10200,"prop","P",null]]},
   chrism:{la:"Chrisma · vestis · lumen",t:T("Chrism, white garment, lighted candle","Saint chrême, vêtement blanc, cierge allumé"),you:"stand",shot:"font",dur:11000,
    who:T("The child is anointed with chrism on the crown of the head, receives the white garment, and the godfather receives the lighted candle.","L’enfant reçoit l’onction du saint chrême au sommet de la tête, puis le vêtement blanc ; le parrain reçoit le cierge allumé."),
    text:()=>LC("baptism","GODPARENTS AFTER THE CEREMONY"),
    cmds:[[400,"prop","P","absolve"],[2400,"prop","P",null],[3600,"prop","GM","babyW"],[6000,"prop","YOU","torch"],[8600,"prop","P","absolve"],[10200,"prop","P",null]]},
   after:{la:"Vade in pace",t:T("Go in peace","Allez en paix"),you:"stand",shot:"after",dur:7000,
    who:T("The newly baptized is a child of God and of the Church. The family may go to Our Lady’s altar to give thanks.","Le nouveau baptisé est enfant de Dieu et de l’Église. La famille peut aller rendre grâce à l’autel de la Vierge."),
    text:()=>LC("baptism","Emergency Baptism · only in real necessity")+LC("baptism","Older Roman form"),cmds:[]}}},
 cfm:{world:"church",name:T("Confirmation","La Confirmation"),fn:"confirmation",
  actors:[["B",{kind:"bishop",x:0,z:2.2,face:180,prop:"crozier"}],["M1",{kind:"server",x:-.9,z:2.4,face:180}],["M2",{kind:"server",x:.9,z:2.4,face:180}],
   ["C0",{kind:"lay",x:-2.6,z:5.35,c:LAY[1],pose:"kneel"}],["C2",{kind:"lay",x:1.4,z:5.35,c:LAY[4],pose:"kneel"}],["C3",{kind:"lay",x:2.6,z:5.35,c:LAY[5],pose:"kneel"}],
   ["S0",{kind:"lay",x:-2.6,z:5.95,c:LAY[2]}],["S1",{kind:"lay",x:-1.4,z:5.95,c:LAY[3]}],["S2",{kind:"lay",x:1.4,z:5.95,c:LAY[6]}],["S3",{kind:"lay",x:2.6,z:5.95,c:LAY[0]}]],
  you:{x:-1.4,z:5.35,face:0,pose:"kneel"},
  order:["prep","invoke","anoint","cheek","end"],
  cams:{wide:{p1:{T:[0,1,3.6],yaw:-28,el:30,dist:24},p2:{T:[0,2.3,2.2]},p3:{T:[0,0,4],k:52}},
   rail:{p1:{T:[-1,1,4.8],yaw:-50,el:24,dist:16},p2:{T:[-1.3,1.75,4.1],P:240},p3:{T:[-.5,0,4.9],k:74}}},
  steps:{
   prep:{la:"Præparatio",t:T("Before Confirmation","Avant la confirmation"),you:"kneel",shot:"wide",dur:7000,
    who:T("The confirmands kneel at the communion rail, each sponsor standing behind. The bishop waits at the foot of the altar, in cope and mitre, with his crozier.","Les confirmands sont à genoux à la table de communion, chaque parrain debout derrière. L’évêque attend au pied de l’autel, en chape et mitre, avec sa crosse."),
    text:()=>LC("confirmation","BEFORE CONFIRMATION")+PR("sacrament_come_holy_spirit",T("VENI, SANCTE SPIRITUS","VENI, SANCTE SPIRITUS")),cmds:[]},
   invoke:{la:"Spiritus Sanctus superveniat",t:T("The invocation of the Holy Ghost","L’invocation de l’Esprit-Saint"),you:"kneel",shot:"wide",dur:10000,
    who:T("Without mitre, hands extended over all the confirmands, the bishop prays for the seven gifts of the Holy Ghost.","Sans mitre, les mains étendues sur tous les confirmands, l’évêque prie pour les sept dons de l’Esprit-Saint."),
    text:()=>LC("confirmation","TRADITIONAL ROMAN ORDER · WHAT YOU MAY SEE"),cmds:[[400,"prop","B","extend"],[9000,"prop","B","crozier"]]},
   anoint:{la:"Chrismatio",t:T("The anointing with chrism","L’onction du saint chrême"),you:"kneel",shot:"rail",dur:12500,
    who:T("The bishop comes to each candidate; the sponsor places the right hand on the candidate’s shoulder. The bishop anoints the forehead with chrism in the form of a cross.","L’évêque vient à chaque confirmand ; le parrain pose la main droite sur l’épaule du confirmand. L’évêque oint le front du saint chrême en forme de croix."),
    text:()=>LC("confirmation","THE SPONSOR"),
    cmds:[[0,"prop","B",null],[300,"go","B",[[-1.6,3.4],[-2.6,4.35]],{face:180}],[300,"go","M1",[[-1.9,3.6],[-3.1,4.3]],{face:180}],[3300,"prop","B","absolve"],[4400,"prop","B",null],[4800,"go","B",[[-1.4,4.35]],{face:180}],[4800,"go","M1",[[-1.9,4.3]],{face:180}],[6400,"prop","B","absolve"],[8600,"prop","B",null]]},
   cheek:{la:"Pax tecum",t:T("The light touch on the cheek","Le léger soufflet"),you:"kneel",shot:"rail",dur:8000,
    who:T("The bishop touches the cheek lightly, as a soldier of Christ is reminded he must be ready to suffer for the Faith, and gives the sign of peace.","L’évêque touche légèrement la joue — le soldat du Christ doit être prêt à souffrir pour la Foi — et donne le signe de paix."),
    text:()=>LC("confirmation","WHAT THE SACRAMENT DOES")+LC("confirmation","Older Roman Pontifical"),
    cmds:[[600,"prop","B","absolve"],[1800,"prop","B",null],[3200,"go","B",[[1.4,4.35]],{face:180}],[3200,"go","M1",[[.9,4.3]],{face:180}],[5600,"prop","B","absolve"],[6600,"prop","B",null]]},
   end:{la:"Benedictio",t:T("The blessing","La bénédiction"),you:"kneel",shot:"wide",dur:9000,
    who:T("When all have been confirmed, the bishop returns to the altar, washes his hands, and blesses the confirmed.","Quand tous sont confirmés, l’évêque revient à l’autel, se lave les mains et bénit les confirmés."),
    text:()=>LC("confirmation","OLD PONTIFICAL RUBRICS ARE NOT AUTOMATIC CURRENT RULES"),
    cmds:[[200,"go","B",[[1.6,3.4],[0,2.2]],{face:180}],[200,"go","M1",[[-.4,3.6],[-.9,2.4]],{face:180}],[4800,"prop","B","crozier"],[6000,"prop","B","absolve"],[7600,"prop","B","crozier"]]}}},
 com:{world:"church",name:T("Holy Communion","La sainte Communion"),fn:"firstCommunion",
  actors:[["P",{kind:"stoleW",x:0,z:1.66,face:0}],["M",{kind:"server",x:.78,z:1.86,face:0,pose:"kneel"}],
   ["K0",{kind:"lay",x:-3.6,z:7.7,c:GIRL,s:.78,pose:"kneel"}],["K1",{kind:"lay",x:-1.6,z:7.7,c:BOY,s:.78,pose:"kneel"}],["K3",{kind:"lay",x:1.6,z:7.7,c:GIRL,s:.78,pose:"kneel"}],["K4",{kind:"lay",x:2.6,z:7.7,c:BOY,s:.78,pose:"kneel"}],
   ["F0",{kind:"lay",x:-2.6,z:9.7,c:LAY[0],pose:"kneel"}],["F1",{kind:"lay",x:2.5,z:9.7,c:LAY[1],pose:"kneel"}]],
  you:{x:-2.6,z:7.7,face:0,pose:"kneel",s:.78},
  order:["prep","conf","ecce","rail","thanks"],
  cams:{wide:{p1:{T:[0,1,4.4],yaw:-30,el:30,dist:24},p2:{T:[0,1.75,-.3]},p3:{T:[0,0,5],k:46}},
   rail:{p1:{T:[-1,1,4.9],yaw:-40,el:22,dist:14},p2:{T:[-2.0,1.25,4.2],P:220},p3:{T:[-.6,0,4.9],k:76}},
   pews:{p1:{T:[0,1,6.6],yaw:-30,el:32,dist:24},p2:{T:[0,1.75,-.3]},p3:{T:[0,0,6.8],k:46}}},
  steps:{
   prep:{la:"Præparatio",t:T("Prepare for Holy Communion","Se préparer à la sainte Communion"),you:"kneel",shot:"pews",dur:7000,
    who:T("The first communicants kneel in the front pews, recollected, fasting, having made their First Confession.","Les premiers communiants sont à genoux aux premiers bancs, recueillis, à jeun, après leur première confession."),
    text:()=>LC("firstCommunion","PREPARE FOR HOLY COMMUNION"),cmds:[]},
   conf:{la:"Confiteor",t:T("The Confiteor","Le Confiteor"),you:"kneel",shot:"wide",dur:10000,
    who:T("The priest opens the tabernacle and genuflects; the server says the Confiteor in the name of the communicants.","Le prêtre ouvre le tabernacle et fait la génuflexion ; le servant dit le Confiteor au nom des communiants."),
    text:()=>`<div class="cue">${FR()?"FRAPPEZ-VOUS LA POITRINE À MEA CULPA":"STRIKE THE BREAST AT MEA CULPA"}</div>`+PR("mass_confiteor"),
    cmds:[[300,"go","P",[[0,1.1],[0,.32]],{face:0}],[2600,"fx","tab",true],[3200,"pose","P","genu"],[4200,"pose","P","stand"],[4400,"prop","P","ciborium"],[5000,"pose","M","kbow"],[9000,"pose","M","kneel"]]},
   ecce:{la:"Ecce Agnus Dei",t:T("Behold the Lamb of God","Voici l’Agneau de Dieu"),you:"kneel",shot:"wide",dur:12000,
    who:T("The priest turns, holding up the Host: Ecce Agnus Dei. Three times the communicants say Domine, non sum dignus, striking the breast, then come to the rail.","Le prêtre se tourne, élevant l’Hostie : Ecce Agnus Dei. Trois fois les communiants disent Domine, non sum dignus en se frappant la poitrine, puis viennent à la table de communion."),
    text:()=>`<div class="cue">${FR()?"TROIS FOIS · FRAPPEZ-VOUS LA POITRINE":"THREE TIMES · STRIKE THE BREAST"}</div>`+PR("adoration_lord_i_am_not_worthy"),
    cmds:[[200,"face","P",180],[400,"prop","P","host"],[5200,"prop","P","ciborium"],[5600,"go","P",[[0,1.1],[0,3.6]],{face:180}],[5600,"go","M",[[.5,1.6],[.4,3.8]],{face:180}],
     [5800,"pose",["YOU","K0","K1","K3","K4"],"stand"],[6000,"go","YOU",[[-.6,7.7],[-.6,6.3],[-2.0,5.6],[-2.0,5.35]],{face:0}],[6400,"go","K0",[[-.7,7.75],[-.7,6.2],[-2.9,5.6],[-2.9,5.35]],{face:0}],[6200,"go","K1",[[-.5,7.6],[-.5,6.4],[-1.1,5.35]],{face:0}],[6200,"go","K3",[[.5,7.6],[.5,6.4],[1.1,5.35]],{face:0}],[6400,"go","K4",[[.6,7.75],[.6,6.2],[2.0,5.6],[2.0,5.35]],{face:0}],
     [10800,"pose",["YOU","K0","K1","K3","K4"],"kneel"]]},
   rail:{la:"Corpus Domini nostri",t:T("Communion at the rail","La Communion à la table sainte"),you:"kneel",shot:"rail",dur:12000,
    who:T("The priest goes along the rail; the server holds the paten beneath each chin. Receive kneeling, on the tongue; the priest’s formula already ends with Amen.","Le prêtre passe le long de la table de communion ; le servant tient la patène sous chaque menton. On reçoit à genoux, sur la langue ; la formule du prêtre contient déjà l’Amen."),
    text:()=>LC("firstCommunion","1962 PRACTICAL REHEARSAL"),
    cmds:[[0,"prop","M","paten"],[200,"go","P",[[-2.9,4.35]],{face:180}],[300,"go","M",[[-2.5,4.3]],{face:180}],[2800,"prop","P","host"],[3600,"prop","P","ciborium"],[4000,"go","P",[[-2.0,4.35]],{face:180}],[4100,"go","M",[[-1.6,4.3]],{face:180}],[5600,"prop","P","host"],[6600,"prop","P","ciborium"],[6800,"pose","YOU","kbow"],[7200,"go","P",[[-1.1,4.35],[1.1,4.35],[2.0,4.35]],{face:180}],[7300,"go","M",[[-.7,4.3],[1.5,4.3],[2.4,4.3]],{face:180}],[10400,"pose","YOU","kneel"]]},
   thanks:{la:"Gratiarum actio",t:T("Thanksgiving","L’action de grâces"),you:"kneel",shot:"pews",dur:11000,
    who:T("The children return to their places and kneel in thanksgiving; the priest returns to the altar and closes the tabernacle.","Les enfants regagnent leur place et s’agenouillent pour l’action de grâces ; le prêtre remonte à l’autel et ferme le tabernacle."),
    text:()=>LC("firstCommunion","AFTER RECEIVING")+LC("firstCommunion","FIRST COMMUNION IS A BEGINNING"),
    cmds:[[0,"prop","M",null],[200,"pose",["YOU","K0","K1","K3","K4"],"stand"],[400,"go","YOU",[[-2.0,5.7],[-.6,6.3],[-.6,7.7],[-2.6,7.7]],{face:0}],[700,"go","K0",[[-2.9,5.7],[-.7,6.2],[-.7,7.75],[-3.6,7.7]],{face:0}],[500,"go","K1",[[-.5,6.4],[-.5,7.6],[-1.6,7.7]],{face:0}],[500,"go","K3",[[.5,6.4],[.5,7.6],[1.6,7.7]],{face:0}],[700,"go","K4",[[2.0,5.7],[.6,6.2],[.6,7.75],[2.6,7.7]],{face:0}],
     [400,"go","P",[[0,3.6],[0,.32]],{face:0}],[400,"go","M",[[.5,3.8],[.78,1.86]],{face:0}],[6400,"pose",["YOU","K0","K1","K3","K4"],"kneel"],[5200,"prop","P",null],[5600,"pose","P","genu"],[6600,"pose","P","stand"],[6800,"fx","tab",false],[7400,"go","P",[[0,1.66]],{face:0}],[9400,"pose",["P","M"],"kneel"]]}}},
 ext:{world:"room",name:T("Extreme Unction","L’Extrême-Onction"),fn:"sick",
  actors:[["P",{kind:"stole",x:-3.6,z:1.5,face:90,vis:false,prop:"pyx"}],
   ["F0",{kind:"lay",x:-.6,z:1.0,c:LAY[1],pose:"kneel",face:20}],["F1",{kind:"lay",x:.9,z:1.6,c:LAY[5],pose:"kneel",face:0}]],
  you:{x:.1,z:1.4,face:10,pose:"kneel"},
  order:["room","arrive","confess","viat","anoint","pray","death"],
  cams:{room:{p1:{T:[0,.9,-.4],yaw:-28,el:34,dist:16},p2:{T:[-1.1,.9,-1.6]},p3:{T:[0,0,.5],k:34}},
   bed:{p1:{T:[1,.8,-.6],yaw:-18,el:30,dist:13},p2:{T:[1.0,.8,-1.2],P:300},p3:{T:[0,0,.5],k:34}},
   door:{p1:{T:[-1.4,.9,.6],yaw:-48,el:32,dist:15},p2:{T:[-2.6,1.5,1.5]},p3:{T:[0,0,.5],k:34}}},
  steps:{
   room:{la:"Præparatio",t:T("Prepare the room","Préparer la chambre"),you:"kneel",shot:"room",dur:7000,
    who:T("Before the priest comes, a small table is covered with a white cloth: a crucifix between two lighted candles, holy water, and what he may need.","Avant l’arrivée du prêtre, on couvre une petite table d’une nappe blanche : un crucifix entre deux cierges allumés, de l’eau bénite, et ce dont il pourrait avoir besoin."),
    text:()=>LC("sick","PREPARE"),cmds:[[2600,"fx","rcand",true]]},
   arrive:{la:"Pax huic domui",t:T("The priest arrives with Our Lord","Le prêtre arrive avec Notre-Seigneur"),you:"kneel",shot:"door",dur:11000,
    who:T("Someone meets the priest at the door with a lighted candle and leads him in silence; all kneel, for he carries the Blessed Sacrament. He places the pyx on the table and sprinkles holy water.","On accueille le prêtre à la porte avec un cierge allumé et on le conduit en silence ; tous s’agenouillent, car il porte le Saint-Sacrement. Il dépose la custode sur la table et asperge d’eau bénite."),
    text:()=>LC("sick","VIATICUM & ‘LAST RITES’"),
    cmds:[[0,"pose","F0","stand"],[0,"prop","F0","torch"],[300,"go","F0",[[-2.3,1.5]],{face:-90}],[2600,"vis","P",true],[2700,"go","P",[[-2.6,1.5]],{face:90}],[3600,"pose","F0","kneel"],[4400,"pose","F0","stand"],[4600,"go","F0",[[-1.6,.2],[-1.9,-.9]],{face:150}],[4900,"go","P",[[-1.2,.3],[-1.1,-.95]],{face:180}],[8000,"prop","P",null],[8200,"face","P",90],[8800,"prop","P","asp"],[10400,"prop","P",null],[8000,"pose","F0","kneel"],[8000,"prop","F0",null]]},
   confess:{la:"Confessio",t:T("Confession","La confession"),you:"kneel",shot:"bed",dur:10000,
    who:T("If the sick person can confess, everyone else leaves the room. The priest sits by the bed and hears the confession.","Si le malade peut se confesser, tous les autres quittent la chambre. Le prêtre s’assied près du lit et entend la confession."),
    text:()=>LC("sick","RECEIVE"),
    cmds:[[200,"pose",["F0","F1","YOU"],"stand"],[600,"go","F0",[[-2.2,1.3],[-3.4,1.5]],{speed:.9}],[900,"go","F1",[[-1,1.9],[-3.4,1.7]],{speed:.9}],[1200,"go","YOU",[[-1.4,1.6],[-3.4,1.6]],{speed:.9}],[3800,"vis","F0",false],[4200,"vis","F1",false],[4400,"vis","YOU",false],[1000,"go","P",[[-.2,-.4],[.15,-.6]],{face:90}],[3600,"pose","P","kneel"],[7400,"prop","P","absolve"],[9000,"prop","P",null]]},
   viat:{la:"Viaticum",t:T("Viaticum","Le viatique"),you:"kneel",shot:"bed",dur:12000,
    who:T("The family returns and kneels. The Confiteor is said; the priest gives Holy Communion as Viaticum, food for the journey.","La famille revient et s’agenouille. On dit le Confiteor ; le prêtre donne la sainte Communion en viatique, nourriture pour le passage."),
    text:()=>PR("mass_confiteor",T("CONFITEOR","CONFITEOR")),
    cmds:[[0,"vis",["F0"],true],[0,"vis","F1",true],[0,"vis","YOU",true],[100,"go","F0",[[-1.6,1.4],[-.6,1.0]],{face:20}],[300,"go","F1",[[-1,1.9],[.9,1.6]],{face:0}],[500,"go","YOU",[[-1.4,1.6],[.1,1.4]],{face:10}],[3800,"pose",["F0","F1","YOU"],"kneel"],[600,"pose","P","stand"],[800,"go","P",[[-.6,-.4],[-1.1,-.95]],{face:180}],[3400,"pose","P","genu"],[4300,"pose","P","stand"],[4500,"prop","P","host"],[5200,"go","P",[[-.2,-.4],[.25,-.7]],{face:90}],[8200,"prop","P","pyx"],[8400,"pose",["F0","F1","YOU"],"kbow"],[10400,"pose",["F0","F1","YOU"],"kneel"]]},
   anoint:{la:"Extrema Unctio",t:T("Extreme Unction","L’Extrême-Onction"),you:"kneel",shot:"bed",dur:13000,
    who:T("The priest anoints the senses with the holy oil, praying at each: in the older rite the eyes, ears, nostrils, lips, hands and feet.","Le prêtre oint les sens de l’huile sainte, en priant à chacun : dans le rite ancien, les yeux, les oreilles, les narines, les lèvres, les mains et les pieds."),
    text:()=>LC("sick","WHEN ANOINTING APPLIES")+LC("sick","Why the traditional and current ceremonies may look different"),
    cmds:[[200,"prop","P",null],[400,"go","P",[[.3,-1.3]],{face:90}],...[1400,3000,4600,6200].map(t=>[t,"prop","P","absolve"]),...[2400,4000,5600,7200].map(t=>[t,"prop","P",null]),[7600,"go","P",[[.3,-.2]],{face:90}],[8600,"prop","P","absolve"],[9800,"prop","P",null],[10400,"prop","P","absolve"],[11600,"prop","P",null]]},
   pray:{la:"Commendatio",t:T("Pray with the sick","Prier avec le malade"),you:"kneel",shot:"room",dur:8000,
    who:T("The priest may give the Apostolic Blessing before leaving. Stay with the sick person: familiar prayers, the Rosary, and silence.","Le prêtre peut donner la Bénédiction apostolique avant de partir. Restez auprès du malade : prières familières, chapelet, silence."),
    text:()=>LC("sick","PRAY WITH THE SICK")+PR("sacrament_act_of_contrition",T("AN ACT OF CONTRITION","UN ACTE DE CONTRITION")),
    cmds:[[400,"prop","P","absolve"],[2600,"prop","P",null],[3400,"go","P",[[-1.1,-.95]],{face:180}],[5200,"prop","P","pyx"],[5400,"go","P",[[-1.6,.6],[-2.6,1.5],[-3.6,1.5]],{speed:.9}],[7900,"vis","P",false]]},
   death:{la:"Requiem æternam",t:T("When death has come","Quand la mort est venue"),you:"kneel",shot:"room",dur:7000,
    who:T("When death has occurred, prayer turns from the dying to the departed.","Lorsque la mort est survenue, la prière passe du mourant au défunt."),
    text:()=>LC("sick","WHEN DEATH OCCURS")+PR("foundations_eternal_rest",T("REQUIEM ÆTERNAM","REQUIEM ÆTERNAM")),cmds:[[2000,"fx","rcand",true]]}}},
 ord:{world:"church",name:T("Holy Orders","L’Ordre"),fn:"holyOrders",
  actors:[["B",{kind:"bishop",x:0,z:1.5,face:180,prop:"crozier"}],["M1",{kind:"server",x:-1.0,z:1.7,face:180}],
   ["O0",{kind:"deacon",x:-1.0,z:7.7,face:0,pose:"kneel"}],["O1",{kind:"deacon",x:0,z:7.7,face:0,pose:"kneel",vis:true}],["O2",{kind:"deacon",x:1.0,z:7.7,face:0,pose:"kneel"}],
   ["R0",{kind:"stoleW",x:-3.6,z:2.2,face:90}],["R1",{kind:"stoleW",x:-3.6,z:3.0,face:90}],["R2",{kind:"stoleW",x:3.6,z:2.2,face:-90}],["R3",{kind:"stoleW",x:3.6,z:3.0,face:-90}],
   ["F0",{kind:"lay",x:-3.3,z:9.7,c:LAY[0],pose:"kneel"}],["F1",{kind:"lay",x:2.4,z:9.7,c:LAY[1],pose:"kneel"}],["F2",{kind:"lay",x:-2.4,z:10.7,c:LAY[3],pose:"kneel"}],["F3",{kind:"lay",x:1.6,z:10.7,c:LAY[5],pose:"kneel"}]],
  you:{x:-2.3,z:8.7,face:0,pose:"kneel"},
  order:["call","prostr","hands","vest","pray"],
  cams:{wide:{p1:{T:[0,1,3.4],yaw:-30,el:32,dist:24},p2:{T:[0,1.4,2.6]},p3:{T:[0,0,4],k:46}},
   close:{p1:{T:[0,1,2.6],yaw:-36,el:26,dist:16},p2:{T:[0,1.3,2.6]},p3:{T:[0,0,2.8],k:66}}},
  steps:{
   call:{la:"Accedant",t:T("The calling of the ordinands","L’appel des ordinands"),you:"kneel",shot:"wide",dur:11000,
    who:T("During the solemn Mass, after the Gradual, the deacons to be ordained are called by name. Each answers Adsum, comes forward with a candle, and kneels before the bishop.","Pendant la messe solennelle, après le graduel, les diacres à ordonner sont appelés par leur nom. Chacun répond Adsum, s’avance un cierge à la main et s’agenouille devant l’évêque."),
    text:()=>LC("holyOrders","WHAT MAKES AN ORDINATION SACRAMENTAL?"),
    cmds:[[300,"pose",["O0","O1","O2"],"stand"],[400,"prop",["O0"],"torch"],[500,"go","O0",[[-1.0,5.6],[-.62,4.8],[-1.0,2.7]],{face:0}],[900,"go","O1",[[0,5.6],[0,2.7]],{face:0}],[1300,"go","O2",[[1.0,5.6],[.62,4.8],[1.0,2.7]],{face:0}],[400,"face","B",180],[7200,"pose",["O0","O1","O2"],"kneel"]]},
   prostr:{la:"Litaniæ Sanctorum",t:T("Prostrate during the Litany of the Saints","Prosternés pendant les litanies des saints"),you:"kneel",shot:"wide",dur:11000,
    who:T("The ordinands lie prostrate on the floor of the sanctuary while the whole Church on earth calls on the Church in heaven; the bishop kneels at his faldstool.","Les ordinands se prosternent sur le pavé du sanctuaire pendant que l’Église de la terre invoque l’Église du ciel ; l’évêque s’agenouille à son faldistoire."),
    text:()=>LC("holyOrders","WHAT YOU MAY SEE AT A TRADITIONAL PRIESTLY ORDINATION"),
    cmds:[[200,"prop","O0",null],[600,"pose",["O0","O1","O2"],"prone"],[800,"face","B",0],[1400,"prop","B",null],[1800,"pose","B","kneel"],[1800,"pose",["F0","F1","F2","F3","YOU"],"kneel"],[9600,"pose","B","stand"],[9800,"face","B",180],[10400,"pose",["O0","O1","O2"],"kneel"]]},
   hands:{la:"Impositio manuum",t:T("The imposition of hands","L’imposition des mains"),you:"kneel",shot:"close",dur:15000,silence:[600,13600],
    who:T("In silence the bishop lays both hands on the head of each ordinand; then every priest present does the same. This is the essential matter of the sacrament.","En silence, l’évêque impose les deux mains sur la tête de chaque ordinand ; puis tous les prêtres présents font de même. C’est la matière essentielle du sacrement."),
    text:()=>`<div class="big">${FR()?"En silence":"In silence"}</div>`+LC("holyOrders","THE SACRAMENT TODAY"),
    cmds:[[400,"go","B",[[-1.0,2.15]],{face:180}],[1400,"prop","B","extend"],[2600,"prop","B",null],[2800,"go","B",[[0,2.15]],{face:180}],[3800,"prop","B","extend"],[5000,"prop","B",null],[5200,"go","B",[[1.0,2.15]],{face:180}],[6200,"prop","B","extend"],[7400,"prop","B",null],[7600,"go","B",[[0,1.5]],{face:180}],
     [6000,"go","R0",[[-2,2.1],[-1.0,2.15]],{face:180}],[8000,"prop","R0","extend"],[9000,"prop","R0",null],[9200,"go","R0",[[0,2.15]],{face:180}],[10200,"prop","R0","extend"],[11200,"prop","R0",null],[11400,"go","R0",[[1,2.15]],{face:180}],[12400,"prop","R0","extend"],[13400,"prop","R0",null],[13600,"go","R0",[[2.6,2.4],[3.0,2.2]],{face:-90}]]},
   vest:{la:"Unctio manuum · traditio instrumentorum",t:T("Vested, anointed, given the chalice","Revêtus, oints, recevant le calice"),you:"kneel",shot:"close",dur:12000,
    who:T("The bishop crosses the stole on each new priest’s breast and clothes him with the chasuble; he anoints the palms with the oil of catechumens, then gives the chalice with wine and the paten with the host.","L’évêque croise l’étole sur la poitrine de chaque nouveau prêtre et le revêt de la chasuble ; il oint ses paumes de l’huile des catéchumènes, puis lui remet le calice avec le vin et la patène avec l’hostie."),
    text:()=>LC("holyOrders","THE OLDER ROMAN LADDER")+LC("holyOrders","1961–1962 Pontifical"),
    cmds:[[300,"kind",["O0","O1","O2"],"stoleW"],[600,"go","B",[[0,2.15]],{face:180}],[1600,"prop","B","absolve"],[3200,"prop","B",null],[4400,"prop",["O0","O1","O2"],"chalice"],[6400,"go","B",[[0,1.5]],{face:180}],[8600,"prop",["O0","O1","O2"],null]]},
   pray:{la:"Rogate Dominum messis",t:T("Pray for priests","Prier pour les prêtres"),you:"kneel",shot:"wide",dur:8000,
    who:T("The new priests concelebrate the rest of the Mass with the bishop. At the end they give their first blessings.","Les nouveaux prêtres concélèbrent la suite de la messe avec l’évêque. À la fin, ils donnent leurs premières bénédictions."),
    text:()=>LC("holyOrders","FOR FAMILIES AND THE FAITHFUL")+LC("holyOrders","DISCERNING A VOCATION"),
    cmds:[[2000,"pose",["O0","O1","O2"],"stand"],[2200,"face",["O0","O1","O2"],180],[3600,"prop",["O0","O1","O2"],"absolve"],[6000,"prop",["O0","O1","O2"],null]]}}},
 mat:{world:"church",name:T("Matrimony","Le Mariage"),fn:"matrimony",
  actors:[["P",{kind:"stoleW",x:0,z:3.9,face:180,prop:"book"}],["M",{kind:"server",x:.8,z:3.9,face:180}],["BR",{kind:"lay",x:-.35,z:5.3,c:BRIDE,face:0}],["GR",{kind:"lay",x:.35,z:5.3,c:GROOM,face:0}],
   ["W0",{kind:"lay",x:-1.3,z:5.7,c:LAY[1]}],["W1",{kind:"lay",x:1.3,z:5.7,c:LAY[0]}],
   ["F0",{kind:"lay",x:-2.4,z:7.7,c:LAY[3]}],["F1",{kind:"lay",x:2.4,z:7.7,c:LAY[4]}],["F2",{kind:"lay",x:-3.3,z:8.7,c:LAY[5]}],["F3",{kind:"lay",x:3.3,z:8.7,c:LAY[6]}]],
  you:{x:1.6,z:8.7,face:0,pose:"stand"},
  order:["prep","consent","join","ring","mass"],
  cams:{wide:{p1:{T:[0,1,4.6],yaw:-30,el:28,dist:22},p2:{T:[0,1.5,4.8]},p3:{T:[0,0,5.2],k:54}},
   close:{p1:{T:[0,1.1,4.7],yaw:-48,el:18,dist:12},p2:{T:[0,1.5,4.7]},p3:{T:[0,0,4.8],k:80}}},
  steps:{
   prep:{la:"Præparatio",t:T("Before the wedding","Avant le mariage"),you:"stand",shot:"wide",dur:7000,
    who:T("The bride and groom stand before the priest at the entrance of the sanctuary, with their two witnesses; family and friends fill the nave.","Les fiancés se tiennent devant le prêtre à l’entrée du sanctuaire, avec leurs deux témoins ; famille et amis remplissent la nef."),
    text:()=>LC("matrimony","PREPARE")+LC("matrimony","CANONICAL PREPARATION"),cmds:[]},
   consent:{la:"Consensus",t:T("The consent","Le consentement"),you:"stand",shot:"close",dur:9000,
    who:T("The priest asks each in turn whether he and she take the other as spouse; each answers freely. The consent is the essential act: the spouses themselves are the ministers.","Le prêtre demande à chacun s’il prend l’autre pour époux ; chacun répond librement. Le consentement est l’acte essentiel : les époux eux-mêmes sont ministres du sacrement."),
    text:()=>`<div class="big">${FR()?"« Oui, je le veux. »":"“I will.”"}</div>`+LC("matrimony","YOUR ESSENTIAL ACT"),cmds:[[600,"face","GR",-20],[3000,"face","GR",0],[4200,"face","BR",20],[6600,"face","BR",0]]},
   join:{la:"Ego coniungo vos",t:T("Right hands joined, the union blessed","Les mains droites jointes, l’union bénie"),you:"stand",shot:"close",dur:10000,
    who:T("They join their right hands. The priest confirms the marriage in the name of the Church, making the Sign of the Cross over them, and sprinkles them with holy water.","Ils joignent leurs mains droites. Le prêtre confirme le mariage au nom de l’Église en traçant sur eux le signe de croix, et les asperge d’eau bénite."),
    text:()=>LC("matrimony","WHAT YOU MAY SEE IN THE TRADITIONAL CEREMONY"),
    cmds:[[400,"go","BR",[[-.22,5.3]],{face:20}],[400,"go","GR",[[.22,5.3]],{face:-20}],[2400,"prop","P","absolve"],[4400,"prop","P",null],[5000,"prop","P","asp"],[5400,"fx","sprinkle"],[7200,"prop","P","book"],[7400,"face","BR",0],[7400,"face","GR",0]]},
   ring:{la:"Benedictio anuli",t:T("The ring","L’anneau"),you:"stand",shot:"close",dur:10000,
    who:T("The priest blesses the ring and sprinkles it; the groom places it on the bride’s finger, according to the approved local custom.","Le prêtre bénit l’anneau et l’asperge ; l’époux le passe au doigt de l’épouse, selon la coutume locale approuvée."),
    text:()=>LC("matrimony","FOLLOW THE WEDDING MASS"),
    cmds:[[300,"prop","P","absolve"],[2000,"prop","P","asp"],[2400,"fx","sprinkle"],[4000,"prop","P","book"],[4600,"face","GR",-60],[4600,"face","BR",60],[8400,"face","GR",0],[8400,"face","BR",0]]},
   mass:{la:"Missa pro sponsis",t:T("The Nuptial Mass","La messe de mariage"),you:"kneel",shot:"wide",dur:9000,
    who:T("The spouses kneel at their prie-dieux in the sanctuary for the Nuptial Mass; after the Pater noster they receive the special nuptial blessing.","Les époux s’agenouillent à leurs prie-Dieu dans le sanctuaire pour la messe de mariage ; après le Pater noster, ils reçoivent la bénédiction nuptiale."),
    text:()=>LC("matrimony","LIVING THE MARRIAGE"),
    cmds:[[200,"go","P",[[0,3.0],[0,1.66]],{face:0}],[200,"go","M",[[.8,3.2],[.78,1.86]],{face:0}],[800,"go","BR",[[-.3,4.7],[-.4,3.4]],{face:0}],[800,"go","GR",[[.3,4.7],[.4,3.4]],{face:0}],[4600,"pose",["BR","GR"],"kneel"],[3400,"pose",["F0","F1","F2","F3","YOU","W0","W1"],"kneel"]]}}}};
/* ---------- plumbing (wraps the Confession layer, which wraps the engine) ---------- */
const SAC_KEYS=Object.keys(SAC);const isSac=()=>!!SAC[S.rite];const R_=()=>SAC[S.rite];
CMD.kind=(id,k)=>{(Array.isArray(id)?id:[id]).forEach(i=>{const a=ENG.actors[i];if(a){a.kind=k;a.key=""}})};
{const _vis=CMD.vis;CMD.vis=(id,v)=>{(Array.isArray(id)?id:[id]).forEach(i=>_vis(i,v))};const _prop=CMD.prop;CMD.prop=(id,p)=>{(Array.isArray(id)?id:[id]).forEach(i=>{if(ENG.actors[i])_prop(i,p)})};const _face=CMD.face;CMD.face=(id,d,o,inst)=>{(Array.isArray(id)?id:[id]).forEach(i=>_face(i,d,o,inst))}}
const _hAt=hAt;hAt=function(x,z){if(isSac()&&R_().world==="room")return (x>.4&&x<2.4&&z>-1.9&&z<.2)?.5:0;return _hAt(x,z)};
FX.pour=function(n,inst){if(inst||!ENG.fx.drops)return;const d=ENG.fx.drops;d.show=true;d.el.innerHTML=`<div class="drops"><i></i><i></i><i></i><i></i><i></i></div>`;clearTimeout(d._t);d._t=setTimeout(()=>{d.show=false},1400)};
FX.sprinkle=function(inst){if(inst||!ENG.fx.drops)return;const d=ENG.fx.drops;d.x=0;d.z=5.1;d.h=1.4;d.show=true;d.el.innerHTML=`<div class="drops wide"><i></i><i></i><i></i><i></i><i></i><i></i></div>`;clearTimeout(d._t);d._t=setTimeout(()=>{d.show=false;d.x=-5.4;d.z=20.9;d.h=1.05},1500)};
FX.rcand=function(on){(ENG.fx.rc||[]).forEach(b=>{b.el.innerHTML=candleSVG(30,26,on)})};
{const _seq2=seq;seq=function(){if(!isSac())return _seq2();const R=R_();return R.order.map(k=>({k,...R.steps[k],text:"sac:"+k}))};}
{const _tf=textFor;textFor=function(st){if(!isSac())return _tf(st);const k=st.k;const f=R_().steps[k].text;return typeof f==="function"?f():""};}
{const _yt=youText;youText=function(st){if(!isSac())return _yt(st);const m={kneel:T("Kneel","À genoux"),stand:T("Stand","Debout"),walk:T("Walk in procession","En procession"),bow:T("Kneel · bow","À genoux · inclinez-vous"),genuflect:T("Genuflect","Génuflexion")};return m[st.you]||m.kneel};}
{const _m=mount;mount=function(instant=false){if(!isSac())return _m(instant);const R=R_();
 cancelAnimationFrame(ENG.raf);ENG.bbs=[];ENG.actors={};ENG.fx={};ENG.yawMan=0;ENG.elMan=0;if(S.p==="4")S.p="3";
 const st=STYLE[S.p];const vp=$("#vp");vp.className="vp st-"+st+" p"+S.p+" sac sac-"+S.rite;ENG.vp=vp;ENG.w=$("#w");
 const LAB=FR()?{altar:"AUTEL",credence:"CRÉDENCE",sacristy:"SACRISTIE",rail:"TABLE DE COMMUNION",gospel:"CÔTÉ ÉVANGILE",epistle:"CÔTÉ ÉPÎTRE",nave:"NEF"}:{altar:"ALTAR",credence:"CREDENCE",sacristy:"SACRISTY",rail:"COMMUNION RAIL",gospel:"GOSPEL SIDE",epistle:"EPISTLE SIDE",nave:"NAVE"};
 if(R.world==="church"){ENG.w.innerHTML=buildWorld({style:st,wallH:S.p==="1"?2.4:S.p==="3"?.45:9.5,arch:S.p==="2",lent:false,lab:LAB})+sacChurchExtras(st,S.rite);
  ENG.fx.alt=[];for(const x of [-.62,.62,-.98,.98,-1.34,1.34])ENG.fx.alt.push(bbAdd({x,h:1.92,z:-.83,w:.2,ht:1.18,html:candleSVG(62,42,R.altarLit!==undefined?R.altarLit:S.rite!=="bap")}));
  if(R.full!==false){CANDX=[];for(const x of [-.5,.5,-.86,.86,-1.22,1.22])CANDX.push(bbAdd({x,h:1.76,z:-.69,w:.18,ht:.78,html:candleSVG(34,30,false)}));bbAdd({x:0,h:3.42,z:-.71,w:.42,ht:.33,html:crownSVG()})}
  ENG.fx.crux=bbAdd({x:0,h:2.36,z:-.66,w:.42,ht:.98,html:crucifixSVG()});bbAdd({x:-2.1,h:1.35,z:-.6,w:.6,ht:.98,html:angelSVG(1)});bbAdd({x:2.1,h:1.35,z:-.6,w:.6,ht:.98,html:angelSVG(-1)});bbAdd({x:-2.2,h:3.0,z:1.8,w:.24,ht:2.52,html:lampSVG()});
  if(S.rite==="ord")bbAdd({x:0,h:.6,z:1.3,w:.7,ht:.7,html:`<svg viewBox="-20 -24 40 26" width="100%" height="100%"><path d="M-14,0 L-10,-14 L10,-14 L14,0 M-12,-14 h24 v-3 h-24Z" fill="none" stroke="#c9a75e" stroke-width="2"/><path d="M-12,-17 h24 v-4 h-24Z" fill="#7a1f24"/></svg>`});
  if(S.rite==="mat")for(const x of [-.4,.4])bbAdd({x,h:.6,z:3.0,w:.5,ht:.6,html:`<svg viewBox="-12 -20 24 21" width="100%" height="100%"><path d="M-9,0 V-8 H9 V0 M-10,-8 h20 v-3 h-20Z M6,-11 V-19 h3 V-11Z" fill="#6a4a33"/><path d="M-10,-11 h20 v-2 h-20Z" fill="#b84a3a"/></svg>`});
  ENG.fx.drops=bbAdd({x:-5.4,h:1.05,z:20.9,w:.6,ht:.8,html:""});ENG.fx.drops.show=false}
 else{ENG.w.innerHTML=roomWorld(st);
  bbAdd({x:-1.1,h:.78,z:-1.75,w:.3,ht:.62,html:crucifixSVG()});ENG.fx.rc=[bbAdd({x:-1.48,h:.78,z:-1.6,w:.12,ht:.5,html:candleSVG(30,26,false)}),bbAdd({x:-.72,h:.78,z:-1.6,w:.12,ht:.5,html:candleSVG(30,26,false)})];
  bbAdd({x:1.4,h:1.9,z:-1.95,w:.3,ht:.6,html:crucifixSVG()});bbAdd({x:1.4,h:.56,z:-1.55,w:.42,ht:.42,html:`<svg viewBox="-20 -22 40 24" width="100%" height="100%" overflow="visible">${E(0,-1,15,5,'#4a5a74')}${E(0,-9,6.2,7.4,FC.skin)}${P('M-6.4,-10 C-6.6,-19 6.6,-19 6.4,-10 C4,-14 -4,-14 -6.4,-10Z','#cfc6b5')}</svg>`});
  bbAdd({x:-.85,h:.78,z:-1.4,w:.14,ht:.18,html:`<svg viewBox="-6 -10 12 10" width="100%" height="100%"><path d="M-4,0 L-5,-8 h10 L4,0Z" fill="#cfd8de" opacity=".85"/></svg>`});
  if(st==="solid")bbAdd({x:-1.1,h:.9,z:-1.5,w:2.4,ht:2.4,html:glowSVG("255,200,120",.22)})}
 if(R.full!==false&&R.world==="church"){GLOW=bbAdd({x:0,h:1.3,z:-.6,w:4.2,ht:4.2,html:glowSVG("255,214,140",st==="paper"?0:.55),cls:"glow"});GLOW.show=false;
  MON=bbAdd({x:0,h:1.6,z:-.32,w:.62,ht:.78,html:`<svg viewBox="-30 -60 60 62" width="100%" height="100%" overflow="visible">${monstrance(0,-35,1.1)}</svg>`});MON.show=false;MON.tx=0;MON.th=1.6;MON.tz=-.32;
  HAZE=bbAdd({x:0,h:2.1,z:-.4,w:3.2,ht:2.6,html:`<div class="haze"></div>`});HAZE.show=false;SMOKE=bbAdd({x:0,h:.4,z:2,w:.9,ht:2.6,html:`<div class="smk"><i></i><i></i><i></i><i></i></div>`});SMOKE.show=false;RINGFX=bbAdd({x:0,h:1,z:2,w:.6,ht:.6,html:""});RINGFX.show=false}
 else{GLOW=bbAdd({x:0,h:0,z:0,w:.1,ht:.1,html:""});GLOW.show=false;MON=bbAdd({x:0,h:0,z:0,w:.1,ht:.1,html:""});MON.show=false;MON.tx=MON.th=MON.tz=0;
 HAZE=bbAdd({x:0,h:0,z:0,w:.1,ht:.1,html:""});HAZE.show=false;SMOKE=bbAdd({x:0,h:0,z:0,w:.1,ht:.1,html:""});SMOKE.show=false;RINGFX=bbAdd({x:0,h:0,z:0,w:.1,ht:.1,html:""});RINGFX.show=false;CANDX=[];}
 if(st==="solid"&&R.world==="church")bbAdd({x:0,h:.5,z:.4,w:9,ht:7,html:glowSVG("255,200,120",.14)});
 for(const [id,o] of R.actors){const a=actorAdd(id,{...o,x:o.x,z:o.z});a.init=o;if(o.faith)a.faith=true}
 const y=actorAdd("YOU",{kind:"you",x:R.you.x,z:R.you.z,c:YOUC,you:true,s:R.you.s});y.init={...R.you};y.b.el.classList.add("you");y.faith=R.you.faith!==false;
 if(R.setup)R.setup(st);
 if(st==="line"){ENG.tilt=26;y.b.el.insertAdjacentHTML("beforeend",`<div class="youtag">${FR()?"VOUS":"YOU"}</div>`)}else ENG.tilt=0;$(".scr").classList.toggle("paper",st==="paper");
 ENG.follow=R.tick?function(){follow();R.tick()}:follow;ENG.last=0;resetWorld();S.i=Math.min(S.i,seq().length-1);show(S.i,!instant);camSnap();ENG.raf=requestAnimationFrame(tick)};}
{const _r=resetWorld;resetWorld=function(){if(!isSac())return _r();
 for(const id in ENG.actors){const a=ENG.actors[id],o=a.init||{};a.path=null;a.turn=null;a.x=o.x;a.z=o.z;a.face=o.face||0;a.pose=o.pose||"stand";a.prop=o.prop||null;a.kind=id==="YOU"?"you":(o.kind||a.kind);a.key="";
  a.vis=o.vis===false?false:true;if(id==="YOU"&&S.p==="2")a.vis=false;a.b.h=hAt(a.x,a.z)-.035;a.b.el.classList.remove("incense","bless","ring")}
 const d=$("#tabdoor");if(d){d.style.transition="none";d.classList.remove("open")}FX.rcand(false);
 if(R_().full!==false&&R_().world==="church"){MON.show=false;GLOW.show=false;HAZE.show=false;SMOKE.show=false;SMOKE.src=null;CANDX.forEach(b=>{b.el.innerHTML=candleSVG(34,30,false)})}
 ENG.vp.classList.remove("night","dim","shake");if(R_().reset)R_().reset()};}
{const _c=camFor;camFor=function(){if(!isSac())return _c();const st=S._st;if(!st)return ENG.cam;const R=R_();let C=R.cams[st.shot]||Object.values(R.cams)[0];const p=S.p;
 if(C.follow&&ENG.actors[C.follow]){const a=ENG.actors[C.follow];C={p1:{...C.p1,T:[a.x*(C.fx??.8),1,a.z+(C.dz||0)]},p2:{...C.p2,T:[a.x,1.4,a.z]},p3:{...C.p3,T:[a.x*.6,0,a.z]}}}
 if(p==="1")return {...C.p1,P:1100,oy:.33};
 if(p==="2"){const y=ENG.actors.YOU;const e=[y?y.x:R.you.x,y?poseEye()*((y&&y.init&&y.init.s)||1):1.22,y?y.z:R.you.z];if(y&&y.vis===false&&R.world==="room"){e[0]=.1;e[2]=1.4}let T=C.p2.T;
  const dx=T[0]-e[0],dh=T[1]-e[1],dz=T[2]-e[2];const hd=Math.hypot(dx,dz);const P=C.p2.P||420;
  return {T,yaw:Math.atan2(dx,-dz)/DEG,el:-Math.atan2(dh,hd)/DEG,dist:Math.hypot(hd,dh),P,oy:.33}}
 return {T:C.p3.T,dist:2400/C.p3.k,yaw:0,el:64,P:2400,oy:.36}};}
{const _sh=sheet;sheet=function(st,Q){_sh(st,Q);if(!isSac())return;const R=R_();$("#eyb").textContent=ROMN[S.i+1]+" · "+st.la.toUpperCase();
 $("#rite").innerHTML=`<span class="pill1">${esc(V(R.name).toUpperCase())}</span>`;$("#hk").textContent=V(R.name).toUpperCase();$("#pip").classList.remove("on","big")};}
{const _si=silence;silence=function(st,animate){_si(st,animate);if(!isSac())return;const el=$("#silence");el.innerHTML=`${FR()?"En silence":"In silence"}<small>${FR()?"L’IMPOSITION DES MAINS":"THE IMPOSITION OF HANDS"}</small>`};}
{const _sd=side;side=function(){_sd();const r=$("#ritec");if(!r)return;[["bap","Baptism"],["cfm","Confirmation"],["com","Holy Communion"],["ext","Extreme Unction"],["ord","Holy Orders"],["mat","Matrimony"]].forEach(([k,n])=>{if(!r.querySelector(`[data-rite="${k}"]`))r.insertAdjacentHTML("beforeend",`<button data-rite="${k}" class="${S.rite===k?"on":""}">${n}</button>`)})};}
{const _ap=aoPrayerPosture;aoPrayerPosture=function(st,phase,ordinal){if(isSac())return st.you==="stand"||st.you==="walk"?"stand":st.you==="bow"?"bow":"kneel";return _ap(st,phase,ordinal)};}

/* =====================================================================
   THE REST · Forty Hours, a Visit, Vespers, Compline, Tenebrae,
   Candlemas, Ash Wednesday, Palm Sunday, Holy Thursday, Good Friday,
   the Easter Vigil, Corpus Christi, the Rogations, the Absolution.
   Same engine and reader. Card texts: the app's guide registry (EN/FR) and
   the guide lines of its Mass readers (reader-*.js); prayers from the bank.
   ===================================================================== */
const HPTS=(()=>{const p=[];for(let r=0;r<7;r++)p.push([2.15+r*.075,.6+r*.26],[3.25-r*.075,.6+r*.26]);p.push([2.7,2.45]);return p})();
const RG=(k,hdr)=>{const g=RD.g[k];if(!g)return"";return (hdr?`<div class="cue">${esc(V(hdr).toUpperCase())}</div>`:"")+note(T(g.b[0],g.b[1]||g.b[0]))};
const RP=(id,cue)=>{const p=RD.p[id]||SD.prayers[id]||AO_CANON.prayers[id];if(!p)return"";const c=cue?`<div class="cue">${esc(V(cue).toUpperCase())}</div>`:"";return c+(p.la?swFull(p.la,p[S.lang]||p.en):note(T(p.en,p.fr||p.en)))};
const CU=(en,fr)=>`<div class="cue">${esc((FR()?fr:en).toUpperCase())}</div>`;
const GN=(en,fr)=>note(T(en,fr)),FT=(en,fr)=>foot(T(en,fr));
const RDR=(en,fr)=>CU("From the Mass reader","D’après le lecteur de la messe")+GN(en,fr);
const VR1=(la1,la2,en1,en2,fr1,fr2)=>VR([[la1,la2,[en1,fr1],[en2,fr2]]]);
const go_=(t,id,pts,face,sp)=>[t,"go",id,pts,{face,speed:sp}],po_=(t,ids,p)=>[t,"pose",ids,p],pr_=(t,ids,p)=>[t,"prop",ids,p],fx_=(t,...a)=>[t,"fx",...a],vi_=(t,ids,v)=>[t,"vis",ids,v],fa_=(t,id,d)=>[t,"face",id,d];
const proc=(t0,ids,route,gap=650,face=null,sp=1.15)=>ids.map((id,i)=>[t0+i*gap,"go",id,route,{face,speed:sp}]);
const FAITH=(n,pose="kneel",prop=null)=>[[-3.3,7.7,0],[1.7,7.7,1],[3.4,8.7,6],[-1.5,8.7,3],[2.6,9.7,4],[-3.9,9.7,5],[-1.6,10.7,2],[1.5,10.7,7],[-3.3,11.7,0],[3.3,11.7,1]].slice(0,n).map(([x,z,c],i)=>["F"+i,{kind:"lay",x,z,c:LAY[c],pose,faith:true,face:0,prop}]);
const FIDS=n=>Array.from({length:n},(_,i)=>"F"+i);
const BPx={P:[0,1.66],M:[.78,1.86],T:[.42,2.62],A1:[-1.6,2.3],A2:[1.6,2.3],Ptop:[0,.32],Mtop:[.72,.42],C:[0,2.9],door:[4.25,3.15]};
const CH={wide:{p1:{T:[0,1.1,2.4],yaw:-34,el:30,dist:26},p2:{T:[0,1.75,-.3]},p3:{T:[0,0,3.4],k:34}},
 altar:{p1:{T:[0,1.7,-.1],yaw:-28,el:20,dist:20},p2:{T:[0,1.95,-.4],P:560},p3:{T:[0,0,1],k:46}},
 nave:{p1:{T:[0,1,11],yaw:-32,el:40,dist:44},p2:{T:[0,1.7,1]},p3:{T:[0,0,11],k:20}},
 back:{p1:{T:[0,1,19.6],yaw:180,el:30,dist:26},p2:{T:[0,1.6,20.6]},p3:{T:[0,0,19],k:34}},
 rail:{p1:{T:[-.6,1,4.8],yaw:-44,el:24,dist:16},p2:{T:[0,1.4,4.3],P:300},p3:{T:[0,0,4.9],k:62}},
 choir:{p1:{T:[0,1.2,2.6],yaw:-62,el:26,dist:18},p2:{T:[0,1.7,1.4]},p3:{T:[0,0,2.6],k:54}},
 followP:{follow:"P",p1:{yaw:-40,el:38,dist:30},p2:{},p3:{k:30}}};
/* ---------- more vestments and things held ---------- */
(function(){const _F=figFront,_S=figSide,_B=figBack;
 const H0=p=>({stand:-81.5,walk:-81.5,bow:-78,genu:-67,kneel:-59.5,kbow:-50}[p]??-81.5);
 const COL={copeV:"V",copeR:"R",copeK:"K",copeG:"G"};
 const recolor=(o,f)=>{const c=COL[o.kind];if(!c)return f(o);return f({...o,kind:"cope"}).split("url(#fgCope)").join(`url(#fgCope${c})`)};
 const flameS=(x,y,s)=>E(x,y-2*s,6*s,6*s,"url(#fgGlow)")+P(`M${x},${y-7*s} C${x+2.6*s},${y-3*s} ${x+2*s},${y} ${x},${y} C${x-2*s},${y} ${x-2.6*s},${y-3*s} ${x},${y-7*s}Z`,"#ffd98a");
 const palm=(x,y)=>P(`M${x},${y+24} Q${x+7},${y-6} ${x+3},${y-34} Q${x+1},${y-6} ${x-2},${y+24}Z`,"#6f8c3d")+L(`M${x},${y+22} Q${x+3},${y-6} ${x+3},${y-32}`,"#4f6a2a",.8);
 const cand=(x,y,lit)=>P(`M${x-1.4},${y} h2.8 v-18 h-2.8Z`,"#f6f1e4")+(lit?flameS(x,y-18,1):"");
 const paschal=(x,y)=>P(`M${x-2.4},${y+30} h4.8 v-62 h-4.8Z`,"#f8f3e6")+L(`M${x},${y-24} v12 M${x-3},${y-19} h6`,"#a3362a",1.2)+flameS(x,y-32,1.4);
 const crux=(x,y,st)=>{let s=P(`M${x-1.2},${y-26} h2.4 v40 h-2.4Z M${x-10},${y-18} h20 v2.4 h-20Z`,"#5a3a24")+E(x,y-14,1.6,6,FC.skin);
  if(st<3)s+=P(st===0?`M${x-12},${y-28} h24 v32 l-12,4 l-12,-4Z`:st===1?`M${x-12},${y-17} h24 v21 l-12,4 l-12,-4Z`:`M${x},${y-17} h12 v21 l-12,4Z`,"#4b2c5e",'opacity=".95"');return s};
 const props=(o,H,side)=>{const p=o.prop;const X=side?14:9,Y=H+26;
  if(p==="palm")return palm(X,Y-6);if(p==="cand")return cand(X,Y,true);if(p==="candU")return cand(X,Y,false);if(p==="paschal")return paschal(side?15:11,H+10);
  if(p==="gfx0"||p==="gfx1"||p==="gfx2"||p==="gfx3")return crux(side?16:0,H+12,+p[3]);if(p==="ext")return L(`M${X},${Y} L${X+10},${H-30}`,"#b8914a",1.4)+P(`M${X+8},${H-34} l4,0 l1,5 l-6,0Z`,"url(#fgGold)");
  return ""};
 const MAP=p=>["palm","cand","candU","paschal","gfx0","gfx1","gfx2","gfx3","ext"].includes(p)?null:p;
 figFront=function(o){return recolor({...o,prop:MAP(o.prop)},_F)+props(o,H0(o.pose),false)};
 figBack=function(o){return recolor({...o,prop:MAP(o.prop)},_B)+(["palm","cand","paschal","ext"].includes(o.prop)?props(o,H0(o.pose),false):"")};
 figSide=function(o){const s=recolor({...o,prop:MAP(o.prop)},_S);const kn=o.pose==="kneel"||o.pose==="kbow";return s+(o.prop&&!MAP(o.prop)?`<g transform="translate(0 ${kn?-31:-50})">${props(o,kn?-28.5-31:-31.5-50,true).replace(/^/,"")}</g>`.replace(/translate\(0 -?\d+(\.\d+)?\)/,"translate(0 0)"):"")};
 const defs=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${[["V","#3e2350","#6a4683","#5c3b75","#3a2049"],["R","#6e1a1f","#b03a2e","#a1322a","#6a181d"],["K","#0d0d10","#2c2c31","#26262a","#0d0d10"],["G","#8a6a2c","#e8cf8a","#d9bb6c","#86662a"]].map(([k,a,b,c,d])=>`<linearGradient id="fgCope${k}" x1="0" x2="1"><stop offset="0" stop-color="${a}"/><stop offset=".32" stop-color="${b}"/><stop offset=".62" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient>`).join("")}</defs></svg>`;
 document.body.insertAdjacentHTML("beforeend",defs)})();
/* ---------- extra furniture and effects ---------- */
{const _sx=sacChurchExtras;sacChurchExtras=function(st,r){let h=_sx(st,"bap");OUT=[];
 if(r==="req"){box(-.55,.55,0,.85,5.6,7.4,{t:"pall",f:"pall",b:"pall",l:"pall",r:"pall"})}
 if(r==="hth"||r==="gf"){box(-6.45,-5.55,0,1.0,5.4,6.8,{t:"linen",f:"frontal",l:"marble",r:"marble",b:"marble"},{skip:"l"});box(-6.45,-5.95,1.0,1.7,5.75,6.45,{t:"gold",f:"goldF",l:"goldF",r:"goldF",b:"goldF"},{skip:"l"})}
 if(r==="ten"){box(2.15,3.25,.15,.3,3.55,3.85,"gold")}
 return h+OUT.join("")}}
const VEIL=`<svg viewBox="-14 -64 28 66" width="100%" height="100%" overflow="visible"><path d="M-1.4,-62 h2.8 v60 h-2.8Z" fill="#8a6d36"/><path d="M-13,-56 h26 v30 l-13,6 l-13,-6Z" fill="#4b2c5e"/><path d="M-13,-56 h26" stroke="#c9ad78" stroke-width="1"/></svg>`;
FX.night=function(on){ENG.vp.classList.toggle("night",!!on)};
FX.dim=function(on){ENG.vp.classList.toggle("dim",!!on)};
FX.shake=function(inst){if(inst)return;ENG.vp.classList.add("shake");setTimeout(()=>ENG.vp.classList.remove("shake"),1300)};
FX.altout=function(i){const a=ENG.fx.alt||[];(i==null?a:[a[i]]).forEach(b=>b&&(b.el.innerHTML=candleSVG(62,42,false)))};
FX.altin=function(inst){(ENG.fx.alt||[]).forEach((b,i)=>{const f=()=>b.el.innerHTML=candleSVG(62,42,true);inst?f():setTimeout(f,i*200)})};
FX.veil=function(on){if(ENG.fx.crux)ENG.fx.crux.el.innerHTML=on?VEIL:crucifixSVG()};
FX.canopy=function(on){if(ENG.fx.canopy)ENG.fx.canopy.show=!!on};
FX.hearse=function(n,inst){const h=ENG.fx.hearse||[];if(n==="all"){h.forEach(b=>b.el.innerHTML=candleSVG(14,22,true));return}if(n==="hide"){if(h[14])h[14].show=false;return}if(n==="back"){if(h[14]){h[14].show=true;h[14].el.innerHTML=candleSVG(14,22,true)}return}if(h[n])h[n].el.innerHTML=candleSVG(14,22,false)};
FX.fire=function(on){if(ENG.fx.fire)ENG.fx.fire.show=!!on};
FX.pcandle=function(on){if(ENG.fx.pc)ENG.fx.pc.show=!!on};
FX.faithprop=function(p,ids,inst){if(!Array.isArray(ids)){inst=ids;ids=null}(ids||Object.keys(ENG.actors).filter(k=>ENG.actors[k].faith&&k!=="YOU")).forEach((id,i)=>{const f=()=>{const a=ENG.actors[id];if(a)a.prop=p};inst?f():setTimeout(f,i*160)})};
FX.strip=function(on){document.querySelectorAll(".m-linen").forEach(e=>e.classList.toggle("bare",!!on));(ENG.fx.alt||[]).forEach(b=>b.show=!on)};
const canopySVG=`<svg viewBox="-30 -40 60 41" width="100%" height="100%" overflow="visible"><path d="M-26,-36 h52 v6 h-52Z" fill="#efe1bd"/><path d="M-26,-30 q6.5,5 13,0 q6.5,5 13,0 q6.5,5 13,0 q6.5,5 13,0" fill="#e2c98f"/><path d="M-24,-30 V0 M24,-30 V0 M-14,-30 V-2 M14,-30 V-2" stroke="#b8914a" stroke-width="1.6"/></svg>`;
function addCanopy(){ENG.fx.canopy=bbAdd({x:0,h:0,z:0,w:1.5,ht:1.05,html:canopySVG});ENG.fx.canopy.show=false}
function canopyTick(){const c=ENG.fx.canopy,a=ENG.actors.P;if(c&&a){c.x=a.x;c.z=a.z+.05;c.h=hAt(a.x,a.z)+1.55}}
/* ---------- the rites ---------- */
Object.assign(SAC,{
 fh:{world:"church",full:true,name:T("Forty Hours","Les Quarante-Heures"),
  actors:[["P",{kind:"cope",x:4.25,z:3.15,vis:false}],["M",{kind:"server",x:4.25,z:3.15,prop:"bell",vis:false}],["T",{kind:"server",x:4.25,z:3.15,prop:"thurible",vis:false}],["C",{kind:"server",x:4.25,z:3.15,prop:"cross",vis:false}],["A1",{kind:"server",x:4.25,z:3.15,prop:"torch",vis:false}],["A2",{kind:"server",x:4.25,z:3.15,prop:"torch",vis:false}],...FAITH(8)],
  you:{x:0,z:20.6,face:0,pose:"stand"},order:["arrive","expo","proc","adore","close"],cams:{...CH},setup(){addCanopy()},tick:canopyTick,
  steps:{
   arrive:{la:"Ingressus",t:T("Arrive and recollect","Arriver et se recueillir"),you:"genuflect",shot:"wide",dur:12000,who:T("Enter quietly. Genuflect toward the tabernacle before taking your place, and let the movement of arrival end before choosing any prayer.","Entrez en silence. Faites la génuflexion vers le tabernacle avant de prendre place, et laissez s’apaiser l’arrivée avant de choisir une prière."),
    text:()=>RG("OVERVIEW-fortyHours-intro")+RG("RUNTIME-fortyStageBody-01",T("Arrive and recollect","Arriver et se recueillir")),cmds:[go_(200,"YOU",[[0,9.6]],0,1.3),po_(9200,"YOU","genu"),po_(10100,"YOU","stand"),go_(10200,"YOU",[[-.6,8.7],[-2.45,8.7]],0),[10900,"pose","YOU","kneel"]]},
   expo:{la:"Expositio",t:T("The exposition","L’exposition"),you:"kneel",shot:"altar",dur:16000,who:T("After the opening votive Mass, the priest in a white cope exposes the Blessed Sacrament on the throne; more candles are lit. The forty hours of adoration begin.","Après la messe votive d’ouverture, le prêtre en chape blanche expose le Saint-Sacrement sur le trône ; on allume d’autres cierges. Les quarante heures d’adoration commencent."),
    text:()=>RG("FORTY-day1-mass",T("Opening votive Mass","Messe votive d’ouverture"))+RP("benediction_o_salutaris",T("O salutaris Hostia","O salutaris Hostia")),
    cmds:[vi_(0,["P","M","T","A1","A2"],true),...[["A1",[-1.6,2.3]],["A2",[1.6,2.3]],["T",[.42,2.62]],["M",[.78,1.86]],["P",[0,1.66]]].map(([id,d],i)=>go_(i*500,id,[[3.3,3.1],d],0)),po_(4600,["P","M"],"stand"),go_(5000,"P",[[0,1.1],BPx.Ptop],0),fx_(7000,"tab",true),po_(7600,"P","genu"),po_(8400,"P","stand"),fx_(8600,"mon","altar"),fx_(10200,"mon","throne"),fx_(10200,"glow",true),fx_(10400,"cand",true),go_(11800,"P",[[0,1.0],BPx.P],0),po_(14400,["P","M","T","A1","A2"],"kneel")]},
   proc:{la:"Litaniæ · processio",t:T("Litany of the Saints and procession","Litanies des saints et procession"),you:"kneel",shot:"followP",dur:30000,who:T("The Litany of the Saints is sung. The priest takes the monstrance under the humeral veil; under the canopy, with cross, candles and incense, the Blessed Sacrament is carried round the church.","On chante les litanies des saints. Le prêtre prend l’ostensoir sous le voile huméral ; sous le dais, avec croix, cierges et encens, le Saint-Sacrement est porté autour de l’église."),
    text:()=>RG("FORTY-day1-rites",T("Exposition, Litany and procession","Exposition, litanies et procession"))+RG("RUNTIME-fortyStageBody-04",T("Yield to the public devotion","Laisser place à la dévotion publique")),
    cmds:[po_(0,["P","M","T","A1","A2"],"stand"),vi_(0,"C",true),go_(0,"C",[[3.3,3.1],[0,3.0]],0),go_(800,"P",[[0,1.1],BPx.Ptop],0),fx_(3200,"mon","hid"),pr_(3200,"P","mon"),fa_(3400,"P",180),go_(4200,"P",[[0,1.1]],180),fx_(4600,"canopy",true),fx_(4600,"faith","face","P"),
     ...proc(4800,["C","A1","A2","T","M","P"],[[0,4.6],[0,19.6],[-5.6,19.6],[-5.6,6.0],[-.3,5.6],[0,4.6],[0,2.6]],600,0,1.6),fx_(28600,"canopy",false),fx_(28800,"faith","face",0)]},
   adore:{la:"Adoratio",t:T("Adoration through the day and night","L’adoration, de jour comme de nuit"),you:"kneel",shot:"wide",dur:12000,who:T("The Blessed Sacrament is enthroned again. The faithful keep watch in turns: some leave, others come.","Le Saint-Sacrement est de nouveau sur le trône. Les fidèles veillent à tour de rôle : les uns partent, d’autres arrivent."),
    text:()=>RG("FORTY-day1-adoration",T("Adoration begins","L’adoration commence"))+RG("RUNTIME-fortyStageBody-02",T("Remain in adoration","Demeurer en adoration"))+RG("FORTY-day2-vigil",T("Continuing prayer","La prière continue")),
    cmds:[pr_(0,"P",null),fx_(0,"mon","throne"),[0,"place","P",[0,1.66]],po_(0,["P","M","T","A1","A2","C"],"kneel"),po_(1500,["F2","F5"],"stand"),go_(1800,"F2",[[4.9,8.7],[5.4,20.6]],180),go_(2400,"F5",[[-5.2,9.7],[-5.4,20.6]],180),vi_(9000,["F2","F5"],false)]},
   close:{la:"Benedictio · repositio",t:T("Final Benediction and reposition","Bénédiction finale et reposition"),you:"bow",shot:"altar",dur:18000,silence:[5200,11000],who:T("At the close, Benediction is given with the monstrance in silence; then the Blessed Sacrament is returned to the tabernacle.","À la clôture, la bénédiction est donnée en silence avec l’ostensoir ; puis le Saint-Sacrement est remis au tabernacle."),
    text:()=>RG("FORTY-day3-benediction",T("Final Benediction and reposition","Bénédiction finale et reposition"))+RG("RUNTIME-fortyStageBody-06",T("Leave recollected","Partir recueilli")),
    cmds:[po_(0,"P","stand"),go_(300,"P",[[0,1.1],BPx.Ptop],0),fx_(2600,"mon","hid"),pr_(2600,"P","mon"),fa_(3000,"P",180),[5200,"cls","P","bless",true],fx_(5200,"faith","pose","kbow"),[10600,"cls","P","bless",false],fx_(11000,"faith","pose","kneel"),fa_(11400,"P",0),pr_(12600,"P",null),fx_(12600,"mon","altar"),fx_(13600,"mon","hid"),fx_(13800,"glow",false),po_(14000,"P","genu"),po_(14800,"P","stand"),fx_(15000,"tab",false),fx_(15200,"cand",false),go_(15400,"P",[[0,1.0],BPx.P],0),po_(17600,"P","kneel")]}}},
 vis:{world:"church",name:T("The Visit","La Visite"),actors:[...FAITH(3)],you:{x:0,z:20.4,face:0,pose:"stand"},order:["v1","v2","v3","v4","v5","v6","v7"],
  cams:{...CH,tab:{p1:{T:[0,1.8,-.2],yaw:-18,el:14,dist:15},p2:{T:[0,2.0,-.6],P:640},p3:{T:[0,0,2],k:40}},lamp:{p1:{T:[-1.4,2.4,1.4],yaw:-40,el:10,dist:13},p2:{T:[-2.2,2.8,1.8],P:520},p3:{T:[-1,0,3],k:40}}},
  steps:{}},
 ves:{world:"church",name:T("Vespers","Les Vêpres"),actors:[["P",{kind:"cope",x:2.9,z:2.0,face:-90}],["A1",{kind:"server",x:2.7,z:1.4,face:-90,prop:"torch"}],["A2",{kind:"server",x:2.7,z:2.6,face:-90,prop:"torch"}],["T",{kind:"server",x:3.6,z:3.6,face:-90,prop:"thurible"}],
   ...[[-3.5,1.4],[-3.5,2.2],[-3.5,3.0],[-3.5,3.8]].map(([x,z],i)=>["K"+i,{kind:"server",x,z,face:90}]),...FAITH(6,"stand")],you:{x:-2.45,z:8.7,face:0,pose:"stand"},order:["deus","ps","cap","mag","orat","ant"],cams:{...CH},full:true,
  steps:{
   deus:{la:"Deus in adiutorium",t:T("O God, come to my assistance","Dieu, venez à mon aide"),you:"stand",shot:"choir",dur:7000,who:T("The officiant in cope stands at the bench with his acolytes; the choir faces across the sanctuary. All make the Sign of the Cross and bow at the Gloria Patri.","L’officiant en chape se tient au banc avec ses acolytes ; le chœur se fait face dans le sanctuaire. Tous font le signe de croix et s’inclinent au Gloria Patri."),
    text:()=>VR1("Deus, in adiutorium meum intende.","Domine, ad adiuvandum me festina.","O God, come to my assistance.","O Lord, make haste to help me.","Dieu, venez à mon aide.","Seigneur, hâtez-vous de me secourir.")+RP("foundations_glory_be",T("All bow","Tous s’inclinent"))+FT("Versicle of the Breviary; English and French given as working translations for this prototype.","Verset du Bréviaire ; anglais et français donnés comme traductions de travail pour ce prototype."),
    cmds:[po_(3600,["P","K0","K1","K2","K3","A1","A2"],"bow"),fx_(3600,"faith","pose","bow"),po_(5200,["P","K0","K1","K2","K3","A1","A2"],"stand"),fx_(5200,"faith","pose","stand")]},
   ps:{la:"Psalmi",t:T("The five psalms","Les cinq psaumes"),you:"stand",shot:"choir",dur:12000,who:T("The psalms are sung side to side, each framed by its antiphon. All sit; at each Gloria Patri the choir uncovers and bows.","Les psaumes sont chantés en alternance, chacun encadré de son antienne. On est assis ; à chaque Gloria Patri le chœur se découvre et s’incline."),
    text:()=>GN("Vespers is the Church’s evening sacrifice of praise. Follow the antiphon and the psalm actually sung; the Office of the day belongs to the Breviary.","Les Vêpres sont le sacrifice de louange du soir de l’Église. Suivez l’antienne et le psaume réellement chantés ; l’Office du jour appartient au Bréviaire.")+RP("foundations_glory_be",T("At each Gloria Patri","À chaque Gloria Patri")),
    cmds:[...[1500,4500,7500,10500].flatMap(t=>[po_(t,["P","K0","K1","K2","K3"],"bow"),po_(t+900,["P","K0","K1","K2","K3"],"stand")])]},
   cap:{la:"Capitulum · hymnus",t:T("The chapter and the hymn","Le capitule et l’hymne"),you:"stand",shot:"choir",dur:8000,who:T("All stand for the short chapter, then the hymn of the day; the versicle follows.","Tous se lèvent pour le capitule, puis l’hymne du jour ; le verset suit."),
    text:()=>GN("The hymn changes with the feast and the season; the prayer book keeps the seasonal hymns of the year in chapter VII.","L’hymne change selon la fête et le temps ; le livre de prières garde les hymnes de l’année au chapitre VII."),cmds:[]},
   mag:{la:"Magnificat",t:T("The Magnificat and the incensing","Le Magnificat et l’encensement"),you:"stand",shot:"altar",dur:18000,who:T("At the Magnificat all stand. The officiant goes to the altar and incenses it, then is incensed himself; the thurifer incenses the choir and the people.","Au Magnificat tous sont debout. L’officiant monte à l’autel et l’encense, puis il est encensé ; le thuriféraire encense le chœur et le peuple."),
    text:()=>RP("weekday_magnificat",T("Magnificat","Magnificat")),
    cmds:[go_(300,"A1",[[-.62,2.6]],0),go_(300,"A2",[[.62,2.6]],0),go_(600,"P",[[1.6,2.4],[0,1.66],BPx.Ptop],0),go_(800,"T",[[1.4,2.8],[.45,.9]],0),pr_(3800,"T",null),pr_(3800,"P","thurible"),fx_(3800,"smoke","P"),go_(4200,"P",[[-1.3,.3]],0,.6),go_(8200,"P",[[1.3,.3]],0,.6),go_(11000,"P",[[0,.32]],0,.8),pr_(12200,"P",null),pr_(12200,"T","thurible"),fx_(12300,"smoke","T"),go_(12600,"P",[[1.6,2.4],[2.9,2.0]],-90),go_(13000,"T",[[2.0,2.5],[0,3.6]],180),fx_(16600,"faith","pose","bow"),fx_(17600,"faith","pose","stand"),fx_(17800,"smoke",null)]},
   orat:{la:"Oratio · Benedicamus",t:T("The collect and Benedicamus","L’oraison et le Benedicamus"),you:"stand",shot:"choir",dur:7000,who:T("The officiant sings the collect of the day; the Office closes with Benedicamus Domino.","L’officiant chante l’oraison du jour ; l’Office se termine par le Benedicamus Domino."),
    text:()=>VR1("Benedicamus Domino.","Deo gratias.","Let us bless the Lord.","Thanks be to God.","Bénissons le Seigneur.","Rendons grâces à Dieu."),cmds:[go_(200,"A1",[[2.7,1.4]],-90),go_(200,"A2",[[2.7,2.6]],-90),go_(200,"T",[[3.6,3.6]],-90)]},
   ant:{la:"Antiphona finalis",t:T("The antiphon of Our Lady","L’antienne à la Sainte Vierge"),you:"kneel",shot:"wide",dur:8000,who:T("The Office ends with the antiphon of Our Lady for the season — from Trinity Sunday to Advent, the Salve Regina — said kneeling on weekdays.","L’Office s’achève par l’antienne mariale du temps — de la Trinité à l’Avent, le Salve Regina — dite à genoux en semaine."),
    text:()=>RP("marian_hail_holy_queen",T("Salve Regina","Salve Regina")),cmds:[po_(400,["P","K0","K1","K2","K3","A1","A2","T"],"kneel"),fx_(400,"faith","pose","kneel")]}}},
 cpl:{world:"church",name:T("Compline","Les Complies"),actors:[...[[-3.5,1.4],[-3.5,2.2],[-3.5,3.0],[3.5,1.4],[3.5,2.2],[3.5,3.0]].map(([x,z],i)=>["K"+i,{kind:"server",x,z,face:x<0?90:-90}]),...FAITH(4,"stand")],you:{x:-2.45,z:8.7,face:0,pose:"stand"},order:["jube","conf","ps","nunc","salve"],cams:{...CH},altarLit:false,
  steps:{
   jube:{la:"Iube, domne, benedicere",t:T("The blessing and the short lesson","La bénédiction et la leçon brève"),you:"stand",shot:"choir",dur:7000,who:T("Night prayer begins in the half-light: a reader asks the blessing, and the short lesson of St Peter warns the Church to be sober and watchful.","La prière du soir commence dans la pénombre : un lecteur demande la bénédiction, et la leçon brève de saint Pierre exhorte l’Église à la sobriété et à la vigilance."),
    text:()=>GN("Compline closes the day of the Church. It is short, almost unchanging, and can be learnt by heart.","Les Complies achèvent le jour de l’Église. Elles sont brèves, presque invariables, et peuvent s’apprendre par cœur."),cmds:[fx_(0,"dim",true)]},
   conf:{la:"Confiteor",t:T("Examination and Confiteor","Examen et Confiteor"),you:"bow",shot:"choir",dur:9000,who:T("A pause for the examination of conscience, then the Confiteor, said bowing, striking the breast at mea culpa.","Un temps d’examen de conscience, puis le Confiteor, dit incliné, en se frappant la poitrine à mea culpa."),
    text:()=>CU("Strike the breast at mea culpa","Frappez-vous la poitrine à mea culpa")+RP("mass_confiteor"),cmds:[po_(2400,["K0","K1","K2","K3","K4","K5"],"bow"),fx_(2400,"faith","pose","bow"),po_(8000,["K0","K1","K2","K3","K4","K5"],"stand"),fx_(8000,"faith","pose","stand")]},
   ps:{la:"Psalmi",t:T("The psalms and the hymn","Les psaumes et l’hymne"),you:"stand",shot:"choir",dur:9000,who:T("The psalms of the night are sung, then the hymn Te lucis ante terminum, asking protection through the darkness.","On chante les psaumes de la nuit, puis l’hymne Te lucis ante terminum, qui demande la protection pendant les ténèbres."),
    text:()=>RP("foundations_glory_be",T("At each Gloria Patri","À chaque Gloria Patri")),cmds:[...[2000,6000].flatMap(t=>[po_(t,["K0","K1","K2","K3","K4","K5"],"bow"),po_(t+900,["K0","K1","K2","K3","K4","K5"],"stand")])]},
   nunc:{la:"Nunc dimittis",t:T("Nunc dimittis","Nunc dimittis"),you:"stand",shot:"choir",dur:8000,who:T("The canticle of Simeon, framed by the antiphon Salva nos: guard us waking, keep us sleeping.","Le cantique de Siméon, encadré de l’antienne Salva nos : gardez-nous éveillés, protégez-nous endormis."),
    text:()=>GN("Simeon’s canticle (Luke 2:29–32) is the Church’s prayer at the close of every day.","Le cantique de Siméon (Luc 2, 29-32) est la prière de l’Église à la fin de chaque jour."),cmds:[]},
   salve:{la:"Salve Regina",t:T("The antiphon of Our Lady","L’antienne à la Sainte Vierge"),you:"kneel",shot:"wide",dur:9000,who:T("The lights are lowered. Kneeling, the choir sings the antiphon of Our Lady, then the Divine assistance: the great silence begins.","On baisse les lumières. À genoux, le chœur chante l’antienne à Notre-Dame, puis le Divinum auxilium : le grand silence commence."),
    text:()=>RP("marian_hail_holy_queen",T("Salve Regina","Salve Regina")),cmds:[po_(400,["K0","K1","K2","K3","K4","K5"],"kneel"),fx_(400,"faith","pose","kneel"),fx_(3000,"night",true)]}}},
 ten:{world:"church",name:T("Tenebrae","Les Ténèbres"),actors:[["P",{kind:"server",x:2.9,z:1.6,face:-90}],["A1",{kind:"server",x:3.3,z:4.3,face:-90}],...[[-3.5,1.4],[-3.5,2.2],[-3.5,3.0],[-3.5,3.8]].map(([x,z],i)=>["K"+i,{kind:"server",x,z,face:90}]),...FAITH(6)],
  you:{x:-2.45,z:8.7,face:0,pose:"kneel"},order:["intro","mat","lau","ben","chr","strep"],
  cams:{...CH,hearse:{p1:{T:[2.2,1.8,3.7],yaw:-60,el:18,dist:14},p2:{T:[2.7,1.9,3.7],P:520},p3:{T:[1.6,0,3.4],k:56}}},
  setup(){ENG.fx.hearse=[];const pts=HPTS;bbAdd({x:2.7,h:.3,z:3.7,w:1.3,ht:2.5,html:`<svg viewBox="-13 -25 26 25" width="100%" height="100%"><path d="M-11,-1 L0,-22 L11,-1 Z" fill="none" stroke="#8a6d36" stroke-width="1"/><path d="M0,-1 V-22" stroke="#8a6d36" stroke-width=".8"/></svg>`});
   pts.forEach(([x,h],i)=>ENG.fx.hearse.push(bbAdd({x,h,z:3.7,w:.11,ht:.42,html:candleSVG(14,22,true)})))},
  reset(){FX.hearse("all");FX.hearse("back");FX.dim(true)},altarLit:true,
  steps:{
   intro:{la:"Tenebræ",t:T("Darkness","Les ténèbres"),you:"kneel",shot:"hearse",dur:7000,who:T("Matins and Lauds of the last three days of Holy Week. Beside the altar stands the triangular hearse with fifteen candles.","Matines et Laudes des trois derniers jours de la Semaine sainte. Près de l’autel se dresse le chandelier triangulaire à quinze cierges."),
    text:()=>RG("TEN-overview",T("Tenebrae","Ténèbres"))+RG("TEN-ceremonial",T("The ceremonial","Le cérémonial")),cmds:[]},
   mat:{la:"Matutinum",t:T("Matins: three nocturns","Matines : trois nocturnes"),you:"kneel",shot:"hearse",dur:17000,who:T("Nine psalms, nine lessons and their responsories. After each psalm a candle of the hearse is put out.","Neuf psaumes, neuf leçons et leurs répons. Après chaque psaume, on éteint un cierge du chandelier."),
    text:()=>RG("TEN-structure",T("The structure","La structure"))+RG("TEN-lesson-1",T("The Lamentations","Les Lamentations"))+RG("TEN-lesson-2",T("St Augustine","Saint Augustin"))+RG("TEN-lesson-3",T("The Apostle","L’Apôtre")),
    cmds:[pr_(0,"A1","ext"),...Array.from({length:9},(_,i)=>{const n=i;return [go_(400+i*1800,"A1",[[ENG_HP(n)[0]+(n%2?.45:-.45),3.95]],0,1.6),fx_(1400+i*1800,"hearse",n)]}).flat()]},
   lau:{la:"Laudes",t:T("Lauds: five more candles","Laudes : cinq cierges encore"),you:"kneel",shot:"hearse",dur:11000,who:T("At Lauds five more psalms and canticles; five more candles go out. One alone burns at the top.","Aux Laudes, cinq psaumes et cantiques encore ; cinq cierges s’éteignent. Un seul brûle au sommet."),
    text:()=>RG("TEN-laudsPsalm",T("Lauds","Laudes"))+RG("TEN-day-2",T("Good Friday","Vendredi saint")),
    cmds:[...Array.from({length:5},(_,i)=>{const n=9+i;return [go_(300+i*1900,"A1",[[ENG_HP(n)[0]+(n%2?.45:-.45),3.95]],0,1.6),fx_(1300+i*1900,"hearse",n)]}).flat(),go_(10200,"A1",[[3.3,4.3]],-90)]},
   ben:{la:"Benedictus",t:T("The Benedictus: the altar goes dark","Le Benedictus : l’autel s’éteint"),you:"kneel",shot:"wide",dur:16000,who:T("During the Benedictus the six altar candles are put out one by one. At the antiphon the last candle is taken from the hearse and hidden behind the altar, still burning.","Pendant le Benedictus, on éteint un à un les six cierges de l’autel. À l’antienne, le dernier cierge est pris au chandelier et caché, allumé, derrière l’autel."),
    text:()=>RP("weekday_benedictus",T("Benedictus","Benedictus"))+RG("TEN-benedictus"),
    cmds:[go_(200,"A1",[[1.8,2.4],[1.4,.2]],0),...[0,1,2,3,4,5].map(i=>fx_(2600+i*1100,"altout",[1,3,5,0,2,4][i])),go_(9400,"A1",[[1.8,2.4],[2.6,4.0]],0),fx_(11200,"hearse","hide"),pr_(11200,"A1","cand"),go_(11400,"A1",[[1.8,2.2],[1.9,-1.2],[0,-1.35]],0),fx_(11600,"night",true),vi_(15400,"A1",false)]},
   chr:{la:"Christus factus est · Miserere",t:T("Christus factus est and the Miserere","Christus factus est et le Miserere"),you:"kneel",shot:"wide",dur:9000,who:T("In darkness, all kneel: Christus factus est, the Our Father in silence, the Miserere, and the collect said without chant.","Dans l’obscurité, tous à genoux : Christus factus est, le Pater en silence, le Miserere, et l’oraison dite recto tono."),
    text:()=>RG("TEN-christus",T("Christus factus est","Christus factus est"))+RG("TEN-pater",T("Pater noster in silence","Pater noster en silence"))+RP("psalm:50",T("Psalm 50 · Miserere","Psaume 50 · Miserere")),cmds:[po_(400,["P","K0","K1","K2","K3"],"kneel")]},
   strep:{la:"Strepitus",t:T("The strepitus","Le strepitus"),you:"kneel",shot:"hearse",dur:9000,who:T("A loud noise is made, like the earth quaking at the death of Christ. The hidden candle is brought back, still burning, and set on the hearse. All rise and leave in silence.","On fait un grand bruit, comme la terre qui tremble à la mort du Christ. Le cierge caché est rapporté, toujours allumé, et replacé sur le chandelier. Tous se lèvent et sortent en silence."),
    text:()=>RG("TEN-collect",T("The collect","L’oraison"))+RG("TEN-sourceWarning"),
    cmds:[fx_(600,"shake"),vi_(2400,"A1",true),go_(2400,"A1",[[1.9,-1.2],[2.1,2.6],[2.6,3.95]],0),fx_(6000,"hearse","back"),pr_(6000,"A1",null),po_(7000,["P","K0","K1","K2","K3"],"stand"),fx_(7000,"faith","pose","stand")]}}},
});
/* the 15 candle positions, for the extinguisher's walk */
function ENG_HP(n){return HPTS[n]||[2.7,1]}
/* ---- Visit: the seven stages from the app's adoration guide ---- */
(function(){const V7=[["Recollect","Se recueillir"],["Faith and adoration","Foi et adoration"],["Thanksgiving","Action de grâces"],["Reparation","Réparation"],["Petition","Demande"],["Silence","Silence"],["Leave recollected","Partir recueilli"]];
 const R=SAC.vis;V7.forEach((h,i)=>{const k="v"+(i+1);const now=RD.g[`adoration-visit-${i+1}-now`],sil=RD.g[`adoration-visit-${i+1}-silence`];
  R.steps[k]={la:["Recollectio","Fides et adoratio","Gratiarum actio","Reparatio","Petitio","Silentium","Discessus"][i],t:T(h[0],h[1]),you:i===0||i===6?"genuflect":"kneel",shot:i===0?"wide":i===5?"lamp":"tab",dur:i===0||i===6?12000:7000,
   who:T(now?now.b[0]:"",now?(now.b[1]||now.b[0]):""),
   text:()=>(i===0?RG("RUNTIME-renderAdoration-01",T("Be still","Faire silence")):"")+(sil?CU("In silence","En silence")+GN(sil.b[0],sil.b[1]||sil.b[0]):"")+(i===1?RP("foundations_prayer_of_adoration",T("An act of adoration","Un acte d’adoration")):"")+(i===4?RP("foundations_our_father",T("Pater noster","Pater noster")):"")+(i===6?RG("OVERVIEW-adoration-practice"):""),
   cmds:i===0?[go_(200,"YOU",[[0,6.6]],0,.8),po_(8200,"YOU","genu"),po_(9100,"YOU","stand"),go_(9300,"YOU",[[-.6,7.7],[-1.0,7.7]],0),po_(11000,"YOU","kneel")]:i===6?[po_(300,"YOU","stand"),go_(600,"YOU",[[-.4,7.0]],0),po_(2200,"YOU","genu"),po_(3100,"YOU","stand"),go_(3300,"YOU",[[0,9],[0,20.6]],180,.9)]:[]}})})();
/* ---------- Holy Week and the special rites of the Mass ---------- */
Object.assign(SAC,{
 cand:{world:"church",name:T("Candlemas","La Chandeleur"),actors:[["P",{kind:"copeV",x:1.2,z:1.0,face:180,prop:"book"}],["M",{kind:"server",x:1.9,z:1.2,face:180}],["T",{kind:"server",x:2.3,z:1.6,face:180,prop:"thurible"}],["C",{kind:"server",x:3.3,z:2.6,face:-90,prop:"cross"}],["A1",{kind:"server",x:3.3,z:2.0,face:-90,prop:"torch"}],["A2",{kind:"server",x:3.3,z:3.2,face:-90,prop:"torch"}],...FAITH(8,"stand")],
  you:{x:-2.45,z:8.7,face:0,pose:"stand"},order:["bless","sprink","dist","orat","proc","ret"],cams:{...CH},
  setup(){ENG.fx.ctab=bbAdd({x:1.4,h:.6,z:.2,w:.9,ht:.6,html:`<svg viewBox="-20 -14 40 14" width="100%" height="100%"><path d="M-18,-6 h36 v-2 h-36Z" fill="#f3eee3"/>${[-14,-10,-6,-2,2,6,10,14].map(x=>`<path d="M${x-.8},-8 h1.6 v-6 h-1.6Z" fill="#f6f1e4"/>`).join("")}</svg>`})},
  steps:{
   bless:{la:"Benedictio candelarum",t:T("The blessing of candles","La bénédiction des cierges"),you:"stand",shot:"altar",dur:8000,who:T("Before the principal Mass of 2 February, the priest in violet cope blesses the candles on a table at the Epistle side with five prayers.","Avant la messe principale du 2 février, le prêtre en chape violette bénit les cierges posés sur une table, côté de l’Épître, par cinq oraisons."),
    text:()=>RDR("Stand for the five blessing prayers and make the appointed responses.","Restez debout pendant les cinq oraisons de bénédiction et faites les réponses prévues."),cmds:[pr_(1200,"P","absolve"),pr_(2600,"P","book"),pr_(5000,"P","absolve"),pr_(6400,"P","book")]},
   sprink:{la:"Aspersio · incensatio",t:T("Sprinkled and incensed","Aspersion et encensement"),you:"stand",shot:"altar",dur:8000,who:T("The candles are sprinkled with holy water and incensed.","Les cierges sont aspergés d’eau bénite et encensés."),
    text:()=>RDR("The candles are sprinkled and incensed. Do not imitate celebrant-only ritual gestures.","Les cierges sont aspergés et encensés. N’imitez pas les gestes réservés au célébrant."),cmds:[pr_(300,"P","asp"),fx_(1000,"sprinkle"),pr_(2600,"P",null),pr_(2800,"T",null),pr_(2800,"P","thurible"),fx_(3000,"smoke","P"),pr_(6400,"P","book"),pr_(6400,"T","thurible"),fx_(6600,"smoke",null)]},
   dist:{la:"Distributio",t:T("The distribution of candles","La distribution des cierges"),you:"kneel",shot:"rail",dur:14000,who:T("The faithful come to the rail; each kneels to receive a blessed candle from the priest, kissing the candle and his hand where customary.","Les fidèles viennent à la table de communion ; chacun s’agenouille pour recevoir de la main du prêtre un cierge bénit, en baisant le cierge et la main selon l’usage."),
    text:()=>RDR("Only the person receiving a candle kneels; this is personal state, not a congregation posture.","Seul celui qui reçoit le cierge s’agenouille ; c’est une attitude personnelle, non celle de toute l’assemblée."),
    cmds:[go_(200,"P",[[0,3.6],[-2.0,4.3]],180),go_(300,"M",[[.6,3.6],[-1.5,4.3]],180),pr_(200,"P",null),go_(600,"YOU",[[-.6,8.7],[-.6,6.0],[-2.0,5.35]],0),go_(900,"F0",[[-.8,7.7],[-.8,6.1],[-1.2,5.35]],0),go_(1200,"F3",[[-.7,8.7],[-.7,6.3],[-2.8,5.35]],0),po_(5600,["YOU","F0","F3"],"kneel"),pr_(7000,"YOU","candU"),pr_(8600,"F0","candU"),go_(8000,"P",[[-1.2,4.3]],180),pr_(10000,"F3","candU"),po_(12000,["YOU","F0","F3"],"stand"),fx_(12000,"faithprop","candU")]},
   orat:{la:"Oratio",t:T("The prayer after the distribution","L’oraison après la distribution"),you:"stand",shot:"wide",dur:6000,who:T("The priest returns to the altar and sings the prayer; the candles are lit for the procession.","Le prêtre revient à l’autel et chante l’oraison ; on allume les cierges pour la procession."),
    text:()=>RDR("Stand for the prayer.","Restez debout pour l’oraison."),cmds:[go_(200,"P",[[0,3.6],[0,1.66]],180),go_(200,"M",[[.6,3.6],[.78,1.86]],180),fx_(2400,"faithprop","cand"),pr_(2600,"YOU","cand")]},
   proc:{la:"Processio",t:T("The procession","La procession"),you:"walk",shot:"followP",dur:26000,who:T("Procedamus in pace: the cross between candles, the clergy and the faithful go in procession with lighted candles, singing the antiphons of the Presentation.","Procedamus in pace : la croix entre les chandeliers, le clergé et les fidèles vont en procession, cierges allumés, en chantant les antiennes de la Présentation."),
    text:()=>RDR("If participating in the procession, carry the blessed candle lighted; otherwise retain the local posture.","Si vous participez à la procession, portez le cierge bénit allumé ; sinon, gardez l’attitude locale."),
    cmds:[...proc(200,["C","A1","A2","T","M","P"],[[0,3.0],[0,4.6],[0,19.6],[-5.5,19.6],[-5.5,6.2],[-.2,5.8],[0,4.6],[0,2.8]],650,0,1.5),go_(5200,"YOU",[[-.6,8.7],[0,10],[0,19.4],[-5.3,19.4],[-5.3,6.6],[-2.4,8.7]],0,1.45)]},
   ret:{la:"Reditus",t:T("Return to the church","Le retour"),you:"stand",shot:"wide",dur:7000,who:T("The procession returns to the sanctuary. The candles are held lighted during the Gospel and from the Sanctus to Communion.","La procession revient au sanctuaire. On tient les cierges allumés pendant l’Évangile, et du Sanctus à la Communion."),
    text:()=>RDR("Return to your place with the candle.","Regagnez votre place avec le cierge."),cmds:[go_(200,"P",[[0,1.66]],0),po_(2600,["C","A1","A2","T","M"],"stand")]}}},
 ash:{world:"church",name:T("Ash Wednesday","Le mercredi des Cendres"),actors:[["P",{kind:"copeV",x:0,z:1.66,face:0}],["M",{kind:"server",x:.78,z:1.86,face:0}],["T",{kind:"server",x:.42,z:2.62,face:0,prop:"thurible"}],...FAITH(8,"stand")],
  you:{x:-2.45,z:8.7,face:0,pose:"stand"},order:["bless","sprink","dist","end"],cams:{...CH},
  setup(){ENG.fx.ashb=bbAdd({x:.5,h:1.6,z:-.15,w:.22,ht:.14,html:`<svg viewBox="-10 -6 20 6" width="100%" height="100%"><path d="M-8,-1 Q0,4 8,-1 L7,-4 H-7Z" fill="url(#fgGold)"/><path d="M-6,-4 Q0,-6 6,-4" fill="#5a5753"/></svg>`})},
  steps:{
   bless:{la:"Benedictio cinerum",t:T("The blessing of the ashes","La bénédiction des cendres"),you:"stand",shot:"altar",dur:8000,who:T("Before Mass the priest in violet cope blesses the ashes, made from last year’s palms, with four prayers.","Avant la messe, le prêtre en chape violette bénit les cendres, faites des rameaux de l’année précédente, par quatre oraisons."),
    text:()=>RDR("Stand for the blessing. Four distinct blessing orations follow.","Restez debout pour la bénédiction. Quatre oraisons distinctes suivent."),cmds:[pr_(1200,"P","absolve"),pr_(2800,"P",null),pr_(5000,"P","absolve"),pr_(6600,"P",null)]},
   sprink:{la:"Aspersio · incensatio",t:T("Sprinkled and incensed","Aspersion et encensement"),you:"stand",shot:"altar",dur:8000,who:T("The ashes are sprinkled with holy water and incensed.","Les cendres sont aspergées d’eau bénite et encensées."),
    text:()=>RDR("The ashes are sprinkled and incensed. Do not infer a faithful Sign-of-the-Cross cue.","Les cendres sont aspergées et encensées. Aucun signe de croix n’est demandé aux fidèles."),cmds:[pr_(300,"P","asp"),pr_(2600,"P",null),pr_(2800,"T",null),pr_(2800,"P","thurible"),fx_(3000,"smoke","P"),pr_(6400,"P",null),pr_(6400,"T","thurible"),fx_(6600,"smoke",null)]},
   dist:{la:"Impositio cinerum",t:T("The imposition of ashes","L’imposition des cendres"),you:"kneel",shot:"rail",dur:14000,who:T("The faithful kneel at the rail. With his thumb the priest marks each forehead with ashes in the form of a cross, reminding each that he is dust.","Les fidèles s’agenouillent à la table de communion. Du pouce, le prêtre trace sur chaque front une croix de cendres, rappelant à chacun qu’il est poussière."),
    text:()=>RDR("Recipient posture is personal state only; it never changes the congregation globally.","L’attitude de celui qui reçoit les cendres lui est personnelle ; elle ne change pas celle de l’assemblée."),
    cmds:[go_(200,"P",[[0,3.6],[-2.0,4.3]],180),go_(300,"M",[[.6,3.6],[-1.5,4.3]],180),go_(600,"YOU",[[-.6,8.7],[-.6,6.0],[-2.0,5.35]],0),go_(900,"F0",[[-.8,7.7],[-.8,6.1],[-1.2,5.35]],0),po_(5600,["YOU","F0"],"kneel"),pr_(6400,"P","absolve"),pr_(7600,"P",null),go_(8000,"P",[[-1.2,4.3]],180),pr_(9600,"P","absolve"),pr_(10800,"P",null),po_(12000,["YOU","F0"],"stand"),go_(12200,"YOU",[[-2.0,6.0],[-.6,6.4],[-.6,8.7],[-2.45,8.7]],0)]},
   end:{la:"Oratio",t:T("The concluding prayer","L’oraison finale"),you:"stand",shot:"wide",dur:6000,who:T("The priest returns to the altar for the concluding prayer; the Mass of Ash Wednesday follows, and Lent begins.","Le prêtre revient à l’autel pour l’oraison finale ; la messe du mercredi des Cendres suit, et le Carême commence."),
    text:()=>RDR("Stand for the concluding prayer.","Restez debout pour l’oraison finale."),cmds:[go_(200,"P",[[0,3.6],[0,1.66]],0),go_(200,"M",[[.6,3.6],[.78,1.86]],0)]}}},
 palm:{world:"church",name:T("Palm Sunday","Le dimanche des Rameaux"),actors:[["P",{kind:"copeR",x:0,z:1.66,face:180}],["M",{kind:"server",x:.78,z:1.86,face:180}],["T",{kind:"server",x:.42,z:2.62,face:180,prop:"thurible"}],["C",{kind:"server",x:3.3,z:2.6,face:-90,prop:"cross"}],["A1",{kind:"server",x:3.3,z:2.0,face:-90,prop:"torch"}],["A2",{kind:"server",x:3.3,z:3.2,face:-90,prop:"torch"}],...FAITH(8,"stand")],
  you:{x:-2.45,z:8.7,face:0,pose:"stand"},order:["bless","dist","gosp","proc","door","end"],cams:{...CH},setup(){},reset(){FX.veil(true)},
  steps:{
   bless:{la:"Benedictio palmarum",t:T("The blessing of palms","La bénédiction des rameaux"),you:"stand",shot:"altar",dur:8000,who:T("The priest in red cope blesses the palms, sprinkles and incenses them. The crucifix remains veiled: it is Passiontide.","Le prêtre en chape rouge bénit les rameaux, les asperge et les encense. Le crucifix reste voilé : c’est le temps de la Passion."),
    text:()=>RDR("Stand for the blessing. Do not imitate celebrant-only ritual gestures.","Restez debout pour la bénédiction. N’imitez pas les gestes réservés au célébrant."),cmds:[pr_(800,"P","absolve"),pr_(2400,"P","asp"),fx_(2800,"sprinkle"),pr_(4400,"P",null),pr_(4600,"T",null),pr_(4600,"P","thurible"),fx_(4800,"smoke","P"),pr_(7200,"P",null),pr_(7200,"T","thurible"),fx_(7400,"smoke",null)]},
   dist:{la:"Distributio",t:T("The distribution of palms","La distribution des rameaux"),you:"kneel",shot:"rail",dur:12000,who:T("The faithful come to the rail and receive the blessed palm, kneeling.","Les fidèles viennent à la table de communion et reçoivent à genoux le rameau bénit."),
    text:()=>RDR("Only the person currently receiving the palm follows the recipient posture.","Seul celui qui reçoit le rameau prend l’attitude de celui qui reçoit."),
    cmds:[go_(200,"P",[[0,3.6],[-2.0,4.3]],180),go_(600,"YOU",[[-.6,8.7],[-.6,6.0],[-2.0,5.35]],0),po_(5600,"YOU","kneel"),pr_(6600,"YOU","palm"),po_(8400,"YOU","stand"),go_(8600,"YOU",[[-2.0,6.0],[-.6,6.4],[-.6,8.7],[-2.45,8.7]],0),fx_(8000,"faithprop","palm"),go_(9000,"P",[[0,3.6],[0,1.66]],0)]},
   gosp:{la:"Evangelium",t:T("The Gospel before the procession","L’Évangile avant la procession"),you:"stand",shot:"wide",dur:6000,who:T("The Gospel of the entry into Jerusalem is sung.","On chante l’Évangile de l’entrée à Jérusalem."),text:()=>RDR("Stand for the Gospel.","Restez debout pour l’Évangile."),cmds:[]},
   proc:{la:"Procedamus in pace",t:T("The procession","La procession"),you:"walk",shot:"followP",dur:16000,who:T("The procession leaves the church with palms, singing the antiphons of the Hebrew children; the doors are closed behind it.","La procession sort de l’église avec les rameaux, en chantant les antiennes des enfants hébreux ; on referme les portes derrière elle."),
    text:()=>RDR("If you are participating, walk in procession carrying the palm; otherwise retain the local posture.","Si vous participez, marchez en procession en portant le rameau ; sinon, gardez l’attitude locale."),
    cmds:[...proc(200,["C","A1","A2","T","M","P"],[[0,3.0],[0,4.6],[0,21.7]],650,180,1.6),go_(3600,"YOU",[[-.6,8.7],[0,10],[0,21.0]],180,1.6),...["C","A1","A2","T","M","P"].map((id,i)=>vi_(14600+i*200,id,false)),vi_(15600,"YOU",false)]},
   door:{la:"Attollite portas",t:T("The knock at the door","On frappe à la porte"),you:"walk",shot:"back",dur:12000,who:T("Where this custom is kept, the cross-bearer knocks three times on the closed door with the foot of the cross; the doors open and the procession re-enters, singing Gloria, laus.","Là où l’usage est gardé, le porte-croix frappe trois fois à la porte fermée avec le pied de la croix ; les portes s’ouvrent et la procession rentre en chantant Gloria, laus."),
    text:()=>RDR("Return in procession to the church.","Rentrez en procession dans l’église."),
    cmds:[fx_(800,"shake"),fx_(2200,"shake"),fx_(3600,"shake"),...["C","A1","A2","T","M","P"].map((id,i)=>vi_(4600+i*300,id,true)),...proc(4600,["C","A1","A2","T","M","P"],[[0,4.6],[0,2.6]],650,0,1.6),vi_(6800,"YOU",true),go_(6800,"YOU",[[0,10],[-.6,8.7],[-2.45,8.7]],0,1.4)]},
   end:{la:"Conclusio",t:T("The procession concludes","Fin de la procession"),you:"stand",shot:"wide",dur:6000,who:T("The priest sings the concluding prayer; the Mass follows, with the long Passion according to St Matthew.","Le prêtre chante l’oraison de conclusion ; la messe suit, avec la Passion selon saint Matthieu."),text:()=>RDR("Stand for the concluding prayer.","Restez debout pour l’oraison de conclusion."),cmds:[go_(200,"P",[[0,1.66]],0)]}}},
 hth:{world:"church",full:true,name:T("Holy Thursday","Le Jeudi saint"),actors:[["P",{kind:"cope",x:0,z:1.66,face:0}],["C",{kind:"server",x:-1.0,z:3.0,face:0,prop:"cross"}],["A1",{kind:"server",x:-1.6,z:2.3,face:0,prop:"torch"}],["A2",{kind:"server",x:1.6,z:2.3,face:0,prop:"torch"}],["T",{kind:"server",x:.42,z:2.62,face:0,prop:"thurible"}],...FAITH(8)],
  you:{x:-2.45,z:8.7,face:0,pose:"kneel"},order:["transl","follow","repose","after","strip"],cams:{...CH,repose:{p1:{T:[-5.6,1.2,6.1],yaw:-120,el:24,dist:15},p2:{T:[-6.0,1.4,6.1],P:420},p3:{T:[-4.6,0,6.4],k:56}}},
  setup(){addCanopy();ENG.fx.rep=[];for(const z of [5.6,5.9,6.3,6.6])ENG.fx.rep.push(bbAdd({x:-5.9,h:1.7,z,w:.12,ht:.5,html:candleSVG(30,26,true)}))},tick:canopyTick,reset(){FX.veil(true)},
  steps:{
   transl:{la:"Translatio",t:T("The translation of the Blessed Sacrament","La translation du Saint-Sacrement"),you:"kneel",shot:"altar",dur:9000,who:T("After the Mass of the Lord’s Supper the priest takes the ciborium under the humeral veil; under the canopy he carries the Blessed Sacrament to the altar of repose.","Après la messe de la Cène, le prêtre prend le ciboire sous le voile huméral ; sous le dais, il porte le Saint-Sacrement au reposoir."),
    text:()=>RDR("Kneel as the Blessed Sacrament passes. Pange lingua accompanies the translation to the altar of repose.","Agenouillez-vous au passage du Saint-Sacrement. Le Pange lingua accompagne la translation au reposoir."),
    cmds:[go_(200,"P",[[0,1.1],BPx.Ptop],0),fx_(2200,"tab",true),po_(2800,"P","genu"),po_(3600,"P","stand"),pr_(4000,"P","veil"),fa_(4400,"P",180),go_(5000,"P",[[0,1.1]],180),fx_(5600,"canopy",true),fx_(5600,"faith","face","P")]},
   follow:{la:"Processio",t:T("To the altar of repose","Vers le reposoir"),you:"kneel",shot:"followP",dur:13000,who:T("Cross and candles lead; the thurifer walks before the canopy. The faithful who join follow behind the Blessed Sacrament.","La croix et les cierges ouvrent la marche ; le thuriféraire précède le dais. Les fidèles qui se joignent suivent derrière le Saint-Sacrement."),
    text:()=>RDR("If joining the procession, stand only after the Blessed Sacrament has passed and follow behind. Otherwise retain the local posture.","Si vous suivez la procession, ne vous levez qu’après le passage du Saint-Sacrement et marchez derrière. Sinon, gardez l’attitude locale."),
    cmds:[...proc(0,["C","A1","A2","T","P"],[[0,4.6],[0,5.8],[-4.9,5.9]],700,-90,1.0),fx_(12000,"canopy",false)]},
   repose:{la:"Tantum ergo",t:T("At the altar of repose","Au reposoir"),you:"kneel",shot:"repose",dur:12000,who:T("The Blessed Sacrament is placed in the urn on the altar of repose and incensed while Tantum ergo is sung; then the urn is closed.","Le Saint-Sacrement est déposé dans l’urne du reposoir et encensé pendant le Tantum ergo ; puis l’urne est refermée."),
    text:()=>RDR("At the altar of repose, kneel while Tantum ergo and Genitori are sung.","Au reposoir, agenouillez-vous pendant le Tantum ergo et le Genitori.")+RP("benediction_tantum_ergo"),
    cmds:[go_(200,"P",[[-5.4,6.1]],-90),pr_(2000,"P",null),po_(2600,"P","kneel"),pr_(3200,"T",null),pr_(3200,"P","thurible"),fx_(3400,"smoke","P"),pr_(8000,"P",null),pr_(8000,"T","thurible"),fx_(8200,"smoke",null),po_(9000,["C","A1","A2","T"],"kneel")]},
   after:{la:"Post repositionem",t:T("After the reservation","Après la reposition"),you:"kneel",shot:"wide",dur:11000,who:T("After a moment of silent adoration the ministers rise, make a double genuflection and return to the sanctuary.","Après un temps d’adoration silencieuse, les ministres se lèvent, font une double génuflexion et regagnent le sanctuaire."),
    text:()=>RDR("If you followed the procession, stand, make the appointed double-knee genuflection, and return. This is not imposed on those who did not join.","Si vous avez suivi la procession, levez-vous, faites la double génuflexion prévue et revenez. Ce n’est pas demandé à ceux qui ne l’ont pas suivie."),
    cmds:[po_(1000,["P","C","A1","A2","T"],"kneel"),po_(3000,["P","C","A1","A2","T"],"kbow"),po_(4000,["P","C","A1","A2","T"],"stand"),...proc(4400,["C","A1","A2","T","P"],[[-4.8,5.8],[0,5.6],[0,2.6]],600,0,1.2),fx_(4400,"faith","face",0)]},
   strip:{la:"Denudatio altarium",t:T("The stripping of the altars","Le dépouillement des autels"),you:"kneel",shot:"altar",dur:11000,who:T("While Psalm 21 is recited the priest strips the altars of their cloths and ornaments. The tabernacle stands open and empty.","Pendant la récitation du psaume 21, le prêtre dépouille les autels de leurs nappes et de leurs ornements. Le tabernacle reste ouvert et vide."),
    text:()=>RDR("Observe and pray during the stripping of the altars. No universal faithful posture is imposed by the recovered 1962 source.","Observez et priez pendant le dépouillement des autels. La source de 1962 n’impose aucune attitude aux fidèles."),
    cmds:[go_(200,"P",[[0,1.1],BPx.Ptop],0),fx_(3000,"strip",true),fx_(3600,"tab",true),fx_(5200,"altout")]}}},
 gf:{world:"church",name:T("Good Friday","Le Vendredi saint"),actors:[["P",{kind:"copeK",x:0,z:3.6,face:0,vis:true}],["D",{kind:"server",x:-.7,z:3.8,face:0}],["S2",{kind:"server",x:.7,z:3.8,face:0}],...FAITH(8)],
  you:{x:-2.45,z:8.7,face:0,pose:"kneel"},order:["prostr","less","orat","unveil","venerate","comm","end"],cams:{...CH,cross:{p1:{T:[.6,1.4,1.4],yaw:-38,el:16,dist:14},p2:{T:[.4,1.5,1.0],P:520},p3:{T:[0,0,2],k:56}}},altarLit:false,
  reset(){FX.strip(true);FX.veil(false);if(ENG.fx.crux)ENG.fx.crux.show=false},
  steps:{
   prostr:{la:"Prostratio",t:T("The prostration","La prostration"),you:"kneel",shot:"wide",dur:10000,who:T("In silence the priest and ministers, in black, come before the bare altar and lie prostrate; the faithful kneel.","En silence, le prêtre et les ministres, en noir, viennent devant l’autel dépouillé et se prosternent ; les fidèles s’agenouillent."),
    text:()=>GN("There is no Mass on Good Friday. The altar is bare, the tabernacle empty, the cross veiled.","Il n’y a pas de messe le Vendredi saint. L’autel est nu, le tabernacle vide, la croix voilée."),cmds:[go_(200,"P",[[0,2.0]],0),go_(200,"D",[[-.8,2.3]],0),go_(200,"S2",[[.8,2.3]],0),po_(3000,["P","D","S2"],"prone"),po_(8600,["P","D","S2"],"stand")]},
   less:{la:"Lectiones · Passio",t:T("The lessons and the Passion","Les leçons et la Passion"),you:"stand",shot:"wide",dur:8000,who:T("Two lessons from Osee and Exodus, then the Passion according to St John, sung by three deacons. All kneel at “tradidit spiritum”.","Deux leçons d’Osée et de l’Exode, puis la Passion selon saint Jean, chantée par trois diacres. Tous s’agenouillent à « tradidit spiritum »."),
    text:()=>GN("At the death of the Lord all kneel, and a pause is made.","À la mort du Seigneur, tous s’agenouillent et l’on fait une pause.")+RP("hymn:vexilla_regis",T("Vexilla Regis · the hymn of the Passion","Vexilla Regis · l’hymne de la Passion")),cmds:[fx_(0,"faith","pose","stand"),fx_(6000,"faith","pose","kneel"),fx_(7600,"faith","pose","stand")]},
   orat:{la:"Orationes solemnes",t:T("The solemn prayers","Les grandes oraisons"),you:"stand",shot:"wide",dur:12000,who:T("Nine solemn prayers for the whole world. At each, Flectamus genua: all kneel in silence; Levate: all rise.","Neuf grandes oraisons pour le monde entier. À chacune, Flectamus genua : tous s’agenouillent en silence ; Levate : tous se relèvent."),
    text:()=>VR1("Flectamus genua.","Levate.","Let us kneel.","Arise.","Fléchissons les genoux.","Levez-vous.")+FT("Diaconal invitations of the Missal; working translations.","Invitations diaconales du Missel ; traductions de travail."),cmds:[...[1200,5200,9200].flatMap(t=>[fx_(t,"faith","pose","kneel"),po_(t,["P","D","S2"],"kneel"),fx_(t+1800,"faith","pose","stand"),po_(t+1800,["P","D","S2"],"stand")])]},
   unveil:{la:"Ecce lignum Crucis",t:T("The unveiling of the Cross","Le dévoilement de la croix"),you:"genuflect",shot:"cross",dur:15000,who:T("At the Epistle corner the priest uncovers the top of the cross, then the right arm at the step, then the whole at the middle: three times Ecce lignum Crucis; all kneel at Venite adoremus.","Au coin de l’Épître, le prêtre découvre le haut de la croix, puis le bras droit sur la marche, puis toute la croix au milieu : trois fois Ecce lignum Crucis ; tous s’agenouillent à Venite adoremus."),
    text:()=>VR1("Ecce lignum Crucis, in quo salus mundi pependit.","Venite, adoremus.","Behold the wood of the Cross, on which hung the salvation of the world.","Come, let us adore.","Voici le bois de la croix, auquel le salut du monde a été suspendu.","Venez, adorons.")+FT("Antiphon of the Missal; working translations.","Antienne du Missel ; traductions de travail."),
    cmds:[pr_(0,"P","gfx0"),go_(200,"P",[[1.3,1.1]],180),pr_(2600,"P","gfx1"),fx_(3200,"faith","pose","kneel"),fx_(4800,"faith","pose","stand"),go_(5200,"P",[[.7,1.6]],180),pr_(7000,"P","gfx2"),fx_(7600,"faith","pose","kneel"),fx_(9200,"faith","pose","stand"),go_(9600,"P",[[0,1.8]],180),pr_(11200,"P","gfx3"),fx_(11800,"faith","pose","kneel"),fx_(13600,"faith","pose","stand")]},
   venerate:{la:"Adoratio Crucis",t:T("The veneration of the Cross","L’adoration de la croix"),you:"genuflect",shot:"rail",dur:16000,who:T("The cross is laid on a cushion. Clergy and faithful approach in turn, genuflecting three times, and kiss the feet of the crucifix.","La croix est posée sur un coussin. Le clergé puis les fidèles s’approchent tour à tour, font trois génuflexions et baisent les pieds du crucifix."),
    text:()=>GN("The Improperia, the Reproaches of the Saviour, are sung during the veneration.","Pendant l’adoration on chante les Impropères, les reproches du Sauveur."),
    cmds:[go_(200,"P",[[0,4.2]],180),pr_(1600,"P",null),po_(1800,"P","kneel"),go_(2200,"YOU",[[-.6,8.7],[0,7.4],[0,5.6]],0),po_(6000,"YOU","genu"),po_(6800,"YOU","stand"),go_(7000,"YOU",[[0,5.0]],0),po_(8200,"YOU","kbow"),po_(9600,"YOU","stand"),go_(9800,"YOU",[[-.6,6.4],[-.6,8.7],[-2.45,8.7]],0),po_(13600,"YOU","kneel"),go_(5000,"F1",[[.6,7.7],[0,7.2],[0,5.8]],0),po_(9200,"F1","genu"),po_(10200,"F1","kbow"),po_(11400,"F1","stand"),go_(11600,"F1",[[.6,6.6],[.6,7.7],[1.7,7.7]],0)]},
   comm:{la:"Communio",t:T("Holy Communion","La sainte Communion"),you:"kneel",shot:"wide",dur:12000,who:T("The Blessed Sacrament is brought back from the altar of repose. After the Our Father, Holy Communion is given; the Hosts reserved the evening before are the only ones received this day.","On rapporte le Saint-Sacrement du reposoir. Après le Pater, la sainte Communion est donnée ; on ne reçoit ce jour-là que les hosties consacrées la veille."),
    text:()=>RP("foundations_our_father",T("Pater noster","Pater noster")),cmds:[pr_(0,"P",null),po_(0,"P","stand"),go_(200,"P",[[0,1.66]],0)]},
   end:{la:"Recessus",t:T("Departure in silence","Départ en silence"),you:"kneel",shot:"wide",dur:9000,who:T("The ministers leave in silence; the altar is stripped again. The church waits by the tomb.","Les ministres se retirent en silence ; on dépouille de nouveau l’autel. L’Église attend près du tombeau."),
    text:()=>RG("TEN-day-3",T("Holy Saturday","Samedi saint")),cmds:[...proc(400,["D","S2","P"],[[3.3,3.1],[4.4,3.1]],700,null,1),vi_(5200,["D","S2","P"],false)]}}},
 ev:{world:"church",name:T("The Easter Vigil","La Vigile pascale"),actors:[["P",{kind:"copeV",x:0,z:21.0,face:0}],["D",{kind:"deacon",x:-.6,z:21.2,face:0}],["C",{kind:"server",x:.6,z:21.2,face:0,prop:"cross"}],["T",{kind:"server",x:.9,z:20.8,face:0,prop:"thurible"}],...FAITH(8,"stand")],
  you:{x:-2.45,z:8.7,face:0,pose:"stand"},order:["fire","candle","lumen","exsul","water","prom","gloria"],cams:{...CH,fire:{p1:{T:[0,1,20.6],yaw:180,el:28,dist:20},p2:{T:[0,1.1,21.3]},p3:{T:[0,0,20.4],k:46}},font:{p1:{T:[-5,1,20.9],yaw:-145,el:32,dist:22},p2:{T:[-5.4,1.1,20.9],P:320},p3:{T:[-4.8,0,20.8],k:60}}},altarLit:false,
  setup(){ENG.fx.fire=bbAdd({x:0,h:0,z:21.5,w:.7,ht:.8,html:`<svg viewBox="-20 -30 40 30" width="100%" height="100%" overflow="visible"><path d="M-12,0 h24 l-3,-4 h-18Z" fill="#5a4030"/>${flame(-5,-4,1.6)}${flame(4,-4,1.9)}${flame(0,-6,2.4)}</svg>`});
   ENG.fx.pc=bbAdd({x:-1.9,h:.3,z:2.7,w:.22,ht:2.3,html:`<svg viewBox="-6 -62 12 62" width="100%" height="100%" overflow="visible"><path d="M-4,0 h8 l-2,-26 h-4Z" fill="url(#fgGold)"/><path d="M-2.6,-26 h5.2 v-30 h-5.2Z" fill="#f8f3e6"/><path d="M0,-50 v10 M-2,-46 h4" stroke="#a3362a"/>${flame(0,-56,.9)}</svg>`});ENG.fx.pc.show=false},
  reset(){FX.night(true);FX.fire(true);FX.veil(true);FX.strip(true)},
  steps:{
   fire:{la:"Benedictio novi ignis",t:T("The blessing of the new fire","La bénédiction du feu nouveau"),you:"stand",shot:"fire",dur:9000,who:T("The church is dark. At the door a new fire is struck from flint; the priest in violet cope blesses it, and the incense grains.","L’église est plongée dans l’obscurité. À la porte, un feu nouveau est tiré du silex ; le prêtre en chape violette le bénit, ainsi que les grains d’encens."),
    text:()=>GN("Easter begins in darkness: a single new fire, then one candle, then a whole church of lights.","Pâques commence dans l’obscurité : un seul feu nouveau, puis un cierge, puis toute une église de lumières."),cmds:[pr_(1400,"P","absolve"),pr_(3200,"P",null),pr_(5000,"P","asp"),fx_(5400,"sprinkle"),pr_(7000,"P",null)]},
   candle:{la:"Cereus paschalis",t:T("The paschal candle","Le cierge pascal"),you:"stand",shot:"fire",dur:9000,who:T("The priest traces the cross, Alpha and Omega and the year on the paschal candle, fixes the five grains of incense, and lights it from the new fire.","Le prêtre trace sur le cierge pascal la croix, l’alpha et l’oméga et le millésime, y fixe les cinq grains d’encens et l’allume au feu nouveau."),
    text:()=>GN("“Christ yesterday and today, the beginning and the end, Alpha and Omega: His are the times and the ages.”","« Le Christ hier et aujourd’hui, commencement et fin, alpha et oméga : à lui les temps et les siècles. »")+FT("The words traced on the candle, in a working translation.","Les paroles tracées sur le cierge, en traduction de travail."),cmds:[pr_(0,"D","paschal"),pr_(1200,"P","absolve"),pr_(5600,"P",null),fx_(7000,"fire",false)]},
   lumen:{la:"Lumen Christi",t:T("Lumen Christi","Lumen Christi"),you:"stand",shot:"followP",dur:24000,who:T("The deacon carries the candle into the dark church. Three times he sings Lumen Christi, higher each time; all answer Deo gratias. The faithful light their candles from it, and at the third the lights of the church are lit.","Le diacre porte le cierge dans l’église obscure. Trois fois il chante Lumen Christi, chaque fois plus haut ; tous répondent Deo gratias. Les fidèles y allument leurs cierges, et à la troisième on allume les lumières de l’église."),
    text:()=>VR1("Lumen Christi.","Deo gratias.","The Light of Christ.","Thanks be to God.","La lumière du Christ.","Rendons grâces à Dieu.")+FT("Working translation.","Traduction de travail."),
    cmds:[go_(0,"D",[[0,20.2]],0),go_(400,"C",[[.4,19.6]],0),po_(2200,"D","genu"),po_(3000,"D","stand"),fx_(3200,"faithprop","cand",["F6","F7","F8","F9"]),...proc(3600,["C","D","P","T"],[[0,13.0]],700,0,1.1),po_(9800,"D","genu"),po_(10600,"D","stand"),fx_(10800,"faithprop","cand"),pr_(11000,"YOU","cand"),...proc(11400,["C","D","P","T"],[[0,4.6],[0,3.0]],700,0,1.1),po_(17800,"D","genu"),po_(18600,"D","stand"),fx_(18800,"night",false),fx_(19000,"pcandle",true),pr_(19000,"D",null),go_(19200,"D",[[-1.2,2.6]],0)]},
   exsul:{la:"Exsultet",t:T("The Exsultet","L’Exsultet"),you:"stand",shot:"wide",dur:9000,who:T("Standing beside the candle, the deacon sings the Exsultet, the Easter proclamation: “This is the night…”.","Debout près du cierge, le diacre chante l’Exsultet, l’annonce pascale : « Voici la nuit… »."),
    text:()=>GN("The faithful stand holding their lighted candles throughout the Exsultet.","Les fidèles restent debout, cierges allumés, pendant tout l’Exsultet."),cmds:[pr_(0,"D","book")]},
   water:{la:"Benedictio fontis",t:T("The blessing of the font","La bénédiction des fonts"),you:"stand",shot:"font",dur:13000,who:T("After the prophecies and the first part of the Litany, the priest goes to the font: he divides the water with his hand, plunges the paschal candle into it three times, and pours in the holy oils.","Après les prophéties et la première partie des litanies, le prêtre se rend aux fonts : il divise l’eau de la main, y plonge trois fois le cierge pascal et y verse les saintes huiles."),
    text:()=>GN("Where there is no baptismal font, the water is blessed in the sanctuary; the Easter water is then used for the sprinkling.","Là où il n’y a pas de fonts baptismaux, l’eau est bénite dans le sanctuaire ; on s’en sert ensuite pour l’aspersion."),
    cmds:[pr_(0,"D","paschal"),fx_(0,"pcandle",false),...proc(200,["C","D","P"],[[-1.2,4.6],[-4.6,6.2],[-4.6,19.6],[-4.6,20.5]],600,-110,1.6),fx_(11000,"pour")]},
   prom:{la:"Renovatio promissionum",t:T("The renewal of baptismal promises","La rénovation des promesses du baptême"),you:"stand",shot:"wide",dur:12000,who:T("Back in the sanctuary, holding lighted candles, all renew the promises of their Baptism; then the priest sprinkles the people with the new Easter water.","Revenus au sanctuaire, cierges allumés, tous renouvellent les promesses de leur baptême ; puis le prêtre asperge le peuple de l’eau pascale."),
    text:()=>VR([["Abrenuntiatis satanæ?","Abrenuntiamus.",["Do you renounce Satan?","Renoncez-vous à Satan ?"],["We do renounce him.","Nous y renonçons."]],["Creditis in Deum…?","Credimus.",["Do you believe in God…?","Croyez-vous en Dieu… ?"],["We do believe.","Nous croyons."]]])+FT("People’s responses of the 1962 Vigil; working translations.","Réponses du peuple à la Vigile de 1962 ; traductions de travail."),
    cmds:[...proc(0,["C","D","P"],[[-4.6,6.2],[-1.2,4.6],[0,2.6]],600,180,1.6),fx_(3600,"pcandle",true),pr_(3600,"D",null),pr_(7600,"P","asp"),go_(7800,"P",[[0,4.4]],180),fx_(8600,"sprinkle"),pr_(10600,"P",null)]},
   gloria:{la:"Gloria in excelsis",t:T("Gloria: the bells ring","Gloria : les cloches sonnent"),you:"stand",shot:"altar",dur:9000,who:T("The altar is dressed and its candles lit. At the Gloria of the Mass all the bells ring, the organ returns, and the statues are unveiled: Alleluia.","On pare l’autel et on allume ses cierges. Au Gloria de la messe, toutes les cloches sonnent, l’orgue reprend et les statues sont dévoilées : Alléluia."),
    text:()=>GN("Easter has begun. The paschal candle will burn at every solemn Mass until the Ascension.","Pâques a commencé. Le cierge pascal brûlera à chaque messe solennelle jusqu’à l’Ascension."),cmds:[fx_(0,"strip",false),fx_(600,"altin"),[0,"kind","P","copeG"],fx_(4000,"veil",false),fx_(4000,"shake")]}}},
 cc:{world:"church",full:true,name:T("Corpus Christi","La Fête-Dieu"),actors:[["P",{kind:"cope",x:0,z:1.66,face:0}],["C",{kind:"server",x:-1.0,z:3.0,face:0,prop:"cross"}],["A1",{kind:"server",x:-1.6,z:2.3,face:0,prop:"torch"}],["A2",{kind:"server",x:1.6,z:2.3,face:0,prop:"torch"}],["T",{kind:"server",x:.42,z:2.62,face:0,prop:"thurible"}],...FAITH(8)],
  you:{x:-2.45,z:8.7,face:0,pose:"kneel"},order:["end","pange","proc","tantum","vr"],cams:{...CH},setup(){addCanopy()},tick:canopyTick,
  steps:{
   end:{la:"Benedicamus Domino",t:T("Mass ends for the procession","La messe s’achève pour la procession"),you:"kneel",shot:"altar",dur:8000,who:T("When the procession follows the Mass, Benedicamus Domino replaces Ite, missa est; the blessing and the Last Gospel are omitted. A second Host, consecrated at the Mass, is placed in the monstrance.","Quand la procession suit la messe, le Benedicamus Domino remplace l’Ite, missa est ; la bénédiction et le dernier Évangile sont omis. Une seconde hostie, consacrée à la messe, est placée dans l’ostensoir."),
    text:()=>RDR("The Eucharistic procession is an explicit following action. Benedicamus Domino replaces Ite; the final blessing and Last Gospel are omitted by the Mass reader.","La procession eucharistique suit expressément la messe. Le Benedicamus Domino remplace l’Ite ; la bénédiction finale et le dernier Évangile sont omis."),cmds:[go_(200,"P",[[0,1.1],BPx.Ptop],0),fx_(2600,"mon","altar"),fx_(3200,"glow",true)]},
   pange:{la:"Pange lingua",t:T("Pange lingua","Pange lingua"),you:"kneel",shot:"altar",dur:9000,who:T("The priest kneels and incenses the Blessed Sacrament, receives the humeral veil, takes the monstrance and turns: the choir begins Pange lingua.","Le prêtre s’agenouille et encense le Saint-Sacrement, reçoit le voile huméral, prend l’ostensoir et se retourne : le chœur entonne le Pange lingua."),
    text:()=>RDR("Begin Pange lingua when the monstrance is actually placed in the celebrant's hands; do not infer this from the calendar or a timer.","Commencez le Pange lingua quand l’ostensoir est réellement remis au célébrant ; ne le déduisez ni du calendrier ni d’une minuterie."),
    cmds:[po_(300,"P","kneel"),pr_(800,"T",null),pr_(800,"P","thurible"),fx_(1000,"smoke","P"),pr_(4000,"P",null),pr_(4000,"T","thurible"),fx_(4200,"smoke","T"),po_(4600,"P","stand"),fx_(5600,"mon","hid"),fx_(5600,"glow",false),pr_(5600,"P","mon"),fa_(6200,"P",180),go_(6800,"P",[[0,1.1]],180),fx_(7400,"canopy",true),fx_(7400,"faith","face","P")]},
   proc:{la:"Processio",t:T("The Eucharistic procession","La procession eucharistique"),you:"kneel",shot:"followP",dur:28000,who:T("Cross, candles, the faithful, the clergy, the thurifers, and the Blessed Sacrament under the canopy go out through the streets; here, round the church. Petals may be strewn before it.","La croix, les cierges, les fidèles, le clergé, les thuriféraires, puis le Saint-Sacrement sous le dais sortent dans les rues ; ici, autour de l’église. On peut semer des pétales devant lui."),
    text:()=>RDR("If participating, follow the procession and join the appointed Eucharistic hymns. Non-participants retain the local reverent posture.","Si vous participez, suivez la procession et chantez les hymnes eucharistiques. Les autres gardent une attitude recueillie."),
    cmds:[...proc(0,["C","A1","A2","T","P"],[[0,4.6],[0,19.6],[5.6,19.6],[5.6,6.2],[.2,5.6],[0,4.6],[0,1.1]],650,0,1.6),fx_(26400,"canopy",false),fx_(26400,"faith","face",0)]},
   tantum:{la:"Tantum ergo",t:T("Tantum ergo","Tantum ergo"),you:"bow",shot:"altar",dur:10000,who:T("The monstrance is placed again on the altar and incensed while Tantum ergo is sung; all bow at veneremur cernui.","On replace l’ostensoir sur l’autel et on l’encense pendant le Tantum ergo ; tous s’inclinent à veneremur cernui."),
    text:()=>RDR("Begin Tantum ergo when the Blessed Sacrament has actually been replaced on the altar.","Commencez le Tantum ergo quand le Saint-Sacrement a réellement été replacé sur l’autel.")+RP("benediction_tantum_ergo"),
    cmds:[go_(0,"P",[[0,.32]],0),pr_(1800,"P",null),fx_(1800,"mon","throne"),fx_(1800,"glow",true),go_(2400,"P",[[0,1.66]],0),po_(4400,"P","kneel"),fx_(4400,"faith","pose","kbow"),fx_(7000,"faith","pose","kneel")]},
   vr:{la:"Panem de cælo",t:T("Versicle, prayer and blessing","Verset, oraison et bénédiction"),you:"kneel",shot:"altar",dur:9000,silence:[3600,7600],who:T("The versicle and collect of the Blessed Sacrament, then the Eucharistic blessing in silence and the reposition.","Le verset et l’oraison du Saint-Sacrement, puis la bénédiction eucharistique en silence et la reposition."),
    text:()=>swVR(AO_CANON.benedictionPanemVersicleResponse),cmds:[po_(400,"P","stand"),go_(1400,"P",[[0,.32]],0),fx_(3000,"mon","hid"),pr_(3000,"P","mon"),fa_(3200,"P",180),[3600,"cls","P","bless",true],[7400,"cls","P","bless",false],fa_(7600,"P",0)]}}},
 rog:{world:"church",name:T("The Rogations","Les Rogations"),actors:[["P",{kind:"copeV",x:0,z:1.66,face:0}],["C",{kind:"server",x:-1.0,z:3.0,face:0,prop:"cross"}],["A1",{kind:"server",x:-1.6,z:2.3,face:0,prop:"torch"}],["A2",{kind:"server",x:1.6,z:2.3,face:0,prop:"torch"}],...FAITH(8,"stand")],
  you:{x:-2.45,z:8.7,face:0,pose:"stand"},order:["exs","lit","proc","suff","end"],cams:{...CH},
  steps:{
   exs:{la:"Exsurge, Domine",t:T("Exsurge, Domine","Exsurge, Domine"),you:"stand",shot:"wide",dur:6000,who:T("On St Mark’s day and the three days before the Ascension, the Church asks God’s blessing on the fields and protection from calamity. The antiphon Exsurge, Domine opens the rite.","À la Saint-Marc et aux trois jours avant l’Ascension, l’Église demande la bénédiction de Dieu sur les champs et sa protection contre les fléaux. L’antienne Exsurge, Domine ouvre le rite."),
    text:()=>RDR("Stand for Exsurge Domine. The Litany begins only after this antiphon.","Restez debout pour l’Exsurge Domine. Les litanies ne commencent qu’après cette antienne."),cmds:[]},
   lit:{la:"Litaniæ Sanctorum",t:T("The Litany begins","Les litanies commencent"),you:"kneel",shot:"wide",dur:7000,who:T("All kneel for the beginning of the Litany of the Saints.","Tous s’agenouillent pour le début des litanies des saints."),
    text:()=>RDR("Kneel for the beginning of the Litany. In the 1962 rite the petitions are not doubled.","Agenouillez-vous pour le début des litanies. Dans le rite de 1962, les invocations ne sont pas redoublées."),cmds:[fx_(300,"faith","pose","kneel"),po_(300,["P","C","A1","A2"],"kneel")]},
   proc:{la:"Processio",t:T("The procession","La procession"),you:"walk",shot:"followP",dur:24000,who:T("At Sancta Maria all rise and the procession sets out, the Litany continuing as it goes — traditionally through the fields.","À Sancta Maria tous se lèvent et la procession part, en continuant les litanies — traditionnellement à travers les champs."),
    text:()=>RDR("Rise at Sancta Maria. If you are participating, walk in procession while continuing the Litany; otherwise retain the local posture.","Levez-vous à Sancta Maria. Si vous participez, marchez en procession en poursuivant les litanies ; sinon, gardez l’attitude locale."),
    cmds:[fx_(0,"faith","pose","stand"),po_(0,["P","C","A1","A2"],"stand"),...proc(400,["C","A1","A2","P"],[[0,3.0],[0,4.6],[0,19.6],[-5.5,19.6],[-5.5,6.2],[-.2,5.8],[0,4.6],[0,2.6]],650,0,1.6),go_(3600,"YOU",[[-.6,8.7],[0,10],[0,19.4],[-5.3,19.4],[-5.3,6.6],[-2.4,8.7]],0,1.55)]},
   suff:{la:"Psalmus · preces",t:T("Psalm and suffrages","Psaume et suffrages"),you:"stand",shot:"wide",dur:7000,who:T("After the Litany, Psalm 69 and the suffrages are sung.","Après les litanies, on chante le psaume 69 et les suffrages."),
    text:()=>RDR("Join the responses according to the rite; posture follows the local processional arrangement.","Prenez part aux réponses selon le rite ; l’attitude suit la disposition locale de la procession."),cmds:[go_(200,"P",[[0,1.66]],0)]},
   end:{la:"Orationes",t:T("The concluding prayers","Les oraisons finales"),you:"stand",shot:"wide",dur:6000,who:T("The concluding prayers are sung; the Rogation Mass follows.","On chante les oraisons finales ; la messe des Rogations suit."),
    text:()=>RDR("Complete the appointed prayers before the Mass handoff.","Achevez les prières prévues avant la messe."),cmds:[]}}},
 req:{world:"church",name:T("The Absolution","L’Absoute"),actors:[["P",{kind:"copeK",x:0,z:4.3,face:180}],["C",{kind:"server",x:0,z:8.0,face:0,prop:"cross"}],["A1",{kind:"server",x:-.5,z:8.1,face:0,prop:"torch"}],["A2",{kind:"server",x:.5,z:8.1,face:0,prop:"torch"}],["T",{kind:"server",x:.8,z:4.6,face:180,prop:"thurible"}],["M",{kind:"server",x:-.8,z:4.6,face:180}],...FAITH(8,"stand")],
  you:{x:-2.45,z:8.7,face:0,pose:"stand"},order:["intres","libera","circ","rest"],altarLit:true,
  cams:{...CH,cata:{p1:{T:[0,.8,6.4],yaw:-36,el:30,dist:16},p2:{T:[0,1.1,6.4],P:420},p3:{T:[0,0,6.4],k:60}}},
  setup(){for(const [x,z] of [[-.85,5.8],[.85,5.8],[-.85,6.5],[.85,6.5],[-.85,7.2],[.85,7.2]])bbAdd({x,h:0,z,w:.16,ht:1.6,html:candleSVG(62,24,true)});bbAdd({x:0,h:.85,z:6.5,w:.7,ht:.25,html:`<svg viewBox="-20 -6 40 6" width="100%" height="100%"><path d="M-1,-6 h2 v6 h-2Z M-10,-4 h20 v1.4 h-20Z" fill="#f3eee3"/></svg>`})},
  steps:{
   intres:{la:"Non intres in iudicium",t:T("Non intres in iudicium","Non intres in iudicium"),you:"stand",shot:"cata",dur:8000,who:T("After the Requiem Mass, the priest in black cope stands at the foot of the catafalque, the cross at its head between candles. With the body present he says Non intres.","Après la messe de Requiem, le prêtre en chape noire se tient au pied du catafalque, la croix à sa tête entre les cierges. En présence du corps, il dit Non intres."),
    text:()=>RDR("With the body present, the celebrant says Non intres before the choir begins Libera me. This prayer is omitted if the body is absent.","En présence du corps, le célébrant dit Non intres avant que le chœur entonne le Libera me. Cette oraison est omise si le corps est absent."),cmds:[pr_(800,"P","book")]},
   libera:{la:"Libera me, Domine",t:T("Libera me","Libera me"),you:"stand",shot:"cata",dur:9000,who:T("The choir sings the responsory Libera me, Domine, de morte æterna. Toward its end, incense is prepared.","Le chœur chante le répons Libera me, Domine, de morte æterna. Vers la fin, on prépare l’encens."),
    text:()=>RDR("The choir chants Libera me. Toward the end of the responsory, incense is prepared for the Absolution; the reader does not infer its actual timing.","Le chœur chante le Libera me. Vers la fin du répons, on prépare l’encens pour l’absoute ; le lecteur n’en fixe pas le moment exact."),cmds:[pr_(0,"P",null),pr_(6600,"P","absolve"),pr_(7400,"P",null)]},
   circ:{la:"Aspersio · incensatio",t:T("Holy water and incense","L’eau bénite et l’encens"),you:"stand",shot:"cata",dur:18000,who:T("Kyrie eleison and the Our Father in silence: the priest goes round the catafalque twice, first sprinkling it with holy water, then incensing it.","Kyrie eleison et le Pater en silence : le prêtre fait deux fois le tour du catafalque, d’abord en l’aspergeant d’eau bénite, puis en l’encensant."),
    text:()=>RP("foundations_our_father",T("Pater noster · in silence","Pater noster · en silence")),
    cmds:[pr_(400,"P","asp"),go_(600,"P",[[.9,5.2],[1.0,7.6],[0,7.75],[-1.0,7.6],[-.9,5.2],[0,4.3]],180,.9),fx_(1400,"sprinkle"),pr_(8800,"P",null),pr_(8800,"T",null),pr_(8800,"P","thurible"),fx_(9000,"smoke","P"),go_(9200,"P",[[.9,5.2],[1.0,7.6],[0,7.75],[-1.0,7.6],[-.9,5.2],[0,4.3]],180,.9),pr_(17200,"P",null),pr_(17200,"T","thurible"),fx_(17400,"smoke",null)]},
   rest:{la:"Requiem æternam",t:T("Requiem æternam","Requiem æternam"),you:"stand",shot:"cata",dur:8000,who:T("The priest sings the versicles and the collect for the departed; the absolution ends with Requiem æternam and Requiescat in pace.","Le prêtre chante les versets et l’oraison pour le défunt ; l’absoute s’achève par Requiem æternam et Requiescat in pace."),
    text:()=>RP("foundations_eternal_rest")+RP("dead_de_profundis",T("De profundis · where it is said","De profundis · là où on le dit")),cmds:[pr_(400,"P","book")]}}}});
/* rites in the review panel */
{const _sd2=side;side=function(){_sd2();const r=$("#ritec");if(!r)return;[["fh","Forty Hours"],["vis","Visit"],["ves","Vespers"],["cpl","Compline"],["ten","Tenebrae"],["cand","Candlemas"],["ash","Ash Wednesday"],["palm","Palm Sunday"],["hth","Holy Thursday"],["gf","Good Friday"],["ev","Easter Vigil"],["cc","Corpus Christi"],["rog","Rogations"],["req","Absolution"]].forEach(([k,n])=>{if(!r.querySelector(`[data-rite="${k}"]`))r.insertAdjacentHTML("beforeend",`<button data-rite="${k}" class="${S.rite===k?"on":""}">${n}</button>`)})};}

if(!S.pane)S.pane=S.peek?"peek":"normal";if(S.rite==="ben"&&S.p==="4")S.p="3";aoBindGlobalGestures();side();aoApplyPane();mount();

