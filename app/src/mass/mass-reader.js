/* Ad Orientem · the whole-Mass reader (Pillar 4).
   One engine for Low and Sung Mass, LIVE (card by card) and Missal (continuous), with the
   Requiem applied from the repo's own conditions. Texts: src/mass/mass-ordinary.data.js
   (repo reader-text-low / reader-text-sung, French ordinary by cue) and the day's propers
   in src/mass/propers/<date>.json, produced by the repo's DayResolver and proper composers
   (injectDayPropers below only places them). Postures and gestures come from the repo's
   cue-anchored events, with its approved icons. Nothing here writes liturgical text. */
import {MASS_ORDINARY as O} from "./mass-ordinary.data.js";
import {buildAdventEmber, EMBER_ADVENT} from "./advent-ember-v131.js";
import {referenceAt, referenceBells, referenceMinisterRoles} from "./ceremonial-reference-v131.js";
import {LIVE_CARDS} from "./schola.data.js";
import {CARD_TITLES_FR} from "./schola.titles-fr.js";
import {KYRIALE as KY} from "./kyriale.data.js";
import {createOfflineChantEngraver} from "./reader-chant-engraver.js";
import {MASS_EXTRAS as X} from "./mass-extras.data.js";
import {CANON_PROPERS as CP} from "./canon-propers.data.js";
import {gospelRefFromLatin, catenaCovers} from "../scripture/catena-coverage.js"; /* v1.3A */

const Q=(window.AO&&AO.params)||Object.fromEntries(new URLSearchParams(location.search));
const FORM_OF={low:"LOW",cantata:"SUNG",sung:"SUNG",solemn:"SUNG",LOW:"LOW",SUNG:"SUNG"};
const S={lang:Q.lang==="fr"?"fr":"en",form:FORM_OF[Q.form]||"SUNG",solemn:Q.form==="solemn",mode:normalizeReaderMode(Q.mode),
  htJoining:["WAITING","JOINING","NOT_JOINING"].includes(Q.htJoining)?Q.htJoining:"WAITING",mandatum:Q.mandatum==="1",mandatumParticipant:Q.mandatumParticipant==="1",emberShort:Q.ember==="short",afterAshes:Q.ashes==="1",ashesRite:Q.ashesRite==="1",afterPalms:Q.palms==="1",palmsRite:Q.palmsRite==="1",passionMinisters:Q.passionMinisters==="1",shortPalm:Q.shortPalm==="1",date:/^\d{4}-\d{2}-\d{2}$/.test(Q.date||"")?Q.date:null,fi:Q.fi!=null?+Q.fi:null,i:Math.max(0,(+Q.card||1)-1),
  view:"both",dialogue:false,rubrics:true,incense:Q.incense==="1",sing:"responses",face:"stacked",
  asp:Q.asp!=="0",leo:Q.leo!=="0",abs:Q.abs==="1",body:Q.body==="1",proc:Q.proc==="1",th:Q.th==="full"?"full":"brief",
  sch:null,pin:false,dock:Q.dock!=="0",dockH:null,size:"m",omit:"mark",serve:false,shown:new Set(),print:Q.print==="1",panel:Q.panel||null,votive:Q.votive||null,pr:{scope:Q.scope==="full"?"full":"proper",ink:Q.ink==="mono"?"mono":"rubric",view:Q.view||"both",face:Q.face||"side",paper:["a5","book"].includes(Q.paper)?Q.paper:"a4"},
  sel:{KYRIE:Q.ky||null,GLORIA:Q.gl||null,SANCTUS_BENEDICTUS:Q.sa||null,AGNUS_DEI:Q.ag||null,CREDO:Q.cr||null}};
/* Settings → Mass reader defaults (src/settings/settings-ui.js · localStorage ao.mass.defaults); URL params win. */
try{const d=JSON.parse(localStorage.getItem("ao.mass.defaults")||"{}");
  if(!Q.mode&&d.mode)S.mode=normalizeReaderMode(d.mode);if(!Q.form&&d.form)S.form=d.form==="LOW"?"LOW":"SUNG";
  if(d.view)S.view=d.view;if(!Q.dock&&typeof d.dock==="boolean")S.dock=d.dock}catch(e){}
try{const saved=JSON.parse(sessionStorage.getItem("ao.mass.prefs")||"{}");for(const k of ["view","dialogue","rubrics","sing","face","dock","size","omit","serve"])if(Object.hasOwn(saved,k))S[k]=saved[k]}catch(e){}
const savePrefs=()=>{try{sessionStorage.setItem("ao.mass.prefs",JSON.stringify({view:S.view,dialogue:S.dialogue,rubrics:S.rubrics,sing:S.sing,face:S.face,dock:S.dock,size:S.size,omit:S.omit,serve:S.serve}))}catch(e){}};
if(S.print){S.mode="missal";if(Q.view)S.view=Q.view;if(Q.face)S.face=Q.face}
const T=(en,fr)=>S.lang==="fr"?fr:en;
const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
const br=v=>esc(v).replace(/\n/g,"<br>");
let INDEX=null,P=null,SEQ=[],CARDS=[];

/* ---------- labels (interface only) ---------- */
const POSTURE={STAND:["Stand","Debout"],SIT:["Sit","Assis"],KNEEL:["Kneel","À genoux"]};
const GTYPE={SIGN_OF_CROSS:["Sign of the Cross","Signe de croix"],HEAD_BOW:["Bow the head","Inclinez la tête"],BOW:["Bow","Inclinez-vous"],BREAST_STRIKE:["Strike the breast","Frappez-vous la poitrine"],
  GOSPEL_CROSSES:["Small crosses: forehead, lips, breast","Petites croix : front, lèvres, poitrine"],GENUFLECT:["Genuflect","Génuflexion"],RISE:["Rise","Levez-vous"],PROFOUND_BOW:["Profound bow","Inclinaison profonde"]};
const PART={"Mass of the Catechumens":["Mass of the Catechumens","Messe des catéchumènes"],"Mass of the Faithful":["Mass of the Faithful","Messe des fidèles"],
  "Preparatory Rites":["Preparatory rites","Rites préparatoires"],"Canon":["The Canon","Le Canon"],"Communion Rite":["Communion rite","Rite de la communion"],"Conclusion":["Conclusion","Conclusion"],
  "Holy Thursday post-Mass rites":["Holy Thursday post-Mass rites","Rites après la messe du Jeudi saint"],
  "Palm Sunday rites":["Palm Sunday rites","Rites des Rameaux"],"Mandatum":["Washing of Feet","Lavement des pieds"],
  "Asperges":["Before the principal Sunday Mass","Avant la grand-messe du dimanche"],"After Low Mass":["After Low Mass","Après la messe basse"],"Absolution":["Absolution at the catafalque","Absoute au catafalque"],"After Mass":["After Mass","Après la messe"]};
const partL=p=>PART[p]?T(...PART[p]):p;
const SLOT_L={INTROIT:["Introit","Introït"],COLLECT_SET:["Collect","Collecte"],EPISTLE_OR_LESSON:["Epistle","Épître"],GRADUAL:["Gradual","Graduel"],ALLELUIA_TRACT_SEQUENCE:["Alleluia · Tract · Sequence","Alléluia · Trait · Séquence"],
  GOSPEL:["Gospel","Évangile"],OFFERTORY:["Offertory","Offertoire"],SECRET_SET:["Secret","Secrète"],PREFACE:["Preface","Préface"],COMMUNION:["Communion","Communion"],POSTCOMMUNION_SET:["Postcommunion","Postcommunion"]};

