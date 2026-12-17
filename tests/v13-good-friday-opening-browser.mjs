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
 assert.equal((await state()).count,17);const rows=[];
 for(let i=0;i<17;i++){assert.equal((await state()).i,i);rows.push(...await page.locator("[data-gf-row]").evaluateAll(els=>els.map(e=>e.dataset.gfRow)));if(i<16)await page.locator('[data-step="next"]').click()}
 assert.equal(rows.length,new Set(rows).size);assert.equal(await page.locator("[data-review-end]").count(),1);assert.equal(await page.locator('[data-step="next"]').isDisabled(),true);
 await page.locator('[data-mode-choice="missal"]').click();assert.equal(await page.locator("[data-gf-card]").count(),17);assert.deepEqual(await page.locator("[data-gf-row]").evaluateAll(els=>els.map(e=>e.dataset.gfRow)),rows);assert.equal(await page.locator("[data-speaker]").count(),116);
 await page.locator('[data-mode-choice="simple"]').click();assert.equal((await state()).mode,"simple");assert.equal(await page.locator("details").count(),1);await page.locator("summary").click();assert.equal(await page.locator("details[open]").count(),1);
 assert.deepEqual(errors,[]);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.close();passed++}
 console.log("PASS "+passed+" native review browser configurations");
}finally{await browser?.close();await new Promise(r=>server.close(r))}
