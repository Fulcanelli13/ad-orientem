/* Track 4 · Latin for the Missal — the repo's Latin course v2 (40 lessons in 8 stages, 350 core words).
   Grading, localisation and choice order are the repo's own functions (src/learn/repo/latin-course.js,
   latin-course-v2-data.js, copied unchanged); lesson content is data/learn/latin-course-lessons/*.json bundled by stage. */
import {localizeLatinLesson,localizeLatinExercise,gradeLatinExercise} from "./repo/latin-course.js";
import {latinVocabularyRows,latinPassageGlosses,latinCheckpointStatus,latinCaseRows,latinChoiceOrder} from "./repo/latin-course-v2-data.js";
const Q=(window.AO&&AO.params)||Object.fromEntries(new URLSearchParams(location.search));
const S={lang:Q.lang==="fr"?"fr":"en",view:Q.v==="cards"?"cards":"home",stage:null,lesson:Q.lesson?+Q.lesson:null,fb:new Map(),resp:new Map(),card:0,flip:false,upto:40,order:null,C:null,stages:new Map()};
const DONE_KEY="ao.latin.done.v1";
const DONE=(()=>{try{const a=JSON.parse(localStorage.getItem(DONE_KEY)||"[]");return new Set(Array.isArray(a)?a:[])}catch{return new Set()}})();
const saveDone=()=>{try{localStorage.setItem(DONE_KEY,JSON.stringify([...DONE].sort((a,b)=>a-b)))}catch{}};
const T=(en,fr)=>S.lang==="fr"?fr:en,$=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
const tokenCanon=v=>String(v??"").replace(/^[^A-Za-zÀ-ÖØ-öø-ÿĀ-žÆŒæœ]+|[^A-Za-zÀ-ÖØ-öø-ÿĀ-žÆŒæœ]+$/g,"");
const L=o=>o==null?"":typeof o==="string"?o:(S.lang==="fr"?(o.fr??o.en):o.en)??"";
const stageOf=n=>S.C.lessonTitles[n].stage;
async function stageData(st){if(!S.stages.has(st))S.stages.set(st,await fetch(`src/learn/data/latin/stage-${st}.json`).then(r=>r.json()));return S.stages.get(st)}
async function lessonData(n){return (await stageData(stageOf(n))).find(l=>l.lesson===n)}
function top(eyb,title){$("#ttl").innerHTML=`<span class="eyb">${esc(eyb)}</span><b>${esc(title)}</b>`}
function homeV(){top(T("FORMATION · LATIN","FORMATION · LATIN"),T("Latin for the Missal","Le latin du missel"));
  const st=S.C.course.stages;
  $("#body").innerHTML=`<p class="lf-intro">${T("Missal-first Latin: every lesson starts from authentic text of the 1962 Missal, then the grammar it needs.","Un latin tiré du missel : chaque leçon part d’un texte authentique du missel de 1962, puis de la grammaire qu’il demande.")}</p>
   <button class="lf-link" data-a="cards"><b>${T("Word cards","Cartes de vocabulaire")}</b><small>${T("350 core words","350 mots essentiels")}</small></button>
   ${st.map(s=>{const [a,b]=s.lessons,ls=Array.from({length:(b??a)-a+1},(_,i)=>a+i);return `<section class="lf-track"><span class="eyb">${T("STAGE","ÉTAPE")} ${s.stage}</span><h2>${esc(s.title)}</h2>${ls.map(n=>{const t=S.C.lessonTitles[n];return `<button class="lf-mod" data-lesson="${n}"><span class="tx"><b>${T("Lesson","Leçon")} ${n} · ${esc(L({en:t.en,fr:t.fr}))}${DONE.has(n)?`<span class="lf-tag" aria-label="${esc(T("Completed","Terminée"))}">✓</span>`:""}</b><small>${esc(L(t.g))}</small></span><span class="ch">›</span></button>`}).join("")}</section>`}).join("")}
   ${S.lang==="fr"?`<p class="lf-note">Les intitulés d’étape sont en anglais dans le dépôt.</p>`:""}
   <p class="lf-note">${T("Lessons are marked “production draft, validated” in the repository.","Les leçons sont marquées « brouillon de production, validé » dans le dépôt.")}</p>`;
  $("#nav").hidden=true}
