// Browser qualification of the stabilization checkout, never the production Pages URL.
import assert from "node:assert/strict";
import {chromium} from "@playwright/test";
import {createServer} from "node:http";
import {createReadStream} from "node:fs";
import {stat,mkdir,writeFile} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
const app=resolve("app"),out=resolve("artifacts/v131-holy-thursday-native");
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
for(const lang of ["en","fr"])for(const [form,incense] of [["cantata","0"],["cantata","1"],["solemn","1"]])for(const mode of ["live","simple","missal"])cases.push({lang,form,incense,mode});
for(const lang of ["en","fr"])for(const mode of ["live","simple","missal"])for(const participant of ["0","1"])cases.push({lang,form:"solemn",incense:"1",mode,mandatum:"1",mandatumParticipant:participant});
for(const lang of ["en","fr"])for(const htJoining of ["WAITING","JOINING","NOT_JOINING"])cases.push({lang,form:"solemn",incense:"1",mode:"live",htJoining,dock:"1"});
const report={cases:[]};let browser;
try{
 browser=await chromium.launch({headless:true});
 for(const [n,c] of cases.entries()){
  const r={...c,pass:false,visited:0,errors:[]};report.cases.push(r);
  const ctx=await browser.newContext({viewport:{width:[320,360,390][n%3],height:820},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await ctx.newPage();
  p.setDefaultTimeout(15000);p.on("pageerror",e=>r.errors.push(e.stack||e.message));await p.route("**/*",x=>x.request().url().startsWith(origin+"/")?x.continue():x.abort());
  try{
   await p.goto(origin+"/mass.html?"+new URLSearchParams({date:"2027-03-25",fi:"0",asp:"1",leo:"1",dock:"0",...c}),{waitUntil:"domcontentloaded"});
   await p.waitForFunction(()=>window.__mass?.P&&window.__mass.CARDS.length);
   const q=await p.evaluate(()=>{const m=window.__mass;return {date:m.P.date,source:m.P.sourcePath,mode:m.S.mode,count:m.CARDS.length,blocks:m.SEQ.map(x=>x.b.id),post:m.SEQ.filter(x=>x.b.postEvent).map(x=>({id:x.b.postEvent,posture:x.b.posture,units:x.units})),stages:m.SEQ.filter(x=>x.b.mandatumEvent).map(x=>({id:x.b.mandatumEvent,actor:x.b.actorScope,action:x.b.personalAction,units:x.units})),units:m.SEQ.flatMap(x=>x.units.map(u=>({id:u.c,la:u.la,v:u.v})))}});assert.equal(q.date,"2027-03-25");assert.equal(q.source,"Tempora/Quad6-4r");assert.equal(q.mode,c.mode);
   for(const id of ["AO.SM.B027","AO.SM.B069","AO.SM.B092","AO.SM.B093","AO.SM.B094","AO.SM.B095","X.LEO"])assert.ok(!q.blocks.includes(id),id);
   const get=id=>q.units.find(u=>u.id===id);
   for(const id of ["AO.SM.C0053","AO.SM.C0173","AO.SM.C0179","AO.SM.C0259","AO.SM.C0261"])assert.ok(get(id),id);
   assert.match(get("AO.SM.C0157").la,/diem sacratíssimum/);assert.match(get("AO.SM.C0168").la,/hódie/);assert.match(get("AO.SM.C0224").la,/miserére nobis/);assert.match(get("AO.SM.C0259").la,/Benedicámus/);
   assert.equal(q.stages.length,c.mandatum==="1"?6:0);
   assert.deepEqual(q.post.map(x=>x.id),["HT-TRN-010","HT-TRN-020","HT-TRN-030","HT-TRN-040","HT-STRIP-010","HT-POST-900"]);
   const postStart=q.blocks.indexOf("X.HT.POST.HT-R01"),postEnd=q.blocks.indexOf("X.HT.POST.HT-R06");
   assert.ok(postStart>q.blocks.indexOf("AO.SM.B091")&&postEnd<q.blocks.indexOf("X.END"));
   assert.equal(q.post.flatMap(x=>x.units).filter(u=>u.la).length,21);
   assert.ok(q.post.flatMap(x=>x.units).filter(u=>u.la).every(u=>u.v&&u.vLang===c.lang));
   assert.equal(q.post[1].posture,c.htJoining==="JOINING"?"STAND":c.htJoining==="NOT_JOINING"?null:"KNEEL");
   assert.equal(q.post[4].posture,null);
   const dock=await p.evaluate(()=>{const m=window.__mass;return m.CARDS.flatMap((c,i)=>{const x=m.SEQ[c.items[0]];if(!x.b.postEvent&&!x.b.mandatumEvent)return [];return [{id:x.b.postEvent||x.b.mandatumEvent,expected:x.units.filter(u=>u.k==="SCHOLA_PUBLIC").map(u=>u.la),model:m.dockModel(i)}]})});
   for(const d of dock){assert.deepEqual(d.model.units,d.expected,d.id+" chant ownership");assert.deepEqual(d.model.scores,[],d.id+" no unrelated score");}
   r.scholaStages=dock.length;
   if(c.mandatum==="1"){
    assert.deepEqual(q.stages.map(x=>x.id),Array.from({length:6},(_,i)=>"SP-HT-MAND-"+String((i+1)*10).padStart(3,"0")));
    assert.equal(q.stages.filter(x=>x.action).length,c.mandatumParticipant==="1"?3:0);
    const first=q.blocks.indexOf("X.HT.MAND.SP-HT-MAND-010"),last=q.blocks.indexOf("X.HT.MAND.SP-HT-MAND-060");
    assert.ok(first>q.blocks.indexOf("AO.SM.B096")&&last<q.blocks.indexOf("AO.SM.B028"));
    assert.equal(q.units.filter(u=>u.id?.startsWith("AO.HT.MANDATUM.")).length,5);
   }
   if(c.lang==="en")assert.ok(!get("COLLECT_SET.1").v.includes("\nWho liveth and reigneth with Thee"));
   if(c.lang==="fr")assert.match(get("PREFACE.1").v,/fût aussi vaincu par le bois/);
   const count=c.mode==="missal"?1:q.count,bells=[],seen=new Set(),postSeen=new Set(),mandSeen=new Set();
   for(let i=0;i<count;i++){
    const a=await p.locator("#body").evaluate(el=>({bells:[...el.querySelectorAll("[data-bell-id]")].map(x=>x.dataset.bellId),cues:[...el.querySelectorAll("[data-cue]")].map(x=>x.dataset.cue),post:[...el.querySelectorAll("[data-ht-post-stage]")].map(x=>x.dataset.htPostStage),mand:[...el.querySelectorAll("[data-ht-stage]")].map(x=>x.dataset.htStage)}));
    bells.push(...a.bells);a.cues.forEach(x=>seen.add(x));a.post.forEach(x=>postSeen.add(x));a.mand.forEach(x=>mandSeen.add(x));r.visited++;
    if(i<count-1)await p.locator('#nav [data-a="next"]').click();
   }
   // Only LIVE is required to expose the ceremonial reference rail.
   if(c.mode==="live")assert.deepEqual(bells,["HT-GLORIA-BELLS"]);
   else assert.ok(bells.every(b=>b==="HT-GLORIA-BELLS"));
   assert.ok(!seen.has("AO.SM.C0264")&&!seen.has("AO.SM.C0271"));
   if(c.mode!=="simple")for(const id of ["AO.SM.C0157","AO.SM.C0168","AO.SM.C0173","AO.SM.C0179","AO.SM.C0259"])assert.ok(seen.has(id),"missing rendered "+id);
   assert.deepEqual([...postSeen],q.post.map(x=>x.id));assert.deepEqual([...mandSeen],q.stages.map(x=>x.id));assert.deepEqual(r.errors,[]);r.bells=bells;r.pass=true;await p.screenshot({path:resolve(out,n+"-last.png")});
  }catch(e){r.failure=String(e.stack||e);await p.screenshot({path:resolve(out,n+"-failure.png")}).catch(()=>{})}finally{await ctx.close()}
 }
}finally{await browser?.close();await new Promise(r=>server.close(r));report.passed=report.cases.filter(c=>c.pass).length;report.visited=report.cases.reduce((n,c)=>n+c.visited,0);await writeFile(resolve(out,"report.json"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify(report,null,2))}
assert.equal(report.passed,cases.length,"Holy Thursday native review failed");
