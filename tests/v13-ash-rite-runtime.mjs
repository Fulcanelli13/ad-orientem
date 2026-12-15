import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const base="app/src/mass/propers/",reader=read("app/src/mass/mass-reader.js"),mod=read("app/src/mass/advent-ember-v131.js"),ordinary=read("app/src/mass/mass-ordinary.data.js"),schola=read("app/src/mass/schola.data.js"),titles=read("app/src/mass/schola.titles-fr.js");
const {EMBER_ADVENT,buildAdventEmber}=new Function(mod.replace(/^export /gm,"")+";return {EMBER_ADVENT,buildAdventEmber}")();
const O=new Function(ordinary.replace(/^export /gm,"")+";return MASS_ORDINARY")(),LIVE_CARDS=new Function(schola.replace(/^export /gm,"")+";return LIVE_CARDS")(),CARD_TITLES_FR=new Function(titles.replace(/^export /gm,"")+";return CARD_TITLES_FR")();
const slice=(a,b)=>reader.slice(reader.indexOf(a),reader.indexOf(b,reader.indexOf(a)));
const run=new Function("O","LIVE_CARDS","CARD_TITLES_FR","EMBER_ADVENT","buildAdventEmber","P","S",slice("const SLOT_L=","/* ---------- day propers")+slice("function injectDayPropers(block){","/* ---------- rites")+slice("// The curated LIVE cards own individual cues","/* ---------- postures")+'\nfunction T(a,b){return S.lang==="fr"?b:a}\nlet VOT=null,SEQ=[],CARDS=[];\nconst canonWindow=()=>null,lastGospelOmitted=()=>null,aspEligible=()=>false,aspergesSeq=()=>[],leonineSeq=()=>[],absolutionSeq=()=>[],afterSeq=()=>[];\nbuildSeq();return {SEQ,CARDS};');

let n=0,configs=0;const ok=(v,m)=>{if(!v)throw Error(m);n++};
const P=JSON.parse(read(base+"2027-02-10.json")),other=JSON.parse(read(base+"2027-02-14.json"));
ok(JSON.stringify(P)===JSON.stringify(JSON.parse(read(base+"pack-2027-02.json")).files[P.date+".json"]),"pack parity");
ok(JSON.stringify(P.special.ashRite)===JSON.stringify(JSON.parse(read("reviews/v1.3.1/seasonal/2027-02-10-ash-rite-candidate.json"))),"candidate parity");
const print=new Function(slice("function seasonalPrintBlock","function renderPrint")+";return seasonalPrintBlock")();
for(const day of [P,other])for(const [form,solemn,incense] of [["LOW",false,false],["SUNG",false,false],["SUNG",false,true],["SUNG",true,true]])for(const lang of ["en","fr"])for(const mode of ["live","missal"])for(const [ashesRite,afterAshes] of [[false,false],[false,true],[true,false],[true,true]]){
 const {SEQ,CARDS}=run(O,LIVE_CARDS,CARD_TITLES_FR,EMBER_ADVENT,buildAdventEmber,day,{form,solemn,incense,mode,lang,omit:"hide",ashesRite,afterAshes,i:0});configs++;
 const included=day===P&&ashesRite,after=day===P&&(ashesRite||afterAshes),rite=SEQ.filter(x=>x.b.extra==="ash-rite");
 ok(rite.length===(included?14:0),"exact date and choice");
 const entry=SEQ.findIndex(x=>x.b.id==="X.ASH.ENTRY");ok((entry>=0)===after,"handoff condition");ok(SEQ.some(x=>x.b.id==="AO.SM.B003")===!after,"foot prayers");
 if(included){
  ok(entry===14,"handoff exactly after prefix");ok(rite.every((x,i)=>SEQ[i]===x),"prefix contiguous");
  for(const [i,x] of rite.entries()){
   ok(x.b.id===P.special.ashRite.cards[i].id,"source order");ok(CARDS.filter(c=>c.items.includes(i)).length===1,"single ownership");ok(CARDS[i].items.length===1&&CARDS[i].items[0]===i,"dedicated card");
   ok(x.units.every(u=>u.rub||u.head||u.la&&u.v),"language coverage");ok(print(x,day.sourcePath),"print inclusion");
   if(x.b.rite.stage==="DISTRIBUTION")ok(x.b.posture===null,"personal not congregation posture");
   if(P.special.ashRite.cards[i].schola)ok(x.units.filter(u=>u.la).every(u=>u.riteSpeaker===(form==="LOW"?"PRIEST":"SCHOLA")),"chant role");
  }
  ok(rite.some(x=>x.b.id==="X.ASH.RITE.INCENSE"),"rite incense independent of Mass");
  ok(rite.flatMap(x=>x.units).filter(u=>u.la==="℟. Amen.").length===5,"five prayer Amens");
  ok(rite.flatMap(x=>x.units).filter(u=>u.la==="℣. Orémus.").length===5,"five invitations");
 }
}
console.log("PASS "+n+" Ash rite runtime assertions across "+configs+" configurations");
const ui=read("app/src/calendar/calendar-ordo-ui.js");
let doors=0;for(const name of ["begin","missal"])for(const ashesRite of [false,true])for(const afterAshes of [false,true])for(const date of ["2027-02-10","2027-02-14"])for(const available of [false,true]){
 const line=ui.split("\n").find(x=>x.trim().startsWith(name+"(){"));let result=null;const AO={go:(r,p)=>result={r,p}},S={date,doorDate:date,door:{form:"cantata",which:0,trans:"en",incense:true,asp:false,ashesRite,afterAshes,after:"brief"}};
 new Function("S","ordinaryState","prof","window","AO","formularyReady","return ({"+line+"})["+JSON.stringify(name)+"]")(S,()=>({sel:{}}),()=>({}),{AO},AO,()=>available)();
 if(!available){if(result)throw Error("availability");}else if(result.p.ashesRite!==(date==="2027-02-10"&&ashesRite?1:0)||result.p.ashes!==(date==="2027-02-10"&&afterAshes&&!ashesRite?1:0))throw Error("Ash handoff");
 doors++;
}console.log("PASS "+doors+" Ash entrance checks (availability simulated)");
