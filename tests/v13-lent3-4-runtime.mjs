import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const base="app/src/mass/propers/",reader=read("app/src/mass/mass-reader.js"),mod=read("app/src/mass/advent-ember-v131.js"),ordinary=read("app/src/mass/mass-ordinary.data.js"),schola=read("app/src/mass/schola.data.js"),titles=read("app/src/mass/schola.titles-fr.js");
const {EMBER_ADVENT,buildAdventEmber}=new Function(mod.replace(/^export /gm,"")+";return {EMBER_ADVENT,buildAdventEmber}")();
const O=new Function(ordinary.replace(/^export /gm,"")+";return MASS_ORDINARY")(),LIVE_CARDS=new Function(schola.replace(/^export /gm,"")+";return LIVE_CARDS")(),CARD_TITLES_FR=new Function(titles.replace(/^export /gm,"")+";return CARD_TITLES_FR")();
const slice=(a,b)=>reader.slice(reader.indexOf(a),reader.indexOf(b,reader.indexOf(a)));
const run=new Function("O","LIVE_CARDS","CARD_TITLES_FR","EMBER_ADVENT","buildAdventEmber","P","S",slice("const SLOT_L=","/* ---------- day propers")+slice("function injectDayPropers(block){","/* ---------- rites")+slice("// The curated LIVE cards own individual cues","/* ---------- postures")+'\nfunction T(a,b){return S.lang==="fr"?b:a}\nlet VOT=null,SEQ=[],CARDS=[];\nconst canonWindow=()=>null,lastGospelOmitted=()=>null,aspEligible=()=>false,aspergesSeq=()=>[],leonineSeq=()=>[],absolutionSeq=()=>[],afterSeq=()=>[];\nbuildSeq();return {SEQ,CARDS};');
let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++};
const idx=JSON.parse(read(base+"index.json")),ui=read("app/src/calendar/calendar-ordo-ui.js"),D=new Function(read("app/src/calendar/home-calendar.data.js")+";return D")();
let configurations=0;
for(const [date,ep,go,tract,lines,color] of [
 ["2027-02-28","Ephes 5:1-9","Luc 11:14-28","Ad te levávi",5,"Violet"],
 ["2027-03-07","Gal 4:22-31","Joann 6:1-15","Qui confídunt",3,"Rose (or Violet)"]
]){
 const P=JSON.parse(read(base+date+".json")),packed=JSON.parse(read(base+"pack-"+date.slice(0,7)+".json")).files[date+".json"];
 ok(JSON.stringify(P)===JSON.stringify(packed),"pack parity");
 ok(idx.dates.find(x=>x.date===date)?.files[0].file===date+".json","index");
 ok(JSON.parse(ui.match(/const MASS_READY_COUNTS=(.+);/)[1])[date]===1,"door");
 ok(D.days[date].en===P.name&&!D.days[date].g&&D.days[date].cr,"preview");
 ok(P.color===color&&D.days[date].c===(date.endsWith("07")?"pv":"v"),"color");
 for(const [form,solemn,incense] of [["LOW",false,false],["SUNG",false,false],["SUNG",false,true],["SUNG",true,true]])for(const lang of ["en","fr"])for(const mode of ["live","missal"]){
  const {SEQ,CARDS}=run(O,LIVE_CARDS,CARD_TITLES_FR,EMBER_ADVENT,buildAdventEmber,P,{form,solemn,incense,mode,lang,omit:"hide",i:0});configurations++;
  const has=id=>SEQ.some(x=>x.b.id===id),slot=k=>SEQ.find(x=>x.b.slot===k);
  ok(!has("AO.SM.B016")&&has("AO.SM.B027"),"Gloria/Credo");
  ok(has("AO.SM.B003"),"Psalm 42 retained before Passiontide");
  for(const k of Object.keys(P.slots))ok(!!slot(k)&&slot(k).units.every(u=>u.la&&u.v||u.note||u.rub),"slot "+k);
  const g=slot("GRADUAL"),tr=slot("ALLELUIA_TRACT_SEQUENCE");
  ok(SEQ.indexOf(tr)===SEQ.indexOf(g)+1,"chant order");ok(!/Tractus|Allelúja/.test(g.units[0].la)&&tr.units[0].la.includes(tract),"distinct Tract");
  ok(CARDS.flatMap(c=>c.items).filter(i=>SEQ[i]===tr).length===1,"one LIVE ownership");
  for(const k of ["COLLECT_SET","POSTCOMMUNION_SET"])ok(slot(k).units.filter(u=>/^℟\. Amen\./.test(u.la||"")).length===1,"one Amen");
  ok(!/per ómnia sǽcula sæculórum\. Amen\.$/.test(slot("SECRET_SET").units[0].la),"Secret boundary");
  ok(slot("EPISTLE_OR_LESSON").units[0].la.includes(ep),"Epistle");ok(slot("GOSPEL").units[0].la.includes(go),"Gospel");
  if(form==="SUNG")ok(CARDS.find(c=>c.items.some(i=>SEQ[i]===tr)).title===(lang==="fr"?"Graduel · Trait":"Gradual · Tract"),"card title");
 }
 ok(P.preface.heading==="de Quadragesima"&&P.preface.clause==="486_A","Lent Preface");
 for(const form of ["LOW","SUNG"])for(const lang of ["la","en","fr"])ok(P.slots.ALLELUIA_TRACT_SEQUENCE.paras[form][0][lang].split("\n").length===lines,"complete Tract");
}
console.log("PASS "+n+" Lent III/IV runtime sequence assertions across "+configurations+" configurations");
