/* Walkable church and the Ivory Book (Pray root).
   Extracted unchanged from prayers.html by tools/split_modules.py (classic script; shares top-level bindings with its data file). */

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

function flame(x,y,s=1){return `<g class="fl" style="transform-origin:${x}px ${y+3}px">${E(x,y-2*s,9*s,9*s,"url(#fgGlow)")}${P(`M${x},${y-6*s} C${x+2.4*s},${y-2.5*s} ${x+2.2*s},${y+1.2*s} ${x},${y+1.6*s} C${x-2.2*s},${y+1.2*s} ${x-2.4*s},${y-2.5*s} ${x},${y-6*s}Z`,"url(#fgFlame)")}${E(x,y-.4*s,.8*s,1.5*s,"#fffbe8")}</g>`}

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

function candleSVG(stick,candle,lit){return `<svg viewBox="-10 ${-(stick+candle)-14} 20 ${stick+candle+14}" width="100%" height="100%" overflow="visible">
 <path d="M-5,0 Q-6,-2 -3,-4 L-1.5,${-stick*.35} Q-3,${-stick*.4} -1.4,${-stick*.45} L-1,${-stick+1} L-3.6,${-stick} L3.6,${-stick} L1,${-stick+1} L1.4,${-stick*.45} Q3,${-stick*.4} 1.5,${-stick*.35} L3,-4 Q6,-2 5,0Z" fill="url(#fgGold)"/>
 <rect x="-1.5" y="${-(stick+candle)}" width="3" height="${candle}" fill="#f7f1e2"/>${lit?flame(0,-(stick+candle)-2.4,.9):""}</svg>`}

function lampSVG(){return `<svg viewBox="-12 -250 24 252" width="100%" height="100%" overflow="visible"><path d="M0,-250 V-26" stroke="#8a6d36" stroke-width=".8"/><path d="M-6,-26 L6,-26 L8,-14 Q0,-6 -8,-14Z" fill="url(#fgGold)"/><ellipse cx="0" cy="-17" rx="4.5" ry="6" fill="#c0302b" opacity=".9"/>${E(0,-18,14,14,"rgba(255,90,60,.18)")}${E(0,-19,1.6,2.6,"#ffe6b0")}</svg>`}

function glowSVG(c="255,214,140",a=.55){return `<div style="width:100%;height:100%;border-radius:50%;background:radial-gradient(closest-side,rgba(${c},${a}),rgba(${c},${a*.35}) 45%,rgba(${c},0))"></div>`}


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

/* =====================================================================
   THE CHURCH OF PRAYER · built on the CSS-3D engine of the Benediction /
   Way of the Cross prototype. Metres: x across (− north/Gospel side,
   + south/Epistle side), h up, z along the axis (altar ≈ 0, nave → +z).
   ===================================================================== */
function buildChurch(){OUT=[];LIGHT=[0,3.4,4];const H=9.5,HS=8.2,NZ=22;
 // floors
 floor(-6.5,6.5,4.98,NZ,0,"nave");floor(-.62,.62,4.98,NZ-.6,.004,"runner");
 box(-4.5,4.5,0,.15,-1.6,4.98,{t:"sfloor",f:"riser",l:"riser",r:"riser",b:"riser"},{skip:"b"});
 box(-3,3,.15,.3,-1,1.54,{t:"step",f:"riser",l:"riser",r:"riser"},{skip:"b"});
 box(-2.8,2.8,.3,.45,-1,1.22,{t:"step",f:"riser",l:"riser",r:"riser"},{skip:"b"});
 box(-2.6,2.6,.45,.6,-1,.9,{t:"step",f:"riser",l:"riser",r:"riser"},{skip:"b"});
 floor(-1.7,1.7,-.05,.9,.603,"carpet");floor(-1.7,1.7,.9,1.22,.453,"carpet");floor(-1.7,1.7,1.22,1.54,.303,"carpet");
 // high altar, frontal in the colour of the day, gradine, tabernacle
 box(-1.5,1.5,.6,1.6,-.9,-.05,{t:"linen",f:"frontalLC",l:"marble",r:"marble",b:"marble"});
 face([-1.52,1.605,-.03],[3.04,0,0],[0,-.12,0],"frontlet");
 box(-1.5,1.5,1.6,1.76,-.9,-.62,{t:"gradine",f:"gradineF",l:"gradineF",r:"gradineF"},{skip:"b"});
 box(-.36,.36,1.76,2.28,-.9,-.42,{t:"gold",f:"tabveil",l:"gold",r:"gold"},{skip:"b"});
 // reredos, pediment
 wallE(-1.0,-2.45,2.45,.6,6.4,"reredos");
 face([-2.6,7.2,-.99],[5.2,0,0],[0,-.85,0],"pediment");
 box(-2.55,2.55,6.35,6.5,-1.08,-.94,{t:"marble",f:"cornice",l:"cornice",r:"cornice"},{skip:"b"});
 // choir stalls (Divine Office)
 for(const [a,b] of [[-4.45,-3.35],[3.35,4.45]]){box(a,b,.15,.62,1.4,4.4,{t:"pewseat",f:"pewback",l:"pewend",r:"pewend",b:"pewback"});
   const back=a<0?a:b-.12;box(back,back+.12,.62,1.7,1.4,4.4,{t:"pewtop",f:"pewback",l:"pewend",r:"pewend",b:"pewback"});}
 // communion rail
 for(const [a,b] of [[-4.5,-.62],[.62,4.5]]){box(a,b,.15,.22,4.68,4.98,{t:"marble",f:"marbleS",l:"marbleS",r:"marbleS"},{skip:"b"});
  face([a,.9,4.93],[b-a,0,0],[0,-.68,0],"balusters");face([b,.9,4.73],[a-b,0,0],[0,-.68,0],"balusters");
  box(a,b,.9,.99,4.66,4.99,{t:"railtop",f:"marbleS",l:"marbleS",r:"marbleS",b:"marbleS"});}
 // walls (one inward plane each, so the near ones vanish: a cut-away)
 wallN(-4.5,-1.6,4.98,.15,HS,"swall");wallS(4.5,-1.6,4.98,.15,HS,"swall");wallE(-1.6,-4.5,4.5,.15,HS,"ewall");
 wallN(-6.5,4.98,NZ,0,H,"nwall");wallS(6.5,4.98,NZ,0,H,"nwall");wallW(NZ,-6.5,6.5,0,H,"wwall");
 wallE(4.98,-6.5,-4.5,0,H,"arch");wallE(4.98,4.5,6.5,0,H,"arch");wallE(4.98,-4.5,4.5,6.6,H,"archtop");
 // windows
 for(const z of [12.9,19.6]){face([-6.49,8.6,z+.6],[0,0,-1.2],[0,-3.2,0],"window",{nolight:true});face([6.49,8.6,z-.6],[0,0,1.2],[0,-3.2,0],"window",{nolight:true})}
 face([-4.49,7.6,.9],[0,0,-1.1],[0,-2.8,0],"window",{nolight:true});face([4.49,7.6,-.2],[0,0,1.1],[0,-2.8,0],"window",{nolight:true});
 // side altars
 for(const x0 of [-6.25,4.75]){box(x0,x0+1.5,0,1.0,5.0,5.62,{t:"linen",f:"frontalLC",l:"marble",r:"marble"},{skip:"b"});box(x0+.1,x0+1.4,1.0,1.12,5.0,5.2,{t:"gradine",f:"gradineF",l:"gradineF",r:"gradineF"},{skip:"b"});}
 // votive stand (novenas)
 box(-6.4,-5.75,0,.82,8.7,10.5,{t:"votive",f:"iron",l:"iron",r:"iron"},{skip:"l"});
 // St Joseph's chapel: a small altar under its picture
 box(-6.45,-5.55,0,1.0,15.6,17.0,{t:"linen",f:"frontalLC",l:"marble",r:"marble"},{skip:"l"});box(-6.45,-6.2,1.0,1.12,15.7,16.9,{t:"gradine",f:"gradineF",l:"gradineF",r:"gradineF"},{skip:"l"});
 // confessional
 box(5.3,6.5,0,2.75,8.5,10.7,{t:"conftop",f:"confess",l:"confside",r:"confside"},{skip:"r"});
 // organ loft over the west door: gallery, balustrade, pipes
 box(-6.5,6.5,3.5,3.7,20.2,22,{t:"wood",f:"wood",l:"wood",r:"wood",b:"wood"},{skip:"t"});
 face([-6.5,4.5,20.2],[13,0,0],[0,-.8,0],"gallery");
 face([-3.7,8.0,21.97],[2.4,0,0],[0,-3.4,0],"pipes",{nolight:true});face([1.3,8.0,21.97],[2.4,0,0],[0,-3.4,0],"pipes",{nolight:true});
 for(const x of [-5.6,5.6])box(x-.15,x+.15,0,3.5,20.25,20.55,"marble");
 // west door
 face([1.1,3.2,21.98],[-2.2,0,0],[0,-3.2,0],"wdoor",{nolight:true,cls:"door",id:"dh-door"});
 // pews
 for(let i=0;i<10;i++){const zc=7.3+i*1.15;for(const [a,b] of [[-4.6,-.95],[.95,4.6]]){
  box(a,b,0,.44,zc-.21,zc+.2,{t:"pewseat",f:"pew",l:"pewend",r:"pewend",b:"pew"});
  box(a,b,.44,.96,zc+.14,zc+.21,{t:"pewtop",f:"pewback",b:"pew",l:"pewend",r:"pewend"});}}
 // the ten pictures
 extraBuild();Object.keys(LOC).forEach(hangLoc);
 return OUT.join("")}


