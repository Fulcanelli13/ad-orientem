/* Today, Calendar (Day · Month · Ordo · Year) and the Mass Door.
   Extracted unchanged from home.html by tools/split_modules.py (classic script; shares top-level bindings with its data file). */

/* Minimal square-notation incipit renderer for GABC (Gregorio) research transcriptions.
   Draws the opening of a chant (up to the first asterisk or main bar): four-line staff,
   C/F clef, puncta, inclinatae, virgae, pes stacking, clivis stems, quilismata, dots,
   episemata and flats. It is a preview, not an engraving engine. */
const GABC_MEASURE={};
const GABC=(()=>{
  const PITCH='abcdefghijklm';
  function syllables(src,maxSyl){
    let body=src.includes('%%')?src.split('%%')[1]:src;
    body=body.replace(/<(?!\/?(?:nlba))[^>]*>[^<]*<\/[^>]+>/g,'').replace(/<[^>]+>/g,'');
    const cm=body.match(/\(([cf]b?[1-4])\)/);const clef=cm?cm[1]:'c4';
    body=body.slice(cm?body.indexOf(cm[0])+cm[0].length:0);
    const re=/([^()]*)\(([^)]*)\)/g;const out=[];let m,n=0;
    while((m=re.exec(body))){
      let text=m[1].replace(/\s+/g,' ').trim();const notes=m[2].trim();
      if(text.includes('*'))break;
      if(!notes){continue}
      if(/^(::|:|;)$/.test(notes)&&!text){if(n)break;continue}
      if(/^,$/.test(notes)&&!text){out.push({bar:','});continue}
      text=text.replace(/~/g,'').replace(/\{|\}/g,'');
      out.push({text,notes});if(text)n++;
      if(/(::|;|:)\s*$/.test(notes)&&n>1)break;
      if(n>=maxSyl)break;
    }
    if(out.length&&out[0].text){const t=out[0].text;out[0].text=t.charAt(0).toUpperCase()+t.slice(1).toLowerCase()}
    return {clef,syl:out};
  }
  function parse(str){
    str=str.replace(/\[[^\]]*\]/g,'').replace(/\{[^}]*\}/g,'');
    const out=[];let i=0;
    while(i<str.length){
      const c=str[i],low=c.toLowerCase(),p=PITCH.indexOf(low);
      if(p>=0&&c!==' '){
        const nx=str[i+1];
        if(nx==='x'||nx==='y'||nx==='#'){if(nx==='x')out.push({t:'flat',p});i+=2;continue}
        const n={t:'n',p,incl:c!==low,shape:'p'};i++;
        while(i<str.length&&/[vVwosr~<>.\_'0-9\-]/.test(str[i])){
          const k=str[i];
          if(k==='v'||k==='V')n.shape='virga';else if(k==='w')n.shape='quil';else if(k==='o')n.shape='oris';
          else if(k==='~'||k==='<'||k==='>')n.liq=1;else if(k==='.')n.dot=1;else if(k==='_')n.epis=1;
          i++;
        }
        out.push(n);continue;
      }
      if(c==='/'){let w=1;while(str[i+1]==='/'){w++;i++}out.push({t:'sp',w:w*.45});i++;continue}
      if(c===' '){out.push({t:'sp',w:.9});i++;continue}
      if(c==='!'){out.push({t:'sp',w:0});i++;continue}
      if(c===','||c===';'||c===':'){out.push({t:'bar',k:c});i++;continue}
      i++;
    }
    return out;
  }
  // group consecutive notes (not split by spaces) into neumes
  function neumes(els){
    const res=[];let cur=[];
    const flush=()=>{if(cur.length)res.push({t:'neume',notes:cur});cur=[]};
    for(const e of els){
      if(e.t==='n')cur.push(e);
      else{flush();res.push(e)}
    }
    flush();return res;
  }
  function svg(src,{L=7,maxSyl=8,ink='#efe6d2',staff='rgba(214,104,82,.75)',text='rgba(239,230,210,.82)',font="italic 12.5px 'EB Garamond',Georgia,serif"}={}){
    const {clef,syl}=syllables(src,maxSyl);
    const s=L*.92,top=L*2.1,y=p=>top+(9-p)*L/2;
    let x=L*2.4,parts=[],texts=[];
    const sq=(cx,cy,w,h,extra='')=>`<rect x="${(cx).toFixed(1)}" y="${(cy-h/2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(h*.12).toFixed(1)}" fill="${ink}"${extra}/>`;
    const stem=(sx,y1,y2)=>`<line x1="${sx.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${sx.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${ink}" stroke-width="1.1"/>`;
    const dot=(dx,p)=>{const dy=(p%2===1)?y(p)-L/2:y(p);return `<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="${(L*.17).toFixed(2)}" fill="${ink}"/>`};
    const ledger=(lx,p,w)=>{let o='';if(p<=1)o+=`<line x1="${lx-2}" x2="${lx+w+2}" y1="${y(1)}" y2="${y(1)}" stroke="${staff}" stroke-width=".9"/>`;if(p>=11)o+=`<line x1="${lx-2}" x2="${lx+w+2}" y1="${y(11)}" y2="${y(11)}" stroke="${staff}" stroke-width=".9"/>`;return o};
    // clef
    const cl=+clef.slice(-1),cp=1+cl*2,cy=y(cp);
    if(clef[0]==='c'){
      parts.push(`<path d="M${L*.55} ${cy-L*.95} h${L*.95} v${L*.62} h-${L*.5} v${L*.66} h${L*.5} v${L*.62} h-${L*.95} z" fill="${ink}"/>`);
    }else{
      parts.push(`<path d="M${L*.2} ${cy-L*.5} h${L*.7} v${L} h-${L*.7} z M${L*1.1} ${cy-L*.95} h${L*.8} v${L*.62} h-${L*.4} v${L*.66} h${L*.4} v${L*.62} h-${L*.8} z" fill="${ink}"/>`);
    }
    const ctx=(GABC_MEASURE.c||(GABC_MEASURE.c=document.createElement('canvas').getContext('2d')));ctx.font=font;const tw=t=>t?ctx.measureText(t).width+L*.25:0;
    for(const sy of syl){
      if(sy.bar){parts.push(`<line x1="${x}" x2="${x}" y1="${y(9)-L*.4}" y2="${y(9)+L*.55}" stroke="${ink}" stroke-width="1"/>`);x+=L*1.1;continue}
      const x0=x;const els=neumes(parse(sy.notes));
      for(const e of els){
        if(e.t==='sp'){x+=e.w*s;continue}
        if(e.t==='flat'){const fy=y(e.p);parts.push(`<path d="M${x+L*.15} ${fy-L*1.25} V${fy+L*.42} c${L*.55} -${L*.08} ${L*.75} -${L*.55} ${L*.45} -${L*.72} c-${L*.18} -${L*.1} -${L*.36} 0 -${L*.45} ${L*.18}" stroke="${ink}" stroke-width="1" fill="none"/>`);x+=L*1.05;continue}
        if(e.t==='bar'){const h=e.k===','?[y(9)-L*.4,y(9)+L*.4]:e.k===';'?[y(8),y(4)]:[y(9),y(3)];parts.push(`<line x1="${x+2}" x2="${x+2}" y1="${h[0]}" y2="${h[1]}" stroke="${ink}" stroke-width="1"/>`);x+=L*1.2;continue}
        const N=e.notes;let k=0;
        while(k<N.length){
          const n=N[k],nx=N[k+1];
          // pes: two plain ascending notes at the start of a two-note neume or before inclinatae
          if(nx&&!n.incl&&!nx.incl&&n.shape==='p'&&nx.p>n.p&&(N.length===2||(N[k+2]&&N[k+2].incl))&&k===0){
            parts.push(sq(x,y(n.p),s,s*.82),sq(x,y(nx.p),s,s*.82),stem(x+s-.55,y(nx.p),y(n.p)),ledger(x,n.p,s),ledger(x,nx.p,s));
            if(nx.dot)parts.push(dot(x+s+L*.45,nx.p));
            if(nx.epis)parts.push(`<line x1="${x}" x2="${x+s}" y1="${y(nx.p)-s*.75}" y2="${y(nx.p)-s*.75}" stroke="${ink}" stroke-width="1"/>`);
            x+=s+(nx.dot?L*.9:0);k+=2;continue;
          }
          if(n.incl){
            const w=s*.72,cx=x+w/2,cy=y(n.p);
            parts.push(`<path d="M${cx} ${cy-w*.62} L${cx+w*.55} ${cy} L${cx} ${cy+w*.62} L${cx-w*.55} ${cy} z" fill="${ink}"/>`,ledger(x,n.p,w));
            if(n.dot)parts.push(dot(x+w+L*.45,n.p));
            x+=w*.92+(n.dot?L*.8:0);k++;continue;
          }
          const h=n.liq?s*.6:s*.82;
          if(n.shape==='quil'){
            const cy=y(n.p),w=s;parts.push(`<path d="M${x} ${cy+h*.35} l${w*.25} -${h*.7} l${w*.25} ${h*.45} l${w*.25} -${h*.45} l${w*.25} ${h*.45} v${h*.3} l-${w*.25} -${h*.45} l-${w*.25} ${h*.45} l-${w*.25} -${h*.45} z" fill="${ink}" opacity=".95"/>`);
          }else parts.push(sq(x,y(n.p),s,h));
          parts.push(ledger(x,n.p,s));
          if(n.shape==='virga')parts.push(stem(x+s-.55,y(n.p),y(n.p)+L*1.55));
          // clivis-like descent: stem on the left of first note down to next
          if(nx&&!nx.incl&&nx.p<n.p&&k===0&&n.shape==='p')parts.push(stem(x+.55,y(n.p),y(nx.p)+s*.3));
          // connecting line inside a neume between two different pitches
          if(k>0&&!N[k-1].incl&&N[k-1].p!==n.p&&!(k===1&&N[0].p>n.p&&N[0].shape==='p'))parts.push(stem(x+.55,y(N[k-1].p),y(n.p)));
          if(n.epis)parts.push(`<line x1="${x}" x2="${x+s}" y1="${y(n.p)-s*.78}" y2="${y(n.p)-s*.78}" stroke="${ink}" stroke-width="1"/>`);
          let adv=s;if(n.dot){parts.push(dot(x+s+L*.45,n.p));adv+=L*.9}
          x+=adv+(nx&&nx.p===n.p?L*.12:0);k++;
        }
        x+=L*.12;
      }
      const t=sy.text;
      if(t){texts.push(`<text x="${x0.toFixed(1)}" y="${(y(3)+L*2.2).toFixed(1)}" style="font:${font}" fill="${text}">${t.replace(/&/g,'&amp;')}</text>`)}
      x=Math.max(x+L*.9,x0+tw(t||'')+L*.5);
    }
    const W=Math.ceil(x+L*.4),Ht=Math.ceil(y(3)+L*2.75);
    let lines='';for(const p of [3,5,7,9])lines+=`<line x1="0" x2="${W}" y1="${y(p)}" y2="${y(p)}" stroke="${staff}" stroke-width=".8"/>`;
    return {w:W,h:Ht,svg:`<svg class="gabc" viewBox="0 0 ${W} ${Ht}" width="${W}" height="${Ht}" aria-hidden="true">${lines}${parts.join('')}${texts.join('')}</svg>`};
  }
  return {svg,syllables,parse};
})();

/* Ad Orientem · Home, Mass door & Calendar — prototype logic */
let TODAY=self.AODoorRouter.localDate();
const refreshToday=()=>{TODAY=self.AODoorRouter.localDate();return TODAY};
const $=s=>document.querySelector(s);
const pad=n=>String(n).padStart(2,'0');
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const dt=id=>new Date(id+'T12:00:00');
const addD=(id,n)=>{const d=dt(id);d.setDate(d.getDate()+n);return iso(d)};
const diff=(a,b)=>Math.round((dt(b)-dt(a))/864e5);
const dow=id=>dt(id).getDay();
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const ROM=['','I','II','III','IV'];

/* ---------------- state ---------------- */
function defaultDoorFollow(){try{const mode=JSON.parse(localStorage.getItem('ao.mass.defaults')||'{}').mode;return mode==='simple'?'simple':mode==='missal'?'pace':'live'}catch(e){return 'live'}}
const S={screen:'home',date:TODAY,doorDate:TODAY,sel:TODAY,hour:'night',lang:'en',ctab:'day',cmonth:TODAY.slice(0,7),mview:'grid',lyKey:null,lyPeriod:null,
 door:{mandatum:false,mandatumParticipant:false,htJoining:'WAITING',form:'cantata',incense:true,asp:true,afterAshes:false,ashesRite:false,afterPalms:false,palmsRite:false,passionMinisters:false,shortPalm:false,which:0,follow:defaultDoorFollow(),trans:'en',before:'none',after:'anima',alt:null},
 sheetMode:'whole',sheetOpen:false,pop:false,prof:'p1',
 profiles:[
  {id:'p1',name:'My parish schola',parish:'Sunday & feast-day Mass',sel:{KYRIE:'MASS_08',GLORIA:'MASS_08',SANCTUS_BENEDICTUS:'MASS_08',AGNUS_DEI:'MASS_08'},credo:'CREDO_03',asp:'I',propers:'greg',sanctus:'greg',organIn:true,organOut:true,offMotet:'Ave verum corpus',comMotet:'',faure:false,libera:true},
  {id:'p2',name:'Chapel schola',parish:'Weekday Missa cantata',sel:{KYRIE:'MASS_11',GLORIA:'MASS_11',SANCTUS_BENEDICTUS:'MASS_11',AGNUS_DEI:'MASS_11'},credo:'CREDO_01',asp:'II',propers:'tone',sanctus:'greg',organIn:false,organOut:true,offMotet:'',comMotet:'O sacrum convivium',faure:false,libera:false}
 ]};
const prof=()=>S.profiles.find(p=>p.id===S.prof);
let L='en';

/* ---------------- words ---------------- */
const T={
 en:{today:'Today',pray:'Pray',formation:'Formation',explore:'Explore',enter:'Enter the Mass',class:'class',comm:'Comm.',
  introit:'Introitus',tapLatin:'Tap for the translation',tapBack:'Tap for the Latin',atHour:'At this hour',prayers:'Pray',allPrayers:'All prayers',
  comingUp:'Coming up',calendar:'Calendar',custom:'Custom of the day',backToday:'Back to today',inDays:n=>n===0?'today':n===1?'tomorrow':`in ${n} days`,
  nextSunday:'Next Sunday',nextFeast:'Next great feast',begins:s=>`${s} begins`,
  gloria:'Gloria',credo:'Credo',preface:'Preface',said:'Said',omitted:'Omitted',withheld:'Not yet verified',introitK:'Introit',commK:'Commem.',readK:'Readings',seqK:'Sequence',
  epistle:'Epistle',gospel:'Gospel',ofSeason:'Of the season',
  whichMass:'Which Mass',massOfDay:'Mass of the day',votive:'Votive',requiem:'Requiem',nuptial:'Nuptial',other:'Other Proper',
  icksp:'ICRSP France Ordo · the Institute’s Mass is not yet verified in Ad Orientem.',view:'View the Ordo',
  formK:'Form of celebration',low:'Low Mass',sung:'Sung Mass',solemn:'Solemn Mass',lowL:'Missa lecta',sungL:'Missa cantata',solemnL:'Missa solemnis',
  incense:'Incense',incenseS:'At the Introit, Gospel, Offertory and Elevation',asperges:'Asperges before Mass',aspergesS:'Sunday sprinkling with holy water',vidi:'Vidi aquam in Eastertide',
  schola:'The schola',kyriale:'Kyriale · Ordinary',change:'Change',mixed:'Mixed ordinary',byMv:'By movement',whole:'Whole Mass',
  kyrie:'Kyrie',sanctus:'Sanctus',agnus:'Agnus Dei',noGloriaToday:'No Gloria today',noGloriaIn:n=>`Mass ${n} has no Gloria`,chooseGloria:'choose a Gloria',
  usage:'Kyriale usage',usageFor:'for this day',info:'for information — nothing is chosen for you',
  credoSung:'Sung today',credoNot:'No Credo today · kept for Sundays and feasts',credoReq:'No Credo in Masses of the Dead',
  aspK:'Asperges',aspI:'Asperges me · I',aspII:'Asperges me · II',vidiK:'Vidi aquam',
  propers:'Proper chants',propersS:'Introit · Gradual · Alleluia · Offertory · Communion',greg:'Gregorian',tone:'Psalm tone',recto:'Recto tono',
  sanctusP:'Sanctus & Benedictus',poly:'Polyphony',dismissal:'Dismissal',ite:'Ite, missa est',rip:'Requiescant in pace',
  organ:'Organ & motets',organIn:'Organ at the entrance',organOut:'Organ at the recessional',offMotet:'Offertory motet',comMotet:'Communion motet',addTitle:'Add a title',
  lowSchola:'Low Mass · no sung Ordinary. Organ and motets remain available.',
  reqOrd:'Missa pro defunctis',reqOrdS:'Kyrie, Sanctus and Agnus Dei of the Requiem · Sequence Dies iræ',faure:'Gabriel Fauré · Requiem, op. 48',faureS:'Polyphonic setting in place of the chant where the rubrics allow',libera:'Absolution after Mass',liberaS:'Libera me, Domine · at the catafalque',
  following:'Following the Mass',follow:'Follow',live:'With the priest',pace:'At my own pace',trans:'Translation',before:'Before Mass',after:'Thanksgiving',none:'None',
  ambrose:'St Ambrose',aquinas:'St Thomas Aquinas',anima:'Anima Christi',gratias:'Gratias tibi ago',benedicite:'Benedicite',
  begin:'Begin the Mass',prepare:'Prepare',thanks:'Give thanks',
  profiles:'Schola programmes',newProf:'New programme',upTo:'Up to 10 · stored on this device',
  sheetT:'The Ordinary',sheetE:'Kyriale Romanum',fits:'Today’s usage',notaLbl:'Research transcription',done:'Done',
  src:'Setting names and usage: Kyriale Romanum (CMAA facsimile). Notation: GABC research transcriptions after GregoBase (Graduale Romanum 1961) — not facsimile-approved. Usage notes are historical rubrics, shown for information only.',
  day:'Day',month:'Month',year:'Liturgical year',openMass:'Open this Mass',openDay:'Open the day',mass:'Mass',grid:'Grid',ordo:'Ordo',
  dayOf:(a,b)=>`Day ${a} of ${b}`,toGo:(n,s)=>`${n} days to ${s}`,lastDay:'Last day of the season',greatFeasts:'Great feasts ahead',seasons:'Seasons of the year',
  now:'now',ended:'ended',daysN:n=>`${n} days`,legend:'class',noProper:'Proper not loaded in this prototype',
  hourT:{morning:['Morning prayers','Offering of the day to the Most Holy Trinity'],noon:['The Angelus','Three Aves at the midday bell'],evening:['The Angelus','At the evening bell'],night:['Night prayers','Examination of conscience · Compline']},
  tiles:[['Rosary','Joyful mysteries'],['Confession','Examination'],['Adoration','Visit']],
  painting:'Painting',paintedBy:'',formShort:{low:'Low Mass',cantata:'Sung Mass',solemn:'Solemn Mass'}},
 fr:{today:'Aujourd’hui',pray:'Prier',formation:'Formation',explore:'Explorer',enter:'Entrer dans la messe',class:'classe',comm:'Comm.',
  introit:'Introitus',tapLatin:'Toucher pour la traduction',tapBack:'Toucher pour le latin',atHour:'À cette heure',prayers:'Prier',allPrayers:'Toutes les prières',
  comingUp:'À venir',calendar:'Calendrier',custom:'Coutume du jour',backToday:'Revenir à aujourd’hui',inDays:n=>n===0?'aujourd’hui':n===1?'demain':`dans ${n} jours`,
  nextSunday:'Dimanche prochain',nextFeast:'Prochaine grande fête',begins:s=>`Début : ${s}`,
  gloria:'Gloria',credo:'Credo',preface:'Préface',said:'Dit',omitted:'Omis',withheld:'Non vérifié',introitK:'Introït',commK:'Mémoire',readK:'Lectures',seqK:'Séquence',
  epistle:'Épître',gospel:'Évangile',ofSeason:'Du temps',
  whichMass:'Quelle messe',massOfDay:'Messe du jour',votive:'Votive',requiem:'Requiem',nuptial:'Mariage',other:'Autre propre',
  icksp:'Ordo de l’ICRSP (France) · la messe de l’Institut n’est pas encore vérifiée dans Ad Orientem.',view:'Voir l’Ordo',
  formK:'Forme de la célébration',low:'Messe basse',sung:'Messe chantée',solemn:'Messe solennelle',lowL:'Missa lecta',sungL:'Missa cantata',solemnL:'Missa solemnis',
  incense:'Encens',incenseS:'À l’Introït, à l’Évangile, à l’Offertoire et à l’Élévation',asperges:'Aspersion avant la messe',aspergesS:'Aspersion dominicale à l’eau bénite',vidi:'Vidi aquam au temps pascal',
  schola:'La schola',kyriale:'Kyriale · Ordinaire',change:'Changer',mixed:'Ordinaire composé',byMv:'Par pièce',whole:'Messe entière',
  kyrie:'Kyrie',sanctus:'Sanctus',agnus:'Agnus Dei',noGloriaToday:'Pas de Gloria aujourd’hui',noGloriaIn:n=>`La messe ${n} n’a pas de Gloria`,chooseGloria:'choisir un Gloria',
  usage:'Usage du Kyriale',usageFor:'pour ce jour',info:'à titre d’information — rien n’est choisi à votre place',
  credoSung:'Chanté aujourd’hui',credoNot:'Pas de Credo aujourd’hui · conservé pour les dimanches et fêtes',credoReq:'Pas de Credo aux messes des défunts',
  aspK:'Aspersion',aspI:'Asperges me · I',aspII:'Asperges me · II',vidiK:'Vidi aquam',
  propers:'Chants du propre',propersS:'Introït · Graduel · Alléluia · Offertoire · Communion',greg:'Grégorien',tone:'Ton psalmodique',recto:'Recto tono',
  sanctusP:'Sanctus & Benedictus',poly:'Polyphonie',dismissal:'Renvoi',ite:'Ite, missa est',rip:'Requiescant in pace',
  organ:'Orgue & motets',organIn:'Orgue à l’entrée',organOut:'Orgue à la sortie',offMotet:'Motet d’offertoire',comMotet:'Motet de communion',addTitle:'Ajouter un titre',
  lowSchola:'Messe basse · pas d’Ordinaire chanté. Orgue et motets restent possibles.',
  reqOrd:'Missa pro defunctis',reqOrdS:'Kyrie, Sanctus et Agnus Dei du Requiem · Séquence Dies iræ',faure:'Gabriel Fauré · Requiem, op. 48',faureS:'Polyphonie à la place du chant là où les rubriques le permettent',libera:'Absoute après la messe',liberaS:'Libera me, Domine · au catafalque',
  following:'Suivre la messe',follow:'Suivre',live:'Avec le prêtre',pace:'À mon rythme',trans:'Traduction',before:'Avant la messe',after:'Action de grâce',none:'Aucune',
  ambrose:'Saint Ambroise',aquinas:'Saint Thomas d’Aquin',anima:'Anima Christi',gratias:'Gratias tibi ago',benedicite:'Benedicite',
  begin:'Commencer la messe',prepare:'Se préparer',thanks:'Rendre grâce',
  profiles:'Programmes de schola',newProf:'Nouveau programme',upTo:'Jusqu’à 10 · enregistrés sur cet appareil',
  sheetT:'L’Ordinaire',sheetE:'Kyriale Romanum',fits:'Usage du jour',notaLbl:'Transcription de recherche',done:'Terminé',
  src:'Noms et usages : Kyriale Romanum (fac-similé CMAA). Notation : transcriptions GABC de recherche d’après GregoBase (Graduale Romanum 1961) — non validées sur fac-similé. Les usages sont des rubriques historiques, donnés à titre d’information.',
  day:'Jour',month:'Mois',year:'Année liturgique',openMass:'Ouvrir cette messe',openDay:'Ouvrir le jour',mass:'Messe',grid:'Grille',ordo:'Ordo',
  dayOf:(a,b)=>`Jour ${a} sur ${b}`,toGo:(n,s)=>`${n} jours avant : ${s}`,lastDay:'Dernier jour du temps',greatFeasts:'Grandes fêtes à venir',seasons:'Les temps de l’année',
  now:'en cours',ended:'terminé',daysN:n=>`${n} jours`,legend:'classe',noProper:'Propre non chargé dans ce prototype',
  hourT:{morning:['Prière du matin','Offrande de la journée à la Très Sainte Trinité'],noon:['L’Angélus','Trois Ave à la cloche de midi'],evening:['L’Angélus','À la cloche du soir'],night:['Prière du soir','Examen de conscience · Complies']},
  tiles:[['Chapelet','Mystères joyeux'],['Confession','Examen'],['Adoration','Visite']],
  painting:'Tableau',paintedBy:'',formShort:{low:'Messe basse',cantata:'Messe chantée',solemn:'Messe solennelle'}}
};
const t=k=>T[L][k];
const WD={en:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],fr:['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi']};
const MO={en:['January','February','March','April','May','June','July','August','September','October','November','December'],fr:['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre']};
const cap1=s=>s.charAt(0).toUpperCase()+s.slice(1);
const fmtLong=id=>{const d=dt(id);return L==='fr'?`${cap1(WD.fr[d.getDay()])} ${d.getDate()} ${MO.fr[d.getMonth()]}`:`${WD.en[d.getDay()]} ${d.getDate()} ${MO.en[d.getMonth()]}`};
const MOFR=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const fmtShort=id=>{const d=dt(id);return `${d.getDate()} ${L==='fr'?MOFR[d.getMonth()]:MO.en[d.getMonth()].slice(0,3)}`};
const wdShort=id=>(L==='fr'?WD.fr:WD.en)[dow(id)].slice(0,3).toUpperCase();

