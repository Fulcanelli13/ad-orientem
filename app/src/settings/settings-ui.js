/* Unified Settings surface (Pillar 6). Shell-wide preferences go through AO.pref() to the shell, which persists them
   (localStorage ao.prefs) and re-broadcasts "settings" to every module; Mass reader defaults live in ao.mass.defaults.
   Values: language en|fr · sacred art full|minimal|text-only (global-art-preference) · motion system|reduce. */
const Q=(window.AO&&AO.params)||Object.fromEntries(new URLSearchParams(location.search));
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||"{}")}catch(e){return{}}};
const P=read("ao.prefs"),M=read("ao.mass.defaults");
const S={lang:Q.lang==="fr"?"fr":"en",art:P.art||"full",motion:P.motion||"system",holydays:P.holydays==="fr"?"fr":"univ",disc:P.disc==="1983"?"1983":"1917",icsMsg:"",mode:M.mode||"live",form:M.form||"SUNG",view:M.view||"both",dock:M.dock!==false,files:null,remHoly:P.remind?.holy?"1":"0",remFast:P.remind?.fast?"1":"0",bakMsg:"",bakWarn:false};
const T=(en,fr)=>S.lang==="fr"?fr:en,$=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
const seg=(k,arr,label)=>`<div class="lf-seg" role="group" aria-label="${esc(label)}">${arr.map(([v,l])=>`<button data-k="${k}" data-v="${v}" class="${String(S[k])===String(v)?"on":""}" aria-pressed="${String(S[k])===String(v)}">${esc(l)}</button>`).join("")}</div>`;
const row=(eyb,p,ctl)=>`<section class="lf-row"><span class="eyb">${esc(eyb)}</span>${p?`<p>${esc(p)}</p>`:""}${ctl}</section>`;
const SOURCES=[["Ad Orientem repository (read-only snapshot, main 14cd9d3)","https://github.com/Fulcanelli13/ad-orientem"],["Missale Romanum, editio typica 1962","https://archive.org/details/sp07mr62-editio-typica"],
 ["Divinum Officium (calendar and proper texts used by the repository’s day resolver)","https://www.divinumofficium.com/"],["Graduale Romanum 1961 via GregoBase (research transcriptions)","https://gregobase.selapa.net/"],
 ["Exsurge chant engraver","https://github.com/frmatthew/exsurge"],["Wikimedia Commons (public-domain paintings, licensed photographs)","https://commons.wikimedia.org/"],["Natural Earth (world land outline)","https://www.naturalearthdata.com/"]];