function exerciseHTML(L0,e){const loc=localizeLatinExercise(e,S.lang),fb=S.fb.get(e.id),r=S.resp.get(e.id);
  let body="";const t=e.exerciseType;
  if(t==="multiple_choice"||t==="syllable_select"){const ord=latinChoiceOrder(e);body=ord.map(i=>{const v=e.options[i],lab=(loc.options||e.options)[i];const cls=fb?(v===e.expectedAnswer||(e.acceptedVariants||[]).includes(v)?" ok":r===v?" no":""):"";return `<button class="lf-opt${cls}${r===v?" sel":""}" data-ex="${e.id}" data-v="${esc(v)}" aria-pressed="${r===v}">${esc(lab)}</button>`}).join("")}
  else if(t==="token_select"||t==="passage_analysis"&&typeof e.stimulus==="string"&&Array.isArray(e.expectedAnswer)){const toks=String(e.stimulus).split(/\s+/).filter(Boolean);const sel=r||[];
    body=`<div class="lf-tok">${toks.map((w,i)=>`<button class="lf-opt${sel.includes(i)?" sel":""}" style="display:inline-block;width:auto;min-width:44px;margin:3px" data-tok="${e.id}" data-i="${i}" aria-pressed="${sel.includes(i)}" lang="la">${esc(w)}</button>`).join("")}</div>`}
  else if(t==="matching"){const vals=Object.values(e.expectedAnswer);const lab=new Map(Object.entries(e.expectedAnswer).map(([k,v])=>[v,loc.matches[k]??v]));const rr=r||{};
    body=Object.keys(e.expectedAnswer).map(k=>`<label class="lf-row" style="display:flex;gap:8px;align-items:center;padding:6px 0"><span lang="la" style="flex:1;font-style:italic">${esc(loc.matchKeys[k])}</span><select data-match="${e.id}" data-k="${esc(k)}" style="min-height:44px;max-width:60%;background:#101821;color:inherit;border:1px solid rgba(255,255,255,.2);border-radius:10px;padding:0 8px;font:16px var(--ao-serif)"><option value="">—</option>${vals.slice().sort().map(v=>`<option value="${esc(v)}" ${rr[k]===v?"selected":""}>${esc(lab.get(v))}</option>`).join("")}</select></label>`).join("")}
  else if(t==="short_answer"){body=`<div class="lf-search"><input data-short="${e.id}" value="${esc(r||"")}" autocapitalize="off" autocomplete="off" spellcheck="false" aria-label="${esc(T("Your answer","Votre réponse"))}"></div>`}
  else if(t==="read_aloud_model"||t==="passage_analysis"){body=`<p class="la" lang="la">${esc(e.stimulus||"")}</p><button class="lf-opt" data-self="${e.id}">${T("Show the model","Voir le modèle")}</button>`}
  const canCheck=!["read_aloud_model"].includes(t)&&!(t==="passage_analysis"&&!Array.isArray(e.expectedAnswer));
  const res=fb?(fb.selfCheck?`<div class="lf-fb">${T("Model","Modèle")}: ${esc(typeof loc.answerGuide==="string"?loc.answerGuide:(loc.modelGuide||JSON.stringify(loc.answerGuide)))}${(loc.requiredChecks||[]).length?`<br>${esc(loc.requiredChecks.join(" · "))}`:""}</div>`:`<div class="lf-fb"><b>${fb.correct?T("Right.","Juste."):T("Not yet.","Pas encore.")}</b> ${esc(loc.explanation)}</div>`):"";
  return `<div class="lf-card" id="ex-${e.id}"><p><b>${esc(loc.prompt)}</b></p>${e.stimulus&&!["token_select","read_aloud_model","passage_analysis"].includes(t)?`<p class="la" lang="la" style="font-style:italic">${esc(Array.isArray(e.stimulus)?e.stimulus.join(" · "):e.stimulus)}</p>`:""}${body}
   ${!fb&&loc.hint?`<details><summary class="lf-note" style="min-height:44px;display:flex;align-items:center">${T("Hint","Indice")}</summary><p class="lf-note">${esc(loc.hint)}</p></details>`:""}
   ${canCheck&&!fb?`<button class="lf-opt" data-check="${e.id}" style="text-align:center;border-color:var(--ao-gold)">${T("Check","Vérifier")}</button>`:""}${res}</div>`}
