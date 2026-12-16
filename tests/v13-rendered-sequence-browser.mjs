// Browser qualification of the stabilization checkout, never the production Pages URL.
import assert from "node:assert/strict";
import {chromium} from "@playwright/test";
import {createServer} from "node:http";
import {createReadStream} from "node:fs";
import {stat,mkdir,writeFile} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
const app=resolve("app"),out=resolve("artifacts/v13-rendered-sequence");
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

/* Exact applicable source cue text and sequence, then compare every rendered
   card in LIVE and Simple against the continuous Missal. No source mutation,
   no programmatic card jumps. Hidden long text is compared separately from
   visibility of the short cue. Source note/end units are counted separately
   because their renderer intentionally has no data-cue attribute. */
const cases=[
 ["2026-12-16",0,"low","en",320,{}],
 ["2026-12-16",0,"solemn","fr",360,{}],
 ["2026-12-19",0,"cantata","en",390,{}],
 ["2026-12-19",0,"solemn","fr",320,{ember:"short"}],
 ["2026-12-20",0,"cantata","fr",360,{incense:"0"}],
 ["2026-12-25",0,"solemn","en",390,{}],
 ["2026-12-25",1,"cantata","fr",320,{}],
 ["2026-12-25",2,"low","en",360,{}],
 ["2026-11-02",0,"low","fr",390,{}],
 ["2026-11-02",1,"cantata","en",320,{}],
 ["2026-11-02",2,"solemn","fr",360,{}],
 ["2027-02-10",0,"solemn","en",390,{ashesRite:"1"}],
 ["2027-02-10",0,"low","fr",320,{}],
 ["2027-02-14",0,"cantata","en",360,{}],
 ["2027-03-14",0,"solemn","fr",390,{}],
 ["2027-03-21",0,"solemn","en",320,{palmsRite:"1"}],
 ["2027-03-21",0,"low","fr",360,{shortPalm:"1"}]
].map(([date,fi,form,lang,width,extra])=>({date,fi,form,lang,width,extra}));
const report={schema:"AO_V131_RENDERED_SEQUENCE_V1",commit:process.env.GITHUB_SHA||null,cases:[]};
const browser=await chromium.launch({headless:true});
const normal=s=>String(s??"").replace(/\s+/g," ").trim();
const key=r=>[r.date,r.fi,r.form,r.lang,r.width,Object.keys(r.extra).join("-")].join("-");
function compare(actual,expected,label){
 assert.equal(actual.length,expected.length,label+" length");
 for(let i=0;i<expected.length;i++)assert.deepEqual(actual[i],expected[i],label+" at "+i+" cue "+expected[i][0]);
}
async function expected(page){
 return page.evaluate(()=>{
 const m=window.__mass,units=m.SEQ.filter(x=>!x.omitted).flatMap(x=>x.units);
 const norm=s=>String(s??"").replace(/\s+/g," ").trim();
 return {date:m.P.date,fi:m.S.fi,source:m.P.sourcePath,notes:units.filter(u=>u.note).length,ends:units.filter(u=>u.end).length,
 rows:units.filter(u=>!u.note&&!u.end).map(u=>{
  if(u.head)return [u.c,"head",norm(u.head)];
  if(!u.rub&&u.la&&/^\[[^\]]+\]$/.test(u.la.trim()))return [u.c,"act",norm((u.v||u.la).replace(/^\[|\]$/g,""))];
  if(u.rub)return [u.c,"rub",norm(u.rub)];
  return [u.c,"text",norm(u.la),norm(u.v)];
 })};
 });
}
async function rendered(page){
 return page.locator("#body").evaluate(el=>{
 const norm=s=>String(s??"").replace(/\s+/g," ").trim();
 // textContent drops the line break represented by BR. Reconstruct it
 // without relying on layout or opening every details disclosure.
 const txt=n=>n?norm(Array.from(n.childNodes).map(x=>x.nodeName==="BR"?" ":x.nodeType===3?x.textContent:txt(x)).join("")):"";
 return [...el.querySelectorAll("[data-cue]")].filter(n=>!n.closest("[data-omitted]")).map(n=>{
 const id=n.dataset.cue;
 if(n.matches(".mr-sub"))return [id,"head",txt(n)];
 if(n.matches(".mr-act"))return [id,"act",txt(n)];
 if(n.matches(".mr-rub"))return [id,"rub",txt(n)];
 return [id,"text",txt(n.querySelector("p.la")),txt(n.querySelector("p.vn"))];
 });
 });
}
async function open(page,c,mode){
 const p={date:c.date,fi:String(c.fi),form:c.form,lang:c.lang,mode,incense:c.form==="low"?"0":"1",asp:"0",leo:"0",dock:"0",...c.extra};
 await page.goto(origin+"/mass.html?"+new URLSearchParams(p),{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>window.__mass?.P&&window.__mass.CARDS.length>0);
 await page.locator('#mr[data-mode="'+mode+'"]').waitFor();
 const v=await page.evaluate(()=>{const m=window.__mass;return {date:m.P.date,fi:m.S.fi,view:m.S.view,i:m.S.i,count:m.CARDS.length}});
 assert.equal(v.date,c.date);assert.equal(v.fi,c.fi);assert.equal(v.view,"both");return v;
}
try{for(const c of cases){
 const r={...c,pass:false,modes:{},errors:[]};report.cases.push(r);
 const ctx=await browser.newContext({viewport:{width:c.width,height:820},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:"reduce",serviceWorkers:"block"});
 const page=await ctx.newPage();page.setDefaultTimeout(12000);page.on("pageerror",e=>r.errors.push(e.message));
 await page.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
 try{
  await open(page,c,"missal");const baseline=await expected(page);const missal=await rendered(page);compare(missal,baseline.rows,"Missal vs source");
  r.source={path:baseline.source,rows:baseline.rows.length,notes:baseline.notes,ends:baseline.ends};r.modes.missal={rows:missal.length};
  const cardStreams={};
  for(const mode of ["live","simple"]){
   const v=await open(page,c,mode);assert.equal(v.i,0,mode+" starts at first card");
   const rows=[],cards=[];let expanded=false,disclosures=0;
   for(let i=0;i<v.count;i++){
    const current=await page.evaluate(()=>({i:window.__mass.S.i,count:window.__mass.CARDS.length}));
    assert.equal(current.i,i);assert.equal(current.count,v.count);
    const card=page.locator("#body .mr-card");assert.equal(await card.count(),1);
    const title=await card.locator(".mr-ch h2").innerText();assert.ok(title.trim());
    const found=await rendered(page);rows.push(...found);cards.push({index:i,title,rows:found.length,first:found[0]?.[0],last:found.at(-1)?.[0]});
    assert.ok(await page.locator("#body").evaluate(e=>e.scrollWidth<=e.clientWidth+1),"horizontal body overflow");
    if(mode==="simple"){
     const d=card.locator("details.mr-simple-text");disclosures+=await d.count();
     if(await d.count()&&!expanded){const first=d.first();await first.locator("summary").click();assert.equal(await first.getAttribute("open"),"");assert.ok(await first.locator("[data-cue]").first().isVisible());await first.locator("summary").click();assert.equal(await first.getAttribute("open"),null);expanded=true}
     const progress=page.locator(".mr-simple-progress");assert.equal(await progress.getAttribute("aria-valuenow"),String(i+1));
    }
    if(i<v.count-1)await page.locator('#nav [data-a="next"]').click();
   }
   assert.equal(await page.locator('#nav [data-a="next"]').isDisabled(),true);
   r.modes[mode]={visited:v.count,rows:rows.length,cards,disclosures,expanded};
   compare(rows,baseline.rows,mode+" complete DOM vs source");
   cardStreams[mode]=cards;
   await page.screenshot({path:resolve(out,key(c)+"-"+mode+"-last.png")});
  }
  assert.deepEqual(cardStreams.live,cardStreams.simple,"LIVE/Simple card boundaries differ");
  assert.deepEqual(r.errors,[]);r.pass=true;
 }catch(e){r.failure=String(e.stack||e);await page.screenshot({path:resolve(out,key(c)+"-failure.png")}).catch(()=>{})}finally{await ctx.close()}
}}finally{await browser.close();await new Promise(r=>server.close(r));report.passed=report.cases.filter(x=>x.pass).length;report.failed=report.cases.length-report.passed;await writeFile(resolve(out,"report.json"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify({passed:report.passed,failed:report.failed,cardVisits:report.cases.reduce((n,r)=>n+Object.values(r.modes).reduce((a,m)=>a+(m.visited||0),0),0),failures:report.cases.filter(r=>!r.pass).map(r=>({date:r.date,form:r.form,lang:r.lang,failure:r.failure}))},null,2))}
assert.equal(report.failed,0,"Rendered sequence acceptance failed");