function render(){document.documentElement.lang=S.lang;$("#back").setAttribute("aria-label",T("Back","Retour"));
  $("#ttl").innerHTML=`<span class="eyb">${T("SETTINGS","RÉGLAGES")}</span><b>${T("Settings","Réglages")}</b>`;
  $("#body").innerHTML=`
  ${row(T("LANGUAGE","LANGUE"),null,seg("lang",[["en","English"],["fr","Français"]],T("Language","Langue")))}
  ${row(T("SACRED ART","ART SACRÉ"),T("Paintings everywhere, a quiet monogram in their place, or text alone. Paintings are never cropped.","Les peintures partout, un monogramme discret à leur place, ou le texte seul. Les peintures ne sont jamais recadrées."),seg("art",[["full",T("Full","Complet")],["minimal",T("Minimal","Discret")],["text-only",T("Text only","Texte seul")]],T("Sacred art","Art sacré")))}
  ${row(T("MOTION","MOUVEMENT"),T("Follow the device, or keep transitions and painting moves still.","Suivre l’appareil, ou garder immobiles les transitions et les mouvements des peintures."),seg("motion",[["system",T("Device","Appareil")],["reduce",T("Still","Immobile")]],T("Motion","Mouvement")))}

  <section class="lf-track" id="cal"><span class="eyb">${T("CALENDAR","CALENDRIER")}</span><h2 style="font-size:20px">${T("Your calendar and discipline","Votre calendrier et votre discipline")}</h2>
   ${row(T("CALENDAR","CALENDRIER"),T("The General Roman Calendar of 1962. Proper calendars (France, dioceses, institutes) are added only once their source is verified.","Le calendrier romain général de 1962. Les calendriers propres (France, diocèses, instituts) ne sont ajoutés qu’une fois leur source vérifiée."),`<div class="lf-seg" role="group" aria-label="${T("Calendar","Calendrier")}"><button class="on" aria-pressed="true">${T("Universal 1962","Universel 1962")}</button><button disabled aria-disabled="true">${T("France · soon","France · bientôt")}</button></div>`)}
   ${row(T("HOLY DAYS OF OBLIGATION","FÊTES DE PRÉCEPTE"),T("Marked ◆ in the calendar. Universal law lists ten feasts; France keeps four (Christmas, Ascension, Assumption, All Saints).","Marquées ◆ dans le calendrier. Le droit universel en compte dix ; la France en garde quatre (Noël, Ascension, Assomption, Toussaint)."),seg("holydays",[["univ",T("Universal law","Droit universel")],["fr","France"]],T("Holy days of obligation","Fêtes de précepte")))}
   ${row(T("FASTING AND ABSTINENCE","JEÛNE ET ABSTINENCE"),T("Marked ◇ in the calendar. The 1917 Code is the law that went with the 1962 books; current law is the 1983 Code. Check your parish for local rules.","Marqués ◇ dans le calendrier. Le Code de 1917 est le droit qui accompagnait les livres de 1962 ; le droit actuel est le Code de 1983. Vérifiez les règles locales auprès de votre paroisse."),seg("disc",[["1917",T("1917 Code","Code de 1917")],["1983",T("Current law","Droit actuel")]],T("Fasting and abstinence","Jeûne et abstinence")))}
   <div class="lf-card"><b>${T("Add to your calendar app","Ajouter à votre agenda")}</b><p class="lf-note">${T("Feasts with class and colour, commemorations, holy days and days of penance, as a calendar file. Nothing about you is sent.","Fêtes avec classe et couleur, commémoraisons, fêtes de précepte et jours de pénitence, en fichier d’agenda. Rien sur vous n’est envoyé.")}</p>
    <div class="lf-seg" role="group" style="margin-top:10px"><button data-ics="1">${T("Download .ics","Télécharger .ics")}</button><button disabled aria-disabled="true">${T("Subscribe · needs the live app","S’abonner · application en ligne")}</button></div>
    ${S.icsMsg?`<p class="lf-note">${esc(S.icsMsg)}</p>`:""}</div></section>
  <section class="lf-track"><span class="eyb">${T("MASS READER","MISSEL")}</span><h2 style="font-size:20px">${T("Defaults when you open the Mass","Réglages à l’ouverture de la messe")}</h2>
   ${row(T("PACE","RYTHME"),T("Simple shows essential cues and expandable texts; LIVE follows the celebrant; Own pace is the continuous Missal.","Simple présente les repères essentiels et les textes dépliables ; EN DIRECT suit le célébrant ; À mon rythme est le missel continu."),seg("mode",[["simple","Simple"],["live",T("LIVE","En direct")],["missal",T("Own pace","À mon rythme")]],T("Pace","Rythme")))}
   ${row(T("FORM","FORME"),null,seg("form",[["LOW",T("Low Mass","Messe basse")],["SUNG",T("Sung Mass","Messe chantée")]],T("Form","Forme")))}
   ${row(T("TEXT","TEXTE"),null,seg("view",[["both",T("Both","Les deux")],["la","Latin"],["vern",T("English","Français")]],T("Text","Texte")))}
   ${row(T("SCHOLA PANE","VOLET DE LA SCHOLA"),T("Shown under the Sung Mass in LIVE; you can still collapse it there.","Affiché sous la messe chantée en direct ; on peut toujours le replier."),seg("dock",[[true,T("Shown","Affiché")],[false,T("Hidden","Masqué")]],T("Schola pane","Volet de la schola")))}</section>
  <section class="lf-track" id="off"><span class="eyb">${T("OFFLINE","HORS LIGNE")}</span><h2 style="font-size:20px">${T("Offline packs","Packs hors ligne")}</h2>
   ${offHTML()}</section>
  <section class="lf-track" id="bak"><span class="eyb">${T("BACKUP","SAUVEGARDE")}</span><h2 style="font-size:20px">${T("Your settings and progress","Vos réglages et votre progression")}</h2>
   <p class="lf-note">${T("Everything you set or mark in Ad Orientem stays on this device: language, calendar choices, Mass defaults, Rosary, chaplet, novena and journey progress. Save it to a file to move it to another device.","Tout ce que vous réglez ou marquez dans Ad Orientem reste sur cet appareil : langue, choix du calendrier, réglages de la messe, progression du chapelet, des neuvaines et des parcours. Enregistrez-le dans un fichier pour le transférer sur un autre appareil.")}</p>
   <div class="lf-seg" role="group" style="margin-top:10px"><button data-bak="save">${T("Save backup file","Enregistrer une sauvegarde")}</button><button data-bak="load">${T("Restore from file","Restaurer depuis un fichier")}</button></div>
   <input type="file" id="bakFile" accept="application/json,.json" hidden>
   ${S.bakMsg?`<p class="lf-note${S.bakWarn?" warn":""}" role="status">${esc(S.bakMsg)}</p>`:""}
   <p class="lf-note">${T("There is no account and no cloud sync: nothing is sent anywhere.","Il n’y a ni compte ni synchronisation en ligne : rien n’est envoyé nulle part.")}</p></section>
  <section class="lf-track" id="rem"><span class="eyb">${T("REMINDERS","RAPPELS")}</span><h2 style="font-size:20px">${T("Reminders in your calendar app","Rappels dans votre agenda")}</h2>
   <p class="lf-note">${T("Ad Orientem sends no notifications of its own. Instead, the calendar file above can carry alerts, at 7 pm the evening before, so your calendar app reminds you even offline.","Ad Orientem n’envoie pas de notifications. Le fichier d’agenda ci-dessus peut porter des alertes, à 19 h la veille, pour que votre agenda vous le rappelle, même hors ligne.")}</p>
   ${row(T("HOLY DAYS OF OBLIGATION ◆","FÊTES DE PRÉCEPTE ◆"),null,seg("remHoly",[["1",T("Remind me","Me le rappeler")],["0",T("No alert","Sans alerte")]],T("Holy days","Fêtes de précepte")))}
   ${row(T("FAST AND ABSTINENCE ◇","JEÛNE ET ABSTINENCE ◇"),null,seg("remFast",[["1",T("Remind me","Me le rappeler")],["0",T("No alert","Sans alerte")]],T("Fast and abstinence","Jeûne et abstinence")))}
   <p class="lf-note">${T("Then download the .ics again in Calendar.","Téléchargez ensuite à nouveau le fichier .ics dans Calendrier.")}</p></section>
  <section class="lf-track"><span class="eyb">${T("PRIVACY","CONFIDENTIALITÉ")}</span>
   <button class="lf-link" data-priv="1"><b>${T("Privacy policy","Politique de confidentialité")}</b><small>${T("No account, no tracking, no data collected","Aucun compte, aucun suivi, aucune donnée collectée")}</small></button></section>
  <section class="lf-track"><span class="eyb">${T("SOURCES, PROVENANCE & ACKNOWLEDGEMENTS","SOURCES, PROVENANCE ET REMERCIEMENTS")}</span>
   <p class="lf-note">${T("Every text, chant, time and image in the app comes from the repository or a cited source. Each screen names its own sources; these audits list them all.","Chaque texte, chant, horaire et image de l’application vient du dépôt ou d’une source citée. Chaque écran nomme ses sources ; ces audits les recensent toutes.")}</p>
   <div class="lf-links">${["ART_COVERAGE_AUDIT","PRAYER_FORMAT_AUDIT","TRANSLATION_AUDIT","ROUTE_AUDIT"].map(a=>`<a class="lf-link" href="audits/${a}.json" target="_blank" rel="noopener"><b>${a}.json</b><small>${T("Machine-checkable ledger","Registre vérifiable")}</small></a>`).join("")}</div>
   <p class="lf-src">${SOURCES.map(([t,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a>`).join("")}</p></section>`;
  $("#nav").hidden=true}
document.addEventListener("click",e=>{const ic=e.target.closest("[data-ics]");if(ic)return downloadIcs();
  const op=e.target.closest("[data-off]");if(op)return op.dataset.off==="add"?offInstall(op.dataset.id):offRemove(op.dataset.id);
  const bk=e.target.closest("[data-bak]");if(bk)return bk.dataset.bak==="save"?backupSave():$("#bakFile").click();
  if(e.target.closest("[data-priv]"))return window.AO?AO.go("privacy",{lang:S.lang}):(location.href="privacy.html?lang="+S.lang);const el=e.target.closest("[data-k],#back");if(!el)return;if(el.id==="back")return window.AO?AO.back():history.back();
  const k=el.dataset.k;let v=el.dataset.v;if(k==="dock")v=v==="true";S[k]=v;
  if(k==="holydays"||k==="disc"){try{const p=read("ao.prefs");p[k]=v;localStorage.setItem("ao.prefs",JSON.stringify(p))}catch(err){}}
  else if(k==="remHoly"||k==="remFast"){try{const p=read("ao.prefs");p.remind={holy:S.remHoly==="1",fast:S.remFast==="1"};localStorage.setItem("ao.prefs",JSON.stringify(p))}catch(err){}}
  else if(["lang","art","motion"].includes(k)){window.AO&&AO.pref(k,v);if(k==="motion")document.documentElement.dataset.aoMotion=v==="reduce"?"reduce":"";if(k==="art")document.documentElement.setAttribute("data-ao-sacred-art-v1",v)}
  else{try{localStorage.setItem("ao.mass.defaults",JSON.stringify({mode:S.mode,form:S.form,view:S.view,dock:S.dock}))}catch(err){}}
  const y=$("#body").scrollTop;render();$("#body").scrollTop=y});
if(window.AO){AO.on(m=>{if(m.type==="settings"){if(m.lang&&m.lang!==S.lang){S.lang=m.lang;render()}if(m.art)S.art=m.art;if(m.motion)S.motion=m.motion}});AO.chrome({tabbar:false});AO.ready({module:"settings"})}

/* v1.1 · .ics export: the snapshot's days (RFC 5545, after the repo's src/calendar/export-ics.js), with holy days and penance from the observance engine. */
const loadScript=src=>new Promise((ok,ko)=>{if(document.querySelector(`script[src="${src}"]`))return ok();const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=ko;document.head.appendChild(s)});
async function downloadIcs(){
  try{await loadScript("src/calendar/home-calendar.data.js");await loadScript("src/calendar/observance-engine.js")}catch(e){S.icsMsg=T("The calendar could not be loaded.","Le calendrier n’a pas pu être chargé.");return render()}
  const D=new Function("return typeof D!=='undefined'?D:null")();if(!D){S.icsMsg=T("The calendar could not be loaded.","Le calendrier n’a pas pu être chargé.");return render()}
  const fr=S.lang==="fr",ids=Object.keys(D.days).sort(),enc=new TextEncoder();
  const escT=v=>String(v??"").replace(/\\/g,"\\\\").replace(/\r\n?|\n/g,"\\n").replace(/;/g,"\\;").replace(/,/g,"\\,");
  const fold=l=>{let out="",part="",n=0;for(const cp of l){const b=enc.encode(cp).length;if(n+b>75){out+=part+"\r\n";part=" ";n=1}part+=cp;n+=b}return out+part};
  const next=id=>{const [y,m,d]=id.split("-").map(Number);return new Date(Date.UTC(y,m-1,d+1)).toISOString().slice(0,10)};
  const COL={w:["White","Blanc"],r:["Red","Rouge"],g:["Green","Vert"],v:["Violet","Violet"],p:["Rose","Rose"],b:["Black","Noir"]};
  const RK=["","I","II","III","IV"],stamp=new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z");
  const L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Ad Orientem//General Roman Calendar 1962//EN","CALSCALE:GREGORIAN","METHOD:PUBLISH","X-WR-CALNAME:"+escT(fr?"Calendrier romain 1962 — Ad Orientem":"1962 Roman Calendar — Ad Orientem")];
  for(const id of ids){const d=D.days[id];const o=AO_OBS.observe(id,{rank:+d.r}),l=AO_OBS.labels(o,S.lang);
    const title=(fr&&d.fr?d.fr:d.en)||d.la;
    const parts=[fr?"Calendrier romain général de 1962":"General Roman Calendar of 1962",(fr?"Classe : ":"Class: ")+(RK[d.r]||d.r),(fr?"Couleur de la liturgie : ":"Liturgical colour: ")+((COL[d.c]||[d.c,d.c])[fr?1:0])];
    if(d.comm&&d.comm.length)parts.push((fr?"Commémoraisons : ":"Commemorations: ")+d.comm.map(c=>(fr&&c.fr)||c.en).join("; "));
    if(o.holy)parts.push(`◆ ${l.holy} (${l.holyRef})`);
    if(l.pen)parts.push(`◇ ${l.pen} · ${l.disc}${l.ref?` (${l.ref})`:""}`);if(l.lifted)parts.push(l.lifted);if(o.ember)parts.push(l.ember);
    parts.push(fr?"Célébration liturgique, pas un horaire de messe. Les propres locaux doivent être vérifiés.":"Liturgical observance, not a Mass schedule. Local propers must be checked.");
    L.push("BEGIN:VEVENT","UID:ao-1962-general-"+id.replace(/-/g,"")+"@calendar.invalid","DTSTAMP:"+stamp,"DTSTART;VALUE=DATE:"+id.replace(/-/g,""),"DTEND;VALUE=DATE:"+next(id).replace(/-/g,""),
      "SUMMARY:"+escT((o.holy&&o.holy.obliged?"◆ ":"")+title),"DESCRIPTION:"+escT(parts.join("\n")),"TRANSP:TRANSPARENT");
    const why=(S.remHoly==="1"&&o.holy&&o.holy.obliged)?(fr?"Demain : fête de précepte":"Tomorrow: holy day of obligation"):(S.remFast==="1"&&l.pen)?(fr?"Demain : ":"Tomorrow: ")+l.pen:null;
    if(why)L.push("BEGIN:VALARM","ACTION:DISPLAY","TRIGGER:-PT5H","DESCRIPTION:"+escT(why+" · "+title),"END:VALARM");
    L.push("END:VEVENT")}
  L.push("END:VCALENDAR");const txt=L.map(fold).join("\r\n")+"\r\n";
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([txt],{type:"text/calendar"}));a.download=`ad-orientem-1962-${ids[0]}_${ids.at(-1)}.ics`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);
  S.icsMsg=T(`Downloaded ${ids.length} days (${ids[0]} to ${ids.at(-1)}), the range of the calendar in this build.`,`${ids.length} jours téléchargés (du ${ids[0]} au ${ids.at(-1)}), l’étendue du calendrier dans cette version.`);render();
}

/* ---------- v1.2 · offline packs (Cache Storage, sw.js) ---------- */
const OFF={m:null,st:{},busy:null,msg:"",ok:null,why:"",est:null,persist:null};
const mb=b=>(b/1e6).toFixed(b<1e7?1:0)+" MB";
const cacheName=id=>id==="core"?"ao-core-"+OFF.m.version:"ao-pack-"+id;
function offHTML(){
  if(OFF.ok===null)return `<p class="lf-note">${T("Checking…","Vérification…")}</p>`;
  if(!OFF.ok)return `<div class="lf-card"><b>${T("Not available here","Indisponible ici")}</b><p class="lf-note warn">${T("Offline install needs the app opened from its own web address and added to the home screen. This browser or preview does not allow it, so screens load from the network.","L’installation hors ligne demande d’ouvrir l’application depuis sa propre adresse et de l’ajouter à l’écran d’accueil. Ce navigateur ou cet aperçu ne le permet pas : les écrans se chargent depuis le réseau.")}</p></div>`;
  const packs=OFF.m.packs.map(p=>{const st=OFF.st[p.id]||{s:"none",n:0},b=OFF.busy&&OFF.busy.id===p.id;
    const lab=b?T(`Downloading… ${OFF.busy.done} of ${OFF.busy.total} files`,`Téléchargement… ${OFF.busy.done} sur ${OFF.busy.total} fichiers`)
      :st.s==="full"?T("Installed · works offline","Installé · fonctionne hors ligne"):st.s==="update"?T("Installed · an update is available","Installé · une mise à jour est disponible")
      :st.s==="partial"?T(`Partly installed (${st.n} of ${p.files.length} files)`,`Installé en partie (${st.n} sur ${p.files.length} fichiers)`):p.required?T("Installing with the app…","Installation avec l’application…"):T("Not installed","Non installé");
    const act=p.required?"":b?"":st.s==="none"?`<button data-off="add" data-id="${p.id}">${T("Download","Télécharger")} · ${mb(p.bytes)}</button>`
      :`${st.s!=="full"?`<button data-off="add" data-id="${p.id}">${st.s==="update"?T("Update","Mettre à jour"):T("Finish","Terminer")}</button>`:""}<button data-off="del" data-id="${p.id}">${T("Remove","Supprimer")}</button>`;
    return `<div class="lf-card" id="off-${p.id}"><b>${esc(T(p.title.en,p.title.fr))}</b><p class="lf-note">${esc(T(p.desc.en,p.desc.fr))} · ${mb(p.bytes)}</p><p class="lf-note${st.s==="full"?"":" warn"}" role="status">${lab}</p>${act?`<div class="lf-seg" role="group" style="margin-top:8px">${act}</div>`:""}</div>`}).join("");
  const est=OFF.est?T(`This device: ${mb(OFF.est.usage)} used by Ad Orientem’s storage${OFF.persist?" · kept by the browser":""}.`,`Sur cet appareil : ${mb(OFF.est.usage)} utilisés par Ad Orientem${OFF.persist?" · conservés par le navigateur":""}.`):"";
  return packs+(est?`<p class="lf-note">${est}</p>`:"")+(OFF.msg?`<p class="lf-note warn" role="status">${esc(OFF.msg)}</p>`:"");
}
async function offInit(){
  try{
    if(!("caches" in window)||!("serviceWorker" in navigator)||!window.isSecureContext)throw new Error("unsupported");
    OFF.m=await fetch("offline-packs.json",{cache:"no-store"}).then(r=>{if(!r.ok)throw new Error("manifest");return r.json()}).catch(async()=>{const r=await caches.match("offline-packs.json");if(!r)throw new Error("manifest");return r.json()});
    const reg=await navigator.serviceWorker.getRegistration("./")||await navigator.serviceWorker.register("sw.js",{scope:"./"});
    OFF.ok=!!reg;await offStatus();
  }catch(e){OFF.ok=false;OFF.why=String(e&&e.message||e)}
  render();
}
async function offStatus(){
  const keys=await caches.keys();
  for(const p of OFF.m.packs){
    const old=keys.find(k=>k.startsWith(p.id==="core"?"ao-core-":"ao-pack-"+p.id));
    if(!old){OFF.st[p.id]={s:"none",n:0};continue}
    const c=await caches.open(old),n=(await c.keys()).filter(r=>!r.url.endsWith("/__ao_pack")).length;
    let ver=null;if(p.id!=="core"){const v=await c.match("__ao_pack");ver=v?await v.text():null}
    OFF.st[p.id]={s:p.id==="core"?(old===cacheName("core")&&n>=p.files.length?"full":"partial"):(ver&&ver!==OFF.m.version&&n>=p.files.length?"update":n>=p.files.length?"full":"partial"),n};
  }
  try{OFF.est=await navigator.storage?.estimate?.();OFF.persist=await navigator.storage?.persisted?.()}catch(e){}
}
const paintOff=()=>{const el=$("#off");if(el)el.innerHTML=`<span class="eyb">${T("OFFLINE","HORS LIGNE")}</span><h2 style="font-size:20px">${T("Offline packs","Packs hors ligne")}</h2>`+offHTML()};
async function offInstall(id){
  if(OFF.busy)return;const p=OFF.m.packs.find(x=>x.id===id);if(!p)return;OFF.msg="";
  if(OFF.st[id]?.s==="update")for(const k of await caches.keys())if(k.startsWith("ao-pack-"+id))await caches.delete(k);
  try{if(navigator.storage?.persist&&!(await navigator.storage.persisted()))OFF.persist=await navigator.storage.persist()}catch(e){}
  const c=await caches.open(cacheName(id)),have=new Set((await c.keys()).map(r=>new URL(r.url).pathname));
  const todo=p.files.filter(f=>!have.has(new URL(f,location.href).pathname));
  OFF.busy={id,done:p.files.length-todo.length,total:p.files.length};paintOff();let failed=0;
  for(let i=0;i<todo.length;i+=6){
    await Promise.all(todo.slice(i,i+6).map(async f=>{try{const r=await fetch(f,{cache:"no-cache"});if(r.ok)await c.put(f,r);else failed++}catch(e){failed++}}));
    OFF.busy.done=Math.min(p.files.length,OFF.busy.done+6);paintOff();
  }
  await c.put("__ao_pack",new Response(OFF.m.version));OFF.busy=null;
  if(failed)OFF.msg=T(`${failed} files could not be downloaded. Check the connection and press Finish.`,`${failed} fichiers n’ont pas pu être téléchargés. Vérifiez la connexion et touchez Terminer.`);
  await offStatus();paintOff();
}
async function offRemove(id){if(OFF.busy)return;for(const k of await caches.keys())if(k.startsWith("ao-pack-"+id))await caches.delete(k);await offStatus();paintOff()}

/* ---------- v1.2 · backup and restore (this device's ao.* storage, as a file) ---------- */
const BAK_KEY=/^(ao[._]|aoRosary\.)/;
function backupSave(){
  const items={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(BAK_KEY.test(k))items[k]=localStorage.getItem(k)}
  const doc={schema:"AO_BACKUP_V1",app:"Ad Orientem",created:new Date().toISOString(),items};
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(doc,null,1)],{type:"application/json"}));a.download=`ad-orientem-backup-${new Date().toISOString().slice(0,10)}.json`;
  document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);
  S.bakWarn=false;const n=Object.keys(items).length;S.bakMsg=T(`Saved ${n} item${n===1?"":"s"} to a file.`,`${n} élément${n>1?"s":""} enregistré${n>1?"s":""} dans un fichier.`);const y=$("#body").scrollTop;render();$("#body").scrollTop=y;
}
document.addEventListener("change",async e=>{if(e.target.id!=="bakFile"||!e.target.files[0])return;const f=e.target.files[0];e.target.value="";let n=0;
  try{if(f.size>2e6)throw 0;const d=JSON.parse(await f.text());if(d.schema!=="AO_BACKUP_V1"||typeof d.items!=="object")throw 0;
    for(const [k,v] of Object.entries(d.items))if(BAK_KEY.test(k)&&typeof v==="string"&&v.length<2e5){localStorage.setItem(k,v);n++}
    S.bakWarn=false;S.bakMsg=T(`Restored ${n} item${n===1?"":"s"}. Reopen the app to see them everywhere.`,`${n} élément${n>1?"s":""} restauré${n>1?"s":""}. Rouvrez l’application pour les retrouver partout.`);
    const p=read("ao.prefs");if(p.lang&&p.lang!==S.lang&&window.AO)AO.pref("lang",p.lang);
  }catch(err){S.bakWarn=true;S.bakMsg=T("This file is not an Ad Orientem backup.","Ce fichier n’est pas une sauvegarde d’Ad Orientem.")}
  const y=$("#body").scrollTop;render();$("#body").scrollTop=y});
render();offInit();
