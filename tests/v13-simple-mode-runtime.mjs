import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const base="app/src/mass/",reader=read(base+"mass-reader.js");
const {EMBER_ADVENT,buildAdventEmber}=new Function(read(base+"advent-ember-v131.js").replace(/^export /gm,"")+";return {EMBER_ADVENT,buildAdventEmber}")();
const O=new Function(read(base+"mass-ordinary.data.js").replace(/^export /gm,"")+";return MASS_ORDINARY")(),LIVE_CARDS=new Function(read(base+"schola.data.js").replace(/^export /gm,"")+";return LIVE_CARDS")(),CARD_TITLES_FR=new Function(read(base+"schola.titles-fr.js").replace(/^export /gm,"")+";return CARD_TITLES_FR")(),X=new Function(read(base+"mass-extras.data.js").replace(/^export /gm,"")+";return MASS_EXTRAS")();
const slice=(a,b)=>reader.slice(reader.indexOf(a),reader.indexOf(b,reader.indexOf(a)));
const run=new Function("O","LIVE_CARDS","CARD_TITLES_FR","EMBER_ADVENT","buildAdventEmber","P","S","X",slice("const SLOT_L=","/* ---------- day propers")+slice("function injectDayPropers(block){","/* ---------- rites")+slice("const KIND=","function leonineSeq")+slice("// The curated LIVE cards own individual cues","/* ---------- postures")+'\nfunction T(a,b){return S.lang==="fr"?b:a}\nlet VOT=null,SEQ=[],CARDS=[];\nconst canonWindow=()=>null,lastGospelOmitted=()=>null,aspEligible=()=>S.form==="SUNG",leonineSeq=()=>[],absolutionSeq=()=>[],afterSeq=()=>[];\nbuildSeq();return {get SEQ(){return SEQ},get CARDS(){return CARDS},buildSeq,liveBlockForCard,captureFormAnchor,findFormAnchor,switchReaderMode,normalizeReaderMode};');
const days=["2026-12","2026-11","2027-02","2027-03"].flatMap(m=>Object.values(JSON.parse(read(base+"propers/pack-"+m+".json")).files)).filter(p=>["2026-12-16","2026-12-19","2026-12-20","2026-12-25","2026-11-02","2027-02-10","2027-02-14","2027-03-14","2027-03-21"].includes(p.date));
const refs=new Function(read(base+"ceremonial-reference-v131.js").replace(/^export /gm,"")+";return {referenceAt,referenceBells,referenceMinisterRoles}")();
let n=0,configs=0,transfers=0,conservedUnits=0,ceremonialEvents=0,referenceCards=0;
const referenceIcons=new Set();const ok=(v,m)=>{if(!v)throw Error(m);n++};
const view=q=>q.CARDS.map(c=>({title:c.title,extra:c.extra,units:c.items.flatMap(i=>q.liveBlockForCard(c,q.SEQ[i]).units)}));
for(const P of days)for(const [form,solemn,incense] of [["LOW",false,false],["SUNG",false,false],["SUNG",false,true],["SUNG",true,true]])for(const lang of ["en","fr"])for(const fullRite of [false,true]){
 const S={form,solemn,incense,lang,mode:"live",omit:"mark",i:0,date:P.date,asp:true,ashesRite:fullRite,palmsRite:fullRite};
 const q=run(O,LIVE_CARDS,CARD_TITLES_FR,EMBER_ADVENT,buildAdventEmber,P,S,X),live=view(q);
 // Compare every applicable source occurrence, including payload and role.
 const unitKey=u=>JSON.stringify([u.c,u.la,u.v,u.rub,u.head,u.note,u.end,u.k,u.speaker,u.riteSpeaker,u.passionRole]);
 const multiset=us=>{const m=new Map();for(const u of us){const k=unitKey(u);m.set(k,(m.get(k)||0)+1)}return m};
 const sourceUnits=q.SEQ.filter(x=>!x.omitted).flatMap(x=>x.units),projectedUnits=live.flatMap(v=>v.units);
 const expected=multiset(sourceUnits),actual=multiset(projectedUnits);
 for(const k of new Set([...expected.keys(),...actual.keys()]))if((expected.get(k)||0)!==(actual.get(k)||0))throw Error("Full cue conservation "+JSON.stringify({date:P.date,source:P.sourcePath,form,solemn,incense,lang,fullRite,cue:JSON.parse(k)[0],expected:expected.get(k)||0,actual:actual.get(k)||0}));
 const orderedSource=sourceUnits.map(unitKey),orderedProjected=projectedUnits.map(unitKey);
 ok(orderedSource.every((k,i)=>k===orderedProjected[i])&&orderedSource.length===orderedProjected.length,"Full source-unit order "+JSON.stringify({date:P.date,form,lang,fullRite}));
 // Mirror the reader's active ordinary cue extraction. Special rite cards
 // have their own reference payload, and remain outside this ordinary check.
 {
 const ctx={form,solemn,incense:form==="SUNG"&&(solemn||incense),requiem:!!P.isRequiem,sourcePath:P.sourcePath,lang};
 const extract=x=>x.b.extra?[]:x.b.slot?(x.units.some(u=>u.la||u.v)?[x.b.u[0].c]:[]):x.units.map(u=>u.c).filter(id=>/^AO\.SM\.C\d{4}$/.test(id));
 const sourceCues=q.SEQ.filter(x=>!x.omitted).flatMap(extract);
 const eventIds=cues=>[...refs.referenceBells(cues,ctx),...refs.referenceMinisterRoles(cues,ctx)];
 const all=eventIds(sourceCues).map(x=>x.id).sort(),projected=[];
 for(const c of q.CARDS){
   const cues=c.items.flatMap(i=>extract(q.liveBlockForCard(c,q.SEQ[i])));if(!cues.length)continue;referenceCards++;
   for(const s of cues.map(id=>refs.referenceAt(id,ctx)).filter(Boolean))for(const k of ["stationIcon","voiceIcon","actionIcon"])if(s[k])referenceIcons.add(s[k]);
   for(const e of eventIds(cues)){projected.push(e.id);if(e.icon)referenceIcons.add(e.icon);if(!e.expected||e.observed)throw Error("Reference must not claim observation");}
 }
 ceremonialEvents+=projected.length;
 if(JSON.stringify(all)!==JSON.stringify(projected.sort()))throw Error("Ceremonial event ownership "+JSON.stringify({date:P.date,form,solemn,incense,lang,fullRite,all,projected}));
 }
 conservedUnits+=sourceUnits.length;

 S.mode="simple";q.buildSeq();const simple=view(q);configs++;
 ok(JSON.stringify(live)===JSON.stringify(simple),"Simple must share exact LIVE cards and source units");
 ok(simple.length>0&&simple.every(c=>c.units.length>0),"nonempty cards");
 for(let i=0;i<simple.length;i++){
  S.i=i;S.formAnchor=null;const a=q.captureFormAnchor();
  q.switchReaderMode("missal",a);q.switchReaderMode("live",a);
  ok(S.i===i,"exact source card after round trip "+JSON.stringify({date:P.date,form,lang,i,actual:S.i,anchor:a}));
  q.switchReaderMode("simple",a);ok(S.i===i,"exact Simple index");transfers++;
 }
}
console.log("PASS "+n+" shared sequence and mode transfer assertions across "+configs+" configurations and "+transfers+" round trips; "+days.length+" formularies");
console.log("PASS "+conservedUnits+" complete source-unit occurrences conserved across "+configs+" configurations");
console.log("PASS "+ceremonialEvents+" bell/minister event occurrences conserved across "+referenceCards+" ordinary cue-bearing cards; "+referenceIcons.size+" referenced icon paths");
const esc=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const simpleHTML=new Function("S","T","esc","unitHTML","gestureChip","postureChip",slice("function simpleUnitHTML","function blockHTML")+";return simpleUnitHTML");
let renderChecks=0;
for(const lang of ["en","fr"]){
 const T=(a,b)=>lang==="fr"?b:a,render=simpleHTML({lang},T,esc,u=>'<p>'+esc(u.la)+'</p>',g=>'<i>'+esc(g.label)+'</i>',p=>'<b>'+esc(p.posture)+'</b>');
 const long="A very long source prayer ".repeat(20);
 for(const u of [{c:"1",k:"PRIEST_PRIVATE",la:long},{c:"2",k:"PUBLIC_TEXT",la:long},{c:"3",k:"USER_RESPONSE",la:"Amen."},{c:"4",k:"PRIEST_PUBLIC",la:"℣. Orémus."},{c:"5",rub:"Kneel."},{c:"6",k:"PUBLIC_TEXT",la:long+"\n℟. Amen."}]){
  const html=render(u,new Map([["1",[{posture:"KNEEL"}]]]),new Map([["1",[{label:"Bow"}]]]));
  if(u.c==="1"||u.c==="2"){if(!html.includes("<details")||!html.includes(long))throw Error("full source text disclosure");}
  else if(html.includes("<details"))throw Error("essential cue hidden");
  if(u.c==="1"&&!html.startsWith("<i>Bow</i><b>KNEEL</b>"))throw Error("gesture outside disclosure");
  renderChecks++;
 }
}
console.log("PASS "+renderChecks+" isolated Simple renderer checks");
const ui=read("app/src/calendar/calendar-ordo-ui.js"),begin=ui.split("\n").find(l=>l.trim().startsWith("begin(){"));
let doorChecks=0;
for(const follow of ["simple","live","pace",undefined])for(const available of [false,true]){
 let out=null;const AO={go:(r,p)=>out=p},S={date:"2027-02-10",doorDate:"2027-02-10",door:{follow,form:"cantata",which:0,trans:"fr",ashesRite:true}};
 new Function("S","ordinaryState","prof","window","AO","formularyReady","holyThursdayReview","return ({"+begin+"}).begin")(S,()=>({sel:{}}),()=>({}),{AO},AO,()=>available,id=>id==="2027-03-25"&&available)();
 if(!available?out!==null:out?.mode!==(follow==="simple"?"simple":follow==="pace"?"missal":"live")||out?.ashesRite!==1)throw Error("entry mode and rite handoff");
 doorChecks++;
}
console.log("PASS "+doorChecks+" entrance mode and availability checks");

