import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {prepareHolyThursdayReview} from "../reviews/v1.3.1/holy-thursday-review-adapter.mjs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const o=new Function(read("app/src/mass/mass-ordinary.data.js").replace(/^export /gm,"")+";return MASS_ORDINARY")();
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=x=>{assert.ok(x);n++};
for(const date of ["2026-04-02","2027-03-25"])for(const form of ["LOW","SUNG"]){
 const blocks=o.forms[form],before=JSON.stringify(blocks),proper={sourcePath:"Tempora/Quad6-4r"};
 const r=prepareHolyThursdayReview({date,proper,blocks});
 eq(r.ok,true);eq(r.reviewOnly,true);eq(JSON.stringify(blocks),before);
 const by=new Map(r.blocks.flatMap(b=>b.u).map(u=>[u.c,u])),original=new Map(blocks.flatMap(b=>b.u).map(u=>[u.c,u]));
 for(const id of ["AO.SM.C0173","AO.SM.C0179","AO.SM.C0158","AO.SM.C0219","AO.SM.C0220","AO.SM.C0260","AO.SM.C0261"])eq(by.get(id),original.get(id));
 for(const id of ["AO.SM.C0157","AO.SM.C0161","AO.SM.C0162","AO.SM.C0168"])ok(by.get(id).la!==original.get(id).la);
 ok(/hódie/.test(by.get("AO.SM.C0168").la));ok(/miserére nobis/.test(by.get("AO.SM.C0224").la));ok(/Benedicámus/.test(by.get("AO.SM.C0259").la));
 for(const id of r.omit)ok(!r.blocks.some(b=>b.id===id));
 eq(r.bellAt("AO.SM.C0053").bell.instrument,"CHURCH_AND_ALTAR_BELLS");
 for(const id of ["AO.SM.C0145","AO.SM.C0161","AO.SM.C0174","AO.SM.C0181","AO.SM.C0225"])eq(r.bellAt(id).suppressed,true);
 eq(prepareHolyThursdayReview({date,proper:{sourcePath:"Tempora/Quad6-3"},blocks}).ok,false);
}
console.log("PASS "+n+" Holy Thursday staged adapter assertions, no runtime publication");