/* =====================================================================
   AD ORIENTEM · PRAY
   One module, two ways in: the Prayer Book (an illustrated missal-like
   book with a thumb index) and the Church (walk it; each place opens its
   chapter). BOOK, REG, LOC come from the build.
   ===================================================================== */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const Q=Object.assign(Object.fromEntries(new URLSearchParams(location.search)),(window.AO&&AO.params)||{});
let LG=Q.lang==='fr'?'fr':'en';
const T=(a)=>Array.isArray(a)?(LG==='fr'?(a[1]||a[0]):a[0]):a;
const W={
 pray:['Pray','Prier'],book:['Prayer Book','Livre de prières'],church:['Church','Église'],theChurch:['The Church','L’église'],lect:['The lectern','Le lutrin'],home:['Home','Accueil'],open:['Open','Ouvrir'],visitV:['Visit','Y aller'],inChapel:['In this chapel','Dans cette chapelle'],wholeBook:['The whole Prayer Book','Tout le livre de prières'],wholeBookD:['Tabula · nine chapters','Table · neuf chapitres'],exitD:['Leave the church','Quitter l’église'],
 tabula:['Tabula','Table'],liber:['Liber precum','Liber precum'],bookT:['The Prayer Book','Le Livre de prières'],
 bookIntro:['Nine chapters, from the prayers learnt as a child to the prayers for the dying. Each opens with a painting; older wordings of a prayer are kept with the prayer, and the guided devotions are marked as such.','Neuf chapitres, des prières apprises enfant aux prières pour les mourants. Chacun s’ouvre sur une peinture ; les formes anciennes d’une prière restent avec elle, et les dévotions guidées sont signalées comme telles.'],
 caput:['Chapter','Chapitre'],items:['prayers','prières'],item1:['prayer','prière'],
 opens:['Opens','Ouvre'],guided:['Guided','Guidé'],litany:['Litany','Litanies'],hymn:['Hymn','Hymne'],psalm:['Psalm','Psaume'],novena:['Novena','Neuvaine'],
 weekly:['Weekly','Hebdomadaire'],stages:['7 stages','7 étapes'],forms:['forms','formes'],see:['See','Voir'],
 prepT:['The Hours of the Divine Office','Les Heures de l’Office divin'],prepP:['The Office of the day will open here, hour by hour. These hours are not yet available in the app.','L’Office du jour s’ouvrira ici, heure par heure. Ces heures ne sont pas encore disponibles dans l’application.'],
 prev:['Previous','Précédent'],soon:['Not yet available','Pas encore disponible'],next:['Next','Suivant'],
 latin:['Latine','Latine'],vern:['English','Français'],tap:['Tap the text to read it in ','Touchez le texte pour le lire en '],tapLa:['Latin','latin'],tapVe:['English','français'],
 noFr:['',"Pas de texte français vérifié pour cette prière : le texte anglais est donné."],noVern:['English text not available; the Latin is given.','Texte vernaculaire non disponible : le latin est donné.'],
 otherForms:['Other forms of this prayer','Autres formes de cette prière'],otherFormsP:['Older and alternative wordings are kept with the prayer, not listed as separate prayers.','Les formulations anciennes ou alternatives restent avec la prière, sans être comptées comme des prières distinctes.'],
 src:['Source','Source'],
 readerT:['Guided reader','Parcours guidé'],readerP:['In preparation: this guided reader is not built yet. Its prayers are in this section of the book.','En préparation : ce parcours guidé n’est pas encore construit. Ses prières se trouvent dans cette section du livre.'],
 novP:['Nine days, each with its prayer. In the app the novena keeps your place day by day; the daily texts are not part of this prototype.','Neuf jours, chacun avec sa prière. Dans l’application, la neuvaine garde votre place jour après jour ; les textes quotidiens ne sont pas inclus dans ce prototype.'],
 openMod:['Open','Ouvrir'],stageOf:['Stage','Étape'],sundays:['Prayed on the seven Sundays before 19 March: see the Seven Sundays of St Joseph.','Priée les sept dimanches avant le 19 mars : voir les sept dimanches de saint Joseph.'],
 backChurch:['Back to the church','Retour à l’église'],
 thisMonth:['This month','Ce mois-ci'],
 places:['Places','Lieux'],ptg:['Pray together','Prier ensemble'],ptgP:['With your chapel, for a common intention','Avec votre chapelle, pour une intention commune'],placesP:['Tap a place to open it at once, or Visit to walk there.','Touchez un lieu pour l’ouvrir aussitôt, ou « Y aller » pour vous y rendre.'],enter:['Enter','Entrer'],walk:['Walk','Marcher'],
 hintT:['Walk the church','Parcourez l’église'],hint:['Drag to look, walk with the pad. Each altar opens its prayers; the lectern holds the whole book; the west door leads Home.','Faites glisser pour regarder, marchez avec la manette. Chaque autel ouvre ses prières ; le lutrin porte tout le livre ; le portail ramène à l’accueil.'],
 tabulaFull:['Tabula · the whole book','Table · tout le livre'],
};
const t=k=>T(W[k]);
const ROMAN=['I','II','III','IV','V','VI','VII','VIII','IX'];
const ic=(n,cls='')=>n?`<i class="ic ${cls}" style="--i:url(assets/icons/${n}.png)"></i>`:'';
const esc=s=>String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
/* index of every item, with its chapter and section */
const IX={};BOOK.forEach((c,ci)=>c.secs.forEach((s,si)=>s.items.forEach((it,ii)=>{if(!IX[it.id]||!it.xref)IX[it.id]={it,ci,si,ii};(it.stages||[]).forEach((g,gi)=>IX[g.id]={it:g,ci,si,ii,parent:it.id,gi})})));
const MONTH=[[['The Holy Name of Jesus','Le saint Nom de Jésus'],'item:holy_name_litany','prayer'],[['The Holy Family','La Sainte Famille'],'item:occasional_holy_family_lasance_1910_en','lily'],[['St Joseph','Saint Joseph'],'sec:5:0','lily'],
 [['The Holy Ghost','Le Saint-Esprit'],'sec:2:1','dove'],[['Our Blessed Lady','La Sainte Vierge'],'ch:3','immaculate-heart'],[['The Sacred Heart','Le Sacré-Cœur'],'sec:2:2','sacred-heart'],
 [['The Precious Blood','Le Précieux Sang'],'item:pray.precious_blood','calvary'],[['The Immaculate Heart','Le Cœur Immaculé'],'item:marian_consecration_immaculate_heart','immaculate-heart'],[['The Seven Sorrows','Les Sept Douleurs'],'item:novena:seven_sorrows','immaculate-heart'],
 [['The Holy Rosary','Le Saint Rosaire'],'item:pray.rosary','rosary'],[['The Holy Souls','Les âmes du Purgatoire'],'sec:8:2','cross-candles'],[['The Immaculate Conception','L’Immaculée Conception'],'item:novena:immaculate_conception','immaculate-heart']];
