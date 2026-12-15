import {readFileSync} from "node:fs";
const src=readFileSync(new URL("../app/src/mass/ceremonial-reference-v131.js",import.meta.url),"utf8");
const {referenceAt,referenceBells,referenceMinisterRoles}=new Function(src.replace(/^export /gm,"")+";return {referenceAt,referenceBells,referenceMinisterRoles}")();
let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++};
const ids=(...ns)=>ns.map(s=>"AO.SM.C"+s), regular=ids("0145","0161","0174","0181","0225");
for(const lang of ["en","fr"])for(const [form,solemn,incense] of [["LOW",false,false],["SUNG",false,false],["SUNG",false,true],["SUNG",true,true]]){
 const p={form,solemn,incense,lang}, bells=referenceBells(regular,p);
 ok(bells.length===5,"ordinary timeline");
 ok(bells.every(b=>b.expected&&!b.observed),"no observation");
 ok(new Set(bells.map(b=>b.id)).size===5,"unique");
 ok(bells.slice(0,4).every(b=>b.authority===(!solemn&&form==="SUNG"?"SUPPORTED_TRANSIENT_PROJECTION":"CERTIFIED_MC_GRAPH")),"authority");
 ok(referenceBells(regular,{...p,communicants:false}).length===4,"absence suppresses warning");
 ok(bells[4].conditional,"unknown remains conditional");
 ok(referenceBells(ids("0053","0054"),p).length===0,"ordinary Gloria silent");
 ok(referenceBells(ids("0173","0179","0229","0230","0231"),p).length===0,"no formula bells");
 ok(referenceBells(regular,{...p,requiem:true}).length===0,"Requiem unresolved");
 const ht={...p,sourcePath:"Tempora/Quad6-4r"};
 ok(referenceBells(regular,ht).length===0,"HT silence");
 const gloria=referenceBells(ids("0053","0054"),ht);
 ok(gloria.length===1&&gloria[0].instrument==="CHURCH_AND_ALTAR_BELLS"&&!gloria[0].icon&&!gloria[0].observed,"HT expected Gloria only");
 ok(referenceBells(ids("0054"),ht).length===0,"not schola Gloria");
 for(const s of ["0040","0041","0120","0124"])ok(!!referenceAt(ids(s)[0],p)===(form==="SUNG"&&incense),"incensation gate");
 ok(!referenceAt(ids("0040")[0],{...p,requiem:true}),"Requiem initial incensation absent");
 if(form==="SUNG")for(const s of ["0054","0090"])ok(!referenceAt(ids(s)[0],p).voiceIcon,"schola not celebrant");
 const roleCues=ids("0040","0041","0075","0076","0079","0080","0081","0082","0112","0115","0120","0174","0181","0212","0225","0246","0247","0251","0259","0268","0270","0275");
 const roles=referenceMinisterRoles(roleCues,p), has=(r,id)=>r.some(x=>x.id===id);
 ok(solemn?roles.filter(r=>r.id.startsWith("SMIN-")).length===19:roles.length===0,"all 19 recovered labels, Solemn only");
 if(solemn){
  ok(has(roles,"MR62.SOL.B02.017")&&has(roles,"MR62.SOL.B02.068"),"wine water ownership");
  ok(has(roles,"MR62.SOL.B02.019"),"water blessing");
  ok(has(roles,"MR62.SOL.B02.045")&&has(roles,"MR62.SOL.B02.046"),"ordinary thurifer");
  ok(!referenceAt(ids("0259")[0],p).voiceIcon,"deacon dismissal");
  const req=referenceMinisterRoles(roleCues,{...p,requiem:true});
  for(const id of ["SMIN-001","SMIN-002","SMIN-004","SMIN-006","SMIN-012","SMIN-013","MR62.SOL.B02.019","MR62.SOL.B02.024","MR62.SOL.B02.045","MR62.SOL.B02.046"])ok(!has(req,id),"Requiem omission "+id);
  for(const id of ["MR62.SOL.B02.017","MR62.SOL.B02.068","MR62.SOL.B02.047","MR62.SOL.B02.048","SMIN-009"])ok(has(req,id),"Requiem role "+id);
  ok(!has(referenceMinisterRoles(roleCues,{...p,communicants:false}),"SMIN-014"),"no communicants role");
  ok(!has(referenceMinisterRoles(roleCues,{...p,incense:false}),"SMIN-009"),"no incense role");
 }
}
console.log("PASS "+n+" ceremonial condition assertions");
