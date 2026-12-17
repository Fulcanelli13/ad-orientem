import assert from "node:assert/strict";
import {chromium} from "@playwright/test";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
const app=resolve("app"),types={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".svg":"image/svg+xml",".woff2":"font/woff2"};
const server=createServer(async(req,res)=>{try{const p=resolve(app,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));if(!p.startsWith(app+sep))throw Error("path");res.writeHead(200,{"Content-Type":types[extname(p)]||"application/octet-stream"}).end(await readFile(p))}catch{res.end()}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));const origin="http://127.0.0.1:"+server.address().port;
let browser,passed=0;
try{browser=await chromium.launch();for(const width of [320,360,390])for(const lang of ["en","fr"]){const page=await browser.newPage({viewport:{width,height:820},isMobile:true,hasTouch:true,reducedMotion:"reduce"});const errors=[];page.on("pageerror",e=>errors.push(String(e)));await page.route("**/*",r=>r.request().url().startsWith(origin+"/")?r.continue():r.abort());
 await page.goto(origin+"/good-friday-review.html?date=2027-03-26&mode=live&lang="+lang);await page.waitForFunction(()=>window.__goodFridayReview);
 const state=()=>page.evaluate(()=>({i:window.__goodFridayReview.i,mode:window.__goodFridayReview.mode,count:window.__goodFridayReview.model.cards.length}));
 assert.equal((await state()).count,73);const rows=[];
 for(let i=0;i<73;i++){assert.equal((await state()).i,i);rows.push(...await page.locator("[data-gf-row]").evaluateAll(els=>els.map(e=>e.dataset.gfRow)));if(i<72)await page.locator('[data-step="next"]').click()}
 assert.equal(rows.length,new Set(rows).size);assert.equal(await page.locator("[data-review-end]").count(),1);assert.equal(await page.locator('[data-step="next"]').isDisabled(),true);
 await page.locator('[data-mode-choice="missal"]').click();assert.equal(await page.locator("[data-gf-card]").count(),73);assert.deepEqual(await page.locator("[data-gf-row]").evaluateAll(els=>els.map(e=>e.dataset.gfRow)),rows);assert.equal(await page.locator('[data-speaker="CHRONISTA"],[data-speaker="CHRISTUS"],[data-speaker="SYNAGOGA"]').count(),116);
 assert.equal(await page.locator('[data-event^="GF-SOP-"] [data-speaker="CELEBRANT"]').count(),45);
 assert.equal(await page.locator('[data-gf-row="GF-COM-P"][data-speaker="ALL"]').count(),1);
 assert.equal(await page.locator('[data-gf-row="GF-COM-DNSD"] [data-repetitions="3"]').count(),1);
 assert.equal(await page.locator('[data-gf-row="GF-COM-FDNSD"] [data-repetitions="3"]').count(),1);
 assert.equal(await page.locator('[data-gf-row^="GF-COM-CONF-"][data-speaker="DEACON"]').count(),3);
 assert.equal(await page.locator('[data-event="GF-END-900"]').count(),3);
 assert.equal(await page.locator('[data-vn-status="EDITORIAL_REVIEW_ONLY"]').count(),250);
 assert.equal(await page.locator('.gf-row.side .mr-face [data-vn-status="EDITORIAL_REVIEW_ONLY"]').count(),250);
 assert.equal(await page.locator('[data-vn-status="EDITORIAL_REVIEW_ONLY"][lang="'+lang+'"]').count(),250);
 assert.equal(await page.locator('[data-gf-row="GF-SOP-08-I"] [data-vn-status="EDITORIAL_REVIEW_ONLY"]').count(),1);
 assert.equal(await page.locator('[data-event="GF-LESS-110"] [data-vn-status="EDITORIAL_REVIEW_ONLY"]').count(),6);
 assert.equal(await page.locator('[data-event="GF-LESS-210"] [data-vn-status="EDITORIAL_REVIEW_ONLY"]').count(),12);
 assert.equal(await page.locator('[data-gf-row^="GF-PASS-"] [data-vn-status="EDITORIAL_REVIEW_ONLY"]').count(),116);
 assert.equal(await page.locator('[data-gf-row^="GF-IMP-"] [data-vn-status="EDITORIAL_REVIEW_ONLY"]').count(),14);
 assert.equal(await page.locator('[data-gf-row^="GF-CRUX-"] [data-vn-status="EDITORIAL_REVIEW_ONLY"]').count(),11);
 for(const [role,count] of [["CHRONISTA",67],["CHRISTUS",15],["SYNAGOGA",34]])assert.equal(await page.locator('[data-speaker="'+role+'"] [data-vn-status="EDITORIAL_REVIEW_ONLY"]').count(),count);
 assert.equal(await page.locator('[data-event="GF-COM-850"]').count(),0);
 await page.locator('[data-communion="true"]').click();assert.equal((await state()).count,74);assert.equal(await page.locator('[data-event="GF-COM-850"]').count(),1);assert.equal(await page.locator('[data-vn-status="EDITORIAL_REVIEW_ONLY"]').count(),251);
 await page.locator('[data-veneration="CORPORATE_SILENT"]').click();assert.equal((await state()).count,70);assert.equal(await page.locator('[data-event="GF-COM-850"]').count(),1);
 await page.locator('[data-communion="false"]').click();assert.equal((await state()).count,69);assert.equal(await page.locator('[data-event="GF-COM-850"]').count(),0);
 await page.locator('[data-veneration="PERSONAL"]').click();assert.equal((await state()).count,73);
 for(let n=1;n<=9;n++){const num=String(n).padStart(2,"0");for(const [suffix,posture] of [["K","KNEEL"],["R","STAND"]]){const c=page.locator('[data-gf-card="GF-SOP-'+num+'-'+suffix+'"]');assert.equal(await c.getAttribute("data-posture"),posture);assert.equal(await c.locator('[data-gf-row="GF-SOP-'+num+'-'+suffix+'"]').count(),1);}}
 for(let n=1;n<=3;n++){const k=page.locator('[data-gf-card="GF-X-52'+n+'"]');assert.equal(await k.getAttribute("data-posture"),"KNEEL");assert.equal(await k.locator('[data-cross-stage="'+n+'"]').count(),1);}
 assert.equal(await page.locator('[data-gf-row^="GF-IMP-"]').count(),14);assert.equal(await page.locator('[data-gf-row^="GF-CRUCEM-"]').count(),3);assert.equal(await page.locator('[data-gf-row^="GF-CRUX-"]').count(),11);
 assert.equal(await page.locator('[data-event="GF-VEN-620"]').count(),1);
 await page.locator('[data-veneration="CORPORATE_SILENT"]').click();assert.equal((await state()).count,69);assert.equal(await page.locator('[data-event="GF-VEN-620"]').count(),0);assert.equal(await page.locator('[data-event="GF-VEN-650"]').count(),1);
 await page.locator('[data-veneration="PERSONAL"]').click();assert.equal((await state()).count,73);
 await page.locator('[data-gf-card="GF-PASS-330"]').scrollIntoViewIfNeeded();
 await page.locator('[data-mode-choice="simple"]').click();assert.equal((await state()).mode,"simple");
 // Go back to the first text card deterministically; retain expandable Simple text.
 for(let i=(await state()).i;i>2;i--)await page.locator('[data-step="prev"]').click();
 assert.equal(await page.locator("details").count(),1);await page.locator("summary").click();assert.equal(await page.locator("details[open]").count(),1);
 assert.deepEqual(errors,[]);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.close();passed++}
 console.log("PASS "+passed+" native review browser configurations");
}finally{await browser?.close();await new Promise(r=>server.close(r))}
