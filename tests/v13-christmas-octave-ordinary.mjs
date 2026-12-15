import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const base="app/src/mass/propers/",pack=JSON.parse(read(base+"pack-2026-12.json")),pol=read("app/src/calendar/calendar-polish.js");
let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++};
for(const date of ["2026-12-24","2026-12-28","2026-12-29","2026-12-30","2026-12-31"]){const p=JSON.parse(read(base+date+".json"));ok(JSON.stringify(p)===JSON.stringify(pack.files[date+".json"]),"parity");const feast=date!=="2026-12-24";ok(p.showGloria===feast&&p.ordoGloria===feast,"Gloria "+date);ok(p.showCredo===feast&&p.ordoCredo===feast,"Credo "+date)}
for(const i of [1,2,3]){const p=pack.files["2026-12-25-"+i+".json"];ok(p.showGloria&&p.showCredo,"Christmas Mass");}
ok(pol.includes('id.slice(5)==="12-24"&&d.en==="Vigil of Christmas"&&!sunday'),"exact weekday vigil rule");
new Function(pol);console.log("PASS "+n+" Christmas octave Ordinary assertions");