/* ---------- day propers ---------- */
/* v1.3A: the per-day files are read from monthly packs (tools/build_mass_packs.py); values are unchanged. */
const PACKS=new Map();
async function properFile(f){const m=f.slice(0,7);if(!PACKS.has(m))PACKS.set(m,fetch("src/mass/propers/pack-"+m+".json").then(r=>r.json()));return (await PACKS.get(m)).files[f]}
// Exact selection; missing dates must not silently become a different Mass.
function civilDate(d=new Date()){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function selectMassEntry(index,date,fi,{requiemOnly=false}={}){
 const e=index.dates.find(x=>x.date===date);
 if(!e||e.status!=="READY"||requiemOnly&&!e.requiem)return null;
 const k=fi==null?e.defaultIndex:fi;
 return Number.isInteger(k)&&e.files[k]?{entry:e,index:k,file:e.files[k].file}:null;
}
async function loadDay(){
 INDEX=INDEX||await fetch("src/mass/propers/index.json").then(r=>r.json());
 const ds=INDEX.dates;P=null;DAY=null;VOT=null;S.unavailable=null;
 if(!S.date){
  if(Q.req==="1"){const today=civilDate(),r=ds.filter(d=>d.requiem&&d.status==="READY");S.date=(r.find(d=>d.date>=today)||r[r.length-1])?.date||today}
  else S.date=civilDate();
 }
 const choice=selectMassEntry(INDEX,S.date,S.fi,{requiemOnly:Q.req==="1"});
 if(!choice){S.unavailable="DATE_OR_FORMULARY_UNAVAILABLE";return null}
 const {entry:e,index:k,file}=choice;S.fi=k;
 try{P=await properFile(file)}catch(err){P=null}
 if(!P||P.date!==S.date){P=null;S.unavailable="PACK_UNAVAILABLE";return null}
 // A valid date alone does not establish the identity of a multi-formulary Mass.
 if(e.files.length>1&&P.formulary?.index!==k){P=null;S.unavailable="FORMULARY_IDENTITY_MISMATCH";return null}
 DAY=P;
 if(P.sourcePath==='Tempora/Quad6-4r'&&P.special?.schema==='AO_HT_MASS_REVIEW_V1'){
  if(S.form==='LOW'||S.votive){P=null;S.unavailable='HT_FORM_UNQUALIFIED';return null}
 }
 if(S.votive){const v=await votiveFor(S.votive);if(v&&v.ok){VOT=v;P={...v.data,rank:DAY.rank,commemorations:[],showGloria:v.gloria,showCredo:false,preface:null}}else{VOT=v;}}
 return e;
}
/* ---------- v1.2: votive Masses (IV class, RG 387–389) ----------
   Catalogue, paths and the seasonal path rule are the repo's (ARCH-RUBRICAL-2.1); texts are built by
   tools/build_votive_data.mjs through the same reader pipeline as the days. */
let DAY=null,VOT=null,VIDX=null;
let VPACK=null;const loadVPack=()=>VPACK||(VPACK=fetch("src/mass/votives/pack.json").then(r=>r.json()));
const loadVIdx=()=>VIDX?Promise.resolve(VIDX):loadVPack().then(j=>(VIDX=j.index));
function votiveSeason(){const d=S.date,md=d.slice(5),m=+d.slice(5,7),t=Date.parse(d+"T00:00:00Z"),off=Math.round((t-easterOf(+d.slice(0,4)))/864e5),sp=String(DAY?.sourcePath||"");
  if(/Tempora\/Adv/.test(sp))return "advent";if(off>=0&&off<=55)return "paschal";if(md>="12-25"||m===1||md<="02-02")return "christmas";
  if(/Tempora\/(Quad|Sept|Sexa|Quinq)/.test(sp)||(m>=2&&m<=4))return "lent";return "ordinary"}
function votiveCoverage(d){const ok=L=>Object.values(d.slots).every(x=>x.status[L]==="READY"||x.status[L]==="NOT_APPLICABLE");return {en:ok("en"),fr:ok("fr")}}
function votiveRule(id){const sat=new Date(S.date+"T12:00:00Z").getUTCDay()===6,cls4=DAY?.rank==="IV class";
  if(!cls4)return {ok:false,why:T(`A votive Mass IV class may be celebrated only on a IV-class day. Today is ${DAY?.rank||"unresolved"} (RG 387–389).`,`Une messe votive de IVe classe ne peut être célébrée qu’un jour de IVe classe. Aujourd’hui : ${(DAY?.rank||"non résolu").replace("class","classe")} (RG 387–389).`)};
  if(id==="saturday_bvm"&&!sat)return {ok:false,why:T("Saturday Mass of Our Lady requires Saturday.","La Messe de Notre-Dame du samedi requiert un samedi.")};
  return {ok:true,gloria:id==="angels"||(id==="saturday_bvm"&&sat)}}
async function votiveFor(id){const I=await loadVIdx();const v=I.votives.find(x=>x.id===id);if(!v)return null;
  const f=v.files[votiveSeason()]||v.files.ordinary||Object.values(v.files)[0];const data=(await loadVPack()).files[f];
  const cov=votiveCoverage(data),rule=votiveRule(id);
  return {id,v,data,cov,ok:rule.ok&&cov.en,why:rule.ok?(cov.en?null:T("The English text of this Mass is not in the sources yet.","Le texte anglais de cette messe n’est pas encore dans les sources.")):rule.why,gloria:!!rule.gloria}}

/* ---------- the sequence: ordinary + injected propers + requiem + gloria/credo ---------- */
function injectDayPropers(block){
  const s=P?.slots?.[block.slot];
  const lab=T(...SLOT_L[block.slot]);
  if(!s)return [{rub:T(`${lab}: not available for this day.`,`${lab} : indisponible pour ce jour.`),c:block.id+".NA",missing:true}];
  if(s.status.en==="NOT_APPLICABLE")return null;
  const st=s.status[S.lang]==="READY"?S.lang:(s.status.en==="READY"?"en":null);
  if(!st)return [{rub:T(`${lab}: the source does not give this text for this day yet.`,`${lab} : la source ne donne pas encore ce texte pour ce jour.`),c:block.id+".NA",missing:true}];
  const rows=(s.paras[S.form]||[]).map(p=>({c:p.id,la:p.la,v:p[st]||null,vLang:st,k:p.kind==="RESPONSE"?(S.form==="LOW"?"MINISTER_RESPONSE":"USER_RESPONSE"):(p.speaker==="PRIEST"?"PUBLIC_TEXT":"PUBLIC_TEXT"),proper:block.slot}));
  if(st!==S.lang)rows.unshift({note:T("","Pas de traduction française de cette pièce dans la source : l’anglais est donné."),c:block.id+".FB"});
  if(block.slot==="PREFACE"&&P.preface&&P.preface.status!=="MATCH"){
    const pr=P.preface;
    rows.unshift({note:pr.status==="SOURCE_CONFLICT"?T(`Rubric check: the 1960 rubrics (${pr.clause}) call for the Preface ${pr.expected==="TRINITATE"?"of the Holy Trinity":pr.expected}; the source returns ${pr.actual==="COMMUNIS"?"the Common Preface":pr.actual}. Shown as returned; follow your Ordo.`,
      `Contrôle des rubriques : les rubriques de 1960 (${pr.clause}) prévoient la préface ${pr.expected==="TRINITATE"?"de la Sainte Trinité":pr.expected} ; la source donne ${pr.actual==="COMMUNIS"?"la préface commune":pr.actual}. Affichée telle quelle ; suivez votre Ordo.`)
      :T("This Preface has not yet been checked against the 1960 rubrics.","Cette préface n’a pas encore été vérifiée au regard des rubriques de 1960."),c:"PREF.NOTE",warn:true});
  }
  return rows;
}
/* ---------- rites before and after Mass (repo payloads via tools/build_mass_extras.mjs) ---------- */
const isSunday=()=>new Date(S.date+"T12:00:00Z").getUTCDay()===0;
const aspEligible=()=>S.form==="SUNG"&&P&&!P.isRequiem&&isSunday();
const KIND={TEXT:"PUBLIC_TEXT",VERSICLE:"PUBLIC_TEXT",RESPONSE:"USER_RESPONSE"};
function aspergesSeq(){
  const ctx=X.asperges.seasonByIndexedSunday[S.date]||{paschaltide:false,omitGloriaPatri:false};
  const f=ctx.paschaltide?"PASCHAL":ctx.omitGloriaPatri?"PASSIONTIDE":"ORDINARY",B=X.asperges.built[f];
  return B.cards.map(c=>({b:{id:"X.ASP."+c.id,extra:"asp",part:"Asperges",section:"X.ASP",title:c.title,titleT:T(c.title,c.titleFr||c.title),latinTitle:/^(Asperges|Vidi)/.test(c.title),sung:c.id==="ASP-R02",posture:c.posture==="STAND"?"STAND":null},
    units:[...(c.guide?[{c:c.id+".G",rub:T(c.guide,c.guideFr||c.guide)}]:[]),...c.paragraphs.map(p=>p.kind==="RUBRIC"?{c:p.id,rub:T(p.english,p.french)}:
      {c:p.id,la:p.latin+(p.response&&p.kind==="TEXT"?"\n℟. "+p.response:""),v:(S.lang==="fr"?p.french:p.english)+(p.kind==="TEXT"&&p.response?"\n℟. "+(S.lang==="fr"?p.responseFrench:p.responseEnglish):""),vLang:S.lang,k:KIND[p.kind]||"PUBLIC_TEXT"})]}));
}
function leonineSeq(){
  const L=X.leonine;
  return [{b:{id:"X.LEO",extra:"leo",part:"After Low Mass",section:"X.LEO",title:"Leonine Prayers",titleT:T("Leonine Prayers","Prières léonines"),posture:"KNEEL"},
    units:[{c:"X.LEO.N",note:T("Said after Low Mass, kneeling, by priest and people. Optional; omitted where another rite follows.","Dites après la messe basse, à genoux, par le prêtre et les fidèles. Facultatives ; omises lorsqu’un autre rite suit.")},
      ...L.sections.flatMap((sec,i)=>[{c:"X.LEO."+i+".H",head:T(sec.label.en,sec.label.fr)},...sec.la.map((la,k)=>({c:"X.LEO."+i+"."+k,la,v:(S.lang==="fr"?sec.fr:sec.en)[k]??null,vLang:S.lang,k:"PUBLIC_TEXT"}))])]}];
}
const ABS_FR={"At the Bier or Catafalque":"Au catafalque","Kyrie · Pater noster · Versicles":"Kyrie · Pater noster · Versets"};
function absolutionSeq(){
  const V=X.absolution.variants[(S.body?"1":"0")+(S.proc?"1":"0")];
  return V.cards.map(c=>({b:{id:"X.ABS."+c.id,extra:"abs",part:"Absolution",section:"X.ABS",title:c.title,titleT:S.lang==="fr"&&ABS_FR[c.title]?ABS_FR[c.title]:c.title,latinTitle:!ABS_FR[c.title],sung:c.id==="ABS-R03"||c.id==="ABS-R05"},
    units:[{c:c.id+".G",rub:T(c.guide,c.guideFr||c.guide)},
      ...c.paragraphs.map(p=>p.kind==="RUBRIC"?{c:p.id,rub:T(p.english,p.french)}:
        {c:p.id,la:p.latin,v:null,laOnly:true,k:p.kind==="RESPONSE"?"USER_RESPONSE":(p.kind==="TEXT"&&p.latin.length>40&&!/^(Pater|In paradisum|Chorus)/.test(p.latin))?"PRIEST_PUBLIC":"PUBLIC_TEXT"})]}));
}
// Six source-owned post-Mass cards. Latin payload retained verbatim; no invented
// English/French text or universal congregation posture for the procession.
function holyThursdayPostSeq(post){
 const ids=["HT-TRN-010","HT-TRN-020","HT-TRN-030","HT-TRN-040","HT-STRIP-010","HT-POST-900"];
 if(post.cards.length!==6||post.cards.some((c,i)=>c.sourceRecordIds.length!==1||c.sourceRecordIds[0]!==ids[i]))throw Error("Holy Thursday post-Mass graph identity mismatch");
 const titles=[["Translation of the Blessed Sacrament","Translation du Saint-Sacrement"],["Follow to the altar of repose","Vers le reposoir"],["At the altar of repose","Au reposoir"],["After the reservation","Après la déposition"],["Stripping of the altars","Dépouillement des autels"],["Holy Thursday rites complete","Fin des rites du Jeudi saint"]];
 const guides=[
 T("Kneel as the Blessed Sacrament passes. Pange lingua accompanies the procession.","Agenouillez-vous au passage du Saint-Sacrement. Le Pange lingua accompagne la procession."),
 S.htJoining==="JOINING"?T("After the Blessed Sacrament has passed, stand and follow behind.","Après le passage du Saint-Sacrement, levez-vous et suivez la procession."):S.htJoining==="NOT_JOINING"?T("Remain in your place and follow the local posture.","Restez à votre place et suivez la posture locale."):T("Remain kneeling while the Blessed Sacrament passes. Follow only if joining the procession.","Restez à genoux pendant le passage du Saint-Sacrement. Ne suivez la procession que si vous y prenez part."),
 T("At the altar of repose, kneel during Tantum ergo and Genitori. If elsewhere, follow the local practice.","Au reposoir, agenouillez-vous pendant le Tantum ergo et le Genitori. Ailleurs, suivez l’usage local."),
 S.htJoining==="JOINING"?T("If you followed the procession, stand, make the appointed double-knee genuflection, and return.","Si vous avez suivi la procession, levez-vous, faites la double génuflexion prescrite et revenez."):T("No return movement is imposed on those who did not join. Follow the local posture.","Aucun déplacement de retour n’est imposé à ceux qui n’ont pas suivi la procession. Suivez la posture locale."),
 T("Observe and pray during the stripping of the altars. No universal posture is imposed by the retained source.","Priez pendant le dépouillement des autels. La source conservée ne prescrit pas de posture universelle."),
 T("The post-Mass ceremonies are complete. Private thanksgiving follows separately.","Les cérémonies après la messe sont terminées. L’action de grâces privée suit séparément.")];
 return post.cards.map((c,i)=>{
  const chant=i===0||i===2;
  const posture=i===0?"KNEEL":i===1?(S.htJoining==="JOINING"?"STAND":S.htJoining==="WAITING"?"KNEEL":null):i===2&&S.htJoining!=="NOT_JOINING"?"KNEEL":null;
  const units=[{c:c.id+".R",rub:guides[i]}];
  if(c.paragraphs.length)units.push({c:c.id+".LANG",note:post.translationStatus==="EDITORIAL_TRANSLATIONS_FROM_RETAINED_LATIN_NOT_INDEPENDENTLY_APPROVED"?T("Editorial translation of the retained Latin; independent textual approval pending.","Traduction éditoriale du latin conservé ; validation textuelle indépendante en attente."):T("Latin source text; vernacular translation not yet qualified.","Texte latin de la source ; traduction non encore validée.")});
  units.push(...c.paragraphs.map(p=>({c:p.id,la:p.latin,v:p[S.lang]||null,vLang:S.lang,k:chant?"SCHOLA_PUBLIC":"PUBLIC_TEXT",riteSpeaker:chant?"SCHOLA":null})));
  return {b:{id:"X.HT.POST."+c.id,extra:"ht-post",section:c.id,part:"Holy Thursday post-Mass rites",title:titles[i][0],titleT:T(...titles[i]),posture,postEvent:ids[i],actorScope:c.actorScope,rite:{title:titles[i],schola:chant}},units};
 });
}
function afterSeq(){
  return [{b:{id:"X.END",extra:"end",part:"After Mass",section:"X.END",title:"After Mass",titleT:T("After Mass","Après la messe")},units:[{c:"X.END.U",end:true}]}];
}
/* Proper Communicantes (1962 rubrics): Nativity, Christmas to 1 January; Epiphany, 6 January. The repository's resolver
   carries no Communicantes text (proper-contracts.js expects a canonPackage the DayResolver does not emit), so the
   reader says which form is due and shows the common text it has, never a composed substitute. */
/* v1.2 · proper Communicantes and Hanc igitur (RGMR 501: within the octaves of Christmas, Easter and Pentecost, also in Masses not of the octave).
   Texts: src/mass/canon-propers.data.js (Divinum Officium, Ordo/Prefationes.txt). */
function easterOf(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451);return Date.UTC(y,Math.floor((h+l-7*m+114)/31)-1,(h+l-7*m+114)%31+1)}
function canonWindow(){
  const d=S.date||"";if(!d)return null;const md=d.slice(5),t=Date.parse(d+"T00:00:00Z"),off=Math.round((t-easterOf(+d.slice(0,4)))/864e5);
  if(md>="12-25"||md==="01-01")return {k:"nat",hanc:false};
  if(md==="01-06")return {k:"epi",hanc:false};
  if(off>=-1&&off<=6)return {k:"pasc",hanc:true};
  if(off===39)return {k:"asc",hanc:false};
  if(off>=48&&off<=55)return {k:"pent",hanc:true};
  return null;
}
function properCommunicantes(){return null}
function lastGospelOmitted(){
  if(P?.sourcePath==="Sancti/12-25m3")return T("No Last Gospel at the third Mass of Christmas (RGMR 510 b).","Pas de dernier Évangile à la troisième messe de Noël (RGMR 510 b).");
  if(P?.isRequiem&&S.abs)return T("No Last Gospel: the Absolution follows this Mass of the dead (RGMR 510 e).","Pas de dernier Évangile : l’absoute suit cette messe des défunts (RGMR 510 e).");
  return null;
}
// The curated LIVE cards own individual cues, not entire source blocks.
function properChantTitle(path){return path==="Tempora/Quadp3-3"||path==="Tempora/Quad6-0r"||/^Tempora\/(?:Quadp[123]|Quad[1-6])-0$/.test(path||"")?["Tract","Trait"]:path==="Tempora/Pasc0-0"?["Alleluia · Sequence","Alléluia · Séquence"]:path==="Tempora/Pasc1-0"||/^Sancti\/12-25m[123]$/.test(path||"")?["Alleluia","Alléluia"]:null}
const liveOwners=new Map();for(const c of LIVE_CARDS)for(const id of c.blocks)liveOwners.set(id,(liveOwners.get(id)||0)+1);
function liveBlockForCard(card,x){
 if(card.n==null||!x||liveOwners.get(x.b.id)<=1||!liveOwners.has(x.b.id))return x;
 // Omission messages and generated explanatory units are assigned to the first owner only.
 const source=LIVE_CARDS[card.n],cues=new Set(source.p.map(p=>p.c));
 const owners=LIVE_CARDS.filter(c=>c.blocks.includes(x.b.id));
 const known=new Set(owners.flatMap(c=>c.p.map(p=>p.c)));
 return {...x,units:x.units.filter(u=>cues.has(u.c)||(!known.has(u.c)&&source===owners[0]))};
}
// RGMR 425–426 and Ritus servandus VII: seasonal Masses, not every Mass on a Passiontide date.
function passionSeason(path){return /^Tempora\/Quad(?:5-[0-6]|6-[0-3]|6-0r)$/.test(path||"")}
function effectiveIncense(){return S.form==="SUNG"&&(S.solemn||S.incense)}
function buildSeq(){
  const req=!!P?.isRequiem,omit=new Set(req?O.requiem.omit:[]);
  const ht=!req&&!VOT?.ok&&P?.sourcePath==="Tempora/Quad6-4r"&&P.special?.schema==="AO_HT_MASS_REVIEW_V1";
  const passion=!req&&!VOT?.ok&&(passionSeason(P?.sourcePath)||ht);
  if(passion)for(const n of [4,5,6,7,8,9,10,11,12,13,126,127])omit.add("AO.SM.C"+String(n).padStart(4,"0"));
  const ash=!req&&!VOT?.ok&&P?.sourcePath==="Tempora/Quadp3-3"&&P.special?.superPopulum?.length===4&&P.special?.tractLast;
  const includeAshes=!!ash&&S.ashesRite===true&&P.special.ashRite?.schema==="AO_ASH_RITE_REVIEW_V1";
  const afterAshes=!!ash&&(S.afterAshes===true||includeAshes);
  const palm=!req&&!VOT?.ok&&P?.sourcePath==="Tempora/Quad6-0r"&&P.special?.schema==="PALM_MASS_REVIEW_V1"&&P.special?.passion?.passage?.length===7;
  const includePalms=!!palm&&S.palmsRite===true&&P.special.palmRite?.schema==="AO_PALM_RITE_REVIEW_V1";
  const afterPalms=!!palm&&(S.afterPalms===true||includePalms);
  const shortPalm=!!palm&&!!P.special.shortGospel&&S.form==="LOW"&&!afterPalms&&S.shortPalm===true;
  if(afterAshes||afterPalms)for(let n=1;n<=39;n++)omit.add("AO.SM.C"+String(n).padStart(4,"0"));
  const out=[];
  for(const b of O.forms[S.form]){
    if(ht&&["AO.SM.B027","AO.SM.B069","AO.SM.B092","AO.SM.B093","AO.SM.B094","AO.SM.B095"].includes(b.id))continue;
    const omitted=(b.id==="AO.SM.B016"&&P&&!P.showGloria)||(b.id==="AO.SM.B027"&&P&&!P.showCredo);
    if(omitted&&!(S.mode==="missal"&&S.omit==="mark"&&!S.print))continue;
    if(palm&&!shortPalm&&["AO.SM.B024","AO.SM.B025"].includes(b.id))continue; // Passion has no Gospel greeting or Gloria tibi.
    if(afterPalms&&["AO.SM.B093","AO.SM.B094","AO.SM.B095"].includes(b.id))continue;
    if(b.id==="AO.SM.B096")continue; // optional sermon: shown as a rubric line in its place below
    if((b.id==="AO.SM.B013"&&(!effectiveIncense()||req))||(b.id==="AO.SM.B036"&&!effectiveIncense())||(req&&b.id==="AO.SM.B092"))continue;
    let units;
    if(b.slot)units=injectDayPropers(b);
    else units=b.u.filter(u=>!omit.has(u.c)&&(u.la||u.en)).map(u=>{
      let la=u.la,v=S.lang==="fr"?u.fr:u.en,vLang=S.lang;
      if(ht){const q=P.special.canon[u.c];if(q){la=q.lat;v=q[S.lang]}if(u.c==="AO.SM.C0224"){la="Agnus Dei, qui tollis peccáta mundi: miserére nobis.";v=T("Lamb of God, who takest away the sins of the world: have mercy on us.","Agneau de Dieu, qui enlevez les péchés du monde, ayez pitié de nous.")}if(u.c==="AO.SM.C0259"){la="℣. Benedicámus Dómino.";v=T("℣. Let us bless the Lord.","℣. Bénissons le Seigneur.")}}
      if(req&&O.requiem.agnus[u.c]){la=O.requiem.agnus[u.c].lat;v=O.requiem.agnus[u.c][S.lang]}
      if(req&&u.c==="AO.SM.C0124"){la="[ONLY THE CELEBRANT IS INCENSED AMONG THE PERSONS PRESENT]";v=T("[Only the celebrant is incensed among the persons present]","[Seul le célébrant est encensé parmi les personnes présentes]");}
      if(req&&O.requiem.dismissal[u.c]){la=O.requiem.dismissal[u.c].lat;v=O.requiem.dismissal[u.c][S.lang]}
      if(!la){return {c:u.c,rub:u.en,rubFb:S.lang==="fr"}}
      if(!v&&S.lang==="fr"&&u.en){v=u.en;vLang="en"}
      return {c:u.c,s:u.s,la,v,vLang,k:u.k}});
    if(palm){
      const row=(c,la,v,k="PUBLIC_TEXT")=>({c,la,v,vLang:S.lang,k});
      if(!shortPalm&&b.id==="AO.SM.B023"){
        // At a solemn celebration the appointed Passion ministers seek a blessing;
        // do not assume there are three readers merely from Mass form.
        units=units.filter(u=>u.c!=="AO.SM.C0081");
        if(S.form==="SUNG"&&S.passionMinisters===true){
          const m=P.special.munda,la=m.lat.split("\n"),v=m[S.lang].split("\n").filter(l=>l!=="Sacerdos respondet:");
          if(la.length!==4||v.length!==4)throw Error("Passion preparation source shape");
          units=[{c:"X.PALM.PREP.R",rub:T("The appointed Passion ministers kneel before the altar without incense or candles and request the blessing.","Les ministres désignés pour proclamer la Passion s’agenouillent devant l’autel, sans encens ni cierges, et demandent la bénédiction.")},...la.map((x,i)=>row("X.PALM.PREP."+i,x,v[i],"PRIEST_PRIVATE"))];
        }
      }
      if(b.id==="AO.SM.B020"){
        const e=P.special.epistle.first;units=[row("X.PALM.EP.FIRST",e.la,e[S.lang])];
      }
      if(shortPalm&&b.id==="AO.SM.B025"){
        const h=P.special.shortGospel.heading;
        units=[row("AO.SM.C0084",h.la,h[S.lang]),...units.filter(u=>u.c==="AO.SM.C0085")];
      }
      if(shortPalm&&b.id==="AO.SM.B026"){
        const g=P.special.shortGospel;
        units=[{c:"X.PALM.SHORT.R",rub:T("This alternate Gospel is permitted at a second or third Low Mass of the same celebrant, in place of repeating the Passion.","Cet Évangile est permis à la deuxième ou troisième messe basse du même célébrant, à la place de la répétition de la Passion.")},row("X.PALM.SHORT.FIRST",g.reference+"\n"+g.first.la,g.reference+"\n"+g.first[S.lang])];
      }
      if(!shortPalm&&b.id==="AO.SM.B026"){
        const h=P.special.passion.heading;
        units=[{c:"X.PALM.PASSION.R",rub:T("Stand. Put down the palms. No incense, candles, greeting or signing of the book. Source roles: J. Christ; C. narrator; S. other voices.","Debout. Déposez les rameaux. Ni encens, ni cierges, ni salutation, ni signe de croix sur le livre. Rôles de la source : J. Christ ; C. narrateur ; S. autres voix.")},row("X.PALM.PASSION.HEADING",h.la,h[S.lang])];
      }
      if(!afterPalms&&b.id==="AO.SM.B094"){
        const g=P.special.lastGospel;units=[row("AO.SM.C0269",g.la.heading,g[S.lang].heading),row("AO.SM.C0270",g.la.response,g[S.lang].response,S.form==="LOW"?"MINISTER_RESPONSE":"USER_RESPONSE")];
      }
      if(!afterPalms&&b.id==="AO.SM.B095"){
        const g=P.special.lastGospel;units=[row("X.PALM.LAST",g.la.reference+"\n"+g.la.text,g[S.lang].reference+"\n"+g[S.lang].text),...units.filter(u=>u.c==="AO.SM.C0275")];
      }
    }
    if(!units||!units.length)continue;
    // A resolved seasonal Introit normally already omits the doxology.
    // Only remove an explicitly complete, standalone doxology line from a legacy pack.
    if(passion&&b.slot==="INTROIT")units=units.map(u=>{
      if(!u.la||!u.v)return u;
      const normalize=x=>x.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
      const omitLine=(x,lang)=>x.split("\n").filter(line=>{
        const n=normalize(line.trim());
        const start=lang==="la"?/^gloria patri,/:lang==="fr"?/^gloire au pere,/:/^glory be to the father,/;
        return !(start.test(n)&&/(?:amen|ainsi soit-il)\.?$/.test(n));
      }).join("\n");
      return {...u,la:omitLine(u.la,"la"),v:omitLine(u.v,u.vLang||S.lang)};
    });
    const cw=!req&&!ht&&canonWindow();
    if(cw&&b.id==="AO.SM.B049"){const pc=CP.communicantes[cw.k];const at=units.findIndex(u=>u.c==="AO.SM.C0157");
      if(at>=0&&pc){units=units.filter(u=>u.c!=="AO.SM.C0157"&&u.c!=="AO.SM.C0158");units.splice(at,0,{c:"AO.SM.B049.N",rub:T("Proper Communicantes of the day (RGMR 501).","Communicantes propre du jour (RGMR 501).")},{c:"AO.SM.C0157.PROPER",k:"PRIEST_PRIVATE",la:pc.la,v:S.lang==="fr"?pc.fr:pc.en,vLang:S.lang,proper:true})}}
    if(cw&&cw.hanc&&b.id==="AO.SM.B050"){const H=CP.hancIgitur;units=units.map(u=>u.c!=="AO.SM.C0161"?u:{...u,proper:true,
      la:u.la.replace("famíliæ tuæ, ","famíliæ tuæ, "+H.la+" "),
      v:S.lang==="fr"?(u.v||"").replace("de votre famille entière, ","de votre famille entière, "+H.fr+" "):(u.v||"").replace("Thy whole household.","Thy whole household, "+H.en+".")});
      units.push({c:"AO.SM.B050.N",rub:T("Proper Hanc igitur of the Easter and Pentecost weeks (RGMR 501).","Hanc igitur propre des semaines de Pâques et de la Pentecôte (RGMR 501).")})}
    if((b.id==="AO.SM.B093"||b.id==="AO.SM.B094"||b.id==="AO.SM.B095")&&lastGospelOmitted()){if(b.id==="AO.SM.B093")out.push({b:{...b,title:T("Last Gospel","Dernier Évangile")},units:[{c:"AO.SM.B093.OMIT",rub:lastGospelOmitted()}]});continue}
    const shown=ht&&b.id==="AO.SM.B090"?{...b,title:"Benedicamus Domino"}:palm&&!shortPalm&&b.id==="AO.SM.B026"?{...b,title:T("Passion","Passion")}:palm&&b.id==="AO.SM.B094"?{...b,title:"Sequentia sancti Evangelii secundum Matthaeum"}:palm&&b.id==="AO.SM.B095"?{...b,title:"Cum appropinquasset · "+T("Last Gospel","Dernier Évangile")}:b;
    out.push(omitted?{b:shown,units,omitted:true}:{b:shown,units});
    if(b.id==="AO.SM.B027"||(b.id==="AO.SM.B026"&&P&&!P.showCredo)){/* sermon place */}
  }
  // The pre-Gospel sequence precedes the ordinary greeting, not the Epistle alone.
  const ember=EMBER_ADVENT.days[P?.sourcePath]&&!VOT?.ok?buildAdventEmber({sourcePath:P.sourcePath,collectUnits:out.find(x=>x.b.id==="AO.SM.B019")?.units,form:S.form,lang:S.lang,short:S.emberShort,solemn:S.solemn&&S.form==="SUNG"}):null;
  if(ember){const collect=out.find(x=>x.b.id==="AO.SM.B019");collect.units=ember.finalUnits;collect.b={...collect.b,title:ember.finalTitle};const at=out.findIndex(x=>x.b.id==="AO.SM.B017");if(at<0)throw Error("Ember greeting anchor missing");out.splice(at,0,...ember.prefix);}
  // Ash Wednesday Mass handoff, separate from the optional preceding rite.
  // RGMR 424b, 506, 517–521. Keep altar kiss and applicable incensation.
  const ashBlocks=[];
  if(ash){
    const insert=(id,before,title,part,posture,units,latinTitle=false)=>{
      const at=out.findIndex(x=>x.b.id===before);
      if(at<0)throw Error("Ash Wednesday anchor missing: "+before);
      const entry={b:{id,extra:"ash",section:id,part,title:title[0],titleT:T(...title),posture,latinTitle},units};
      out.splice(at,0,entry);ashBlocks.push(entry);
    };
    if(afterAshes)insert("X.ASH.ENTRY",effectiveIncense()?"AO.SM.B013":"AO.SM.B014",["Mass after the ashes","Messe après les cendres"],"Ascent and Altar Preparation",null,
      [{c:"X.ASH.ENTRY.R",rub:T("The celebrant ascends and kisses the altar. The prayers at its foot, Aufer a nobis and Oramus te are omitted (RGMR 424b).","Le célébrant monte à l’autel et le baise. Les prières au bas de l’autel, Aufer a nobis et Oramus te sont omises (RGMR 424b).")}]);
    const v=P.special.tractLast;
    insert("X.ASH.TRACT","AO.SM.B023",["Tract · Adjuva nos","Trait · Adjuva nos"],"Epistle and Chants before the Gospel","KNEEL",
      [{c:"X.ASH.TRACT.R",rub:S.form==="SUNG"?T("At the following verse, the celebrant and ministers genuflect as it is sung; kneel according to the ceremonial and local practice.","Au verset suivant, le célébrant et les ministres font la génuflexion pendant le chant ; agenouillez-vous selon le cérémonial et l’usage local."):T("The celebrant genuflects at the following verse.","Le célébrant fait la génuflexion au verset suivant.")},{c:"X.ASH.TRACT.V",la:v.la,v:v[S.lang],vLang:S.lang,k:"PUBLIC_TEXT",proper:"ALLELUIA_TRACT_SEQUENCE"}]);
    const units=P.special.superPopulum.flatMap(u=>{
      const speaker=u.speakerByForm?(S.form==="SUNG"&&S.solemn?"DEACON":"PRIEST"):u.speaker;
      const row={c:u.id,la:u.la,v:u[S.lang],vLang:S.lang,speaker,k:u.kind==="RESPONSE"?(S.form==="LOW"?"MINISTER_RESPONSE":"USER_RESPONSE"):speaker==="PRIEST"?"PRIEST_PUBLIC":"PUBLIC_TEXT",proper:"SUPER_POPULUM"};
      return u.kind==="INVITATION"?[row,{c:u.id+".R",rub:T("Bow your head.","Inclinez la tête.")}]:[row];
    });
    insert("X.ASH.SUP","AO.SM.B089",["Oratio super populum","Prière sur le peuple"],"Postcommunion","KNEEL",units,true);
  }
  if(palm){
    const add=(id,before,title,part,posture,units)=>{
      const at=out.findIndex(x=>x.b.id===before);if(at<0)throw Error("Palm Sunday anchor missing "+before);
      const entry={b:{id,extra:"palm",section:id,part,title:title[0],titleT:T(...title),posture},units};
      out.splice(at,0,entry);ashBlocks.push(entry);
    };
    if(afterPalms)add("X.PALM.ENTRY",effectiveIncense()?"AO.SM.B013":"AO.SM.B014",["Mass after the procession","Messe après la procession"],"Ascent and Altar Preparation",null,[{c:"X.PALM.ENTRY.R",rub:T("The red vestments of the preceding rite are replaced by violet for Mass. The celebrant ascends and kisses the altar; the introductory prayers are omitted (RGMR 424c).","Les ornements rouges du rite précédent sont remplacés par les ornements violets de la Messe. Le célébrant monte à l’autel et le baise ; les prières initiales sont omises (RGMR 424c).")}]);
    const e=P.special.epistle.last,resp=P.slots.EPISTLE_OR_LESSON.paras[S.form].find(p=>p.id==="AO.SM.C0076");
    add("X.PALM.EP.TAIL","AO.SM.B021",["Epistle · At the name of Jesus","Épître · Au nom de Jésus"],"Epistle and Chants before the Gospel","KNEEL",[{c:"X.PALM.EP.R",rub:T("Genuflect at the name of Jesus.","Faites la génuflexion au nom de Jésus.")},{c:"X.PALM.EP.V",la:e.la,v:e[S.lang],vLang:S.lang,k:"PUBLIC_TEXT"},{c:resp.id,la:resp.la,v:resp[S.lang],vLang:S.lang,k:S.form==="LOW"?"MINISTER_RESPONSE":"USER_RESPONSE"}]);
    if(shortPalm){
      add("X.PALM.SHORT.DEATH","AO.SM.B027",["The death of Christ · Pause","La mort du Christ · Silence"],"Gospel Preparation and Proclamation","KNEEL",[{c:"X.PALM.SHORT.DEATH.R",rub:T("Kneel and pause in silence.","Agenouillez-vous et recueillez-vous en silence.")}]);
      const g=P.special.shortGospel.last;
      const tail={c:"X.PALM.SHORT.LAST",la:g.la,v:g[S.lang],vLang:S.lang,k:"PUBLIC_TEXT",proper:"GOSPEL"};
      const reply={c:"AO.SM.C0087",la:"℟. Laus tibi, Christe.",v:T("℟. Praise be to Thee, O Christ.","℟. Louange à vous, ô Christ."),vLang:S.lang,k:"MINISTER_RESPONSE"};
      const kiss={c:"AO.SM.C0088",la:"Per evangélica dicta deleántur nostra delícta.",v:T("By the words of the Gospel may our sins be blotted out.","Que par les paroles évangéliques nos péchés soient effacés."),vLang:S.lang,k:"PRIEST_PRIVATE"};
      add("X.PALM.SHORT.TAIL","AO.SM.B027",["Gospel · After the death of Christ","Évangile · Après la mort du Christ"],"Gospel Preparation and Proclamation","STAND",[tail,reply,kiss]);
    }else for(const [i,q] of P.special.passion.passage.entries()){
      if(i===P.special.passion.deathAfterIndex+1)add("X.PALM.DEATH","AO.SM.B027",["The death of Christ · Pause","La mort du Christ · Silence"],"Gospel Preparation and Proclamation","KNEEL",[{c:"X.PALM.DEATH.R",rub:T("Kneel and pause in silence.","Agenouillez-vous et recueillez-vous en silence.")}]);
      add(q.id,"AO.SM.B027",q.title,"Gospel Preparation and Proclamation","STAND",[{c:q.id+".REF",head:q.ref},...(q.roleRows?.length?q.roleRows.map(u=>({c:u.id,la:u.la,v:u[S.lang],vLang:S.lang,k:"PUBLIC_TEXT",proper:"GOSPEL",passionRole:u.role})):[{c:q.id+".TEXT",la:q.la,v:q[S.lang],vLang:S.lang,k:"PUBLIC_TEXT",proper:"GOSPEL"}])]);
    }
  }
  // the optional sermon, in its source position (after the Gospel / Credo)
  const sermon=O.forms[S.form].find(b=>b.id==="AO.SM.B096");
  if(sermon){const at=out.findIndex(x=>x.b.id===(shortPalm?"X.PALM.SHORT.TAIL":palm?"X.PALM.PASSION.6":"AO.SM.B026"));if(at>=0)out.splice(at+1,0,{b:sermon,units:[{c:"AO.SM.B096.SYN",rub:T("Sermon (optional).","Sermon (facultatif).")}]})}
  // Optional washing of feet: the six existing source events, not an invented second rite graph.
  if(ht&&S.mandatum&&S.form==="SUNG"&&P.special.mandatum?.schema==="AO_HT_MANDATUM_REVIEW_V1"){
    const m=P.special.mandatum;
    const titles=[["Washing of Feet · Opening","Lavement des pieds · Ouverture"],["Participant prepares","Préparation du participant"],["Washing and drying","Lavement et essuyage"],["Participant resumes shoes","Le participant se rechausse"],["Concluding prayers","Prières finales"],["Return to Mass","Reprise de la Messe"]];
    const observer=T("Observe and pray; follow the local posture. These actions are only for the selected participants.","Priez et suivez la posture locale. Ces gestes concernent uniquement les participants désignés.");
    const personal=[null,T("If you are the selected participant: remove the right shoe and sock.","Si vous êtes le participant désigné : retirez la chaussure et la chaussette droites."),T("If you are the selected participant: the right foot is washed and dried.","Si vous êtes le participant désigné : le pied droit est lavé et essuyé."),T("If you are the selected participant: replace the sock and shoe.","Si vous êtes le participant désigné : remettez la chaussette et la chaussure."),null,null];
    const at=out.findIndex(x=>x.b.id==="AO.SM.B028");if(at<0)throw Error("Mandatum Offertory handoff missing");
    if(m.events.length!==6||m.returnTarget!=="MC-0026"||m.texts.length!==5)throw Error("Mandatum source shape");
    const cards=m.events.map((e,i)=>{
      if(e.id!=="SP-HT-MAND-"+String((i+1)*10).padStart(3,"0"))throw Error("Mandatum source order");
      const participant=e.actor_scope==="MANDATUM_PARTICIPANT"&&S.mandatumParticipant;
      const notice=i===0?T("Optional ceremony after the sermon. Selected source chants only, not the complete 1962 chant sequence.","Rite facultatif après le sermon. Chants sélectionnés de la source, et non l’intégralité des chants de 1962."):i===4?T("Follow the concluding prayers and local posture.","Suivez les prières finales et la posture locale."):i===5?T("The Mass resumes at the Offertory.","La messe reprend à l’Offertoire."):participant?personal[i]:observer;
      const texts=i===0?m.texts.slice(0,4):i===4?m.texts.slice(4):[];
      const units=[{c:e.id+".R",rub:notice},...texts.map(t=>({c:"AO.HT.MANDATUM."+t.id,la:t.lat,v:t[S.lang],vLang:S.lang,k:t.id==="05"?"PRIEST_PUBLIC":"SCHOLA_PUBLIC",speaker:t.id==="05"?"PRIEST":"SCHOLA",riteSpeaker:t.id==="05"?"PRIEST":"SCHOLA"}))];
      return {b:{id:"X.HT.MAND."+e.id,extra:"ht-mandatum",section:e.id,part:"Mandatum",title:titles[i][0],titleT:T(...titles[i]),posture:participant?"SIT":null,mandatumEvent:e.id,actorScope:e.actor_scope,personalAction:participant?e.action_state:null,rite:{optional:true,schola:i===0,title:titles[i]}},units};
    });
    out.splice(at,0,...cards);ashBlocks.push(...cards);
  }
  // A preceding rite is an explicit user choice, not inferred from the date.
  const ritePayload=includeAshes?P.special.ashRite:includePalms?P.special.palmRite:null;
  const pre=ritePayload?ritePayload.cards.filter(c=>!(c.solemnOnly&&!(S.form==="SUNG"&&S.solemn))&&!(c.nonSolemnOnly&&S.form==="SUNG"&&S.solemn)).map(c=>{
    const solemn=S.form==="SUNG"&&S.solemn;
    const units=c.units.map(u=>{
      if(u.kind==="RUBRIC")return {c:u.id,rub:u[S.lang]};
      if(u.kind==="HEADING")return {c:u.id,head:u.la};
      const speaker=u.speaker==="RITE_CHANT"?(S.form==="LOW"?"PRIEST":"SCHOLA"):["GOSPEL_MINISTER","PROCESSION_MINISTER"].includes(u.speaker)?(solemn?"DEACON":"PRIEST"):u.speaker;
      const k=u.kind==="PRIVATE"?"PRIEST_PRIVATE":u.kind==="RESPONSE"||u.kind==="REFRAIN"&&speaker==="ALL"?"USER_RESPONSE":speaker==="SCHOLA"?"SCHOLA_PUBLIC":speaker==="PRIEST"?"PRIEST_PUBLIC":"PUBLIC_TEXT";
      return {c:u.id,la:u.la,v:u[S.lang],vLang:S.lang,k,speaker,riteSpeaker:speaker};
    });
    return {b:{id:c.id,extra:includeAshes?"ash-rite":"palm-rite",section:c.id,part:includeAshes?T("Ash Wednesday rites","Rites du mercredi des Cendres"):"Palm Sunday rites",title:c.title[0],titleT:T(...c.title),posture:c.posture,rite:includeAshes&&S.form==="LOW"?{...c,schola:false}:c},units};
  }):!afterPalms&&!afterAshes&&aspEligible()&&S.asp?aspergesSeq():[];
  const htPost=ht&&S.form==="SUNG"&&P.special.post?.schema==="AO_HT_POST_REVIEW_V1"?holyThursdayPostSeq(P.special.post):[];
  const post=[...htPost,...(S.form==="LOW"&&P&&!P.isRequiem&&!ht&&S.leo?leonineSeq():[]),...(P?.isRequiem&&S.abs?absolutionSeq():[]),...afterSeq()];
  out.unshift(...pre);out.push(...post);
  SEQ=out;
  // cards
  if(S.form==="SUNG"){
    const at=new Map(out.map((x,i)=>[x.b.id,i]));
    CARDS=LIVE_CARDS.map((c,n)=>({n,title:S.lang==="fr"?CARD_TITLES_FR[n]:c.title,part:c.part,items:c.blocks.map(id=>at.get(id)).filter(i=>i!=null)})).filter(c=>c.items.length);
    const xc=(i0,arr)=>arr.map((x,k)=>({extra:x.b.extra,title:x.b.titleT,part:x.b.part,posture:x.b.posture,items:[i0+k]}));
    CARDS=[...xc(0,pre),...CARDS,...xc(out.length-post.length,post)];
    if(ember){const greeting=at.get("AO.SM.B017"),idx=CARDS.findIndex(c=>c.items.includes(greeting));if(idx<0)throw Error("Ember LIVE greeting anchor missing");const first=CARDS[idx],split=first.items.findIndex(i=>i>=greeting),insert=xc(greeting-ember.prefix.length,ember.prefix);if(split>0){const left={...first,items:first.items.slice(0,split)},right={...first,items:first.items.slice(split)};CARDS.splice(idx,1,left,...insert,right);}else CARDS.splice(idx,0,...insert);}

    // The curated Sermon / Homily card already owns B096.
    const sermonIdx=at.get("AO.SM.B096");
    if(sermonIdx!=null&&!CARDS.some(c=>c.items.includes(sermonIdx))){
      const k=CARDS.findIndex(c=>c.items.includes(sermonIdx-1));
      if(k>=0)CARDS[k].items.push(sermonIdx);
    }
    // Custom seasonal blocks receive one ordered LIVE card each.
    for(const x of ashBlocks){
      const i=at.get(x.b.id),k=CARDS.findIndex(c=>c.items.some(j=>j>i));
      if(k<0)CARDS.push(...xc(i,[x]));
      else {const c=CARDS[k],split=c.items.findIndex(j=>j>i);
        if(split>0)CARDS.splice(k,1,{...c,items:c.items.slice(0,split)},...xc(i,[x]),{...c,items:c.items.slice(split)});
        else CARDS.splice(k,0,...xc(i,[x]));
      }
    }
    if(palm){
      const g=at.get("AO.SM.B026");for(const c of CARDS){if(c.items.includes(g))c.title=T("Passion of Our Lord","Passion de Notre-Seigneur");if(c.items.some(i=>out[i].b.id==="AO.SM.B095"))c.title=T("Last Gospel · Matthew","Dernier Évangile · Matthieu");}
      // The optional sermon belongs after the last Passion section, never inside an earlier scene.
      const si=at.get("AO.SM.B096"),tail=at.get("X.PALM.PASSION.6");
      for(const c of CARDS)c.items=c.items.filter(i=>i!==si);
      const owner=CARDS.find(c=>c.items.includes(tail));if(owner&&si!=null)owner.items.push(si);
    }
    // Remove empty slices (e.g. second half of an omitted Last Gospel), without mutating Missal blocks.
    CARDS=CARDS.map(c=>({...c,items:c.items.filter(i=>liveBlockForCard(c,out[i])?.units.length)})).filter(c=>c.items.length);
    const chantTitle=properChantTitle(P?.sourcePath);if(chantTitle){for(const c of CARDS)if(c.items.some(i=>out[i].b.slot==="ALLELUIA_TRACT_SEQUENCE"))c.title=(c.items.some(i=>out[i].b.slot==="GRADUAL")?T("Gradual · ","Graduel · "):"")+T(...chantTitle)}
    if(passion||req){for(const c of CARDS){if(c.items.some(i=>out[i].b.id==="AO.SM.B001"))c.title=T("At the Foot of the Altar","Au pied de l’autel");}}
    if(ht){const k=at.get("AO.SM.B090"),c=CARDS.find(c=>c.items.includes(k));if(c)c.title="Benedicamus Domino"}
    if(P?.isRequiem){const k=at.get("AO.SM.B090");const c=CARDS.find(c=>c.items.includes(k));if(c&&/Ite/.test(c.title))c.title=c.title.replace(/Ite,? missa est/,"Requiescant in pace")}
  }else{
    CARDS=[];let cur=null;
    out.forEach((x,i)=>{if(!cur||cur.extra||cur.section!==x.b.section||x.b.extra){cur={section:x.b.section,part:x.b.part,title:x.b.titleT||(x.b.slot?T(...SLOT_L[x.b.slot]):x.b.title),extra:x.b.extra,posture:x.b.posture,items:[]};CARDS.push(cur)}cur.items.push(i)});
  }
  if(S.i>=CARDS.length)S.i=CARDS.length-1;
}

