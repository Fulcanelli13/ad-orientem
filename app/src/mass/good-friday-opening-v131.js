// 15B-6/7: complete canonical Good Friday sequence; review-only.
import {buildGoodFridayReader} from "./reader-good-friday.js";
export function projectGoodFridayOpening({graph,payload,venerationMode="PERSONAL",willReceiveCommunion=false}){
 const source=buildGoodFridayReader({graph,payload,jewishPrayerVariant:"PRINTED_1962",venerationMode,willReceiveCommunion}),cards=[];
 const get=id=>{const s=source.steps.find(x=>x.recordId===id);if(!s)throw Error("Missing event "+id);return s};
 const add=(id,rows=[],suffix="")=>{const s=get(id);cards.push({id:id+suffix,eventId:id,phase:s.phase,posture:s.posture,action:s.action,title:s.title,personalState:s.personalState,personalOnly:s.personalOnly,objectState:s.objectState,rows})};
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
 // The return of the Sacrament, not the antiphon, governs kneeling.
 add("GF-COM-800",get("GF-COM-800").paragraphs);
 add("GF-COM-810",get("GF-COM-810").paragraphs);
 Object.assign(cards.at(-1),{expected:["Adoramus te, Christe","Per lignum servi facti sumus","Salvator mundi"]});
 add("GF-COM-820");
 add("GF-COM-830",get("GF-COM-830").paragraphs);
 const immediate=get("GF-COM-840").paragraphs;
 const groups=[["PRIEST",["GF-COM-PER","GF-COM-DNSD","GF-COM-CORP"]],["CONFITEOR",immediate.filter(r=>r.id.startsWith("GF-COM-CONF")||r.id.startsWith("GF-COM-MIS")||r.id.startsWith("GF-COM-IND")).map(r=>r.id)],["ECCE",["GF-COM-ECCE","GF-COM-FDNSD"]]];
 for(const [stage,ids] of groups){add("GF-COM-840",ids.map(id=>{const r=immediate.find(x=>x.id===id);if(!r)throw Error("Missing Communion row "+id);return r}),"-"+stage);Object.assign(cards.at(-1),{communionStage:stage});}
 if(willReceiveCommunion)add("GF-COM-850",get("GF-COM-850").paragraphs);
 add("GF-COM-860",get("GF-COM-860").paragraphs);
 for(const [i,row] of get("GF-END-900").paragraphs.entries()){add("GF-END-900",[row],"-PRAYER-"+(i+1));Object.assign(cards.at(-1),{conclusionNumber:i+1});}
 add("GF-END-910",get("GF-END-910").paragraphs);
 const ids=cards.flatMap(c=>c.rows.map(r=>r.id));
 if(ids.length!==new Set(ids).size)throw Error("Duplicate liturgical row");
 return {schema:"AO_GF_OPENING_REVIEW_V1",ordinaryMassGraphActive:false,sourceRecordCount:source.sourceRecordCount,jewishPrayerVariant:source.jewishPrayerVariant,venerationMode:source.venerationMode,willReceiveCommunion:source.willReceiveCommunion,cards,completeRite:true};
}
