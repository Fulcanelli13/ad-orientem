import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const base="app/src/mass/propers/",reader=read("app/src/mass/mass-reader.js"),mod=read("app/src/mass/advent-ember-v131.js"),ordinary=read("app/src/mass/mass-ordinary.data.js"),schola=read("app/src/mass/schola.data.js"),titles=read("app/src/mass/schola.titles-fr.js");
const {EMBER_ADVENT,buildAdventEmber}=new Function(mod.replace(/^export /gm,"")+";return {EMBER_ADVENT,buildAdventEmber}")();
const O=new Function(ordinary.replace(/^export /gm,"")+";return MASS_ORDINARY")(),LIVE_CARDS=new Function(schola.replace(/^export /gm,"")+";return LIVE_CARDS")(),CARD_TITLES_FR=new Function(titles.replace(/^export /gm,"")+";return CARD_TITLES_FR")();
const slice=(a,b)=>reader.slice(reader.indexOf(a),reader.indexOf(b,reader.indexOf(a)));
const X=new Function(read("app/src/mass/mass-extras.data.js").replace(/^export /gm,"")+";return MASS_EXTRAS")();
const run=new Function("O","LIVE_CARDS","CARD_TITLES_FR","EMBER_ADVENT","buildAdventEmber","P","S","X",slice("const SLOT_L=","/* ---------- day propers")+slice("function injectDayPropers(block){","/* ---------- rites")+slice("const KIND=","function leonineSeq")+slice("// The curated LIVE cards own individual cues","/* ---------- postures")+'\nfunction T(a,b){return S.lang==="fr"?b:a}\nlet VOT=null,SEQ=[],CARDS=[];\nconst canonWindow=()=>null,lastGospelOmitted=()=>null,aspEligible=()=>S.form==="SUNG",leonineSeq=()=>[],absolutionSeq=()=>[],afterSeq=()=>[];\nbuildSeq();return {SEQ,CARDS};');
let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++};
const P=JSON.parse(read(base+"2027-03-21.json"));
const review=JSON.parse(read("reviews/v1.3.1/seasonal/2027-03-21-palm-mass-candidate.json")),packed=JSON.parse(read(base+"pack-2027-03.json")).files[P.date+".json"];
ok(JSON.stringify(P)===JSON.stringify(review)&&JSON.stringify(P)===JSON.stringify(packed),"review/standalone/pack parity");ok(P.source.reviewOnly===true,"review-only guard");
let configurations=0;
for(const [form,solemn,incense] of [["LOW",false,false],["SUNG",false,false],["SUNG",false,true],["SUNG",true,true]])for(const lang of ["en","fr"])for(const mode of ["live","missal"])for(const afterPalms of [false,true])for(const passionMinisters of (form==="SUNG"?[false,true]:[false])){
 const {SEQ,CARDS}=run(O,LIVE_CARDS,CARD_TITLES_FR,EMBER_ADVENT,buildAdventEmber,P,{form,solemn,incense,mode,lang,omit:"hide",afterPalms,passionMinisters,date:P.date,asp:true,i:0},X);configurations++;
 const at=id=>SEQ.findIndex(x=>x.b.id===id),has=id=>at(id)>=0,units=SEQ.flatMap(x=>x.units),byCue=id=>units.find(x=>x.c===id);
 ok(!has("AO.SM.B016")&&has("AO.SM.B027"),"Gloria/Credo");
 ok(!has("AO.SM.B003")&&has("AO.SM.B005")===!afterPalms&&has("AO.SM.B007")===!afterPalms,"foot prayers");
 ok(has("AO.SM.B011")===!afterPalms&&has("AO.SM.B012")===!afterPalms,"ascent prayers");
 ok(has("AO.SM.B013")===(form==="SUNG"&&incense),"incensation");
 ok(has("X.PALM.ENTRY")===afterPalms,"handoff");
 const asp=SEQ.filter(x=>x.b.extra==="asp");ok(!!asp.length===(form==="SUNG"&&!afterPalms),"conditional Asperges");
 if(asp.length){const la=asp.flatMap(x=>x.units).map(u=>u.la||"").join("\n");ok(/Asperges me/.test(la)&&!/Glória Patri/.test(la),"Passiontide aspersion");}
 ok(!!byCue("X.PALM.PREP.0")===(form==="SUNG"&&passionMinisters),"appointed ministers not inferred");
 ok(!!byCue("AO.SM.C0079")===!(form==="SUNG"&&passionMinisters),"celebrant preparation fallback");
 ok(!byCue("AO.SM.C0126")&&!byCue("AO.SM.C0127"),"Lavabo");
 ok(!has("AO.SM.B024")&&!has("AO.SM.B025")&&!byCue("AO.SM.C0087")&&!byCue("AO.SM.C0088"),"Passion gospel omissions");
 ok(at("X.PALM.EP.TAIL")===at("AO.SM.B020")+1,"epistle kneeling placement");
 ok(units.filter(u=>u.c==="AO.SM.C0076").length===1,"one Deo gratias");
 ok(at("X.PALM.PASSION.0")===at("AO.SM.B026")+1,"Passion start");
 for(let i=0;i<7;i++){
  const id="X.PALM.PASSION."+i,j=at(id),q=P.special.passion.passage[i];
  ok(j>=0,"scene "+id);for(const row of q.roleRows){const u=byCue(row.id);ok(u?.la===row.la&&u?.v===row[lang]&&u?.passionRole===row.role,"role span "+row.id);}
  ok(CARDS.filter(c=>c.items.includes(j)).length===1,"single card "+id);
  ok(CARDS.find(c=>c.items.includes(j)).posture==="STAND","standing");
  if(i<6)ok(at("X.PALM.PASSION."+(i+1))===j+(i===5?2:1),"scene order");
 }
 ok(at("X.PALM.DEATH")===at("X.PALM.PASSION.5")+1,"death pause");
 ok(CARDS.find(c=>c.items.includes(at("X.PALM.DEATH"))).posture==="KNEEL","death kneel");
 ok(at("AO.SM.B096")===at("X.PALM.PASSION.6")+1&&at("AO.SM.B027")===at("AO.SM.B096")+1,"sermon and Credo");
 ok(has("AO.SM.B092"),"final blessing");
 for(const id of ["AO.SM.B093","AO.SM.B094","AO.SM.B095"])ok(has(id)===!afterPalms,"Last Gospel condition");
 if(!afterPalms){ok(byCue("X.PALM.LAST").la.includes("Cum appropinquásset"),"proper Last Gospel");ok(byCue("AO.SM.C0275")&&!byCue("AO.SM.C0273"),"Last Gospel response no Incarnation gesture");}
 ok(!units.some(u=>u.la?.includes("Hic genuflectitur")||u.v?.includes("centriste")),"rubrics and typo removed");
 const cardOrder=CARDS.flatMap(c=>c.items);for(const id of ["X.PALM.EP.TAIL",...P.special.passion.passage.map(q=>q.id),"X.PALM.DEATH"])ok(cardOrder.indexOf(at(id))<cardOrder.indexOf(at(id)+1),"card order "+id);
}
console.log("PASS "+n+" Palm Sunday candidate sequence assertions across "+configurations+" configurations");