/* ---------------- liturgical helpers ---------------- */
const LC={
 w:{hex:'#efe6d2',en:'White',fr:'Blanc',glow:'rgba(236,220,180,.15)',rib:['#a8987a','#fbf3df','#cbbd9b'],edge:'#c9ad78'},
 r:{hex:'#b3392f',en:'Red',fr:'Rouge',glow:'rgba(179,57,47,.2)',rib:['#5e140f','#cf4a3b','#84211a']},
 g:{hex:'#3f8158',en:'Green',fr:'Vert',glow:'rgba(63,129,88,.2)',rib:['#163d26','#4f9a6b','#245a39']},
 v:{hex:'#76519d',en:'Violet',fr:'Violet',glow:'rgba(118,81,157,.22)',rib:['#2f1c47','#8a63b3','#4a2f6c']},
 b:{hex:'#2c2c31',en:'Black',fr:'Noir',glow:'rgba(150,150,160,.1)',rib:['#050506','#3b3b41','#141417'],edge:'#6d6d74'},
 pv:{hex:'#d48ea4',en:'Rose',fr:'Rose',glow:'rgba(212,142,164,.2)',rib:['#7a3b50','#e7a9bc','#b0677f']}
};
// Snapshot codes for alternative or sequential colours; never fall back to green.
LC.rv={...LC.v,en:"Red / Violet",fr:"Rouge / Violet",rib:[LC.r.hex,LC.r.hex,LC.v.hex],hex:LC.r.hex};
LC.bv={...LC.b,en:"Black / Violet",fr:"Noir / Violet",rib:[LC.b.hex,LC.b.hex,LC.v.hex],edge:LC.v.hex};
LC.vw={...LC.v,en:"Violet / White",fr:"Violet / Blanc",rib:[LC.v.hex,LC.v.hex,LC.w.hex],edge:LC.w.hex};
LC.pv={...LC.pv,en:"Rose or Violet",fr:"Rose ou Violet"};
const lc=c=>LC[c]||{hex:"#77747c",en:"Not verified",fr:"Non vérifiée",glow:"rgba(119,116,124,.12)",rib:["#444","#777","#555"]};
// Generated from src/mass/propers/index.json; parity checked by v13-calendar-availability.
const MASS_READY_COUNTS={"2026-10-25":1,"2026-10-26":1,"2026-10-27":1,"2026-10-28":1,"2026-10-29":1,"2026-10-30":1,"2026-10-31":1,"2026-11-01":1,"2026-11-02":3,"2026-11-03":1,"2026-11-04":1,"2026-11-05":1,"2026-11-06":1,"2026-11-07":1,"2026-11-08":1,"2026-11-09":1,"2026-11-10":1,"2026-11-11":1,"2026-11-12":1,"2026-11-13":1,"2026-11-14":1,"2026-11-15":1,"2026-11-16":1,"2026-11-17":1,"2026-11-18":1,"2026-11-19":1,"2026-11-20":1,"2026-11-21":1,"2026-11-22":1,"2026-11-23":1,"2026-11-24":1,"2026-11-25":1,"2026-11-26":1,"2026-11-27":1,"2026-11-28":1,"2026-11-29":1,"2026-11-30":1,"2026-12-01":1,"2026-12-02":1,"2026-12-03":1,"2026-12-04":1,"2026-12-05":1,"2026-12-06":1,"2026-12-07":1,"2026-12-08":1,"2026-12-09":1,"2026-12-10":1,"2026-12-11":1,"2026-12-12":1,"2026-12-13":1,"2026-12-14":1,"2026-12-15":1,"2026-12-16":1,"2026-12-17":1,"2026-12-18":1,"2026-12-19":1,"2026-12-20":1,"2026-12-21":1,"2026-12-22":1,"2026-12-23":1,"2026-12-24":1,"2026-12-25":3,"2026-12-26":1,"2026-12-27":1,"2026-12-28":1,"2026-12-29":1,"2026-12-30":1,"2026-12-31":1,"2027-01-01":1,"2027-01-02":1,"2027-01-03":1,"2027-01-04":1,"2027-01-05":1,"2027-01-06":1,"2027-01-07":1,"2027-01-08":1,"2027-01-09":1,"2027-01-10":1,"2027-01-11":1,"2027-01-12":1,"2027-01-13":1,"2027-01-14":1,"2027-01-15":1,"2027-01-16":1,"2027-01-17":1,"2027-01-18":1,"2027-01-19":1,"2027-01-20":1,"2027-01-21":1,"2027-01-22":1,"2027-01-23":1,"2027-01-24":1,"2027-01-25":1,"2027-01-26":1,"2027-01-27":1,"2027-01-28":1,"2027-01-29":1,"2027-01-30":1,"2027-01-31":1,"2027-02-07":1,"2027-02-14":1,"2027-03-28":1,"2027-04-04":1,"2027-02-21":1,"2027-02-28":1,"2027-03-07":1,"2027-03-14":1,"2027-02-10":1,"2027-03-21":1,"2027-03-25":1};
const holyThursdayReview=id=>id==='2027-03-25'&&massReady(id);
function massReady(id){return Number.isInteger(MASS_READY_COUNTS[id])&&MASS_READY_COUNTS[id]>0}
function formularyReady(id,i){return massReady(id)&&Number.isInteger(i)&&i>=0&&i<MASS_READY_COUNTS[id]}
function massAvailabilityLabel(id){if((id==='2027-03-21'||id==='2027-03-25')&&massReady(id))return L==='fr'?'Propre disponible pour révision':'Proper available for review';return massReady(id)?(L==='fr'?'Propre disponible':'Proper available'):(L==='fr'?'Propre indisponible pour cette date':'Proper unavailable for this date')}

const PCOL={violet:'#5f4483',white:'#d8ceb3',green:'#2e6a48',red:'#9a3228'};
const day=id=>D.days[id]||null;
const cmp=id=>{const c=D.compact[id];return c?{en:c[0],r:c[1],c:c[2],cm:c[3]}:null};
const ordFr=r=>r==='I'?'Ier':r+'e';
function frTemporal(s){
 if(!s)return s;
 const map={'Feria':'Férie','Vigil of Christmas':'Vigile de Noël','Feria in the Octave of Christmas':'Jour dans l’octave de Noël','Sunday in the Octave of Christmas':'Dimanche dans l’octave de Noël',
  'Octave Day of Christmas':'Octave de la Nativité','Epiphany of the Lord':'Épiphanie de Notre-Seigneur','Holy Name of Jesus':'Saint Nom de Jésus','The Holy Family: Jesus, Mary & Joseph':'La Sainte Famille',
  'Septuagesima Sunday':'Dimanche de la Septuagésime','Sexagesima Sunday':'Dimanche de la Sexagésime','Christ the King':'Le Christ-Roi','Commemoration of All Souls':'Commémoraison des fidèles défunts',
  'All Saints':'La Toussaint','The Nativity of Our Lord':'Nativité de Notre-Seigneur','Immaculate Conception of the Blessed Virgin Mary':'Immaculée Conception de la Sainte Vierge',
  'Presentation of the Blessed Virgin Mary':'Présentation de la Sainte Vierge','Commemoration of the Baptism of the Lord':'Baptême de Notre-Seigneur'};
 if(map[s])return map[s];
 let m;
 if((m=s.match(/^([IVXL]+) Sunday of Advent$/)))return `${ordFr(m[1])} dimanche de l’Avent`;
 if((m=s.match(/^([IVXL]+) Sunday after Epiphany$/)))return `${ordFr(m[1])} dimanche après l’Épiphanie`;
 if((m=s.match(/^([IVXL]+) Sunday after Pentecost$/)))return `${ordFr(m[1])} dimanche après la Pentecôte`;
 if((m=s.match(/^Feria (II|III|IV|V|VI) after (.+)$/))){const dn={II:'Lundi',III:'Mardi',IV:'Mercredi',V:'Jeudi',VI:'Vendredi'}[m[1]];return `${dn} après le ${frTemporal(m[2])}`}
 if((m=s.match(/^(?:Sabbato|Saturday) after (.+)$/)))return `Samedi après le ${frTemporal(m[1])}`;
 if((m=s.match(/^Ember (Wednesday|Friday|Saturday) of Advent$/)))return `${{Wednesday:'Mercredi',Friday:'Vendredi',Saturday:'Samedi'}[m[1]]} des Quatre-Temps de l’Avent`;
 if((m=s.match(/Mass of the B\. V\. M\. – (.+)$/)))return `Sainte Marie le samedi – ${m[1]}`;
 return s;
}
const normFr=s=>{if(!/,/.test(s))s=s.replace(/\s(Évêque|Eveque|Pape|Confesseur|Docteur|Martyr|Martyrs|Vierge|Abbé|Veuve|Apôtre|Diacre|Prêtre|Religieuse)\b/,', $1');return s.replace(/, (.*)$/,(m,a)=>', '+a.toLowerCase().replace(/eglise/,'Église').replace(/église/,'Église'))};
function titleOf(id){
 if(holyThursdayReview(id))return L==='fr'?'Jeudi saint':'Holy Thursday';
 const d=day(id);
 if(d){if(L==='fr')return d.fr?normFr(d.fr):frTemporal(d.en==='Feria'?(d.t||d.en):d.en);return d.en==='Feria'?(d.t||'Feria'):d.en}
 const c=cmp(id);if(!c)return '';return L==='fr'?frTemporal(c.en):c.en;
}
const rankOf=id=>(day(id)||cmp(id)||{}).r;
const colOf=id=>(day(id)||cmp(id)||{}).c;
// The compact Ordo uses sequential colours on these two days; retain both,
// and explain the transition rather than inferring a green ordinary Mass.
function triduumColourNote(id){
 const c=colOf(id);
 return c==='bv'?(L==='fr'?'Vendredi saint : noir, puis violet pour la communion.':'Good Friday: black, then violet for Communion.'):
 c==='vw'?(L==='fr'?'Samedi saint : violet pour les rites de la Vigile, puis blanc pour la messe.':'Holy Saturday: violet for the Vigil rites, then white for Mass.'):'';
}
const rankLabel=r=>!ROM[r]?(L==='fr'?'Classe non vérifiée':'Rank not verified'):L==='fr'?`${r===1?'Ire':ROM[r]+'e'} ${t('class')}`:`${ROM[r]} ${t('class')}`;
const commOf=c=>L==='fr'?(c.fr&&!/^(Dominica|Feria|Sabbato)/.test(c.fr)?normFr(c.fr):frTemporal(c.en)):c.en;
function yearOf(id){for(const k in D.years){const y=D.years[k];if(id>=y.start&&id<=y.end)return y}return null}
function periodOf(id){const y=yearOf(id);return y?y.periods.find(p=>id>=p.start&&id<=p.end):null}
const pName=p=>L==='fr'?p.fr:p.en;
const PREF={'Communis':['Common','Commune'],'de sanctissima Trinitate':['Holy Trinity','Sainte Trinité'],'de Nativitate Domini':['Nativity','Nativité'],'de Apostolis':['Apostles','Apôtres'],
 'de D.N. Jesu Christi Rege':['Christ the King','Christ-Roi'],'de Epiphania Domini':['Epiphany','Épiphanie'],'de Beata Maria Virgine':['Blessed Virgin','Sainte Vierge'],'de Quadragesima':['Lent','Carême'],'Defunctorum':['For the Dead','Des défunts']};
const isRequiem=id=>{const d=day(id);return !!d&&(/All Souls|Requiem/.test(d.en)||d.c==='b')};
const isSunday=id=>dow(id)===0;
const MASSES=D.masses;const massById=id=>MASSES.find(m=>m.id===id);
const CREDOS=['I','II','III','IV','V','VI'];
const CREDO_NOTE={en:{I:'The oldest melody',III:'17th century · the most widely sung',IV:'“Cardinalis” · 15th century'},fr:{I:'La mélodie la plus ancienne',III:'XVIIe siècle · la plus chantée',IV:'« Cardinalis » · XVe siècle'}};
const USE_FR={'Easter season':'Temps pascal','Solemn feasts':'Fêtes solennelles','Feasts':'Fêtes','Feasts of the Blessed Virgin Mary':'Fêtes de la Sainte Vierge','Sundays through the year':'Dimanches per annum',
 'Octave celebrations in historical source':'Octaves (source historique)','Ferias and commemorations in historical source':'Féries et mémoires (source historique)','Ferias through the year':'Féries per annum',
 'Sundays in Advent and Lent':'Dimanches de l’Avent et du Carême','Advent and Lenten ferias, vigils, Ember days and Rogations':'Féries de l’Avent et du Carême, vigiles, Quatre-Temps, Rogations'};
const useOf=m=>L==='fr'?(USE_FR[m.use]||m.use):m.use;
function fits(id){
 const d=day(id);if(!d)return [];
 if(isRequiem(id))return ['REQ'];
 const p=periodOf(id),pid=p&&p.id,sun=isSunday(id),en=d.en;
 if(['easter','ascension','pentecost'].includes(pid))return ['I'];
 if(/Blessed Virgin|B\. V\. M\.|Immaculate|Mary/.test(en))return ['IX','X'];
 if(sun&&['advent','lent','passion'].includes(pid))return ['XVII'];
 if(!sun&&(d.c==='v'||d.c==='pv')&&/^(Feria|Sabbato|Ember|Saturday|Vigil)/.test(en))return ['XVIII'];
 if(sun&&d.c==='g')return ['XI'];
 if(d.r===1)return ['II','III'];
 if(d.r<=3)return ['IV','V','VI','VII','VIII','XII','XIII'];
 return ['XVI'];
}
/* ---------------- small builders ---------------- */
let gid=0;
function ribbon(c,cls='ribbon',h=116){
 const C=lc(c),id='rb'+(++gid),w=15;
 const edge=C.edge?`<path d="M.6 0V${h-.8}" stroke="${C.edge}" stroke-width="1.1" opacity=".75"/><path d="M14.4 0V${h-.8}" stroke="${C.edge}" stroke-width="1.1" opacity=".75"/>`:'';
 return `<svg class="${cls}" style="height:${h}px" viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${C.rib[0]}"/><stop offset=".42" stop-color="${C.rib[1]}"/><stop offset=".7" stop-color="${C.rib[2]}"/><stop offset="1" stop-color="${C.rib[0]}"/></linearGradient>
 <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".12" stop-color="#000" stop-opacity="0"/></linearGradient></defs>
 <path d="M0 0H${w}V${h}L${w/2} ${h-10}L0 ${h}Z" fill="url(#${id})"/><path d="M0 0H${w}V${h}L${w/2} ${h-10}L0 ${h}Z" fill="url(#${id}s)"/>${edge}
 <path d="M5 0V${h-6}M9.5 0V${h-8}" stroke="#fff" stroke-opacity=".09" stroke-width=".6"/></svg>`;
}
const ico={
 cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><circle cx="12" cy="14.5" r="1.3" fill="currentColor" stroke="none"/></svg>',
 back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
 arr:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
 l:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M15 5l-7 7 7 7"/></svg>',
 r:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 5l7 7-7 7"/></svg>',
 x:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 chev:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 5l7 7-7 7"/></svg>',
 t1:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/><path d="M12 10v4M10 12h4"/></svg>',
 t2:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 3c-1 2-1.6 4.5-1.6 7.5V20M12 3c1 2 1.6 4.5 1.6 7.5V20M10.4 11c-2.2 1.3-3.6 3.6-4 7.8M13.6 11c2.2 1.3 3.6 3.6 4 7.8"/></svg>',
 t3:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13"/></svg>',
 t4:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg>'
};
function tabbar(active){
 return [['t1','today'],['t2','pray'],['t3','formation'],['t4','explore']].map(([i,k],n)=>`<button class="${n===active?'on':''}" data-a="${n===0?'goHome':'noop'}">${ico[i]}<span>${t(k)}</span></button>`).join('');
}
function notation(mv,massId,L0=7.2,max=8){
 const g=D.gabc[mv+':'+massId];if(!g)return '';
 return GABC.svg(g.g,{L:L0,maxSyl:max}).svg;
}
function nota(mv,massId,{L0=7.2,max=8,label=true}={}){
 const g=D.gabc[mv+':'+massId];if(!g)return '';
 return `<div class="nota">${notation(mv,massId,L0,max)}${label?`<span class="lbl">${t('notaLbl')}<br>${g.id.replace('GREGOBASE-','GregoBase #')}</span>`:''}</div>`;
}

