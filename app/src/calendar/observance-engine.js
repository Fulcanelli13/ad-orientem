/* Ad Orientem · observance engine (v1.1 prototype).
   Holy days of obligation, days of fast and abstinence and Ember days, computed from
   the date and the 1962 calendar, under two disciplines the person chooses in Settings:
   · "1917" — the 1917 Code of Canon Law, cc. 1247, 1250–1254 (the law in force with the 1962 books);
   · "1983" — the current Code, cc. 1246, 1250–1253.
   Region "univ" applies the universal list of holy days; "fr" the four kept in France
   (Christmas, Ascension, Assumption, All Saints). Bishops' conferences can transfer,
   dispense or substitute: every label says so, and nothing here replaces local law.
   Prefs: localStorage ao.prefs {holydays:"univ"|"fr", disc:"1917"|"1983"}. */
(function(){
 const pad=n=>String(n).padStart(2,"0");
 const ymd=d=>`${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())}`;
 const parse=id=>{const [y,m,d]=id.split("-").map(Number);return new Date(Date.UTC(y,m-1,d))};
 const add=(id,n)=>{const d=parse(id);d.setUTCDate(d.getUTCDate()+n);return ymd(d)};
 const wd=id=>parse(id).getUTCDay();
 function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451);const mo=Math.floor((h+l-7*m+114)/31),da=(h+l-7*m+114)%31+1;return `${y}-${pad(mo)}-${pad(da)}`}
 const off=(id)=>{const E=easter(+id.slice(0,4));return Math.round((parse(id)-parse(E))/864e5)};
 /* Holy days of obligation: 1917 CIC c. 1247 §1 = 1983 CIC c. 1246 §1 (same ten feasts). */
 const HOLY=[
  {k:"xmas",md:"12-25",en:"The Nativity of Our Lord",fr:"la Nativité du Seigneur",france:true},
  {k:"circ",md:"01-01",en:"The Octave Day of Christmas",fr:"l’octave de Noël",france:false},
  {k:"epi",md:"01-06",en:"The Epiphany",fr:"l’Épiphanie",france:false},
  {k:"joseph",md:"03-19",en:"St Joseph",fr:"saint Joseph",france:false},
  {k:"asc",e:39,en:"The Ascension",fr:"l’Ascension",france:true},
  {k:"corpus",e:60,en:"Corpus Christi",fr:"la Fête-Dieu",france:false},
  {k:"pp",md:"06-29",en:"Sts Peter and Paul",fr:"saints Pierre et Paul",france:false},
  {k:"asm",md:"08-15",en:"The Assumption",fr:"l’Assomption",france:true},
  {k:"allsaints",md:"11-01",en:"All Saints",fr:"la Toussaint",france:true},
  {k:"ic",md:"12-08",en:"The Immaculate Conception",fr:"l’Immaculée Conception",france:false}];
 function holyDay(id){const o=off(id);return HOLY.find(h=>h.md?id.slice(5)===h.md:o===h.e)||null}
 /* Ember days (RGMR 1960: Advent after the 3rd Sunday; Lent after the 1st Sunday; Pentecost week; September after the 3rd Sunday). */
 function emberDays(y){
  const E=easter(y),out=[];
  const push=(sun)=>{out.push(add(sun,3),add(sun,5),add(sun,6))};
  push(add(E,-42));push(add(E,49));
  let s=`${y}-09-01`;while(wd(s))s=add(s,1);push(add(s,14));
  let x=`${y}-12-24`;while(wd(x))x=add(x,-1);push(add(x,-7));
  return out;
 }
 const isEmber=id=>emberDays(+id.slice(0,4)).includes(id);
 function prefs(){try{const p=JSON.parse(localStorage.getItem("ao.prefs")||"{}");return {region:p.holydays==="fr"?"fr":"univ",disc:p.disc==="1983"?"1983":"1917"}}catch(e){return {region:"univ",disc:"1917"}}}
 /* rank: 1 = I class (treated as a solemnity under 1983 c. 1251) */
 function observe(id,{rank=null}={}){
  const P=prefs(),o=off(id),w=wd(id),h=holyDay(id);
  const lent=o>=-46&&o<=-1,sunday=w===0,ash=o===-46,gf=o===-2,ember=isEmber(id);
  const obliged=h?(P.region==="fr"?h.france:true):false;
  let fast=false,abst=false,why=null,lifted=null;
  if(P.disc==="1917"){
   const vigil=["12-24","10-31","08-14"].includes(id.slice(5))||o===48;
   const s2=ash||(lent&&(w===5||w===6))||ember||vigil;
   if(s2){fast=true;abst=true;why="c1252_2"}
   else if(lent&&!sunday){fast=true;why="c1252_3"}
   else if(w===5){abst=true;why="c1252_1"}
   if((sunday||obliged)&&!lent&&(fast||abst)){lifted=sunday?"sunday":"holyday";fast=false;abst=false;why="c1252_4"}
  }else{
   if(ash||gf){fast=true;abst=true;why="c1251_ag"}
   else if(w===5){if(rank===1){lifted="solemnity";why="c1251"}else{abst=true;why="c1251"}}
  }
  return {id,region:P.region,disc:P.disc,holy:h?{...h,obliged}:null,fast,abst,ember,lent,why,lifted};
 }
 const TX={
  obl:["Obligation","Précepte"],pen:["Penance","Pénitence"],
  holyU:["Holy day of obligation","Fête de précepte"],holyNo:["Not a day of obligation in France","Pas de précepte en France"],holyFr:["Holy day of obligation in France","Fête de précepte en France"],
  local:["Your bishops’ conference may transfer or dispense it.","Votre conférence épiscopale peut la reporter ou en dispenser."],
  fa:["Fast and abstinence","Jeûne et abstinence"],a:["Abstinence from meat","Abstinence de viande"],f:["Fast","Jeûne"],
  ember:["Ember day","Quatre-Temps"],
  lifted:{sunday:["No fast or abstinence: Sunday","Ni jeûne ni abstinence : dimanche"],holyday:["No abstinence: holy day of obligation","Pas d’abstinence : fête de précepte"],solemnity:["No abstinence: a I class feast (solemnity)","Pas d’abstinence : fête de Ire classe (solennité)"]},
  disc:{"1917":["1917 Code","Code de 1917"],"1983":["Current law","Droit actuel"]},
  ref:{c1252_1:"CIC 1917 c. 1252 §1",c1252_2:"CIC 1917 c. 1252 §2",c1252_3:"CIC 1917 c. 1252 §3",c1252_4:"CIC 1917 c. 1252 §4",c1251:"CIC 1983 c. 1251",c1251_ag:"CIC 1983 c. 1251",
   holy1917:"CIC 1917 c. 1247 §1",holy1983:"CIC 1983 c. 1246 §1"},
  check:["Check your parish for local rules.","Vérifiez les règles locales auprès de votre paroisse."]};
 const L=()=>{try{return (window.L||document.documentElement.lang)==="fr"?1:0}catch(e){return 0}};
 const tx=(k)=>TX[k][L()];
 function labels(O,lang){
  const i=lang?(lang==="fr"?1:0):L(),r={};
  if(O.holy){r.holy=O.region==="fr"?(O.holy.obliged?TX.holyFr[i]:TX.holyNo[i]):TX.holyU[i];r.holyName=i?O.holy.fr:O.holy.en;r.holyRef=O.disc==="1983"?TX.ref.holy1983:TX.ref.holy1917}
  r.pen=O.fast&&O.abst?TX.fa[i]:O.abst?TX.a[i]:O.fast?TX.f[i]:null;
  r.lifted=O.lifted?TX.lifted[O.lifted][i]:null;
  r.ember=O.ember?TX.ember[i]:null;r.disc=TX.disc[O.disc][i];r.ref=O.why?TX.ref[O.why]:null;
  return r;
 }
 window.AO_OBS={observe,labels,holyDay,isEmber,emberDays,prefs,TX,easter};
})();
