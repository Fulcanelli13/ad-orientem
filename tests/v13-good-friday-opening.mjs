import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {projectGoodFridayOpening} from "../app/src/mass/good-friday-opening-v131.js";
import {GF_VERNACULAR,GF_DONOR_AUDIT,goodFridayVernacular,GF_PASSION_WITNESS_AUDIT} from "../app/src/mass/good-friday-vernacular-v131.js";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const graph=JSON.parse(read("data/mass/special-days-core.v1.1.json")).graphs.GF;
const payload=JSON.parse(read("data/presentation/reader-good-friday.v1.json"));
assert.equal(read("app/src/mass/reader-good-friday.js"),read("src/mass/reader-good-friday.js"));
assert.deepEqual(JSON.parse(read("app/data/mass/special-days-core.v1.1.json")).graphs.GF,graph);
assert.equal(read("app/data/presentation/reader-good-friday.v1.json"),read("data/presentation/reader-good-friday.v1.json"));
const model=projectGoodFridayOpening({graph,payload}),cards=model.cards;
assert.equal(model.sourceRecordCount,56);assert.equal(model.completeRite,true);assert.equal(model.ordinaryMassGraphActive,false);
assert.equal(cards.length,73);
assert.deepEqual([...new Set(cards.map(c=>c.eventId))],graph.filter(g=>g.id!=="GF-VEN-650"&&g.id!=="GF-COM-850").map(g=>g.id));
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
assert.equal(cards.at(-1).eventId,"GF-END-910");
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
 assert.equal(m.venerationMode,mode);assert.equal(cs.length,mode==="PERSONAL"?73:69);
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
 assert.equal(ven.filter(c=>c.expected.length).length,1);assert.equal(cs.at(-1).eventId,"GF-END-910");assert.equal(m.completeRite,true);
}
for(const venerationMode of ["PERSONAL","CORPORATE_SILENT"])for(const willReceiveCommunion of [false,true]){
 const m=projectGoodFridayOpening({graph,payload,venerationMode,willReceiveCommunion}),cs=m.cards,rs=cs.flatMap(c=>c.rows);
 assert.equal(m.completeRite,true);assert.equal(m.willReceiveCommunion,willReceiveCommunion);
 assert.equal(cs.length,(venerationMode==="PERSONAL"?73:69)+Number(willReceiveCommunion));
 assert.deepEqual([...new Set(cs.map(c=>c.eventId))],graph.filter(g=>!(venerationMode==="PERSONAL"?g.id==="GF-VEN-650":/^GF-VEN-6[0-4]0$/.test(g.id))&&(willReceiveCommunion||g.id!=="GF-COM-850")).map(g=>g.id));
 assert.equal(rs.length,new Set(rs.map(r=>r.id)).size);
 const find=id=>cs.find(c=>c.eventId===id),r=id=>rs.find(x=>x.id===id);
 assert.equal(find("GF-COM-810").posture,"KNEEL");assert.equal(find("GF-COM-810").objectState,"BLESSED_SACRAMENT_RETURNING");
 assert.deepEqual(find("GF-COM-810").rows.map(x=>x.latin),payload.cross.returnAntiphons);
 assert.equal(find("GF-COM-820").posture,"STAND");assert.equal(find("GF-COM-820").rows.length,0);
 assert.deepEqual(find("GF-COM-830").rows.map(x=>x.speaker),["CELEBRANT","ALL","CELEBRANT","ALL"]);
 assert.deepEqual(find("GF-COM-830").rows.map(x=>x.latin),[payload.communion.paterIntro,payload.communion.pater,payload.communion.libera,payload.communion.amen]);
 assert.deepEqual(cs.filter(c=>c.eventId==="GF-COM-840").map(c=>c.communionStage),["PRIEST","CONFITEOR","ECCE"]);
 assert.deepEqual(rs.filter(x=>/^GF-COM-CONF-/.test(x.id)).map(x=>x.latin),payload.communion.deaconConfiteor.parts.map(x=>x.latin));
 assert.ok(rs.filter(x=>/^GF-COM-CONF-/.test(x.id)).every(x=>x.speaker==="DEACON"));
 for(const [id,key] of [["GF-COM-MIS","misereatur"],["GF-COM-IND","indulgentiam"],["GF-COM-ECCE","ecce"]]){assert.equal(r(id).latin,payload.communion[key]);assert.equal(r(id).speaker,"CELEBRANT");}
 for(const id of ["GF-COM-MIS-R","GF-COM-IND-R"]){assert.equal(r(id).latin,"Amen.");assert.equal(r(id).speaker,"ALL");}
 for(const id of ["GF-COM-DNSD","GF-COM-FDNSD"]){assert.equal(r(id).repetitions,3);assert.equal(r(id).speaker,"CELEBRANT");}
 assert.equal(Boolean(find("GF-COM-850")),willReceiveCommunion);assert.equal(find("GF-COM-860").posture,"STAND");
 assert.deepEqual(cs.filter(c=>c.eventId==="GF-END-900").flatMap(c=>c.rows.map(x=>x.latin)),payload.conclusion);
 assert.ok(cs.filter(c=>c.eventId==="GF-END-900").every(c=>c.action==="RESPOND_AMEN"&&c.posture==="STAND"));
 assert.equal(cs.at(-1).eventId,"GF-END-910");
}
console.log("PASS complete rite, 73/74 personal and 69/70 corporate cards, all four participation configurations");

