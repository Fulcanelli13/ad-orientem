/* Ad Orientem · module adapter.
   Inside the app shell (an iframe) a module page drops its review panel and phone
   frame, fills the screen, and talks to the shell for navigation and chrome. */
(function(){
 var embedded=false;try{embedded=window.self!==window.top}catch(e){embedded=true}
 if(/[?&]embed=1/.test(location.search))embedded=true;
 if(/[?&]embed=0/.test(location.search))embedded=false;
 var H=document.documentElement;if(embedded)H.classList.add('ao-embed');
 var q={};location.search.replace(/[?&]([^=&]+)=([^&]*)/g,function(_,k,v){q[k]=decodeURIComponent(v)});
 /* shell preferences: sacred art full|minimal|text-only, motion system|reduce */
 function prefs(o){if(o.art&&/^(full|subtle|minimal|text-only)$/.test(o.art))H.setAttribute('data-ao-sacred-art-v1',o.art);if(o.motion)H.setAttribute('data-ao-motion',o.motion==='reduce'?'reduce':'')}
 var stored={};try{stored=JSON.parse(localStorage.getItem('ao.prefs')||'{}')}catch(e){}
 prefs({art:q.art||stored.art||'full',motion:q.motion||stored.motion});
 window.addEventListener('message',function(e){var d=e.data;if(d&&d.ao&&d.type==='settings')prefs(d)});
 function post(m){if(embedded)try{window.parent.postMessage(Object.assign({ao:1},m),'*')}catch(e){}}
 var AO=window.AO={embedded:embedded,params:q,
  go:function(route,params){if(embedded)post({type:'go',route:route,params:params||{}});else{location.href=AO.href(route,params)}},
  back:function(){if(embedded)post({type:'back'});else history.back()},
  chrome:function(o){post(Object.assign({type:'chrome'},o))},
  toast:function(t){post({type:'toast',text:t})},
  inner:function(on){post({type:'chrome',inner:!!on})},
  guard:function(g){post(Object.assign({type:'guard'},g||{on:false}))},
  settings:function(){AO.go('settings')},
  pref:function(k,v){if(embedded)post({type:'pref',k:k,v:v});else{try{var o=JSON.parse(localStorage.getItem('ao.prefs')||'{}');o[k]=v;localStorage.setItem('ao.prefs',JSON.stringify(o))}catch(e){}if(k!=='lang')prefs(o)}},
  ready:function(info){post(Object.assign({type:'ready'},info||{}))},
  on:function(fn){window.addEventListener('message',function(e){var d=e.data;if(d&&d.ao&&d.type)fn(d)})},
  href:function(route,params){var m={today:'home.html',pray:'prayers.html',angelus:'angelus.html',benediction:'devotions.html?rite=ben',stations:'devotions.html?rite=woc',rosary:'rosary.html',litany:'a3.html?doc=litany',officedead:'a3.html?doc=office',atlas:'atlas.html',scholalive:'schola.html',novena:'prayers.html?mode=book&open=item:novena:christmas',compline1960:'compline.html',psalms:'a3.html?doc=psalms',journey:'journey.html',chaplet:'chaplet.html',book:'prayers.html?mode=book',mass:'mass.html',formation:'sacraments.html',community:'community.html',catena:'catena.html',guides:'guides.html',apostolate:'apostolate.html',privacy:'privacy.html',preferences:'settings.html'};
   if(self.AODoorRouter)return self.AODoorRouter.url(route,params);var u=m[route]||'home.html';
   var p=params||{},s=Object.keys(p).map(function(k){return k+'='+encodeURIComponent(p[k])}).join('&');return s?u+(u.indexOf('?')<0?'?':'&')+s:u}
 };
 /* v1.3B · Pray together: a quiet banner in the reader when it was opened from a shared prayer.
    The intention is one of the prayer session's fixed categories, never free text. */
 if(q.ptg)(function(){var r=null;try{r=JSON.parse(localStorage.getItem('ao.community.ptg')||'null')}catch(e){}
  if(!r||r.sessionId!==q.ptg||!(Date.parse(r.endsAt)>Date.now()))return;
  var fr=(q.lang||stored.lang)==='fr',I={SICK_AND_SUFFERING:['For the sick and suffering','Pour les malades et ceux qui souffrent'],FAITHFUL_DEPARTED:['For the faithful departed','Pour les fidèles défunts'],VOCATIONS:['For vocations','Pour les vocations'],FAMILIES:['For families','Pour les familles'],THANKSGIVING:['In thanksgiving','En action de grâce'],PRIVATE_KNOWN_TO_GOD:['An intention known to God','Une intention connue de Dieu seul']};
  var it=I[r.intention]?I[r.intention][fr?1:0]:'',esc=function(v){return String(v||'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  function mount(){if(document.getElementById('aoPtg'))return;var st=document.createElement('style');
   st.textContent='#aoPtg{position:fixed;left:12px;right:12px;bottom:calc(18px + env(safe-area-inset-bottom));z-index:9000;display:flex;align-items:center;gap:10px;max-width:420px;margin:0 auto;min-height:52px;padding:6px 4px 6px 14px;border-radius:18px;background:rgba(11,16,24,.95);border:1px solid rgba(201,173,120,.45);box-shadow:0 8px 24px rgba(0,0,0,.45);color:#ede6d7;cursor:pointer}#aoPtg div{flex:1;min-width:0}#aoPtg b{display:block;font:600 10.5px Cinzel,Georgia,serif;letter-spacing:1.3px;color:#c9ad78}#aoPtg span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font:15px/1.25 "EB Garamond",Georgia,serif}#aoPtg i{font-style:normal;color:#c9ad78;font-size:17px}#aoPtg button{flex:none;width:44px;height:44px;border-radius:50%;color:rgba(237,230,215,.7);font-size:20px;background:none;border:0}#aoPtg.min{padding:0;width:44px;height:44px;min-height:44px;left:auto;right:12px;margin:0;justify-content:center;border-radius:50%}#aoPtg.min div,#aoPtg.min button{display:none}@media (prefers-reduced-motion:no-preference){html:not([data-ao-motion=reduce]) #aoPtg{transition:all .35s cubic-bezier(.22,.8,.22,1)}}';
   document.head.appendChild(st);var el=document.createElement('div');el.id='aoPtg';el.setAttribute('role','status');
   el.innerHTML='<i aria-hidden="true">✠</i><div><b>'+(fr?'UNIS DANS LA PRIÈRE':'UNITED IN PRAYER')+'</b><span>'+esc(it)+(r.chapel?' · '+esc(r.chapel):'')+'</span></div><button type="button" aria-label="'+(fr?'Réduire':'Minimise')+'">×</button>';
   el.setAttribute('aria-label',(fr?'Unis dans la prière : ':'United in prayer: ')+it+(r.chapel?', '+r.chapel:''));
   el.addEventListener('click',function(e){if(e.target.closest('button')){el.classList.add('min');e.stopPropagation();return}if(el.classList.contains('min'))el.classList.remove('min')});
   document.body.appendChild(el);setTimeout(function(){el.classList.add('min')},9000)}
  if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount)})();
})();
