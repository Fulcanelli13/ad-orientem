import {readFileSync} from "node:fs";
const read=p=>JSON.parse(readFileSync(new URL("../"+p,import.meta.url),"utf8"));
const base="app/src/mass/propers/",pack=read(base+"pack-2026-11.json");let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++};
for(const date of ["2026-11-04","2026-11-14"]){const p=read(base+date+".json");ok(JSON.stringify(p)===JSON.stringify(pack.files[date+".json"]),"parity");ok(p.showGloria&&p.ordoGloria,"Gloria");ok(!p.showCredo&&!p.ordoCredo,"Credo");ok(p.rank==="III class"&&["White","Red"].includes(p.color),"feast context");}
for(const i of [1,2,3]){const p=pack.files["2026-11-02-"+i+".json"];ok(p.isRequiem&&!p.showGloria&&!p.showCredo,"Requiem unchanged")}
console.log("PASS "+n+" November Ordinary reconciliation assertions");
