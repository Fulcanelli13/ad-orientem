// Generate ONLY an ephemeral native-review pack from the actual resolver artifact.
// The older year is evidence only; do not extend the branch's supported calendar.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {HOLY_THURSDAY_CANON_1962} from "../src/mass/reader-holy-thursday-canon.js";
const root="artifacts/v131-holy-thursday-source/",base="app/src/mass/propers/",date="2027-03-25",file=date+".json";
const get=p=>JSON.parse(readFileSync(p,"utf8")),put=(p,d)=>writeFileSync(p,JSON.stringify(d,null,2)+"\n");
const report=get(root+"report.json"),x=get(root+date+"-source.json"),p=x.proper;
assert.ok(report.length===2&&report.every(r=>r.holds.length===0&&r.blank.length===0&&r.rows===15));
assert.equal(x.principal,"tempora:Quad6-4r:1:w");assert.equal(p.sourcePath,"Tempora/Quad6-4r");
assert.equal(p.showGloria,true);assert.equal(p.showCredo,false);assert.equal(p.rank,"I class");assert.equal(p.color,"White");
assert.equal(x.slots.ALLELUIA_TRACT_SEQUENCE.status.en,"NOT_APPLICABLE");
assert.match(x.slots.PREFACE.paras.SUNG[0].la,/in ligno Crucis/);
const mass={date,formulary:{index:0,options:["Mass of the Lord's Supper"]},name:"Holy Thursday · Mass of the Lord's Supper",nameFr:"Jeudi saint · Messe de la Cène du Seigneur",rank:p.rank,color:p.color,sourcePath:p.sourcePath,riteProfile:"ordinary_mass",isRequiem:false,showGloria:true,showCredo:false,ordoGloria:true,ordoCredo:false,commemorations:[],preface:{status:"MATCH",heading:"De Cruce",source:"Source rules Prefatio=Quad5"},slots:x.slots,source:{reviewOnly:true,path:p.sourcePath,resolver:"AO_RUNTIME_V8 + recoverReaderProperOmissions + properToReaderSlots + composeProperReaderParagraphs; review artifact only",revisions:p.sourceRevisions},special:{schema:"AO_HT_MASS_REVIEW_V1",canon:HOLY_THURSDAY_CANON_1962.cueOverrides}};
const idx=get(base+"index.json"),pack=get(base+"pack-2027-03.json");
assert.ok(!idx.dates.some(d=>d.date===date)&&!pack.files[file],"Do not overwrite existing Proper");
idx.dates.push({date,status:"READY",reviewOnly:true,name:mass.name,nameFr:mass.nameFr,color:"White",requiem:false,files:[{file,label:mass.name}],defaultIndex:0});
idx.dates.sort((a,b)=>a.date.localeCompare(b.date));pack.files[file]=mass;
put(base+file,mass);put(base+"index.json",idx);put(base+"pack-2027-03.json",pack);
put(root+"native-review-pack.json",mass);
console.log("PASS ephemeral exact Holy Thursday native pack generated; no tracked index promotion");