/* ---------------- the Ordo block (shared) ---------------- */
function ordoBlock(id,{tap=true}={}){
 const d=day(id);if(!d)return `<div class="ordo"><div class="ln"><span class="k">${t('ofSeason')}</span><span class="x mu">${t('noProper')}</span></div></div>`;
 const v=b=>b===true?`<div class="v">${t('said')}</div>`:b===false?`<div class="v off">${t('omitted')}</div>`:`<div class="v na">—<small>${t('withheld')}</small></div>`;
 const pf=d.pref?`<div class="v">${(PREF[d.pref]||[d.pref,d.pref])[L==='fr'?1:0]}<small>${esc(d.pref)}</small></div>`:`<div class="v na">—<small>${t('withheld')}</small></div>`;
 let h=`<div class="ordo"><div class="g3"><div><div class="k">${t('gloria')}</div>${v(d.g)}</div><div><div class="k">${t('credo')}</div>${v(d.cr)}</div><div><div class="k">${t('preface')}</div>${pf}</div></div>`;
 if(d.intr&&d.intr.la){
  const la=d.intr.la.split(/\s+/).slice(0,6).join(' ').replace(/[,:;.]$/,'')+'…';
  const tr=(L==='fr'?d.intr.fr:d.intr.en)||'';const trs=tr.split(/\s+/).slice(0,8).join(' ').replace(/[,:;.]$/,'')+'…';
  h+=`<div class="ln"><span class="k">${t('introitK')}</span><span class="x ${tap?'tapsw':''}" ${tap?'data-a="swap"':''}><span class="swap"><span class="a"><i>${esc(la)}</i></span><span class="b">${esc(trs)}</span></span></span></div>`;
 }
 if(d.seq&&isRequiem(id))h+=`<div class="ln"><span class="k">${t('seqK')}</span><span class="x"><i>Dies iræ, dies illa</i></span></div>`;
 if(d.comm&&d.comm.length)h+=`<div class="ln"><span class="k">${t('commK')}</span><span class="x">${d.comm.map(c=>esc(commOf(c))).join(' · ')}</span></div>`;
 if(d.ep||d.go){const ix=L==='fr'?0:1;h+=`<div class="ln"><span class="k">${t('readK')}</span><span class="x">${d.ep?`<em>${t('epistle')}</em> ${esc(d.ep[ix])}`:''}${d.go?`<br><em>${t('gospel')}</em> ${esc(d.go[ix].replace(/\.$/,''))}`:''}</span></div>`}
 return h+'</div>';
}

/* =================== MASS DOOR =================== */
function ordinaryState(id){
 const p=prof(),sel=p.sel;const ids=[sel.KYRIE,sel.GLORIA,sel.SANCTUS_BENEDICTUS,sel.AGNUS_DEI];
 const k=massById(sel.KYRIE);
 const same=ids.every(x=>x===sel.KYRIE||(x===null&&['MASS_16','MASS_17','MASS_18'].includes(sel.KYRIE)));
 return {p,sel,k,same};
}
// Selected-formulary summaries derived from the same November/December packed Proper records.
const FORMULARY_PREVIEWS={"2026-12-25":[{"title":["Midnight Mass","Messe de minuit"],"source":"Sancti/12-25m1","g":true,"cr":true,"pref":"de Nativitate Domini","requiem":false,"comm":null,"intr":{"la":"Dóminus dixit ad me: Fílius meus es tu, ego hódie génui te.","en":"The Lord said to Me, You are My Son; this day I have begotten You.","fr":"Le Seigneur m’a dit : « tu es mon Fils. C’est moi qui t’engendre aujourd’hui »"},"ep":["Titus 2:11-15","Tit 2:11-15"],"go":["Luke 2:1-14","Luc 2:1-14"]},{"title":["Mass at Dawn","Messe de l’aurore"],"source":"Sancti/12-25m2","g":true,"cr":true,"pref":"de Nativitate Domini","requiem":false,"comm":["St Anastasia, Martyr","Sainte Anastasie, martyre"],"intr":{"la":"Lux fulgébit hódie super nos: quia natus est nobis Dóminus: et vocábitur Admirábilis, Deus, Princeps pacis, Pater futúri sǽculi: cujus regni non erit finis.","en":"A light shall shine upon this day: for the Lord is born to us: and He shall be called Wonder-Counselor, God-Hero, Father-Forever, Prince of Peace: of Whose reign there shall be no end.","fr":"La lumière va resplendir aujourd’hui sur nous : car le Seigneur nous est né : et on l’appellera l’Admirable, le Dieu fort, prince de la paix, Père du siècle à venir : car son règne n’aura pas de fin."},"ep":["Titus 3:4-7","Tit 3:4-7."],"go":["Luke 2:15-20","Luc 2:15-20"]},{"title":["Mass during the Day","Messe du jour"],"source":"Sancti/12-25m3","g":true,"cr":true,"pref":"de Nativitate Domini","requiem":false,"comm":null,"intr":{"la":"Puer natus est nobis, et fílius datus est nobis: cujus impérium super húmerum ejus: et vocábitur nomen ejus magni consílii Angelus.","en":"A Child is born to us, a Son is given to us; upon His shoulder dominion rests; and His name shall be called the Angel of great counsel.","fr":"Un enfant nous est né, un fils nous est donné : la souveraineté repose sur son épaule et on l’appellera le Messager d’en haut."},"ep":["Heb 1:1-12","Hebr 1:1-12"],"go":["John 1:1-14","Joann 1:1-14"]}],"2026-11-02":[{"title":["First Mass","Première messe"],"source":"Sancti/11-02m1","g":false,"cr":false,"pref":"Defunctorum","requiem":true,"comm":null,"intr":{"la":"Réquiem ætérnam dona eis, Dómine: et lux perpétua lúceat eis.","en":"Eternal rest give to them, O Lord; and let perpetual light shine upon them.","fr":"Donnez-leur, Seigneur, le repos éternel, et que sur eux brille à jamais votre lumière."},"ep":["1 Cor. 15:51-57","1 Cor 15:51-57"],"go":["John 5:25-29","Joann 5:25-29"]},{"title":["Second Mass","Deuxième messe"],"source":"Sancti/11-02m2","g":false,"cr":false,"pref":"Defunctorum","requiem":true,"comm":null,"intr":{"la":"Réquiem ætérnam dona eis, Dómine: et lux perpétua lúceat eis.","en":"Eternal rest give to them, O Lord; and let perpetual light shine upon them.","fr":"Donnez-leur, Seigneur, le repos éternel, et que sur eux brille à jamais votre lumière."},"ep":["2 Mach. 12:43-46","2 Mach 12:43-46"],"go":["John 6:37-40","Joann 6:37-40"]},{"title":["Third Mass","Troisième messe"],"source":"Sancti/11-02m3","g":false,"cr":false,"pref":"Defunctorum","requiem":true,"comm":null,"intr":{"la":"Réquiem ætérnam dona eis, Dómine: et lux perpétua lúceat eis.","en":"Eternal rest give to them, O Lord; and let perpetual light shine upon them.","fr":"Donnez-leur, Seigneur, le repos éternel, et que sur eux brille à jamais votre lumière."},"ep":["Apoc 14:13","Apoc 14:13"],"go":["John 6:51-55","Joann 6:51-55"]}]};
function selectedFormulary(id,index){
 if(holyThursdayReview(id)&&index===0)return {title:["Mass of the Lord's Supper","Messe de la Cène du Seigneur"],source:"Tempora/Quad6-4r",g:true,cr:false,pref:"De Cruce",requiem:false,comm:null,intr:{en:"But it behooves us to glory in the cross of Our Lord Jesus Christ",fr:"Il faut que nous nous glorifions dans la croix de Notre-Seigneur Jésus-Christ"},ep:["1 Corinthians 11:20–32","1 Corinthiens 11, 20–32"],go:["John 13:1–15","Jean 13, 1–15"]};
 return FORMULARY_PREVIEWS[id]?.[index]||null;
}
function formularyPreview(id,index){
 const p=selectedFormulary(id,index);if(!p)return ordoBlock(id);
 const ix=L==='fr'?1:0, v=b=>b?t('said'):t('omitted');
 return `<div class="ordo"><div class="ln"><b>${esc(p.title[ix])}</b></div><div class="g3"><div><div class="k">${t('gloria')}</div><div class="v">${v(p.g)}</div></div><div><div class="k">${t('credo')}</div><div class="v">${v(p.cr)}</div></div><div><div class="k">${t('preface')}</div><div class="v">${p.pref==='De Cruce'?(L==='fr'?'De la Croix':'Of the Cross'):L==='fr'?(p.requiem?'Défunts':'Nativité'):(p.requiem?'Requiem':'Nativity')}</div></div></div><div class="ln"><span class="k">${t('introitK')}</span><span class="x"><i>${esc(p.intr[L])}</i></span></div>${p.comm?`<div class="ln"><span class="k">${t('commK')}</span><span class="x">${esc(p.comm[ix])}</span></div>`:''}<div class="ln"><span class="k">${t('readK')}</span><span class="x"><em>${t('epistle')}</em> ${esc(p.ep[ix])}<br><em>${t('gospel')}</em> ${esc(p.go[ix])}</span></div></div>`;
}
function summary(id){
 if(!massReady(id))return massAvailabilityLabel(id);
 const f=S.door.form;const selected=selectedFormulary(id,S.door.which);const parts=[...(selected?[selected.title[L==='fr'?1:0]]:[]),t('formShort')[f]];
 if(f!=='low'){
  if(isRequiem(id))parts.push(prof().faure?'Fauré · Requiem':'Missa pro defunctis');
  else{const o=ordinaryState(id);parts.push(o.same?`Kyriale ${o.k.n}`:t('mixed'));const d=day(id);if(d&&d.cr===true)parts.push('Credo '+credoRoman(prof().credo))}
 }
 return parts.join(' · ');
}
const R2I=r=>({I:1,II:2,III:3,IV:4,V:5,VI:6,VII:7,VIII:8,IX:9,X:10,XI:11,XII:12,XIII:13,XIV:14,XV:15,XVI:16,XVII:17,XVIII:18})[r];
function massRange(list){if(!list.length)return '';const n=list.map(R2I).sort((a,b)=>a-b);const I2R=i=>MASSES[i-1].n;const out=[];let s=n[0],p=n[0];
 for(const x of n.slice(1).concat([99])){if(x===p+1){p=x;continue}out.push(s===p?I2R(s):p===s+1?I2R(s)+', '+I2R(p):I2R(s)+'–'+I2R(p));s=p=x}
 return (n.length>1?(L==='fr'?'messes ':'Masses '):(L==='fr'?'messe ':'Mass '))+out.join(', ')}
