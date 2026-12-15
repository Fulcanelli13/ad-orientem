import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const base="app/src/mass/propers/",reader=read("app/src/mass/mass-reader.js"),mod=read("app/src/mass/advent-ember-v131.js"),ordinary=read("app/src/mass/mass-ordinary.data.js"),schola=read("app/src/mass/schola.data.js"),titles=read("app/src/mass/schola.titles-fr.js");
const {EMBER_ADVENT,buildAdventEmber}=new Function(mod.replace(/^export /gm,"")+";return {EMBER_ADVENT,buildAdventEmber}")();
const O=new Function(ordinary.replace(/^export /gm,"")+";return MASS_ORDINARY")(),LIVE_CARDS=new Function(schola.replace(/^export /gm,"")+";return LIVE_CARDS")(),CARD_TITLES_FR=new Function(titles.replace(/^export /gm,"")+";return CARD_TITLES_FR")();
const slice=(a,b)=>reader.slice(reader.indexOf(a),reader.indexOf(b,reader.indexOf(a)));
const run=new Function("O","LIVE_CARDS","CARD_TITLES_FR","EMBER_ADVENT","buildAdventEmber","P","S",slice("function properChantTitle","/* ---------- day propers")+slice("function injectDayPropers(block){","/* ---------- rites")+slice("// The curated LIVE cards own individual cues","/* ---------- postures")+'\nfunction T(a,b){return S.lang==="fr"?b:a}\nlet VOT=null,SEQ=[],CARDS=[];\nconst canonWindow=()=>null,lastGospelOmitted=()=>null,aspEligible=()=>false,aspergesSeq=()=>[],leonineSeq=()=>[],absolutionSeq=()=>[],afterSeq=()=>[];\nbuildSeq();return {SEQ,CARDS};');
let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++};
for(const date of ["2027-03-28","2027-04-04"]){
 const P=JSON.parse(read(base+date+".json")),packed=JSON.parse(read(base+"pack-"+date.slice(0,7)+".json")).files[date+".json"];
 ok(JSON.stringify(P)===JSON.stringify(packed),"pack parity");
 for(const [form,solemn,incense] of [["LOW",false,false],["SUNG",false,false],["SUNG",false,true],["SUNG",true,true]])for(const lang of ["en","fr"])for(const mode of ["live","missal"]){
 const {SEQ,CARDS}=run(O,LIVE_CARDS,CARD_TITLES_FR,EMBER_ADVENT,buildAdventEmber,P,{form,solemn,incense,mode,lang,omit:"hide",i:0});
 const has=id=>SEQ.some(x=>x.b.id===id),slot=k=>SEQ.find(x=>x.b.slot===k),grad=slot("GRADUAL"),alt=slot("ALLELUIA_TRACT_SEQUENCE");
 ok(has("AO.SM.B016"),"Gloria");ok(has("AO.SM.B027"),"Credo");ok(!!alt,"chant");
 ok(SEQ.indexOf(alt)<SEQ.indexOf(slot("GOSPEL")),"before Gospel");
 ok(CARDS.flatMap(c=>c.items).filter(i=>SEQ[i]===alt).length===1,"single LIVE ownership");
 ok(alt.units.every(u=>u.la&&u.v),"bilingual");
 if(date==="2027-03-28"){ok(!!grad&&SEQ.indexOf(alt)===SEQ.indexOf(grad)+1,"Gradual then Alleluia");ok(!/Allelúja, allelúja/.test(grad.units[0].la),"separation");ok(alt.units.length===2&&/Pascha nostrum/.test(alt.units[0].la)&&/Víctimæ pascháli/.test(alt.units[1].la),"sequence");ok(!/Sequentia dicitur/.test(alt.units[1].la),"rubric not chant")}
 else{ok(!grad,"no Gradual");ok(/Allelúja/.test(alt.units[0].la),"Alleluia")}
 }
}
const cer=read("app/src/mass/ceremonial-reference-v131.js"),bells=new Function(cer.replace(/^export /gm,"")+";return referenceBells")();
for(const form of ["LOW","SUNG"])for(const solemn of [false,true])ok(bells(["AO.SM.C0145","AO.SM.C0161","AO.SM.C0174","AO.SM.C0181"],{form,solemn,sourcePath:"Tempora/Pasc0-0"}).length===4,"Easter ordinary bell timeline");
console.log("PASS "+n+" Easter Proper reconciliation assertions");
