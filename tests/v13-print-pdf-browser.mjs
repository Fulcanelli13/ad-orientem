// Browser qualification of the stabilization checkout, never the production Pages URL.
import assert from "node:assert/strict";
import {chromium} from "@playwright/test";
import {createServer} from "node:http";
import {createReadStream} from "node:fs";
import {stat,mkdir,writeFile} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
const app=resolve("app"),out=resolve("artifacts/v13-print-pdf");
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



// PDF output is produced by Chromium, not by reconstructing a second text.
const cases=[
 {date:"2026-12-20",form:"low",lang:"en",paper:"a4",face:"side",view:"both",ink:"rubric",leo:"1"},
 {date:"2026-12-20",form:"cantata",lang:"fr",paper:"a5",face:"side",view:"both",ink:"rubric",asp:"1"},
 {date:"2026-12-25",fi:"2",form:"low",lang:"fr",paper:"book",face:"side",view:"both",ink:"mono"},
 {date:"2026-11-02",fi:"1",form:"solemn",lang:"en",paper:"a5",face:"side",view:"both",ink:"mono",abs:"1",body:"1",proc:"1"},
 {date:"2026-12-19",form:"solemn",lang:"fr",paper:"a4",face:"side",view:"both",ink:"rubric",ember:"short"},
 {date:"2027-02-10",form:"solemn",lang:"en",paper:"a5",face:"stacked",view:"both",ink:"rubric",ashesRite:"1"},
 {date:"2027-03-21",form:"solemn",lang:"fr",paper:"book",face:"side",view:"both",ink:"rubric",palmsRite:"1"},
 {date:"2027-03-21",form:"low",lang:"en",paper:"a4",face:"side",view:"both",ink:"mono",shortPalm:"1"},
 {date:"2026-12-20",form:"low",lang:"en",paper:"a5",face:"stacked",view:"la",ink:"mono"},
 {date:"2026-12-20",form:"cantata",lang:"fr",paper:"a4",face:"stacked",view:"vern",ink:"mono"},
 {date:"2026-12-25",fi:"2",form:"low",lang:"en",paper:"a4",face:"side",view:"both",ink:"rubric",scope:"proper"},
 {date:"2026-12-20",form:"cantata",lang:"fr",paper:"a5",face:"side",view:"both",ink:"mono",scope:"proper"}
];
const report={commit:process.env.GITHUB_SHA||null,cases:[]};let browser;
try{
 browser=await chromium.launch({headless:true});
 for(const [i,c] of cases.entries()){
  const name=String(i).padStart(2,"0")+"-"+c.date+"-"+c.paper+"-"+c.lang;
  const r={...c,name,pass:false};report.cases.push(r);
  const ctx=await browser.newContext({viewport:{width:390,height:820},serviceWorkers:"block"}),p=await ctx.newPage();
  p.setDefaultTimeout(15000);await p.route("**/*",x=>x.request().url().startsWith(origin+"/")?x.continue():x.abort());
  try{
   await p.goto(origin+"/mass.html?"+new URLSearchParams({fi:"0",mode:"live",asp:"0",leo:"0",dock:"0",incense:"1",...c}),{waitUntil:"domcontentloaded"});
   await p.waitForFunction(()=>window.__mass?.P&&window.__mass.CARDS.length);
   await p.locator("#more").click();await p.locator('#sheet.on [data-a="sheetPanel"]').click();
   for(const [k,v] of Object.entries({scope:c.scope||"full",paper:c.paper,face:c.face,view:c.view,ink:c.ink}))await p.locator('#sheet.on [data-k="'+k+'"][data-v="'+v+'"]').click();
   await p.locator('#sheet.on [data-a="makeSheet"]').click();
   const article=p.locator(".ps");await article.waitFor();
   await p.emulateMedia({media:"print"});await p.evaluate(()=>document.fonts.ready);
   assert.equal(await article.getAttribute("data-print-scope"),c.scope||"full");
   const dom=await article.evaluate(el=>{
    const pairs=[...el.querySelectorAll(".ps-u.side")].map(x=>{const a=x.querySelector('[lang="la"]').getBoundingClientRect(),b=x.querySelector('[lang]:not([lang="la"])').getBoundingClientRect();return a.left<b.left&&a.right<=b.left+1});
    return {text:el.innerText,cues:el.querySelectorAll("[data-print-cue]").length,pairs,ink:document.documentElement.dataset.printInk,paper:document.documentElement.dataset.paper,color:getComputedStyle(el.querySelector("h2")).color};
   });
   assert.equal(dom.ink,c.ink);assert.equal(dom.paper,c.paper);assert.ok(dom.pairs.every(Boolean),"Latin left / vernacular right");
   if(c.face==="side"&&c.view==="both")assert.ok(dom.pairs.length>0);
   if(c.ink==="mono")assert.equal(dom.color,"rgb(17, 17, 17)");
   await writeFile(resolve(out,name+".expected.json"),JSON.stringify({case:c,text:dom.text,cues:dom.cues,pairs:dom.pairs.length},null,2));
   await p.pdf({path:resolve(out,name+".pdf"),preferCSSPageSize:true,printBackground:false,displayHeaderFooter:false});
   r.cues=dom.cues;r.pairs=dom.pairs.length;r.pass=true;
  }catch(e){r.failure=String(e.stack||e);await p.screenshot({path:resolve(out,name+"-failure.png")}).catch(()=>{})}finally{await ctx.close()}
 }
}finally{await browser?.close();await new Promise(r=>server.close(r));report.passed=report.cases.filter(c=>c.pass).length;report.failed=report.cases.length-report.passed;await writeFile(resolve(out,"browser-report.json"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify(report,null,2))}
assert.equal(report.failed,0,"PDF generation failed");
