import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const base="app/src/mass/propers/",reader=read("app/src/mass/mass-reader.js"),mod=read("app/src/mass/advent-ember-v131.js"),ordinary=read("app/src/mass/mass-ordinary.data.js"),schola=read("app/src/mass/schola.data.js"),titles=read("app/src/mass/schola.titles-fr.js");
const {EMBER_ADVENT,buildAdventEmber}=new Function(mod.replace(/^export /gm,"")+";return {EMBER_ADVENT,buildAdventEmber}")();
const O=new Function(ordinary.replace(/^export /gm,"")+";return MASS_ORDINARY")(),LIVE_CARDS=new Function(schola.replace(/^export /gm,"")+";return LIVE_CARDS")(),CARD_TITLES_FR=new Function(titles.replace(/^export /gm,"")+";return CARD_TITLES_FR")();
const slice=(a,b)=>reader.slice(reader.indexOf(a),reader.indexOf(b,reader.indexOf(a)));
const run=new Function("O","LIVE_CARDS","CARD_TITLES_FR","EMBER_ADVENT","buildAdventEmber","P","S",slice("const SLOT_L=","/* ---------- day propers")+slice("function injectDayPropers(block){","/* ---------- rites")+slice("// The curated LIVE cards own individual cues","/* ---------- postures")+'\nfunction T(a,b){return S.lang==="fr"?b:a}\nlet VOT=null,SEQ=[],CARDS=[];\nconst canonWindow=()=>null,lastGospelOmitted=()=>null,aspEligible=()=>false,aspergesSeq=()=>[],leonineSeq=()=>[],absolutionSeq=()=>[],afterSeq=()=>[];\nbuildSeq();return {SEQ,CARDS};');
let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++};
for(const date of ["2027-01-23","2027-01-24","2027-01-31"]){
 const P=JSON.parse(read(base+date+".json")),packed=JSON.parse(read(base+"pack-2027-01.json")).files[date+".json"];
 ok(JSON.stringify(P)===JSON.stringify(packed),"pack parity");
 for(const [form,solemn,incense] of [["LOW",false,false],["SUNG",false,false],["SUNG",false,true],["SUNG",true,true]])for(const lang of ["en","fr"])for(const mode of ["live","missal"]){
 const {SEQ,CARDS}=run(O,LIVE_CARDS,CARD_TITLES_FR,EMBER_ADVENT,buildAdventEmber,P,{form,solemn,incense,mode,lang,omit:"hide",i:0});
 const feast=date==="2027-01-23",has=id=>SEQ.some(x=>x.b.id===id),slot=k=>SEQ.find(x=>x.b.slot===k);
 ok(has("AO.SM.B016")===feast,"Gloria");ok(has("AO.SM.B027")===!feast,"Credo");
 if(!feast){const grad=slot("GRADUAL"),tract=slot("ALLELUIA_TRACT_SEQUENCE");
 ok(!!grad&&!!tract,"both chant slots");ok(SEQ.indexOf(tract)===SEQ.indexOf(grad)+1&&SEQ.indexOf(tract)<SEQ.indexOf(slot("GOSPEL")),"order");
 ok(CARDS.flatMap(c=>c.items).filter(i=>SEQ[i]===tract).length===1,"single ownership");ok(tract.units.every(u=>u.la&&u.v),"bilingual");
 ok(!/Tractus|Allelúja/.test(grad.units[0].la)&&! /Allelúja/.test(tract.units[0].la),"separation");
 if(form==="SUNG"){const card=CARDS.find(c=>c.items.some(i=>SEQ[i]===tract));ok(card.title===(lang==="fr"?"Graduel · Trait":"Gradual · Tract"),"title");}
 }
 }
}
console.log("PASS "+n+" pre-Lent Proper reconciliation assertions");
