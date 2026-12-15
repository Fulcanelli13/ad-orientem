import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const base="app/src/mass/propers/",reader=read("app/src/mass/mass-reader.js"),mod=read("app/src/mass/advent-ember-v131.js"),ordinary=read("app/src/mass/mass-ordinary.data.js"),schola=read("app/src/mass/schola.data.js"),titles=read("app/src/mass/schola.titles-fr.js");
const {EMBER_ADVENT,buildAdventEmber}=new Function(mod.replace(/^export /gm,"")+";return {EMBER_ADVENT,buildAdventEmber}")();
const O=new Function(ordinary.replace(/^export /gm,"")+";return MASS_ORDINARY")(),LIVE_CARDS=new Function(schola.replace(/^export /gm,"")+";return LIVE_CARDS")(),CARD_TITLES_FR=new Function(titles.replace(/^export /gm,"")+";return CARD_TITLES_FR")();
const slice=(a,b)=>reader.slice(reader.indexOf(a),reader.indexOf(b,reader.indexOf(a)));
const run=new Function("O","LIVE_CARDS","CARD_TITLES_FR","EMBER_ADVENT","buildAdventEmber","P","S",slice("const SLOT_L=","/* ---------- day propers")+slice("function injectDayPropers(block){","/* ---------- rites")+slice("// The curated LIVE cards own individual cues","/* ---------- postures")+'\nfunction T(a,b){return S.lang==="fr"?b:a}\nlet VOT=null,SEQ=[],CARDS=[];\nconst canonWindow=()=>null,lastGospelOmitted=()=>null,aspEligible=()=>false,aspergesSeq=()=>[],leonineSeq=()=>[],absolutionSeq=()=>[],afterSeq=()=>[];\nbuildSeq();return {SEQ,CARDS};');
let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++};
const P=JSON.parse(read(base+"2027-02-10.json"));
let configurations=0;
for(const [form,solemn,incense] of [["LOW",false,false],["SUNG",false,false],["SUNG",false,true],["SUNG",true,true]])for(const lang of ["en","fr"])for(const mode of ["live","missal"])for(const afterAshes of [false,true]){
 const {SEQ,CARDS}=run(O,LIVE_CARDS,CARD_TITLES_FR,EMBER_ADVENT,buildAdventEmber,P,{form,solemn,incense,mode,lang,omit:"hide",afterAshes,i:0});configurations++;
 const at=id=>SEQ.findIndex(x=>x.b.id===id),has=id=>at(id)>=0,units=SEQ.flatMap(x=>x.units);
 ok(!has("AO.SM.B016")&&!has("AO.SM.B027"),"no Gloria/Credo");
 ok(has("AO.SM.B003")===!afterAshes&&has("AO.SM.B005")===!afterAshes&&has("AO.SM.B007")===!afterAshes,"foot prayers condition");
 ok(has("AO.SM.B011")===!afterAshes&&has("AO.SM.B012")===!afterAshes,"ascent prayers condition");
 ok(has("AO.SM.B013")===(form==="SUNG"&&incense),"incensation");
 ok(has("X.ASH.ENTRY")===afterAshes,"handoff");
 if(afterAshes)ok(at("X.ASH.ENTRY")===0,"entry first");
 ok(at("X.ASH.TRACT")===at("AO.SM.B022")+1&&at("X.ASH.TRACT")<at("AO.SM.B023"),"Tract last verse order");
 ok(units.filter(u=>u.la?.includes("Adjuva nos, Deus")).length===1,"last verse once");
 ok(!units.some(u=>u.la?.includes("Hic genuflectitur")||u.v?.includes("(kneel)")),"rubric not spoken");
 ok(at("X.ASH.SUP")===at("AO.SM.B088")+1&&at("AO.SM.B089")===at("X.ASH.SUP")+1,"Super populum placement");
 const sup=SEQ[at("X.ASH.SUP")].units.filter(u=>u.la);
 ok(sup.length===4&&sup[0].la==="℣. Orémus."&&sup[1].la.includes("Humiliáte")&&sup[3].la==="℟. Amen.","four prayer units");
 ok(sup[1].speaker===(solemn?"DEACON":"PRIEST"),"invitation owner");
 ok(sup[2].la.endsWith("sæculórum."),"full conclusion");
 ok(sup.every(u=>u.v),"bilingual prayer");
 ok(has("AO.SM.B090")&&has("AO.SM.B092")&&has("AO.SM.B095"),"dismissal blessing Last Gospel");
 for(const id of ["X.ASH.TRACT","X.ASH.SUP",...(afterAshes?["X.ASH.ENTRY"]:[])]){
  const i=at(id),owners=CARDS.filter(c=>c.items.includes(i));
  ok(owners.length===1&&owners[0].items.length===1,"dedicated card "+id);
  if(id!=="X.ASH.ENTRY")ok(owners[0].posture==="KNEEL","kneel card");
  ok(CARDS.indexOf(owners[0])<CARDS.findIndex(c=>c.items.includes(i+1)),"card order "+id);
 }
 for(const slot of Object.keys(P.slots))ok(SEQ.some(x=>x.b.slot===slot),"present "+slot);
}
console.log("PASS "+n+" Ash Wednesday sequence assertions across "+configurations+" configurations");

const packed=JSON.parse(read(base+"pack-2027-02.json")).files[P.date+".json"];if(JSON.stringify(P)!==JSON.stringify(packed))throw Error("Ash Wednesday pack parity");console.log("PASS Ash Wednesday pack parity");
