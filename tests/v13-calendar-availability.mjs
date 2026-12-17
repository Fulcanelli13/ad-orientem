import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const ui=read("app/src/calendar/calendar-ordo-ui.js"),mr=read("app/src/mass/mass-reader.js"),pol=read("app/src/calendar/calendar-polish.js"),idx=JSON.parse(read("app/src/mass/propers/index.json")),D=new Function(read("app/src/calendar/home-calendar.data.js")+";return D")();
let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++};
const src=ui.slice(ui.indexOf("const LC={"),ui.indexOf("const PCOL="));
const cal=new Function("let L='en';"+src+";return {lc,massReady,formularyReady,MASS_READY_COUNTS}")();
const select=new Function(mr.slice(mr.indexOf("function selectMassEntry"),mr.indexOf("async function loadDay"))+";return selectMassEntry")();
const keys=new Set(idx.dates.filter(x=>x.status==="READY").map(x=>x.date));
ok(Object.keys(cal.MASS_READY_COUNTS).length===keys.size,"manifest size");
for(const [date,c] of Object.entries(D.compact)){
 ok(cal.massReady(date)===keys.has(date),"calendar availability "+date);
 ok(cal.lc(c[2]).en!=="Not verified","known colour "+date);
}
for(const e of idx.dates){
 ok(cal.MASS_READY_COUNTS[e.date]===e.files.length,"formulary count "+e.date);
 for(let i=0;i<e.files.length;i++){
  ok(cal.formularyReady(e.date,i),"valid index");
  ok(select(idx,e.date,i)?.file===e.files[i].file,"exact file");
 }
 for(const i of [-1,e.files.length,0.5,NaN]){
  ok(!cal.formularyReady(e.date,i),"invalid door index");
  ok(select(idx,e.date,i)===null,"invalid reader index");
 }
}
for(const date of ["2027-03-26","2027-03-27","2027-03-29","2028-01-01"])ok(!cal.massReady(date)&&select(idx,date,0)===null,"no substitute "+date);
for(const date of ["2027-02-10","2027-02-07","2027-02-14","2027-02-21","2027-02-28","2027-03-07","2027-03-14","2027-03-21"])ok(cal.massReady(date)&&D.days[date]&&select(idx,date,0)?.file===date+".json","new date qualified "+date);
for(const date of ["2027-03-28","2027-04-04"])ok(cal.massReady(date)&&!D.days[date],"packed date reachable despite compact-only snapshot");
ok(cal.lc("rv").en==="Red / Violet"&&cal.lc("bv").en==="Black / Violet"&&cal.lc("vw").en==="Violet / White","combined colours");
ok(cal.lc("pv").en==="Rose or Violet","optional rose");
ok(cal.lc("?").en==="Not verified","unknown not green");
ok(select(idx,"2026-12-25",0,{requiemOnly:true})===null,"no requiem substitution");
ok(select(idx,"2026-11-02",2,{requiemOnly:true})?.file==="2026-11-02-3.json","explicit requiem");
for(const name of ["begin","missal"]){
 const line=ui.split("\n").find(x=>x.trim().startsWith(name+"(){"));
 for(const date of ["2026-12-25","2026-11-02","2027-03-28","2027-02-07","2027-02-14","2027-02-21","2027-02-28","2027-03-07","2027-03-14","2027-02-10","2027-03-21"])for(const i of [0,1,2,3])for(const lang of ["en","fr"]){
  let result=null;const AO={go:(r,p)=>result={r,p}};
  const S={date,doorDate:date,door:{form:"cantata",which:i,trans:lang,incense:false,asp:false,after:"brief"}};
  new Function("S","ordinaryState","prof","window","AO","formularyReady","holyThursdayReview","return ({"+line+"})["+JSON.stringify(name)+"]")(S,()=>({sel:{}}),()=>({}),{AO},AO,cal.formularyReady,id=>id==="2027-03-25"&&cal.massReady(id))();
  ok(!!result===cal.formularyReady(date,i),"door gate");
  if(result)ok(result.p.date===date&&result.p.fi===i&&result.p.lang===lang&&result.p.asp===0,"exact settings handoff");
 }
}
ok(pol.includes('massReady(id)?'),"Ordo actual availability");ok(mr.includes('if(!P){\n   SEQ=[];CARDS=[];'),"reader blocks missing day");new Function(ui);new Function(pol);
console.log("PASS "+n+" calendar availability assertions");

