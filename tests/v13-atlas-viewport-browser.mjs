// Native browser retest of AO-05 on the exact branch checkout, not production Pages.
import assert from "node:assert/strict";
import {chromium} from "@playwright/test";
import {createServer} from "node:http";
import {createReadStream} from "node:fs";
import {stat,mkdir,writeFile} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
const root=resolve("app"),out=resolve("artifacts/v13-atlas-viewport");await mkdir(out,{recursive:true});
const mime={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp",".woff2":"font/woff2"};
const server=createServer(async(req,res)=>{try{const p=resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));if(!p.startsWith(root+sep)||!(await stat(p)).isFile())return res.writeHead(404).end();res.writeHead(200,{"Content-Type":mime[extname(p)]||"application/octet-stream"});createReadStream(p).pipe(res)}catch{res.writeHead(404).end()}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));const origin="http://127.0.0.1:"+server.address().port;
const browser=await chromium.launch({headless:true}),results=[];
try{for(const width of [320,360,390])for(const lang of ["en","fr"]){
 const page=await browser.newPage({viewport:{width,height:width===320?640:740},isMobile:true,hasTouch:true,reducedMotion:"reduce"});
 const result={width,lang,pass:false};results.push(result);
 try{
  await page.goto(origin+"/atlas.html?lens=mass&lang="+lang);
  await page.waitForFunction(()=>!!window.__atlas);
  await page.locator("#q").fill("Dublin");
  // Wait for the exact debounced search result, not an unrelated lone pin.
  await page.waitForFunction(()=>{
   const pins=[...document.querySelectorAll("#map [data-pin]")];
   return pins.length===1&&/Saint Kevin's Church/i.test(pins[0].getAttribute("aria-label")||"");
  });
  const pin=page.locator("#map [data-pin]");
  await pin.waitFor({state:"visible"});
  const g=await pin.evaluate(el=>{const b=el.getBoundingClientRect(),m=document.querySelector("#map").getBoundingClientRect(),p=document.querySelector("#panel").getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;return {label:el.getAttribute("aria-label"),pin:[b.left,b.top,b.right,b.bottom],map:[m.left,m.top,m.right,m.bottom],panelBottom:p.bottom,hit:el.contains(document.elementFromPoint(x,y))}});
  assert.match(g.label,/Kevin/i);assert.ok(g.pin[1]>=g.panelBottom,"pin overlaps panel");assert.ok(g.pin[0]>=g.map[0]&&g.pin[2]<=g.map[2]&&g.pin[1]>=g.map[1]&&g.pin[3]<=g.map[3],"44px target clipped");assert.equal(g.hit,true,"pin not hit-testable");
  result.geometry=g;await page.screenshot({path:resolve(out,width+"-"+lang+"-map.png")});
  await pin.tap();await page.locator("#sheet").waitFor({state:"visible"});assert.match(await page.locator("#sheet").innerText(),/Kevin/i);
  result.pass=true;
 }catch(e){result.error=String(e.stack||e);await page.screenshot({path:resolve(out,width+"-"+lang+"-failure.png")}).catch(()=>{})}finally{await page.close()}
}}finally{await browser.close();await new Promise(r=>server.close(r));await writeFile(resolve(out,"report.json"),JSON.stringify(results,null,2)+"\n")}
assert.ok(results.every(r=>r.pass),JSON.stringify(results));console.log("PASS "+results.length+" AO-05 native viewport scenarios");
