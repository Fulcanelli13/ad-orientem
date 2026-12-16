/* Formation hub — the five tracks of the v1.0 blueprint (Pillar 6). Counts are read from the generated corpora
   (src/learn/data/*.json, built by tools/build_formation_data.mjs); labels say when a corpus is a repo draft. */
const Q=(window.AO&&AO.params)||Object.fromEntries(new URLSearchParams(location.search));
const S={lang:Q.lang==="fr"?"fr":"en"};
const T=(en,fr)=>S.lang==="fr"?fr:en,$=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
const COUNTS={catechism:55,apologetics:60,crisis:81,baq:26,massstudy:8,spiritual:14,ethics:147,tradlife:11,customs:36,saints:310};
const RS={catechism:1,apologetics:1,crisis:1,baq:1,spiritual:1};
const mod=(go,p,en,fr,sen,sfr,tag)=>`<button class="lf-mod" data-go="${go}" data-p='${esc(JSON.stringify(p||{}))}'><span class="tx"><b>${esc(T(en,fr))}${tag?`<span class="lf-tag ${tag==="draft"?"rs":""}">${tag==="draft"?T("DRAFT","BROUILLON"):esc(tag)}</span>`:""}</b><small>${esc(T(sen,sfr))}</small></span><span class="ch" aria-hidden="true">›</span></button>`;
const study=(c,en,fr,sen,sfr)=>mod("study",{c},en,fr,sen,sfr,RS[c]?"draft":null);
const cer=[["tenebrae","Tenebrae","Ténèbres"],["candlemas","Candlemas","Chandeleur"],["ashes","Ash Wednesday","Mercredi des Cendres"],["palms","Palm Sunday","Rameaux"],["holythursday","Holy Thursday","Jeudi saint"],["goodfriday","Good Friday","Vendredi saint"],["vigil","Easter Vigil","Vigile pascale"],["corpus","Corpus Christi","Fête-Dieu"],["forty","Forty Hours","Quarante-Heures"],["rogations","Rogations","Rogations"],["absolution","Absolution","Absoute"]];
const sac=[["baptism","Baptism","Baptême"],["confirmation","Confirmation","Confirmation"],["communion","Holy Eucharist","Sainte Eucharistie"],["confession","Penance","Pénitence"],["extreme","Extreme Unction","Extrême-onction"],["orders","Holy Orders","Ordre"],["matrimony","Matrimony","Mariage"]];
const grid=list=>`<div class="lf-grid">${list.map(([r,en,fr])=>`<button class="lf-chipb" data-go="${r}">${esc(T(en,fr))}</button>`).join("")}</div>`;
function render(){
  document.documentElement.lang=S.lang;
  $("#body").innerHTML=`<span class="eyb">${T("FORMATION","FORMATION")}</span><h1 class="lf-h">${T("Learn the Faith","Apprendre la foi")}</h1>
  <p class="lf-intro">${T("Six tracks, each built from the repository’s own sources. Drafts are marked as drafts.","Six parcours, chacun tiré des sources du dépôt. Les brouillons sont signalés comme tels.")}</p>
  <div class="lf-search"><button class="lf-link" data-go="glossary" style="flex:1"><b>${T("Glossary","Glossaire")}</b><small>${T("450 terms · 350 Latin words · 80 phrases","450 termes · 350 mots latins · 80 expressions")}</small></button></div>

  ${mod("guides",{},"The Three Guides","Les trois guides","St Pius X · Monsieur le Chanoine · The Sacristan — source-linked editorial dialogues","Saint Pie X · Monsieur le Chanoine · le Sacristain — dialogues éditoriaux avec références",T("REVIEW","RELECTURE"))}

  <section class="lf-track"><span class="eyb">${T("TRACK 1","PARCOURS 1")}</span><h2>${T("The Holy Mass & the ceremonies of the year","La sainte messe et les cérémonies de l’année")}</h2>
   ${study("massstudy","Understand the Mass","Comprendre la messe","Eight source-backed stages (Campion, O’Connell)","Huit étapes sourcées (Campion, O’Connell)")}
   ${mod("missal",{form:"low"},"The Mass, part by part","La messe, partie par partie","The whole Ordinary in the Missal reader, with postures and rubrics","Tout l’ordinaire dans le missel, avec attitudes et rubriques")}
   ${mod("study",{c:"tradlife",id:"LMR"},"Serving Low Mass","Servir la messe basse","The server’s responses, Latin and translation","Les répons du servant, latin et traduction")}
   <p class="lf-note">${T("The eleven ceremonies of the year","Les onze cérémonies de l’année")}</p>${grid(cer)}</section>

  <section class="lf-track"><span class="eyb">${T("TRACK 2","PARCOURS 2")}</span><h2>${T("Catechism & defence of the Faith","Catéchisme et défense de la foi")}</h2>
   ${study("catechism","Catechism of St Pius X","Catéchisme de saint Pie X","55 guided lessons, each claim with its witness","55 leçons guidées, chaque affirmation avec son témoin")}
   ${study("apologetics","Apologetics","Apologétique","60 questions in four parts: answer, objection, response, tradition","60 questions en quatre parties : réponse, objection, réplique, tradition")}
   ${study("baq","Biblical & patristic answers","Réponses bibliques et patristiques","26 disputed questions with their documents","26 questions disputées avec leurs documents")}
   ${study("crisis","Church crisis & controversies","Crise de l’Église et controverses","81 questions; 39 with text in the repository so far","81 questions ; 39 rédigées dans le dépôt à ce jour")}
   ${mod("catena",{},"The Fathers on the Gospels","Les Pères sur les Évangiles","Catena Aurea of St Thomas · 814 passages, verse by verse (English)","Catena Aurea de saint Thomas · 814 passages, verset par verset (en anglais)")}</section>

  <section class="lf-track"><span class="eyb">${T("TRACK 3","PARCOURS 3")}</span><h2>${T("The seven sacraments & Christian life","Les sept sacrements et la vie chrétienne")}</h2>
   ${grid(sac)}
   ${study("tradlife","Traditional Catholic life","La vie catholique traditionnelle","Serving at the altar and practices through the year","Le service de l’autel et les pratiques de l’année")}
   ${study("spiritual","The spiritual life","La vie spirituelle","14 lessons with a practice each (Tanquerey, St Francis de Sales)","14 leçons, chacune avec une pratique (Tanquerey, saint François de Sales)")}
   ${study("ethics","Moral & sexual ethics","Morale et éthique sexuelle","147 questions in 15 sections, with magisterial references","147 questions en 15 sections, avec références magistérielles")}</section>

  <section class="lf-track"><span class="eyb">${T("TRACK 4","PARCOURS 4")}</span><h2>${T("Sacred & liturgical Latin","Le latin sacré et liturgique")}</h2>
   ${mod("latin",{},"Latin for the Missal","Le latin du missel","40 lessons in 8 stages · 350 core words · exercises from the course","40 leçons en 8 étapes · 350 mots essentiels · exercices du cours")}
   ${mod("latin",{v:"cards"},"Word cards","Cartes de vocabulaire","The 350 core words, lesson by lesson","Les 350 mots essentiels, leçon par leçon")}
   ${mod("glossary",{v:"phrases"},"Liturgical phrases","Expressions liturgiques","80 attested phrases with translations","80 expressions attestées et leur traduction")}</section>

  <section class="lf-track"><span class="eyb">${T("TRACK 5","PARCOURS 5")}</span><h2>${T("Customs of the year · Saints & heroes","Coutumes de l’année · Saints et héros")}</h2>
   ${study("customs","Customs library","Bibliothèque des coutumes","36 customs by season, with today, continuing, approaching and later","36 coutumes par saison : aujourd’hui, en cours, bientôt, plus tard")}
   ${study("saints","Saints & heroes","Saints et héros","The 1962 sanctoral month by month, with feasts, novenas and paintings","Le sanctoral de 1962 mois par mois, avec fêtes, neuvaines et peintures")}</section>

  <section class="lf-track"><span class="eyb">${T("TRACK 6","PARCOURS 6")}</span><h2>${T("Apostolate","Apostolat")}</h2>
   <p>${T("Help with clarity and charity: 36 situations and 9 practical skills, each with its primary sources.","Aider avec clarté et charité : 36 situations et 9 compétences pratiques, chacune avec ses sources primaires.")}</p>
   ${mod("apostolate",{},"Apostolate","Apostolat","Answer, help, introduce the Faith, and practise","Répondre, aider, faire découvrir la foi et s’exercer")}
   <div class="lf-grid"><button class="lf-chipb" data-go="apostolate" data-p='{"fam":"AQ"}'>${T("Answer a question","Répondre à une question")}</button><button class="lf-chipb" data-go="apostolate" data-p='{"fam":"HS"}'>${T("Help someone return or begin","Aider à revenir ou commencer")}</button><button class="lf-chipb" data-go="apostolate" data-p='{"fam":"FH"}'>${T("Family & home","Famille & foyer")}</button><button class="lf-chipb" data-go="apostolate" data-p='{"fam":"TF"}'>${T("Teach the Faith","Transmettre la foi")}</button><button class="lf-chipb" data-go="apostolate" data-p='{"fam":"DV"}'>${T("Introduce a devotion","Introduire une dévotion")}</button><button class="lf-chipb" data-go="apostolate" data-p='{"fam":"WC"}'>${T("Work & social","Travail & vie sociale")}</button></div>
   ${mod("apostolate",{fam:"APF"},"Practical skills","Compétences pratiques","Listen, discern, explain, know your boundaries","Écouter, discerner, expliquer, connaître ses limites")}</section>

  <section class="lf-track"><button class="lf-mod" data-go="preferences"><span class="tx"><b>${T("Settings","Réglages")}</b><small>${T("Language, sacred art, Mass reader defaults, motion, offline packs, sources","Langue, art sacré, réglages de la messe, mouvement, packs hors ligne, sources")}</small></span><span class="ch">›</span></button></section>`;
}
document.addEventListener("click",e=>{const el=e.target.closest("[data-go]");if(!el)return;const p=el.dataset.p?JSON.parse(el.dataset.p):{};
  if(window.AO&&AO.go)AO.go(el.dataset.go,{...p,lang:S.lang});else{const map={study:"study.html",latin:"latin.html",glossary:"glossary.html",preferences:"settings.html",catena:"catena.html",guides:"guides.html",apostolate:"apostolate.html"};const u=map[el.dataset.go];if(u)location.href=u+"?"+new URLSearchParams({...p,lang:S.lang})}});
if(window.AO){AO.on(m=>{if(m.type==="settings"){if(m.lc)document.documentElement.dataset.lc=m.lc;if(m.lang&&m.lang!==S.lang){S.lang=m.lang;render()}}});AO.chrome({tabbar:true,tab:"formation"});AO.ready({module:"formation"})}
render();
