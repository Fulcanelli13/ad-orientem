// Browser qualification of the stabilization checkout, never the production Pages URL.
import assert from "node:assert/strict";
import {chromium} from "@playwright/test";
import {createServer} from "node:http";
import {createReadStream} from "node:fs";
import {stat,mkdir,writeFile} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
const app=resolve("app"),out=resolve("artifacts/v13-full-print");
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


const cases=[
 {date:"2026-12-20",form:"low",lang:"en",asp:"0",leo:"1"},
 {date:"2026-12-20",form:"cantata",lang:"fr",asp:"1"},
 {date:"2026-12-25",fi:"2",form:"low",lang:"fr"},
 {date:"2026-11-02",fi:"1",form:"solemn",lang:"en",abs:"1",body:"1",proc:"1"},
 {date:"2026-12-19",form:"solemn",lang:"fr",ember:"short"},
 {date:"2027-02-10",form:"solemn",lang:"en",ashesRite:"1"},
 {date:"2027-03-21",form:"solemn",lang:"fr",palmsRite:"1"},
 {date:"2027-03-21",form:"low",lang:"en",shortPalm:"1"}
];
const report={commit:process.env.GITHUB_SHA||null,cases:[]};let browser;
const state=p=>p.evaluate(()=>{const m=window.__mass;return {date:m.P.date,fi:m.S.fi,mode:m.S.mode,form:m.S.form,solemn:m.S.solemn,i:m.S.i,source:m.P.sourcePath,lang:m.S.lang,asp:m.S.asp,abs:m.S.abs,body:m.S.body,proc:m.S.proc,leo:m.S.leo,ashesRite:m.S.ashesRite,palmsRite:m.S.palmsRite,shortPalm:m.S.shortPalm,emberShort:m.S.emberShort}});
const norm=s=>String(s??"").replace(/\s+/g," ").trim();
try{
 browser=await chromium.launch({headless:true});
 for(const [i,c] of cases.entries()){
  const r={...c,pass:false,errors:[]};report.cases.push(r);
  const ctx=await browser.newContext({viewport:{width:390,height:820},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await ctx.newPage();
  p.setDefaultTimeout(15000);p.on("pageerror",e=>r.errors.push(e.message));await p.route("**/*",x=>x.request().url().startsWith(origin+"/")?x.continue():x.abort());
  try{
   await p.goto(origin+"/mass.html?"+new URLSearchParams({fi:"0",mode:"live",asp:"0",leo:"0",dock:"0",incense:"1",...c}),{waitUntil:"domcontentloaded"});
   await p.waitForFunction(()=>window.__mass?.P&&window.__mass.CARDS.length);
   await p.locator('#nav [data-a="next"]').click();const before=await state(p);
   const expected=await p.evaluate(()=>window.__mass.SEQ.filter(x=>!x.omitted&&x.b.extra!=="end").flatMap(x=>x.units.filter(u=>!u.head&&!u.rub&&!u.note&&!/^\[[^\]]+\]$/.test(String(u.la||"").trim())&&(u.la||u.v)).map(u=>[u.c,u.la||"",u.v||""])));
   await p.locator("#more").click();await p.locator('#sheet.on [data-a="sheetPanel"]').click();
   await p.locator('#sheet.on [data-k="scope"][data-v="full"]').click();
   await p.locator('#sheet.on [data-a="makeSheet"]').click();
   await p.locator('.ps[data-print-scope="full"]').waitFor();
   const actual=await p.locator(".ps [data-print-cue]").evaluateAll(ns=>ns.map(n=>[n.dataset.printCue,n.querySelector('[lang="la"]')?.innerText||"",n.querySelector('[lang]:not([lang="la"])')?.innerText||""]));
   assert.deepEqual(actual.map(a=>a.map(norm)),expected.map(a=>a.map(norm)),"complete ordered bilingual text");
   assert.ok(actual.length>100);r.cues=actual.length;await p.screenshot({path:resolve(out,"preview-"+i+".png")});
   await p.locator('[data-a="exitPrint"]').click();await p.locator('#mr[data-mode="live"]:not(.print)').waitFor();assert.deepEqual(await state(p),before,"return identity and position");
   assert.deepEqual(r.errors,[]);r.pass=true;
  }catch(e){r.failure=String(e.stack||e);await p.screenshot({path:resolve(out,"failure-"+i+".png")}).catch(()=>{})}finally{await ctx.close()}
 }
}finally{await browser?.close();await new Promise(r=>server.close(r));report.passed=report.cases.filter(c=>c.pass).length;report.failed=report.cases.length-report.passed;report.cues=report.cases.reduce((n,c)=>n+(c.cues||0),0);await writeFile(resolve(out,"report.json"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify(report,null,2))}
assert.equal(report.failed,0,"Full print acceptance failed");
