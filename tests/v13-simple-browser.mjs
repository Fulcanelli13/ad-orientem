// Browser qualification of the stabilization checkout, never the production Pages URL.
import assert from "node:assert/strict";
import {chromium} from "@playwright/test";
import {createServer} from "node:http";
import {createReadStream} from "node:fs";
import {stat,mkdir,writeFile} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
const app=resolve("app"),out=resolve("artifacts/v13-simple-browser");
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
for(const width of [320,360,390])for(const lang of ["en","fr"])for(const [form,incense] of [["low","0"],["cantata","0"],["cantata","1"],["solemn","1"]])cases.push({width,lang,form,incense,date:"2027-02-14"});
for(const [date,fi,extra] of [["2026-12-16",0,{}],["2026-12-19",0,{ember:"short"}],["2026-12-20",0,{}],["2026-12-25",0,{}],["2026-12-25",1,{}],["2026-12-25",2,{}],["2026-11-02",0,{}],["2027-03-14",0,{}],["2027-02-10",0,{ashesRite:"1"}],["2027-03-21",0,{palmsRite:"1"}],["2027-03-21",0,{shortPalm:"1"}]])cases.push({width:360,lang:"fr",form:extra.shortPalm?"low":"solemn",incense:"1",date,fi,extra});
const report={schema:"AO_V131_SIMPLE_BROWSER_V1",commit:process.env.GITHUB_SHA||null,physicalDeviceVerified:false,scope:"standalone app/mass.html from checked-out app directory",cases:[]};
let browser;
const read=page=>page.evaluate(()=>{const m=window.__mass,c=m.CARDS[m.S.i];return {mode:m.S.mode,i:m.S.i,count:m.CARDS.length,date:m.P?.date,fi:m.S.fi,title:c?.title,ids:c?.items.map(j=>m.SEQ[j].b.id)||[],prefix:m.SEQ.filter(x=>["ash-rite","palm-rite"].includes(x.b.extra)).length};});
const mode=(page,name)=>page.locator('#bar [data-a="mode"][data-v="'+name+'"]').click();
const key=c=>[c.width,c.lang,c.form,c.incense,c.date,c.fi??0,Object.keys(c.extra||{}).join("-")].join("-");
async function checkLayout(page){
 const x=await page.evaluate(()=>{const root=document.querySelector("#mr"),bar=document.querySelector("#bar"),body=document.querySelector("#body"),rect=root.getBoundingClientRect();return {viewport:innerWidth,root:rect.width,bar:bar.scrollWidth,barClient:bar.clientWidth,body:body.scrollWidth,bodyClient:body.clientWidth,buttons:[...bar.querySelectorAll("button")].map(b=>{const r=b.getBoundingClientRect();return {w:r.width,h:r.height,left:r.left,right:r.right};})};});
 assert.ok(x.root<=x.viewport+1,"root overflow "+JSON.stringify(x));assert.ok(x.bar<=x.barClient+1,"mode bar overflow");assert.ok(x.body<=x.bodyClient+1,"reading body overflow");
 assert.ok(x.buttons.every(b=>b.w>=43&&b.h>=43&&b.left>=-1&&b.right<=x.viewport+1),"clipped or undersized mode controls "+JSON.stringify(x));return x;
}
try{
 browser=await chromium.launch({headless:true});
 for(const c of cases){
  const result={...c,pass:false,checks:[],errors:[],failedResources:[]};report.cases.push(result);
  const ctx=await browser.newContext({viewport:{width:c.width,height:820},isMobile:true,hasTouch:true,deviceScaleFactor:1,locale:c.lang==="fr"?"fr-FR":"en-GB",reducedMotion:"reduce",serviceWorkers:"block"});
  const page=await ctx.newPage();page.setDefaultTimeout(12000);
  page.on("pageerror",e=>result.errors.push(String(e.message)));
  page.on("response",r=>{if(r.url().startsWith(origin)&&r.status()>=400)result.failedResources.push({url:r.url(),status:r.status()})});
  await page.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
  const snap=async name=>{await page.screenshot({path:resolve(out,key(c)+"-"+name+".png"),animations:"disabled"});};
  try{
   await page.goto(origin+"/mass.html?"+new URLSearchParams({date:c.date,fi:String(c.fi??0),mode:"simple",lang:c.lang,form:c.form,incense:c.incense,asp:"0",leo:"0",dock:"0",...c.extra}),{waitUntil:"domcontentloaded"});
   await page.waitForFunction(()=>window.__mass?.P&&window.__mass.CARDS.length>0);
   const start=await read(page);assert.equal(start.mode,"simple");assert.equal(start.date,c.date);assert.equal(start.fi,c.fi??0);
   if(c.extra?.ashesRite)assert.equal(start.prefix,14);
   if(c.extra?.palmsRite)assert.equal(start.prefix,26);
   result.layout=await checkLayout(page);await snap("simple-entry");
   assert.equal(await page.locator(".mr-simple-progress").count(),1);
   assert.equal(await page.locator("#dock").isVisible(),false);
   await page.locator('#nav [data-a="next"]').click();assert.equal((await read(page)).i,1);
   await page.locator('#nav [data-a="prev"]').click();assert.equal((await read(page)).i,0);
   result.checks.push("manual next and previous");
   // Navigate only through actual UI controls. Find a card with expandable source text.
   let expanded=false;
   for(let i=0;i<start.count;i++){
    const d=page.locator("#body details.mr-simple-text").first();
    if(await d.count()){
     await d.locator("summary").click();assert.equal(await d.getAttribute("open"),"");
     assert.ok(await d.locator(".mr-u").first().isVisible(),"expanded source not visible");
     await snap("expanded");
     await d.locator("summary").click();assert.equal(await d.getAttribute("open"),null);
     expanded=true;break;
    }
    const next=page.locator('#nav [data-a="next"]');if(await next.isDisabled())break;await next.click();
   }
   assert.ok(expanded,"no expandable text anywhere");result.checks.push("expand/collapse original prayer");
   const before=await read(page);
   await mode(page,"live");assert.equal((await read(page)).i,before.i);assert.equal((await read(page)).count,before.count);
   await mode(page,"missal");assert.equal((await read(page)).mode,"missal");
   assert.ok(await page.locator("#body [data-mass-block]").count()>10);
   await snap("missal-landing");await mode(page,"simple");assert.equal((await read(page)).i,before.i,"unchanged Missal landing must round-trip exact card");
   result.checks.push("Simple–LIVE–Missal–Simple exact round trip");
   // Scroll to the actual Host elevation source cue in the continuous Missal.
   await mode(page,"missal");
   const cue=page.locator('#body [data-cue="AO.SM.C0174"]').first();assert.equal(await cue.count(),1);
   await cue.evaluate(el=>{const b=document.querySelector("#body");b.scrollTop+=el.getBoundingClientRect().top-b.getBoundingClientRect().top+1;});
   await mode(page,"live");
   assert.equal(await page.locator('#body [data-cue="AO.SM.C0174"]').count(),1,"Missal scroll lost Host elevation");
   await snap("live-elevation");
   await mode(page,"simple");assert.equal(await page.locator('#body [data-cue="AO.SM.C0174"]').count(),1,"Simple lost Host elevation");
   assert.ok(await page.locator("#body .mr-g").count()>0,"elevation gesture missing");
   result.checks.push("Missal scroll to elevation, transfer, visible gesture");
   await checkLayout(page);assert.deepEqual(result.errors,[],"uncaught browser errors");result.pass=true;
  }catch(e){result.failure=String(e.stack||e);await snap("failure").catch(()=>{});}
  finally{await ctx.close();}
 }
}finally{
 await browser?.close();await new Promise(r=>server.close(r));
 report.passed=report.cases.filter(c=>c.pass).length;report.failed=report.cases.length-report.passed;
 await writeFile(resolve(out,"report.json"),JSON.stringify(report,null,2)+"\n");
 console.log(JSON.stringify({passed:report.passed,failed:report.failed,cases:report.cases.map(c=>({key:key(c),pass:c.pass,failure:c.failure?.split("\n")[0]}))},null,2));
}
assert.equal(report.failed,0,"Browser qualification failures; inspect report.json and screenshots");
