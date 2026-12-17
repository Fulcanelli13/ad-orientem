import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {projectGoodFridayOpening} from "../app/src/mass/good-friday-opening-v131.js";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const graph=JSON.parse(read("data/mass/special-days-core.v1.1.json")).graphs.GF;
const payload=JSON.parse(read("data/presentation/reader-good-friday.v1.json"));
assert.equal(read("app/src/mass/reader-good-friday.js"),read("src/mass/reader-good-friday.js"));
assert.deepEqual(JSON.parse(read("app/data/mass/special-days-core.v1.1.json")).graphs.GF,graph);
assert.equal(read("app/data/presentation/reader-good-friday.v1.json"),read("data/presentation/reader-good-friday.v1.json"));
const model=projectGoodFridayOpening({graph,payload}),cards=model.cards;
assert.equal(model.sourceRecordCount,56);assert.equal(model.completeRite,false);assert.equal(model.ordinaryMassGraphActive,false);
assert.equal(cards.length,61);
assert.deepEqual([...new Set(cards.map(c=>c.eventId))],graph.slice(0,47).filter(g=>g.id!=="GF-VEN-650").map(g=>g.id));
for(const c of cards)assert.equal(c.posture,graph.find(g=>g.id===c.eventId).posture_state);
const rows=cards.flatMap(c=>c.rows);assert.equal(rows.length,new Set(rows.map(r=>r.id)).size);
assert.deepEqual(cards.filter(c=>c.eventId==="GF-OPEN-030").flatMap(c=>c.rows.map(r=>r.latin)),[payload.opening.collect]);
assert.equal(cards.find(c=>c.eventId==="GF-OPEN-020").rows.length,0);assert.equal(cards.find(c=>c.eventId==="GF-OPEN-040").rows.length,0);
for(const [id,want] of [["GF-LESS-120",["GF-L1-O"]],["GF-LESS-130",["GF-L1-K"]],["GF-LESS-140",["GF-L1-L","GF-L1-C"]]])assert.deepEqual(cards.find(c=>c.eventId===id).rows.map(r=>r.id),want);
for(const [id,blocks] of [["GF-PASS-310",payload.passion.preDeath],["GF-PASS-330",payload.passion.postDeath]]){
 const rs=cards.filter(c=>c.eventId===id).flatMap(c=>c.rows);
 for(const [i,block] of blocks.entries()){const rr=rs.filter(r=>r.sourceBlockIndex===i+1);assert.equal(rr.map(r=>r.latin).join(""),block);assert.ok(rr.every(r=>["CHRONISTA","CHRISTUS","SYNAGOGA"].includes(r.speaker)))}
}
assert.equal(rows.filter(r=>["CHRONISTA","CHRISTUS","SYNAGOGA"].includes(r.speaker)).length,116);
const death=cards.find(c=>c.eventId==="GF-PASS-320");assert.equal(death.posture,"KNEEL");assert.equal(death.action,"PAUSE_BRIEFLY");assert.equal(death.rows.length,0);
assert.equal(cards.at(-1).eventId,"GF-X-700");
assert.equal(model.jewishPrayerVariant,"PRINTED_1962");
const source=JSON.parse(read("data/mass/independent-1962-good-friday-b12-solemn-prayers-speaker-and-anchors.v1.json"));
assert.equal(source.prayers.length,9);
const prep=cards.find(c=>c.eventId==="GF-SOP-400");assert.equal(prep.rows.length,1);assert.equal(prep.rows[0].kind,"RUBRIC");assert.equal(prep.rows[0].speaker,undefined);
for(let n=1;n<=9;n++){
 const num=String(n).padStart(2,"0"),prefix="GF-SOP-"+num,group=cards.filter(c=>c.prayerNumber===n),base=payload.solemnPrayers[n-1],expected=base.variants?base.variants.PRINTED_1962:base;
 assert.equal(source.prayers[n-1].key,base.key);assert.deepEqual(group.map(c=>c.stage),["INTENTION","KNEEL","PRAYER"]);assert.deepEqual(group.map(c=>c.posture),["STAND","KNEEL","STAND"]);
 assert.deepEqual(group.map(c=>c.rows.map(r=>r.id)),[[prefix+"-I",prefix+"-O"],[prefix+"-K"],[prefix+"-R",prefix+"-P"]]);
 assert.deepEqual(group.flatMap(c=>c.rows.map(r=>r.latin)),[expected.intention,"Oremus.","Flectamus genua.","Levate.",expected.prayer]);
 assert.ok(group.flatMap(c=>c.rows).every(r=>r.speaker==="CELEBRANT"));assert.ok(expected.prayer.endsWith("Amen."));
 assert.equal(group[1].action,"SILENT_PRAYER");assert.equal(group[0].inheritedPosture,n>1);
 assert.deepEqual(group.slice(1).map(c=>c.eventId),source.prayers[n-1].postureEventIds);
 if(base.variants)assert.ok(!group.flatMap(c=>c.rows).some(r=>r.latin===base.variants.HOLY_SEE_2008.intention||r.latin===base.variants.HOLY_SEE_2008.prayer));
}
for(const mode of ["PERSONAL","CORPORATE_SILENT"]){
 const m=projectGoodFridayOpening({graph,payload,venerationMode:mode}),cs=m.cards;
 assert.equal(m.venerationMode,mode);assert.equal(cs.length,mode==="PERSONAL"?61:57);
 const ids=cs.map(c=>c.id);assert.equal(ids.length,new Set(ids).size);
 const rs=cs.flatMap(c=>c.rows);assert.equal(rs.length,new Set(rs.map(r=>r.id)).size);
 assert.equal(rs.filter(r=>r.latin===payload.cross.unveiling.versicle).length,3);assert.equal(rs.filter(r=>r.latin===payload.cross.unveiling.response).length,3);
 for(let n=1;n<=3;n++){const group=cs.filter(c=>c.crossStage===n&&["PROCLAIM","ADORATION","RISE"].includes(c.crossAction));
  assert.deepEqual(group.map(c=>c.posture),["STAND","KNEEL","STAND"]);assert.deepEqual(group.map(c=>c.crossAction),["PROCLAIM","ADORATION","RISE"]);
  assert.deepEqual(group[0].rows.map(r=>r.latin),[payload.cross.unveiling.versicle,payload.cross.unveiling.response]);
  assert.equal(group[1].eventId,"GF-X-52"+n);assert.equal(group[1].action,"BRIEF_SILENT_ADORATION");assert.ok(group[1].rows.every(r=>r.kind==="RUBRIC"));assert.equal(group[2].rows.length,0);
 }
 const ven=cs.filter(c=>c.crossAction==="VENERATION");assert.deepEqual(ven.map(c=>c.eventId),mode==="PERSONAL"?["GF-VEN-600","GF-VEN-610","GF-VEN-620","GF-VEN-630","GF-VEN-640"]:["GF-VEN-650"]);
 assert.deepEqual(ven.flatMap(c=>c.rows.map(r=>r.latin)),[...payload.cross.improperia,...payload.cross.crucemTuam,...payload.cross.cruxFidelis]);
 assert.equal(ven.filter(c=>c.action==="ONE_SIMPLE_GENUFLECTION").length,mode==="PERSONAL"?1:0);
 assert.equal(ven.filter(c=>c.action==="SILENT_ADORATION_FROM_PLACE").length,mode==="PERSONAL"?0:1);
 assert.equal(ven.filter(c=>c.expected.length).length,1);assert.equal(cs.at(-1).eventId,"GF-X-700");assert.equal(m.completeRite,false);
}
console.log("PASS 61/57 cards, nine orations, three unveilings, two veneration branches");