async function lessonV(){const n=S.lesson,Ld=await lessonData(n),loc=localizeLatinLesson(Ld,S.lang);
  top(`${T("LESSON","LEÇON")} ${n} · ${T("STAGE","ÉTAPE")} ${Ld.stage.number}`,loc.title);
  const cases=latinCaseRows(Ld),vocab=latinVocabularyRows(Ld,S.lang),cp=latinCheckpointStatus(Ld,S.fb);
  if(cp.applicable&&cp.passed&&!DONE.has(n)){DONE.add(n);saveDone();}
  const blocks=(Ld.learningBlocks||[]).map(b=>`<section class="lf-blk"><h3>${esc(S.lang==="fr"?b.localization?.fr?.title||b.title:b.title)}</h3><p>${esc(L(b.learnerCopy))}</p></section>`).join("");
  $("#body").innerHTML=`<p class="q" style="font-style:italic;color:var(--ao-mu)">${esc(loc.grammarFocus)}</p><p class="lf-note">${esc(loc.readingOutcome)}</p>
   ${loc.objectives.length?`<details class="lf-grp"><summary>${T("Objectives","Objectifs")}<span>${loc.objectives.length}</span></summary><ul>${loc.objectives.map(o=>`<li>${esc(o)}</li>`).join("")}</ul></details>`:""}
   ${blocks}
   ${cases.length?`<section class="lf-blk"><h3>${T("The cases","Les cas")}</h3><table class="lf-tbl"><tr><th>${T("Case","Cas")}</th><th>${T("Status","Statut")}</th></tr>${cases.map(c=>`<tr><td>${esc(c.case)}</td><td>${esc(c.status)}</td></tr>`).join("")}</table></section>`:""}
   ${(Ld.authenticPassages||[]).map(p=>{const gl=latinPassageGlosses(Ld,p,S.lang);return `<section class="lf-blk"><h3>${T("From the Missal","Tiré du missel")}</h3><p class="la" lang="la">${esc(p.instructionalDisplay||p.sourceLatin)}</p><p>${esc(L(p.translation))}</p>${gl.length?`<p class="lf-note">${gl.map(g=>`<i lang="la">${esc(g.lemma)}</i> ${esc(g.gloss)}`).join(" · ")}</p>`:""}</section>`}).join("")}
   ${vocab.length?`<section class="lf-blk"><h3>${T("New words","Mots nouveaux")}</h3><table class="lf-tbl">${vocab.map(v=>`<tr><td lang="la"><i>${esc(v.lemma)}</i></td><td>${esc(v.gloss)}</td></tr>`).join("")}</table></section>`:""}
   <section class="lf-blk"><h3>${T("Practice","Exercices")}</h3>${cp.applicable?`<p class="lf-note">${T("Checkpoint","Contrôle")}: ${cp.correct}/${cp.required} ${T("needed","requis")}${cp.passed?" · "+T("passed","réussi"):""}</p>`:""}
    ${(Ld.exercises||[]).map(e=>exerciseHTML(Ld,e)).join("")}</section>
   <p class="lf-src">${(Ld.sources||[]).map(s=>`<span>${esc([s.work,s.section].filter(Boolean).join(" · "))}</span>`).join("")}</p>`;
  $("#nav").hidden=false;$("#nav").innerHTML=`<button data-a="prevL" ${n<=1?"disabled":""} aria-label="${T("Previous lesson","Leçon précédente")}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg></button><span>${n} / 40</span><button data-a="nextL" ${n>=40?"disabled":""} aria-label="${T("Next lesson","Leçon suivante")}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 5l7 7-7 7"/></svg></button>`}
function cardsV(){const raw=S.C.vocab.filter(v=>v.n<=S.upto);const V=S.order&&S.order.length===raw.length?S.order.map(i=>raw[i]):raw;S.card=Math.min(S.card,V.length-1);const v=V[S.card];top(T("LATIN · WORD CARDS","LATIN · CARTES"),`${S.card+1} / ${V.length}`);
  $("#body").innerHTML=`<div class="lf-row" style="display:flex;align-items:center;gap:8px"><label style="display:flex;align-items:center;gap:8px;flex:1;min-width:0"><span style="flex:1">${T("Words up to lesson","Mots jusqu’à la leçon")}</span><select id="upto" style="min-height:44px;background:#101821;color:inherit;border:1px solid rgba(255,255,255,.2);border-radius:10px;padding:0 8px;font:16px var(--ao-serif)">${Array.from({length:40},(_,i)=>`<option ${S.upto===i+1?"selected":""}>${i+1}</option>`).join("")}</select></label><button type="button" data-a="shuffle" aria-pressed="${!!S.order}" style="min-height:44px;padding:0 12px;border-radius:10px;border:1px solid rgba(201,173,120,.4);background:${S.order?"rgba(201,173,120,.16)":"transparent"};color:var(--ao-gold2);font:500 14px var(--ao-serif);white-space:nowrap">${T("Shuffle","Mélanger")}</button></div>
   <button class="lf-flash" data-a="flip" aria-live="polite"><span><b lang="la">${esc(v.l)}</b><small>${S.flip?esc(L(v.g))+" · "+esc(v.p):T("Tap to show the meaning","Touchez pour voir le sens")}</small><br><small>${T("Lesson","Leçon")} ${v.n}</small></span></button>`;
  $("#nav").hidden=false;$("#nav").innerHTML=`<button data-a="prevC" ${S.card<=0?"disabled":""} aria-label="${T("Previous card","Carte précédente")}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg></button><span>${v.n}</span><button data-a="nextC" ${S.card>=V.length-1?"disabled":""} aria-label="${T("Next card","Carte suivante")}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 5l7 7-7 7"/></svg></button>`}
