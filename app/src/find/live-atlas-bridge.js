/* Live Atlas Media Bridge (release/integrated-local-v1).
   Wires the repository's 481 approved Sacred Place WebP covers and 149 approved
   TLM venue WebP covers into window.AO_ATLAS.registerAtlasMedia() without
   duplicating image bytes inside app/. Fails silently when served standalone. */
(async function mountLiveAtlasMedia(){
  if(!window.AO_ATLAS?.registerAtlasMedia)return;
  const load=url=>fetch(url).then(r=>r.ok?r.json():null).catch(()=>null);
  let prefix="";
  let pm=await load("data/geography/approved-place-media.v1.json");
  if(!pm){
    prefix="../";
    pm=await load(prefix+"data/geography/approved-place-media.v1.json");
  }
  if(!pm&&window.Capacitor?.isNativePlatform?.()){
    prefix="https://fulcanelli13.github.io/ad-orientem/";
    pm=await load(prefix+"data/geography/approved-place-media.v1.json");
  }
  const vm=await load(prefix+"data/directory/approved-venue-media.v1.json");
  const places={},venues={};
  for(const item of pm?.items||[]){
    if(item?.status!=="APPROVED"||!item.place_id||!item.asset_path)continue;
    places[item.place_id]={
      src:prefix+item.asset_path.replace(/^\.?\//,""),
      credit:item.credit||item.author||item.attribution||"Wikimedia Commons",
      license:item.license||"CC-BY-SA",
      license_url:item.license_url||null,
      source_url:item.source_url||null,
      w:item.width||item.w||null,
      h:item.height||item.h||null,
      alt_en:item.alt_en||null,
      alt_fr:item.alt_fr||null,
    };
  }
  for(const item of vm?.items||[]){
    if(item?.status!=="APPROVED"||!item.venue_id||!item.asset_path)continue;
    venues[item.venue_id]={
      src:prefix+item.asset_path.replace(/^\.?\//,""),
      credit:item.credit||item.author||item.attribution||"Wikimedia Commons",
      license:item.license||"CC-BY-SA",
      license_url:item.license_url||null,
      source_url:item.source_url||null,
      w:item.width||item.w||null,
      h:item.height||item.h||null,
      alt_en:item.alt_en||null,
      alt_fr:item.alt_fr||null,
    };
  }
  if(Object.keys(places).length||Object.keys(venues).length){
    window.AO_ATLAS.registerAtlasMedia({places,venues});
  }
})();
