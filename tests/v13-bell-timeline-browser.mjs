// Browser qualification of the stabilization checkout, never the production Pages URL.
import assert from "node:assert/strict";
import {chromium} from "@playwright/test";
import {createServer} from "node:http";
import {createReadStream} from "node:fs";
import {stat,mkdir,writeFile} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
const app=resolve("app"),out=resolve("artifacts/v13-bell-timeline");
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


const cases=[];
for(const lang of ["en","fr"])for(const [form,incense] of [["low","0"],["cantata","0"],["cantata","1"],["solemn","1"]]){
 cases.push({lang,form,incense,date:"2026-12-20",asp:form==="low"?"0":"1"});
 cases.push({lang,form,incense,date:"2026-11-02",abs:"1",body:"1",proc:"1",requiem:true});
}
for(const lang of ["en","fr"]){
 cases.push({lang,form:"solemn",incense:"1",date:"2027-02-10",ashesRite:"1"});
 cases.push({lang,form:"solemn",incense:"1",date:"2027-03-21",palmsRite:"1"});
}
const ids=["AO.SM.C0145","AO.SM.C0161","AO.SM.C0174","AO.SM.C0181","AO.SM.C0225"];
const report={commit:process.env.GITHUB_SHA||null,cases:[]};
let browser;
try{
 browser=await chromium.launch({headless:true});
 for(const [n,c] of cases.entries()){
  const r={...c,pass:false,visited:0,bells:[],errors:[]};report.cases.push(r);
  const ctx=await browser.newContext({viewport:{width:[320,360,390][n%3],height:820},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:"reduce",serviceWorkers:"block"}),page=await ctx.newPage();
  page.setDefaultTimeout(12000);page.on("pageerror",e=>r.errors.push(e.message));await page.route("**/*",x=>x.request().url().startsWith(origin+"/")?x.continue():x.abort());
  try{
   await page.goto(origin+"/mass.html?"+new URLSearchParams({fi:"0",mode:"live",asp:"0",leo:"0",dock:"0",...c}),{waitUntil:"domcontentloaded"});
   await page.waitForFunction(()=>window.__mass?.P&&window.__mass.CARDS.length);
   const v=await page.evaluate(()=>({date:window.__mass.P.date,count:window.__mass.CARDS.length,req:!!window.__mass.P.isRequiem}));assert.equal(v.date,c.date);assert.equal(v.req,!!c.requiem);
   for(let i=0;i<v.count;i++){
    const active=await page.evaluate(()=>{const m=window.__mass;return {i:m.S.i,extra:m.CARDS[m.S.i].items.every(n=>!!m.SEQ[n].b.extra)}});
    assert.equal(active.i,i);
    const bells=await page.locator("#body [data-bell-id]").evaluateAll(ns=>ns.map(n=>({id:n.dataset.bellId,cue:n.dataset.bellCue,instrument:n.dataset.bellInstrument,authority:n.dataset.bellAuthority,conditional:n.dataset.bellConditional,status:n.dataset.bellStatus,icons:n.querySelectorAll("img").length,text:n.textContent})));
    if(active.extra||c.requiem)assert.equal(bells.length,0,"unapproved bell at rite or Requiem card "+i);
    for(const b of bells){assert.equal(b.status,"EXPECTED_NOT_OBSERVED");assert.equal(b.instrument,"ALTAR_BELL");assert.equal(b.icons,1);assert.ok(ids.includes(b.cue));if(b.cue===ids[4])assert.equal(b.conditional,"true");r.bells.push({...b,card:i})}
    r.visited++;
    if(i<v.count-1)await page.locator('#nav [data-a="next"]').click();
   }
   assert.deepEqual(r.bells.map(x=>x.cue),c.requiem?[]:ids,"bell sequence and uniqueness");
   assert.deepEqual(r.errors,[]);r.pass=true;
  }catch(e){r.failure=String(e.stack||e);await page.screenshot({path:resolve(out,"failure-"+n+".png")}).catch(()=>{})}finally{await ctx.close()}
 }
}finally{await browser?.close();await new Promise(r=>server.close(r));report.passed=report.cases.filter(x=>x.pass).length;report.failed=report.cases.length-report.passed;report.visited=report.cases.reduce((n,c)=>n+c.visited,0);await writeFile(resolve(out,"report.json"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify({passed:report.passed,failed:report.failed,visited:report.visited,failures:report.cases.filter(x=>!x.pass).map(x=>({date:x.date,form:x.form,lang:x.lang,failure:x.failure}))},null,2))}
assert.equal(report.failed,0,"Native bell timeline acceptance failed");
