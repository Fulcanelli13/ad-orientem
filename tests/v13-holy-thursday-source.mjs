/** B11: inspect the ACTUAL 1962 source-resolved Holy Thursday Proper, with independent Vatican p.154 witness. */
import assert from "node:assert/strict";
import http from "node:http";
import {readFile,mkdir,writeFile} from "node:fs/promises";
import {readFileSync} from "node:fs";
import {resolve,extname,sep} from "node:path";
import {fileURLToPath} from "node:url";
import {chromium} from "@playwright/test";

const load=p=>JSON.parse(readFileSync(new URL("../"+p,import.meta.url),"utf8"));
const ledger=load("data/mass/independent-1962-holy-week-b09-original-image-witness.v1.json");
const original=ledger.witnesses.find(x=>x.id==="HOLY_THURSDAY_INTROIT");
assert.ok(original);
assert.equal(original.printedPage,154);
assert.equal(original.scanId,236);
assert.equal(original.runtimePath,"resolvedProper.introit.lat");
const b04=load("data/mass/independent-1962-holy-week-b04.v1.json");
assert.equal(b04.rites.find(x=>x.id==="HOLY_THURSDAY_1962").appRootSourcePath,"Tempora/Quad6-4r");
const fold=x=>String(x??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"")
 .replace(/æ/gi,"ae").replace(/œ/gi,"oe").replace(/j/gi,"i")
 .replace(/[^a-zA-Z]+/g," ").replace(/\s+/g," ").toLowerCase().trim();
const has=(hay,needle)=>(" "+fold(hay)+" ").includes(" "+fold(needle)+" ");

const root=resolve(fileURLToPath(new URL("..",import.meta.url)));
const mime={".html":"text/html;charset=utf-8",".js":"text/javascript;charset=utf-8",
 ".mjs":"text/javascript;charset=utf-8",".json":"application/json",".css":"text/css;charset=utf-8",
 ".svg":"image/svg+xml",".woff2":"font/woff2",".png":"image/png",".webp":"image/webp"};
const server=http.createServer(async(req,res)=>{
 try{
  const path=resolve(root,"."+decodeURIComponent(new URL(req.url,"http://127.0.0.1").pathname));
  if(path!==root&&!path.startsWith(root+sep)){res.writeHead(403);res.end();return}
  const bytes=await readFile(path);
  res.writeHead(200,{"content-type":mime[extname(path)]||"application/octet-stream","cache-control":"no-store"});
  res.end(bytes);
 }catch(e){res.writeHead(e?.code==="ENOENT"?404:500);res.end(String(e?.message||e))}
});
await new Promise((ok,fail)=>{server.once("error",fail);server.listen(0,"127.0.0.1",ok)});

const out=resolve(root,"artifacts/v131-holy-thursday-source");await mkdir(out,{recursive:true});
let browser;const report=[];
try{
 browser=await chromium.launch({headless:true});
 const page=await browser.newPage({serviceWorkers:"block"});page.setDefaultTimeout(90000);
 await page.goto("http://127.0.0.1:"+server.address().port+"/index.html",{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>typeof globalThis.AO_RUNTIME_V8?.resolver?.resolveDay==="function",null,{timeout:90000});
 for(const date of ["2026-04-02","2027-03-25"]){
  const x=await page.evaluate(async date=>{
   const resolver=globalThis.AO_RUNTIME_V8.resolver,source=await resolver.resolveDay(date);
   const {recoverReaderProperOmissions}=await import("/src/mass/reader-proper-runtime-recovery.js");
   const {properToReaderSlots}=await import("/src/mass/proper-reader-slots.js");
   const {composeProperReaderParagraphs}=await import("/src/mass/proper-reader-composition.js");
   const raw=source?.proper?.data,principal=source?.day?.main?.id;
   if(source?.status!=="ready"||source?.proper?.status!=="ready"||raw?.sourcePath!=="Tempora/Quad6-4r"||!/^tempora:Quad6-4r:1:/.test(principal||""))throw Error("Wrong or unavailable source identity "+date);
   const recovered=await recoverReaderProperOmissions(source.proper,{hostResolver:resolver,calendarDate:date,principalCelebrationId:principal});
   const proper=recovered?.data??recovered;
   if(proper?.sourcePath!==raw.sourcePath)throw Error("Recovery changed identity");
   const a=properToReaderSlots(proper,{language:"en"}),b=properToReaderSlots(proper,{language:"fr"});
   const slots={},blockIds={INTROIT:"AO.SM.B014",COLLECT_SET:"AO.SM.B019",EPISTLE_OR_LESSON:"AO.SM.B020",GRADUAL:"AO.SM.B021",ALLELUIA_TRACT_SEQUENCE:"AO.SM.B022",GOSPEL:"AO.SM.B026",OFFERTORY:"AO.SM.B030",SECRET_SET:"AO.SM.B040",PREFACE:"AO.SM.B045",COMMUNION:"AO.SM.B085",POSTCOMMUNION_SET:"AO.SM.B088"};
   for(const [key,block] of Object.entries(blockIds)){
    const en=a.slots[key],fr=b.slots[key];const z=slots[key]={status:{en:en?.status||"MISSING",fr:fr?.status||"MISSING"},reason:{en:en?.reason||null,fr:fr?.reason||null},paras:{LOW:[],SUNG:[]}};
    if(z.status.en!=="READY"||z.status.fr!=="READY")continue;
    for(const form of ["LOW","SUNG"]){
     const e=composeProperReaderParagraphs(block,en.data.paragraphs,{language:"en",form}),f=composeProperReaderParagraphs(block,fr.data.paragraphs,{language:"fr",form});
     if(e.length!==f.length||e.some((p,i)=>p.id!==f[i].id||p.latin!==f[i].latin))throw Error("Language structure differs "+key+" "+form);
     z.paras[form]=e.map((p,i)=>({id:p.id,kind:p.kind,group:p.orationGroupIndex??null,speaker:p.speakerRole??"PRIEST",la:p.latin,en:p.vernacular,fr:f[i].vernacular}));
    }
   }
   return {date,principal,day:source.day,raw,proper,slots};
  },date);
  assert.ok(has(x.proper.introit?.lat??x.proper.introit?.la,original.reading),"Printed p.154 Latin witness");
  await writeFile(resolve(out,date+"-source.json"),JSON.stringify(x,null,2)+"\n");
  const holds=Object.entries(x.slots).filter(([k,s])=>!Object.values(s.status).every(v=>["READY","NOT_APPLICABLE"].includes(v))).map(([k,s])=>({slot:k,status:s.status,reason:s.reason}));
  const rows=Object.values(x.slots).flatMap(s=>s.paras.SUNG);
  const blank=rows.filter(r=>!r.la||!r.en||!r.fr).map(r=>r.id);
  report.push({date,sourcePath:x.proper.sourcePath,principal:x.principal,slots:Object.fromEntries(Object.entries(x.slots).map(([k,s])=>[k,s.status])),rows:rows.length,holds,blank,reviewOnly:true});
 }
}finally{await browser?.close();await new Promise(ok=>server.close(ok));await writeFile(resolve(out,"report.json"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify(report,null,2))}
assert.equal(report.length,2);console.log("PASS two exact Holy Thursday source retrievals; review-only slot report, no publication");
