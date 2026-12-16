// Real shell -> Calendar -> Mass entrance -> reader -> guarded return, local checkout only.
import assert from "node:assert/strict";
import {chromium} from "@playwright/test";
import {createServer} from "node:http";
import {createReadStream} from "node:fs";
import {stat,mkdir,writeFile} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
const app=resolve("app"),out=resolve("artifacts/v13-audit-interface");await mkdir(out,{recursive:true});
const types={".html":"text/html",".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".json":"application/json",".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".webp":"image/webp",".woff2":"font/woff2"};
const server=createServer(async(req,res)=>{try{const p=resolve(app,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));if(!p.startsWith(app+sep)){res.writeHead(403).end();return;}const info=await stat(p);if(!info.isFile()){res.writeHead(404).end();return;}res.writeHead(200,{"Content-Type":types[extname(p)]||"application/octet-stream","Cache-Control":"no-store"});createReadStream(p).pipe(res);}catch{res.writeHead(404).end();}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));const origin="http://127.0.0.1:"+server.address().port;

const report={schema:"AO_V131_AUDIT_INTERFACE_V1",commit:process.env.GITHUB_SHA||null,cases:[]};
const browser=await chromium.launch({headless:true});
const frame=page=>page.frameLocator("#frames iframe").last();
async function shell(page){
 await page.clock.setFixedTime(new Date("2026-12-15T12:00:00Z"));
 await page.goto(origin+"/index.html",{waitUntil:"domcontentloaded"});
 await frame(page).locator("#home [data-a=openCal]").first().waitFor();
}
async function calendar(page,width){
 await shell(page);const f=frame(page);
 await f.locator("#home [data-a=openCal]").first().click();
 await f.locator('#cal.on .ctabs > button[data-v=month]').click();
 await f.locator('#cal.on [data-a=mview][data-v=grid]').click();
 const selected=f.locator('#cal.on .cell[data-v="2026-12-16"]');
 await selected.click();assert.equal(await selected.getAttribute("aria-pressed"),"true");
 assert.match(await selected.getAttribute("aria-label"),/16.*2026/);
 assert.match(await f.locator("#cal-date-status").textContent(),/16.*2026/);
 for(const filter of ["sanctorale","temporale"]){
  await f.locator('#cal.on [data-a=filter][data-v='+filter+']').click();
  assert.ok(await f.locator("#cal.on .cell.dim").count()>0,"Calendar filter must dim some cells");
  assert.equal(await selected.getAttribute("aria-pressed"),"true");
 }
 await f.locator('#cal.on [data-a=filter][data-v=all]').click();
 assert.equal(await f.locator("#cal.on .cell.dim").count(),0);
 await f.locator('#cal.on .ctabs > button[data-v=day]').click();
 const prev=f.locator("#cal.on .dnav button").first(),next=f.locator("#cal.on .dnav button").last();
 assert.equal(await prev.getAttribute("aria-label"),"Previous day");assert.equal(await next.getAttribute("aria-label"),"Next day");
 await next.click();assert.match(await f.locator("#cal-date-status").textContent(),/17.*2026/);
 await prev.click();assert.match(await f.locator("#cal-date-status").textContent(),/16.*2026/);
 let month=2026*12+12;
 for(const [yr,mo,days] of [[2027,3,[26,27]],[2026,4,[3,4]]]){
  await f.locator('#cal.on .ctabs > button[data-v=month]').click();
  const target=yr*12+mo;
  while(month!==target){month+=month<target?1:-1;const y=Math.floor((month-1)/12),m=(month-1)%12+1;await f.locator('#cal.on [data-a=month][data-v="'+y+"-"+String(m).padStart(2,"0")+'"]').click();}
  for(const [i,d] of days.entries()){
   const date=yr+"-"+String(mo).padStart(2,"0")+"-"+String(d).padStart(2,"0");
   await f.locator('#cal.on .cell[data-v="'+date+'"]').click();
   await f.locator('#cal.on .ctabs > button[data-v=day]').click();
   const text=await f.locator("#calScroll").innerText();
   assert.match(text,i===0?/BLACK \/ VIOLET/i:/VIOLET \/ WHITE/i);
   assert.match(text,i===0?/then violet for Communion/i:/then white for Mass/i);
   await page.screenshot({path:resolve(out,date+"-"+width+".png")});
   await f.locator('#cal.on .ctabs > button[data-v=month]').click();
  }
 }
}
async function formation(page,width){
 await shell(page);await page.locator('#tabbar [data-tab=formation]').click();let f=frame(page);
 const guides=f.locator('[data-go=guides]');assert.match(await guides.innerText(),/source-linked editorial dialogues/i);
 await guides.click();f=frame(page);await f.locator('[data-a=guide][data-v=pius]').waitFor();
 assert.match(await f.locator("body").innerText(),/not presented as verbatim historical quotations/i);
 await f.locator('[data-a=guide][data-v=pius]').click();
 await f.getByText(/Each answer is an editorial adaptation/).waitFor();
 await page.screenshot({path:resolve(out,"guides-"+width+".png")});
 await shell(page);await page.locator('#tabbar [data-tab=formation]').click();f=frame(page);
 await f.locator('[data-go=tenebrae]').click();f=frame(page);
 await f.locator("#rite-exit").waitFor();
 await page.waitForFunction(()=>document.querySelector("#frames iframe:last-child")?.title.includes("Tenebrae"));
 assert.match(await f.locator("body").evaluate(()=>document.title),/Tenebrae/);
 assert.equal(await f.locator("#rite-exit").getAttribute("aria-label"),"Exit ceremony");
 assert.equal(await f.locator('[data-nav="-1"]').getAttribute("aria-label"),"Previous scene");
 await f.locator('[data-nav="1"]').click();assert.match(await f.locator("body").evaluate(()=>document.title),/Tenebrae/);
 await page.screenshot({path:resolve(out,"tenebrae-"+width+".png")});
 await f.locator("#rite-exit").click();await frame(page).locator('[data-go=tenebrae]').waitFor();
}
async function office(page,width){
 await shell(page);let f=frame(page);
 await f.locator('#home .sc[data-v="pray|ch:6"]').click();f=frame(page);
 const dated=f.locator('[data-a=mod][data-v="office.compline_1960"]:visible').first();
 await dated.waitFor();
 const missing=f.locator(".prep:visible,.g-prep:visible").first();await missing.waitFor();
 assert.doesNotMatch(await missing.innerText(),/\bCompline\b|\bCompletorium\b/);
 await dated.click();f=frame(page);await f.locator(".cp-date").waitFor();
 assert.equal(await f.locator("body").evaluate(()=>window.__compline.S.date),"2026-12-15");
 assert.match(await f.locator(".cp-date").innerText(),/CERTIFIED DATE/i);
 assert.doesNotMatch(await f.locator("body").innerText(),/has not yet been certified/);
 await page.screenshot({path:resolve(out,"compline-"+width+".png")});
}
try{
 for(const width of [320,360,390])for(const [name,fn] of [["AO-06/21",calendar],["AO-07/10",formation],["AO-11",office]]){
  const r={width,name,pass:false,errors:[]};report.cases.push(r);
  const ctx=await browser.newContext({viewport:{width,height:740},isMobile:true,hasTouch:true,reducedMotion:"reduce",serviceWorkers:"block"});
  const page=await ctx.newPage();page.setDefaultTimeout(12000);page.on("pageerror",e=>r.errors.push(e.message));
  await page.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
  try{await fn(page,width);assert.deepEqual(r.errors,[]);r.pass=true}
  catch(e){r.failure=String(e.stack||e);await page.screenshot({path:resolve(out,name.replace(/[^a-z0-9]/gi,"-")+"-"+width+"-failure.png")}).catch(()=>{})}
  finally{await ctx.close()}
 }
}finally{await browser.close();await new Promise(r=>server.close(r));report.passed=report.cases.filter(x=>x.pass).length;report.failed=report.cases.length-report.passed;await writeFile(resolve(out,"report.json"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify({passed:report.passed,failed:report.failed,failures:report.cases.filter(x=>!x.pass)},null,2))}
assert.equal(report.failed,0,"Interface acceptance failures");
