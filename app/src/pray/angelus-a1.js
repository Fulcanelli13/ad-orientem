/* Angelus / Regina Caeli (Format 1 · A1).
   Extracted unchanged from angelus.html by tools/split_modules.py (classic script; shares top-level bindings with its data file). */

const IMG={"champaigne": "assets/img/m-7a5e0585486d.jpg", "vancleve": "assets/img/m-910893274ba9.jpg", "giordano": "assets/img/m-80ef8793124a.jpg", "candid": "assets/img/m-bce1300be9b9.jpg", "veronese": "assets/img/m-f2d41cb421de.jpg", "perugino": "assets/img/m-569aa825b109.jpg", "aragon": "assets/img/m-bea149818987.jpg", "konig": "assets/img/m-478ee3687dc4.jpg", "cavallino": "assets/img/m-1ce52fc7ffbe.jpg", "dolci": "assets/img/m-76ea49b802d8.jpg", "rubens": "assets/img/m-da95933723b8.jpg"};const DIM={"champaigne": [1500, 1457], "vancleve": [1396, 1500], "giordano": [1078, 1500], "candid": [1087, 1500], "veronese": [1295, 1500], "perugino": [1500, 821], "aragon": [1202, 1500], "konig": [1130, 1500], "cavallino": [1500, 1282], "dolci": [1198, 1500], "rubens": [1072, 1500]};const ICONS={"kneel": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 128 128\" data-source-symbol=\"ao-live-kneel\"> <g fill=\"currentColor\"> <circle cx=\"87.11\" cy=\"21.37\" r=\"9.83\"></circle> <path d=\"M 75.91 32.95 L 73.57 33.73 L 69.66 36.46 L 66.54 41.93 L 58.34 78.65 L 59.51 103.64 L 58.73 104.42 L 36.86 104.42 L 34.90 105.99 L 29.04 118.88 L 90.36 118.88 L 94.27 117.31 L 96.61 114.97 L 97.78 112.24 L 97.78 106.38 L 91.93 79.04 L 91.93 76.69 L 82.16 73.57 L 78.26 70.44 L 76.30 65.76 L 75.13 57.95 L 75.52 57.56 L 76.69 59.51 L 77.87 64.20 L 80.21 69.27 L 83.72 71.62 L 98.18 75.91 L 100.52 75.91 L 103.25 73.96 L 103.64 71.23 L 102.08 68.88 L 91.14 62.24 L 88.80 41.93 L 86.85 37.64 L 82.94 34.12 L 79.43 32.95 Z\"></path> </g> </svg>", "stand": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 128 128\" data-source-symbol=\"ao-live-stand\"> <g fill=\"currentColor\"> <circle cx=\"64.18\" cy=\"12.94\" r=\"9.15\"></circle> <path d=\"M 53.73 27.06 L 50.13 28.86 L 48.33 30.66 L 46.17 34.62 L 44.73 43.27 L 43.65 60.20 L 43.29 60.56 L 43.29 69.57 L 44.37 71.37 L 46.17 72.45 L 47.61 72.45 L 48.69 52.99 L 49.05 52.63 L 49.41 45.79 L 50.13 45.43 L 50.49 45.79 L 50.49 52.63 L 50.13 52.99 L 49.77 72.81 L 49.41 73.17 L 48.69 113.52 L 78.95 113.52 L 78.23 72.81 L 77.87 72.45 L 77.51 49.75 L 77.15 49.39 L 77.15 45.43 L 77.51 45.07 L 78.23 45.43 L 78.59 47.23 L 80.03 72.45 L 82.55 72.09 L 83.99 70.65 L 84.71 68.12 L 84.35 61.64 L 83.99 61.28 L 83.63 50.11 L 83.27 49.75 L 82.55 39.66 L 81.47 34.26 L 80.03 31.38 L 77.51 28.86 L 72.83 26.70 L 70.66 26.34 L 57.34 26.34 Z\"></path> <path d=\"M 54.09 116.04 L 54.81 118.56 L 56.61 120.00 L 59.86 120.00 L 61.66 118.56 L 62.02 116.40 L 61.66 115.68 L 54.45 115.68 Z\"></path> <path d=\"M 65.98 115.68 L 66.34 118.56 L 68.50 120.00 L 72.11 119.64 L 73.55 117.12 L 73.55 115.68 Z\"></path> </g> </svg>", "genuflect": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 128 128\" data-source-symbol=\"ao-live-genuflect\"> <g fill=\"currentColor\"> <circle cx=\"81.77\" cy=\"18.89\" r=\"10.12\"></circle> <path d=\"M 69.27 30.22 L 64.98 31.78 L 60.68 36.07 L 58.34 41.15 L 50.13 77.47 L 50.13 103.25 L 40.76 104.03 L 31.78 103.64 L 26.31 104.42 L 24.75 106.77 L 19.67 118.88 L 57.16 118.88 L 62.63 117.31 L 68.49 112.63 L 85.29 89.97 L 85.68 97.78 L 84.51 116.14 L 84.90 119.27 L 88.80 120.44 L 106.77 120.05 L 105.99 117.70 L 100.91 114.58 L 102.08 80.21 L 100.52 76.30 L 96.61 73.96 L 90.36 74.35 L 75.13 72.01 L 72.79 70.84 L 70.44 68.49 L 68.88 65.37 L 66.93 57.16 L 67.32 54.43 L 68.10 55.21 L 70.84 63.80 L 72.40 66.93 L 73.96 68.49 L 78.65 70.05 L 92.32 72.01 L 94.66 71.62 L 96.22 70.05 L 96.22 68.10 L 94.66 65.76 L 89.58 63.41 L 83.72 59.51 L 81.77 39.59 L 79.43 34.51 L 75.91 31.39 L 72.40 30.22 Z\"></path> </g> </svg>", "headbow": "data:image/png;base64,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", "profound": "data:image/png;base64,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"};const TX={
 "A": {
  "la": {
   "vr": [
    [
     "Angelus Domini nuntiavit Mariae.",
     "Et concepit de Spiritu Sancto."
    ],
    [
     "Ecce ancilla Domini.",
     "Fiat mihi secundum verbum tuum."
    ],
    [
     "Et Verbum caro factum est.",
     "Et habitavit in nobis."
    ],
    [
     "Ora pro nobis, sancta Dei Genetrix.",
     "Ut digni efficiamur promissionibus Christi."
    ]
   ],
   "ave": "Ave Maria, gratia plena, Dominus tecum; benedicta tu in mulieribus, et benedictus fructus ventris tui, Iesus. Sancta Maria, Mater Dei, ora pro nobis peccatoribus, nunc et in hora mortis nostræ. Amen.",
   "oremus": "Oremus.",
   "collect": "Gratiam tuam, quaesumus, Domine, mentibus nostris infunde; ut qui, Angelo nuntiante, Christi Filii tui incarnationem cognovimus, per passionem eius et crucem ad resurrectionis gloriam perducamur. Per eundem Christum Dominum nostrum. Amen.",
   "gloria": "Gloria Patri, et Filio, et Spiritui Sancto. Sicut erat in principio, et nunc, et semper, et in sæcula sæculorum. Amen.",
   "concl": [
    [
     "Fidelium animæ per misericordiam Dei requiescant in pace.",
     "Amen."
    ],
    [
     "Divinum auxilium maneat semper nobiscum.",
     "Amen."
    ]
   ]
  },
  "en": {
   "vr": [
    [
     "The Angel of the Lord declared unto Mary.",
     "And she conceived of the Holy Spirit."
    ],
    [
     "Behold the handmaid of the Lord.",
     "Be it done unto me according to thy word."
    ],
    [
     "And the Word was made flesh.",
     "And dwelt among us."
    ],
    [
     "Pray for us, O holy Mother of God.",
     "That we may be made worthy of the promises of Christ."
    ]
   ],
   "ave": "Hail Mary, full of grace, the Lord is with thee; blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.",
   "oremus": "Let us pray.",
   "collect": "Pour forth, we beseech thee, O Lord, thy grace into our hearts; that we, to whom the Incarnation of Christ, thy Son, was made known by the message of an angel, may by his Passion and Cross be brought to the glory of his Resurrection. Through the same Christ our Lord. Amen.",
   "gloria": "Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen.",
   "concl": [
    [
     "May the souls of the faithful departed, through the mercy of God, rest in peace.",
     "Amen."
    ],
    [
     "May the divine assistance remain always with us.",
     "Amen."
    ]
   ]
  },
  "fr": {
   "vr": [
    [
     "L’Ange du Seigneur annonça à Marie.",
     "Et elle conçut du Saint-Esprit."
    ],
    [
     "Voici la servante du Seigneur.",
     "Qu’il me soit fait selon votre parole."
    ],
    [
     "Et le Verbe s’est fait chair.",
     "Et il a habité parmi nous."
    ],
    [
     "Priez pour nous, sainte Mère de Dieu.",
     "Afin que nous soyons rendus dignes des promesses du Christ."
    ]
   ],
   "ave": "Je vous salue, Marie, pleine de grâce; le Seigneur est avec vous; vous êtes bénie entre toutes les femmes, et Jésus, le fruit de vos entrailles, est béni. Sainte Marie, Mère de Dieu, priez pour nous, pauvres pécheurs, maintenant et à l’heure de notre mort. Ainsi soit-il.",
   "oremus": "Prions.",
   "collect": "Que ta grâce, Seigneur, se répande en nos cœurs; par le message de l’ange, tu nous as fait connaître l’Incarnation de ton Fils bien-aimé; conduis-nous, par sa Passion et par sa Croix, jusqu’à la gloire de la Résurrection. Par le Christ, notre Seigneur. Amen.",
   "gloria": "Gloire au Père, au Fils et au Saint-Esprit, comme il était au commencement, maintenant et toujours, et dans les siècles des siècles. Ainsi soit-il.",
   "concl": [
    [
     "Que les âmes des fidèles défunts reposent en paix par la miséricorde de Dieu.",
     "Ainsi soit-il."
    ],
    [
     "Que le secours divin demeure toujours avec nous.",
     "Ainsi soit-il."
    ]
   ]
  }
 },
 "R": {
  "la": {
   "vr": [
    [
     "Regina cæli, lætare, alleluia.",
     "Quia quem meruisti portare, alleluia."
    ],
    [
     "Resurrexit, sicut dixit, alleluia.",
     "Ora pro nobis Deum, alleluia."
    ],
    [
     "Gaude et lætare, Virgo Maria, alleluia.",
     "Quia surrexit Dominus vere, alleluia."
    ]
   ],
   "oremus": "Oremus.",
   "collect": "Deus, qui per resurrectionem Filii tui, Domini nostri Iesu Christi, mundum lætificare dignatus es: præsta, quæsumus, ut per eius Genetricem Virginem Mariam perpetuæ capiamus gaudia vitæ. Per eundem Christum Dominum nostrum. Amen."
  },
  "en": {
   "vr": [
    [
     "Queen of heaven, rejoice, alleluia.",
     "For He whom thou didst merit to bear, alleluia."
    ],
    [
     "Has risen, as He said, alleluia.",
     "Pray for us to God, alleluia."
    ],
    [
     "Rejoice and be glad, O Virgin Mary, alleluia.",
     "For the Lord is truly risen, alleluia."
    ]
   ],
   "oremus": "Let us pray.",
   "collect": "O God, who by the resurrection of Thy Son, our Lord Jesus Christ, hast vouchsafed to give joy to the whole world: grant, we beseech Thee, that through the intercession of the Virgin Mary, His Mother, we may obtain the joys of everlasting life. Through the same Christ our Lord. Amen."
  },
  "fr": {
   "vr": [
    [
     "Reine du ciel, réjouissez-vous, alléluia.",
     "Car celui que vous avez mérité de porter, alléluia."
    ],
    [
     "Est ressuscité comme il l’avait dit, alléluia.",
     "Priez Dieu pour nous, alléluia."
    ],
    [
     "Réjouissez-vous et soyez dans l’allégresse, Vierge Marie, alléluia.",
     "Parce que le Seigneur est vraiment ressuscité, alléluia."
    ]
   ],
   "oremus": "Prions.",
   "collect": "Ô Dieu, qui avez daigné réjouir le monde par la résurrection de votre Fils, Notre-Seigneur Jésus-Christ, faites, nous vous en supplions, que par sa Mère, la Vierge Marie, nous obtenions les joies de la vie éternelle. Par le même Jésus-Christ Notre-Seigneur. Ainsi soit-il."
  }
 }
};
/* =====================================================================
   AD ORIENTEM · ANGELUS & REGINA CÆLI · definitive A1 (The painting, three bells)
   ===================================================================== */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