const LCN={w:'white',g:'green',v:'violet',r:'red',pv:'rose',b:'black'};

/* ---------- state (kept across Book ⇄ Church and across reloads of the module) ---------- */
let S={view:'church',stack:[{pg:'tab'}],tl:'v',from:null,pose:null,seen:0,gal:null};
try{const o=JSON.parse(sessionStorage.getItem('ao-pray')||'null');if(o&&o.stack&&o.stack.length)S=Object.assign(S,o)}catch(e){}
function save(){try{sessionStorage.setItem('ao-pray',JSON.stringify({view:S.view,stack:S.stack,tl:S.tl,from:S.from,gal:S.gal,pose:PL?{x:PL.x,z:PL.z,yaw:PL.yaw,el:PL.el}:S.pose,seen:S.seen}))}catch(e){}}
function applyLC(c){if(!c)return;document.documentElement.dataset.lc=c}
applyLC(Q.lc||'r');document.documentElement.lang=LG;

/* ---------- header ---------- */
function renderHead(){let h;
 if(S.view==='church')h=`<div class="r1"><h1>${t('pray')}</h1></div>`;
 else{const H=S.view==='gallery'&&S.gal?LOC[S.gal.key]:null;const top=t('theChurch');const ttl=H?T(H.place):t('lect');
  h=`<div class="r1 sub"><button class="bk" data-a="back" aria-label="${t('backChurch')}">‹</button><div class="mid"><small>${esc(top).toUpperCase()}</small><b>${esc(ttl)}</b></div><span class="bk ghost"></span></div>`}
 $('#hd').innerHTML=h}
function setView(v){S.view=v;renderHead();$('#book').classList.toggle('on',v==='book');$('#gal').classList.toggle('on',v==='gallery');$('#church').classList.toggle('on',true);$('#church').classList.toggle('under',v!=='church');
 if(v==='church')churchShow();else churchHide();save()}
function goHome(){if(window.AO&&AO.embedded)AO.go('today',{cmd:'home'});else toast(t('home'))}
function openLectern(){S.stack=[{pg:'tab'}];setView('book');renderPage('fade')}
function goBack(){if($('#sheet').classList.contains('on')){$('#sheet').classList.remove('on');return}
 if(S.view==='gallery'){if(S.gal&&S.gal.id){S.gal.id=null;renderGallery('b')}else setView('church');return}
 if(S.view==='book'){if(!pop())setView('church');return}goHome()}
/* =====================================================================
   THE BOOK
   ===================================================================== */
function plate(key,size='mid',cap=true){const r=REG[key]||(self.AO_SLOT_PLATES&&AO_SLOT_PLATES[key]);if(!r)return'';
 return `<figure class="plate ${size}"><span class="fr"><span><img src="${r[0]}" width="${r[3]}" height="${r[4]}" alt="${esc(r[2])}" loading="lazy"></span></span>${cap?`<figcaption><b>${esc(r[1])}</b> · ${esc(r[2])}</figcaption>`:''}</figure>`}
function meta(it){
 if(it.mod)return `<span class="m go">${ic(it.ic)}${t('opens')} ›</span>`;
 if(it.xref)return `<span class="m go">${t('see')} ${ROMAN[IX[it.id].ci]} ›</span>`;
 const k=it.k;let lab='';
 if(k==='litany')lab=t('litany');else if(k==='hymn')lab=t('hymn');else if(k==='scripture')lab=t('psalm');else if(k==='novena')lab=t('novena');
 else if(k==='journey'||k==='devotion'||(!it.tx&&k==='prayer'))lab=t('guided');else if(k==='programme')lab=t('stages');else if(k==='linked')lab=t('weekly');
 const f=it.forms?`<b>+${it.forms.length} ${t('forms')}</b>`:'';
 return `<span class="m">${it.ic?ic(it.ic):''}${[lab,f].filter(Boolean).join(' · ')}</span>`}
function row(it,ci,si){return `<li><button class="row" data-a="${it.mod?'mod':'item'}" data-v="${it.id}"${it.xref?' data-x="1"':''}><span><span class="t">${esc(T(it.t))}</span>${it.d?`<span class="d">${esc(T(it.d))}</span>`:''}</span>${meta(it)}</button></li>`}
function count(c){return c.secs.reduce((a,s)=>a+s.items.length,0)}

function pgTabula(){const d=new Date((Q.date||'2026-11-12')+'T12:00:00');const m=MONTH[d.getMonth()];
 return `<div class="ribbon"></div>${plate(FRONT,'big')}
 <div class="c" style="margin-top:18px"><div class="eyb">${t('liber')}</div><h2 class="ttl">${t('bookT')}</h2></div>
 <p class="intro">${t('bookIntro')}</p>
 <button class="month" data-a="open" data-v="${m[1]}">${ic(m[2])}<span><small>${t('thisMonth')}</small>${T(m[0])}</span><em>›</em></button>
 <button class="month" data-a="community">${ic('prayer')}<span><small>${t('ptgP')}</small>${t('ptg')}</span><em>›</em></button>
 <div class="orn"><b>${t('tabula').toUpperCase()}</b></div>
 <ul class="toc">${BOOK.map((c,ci)=>`<li><button class="ch" data-a="ch" data-v="${ci}">${ic(c.icon)}<span><small>${t('caput').toUpperCase()} ${c.n}</small><span>${esc(T(c.t))}</span></span><em>${count(c)}</em></button>
  <ul>${c.secs.map((s,si)=>`<li><button data-a="sec" data-v="${ci}:${si}">${esc(T(s.t))}<i>${s.items.length}</i></button></li>`).join('')}</ul></li>`).join('')}</ul>
 <div class="finis">✠</div>`}

function pgChapter(ci){const c=BOOK[ci];const fromC=S.from&&LOC[S.from]&&LOC[S.from].ch===ci;
 return `<div class="ribbon"></div>
 ${plate(c.art,'big')}
 <div class="chap-h"><div class="num eyb">${ic(c.icon)}${t('caput')} ${c.n}</div><h2 class="ttl">${esc(T(c.t))}</h2></div>
 <p class="intro">${esc(T(c.intro))}</p>
 ${c.secs.map((s,si)=>`<section class="sec" id="s${si}"><div class="orn"><s>❦</s></div>
  <div class="sec-h">${s.art&&s.art!==c.art?plate(s.art,'sm',true):''}<h3>${esc(T(s.t))}</h3><small>${s.items.length} ${s.items.length>1?t('items'):t('item1')}</small></div>
  <ul class="items">${s.items.map(it=>row(it,ci,si)).join('')}</ul>
  ${c.prep&&si===c.secs.length-1?`<div class="prep" aria-disabled="true"><h4>${t('prepT').toUpperCase()}<span class="soon">${t('soon').toUpperCase()}</span></h4><p>${t('prepP')}</p><ul>${c.prep.map(h=>`<li>${esc(T(h))}</li>`).join('')}</ul></div>`:''}
 </section>`).join('')}
 <div class="pnav">${ci>0?`<button data-a="ch" data-v="${ci-1}"><small>‹ ${BOOK[ci-1].n}</small>${esc(T(BOOK[ci-1].t))}</button>`:`<button data-a="tab"><small>‹ ✠</small>${t('tabula')}</button>`}${ci<BOOK.length-1?`<button data-a="ch" data-v="${ci+1}"><small>${BOOK[ci+1].n} ›</small>${esc(T(BOOK[ci+1].t))}</button>`:'<span></span>'}</div>
 <div class="finis">✠</div>`}

