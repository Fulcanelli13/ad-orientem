import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const base="app/src/mass/propers/",reader=read("app/src/mass/mass-reader.js"),mod=read("app/src/mass/advent-ember-v131.js"),ordinary=read("app/src/mass/mass-ordinary.data.js"),schola=read("app/src/mass/schola.data.js"),titles=read("app/src/mass/schola.titles-fr.js");
const {EMBER_ADVENT,buildAdventEmber}=new Function(mod.replace(/^export /gm,"")+";return {EMBER_ADVENT,buildAdventEmber}")();
const O=new Function(ordinary.replace(/^export /gm,"")+";return MASS_ORDINARY")(),LIVE_CARDS=new Function(schola.replace(/^export /gm,"")+";return LIVE_CARDS")(),CARD_TITLES_FR=new Function(titles.replace(/^export /gm,"")+";return CARD_TITLES_FR")();
const slice=(a,b)=>reader.slice(reader.indexOf(a),reader.indexOf(b,reader.indexOf(a)));
const run=new Function("O","LIVE_CARDS","CARD_TITLES_FR","EMBER_ADVENT","buildAdventEmber","P","S",slice("const SLOT_L=","/* ---------- day propers")+slice("function injectDayPropers(block){","/* ---------- rites")+slice("// The curated LIVE cards own individual cues","/* ---------- postures")+'\nfunction T(a,b){return S.lang==="fr"?b:a}\nlet VOT=null,SEQ=[],CARDS=[];\nconst canonWindow=()=>null,lastGospelOmitted=()=>null,aspEligible=()=>false,aspergesSeq=()=>[],leonineSeq=()=>[],absolutionSeq=()=>[],afterSeq=()=>[];\nbuildSeq();return {SEQ,CARDS};');
let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++};
const donor=JSON.parse(read(base+"2027-02-14.json"));
// Synthetic path substitutions exercise conditional logic only: never treat donor text as a seasonal Proper.
const cases=[["Tempora/Quad1-0",false],["Tempora/Quad4-0",false],["Tempora/Quad5-0",true],["Tempora/Quad5-6",true],["Tempora/Quad6-0",true],["Tempora/Quad6-3",true],["Sancti/03-19",false],["Tempora/Pasc0-0",false]];
let configs=0;
for(const [sourcePath,passion] of cases)for(const [form,solemn,incense] of [["LOW",false,false],["SUNG",false,false],["SUNG",false,true],["SUNG",true,true]])for(const lang of ["en","fr"])for(const mode of ["live","missal"]){
 const P={...donor,sourcePath};
 const {SEQ,CARDS}=run(O,LIVE_CARDS,CARD_TITLES_FR,EMBER_ADVENT,buildAdventEmber,P,{form,solemn,incense,mode,lang,omit:"hide",i:0});configs++;
 const units=SEQ.flatMap(b=>b.units),has=id=>units.some(u=>u.c==="AO.SM.C"+String(id).padStart(4,"0"));
 for(const id of [4,5,6,7,8,9,10,11,12,13,126,127])ok(has(id)!==passion,"seasonal omission "+sourcePath+" "+id);
 for(const id of [1,2,3,14,15,16,21,26,37,38,125,222,223,224,259,263])ok(has(id),"retained "+id);
 const introit=SEQ.find(b=>b.b.slot==="INTROIT").units[0];
 ok(/Glória Patri/.test(introit.la)!==passion,"Latin Introit doxology");
 ok(/Glory be to the Father|Gloire au Père/.test(introit.v)!==passion,"vernacular Introit doxology");
 ok(introit.la.includes("Invocábit me"),"antiphon retained");
 if(form==="SUNG")ok(!passion||!CARDS[0].title.includes("42"),"opening title");
 ok(CARDS.every(c=>c.items.length&&c.items.every(i=>SEQ[i])),"card integrity");
 ok(!P.isRequiem,"non-Requiem");
}
console.log("PASS "+n+" Passiontide conditional assertions across "+configs+" configurations (synthetic path fixtures)");
