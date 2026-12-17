import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const base="app/src/mass/",reader=read(base+"mass-reader.js"),ui=read("app/src/calendar/calendar-ordo-ui.js");
const slice=(a,b)=>{const i=reader.indexOf(a),j=reader.indexOf(b,i);if(i<0||j<0)throw Error("missing extraction anchor "+a);return reader.slice(i,j)};
const index=JSON.parse(read(base+"propers/index.json")),packs=Object.fromEntries(["2026-11","2026-12"].map(m=>[m,JSON.parse(read(base+"propers/pack-"+m+".json"))]));
let checks=0,loads=0,transfers=0,doorChecks=0;const ok=(v,m)=>{if(!v)throw Error(m);checks++};
const loader=new Function("fetch","S","Q", "let INDEX=null,P=null,DAY=null,VOT=null;"+slice("const PACKS=new Map();","/* ---------- v1.2: votive Masses")+ ";return {loadDay,get P(){return P}}");
for(const date of ["2026-11-02","2026-12-25"])for(const fi of [0,1,2])for(const corrupt of [false,true]){
 const entry=index.dates.find(d=>d.date===date),month=date.slice(0,7),pack=JSON.parse(JSON.stringify(packs[month]));
 if(corrupt)pack.files[entry.files[fi].file]=pack.files[entry.files[(fi+1)%3].file];
 const S={date,fi},Q={};const q=loader(async url=>({json:async()=>url.endsWith("index.json")?index:pack}),S,Q);await q.loadDay();loads++;
 if(corrupt){ok(q.P===null,"corrupt pack must fail closed");ok(S.unavailable==="FORMULARY_IDENTITY_MISMATCH","explicit identity mismatch");}
 else{ok(q.P?.formulary?.index===fi,"selected index");ok(q.P.sourcePath.endsWith("m"+(fi+1)),"source path identity");}
}
const begin=ui.split("\n").find(l=>l.trim().startsWith("begin(){")),missal=ui.split("\n").find(l=>l.trim().startsWith("missal(){"));
const readyCode=ui.slice(ui.indexOf("const MASS_READY_COUNTS="),ui.indexOf("function massAvailabilityLabel("));
const {formularyReady:ready,holyThursdayReview}=new Function(readyCode+";return {formularyReady,holyThursdayReview}")();
for(const fi of [0,1,2])for(const form of ["low","cantata","solemn"])for(const lang of ["en","fr"])for(const follow of ["simple","live","pace"])for(const action of ["begin","missal"]){
 let out=null;const AO={go:(r,p)=>out={r,...p}},S={date:"2026-12-15",doorDate:"2026-11-02",fromCal:true,door:{which:fi,form,trans:lang,follow,asp:false}};
 const fn=new Function("S","ordinaryState","prof","window","AO","formularyReady","holyThursdayReview","return ({"+(action==="begin"?begin:missal)+"})."+action)(S,()=>({sel:{}}),()=>({}),{AO},AO,ready,holyThursdayReview);fn();
 ok(out?.r==="mass"&&out.date==="2026-11-02"&&out.fi===fi,"AO-24 entrance retains exact date/index");
 ok(out.lang===lang&&out.form===form&&out.returnDoor==="calendar","AO-26 entrance context");
 ok(out.mode===(action==="missal"||follow==="pace"?"missal":follow),"reader mode");doorChecks++;
}
const {EMBER_ADVENT,buildAdventEmber}=new Function(read(base+"advent-ember-v131.js").replace(/^export /gm,"")+";return {EMBER_ADVENT,buildAdventEmber}")();
const O=new Function(read(base+"mass-ordinary.data.js").replace(/^export /gm,"")+";return MASS_ORDINARY")(),LIVE_CARDS=new Function(read(base+"schola.data.js").replace(/^export /gm,"")+";return LIVE_CARDS")(),CARD_TITLES_FR=new Function(read(base+"schola.titles-fr.js").replace(/^export /gm,"")+";return CARD_TITLES_FR")(),X=new Function(read(base+"mass-extras.data.js").replace(/^export /gm,"")+";return MASS_EXTRAS")();
const factory=new Function("O","LIVE_CARDS","CARD_TITLES_FR","EMBER_ADVENT","buildAdventEmber","P","S","X",slice("const SLOT_L=","/* ---------- day propers")+slice("function injectDayPropers(block){","/* ---------- rites")+slice("const KIND=","function leonineSeq")+slice("// The curated LIVE cards own individual cues","/* ---------- postures")+'\nfunction T(a,b){return S.lang==="fr"?b:a}\nlet VOT=null,SEQ=[],CARDS=[];\nconst canonWindow=()=>null,lastGospelOmitted=()=>null,aspEligible=()=>false,leonineSeq=()=>[],absolutionSeq=()=>[],afterSeq=()=>[];\nconst window={},root={clientHeight:820},currentReaderAnchor=()=>captureFormAnchor();function render(){}\nbuildSeq();return {get SEQ(){return SEQ},get CARDS(){return CARDS},buildSeq,liveBlockForCard,captureFormAnchor,enterScholaFocus,exitScholaFocus};');
for(const P of Object.values(packs["2026-11"].files).filter(p=>p.date==="2026-11-02"))for(const lang of ["en","fr"])for(const mode of ["simple","live","missal"])for(const [form,solemn,incense] of [["LOW",false,false],["SUNG",false,false],["SUNG",false,true],["SUNG",true,true]])for(const dock of [false,true]){
 const S={form,solemn,incense,lang,mode,omit:"mark",i:5,date:P.date,fi:P.formulary.index,asp:false,dock,dockCol:true,dockH:220,sel:{KYRIE:"MASS_08",GLORIA:"MASS_08",CREDO:"CREDO_03"}};
 const q=factory(O,LIVE_CARDS,CARD_TITLES_FR,EMBER_ADVENT,buildAdventEmber,P,S,X),identity=JSON.stringify([S.date,S.fi,S.form,S.solemn,S.incense,S.lang,S.sel,P.sourcePath]);
 q.enterScholaFocus();transfers++;
 if(form==="LOW"){ok(!S.scholaFocus&&S.mode===mode,"Low Mass must not activate Schola");continue;}
 ok(S.scholaFocus&&S.mode==="live"&&S.dock&&!S.dockCol,"focus activates shared LIVE dock");
 ok(JSON.stringify([S.date,S.fi,S.form,S.solemn,S.incense,S.lang,S.sel,P.sourcePath])===identity,"AO-25 exact active Mass identity");
 const active=q.CARDS.flatMap(c=>c.items.map(i=>q.SEQ[i].b.id));
 ok(!active.includes("AO.SM.B016")&&!active.includes("AO.SM.B027"),"AO-25 no Gloria or Credo");
 S.i=Math.min(q.CARDS.length-1,S.i+1);S.formAnchor=null;const anchor=q.captureFormAnchor(),moved=S.i;
 q.exitScholaFocus();ok(!S.scholaFocus&&S.mode===mode&&S.dock===dock&&S.dockCol===true&&S.dockH===220,"AO-26 restore presentation preference");
 ok(JSON.stringify([S.date,S.fi,S.form,S.solemn,S.incense,S.lang,S.sel,P.sourcePath])===identity,"AO-26 preserve configuration");
 if(mode!=="missal")ok(S.i===moved,"AO-26 preserve current card");else ok(q.CARDS[S.i].items.some(j=>q.liveBlockForCard(q.CARDS[S.i],q.SEQ[j]).units.some(u=>u.c===anchor.cue)),"AO-26 preserve current cue");
}
const router=new Function(read("app/src/app/door-router.js")+";return globalThis.AODoorRouter")();
ok(router.url("scholalive",{date:"2026-11-02",fi:2}).startsWith("mass.html?"),"legacy Schola uses canonical reader");
console.log("PASS "+checks+" AO-24/25/26 assertions; "+loads+" exact/corrupt pack loads, "+doorChecks+" entrance scenarios, "+transfers+" Schola focus scenarios");