const credoRoman=c=>CREDOS[+c.slice(-2)-1];
function renderDoor(){
 const id=S.doorDate,d=day(id)||{},c=colOf(id),C=lc(c),p=prof();
 let h=`<div class="navbar"><button class="icb" data-a="back">${ico.back}</button><span class="ttl">${t('mass').toUpperCase()}</span><span style="width:40px"></span></div>`;
 h+=`<div class="daycard" style="--glow:${C.glow};margin-top:-6px">${ribbon(c,'ribbon',84)}<div class="dayhead"><div class="eyb" style="color:var(--mu)">${fmtLong(id).toUpperCase()}</div>${d.la?`<div class="la">${esc(d.la)}</div>`:''}<h1>${esc(titleOf(id))}</h1>
 <div class="chips"><span class="chip">${rankLabel(rankOf(id)).toUpperCase()}</span><span class="chip"><i class="sw" style="background:${C.hex}"></i>${(L==='fr'?C.fr:C.en).toUpperCase()}</span></div>
 ${d.t&&d.t!==d.en&&!/^Feria$/.test(d.en)?`<div class="season">${t('ofSeason')} · ${esc(L==='fr'?frTemporal(d.t):d.t)}</div>`:''}</div></div>
 <div style="margin:0 14px">${ordoBlock(id)}</div>`;
 // which Mass
 const opts=d.opts&&d.opts.length?d.opts:[titleOf(id)];
 const xmas=/Nativity of Our Lord/.test(d.en||''),souls=/All Souls/.test(d.en||'');
 const optName=(o,i)=>{if(opts.length>1){if(xmas)return [[ 'Midnight Mass','Messe de minuit'],['Mass at Dawn','Messe de l’aurore'],['Mass during the Day','Messe du jour']][i][L==='fr'?1:0];
   if(souls)return [['First Mass','Première messe'],['Second Mass','Deuxième messe'],['Third Mass','Troisième messe']][i][L==='fr'?1:0]}return t('massOfDay')};
 h+=`<div class="dsec"><div class="eyb">${t('whichMass').toUpperCase()}</div>${opts.map((o,i)=>{
  return `<button class="opt ${S.door.which===i&&!S.door.alt?'on':''}" data-a="which" data-v="${i}"><span class="rd"></span><span class="tx"><b>${esc(optName(o,i))}</b><small>${esc(titleOf(id))}</small></span></button>`}).join('')}
  <div class="alt">${['votive','requiem','nuptial','other'].map(k=>`<button data-a="toast" data-v="${k}">${t(k)}</button>`).join('')}</div>
  <div class="note"><span class="i">i</span><span>${t('icksp')} <a>${t('view')} ›</a></span></div></div>`;
 // form
 const F=S.door.form;
 h+=`<div class="dsec"><div class="eyb">${t('formK').toUpperCase()}</div><div class="forms">${[['low','low','lowL'],['cantata','sung','sungL'],['solemn','solemn','solemnL']].map(([k,ic,ll])=>`<button class="form ${F===k?'on':''}" data-a="form" data-v="${k}"><span class="sil" style="-webkit-mask-image:url(${ICN[ic]});mask-image:url(${ICN[ic]})"></span><b>${t(ic==='sung'?'sung':ic)}</b><small>${t(ll)}</small></button>`).join('')}</div>
 <div class="box">${F!=='low'?`<button class="tgl" data-a="tg" data-v="incense"><span class="tx"><b>${t('incense')}</b><small>${t('incenseS')}</small></span><span class="sw2 ${S.door.incense||F==='solemn'?'on':''}"></span></button>`:''}
 ${id==='2027-02-10'&&massReady(id)?`<button class="tgl" data-a="tg" data-v="ashesRite"><span class="tx"><b>${L==='fr'?'Bénédiction et imposition des cendres':'Blessing and imposition of ashes'}</b><small>${L==='fr'?'Suivre le rite avant la Messe (version de révision).':'Follow the rite before Mass (review version).'}</small></span><span class="sw2 ${S.door.ashesRite?'on':''}"></span></button>`:''}
 ${id==='2027-02-10'&&massReady(id)&&!S.door.ashesRite?`<button class="tgl" data-a="tg" data-v="afterAshes"><span class="tx"><b>${L==='fr'?'Messe après les cendres':'Mass after ashes'}</b><small>${L==='fr'?'Activez seulement si la bénédiction et l’imposition viennent d’avoir lieu. Le rite des cendres n’est pas inclus.':'Enable only when blessing and imposition have just taken place. The ashes rite itself is not included.'}</small></span><span class="sw2 ${S.door.afterAshes?'on':''}"></span></button>`:''}
 ${id==='2027-03-21'&&massReady(id)?`<button class="tgl" data-a="tg" data-v="palmsRite"><span class="tx"><b>${L==='fr'?'Bénédiction et procession des rameaux':'Blessing and procession of palms'}</b><small>${L==='fr'?'Suivre le rite avant la Messe (version de révision).':'Follow the rite before Mass (review version).'}</small></span><span class="sw2 ${S.door.palmsRite?'on':''}"></span></button>`:''}
 ${id==='2027-03-21'&&massReady(id)&&!S.door.palmsRite?`<button class="tgl" data-a="tg" data-v="afterPalms"><span class="tx"><b>${L==='fr'?'Messe après la procession':'Mass after the procession'}</b><small>${L==='fr'?'Seulement après la bénédiction et la procession des rameaux. Le rite précédent n’est pas inclus.':'Only after the blessing and procession of palms. The preceding rite is not included.'}</small></span><span class="sw2 ${S.door.afterPalms?'on':''}"></span></button>${S.door.form!=='low'?`<button class="tgl" data-a="tg" data-v="passionMinisters"><span class="tx"><b>${L==='fr'?'Ministres de la Passion':'Appointed Passion ministers'}</b><small>${L==='fr'?'Plusieurs ministres ordonnés proclament la Passion.':'Appointed ordained ministers proclaim the Passion.'}</small></span><span class="sw2 ${S.door.passionMinisters?'on':''}"></span></button>`:''}`:''}
 ${id==='2027-03-21'&&massReady(id)&&S.door.form==='low'&&!S.door.afterPalms&&!S.door.palmsRite?`<button class="tgl" data-a="tg" data-v="shortPalm"><span class="tx"><b>${L==='fr'?'Évangile abrégé (Mt 27, 45–52)':'Alternate Gospel (Mt 27:45–52)'}</b><small>${L==='fr'?'Uniquement pour la deuxième ou troisième messe basse du même célébrant.':'Only for the second or third Low Mass of the same celebrant.'}</small></span><span class="sw2 ${S.door.shortPalm?'on':''}"></span></button>`:''}
 ${isSunday(id)&&!(id==='2027-03-21'&&(S.door.afterPalms||S.door.palmsRite))?`<button class="tgl" data-a="tg" data-v="asp"><span class="tx"><b>${t('asperges')}</b><small>${t('aspergesS')}</small></span><span class="sw2 ${S.door.asp?'on':''}"></span></button>`:''}
 ${F==='low'&&!isSunday(id)?`<div class="tgl"><span class="tx"><small>${L==='fr'?'Ni encens ni aspersion à la messe basse un jour de semaine.':'No incense or Asperges at a weekday Low Mass.'}</small></span></div>`:''}</div></div>`;
 // schola
 h+=`<div class="dsec"><div class="schh"><span class="eyb">${t('schola').toUpperCase()}</span><button class="prof" data-a="pop"><img src="${ICN.schola}" alt="">${esc(p.name)}</button></div>${scholaBlock(id)}</div>`;
 // following
 const seg=(k,arr)=>`<div class="seg">${arr.map(([v,l])=>`<button class="${S.door[k]===v?'on':''}" data-a="set" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
 const hs=(k,arr)=>`<div class="hs">${arr.map(([v,l])=>`<button class="${S.door[k]===v?'on':''}" data-a="set" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
 h+=`<div class="dsec"><div class="eyb">${t('following').toUpperCase()}</div><div class="box">
  <div class="frow"><div class="k">${t('follow')}</div>${seg('follow',[['simple','Simple'],['live',t('live')],['pace',t('pace')]])}</div>
  <div class="frow"><div class="k">${t('trans')}</div>${seg('trans',[['en','English'],['fr','Français']])}</div>
  <div class="frow"><div class="k">${t('before')}</div>${hs('before',[['none',t('none')],['ambrose',t('ambrose')],['aquinas',t('aquinas')]])}</div>
  <div class="frow"><div class="k">${t('after')}</div>${hs('after',[['none',t('none')],['anima',t('anima')],['gratias',t('gratias')],['benedicite',t('benedicite')]])}</div></div></div>`;
 h+=`<div style="height:170px"></div>`;
 $('#doorScroll').innerHTML=h;
 $('#dock').innerHTML=`<button class="enter" data-a="begin"><span class="t"><b>${t('begin')}</b><small>${esc(summary(id).toUpperCase())}</small></span><span class="go">${ico.arr}</span></button><div class="links"><span>${t('prepare')}</span><span>·</span><span>${t('thanks')}</span></div>`;
 renderPop();
}
function frOpt(o,id){
 return o.replace('Commemoration of All Souls','Commémoraison des fidèles défunts').replace('The Nativity of Our Lord','Nativité de Notre-Seigneur').replace('Second Mass','Deuxième messe').replace('Third Mass','Troisième messe').replace('Morning Mass','Messe de l’aurore').replace('Day Mass','Messe du jour').replace(/^([^–]+)$/,()=>titleOf(id));
}
function scholaBlock(id){
 if(holyThursdayReview(id))return `<p class="note">${L==='fr'?'La schola suit les chants attendus dans le lecteur de la Messe du Jeudi saint. Pas de notation approuvée du Mandatum ni des rites après la Messe.':'Schola follows the expected chants in the Holy Thursday reader. No approved notation for Mandatum or post-Mass rites.'}</p><div class="box"><p>Mandatum novum · Ubi caritas · Pange lingua · Tantum ergo</p><p>Benedicamus Domino</p></div>`;
 const F=S.door.form,p=prof(),d=day(id)||{};
 const sw=(k,on)=>`<span class="sw2 ${on?'on':''}"></span>`;
 const organ=`<div class="box"><div class="frow" style="padding-bottom:4px"><div class="k">${t('organ')}</div></div>
  <button class="tgl" data-a="pt" data-v="organIn"><span class="tx"><b>${t('organIn')}</b></span>${sw('organIn',p.organIn)}</button>
  <div class="motet"><span class="tx"><b>${t('offMotet')}</b><input data-a="noop" data-in="offMotet" value="${esc(p.offMotet)}" placeholder="${t('addTitle')}"></span></div>
  <div class="motet"><span class="tx"><b>${t('comMotet')}</b><input data-a="noop" data-in="comMotet" value="${esc(p.comMotet)}" placeholder="${t('addTitle')}"></span></div>
  <button class="tgl" data-a="pt" data-v="organOut"><span class="tx"><b>${t('organOut')}</b></span>${sw('organOut',p.organOut)}</button></div>`;
 if(F==='low')return `<div class="note" style="margin-top:0"><span class="i">i</span><span>${t('lowSchola')}</span></div>${organ}`;
 const segp=(k,arr)=>`<div class="seg">${arr.map(([v,l])=>`<button class="${p[k]===v?'on':''}" data-a="pset" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
 if(isRequiem(id)){
  return `<div class="ord" style="cursor:default"><div class="top"><span class="numr" style="font-size:20px">✝</span><span class="nm"><b>${t('reqOrd')}</b><small>${t('reqOrdS')}</small></span></div></div>
  <div class="box"><button class="tgl" data-a="pt" data-v="faure"><span class="tx"><b>${t('faure')}</b><small>${t('faureS')}</small></span>${sw('faure',p.faure)}</button>
  <button class="tgl" data-a="pt" data-v="libera"><span class="tx"><b>${t('libera')}</b><small>${t('liberaS')}</small></span>${sw('libera',p.libera)}</button></div>
  <div class="card2"><div class="hd"><span class="eyb">${t('credo').toUpperCase()}</span><span class="st">${t('credoReq')}</span></div></div>
  <div class="box"><div class="frow"><div class="k">${t('propers')}<small>Requiem</small></div>${segp('propers',[['greg',t('greg')],['tone',t('tone')],['recto',t('recto')]])}</div>
  <div class="frow"><div class="k">${t('dismissal')}<small>${t('rip')}</small></div></div></div>${organ}`;
 }
 const o=ordinaryState(id),k=o.k;const noGl=d.g===false;
 const mvs=[['KYRIE','kyrie'],['GLORIA','gloria'],['SANCTUS_BENEDICTUS','sanctus'],['AGNUS_DEI','agnus']].map(([mv,lab])=>{
  const m=massById(o.sel[mv]);
  if(mv==='GLORIA'&&noGl)return `<span class="off">${t('gloria')}</span>`;
  if(mv==='GLORIA'&&!m)return `<span class="warn">${t('gloria')} · ${t('chooseGloria')}</span>`;
  return `<span>${t(lab)} ${m?m.n:'—'}</span>`}).join('');
 const f=fits(id).filter(x=>x!=='REQ');
 let h=`<button class="ord" data-a="sheet"><span class="top"><span class="numr ${o.same?'':'mix'}">${o.same?k.n:'⁂'}</span><span class="nm"><span class="eyb" style="font-size:8.5px">${t('kyriale').toUpperCase()}</span><b>${o.same?esc(k.name):t('mixed')}</b><small>${o.same?esc(useOf(k)):''}</small></span><span class="chg">${t('change')} ›</span></span>
 ${nota('KYRIE',o.sel.KYRIE,{L0:8.4})}<span class="mv">${mvs}</span></button>
 <div class="hint"><span class="note" style="margin:0"><span class="i">i</span></span><span><b>${t('usage')} ${t('usageFor')}:</b> ${massRange(f)} — ${t('info')}.</span></div>`;
 // credo
 const cr=d.cr===true;
 h+=`<div class="card2"><div class="hd"><span class="eyb">${t('credo').toUpperCase()}</span><span class="st ${cr?'ok':''}">${cr?t('credoSung'):t('credoNot')}</span></div>
 <div class="romans ${cr?'':'dim'}">${CREDOS.map((r,i)=>`<button class="${p.credo==='CREDO_0'+(i+1)?'on':''}" data-a="credo" data-v="CREDO_0${i+1}">${r}</button>`).join('')}</div>
 ${CREDO_NOTE[L][credoRoman(p.credo)]?`<div class="hint" style="margin:8px 2px 0">Credo ${credoRoman(p.credo)} · ${CREDO_NOTE[L][credoRoman(p.credo)]}</div>`:''}
 ${cr?nota('CREDO',p.credo):''}</div>`;
 // asperges (Sundays)
 if(isSunday(id)&&S.door.asp){const easter=['easter','ascension','pentecost'].includes((periodOf(id)||{}).id);
  h+=`<div class="card2"><div class="hd"><span class="eyb">${t('aspK').toUpperCase()}</span><span class="st">${easter?t('vidi'):''}</span></div>
  <div class="seg">${(easter?[['V',t('vidiK')]]:[['I',t('aspI')],['II',t('aspII')]]).map(([v,l])=>`<button class="${p.asp===v||easter?'on':''}" data-a="pset" data-k="asp" data-v="${v}">${l}</button>`).join('')}</div></div>`}
 h+=`<div class="box"><div class="frow"><div class="k">${t('propers')}<small>${t('propersS')}</small></div>${segp('propers',[['greg',t('greg')],['tone',t('tone')],['recto',t('recto')]])}</div>
  <div class="frow"><div class="k">${t('sanctusP')}</div>${segp('sanctus',[['greg',t('greg')],['poly',t('poly')]])}</div>
  <div class="frow"><div class="k">${t('dismissal')}<small>${t('ite')} · ${massById(o.sel.KYRIE).n}</small></div></div></div>${organ}`;
 return h;
}
function renderPop(){
 const p=S.profiles;
 $('#pop').innerHTML=`<div class="eyb" style="padding:8px 10px 4px;font-size:8.5px">${t('profiles').toUpperCase()}</div>${p.map(x=>`<button class="${x.id===S.prof?'on':''}" data-a="prof" data-v="${x.id}"><img src="${ICN.schola}" style="width:18px;filter:invert(83%) sepia(22%) saturate(500%) hue-rotate(5deg)"><span>${esc(x.name)}<small>${esc(x.parish)} · ${massById(x.sel.KYRIE).n} · Credo ${credoRoman(x.credo)}</small></span></button>`).join('')}
 <div class="sep"></div><button data-a="toast" data-v="newprof"><span style="width:18px;text-align:center;color:var(--gold)">+</span><span>${t('newProf')}<small>${t('upTo')}</small></span></button>`;
 $('#pop').classList.toggle('on',S.pop);
}

/* ---------------- Kyriale sheet ---------------- */
function renderSheet(){
 const id=S.doorDate,o=ordinaryState(id),f=fits(id),d=day(id)||{};
 let b='';
 if(S.sheetMode==='whole'){
  b=MASSES.map(m=>{const on=o.same&&o.sel.KYRIE===m.id;const noG=!m.mv.includes('GLORIA');
   return `<button class="krow ${on?'on':''}" data-a="pickMass" data-v="${m.id}"><span class="numr sm" ${on?'':'style="filter:saturate(.5) brightness(.8)"'}>${m.n}</span><span class="bd"><b>${esc(m.name)}</b><small>${esc(useOf(m))}</small>
   <span class="tags">${f.includes(m.n)?`<span class="tag">${t('fits').toUpperCase()}</span>`:''}${noG?`<span class="tag ng">${(L==='fr'?'SANS GLORIA':'NO GLORIA')}</span>`:''}${(()=>{const n=m.mv.filter(mv=>D.gabc[mv+':'+m.id]).length;return n?`<span class="tag rs">${L==='fr'?'NOTATION DE RECHERCHE':'RESEARCH NOTATION'} ${n}/${m.mv.length}</span>`:`<span class="tag tx">${L==='fr'?'TEXTE SEUL':'TEXT ONLY'}</span>`})()}</span>${nota('KYRIE',m.id,{L0:7.2,label:false})}</span></button>`}).join('');
 }else{
  b=[['KYRIE','kyrie'],['GLORIA','gloria'],['SANCTUS_BENEDICTUS','sanctus'],['AGNUS_DEI','agnus']].map(([mv,lab])=>{
   const cur=massById(o.sel[mv]);const list=MASSES.filter(m=>m.mv.includes(mv));
   const off=mv==='GLORIA'&&d.g===false;
   return `<div class="mvb ${off?'dim':''}"><div class="k"><b>${t(lab)}</b><small>${cur?esc(cur.n+' · '+cur.name):(L==='fr'?'à choisir':'to choose')}${off?' · '+t('noGloriaToday'):''}</small></div>
   <div class="hs">${list.map(m=>`<button class="${o.sel[mv]===m.id?'on':''}" data-a="pickMv" data-k="${mv}" data-v="${m.id}">${m.n}</button>`).join('')}</div>${cur?nota(mv,cur.id,{L0:6.6}):''}</div>`}).join('');
 }
 $('#sheetIn').innerHTML=`<div class="grab"></div><div class="shh"><div><div class="eyb">${t('sheetE').toUpperCase()}</div><h2>${t('sheetT')}</h2></div><button class="icb" style="position:relative" data-a="closeSheet">${ico.x}</button></div>
 <div style="padding:0 16px 12px"><div class="seg"><button class="${S.sheetMode==='whole'?'on':''}" data-a="smode" data-v="whole">${t('whole')}</button><button class="${S.sheetMode==='mv'?'on':''}" data-a="smode" data-v="mv">${t('byMv')}</button></div></div>
 <div class="shb" id="shb"><div class="note" style="margin-top:0"><span class="i">i</span><span>${L==='fr'?'Aucune mise en musique n’est encore approuvée pour la schola (0 sur 18). Les portées montrées sont des transcriptions de recherche ; seul l’Ite, missa est VIII est approuvé.':'No setting is approved for the Schola yet (0 of 18). The staves shown are research transcriptions; only Ite, missa est VIII is approved.'}</span></div>${b}</div><div class="shf"><p style="font-size:11.5px">${t('src')}</p><button class="btn" data-a="closeSheet">${t('done')}</button></div>`;
}