function normalizeReaderMode(mode){return ["simple","live","missal"].includes(mode)?mode:"live"}
function switchReaderMode(mode,anchor){S.mode=normalizeReaderMode(mode);buildSeq();S.i=findFormAnchor(anchor);S.sch=null;S.pin=false;return anchor;}
 // Dedicated Schola is a focus view of this reader, never a second Mass engine.
 let scholaReturn=null;
 function enterScholaFocus(){
  if(!P||S.print||S.form!=="SUNG"||S.scholaFocus)return;
  const anchor=currentReaderAnchor();
  scholaReturn={mode:S.mode,dock:S.dock,dockCol:S.dockCol,dockH:S.dockH};
  if(S.mode!=="live")switchReaderMode("live",anchor);
  if(!S.dock){S.sch=S.i;S.pin=false}
  S.scholaFocus=true;S.dock=true;S.dockCol=false;S.dockH=Math.round(root.clientHeight*.56);
  window.AO&&AO.inner&&AO.inner(true);render(anchor);
 }
 function exitScholaFocus(){
  if(!S.scholaFocus||!scholaReturn)return;
  const anchor=currentReaderAnchor(),saved=scholaReturn;scholaReturn=null;S.scholaFocus=false;
  S.dock=saved.dock;S.dockCol=saved.dockCol;S.dockH=saved.dockH;
  if(S.mode!==saved.mode)switchReaderMode(saved.mode,anchor);
  window.AO&&AO.inner&&AO.inner(false);render(anchor);
 }
