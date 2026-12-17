// 15B-1/2: presentation adapter; stop after the Passion until later rites qualify.
import {buildGoodFridayReader} from "./reader-good-friday.js";
export function projectGoodFridayOpening({graph,payload}){
 const source=buildGoodFridayReader({graph,payload}),cards=[];
 const get=id=>{const s=source.steps.find(x=>x.recordId===id);if(!s)throw Error("Missing event "+id);return s};
 const add=(id,rows=[],suffix="")=>{const s=get(id);cards.push({id:id+suffix,eventId:id,phase:s.phase,posture:s.posture,action:s.action,title:s.title,rows})};
 add("GF-OPEN-010");add("GF-OPEN-020");add("GF-OPEN-030",get("GF-OPEN-030").paragraphs);add("GF-OPEN-040");
 add("GF-LESS-110",get("GF-LESS-110").paragraphs);
 const oration=get("GF-LESS-120").paragraphs;
 for(const [id,ids] of [["GF-LESS-120",["GF-L1-O"]],["GF-LESS-130",["GF-L1-K"]],["GF-LESS-140",["GF-L1-L","GF-L1-C"]]])add(id,oration.filter(r=>ids.includes(r.id)));
 add("GF-LESS-210",get("GF-LESS-210").paragraphs);
 const passion=get("GF-PASS-310").paragraphs;
 // Paginate at intact original source-block boundaries.
 for(let start=1;start<=24;start+=4)add("GF-PASS-310",passion.filter(r=>r.sourceBlockIndex>=start&&r.sourceBlockIndex<start+4),"-B"+start);
 add("GF-PASS-320");add("GF-PASS-330",get("GF-PASS-330").paragraphs);
 const ids=cards.flatMap(c=>c.rows.map(r=>r.id));
 if(ids.length!==new Set(ids).size)throw Error("Duplicate liturgical row");
 return {schema:"AO_GF_OPENING_REVIEW_V1",ordinaryMassGraphActive:false,sourceRecordCount:source.sourceRecordCount,cards,completeRite:false};
}
