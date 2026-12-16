import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const get=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const {referenceBells}=new Function(get("app/src/mass/ceremonial-reference-v131.js").replace(/^export /gm,"")+";return {referenceBells}")();
const inv=JSON.parse(get("data/research/1962-cross-rite-bell-cue-inventory.v1.json")),core=JSON.parse(get("data/mass/special-days-core.v1.1.json"));
const ids=inv.ordinaryMass.map(x=>x.sourceCueId),gloria="AO.SM.C0053";
let checks=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++},ok=x=>{assert.ok(x);checks++};
for(const lang of ["en","fr"])for(const [form,solemn,incense] of [["LOW",false,false],["SUNG",false,false],["SUNG",false,true],["SUNG",true,true]]){
 const ctx={lang,form,solemn,incense},all=[gloria,...ids,"AO.SM.C0054","AO.SM.C0173","AO.SM.C0179","AO.SM.C0229","AO.SM.C0230","AO.SM.C0231"];
 const events=referenceBells(all,ctx);
 eq(events.map(e=>e.cue),ids);eq(referenceBells([...all,...all],ctx).length,5);
 ok(events.every(e=>e.expected&&!e.observed&&e.instrument==="ALTAR_BELL"));
 eq(referenceBells(all,{...ctx,communicants:false}).length,4);
 eq(referenceBells(all,{...ctx,requiem:true}).length,0);
 const ht={...ctx,sourcePath:"Tempora/Quad6-4r"};
 eq(referenceBells(ids,ht),[]);eq(referenceBells(["AO.SM.C0054"],ht),[]);
 eq(referenceBells(all,ht).map(e=>e.id),["HT-GLORIA-BELLS"]);
 for(const rite of inv.specialRites.filter(r=>r.id!=="EASTER_VIGIL"))eq(referenceBells(all,{...ctx,distinctRite:rite.id,massStarted:true}),[]);
 eq(referenceBells(all,{...ctx,distinctRite:"EASTER_VIGIL",massStarted:false}),[]);
 eq(referenceBells(ids,{...ctx,distinctRite:"EASTER_VIGIL",massStarted:true}),[]);
 eq(referenceBells(["AO.SM.C0054"],{...ctx,distinctRite:"EASTER_VIGIL",massStarted:true}),[]);
 const ev=referenceBells(all,{...ctx,distinctRite:"EASTER_VIGIL",massStarted:true});
 eq(ev.map(e=>e.id),["EV-GLORIA-BELLS"]);ok(ev[0].expected&&!ev[0].observed&&!ev[0].icon);
 eq(referenceBells(all,{...ctx,distinctRite:"EASTER_VIGIL",massStarted:true,requiem:true}),[]);
 eq(referenceBells(all,{...ctx,distinctRite:"UNKNOWN",massStarted:true}),[]);
}
eq(core.mass_overlays.EASTER_VIGIL.modify_mc["MC-0013"].insert_signal,"CHURCH_BELLS_AT_GLORIA");
console.log("PASS "+checks+" cross-rite bell policy assertions (distinct rites adapter contract only)");