// Preserve the current source cue on a form switch; if its exact cue is absent,
// use the closest surviving ordinary block rather than returning to Mass entrance.
function readerCardKey(c){return c.items.map(i=>{const b=liveBlockForCard(c,SEQ[i]);return b.b.id+":"+b.units.map(u=>u.c||u.id||"").join(",")}).join("|")}
function captureFormAnchor(){
 const c=CARDS[S.i];if(!c)return null;
 const old=S.formAnchor;if(old&&old.form===S.form&&old.card===S.i)return old.anchor;
 const blocks=c.items.map(i=>liveBlockForCard(c,SEQ[i]));
 const owner=blocks.find(b=>b.units.some(u=>u.c&&(u.la||u.v)))||blocks.find(b=>b.units.some(u=>u.c))||blocks[0];
 const unit=owner?.units.find(u=>u.c&&(u.la||u.v))||owner?.units.find(u=>u.c);
 return {cue:unit?.c||null,block:owner?.b.id||null,cardKey:readerCardKey(c),form:S.form};
}
function findFormAnchor(a){
 if(!a)return 0;
 let i=a.form===S.form&&a.cardKey?CARDS.findIndex(c=>readerCardKey(c)===a.cardKey):-1;
 if(i<0&&a.cue)i=CARDS.findIndex(c=>c.items.some(j=>!SEQ[j].omitted&&liveBlockForCard(c,SEQ[j]).units.some(u=>u.c===a.cue)));
 if(i<0)i=CARDS.findIndex(c=>c.items.some(j=>!SEQ[j].omitted&&SEQ[j].b.id===a.block));
 if(i<0&&/^AO\.SM\.B\d+$/.test(a.block||"")){const num=+a.block.slice(-3);i=CARDS.findIndex(c=>c.items.some(j=>!SEQ[j].omitted&&/^AO\.SM\.B\d+$/.test(SEQ[j].b.id)&&+SEQ[j].b.id.slice(-3)>=num));}
 i=Math.max(0,i);S.formAnchor={anchor:a,form:S.form,card:i};return i;
}
/* ---------- postures and gestures (cue-anchored, from the repo) ---------- */
function postureApplies(p){
  const c=p.cond||"";
  if(/^NEVER_/.test(c))return false;
  if(/INCENSE/.test(c)&&!effectiveIncense())return false;
  if(/PEOPLE_INCENSED/.test(c)&&P?.isRequiem)return false;
  if(/BLESSING/.test(c)&&P?.isRequiem)return false;
  if(/LAST_GOSPEL_PRESENT/.test(c)&&lastGospelOmitted())return false;
  if(/CREDO_APPOINTED/.test(c)&&P&&!P.showCredo)return false;
  if(/GLORIA_APPOINTED/.test(c)&&P&&!P.showGloria)return false;
  if(/SERMON_INCLUDED/.test(c))return false;
  return true;
}
const local=p=>/LOCAL_PROFILE|SEDILIA/.test(p.cond||"");
function postureMap(){
  const m=new Map();
  for(const p of O.postures[S.form].filter(postureApplies).sort((a,b)=>a.sort-b.sort)){
    const key=p.cue||("AO.SM.B"+String(Math.floor(p.sort)).padStart(3,"0"));
    (m.get(key)||m.set(key,[]).get(key)).push(p);
  }
  return m;
}
// Presentation-only corrections to retained gesture records; leave historical source data intact.
function worshipGestures(form,req){
 const out=[];const elevations=new Set(["AO.SM.C0173","AO.SM.C0174","AO.SM.C0179","AO.SM.C0181"]);
 for(const g of O.gestures[form]){
  if(elevations.has(g.cue))continue;
  if(req&&O.requiem.noBreastStrike.includes(g.cue)&&g.type==="BREAST_STRIKE")continue;
  if(req&&g.cue==="AO.SM.C0265")continue;
  if(g.cue==="AO.SM.C0096"&&form==="SUNG"){out.push({...g,label:T("Follow the appointed kneeling or genuflection at the Incarnation.","Suivez la génuflexion ou l’agenouillement prescrit à l’Incarnation."),trigger:"Et incarnatus est"});continue}
  if(g.cue==="AO.SM.C0246"){out.push({...g,trigger:"Iesu"});continue}
  out.push(g);
 }
 for(const [cue,host] of [["AO.SM.C0174",true],["AO.SM.C0181",false]]){
  const donor=O.gestures.LOW.find(g=>g.cue===cue);
  out.push({...donor,cue,type:null,label:host?T("Remain kneeling; bow reverently, then look up at the Sacred Host.","Restez à genoux ; inclinez-vous avec révérence, puis regardez la sainte Hostie."):T("Remain kneeling; bow reverently, then look up at the Chalice.","Restez à genoux ; inclinez-vous avec révérence, puis regardez le Calice."),trigger:host?T("At the elevation of the Host","À l’élévation de l’Hostie"):T("At the elevation of the Chalice","À l’élévation du Calice"),triggerIsRubric:true});
 }
 return out;
}
const gestMap=()=>{const m=new Map();for(const g of worshipGestures(S.form,!!P?.isRequiem)){(m.get(g.cue)||m.set(g.cue,[]).get(g.cue)).push(g)}return m};
function postureAtCard(n){
  // Posture events carry their own source order on the block scale (e.g. 1.1 = within block 1).
  // The posture in effect as a card begins is the latest applicable event up to its first block.
  if(CARDS[n].extra)return CARDS[n].posture?{posture:CARDS[n].posture,cond:"",note:""}:null;
  const first=CARDS[n].items.map(i=>SEQ[i].b.id).find(id=>id!=="AO.SM.B096"&&!id.startsWith("X."));
  if(!first)return null;
  const at=parseInt(first.slice(-3),10)+0.3;
  let cur=null;
  for(const p of O.postures[S.form].filter(postureApplies).sort((a,b)=>a.sort-b.sort))if(!local(p)&&p.sort<=at)cur=p;
  return cur;
}
const postureChip=(p,{inline=false}={})=>{const l=POSTURE[p.posture];const ic=O.postureIcons[p.posture];
  return `<span class="mr-pos${local(p)?" loc":""}${inline?" il":""}" title="${esc(p.note||"")}">${ic?`<img src="${esc(ic)}" alt="" width="22" height="22">`:""}<b>${esc(l?T(...l):p.posture)}</b>${local(p)?`<small>${T("local custom","coutume locale")}</small>`:""}</span>`};
const gestureChip=g=>{const l=g.type&&GTYPE[g.type]?T(...GTYPE[g.type]):g.label;
  return `<div class="mr-g">${g.icon?`<img src="${esc(g.icon.src)}" alt="" width="24" height="24">`:`<i aria-hidden="true">✠</i>`}<span>${esc(l)}${g.trigger?` <em${g.triggerIsRubric?"":' lang="la"'}>· ${esc(g.trigger)}</em>`:""}</span></div>`};

/* ---------- Schola: the chosen Kyriale setting and its notation status (repo) ---------- */
const ORD_BLOCK={"AO.SM.B015":"KYRIE","AO.SM.B016":"GLORIA","AO.SM.B027":"CREDO","AO.SM.B046":"SANCTUS_BENEDICTUS","AO.SM.B068":"AGNUS_DEI"};
const MVL={KYRIE:"Kyrie",GLORIA:"Gloria",CREDO:"Credo",SANCTUS_BENEDICTUS:"Sanctus",AGNUS_DEI:"Agnus Dei"};
function chantChip(blockId){
  if(S.form!=="SUNG")return "";
  if(P?.sourcePath==="Tempora/Quad6-4r"&&["AO.SM.B068","AO.SM.B090"].includes(blockId))return `<div class="mr-chant"><span>${T("Holy Thursday · text only","Jeudi saint · texte seul")}</span></div>`;
  if(blockId==="AO.SM.B090"&&!P?.isRequiem&&S.sel.KYRIE==="MASS_08"){const a=KY.approved[0];
    return `<div class="mr-chant ok"><span><b>Ite, missa est · VIII</b><small>${T("Approved notation","Notation approuvée")}</small></span><button data-a="nota" data-v="approved">${T("Notation","Notation")}</button></div>`}
  const mv=ORD_BLOCK[blockId];if(!mv)return "";
  if(P?.isRequiem)return `<div class="mr-chant"><span><b>${MVL[mv]} · Missa pro defunctis</b><small>${T("Text only · no notation in the repo","Texte seul · pas de notation dans le dépôt")}</small></span></div>`;
  const id=S.sel[mv];
  if(!id)return `<div class="mr-chant"><span><b>${MVL[mv]}</b><small>${T("Setting not chosen · choose it on the Mass door","Mise en musique non choisie · à choisir sur la porte de la messe")}</small></span></div>`;
  const m=mv==="CREDO"?KY.credos.find(c=>c.id===id):KY.masses.find(x=>x.id===id);const r=KY.research[mv+":"+id];
  return `<div class="mr-chant${r?" rs":""}"><span><b>${MVL[mv]} · ${esc(m?(mv==="CREDO"?m.title:("Mass "+m.roman)):id)}</b><small>${r?T("Research transcription · not approved","Transcription de recherche · non approuvée"):T("Text only · notation not encoded","Texte seul · notation non encodée")}</small></span>${r?`<button data-a="nota" data-v="${esc(mv+":"+id)}">${T("Notation","Notation")}</button>`:""}</div>`;
}
/* Proper chant: research notation for the day (tools/build_proper_scores.mjs) + registerProperScores() for more. */
let PS=null;const PS_EXTRA={};
const loadPS=()=>PS?Promise.resolve(PS):fetch("src/mass/proper-scores.json").then(r=>r.json()).then(j=>(PS=j)).catch(()=>(PS={days:{},label:{en:"",fr:""}}));
window.AO_MASS=Object.assign(window.AO_MASS||{},{registerProperScores(map){for(const [d,m] of Object.entries(map||{}))for(const [fi,slots] of Object.entries(m))for(const [slot,arr] of Object.entries(slots)){
  for(const sc of [].concat(arr)){if(!sc||!sc.gabc||!sc.sourceUrl)continue;((PS_EXTRA[d]??={})[fi]??={})[slot]=[...(PS_EXTRA[d][fi][slot]||[]),{...sc,status:"RESEARCH_TRANSCRIPTION_NOT_FACSIMILE_APPROVED",registered:true}]}}
  render();return true},injectDayPropers:dayPayload=>{if(dayPayload?.slots){P=dayPayload;render();return true}return false}});
const properScores=slot=>{const fi=String(S.fi??0);return [...(PS?.days?.[S.date]?.[fi]?.[slot]||[]),...(PS_EXTRA[S.date]?.[fi]?.[slot]||[])]};
const PS_KEY=(slot,i)=>"P:"+slot+":"+i;
function properChip(slot){
  if(!slot||S.form!=="SUNG"||!PS)return "";
  const sc=properScores(slot);if(!sc.length)return "";
  return sc.map((r,i)=>`<div class="mr-chant rs"><span><b lang="la">${esc(r.incipit)}</b><small>${T("Research transcription · not facsimile-approved","Transcription de recherche · non validée sur fac-similé")}</small></span><button data-a="nota" data-v="${esc(PS_KEY(slot,i))}">${T("Notation","Notation")}</button></div>`).join("");
}
const scoreByKey=key=>{if(key==="approved")return KY.approved[0];if(key.startsWith("P:")){const [,slot,i]=key.split(":");const r=properScores(slot)[+i];return r&&{...r,title:r.incipit+" · "+r.role.charAt(0)+r.role.slice(1).toLowerCase(),witness:`${r.witness}${r.page?", p. "+r.page:""} · GregoBase ${r.gregobaseId}${r.transcriber?" · "+r.transcriber:""}`}}return KY.research[key]};
let eng=null;
function notaSheet(key){
  const r=scoreByKey(key);if(!r)return;
  openSheet(`<h2>${esc(key==="approved"?"Ite, missa est · VIII":r.title)}</h2>
   <p class="mr-note${key==="approved"?"":" warn"}">${key==="approved"?T("Approved: user and musical source reviewed (repo reader-inline-chant-approved).","Approuvée : relue par l’utilisateur et sur la source musicale (dépôt, reader-inline-chant-approved)."):T("RESEARCH TRANSCRIPTION · NOT FACSIMILE-APPROVED. No Schola dock approval exists in the repository for this score.","TRANSCRIPTION DE RECHERCHE · NON VALIDÉE SUR FAC-SIMILÉ. Aucune approbation de la schola n’existe dans le dépôt pour cette partition.")}</p>
   <div class="mr-staff" id="staff"><p class="mr-note">${T("Engraving…","Gravure…")}</p></div>
   <p class="mr-foot">${esc(r.witness||"")} ${r.sourceUrl?`· <a href="${esc(r.sourceUrl)}" target="_blank" rel="noopener">GregoBase</a>`:""}</p>`);
  eng?.destroy?.();eng=createOfflineChantEngraver({viewport:$("#staff")});
  eng.engrave(r.gabc).then(ok=>{if(ok)eng.observe?.();else $("#staff").innerHTML=`<p class="mr-note">${T("Notation unavailable offline","Notation indisponible hors ligne")}</p>`}).catch(()=>{$("#staff").innerHTML=`<p class="mr-note">${T("Notation unavailable offline","Notation indisponible hors ligne")}</p>`});
}

