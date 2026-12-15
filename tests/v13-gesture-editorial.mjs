import {readFileSync} from "node:fs";
const get=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const r=get("app/src/mass/mass-reader.js"),O=new Function(get("app/src/mass/mass-ordinary.data.js").replace(/^export /gm,"")+";return MASS_ORDINARY")();
const src=r.slice(r.indexOf("function worshipGestures("),r.indexOf("function postureAtCard("));
let n=0;function ok(v,m){if(!v)throw Error(m);n++}
for(const form of ["LOW","SUNG"])for(const req of [false,true])for(const lang of ["en","fr"]){const a=new Function("O","T",src+";return worshipGestures")(O,(a,b)=>lang==="fr"?b:a)(form,req);ok(a.filter(g=>g.cue==="AO.SM.C0174").length===1,"host");ok(a.filter(g=>g.cue==="AO.SM.C0181").length===1,"chalice");ok(!a.some(g=>["AO.SM.C0173","AO.SM.C0179"].includes(g.cue)),"premature");ok(!a.some(g=>/Do not add|do not scan|invent\\.\\.\\./i.test(g.trigger||"")),"draft");ok(!req||!a.some(g=>g.cue==="AO.SM.C0265"),"blessing")}
const p=JSON.parse(get("app/src/mass/propers/pack-2026-12.json")).files["2026-12-16.json"];for(const slot of ["COLLECT_SET","SECRET_SET","POSTCOMMUNION_SET"])for(const f of ["LOW","SUNG"]){const a=p.slots[slot].paras[f].find(x=>x.id===slot+".2");ok(a.en.includes("Eusebius")&&!a.en.includes("Euséb"),"English name");}console.log("PASS "+n+" gesture and English name assertions");
