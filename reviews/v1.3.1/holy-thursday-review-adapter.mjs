// Staged source adapter for Holy Thursday, not yet connected to the public/native app.
// Reuse existing canonical cue overrides, never rewrite ordinary text or the Consecration.
import {HOLY_THURSDAY_CANON_1962,holyThursdayCanonVariantsForProper} from "../../src/mass/reader-holy-thursday-canon.js";
import {projectHolyThursdayBell} from "../../src/mass/reader-triduum-bells.js";
export const HT_REVIEW_ROOT="Tempora/Quad6-4r";
export function prepareHolyThursdayReview({date,proper,blocks,lang="en"}={}){
 const v=holyThursdayCanonVariantsForProper({date,proper});
 if(!v||proper.sourcePath!==HT_REVIEW_ROOT)return {ok:false,reason:"EXACT_HOLY_THURSDAY_SOURCE_REQUIRED"};
 if(!Array.isArray(blocks))throw Error("Source blocks required");
 // Only transformations with existing source witnesses in B04/B08 are staged.
 // Do not touch Pax Domini dialogue; no kiss of peace is a distinct instruction.
 const omit=new Set(["AO.SM.B027","AO.SM.B069","AO.SM.B092","AO.SM.B093","AO.SM.B094","AO.SM.B095"]);
 const seen=new Set(),out=blocks.filter(b=>!omit.has(b.id)).map(b=>({...b,u:b.u.map(u=>{
  const q=v[u.c];if(q){seen.add(u.c);return {...u,la:q.lat,en:q.en,fr:q.fr}}
  if(u.c==="AO.SM.C0224")return {...u,la:"Agnus Dei, qui tollis peccáta mundi: miserére nobis.",en:"Lamb of God, who takest away the sins of the world: have mercy on us.",fr:"Agneau de Dieu, qui enlevez les péchés du monde, ayez pitié de nous."};
  if(u.c==="AO.SM.C0259")return {...u,la:"℣. Benedicámus Dómino.",en:"℣. Let us bless the Lord.",fr:"℣. Bénissons le Seigneur."};
  return {...u};
 })}));
 for(const id of Object.keys(v))if(!seen.has(id))throw Error("Missing original Holy Thursday cue "+id);
 return {ok:true,reviewOnly:true,source:HOLY_THURSDAY_CANON_1962.status,blocks:out,omit:[...omit],bellAt:cueId=>projectHolyThursdayBell({resolvedMass:{date,proper},cueId})};
}
