// Native special-rite Schola acceptance. Local checkout only; no production URL.
import assert from "node:assert/strict";
import {chromium} from "@playwright/test";
import {createServer} from "node:http";
import {createReadStream} from "node:fs";
import {stat,mkdir,writeFile} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
const app=resolve("app"),out=resolve("artifacts/v13-special-rite-schola");
await mkdir(out,{recursive:true});
const types={".html":"text/html",".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".json":"application/json",".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".webp":"image/webp",".woff2":"font/woff2"};
const server=createServer(async(req,res)=>{try{const p=resolve(app,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));if(!p.startsWith(app+sep)){res.writeHead(403).end();return}if(!(await stat(p)).isFile()){res.writeHead(404).end();return}res.writeHead(200,{"Content-Type":types[extname(p)]||"application/octet-stream","Cache-Control":"no-store"});createReadStream(p).pipe(res)}catch{res.writeHead(404).end()}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const origin="http://127.0.0.1:"+server.address().port, cases=[];
for(const lang of ["en","fr"]){
 for(const [date,season] of [["2026-12-20","ordinary"],["2027-03-14","passion"],["2027-04-04","paschal"]])cases.push({lang,date,form:"cantata",kind:"asp",season,extra:{asp:"1"}});
 for(const body of [false,true])for(const proc of [false,true])cases.push({lang,date:"2026-11-02",form:"solemn",kind:"abs",body,proc,extra:{abs:"1",body:String(+body),proc:String(+proc)}});
 for(const [date,kind,option] of [["2027-02-10","ash-rite","ashesRite"],["2027-03-21","palm-rite","palmsRite"]])for(const form of ["cantata","solemn"])cases.push({lang,date,form,kind,extra:{[option]:"1"}});
}
for(const lang of ["en","fr"]){
 cases.push({lang,date:"2027-02-10",form:"low",kind:"ash-rite",negative:"low",extra:{ashesRite:"1"}});
 cases.push({lang,date:"2026-12-20",form:"cantata",kind:"asp",negative:"disabled",extra:{}});
 cases.push({lang,date:"2026-11-02",form:"solemn",kind:"abs",negative:"disabled",extra:{}});
}
const report={schema:"AO_V131_SPECIAL_RITE_SCHOLA_BROWSER_V1",commit:process.env.GITHUB_SHA||null,cases:[]};
const norm=s=>String(s??"").replace(/\s+/g," ").trim();
const read=page=>page.evaluate(()=>{const m=window.__mass;return {i:m.S.i,sch:m.S.sch,pin:m.S.pin,focus:!!m.S.scholaFocus,date:m.P.date,fi:m.S.fi,mode:m.S.mode,form:m.S.form,solemn:m.S.solemn,lang:m.S.lang,cards:m.CARDS.map((c,i)=>({i,title:c.title,blocks:c.items.map(n=>m.SEQ[n]).map(x=>({id:x.b.id,extra:x.b.extra,schola:!!x.b.rite?.schola,units:x.units.map(u=>({la:u.la,k:u.k,speaker:u.riteSpeaker}))}))}))}});
async function jump(page,i){await page.locator('#nav [data-a="jump"]').click();await page.locator('#sheet.on [data-a="go"][data-v="'+i+'"]').click()}
async function rejoin(page){const b=page.locator("[data-schola-rejoin]");if(await b.count())await b.click()}
function expected(card,lang){
 const b=card.blocks[0],special=/^(X\.ASP\.ASP-R02|X\.ABS\.ABS-R0[35])$/.test(b.id);
 const chant=special||b.units.some(u=>u.la&&(u.k==="SCHOLA_PUBLIC"||b.schola&&u.speaker==="ALL"));
 const response=b.units.some(u=>u.la&&u.k==="USER_RESPONSE");
 const units=b.units.filter(u=>u.la&&(special||u.k==="SCHOLA_PUBLIC"||b.schola&&u.speaker==="ALL"||u.k==="USER_RESPONSE")).map(u=>norm(u.la));
 const status=units.length?(response&&!chant?(lang==="fr"?"RÉPONSES":"RESPONSES"):(lang==="fr"?"ATTENDU":"EXPECTED")):(lang==="fr"?"AUCUN REPÈRE":"NO CUE");
 return {units,status};
}
async function inspect(page,card,lang){
 const pane=page.locator("#dock");assert.ok(await pane.isVisible(),"dock hidden");
 const toggle=pane.locator('[data-a="dcol"]');if(await toggle.getAttribute("aria-expanded")==="false")await toggle.click();
 const e=expected(card,lang),actual=await pane.locator(".dk-lyr p").evaluateAll(ns=>ns.map(n=>n.innerText.replace(/\s+/g," ").trim()));
 assert.deepEqual(actual,e.units,"rendered Latin at "+card.blocks[0].id);
 assert.equal(await pane.locator("[data-role=schola-status]").innerText(),e.status);
 assert.match(await pane.locator("[data-role=schola-status]").getAttribute("aria-label"),lang==="fr"?/n’est pas détecté/:/not detected/);
 assert.equal(await pane.locator(".dk-at").innerText(),card.title);
 assert.equal(await pane.locator("#dstaff,.dk-src").count(),0,"unrelated score on rite card");
 if(e.units.length)assert.ok(await pane.locator(".dk-lyr").isVisible());
 if(e.status==="RESPONSES"||e.status==="RÉPONSES")assert.match(await pane.locator(".dk-lab").innerText(),lang==="fr"?/NON ENTENDUES/:/NOT HEARD/);
 return {id:card.blocks[0].id,status:e.status,lines:actual.length};
}
let browser;
try{
 browser=await chromium.launch({headless:true});
 for(const [n,c] of cases.entries()){
  const width=[320,360,390][n%3],r={...c,width,pass:false,stages:[],errors:[]};report.cases.push(r);
  const ctx=await browser.newContext({viewport:{width,height:820},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:"reduce",serviceWorkers:"block"});
  const page=await ctx.newPage();page.setDefaultTimeout(12000);page.on("pageerror",e=>r.errors.push(e.message));await page.route("**/*",x=>x.request().url().startsWith(origin+"/")?x.continue():x.abort());
  const snap=label=>page.screenshot({path:resolve(out,String(n).padStart(2,"0")+"-"+c.kind+"-"+label+".png")});
  try{
   await page.goto(origin+"/mass.html?"+new URLSearchParams({date:c.date,fi:"0",form:c.form,lang:c.lang,mode:"live",dock:"1",asp:"0",leo:"0",incense:"1",...c.extra}),{waitUntil:"domcontentloaded"});
   await page.waitForFunction(()=>window.__mass?.P&&window.__mass.CARDS.length);
   const initial=await read(page);assert.equal(initial.date,c.date);assert.equal(initial.lang,c.lang);assert.equal(initial.mode,"live");
   const cards=initial.cards.filter(k=>k.blocks.every(b=>b.extra===c.kind));
   if(c.negative==="disabled"){assert.equal(cards.length,0);assert.ok(await page.locator("#dock").isVisible())}
   else if(c.negative==="low"){assert.ok(cards.length);assert.equal(await page.locator("#dock").isVisible(),false)}
   else{
    assert.ok(cards.length>1,"missing rite");
    if(c.kind==="abs"){assert.equal(cards.some(k=>k.blocks[0].id.endsWith("R05")),c.body&&c.proc);assert.equal(cards.some(k=>k.blocks[0].id.endsWith("R02")),c.body)}
    if(c.kind==="asp"){
     const ant=cards.find(k=>k.blocks[0].id.endsWith("R02"));assert.ok(ant);
     const lines=expected(ant,c.lang).units;assert.ok(lines[0].startsWith(c.season==="paschal"?"Vidi aquam":"Asperges me"));assert.equal(lines[0],lines.at(-1));if(c.season==="passion")assert.ok(!lines.some(t=>t.startsWith("Glória Patri")));
    }
    if(initial.i!==cards[0].i){await jump(page,cards[0].i);await rejoin(page)}
    // Sequential visible card navigation; every native rite stage inspected.
    for(const [j,card] of cards.entries()){
     if(j)await page.locator('#nav [data-a="next"]').click();
     const v=await read(page);assert.equal(v.i,card.i);assert.equal(v.sch,v.i);assert.equal(v.pin,false);
     r.stages.push(await inspect(page,card,c.lang));
    }
    await snap("last-rite");
    // Real TOC jump pins Schola, then REJOIN updates it to the current rite.
    const last=cards.at(-1),first=cards[0];await jump(page,first.i);
    const pinned=await read(page);assert.equal(pinned.i,first.i);assert.equal(pinned.sch,last.i);assert.equal(pinned.pin,true);
    await inspect(page,last,c.lang);assert.ok(await page.locator("[data-schola-rejoin]").isVisible());
    await rejoin(page);await inspect(page,first,c.lang);
    assert.equal((await read(page)).pin,false);assert.equal(await page.locator("[data-schola-rejoin]").count(),0);
    // Dedicated view must preserve the active rite and reader identity.
    await page.locator("#more").click();await page.locator('#sheet.on [data-a="schola"]').click();
    await page.locator("#mr.schola-focus").waitFor();const focused=await read(page);
    assert.equal(focused.i,first.i);await inspect(page,first,c.lang);
    await page.locator("#back").click();await page.locator("#mr:not(.schola-focus)").waitFor();
    const returned=await read(page);for(const k of ["date","fi","mode","form","solemn","lang"])assert.equal(returned[k],initial[k],k);
    assert.equal(returned.i,first.i);await inspect(page,first,c.lang);r.pinRejoin=true;r.focusReturn=true;
    await snap("returned");
   }
   assert.deepEqual(r.errors,[]);r.pass=true;
  }catch(e){r.failure=String(e.stack||e);await snap("failure").catch(()=>{})}finally{await ctx.close()}
 }
}finally{await browser?.close();await new Promise(r=>server.close(r));report.passed=report.cases.filter(c=>c.pass).length;report.failed=report.cases.length-report.passed;report.stages=report.cases.reduce((n,c)=>n+c.stages.length,0);await writeFile(resolve(out,"report.json"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify({passed:report.passed,failed:report.failed,stages:report.stages,failures:report.cases.filter(c=>!c.pass).map(c=>({date:c.date,lang:c.lang,kind:c.kind,failure:c.failure}))},null,2))}
assert.equal(report.failed,0,"Special-rite browser acceptance failed");