/* text: lines, versicles, verse numbers, separators */
function fmt(s){if(!s)return'';const out=[];const paras=s.replace(/\r/g,'').split(/\n{2,}/);
 const lineFmt=l=>{l=esc(l.trim());
  l=l.replace(/^(?:℣|V)\.\s*/,'<span class="v">℣.</span> ').replace(/^(?:℟|R)\.\s*/,'<span class="v">℟.</span> ').replace(/^℣\s+/,'<span class="v">℣</span> ').replace(/^℟\s+/,'<span class="v">℟</span> ');
  l=l.replace(/^(\d{1,3})\s+(?=\S)/,'<span class="vn">$1</span>');
  l=l.replace(/\((ter|three times|trois fois|bis|thrice)\)/gi,'<span class="rb">($1)</span>');
  l=l.replace(/\s—\s(.+)$/,' — <span class="resp">$1</span>');return l};
 paras.forEach(p=>{if(/^-{3,}$/.test(p.trim())){out.push('<hr>');return}
  const ls=p.split('\n').filter(x=>x.trim()!=='');
  ls.forEach(x=>{if(/^-{3,}$/.test(x.trim()))out.push('<hr>')});
  const lines=ls.filter(x=>!/^-{3,}$/.test(x.trim()));if(!lines.length)return;
  if(lines.length===1)out.push(`<p>${lineFmt(lines[0])}</p>`);else{lines.forEach(x=>out.push(`<p class="l">${lineFmt(x)}</p>`));out.push('<p class="gap"></p>')}});
 return out.join('')}
function vernOf(tx){if(LG==='fr')return tx.fr?{s:tx.fr}:tx.en?{s:tx.en,warn:'noFr'}:null;return tx.en?{s:tx.en}:tx.fr?{s:tx.fr}:null}
function ttl2(s){const i=s.indexOf(' · ');return i<0?esc(s):`${esc(s.slice(0,i))}<span class="la-t" style="display:block;margin-top:6px">${esc(s.slice(i+3))}</span>`}
function crumb(ci){return `<button class="crumb" data-a="up">${BOOK[ci].n} · ${esc(T(BOOK[ci].t))}</button>`}
function pgItem(id,gi){const x=IX[id];if(!x)return pgTabula();const it=x.it,c=BOOK[x.ci],s=c.secs[x.si];
 if(it.stages)return pgProgramme(id,gi);
 const art=(self.AO_SLOT_PLATES&&AO_SLOT_PLATES[it.id]?it.id:null)||(self.AO_ITEM_ART&&AO_ITEM_ART[it.id])||s.art||c.art;let h=`<div class="ribbon"></div>${crumb(x.ci)}${plate(art,'mid')}<div class="pr-head"><div class="eyb">${esc(T(s.t))}</div><h2 class="ttl s">${ttl2(T(it.t))}</h2></div>`;
 if(it.g)h+=`<div class="gest">${ic(it.g[0])}<span>${esc(LG==='fr'?it.g[2]:it.g[1])}</span></div>`;
 if(it.tx){const v=vernOf(it.tx),la=it.tx.la;const both=!!(v&&la);
  const showLa=(S.tl==='l'&&la)||!v;
  if(both)h+=`<div class="lang"><button class="${showLa?'on':''}" data-a="tl" data-v="l">${t('latin').toUpperCase()}</button><button class="${!showLa?'on':''}" data-a="tl" data-v="v">${(LG==='fr'?'Français':'English').toUpperCase()}</button></div>`;
  if(!showLa&&v&&v.warn)h+=`<p class="nofr">${W[v.warn][1]}</p>`;
  if(!v&&la)h+=`<p class="nofr">${t('noVern')}</p>`;
  h+=`<div class="tx${showLa?' lat':''}" ${both?'data-a="swap"':''} lang="${showLa?'la':(v&&v.warn?'en':LG)}">${fmt(showLa?la:v.s)}</div>`;
  if(both)h+=`<div class="hint">${t('tap')}${showLa?t('tapVe'):t('tapLa')}</div>`;
  if(it.note)h+=`<p class="note">${esc(T(it.note))}</p>`;
  if(it.forms)h+=`<div class="forms"><div class="orn"><b>${t('otherForms').toUpperCase()}</b></div><p>${t('otherFormsP')}</p><ul class="items">${it.forms.map(f=>`<li><div class="row"><span class="t">${esc(T(f.t))}</span><span class="m">${esc(f.l)}</span></div></li>`).join('')}</ul></div>`;
  if(it.tx.src)h+=`<div class="src">${t('src')} · ${esc(it.tx.src)}</div>`;
 }else{
  if(it.d)h+=`<p class="lede">${esc(T(it.d))}</p>`;
  if(it.mod)h+=`<button class="open-mod" data-a="mod" data-v="${it.id}">${ic(it.ic)}${t('openMod')} ›</button>`;
  else if(it.k==='novena'&&window.AO_NOVENA&&AO_NOVENA.has(it.id))h+=AO_NOVENA.render(it.id,LG);
  else if(window.AO_JOURNEY&&AO_JOURNEY.has(it.id))h+=AO_JOURNEY.render(it.id,LG);
  else h+=`<div class="reader"><h4>${ic(it.ic||(it.k==='novena'?'candles':'book'))}${it.k==='novena'?t('novena').toUpperCase():t('readerT').toUpperCase()}</h4><p>${it.k==='novena'?t('novP'):t('readerP')}</p></div>`;
  if(it.note)h+=`<p class="note">${esc(T(it.note))}</p>`;
  if(it.id==='st_joseph_seven_sundays')h+=`<button class="row" data-a="item" data-v="pray.st_joseph_seven_sorrows" style="margin-top:14px"><span class="t">${esc(T(IX['pray.st_joseph_seven_sorrows'].it.t))}</span><span class="m go">${t('stages')} ›</span></button>`;
 }
 const sib=s.items,i=x.ii;const pv=sib[i-1],nx=sib[i+1];
 h+=`<div class="pnav">${pv?`<button data-a="${pv.mod?'mod':'item'}" data-v="${pv.id}"><small>‹ ${t('prev')}</small>${esc(T(pv.t))}</button>`:'<span></span>'}${nx?`<button data-a="${nx.mod?'mod':'item'}" data-v="${nx.id}"><small>${t('next')} ›</small>${esc(T(nx.t))}</button>`:'<span></span>'}</div><div class="finis">✠</div>`;
 return h}
function pgProgramme(id,gi0){const x=IX[id],it=x.it,c=BOOK[x.ci],s=c.secs[x.si];const top=S.stack[S.stack.length-1];const gi=gi0!=null?gi0:(top.gi||0);const g=it.stages[gi];
 const v=g.tx?vernOf(g.tx):null;
 return `<div class="ribbon"></div>${crumb(x.ci)}${plate(s.art||c.art,'mid')}<div class="pr-head"><div class="eyb">${esc(T(s.t))}</div><h2 class="ttl s">${ttl2(T(it.t))}</h2></div>
 ${it.d?`<p class="note">${esc(T(it.d))}</p>`:''}
 <div class="stg">${it.stages.map((g,k)=>`<button class="${k===gi?'on':''}" data-a="stage" data-v="${k}">${ROMAN[k]}</button>`).join('')}</div>
 <div class="stg-t"><div class="eyb mu">${t('stageOf')} ${ROMAN[gi]}</div><h3>${esc(T(g.t))}</h3></div>
 ${v&&v.warn?`<p class="nofr">${W[v.warn][1]}</p>`:''}<div class="tx" lang="${v&&v.warn?'en':LG}">${v?fmt(v.s):''}</div>
 <p class="note">${t('sundays')}</p>
 ${g.tx&&g.tx.src?`<div class="src">${t('src')} · ${esc(g.tx.src)}</div>`:''}
 <div class="pnav">${gi>0?`<button data-a="stage" data-v="${gi-1}"><small>‹ ${ROMAN[gi-1]}</small>${esc(T(it.stages[gi-1].t))}</button>`:'<span></span>'}${gi<6?`<button data-a="stage" data-v="${gi+1}"><small>${ROMAN[gi+1]} ›</small>${esc(T(it.stages[gi+1].t))}</button>`:'<span></span>'}</div><div class="finis">✠</div>`}

