// Visible translation status (TRANSLATION_AUDIT · PROVISIONAL_UI_TRANSLATION).
// Any French guide/interface prose on screen that is NOT found in the repo gets a small
// "traduction provisoire" tag right after it, so it is never mistaken for canonical text.
// Prayer texts carry their own status in their readers; this only labels interface prose.
(function(){
  const LIST=(self.AO_PROVISIONAL_FR||[]);
  const N=s=>String(s||"").normalize("NFC").replace(/[‘’ʼ]/g,"'").replace(/[“”«»]/g,'"').replace(/[   ]/g," ").replace(/\s+/g," ").trim().toLowerCase();
  const SET=new Set(LIST.map(N).filter(s=>s.length>=40));
  if(!SET.size)return;
  const css=document.createElement("style");
  css.textContent=".ao-trprov{display:inline-block;margin-left:.4em;padding:1px 7px;border-radius:999px;border:1px solid currentColor;font:600 10px/1.5 'Cinzel',serif;letter-spacing:.8px;opacity:.6;vertical-align:.1em;white-space:nowrap;text-transform:uppercase}";
  document.head.appendChild(css);
  const TAG='traduction provisoire';
  function scan(root){
    const els=(root.querySelectorAll?root:document).querySelectorAll("p,div,span,li,h1,h2,h3,h4,small,dd");
    for(const el of els){
      if(el.dataset.trChecked===el.textContent.length+"")continue;
      if(el.children.length>3)continue;
      const t=N(el.textContent.replace(TAG,""));
      if(t.length>=40&&SET.has(t)&&!el.querySelector(".ao-trprov")){
        const b=document.createElement("span");b.className="ao-trprov";b.textContent=TAG;b.title="Traduction française provisoire de l’interface, absente du dépôt ; pas un texte liturgique.";
        el.appendChild(b);
      }
      el.dataset.trChecked=el.textContent.length+"";
    }
  }
  let q=false;const run=()=>{q=false;scan(document.body)};
  new MutationObserver(()=>{if(!q){q=true;requestAnimationFrame(run)}}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
  addEventListener("DOMContentLoaded",run);
})();
