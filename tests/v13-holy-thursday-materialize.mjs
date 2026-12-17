// Generate ONLY an ephemeral native-review pack from the actual resolver artifact.
// The older year is evidence only; do not extend the branch's supported calendar.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {buildHolyThursdayPostPayload} from "../src/mass/reader-holy-thursday-post.js";
import {MANDATUM_1962} from "../src/mass/reader-holy-thursday-mandatum.js";
import {validateMandatumSource} from "../src/mass/reader-holy-thursday-mandatum-events.js";
import {HOLY_THURSDAY_CANON_1962} from "../src/mass/reader-holy-thursday-canon.js";
const root="artifacts/v131-holy-thursday-source/",base="app/src/mass/propers/",date="2027-03-25",file=date+".json";
const get=p=>JSON.parse(readFileSync(p,"utf8")),put=(p,d)=>writeFileSync(p,JSON.stringify(d,null,2)+"\n");
const report=get(root+"report.json"),x=get(root+date+"-source.json"),p=x.proper;
assert.ok(report.length===2&&report.every(r=>r.holds.length===0&&r.blank.length===0&&r.rows===15));
assert.equal(x.principal,"tempora:Quad6-4r:1:w");assert.equal(p.sourcePath,"Tempora/Quad6-4r");
assert.equal(p.showGloria,true);assert.equal(p.showCredo,false);assert.equal(p.rank,"I class");assert.equal(p.color,"White");
assert.equal(x.slots.ALLELUIA_TRACT_SEQUENCE.status.en,"NOT_APPLICABLE");
assert.match(x.slots.PREFACE.paras.SUNG[0].la,/in ligno Crucis/);
// Exact source-backed display corrections; retain the downloaded raw source unchanged.
const passion=get(base+"2027-03-14.json");
const edits=[];
for(const form of ["LOW","SUNG"]){
 const c=x.slots.COLLECT_SET.paras[form][0],suffix="\nWho liveth and reigneth with Thee in the unity of the Holy Ghost, God, world without end.";
 const first="Who with Thee liveth and reigneth in the unity of the Holy Ghost, God, world without end.";
 assert.ok(c.en.endsWith(first+suffix),"English duplicate ending source shape changed");
 c.en=c.en.slice(0,-suffix.length);edits.push({form,cue:c.id,language:"en",reason:"Remove exact duplicate conclusion",source:"single Latin and French conclusion"});
 const f=x.slots.PREFACE.paras[form][0],w=passion.slots.PREFACE.paras[form][0];
 assert.equal(f.la,w.la,"Holy Cross Preface Latin must match in full");assert.equal(f.en,w.en,"English witness must match in full");
 assert.ok(f.fr.includes("et que celui qui triomphait sur un arbre par le Christ notre Seigneur.")&&w.fr.includes("fût aussi vaincu par le bois, par le Christ notre Seigneur."),"French omission witness changed");
 f.fr=w.fr;edits.push({form,cue:f.id,language:"fr",reason:"Restore missing clause from same Latin Preface",source:"2027-03-14.json"});
}
const source=get("data/mass/special-days-core.v1.1.json").optional_inserts.HOLY_THURSDAY_MANDATUM;validateMandatumSource(source);
const postGraph=get("data/mass/special-days-extension.v1.3.json").graphs.HT_POST;
const postPayload=get("data/presentation/reader-holy-thursday-post.v1.json");
const post=buildHolyThursdayPostPayload({graph:postGraph,payload:postPayload});
const translation=get("reviews/v1.3.1/holy-thursday-post-translations.json");
const sourceRows=post.cards.flatMap(c=>c.paragraphs.map(p=>[p.id,p.latin]));
assert.equal(createHash("sha256").update(JSON.stringify(sourceRows)).digest("hex"),translation.latinRowSHA256,"Exact Latin source changed; retranslate before use");
assert.deepEqual(Object.keys(translation.rows),sourceRows.map(x=>x[0]));
assert.deepEqual(translation.rows["HT-R05-A1"],translation.rows["HT-R05-A2"]);
const postCards=post.cards.map(c=>({...c,paragraphs:c.paragraphs.map(p=>{const v=translation.rows[p.id];assert.ok(v.en.trim()&&v.fr.trim());return {...p,...v}})}));
const mass={date,formulary:{index:0,options:["Mass of the Lord's Supper"]},name:"Holy Thursday · Mass of the Lord's Supper",nameFr:"Jeudi saint · Messe de la Cène du Seigneur",rank:p.rank,color:p.color,sourcePath:p.sourcePath,riteProfile:"ordinary_mass",isRequiem:false,showGloria:true,showCredo:false,ordoGloria:true,ordoCredo:false,commemorations:[],preface:{status:"MATCH",heading:"De Cruce",source:"Source rules Prefatio=Quad5"},slots:x.slots,source:{reviewOnly:true,path:p.sourcePath,resolver:"AO_RUNTIME_V8 + recoverReaderProperOmissions + properToReaderSlots + composeProperReaderParagraphs; review artifact only",revisions:p.sourceRevisions},special:{schema:"AO_HT_MASS_REVIEW_V1",canon:HOLY_THURSDAY_CANON_1962.cueOverrides,mandatum:{schema:"AO_HT_MANDATUM_REVIEW_V1",events:source.events,returnTarget:source.return_target,texts:MANDATUM_1962.texts,status:MANDATUM_1962.status},post:{schema:"AO_HT_POST_REVIEW_V1",cards:postCards,source:postPayload.source,translationStatus:translation.status,translationSource:translation.latinSource,latinRowSHA256:translation.latinRowSHA256}},editorialCorrections:edits};
const idx=get(base+"index.json"),pack=get(base+"pack-2027-03.json");
// After review-only promotion, verify the committed copies against fresh source recovery.
// Never overwrite a tracked pack or silently substitute a different Mass.
const entry=idx.dates.find(d=>d.date===date);
assert.ok(entry?.reviewOnly===true&&entry.status==="READY"&&entry.files.length===1&&entry.files[0].file===file);
assert.deepEqual(get(base+file),mass,"Committed Holy Thursday file differs from source recovery");
assert.deepEqual(pack.files[file],mass,"Committed Holy Thursday month pack differs from source recovery");
put(root+"native-review-pack.json",mass);
// The actual shell has a generated availability mirror. Update only the
// ephemeral checkout, leaving the tracked calendar readiness untouched.
const ui="app/src/calendar/calendar-ordo-ui.js";
const old=readFileSync(ui,"utf8"),match=old.match(/const MASS_READY_COUNTS=(\{[^\n]+\});/);
assert.ok(match,"calendar readiness mirror missing");const counts=JSON.parse(match[1]);assert.equal(counts[date],1);
assert.equal(createHash("sha256").update(readFileSync(base+file)).digest("hex"),"e89e1033ed8a787cbdfe9c1ab998c4f31c1ad914955802dbb4f77ead3bc41a70","Qualified pack bytes changed");
console.log("PASS committed review-only Holy Thursday pack matches exact recovery and availability mirror");