function chOf(e){return e.pg==='tab'?-1:e.pg==='ch'?e.ci:IX[e.id]?IX[e.id].ci:-1}
function renderThumbs(){const cur=chOf(S.stack[S.stack.length-1]);
 $('#thumbs').innerHTML=`<button class="${cur<0?'on':''}" data-a="tab" title="${t('tabula')}"><span class="x">✠</span></button>`+BOOK.map((c,ci)=>`<button class="${cur===ci?'on':''}" data-a="ch" data-v="${ci}" data-th="1" title="${esc(T(c.t))}">${c.n}</button>`).join('')}
function pageHTML(e){return e.pg==='tab'?pgTabula():e.pg==='ch'?pgChapter(e.ci):pgItem(e.id,e.gi)}
let turning=false;
function renderPage(dir){const desk=$('#desk');const old=desk.querySelector('.page:not(.gone)');const top=S.stack[S.stack.length-1];
 const pg=document.createElement('div');pg.className='page'+(dir==='f'?' in-r':dir==='b'?' in-l':dir==='fade'?' fade':'');pg.innerHTML=`<div class="sc">${pageHTML(top)}</div>`;
 if(dir==='b')desk.insertBefore(pg,old);else desk.appendChild(pg);renderThumbs();
 const sc=pg.querySelector('.sc');
 const place=()=>{if(top.sec!=null){const el=sc.querySelector('#s'+top.sec);if(el)sc.scrollTop=el.offsetTop-8;delete top.sec}else if(top.y)sc.scrollTop=top.y};place();
 sc.addEventListener('scroll',()=>{top.y=sc.scrollTop;clearTimeout(sc._t);sc._t=setTimeout(save,300)},{passive:true});
 if(old){old.classList.add('gone');requestAnimationFrame(()=>requestAnimationFrame(()=>{pg.className='page';old.className='page gone '+(dir==='f'?'out-l':dir==='b'?'out-r':'fade');setTimeout(()=>old.remove(),520)}))}
 else requestAnimationFrame(()=>requestAnimationFrame(()=>pg.className='page'));
 save()}
function push(e){S.stack.push(e);renderPage('f')}
function pop(){if(S.stack.length<=1)return false;S.stack.pop();renderPage('b');return true}
function openTarget(v){const [k,a,b]=v.split(':');if(k==='tab'){S.stack=[{pg:'tab'}];renderPage('fade');return}if(k==='item'){const id=v.slice(5);if(IX[id]&&IX[id].it.mod){openMod(id);return}S.stack=[{pg:'tab'},{pg:'ch',ci:IX[id].ci},{pg:'item',id}];renderPage('f')}
 else if(k==='ch'){S.stack=[{pg:'tab'},{pg:'ch',ci:+a}];renderPage('f')}else if(k==='sec'){S.stack=[{pg:'tab'},{pg:'ch',ci:+a,sec:+b}];renderPage('f')}}
function openMod(id){const it=IX[id].it;const [r,q]=String(it.mod).split('?');const pr=q?Object.fromEntries(new URLSearchParams(q)):{};if(window.AO&&AO.embedded)AO.go(r,pr);else if(window.AO&&AO.href)location.href=AO.href(r,pr);else toast(T(it.t))}
let tt;function toast(m){const e=$('#toast');if(!e)return;e.textContent=m;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2000)}

document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a,v=el.dataset.v;
 if(a==='back'){goBack();return}
 if(a==='lectern'){openLectern();return}
 if(a==='gsec'){const t2=document.getElementById('gs'+v);if(t2)$('#gal').scrollTo({top:t2.offsetTop-8,behavior:'smooth'});return}
 if(a==='gitem'){if(IX[v]&&IX[v].it.mod){openMod(v);return}S.gal.id=v;S.gal.gi=0;renderGallery('f');return}
 if(S.view==='gallery'){
  if(a==='item'){if(IX[v]&&IX[v].it.mod){openMod(v);return}S.gal.id=v;S.gal.gi=0;renderGallery('f');return}
  if(a==='up'){S.gal.id=null;renderGallery('b');return}
  if(a==='stage'){S.gal.gi=+v;renderGallery();return}
  if(a==='tl'||a==='swap'){const want=a==='tl'?v:(S.tl==='l'?'v':'l');if(want===S.tl&&a==='tl')return;S.tl=want;const tx=$('#galIn .tx');if(tx)tx.classList.add('sw');setTimeout(()=>{const y=$('#gal').scrollTop;renderGallery();$('#gal').scrollTop=y},tx?240:0);return}
 }
 if(a==='view'){setView(v);return}
 if(a==='tab'){if(S.stack.length===1&&S.stack[0].pg==='tab')return;S.stack=[{pg:'tab'}];renderPage('b');return}
 if(a==='ch'){const cur=S.stack[S.stack.length-1];const back=el.dataset.th&&chOf(cur)>+v;S.stack=[{pg:'tab'},{pg:'ch',ci:+v}];renderPage(back?'b':'f');return}
 if(a==='sec'){const [ci,si]=v.split(':');push({pg:'ch',ci:+ci,sec:+si});return}
 if(a==='item'){const cur=S.stack[S.stack.length-1];if(cur.pg==='item'){S.stack[S.stack.length-1]={pg:'item',id:v};renderPage(IX[v].ii<IX[cur.id].ii?'b':'f')}else push({pg:'item',id:v});return}
 if(a==='mod'){openMod(v);return}
 if(a==='open'&&!LOC[v]){openTarget(v);return}
 if(a==='up'){const cur=S.stack[S.stack.length-1];if(S.stack.length>1&&S.stack[S.stack.length-2].pg==='ch'&&S.stack[S.stack.length-2].ci===chOf(cur))pop();else{S.stack=[{pg:'tab'},{pg:'ch',ci:chOf(cur)}];renderPage('b')}return}
 if(a==='stage'){S.stack[S.stack.length-1].gi=+v;S.stack[S.stack.length-1].y=0;const sc=$('#desk .page:not(.gone) .sc');const y=sc.scrollTop;renderPage('fade');return}
 if(a==='tl'||a==='swap'){const want=a==='tl'?v:(S.tl==='l'?'v':'l');if(want===S.tl&&a==='tl')return;S.tl=want;swapText();return}
 if(a==='toChurch'){setView('church');return}
 if(a==='open'&&LOC[v]){$('#sheet').classList.remove('on');enterLoc(v);return}
 if(a==='places'){openPlaces();return}
 if(a==='community'){if(window.AO)AO.go('community',{tab:'prayer',lang:LG});return}
 if(a==='closeSheet'){$('#sheet').classList.remove('on');return}
 if(a==='glide'){$('#sheet').classList.remove('on');glideTo(v);return}
 if(a==='enter'){enterLoc(v);return}
 if(a==='pin'){enterLoc(v);return}
});
/* tap-to-swap in place: the text fades, changes language, and comes back where it was */
function swapText(){const pg=$('#desk .page:not(.gone)');const tx=pg&&pg.querySelector('.tx');const top=S.stack[S.stack.length-1];
 if(!tx){renderPage();return}tx.classList.add('sw');
 setTimeout(()=>{const sc=pg.querySelector('.sc');const y=sc.scrollTop;sc.innerHTML=pageHTML(top);sc.scrollTop=y;const n=sc.querySelector('.tx');n.classList.add('sw');requestAnimationFrame(()=>requestAnimationFrame(()=>n.classList.remove('sw')));save()},260)}

/* =====================================================================
   THE CHURCH · walk it
   ===================================================================== */
const RECTS=[[-1.5,1.5,-.9,-.05],[-2.45,2.45,-1.6,-.9],[-4.45,-3.35,1.4,4.4],[3.35,4.45,1.4,4.4],[-4.5,-.62,4.66,4.99],[.62,4.5,4.66,4.99],
 [-6.25,-4.75,5,5.62],[4.75,6.25,5,5.62],[-6.4,-5.75,8.7,10.5],[-6.45,-5.55,15.6,17],[5.55,6.45,15.6,17],[5.3,6.5,8.5,10.7],
 [-4.6,-.95,7.09,17.86],[.95,4.6,7.09,17.86],[-5.75,-5.45,20.25,20.55],[5.45,5.75,20.25,20.55],[-2.15,-1.65,5.85,6.35]];
