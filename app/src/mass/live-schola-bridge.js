/* Live Schola Proper Scores Bridge (release/integrated-local-v1).
   Registers the repository's 5 St. Andrew Gregorian Proper scores (#2555)
   into window.AO_MASS.registerProperScores() for Exsurge engraving. */
(async function mountLiveProperScores(){
  if(!window.AO_MASS?.registerProperScores)return;
  try{
    const res=await fetch("src/mass/st-andrew-proper-scores.json");
    if(!res.ok)return;
    const map=await res.json();
    window.AO_MASS.registerProperScores(map);
  }catch(_){}
})();