let shortChecks=0,shortConfigurations=0;for(const [form,solemn,incense] of [["LOW",false,false],["SUNG",false,false],["SUNG",false,true],["SUNG",true,true]])for(const lang of ["en","fr"])for(const mode of ["live","missal"])for(const afterPalms of [false,true])for(const shortPalm of [false,true]){
 const {SEQ,CARDS}=run(O,LIVE_CARDS,CARD_TITLES_FR,EMBER_ADVENT,buildAdventEmber,P,{form,solemn,incense,mode,lang,omit:"hide",afterPalms,shortPalm,date:P.date,asp:true,i:0},X);shortConfigurations++;
 const u=SEQ.flatMap(x=>x.units),at=id=>SEQ.findIndex(x=>x.b.id===id),has=id=>at(id)>=0,cue=id=>u.find(x=>x.c===id),expect=form==="LOW"&&!afterPalms&&shortPalm,check=(v,m)=>{if(!v)throw Error(m);shortChecks++};
 check(has("X.PALM.SHORT.DEATH")===expect,"short eligibility");
 check(has("X.PALM.PASSION.0")===!expect,"full default");
 check(has("AO.SM.B024")===expect&&has("AO.SM.B025")===expect,"normal greeting only on short");
 check(!!cue("AO.SM.C0085")===expect&&!!cue("AO.SM.C0087")===expect&&!!cue("AO.SM.C0088")===expect,"normal responses only on short");
 if(expect){
  check(cue("X.PALM.SHORT.FIRST").la.endsWith(P.special.shortGospel.first.la),"short first");
  check(cue("X.PALM.SHORT.LAST").v===P.special.shortGospel.last[lang],"short final");
  check(at("X.PALM.SHORT.DEATH")===at("AO.SM.B026")+1&&at("X.PALM.SHORT.TAIL")===at("X.PALM.SHORT.DEATH")+1,"short pause order");
  check(CARDS.find(c=>c.items.includes(at("X.PALM.SHORT.DEATH"))).posture==="KNEEL","kneeling");
  check(at("AO.SM.B096")===at("X.PALM.SHORT.TAIL")+1,"sermon follows short Gospel");
  check(!u.some(x=>x.passionRole),"not dramatic Passion");
 }
}
console.log("PASS "+shortChecks+" short Gospel eligibility/sequence assertions across "+shortConfigurations+" configurations");