/* ---------- paintings: one painting per recitation; the camera moves inside it ----------
   a, b, c, w = the four framings [focus x, focus y, zoom]: Angelus = Gabriel, Our Lady, the light (Incarnation), the whole;
   Regina = the risen Christ, His figure, the tomb, the whole. */
const ART={
 champaigne:{t:"The Annunciation",a:"Philippe de Champaigne",src:"The Met, 438724 · public domain",st:"owner-selected",k:"ann",cam:{a:[.68,.22,1.55],b:[.22,.38,1.6],c:[.42,.17,1.22],w:[.46,.34,1]}},
 vancleve:{t:"The Annunciation",a:"Joos van Cleve",src:"The Met, 436791 · public domain",st:"candidate · rated 4",k:"ann",cam:{a:[.2,.3,1.45],b:[.63,.47,1.45],c:[.58,.21,1.35],w:[.45,.44,1]}},
 giordano:{t:"The Annunciation",a:"Luca Giordano",src:"The Met, 436502 · public domain",st:"candidate · rated 4",k:"ann",cam:{a:[.27,.18,1.45],b:[.55,.45,1.4],c:[.62,.12,1.25],w:[.45,.4,1]}},
 veronese:{t:"The Annunciation",a:"Paolo Veronese and Workshop",src:"Cleveland Museum of Art, 1950.251 · CC0",st:"candidate · rated 4",k:"ann",cam:{a:[.3,.15,1.45],b:[.72,.4,1.45],c:[.7,.07,1.3],w:[.5,.4,1]}},
 candid:{t:"The Annunciation",a:"Peter Candid",src:"The Met, 441233 · public domain",st:"research review",k:"ann",cam:{a:[.22,.4,1.35],b:[.78,.35,1.35],c:[.32,.12,1.3],w:[.5,.4,1]}},
 cavallino:{t:"Adoration of the Shepherds",a:"Bernardo Cavallino",src:"Cleveland Museum of Art, 1968.100 · CC0",st:"released in the app",k:"nat",cam:{a:[.37,.08,1.55],b:[.38,.33,1.5],c:[.26,.56,1.6],w:[.4,.42,1]}},
 dolci:{t:"Adoration of the Shepherds",a:"Carlo Dolci",src:"Cleveland Museum of Art, 1968.22 · CC0",st:"research review",k:"nat",cam:{a:[.78,.15,1.45],b:[.5,.55,1.5],c:[.43,.68,1.6],w:[.5,.5,1]}},
 rubens:{t:"The Resurrection of Christ",a:"Peter Paul Rubens",src:"Antwerp Cathedral · Wikimedia Commons, public domain",st:"historical choice",k:"res",cam:{a:[.55,.12,1.6],b:[.52,.3,1.15],c:[.3,.74,1.35],w:[.5,.4,1]}},
 aragon:{t:"The Resurrection",a:"Spanish (Aragonese) Painter",src:"The Met, 436416 · public domain",st:"candidate",k:"res",cam:{a:[.47,.16,1.55],b:[.47,.3,1.1],c:[.25,.72,1.3],w:[.5,.45,1]}},
 konig:{t:"The Resurrection of Christ",a:"Johann König",src:"Cleveland Museum of Art, 2017.192 · CC0",st:"research review",k:"res",cam:{a:[.25,.12,1.55],b:[.15,.45,1.45],c:[.5,.72,1.3],w:[.45,.4,1]}},
 perugino:{t:"The Resurrection",a:"Perugino",src:"The Met, 437272 · public domain",st:"candidate",k:"res",cam:{a:[.5,.22,1.3],b:[.5,.45,1],c:[.15,.62,1.2],w:[.5,.5,1]}}};