async function render(){window.AO&&AO.inner&&AO.inner((!!S.lesson&&!Q.lesson)||(S.view==="cards"&&Q.v!=="cards"));document.documentElement.lang=S.lang;$("#back").setAttribute("aria-label",T("Back","Retour"));if(S.lesson)await lessonV();else if(S.view==="cards")cardsV();else homeV()}
function exById(id){for(const ls of S.stages.values())for(const l of ls)for(const e of l.exercises)if(e.id===id)return e}
const keep=async id=>{const y=$("#body").scrollTop;await render();$("#body").scrollTop=y};
document.addEventListener("click",async e=>{const el=e.target.closest("[data-a],[data-lesson],[data-ex],[data-tok],[data-check],[data-self],#back");if(!el)return;
  if(el.id==="back"){if(S.lesson&&!Q.lesson){S.lesson=null;return render()}if(S.view==="cards"&&Q.v!=="cards"){S.view="home";return render()}return window.AO?AO.back():history.back()}
  if(el.dataset.lesson){S.lesson=+el.dataset.lesson;return render().then(()=>$("#body").scrollTop=0)}
  const a=el.dataset.a;
  if(a==="cards"){S.view="cards";return render()}if(a==="flip"){S.flip=!S.flip;return render()}
  if(a==="shuffle"){const len=S.C.vocab.filter(v=>v.n<=S.upto).length;const ord=Array.from({length:len},(_,i)=>i);for(let i=len-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ord[i],ord[j]]=[ord[j],ord[i]]}S.order=ord;S.card=0;S.flip=false;return render()}
  if(a==="prevC"){S.card--;S.flip=false;return render()}if(a==="nextC"){S.card++;S.flip=false;return render()}
  if(a==="prevL"){S.lesson--;await render();return $("#body").scrollTop=0}if(a==="nextL"){S.lesson++;await render();return $("#body").scrollTop=0}
  if(el.dataset.ex){S.resp.set(el.dataset.ex,el.dataset.v);S.fb.delete(el.dataset.ex);return keep()}
  if(el.dataset.tok){const id=el.dataset.tok,i=+el.dataset.i,cur=new Set(S.resp.get(id)||[]);cur.has(i)?cur.delete(i):cur.add(i);S.resp.set(id,[...cur].sort((a,b)=>a-b));S.fb.delete(id);return keep()}
  if(el.dataset.self){S.fb.set(el.dataset.self,{shown:true,selfCheck:true,graded:false});return keep()}
  if(el.dataset.check){const id=el.dataset.check,ex=exById(id);let r=S.resp.get(id);
    if(ex.exerciseType==="token_select"||ex.exerciseType==="passage_analysis"){const toks=String(ex.stimulus).split(/\s+/);r=(r||[]).map(i=>tokenCanon(toks[i]))}
    if(ex.exerciseType==="short_answer")r=document.querySelector(`[data-short="${id}"]`)?.value||"";
    const g=gradeLatinExercise(ex,r);S.fb.set(id,{...g,shown:true});return keep()}
});
document.addEventListener("change",e=>{if(e.target.id==="upto"){S.upto=+e.target.value;S.order=null;S.card=0;S.flip=false;render()}
  if(e.target.dataset.match){const id=e.target.dataset.match,m={...(S.resp.get(id)||{})};m[e.target.dataset.k]=e.target.value;S.resp.set(id,m);S.fb.delete(id)}});
document.addEventListener("input",e=>{if(e.target.dataset.short)S.resp.set(e.target.dataset.short,e.target.value)});
if(window.AO){AO.on(m=>{if(m.type==="back"){if(S.lesson&&!Q.lesson){S.lesson=null;return render()}if(S.view==="cards"&&Q.v!=="cards"){S.view="home";return render()}}if(m.type==="settings"){if(m.lc)document.documentElement.dataset.lc=m.lc;if(m.lang&&m.lang!==S.lang){S.lang=m.lang;render()}}});AO.chrome({tabbar:false,tab:"formation"});AO.ready({module:"latin"})}
S.C=await fetch("src/learn/data/latin/course.json").then(r=>r.json());await render();
window.__latin={S,render};
