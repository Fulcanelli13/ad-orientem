// GitHub Pages post-publication smoke check. GitHub-hosted URL only.
// Compare LIVE critical asset bytes and build provenance against this exact run.
import assert from "node:assert/strict";
import {
 RELEASE_PROOF_FILENAME,MASS_SCHOLA_CRITICAL_PATHS,NOV6_FIRST_FRIDAY_LEONINE_CRITICAL_PATHS,DISCOVERY_CRITICAL_PATHS,SAN_POLO_CYCLE_CRITICAL_PATHS,releaseCommitSha,releaseSha256,verifyReleaseProof
} from "./github-pages-release-proof.mjs";

const raw=process.env.GITHUB_PAGES_URL;
if(!raw)throw Error("GITHUB_PAGES_URL missing: run after actions/deploy-pages");
const expectedSha=releaseCommitSha(process.env.GITHUB_SHA);
const expectedRunId=process.env.GITHUB_RUN_ID||null;
const base=new URL(raw.endsWith("/")?raw:raw+"/");
if(base.protocol!=="https:"||base.hostname.toLowerCase()!=="fulcanelli13.github.io"||base.pathname!=="/ad-orientem/"){
 throw Error("Unexpected GitHub Pages publication URL: "+base.href);
}
const request=async(relative,validate)=>{
 const url=new URL(relative,base);
 if(url.origin!==base.origin||!url.pathname.startsWith(base.pathname))throw Error("URL left Pages project scope "+url.href);
 let finalError;
 // A deployment can briefly serve an earlier artifact from the Pages CDN.
 // Verify the actual content on every attempt; a stale 200 is NOT success.
 for(let i=0;i<6;i++){
  const attempt=new URL(url);
  attempt.searchParams.set("ao_release_verify",(expectedRunId||expectedSha.slice(0,12))+"-"+i);
  try{
   const response=await fetch(attempt,{redirect:"follow",signal:AbortSignal.timeout(15000),cache:"no-store",headers:{"cache-control":"no-cache"}});
   const final=new URL(response.url);
   if(final.origin!==base.origin||!final.pathname.startsWith(base.pathname))throw Error("Published asset redirected out of project scope: "+response.url);
   if(response.ok){
    const bytes=Buffer.from(await response.arrayBuffer());
    if(bytes.length===0)throw Error("Empty published body "+relative);
    if(validate)validate(bytes);
    return {response,bytes};
   }
   finalError=new Error("HTTP "+response.status+" from "+attempt.href);
  }catch(error){finalError=error;}
  if(i<5)await new Promise(resolve=>setTimeout(resolve,3000));
 }
 throw finalError;
};
const result={url:base.href,source_sha:expectedSha,workflow_run_id:expectedRunId,checks:[]};
const ok=name=>result.checks.push(name);

// The release proof is generated AFTER building the allowlisted static artifact.
// A successful HTTP 200 is insufficient: it must match this exact CI run.
const proofBytes=(await request(RELEASE_PROOF_FILENAME,bytes=>{
 verifyReleaseProof(JSON.parse(bytes.toString("utf8")),{expectedSha,expectedRunId});
})).bytes;
const proof=JSON.parse(proofBytes.toString("utf8"));
const released=async(relative)=>{
 const expectedDigest=proof.critical_sha256[relative];
 if(!expectedDigest)throw Error("Asset omitted from published release proof: "+relative);
 return (await request(relative,bytes=>{
  assert.equal(releaseSha256(bytes),expectedDigest,"Published asset bytes differ from release proof: "+relative);
 })).bytes;
};
const index=(await released("index.html")).toString("utf8");
verifyReleaseProof(proof,{expectedSha,expectedRunId,indexHtml:index});
ok("Exact deployed source SHA, workflow run and critical asset digest map");