let ashChecks=0;for(const name of ["begin","missal"])for(const afterAshes of [false,true])for(const date of ["2027-02-10","2027-02-14"]){
 const line=ui.split("\n").find(x=>x.trim().startsWith(name+"(){"));let result=null;const AO={go:(r,p)=>result={r,p}},S={date,doorDate:date,door:{form:"cantata",which:0,trans:"en",incense:true,asp:false,afterAshes,after:"brief"}};
 new Function("S","ordinaryState","prof","window","AO","formularyReady","holyThursdayReview","return ({"+line+"})["+JSON.stringify(name)+"]")(S,()=>({sel:{}}),()=>({}),{AO},AO,cal.formularyReady,id=>id==="2027-03-25"&&cal.massReady(id))();
 if(result?.p.ashes!==(date==="2027-02-10"&&afterAshes?1:0))throw Error("Ash Wednesday handoff");ashChecks++;
}
console.log("PASS "+ashChecks+" explicit ashes handoff checks");
let palmChecks=0;for(const name of ["begin","missal"])for(const afterPalms of [false,true])for(const passionMinisters of [false,true])for(const form of ["low","cantata","solemn"])for(const date of ["2027-03-21","2027-03-14"])for(const available of [false,true]){
 const line=ui.split("\n").find(x=>x.trim().startsWith(name+"(){"));let result=null;const AO={go:(r,p)=>result={r,p}},S={date,doorDate:date,door:{form,which:0,trans:"en",incense:true,asp:true,afterPalms,passionMinisters,after:"brief"}};
 new Function("S","ordinaryState","prof","window","AO","formularyReady","holyThursdayReview","return ({"+line+"})["+JSON.stringify(name)+"]")(S,()=>({sel:{}}),()=>({}),{AO},AO,()=>available,id=>id==="2027-03-25"&&available)();
 if(!available){if(result)throw Error("Palm gate");}else if(result?.p.palms!==(date==="2027-03-21"&&afterPalms?1:0)||result?.p.passionMinisters!==(date==="2027-03-21"&&form!=="low"&&passionMinisters?1:0))throw Error("Palm parameters");
 palmChecks++;
}console.log("PASS "+palmChecks+" gated Palm Sunday entrance checks (availability simulated)");

let shortDoorChecks=0;
for(const name of ["begin","missal"])for(const afterPalms of [false,true])for(const shortPalm of [false,true])for(const form of ["low","cantata","solemn"])for(const date of ["2027-03-21","2027-03-14"])for(const available of [false,true]){
 const line=ui.split("\n").find(x=>x.trim().startsWith(name+"(){"));let result=null;const AO={go:(r,p)=>result={r,p}},S={date,doorDate:date,door:{form,which:0,trans:"en",incense:true,asp:true,afterPalms,shortPalm,after:"brief"}};
 new Function("S","ordinaryState","prof","window","AO","formularyReady","holyThursdayReview","return ({"+line+"})["+JSON.stringify(name)+"]")(S,()=>({sel:{}}),()=>({}),{AO},AO,()=>available,id=>id==="2027-03-25"&&available)();
 if(!available){if(result)throw Error("short Gospel gate");}else if(result?.p.shortPalm!==(date==="2027-03-21"&&form==="low"&&!afterPalms&&shortPalm?1:0))throw Error("short Gospel parameters");
 shortDoorChecks++;
}console.log("PASS "+shortDoorChecks+" alternate Gospel entrance checks (availability simulated)");

let riteDoor=0;
for(const name of ["begin","missal"])for(const palmsRite of [false,true])for(const afterPalms of [false,true])for(const shortPalm of [false,true])for(const form of ["low","cantata","solemn"])for(const date of ["2027-03-21","2027-03-14","2027-03-25"]){
 const line=ui.split("\n").find(x=>x.trim().startsWith(name+"(){"));let result=null;const AO={go:(r,p)=>result={r,p}},S={date,doorDate:date,door:{form,which:0,trans:"en",incense:true,asp:true,palmsRite,afterPalms,shortPalm,after:"brief"}};
 new Function("S","ordinaryState","prof","window","AO","formularyReady","holyThursdayReview","return ({"+line+"})["+JSON.stringify(name)+"]")(S,()=>({sel:{}}),()=>({}),{AO},AO,cal.formularyReady,id=>id==="2027-03-25"&&cal.massReady(id))();
 if(!cal.formularyReady(date,0)){if(result)throw Error("rite gate");}
 else if(result?.p.palmsRite!==(date==="2027-03-21"&&palmsRite?1:0)||result?.p.palms!==(date==="2027-03-21"&&!palmsRite&&afterPalms?1:0)||result?.p.shortPalm!==(date==="2027-03-21"&&form==="low"&&!palmsRite&&!afterPalms&&shortPalm?1:0))throw Error("rite parameters");
 riteDoor++;
}console.log("PASS "+riteDoor+" actual calendar Palm rite handoff checks");
ok(idx.dates.find(x=>x.date==="2027-03-21")?.reviewOnly===true&&D.days["2027-03-21"].reviewOnly===true,"review flag");

ok(cal.massReady("2027-03-25")&&select(idx,"2027-03-25",0)?.file==="2027-03-25.json"&&idx.dates.find(x=>x.date==="2027-03-25")?.reviewOnly===true,"Holy Thursday exact review-only availability");
