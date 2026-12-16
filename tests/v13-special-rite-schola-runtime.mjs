import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const get=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const base="app/src/mass/",reader=get(base+"mass-reader.js"),X=new Function(get(base+"mass-extras.data.js").replace(/^export /gm,"")+";return MASS_EXTRAS")();
const cut=(a,b)=>{const i=reader.indexOf(a),j=reader.indexOf(b,i);assert.ok(i>=0&&j>i);return reader.slice(i,j)};
const model=new Function("X","S","T","CARDS","SEQ","liveBlockForCard",cut("const KIND=","function leonineSeq")+cut("const ABS_FR=","function afterSeq")+cut("function specialDockModel(","function drawDock(")+";return {aspergesSeq,absolutionSeq,specialDockModel,dockModel}");
let configurations=0,checks=0,stages=0;
const eq=(a,b)=>{assert.deepEqual(a,b);checks++};
const ok=a=>{assert.ok(a);checks++};
const bell=JSON.parse(get("data/research/1962-cross-rite-bell-cue-inventory.v1.json"));
for(const id of ["ASPERGES","PALM","REQUIEM_ABSOLUTION"])eq(bell.specialRites.find(x=>x.id===id).automaticNewBellCue,false);
for(const lang of ["en","fr"]){
 const T=(en,fr)=>lang==="fr"?fr:en;
 const run=(S,make,verify)=>{
  const CARDS=[],SEQ=[],m=model(X,S,T,CARDS,SEQ,(c,x)=>x);SEQ.push(...make(m));CARDS.push(...SEQ.map((x,i)=>({items:[i],title:x.b.titleT})));
  configurations++;
  for(const [i,x] of SEQ.entries()){const d=m.dockModel(i);eq(d.rite,true);eq(d.scores,[]);stages++;verify(x,d);}
 };
 const dates=Object.entries(X.asperges.seasonByIndexedSunday),find=(p,g)=>dates.find(([,x])=>!!x.paschaltide===p&&!!x.omitGloriaPatri===g)?.[0];
 for(const [paschal,passion] of [[false,false],[true,false],[false,true]]){
  const date=find(paschal,passion);ok(date);
  run({lang,date},m=>m.aspergesSeq(),(x,d)=>{
   if(x.b.id.endsWith("R02")){eq(d.units,x.units.filter(u=>u.la).map(u=>u.la));ok(d.chant);ok(d.units[0].startsWith(paschal?"Vidi aquam":"Asperges me"));eq(d.units[0],d.units.at(-1));if(passion)ok(!d.units.some(t=>t.startsWith("Glória Patri")));}
   else if(x.b.id.endsWith("R04")){eq(d.units,x.units.filter(u=>u.k==="USER_RESPONSE").map(u=>u.la));ok(d.responses&&!d.chant);}
   else eq(d.units,[]);
  });
 }
 for(const body of [false,true])for(const proc of [false,true]){
  run({lang,body,proc},m=>{const seq=m.absolutionSeq();eq(seq.some(x=>x.b.id.endsWith("R05")),body&&proc);eq(seq.some(x=>x.b.id.endsWith("R02")),body);return seq},(x,d)=>{
   if(x.b.id.endsWith("R03")||x.b.id.endsWith("R05")){eq(d.units,x.units.filter(u=>u.la).map(u=>u.la));ok(d.chant);}
   else {eq(d.units,x.units.filter(u=>u.k==="USER_RESPONSE").map(u=>u.la));eq(d.chant,false);}
  });
 }
 // Exact source payloads used by the native Ash/Palm prefix projection.
 for(const [month,date,field,extra] of [["2027-02","2027-02-10","ashRite","ash-rite"],["2027-03","2027-03-21","palmRite","palm-rite"]]){
  const p=JSON.parse(get(base+"propers/pack-"+month+".json")).files[date+".json"];
  for(const solemn of [false,true]){
   const S={lang,form:"SUNG",solemn};
   run(S,()=>p.special[field].cards.filter(c=>!(c.solemnOnly&&!solemn)&&!(c.nonSolemnOnly&&solemn)).map(c=>({b:{id:c.id,extra,rite:c,titleT:T(...c.title)},units:c.units.filter(u=>u.la&&u.kind!=="HEADING"&&u.kind!=="RUBRIC").map(u=>{const speaker=u.speaker==="RITE_CHANT"?"SCHOLA":u.speaker;return {c:u.id,la:u.la,riteSpeaker:speaker,k:u.kind==="PRIVATE"?"PRIEST_PRIVATE":u.kind==="RESPONSE"||u.kind==="REFRAIN"&&speaker==="ALL"?"USER_RESPONSE":speaker==="SCHOLA"?"SCHOLA_PUBLIC":"PUBLIC_TEXT"}})})),(x,d)=>{
    eq(d.units,x.units.filter(u=>u.k==="SCHOLA_PUBLIC"||x.b.rite.schola&&u.riteSpeaker==="ALL"||u.k==="USER_RESPONSE").map(u=>u.la));
    ok(!d.units.some(v=>x.units.some(u=>u.la===v&&u.k==="PRIEST_PRIVATE")));
   });
  }
 }
}
console.log("PASS "+checks+" special-rite Schola assertions, "+configurations+" configurations, "+stages+" native stages");
