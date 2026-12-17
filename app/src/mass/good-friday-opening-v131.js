// 15B-4/5: presentation adapter through the adoration of the Cross.
import {buildGoodFridayReader} from "./reader-good-friday.js";
export function projectGoodFridayOpening({graph,payload,venerationMode="PERSONAL"}){
 const source=buildGoodFridayReader({graph,payload,jewishPrayerVariant:"PRINTED_1962",venerationMode}),cards=[];
 const get=id=>{const s=source.steps.find(x=>x.recordId===id);if(!s)throw Error("Missing event "+id);return s};
 const add=(id,rows=[],suffix="")=>{const s=get(id);cards.push({id:id+suffix,eventId:id,phase:s.phase,posture:s.posture,action:s.action,title:s.title,personalState:s.personalState,personalOnly:s.personalOnly,rows})};
 add("GF-OPEN-010");add("GF-OPEN-020");add("GF-OPEN-030",get("GF-OPEN-030").paragraphs);add("GF-OPEN-040");
 add("GF-LESS-110",get("GF-LESS-110").paragraphs);
 const oration=get("GF-LESS-120").paragraphs;
 for(const [id,ids] of [["GF-LESS-120",["GF-L1-O"]],["GF-LESS-130",["GF-L1-K"]],["GF-LESS-140",["GF-L1-L","GF-L1-C"]]])add(id,oration.filter(r=>ids.includes(r.id)));
 add("GF-LESS-210",get("GF-LESS-210").paragraphs);
 const passion=get("GF-PASS-310").paragraphs;
 // Paginate at intact original source-block boundaries.
 for(let start=1;start<=24;start+=4)add("GF-PASS-310",passion.filter(r=>r.sourceBlockIndex>=start&&r.sourceBlockIndex<start+4),"-B"+start);
 add("GF-PASS-320");add("GF-PASS-330",get("GF-PASS-330").paragraphs);
 // The heading is not spoken. The next eight intentions inherit standing
 // from the previous Levate, rather than inventing nine new graph events.
 add("GF-SOP-400",get("GF-SOP-400").paragraphs);
 for(let n=1;n<=9;n++){
  const num=String(n).padStart(2,"0"),prefix="GF-SOP-"+num;
  const k=get(prefix+"-K"),r=get(prefix+"-R");
  const standing=n===1?"GF-SOP-410":"GF-SOP-"+String(n-1).padStart(2,"0")+"-R";
  const rows=k.paragraphs,select=(...suffixes)=>suffixes.map(s=>{const row=rows.find(x=>x.id===prefix+s);if(!row)throw Error("Missing oration row "+prefix+s);return row});
  const prayerTitle=payload.solemnPrayers[n-1].title;
  add(standing,select("-I","-O"),"-INT-"+num);
  Object.assign(cards.at(-1),{prayerNumber:n,prayerTitle,stage:"INTENTION",inheritedPosture:n>1});
  add(k.recordId,select("-K"));
  Object.assign(cards.at(-1),{prayerNumber:n,prayerTitle,stage:"KNEEL"});
  add(r.recordId,select("-R","-P"));
  Object.assign(cards.at(-1),{prayerNumber:n,prayerTitle,stage:"PRAYER"});
 }
 // Proclamation precedes each response-completed kneel; no fourth formula.
 add("GF-XPREP-500",get("GF-XPREP-500").paragraphs);
 Object.assign(cards.at(-1),{crossStage:0,crossAction:"PREP"});
 for(let n=1;n<=3;n++){
  const standing=n===1?"GF-X-510":"GF-X-53"+(n-1),k=get("GF-X-52"+n),r=get("GF-X-53"+n);
  add(standing,k.paragraphs.filter(x=>x.kind!=="RUBRIC"),"-UNVEIL-"+n);
  Object.assign(cards.at(-1),{crossStage:n,crossAction:"PROCLAIM",inheritedPosture:n>1,expected:["Ecce lignum Crucis","Venite adoremus"]});
  add(k.recordId,k.paragraphs.filter(x=>x.kind==="RUBRIC"));
  Object.assign(cards.at(-1),{crossStage:n,crossAction:"ADORATION"});
  add(r.recordId);Object.assign(cards.at(-1),{crossStage:n,crossAction:"RISE"});
 }
 // Chant text is informational; never a trigger for personal movement.
 const venIds=venerationMode==="PERSONAL"?["GF-VEN-600","GF-VEN-610","GF-VEN-620","GF-VEN-630","GF-VEN-640"]:["GF-VEN-650"];
 for(const [i,id] of venIds.entries()){
  add(id,i===0?get(id).paragraphs:[]);
  Object.assign(cards.at(-1),{crossStage:3,crossAction:"VENERATION",expected:i===0?["Improperia","Crucem tuam","Crux fidelis"]:[]});
 }
 add("GF-X-700",get("GF-X-700").paragraphs);Object.assign(cards.at(-1),{crossStage:3,crossAction:"REPLACED"});
 const ids=cards.flatMap(c=>c.rows.map(r=>r.id));
 if(ids.length!==new Set(ids).size)throw Error("Duplicate liturgical row");
 return {schema:"AO_GF_OPENING_REVIEW_V1",ordinaryMassGraphActive:false,sourceRecordCount:source.sourceRecordCount,jewishPrayerVariant:source.jewishPrayerVariant,venerationMode:source.venerationMode,cards,completeRite:false};
}
