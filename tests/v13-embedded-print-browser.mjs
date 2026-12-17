// Browser qualification of the stabilization checkout, never the production Pages URL.
import assert from "node:assert/strict";
import {chromium} from "@playwright/test";
import {createServer} from "node:http";
import {createReadStream} from "node:fs";
import {stat,mkdir,writeFile} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
const app=resolve("app"),out=resolve("artifacts/v13-embedded-print");
await mkdir(out,{recursive:true});
const types={".html":"text/html",".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".json":"application/json",".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".webp":"image/webp",".woff2":"font/woff2"};
const server=createServer(async(req,res)=>{
 try{const path=resolve(app,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));
  if(!path.startsWith(app+sep)){res.writeHead(403).end();return;}
  const info=await stat(path);if(!info.isFile()){res.writeHead(404).end();return;}
  res.writeHead(200,{"Content-Type":types[extname(path)]||"application/octet-stream","Cache-Control":"no-store"});createReadStream(path).pipe(res);
 }catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const origin="http://127.0.0.1:"+server.address().port;



const report={cases:[]};let browser;
try{
 browser=await chromium.launch({headless:true});
 for(const lang of ["en","fr"]){
  const ctx=await browser.newContext({viewport:{width:390,height:820},serviceWorkers:"block"}),page=await ctx.newPage();
  const r={lang,pass:false};report.cases.push(r);
  try{
   await page.goto(origin+"/index.html");
   let f=page.frameLocator("#frames iframe").last();
   await f.locator("body").evaluate((_,lang)=>window.AO.go("mass",{date:"2026-12-25",fi:"2",form:"cantata",mode:"live",lang,dock:"0"}),lang);
   await page.locator('#frames iframe[src*="mass.html"]').last().waitFor({state:"attached"});f=page.frameLocator("#frames iframe").last();
   await f.locator("#body .mr-card").first().waitFor();
   await f.locator('#nav [data-a="next"]').click();
   const state=()=>f.locator("body").evaluate(()=>({date:window.__mass.P.date,fi:window.__mass.S.fi,i:window.__mass.S.i,mode:window.__mass.S.mode,lang:window.__mass.S.lang}));
   const before=await state();
   await f.locator("#more").click();await f.locator('#sheet.on [data-a="sheetPanel"]').click();
   await f.locator('#sheet.on [data-k="scope"][data-v="full"]').click();await f.locator('#sheet.on [data-a="makeSheet"]').click();
   const art=f.locator(".ps");await art.waitFor();const expected=await art.innerText();
   if(lang==="fr"){assert.match(await art.locator("h1").innerText(),/Nativité.*Messe du jour/);assert.match(await art.locator("header").innerText(),/Ire classe.*Blanc/);assert.match(await art.locator('[data-print-block="AO.SM.B005"] h2').innerText(),/Confiteor du célébrant/);}
   assert.ok(await art.locator("[data-print-action]").count()>0);assert.equal(await art.locator('[data-print-cue] [lang="la"]').evaluateAll(ns=>ns.filter(n=>/^\[/.test(n.textContent.trim())).length),0);
   const [popup]=await Promise.all([page.waitForEvent("popup"),f.locator('[data-a="doPrint"]').click()]);
   await popup.locator("#printNow:enabled").waitFor();assert.equal(await popup.locator(".ps").innerText(),expected);assert.equal(await popup.locator("#mr,#frames").count(),0);
   await popup.evaluate(()=>{window.print=()=>{window.__printed=true}});await popup.locator("#printNow").click();assert.equal(await popup.evaluate(()=>window.__printed),true);
   await popup.pdf({path:resolve(out,lang+".pdf"),preferCSSPageSize:true,printBackground:false});await popup.close();
   await f.locator('[data-a="exitPrint"]').click();assert.deepEqual(await state(),before);r.pass=true;
  }catch(e){r.failure=String(e.stack||e)}finally{await ctx.close()}
 }
}finally{await browser?.close();await new Promise(r=>server.close(r));await writeFile(resolve(out,"report.json"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify(report,null,2))}
assert.ok(report.cases.length===2&&report.cases.every(c=>c.pass));
