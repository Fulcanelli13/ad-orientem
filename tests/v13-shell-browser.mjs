// Real shell -> Calendar -> Mass entrance -> reader -> guarded return, local checkout only.
import assert from "node:assert/strict";
import {chromium} from "@playwright/test";
import {createServer} from "node:http";
import {createReadStream} from "node:fs";
import {stat,mkdir,writeFile} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
const app=resolve("app"),out=resolve("artifacts/v13-shell-browser");await mkdir(out,{recursive:true});
const types={".html":"text/html",".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".json":"application/json",".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".webp":"image/webp",".woff2":"font/woff2"};
const server=createServer(async(req,res)=>{try{const p=resolve(app,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));if(!p.startsWith(app+sep)){res.writeHead(403).end();return;}const info=await stat(p);if(!info.isFile()){res.writeHead(404).end();return;}res.writeHead(200,{"Content-Type":types[extname(p)]||"application/octet-stream","Cache-Control":"no-store"});createReadStream(p).pipe(res);}catch{res.writeHead(404).end();}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));const origin="http://127.0.0.1:"+server.address().port;
const cases=[
 {date:"2026-12-16",form:"low",mode:"simple",lang:"fr",width:320},
 {date:"2026-12-20",form:"cantata",mode:"live",lang:"en",width:360,incense:false},
 {date:"2026-12-25",fi:0,form:"solemn",mode:"simple",lang:"fr",width:390},
 {date:"2026-12-25",fi:1,form:"cantata",mode:"missal",lang:"en",width:320},
 {date:"2026-12-25",fi:2,form:"low",mode:"live",lang:"fr",width:360},
 {date:"2026-11-02",fi:0,form:"low",mode:"live",lang:"en",width:320},
 {date:"2026-11-02",fi:1,form:"low",mode:"missal",lang:"fr",width:360},
 {date:"2026-11-02",fi:2,form:"low",mode:"simple",lang:"en",width:390},
 {date:"2026-11-02",fi:0,form:"cantata",mode:"simple",lang:"fr",width:320,incense:false},
 {date:"2026-11-02",fi:1,form:"cantata",mode:"live",lang:"en",width:360,incense:true},
 {date:"2026-11-02",fi:2,form:"solemn",mode:"missal",lang:"fr",width:390},
 {date:"2027-02-10",form:"solemn",mode:"simple",lang:"fr",width:360,rite:"ashesRite"},
 {date:"2027-02-10",form:"low",mode:"live",lang:"en",width:320,rite:"afterAshes"},
 {date:"2027-02-14",form:"cantata",mode:"missal",lang:"fr",width:390,incense:true},
 {date:"2027-03-14",form:"cantata",mode:"live",lang:"fr",width:360},
 {date:"2027-03-21",form:"solemn",mode:"simple",lang:"fr",width:390,rite:"palmsRite"},
 {date:"2027-03-21",form:"low",mode:"missal",lang:"en",width:320,rite:"shortPalm",directMissal:true}
];
let browser;const report={schema:"AO_V131_SHELL_BROWSER_V1",commit:process.env.GITHUB_SHA||null,cases:[]};
const frame=page=>page.frameLocator("#frames iframe").last();
const state=page=>frame(page).locator("body").evaluate(()=>{const m=window.__mass;return m&&{mode:m.S.mode,date:m.P?.date,fi:m.S.fi,lang:m.S.lang,form:m.S.form,solemn:m.S.solemn,incense:m.S.incense,ashesRite:m.S.ashesRite,afterAshes:m.S.afterAshes,palmsRite:m.S.palmsRite,shortPalm:m.S.shortPalm,count:m.CARDS.length,i:m.S.i,source:m.P?.sourcePath,formulary:m.P?.formulary?.index,focus:!!m.S.scholaFocus};});
const select=(f,k,v)=>f.locator('#sheet.on [data-a="set"][data-k="'+k+'"][data-v="'+v+'"]').click();
// Use rendered cue nodes, not the unfiltered source blocks, to detect duplicate
// consecrations and inapplicable incensation. A card may share a source block.
const consecrationCues=["AO.SM.C0173","AO.SM.C0174","AO.SM.C0179","AO.SM.C0181"];
const initialIncense=["AO.SM.C0040","AO.SM.C0041"];
const offertoryIncense=["AO.SM.C0120","AO.SM.C0121","AO.SM.C0122","AO.SM.C0123","AO.SM.C0124"];
const tracked=[...consecrationCues,...initialIncense,...offertoryIncense];
const auditCases=c=>c.date==="2026-12-16"||c.date==="2026-12-20"||c.date==="2027-02-14"||c.date==="2026-11-02"&&(c.fi===0&&c.form==="low"||c.fi===1&&c.form==="cantata"||c.fi===2&&c.form==="solemn");
async function auditRenderedCues(page,f,r){
 const v=await state(page),counts=Object.fromEntries(tracked.map(id=>[id,0])),owners={};
 const read=async(index)=>{
  const ids=await f.locator("#body").evaluate(el=>Array.from(el.querySelectorAll("[data-cue]"),n=>n.dataset.cue));
  for(const id of ids)if(Object.hasOwn(counts,id)){counts[id]++;(owners[id]??=[]).push(index);}
 };
 if(v.mode==="missal"){await read("missal");}
 else{
  for(let i=v.i;i>0;i--){await f.locator('#nav [data-a="prev"]').click();assert.equal((await state(page)).i,i-1,"previous card index");}
  for(let i=0;i<v.count;i++){
   assert.equal((await state(page)).i,i,"rendered card index");
   await read(i);
   if(i<v.count-1)await f.locator('#nav [data-a="next"]').click();
  }
 }
 const incense=v.form==="SUNG"&&(v.solemn||v.incense),requiem=v.date==="2026-11-02";
 r.cueAudit={mode:v.mode,form:v.form,incense,requiem,visited:v.mode==="missal"?"continuous":v.count,counts,owners};
 for(const id of consecrationCues)assert.equal(counts[id],1,"rendered consecration/elevation cue "+id);
 assert.equal(counts[initialIncense[0]],incense&&!requiem?1:0,"initial incensation");
 assert.equal(counts[offertoryIncense[0]],incense?1:0,"offertory incensation");
 if(!incense)for(const id of [...initialIncense,...offertoryIncense])assert.equal(counts[id],0,"inapplicable incensation "+id);
 if(requiem)for(const id of initialIncense)assert.equal(counts[id],0,"Requiem initial incensation "+id);
 r.checks.push("Rendered consecration/elevation uniqueness and incensation conditions");
}
try{
 browser=await chromium.launch({headless:true});
 for(const c of cases){
  const r={...c,pass:false,checks:[],errors:[],failedResources:[]};report.cases.push(r);
  const ctx=await browser.newContext({viewport:{width:c.width,height:820},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:"reduce",serviceWorkers:"block"});
  const page=await ctx.newPage();page.setDefaultTimeout(18000);await page.clock.setFixedTime(new Date("2026-12-15T12:00:00Z"));
  page.on("pageerror",e=>r.errors.push(String(e.message)));page.on("response",v=>{if(v.url().startsWith(origin)&&v.status()>=400)r.failedResources.push({url:v.url(),status:v.status()})});
  await page.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
  const snap=async n=>page.screenshot({path:resolve(out,c.date+"-"+(c.fi??0)+"-"+c.mode+"-"+(c.rite||"mass")+"-"+n+".png"),animations:"disabled"});
  try{
   await page.goto(origin+"/index.html",{waitUntil:"domcontentloaded"});let f=frame(page);
   await f.locator('#home [data-a="openCal"]').first().click();
   await f.locator('#cal.on .ctabs > button[data-a="ctab"][data-v="month"]').click();
   await f.locator('#cal.on [data-a="mview"][data-v="grid"]').click();
   const month=Number(c.date.slice(0,4))*12+Number(c.date.slice(5,7)),start=2026*12+12;
   for(let n=start;n!==month;){const step=n<month?1:-1;n+=step;const yr=Math.floor((n-1)/12),mo=(n-1)%12+1;await f.locator('#cal.on [data-a="month"][data-v="'+yr+"-"+String(mo).padStart(2,"0")+'"]').click();}
   await f.locator('#cal.on [data-a="filter"][data-v="all"]').click();
   await f.locator('#cal.on .cell[data-a="selDay"][data-v="'+c.date+'"]').click();
   // Both the month summary and tab bar expose ctab/day. Target the tab bar explicitly.
   await f.locator('#cal.on .ctabs > button[data-a="ctab"][data-v="day"]').click();
   r.checks.push("Calendar month grid and unambiguous day tab reached");
   await snap("calendar");await f.locator('#cal.on [data-a="openDoor"][data-v="'+c.date+'"]').click();
   await f.locator('#door.on [data-a="form"][data-v="'+c.form+'"]').click();
   if(c.fi!=null)await f.locator('#door.on [data-a="which"][data-v="'+c.fi+'"]').click();
   await f.locator('#door.on [data-a="readSheet"]').click();
   await select(f,"follow",c.mode==="missal"?"pace":c.mode);await select(f,"trans",c.lang);
   if(c.incense!=null){const t=f.locator('#sheet.on [data-a="tg"][data-v="incense"]');if((await t.locator(".sw2.on").count()>0)!==c.incense)await t.click();}
   if(c.rite)await f.locator('#sheet.on [data-a="tg"][data-v="'+c.rite+'"]').click();
   await snap("choices");await f.locator('#sheet.on .shf [data-a="closeSheet"]').click();
   await f.locator('#dock [data-a="'+(c.directMissal?"missal":"begin")+'"]').click();
   await page.locator('#frames iframe[src*="mass.html"]').last().waitFor({state:"attached"});
   f=frame(page);await f.locator('#mr[data-mode="'+c.mode+'"]').waitFor();
   await f.locator(c.mode==="missal"?"#body [data-mass-block]":"#body .mr-card").first().waitFor();
   const v=await state(page);r.reader=v;
   assert.equal(v.date,c.date);assert.equal(v.fi,c.fi??0);assert.equal(v.lang,c.lang);assert.equal(v.mode,c.mode);assert.equal(v.form,c.form==="low"?"LOW":"SUNG");assert.equal(v.solemn,c.form==="solemn");assert.ok(v.count>0);
   if(c.rite)assert.equal(v[c.rite],true,"rite option lost");if(c.incense!=null)assert.equal(v.incense,c.incense);
   r.checks.push("calendar date, form, language, formulary and mode passed through actual shell");await snap("reader");
   if(c.date==="2026-11-02"){
    assert.equal(v.source,"Sancti/11-02m"+(c.fi+1),"AO-24: wrong source formulary");assert.equal(v.formulary,c.fi);
    const proper=await f.locator("body").evaluate(()=>{const m=window.__mass,p=m.P;return {ep:p.slots.EPISTLE_OR_LESSON.paras[m.S.form].map(x=>x.la).join("\n"),go:p.slots.GOSPEL.paras[m.S.form].map(x=>x.la).join("\n"),req:p.isRequiem,gloria:p.showGloria,credo:p.showCredo};});
    assert.ok(proper.ep.includes(["1 Cor 15:51-57","2 Mach 12:43-46","Apoc 14:13"][c.fi]));assert.ok(proper.go.includes(["Joann 5:25-29","Joann 6:37-40","Joann 6:51-55"][c.fi]));
    assert.equal(proper.req,true);assert.equal(proper.gloria,false);assert.equal(proper.credo,false);r.checks.push("AO-24: exact All Souls readings and source index");
    await f.locator("#more").click();
    const sch=f.locator('#sheet.on [data-a="schola"]');
    if(c.form==="low"){assert.equal(await sch.count(),0,"Low Mass has no Schola focus");await f.locator('#sheet.on [data-a="close"]').click();}
    else{
     const oldUrl=await f.locator("body").evaluate(()=>location.href);
     await sch.click();await f.locator("#mr.schola-focus").waitFor();
     const focused=await state(page);assert.equal(focused.focus,true);assert.equal(focused.mode,"live");
     for(const k of ["date","fi","source","formulary","lang","form","solemn","incense"])assert.equal(focused[k],v[k],"AO-25: context "+k);
     assert.equal(await f.locator("body").evaluate(()=>location.href),oldUrl,"Schola must not replace the current reader");
     const active=await f.locator("body").evaluate(()=>{const m=window.__mass;return m.CARDS.flatMap(c=>c.items.map(i=>m.SEQ[i].b.id));});
     assert.ok(!active.includes("AO.SM.B016")&&!active.includes("AO.SM.B027"),"AO-25: Gloria/Credo present in Requiem");
     assert.ok(await f.locator("#dock").isVisible());await snap("schola");
     await f.locator('#nav [data-a="next"]').click();const moved=await state(page);
     await f.locator("#back").click();await f.locator('#mr[data-mode="'+c.mode+'"]:not(.schola-focus)').waitFor();
     const returned=await state(page);for(const k of ["date","fi","source","formulary","lang","form","solemn","incense","mode"])assert.equal(returned[k],v[k],"AO-26: restored wrong "+k);
     if(c.mode!=="missal")assert.equal(returned.i,moved.i,"AO-26: lost current card");
     assert.equal(await f.locator("body").evaluate(()=>location.href),oldUrl);
     r.checks.push("AO-25/26: same-session Requiem Schola and preserved return configuration");
    }
   }
   if(auditCases(c))await auditRenderedCues(page,f,r);
   await f.locator("#back").click();
   if(c.mode!=="missal"){
    await page.locator('#ov.on [data-a="ovclose"]').click();
    assert.equal((await state(page)).mode,c.mode,"Stay must retain reader");
    await f.locator("#back").click();await page.locator('#ov.on [data-a="guardok"]').click();
   }
   await page.locator('#frames iframe[src*="home.html"]').last().waitFor({state:"attached"});f=frame(page);
   await f.locator("#door.on").waitFor();
   assert.equal(await f.locator('#door.on [data-a="form"].on').getAttribute("data-v"),c.form);
   if(c.fi!=null)assert.equal(await f.locator('#door.on [data-a="which"].on').getAttribute("data-v"),String(c.fi));
   await f.locator('#door.on [data-a="readSheet"]').click();
   assert.equal(await f.locator('#sheet.on [data-k="follow"].on').getAttribute("data-v"),c.mode==="missal"?"pace":c.mode);
   assert.equal(await f.locator('#sheet.on [data-k="trans"].on').getAttribute("data-v"),c.lang);
   if(c.rite)assert.equal(await f.locator('#sheet.on [data-v="'+c.rite+'"] .sw2.on').count(),1);
   await f.locator('#sheet.on .shf [data-a="closeSheet"]').click();await snap("restored-door");
   await f.locator('#door.on [data-a="back"]').click();await f.locator('#cal.on [data-a="openDoor"][data-v="'+c.date+'"]').waitFor();
   r.checks.push("leave guard and preserved entrance, return to selected calendar date");assert.deepEqual(r.errors,[]);r.pass=true;
  }catch(e){r.failure=String(e.stack||e);await snap("failure").catch(()=>{});}finally{await ctx.close();}
 }
}finally{await browser?.close();await new Promise(r=>server.close(r));report.passed=report.cases.filter(x=>x.pass).length;report.failed=report.cases.length-report.passed;await writeFile(resolve(out,"report.json"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify({passed:report.passed,failed:report.failed,failures:report.cases.filter(x=>!x.pass).map(x=>({date:x.date,mode:x.mode,failure:x.failure}))},null,2));}
assert.equal(report.failed,0,"Shell qualification failures: inspect report and screenshots");