/* ---------- state ---------- */
let S={screen:"prayer",date:"2026-11-11",occ:"n",form:"auto",rec:"solo",part:"resp",vern:"en",concl:true,pv:"incipit",art:"rot",stage:0,showLa:true};
try{Object.assign(S,JSON.parse(localStorage.getItem("ao_ang")||"{}"))}catch(e){}
const save=()=>{try{localStorage.setItem("ao_ang",JSON.stringify(S))}catch(e){}};
const FR=()=>S.vern==="fr";const V=o=>o[S.vern];
/* ---------- the calendar ---------- */
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;return new Date(Date.UTC(y,mo-1,da))}
const DAY=864e5;const OCC={m:{h:6,en:"Morning",fr:"Matin",la:"Mane"},n:{h:12,en:"Noon",fr:"Midi",la:"Meridie"},e:{h:18,en:"Evening",fr:"Soir",la:"Vespere"}};
function ctx(){const [y,mo,d]=S.date.split("-").map(Number);const dt=new Date(Date.UTC(y,mo-1,d));const E=easter(y);const hs=new Date(+E-DAY),satP=new Date(+E+55*DAY);
 const o=S.occ;const afterNoon=o!=="m";// noon and evening count from noon
 let east=(+dt>+hs||(+dt===+hs&&afterNoon))&&(+dt<+satP||(+dt===+satP&&o!=="e"));
 const form=S.form==="auto"?(east?"regina":"angelus"):S.form;
 const wd=dt.getUTCDay();const satEve=wd===6&&o==="e";const stand=form==="regina"||wd===0||satEve;
 const xmas=(mo===12&&d>=25)||(mo===1&&d<=13);
 let art;if(S.art!=="rot"&&S.art!=="app")art=S.art;
 else if(form==="regina")art=S.art==="app"?"rubens":{m:"aragon",n:"rubens",e:"konig"}[o];
 else art=xmas?"cavallino":S.art==="app"?"champaigne":{m:"vancleve",n:"champaigne",e:"giordano"}[o];
 return {form,east,wd,stand,satEve,xmas,art,posture:stand?"stand":"kneel",gesture:form==="angelus"?(stand?"genuflect":"headbow"):null,dt}}