assert.equal(Object.keys(GF_VERNACULAR).length,251);
assert.equal(GF_DONOR_AUDIT.filter(x=>x.intentionNormalizedMatch).length,6);
assert.deepEqual(GF_DONOR_AUDIT.filter(x=>x.editionQuarantined).map(x=>x.number),[7,8]);
for(const [id,v] of Object.entries(GF_VERNACULAR)){
 const r=projectGoodFridayOpening({graph,payload,willReceiveCommunion:true}).cards.flatMap(c=>c.rows).find(x=>x.id===id);assert.equal(r.latin,v.latin);assert.equal(v.status,"EDITORIAL_REVIEW_ONLY");
 for(const lang of ["en","fr"]){assert.equal(goodFridayVernacular(r,lang),v[lang]);assert.ok(v[lang].trim());assert.equal(goodFridayVernacular({...r,latin:r.latin+" altered"},lang),null)}
 assert.equal(goodFridayVernacular(r,"es"),null);
}
for(const id of ["GF-SOP-07-I","GF-SOP-07-P","GF-SOP-08-I","GF-SOP-08-P"])assert.equal(GF_VERNACULAR[id].method,"DIRECT_LATIN_EDITORIAL_DRAFT");
assert.ok(goodFridayVernacular(rows.find(r=>r.speaker==="CHRONISTA"),"en"));
console.log("PASS 251 exact Latin-bound bilingual editorial rows and edition firewall");

const lessonRows=rows.filter(r=>/^GF-L[12]-(T|R)/.test(r.id));
assert.equal(lessonRows.length,18);
for(const r of lessonRows){assert.ok(GF_VERNACULAR[r.id]);assert.equal(GF_VERNACULAR[r.id].latin,r.latin);assert.ok(GF_VERNACULAR[r.id].provenance);}
for(const id of ["GF-L1-T","GF-L2-T"]){const v=GF_VERNACULAR[id];assert.equal(v.method,"SCRIPTURE_WITNESS_LITURGICAL_ADAPTATION_REVIEW");for(const lang of ["en","fr"]){const w=JSON.parse(read(v.provenance[lang].path));assert.equal(w.sourceCommit,v.provenance[lang].sourceCommit);assert.equal(w.editionId,v.provenance[lang].edition);for(const [c,n] of v.provenance[lang].verses)assert.ok(w.verses.some(x=>x[0]===c&&x[1]===n));}}
assert.equal(GF_VERNACULAR["GF-L1-T"].provenance.fr.verses[0][0],5);assert.equal(GF_VERNACULAR["GF-L1-T"].provenance.fr.verses[0][1],15);
assert.ok(GF_VERNACULAR["GF-L2-T"].fr.includes("passage du Seigneur"));
console.log("PASS 18 lesson/chant rows; scripture witness provenance and liturgical boundaries");

const passionRows=rows.filter(r=>/^GF-PASS-[AB]/.test(r.id));
assert.equal(passionRows.length,116);assert.equal(GF_PASSION_WITNESS_AUDIT.length,28);
const roleCounts={CHRONISTA:67,CHRISTUS:15,SYNAGOGA:34};
for(const [role,count] of Object.entries(roleCounts))assert.equal(passionRows.filter(r=>r.speaker===role).length,count);
for(const r of passionRows){const v=GF_VERNACULAR[r.id];assert.equal(v.provenance.speaker,r.speaker);assert.equal(v.latin,r.latin);assert.ok(v.en.trim()&&v.fr.trim());assert.equal(v.method,"SCRIPTURE_WITNESS_VOCAL_ALIGNMENT_REVIEW");}
for(const a of GF_PASSION_WITNESS_AUDIT){const rs=passionRows.filter(r=>GF_VERNACULAR[r.id].provenance.block===a.block);assert.equal(rs.length,a.rows);
 for(const lang of ["en","fr"]){const v=GF_VERNACULAR[rs[0].id].provenance[lang],w=JSON.parse(read(v.path));assert.equal(v.sourceCommit,w.sourceCommit);assert.equal(v.edition,w.editionId);for(const [c,n] of v.verses)assert.ok(w.verses.some(x=>x[0]===c&&x[1]===n));}}
assert.equal(GF_VERNACULAR["GF-PASS-A24-V05"].en,"And bowing his head, he gave up the ghost.");
assert.ok(GF_VERNACULAR["GF-PASS-A24-V05"].fr.includes("rendit l'esprit"));
assert.equal(goodFridayVernacular({id:"GF-PASS-A2-V02",latin:"wrong Latin"},"en"),null);
console.log("PASS 116 bilingual vocal turns; 28 source windows, exact row identity and speaker parity");

for(const venerationMode of ["PERSONAL","CORPORATE_SILENT"])for(const willReceiveCommunion of [false,true]){
 const m=projectGoodFridayOpening({graph,payload,venerationMode,willReceiveCommunion});const rr=m.cards.flatMap(c=>c.rows);
 for(const r of rr){assert.equal(GF_VERNACULAR[r.id].latin,r.latin);assert.ok(goodFridayVernacular(r,"en"));assert.ok(goodFridayVernacular(r,"fr"));}
 assert.equal(rr.length,Object.keys(GF_VERNACULAR).length-(willReceiveCommunion?0:1));
}
assert.equal(GF_VERNACULAR["GF-CRUCEM-1"].en,GF_VERNACULAR["GF-CRUCEM-3"].en);assert.equal(GF_VERNACULAR["GF-CRUCEM-1"].fr,GF_VERNACULAR["GF-CRUCEM-3"].fr);
assert.equal(GF_VERNACULAR["GF-COM-DNSD"].en,GF_VERNACULAR["GF-COM-FDNSD"].en);assert.equal(GF_VERNACULAR["GF-COM-DNSD"].fr,GF_VERNACULAR["GF-COM-FDNSD"].fr);
for(const [i,p] of payload.communion.deaconConfiteor.parts.entries())assert.equal(GF_VERNACULAR["GF-COM-CONF-"+(i+1)].en,p.english);
console.log("PASS every canonical rendered row has EN/FR in all four configurations");