/* =================== CALENDAR =================== */
function renderCal(){
 const tabs=['day','month','year'];const i=tabs.indexOf(S.ctab);
 $('#calhd').innerHTML=`<div class="r1"><button class="icb" style="position:relative" data-a="back">${ico.back}</button><h2>${t('calendar')}</h2><button class="today" data-a="calToday">${t('today').toUpperCase()}</button></div>
 <div class="ctabs">${tabs.map(k=>`<button class="${S.ctab===k?'on':''}" data-a="ctab" data-v="${k}">${t(k).toUpperCase()}</button>`).join('')}<i style="transform:translateX(${i*100}%)"></i></div>`;
 $('#calScroll').innerHTML=S.ctab==='day'?calDay():S.ctab==='month'?calMonth():calYear();
 $('#tb2').innerHTML=tabbar(0);
}
function calDay(){
 refreshToday();
 const id=S.sel,d=day(id),c=colOf(id),C=lc(c);
 let h=`<div class="dnav"><button data-a="selDay" data-v="${addD(id,-1)}" aria-label="${L==='fr'?'Jour précédent':'Previous day'}">${ico.l}</button><div class="c"><small>${(L==='fr'?WD.fr:WD.en)[dow(id)].toUpperCase()}</small><b>${fmtLong(id).replace(/^\S+\s/,'')} ${id.slice(0,4)}</b></div><button data-a="selDay" data-v="${addD(id,1)}" aria-label="${L==='fr'?'Jour suivant':'Next day'}">${ico.r}</button></div>`;
 h+=`<div class="daycard" style="--glow:${C.glow}">${ribbon(c,'ribbon',84)}<div class="dayhead">${d&&d.la?`<div class="la">${esc(d.la)}</div>`:''}<h1 style="font-size:31px">${esc(titleOf(id))}</h1>
 <div class="chips"><span class="chip">${rankLabel(rankOf(id)).toUpperCase()}</span><span class="chip"><i class="sw" style="background:${C.hex}"></i>${(L==='fr'?C.fr:C.en).toUpperCase()}</span></div>
 ${d&&d.t&&d.t!==d.en&&d.en!=='Feria'?`<div class="season">${t('ofSeason')} · ${esc(L==='fr'?frTemporal(d.t):d.t)}</div>`:''}</div></div>`;
 if(triduumColourNote(id))h+=`<p class="note" style="margin:10px 14px">${esc(triduumColourNote(id))}</p>`;
 h+=`<div style="margin:0 14px">${ordoBlock(id)}</div>`;
 h+=`<div style="margin:12px 14px 0">${massReady(id)?`<button class="btn ghost" data-a="openDoor" data-v="${id}">${t('openMass')} →</button>`:`<p class="note">${massAvailabilityLabel(id)}</p>`}</div>`;
 const p=periodOf(id),y=yearOf(id);
 if(p){const a=diff(p.start,id)+1;const nx=y.periods[y.periods.indexOf(p)+1];const left=diff(id,p.end);const col=PCOL[p.color];
  const nxName=nx?pName(nx):(L==='fr'?'l’Avent':'Advent');
  h+=`<div class="sec" style="margin:22px 14px 0"><div class="custom seasonc" style="background:linear-gradient(180deg,${col}22,${col}08)"><div class="eyb">${(L==='fr'?'TEMPS LITURGIQUE':'LITURGICAL SEASON')}</div><h3>${esc(pName(p))}</h3><p>${esc(L==='fr'?p.summaryFr:p.summaryEn)}</p>
  <div class="prog"><i style="width:${(a/p.days*100).toFixed(1)}%;background:${col==='#d8ceb3'?'#d8ceb3':col}"></i></div><div class="pm"><span>${t('dayOf')(a,p.days)}</span><span>${left>0?t('toGo')(left+1,nxName):t('lastDay')}</span></div></div></div>`}
 const cu=D.customs[id.slice(5)]||[];
 if(cu.length){const c0=cu[cu.length>1?1:0];h+=`<div class="sec" style="margin:12px 14px 0"><div class="custom"><div class="eyb">${t('custom').toUpperCase()}</div><h3>${esc(c0.t[L]||c0.t.en)}</h3><p>${esc(c0.f[L]||c0.f.en)}</p></div></div>`}
 return h+'<div style="height:40px"></div>';
}
function calMonth(){
 const [Y,M]=S.cmonth.split('-').map(Number);const first=`${Y}-${pad(M)}-01`;const nd=new Date(Y,M,0).getDate();
 const prev=M===1?`${Y-1}-12`:`${Y}-${pad(M-1)}`,next=M===12?`${Y+1}-01`:`${Y}-${pad(M+1)}`;
 const seas=[];for(let i=1;i<=nd;i++){const p=periodOf(`${Y}-${pad(M)}-${pad(i)}`);if(p&&!seas.find(s=>s.id===p.id))seas.push(Object.assign({from:i},p))}
 let h=`<div class="mhd"><button data-a="month" data-v="${prev}" aria-label="${L==='fr'?'Mois précédent':'Previous month'}">${ico.l}</button><div><b>${cap1((L==='fr'?MO.fr:MO.en)[M-1])} ${Y}</b><small>${seas.map((s,i)=>i?`${pName(s)} ${L==='fr'?'dès le':'from'} ${s.from}`:pName(s)).join(' · ')}</small></div><button data-a="month" data-v="${next}" aria-label="${L==='fr'?'Mois suivant':'Next month'}">${ico.r}</button></div>
 <div class="mseg"><div class="seg"><button class="${S.mview==='grid'?'on':''}" data-a="mview" data-v="grid">${t('grid')}</button><button class="${S.mview==='ordo'?'on':''}" data-a="mview" data-v="ordo">${t('ordo')}</button></div></div>`;
 if(S.mview==='grid'){
  h+=`<div class="grid">${(L==='fr'?['D','L','M','M','J','V','S']:['S','M','T','W','T','F','S']).map((w,i)=>`<div class="wd ${i===0?'sun':''}">${w}</div>`).join('')}`;
  const off=dow(first);
  for(let i=0;i<off;i++){h+=`<div></div>`}
  for(let i=1;i<=nd;i++){const id=`${Y}-${pad(M)}-${pad(i)}`,c=cmp(id)||{};
   h+=`<button class="cell ${dow(id)===0?'sun':''} ${id===TODAY?'today':''} ${id===S.sel?'sel':''} ${c.r===1?'r1':''}" data-a="selDay" data-v="${id}" aria-label="${esc(fmtLong(id)+' '+id.slice(0,4)+' · '+titleOf(id))}" aria-pressed="${id===S.sel}"${id===TODAY?' aria-current="date"':''}><span class="n">${i}</span>${c.r&&c.r<=3?`<span class="rk">${ROM[c.r]}</span>`:''}${c.cm?'<span class="cm"></span>':''}<span class="lc" style="background:${lc(c.c).hex}${c.c==='b'?';box-shadow:0 0 0 1px rgba(255,255,255,.3)':''}"></span></button>`}
  h+=`</div><div class="legend"><span><b>I · II · III</b>${t('legend')}</span><span>● ${L==='fr'?'mémoire':'commemoration'}</span><span>▬ ${L==='fr'?'couleur':'colour'}</span></div>`;
  const id=S.sel.slice(0,7)===S.cmonth?S.sel:first,d=day(id),c=colOf(id);
  h+=`<div class="selday"><span class="bar" style="background:${lc(c).hex}"></span><div><div class="eyb">${fmtLong(id).toUpperCase()}</div><h3>${esc(titleOf(id))}</h3>${d&&d.la?`<div class="la">${esc(d.la)}</div>`:''}
  <p>${rankLabel(rankOf(id))} · ${L==='fr'?lc(c).fr:lc(c).en}${d&&d.comm&&d.comm.length?` · ${t('comm')} ${esc(d.comm.map(commOf).join(', '))}`:''}${d?` · ${t('gloria')} ${d.g?'✓':'—'} · ${t('credo')} ${d.cr?'✓':'—'}`:''}</p>
  <div class="acts"><button data-a="ctab" data-v="day">${t('openDay')}</button>${massReady(id)?`<button data-a="openDoor" data-v="${id}">${t('mass')} →</button>`:`<small>${massAvailabilityLabel(id)}</small>`}</div></div></div>`;
 }else{
  h+=`<div class="ordolist">`;let last=null;
  for(let i=1;i<=nd;i++){const id=`${Y}-${pad(M)}-${pad(i)}`,c=cmp(id)||{},d=day(id),p=periodOf(id);
   if(p&&(!last||last!==p.id)){h+=`<div class="oseason">${esc(pName(p).toUpperCase())}</div>`;last=p.id}
   const sub=[];if(d&&d.comm&&d.comm.length)sub.push(`<i>${t('comm')} ${esc(d.comm.map(commOf).join(', '))}</i>`);
   if(d&&(d.g||d.cr))sub.push([d.g?'Gloria':'',d.cr?'Credo':''].filter(Boolean).join(' · ')+(d.pref?` · ${t('preface')} ${(PREF[d.pref]||[d.pref,d.pref])[L==='fr'?1:0]}`:''));
   h+=`<button class="orow ${dow(id)===0?'sun':''} ${id===TODAY?'today':''}" data-a="selDayGo" data-v="${id}" aria-label="${esc(fmtLong(id)+' '+id.slice(0,4)+' · '+titleOf(id))}"${id===TODAY?' aria-current="date"':''}><span class="d"><b>${i}</b><small>${wdShort(id)}</small></span><span class="bar" style="background:${lc(c.c).hex}"></span><span><span class="t">${esc(titleOf(id))}${c.r&&c.r<=3?`<em>${ROM[c.r]}</em>`:''}</span>${sub.length?`<div class="s">${sub.join('<br>')}</div>`:''}</span></button>`}
  h+=`</div>`;
 }
 return h+'<div style="height:40px"></div>';
}
function arc(cx,cy,r1,r2,a1,a2){
 const p=(r,a)=>[cx+r*Math.cos(a),cy+r*Math.sin(a)];const lg=a2-a1>Math.PI?1:0;
 const [x1,y1]=p(r2,a1),[x2,y2]=p(r2,a2),[x3,y3]=p(r1,a2),[x4,y4]=p(r1,a1);
 return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${r2} ${r2} 0 ${lg} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}L${x3.toFixed(2)} ${y3.toFixed(2)}A${r1} ${r1} 0 ${lg} 0 ${x4.toFixed(2)} ${y4.toFixed(2)}Z`;
}
function calYear(){
 const keys=Object.keys(D.years).sort();const key=S.lyKey||(yearOf(S.sel)||D.years[keys[0]]).label;const y=D.years[key];
 const ki=keys.indexOf(key);const total=diff(y.start,y.end)+1;
 const ref=(S.sel>=y.start&&S.sel<=y.end)?S.sel:(TODAY>=y.start&&TODAY<=y.end?TODAY:null);
 const cx=170,cy=170,ang=id=>-Math.PI/2+2*Math.PI*diff(y.start,id)/total;
 const curP=ref?y.periods.find(p=>ref>=p.start&&ref<=p.end):null;const focus=S.lyPeriod?y.periods.find(p=>p.id===S.lyPeriod):curP;
 let s=`<svg viewBox="0 0 340 340" width="340" height="340"><defs>`;
 let segs='',labels='';
 y.periods.forEach((p,i)=>{const a1=ang(p.start),a2=ang(addD(p.end,1))-0.004;const col=PCOL[p.color];const dimp=focus&&focus.id!==p.id?.5:1;
  segs+=`<path class="seg-p" data-a="lyp" data-v="${p.id}" d="${arc(cx,cy,127,149,a1+.003,a2)}" fill="${col}" opacity="${dimp}"/>`;
  if(p.days>=24){const mid=(a1+a2)/2,deg=(mid*180/Math.PI+90+360)%360;const flip=deg>95&&deg<265;const r=flip?134.5:141.5;
   const pa=(a)=>[cx+r*Math.cos(a),cy+r*Math.sin(a)];const [sx,sy]=pa(flip?a2:a1),[ex,ey]=pa(flip?a1:a2);const lg=Math.abs(a2-a1)>Math.PI?1:0;
   s+=`<path id="lp${i}" d="M${sx.toFixed(2)} ${sy.toFixed(2)}A${r} ${r} 0 ${lg} ${flip?0:1} ${ex.toFixed(2)} ${ey.toFixed(2)}"/>`;
   labels+=`<text style="font:600 8px Cinzel,serif;letter-spacing:2px" fill="${p.color==='white'?'#2a2214':'rgba(255,255,255,.88)'}" opacity="${dimp}" pointer-events="none"><textPath href="#lp${i}" startOffset="50%" text-anchor="middle">${esc(pName(p).toUpperCase())}</textPath></text>`}
 });
 s+=`<radialGradient id="gl"><stop offset="0" stop-color="#ead6a6" stop-opacity=".9"/><stop offset="1" stop-color="#ead6a6" stop-opacity="0"/></radialGradient></defs>`;
 // daily colour ring
 let daily='';for(let i=0;i<total;i++){const id=addD(y.start,i),c=cmp(id);if(!c)continue;const a1=-Math.PI/2+2*Math.PI*i/total,a2=-Math.PI/2+2*Math.PI*(i+1)/total-.002;const big=c.r===1;
  daily+=`<path d="${arc(cx,cy,big?110:115,big?122:119.5,a1,a2)}" fill="${lc(c.c).hex}" opacity="${big?1:.5}"/>`}
 // month ticks
 let ticks='';const d0=dt(y.start);for(let m=0;m<13;m++){const md=new Date(d0.getFullYear(),d0.getMonth()+m,1,12);const id=iso(md);if(id<y.start||id>y.end)continue;const a=ang(id);
  const p1=[cx+151*Math.cos(a),cy+151*Math.sin(a)],p2=[cx+156*Math.cos(a),cy+156*Math.sin(a)];ticks+=`<line x1="${p1[0].toFixed(1)}" y1="${p1[1].toFixed(1)}" x2="${p2[0].toFixed(1)}" y2="${p2[1].toFixed(1)}" stroke="rgba(255,255,255,.35)"/>`;
  const am=ang(addD(id,14)),lx=cx+162*Math.cos(am),ly=cy+162*Math.sin(am);ticks+=`<text x="${lx.toFixed(1)}" y="${(ly+3).toFixed(1)}" text-anchor="middle" style="font:600 7px Cinzel,serif;letter-spacing:.8px" fill="rgba(237,230,215,.45)">${(L==='fr'?MO.fr:MO.en)[md.getMonth()].slice(0,3).toUpperCase()}</text>`}
 let mark='';if(ref){const a=ang(ref);const q=r=>[cx+r*Math.cos(a),cy+r*Math.sin(a)];const [ax,ay]=q(100),[bx,by]=q(152),[gx,gy]=q(150);
  mark=`<line x1="${ax.toFixed(1)}" y1="${ay.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="#ead6a6" stroke-width="1.6"/><circle cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="11" fill="url(#gl)"/><circle cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="4" fill="#fff6e0"/>`}
 s+=`<circle cx="170" cy="170" r="104" fill="none" stroke="rgba(255,255,255,.06)"/>${daily}${segs}${labels}${ticks}${mark}</svg>`;
 // centre
 let cen='';
 if(focus&&(!S.lyPeriod||focus===curP)&&ref){const a=diff(focus.start,ref)+1;cen=`<div class="eyb">${esc(pName(focus).toUpperCase())}</div><b>${fmtShort(ref)}</b><small>${esc(titleOf(ref))}</small><small style="margin-top:6px;color:var(--mu2)">${t('dayOf')(a,focus.days)}</small>`}
 else if(focus){cen=`<div class="eyb">${esc(pName(focus).toUpperCase())}</div><b style="font-size:24px">${fmtShort(focus.start)} – ${fmtShort(focus.end)}</b><small>${t('daysN')(focus.days)}</small><small style="margin-top:4px;color:var(--mu2)">${esc(L==='fr'?focus.summaryFr:focus.summaryEn)}</small>`}
 let h=`<div class="ynav"><button data-a="ly" data-v="${keys[ki-1]||''}" ${ki?'':'style="opacity:.25"'}>${ico.l}</button><b>${key}</b><button data-a="ly" data-v="${keys[ki+1]||''}" ${ki<keys.length-1?'':'style="opacity:.25"'}>${ico.r}</button></div>
 <div class="ringw">${s}<div class="ringc">${cen}</div></div>`;
 h+=`<div class="sec" style="margin:14px 14px 0"><div class="sech"><h2>${t('seasons')}</h2></div><div class="plist" style="margin:0">${y.periods.map(p=>{const cur=ref&&ref>=p.start&&ref<=p.end;const past=ref&&p.end<ref;
  const w=cur?`${t('now')} · ${diff(p.start,ref)+1}/${p.days}`:past?t('ended'):ref?t('inDays')(diff(ref,p.start)):t('daysN')(p.days);
  return `<button class="prow ${cur?'cur':''} ${past?'past':''} ${S.lyPeriod===p.id?'cur':''}" data-a="lyp" data-v="${p.id}"><span class="bar" style="background:${PCOL[p.color]}"></span><span><b>${esc(pName(p))}</b><small>${fmtShort(p.start)} – ${fmtShort(p.end)}</small></span><span class="w">${w}</span></button>`}).join('')}</div></div>`;
 const from=ref||y.start;const maj=Object.values(D.years).flatMap(v=>v.maj).filter(m=>m.d>=from).sort((a,b)=>a.d<b.d?-1:1).filter((m,i,a)=>a.findIndex(x=>x.d===m.d)===i).slice(0,8);
 h+=`<div class="sec" style="margin:22px 14px 0"><div class="sech"><h2>${t('greatFeasts')}</h2></div><div class="rows">${maj.map(m=>{const c=cmp(m.d)||{};return `<button class="crow" data-a="selDayGo" data-v="${m.d}"><span class="d"><b>${dt(m.d).getDate()}</b><small>${fmtShort(m.d).replace(/^\d+\s/,'').toUpperCase()}</small></span><span class="bar" style="background:${lc(c.c).hex}"></span><span class="ti">${esc(L==='fr'?m.fr:m.en)}</span><span class="in">${t('inDays')(diff(from,m.d))}</span></button>`}).join('')}</div></div>`;
 return h+'<div style="height:40px"></div>';
}


const UIC=n=>`<i class="uic" style="--i:url(assets/icons/${n}.png)"></i>`;

/* =====================================================================
   Integrated Home (consolidated spec) · Mass door · Calendar
   ===================================================================== */
const REGF=key=>{const r=REG[key];return r?{f:r[0],a:r[1],t:r[2],w:r[3],h:r[4]}:null};
const TX={
 en:{celebration:'Today’s celebration',observance:'Daily observance',gospel:'Gospel of the day',readGospel:'Read the Gospel',aboutFeast:'The feast & its painting',
  approved:'Approved for this day',thematic:'Thematic painting',subject:'Subject painting',weekOf:'This week',calDoor:'Calendar',prayNow:'Pray now',now:'NOW',next:'NEXT',
  begin:'Begin',yourRule:'Your rule today',allPrayers:'All prayers',customs:'Customs & traditions',dyk:'Did you know?',another:'Another',source:'View source',
  comingUp:'Coming up',inspect:'Inspect the painting',close:'Close',today:'TODAY',continuing:'CONTINUING',approaching:'APPROACHING',later:'LATER',
  sc:[['Rosary','Fifteen mysteries'],['Divine Office','The hours'],['Angelus','Three bells'],['Daily prayers','Morning · evening'],['All prayers','Browse · Church']],
  regina:'Regina Cæli',adjust:'Adjust',schola:'Schola & music',reading:'Reading the Mass',live:'LIVE with the priest',missal:'Missal reader',
  beforeMass:'Before Mass',thanksgiving:'Thanksgiving',brief:'Brief',full:'Full',prepareT:'Preparation',thanksT:'After Mass',
  alsoToday:'Also today',commem:'Commemoration',all:'All',temporale:'Temporale',sanctorale:'Sanctorale',
  dayOfSeason:'Day',ofW:'of',untilNext:'until',tapSeason:'Tap a season',greatFeasts:'Great feasts ahead'},
 fr:{celebration:'La fête du jour',observance:'Dévotion du jour',gospel:'Évangile du jour',readGospel:'Lire l’Évangile',aboutFeast:'La fête et son tableau',
  approved:'Approuvé pour ce jour',thematic:'Tableau thématique',subject:'Tableau du sujet',weekOf:'Cette semaine',calDoor:'Calendrier',prayNow:'Prier maintenant',now:'MAINTENANT',next:'ENSUITE',
  begin:'Commencer',yourRule:'Votre règle du jour',allPrayers:'Toutes les prières',customs:'Coutumes & traditions',dyk:'Le saviez-vous ?',another:'Une autre',source:'Voir la source',
  comingUp:'À venir',inspect:'Voir le tableau',close:'Fermer',today:'AUJOURD’HUI',continuing:'SE POURSUIT',approaching:'BIENTÔT',later:'PLUS TARD',
  sc:[['Rosaire','Quinze mystères'],['Office divin','Les heures'],['Angélus','Trois cloches'],['Prières du jour','Matin · soir'],['Toutes les prières','Retable · Église']],
  regina:'Regina Cæli',adjust:'Ajuster',schola:'Schola & musique',reading:'Suivre la messe',live:'EN DIRECT avec le prêtre',missal:'Missel',
  beforeMass:'Avant la messe',thanksgiving:'Action de grâce',brief:'Brève',full:'Complète',prepareT:'Préparation',thanksT:'Après la messe',
  alsoToday:'Aussi aujourd’hui',commem:'Mémoire',all:'Tout',temporale:'Temporal',sanctorale:'Sanctoral',
  dayOfSeason:'Jour',ofW:'sur',untilNext:'avant',tapSeason:'Touchez un temps',greatFeasts:'Grandes fêtes à venir'}
};
const tx=k=>TX[L][k];
Object.assign(S,{hour:'auto',slide:0,dyk:0,rule:{morning:true},door:Object.assign(S.door,{before:'brief',after:'brief'}),filter:'all',sheetKind:null});
const isEaster=id=>['easter','ascension','pentecost'].includes((periodOf(id)||{}).id);

/* ---------------- art ---------------- */
function artFrame(key,{pos='50% 35%',box=[368,592],drift=false,mode='auto'}={}){
 const r=REGF(key);if(!r)return '<div class="af"></div>';
 const ir=r.w/r.h,br=box[0]/box[1];
 const m=mode!=='auto'?mode:(ir>br*1.38?'contain':'cover');
 return `<div class="af ${m} ${drift?'drift':''}">${m==='contain'?`<div class="bk" style="background-image:url(${r.f})"></div>`:''}<div class="im" style="background-image:url(${r.f});background-position:${m==='contain'?'center':pos}${m==='contain'&&box[1]>400?';background-size:100% auto;background-position:center 92px':''}"></div></div>`;
}
const DATED={'2026-11-01':['home-saraceni','50% 20%'],'2026-11-02':['home-souls','50% 18%'],'2026-12-25':['home-cavallino','40% 45%']};
function celebrationArt(id){
 if(DATED[id])return {k:DATED[id][0],pos:DATED[id][1],kind:'approved'};
 const d=day(id)||{},en=(d.en||'')+' | '+(d.la||''),p=(periodOf(id)||{}).id,c=d.c;
 const R=[[/Immaculate Conception/,'murillo-the-immaculate-conception','50% 30%','subject'],[/Thomas, Apostle|St\. Thomas Ap/,'caravaggio-the-incredulity-of-saint-thomas','50% 40%','subject'],
  [/Lucy/,'veronese-the-martyrdom-and-last-communion-of-sai','40% 40%','subject'],[/Holy Innocents/,'maratti-the-flight-into-egypt','50% 30%','thematic'],[/Holy Family/,'hondius-christ-among-the-doctors','50% 40%','thematic'],
  [/Nativity|Christmas|Octave Day of Christmas/,'dolci-adoration-of-the-shepherds','50% 30%','thematic'],[/Epiphany/,'dolci-adoration-of-the-shepherds','50% 30%','thematic'],[/Baptism of/,'ricci-the-baptism-of-christ','50% 50%','subject'],
  [/All Souls|Requiem/,'home-souls','50% 18%','thematic'],[/Pope|Pap[æa]/,'painter-the-mass-of-saint-gregory','50% 30%','thematic'],[/Apostle|Andrew/,'manfredi-saints-peter-and-paul','50% 30%','thematic'],
  [/Dedication/,'painter-the-trinity-adored-by-all-saints','50% 30%','thematic'],[/Presentation of the Blessed|B\. V\. M\.|Blessed Virgin|Our Lady|Mary/,'murillo-the-immaculate-conception','50% 30%','thematic'],
  [/Doctor|Ecclesi[æa] Doctoris|Ambrose|Augustine/,'champaigne-saint-augustine','50% 30%','thematic'],[/Abbot|Abbatis/,'rizi-saint-benedict-blessing-the-bread','50% 35%','thematic'],[/Bishop|Episcop/,'subleyras-the-mass-of-saint-basil-oil-modello','50% 35%','thematic'],
  [/Martyr|Cecilia|Catherine|Barbara|Stephen/,'veronese-the-martyrdom-and-last-communion-of-sai','40% 40%','thematic'],[/Virgin|Widow|Gertrude|Elizabeth/,'dyck-saint-rosalia-interceding-for-palermo','50% 30%','thematic'],
  [/Confessor|Didacus|John of the Cross|Felix|Peter of Alc/,'zurbar-n-saint-francis-in-meditation-1639','45% 35%','thematic']];
 for(const [rx,k,pos,kind] of R)if(rx.test(en))return {k,pos,kind};
 if(p==='advent')return {k:'champaigne-the-annunciation',pos:'50% 35%',kind:'thematic'};
 const g=gospelArt(id);if(g.kind==='subject')return Object.assign({},g,{kind:'thematic'});
 return {k:'girardin-the-trinity',pos:'50% 25%',kind:'thematic'};
}
function gospelArt(id){
 const ref=((day(id)||{}).gos||{}).ref||'';
 const M=[[/^Matt 16:1[3-9]/,'manfredi-saints-peter-and-paul','50% 30%'],[/^Luc[ae]? 1:2[6-9]/,'champaigne-the-annunciation','50% 35%'],[/^Luc[ae]? 2:(1|15)/,'dolci-adoration-of-the-shepherds','50% 30%'],
  [/^Matt 2:13/,'maratti-the-flight-into-egypt','50% 35%'],[/^Luc[ae]? 2:4[2-9]/,'hondius-christ-among-the-doctors','50% 40%'],[/^Joann? 2:1/,'flandes-the-marriage-feast-at-cana','50% 35%'],
  [/^(Matt 3:1[3-7]|Marc 1:9|Luc[ae]? 3:21|Joann? 1:29)/,'ricci-the-baptism-of-christ','50% 50%'],[/^Luc[ae]? 15/,'murillo-the-return-of-the-prodigal-son','50% 40%'],
  [/^Luc[ae]? 10:2[3-9]/,'fetti-the-good-samaritan','50% 40%'],[/^(Matt 14:1|Joann? 6:1|Marc 8:1)/,'lanfranco-miracle-of-loaves-and-fishes','50% 40%'],[/^Joann? 20:2[4-9]/,'caravaggio-the-incredulity-of-saint-thomas','50% 40%'],
  [/^(Matt 11:2|Joann? 1:19|Luc[ae]? 3:1)/,'caravaggio-saint-john-the-baptist-in-the-wildern','50% 35%'],[/^Matt 8:/,'dietrich-christ-healing-the-sick','50% 45%'],[/^Joann? 19/,'dyck-the-lance-thrust','50% 30%'],
  [/^Matt 5:1/,'painter-the-trinity-adored-by-all-saints','50% 30%']];
 for(const [rx,k,pos] of M)if(rx.test(ref))return {k,pos,kind:'subject'};
 return {k:'caravaggio-inspiration-of-saint-matthew',pos:'50% 30%',kind:'thematic'};
}
/* ---------------- observance (weekday pattern + special days) ---------------- */
const WEEK={
 0:['sunday','The Lord’s Day','Le jour du Seigneur','SUNDAY','DIMANCHE','Sunday Mass obligation · sanctify the Lord’s Day','Obligation de la messe dominicale · sanctifier le jour du Seigneur','siena-the-last-supper','50% 50%','door','obligation'],
 1:['monday','Pray for the Faithful Departed','Prier pour les défunts','MONDAY · DEVOTION','LUNDI · DÉVOTION','Traditional remembrance of the Holy Souls','Souvenir traditionnel des âmes du purgatoire','rubens-saint-teresa-of-avila-interceding-for-sou','50% 35%','pray|sec:8:2','devotion'],
 2:['tuesday','The Holy Angels','Les saints Anges','TUESDAY · DEVOTION','MARDI · DÉVOTION','A traditional weekday devotion to the Guardian Angels','Dévotion traditionnelle aux Anges gardiens','cortona-the-guardian-angel','50% 30%','pray|sec:5:1','devotion'],
 3:['wednesday','St Joseph','Saint Joseph','WEDNESDAY · DEVOTION','MERCREDI · DÉVOTION','Wednesday is traditionally devoted to St Joseph','Le mercredi est traditionnellement consacré à saint Joseph','champaigne-the-dream-of-saint-joseph','45% 40%','pray|sec:5:0','devotion'],
 4:['thursday','The Blessed Sacrament','Le Très Saint Sacrement','THURSDAY · DEVOTION','JEUDI · DÉVOTION','Eucharistic thanksgiving · a visit or Benediction','Action de grâces eucharistique · une visite ou le Salut','ingres-the-virgin-adoring-the-host','50% 35%','benediction','devotion'],
 5:['friday','Friday Penance','Pénitence du vendredi','FRIDAY · DISCIPLINE','VENDREDI · DISCIPLINE','Penance · abstinence according to your local discipline','Pénitence · abstinence selon la discipline locale','dyck-the-lance-thrust','50% 25%','stations','discipline'],
 6:['saturday','Our Lady','Notre-Dame','SATURDAY · DEVOTION','SAMEDI · DÉVOTION','The traditional Marian day · the Rosary','Le jour traditionnellement marial · le Rosaire','murillo-the-immaculate-conception','50% 30%','rosary','devotion']};