/* ---------- texts ---------- */
const L10={en:{ang:"Angelus",reg:"Regina Cæli",kneel:"Kneel",stand:"Stand",headbow:"Bow the head",genuflect:"Genuflect",bow:"Bow the head",ter:"three times",
  sA:["The Annunciation","The Fiat","The Incarnation","The Prayer","The Conclusion"],sR:["Queen of Heaven","He is risen","The Prayer","The Conclusion"],concl:"Historical conclusion",
  wd:["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],mon:["January","February","March","April","May","June","July","August","September","October","November","December"]},
 fr:{ang:"Angélus",reg:"Regina Cæli",kneel:"À genoux",stand:"Debout",headbow:"Inclinez la tête",genuflect:"Génuflexion",bow:"Inclinez la tête",ter:"trois fois",
  sA:["L’Annonciation","Le Fiat","L’Incarnation","L’Oraison","La Conclusion"],sR:["Reine du ciel","Il est ressuscité","L’Oraison","La Conclusion"],concl:"Conclusion historique",
  wd:["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"],mon:["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"]}};
const t=k=>L10[S.vern][k];
const TITLE_LA={A:["Angelus Domini","Ecce ancilla","Et Verbum caro","Oremus","Conclusio"],R:["Regina cæli","Resurrexit","Gaude et lætare","Conclusio"]};
/* incipit: the first words of a prayer, up to the first comma or semicolon */
function incipit(s){const m=s.match(/^(.{3,32}?[,;:])\s(.*)$/s);return m?[m[1],m[2]]:["",s]}
/* ---------- stages: blocks of rows; a row = role (v, r or p for prayer) + Latin + vernacular ---------- */
function stages(c){const A=TX.A,R=TX.R,ln=S.vern;const grp=S.rec==="group";const out=[];
 const vr=(pair,ico)=>({kind:"vr",ico,rows:[{role:"v",la:pair.la[0],vn:pair.vn[0]},{role:"r",la:pair.la[1],vn:pair.vn[1]}]});
 const P=(L,i)=>({la:TX[L].la.vr[i],vn:TX[L][ln].vr[i]});
 // Hail Mary: in a group, the response begins at Holy Mary / Sancta Maria / Sainte Marie
 const ave=(ico)=>{const la=A.la.ave,vn=A[ln].ave;if(!grp)return {kind:"pr",name:"ave",ico,rows:[{role:"p",la,vn}]};
  const sp=s=>{const m=s.match(/^([\s\S]*?\b(?:Jesus|Iesus|Jésus|béni)[.!]?)\s+((?:Holy Mary|Sancta Maria|Sainte Marie)[\s\S]*)$/i);return m?[m[1],m[2]]:[s,""]};
  const [la1,la2]=sp(la),[vn1,vn2]=sp(vn);return {kind:"pr",name:"ave",ico,rows:[{role:"v",la:la1,vn:vn1,first:true},{role:"r",la:la2,vn:vn2}]}};
 const collect=(L,ico)=>{const la=TX[L].la,vn=TX[L][ln];const am=s=>{const m=s.match(/^([\s\S]+?)\s+(Amen\.|Ainsi soit-il\.)$/i);return m?[m[1],m[2]]:[s,""]};
  if(!grp)return {kind:"pr",name:"collect",ico,oremus:{la:la.oremus,vn:vn.oremus},rows:[{role:"p",la:la.collect,vn:vn.collect}]};
  const [l1,l2]=am(la.collect),[v1,v2]=am(vn.collect);return {kind:"pr",name:"collect",ico,oremus:{la:la.oremus,vn:vn.oremus},rows:[{role:"v",la:l1,vn:v1,first:true},{role:"r",la:l2,vn:v2}]}};
 const gloria=(ico)=>{const la=A.la.gloria,vn=A[ln].gloria;if(!grp)return {kind:"pr",name:"gloria",ico,ter:true,rows:[{role:"p",la,vn}]};
  const sp=s=>{const m=s.match(/^([\s\S]*?\b(?:Holy Spirit|Spiritui Sancto|Saint-Esprit)[.,]?)\s+((?:As it was|Sicut erat|comme il était)[\s\S]*)$/i);return m?[m[1],m[2]]:[s,""]};
  const [l1,l2]=sp(la),[v1,v2]=sp(vn);return {kind:"pr",name:"gloria",ico,ter:true,rows:[{role:"v",la:l1,vn:v1,first:true},{role:"r",la:l2,vn:v2}]}};
 const conc=()=>[gloria("bow"),{kind:"vr",rows:[{role:"v",la:A.la.concl[0][0],vn:A[ln].concl[0][0]},{role:"r",la:A.la.concl[0][1],vn:A[ln].concl[0][1]}]},{kind:"vr",rows:[{role:"v",la:A.la.concl[1][0],vn:A[ln].concl[1][0]},{role:"r",la:A.la.concl[1][1],vn:A[ln].concl[1][1]}]}];
 const pos=c.posture;
 if(c.form==="angelus"){
  out.push({cam:"a",bells:0,blocks:[vr(P("A",0),pos),ave()]},{cam:"b",bells:1,blocks:[vr(P("A",1),pos),ave()]},{cam:"c",bells:2,blocks:[vr(P("A",2),c.gesture),ave()]},{cam:"w",bells:3,blocks:[vr(P("A",3),pos),collect("A")]});
  if(S.concl)out.push({cam:"w2",bells:4,concl:true,blocks:conc()});
  out.forEach((s,i)=>{s.la=TITLE_LA.A[i];s.vn=t("sA")[i]})}
 else{
  out.push({cam:"a",blocks:[vr(P("R",0),pos)]},{cam:"b",blocks:[vr(P("R",1),pos)]},{cam:"c",blocks:[vr(P("R",2),pos),collect("R")]});
  if(S.concl)out.push({cam:"w",concl:true,blocks:conc()});
  out.forEach((s,i)=>{s.la=TITLE_LA.R[i];s.vn=t("sR")[i]})}
 return out}
/* ---------- icons from the Ad Orientem Mass bank ---------- */
function icon(k){const lab={kneel:t("kneel"),stand:t("stand"),genuflect:t("genuflect"),headbow:t("headbow"),bow:t("bow")}[k];
 const g=k==="kneel"||k==="stand"||k==="genuflect"?`<span class="pi svg">${ICONS[k]}</span>`:`<span class="pi mask" style="-webkit-mask-image:url(${ICONS[k==="bow"?"headbow":k]});mask-image:url(${ICONS[k==="bow"?"headbow":k]})"></span>`;
 return `<div class="ico">${g}<small>${esc(lab)}</small></div>`}
/* ---------- the reader ---------- */
function rowHTML(b,r,k,showLa){const sig=r.role==="v"?"℣":r.role==="r"?"℟":"";
 const fmt=(s,isLa)=>{if(b.kind==="pr"&&r.role!=="r"&&(S.pv==="incipit")&&(r.role==="p"||r.first)){const [i,rest]=incipit(s);return i?`<span class="inc">${esc(i)}</span> ${esc(rest)}`:esc(s)}return esc(s)};
 const pre=b.oremus&&(r.role==="p"||r.first)?{la:`<span class="or">${esc(b.oremus.la)}</span> `,vn:`<span class="or">${esc(b.oremus.vn)}</span> `}:{la:"",vn:""};
 const ter=b.ter&&(r.role==="r"||r.role==="p")?` <span class="ter">× 3</span>`:"";
 return `<div class="row ${r.role}"><div class="rl">${k===0&&b.ico?icon(b.ico):""}</div><div class="sg">${sig}</div><div class="tx"><span class="a" lang="la">${pre.la}${fmt(r.la,true)}${ter}</span><span class="b">${pre.vn}${fmt(r.vn,false)}${ter}</span></div></div>`}
function blockHTML(b,i){const cap=S.pv==="rule"&&b.kind==="pr"?`<div class="cap"><span>${esc({ave:"Ave Maria",collect:"Oratio",gloria:"Gloria Patri"}[b.name])}</span></div>`:"";
 return `<div class="blk ${b.kind} ${S.showLa?"":"v"}" data-b="${i}">${cap}${b.rows.map((r,k)=>rowHTML(b,r,k)).join("")}</div>`}
let C=null,ST=[];
function readerHTML(){const s=ST[S.stage];const c=C;const form=c.form==="angelus"?t("ang"):t("reg");const n=["I","II","III","IV","V"][S.stage];
 return `<div class="hd"><span class="eyb">${s.concl?esc(t("concl")).toUpperCase():`${n} · ${esc(s.vn).toUpperCase()}`}</span><h2>${esc(s.la)}</h2></div>
 <div class="body ${S.rec==="group"?"grp you-"+S.part:"solo"} pv-${S.pv}">${s.blocks.map(blockHTML).join("")}</div>
 <div class="cr">${esc(ART[c.art].a)} · <i>${esc(ART[c.art].t)}</i></div>`}
/* ---------- the camera inside one painting ---------- */
let LAYER=0,CUR_ART=null;
function camTo(key,role,inst){const vp=$("#pv");const W=vp.clientWidth,H=vp.clientHeight;const [iw,ih]=DIM[key];const c0=Math.max(W/iw,H/ih);
 const cm=ART[key].cam;let f=role==="w2"?[cm.w[0],Math.min(.6,cm.w[1]+.08),1.06]:cm[role]||cm.w;const [fx,fy,z]=f;const sy=.27;
 const dw=iw*c0*z,dh=ih*c0*z;let x=.5*W-fx*dw,y=sy*H-fy*dh;x=Math.min(0,Math.max(W-dw,x));y=Math.min(0,Math.max(H-dh,y));
 const imgs=$$("#pv .art");
 if(CUR_ART!==key){const nx=imgs[1-LAYER],cu=imgs[LAYER];nx.style.transition="none";nx.src=IMG[key];nx.style.width=(iw*c0)+"px";nx.style.height=(ih*c0)+"px";nx.style.transform=`translate(${x}px,${y}px) scale(${z})`;void nx.offsetWidth;nx.style.transition="";nx.classList.add("on");cu.classList.remove("on");if(inst){cu.style.transition="none"}LAYER=1-LAYER;CUR_ART=key;return}
 const cu=imgs[LAYER];if(inst)cu.style.transition="none";cu.style.width=(iw*c0)+"px";cu.style.height=(ih*c0)+"px";cu.style.transform=`translate(${x}px,${y}px) scale(${z})`;if(inst){void cu.offsetWidth;cu.style.transition=""}}
/* ---------- render the prayer screen ---------- */
function bells(){const s=ST[S.stage];if(C.form!=="angelus"){$("#bells").innerHTML="";return}
 $("#bells").innerHTML=[3,3,3,9].map((n,j)=>`<span class="${j<=s.bells?"on":""}">${"<i></i>".repeat(n)}</span>`).join("")}
function rail(){$("#srail").innerHTML=ST.map((s,i)=>`<button class="${i===S.stage?"on":""}" data-st="${i}" aria-label="${esc(s.vn)}"><i></i></button>`).join("")}
function prayer(first){C=ctx();ST=stages(C);S.stage=Math.min(S.stage,ST.length-1);
 const occ=OCC[S.occ][S.vern];$("#plabel").textContent=`${C.form==="angelus"?t("ang"):t("reg")} · ${occ}`.toUpperCase();
 $("#lang").innerHTML=`<button class="${S.showLa?"on":""}" data-lang="la">LA</button><button class="${S.showLa?"":"on"}" data-lang="vn">${S.vern.toUpperCase()}</button>`;
 bells();rail();camTo(C.art,ST[S.stage].cam,first);{const A=ART[C.art];$("#vcap").innerHTML=`${esc(A.a)} · <i>${esc(A.t)}</i><br>${esc(A.src)}`}
 const rd=$("#reader");if(first){rd.innerHTML=readerHTML();rd.scrollTop=0;fitReader();return}
 rd.classList.add("fade");setTimeout(()=>{rd.innerHTML=readerHTML();rd.scrollTop=0;rd.classList.remove("fade");fitReader()},380)}
function fitReader(){const rd=$("#reader");rd.classList.toggle("scrolls",rd.scrollHeight>rd.clientHeight+2)}
function go(d){const n=S.stage+d;if(n<0||n>=ST.length)return;S.stage=n;save();prayer(false)}
/* ---------- the app home and the phone widget ---------- */
function nextOcc(){const order=["m","n","e"];const i=order.indexOf(S.occ);return order[(i+1)%3]}
function home(){C=ctx();const a=ART[C.art],f=C.form==="angelus";const occ=OCC[S.occ];const nx=OCC[nextOcc()];const d=C.dt;
 $("#hdate").textContent=FR()?`${L10.fr.wd[C.wd]} ${d.getUTCDate()} ${L10.fr.mon[d.getUTCMonth()]}`:`${L10.en.wd[C.wd]} ${d.getUTCDate()} ${L10.en.mon[d.getUTCMonth()]}`;
 $("#hcard").innerHTML=`<div class="himg" style="background-image:url(${IMG[C.art]});background-position:${a.cam.a[0]*100}% ${a.cam.a[1]*100}%"></div><div class="hsh"></div>
  <div class="hin"><span class="eyb">${(f?t("ang"):t("reg")).toUpperCase()} · ${occ[S.vern].toUpperCase()} · ${String(occ.h).padStart(2,"0")}:00</span><b>${f?"Angelus Domini":"Regina cæli, lætare"}</b>
  <div class="hrow"><span class="hpos">${icon(C.posture)}</span><span class="now">${FR()?"Maintenant":"Now"}</span><button class="hbtn" data-open>${FR()?"Prier":"Pray"} ›</button></div></div>`;
 $("#hnext").innerHTML=`<span>${FR()?"Ensuite":"Next"}</span> ${nx[S.vern]} · ${String(nx.h).padStart(2,"0")}:00`;
 $("#wmed").innerHTML=`<div class="wimg" style="background-image:url(${IMG[C.art]});background-position:${a.cam.b[0]*100}% ${a.cam.b[1]*100}%"></div><div class="wsh"></div><div class="win"><span class="wapp">AD ORIENTEM</span><b>${f?t("ang"):t("reg")}</b><span class="wt">${occ[S.vern]} · ${String(occ.h).padStart(2,"0")}:00</span><span class="wpos">${icon(C.posture)}</span>${f?`<span class="wbells">${[3,3,3].map(n=>`<span>${"<i></i>".repeat(n)}</span>`).join("")}</span>`:""}</div>`;
 $("#wsm").innerHTML=`<div class="wimg" style="background-image:url(${IMG[C.art]});background-position:${a.cam.a[0]*100}% ${a.cam.a[1]*100}%"></div><div class="wsh"></div><div class="win"><b>${f?t("ang"):t("reg")}</b><span class="wt">${nx[S.vern]} · ${String(nx.h).padStart(2,"0")}:00</span></div>`}
/* ---------- screens ---------- */
function screen(n,anim){S.screen=n;save();$$(".scrn").forEach(e=>e.classList.toggle("on",e.id==="s-"+n));if(n==="prayer"){prayer(true)}else home();side()}
function settings(open){const sh=$("#sheet");if(!open){sh.classList.remove("on");return}C=ctx();
 const seg=(k,opts)=>`<div class="seg">${opts.map(([v,l])=>`<button data-set="${k}" data-v="${v}" class="${S[k]===v?"on":""}">${l}</button>`).join("")}</div>`;
 sh.querySelector(".in").innerHTML=`<div class="grab"></div>
  <div class="sl">${FR()?"FORME":"FORM"}</div>${seg("form",[["auto",FR()?"Automatique":"Automatic"],["angelus",t("ang")],["regina",t("reg")]])}
  <p class="hint2">${S.form==="auto"?(FR()?`Aujourd’hui : ${C.form==="angelus"?"Angélus":"Regina Cæli"}`:`Today: the ${C.form==="angelus"?"Angelus":"Regina Cæli"}`):""}</p>
  <div class="sl">${FR()?"RÉCITATION":"RECITATION"}</div>${seg("rec",[["solo",FR()?"Seul":"Alone"],["group",FR()?"En groupe":"In a group"]])}
  ${S.rec==="group"?`<div class="sl">${FR()?"VOTRE PARTIE":"YOUR PART"}</div>${seg("part",[["lead",FR()?"℣ Je conduis":"℣ I lead"],["resp",FR()?"℟ Je réponds":"℟ I respond"]])}`:""}
  <div class="sl">${FR()?"TRADUCTION":"TRANSLATION"}</div>${seg("vern",[["en","English"],["fr","Français"]])}
  <div class="sl">${FR()?"CONCLUSION":"CONCLUSION"}</div>${seg("concl",[[true,FR()?"Avec la conclusion historique":"With the historical conclusion"],[false,FR()?"Sans":"Without"]])}
  <button class="done" data-close>${FR()?"Terminé":"Done"}</button>`;sh.classList.add("on")}
/* ---------- side panel (review only) ---------- */
const PRESETS=[["2026-11-11","n","Wednesday, noon"],["2026-11-14","e","Saturday evening"],["2026-11-15","m","Sunday morning"],["2026-12-28","n","Christmastide"],["2027-03-27","m","Holy Saturday, morning"],["2027-03-27","n","Holy Saturday, noon"],["2027-04-04","n","Low Sunday"],["2027-05-22","n","Sat. after Pentecost, noon"],["2027-05-22","e","Sat. after Pentecost, evening"]];
function side(){C=ctx();
 $("#scr").innerHTML=[["widget","Phone home screen"],["home","App · Pray section"],["prayer","The prayer"]].map(([k,n])=>`<button data-screen="${k}" class="${S.screen===k?"on":""}">${n}</button>`).join("");
 $("#date").value=S.date;$("#occ").innerHTML=Object.entries(OCC).map(([k,o])=>`<button data-occ="${k}" class="${S.occ===k?"on":""}">${o.en} · ${String(o.h).padStart(2,"0")}:00</button>`).join("");
 $("#pre").innerHTML=PRESETS.map(([d,o,n])=>`<button data-pre="${d}|${o}" class="${S.date===d&&S.occ===o?"on":""}">${n}</button>`).join("");
 const a=ART[C.art];$("#res").innerHTML=`<b>${C.form==="angelus"?"Angelus":"Regina Cæli"}</b> · ${C.posture==="stand"?"standing":"kneeling"}${C.gesture?` · at <i>Verbum caro</i>: ${C.gesture==="genuflect"?"genuflect":"bow the head"}`:""}<br>${esc(a.a)}, <i>${esc(a.t)}</i> <span class="stt">${esc(a.st)}</span>`;
 $("#pv2").innerHTML=[["incipit","Incipit","The first words in small capitals, like a missal. No box."],["rule","Caption","The prayer’s name between two hairlines above it."],["veil","Shade","A faint golden wash behind the prayer, fading out."]].map(([k,n,d])=>`<button data-pv="${k}" class="${S.pv===k?"on":""}"><b>${n}</b><span>${d}</span></button>`).join("");
 $("#artsel").innerHTML=`<option value="rot">Rotation: dawn, noon, dusk (with candidates)</option><option value="app">Approved only: Champaigne · Rubens</option>`+Object.entries(ART).map(([k,o])=>`<option value="${k}">${o.a} · ${o.t} — ${o.st}</option>`).join("");$("#artsel").value=S.art}
/* ---------- events ---------- */
document.addEventListener("click",e=>{const T=e.target,q=s=>T.closest(s);let x;
 if(x=q("[data-screen]")){screen(x.dataset.screen);return}
 if(x=q("[data-occ]")){S.occ=x.dataset.occ;S.stage=0;save();side();refresh();return}
 if(x=q("[data-pre]")){const [d,o]=x.dataset.pre.split("|");S.date=d;S.occ=o;S.stage=0;save();side();refresh();return}
 if(x=q("[data-pv]")){S.pv=x.dataset.pv;save();side();refresh();return}
 if(x=q("[data-open]")){screen("prayer");return}
 if(x=q("[data-back]")){screen("home");return}
 if(x=q("[data-settings]")){settings(true);return}
 if(x=q("[data-close]")){settings(false);return}
 if(x=q("[data-set]")){let v=x.dataset.v;if(v==="true")v=true;if(v==="false")v=false;S[x.dataset.set]=v;if(x.dataset.set==="form"||x.dataset.set==="concl")S.stage=0;save();settings(true);refresh(true);side();return}
 if(x=q("[data-lang]")){S.showLa=x.dataset.lang==="la";save();$$("#reader .blk").forEach(b=>b.classList.toggle("v",!S.showLa));$$("#lang button").forEach(b=>b.classList.toggle("on",(b.dataset.lang==="la")===S.showLa));return}
 if(x=q("[data-st]")){S.stage=+x.dataset.st;save();prayer(false);return}
 if(x=q("#reader .blk")){x.classList.toggle("v");return}
 if(q("#s-prayer")&&!q("#reader,.top,#srail,#sheet")){$("#s-prayer").classList.toggle("view");return}
 if(q("#wmed,#wsm")){screen("prayer");return}});
document.addEventListener("change",e=>{if(e.target.id==="date"&&e.target.value){S.date=e.target.value;S.stage=0;save();side();refresh()}if(e.target.id==="artsel"){S.art=e.target.value;save();side();refresh()}});
function refresh(keep){if(S.screen==="prayer")prayer(!keep);else home()}
/* vertical navigation: the wheel and the swipe move between stages once the text has nowhere left to scroll */
(()=>{let y0=null,t0=0,lock=0;const can=(dir)=>{const r=$("#reader");return dir>0?r.scrollTop+r.clientHeight<r.scrollHeight-2:r.scrollTop>2};
 document.addEventListener("wheel",e=>{if(S.screen!=="prayer"||!e.target.closest("#s-prayer")||e.target.closest("#sheet"))return;const dir=Math.sign(e.deltaY);if(!dir)return;
  if(e.target.closest("#reader")&&can(dir))return;e.preventDefault();const now=performance.now();if(now<lock||Math.abs(e.deltaY)<12)return;lock=now+700;go(dir)},{passive:false});
 document.addEventListener("pointerdown",e=>{if(S.screen==="prayer"&&e.target.closest("#s-prayer")&&!e.target.closest("#sheet,button")){y0=e.clientY;t0=$("#reader").scrollTop}});
 document.addEventListener("pointerup",e=>{if(y0==null)return;const dy=e.clientY-y0;y0=null;if(Math.abs(dy)<60)return;const dir=dy<0?1:-1;const r=$("#reader");if(e.target.closest("#reader")&&Math.abs(r.scrollTop-t0)>4)return;go(dir)});
 document.addEventListener("keydown",e=>{if(S.screen!=="prayer")return;if(e.key==="ArrowDown"||e.key==="PageDown")go(1);if(e.key==="ArrowUp"||e.key==="PageUp")go(-1)})})();
window.addEventListener("resize",()=>{if(S.screen==="prayer")camTo(C.art,ST[S.stage].cam,true)});
side();screen(S.screen);

