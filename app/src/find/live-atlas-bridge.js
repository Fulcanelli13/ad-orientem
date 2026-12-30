/* Live Atlas Media Bridge (release/integrated-local-v1).
   Wires the repository's 481 approved Sacred Place WebP covers, extra verified
   app-layer covers, 42 approved multi-photo place galleries, and all 149 approved
   TLM venue WebP covers (including CL2 source_id -> RG-* crosswalk) into
   window.AO_ATLAS.registerAtlasMedia(). Fails silently when served standalone. */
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
  const [vm,gm,xw,extra]=await Promise.all([
    load(prefix+"data/directory/approved-venue-media.v1.json"),
    load(prefix+"data/geography/approved-place-gallery.v1.json"),
    load("src/find/venue-media-crosswalk.json"),
    load("src/find/extra-place-media.json")
  ]);
  const places={},venues={},galleries={};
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
  for(const item of extra?.items||[]){
    if(item?.status!=="APPROVED"||!item.place_id||!item.asset_path||places[item.place_id])continue;
    places[item.place_id]={
      src:item.asset_path.replace(/^\.?\//,""),
      credit:item.credit||item.author||"Wikimedia Commons",
      license:item.license||"CC-BY-SA",
      license_url:item.license_url||null,
      source_url:item.source_url||null,
      w:item.width||item.w||null,
      h:item.height||item.h||null,
      alt_en:item.alt_en||null,
      alt_fr:item.alt_fr||null,
    };
  }
  for(const item of gm?.items||[]){
    if(item?.status!=="APPROVED"||!item.place_id||!item.asset_path)continue;
    (galleries[item.place_id]||(galleries[item.place_id]=[])).push({
      src:prefix+item.asset_path.replace(/^\.?\//,""),
      credit:item.credit||item.author||"Wikimedia Commons",
      license:item.license||"CC-BY-SA",
      license_url:item.license_url||null,
      source_url:item.source_url||null,
      w:item.width||item.w||null,
      h:item.height||item.h||null,
      label_en:item.label_en||item.alt_en||null,
      label_fr:item.label_fr||item.alt_fr||null,
      alt_en:item.alt_en||item.label_en||null,
      alt_fr:item.alt_fr||item.label_fr||null,
    });
  }
  for(const item of vm?.items||[]){
    if(item?.status!=="APPROVED"||!item.venue_id||!item.asset_path)continue;
    const rec={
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
    venues[item.venue_id]=rec;
    if(xw&&xw[item.venue_id])venues[xw[item.venue_id]]=rec;
  }
  if(Object.keys(places).length||Object.keys(venues).length||Object.keys(galleries).length){
    window.AO_ATLAS.registerAtlasMedia({places,venues,galleries});
  }
})();
