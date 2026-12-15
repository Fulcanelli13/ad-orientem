import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const base="app/src/mass/propers/",reader=read("app/src/mass/mass-reader.js"),mod=read("app/src/mass/advent-ember-v131.js"),ordinary=read("app/src/mass/mass-ordinary.data.js"),schola=read("app/src/mass/schola.data.js"),titles=read("app/src/mass/schola.titles-fr.js");
const {EMBER_ADVENT,buildAdventEmber}=new Function(mod.replace(/^export /gm,"")+";return {EMBER_ADVENT,buildAdventEmber}")();
const O=new Function(ordinary.replace(/^export /gm,"")+";return MASS_ORDINARY")(),LIVE_CARDS=new Function(schola.replace(/^export /gm,"")+";return LIVE_CARDS")(),CARD_TITLES_FR=new Function(titles.replace(/^export /gm,"")+";return CARD_TITLES_FR")();
const slice=(a,b)=>reader.slice(reader.indexOf(a),reader.indexOf(b,reader.indexOf(a)));
const X=new Function(read("app/src/mass/mass-extras.data.js").replace(/^export /gm,"")+";return MASS_EXTRAS")();
const run=new Function("O","LIVE_CARDS","CARD_TITLES_FR","EMBER_ADVENT","buildAdventEmber","P","S","X",slice("const SLOT_L=","/* ---------- day propers")+slice("function injectDayPropers(block){","/* ---------- rites")+slice("const KIND=","function leonineSeq")+slice("// The curated LIVE cards own individual cues","/* ---------- postures")+'\nfunction T(a,b){return S.lang==="fr"?b:a}\nlet VOT=null,SEQ=[],CARDS=[];\nconst canonWindow=()=>null,lastGospelOmitted=()=>null,aspEligible=()=>S.form==="SUNG",leonineSeq=()=>[],absolutionSeq=()=>[],afterSeq=()=>[];\nbuildSeq();return {SEQ,CARDS};');
let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++};
const P=JSON.parse(read("reviews/v1.3.1/seasonal/2027-03-21-palm-mass-candidate.json"));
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
  ok(j>=0&&byCue(id+".TEXT").la===q.la&&byCue(id+".TEXT").v===q[lang],"scene text "+id);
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