const missal=ui.split("\n").find(l=>l.trim().startsWith("missal(){"));
let htChecks=0;
for(const entry of [begin,missal])for(const date of ["2027-03-25","2027-03-21"])for(const available of [true,false])for(const mandatum of [true,false])for(const htJoining of ["WAITING","JOINING","NOT_JOINING"]){
 const S={date,doorDate:date,fromCal:true,door:{form:"solemn",follow:"simple",which:0,trans:"fr",mandatum,mandatumParticipant:true,htJoining}};
 let out=null;const AO={go:(r,p)=>out=p};
 const name=entry===begin?"begin":"missal";
 new Function("S","ordinaryState","prof","window","AO","formularyReady","holyThursdayReview","return ({"+entry+"})."+name)(S,()=>({sel:{}}),()=>({}),{AO},AO,()=>available,id=>id==="2027-03-25"&&available)();
 if(!available){if(out!==null)throw Error("Unavailable Holy Thursday entry");}
 else{
  const ht=date==="2027-03-25";
  if(out.date!==date||out.mode!==(name==="begin"?"simple":"missal")||out.mandatum!==Number(ht&&mandatum)||out.mandatumParticipant!==Number(ht&&mandatum)||out.htJoining!==(ht?htJoining:"WAITING"))throw Error("Holy Thursday entry state isolation");
 }
 htChecks++;
}
console.log("PASS "+htChecks+" Holy Thursday entrance transfer and date isolation checks");
