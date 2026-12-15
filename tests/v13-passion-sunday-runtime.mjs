import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const base="app/src/mass/propers/",reader=read("app/src/mass/mass-reader.js"),mod=read("app/src/mass/advent-ember-v131.js"),ordinary=read("app/src/mass/mass-ordinary.data.js"),schola=read("app/src/mass/schola.data.js"),titles=read("app/src/mass/schola.titles-fr.js");
const {EMBER_ADVENT,buildAdventEmber}=new Function(mod.replace(/^export /gm,"")+";return {EMBER_ADVENT,buildAdventEmber}")();
const O=new Function(ordinary.replace(/^export /gm,"")+";return MASS_ORDINARY")(),LIVE_CARDS=new Function(schola.replace(/^export /gm,"")+";return LIVE_CARDS")(),CARD_TITLES_FR=new Function(titles.replace(/^export /gm,"")+";return CARD_TITLES_FR")();
const slice=(a,b)=>reader.slice(reader.indexOf(a),reader.indexOf(b,reader.indexOf(a)));
const run=new Function("O","LIVE_CARDS","CARD_TITLES_FR","EMBER_ADVENT","buildAdventEmber","P","S",slice("const SLOT_L=","/* ---------- day propers")+slice("function injectDayPropers(block){","/* ---------- rites")+slice("// The curated LIVE cards own individual cues","/* ---------- postures")+'\nfunction T(a,b){return S.lang==="fr"?b:a}\nlet VOT=null,SEQ=[],CARDS=[];\nconst canonWindow=()=>null,lastGospelOmitted=()=>null,aspEligible=()=>false,aspergesSeq=()=>[],leonineSeq=()=>[],absolutionSeq=()=>[],afterSeq=()=>[];\nbuildSeq();return {SEQ,CARDS};');
let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++};
const date="2027-03-14",P=JSON.parse(read(base+date+".json")),packed=JSON.parse(read(base+"pack-2027-03.json")).files[date+".json"],idx=JSON.parse(read(base+"index.json")),ui=read("app/src/calendar/calendar-ordo-ui.js"),D=new Function(read("app/src/calendar/home-calendar.data.js")+";return D")();
ok(JSON.stringify(P)===JSON.stringify(packed),"pack parity");ok(idx.dates.find(x=>x.date===date)?.files[0].file===date+".json","index");ok(JSON.parse(ui.match(/const MASS_READY_COUNTS=(.+);/)[1])[date]===1,"door availability");
ok(D.days[date].en===P.name&&!D.days[date].g&&D.days[date].cr,"preview");ok(!D.days["2026-12-24"].cr,"vigil metadata");
for(const [form,solemn,incense] of [["LOW",false,false],["SUNG",false,false],["SUNG",false,true],["SUNG",true,true]])for(const lang of ["en","fr"])for(const mode of ["live","missal"]){
 const {SEQ,CARDS}=run(O,LIVE_CARDS,CARD_TITLES_FR,EMBER_ADVENT,buildAdventEmber,P,{form,solemn,incense,mode,lang,omit:"hide",i:0});
 const has=id=>SEQ.some(x=>x.b.id===id),slot=k=>SEQ.find(x=>x.b.slot===k);
 ok(!has("AO.SM.B016")&&has("AO.SM.B027"),"Gloria/Credo");
 ok(!has("AO.SM.B003")&&has("AO.SM.B002")&&has("AO.SM.B004"),"Psalm 42 omitted but initial antiphon retained");
 const units=SEQ.flatMap(x=>x.units);
 ok(!units.some(u=>["AO.SM.C0126","AO.SM.C0127"].includes(u.c)),"Lavabo doxology omitted");
 ok(has("AO.SM.B005")&&has("AO.SM.B007")&&has("AO.SM.B092"),"Confiteors and blessing retained");
 ok(/Júdica me/.test(slot("INTROIT").units[0].la)&&!slot("INTROIT").units[0].la.includes("Glória Patri"),"Introit intact without doxology");
 ok(/deduxérunt/.test(slot("INTROIT").units[0].la),"Introit transcription corrected");
 if(lang==="fr")ok(slot("PREFACE").units[0].v.includes("fût aussi vaincu par le bois"),"restored French Preface");
 for(const k of Object.keys(P.slots))ok(!!slot(k)&&slot(k).units.every(u=>u.la&&u.v||u.note||u.rub),"slot "+k);
 const grad=slot("GRADUAL"),tract=slot("ALLELUIA_TRACT_SEQUENCE");
 ok(SEQ.indexOf(tract)===SEQ.indexOf(grad)+1,"chant order");ok(!/Tractus|Allelúja/.test(grad.units[0].la)&&/Sæpe expugnavérunt/.test(tract.units[0].la),"distinct Tract");ok(CARDS.flatMap(c=>c.items).filter(i=>SEQ[i]===tract).length===1,"one LIVE ownership");
 for(const k of ["COLLECT_SET","POSTCOMMUNION_SET"])ok(slot(k).units.filter(u=>/^℟\. Amen\./.test(u.la||"")).length===1,"one Amen");
 ok(!/per ómnia sǽcula sæculórum\. Amen\.$/.test(slot("SECRET_SET").units[0].la),"Secret audible boundary");
 ok(slot("EPISTLE_OR_LESSON").units[0].la.includes("Hebr 9:11-15"),"Epistle");ok(slot("GOSPEL").units[0].la.includes("Joann 8:46-59"),"Gospel");
 if(form==="SUNG")ok(CARDS.find(c=>c.items.some(i=>SEQ[i]===tract)).title===(lang==="fr"?"Graduel · Trait":"Gradual · Tract"),"card title");
}
ok(P.preface.heading==="de Sancta Cruce"&&P.preface.clause==="487_A","Cross Preface");for(const form of ["LOW","SUNG"])for(const lang of ["la","en","fr"])ok(P.slots.ALLELUIA_TRACT_SEQUENCE.paras[form][0][lang].split("\n").length===5,"complete four-section Tract");console.log("PASS "+n+" Passion Sunday runtime sequence assertions");

const X=new Function(read("app/src/mass/mass-extras.data.js").replace(/^export /gm,"")+";return MASS_EXTRAS")();
const asp=new Function("X","S","T",slice("const KIND=","function leonineSeq")+";return aspergesSeq()");
let a=0;
for(const [date,season] of [["2027-02-07","ORDINARY"],["2027-02-14","ORDINARY"],["2027-02-21","ORDINARY"],["2027-02-28","ORDINARY"],["2027-03-07","ORDINARY"],["2027-03-14","PASSIONTIDE"],["2027-03-28","PASCHAL"],["2027-04-04","PASCHAL"]])for(const lang of ["en","fr"]){
 const ctx=X.asperges.seasonByIndexedSunday[date];if(!ctx)throw Error("missing Asperges season "+date);
 const selected=ctx.paschaltide?"PASCHAL":ctx.omitGloriaPatri?"PASSIONTIDE":"ORDINARY";if(selected!==season)throw Error("season "+date);a++;
 const seq=asp(X,{date,lang},(e,f)=>lang==="fr"?f:e),text=seq.flatMap(x=>x.units).map(u=>u.la||"").join("\n");
 if(!seq.length||!(season==="PASCHAL"?/Vidi aquam/i:/Asperges me/i).test(text))throw Error("antiphon "+date);a++;
 if(/Glória Patri/i.test(text)!==(season!=="PASSIONTIDE"))throw Error("doxology "+date);a++;
}
console.log("PASS "+a+" seasonal Asperges assertions");