/* ---------- rendering ---------- */
let fbShown=false;
function unitHTML(u,pm,gm){
  let h="";
  const ps=pm.get(u.c);if(ps&&(S.mode==="missal"||S.mode==="simple"))h+=ps.map(p=>postureChip(p,{inline:true})).join("");
  const gs=gm.get(u.c);if(gs)h+=gs.map(gestureChip).join("");
  const act=P?.isRequiem&&u.c==="AO.SM.C0124"?null:O.actions[S.form][u.c];
  if(act&&S.rubrics&&S.mode==="missal"&&!(u.la&&/^\[[^\]]+\]$/.test(u.la.trim())))h+=`<p class="mr-act" lang="en">${esc(act)}</p>`;
  if(u.note)return h+(u.note?`<p class="mr-note${u.warn?" warn":""}">${esc(u.note)}</p>`:"");
  if(u.head)return h+`<h4 class="mr-sub" data-cue="${esc(u.c)}">${esc(u.head)}</h4>`;
  if(u.end)return h+endHTML();
  if(!u.rub&&u.la&&/^\[[^\]]+\]$/.test(u.la.trim())){const t=u.v||u.la;return h+`<p class="mr-act" data-cue="${esc(u.c)}" lang="${u.v?u.vLang||S.lang:"la"}">${esc(t.replace(/^\[|\]$/g,""))}</p>`}
  if(u.rub){const fb=u.rubFb&&!u.missing;return h+`<p data-cue="${esc(u.c)}" class="mr-rub${u.missing?" miss":""}"${fb?' lang="en"':""}>${esc(u.rub)}</p>`}
  const serving=S.serve&&S.form==="LOW";
  const mine=serving&&(u.k==="MINISTER_RESPONSE"||/^M\.\s/.test(u.la||""));
  const resp=mine||(u.k==="USER_RESPONSE"&&!(S.form==="SUNG"&&S.sing==="listen"))||(u.k==="MINISTER_RESPONSE"&&S.dialogue&&O.responses.LOW.find(r=>r.cue===u.c&&r.dialogue));
  const srv=u.k==="MINISTER_RESPONSE"&&!resp;
  const cue=serving&&!mine&&/^S\.\s/.test(u.la||"");
  const quiet=u.k==="PRIEST_PRIVATE";
  const cls=["mr-u",resp?"resp":"",srv?"srv":"",quiet?"quiet":"",u.proper?"prop":"",cue?"cue":""].join(" ");
  const pr=u.k==="PRIEST_PUBLIC";
  const tag=u.riteSpeaker==="SCHOLA"?`<span class="mr-who s">${T("SCHOLA","SCHOLA")}</span>`:u.riteSpeaker==="ALL"?`<span class="mr-who">${T("ALL","TOUS")}</span>`:u.passionRole?`<span class="mr-who s">${u.passionRole==="J"?T("CHRIST","LE CHRIST"):u.passionRole==="C"?T("NARRATOR","LE NARRATEUR"):T("OTHER VOICES","AUTRES VOIX")}</span>`:u.speaker==="DEACON"?`<span class="mr-who s">${T("THE DEACON","LE DIACRE")}</span>`:pr?`<span class="mr-who s">${T("THE PRIEST","LE PRÊTRE")}</span>`:mine?`<span class="mr-who">${T("YOU · SERVER","VOUS · SERVANT")}</span>`:resp?`<span class="mr-who">${S.form==="LOW"&&!u.laOnly?T("YOU","VOUS"):T("ALL","TOUS")}</span>`:srv?`<span class="mr-who s">${T("SERVER","SERVANT")}</span>`:quiet?`<span class="mr-who q">${T("QUIETLY","À VOIX BASSE")}</span>`:"";
  const la=(S.view!=="vern"||!u.v)&&u.la?`<p class="la" lang="la">${br(u.la)}</p>`:"";
  const v=S.view!=="la"&&u.v?`<p class="vn" lang="${u.vLang}">${br(u.v)}</p>`:"";
  const side=S.face==="side"&&la&&v;
  return h+`<div class="${cls}${side?" side":""}" data-cue="${esc(u.c)}">${tag}${side?`<div class="mr-face">${la}${v}</div>`:la+v}</div>`;
}
/* v1.3A · the day's Gospel → a verified Catena Aurea pericope (catena-coverage.js), else no button. */
function catenaPassage(){const g=P?.slots?.GOSPEL;if(!g||!g.paras)return null;const ps=g.paras[S.form]||g.paras.LOW||Object.values(g.paras)[0]||[];
  const p=gospelRefFromLatin(ps.slice(0,2).map(x=>x.la||"").join("\n"));return p&&catenaCovers(p)?p:null}