function observance(id){
 const d=day(id)||{},en=d.en||'',w=dow(id);let o=WEEK[w].slice();
 const firstOf=(n)=>w===n&&dt(id).getDate()<=7;
 const X=(...a)=>a;
 if(/All Souls/.test(en))o=X('souls','Pray for the Faithful Departed','Prier pour les fidèles défunts','COMMEMORATION','COMMÉMORAISON','Requiem and prayer for the faithful departed','Requiem et prière pour les fidèles défunts','home-souls','50% 18%','pray|sec:8:2','devotion');
 else if(/All Saints/.test(en))o=X('saints','All Saints','La Toussaint','MAJOR FEAST','GRANDE FÊTE','Honour the saints in glory · check the local Mass obligation','Honorer les saints dans la gloire · vérifier le précepte local','painter-the-trinity-adored-by-all-saints','50% 30%','door','obligation');
 else if(/Immaculate Conception/.test(en))o=X('ic','Holy Day · the Immaculate Conception','Fête de l’Immaculée Conception','HOLY DAY','JOUR DE FÊTE','Honour Our Lady · whether Mass is of obligation depends on local law','Honorer Notre-Dame · le précepte dépend du droit local','ruiz-the-heart-of-mary','50% 30%','door','obligation');
 else if(/Nativity of Our Lord/.test(en))o=X('xmas','Christmas · Holy Day of Obligation','Noël · fête de précepte','HOLY DAY OF OBLIGATION','FÊTE DE PRÉCEPTE','Assist at Mass · the Church keeps the Nativity','Assister à la messe · l’Église célèbre la Nativité','home-honthorst','50% 40%','door','obligation');
 else if(/Ember/.test(en))o=X('ember','Ember Day','Quatre-Temps','EMBER DAYS','QUATRE-TEMPS','Prayer, thanksgiving and penance for the season','Prière, action de grâces et pénitence pour la saison','home-magdalen','50% 30%','pray','custom');
 else if(firstOf(5))o=X('ff','First Friday · the Sacred Heart','Premier vendredi · le Sacré-Cœur','FIRST FRIDAY','PREMIER VENDREDI','Communion of reparation to the Sacred Heart of Jesus','Communion réparatrice au Sacré-Cœur de Jésus','ruiz-the-heart-of-jesus','50% 30%','pray|item:programme.first_friday','devotion');
 else if(firstOf(6))o=X('fs','First Saturday · the Immaculate Heart','Premier samedi · le Cœur Immaculé','FIRST SATURDAY','PREMIER SAMEDI','Communion of reparation, the Rosary and fifteen minutes’ meditation','Communion réparatrice, chapelet et quart d’heure de méditation','ruiz-the-heart-of-mary','50% 30%','pray|item:programme.first_saturday','devotion');
 const [key,en_,fr_,tagEn,tagFr,dEn,dFr,art,pos,route,cls]=o;
 return {key,title:L==='fr'?fr_:en_,tag:L==='fr'?tagFr:tagEn,desc:L==='fr'?dFr:dEn,art,pos,route,cls};
}
/* ---------------- prayer rule (hour-aware) ---------------- */
function minutesNow(){const m={auto:null,morning:390,office:570,noon:720,rosary:960,evening:1080,night:1320}[S.hour];if(Number.isInteger(m))return m;const n=new Date();return n.getHours()*60+n.getMinutes()}
const fmtM=n=>pad(Math.floor(n/60))+':'+pad(n%60);
const RULE=[['morning',390,'Morning prayers','Prière du matin'],['angelus6',360,'Angelus','Angélus'],['office',570,'Terce','Tierce'],['angelus12',720,'Angelus','Angélus'],['rosary',960,'Rosary','Rosaire'],['angelus18',1080,'Angelus','Angélus'],['night',1320,'Night prayers','Prière du soir']];
function prayerNow(id){
 const m=minutesNow(),E=isEaster(id),mar=E?['Regina Cæli','Regina Cæli']:['The Angelus','L’Angélus'],marArt=E?'rubens-resurrection-of-christ':'champaigne-the-annunciation';
 const P=(key,t,d,art,route,status='now',due=null)=>({key,title:t[L==='fr'?1:0],desc:d[L==='fr'?1:0],art,route,status,due});
 if(m>=340&&m<385)return P('angelus6',mar,['The morning bell','La cloche du matin'],marArt,'angelus');
 if(m>=385&&m<525)return P('morning',['Morning Prayer','Prière du matin'],['Offer the day to the Most Holy Trinity','Offrir la journée à la Très Sainte Trinité'],'girardin-the-trinity','pray|item:pray.morning_evening');
 if(m>=525&&m<645)return P('office',['Divine Office · Terce','Office divin · Tierce'],['Sanctify the morning','Sanctifier la matinée'],'champaigne-saint-augustine','pray|ch:6');
 if(m>=645&&m<705)return P('angelus12',mar,['At the midday bell','À la cloche de midi'],marArt,'angelus','next',720);
 if(m>=705&&m<755)return P('angelus12',mar,['Three Aves at the midday bell','Trois Ave à la cloche de midi'],marArt,'angelus');
 if(m>=755&&m<910)return P('office',['Divine Office · None','Office divin · None'],['Prayer during the day','Prière au cours de la journée'],'champaigne-saint-augustine','pray|ch:6');
 if(m>=910&&m<1020)return P('rosary',['The Holy Rosary','Le Saint Rosaire'],['Meditate on the mysteries of Christ','Méditer les mystères du Christ'],'wolffort-ascension-antwerp-rosary-cycle','rosary');
 if(m>=1020&&m<1065)return P('angelus18',mar,['At the evening bell','À la cloche du soir'],marArt,'angelus','next',1080);
 if(m>=1065&&m<1120)return P('angelus18',mar,['Three Aves at the evening bell','Trois Ave à la cloche du soir'],marArt,'angelus');
 if(m>=1120&&m<1260)return P('office',['Divine Office · Vespers','Office divin · Vêpres'],['Offer the evening to God','Offrir la soirée à Dieu'],'champaigne-saint-augustine','pray|ch:6');
 return P('night',['Night Prayer','Prière du soir'],['Compline and examination of conscience','Complies et examen de conscience'],'home-magdalen','pray|item:pray.nightly_examen');
}
/* ---------------- customs: explicit windows, never a universal rule ---------------- */
const CW={ // [days before = preview, days after = continuation]; absent → the day itself only
 '11-01|Philippine prayers before All Souls\' Day':[8,0],'11-02|Eight Soul Nights after All Souls\' Day':[1,7],'11-11|Roast goose for Saint Martin\'s Day':[2,0],'11-11|Martinmas thanksgiving after Mass':[1,0],
 '11-28|A November Marian commemoration at Kibeho':[2,0],'12-03|Xavier\'s relics in a silver casket':[2,0],'12-04|Saint Barbara\'s cherry branches':[2,21],'12-06|Saint Nicholas visits families in Alsace':[3,0],
 '12-07|Decorated balconies before the Immaculate Conception':[1,1],'12-13|Thirteen days of prayer before Saint Lucy\'s feast':[13,0],'12-13|Saint Lucy\'s crown of lights in Scandinavia':[2,0],
 '12-16|Las Posadas: seeking shelter before Christmas':[2,8],'12-24|Advent calendars with twenty-four windows':[23,0],'12-24|Christmas Eve reconciliation at home':[1,0],'12-26|The charitable origin of Boxing Day':[0,0]};
