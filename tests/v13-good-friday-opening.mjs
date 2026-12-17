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
assert.equal(cards.length,17);
assert.deepEqual([...new Set(cards.map(c=>c.eventId))],graph.slice(0,12).map(g=>g.id));
for(const c of cards)assert.equal(c.posture,graph.find(g=>g.id===c.eventId).posture_state);
const rows=cards.flatMap(c=>c.rows);assert.equal(rows.length,new Set(rows.map(r=>r.id)).size);
assert.deepEqual(cards.filter(c=>c.eventId==="GF-OPEN-030").flatMap(c=>c.rows.map(r=>r.latin)),[payload.opening.collect]);
assert.equal(cards.find(c=>c.eventId==="GF-OPEN-020").rows.length,0);assert.equal(cards.find(c=>c.eventId==="GF-OPEN-040").rows.length,0);
for(const [id,want] of [["GF-LESS-120",["GF-L1-O"]],["GF-LESS-130",["GF-L1-K"]],["GF-LESS-140",["GF-L1-L","GF-L1-C"]]])assert.deepEqual(cards.find(c=>c.eventId===id).rows.map(r=>r.id),want);
for(const [id,blocks] of [["GF-PASS-310",payload.passion.preDeath],["GF-PASS-330",payload.passion.postDeath]]){
 const rs=cards.filter(c=>c.eventId===id).flatMap(c=>c.rows);
 for(const [i,block] of blocks.entries()){const rr=rs.filter(r=>r.sourceBlockIndex===i+1);assert.equal(rr.map(r=>r.latin).join(""),block);assert.ok(rr.every(r=>["CHRONISTA","CHRISTUS","SYNAGOGA"].includes(r.speaker)))}
}
assert.equal(rows.filter(r=>r.speaker).length,116);
const death=cards.find(c=>c.eventId==="GF-PASS-320");assert.equal(death.posture,"KNEEL");assert.equal(death.action,"PAUSE_BRIEFLY");assert.equal(death.rows.length,0);
assert.equal(cards.at(-1).eventId,"GF-PASS-330");
console.log("PASS 17 cards, 12 events, 28 source blocks, 116 Passion voices");