const R0=.28;
function walkable(x,z){const r=R0;if(!((z>4.98+r&&z<22-r&&Math.abs(x)<6.5-r)||(z<=4.98+r&&z>-1.6+r&&Math.abs(x)<4.5-r)))return false;
 for(const [a,b,c,d] of RECTS){const cx=Math.max(a,Math.min(x,b)),cz=Math.max(c,Math.min(z,d));if((x-cx)**2+(z-cz)**2<r*r)return false}return true}
function floorH(x,z){if(z>4.98||Math.abs(x)>4.5)return 0;let h=.15;if(z>-1&&z<1.54&&Math.abs(x)<3)h=.3;if(z>-1&&z<1.22&&Math.abs(x)<2.8)h=.45;if(z>-1&&z<.9&&Math.abs(x)<2.6)h=.6;return h}
const EYE=1.58;
let PL=null;   // player {x,z,yaw,el,eh}
let C={mounted:false,run:false,raf:0,last:0,keys:{},joy:{x:0,y:0,on:false},glide:null,near:null,lang:null,pins:{},idle:0};
const DEF={x:0,z:19.6,yaw:0,el:4};
function mountChurch(){const vp=$('#vp');ENG.vp=vp;ENG.w=$('#w');ENG.bbs=[];ENG.fx={};ENG.yawMan=0;ENG.elMan=0;
 ENG.w.innerHTML=buildChurch();
 for(const x of [-.62,.62,-.98,.98,-1.34,1.34])bbAdd({x,h:1.92,z:-.83,w:.2,ht:1.18,html:candleSVG(62,42,true)});
 bbAdd({x:-2.2,h:3.2,z:1.8,w:.24,ht:2.52,html:lampSVG()});
 for(const x0 of [-6.25,4.75])for(const dx of [.3,1.2])bbAdd({x:x0+dx,h:1.12,z:5.1,w:.14,ht:.7,html:candleSVG(30,24,true)});
 for(let r=0;r<3;r++)for(let k=0;k<6;k++)bbAdd({x:-6.3+r*.2,h:.84+r*.08,z:8.85+k*.3,w:.08,ht:.16,html:candleSVG(2,8,true)});
 for(const z of [15.85,16.75]){bbAdd({x:-5.75,h:1.12,z,w:.14,ht:.7,html:candleSVG(30,24,true)});bbAdd({x:5.75,h:1.12,z,w:.14,ht:.7,html:candleSVG(30,24,true)})}
 $('#pins').innerHTML=Object.keys(LOC).map(k=>{const H=LOC[k];const a=H.img&&REG[H.img];return `<button class="pin" id="pin-${k}" data-a="pin" data-v="${k}">${a?`<span class="dot art"><i style="background-image:url(${a[0]})"></i></span>`:`<span class="dot">${ic(k==='lectern'?'book':H.icon)}</span>`}<b>${esc(T(H.place))}</b></button>`}).join('');
 C.pins={};Object.keys(LOC).forEach(k=>C.pins[k]=$('#pin-'+k));
 C.mounted=true;C.lang=LG;wireChurch()}
function extraBuild(){
 // the lectern at the head of the nave, with the open Prayer Book
 box(-1.98,-1.82,0,1.0,6.02,6.18,{t:'lectern',f:'lectern',l:'lectern',r:'lectern',b:'lectern'});
 box(-2.15,-1.65,.98,1.06,5.85,6.35,{t:'lectern',f:'lectern',l:'lectern',r:'lectern',b:'lectern'},{skip:'t'});
 face([-2.13,1.075,5.87],[.46,0,0],[0,0,.46],'bookopen',{cls:'door',id:'dh-lectern',nolight:true});
 // the chapel of the Holy Souls, opposite St Joseph's
 box(5.55,6.45,0,1.0,15.6,17.0,{t:'linen',f:'frontalLC',l:'marble',r:'marble'},{skip:'r'});box(6.2,6.45,1.0,1.12,15.7,16.9,{t:'gradine',f:'gradineF',l:'gradineF',r:'gradineF'},{skip:'r'});
}
function fitBox(id,bw,bh){const a=REG[id];if(!a)return [bw,bh];const r=a[3]/a[4];return r>bw/bh?[bw,bw/r]:[bh*r,bh]}
function hangLoc(key){const H=LOC[key];if(!H.wall)return;const [w,h]=fitBox(H.img,H.bw,H.bh);H.ph=h;const fr=.13,top=H.h+h/2;const st=`--ap:url(${REG[H.img]?REG[H.img][0]:''})`;
 const mk=(c,off,ww,hh,tp,mat,o)=>{if(H.wall==='N')face([H.x+off,tp,c+ww/2],[0,0,-ww],[0,-hh,0],mat,o);else if(H.wall==='S')face([H.x-off,tp,c-ww/2],[0,0,ww],[0,-hh,0],mat,o);else if(H.wall==='E')face([c-ww/2,tp,H.z+off],[ww,0,0],[0,-hh,0],mat,o);else face([c+ww/2,tp,H.z-off],[-ww,0,0],[0,-hh,0],mat,o)};
 const c=H.wall==='N'||H.wall==='S'?H.z:H.x;
 mk(c,-.004,w+.5,h+.5,top+.25,'hit',{cls:'door',id:'dh-'+key,nolight:true});mk(c,0,w+2*fr,h+2*fr,top+fr,'gilt',{cls:'door',id:'df-'+key});
 mk(c,.012,w,h,top,'paint',{cls:'door',id:'dp-'+key,nolight:true,st});mk(c,.006,w+.9,.9,top+1.05,'plight',{nolight:true,cls:'plight pl-'+key});
 mk(c,.014,.5,.05,top+fr+.09,'lampbar',{nolight:true});mk(c,.014,Math.min(1.7,w+.12),.17,top-h-fr-.08,'plaque',{nolight:true,inner:`<b>${esc(T(H.place))}</b>`})}
/* anchor of a pin: just above the picture */
function anchor(k){const H=LOC[k];if(H.pin)return H.pin;const h=(H.ph||H.bh)/2+H.h+.42;return [H.x,h,H.z]}
function occluded(a){if(!((PL.z>4.98)!==(a[2]>4.98)))return false;const t=(4.98-PL.z)/(a[2]-PL.z);const x=PL.x+(a[0]-PL.x)*t,h=PL.eh+(a[1]-PL.eh)*t;return Math.abs(x)>4.4||h>6.5}
function hidePin(el){if(el.style.opacity!=='0'){el.style.opacity='0';el.style.pointerEvents='none'}}
function project(x,h,z){const yaw=ENG.curYaw*DEG,el=ENG.curEl*DEG,Cc=ENG.curC,c=ENG.cam;
 let X=(x-Cc[0])*SC,Y=-(h-Cc[1])*SC,Z=(z-Cc[2])*SC;
 let x1=X*Math.cos(yaw)+Z*Math.sin(yaw),z1=-X*Math.sin(yaw)+Z*Math.cos(yaw);
 const b=-el;let y2=Y*Math.cos(b)-z1*Math.sin(b),z2=Y*Math.sin(b)+z1*Math.cos(b);
 if(z2>-20)return null;const s=c.P/(-z2);const r=ENG.vp.getBoundingClientRect?C.vr:null;
 return {x:C.vw/2+x1*s,y:C.vh*c.oy+y2*s,d:-z2/SC}}
function camFromPlayer(){ENG.cam.T=[PL.x,PL.eh,PL.z];ENG.cam.yaw=PL.yaw;ENG.cam.el=PL.el;ENG.cam.dist=.02;ENG.cam.P=C.vw*.62;ENG.cam.oy=.5}
function churchShow(){if(!C.mounted)mountChurch();else if(C.lang!==LG){mountChurch()}
 const vp=$('#vp');C.vw=vp.clientWidth||368;C.vh=vp.clientHeight||822;
 if(!PL){const s=S.pose||DEF;PL={x:s.x,z:s.z,yaw:s.yaw,el:s.el,eh:floorH(s.x,s.z)+EYE};
  if(!S.pose){PL.z=21.2;C.glide={from:{x:0,z:21.2,yaw:0,el:2},to:{x:0,z:18.6,yaw:0,el:4},t0:performance.now(),dur:850}}}
 if(!S.seen){$('#hint3').classList.remove('off');setTimeout(()=>$('#hint3').classList.add('off'),4600);S.seen=1}
 start()}