const CART={'Lucy':'veronese-the-martyrdom-and-last-communion-of-sai','Soul':'home-souls','All Souls':'home-souls','Posadas':null};
function customsFor(id){
 const out=[];const y=+id.slice(0,4);
 for(const yr of [y,y+1])for(const [md,cs] of Object.entries(D.customs))for(const c of cs){
  const key=md+'|'+c.t.en,w=CW[key]||[0,0],anchor=yr+'-'+md,from=addD(anchor,-w[0]),until=addD(anchor,w[1]);
  let st=null;if(id===anchor)st='today';else if(id>=from&&id<anchor)st='approaching';else if(id>anchor&&id<=until)st='continuing';else if(anchor>id&&diff(id,anchor)<=60)st='later';
  if(st)out.push({c,anchor,st,key});
 }
 const rank={today:0,continuing:1,approaching:2,later:3};
 out.sort((a,b)=>rank[a.st]-rank[b.st]||(a.anchor<b.anchor?-1:1));
 const cur=out.filter(x=>x.st!=='later'),later=out.filter(x=>x.st==='later');
 return cur.concat(later.slice(0,Math.max(2,5-cur.length))).slice(0,6);
}
function customArt(title){for(const k in CART)if(title.includes(k))return CART[k];return null}
/* ---------------- shared bits ---------------- */
const ico2={info:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
 refresh:'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/></svg>',
 book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13"/></svg>',
 altar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M12 3v5M9.5 5.5h5M5 21V11h14v10M3 21h18M8 11V9h8v2"/></svg>'};
function setLC(){const raw=colOf(S.screen==='cal'?S.sel:S.screen==='door'?S.doorDate:S.date);const c=({rv:'r',bv:'b',vw:'v'}[raw]||raw||'');document.documentElement.dataset.lc=c;
 if(window.AO)AO.chrome({tabbar:S.screen!=='door'&&!S.sheetOpen,lc:c,tab:'today',screen:S.screen})}
function credit(k){const r=REGF(k);return r?`${esc(r.t)} · ${esc(r.a)}`:''}

/* =================== HOME =================== */
function renderHome(){
 refreshToday();
 const id=S.date,d=day(id)||{},c=colOf(id),C=lc(c);
 const ca=celebrationArt(id),ob=observance(id),ga=gospelArt(id),gos=d.gos||{};
 const lab=k=>k==='approved'?tx('approved'):k==='subject'?tx('subject'):tx('thematic');
 const comm=d.comm&&d.comm.length?`<i class="cm">${t('comm')} ${esc(commOf(d.comm[0]))}</i>`:'';
 const g1=gos[L==='fr'?'fr':'en']||'';const gw=g1.replace(/^(In that time|At that time|En ce temps-là)[:,]\s*/i,'').split(/\s+/);const gShort=gw.slice(0,26).join(' ').replace(/[,:;]$/,'')+(gw.length>26?'…':'');
 const slides=[
  {art:ca,body:`<div class="k">${id===TODAY?`<b>${tx('today')}</b> · `:''}${fmtLong(id).toUpperCase()}</div>${d.la?`<div class="la">${esc(d.la)}</div>`:''}<h1 style="${titleOf(id).length>44?'font-size:28px':titleOf(id).length>30?'font-size:32px':''}">${esc(titleOf(id))}</h1>
   <div class="meta2"><span>${rankLabel(rankOf(id)).toUpperCase()}</span><span><i class="ao-sw" style="background:${C.hex}"></i>${(L==='fr'?C.fr:C.en).toUpperCase()}</span>${comm}</div>`},
  {art:{k:ob.art,pos:ob.pos,kind:'thematic'},body:`<div class="k"><b>${esc(ob.tag)}</b></div><h2>${esc(ob.title)}</h2><p>${esc(ob.desc)}</p><button class="go" data-a="route" data-v="${ob.route}">${ob.route==='door'?t('enter'):L==='fr'?'Prier':'Pray'} ${ico.arr}</button>`},
  {art:ga,body:`<div class="k"><b>${tx('gospel').toUpperCase()}</b>${gos.ref?' · '+esc(gos.ref):''}</div><p style="font:italic 500 19px/1.38 var(--corm);color:var(--ink);max-width:320px">${esc(gShort)}</p><button class="go" data-a="gospel">${tx('readGospel')} ${ico.arr}</button>`}];
 let h=`<div class="hc" id="hc"><div class="track" id="track">${slides.map((s,i)=>`<div class="slide" data-i="${i}">${artFrame(s.art.k,{pos:s.art.pos,drift:true})}<div class="shade"></div><div class="tx">${s.body}</div></div>`).join('')}</div>
 <div class="top"><span class="ao-brandmark" aria-hidden="true"></span><span class="wordmark">AD ORIENTEM</span></div>
 <button class="setg" data-a="settings" aria-label="${L==='fr'?'Réglages':'Settings'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/></svg></button>
 <div class="arts" id="arts"></div>
 <button class="ins" data-a="viewer" aria-label="${tx('inspect')}">${ico2.info}</button>
 <div class="dots">${slides.map((s,i)=>`<button class="${i===S.slide?'on':''}" data-a="slide" data-v="${i}" aria-label="${[tx('celebration'),tx('observance'),tx('gospel')][i]}"></button>`).join('')}</div></div>`;
 h+=`<div class="stole"></div>`;
 S._slides=slides.map(s=>s.art);
 // ribbon
 const s0=addD(id,-dow(id));let w='';
 for(let i=0;i<7;i++){const x=addD(s0,i),cc=cmp(x)||{};const r=cc.r;
  w+=`<button class="wk ${i===0?'sun':''} ${x===TODAY?'today':''} ${x===id?'sel':''}" data-a="homeDay" data-v="${x}"><small>${(L==='fr'?WD.fr:WD.en)[i].charAt(0).toUpperCase()}</small><span>${dt(x).getDate()}</span><i style="background:${lc(cc.c).hex}"></i>${r&&r<=2?`<em>${ROM[r]}</em>`:''}</button>`}
 const mo=dt(s0),mo2=dt(addD(s0,6));
 const mlabel=(mo.getMonth()===mo2.getMonth()?(L==='fr'?MO.fr:MO.en)[mo.getMonth()]:`${(L==='fr'?MO.fr:MO.en)[mo.getMonth()].slice(0,3)} – ${(L==='fr'?MO.fr:MO.en)[mo2.getMonth()].slice(0,3)}`)+' '+mo2.getFullYear();
 h+=`<div class="rib"><div class="wkbox"><div class="wkh"><button data-a="homeDay" data-v="${addD(id,-7)}" aria-label="Previous week">${ico.l}</button><span>${mlabel.toUpperCase()}</span><button data-a="homeDay" data-v="${addD(id,7)}" aria-label="Next week">${ico.r}</button></div><div class="wks">${w}</div></div>
 <button class="cdoor" data-a="openCal" aria-label="${tx('calDoor')}">${UIC('calendar')}<small>${tx('calDoor').toUpperCase()}</small></button></div>`;
 if(id!==TODAY)h+=`<div class="back2today"><button data-a="homeToday">${t('backToday').toUpperCase()}</button></div>`;
 h+=`<div class="enterw"><button class="enter" data-a="openDoor"><span class="t"><b>${t('enter')}</b><small>${esc(summary(id).toUpperCase())}</small></span><span class="go">${ico.arr}</span></button></div>`;
 // pray now
 const pn=prayerNow(id),m=minutesNow();
 const st=pn.status==='now'?`<i>${tx('now')}</i>`:`<i class="nx">${tx('next')} · ${fmtM(pn.due)}</i>`;
 h+=`<div class="pn"><div class="hd"><h2>${tx('prayNow')}</h2><button data-a="route" data-v="pray">${tx('allPrayers')} ›</button></div>
 <div class="pnc"><div class="pa">${artFrame(pn.art,{pos:'50% 35%',box:[366,330]})}<button class="ao-icb zoom" data-a="viewArt" data-v="${pn.art}" aria-label="${tx('inspect')}">${ico2.info}</button></div>
 <button class="pt" data-a="route" data-v="${pn.route}" style="width:100%;text-align:left"><span><span class="st">${st}<span>${fmtM(m)}</span></span><h3>${esc(pn.title)}</h3><p>${esc(pn.desc)}</p><div class="cr">${credit(pn.art)}</div></span><span class="bg">${ico.arr}</span></button></div>
 <div class="rule"><span>${tx('yourRule')}</span><span class="ds">${RULE.filter(r=>r[0]!=='office').map(r=>`<button class="${S.rule[r[0]]?'done':''} ${pn.key===r[0]?'now':''}" data-a="rule" data-v="${r[0]}" title="${r[L==='fr'?3:2]} · ${fmtM(r[1])}">${r[0].startsWith('angelus')?'A':r[0]==='rosary'?'R':r[0]==='night'?'N':'M'}</button>`).join('')}</span><b>${Object.values(S.rule).filter(Boolean).length}/6</b></div></div>`;
 const scArt=[['wolffort-ascension-antwerp-rosary-cycle','rosary'],['champaigne-saint-augustine','pray|ch:6'],[isEaster(id)?'rubens-resurrection-of-christ':'champaigne-the-annunciation','angelus'],['girardin-the-trinity','pray|ch:1'],['painter-the-trinity-adored-by-all-saints','pray|tab']];
 h+=`<div class="scuts">${scArt.map(([k,r],i)=>`<button class="sc" data-a="route" data-v="${r}"><div class="th">${artFrame(k,{pos:'50% 30%',box:[112,138],mode:'cover'})}</div><b>${i===2&&isEaster(id)?tx('regina'):tx('sc')[i][0]}</b><small>${tx('sc')[i][1]}</small></button>`).join('')}<span style="flex:0 0 4px"></span></div>`;
 // customs
 const cs=customsFor(id);
 if(cs.length){h+=`<div class="sh2"><h2>${tx('customs')}</h2><span class="nav"><button data-a="crail" data-v="-1" aria-label="Previous">${ico.l}</button><button data-a="crail" data-v="1" aria-label="Next">${ico.r}</button></span></div>
 <div class="crail" id="crail">${cs.map(x=>{const a=customArt(x.c.t.en),dd=dt(x.anchor);
  const stl={today:['today',tx('today')],continuing:['cont',tx('continuing')],approaching:['soon',tx('approaching')],later:['',tx('later')]}[x.st];
  return `<button class="cc" data-a="custom" data-v="${esc(x.key)}"><div class="ct">${a?artFrame(a,{box:[92,136],mode:'cover'}):`<div class="mono"><b>${dd.getDate()}</b><small>${(L==='fr'?MOFR:MO.en.map(m=>m.slice(0,3)))[dd.getMonth()].toUpperCase()}</small></div>`}</div>
  <div class="cb"><div class="s"><i class="${stl[0]}">${stl[1]}</i>${x.st==='later'?fmtShort(x.anchor):''}</div><h3>${esc(x.c.t[L]||x.c.t.en)}</h3><p>${esc(x.c.f[L]||x.c.f.en)}</p></div></button>`}).join('')}<span style="flex:0 0 4px"></span></div>`}
 // did you know
 const k=D.dyk[(S.dyk+dayIndex(id))%D.dyk.length];
 h+=`<div class="sh2" style="margin-bottom:10px"><h2>${tx('dyk')}</h2></div><div class="dyk"><div class="q"><span>${esc((k.tp||k.c).replace(/_/g,' '))}</span><small>${(S.dyk%D.dyk.length)+1} / ${D.dykTotal}</small></div>
 <div class="fade" id="dykb"><h3>${esc(k.t[L]||k.t.en)}</h3><p>${esc(k.f[L]||k.f.en)}</p></div>
 <div class="ft"><a href="${esc(k.u)}" target="_blank" rel="noopener">${tx('source')} ↗</a><button data-a="dyk">${tx('another').toUpperCase()} ${ico2.refresh}</button></div></div>`;
 // coming up
 const items=comingUp(id);
 h+=`<div class="sh2"><h2>${tx('comingUp')}</h2><button class="lk" data-a="openCal" data-v="month">${t('calendar')} ›</button></div><div class="rows cup">${items.map(it=>{const cc=lc(colOf(it.id));
  return `<button class="crow" data-a="homeDay" data-v="${it.id}"><span class="d"><b>${dt(it.id).getDate()}</b><small>${wdShort(it.id)}</small></span><span class="bar" style="background:${cc.hex}"></span><span class="ti">${esc(titleOf(it.id))}<small>${esc(it.label.toUpperCase())}</small></span><span class="in">${t('inDays')(diff(id,it.id))}</span></button>`}).join('')}</div><div class="tabpad"></div>`;
 const hs=$('#homeScroll');hs.innerHTML=h;
 const tr=$('#track');tr.scrollLeft=S.slide*tr.clientWidth;updArts();
 tr.addEventListener('scroll',()=>{const i=Math.round(tr.scrollLeft/tr.clientWidth);if(i!==S.slide){S.slide=i;document.querySelectorAll('.hc .dots button').forEach((b,j)=>b.classList.toggle('on',j===i));updArts()}},{passive:true});
}
const dayIndex=id=>diff('2026-01-01',id);
function updArts(){const a=S._slides[S.slide];const e=$('#arts');if(!a||!e)return;const r=REGF(a.k);
 e.innerHTML=`<small>${a.kind==='approved'?tx('approved').toUpperCase():a.kind==='subject'?tx('subject').toUpperCase():tx('thematic').toUpperCase()}</small>${esc(r.t)} · ${esc(r.a)}`}
function comingUp(id){
 const out=[];const seen=new Set();
 let ns=addD(id,7-dow(id));out.push({id:ns,label:t('nextSunday')});seen.add(ns);
 for(let x=addD(id,1),i=0;i<120;i++,x=addD(x,1)){const c=cmp(x);if(c&&c.r===1&&!seen.has(x)){out.push({id:x,label:t('nextFeast')});seen.add(x);break}}
 const nxt=Object.values(D.years).flatMap(v=>v.periods).sort((a,b)=>a.start<b.start?-1:1).find(p=>p.start>id);
 if(nxt){const ex=out.find(o=>o.id===nxt.start);if(ex)ex.label+=' · '+t('begins')(pName(nxt));else out.push({id:nxt.start,label:t('begins')(pName(nxt))})}
 if(out.length<3){for(let x=addD(id,1),i=0;i<60;i++,x=addD(x,1)){const c=cmp(x);if(c&&c.r===2&&dow(x)!==0&&!seen.has(x)){out.push({id:x,label:L==='fr'?'Fête de IIe classe':'II class feast'});break}}}
 return out.sort((a,b)=>a.id<b.id?-1:1).slice(0,3);
}

/* =================== MASS DOOR (compact; adjustments in sheets) =================== */
function renderDoor(){
 const id=S.doorDate,d=day(id)||{},c=colOf(id),C=lc(c),p=prof();
 if(holyThursdayReview(id)&&S.door.form==='low')S.door.form='cantata';
 const F=S.door.form;
 const ca=celebrationArt(id);
 let h=`<div class="navbar"><button class="icb" data-a="back">${ico.back}</button><span class="ttl">${t('mass').toUpperCase()}</span><span style="width:40px"></span></div>`;
 h+=`<div class="daycard" style="--glow:var(--lc-glow);margin-top:-6px"><div class="dayhead"><div class="eyb" style="color:var(--mu)">${fmtLong(id).toUpperCase()}</div>${d.la?`<div class="la">${esc(d.la)}</div>`:''}<h1>${esc(titleOf(id))}</h1>
 <div class="chips"><span class="chip">${rankLabel(rankOf(id)).toUpperCase()}</span><span class="chip"><i class="sw" style="background:${C.hex}"></i>${(L==='fr'?C.fr:C.en).toUpperCase()}</span></div>
 ${d.t&&d.t!==d.en&&!/^Feria$/.test(d.en)?`<div class="season">${t('ofSeason')} · ${esc(L==='fr'?frTemporal(d.t):d.t)}</div>`:''}</div></div>
 <div style="margin:0 14px">${massReady(id)?formularyPreview(id,S.door.which):`<p class="note">${massAvailabilityLabel(id)}</p>`}${holyThursdayReview(id)?`<p class="note">${L==='fr'?'Version de révision de la messe du soir et des rites qui suivent. Messe chrismale et forme basse non validées.':'Review edition of the evening Mass and subsequent rites. Chrism Mass and Low form not qualified.'}</p>`:''}</div>`;
 if(!massReady(id)){$('#doorScroll').innerHTML=h;$('#dock').innerHTML=`<p class="note">${massAvailabilityLabel(id)}</p>`;return;}
 const opts=d.opts&&d.opts.length?d.opts:[titleOf(id)];
 if(opts.length>1){const xmas=/Nativity of Our Lord/.test(d.en||''),souls=/All Souls/.test(d.en||'');
  const nm=i=>xmas?[['Midnight Mass','Messe de minuit'],['Mass at Dawn','Messe de l’aurore'],['Mass during the Day','Messe du jour']][i][L==='fr'?1:0]:[['First Mass','Première messe'],['Second Mass','Deuxième messe'],['Third Mass','Troisième messe']][i][L==='fr'?1:0];
  h+=`<div class="dsec"><div class="eyb">${t('whichMass').toUpperCase()}</div><div class="ao-seg" style="margin-bottom:6px">${opts.map((o,i)=>`<button class="${S.door.which===i?'on':''}" data-a="which" data-v="${i}" aria-pressed="${S.door.which===i}">${nm(i)}</button>`).join('')}</div></div>`}
 h+=`<div class="dsec"><div class="eyb">${t('formK').toUpperCase()}</div><div class="forms">${[['low','low','lowL'],['cantata','sung','sungL'],['solemn','solemn','solemnL']].filter(([k])=>!holyThursdayReview(id)||k!=='low').map(([k,ic,ll])=>`<button class="form ${F===k?'on':''}" data-a="form" data-v="${k}"><span class="sil" style="-webkit-mask-image:url(${ICN[ic]});mask-image:url(${ICN[ic]})"></span><b>${t(ic==='sung'?'sung':ic)}</b><small>${t(ll)}</small></button>`).join('')}</div></div>`;
 // compact adjustments
 const o=ordinaryState(id);
 const schSub=holyThursdayReview(id)?(L==='fr'?'Chants attendus · rite particulier':'Expected chants · special rite'):F==='low'?(L==='fr'?'Messe basse · orgue et motets':'Low Mass · organ and motets'):isRequiem(id)?(p.faure?'Fauré · Requiem op. 48':'Missa pro defunctis'):`${esc(p.name)} · Kyriale ${o.same?o.k.n:'⁂'}${d.cr?' · Credo '+credoRoman(p.credo):''}`;
 h+=`<div class="dsec"><div class="eyb">${tx('adjust').toUpperCase()}</div><div class="adj">
  <button class="arow" data-a="schola"><span class="ic"><img src="${ICN.schola}" alt=""></span><span class="tx"><b>${tx('schola')}</b><small>${schSub}</small></span><span class="chev">${ico.chev}</span></button>
  <button class="arow" data-a="readSheet"><span class="ic" style="color:var(--gold2)">${UIC('book')}</span><span class="tx"><b>${tx('reading')}</b><small>${S.door.follow==='simple'?'Simple':S.door.follow==='live'?tx('live'):t('pace')} · ${S.door.trans==='fr'?'Français':'English'}${F!=='low'&&S.door.incense?' · '+t('incense'):''}</small></span><span class="chev">${ico.chev}</span></button></div></div>`;
 // before / after modules
 const mod=(k,title,sub,art,pos)=>`<button class="mod" data-a="module" data-v="${k}">${artFrame(art,{pos,box:[175,172],mode:'cover'})}<span class="mt"><b>${title}</b><small>${sub}</small><span class="bf">${['brief','full'].map(v=>`<span class="${S.door[k==='before'?'before':'after']===v?'on':''}" data-a="bf" data-k="${k}" data-v="${v}">${tx(v)}</span>`).join('')}</span></span></button>`;
 h+=`<div class="dsec"><div class="eyb">${L==='fr'?'AVANT & APRÈS':'BEFORE & AFTER'}</div><div class="mods">${mod('before',tx('beforeMass'),tx('prepareT').toUpperCase(),'home-magdalen','50% 30%')}${mod('after',tx('thanksgiving'),tx('thanksT').toUpperCase(),'ingres-the-virgin-adoring-the-host','50% 30%')}</div>
 <div class="note"><span class="i">i</span><span>${t('icksp')} <a>${t('view')} ›</a></span></div></div><div style="height:170px"></div>`;
 $('#doorScroll').innerHTML=h;
 $('#dock').innerHTML=`<div class="two"><button class="enter" data-a="begin"><span class="t"><b>${t('begin')}</b><small>${esc(summary(id).toUpperCase())} · ${S.door.follow==='simple'?'SIMPLE':S.door.follow==='pace'?tx('missal').toUpperCase():'LIVE'}</small></span><span class="go">${ico.arr}</span></button><button class="msl" data-a="missal">${UIC('book')}<small>${tx('missal').toUpperCase()}</small></button></div>`;
 renderPop();
}
function renderScholaSheet(){
 const id=S.doorDate;
 $('#sheetIn').innerHTML=`<div class="grab"></div><div class="shh"><div><div class="eyb">${t('schola').toUpperCase()}</div><h2>${tx('schola')}</h2></div><button class="icb" style="position:relative" data-a="closeSheet">${ico.x}</button></div>
 <div class="shb" id="shb"><div class="schh" style="margin:0 2px 10px"><span class="eyb">${t('profiles').toUpperCase()}</span><button class="prof" data-a="pop"><img src="${ICN.schola}" alt="">${esc(prof().name)}</button></div>${scholaBlock(id)}</div>
 <div class="shf"><button class="btn" data-a="closeSheet">${t('done')}</button></div>`;
}
function renderReadSheet(){
 const F=S.door.form;const seg=(k,arr)=>`<div class="seg">${arr.map(([v,l])=>`<button class="${S.door[k]===v?'on':''}" data-a="set" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
 $('#sheetIn').innerHTML=`<div class="grab"></div><div class="shh"><div><div class="eyb">${t('following').toUpperCase()}</div><h2>${tx('reading')}</h2></div><button class="icb" style="position:relative" data-a="closeSheet">${ico.x}</button></div>
 <div class="shb"><div class="box" style="margin-top:0"><div class="frow"><div class="k">${t('follow')}</div>${seg('follow',[['simple','Simple'],['live',t('live')],['pace',t('pace')]])}</div>
 <div class="frow"><div class="k">${t('trans')}</div>${seg('trans',[['en','English'],['fr','Français']])}</div>
 ${F!=='low'?`<button class="tgl" data-a="tg" data-v="incense"><span class="tx"><b>${t('incense')}</b><small>${t('incenseS')}</small></span><span class="sw2 ${S.door.incense||F==='solemn'?'on':''}"></span></button>`:''}
 ${holyThursdayReview(S.doorDate)?`<button class="tgl" data-a="tg" data-v="mandatum"><span class="tx"><b>${L==='fr'?'Lavement des pieds':'Washing of feet'}</b><small>${L==='fr'?'Rite facultatif après le sermon.':'Optional rite after the sermon.'}</small></span><span class="sw2 ${S.door.mandatum?'on':''}"></span></button>${S.door.mandatum?`<button class="tgl" data-a="tg" data-v="mandatumParticipant"><span class="tx"><b>${L==='fr'?'Participant désigné':'Selected participant'}</b><small>${L==='fr'?'Uniquement si vous avez été choisi.':'Only if selected for the ceremony.'}</small></span><span class="sw2 ${S.door.mandatumParticipant?'on':''}"></span></button>`:""}<div class="frow"><div class="k">${L==='fr'?'Procession vers le reposoir':'Procession to altar of repose'}</div>${seg('htJoining',[['WAITING',L==='fr'?'En attente':'Waiting'],['JOINING',L==='fr'?'Je suis':'Joining'],['NOT_JOINING',L==='fr'?'Je reste':'Remaining']])}</div>`:""}
 ${S.doorDate==='2027-02-10'&&massReady(S.doorDate)?`<button class="tgl" data-a="tg" data-v="ashesRite"><span class="tx"><b>${L==='fr'?'Bénédiction et imposition des cendres':'Blessing and imposition of ashes'}</b><small>${L==='fr'?'Suivre le rite avant la Messe (version de révision).':'Follow the rite before Mass (review version).'}</small></span><span class="sw2 ${S.door.ashesRite?'on':''}"></span></button>`:''}
 ${S.doorDate==='2027-02-10'&&massReady(S.doorDate)&&!S.door.ashesRite?`<button class="tgl" data-a="tg" data-v="afterAshes"><span class="tx"><b>${L==='fr'?'Messe après les cendres':'Mass after ashes'}</b><small>${L==='fr'?'Activez seulement si la bénédiction et l’imposition viennent d’avoir lieu. Le rite des cendres n’est pas inclus.':'Enable only when blessing and imposition have just taken place. The ashes rite itself is not included.'}</small></span><span class="sw2 ${S.door.afterAshes?'on':''}"></span></button>`:''}
 ${S.doorDate==='2027-03-21'&&massReady(S.doorDate)?`<button class="tgl" data-a="tg" data-v="palmsRite"><span class="tx"><b>${L==='fr'?'Bénédiction et procession des rameaux':'Blessing and procession of palms'}</b><small>${L==='fr'?'Suivre le rite avant la Messe (version de révision).':'Follow the rite before Mass (review version).'}</small></span><span class="sw2 ${S.door.palmsRite?'on':''}"></span></button>`:''}
 ${S.doorDate==='2027-03-21'&&massReady(S.doorDate)&&!S.door.palmsRite?`<button class="tgl" data-a="tg" data-v="afterPalms"><span class="tx"><b>${L==='fr'?'Messe après la procession':'Mass after the procession'}</b><small>${L==='fr'?'Seulement après la bénédiction et la procession des rameaux. Le rite précédent n’est pas inclus.':'Only after the blessing and procession of palms. The preceding rite is not included.'}</small></span><span class="sw2 ${S.door.afterPalms?'on':''}"></span></button>${S.door.form!=='low'?`<button class="tgl" data-a="tg" data-v="passionMinisters"><span class="tx"><b>${L==='fr'?'Ministres de la Passion':'Appointed Passion ministers'}</b><small>${L==='fr'?'Plusieurs ministres ordonnés proclament la Passion.':'Appointed ordained ministers proclaim the Passion.'}</small></span><span class="sw2 ${S.door.passionMinisters?'on':''}"></span></button>`:''}`:''}
 ${S.doorDate==='2027-03-21'&&massReady(S.doorDate)&&S.door.form==='low'&&!S.door.afterPalms&&!S.door.palmsRite?`<button class="tgl" data-a="tg" data-v="shortPalm"><span class="tx"><b>${L==='fr'?'Évangile abrégé (Mt 27, 45–52)':'Alternate Gospel (Mt 27:45–52)'}</b><small>${L==='fr'?'Uniquement pour la deuxième ou troisième messe basse du même célébrant.':'Only for the second or third Low Mass of the same celebrant.'}</small></span><span class="sw2 ${S.door.shortPalm?'on':''}"></span></button>`:''}
 ${isSunday(S.doorDate)&&!(S.doorDate==='2027-03-21'&&(S.door.afterPalms||S.door.palmsRite))?`<button class="tgl" data-a="tg" data-v="asp"><span class="tx"><b>${t('asperges')}</b><small>${t('aspergesS')}</small></span><span class="sw2 ${S.door.asp?'on':''}"></span></button>`:''}</div></div>
 <div class="shf"><button class="btn" data-a="closeSheet">${t('done')}</button></div>`;
}
function renderGospelSheet(){
 const d=day(S.date)||{},g=d.gos||{};
 $('#sheetIn').innerHTML=`<div class="grab"></div><div class="shh"><div><div class="eyb">${tx('gospel').toUpperCase()}</div><h2>${esc(g.ref||'')}</h2></div><button class="icb" style="position:relative" data-a="closeSheet">${ico.x}</button></div>
 <div class="shb"><div class="gs"><div class="ref">${esc(titleOf(S.date))}</div><div class="swap tapsw" data-a="swap" style="cursor:pointer"><span class="a"><p>${esc(g[L==='fr'?'fr':'en']||'')}</p></span><span class="b"><p style="font-style:italic">${esc(g.la||'')}</p></span></div>
 <div class="hint" style="margin-top:14px">${L==='fr'?'Touchez le texte pour le latin.':'Tap the text for the Latin.'}</div></div></div>
 <div class="shf"><button class="btn ghost" data-a="openCalDay">${L==='fr'?'Ouvrir le jour dans le calendrier':'Open the day in the Calendar'}</button></div>`;
}
/* ---------------- Calendar overrides ---------------- */
function renderCal(){
 const tabs=['day','month','year'];const i=tabs.indexOf(S.ctab);
 $('#calhd').innerHTML=`<div class="r1"><button class="icb" style="position:relative" data-a="back">${ico.back}</button><h2>${t('calendar')}</h2><button class="today" data-a="calToday">${t('today').toUpperCase()}</button></div>
 <div class="ctabs">${tabs.map(k=>`<button class="${S.ctab===k?'on':''}" data-a="ctab" data-v="${k}">${t(k).toUpperCase()}</button>`).join('')}<i style="transform:translateX(${i*100}%)"></i></div>`;
 $('#calScroll').innerHTML=(S.ctab==='day'?calDay():S.ctab==='month'?calMonth():calYear())+'<div class="tabpad"></div>';
 let status=$('#cal-date-status');
 if(!status){status=document.createElement('div');status.id='cal-date-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.setAttribute('aria-atomic','true');status.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';$('#cal').appendChild(status)}
 const announced=fmtLong(S.sel)+' '+S.sel.slice(0,4)+' · '+titleOf(S.sel);
 if(status.textContent!==announced)status.textContent=announced;
}
const _calDay=calDay;
calDay=function(){
 let h=_calDay();const id=S.sel,d=day(id);
 // "Also today": only commemorations that are not the principal celebration
 if(d&&d.comm&&d.comm.length){const blk=`<div class="alsob"><div class="eyb">${tx('alsoToday').toUpperCase()} · ${tx('commem').toUpperCase()}</div>${d.comm.map(c=>`<h3>${esc(commOf(c))}</h3>${c.la?`<p><i>${esc(c.la)}</i></p>`:''}`).join('')}</div>`;
  const k=h.indexOf('<div class="sec" style="margin:12px 14px 0"><div class="custom">');h=k>0?h.slice(0,k)+blk+h.slice(k):h.replace(/<div style="height:40px"><\/div>$/,blk+'<div style="height:40px"></div>')}
 return h;
};
const _calMonth=calMonth;
calMonth=function(){
 let h=_calMonth();
 const fil=`<div class="fil"><div class="seg">${[['all',tx('all')],['temporale',tx('temporale')],['sanctorale',tx('sanctorale')]].map(([k,l])=>`<button class="${S.filter===k?'on':''}" data-a="filter" data-v="${k}">${l}</button>`).join('')}</div></div>`;
 h=h.replace('<div class="mseg">',fil+'<div class="mseg">');
 if(S.filter!=='all'){h=h.replace(/<button class="(cell|orow)([^"]*)" data-a="(selDay|selDayGo)" data-v="(\d{4}-\d\d-\d\d)"/g,(m,a,b,c,id)=>{const s=!!D.sanct[id];const keep=S.filter==='sanctorale'?s:!s;return `<button class="${a}${b}${keep?'':' dim'}" data-a="${c}" data-v="${id}"`})}
 return h;
};
const _calYear=calYear;
calYear=function(){
 let h=_calYear();
 // drop the long "Seasons of the year" list; keep the ring, add a tap-for-detail card and a compact feast rail
 const a=h.indexOf('<div class="sec" style="margin:14px 14px 0">');if(a>0)h=h.slice(0,a);
 const keys=Object.keys(D.years).sort();const key=S.lyKey||(yearOf(S.sel)||D.years[keys[0]]).label;const y=D.years[key];
 const ref=(S.sel>=y.start&&S.sel<=y.end)?S.sel:(TODAY>=y.start&&TODAY<=y.end?TODAY:null);
 const p=S.lyPeriod?y.periods.find(x=>x.id===S.lyPeriod):(ref?y.periods.find(x=>ref>=x.start&&ref<=x.end):y.periods[0]);
 if(p){const cur=ref&&ref>=p.start&&ref<=p.end;const a1=cur?diff(p.start,ref)+1:0;const col=PCOL[p.color];
  h+=`<div class="ytl">${y.periods.map(q=>`<i style="flex:${q.days};background:${PCOL[q.color]};opacity:${q.id===p.id?1:.35}"></i>`).join('')}</div>
  <div class="yseg" role="group" aria-label="${L==='fr'?'Temps liturgiques':'Seasons'}">${y.periods.map(q=>`<button data-a="lyp" data-v="${q.id}" class="${q.id===p.id?'on':''}" aria-pressed="${q.id===p.id}"><i style="background:${PCOL[q.color]}"></i>${esc(pName(q))}</button>`).join('')}</div>
  <div class="ydet" style="margin-top:10px"><span class="bar" style="background:${col}"></span><div><div class="eyb">${fmtShort(p.start)} – ${fmtShort(p.end)} · ${t('daysN')(p.days)}</div><h3>${esc(pName(p))}</h3><p>${esc(L==='fr'?p.summaryFr:p.summaryEn)}</p>
  ${cur?`<div class="prog"><i style="width:${(a1/p.days*100).toFixed(1)}%;background:${col}"></i></div><div class="pm"><span>${t('dayOf')(a1,p.days)}</span><span>${ref===p.end?t('lastDay'):t('inDays')(diff(ref,p.end)+1)}</span></div>`:`<div class="pm"><span>${ref&&p.end<ref?t('ended'):ref?t('inDays')(diff(ref,p.start)):''}</span><span>${tx('tapSeason')}</span></div>`}</div></div>`}
 const from=ref||y.start;const maj=Object.values(D.years).flatMap(v=>v.maj).filter(m=>m.d>=from).sort((a,b)=>a.d<b.d?-1:1).filter((m,i,a)=>a.findIndex(x=>x.d===m.d)===i).slice(0,8);
 h+=`<div class="sh2" style="margin-top:24px"><h2>${tx('greatFeasts')}</h2></div><div class="feats">${maj.map(m=>{const c=cmp(m.d)||{};return `<button class="fe" data-a="selDayGo" data-v="${m.d}"><div class="d">${dt(m.d).getDate()}<small>${fmtShort(m.d).replace(/^\d+\s/,'').toUpperCase()}</small></div><b>${esc(L==='fr'?m.fr:m.en)}</b><i>${t('inDays')(diff(from,m.d))}</i><div class="bar" style="background:${lc(c.c).hex}"></div></button>`}).join('')}<span style="flex:0 0 4px"></span></div>`;
 return h;
};

/* =================== render & actions =================== */
function render(){
 renderHome();
 if(S.screen==='door'||S.sheetOpen)renderDoor();
 if(S.screen==='cal')renderCal();
 if(S.sheetOpen){({kyriale:renderSheet,schola:renderScholaSheet,read:renderReadSheet,gospel:renderGospelSheet})[S.sheetKind||'schola']()}
 $('#home').classList.toggle('under',S.screen!=='home');
 $('#door').classList.toggle('on',S.screen==='door');
 $('#cal').classList.toggle('on',S.screen==='cal');
 $('#sheet').classList.toggle('on',S.sheetOpen);
 setLC();
}
let toastT;function toast(m){const e=$('#toast');e.textContent=m;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2200)}
const keepScroll=(sel,fn)=>{const e=$(sel);const y=e?e.scrollTop:0;fn();const e2=$(sel);if(e2)e2.scrollTop=y};
function openViewer(k){const r=REGF(k);if(!r)return;const v=$('#viewer');
 v.innerHTML=`<button class="ao-icb x" data-a="closeViewer" aria-label="${tx('close')}">${ico.x}</button><div class="vi" style="background-image:url(${r.f})"></div><div class="vc"><b>${esc(r.t)}</b><span>${esc(r.a)}</span></div>`;
 requestAnimationFrame(()=>v.classList.add('on'));if(window.AO)AO.chrome({tabbar:false})}
