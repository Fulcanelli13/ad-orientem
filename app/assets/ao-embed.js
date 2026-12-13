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
  href:function(route,params){var m={today:'home.html',pray:'prayers.html',angelus:'angelus.html',benediction:'devotions.html?rite=ben',stations:'devotions.html?rite=woc',rosary:'rosary.html',litany:'a3.html?doc=litany',officedead:'a3.html?doc=office',atlas:'atlas.html',scholalive:'schola.html',novena:'prayers.html?mode=book&open=item:novena:christmas',compline1960:'compline.html',psalms:'a3.html?doc=psalms',journey:'journey.html',chaplet:'chaplet.html',book:'prayers.html?mode=book',mass:'mass.html',formation:'sacraments.html'};
   if(self.AODoorRouter)return self.AODoorRouter.url(route,params);var u=m[route]||'home.html';
   var p=params||{},s=Object.keys(p).map(function(k){return k+'='+encodeURIComponent(p[k])}).join('&');return s?u+(u.indexOf('?')<0?'?':'&')+s:u}
 };
})();