// Exercise the real unitHTML formatter without pretending to run the browser.
const renderRole=new Function("S","O","P","T","esc","br",slice("function unitHTML(","/* v1.3A")+";return unitHTML");
let roleChecks=0;const esc=x=>String(x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
for(const lang of ["en","fr"])for(const mode of ["live","missal"])for(const q of P.special.passion.passage)for(const row of q.roleRows){
 const T=(en,fr)=>lang==="fr"?fr:en,html=renderRole({form:"SUNG",mode,lang,view:"both",face:"side",rubrics:true,sing:"responses"},O,P,T,esc,esc)({c:row.id,la:row.la,v:row[lang],vLang:lang,k:"PUBLIC_TEXT",passionRole:row.role},new Map(),new Map());
 const expected=row.role==="J"?T("CHRIST","LE CHRIST"):row.role==="C"?T("NARRATOR","LE NARRATEUR"):T("OTHER VOICES","AUTRES VOIX");
 ok(html.includes('class="mr-who s">'+expected+'</span>'),"role heading");roleChecks++;
 ok(html.includes(esc(row.la))&&html.includes(esc(row[lang])),"paired reading");roleChecks++;
 ok(!html.includes('class="mr-u resp')&&!html.includes('>ALL</span>')&&!html.includes('>TOUS</span>'),"no false congregation ownership");roleChecks++;
}
console.log("PASS "+roleChecks+" isolated role HTML assertions");

let riteChecks=0,riteConfigs=0;
for(const [form,solemn,incense] of [["LOW",false,false],["SUNG",false,false],["SUNG",false,true],["SUNG",true,true]])for(const lang of ["en","fr"])for(const mode of ["live","missal"])for(const palmsRite of [false,true]){
 const {SEQ,CARDS}=run(O,LIVE_CARDS,CARD_TITLES_FR,EMBER_ADVENT,buildAdventEmber,P,{form,solemn,incense,mode,lang,omit:"hide",palmsRite,date:P.date,asp:true,shortPalm:true,i:0},X);riteConfigs++;
 const check=(v,m)=>{if(!v)throw Error(m);riteChecks++},pre=SEQ.filter(x=>x.b.extra==="palm-rite"),has=id=>SEQ.some(x=>x.b.id===id);
 check(pre.length===(palmsRite?26:0),"rite prefix count");
 if(!palmsRite)continue;
 check(SEQ[0].b.id==="X.PALM.RITE.ENTRANCE","rite first");
 check(SEQ[26].b.id==="X.PALM.ENTRY","handoff to Mass");
 check(pre.at(-1).b.rite.stage==="TRANSITION"&&pre.at(-1).b.rite.to==="Violet","transition");
 check(!SEQ.some(x=>x.b.extra==="asp")&&!has("AO.SM.B001")&&!has("AO.SM.B093")&&!has("AO.SM.B095"),"handoff omissions");
 check(has("X.PALM.PASSION.0")&&!has("X.PALM.SHORT.DEATH"),"full Passion after procession");
 check(has("X.PALM.RITE.GOSPEL_BLESSING")===solemn&&has("X.PALM.RITE.GOSPEL_SELF")===!solemn,"Gospel preparation by form");
 for(const [i,x] of pre.entries()){
  const q=x.b.rite;check(CARDS.filter(c=>c.items.includes(i)).length===1,"one rite card");
  check(CARDS.find(c=>c.items.includes(i)).posture===q.posture,"rite posture");
  for(const u of q.units){const rendered=x.units.find(y=>y.c===u.id);check(!!rendered,"unit retained");
   if(u.kind==="TEXT"||u.kind==="VERSICLE"||u.kind==="RESPONSE"||u.kind==="REFRAIN"||u.kind==="PRIVATE"){check(rendered.la===u.la&&rendered.v===u[lang],"trilingual text");check(!rendered.la.includes("$Gloria")&&!rendered.la.includes("$Dominus"),"resolved macros");}
  }
 }
 const bless=pre.find(x=>x.b.id==="X.PALM.RITE.BLESSING"),conclusion=pre.find(x=>x.b.id==="X.PALM.RITE.CONCLUSION"),inv=pre.find(x=>x.b.id==="X.PALM.RITE.PROCEDAMUS");
 for(const x of [bless,conclusion]){check(x.units.filter(u=>u.la==="℟. Amen.").length===1,"single Amen");check(x.units.some(u=>u.la==="℣. Orémus."),"Oremus");}
 check(inv.units.find(u=>u.la?.includes("Procedámus")).speaker===(solemn?"DEACON":"PRIEST"),"procession invitation");
 const hymn=pre.filter(x=>x.b.id.startsWith("X.PALM.RITE.HYMN"));check(hymn.length===6&&hymn.every(x=>x.units[1].riteSpeaker==="ALL"),"hymn all refrains");
 for(const id of ["DIST23","DIST46","PS147"]){const x=pre.find(x=>x.b.id==="X.PALM.RITE."+id);check(x.units.some(u=>u.la?.startsWith("Glória Patri")),"rite doxology "+id);}
}
console.log("PASS "+riteChecks+" Palm rite and handoff assertions across "+riteConfigs+" configurations");

const printSelect=new Function(slice("function seasonalPrintBlock","function renderPrint")+";return seasonalPrintBlock")();
let printChecks=0;
for(const [form,solemn,incense] of [["LOW",false,false],["SUNG",true,true]])for(const lang of ["en","fr"])for(const palmsRite of [false,true])for(const shortPalm of [false,true]){
 const {SEQ}=run(O,LIVE_CARDS,CARD_TITLES_FR,EMBER_ADVENT,buildAdventEmber,P,{form,solemn,incense,mode:"missal",lang,omit:"hide",palmsRite,shortPalm,date:P.date,asp:false,i:0},X);
 const blocks=SEQ.filter(x=>printSelect(x,P.sourcePath)),has=id=>blocks.some(x=>x.b.id===id),check=(v,m)=>{if(!v)throw Error(m);printChecks++};
 const isShort=form==="LOW"&&!palmsRite&&shortPalm;
 check(has("X.PALM.EP.TAIL"),"print full epistle");
 check(has("X.PALM.PASSION.6")===!isShort&&has("X.PALM.SHORT.TAIL")===isShort,"print whole selected Gospel");
 check(has("X.PALM.DEATH")===!isShort&&has("X.PALM.SHORT.DEATH")===isShort,"print pause");
 check(has("X.PALM.RITE.TRANSITION")===palmsRite,"selected rite print");
 check(has("AO.SM.B095")===!palmsRite,"proper Last Gospel print");
 check(!has("AO.SM.B027")&&!has("AO.SM.B049"),"not full Ordinary");
}
for(const id of ["X.ASH.TRACT","X.ASH.SUP"]){ok(printSelect({b:{id}},"Tempora/Quadp3-3"),"Ash special print text");printChecks++;}
console.log("PASS "+printChecks+" seasonal print selection assertions (not rendered PDF)");
