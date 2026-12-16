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
const lockedIconPaths=["assets/active/mass-final/ref_112210.png","assets/active/mass-v46/priest_centre_hands_rich.svg","assets/active/mass-final/new_priest_facing.png","assets/active/mass-v46/priest_gospel_rich.svg","assets/active/mass-v46/priest_epistle_rich.svg","assets/active/mass-v46/priest_sedilia_rich.svg","assets/active/mass-v46/priest_rail_rich.svg","assets/active/mass-final/ao_chant.svg","assets/active/mass-v46/priest_audible.svg","assets/active/mass-final/ao_pray_audible.svg","assets/active/mass-final/ao_pray_silent.svg","assets/active/mass-v46/bells.svg","assets/active/mass-v46/priest_elevate_host_rich.svg","assets/active/mass-v46/priest_elevate_chalice_rich.svg","assets/active/mass-v46/priest_elevation.svg","assets/active/mass-final/ao_elevation_chalice.svg","assets/active/mass-final/ea_priest_fraction_host.svg","assets/active/mass-final/ea_priest_commingling.svg","assets/active/mass-final/ea_priest_communion_host.svg","assets/active/mass-final/ea_priest_communion_chalice.svg","assets/active/mass-final/ao_purify_chalice.svg","assets/active/mass-final/ao_purify_fingers.svg","assets/active/mass-final/new_priest_genuflect.png"];
const report={schema:"AO_V131_RENDERED_SEQUENCE_V2",commit:process.env.GITHUB_SHA||null,cases:[],formularyLayout:[],iconDelivery:null};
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
async function checkHeader(page,fi){
 const layout=await page.locator(".mr-fm").evaluate(el=>{
  const body=document.querySelector("#body"),b=el.getBoundingClientRect();
  return {bodyWidth:body.clientWidth,scrollWidth:body.scrollWidth,buttons:[...el.querySelectorAll("button")].map(n=>{const r=n.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return {label:n.textContent,selected:n.getAttribute("aria-pressed"),width:r.width,height:r.height,contained:r.left>=b.left-1&&r.right<=b.right+1&&r.top>=b.top-1&&r.bottom<=b.bottom+1,contentFits:n.scrollWidth<=n.clientWidth+1,hit:n.contains(document.elementFromPoint(x,y))}})};
 });
 assert.equal(layout.buttons.length,3);
 assert.equal(layout.scrollWidth<=layout.bodyWidth+1,true,"formulary header overflow "+JSON.stringify(layout));
 assert.ok(layout.buttons.every(b=>b.width>=43&&b.height>=43&&b.contained&&b.contentFits&&b.hit),"formulary button clipping "+JSON.stringify(layout));
 assert.equal(layout.buttons.filter(b=>b.selected==="true").length,1);
 assert.equal(layout.buttons[fi].selected,"true");return layout;
}
async function checkIcons(page){
 return page.locator("#body .mr-ref-icon").evaluateAll(async nodes=>{
  const out=[];
  for(const im of nodes){let error=null;try{await im.decode()}catch(e){error=String(e)}out.push({path:im.getAttribute("src"),ok:im.complete&&im.naturalWidth>0&&im.naturalHeight>0&&!error,error});}
  return out;
 });
}
try{
 // Reproduce the failed Christmas Day opening in both languages at every
 // supported phone width, including the original 360px English case.
 for(const width of [320,360,390])for(const lang of ["en","fr"]){
  const result={width,lang,pass:false};report.formularyLayout.push(result);
  const ctx=await browser.newContext({viewport:{width,height:820},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:"reduce",serviceWorkers:"block"});
  const page=await ctx.newPage();page.setDefaultTimeout(12000);
  try{
   await open(page,{date:"2026-12-25",fi:2,form:"low",lang,width,extra:{}},"live");
   await page.evaluate(()=>document.fonts.ready);
   result.layout=await checkHeader(page,2);
   await page.screenshot({path:resolve(out,"christmas-header-"+width+"-"+lang+".png")});
   if(!report.iconDelivery){
    const results=await page.evaluate(async paths=>{
     return Promise.all(paths.map(async path=>{try{const res=await fetch(path);if(!res.ok)return {path,ok:false,status:res.status};const im=new Image();im.src=path;await im.decode();return {path,ok:im.naturalWidth>0&&im.naturalHeight>0,status:res.status,width:im.naturalWidth,height:im.naturalHeight}}catch(e){return {path,ok:false,error:String(e)}}}));
    },lockedIconPaths);
    report.iconDelivery={passed:results.filter(x=>x.ok).length,total:results.length,results};
   }
   result.pass=true;
  }catch(e){result.failure=String(e.stack||e);await page.screenshot({path:resolve(out,"christmas-header-"+width+"-"+lang+"-failure.png")}).catch(()=>{})}finally{await ctx.close()}
 }
 for(const c of cases){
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
   const rows=[],cards=[],iconPathsSeen=new Set();let expanded=false,disclosures=0,iconOccurrences=0;
   r.modes[mode]={visited:0,rows:0,cards};
   for(let i=0;i<v.count;i++){
    const current=await page.evaluate(()=>({i:window.__mass.S.i,count:window.__mass.CARDS.length}));
    assert.equal(current.i,i);assert.equal(current.count,v.count);
    const card=page.locator("#body .mr-card");assert.equal(await card.count(),1);
    const title=await card.locator(".mr-ch h2").innerText();assert.ok(title.trim());
    const found=await rendered(page);rows.push(...found);cards.push({index:i,title,rows:found.length,first:found[0]?.[0],last:found.at(-1)?.[0]});
    r.modes[mode].visited=i+1;r.modes[mode].rows=rows.length;
    const overflow=await page.locator("#body").evaluate(e=>{const b=e.getBoundingClientRect();return {client:e.clientWidth,scroll:e.scrollWidth,offenders:[...e.querySelectorAll("*")].map(n=>({n,r:n.getBoundingClientRect()})).filter(({r})=>r.width>0&&r.right>b.right+1).slice(0,8).map(({n,r})=>({tag:n.tagName,cls:typeof n.className==="string"?n.className:"",cue:n.closest("[data-cue]")?.dataset.cue,text:n.textContent?.trim().slice(0,120),right:r.right}))}});
    assert.ok(overflow.scroll<=overflow.client+1,"horizontal body overflow "+JSON.stringify({mode,index:i,title,...overflow}));
    for(const im of await checkIcons(page)){iconOccurrences++;iconPathsSeen.add(im.path);assert.equal(im.ok,true,"broken rendered ceremonial icon "+JSON.stringify({mode,index:i,title,...im}));}
    r.modes[mode].iconOccurrences=iconOccurrences;r.modes[mode].iconPaths=[...iconPathsSeen];
    if(mode==="simple"){
     const d=card.locator("details.mr-simple-text");disclosures+=await d.count();
     if(await d.count()&&!expanded){const first=d.first();await first.locator("summary").click();assert.equal(await first.getAttribute("open"),"");assert.ok(await first.locator("[data-cue]").first().isVisible());await first.locator("summary").click();assert.equal(await first.getAttribute("open"),null);expanded=true}
     const progress=page.locator(".mr-simple-progress");assert.equal(await progress.getAttribute("aria-valuenow"),String(i+1));
    }
    if(i<v.count-1)await page.locator('#nav [data-a="next"]').click();
   }
   assert.equal(await page.locator('#nav [data-a="next"]').isDisabled(),true);
   r.modes[mode]={visited:v.count,rows:rows.length,cards,disclosures,expanded,iconOccurrences,iconPaths:[...iconPathsSeen]};
   compare(rows,baseline.rows,mode+" complete DOM vs source");
   cardStreams[mode]=cards;
   await page.screenshot({path:resolve(out,key(c)+"-"+mode+"-last.png")});
  }
  assert.deepEqual(cardStreams.live,cardStreams.simple,"LIVE/Simple card boundaries differ");
  assert.deepEqual(r.errors,[]);r.pass=true;
 }catch(e){r.failure=String(e.stack||e);await page.screenshot({path:resolve(out,key(c)+"-failure.png")}).catch(()=>{})}finally{await ctx.close()}
}}finally{await browser.close();await new Promise(r=>server.close(r));report.passed=report.cases.filter(x=>x.pass).length;report.failed=report.cases.length-report.passed;await writeFile(resolve(out,"report.json"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify({passed:report.passed,failed:report.failed,formularyLayout:report.formularyLayout.map(x=>({width:x.width,lang:x.lang,pass:x.pass,failure:x.failure})),iconDelivery:report.iconDelivery&&{passed:report.iconDelivery.passed,total:report.iconDelivery.total,failures:report.iconDelivery.results.filter(x=>!x.ok)},iconOccurrences:report.cases.reduce((n,r)=>n+Object.values(r.modes).reduce((a,m)=>a+(m.iconOccurrences||0),0),0),cardVisits:report.cases.reduce((n,r)=>n+Object.values(r.modes).reduce((a,m)=>a+(m.visited||0),0),0),failures:report.cases.filter(r=>!r.pass).map(r=>({date:r.date,form:r.form,lang:r.lang,failure:r.failure}))},null,2))}
assert.equal(report.formularyLayout.filter(x=>x.pass).length,6,"Christmas formulary header acceptance failed");
assert.equal(report.iconDelivery?.passed,lockedIconPaths.length,"Locked icon HTTP/decode acceptance failed");
assert.equal(report.failed,0,"Rendered sequence acceptance failed");