const A={
 noop(){},
 route(v){if(v==='door')return A.openDoor();const [r,o]=v.split('|');if(window.AO&&AO.embedded){if(r==='rosary')AO.go('rosary');else AO.go(r,o?{open:o}:{mode:'keep'})}else toast(v)},
 openDoor(v){S.doorDate=v||S.date;S.door.which=0;S.door.afterAshes=false;S.door.ashesRite=false;S.door.afterPalms=false;S.door.palmsRite=false;S.door.passionMinisters=false;S.door.shortPalm=false;S.door.mandatum=false;S.door.mandatumParticipant=false;S.door.htJoining='WAITING';S.screen='door';S.pop=false;render();$('#doorScroll').scrollTop=0},
 openCal(v){S.screen='cal';S.sel=S.date;S.cmonth=S.date.slice(0,7);if(v)S.ctab=v;render();$('#calScroll').scrollTop=0},
 openCalDay(){S.sheetOpen=false;S.ctab='day';A.openCal()},
 back(){S.screen=S.screen==='door'&&S.fromCal?'cal':'home';S.fromCal=false;S.pop=false;render()},
 homeDay(v){if(!D.compact[v])return;S.date=v;keepScroll('#homeScroll',render)},
 homeToday(){const d=refreshToday();S.date=S.sel=S.doorDate=d;S.cmonth=d.slice(0,7);S.slide=0;render()},
 slide(v){const tr=$('#track');tr.scrollTo({left:+v*tr.clientWidth,behavior:'smooth'})},
 viewer(){openViewer(S._slides[S.slide].k)},settings(){window.AO&&AO.settings()},viewArt(v){openViewer(v)},
 closeViewer(){$('#viewer').classList.remove('on');setLC()},
 gospel(){S.sheetOpen=true;S.sheetKind='gospel';render()},
 rule(v){S.rule[v]=!S.rule[v];keepScroll('#homeScroll',render)},
 crail(v){const r=$('#crail');r.scrollBy({left:+v*310,behavior:'smooth'})},
 custom(){},
 dyk(){S.dyk++;const b=$('#dykb');b.style.opacity=0;setTimeout(()=>keepScroll('#homeScroll',render),250)},
 swap(v,el){const sw=el.classList.contains('swap')?el:el.querySelector('.swap');if(sw)sw.classList.toggle('v')},
 which(v){if(!formularyReady(S.doorDate,+v))return;S.door.which=+v;keepScroll('#doorScroll',render)},
 form(v){if(holyThursdayReview(S.doorDate)&&v==='low')return;S.door.form=v;keepScroll('#doorScroll',render)},
 tg(v){S.door[v]=!S.door[v];if(v==='mandatum'&&!S.door.mandatum)S.door.mandatumParticipant=false;if(v==='ashesRite'&&S.door.ashesRite)S.door.afterAshes=false;if(v==='afterAshes'&&S.door.afterAshes)S.door.ashesRite=false;if(v==='palmsRite'&&S.door.palmsRite){S.door.afterPalms=false;S.door.shortPalm=false;}if(v==='afterPalms'&&S.door.afterPalms){S.door.palmsRite=false;S.door.shortPalm=false;}render()},
 set(v,el){S.door[el.dataset.k]=v;render()},
 pset(v,el){prof()[el.dataset.k]=v;keepScroll('#shb',render)},
 pt(v){prof()[v]=!prof()[v];keepScroll('#shb',render)},
 credo(v){prof().credo=v;keepScroll('#shb',render)},
 schola(){S.sheetOpen=true;S.sheetKind='schola';render();$('#shb').scrollTop=0},
 readSheet(){S.sheetOpen=true;S.sheetKind='read';render()},
 pop(){S.pop=!S.pop;const b=document.querySelector('[data-a="pop"]');const r=b.getBoundingClientRect(),s=$('#scr').getBoundingClientRect();$('#pop').style.top=(r.bottom-s.top+6)+'px';renderPop()},
 prof(v){S.prof=v;S.pop=false;keepScroll('#shb',render)},
 sheet(){S.sheetOpen=true;S.sheetKind='kyriale';render();const on=document.querySelector('.krow.on');if(on)$('#shb').scrollTop=on.offsetTop-80},
 closeSheet(){if(S.sheetKind==='kyriale'){S.sheetKind='schola';render();return}S.sheetOpen=false;S.sheetKind=null;keepScroll('#doorScroll',render)},
 smode(v){S.sheetMode=v;render()},
 pickMass(v){const p=prof();const m=massById(v);for(const mv of ['KYRIE','GLORIA','SANCTUS_BENEDICTUS','AGNUS_DEI'])p.sel[mv]=m.mv.includes(mv)?v:null;
  const y=$('#shb').scrollTop;render();$('#shb').scrollTop=y;const d=day(S.doorDate);if(!m.mv.includes('GLORIA')&&d&&d.g)toast(t('noGloriaIn')(m.n)+' — '+t('chooseGloria'))},
 pickMv(v,el){prof().sel[el.dataset.k]=v;const y=$('#shb').scrollTop;render();$('#shb').scrollTop=y},
 module(v){const d=S.door[v==='before'?'before':'after'];if(window.AO&&AO.embedded)AO.go(v==='before'?'prepare':'thanksgiving',{depth:d==='full'?'full':'brief',lang:L});else toast(v)},
 bf(v,el){S.door[el.dataset.k==='before'?'before':'after']=v;keepScroll('#doorScroll',render)},
 begin(){if(!formularyReady(S.doorDate,S.door.which))return;const o=ordinaryState(S.doorDate),p=prof();window.AO&&AO.go('mass',{form:S.door.form,mandatum:holyThursdayReview(S.doorDate)&&S.door.mandatum?1:0,mandatumParticipant:holyThursdayReview(S.doorDate)&&S.door.mandatum&&S.door.mandatumParticipant?1:0,htJoining:holyThursdayReview(S.doorDate)?S.door.htJoining:'WAITING',mode:S.door.follow==='simple'?'simple':S.door.follow==='pace'?'missal':'live',date:S.doorDate||S.date,fi:S.door.which,lang:S.door.trans,returnDoor:S.fromCal?'calendar':'home',ky:o.sel.KYRIE||'',gl:o.sel.GLORIA||'',sa:o.sel.SANCTUS_BENEDICTUS||'',ag:o.sel.AGNUS_DEI||'',cr:p.credo||'',incense:(S.door.incense||S.door.form==='solemn')?1:0,asp:S.door.asp===false?0:1,ashes:S.doorDate==='2027-02-10'&&S.door.afterAshes===true&&!S.door.ashesRite?1:0,ashesRite:S.doorDate==='2027-02-10'&&S.door.ashesRite===true?1:0,palms:S.doorDate==='2027-03-21'&&S.door.afterPalms===true&&!S.door.palmsRite?1:0,palmsRite:S.doorDate==='2027-03-21'&&S.door.palmsRite===true?1:0,passionMinisters:S.doorDate==='2027-03-21'&&S.door.form!=='low'&&S.door.passionMinisters===true?1:0,shortPalm:S.doorDate==='2027-03-21'&&S.door.form==='low'&&!S.door.afterPalms&&!S.door.palmsRite&&S.door.shortPalm===true?1:0,th:S.door.after==='full'?'full':'brief'})},
 missal(){if(!formularyReady(S.doorDate,S.door.which))return;const o=ordinaryState(S.doorDate),p=prof();window.AO&&AO.go('mass',{form:S.door.form,mandatum:holyThursdayReview(S.doorDate)&&S.door.mandatum?1:0,mandatumParticipant:holyThursdayReview(S.doorDate)&&S.door.mandatum&&S.door.mandatumParticipant?1:0,htJoining:holyThursdayReview(S.doorDate)?S.door.htJoining:'WAITING',mode:'missal',date:S.doorDate||S.date,fi:S.door.which,lang:S.door.trans,returnDoor:S.fromCal?'calendar':'home',asp:S.door.asp===false?0:1,ashes:S.doorDate==='2027-02-10'&&S.door.afterAshes===true&&!S.door.ashesRite?1:0,ashesRite:S.doorDate==='2027-02-10'&&S.door.ashesRite===true?1:0,palms:S.doorDate==='2027-03-21'&&S.door.afterPalms===true&&!S.door.palmsRite?1:0,palmsRite:S.doorDate==='2027-03-21'&&S.door.palmsRite===true?1:0,passionMinisters:S.doorDate==='2027-03-21'&&S.door.form!=='low'&&S.door.passionMinisters===true?1:0,shortPalm:S.doorDate==='2027-03-21'&&S.door.form==='low'&&!S.door.afterPalms&&!S.door.palmsRite&&S.door.shortPalm===true?1:0,ky:o.sel.KYRIE||'',gl:o.sel.GLORIA||'',sa:o.sel.SANCTUS_BENEDICTUS||'',ag:o.sel.AGNUS_DEI||'',cr:p.credo||'',incense:(S.door.incense||S.door.form==='solemn')?1:0})},
 toast(v){toast({votive:L==='fr'?'Choisir une messe votive…':'Choose a votive Mass…',newprof:L==='fr'?'Nouveau programme de schola':'New schola programme'}[v]||v)},
 ctab(v){S.ctab=v;if(v==='year')S.lyPeriod=null;render();$('#calScroll').scrollTop=0},
 selDay(v){if(!D.compact[v])return;S.sel=v;S.cmonth=v.slice(0,7);keepScroll('#calScroll',render)},
 selDayGo(v){if(!D.compact[v])return;S.sel=v;S.cmonth=v.slice(0,7);S.ctab='day';render();$('#calScroll').scrollTop=0},
 calToday(){const d=refreshToday();S.sel=S.date=S.doorDate=d;S.cmonth=d.slice(0,7);S.lyKey=null;S.lyPeriod=null;render()},
 month(v){if(!D.compact[v+'-01']&&!D.compact[v+'-28'])return;S.cmonth=v;render()},
 mview(v){S.mview=v;render()},filter(v){S.filter=v;keepScroll('#calScroll',render)},
 ly(v){if(!v)return;S.lyKey=v;S.lyPeriod=null;render()},
 lyp(v){S.lyPeriod=S.lyPeriod===v?null:v;keepScroll('#calScroll',render)},
};
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]');
 if(S.pop&&!e.target.closest('#pop')&&!(el&&el.dataset.a==='pop')){S.pop=false;renderPop()}
 if(!el)return;if(el.tagName==='INPUT')return;
 const a=el.dataset.a;if(a==='openDoor'&&S.screen==='cal')S.fromCal=true;
 if(a==='bf')e.stopPropagation();
 if(A[a]){e.stopPropagation();A[a](el.dataset.v,el)}
},true);
document.addEventListener('input',e=>{const k=e.target.dataset.in;if(k)prof()[k]=e.target.value});
$('#homeScroll').addEventListener('scroll',e=>{$('#hfade').classList.toggle('on',e.target.scrollTop>60)},{passive:true});
// shell commands
if(window.AO)AO.on(m=>{
 if(m.type==='settings'){if(m.lang&&m.lang!==L){L=m.lang;S.lang=m.lang;S.door.trans=m.lang}if(m.date&&D.compact[m.date]&&m.date!==S.date){S.date=m.date;S.doorDate=m.date;S.door.which=0;S.door.afterAshes=false;S.door.ashesRite=false;S.door.afterPalms=false;S.door.palmsRite=false;S.door.passionMinisters=false;S.door.shortPalm=false;S.door.mandatum=false;S.door.mandatumParticipant=false;S.door.htJoining='WAITING';S.sel=m.date;S.cmonth=m.date.slice(0,7);S.slide=0}if(m.hour)S.hour=m.hour;render()}
 if(m.type==='cmd'){S.sheetOpen=false;S.pop=false;
  if(m.cmd==='home'){S.screen='home'}else if(m.cmd==='door'){S.screen='door';S.doorDate=S.date;S.door.which=0;S.door.afterAshes=false;S.door.ashesRite=false;S.door.afterPalms=false;S.door.palmsRite=false;S.door.passionMinisters=false;S.door.shortPalm=false;S.door.mandatum=false;S.door.mandatumParticipant=false;S.door.htJoining='WAITING'}else if(m.cmd==='schola'){S.screen='door';S.doorDate=S.date;S.door.which=0;S.door.afterAshes=false;S.door.ashesRite=false;S.door.afterPalms=false;S.door.palmsRite=false;S.door.passionMinisters=false;S.door.shortPalm=false;S.door.mandatum=false;S.door.mandatumParticipant=false;S.door.htJoining='WAITING';S.sheetOpen=true;S.sheetKind='schola'}
  else if(m.cmd==='cal'){S.screen='cal';S.ctab=m.v||'day';S.sel=S.date;S.cmonth=S.date.slice(0,7)}else if(m.cmd==='slide'){S.screen='home';S.slide=+m.v}
  render();for(const s of ['#homeScroll','#doorScroll','#calScroll']){const e=$(s);if(e)e.scrollTop=0}}
 if(m.type==='back'){if(S.sheetOpen)A.closeSheet();else if(S.screen!=='home')A.back()}
});
if(window.AO&&AO.params.date&&D.compact[AO.params.date]){S.date=S.doorDate=S.sel=AO.params.date}
if(window.AO&&AO.params.lang)L=S.lang=AO.params.lang;
render();
if(window.AO&&AO.params.door){
 const q=AO.params,dd=q.date;A.openDoor(/^\d{4}-\d{2}-\d{2}$/.test(dd||'')?dd:undefined);
 if(q.returnDoor==='calendar'||q.returnDoor==='home'){
  S.fromCal=q.returnDoor==='calendar';S.sel=S.doorDate;S.cmonth=S.doorDate.slice(0,7);S.ctab='day';
  if(['low','cantata','solemn'].includes(q.form))S.door.form=q.form;
  if(['simple','live','missal'].includes(q.mode))S.door.follow=q.mode==='missal'?'pace':q.mode;
  if(['en','fr'].includes(q.lang))S.door.trans=q.lang;
  if(formularyReady(S.doorDate,+q.fi))S.door.which=+q.fi;
  S.door.asp=q.asp!=='0';S.door.incense=q.incense==='1';
  S.door.ashesRite=S.doorDate==='2027-02-10'&&q.ashesRite==='1';S.door.afterAshes=S.doorDate==='2027-02-10'&&q.ashes==='1'&&!S.door.ashesRite;
  S.door.palmsRite=S.doorDate==='2027-03-21'&&q.palmsRite==='1';S.door.afterPalms=S.doorDate==='2027-03-21'&&q.palms==='1'&&!S.door.palmsRite;
  S.door.passionMinisters=S.doorDate==='2027-03-21'&&S.door.form!=='low'&&q.passionMinisters==='1';
  S.door.shortPalm=S.doorDate==='2027-03-21'&&S.door.form==='low'&&!S.door.palmsRite&&!S.door.afterPalms&&q.shortPalm==='1';
  S.door.mandatum=holyThursdayReview(S.doorDate)&&q.mandatum==='1';S.door.mandatumParticipant=S.door.mandatum&&q.mandatumParticipant==='1';S.door.htJoining=holyThursdayReview(S.doorDate)&&['WAITING','JOINING','NOT_JOINING'].includes(q.htJoining)?q.htJoining:'WAITING';
  render();
 }
}
if(window.AO)AO.ready({module:'home'});