function churchHide(){stop();$('#near').classList.remove('on')}
function start(){if(C.run)return;C.run=true;C.last=performance.now();C.raf=requestAnimationFrame(loop)}
function stop(){C.run=false;cancelAnimationFrame(C.raf)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(S.view==='church')start()});
function loop(now){if(!C.run)return;const dt=Math.min(.05,(now-C.last)/1000);C.last=now;step(dt,now);C.raf=requestAnimationFrame(loop)}
function step(dt,now){
 if(C.glide){const g=C.glide,k=Math.min(1,(now-g.t0)/g.dur),e=ease(k);let dy=g.to.yaw-g.from.yaw;while(dy>180)dy-=360;while(dy<-180)dy+=360;
  PL.x=lerp(g.from.x,g.to.x,e);PL.z=lerp(g.from.z,g.to.z,e);PL.yaw=g.from.yaw+dy*e;PL.el=lerp(g.from.el,g.to.el,e);if(k>=1){C.glide=null;save()}}
 else{let f=0,s=0,turn=0;const K=C.keys;if(K.w||K.arrowup)f+=1;if(K.s||K.arrowdown)f-=1;if(K.a)s-=1;if(K.d)s+=1;if(K.arrowleft||K.q)turn-=1;if(K.arrowright||K.e)turn+=1;
  if(C.joy.on){f+=-C.joy.y;s+=C.joy.x*.8}
  const m=Math.hypot(f,s);if(m>1){f/=m;s/=m}
  PL.yaw+=turn*80*dt;
  if(m>.02){const sp=4.1*dt,y=PL.yaw*DEG;const dx=(Math.sin(y)*f+Math.cos(y)*s)*sp,dz=(-Math.cos(y)*f+Math.sin(y)*s)*sp;
   if(walkable(PL.x+dx,PL.z))PL.x+=dx;if(walkable(PL.x,PL.z+dz))PL.z+=dz;C.idle=0;clearTimeout(C.sv);C.sv=setTimeout(save,400)}}
 const th=floorH(PL.x,PL.z)+EYE;PL.eh+=(th-PL.eh)*Math.min(1,dt*7);
 camFromPlayer();camApply();for(const b of ENG.bbs)bbPlace(b);pinsTick()}
function pinsTick(){let best=null,bd=1e9;const vis=[];
 for(const k in LOC){const H=LOC[k];const el=C.pins[k];const dx=PL.x-H.st[0],dz=PL.z-H.st[1];const ds=Math.hypot(dx,dz);
  const an=anchor(k);let dir=Math.atan2(an[0]-PL.x,-(an[2]-PL.z))/DEG-PL.yaw;while(dir>180)dir-=360;while(dir<-180)dir+=360;
  if(Math.abs(dir)<70&&ds<bd){bd=ds;best=k}
  const p=project(an[0],an[1],an[2]);
  if(!p||p.d>19||p.x<-60||p.x>C.vw+60||p.y<190||p.y>C.vh-210||k===C.near||occluded(an)){hidePin(el);continue}
  vis.push({k,el,p})}
 vis.sort((a,b)=>a.p.d-b.p.d);const boxes=[];
 for(const v of vis){const {el,p}=v;const far=p.d>11.5;const w=far?34:Math.max(60,T(LOC[v.k].place).length*7.2+16);const bx={x0:p.x-w/2,x1:p.x+w/2,y0:p.y-(far?40:62),y1:p.y};
  if(boxes.some(b=>bx.x0<b.x1&&bx.x1>b.x0&&bx.y0<b.y1&&bx.y1>b.y0)){hidePin(el);continue}boxes.push(bx);
  const sc=Math.max(.84,Math.min(1.08,1.25-p.d/18));const op=Math.max(.45,Math.min(1,1.35-p.d/16));el.classList.toggle('far',far);
  el.style.opacity=op.toFixed(2);el.style.pointerEvents='auto';const px=Math.max(w/2+4,Math.min(C.vw-w/2-4,p.x));el.style.transform=`translate(${px.toFixed(1)}px,${(p.y).toFixed(1)}px) translate(-50%,-100%) scale(${sc.toFixed(3)})`;el.style.zIndex=String(1000-Math.round(p.d*10))}
 const near=best&&bd<LOC[best].r?best:null;
 if(near!==C.near){C.near=near;Object.keys(LOC).forEach(k=>C.pins[k].classList.toggle('near',k===near));
  $$('.plight').forEach(p=>p.classList.toggle('on',!!near&&p.classList.contains('pl-'+near)));
  const n=$('#near');if(near){const H=LOC[near];const tgt=H.ch<0?null:BOOK[H.ch];
   n.innerHTML=`<small>${ic(near==='lectern'?'book':H.icon)}${esc(T(H.place)).toUpperCase()}</small><h4>${H.ch===-2?t('exitD'):H.ch===-1?t('tabulaFull'):esc(T(H.sec!=null?tgt.secs[H.sec].t:tgt.t))}${H.ch>=0&&H.sec!=null?`<em>${esc(T(tgt.t))}</em>`:''}</h4><button class="ao-btn" data-a="enter" data-v="${near}">${H.ch===-2?t('home'):t('open')} ›</button>`;n.classList.add('on')}
  else n.classList.remove('on')}}
function poseFor(k){const H=LOC[k];return {x:H.st[0],z:H.st[1],yaw:H.st[2],el:H.st[3]||0}}
function glideTo(k){if(!PL)return;const to=poseFor(k);const d=Math.hypot(to.x-PL.x,to.z-PL.z);
 C.glide={from:{x:PL.x,z:PL.z,yaw:PL.yaw,el:PL.el},to,t0:performance.now(),dur:Math.max(350,Math.min(1000,d*70))};$('#hint3').classList.add('off')}
function enterLoc(k){const H=LOC[k];if(!H)return;S.from=k;save();if(H.ch===-2){goHome();return}if(H.ch===-1){openLectern();return}openGallery(k)}
function openPlaces(){$('#sheetIn').innerHTML=`<div class="grab"></div><h3>${t('places')}</h3><p>${t('placesP')}</p><div class="pl-row"><button class="pl-main" data-a="community"><span class="pl-art ico">${ic('prayer')}</span><span>${t('ptg')} ›<em>${t('ptgP')}</em></span></button></div>`+ORDER.map(k=>{const H=LOC[k];const c=H.ch<0?null:BOOK[H.ch];const a=H.img&&REG[H.img];
  return `<div class="pl-row"><button class="pl-main" data-a="open" data-v="${k}">${a?`<span class="pl-art"><img src="${a[0]}" alt=""></span>`:`<span class="pl-art ico">${ic(k==='lectern'?'book':H.icon)}</span>`}<span>${esc(T(H.place))}<em>${H.ch===-2?t('exitD'):c?esc(T(H.sec!=null?c.secs[H.sec].t:c.t)):t('tabulaFull')}</em></span></button><button class="pl-go" data-a="glide" data-v="${k}">${t('visitV').toUpperCase()} ›</button></div>`}).join('');$('#sheet').classList.add('on')}