assert.match(index,/<title>Ad Orientem<\/title>/);
assert.match(index,/<meta name="robots" content="noindex,nofollow,noarchive">/);
assert.ok(!/<base\s+[^>]*href=["']\//i.test(index));
assert.ok(!/(?:src|href)=["']\/(?!\/)/i.test(index),"Root-absolute asset links break Pages subpath");
ok("HTML entrypoint and crawler policy");

const legacyPwa=JSON.parse((await released("Ad-Orientem-v43.19.webmanifest")).toString("utf8"));
assert.deepEqual([legacyPwa.start_url,legacyPwa.scope,legacyPwa.id],["./","./","./"]);

const sw=(await released("sw.js")).toString("utf8");
assert.ok(sw.includes("new URL(self.registration.scope)"));
ok("Service worker under Pages project scope");

const stylesheet=[...index.matchAll(/(?:href|src)=["']\.\/(ao-(?:inline|boot|packed)-[^"']+\.css)["']/g)][0]?.[1];
const script=[...index.matchAll(/(?:href|src)=["']\.\/(ao-(?:inline|boot|packed)-[^"']+\.js)["']/g)][0]?.[1];
if(stylesheet&&script){
 assert.match(index,/<link rel="manifest" href="Ad-Orientem-v43\.19\.webmanifest">/);
 await released(stylesheet);await released(script);
 ok("Published CSS and JS exact-byte digests");
}else{
 assert.match(index,/<link[^>]+rel="manifest"[^>]+href="manifest\.webmanifest"/);
 const pwa=JSON.parse((await released("manifest.webmanifest")).toString("utf8"));
 assert.deepEqual([pwa.start_url,pwa.scope,pwa.id],["./","./","./"]);
 await released("assets/ao.css");
 await released("src/app/door-router.js");
 await released("offline-packs.json");
 for(const route of ["home.html","mass.html","atlas.html","pray.html","formation.html","catena.html","guides.html","community.html","legacy.html"]){
  await request(route);
 }
 ok("Published unified v1.3 root manifest, CSS, router, offline packs, and core module routes");
}


// Discovery is loaded after the Home shell, so inspect its own live assets.
// Every approved public manifest and both present loaders must match this exact run.
for(const path of DISCOVERY_CRITICAL_PATHS)await released(path);
const newDyk520Path="data/did-you-know/dyk-customs-glossary-520.v1.json";
const discoveryManifests=DISCOVERY_CRITICAL_PATHS.filter(x=>
 x.startsWith("data/did-you-know/")&&x!==newDyk520Path);
let discoveryCount=24; // The source-owned Glossary is the 24-fact fallback.
for(const path of discoveryManifests){
 const data=JSON.parse((await released(path)).toString("utf8"));
 assert.equal(data.release_stage,"APPROVED_PARTIAL_LIVE","Unreleased Discovery manifest reached Pages: "+path);
 assert.ok(Array.isArray(data.records),"Missing published Discovery records: "+path);
 discoveryCount+=data.records.length;
}
assert.equal(discoveryCount,225,"Public H7 Discovery manifest population must total 225");
ok("Discovery 225 approved EN/FR facts: all manifests and Home/source-dialog loaders exact-byte SHA-256 parity");

// The expanding Customs/Glossary bank shares this Home surface. A stale
// deployed 225-card build must never pass only because the old manifests match.
const dyk520=JSON.parse((await released(newDyk520Path)).toString("utf8"));
assert.equal(dyk520.schema,"AO_DYK_CUSTOMS_GLOSSARY_520_V1");
assert.equal(dyk520.release_stage,"INTEGRATED_CONTENT");
assert.ok(dyk520.count>=653,"Published DYK bank must include the third 58-card glossary wave");
assert.equal(dyk520.counts?.customs,378);
assert.equal(dyk520.counts?.glossary,dyk520.count-dyk520.counts.customs);
assert.equal(dyk520.records?.length,dyk520.count);
assert.equal(new Set(dyk520.records.map(r=>r.id)).size,dyk520.count);
for(const r of dyk520.records){
 assert.ok(r.id&&["CUSTOMS","GLOSSARY"].includes(r.category),"Malformed DYK ID/category");
 for(const language of ["en","fr"]){
  assert.ok(r.title?.[language]?.trim(),"DYK missing "+language+" title: "+r.id);
  assert.ok(r.fact?.[language]?.trim(),"DYK missing "+language+" fact: "+r.id);
 }
 assert.match(r.source?.url||"",/^https:\/\//,"DYK missing linked source: "+r.id);
}
ok("Discovery expanding Customs/Glossary bilingual facts, 378 Customs, 275+ Glossary, and Home loader exact-byte release parity");

// A correct HTML shell can still be paired with stale, CDN-cached reader
// modules. Verify the precise source-owned Pray code released with this SHA.
for(const path of [
 "src/pray/novena-runtime.js",
 "src/pray/prayer-design-pilot.js",
 "src/pray/presentation-runtime.js",
])await released(path);
ok("Novena reader, bilingual Pray search and Prayer router exact-byte parity");

// The deployed HTML can be current while deep-linked native reader modules
// are still stale on the Pages CDN. Verify the exact published Mass/Schola
// source bytes from the same commit+run; never infer musical certification.
for(const path of MASS_SCHOLA_CRITICAL_PATHS)await released(path);
ok("Direct 65-card Mass, appointed 1962 Proper corrections and Schola exact-byte parity");

// Exact original-source ICRSP November 6 appointment, Low Mass Gloria and
// post-Mass Leonine prayers can each become stale independently of the
// initial HTML and 65-card reader shell. Verify their actual network bytes.
for(const path of NOV6_FIRST_FRIDAY_LEONINE_CRITICAL_PATHS)await released(path);
ok("ICRSP Sacred Heart III-class Low Mass, Gloria, Pro Papa threefold orations and five Leonine prayers exact-byte parity");


const registry=JSON.parse((await released("data/geography/seed-registry.v1.json")).toString("utf8"));
const photos=JSON.parse((await released("data/geography/approved-place-media.v1.json")).toString("utf8"));
assert.ok(Array.isArray(registry.places)&&registry.places.length>=530);
assert.ok(Array.isArray(photos.items)&&photos.items.length>=379);
const siteIds=new Set(registry.places.map(p=>p.place_id));
assert.equal(siteIds.size,registry.places.length);
assert.ok(photos.items.every(item=>siteIds.has(item.place_id)&&item.status==="APPROVED"));
ok("Exact-byte Place registry and approved covers");

const hidden=new URL("data/geography/research/sacred-atlas-round25-23place-64-original-review-20261104.json",base);
const hiddenResp=await fetch(hidden,{redirect:"follow",signal:AbortSignal.timeout(15000)});
if(hiddenResp.ok)throw Error("Research file was publicly exposed by Pages: "+hidden.href);
ok("Research files not publicly exposed");

// The complete optional cycle is certified against this exact Pages release.
for(const relative of SAN_POLO_CYCLE_CRITICAL_PATHS)await released(relative);
ok("Optional San Polo fourteen photos and attribution exact-byte parity");

// Release authorization applies ONLY to photos, not archival research.
for(const relative of [
 "data/prayer/stations/san-polo-tiepolo-oils-1747/manifest.v1.json",
 "data/prayer/stations/san-polo-tiepolo-oils-1747/cc-by-sa-complete-series-release-candidate.v1.json",
]){
 const hiddenURL=new URL(relative,base);
 hiddenURL.searchParams.set("ao_release_verify",expectedRunId||expectedSha.slice(0,12));
 const response=await fetch(hiddenURL,{redirect:"follow",signal:AbortSignal.timeout(15000),cache:"no-store",headers:{"cache-control":"no-cache"}});
 if(response.ok)throw Error("San Polo research archive exposed by Pages: "+hiddenURL.href);
}
ok("Unpublished San Polo research excluded");

console.log("GITHUB_PAGES_POSTDEPLOY_PASS "+JSON.stringify(result));