// Simple uses the same active card and source rows as LIVE.
function simpleUnitHTML(u,pm,gm){
 const text=u.la||u.v||"";
 const required=u.k==="MINISTER_RESPONSE"||u.k==="USER_RESPONSE"||/^(?:℣\.\s*)?Or[eé]mus\b/i.test(u.la||"")||/(?:^|\n)\s*℟\./.test(u.la||"")||u.riteSpeaker==="ALL";
 if(required||u.note||u.head||u.end||u.rub||/^\[[^\]]+\]$/.test(text.trim())||!text||u.k!=="PRIEST_PRIVATE"&&Math.max(text.length,(u.v||"").length)<=180)return unitHTML(u,pm,gm);
 const preferred=S.view==="vern"&&u.v?u.v:text;
 const incipit=preferred.replace(/\s+/g," ").trim();
 const brief=incipit.length>86?incipit.slice(0,86).replace(/\s+\S*$/,"")+"…":incipit;
 const gs=(gm.get(u.c)||[]).map(gestureChip).join("")+(pm.get(u.c)||[]).map(p=>postureChip(p,{inline:true})).join("");
 const label=u.k==="PRIEST_PRIVATE"?T("Silent prayer","Prière silencieuse"):u.riteSpeaker==="SCHOLA"||u.k==="SCHOLA_PUBLIC"?T("Chant","Chant"):T("Prayer or reading","Prière ou lecture");
 return gs+`<details class="mr-simple-text"><summary><span class="eyb">${label}</span><span lang="${preferred===u.v&&u.v?u.vLang||S.lang:u.la?"la":u.vLang||S.lang}">${esc(brief)}</span><small>${T("Read full text","Lire le texte intégral")}</small></summary>${unitHTML(u,new Map(),new Map())}</details>`;
}
function blockHTML(x,pm,gm,{head=true,simple=false}={}){
  if(x.omitted&&!S.shown.has(x.b.id))return `<section class="mr-blk mr-omit"><h3 class="mr-bh"><s lang="la">${esc(x.b.title)}</s></h3><p class="mr-rub">${T("Not said today","Omis aujourd’hui")} · ${esc(P?.rank||"")}</p><button class="mr-link" data-a="showOmit" data-v="${x.b.id}">${T("Show it anyway","Afficher quand même")} ›</button></section>`;
  if(x.omitted)return `<section class="mr-omit-open"><p class="mr-note">${T("Not said today · shown on request","Omis aujourd’hui · affiché à la demande")} <button class="mr-link" data-a="hideOmit" data-v="${x.b.id}">${T("Hide","Masquer")}</button></p>${blockHTML({...x,omitted:false},pm,gm,{head})}</section>`;
  let h="";
  const bp=pm.get(x.b.id);if(bp&&(S.mode==="missal"||simple))h+=bp.map(p=>postureChip(p,{inline:true})).join("");
  if(x.b.rite){
    const q=x.b.rite;
    if(q.optional||q.variable)h+=`<p class="mr-note">${q.optional?T("Optional according to the ceremony.","Facultatif selon le déroulement de la cérémonie."):T("Repeat or conclude according to the ceremony.","Répéter ou conclure selon le déroulement de la cérémonie.")}</p>`;
    if(q.stage==="TRANSITION")h+=`<div class="mr-palm-transition" role="img" aria-label="${T("Red vestments change to violet","Les ornements rouges deviennent violets")}" style="margin:12px 0;padding:28px 14px;text-align:center;border-radius:14px;color:white;background:linear-gradient(100deg,#781f29 0%,#781f29 26%,#442353 74%,#442353 100%)"><strong>${T("RED → VIOLET","ROUGE → VIOLET")}</strong><p>${T("The Mass follows","La Messe suit")}</p></div>`;
  }
  const title=P?.isRequiem&&x.b.id==="AO.SM.B090"?O.requiem.dismissal["AO.SM.C0259"].lat.replace(/^℣\.\s*/,"").replace(/\.$/,""):x.b.title;
  if(head&&!x.b.extra)h+=`<h3 class="mr-bh">${x.b.slot?esc(x.b.slot==="ALLELUIA_TRACT_SEQUENCE"&&properChantTitle(P?.sourcePath)?T(...properChantTitle(P.sourcePath)):title===x.b.slot?T(...SLOT_L[x.b.slot]):title):`<span lang="la">${esc(title)}</span>`}</h3>`;
  else if(head&&x.b.extra&&S.mode==="missal")h+=`<h3 class="mr-bh">${x.b.latinTitle?`<span lang="la">${esc(x.b.titleT)}</span>`:esc(x.b.titleT)}</h3>`;
  if(x.b.extra==="abs")h+=`<p class="mr-note">${T("Latin only: the repository gives no approved translation of the Absolution texts.","Latin seul : le dépôt ne donne aucune traduction approuvée des textes de l’absoute.")}</p>`;
  if(!simple)h+=chantChip(x.b.id)+properChip(x.b.slot);
  const sing=S.form==="SUNG"&&S.sing==="ordinary"&&ORD_BLOCK[x.b.id];
  const cat=x.b.slot==="GOSPEL"&&catenaPassage()?`<button class="mr-link mr-catena" data-a="catena"><i aria-hidden="true">✠</i> ${T("Fathers of the Church · Catena Aurea","Pères de l’Église · Catena Aurea")} ›</button>`:"";
  return `<section class="mr-blk${sing?" sing":""}"${x.b.mandatumEvent?` data-ht-stage="${esc(x.b.mandatumEvent)}" data-actor-scope="${esc(x.b.actorScope)}"${x.b.personalAction?` data-personal-action="${esc(x.b.personalAction)}"`:""}`:x.b.postEvent?` data-ht-post-stage="${esc(x.b.postEvent)}" data-actor-scope="${esc(x.b.actorScope)}"`:""}>${sing?`<span class="mr-who">${T("SING WITH THE SCHOLA","CHANTEZ AVEC LA SCHOLA")}</span>`:""}${h}${x.units.map(u=>simple?simpleUnitHTML(u,pm,gm):unitHTML(u,pm,gm)).join("")}${simple?"":cat}</section>`;
}
function dayHeader(){
  if(!P)return `<p class="mr-note warn">${T("No Mass Proper is available for this day from the source.","Aucun propre de la messe n’est disponible pour ce jour dans la source.")}</p>`;
  const e=INDEX.dates.find(d=>d.date===S.date);
  const name=S.lang==="fr"&&P.nameFr&&P.nameFr!==P.name?P.nameFr:P.name;
  const chips=[S.form==="LOW"?T("Low Mass","Messe basse"):S.solemn?T("Solemn Mass","Messe solennelle"):T("Sung Mass","Messe chantée"),P.isRequiem?"Requiem":null,P.showGloria?"Gloria":null,P.showCredo?"Credo":null].filter(Boolean);
  const vt=VOT&&VOT.ok;const dn=DAY?(S.lang==="fr"&&DAY.nameFr&&DAY.nameFr!==DAY.name?DAY.nameFr:DAY.name):"";
  return `<div class="mr-day"><small>${esc(fmtDate(S.date))}</small>${vt?`<span class="mr-vk">${T("VOTIVE MASS · IV CLASS","MESSE VOTIVE · IVe CLASSE")}</span>`:""}<b>${esc(name)}</b><span>${vt?esc(T("Instead of: ","Au lieu de : ")+dn)+" · ":esc(P.rank||"")+" · "}${esc(P.color||"")}</span>
   ${P.commemorations?.length?`<p class="mr-note">${T("Commemoration","Commémoraison")} · ${esc(P.commemorations.map(c=>c==="St Anastasia, Martyr"?T(c,"Sainte Anastasie, martyre"):c).join(" · "))}</p>`:""}
   ${vt?`<p class="mr-note">${T("A just cause (necessity, benefit or devotion) is required; the choice is the celebrant’s (RG 387–389). Follow the Mass your church announces.","Une juste cause (nécessité, utilité ou dévotion) est requise ; le choix revient au célébrant (RG 387–389). Suivez la messe annoncée par votre église.")}${VOT.cov[S.lang]?"":" "+T("","Certaines pièces n’ont pas de traduction française dans la source : l’anglais est donné.")} <button class="mr-link" data-a="votiveOff">${T("Back to the Mass of the day ›","Revenir à la messe du jour ›")}</button></p>`:""}
   <div class="mr-chips">${chips.map(c=>`<i>${esc(c)}</i>`).join("")}</div>
   ${(P.source?.reviewOnly||SEQ.some(x=>x.b.extra==="ash-rite"))?`<p class="mr-note warn">${T("Stabilization review candidate · textual and ceremonial approval pending. Follow the rite actually celebrated.","Version de révision · validation textuelle et cérémonielle en attente. Suivez le rite effectivement célébré.")}</p>`:""}
   ${e.files.length>1?`<div class="mr-seg mr-fm" role="group" aria-label="${T("Which Mass","Quelle messe")}">${e.files.map((f,k)=>`<button data-a="fi" data-v="${k}" class="${k===S.fi?"on":""}" aria-pressed="${k===S.fi}">${esc(/^2026-12-25$/.test(S.date)?T(["Midnight Mass","Mass at Dawn","Mass during the Day"][k],["Messe de minuit","Messe de l’aurore","Messe du jour"][k]):S.date==="2026-11-02"?T(["First Mass","Second Mass","Third Mass"][k],["Première messe","Deuxième messe","Troisième messe"][k]):f.label||String(k+1))}</button>`).join("")}</div>`:""}
   ${P.sourcePath==="Tempora/Adv3-6"?`<div class="mr-seg" role="group" aria-label="${T("Ember Saturday form","Forme du samedi des Quatre-Temps")}"><button data-a="ember" data-v="full" aria-pressed="${!S.emberShort}">${T("Full form","Forme longue")}</button><button data-a="ember" data-v="short" aria-pressed="${S.emberShort}">${T("Shorter form","Forme brève")}</button></div><p class="mr-note">${T("The full form is required at conventual and ordination Masses. Use the shorter form only when the celebrant uses it (RG 468).","La forme longue est requise aux messes conventuelles et d’ordination. Choisissez la forme brève seulement si le célébrant la suit (RG 468).")}</p>`:""}
   ${S.solemn?`<p class="mr-note">${T("Solemn Mass: selected ministerial reference cues are shown; the sung text remains shared.","Messe solennelle : certains repères des ministres sacrés sont affichés ; le texte chanté reste commun.")}</p>`:""}
   ${S.serve&&S.form==="LOW"?`<div class="mr-serve"><span class="mr-svk">${T("Serving","Vous servez")}</span> · ${T("your responses are marked YOU · SERVER; the priest’s lines stay as cues.","vos réponses portent la mention VOUS · SERVANT ; les paroles du prêtre restent en repère.")}<button class="mr-link" data-a="jump">${T("Lost your place? Go to a part ›","Perdu le fil ? Aller à une partie ›")}</button></div>`:""}
   <button class="mr-link mr-prep" data-a="folio" data-k="prepare" data-v="brief">${T("Before Mass · preparation prayers","Avant la messe · prières de préparation")} ›</button>
   ${aspEligible()?`<p class="mr-note">${S.asp?T("Sunday: the Asperges comes first (cards before the Introit). Turn it off in Options if your church omits it.","Dimanche : l’Asperges vient d’abord (avant l’introït). Désactivez-le dans les options si votre église l’omet."):T("Sunday Asperges hidden (Options).","Asperges du dimanche masqué (options).")}</p>`:""}
   ${S.outOfRange?`<p class="mr-note">${T(`Propers are prepared for ${INDEX.range[0]} to ${INDEX.range[1]}; showing the nearest day.`,`Les propres sont préparés du ${INDEX.range[0]} au ${INDEX.range[1]} ; le jour le plus proche est affiché.`)}</p>`:""}</div>`;
}
function endHTML(){
  const td=X.folio.thanksgiving;
  return `<div class="mr-end"><p class="mr-note">${T("These are private prayers of thanksgiving, not part of the Mass rite.","Ces prières personnelles d’action de grâces ne font pas partie du rite de la messe.")}</p>
   <button class="mr-big" data-a="folio" data-k="thanksgiving" data-v="brief"><b>${T("Thanksgiving · brief","Action de grâces · brève")}</b><small>${esc(td.brief.map(x=>T(x.label.en,x.label.fr)).join(" · "))}</small></button>
   <button class="mr-big" data-a="folio" data-k="thanksgiving" data-v="full"><b>${T("Thanksgiving · full","Action de grâces · complète")}</b><small>${esc(td.full.map(x=>T(x.label.en,x.label.fr)).join(" · "))}</small></button>
   ${S.form==="LOW"&&P&&!P.isRequiem&&P.sourcePath!=="Tempora/Quad6-4r"&&!S.leo?`<button class="mr-link" data-a="opt1" data-k="leo" data-v="true">${T("Show the Leonine Prayers","Afficher les prières léonines")} ›</button>`:""}
   ${P?.isRequiem&&!S.abs?`<button class="mr-link" data-a="opt1" data-k="abs" data-v="true">${T("Add the Absolution at the catafalque","Ajouter l’absoute au catafalque")} ›</button>`:""}</div>`;
}
function fmtDate(iso){return new Date(iso+"T12:00:00Z").toLocaleDateString(S.lang==="fr"?"fr-FR":"en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).toUpperCase()}
function ceremonialReferenceHTML(c){
 const rite=c.items.map(i=>SEQ[i]?.b.rite).find(Boolean);
 if(rite){
  const lines=[rite.station?[T("Celebrant · position","Célébrant · position"),T(...rite.station)]:null,rite.voice?[T("Celebrant · voice","Célébrant · voix"),T(...rite.voice)]:null,rite.schola?[T("Expected chant","Chant attendu"),Array.isArray(rite.title)?T(...rite.title):c.title]:null].filter(Boolean);
  return lines.length?`<aside class="mr-ref"><div class="mr-ref-cap">${T("EXPECTED · NOT OBSERVED","ATTENDU · NON OBSERVÉ")}</div>${lines.map(([k,v])=>`<div class="mr-ref-row"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("")}</aside>`:"";
 }
 const ctx={form:S.form,solemn:S.form==="SUNG"&&S.solemn,incense:effectiveIncense(),requiem:!!P?.isRequiem,sourcePath:P?.sourcePath||"",lang:S.lang};
 const cues=c.items.flatMap(i=>{const x=liveBlockForCard(c,SEQ[i]);if(x.b.extra)return [];if(x.b.slot){return x.units.some(u=>u.la||u.v)?[x.b.u[0].c]:[]}return x.units.map(u=>u.c).filter(id=>/^AO\.SM\.C\d{4}$/.test(id))});
 if(!cues.length)return "";
 const states=cues.map(id=>referenceAt(id,ctx)).filter(Boolean),b=referenceBells(cues,ctx),roles=referenceMinisterRoles(cues,ctx);
 const unique=a=>[...new Set(a.filter(Boolean))];
 const positions=unique(states.map(s=>s.station?[s.station,s.facing].filter(Boolean).join(" · "):null)),voices=unique(states.map(s=>s.voice)),lines=[];
 if(positions.length)lines.push([T("Celebrant · position","Célébrant · position"),positions.join(" → ")]);
 if(voices.length)lines.push([T("Celebrant · voice","Célébrant · voix"),voices.join(" → ")]);
 const rows=lines.map(([k,v])=>`<div class="mr-ref-row"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("");
 const icon=(path)=>path?`<img class="mr-ref-icon" src="${esc(path)}" alt="" width="28" height="28">`:"";
 const firstPos=states.find(s=>s.station),firstVoice=states.find(s=>s.voice),actionNames={"priest.action.offer_host":T("Offers the host","Offre l’hostie"),"priest.action.offer_chalice":T("Offers the chalice","Offre le calice"),"priest.action.elevate_host":T("Elevation of the Host","Élévation de l’Hostie"),"priest.action.elevate_chalice":T("Elevation of the Chalice","Élévation du Calice"),"priest.action.genuflect":T("Genuflects","Fait la génuflexion"),"priest.action.fraction":T("Fraction","Fraction"),"priest.action.commingling":T("Commingling","Immixtion"),"priest.action.receive_host":T("Celebrant receives the Host","Le célébrant communie à l’Hostie"),"priest.action.receive_chalice":T("Celebrant receives the Precious Blood","Le célébrant communie au Précieux Sang"),"priest.action.purify_chalice":T("First ablution","Première ablution"),"priest.action.purify_fingers":T("Second ablution","Seconde ablution")};
 const actions=states.filter(s=>s.actionIcon&&actionNames[s.actionMeaning]).map(s=>`<p class="mr-ref-event">${icon(s.actionIcon)}${esc(actionNames[s.actionMeaning])}</p>`).join("");
 const notices=actions+roles.map(x=>`<p class="mr-ref-event">${icon(x.icon)}${esc(x.label)}</p>`).join("")+b.map(x=>`<p class="mr-ref-event" data-bell-id="${esc(x.id)}" data-bell-cue="${esc(x.cue)}" data-bell-instrument="${esc(x.instrument)}" data-bell-authority="${esc(x.authority)}" data-bell-conditional="${!!x.conditional}" data-bell-status="EXPECTED_NOT_OBSERVED">${icon(x.icon)}${esc(x.label)}</p>`).join("");
 const summaryIcons=icon(firstPos?.stationIcon)+icon(firstVoice?.voiceIcon);
 if(!rows&&!notices)return "";
 return `<aside class="mr-ref" aria-label="${T("Expected ceremonial reference","Repères cérémoniels attendus")}"><div class="mr-ref-cap">${T("EXPECTED · NOT OBSERVED","ATTENDU · NON OBSERVÉ")}</div>${rows?`<details><summary>${summaryIcons}<span>${esc(positions[0]||T("Ceremonial cues","Repères cérémoniels"))}</span></summary>${rows}</details>`:""}${notices}</aside>`;
}
// A programmatic Missal scroll may clamp near the end, or land on a shared block.
// Preserve the precise entry anchor until the reader actually changes scroll position.
let missalLanding=null;
function currentReaderAnchor(){
 if(S.mode!=="missal")return captureFormAnchor();
 const body=$("#body"),top=body.getBoundingClientRect().top;
 if(missalLanding&&missalLanding.date===S.date&&missalLanding.fi===S.fi&&missalLanding.form===S.form&&Math.abs(body.scrollTop-missalLanding.top)<2)return missalLanding.anchor;
 const block=[...body.querySelectorAll("[data-mass-block]")].find(el=>!el.dataset.omitted&&el.getBoundingClientRect().bottom>top+4);
 if(!block)return captureFormAnchor();
 const cue=[...block.querySelectorAll("[data-cue]")].find(el=>el.getBoundingClientRect().bottom>top+4);
 return {block:block.dataset.massBlock,cue:cue?.dataset.cue||null};
}
function restoreMissalAnchor(body,anchor){
 missalLanding=null;
 if(!anchor)return;
 const blocks=[...body.querySelectorAll("[data-mass-block]")].filter(el=>!el.dataset.omitted);
 const block=blocks.find(el=>el.dataset.massBlock===anchor.block)||blocks.find(el=>[...el.querySelectorAll("[data-cue]")].some(c=>c.dataset.cue===anchor.cue));
 const target=block&&([...block.querySelectorAll("[data-cue]")].find(el=>el.dataset.cue===anchor.cue)||block);
 if(target){body.scrollTop+=target.getBoundingClientRect().top-body.getBoundingClientRect().top;missalLanding={date:S.date,fi:S.fi,form:S.form,top:body.scrollTop,anchor};}
}
function render(anchor=null){
  // Preserve position for language/display-only redraws, not after selecting another formulary.
  if(!S.print&&!anchor&&S.mode==="missal"&&P&&$("#body").dataset.massIdentity===JSON.stringify([S.date,S.fi,S.votive,S.form,S.ashesRite,S.palmsRite,S.emberShort]))anchor=currentReaderAnchor();
  document.documentElement.lang=S.lang;
  $("#back").setAttribute("aria-label",S.scholaFocus?T("Return to Mass","Revenir à la messe"):T("Back","Retour"));$("#more").setAttribute("aria-label",T("Reading options","Options de lecture"));
  $("#ttl").innerHTML=`<span class="eyb">MISSALE ROMANUM · 1962</span><b>${S.scholaFocus?"SCHOLA · LIVE":S.mode==="simple"?"Simple":S.mode==="live"?"LIVE":T("Missal","Missel")}</b>`;
  $("#bar").innerHTML=`<div class="mr-seg" role="group" aria-label="${T("Form","Forme")}">${P?.sourcePath==="Tempora/Quad6-4r"?"":`<button data-a="form" data-v="LOW" class="${S.form==="LOW"?"on":""}" aria-pressed="${S.form==="LOW"}">${T("Low","Basse")}</button>`}<button data-a="form" data-v="SUNG" class="${S.form==="SUNG"?"on":""}" aria-pressed="${S.form==="SUNG"}">${T("Sung","Chantée")}</button></div>
   <div class="mr-seg" role="group" aria-label="${T("Reading","Lecture")}"><button data-a="mode" data-v="simple" class="${S.mode==="simple"?"on":""}" aria-pressed="${S.mode==="simple"}">Simple</button><button data-a="mode" data-v="live" class="${S.mode==="live"?"on":""}" aria-pressed="${S.mode==="live"}">LIVE</button><button data-a="mode" data-v="missal" class="${S.mode==="missal"?"on":""}" aria-pressed="${S.mode==="missal"}">${T("Missal","Missel")}</button></div>`;
  root.dataset.size=S.size;root.dataset.mode=S.mode;root.classList.toggle("schola-focus",!!S.scholaFocus);
  if(!P){
   SEQ=[];CARDS=[];S.i=0;root.dataset.lc="";$("#bar").innerHTML="";$("#nav").innerHTML="";$("#dock").hidden=true;$("#more").hidden=true;
   $("#body").innerHTML=`<div class="mr-day"><small>${esc(fmtDate(S.date))}</small><b>${T("Mass Proper unavailable","Propre de la messe indisponible")}</b><p class="mr-note warn">${S.unavailable==="HT_FORM_UNQUALIFIED"?T("This Holy Thursday review supports the sung evening Mass only. No Low or votive Mass has been substituted.","Cette version de révision du Jeudi saint ne comprend que la messe du soir chantée. Aucune messe basse ni votive n’a été substituée."):T("The selected date or formulary is not available. No other Mass has been substituted.","La date ou le formulaire sélectionné n’est pas disponible. Aucune autre messe n’a été substituée.")}</p></div>`;
   if(window.AO)AO.guard&&AO.guard({on:false});return;
  }
  $("#more").hidden=false;
  if(S.print)return renderPrint();
  buildSeq();
  root.dataset.lc=S.mode!=="missal"&&CARDS[S.i]?.items.some(i=>SEQ[i]?.b.rite?.color==="Red")?"r":P?.isRequiem?"b":({White:"w",Red:"r",Green:"g",Violet:"v",Purple:"v",Rose:"p",Black:"b",Gold:"w"}[P?.color]||"");
  const pm=postureMap(),gm=gestMap();
  const body=$("#body");
  body.dataset.massIdentity=JSON.stringify([S.date,S.fi,S.votive,S.form,S.ashesRite,S.palmsRite,S.emberShort]);
  if(S.mode==="missal"){
    let h=dayHeader(),lastPart=null;
    for(const x of SEQ){if(x.b.part!==lastPart){h+=`<h2 class="mr-part">${esc(partL(x.b.part))}</h2>`;lastPart=x.b.part}h+=`<div data-mass-block="${esc(x.b.id)}"${x.omitted?' data-omitted="1"':""}>${blockHTML(x,pm,gm)}</div>`}
    body.innerHTML=h+footer();$("#nav").innerHTML="";root.classList.add("missal");restoreMissalAnchor(body,anchor);
  }else{
    root.classList.remove("missal");missalLanding=null;
    const c=CARDS[S.i],pos=postureAtCard(S.i);
    body.innerHTML=(S.i===0?dayHeader():"")+`<div class="mr-card"><div class="mr-ch"><span class="eyb">${esc(partL(c.part))}</span><h2>${esc(c.title)}</h2>${pos?postureChip(pos):""}</div>${ceremonialReferenceHTML(c)}
      ${c.items.map((i,k)=>blockHTML(liveBlockForCard(c,SEQ[i]),pm,gm,{head:c.items.length>1||!!SEQ[i].b.slot,simple:S.mode==="simple"})).join("")}</div>${S.i===CARDS.length-1?footer():""}`;
    $("#nav").innerHTML=`<button class="ao-icb" data-a="prev" ${S.i===0?"disabled":""} aria-label="${T("Previous","Précédent")}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg></button>
      <button class="mr-pg" data-a="jump" aria-label="${T("Go to a part of the Mass","Aller à une partie de la messe")}">${S.mode==="simple"?`<span class="mr-simple-progress" role="progressbar" aria-label="${T("Mass progress","Progression de la messe")}" aria-valuemin="0" aria-valuemax="${CARDS.length}" aria-valuenow="${S.i+1}"><i style="width:${100*(S.i+1)/CARDS.length}%"></i></span>`:`<b>${S.i+1}</b> / ${CARDS.length}`}</button>
      <button class="ao-icb mr-next" data-a="next" ${S.i===CARDS.length-1?"disabled":""}>${T("NEXT","SUITE")}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 5l7 7-7 7"/></svg></button>`;
    body.scrollTop=0;
  }
  drawDock();
  if(window.AO)AO.guard&&AO.guard(S.mode!=="missal"?{on:true,en:"You are following the Mass live. Leaving closes this view; you can open it again from the Mass door.",fr:"Vous suivez la messe en direct. Quitter ferme cette vue ; vous pourrez la rouvrir depuis la porte de la messe."}:{on:false});
  try{sessionStorage.setItem("ao.mass.pos",JSON.stringify({date:S.date,form:S.form,mode:S.mode,i:S.i}))}catch(e){}
}
/* ---------- Sung LIVE: the Schola pane (contract #2880: scholaCatchupPinned, REJOIN only when pinned, SOURCE · NOT HEARD) ---------- */
const dock=$("#dock"),PROPER_SUNG=new Set(["INTROIT","GRADUAL","ALLELUIA_TRACT_SEQUENCE","OFFERTORY","COMMUNION"]);
let dEng=null,dKey=null;
// Special-rite music must follow the actual selected rite cards, not the
// ordinary Mass notation or a length-based guess about the singer.
// Retained authority: AO.MUS.ASP.ME/VIDI/DIALOGUE, AO.MUS.REQ.LIBERA/IN_PARADISUM.
function specialDockModel(c){
  const blocks=c.items.map(i=>liveBlockForCard(c,SEQ[i]));
  if(!blocks.length||!blocks.every(x=>["asp","abs","ash-rite","palm-rite","ht-mandatum","ht-post"].includes(x.b.extra)))return null;
  const units=[];let responses=false,chant=false;
  for(const x of blocks){
    const id=x.b.id;
    if(id==="X.ASP.ASP-R02"||id==="X.ABS.ABS-R03"||id==="X.ABS.ABS-R05"){
      // The retained native source assigns the entire antiphon/responsory
      // or departure chant to this card. Preserve prescribed repetitions.
      for(const u of x.units)if(u.la)units.push(u.la);
      chant=true;continue;
    }
    for(const u of x.units){
      if(!u.la)continue;
      if(u.k==="SCHOLA_PUBLIC"||x.b.rite?.schola&&u.riteSpeaker==="ALL"){units.push(u.la);chant=true;}
      else if(u.k==="USER_RESPONSE"){units.push(u.la);responses=true;}
    }
  }
  return {units,scores:[],title:c.title,rite:true,responses,chant};
}
function dockModel(ci){
  const c=CARDS[ci];if(!c)return {units:[],scores:[]};
  const rite=specialDockModel(c);if(rite)return rite;
  const units=[],scores=[];
  // Use active, filtered cue slices rather than static Schola text from suppressed cards.
  for(const i of c.items){const x=liveBlockForCard(c,SEQ[i]);
    for(const u of x.units)if((u.k==="SCHOLA_PUBLIC"||x.b.rite?.schola&&u.riteSpeaker==="ALL")&&u.la)units.push(u.la);
    if(x.b.slot&&PROPER_SUNG.has(x.b.slot)){x.units.filter(u=>u.la).forEach(u=>units.push(u.la));properScores(x.b.slot).forEach((r,k)=>scores.push(PS_KEY(x.b.slot,k)))}
    if(x.b.sung)x.units.filter(u=>u.la&&u.k!=="PRIEST_PUBLIC").forEach(u=>units.push(u.la));
    const mv=ORD_BLOCK[x.b.id];if(mv&&!(P?.sourcePath==="Tempora/Quad6-4r"&&mv==="AGNUS_DEI")&&!P?.isRequiem&&S.sel[mv]&&KY.research[mv+":"+S.sel[mv]])scores.push(mv+":"+S.sel[mv]);}
  return {units:[...new Set(units)],scores:[...new Set(scores)],title:c.title};
}
function drawDock(){
  const on=S.form==="SUNG"&&S.mode==="live"&&S.dock;
  root.classList.toggle("docked",on);dock.hidden=!on;if(!on){dEng?.destroy?.();dEng=null;dKey=null;return}
  if(S.sch==null||!S.pin)S.sch=S.i;
  const m=dockModel(S.sch),sc=m.scores[0]?scoreByKey(m.scores[0]):null;
  const st=m.units.length||sc?(sc?T("SOURCE · NOT HEARD","SOURCE · NON ENTENDU"):m.rite&&m.responses&&!m.chant?T("RESPONSES","RÉPONSES"):T("EXPECTED","ATTENDU")):m.rite?T("NO CUE","AUCUN REPÈRE"):T("SILENT","SILENCE");
  const H=root.clientHeight;if(S.dockCol===undefined)S.dockCol=H<640;if(S.dockH==null)S.dockH=Math.min(390,Math.round(H*(H<700?.3:.34)));S.dockH=Math.max(120,Math.min(Math.round(H*.6),390,S.dockH));
  const silent=!m.units.length&&!sc&&!S.pin;
  root.style.setProperty("--dh",(S.dockCol?52:silent?96:S.dockH)+"px");
  dock.innerHTML=`<div class="dk-split" id="dsplit" role="separator" aria-orientation="horizontal" tabindex="0" aria-label="${T("Resize the Schola pane","Redimensionner le volet de la schola")}" aria-valuenow="${S.dockH}"><i></i></div>
   <div class="dk-h"><span class="eyb">SCHOLA</span><span class="dk-st" data-role="schola-status" aria-label="${esc(T("Schola music expected; actual singing is not detected","Musique de la schola attendue ; le chant réel n’est pas détecté"))}">${st}</span><span class="dk-at">${esc(m.title||"")}</span>
    <button class="dk-col" data-a="dcol" aria-expanded="${!S.dockCol}" aria-label="${S.dockCol?T("Show the Schola pane","Afficher le volet de la schola"):T("Collapse the Schola pane","Replier le volet de la schola")}">${S.dockCol?"⌃":"⌄"}</button></div>
   ${S.pin?`<button class="dk-rejoin" data-a="rejoin" data-schola-rejoin>${T("REJOIN EXPECTED MUSIC","REJOINDRE LA MUSIQUE ATTENDUE")}</button>`:""}
   <div class="dk-b" ${S.dockCol?"hidden":""}>${sc?`<p class="dk-lab">${esc(sc.title||sc.incipit)} · ${T("RESEARCH TRANSCRIPTION · NOT FACSIMILE-APPROVED","TRANSCRIPTION DE RECHERCHE · NON VALIDÉE SUR FAC-SIMILÉ")}</p>
     <div class="dk-staff" id="dstaff"><p class="mr-note">${T("Engraving…","Gravure…")}</p></div><p class="dk-src">${esc(sc.witness||"")} · <a href="${esc(sc.sourceUrl)}" target="_blank" rel="noopener">GregoBase</a></p>`
     :m.units.length?`<p class="dk-lab">${m.rite&&m.responses&&!m.chant?T("EXPECTED RESPONSES · NOT HEARD","RÉPONSES ATTENDUES · NON ENTENDUES"):T("NO APPROVED SCORE · TEXT ONLY","AUCUNE PARTITION APPROUVÉE · TEXTE SEUL")}</p>`:`<p class="dk-none">${m.rite?T("No source-linked music or response cue on this rite card.","Aucun repère de chant ou de réponse lié à la source sur cette carte du rite."):T("No Schola music is expected at this moment.","Aucun chant de la schola n’est attendu à ce moment.")}</p>`}
    ${m.units.length?`<div class="dk-lyr">${m.units.map(l=>`<p lang="la">${br(l)}</p>`).join("")}</div>`:""}</div>`;
  if(sc&&!S.dockCol){const k=m.scores[0];dEng?.destroy?.();dEng=createOfflineChantEngraver({viewport:$("#dstaff")});dKey=k;
    dEng.engrave(sc.gabc).then(ok=>{if(!ok&&$("#dstaff"))$("#dstaff").innerHTML=`<p class="mr-note">${T("Notation unavailable offline","Notation indisponible hors ligne")}</p>`}).catch(()=>{})}
  const sp=$("#dsplit");let drag=null;
  sp.addEventListener("pointerdown",e=>{drag={y:e.clientY,h:S.dockCol?52:S.dockH};sp.setPointerCapture(e.pointerId)});
  sp.addEventListener("pointermove",e=>{if(!drag)return;const nh=drag.h-(e.clientY-drag.y);if(S.dockCol&&nh>90){S.dockCol=false;S.dockH=nh;drawDock();return}if(!S.dockCol){S.dockH=Math.max(120,Math.min(Math.round(root.clientHeight*.6),390,nh));root.style.setProperty("--dh",S.dockH+"px")}});
  sp.addEventListener("pointerup",()=>{drag=null});
  sp.addEventListener("keydown",e=>{if(e.key==="ArrowUp"){S.dockCol=false;S.dockH+=24;drawDock()}else if(e.key==="ArrowDown"){S.dockH-=24;drawDock()}else if(e.key==="Enter"){S.dockCol=!S.dockCol;drawDock()}});
}
function footer(){
  return `<footer class="mr-foot"><p>${T("Ordinary","Ordinaire")}: <code>${esc(S.form==="LOW"?O.sources.low:O.sources.sung)}</code> · ${T("French","Français")}: <code>${esc(O.sources.french)}</code></p>
   ${P?`<p>${T("Proper","Propre")}: <code>${esc(P.sourcePath)}</code> · ${esc(P.source.resolver)}</p>`:""}
   <p>${T("Postures and gestures","Postures et gestes")}: ${esc(O.sources.postures)} · ${T("icons","icônes")}: <code>${esc(O.sources.icons)}</code></p>
   ${P?.isRequiem?`<p>Requiem: ${T("Ritus servandus XIII","Ritus servandus XIII")} · <a href="${esc(O.requiem.source)}" target="_blank" rel="noopener">${T("source","source")}</a></p>`:""}
   ${S.lang==="fr"?`<p>${"Les rubriques et indications d’action sont données en anglais (source)."}</p>`:""}</footer>`;
}

/* ---------- sheet: options + jump ---------- */
const sheet=$("#sheet"),root=$("#mr");
function openSheet(html,opt={}){window.AO&&AO.inner&&AO.inner(true);sheet.innerHTML=`<div class="mr-sh" role="dialog" aria-modal="true"><div class="grab"></div>${html}${opt.done===false?"":`<button class="mr-done" data-a="close">${T("Done","Terminé")}</button>`}</div>`;sheet.classList.add("on");sheet.setAttribute("aria-hidden","false");eng&&!html.includes('id="staff"')&&(eng.destroy?.(),eng=null);sheet.querySelector("button")?.focus()}
const closeSheet=()=>{sheet.classList.remove("on");sheet.setAttribute("aria-hidden","true");window.AO&&AO.inner&&AO.inner(!!S.scholaFocus)};
const RITES=[["candlemas",["Candlemas","Chandeleur"]],["ashes",["Ash Wednesday","Mercredi des Cendres"]],["palms",["Palm Sunday","Rameaux"]],["holythursday",["Holy Thursday","Jeudi saint"]],
  ["goodfriday",["Good Friday","Vendredi saint"]],["vigil",["Easter Vigil","Vigile pascale"]],["corpus",["Corpus Christi procession","Procession de la Fête-Dieu"]],["rogations",["Rogations","Rogations"]],["absolution",["Absolution for the dead","Absoute"]]];
function optionsSheet(){
  const seg=(k,arr)=>`<div class="mr-seg" role="group">${arr.map(([v,l])=>`<button data-a="opt" data-k="${k}" data-v="${v}" class="${String(S[k])===String(v)?"on":""}" aria-pressed="${String(S[k])===String(v)}">${l}</button>`).join("")}</div>`;
  openSheet(`<h2>${T("Reading options","Options de lecture")}</h2>
   <div class="mr-row"><span class="eyb">${T("TEXT","TEXTE")}</span>${seg("view",[["both",T("Both","Les deux")],["la","Latin"],["vern",T("English","Français")]])}</div>
   <div class="mr-row"><span class="eyb">${T("TEXT SIZE","TAILLE DU TEXTE")}</span><div class="mr-seg" role="group">${[["s","A−",T("Smaller text","Texte plus petit")],["m","A",T("Standard text","Texte standard")],["l","A+",T("Larger text","Texte plus grand")]].map(([v,l,al])=>`<button data-a="opt" data-k="size" data-v="${v}" class="${S.size===v?"on":""}" aria-pressed="${S.size===v}" aria-label="${al}">${l}</button>`).join("")}</div></div>
   ${S.form==="LOW"?`<div class="mr-row"><span class="eyb">${T("RESPONSES","RÉPONSES")}</span><p>${T("At Low Mass the server answers. Turn on the dialogue Mass where your church uses it.","À la messe basse, le servant répond. Activez la messe dialoguée là où votre église la pratique.")}</p>${seg("dialogue",[[false,T("Server","Servant")],[true,T("Dialogue Mass","Messe dialoguée")]])}</div>
   <div class="mr-row"><span class="eyb">${T("SERVING","SERVIR")}</span><p>${T("Serving this Mass? Your Latin responses are marked and enlarged; the priest’s lines stay as cues.","Vous servez cette messe ? Vos réponses latines sont signalées et agrandies ; les paroles du prêtre restent en repère.")}</p>${seg("serve",[[false,T("Following","Je suis la messe")],[true,T("I am serving","Je sers")]])}</div>`:""}
   <div class="mr-row"><span class="eyb">${T("LAYOUT","DISPOSITION")}</span>${seg("face",[["stacked",T("Stacked","Superposé")],["side",T("Side by side","Côte à côte")]])}</div>
   ${P?.sourcePath==="Tempora/Quad6-4r"&&P.special?.mandatum&&S.form==="SUNG"?`<div class="mr-row"><span class="eyb">${T("WASHING OF FEET","LAVEMENT DES PIEDS")}</span>${seg("mandatum",[[false,T("Not included","Non inclus")],[true,T("Included","Inclus")]])}${S.mandatum?`<p>${T("Choose participant only if you were selected for the ceremony.","Choisissez participant uniquement si vous avez été désigné pour le rite.")}</p>${seg("mandatumParticipant",[[false,T("Congregation","Fidèles")],[true,T("Selected participant","Participant désigné")]])}`:""}</div>`:""}
   ${aspEligible()?`<div class="mr-row"><span class="eyb">${T("SUNDAY ASPERGES","ASPERGES DU DIMANCHE")}</span>${seg("asp",[[true,T("Shown","Affiché")],[false,T("Omitted","Omis")]])}</div>`:""}
   ${S.form==="LOW"&&P&&!P.isRequiem?`<div class="mr-row"><span class="eyb">${T("LEONINE PRAYERS","PRIÈRES LÉONINES")}</span>${seg("leo",[[true,T("Shown","Affichées")],[false,T("Hidden","Masquées")]])}</div>`:""}
   ${P?.sourcePath==="Tempora/Quad6-4r"&&P.special?.post&&S.form==="SUNG"?`<div class="mr-row"><span class="eyb">${T("PROCESSION TO THE ALTAR OF REPOSE","PROCESSION VERS LE REPOSOIR")}</span>${seg("htJoining",[["WAITING",T("Waiting","En attente")],["JOINING",T("Joining","Je suis la procession")],["NOT_JOINING",T("Remaining","Je reste")]])}</div>`:""}
   ${P?.isRequiem?`<div class="mr-row"><span class="eyb">${T("ABSOLUTION AT THE CATAFALQUE","ABSOUTE AU CATAFALQUE")}</span>${seg("abs",[[false,T("None","Aucune")],[true,T("Follows the Mass","Suit la messe")]])}
     ${S.abs?`<p>${T("Body present (adds Non intres)","Corps présent (ajoute Non intres)")}</p>${seg("body",[[false,T("Absent","Absent")],[true,T("Present","Présent")]])}<p>${T("Procession to burial (In paradisum)","Procession vers l’inhumation (In paradisum)")}</p>${seg("proc",[[false,T("No","Non")],[true,T("Yes","Oui")]])}`:""}</div>`:""}
   ${S.form==="SUNG"?`<div class="mr-row"><span class="eyb">${T("SCHOLA PANE IN LIVE","VOLET DE LA SCHOLA EN DIRECT")}</span>${seg("dock",[[true,T("Shown","Affiché")],[false,T("Hidden","Masqué")]])}</div>`:""}
   <div class="mr-row"><span class="eyb">${T("RUBRICS IN THE MISSAL","RUBRIQUES DANS LE MISSEL")}</span>${seg("rubrics",[[true,T("Shown","Affichées")],[false,T("Hidden","Masquées")]])}</div>
   <div class="mr-row"><span class="eyb">${T("PARTS NOT SAID TODAY","PARTIES OMISES AUJOURD’HUI")}</span><p>${T("In the Missal, marked parts stay in place, crossed out, with “Show it anyway”.","Dans le missel, les parties signalées restent en place, barrées, avec « Afficher quand même ».")}</p>${seg("omit",[["hide",T("Hidden","Masquées")],["mark",T("Marked","Signalées")]])}</div>
   ${S.form==="SUNG"?`<div class="mr-row"><span class="eyb">${T("YOUR PART","VOTRE PART")}</span><p>${T("The schola sings the Proper. The people may sing the responses, and the Ordinary with the schola where that is the custom.","La schola chante le Propre. Les fidèles peuvent chanter les réponses, et l’Ordinaire avec la schola là où c’est l’usage.")}</p>${seg("sing",[["listen",T("Listen","Écouter")],["responses",T("Responses","Réponses")],["ordinary",T("+ Ordinary","+ Ordinaire")]])}</div>`:""}
   ${S.form==="SUNG"?`<div class="mr-row"><span class="eyb">SCHOLA</span><button class="mr-link" data-a="schola">${T(S.scholaFocus?"Return to Mass":"Open the Schola view",S.scholaFocus?"Revenir à la messe":"Ouvrir la vue de la schola")} ›</button></div>`:""}
   <div class="mr-row"><span class="eyb">${T("PRINT","IMPRIMER")}</span><button class="mr-link" data-a="sheetPanel">${T("Make a Mass sheet","Créer une feuille de messe")} ›</button></div>
   ${P?.sourcePath==="Tempora/Quad6-4r"?"":`<div class="mr-row"><span class="eyb">${T("VOTIVE MASS","MESSE VOTIVE")}</span><button class="mr-link" data-a="votivePanel">${T("Votive Masses","Messes votives")} ›</button></div>`}
   <div class="mr-row"><span class="eyb">${T("SPECIAL RITES","RITES PARTICULIERS")}</span><div class="mr-rites">${RITES.map(([r,l])=>`<button class="mr-link" data-a="rite" data-v="${r}">${esc(T(...l))}</button>`).join("")}</div></div>`);
}
function jumpSheet(){
  openSheet(`<h2>${T("Go to","Aller à")}</h2><ol class="mr-toc">${CARDS.map((c,k)=>`<li><button data-a="go" data-v="${k}" class="${k===S.i?"on":""}"><small>${k+1}</small>${esc(c.title)}</button></li>`).join("")}</ol>`);
  sheet.querySelector(".mr-toc .on")?.scrollIntoView({block:"center"});
}

/* ---------- v1.1: printable Mass sheet (Proper only, after src/calendar/print-proper.js) ---------- */
const PRINT_NOTE=["Mass Proper only. This document omits the Ordinary, gestures, rubrics and exceptional ceremonies. Check local propers.","Propre de la messe uniquement. Ce document ne comprend ni l’Ordinaire, ni les gestes, ni les rubriques ou cérémonies particulières. Vérifier le propre local."];
const FULL_PRINT_NOTE=["Available Mass reading texts for the selected configuration, including the Ordinary and Proper and selected integrated rites. Not a ceremonial manual; no chant notation. Check local propers.","Textes disponibles de la messe selon la configuration choisie, comprenant l’Ordinaire, le Propre et les rites intégrés sélectionnés. Ni cérémonial complet ni partitions. Vérifier le propre local."];
function printable(){
  if(!P)return {ok:false,why:T("No Mass Proper is available for this day.","Aucun propre n’est disponible pour ce jour.")};
  if(S.pr.scope==="full"){if(S.votive&&!VOT?.ok)return {ok:false,why:T("The selected votive Mass is unavailable.","La messe votive choisie est indisponible.")};return {ok:true}}
  if(P.isRequiem||!["ordinary_mass","ordinary_mass_1962"].includes(String(P.riteProfile||"ordinary_mass").toLowerCase()))return {ok:false,why:T("This Mass has a special structure: use the Missal reader instead.","Cette messe a une structure particulière : utilisez le missel.")};
  return {ok:true};
}
function sheetPanel(){
  const pr=printable();
  const seg=(k,arr)=>`<div class="mr-seg" role="group">${arr.map(([v,l])=>`<button data-a="pr" data-k="${k}" data-v="${v}" class="${S.pr[k]===v?"on":""}" aria-pressed="${S.pr[k]===v}">${l}</button>`).join("")}</div>`;
  const name=P?printFeastName(P):"";
  openSheet(`<h2>${T("Mass sheet","Feuille de messe")}</h2><p class="mr-sub2">${esc(name)} · ${esc(fmtDate(S.date))}</p>
   <div class="mr-row"><span class="eyb">${T("CONTENTS","CONTENU")}</span>${seg("scope",[["proper",T("Proper only","Propre seul")],["full",T("Ordinary + Proper","Ordinaire + Propre")]])}</div>
   ${pr.ok?`<div class="mr-row"><span class="eyb">${T("TEXT","TEXTE")}</span>${seg("view",[["both",T("Both","Les deux")],["la","Latin"],["vern",T("English","Français")]])}</div>
   <div class="mr-row"><span class="eyb">${T("LAYOUT","DISPOSITION")}</span>${seg("face",[["side",T("Side by side","En regard")],["stacked",T("Stacked","Superposé")]])}</div>
   <div class="mr-row"><span class="eyb">${T("INK","ENCRE")}</span>${seg("ink",[["rubric",T("Red & black","Rouge et noir")],["mono",T("Black only","Noir seul")]])}</div>
   <div class="mr-row"><span class="eyb">${T("PAPER","FORMAT")}</span>${seg("paper",[["a4","A4"],["a5","A5"],["book",T("Booklet","Livret")]])}</div>${S.pr.paper==="book"?`<p class="mr-note">${T("A5 pages in reading order, not imposed. Use a booklet-capable print driver or PDF tool for A4 duplex folding.","Pages A5 dans l’ordre de lecture, sans imposition. Utilisez un pilote d’impression ou un outil PDF prenant en charge les livrets A4 recto verso.")}</p>`:""}
   <div class="mr-row"><p>${esc(T(...(S.pr.scope==="full"?FULL_PRINT_NOTE:PRINT_NOTE)))}</p><p>${T("Chant scores will join the sheet once their licences are cleared.","Les partitions s’ajouteront une fois leurs droits vérifiés.")}</p></div>
   <button class="mr-done" data-a="makeSheet">${T("Open the sheet to print or save as PDF","Ouvrir la feuille pour l’imprimer ou l’enregistrer en PDF")}</button>
   <button class="mr-link mr-cancel" data-a="close">${T("Cancel","Annuler")}</button>`:`<div class="mr-row"><p class="mr-note warn">${esc(pr.why)}</p></div><button class="mr-done" data-a="close">${T("Done","Terminé")}</button>`}`,{done:false});
}
function seasonalPrintBlock(x,path){
  if(x.b.slot||x.b.emberProper)return true;
  if(path==="Tempora/Quadp3-3")return x.b.extra==="ash-rite"||["X.ASH.TRACT","X.ASH.SUP"].includes(x.b.id);
  if(path==="Tempora/Quad6-0r")return x.b.extra==="palm-rite"||/^X\.PALM\.(?:EP\.TAIL|PASSION\.\d+|DEATH|SHORT\.(?:DEATH|TAIL))$/.test(x.b.id)||["AO.SM.B094","AO.SM.B095"].includes(x.b.id);
  return false;
}
// Print-only editorial labels; do not modify generated liturgical text.
const PRINT_FEAST_FR={"Sancti/11-02m1":"Commémoration de tous les fidèles défunts · Première messe","Sancti/11-02m2":"Commémoration de tous les fidèles défunts · Deuxième messe","Sancti/11-02m3":"Commémoration de tous les fidèles défunts · Troisième messe","Sancti/12-25m1":"Nativité de Notre Seigneur · Messe de minuit","Sancti/12-25m2":"Nativité de Notre Seigneur · Messe de l’aurore","Sancti/12-25m3":"Nativité de Notre Seigneur · Messe du jour","Tempora/Adv3-6":"Samedi des Quatre-Temps de l’Avent","Tempora/Adv1-0":"Ier dimanche de l’Avent","Tempora/Adv2-0":"IIe dimanche de l’Avent","Tempora/Adv3-0":"IIIe dimanche de l’Avent","Tempora/Adv4-0":"IVe dimanche de l’Avent"};
const PRINT_ORDINARY_FR={"AO.SM.B003":"Judica me, Deus (psaume 42)","AO.SM.B005":"Confiteor du célébrant","AO.SM.B006":"Misereatur tui — réponse au célébrant","AO.SM.B007":"Confiteor des servants et des fidèles","AO.SM.B010":"Versets avant la montée à l’autel","AO.SM.B013":"Ab illo benedicaris · Encensement","AO.SM.B017":"Dominus vobiscum — avant la collecte","AO.SM.B018":"Oremus — avant la collecte","AO.SM.B024":"Dominus vobiscum — Évangile","AO.SM.B028":"Dominus vobiscum — Offertoire","AO.SM.B029":"Oremus — Offertoire","AO.SM.B036":"Per intercessionem beati Michaelis · Encensement","AO.SM.B037":"Lavabo inter innocentes (psaume 25)","AO.SM.B041":"Per omnia sæcula sæculorum — conclusion de la secrète","AO.SM.B042":"Dominus vobiscum — Préface","AO.SM.B048":"Memento, Domine — Les vivants","AO.SM.B052":"Qui pridie · Consécration de l’Hostie","AO.SM.B053":"Simili modo · Consécration du Calice","AO.SM.B057":"Memento etiam, Domine — Les défunts","AO.SM.B061":"Per omnia sæcula sæculorum — conclusion du Canon","AO.SM.B065":"Per omnia sæcula sæculorum — conclusion du Libera nos","AO.SM.B073":"Domine, non sum dignus — Célébrant","AO.SM.B074":"Communion du célébrant — Sainte Hostie","AO.SM.B076":"Communion du célébrant — Précieux Sang","AO.SM.B077":"Second Confiteor avant la communion — coutume locale facultative","AO.SM.B078":"Misereatur vestri — second Confiteor facultatif","AO.SM.B079":"Indulgentiam — second Confiteor facultatif","AO.SM.B081":"Domine, non sum dignus — Fidèles","AO.SM.B086":"Dominus vobiscum — avant la postcommunion","AO.SM.B087":"Oremus — avant la postcommunion","AO.SM.B089":"Dominus vobiscum — avant le renvoi","AO.SM.B093":"Dominus vobiscum — Dernier Évangile","AO.SM.B095":"In principio erat Verbum · Dernier Évangile","AO.SM.B096":"Sermon / Homélie"};
const PRINT_COLOR_FR={White:"Blanc",Black:"Noir",Violet:"Violet",Purple:"Violet",Red:"Rouge",Green:"Vert",Rose:"Rose",Gold:"Or"};
function printFeastName(p){
 if(S.lang!=="fr")return p.name;
 if(p.nameFr&&p.nameFr!==p.name)return p.nameFr;
 return PRINT_FEAST_FR[p.sourcePath]||p.nameFr||p.name;
}
function printBlockTitle(x,seasonal){
 const b=x.b;if(b.titleT)return b.titleT;
 if(b.slot)return seasonal&&b.slot==="GOSPEL"&&b.title!==b.slot?b.title:T(...SLOT_L[b.slot]);
 return S.lang==="fr"?(PRINT_ORDINARY_FR[b.id]||b.title):b.title;
}
const printAction=u=>/^\[[^\]]+\]$/.test(String(u.la||"").trim());
let printReturn=null;
function renderPrint(){
  buildSeq();document.documentElement.dataset.paper=S.pr.paper;document.documentElement.dataset.printInk=S.pr.ink;let ps=document.getElementById("mrPage");if(!ps){ps=document.createElement("style");ps.id="mrPage";document.head.appendChild(ps)}ps.textContent=`@page{size:${S.pr.paper==="a4"?"A4":"A5"};margin:${S.pr.paper==="a4"?"16mm 15mm":S.pr.paper==="book"?"12mm 10mm 14mm":"12mm 11mm"}}@page{@bottom-center{content:counter(page);font:9pt serif;color:#111}}`;root.classList.add("print");$("#nav").innerHTML="";if(!dock.hidden)dock.hidden=true;
  const pr=printable(),body=$("#body");
  $("#ttl").innerHTML=`<span class="eyb">${T("MASS SHEET","FEUILLE DE MESSE")}</span><b>${T("Print","Imprimer")}</b>`;
  $("#bar").innerHTML=`<div class="mr-printbar"><button class="mr-done" data-a="doPrint">${T("Print or save as PDF","Imprimer ou enregistrer en PDF")}</button><button class="mr-link" data-a="exitPrint">${T("Back to the Mass","Retour à la messe")}</button><span id="printStatus" role="status"></span></div>`;
  if(!pr.ok){body.innerHTML=`<p class="mr-note warn">${esc(pr.why)}</p>`;return}
  const name=printFeastName(P);
  const full=S.pr.scope==="full";
  const blocks=SEQ.filter(x=>!x.omitted&&(full?x.b.extra!=="end"&&x.units.some(u=>u.la||u.v||u.rub||u.head||u.note):seasonalPrintBlock(x,P.sourcePath)));
  const seasonal=P.sourcePath==="Tempora/Quadp3-3"||P.sourcePath==="Tempora/Quad6-0r";
  const col=(u)=>{if(printAction(u))return `<p class="mr-rub" data-print-action="${esc(u.c)}" lang="${esc(u.vLang||S.lang)}">${esc(u.v||u.la)}</p>`;if(u.note)return `<p class="ps-note">${esc(u.note)}</p>`;if(u.head)return `<h3>${esc(u.head)}</h3>`;if(u.rub)return `<p class="mr-rub">${esc(u.rub)}</p>`;const role=u.passionRole?`<small>${u.passionRole==="J"?T("Christ","Le Christ"):u.passionRole==="C"?T("Narrator","Le narrateur"):T("Other voices","Autres voix")}</small>`:"";const la=(S.view!=="vern"||!u.v)&&u.la?`<div lang="la"><p>${br(u.la)}</p></div>`:"";const v=S.view!=="la"&&u.v?`<div lang="${u.vLang}"><p>${br(u.v)}</p></div>`:"";return `${role}<div data-print-cue="${esc(u.c)}" class="ps-u${S.face==="side"&&la&&v?" side":""}">${la}${v}</div>`};
  body.innerHTML=`<article class="ps" data-print-scope="${full?"full":"proper"}"><header><small>${esc(fmtDate(S.date))}</small><h1>${esc(name)}</h1><p>${esc(S.lang==="fr"?String(P.rank||"").replace(/^I class$/,"Ire classe").replace(/^([IV]+) class$/,"$1e classe"):P.rank||"")} · ${esc(S.lang==="fr"?(PRINT_COLOR_FR[P.color]||P.color||""):P.color||"")}</p>${P.commemorations?.length?`<p><i>${T("Commemorations","Commémoraisons")}: ${esc(P.commemorations.join("; "))}</i></p>`:""}</header>
   ${(P.source?.reviewOnly||SEQ.some(x=>x.b.extra==="ash-rite"))?`<p class="mr-note warn">${T("Review candidate — textual and ceremonial approval pending.","Version de révision — validation textuelle et cérémonielle en attente.")}</p>`:""}
   ${blocks.map(x=>`<section data-print-block="${esc(x.b.id)}"><h2>${esc(printBlockTitle(x,seasonal))}</h2>${x.units.filter(u=>u.la||u.v||(full||seasonal)&&(u.rub||u.head||full&&u.note)).map(col).join("")}</section>`).join("")}
   <footer><p>${esc(full?T(...FULL_PRINT_NOTE):seasonal?T("Mass Proper with selected seasonal texts and notes; not the complete Ordinary or a full ceremonial manual.","Propre de la messe avec les textes et indications saisonniers sélectionnés ; ni l’Ordinaire intégral ni un cérémonial complet."):T(...PRINT_NOTE))}</p><p>Missale Romanum 1962 · ${esc(P.sourcePath||"")} · Ad Orientem</p></footer></article>`;
  body.scrollTop=0;
}
/* ---------- votive Mass panel ---------- */
async function votivePanel(){
  const I=await loadVIdx();const name=DAY?(S.lang==="fr"&&DAY.nameFr&&DAY.nameFr!==DAY.name?DAY.nameFr:DAY.name):"";
  const rows=await Promise.all(I.votives.map(v=>votiveFor(v.id)));
  const cls4=DAY?.rank==="IV class";
  const g=Object.entries(I.groups).map(([gk,gl])=>{const rs=rows.filter(r=>r&&r.v.group===gk);if(!rs.length)return "";
    return `<div class="mr-row"><span class="eyb">${esc(T(gl.en,gl.fr).toUpperCase())}</span><ul class="mr-vot">${rs.map(r=>`<li>${r.ok?`<button class="mr-vbtn${S.votive===r.id?" on":""}" data-a="votiveOn" data-v="${r.id}" aria-pressed="${S.votive===r.id}"><b>${esc(T(r.v.title.en,r.v.title.fr))}</b><small>${S.votive===r.id?T("Open now","Ouverte"):T("Open this votive Mass","Ouvrir cette messe votive")}${r.gloria?" · Gloria":""}${r.cov[S.lang]?"":" · "+T("","pièces en anglais")}</small></button>`:`<div class="mr-voff"><b>${esc(T(r.v.title.en,r.v.title.fr))}</b><small>${esc(cls4?r.why:T("Not permitted today","Non permise aujourd’hui"))}</small></div>`}</li>`).join("")}</ul></div>`}).join("");
  
  openSheet(`<h2>${T("Votive Mass","Messe votive")}</h2>
   <div class="mr-row"><span class="eyb">${T("MASS OF THE DAY","MESSE DU JOUR")}</span>${S.votive?`<button class="mr-vbtn" data-a="votiveOff"><b>${esc(name)}</b><small>${T("Back to the Mass of the day","Revenir à la messe du jour")}</small></button>`:`<p class="mr-sel">${esc(name)} ✓</p>`}</div>
   <div class="mr-row"><p>${cls4?T("Today is a IV-class day: an ordinary votive Mass (IV class) may be said for a just cause. The choice is the celebrant’s; follow the Mass your church announces.","Aujourd’hui est un jour de IVe classe : une messe votive ordinaire (IVe classe) peut être dite pour une juste cause. Le choix revient au célébrant ; suivez la messe annoncée par votre église."):T(`Today is ${DAY?.rank||""}: ordinary votive Masses (IV class) are not permitted (RG 387–389).`,`Aujourd’hui : ${(DAY?.rank||"").replace("class","classe")}. Les messes votives ordinaires (IVe classe) ne sont pas permises (RG 387–389).`)}</p></div>
   ${g}
   <div class="mr-row"><p class="mr-note">${T("Texts from the Missal sources (Missale Meum · Divinum Officium) through the app’s proper resolver. Masses whose English text is not in the sources stay closed.","Textes tirés des sources du missel (Missale Meum · Divinum Officium) par le résolveur de propres de l’application. Les messes dont le texte anglais manque dans les sources restent fermées.")}</p></div>`);
}

/* ---------- events ---------- */
document.addEventListener("click",async e=>{
  const el=e.target.closest("[data-a],#back,#more");if(!el)return;
  if(el.id==="back"){if(S.print&&printReturn)return document.querySelector('[data-a="exitPrint"]').click();if(sheet.classList.contains("on"))return closeSheet();if(S.scholaFocus)return exitScholaFocus();return window.AO?AO.back():history.back()}
  if(el.id==="more")return optionsSheet();
  const a=el.dataset.a,v=el.dataset.v;
  if(a==="close")return closeSheet();
  if(a==="next"&&S.i<CARDS.length-1){S.formAnchor=null;S.i++;return render()}
  if(a==="prev"&&S.i>0){S.formAnchor=null;S.i--;return render()}
  if(a==="jump")return jumpSheet();
  if(a==="go"){S.formAnchor=null;const t=+v;if(S.form==="SUNG"&&S.dock&&S.mode==="live"){if(S.sch==null)S.sch=S.i;S.pin=S.sch!==t}S.i=t;closeSheet();if(S.mode==="missal"){S.mode="live"}return render()}
  if(a==="rejoin"){if(!S.pin)return;S.pin=false;S.sch=S.i;return drawDock()}
  if(a==="dcol"){S.dockCol=!S.dockCol;return drawDock()}
  if(a==="folio")return window.AO&&AO.go(el.dataset.k,{depth:v,lang:S.lang});
  if(a==="opt1"){S[el.dataset.k]=v==="true";return render()}
  if(a==="form"){if(S.scholaFocus||S.form===v||P?.sourcePath==="Tempora/Quad6-4r"&&v==="LOW")return;const anchor=currentReaderAnchor();S.form=v;buildSeq();S.i=findFormAnchor(anchor);S.sch=null;S.pin=false;return render(anchor)}
  if(a==="mode"){if(S.scholaFocus||S.mode===v||!["simple","live","missal"].includes(v))return;const anchor=currentReaderAnchor();switchReaderMode(v,anchor);return render(anchor)}
  if(a==="fi"){S.formAnchor=null;S.fi=+v;await loadDay();S.i=0;S.sch=null;S.pin=false;return render()}
  if(a==="ember"&&P?.sourcePath==="Tempora/Adv3-6"){S.formAnchor=null;S.emberShort=v==="short";S.i=0;S.sch=null;S.pin=false;return render()}
  if(a==="opt"){const k=el.dataset.k;const anchor=currentReaderAnchor();S[k]=v==="true"?true:v==="false"?false:v;savePrefs();if(k==="mandatum"||k==="mandatumParticipant"||k==="htJoining"){buildSeq();S.i=findFormAnchor(anchor);render(anchor)}else render();return optionsSheet()}
  if(a==="nota")return notaSheet(v);
  if(a==="votiveOn"){if(P?.sourcePath==="Tempora/Quad6-4r")return;S.votive=v;closeSheet();await loadDay();S.i=0;return render()}
  if(a==="votiveOff"){S.votive=null;closeSheet();await loadDay();S.i=0;return render()}
  if(a==="showOmit"){S.shown.add(v);return render()}
  if(a==="catena"){const p=catenaPassage();if(!p)return;const m=await import("../scripture/catena-ui.js");m.ensureCatenaCss();return m.openCatenaDrawer(p,{lang:S.lang,tabbar:false})}
  if(a==="hideOmit"){S.shown.delete(v);return render()}
  if(a==="sheetPanel")return sheetPanel();
  if(a==="votivePanel")return votivePanel();
  if(a==="pr"){S.pr[el.dataset.k]=v;return sheetPanel()}
  if(a==="makeSheet"){
    if(!printable().ok)return;closeSheet();
    printReturn={mode:S.mode,view:S.view,face:S.face,i:S.i,sch:S.sch,pin:S.pin,anchor:currentReaderAnchor()};
    S.print=true;S.mode="missal";S.view=S.pr.view;S.face=S.pr.face;
    if(window.AO){AO.guard&&AO.guard({on:false});AO.inner&&AO.inner(true)}return render();
  }
  if(a==="doPrint"){
    if(!window.AO?.embedded)return window.print();
    const article=$(".ps");if(!article)return;
    const popup=window.open("","_blank");
    if(!popup){$("#printStatus").textContent=T("Allow pop-ups to open the printable document.","Autorisez les fenêtres contextuelles pour ouvrir le document imprimable.");return}
    const d=popup.document;
    const css=[...document.querySelectorAll('link[rel="stylesheet"]')].map(n=>'<link rel="stylesheet" href="'+esc(n.href)+'">').join("");
    d.open();d.write('<!doctype html><html lang="'+esc(S.lang)+'" data-paper="'+esc(S.pr.paper)+'" data-print-ink="'+esc(S.pr.ink)+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(printFeastName(P))+'</title>'+css+'<style>'+$("#mrPage").textContent+'html,body{display:block!important;background:white!important;color:#111}.ps{max-width:900px;margin:0 auto;box-shadow:none}.print-tools{padding:12px;text-align:center;background:#eee}.print-tools button{padding:8px 18px;border:1px solid #888}@media print{.print-tools{display:none!important}.ps{max-width:none}}</style></head><body><div class="print-tools"><button id="printNow" disabled>'+esc(T("Print or save as PDF","Imprimer ou enregistrer en PDF"))+'</button></div>'+article.outerHTML+'</body></html>');d.close();
    const button=d.getElementById("printNow");button.addEventListener("click",()=>popup.print());
    const ready=()=>Promise.resolve(d.fonts?.ready).then(()=>{button.disabled=false;});
    if(d.readyState==="complete")ready();else popup.addEventListener("load",ready,{once:true});
    return;
  }
  if(a==="exitPrint"){
    if(printReturn){const saved=printReturn;printReturn=null;S.print=false;window.AO&&AO.inner&&AO.inner(!!S.scholaFocus);Object.assign(S,{mode:saved.mode,view:saved.view,face:saved.face,i:saved.i,sch:saved.sch,pin:saved.pin});root.classList.remove("print");delete document.documentElement.dataset.paper;delete document.documentElement.dataset.printInk;$("#mrPage")?.remove();return render(saved.anchor)}
    return window.AO&&AO.embedded?AO.back():(history.length>1?history.back():location.href="mass.html?"+new URLSearchParams({date:S.date,lang:S.lang,fi:S.fi??"",form:S.form==="LOW"?"low":S.solemn?"solemn":"cantata"}))
  }
  if(a==="schola"){closeSheet();return S.scholaFocus?exitScholaFocus():enterScholaFocus()}
  if(a==="rite"){closeSheet();return window.AO&&AO.go(v,{})}
});
document.addEventListener("keydown",e=>{if(!P||S.mode==="missal"||sheet.classList.contains("on"))return;if(e.key==="ArrowRight"&&S.i<CARDS.length-1){S.formAnchor=null;S.i++;render()}if(e.key==="ArrowLeft"&&S.i>0){S.formAnchor=null;S.i--;render()}});
let tx=null;$("#body").addEventListener("touchstart",e=>{tx=e.touches[0].clientX},{passive:true});
$("#body").addEventListener("touchend",e=>{if(tx==null||S.mode==="missal")return;const dx=e.changedTouches[0].clientX-tx;tx=null;if(Math.abs(dx)>70){if(dx<0&&S.i<CARDS.length-1)S.i++;else if(dx>0&&S.i>0)S.i--;else return;S.formAnchor=null;render()}},{passive:true});
if(window.AO){AO.chrome({tabbar:false,screen:"mass"});AO.on(m=>{if(m.type==="settings"&&m.lang&&m.lang!==S.lang){S.lang=m.lang;render()}if(m.type==="back"){if(sheet.classList.contains("on"))closeSheet();else if(S.print&&printReturn)document.querySelector('[data-a="exitPrint"]')?.click();else if(S.scholaFocus)exitScholaFocus()}});AO.ready&&AO.ready()}
await Promise.all([loadDay(),loadPS()]);render();
if(Q.scholaFocus==="1"&&P&&S.form==="SUNG"&&!S.print)enterScholaFocus();
if(P&&S.panel==="votive"&&!S.print)votivePanel();
addEventListener("resize",()=>{if(!dock.hidden)drawDock()});
window.__mass={S,get SEQ(){return SEQ},get CARDS(){return CARDS},get P(){return P},dockModel};