function wireChurch(){if(C.wired)return;C.wired=true;const vp=$('#vp');
 let p0=null,moved=false;
 vp.addEventListener('pointerdown',e=>{if(e.target.closest('.joy,.pin,.near,.places'))return;p0={x:e.clientX,y:e.clientY,yaw:PL.yaw,el:PL.el,id:e.pointerId};moved=false});
 window.addEventListener('pointermove',e=>{if(!p0||e.pointerId!==p0.id)return;const dx=e.clientX-p0.x,dy=e.clientY-p0.y;if(Math.hypot(dx,dy)>6)moved=true;if(!moved)return;
  if(C.glide)C.glide=null;PL.yaw=p0.yaw-dx*.24;PL.el=Math.max(-32,Math.min(34,p0.el-dy*.16));$('#hint3').classList.add('off')});
 window.addEventListener('pointerup',e=>{if(!p0||e.pointerId!==p0.id)return;const was=moved;p0=null;if(was){save();return}
  const d=e.target.closest&&e.target.closest('.door');if(d){const k=d.id.slice(3);if(LOC[k])enterLoc(k)}});
 const joy=$('#joy'),kn=joy.querySelector('i');let jid=null,jc=null;
 joy.addEventListener('pointerdown',e=>{e.preventDefault();jid=e.pointerId;joy.setPointerCapture(jid);const r=joy.getBoundingClientRect();jc={x:r.left+r.width/2,y:r.top+r.height/2};C.joy.on=true;joy.classList.add('on');C.glide=null;$('#hint3').classList.add('off');mv(e)});
 const mv=e=>{if(e.pointerId!==jid)return;let dx=e.clientX-jc.x,dy=e.clientY-jc.y;const m=Math.hypot(dx,dy),R=34;if(m>R){dx*=R/m;dy*=R/m}kn.style.transform=`translate(${dx}px,${dy}px)`;C.joy.x=dx/R;C.joy.y=dy/R};
 joy.addEventListener('pointermove',mv);
 const up=e=>{if(e.pointerId!==jid)return;jid=null;C.joy={x:0,y:0,on:false};kn.style.transform='';joy.classList.remove('on');save()};
 joy.addEventListener('pointerup',up);joy.addEventListener('pointercancel',up);
 window.addEventListener('keydown',e=>{if(S.view!=='church')return;const k=e.key.toLowerCase();if(['w','a','s','d','q','e','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){C.keys[k]=1;C.glide=null;e.preventDefault()}
  if(k==='enter'&&C.near)enterLoc(C.near)});
 window.addEventListener('keyup',e=>{C.keys[e.key.toLowerCase()]=0});
 window.addEventListener('blur',()=>{C.keys={}});
 window.addEventListener('resize',()=>{C.vw=vp.clientWidth;C.vh=vp.clientHeight})}

/* ---------- static parts of the church view ---------- */
function renderChurchUI(){$('#churchUI').innerHTML=`<div class="pins" id="pins"></div>
 <button class="places ao-glass" data-a="places"></button>
 <div class="hint3 ao-glass off" id="hint3"></div>
 <div class="joy" id="joy"><small></small><i></i></div>
 <div class="near" id="near"></div>`;churchLabels()}
function churchLabels(){$('#churchUI .places').innerHTML=`${ic('visit')}${t('places').toUpperCase()}`;$('#hint3').innerHTML=`<b>${t('hintT').toUpperCase()}</b>${t('hint')}`;$('#joy small').textContent=t('walk').toUpperCase();C.near=undefined}


/* =====================================================================
   A CHAPEL'S GALLERY · its altarpiece, its sections as painted cards,
   its prayers; a prayer opens on the book's ivory page.
   ===================================================================== */
function galPlate(key,cls){const r=REG[key];if(!r)return'';return `<figure class="gplate ${cls||''}"><span class="fr"><span><img src="${r[0]}" width="${r[3]}" height="${r[4]}" alt="${esc(r[2])}" loading="lazy"></span></span><figcaption><b>${esc(r[1])}</b> · ${esc(r[2])}</figcaption></figure>`}
function openGallery(k,id=null){const H=LOC[k];if(!H||H.ch<0)return;S.gal={key:k,id,gi:0};S.from=k;setView('gallery');renderGallery('fade')}
function galSecs(){const H=LOC[S.gal.key],c=BOOK[H.ch];return H.sec!=null?[[H.sec,c.secs[H.sec]]]:c.secs.map((x,i)=>[i,x])}
function renderGallery(dir){const g=S.gal;if(!g)return;const H=LOC[g.key],c=BOOK[H.ch];renderHead();let h;
 if(g.id&&IX[g.id]){h=`<div class="gpage"><div class="ribbon"></div><div class="gsc">${pgItem(g.id,g.gi||0)}</div></div>`}
 else{const secs=galSecs();const one=secs.length===1;const sec0=one?secs[0][1]:null;
  h=`${galPlate(H.img||c.art,'hero')}<div class="g-h"><h2>${esc(T(one?sec0.t:c.t))}</h2>${one?`<p class="g-from">${t('caput')} ${c.n} · ${esc(T(c.t))}</p>`:`<p>${esc(T(c.intro))}</p>`}</div>`;
  h+=secs.map(([i,x])=>x.items.length===1&&!one?`<section class="g-sec solo" id="gs${i}"><ul class="g-items"><li>${(()=>{const it=x.items[0];return `<button class="g-row g-solo" data-a="${it.mod?'mod':'gitem'}" data-v="${it.id}"><span class="ga">${x.art?`<img src="${REG[x.art][0]}" alt="">`:''}</span><span><span class="t">${esc(T(it.t))}</span>${it.d?`<span class="d">${esc(T(it.d))}</span>`:''}</span>${meta(it)}</button>`})()}</li></ul></section>`:`<section class="g-sec" id="gs${i}">${one?'':`<div class="g-sh">${x.art&&x.art!==(H.img||c.art)?`<span class="ga"><img src="${REG[x.art][0]}" alt=""></span>`:''}<h3>${esc(T(x.t))}</h3></div>`}<ul class="g-items">${x.items.map(it=>`<li><button class="g-row" data-a="${it.mod?'mod':'gitem'}" data-v="${it.id}"><span><span class="t">${esc(T(it.t))}</span>${it.d?`<span class="d">${esc(T(it.d))}</span>`:''}</span>${meta(it)}</button></li>`).join('')}</ul>${c.prep&&i===c.secs.length-1?`<div class="g-prep"><h4>${t('prepT').toUpperCase()} · ${t('soon').toUpperCase()}</h4><p>${t('prepP')}</p><div>${c.prep.map(x=>`<span>${esc(T(x))}</span>`).join('')}</div></div>`:''}</section>`).join('');
  h+=`<button class="g-book" data-a="lectern">${ic('book')}<span><b>${t('wholeBook')}</b><small>${t('wholeBookD')}</small></span><em>›</em></button>`}
 const el=$('#galIn');el.classList.remove('gin');el.innerHTML=h;el.dataset.mode=g.id?'item':'list';
 const sc=$('#gal');sc.scrollTop=g.id?0:(g.y||0);if(dir){void el.offsetWidth;el.classList.add('gin')}
 if(!sc._b){sc._b=1;sc.addEventListener('scroll',()=>{if(S.gal&&!S.gal.id)S.gal.y=sc.scrollTop},{passive:true})}save()}

/* ---------- boot ---------- */
function boot(){document.body.insertAdjacentHTML('beforeend',FDEFS);renderHead();renderChurchUI();
 const op=Q.open||(Q.family==='rosary'?'item:pray.rosary':'');
 if(Q.mode==='book'){S.view='book'}else if(Q.mode!=='keep'){S.view='church'}
 if(op){const [kind,a]=op.split(':');const id=kind==='item'?op.slice(5):null;const ci=id&&IX[id]?IX[id].ci:(kind==='ch'||kind==='sec')?+a:-9;
  const key=ORDER.find(k=>LOC[k].ch===ci&&LOC[k].sec==null)||ORDER.find(k=>LOC[k].ch===ci);
  if(key&&kind!=='tab'){S.gal={key,id:id&&!IX[id].it.mod?id:null,gi:0};S.view='gallery';if(id&&IX[id].it.mod)setTimeout(()=>openMod(id),300)}
  else{S.view='book';openTarget(op)}}
 if(S.view==='book'&&!op)renderPage();
 setView(S.view);if(S.view==='gallery')renderGallery();
 if(window.AO){AO.on(m=>{
  if(m.type==='settings'){applyLC(m.lc);if(m.lang&&m.lang!==LG){LG=m.lang;document.documentElement.lang=LG;renderHead();churchLabels();C.mounted=false;if(S.view==='book')renderPage();if(S.view==='gallery')renderGallery();if(S.view==='church'){churchShow()}}}
  if(m.type==='back'){goBack()}});
  AO.chrome({tabbar:true,tab:'pray',screen:'pray'});AO.ready({module:'pray'})}}
boot();

