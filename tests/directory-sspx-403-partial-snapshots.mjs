import assert from "node:assert/strict";
import {existsSync,mkdtempSync,mkdirSync,writeFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import path from "node:path";
import {recordSspx403Hold,runSspxImport} from "../tools/directory/import-sspx.mjs";
import {validateRuntimeSnapshots} from "../tools/directory/validate-runtime-snapshots.mjs";

const root=mkdtempSync(path.join(tmpdir(),"ao-directory-source-hold-"));
const logs=[];
const logger={log:s=>logs.push(s),warn:s=>logs.push(s),error:s=>logs.push(s)};
function write(provider,file,data){
  const folder=path.join(root,provider);
  mkdirSync(folder,{recursive:true});
  writeFileSync(path.join(folder,file),JSON.stringify(data,null,2)+"\n");
}
function seed(provider,minimum){
  const records=Array.from({length:minimum},(_,i)=>({
    venue_id:provider+"-"+i,address:{country_code:"FR"},
    name:{official:provider+" Site "+i},
  }));
  write(provider,"import-report.v1.json",{venue_count:records.length});
  write(provider,"validation-issues.v1.json",{issues:[]});
  write(provider,"venues.v1.json",{records});
}
try{
  for(const [provider,minimum] of Object.entries({fssp:400,icksp:25,ibp:34}))seed(provider,minimum);
  const first=await recordSspx403Hold({out:path.join(root,"sspx")});
  assert.equal(first.schema,"AO_DIRECTORY_SOURCE_AVAILABILITY_HOLD_V1");
  assert.equal(first.status,"UNAVAILABLE_UPSTREAM_403");
  assert.equal(first.publishable,false);
  assert.equal(first.acquired_records,0);
  assert.deepEqual(first.attempted_paths,["DIRECT_OFFICIAL_API","OFFICIAL_SITE_BROWSER_SESSION"]);
  const partial=validateRuntimeSnapshots({generatedRoot:root,logger});
  assert.equal(partial.ok,true);
  assert.equal(partial.partial,true);
  assert.equal(partial.outcomes.sspx,"HELD_403");
  assert.ok(logs.some(x=>x.includes("PARTIAL")));
  assert.ok(logs.some(x=>x.includes("Zero SSPX records published")));

  // Contradictory / forged 403 metadata cannot conceal a broken source.
  const holdPath=path.join(root,"sspx","source-unavailable.v1.json");
  write("sspx","source-unavailable.v1.json",{...first,upstream_status:500});
  assert.equal(validateRuntimeSnapshots({generatedRoot:root,logger}).ok,false);
  write("sspx","source-unavailable.v1.json",first);
  seed("sspx",120);
  assert.equal(validateRuntimeSnapshots({generatedRoot:root,logger}).ok,false,
    "A stale SSPX snapshot alongside a 403 marker must fail closed");
  await assert.rejects(recordSspx403Hold({out:path.join(root,"sspx")}),
    /STALE_PUBLISHED_SNAPSHOT/);

  // Complete four-source quality is still the preferred state.
  rmSync(holdPath);
  const complete=validateRuntimeSnapshots({generatedRoot:root,logger});
  assert.equal(complete.ok,true);
  assert.equal(complete.partial,false);
  assert.equal(complete.outcomes.sspx,"PASS");

  // SSPX absence with no exact hold must fail, never become a zero-record PASS.
  rmSync(path.join(root,"sspx","import-report.v1.json"));
  assert.equal(validateRuntimeSnapshots({generatedRoot:root,logger}).ok,false);
  // Other providers never qualify for this SSPX-specific exception.
  write("fssp","validation-issues.v1.json",{issues:[{code:"UNKNOWN_LOCATION"}]});
  assert.equal(validateRuntimeSnapshots({generatedRoot:root,logger}).ok,false);

  // #2744 regressions: HTTP 500, explicit two-path 403 hold, and --no-details + adjudications.
  const sspx500Out=path.join(root,"sspx-500");
  await assert.rejects(
    runSspxImport({
      out:sspx500Out,
      allow403Hold:true,
      fetchImpl:async()=>({ok:false,status:500,json:async()=>({}),text:async()=>"Internal Server Error"}),
    }),
    /SSPX API 500/
  );
  assert.equal(existsSync(path.join(sspx500Out,"source-unavailable.v1.json")),false,
    "HTTP 500 must fail closed rather than creating a 403 availability hold");
  assert.equal(existsSync(path.join(sspx500Out,"venues.v1.json")),false,
    "HTTP 500 must never synthesize or emit venues");

  const sspx403Out=path.join(root,"sspx-403-two-path");
  const holdResult=await runSspxImport({
    out:sspx403Out,
    allow403Hold:true,
    fetchImpl:async()=>({ok:false,status:403,json:async()=>({}),text:async()=>"Forbidden"}),
    browserFetchFactory:async()=>({
      fetchImpl:async()=>({ok:false,status:403,json:async()=>({}),text:async()=>"Forbidden"}),
      close:async()=>{},
    }),
  });
  assert.equal(holdResult.status,"UNAVAILABLE_UPSTREAM_403");
  assert.equal(holdResult.publishable,false);
  assert.equal(existsSync(path.join(sspx403Out,"source-unavailable.v1.json")),true);

  let networkCalledForNoDetails=false;
  const sspxNoDetailsOut=path.join(root,"sspx-no-details");
  await assert.rejects(
    runSspxImport({
      out:sspxNoDetailsOut,
      details:false,
      allow403Hold:true,
      fetchImpl:async()=>{
        networkCalledForNoDetails=true;
        return {ok:true,status:200,json:async()=>({total:0,items:[]})};
      },
    }),
    /SSPX adjudications require detailed source records/
  );
  assert.equal(networkCalledForNoDetails,false,
    "--no-details with active adjudications must fail closed before upstream acquisition");

  console.log("PASS Directory SSPX 403/500/no-details: explicit nonpublishable hold, strict 500 fail-closed, early adjudication guard, and stale-snapshot rejection");
}finally{
  rmSync(root,{recursive:true,force:true});
}
