/* Local photographs of APPROVED works, bound by repo slotId (art engine v2 · registerSlotImages).
   Files and metadata: assets/art/slots/ + slot-images-manifest.json (owner-supplied, Wave 2;
   sha256 verified against the manifest, artist/title verified against the repo slot's approved work).
   Keyframes are [focusX, focusY, zoom] over the painting (0–1, zoom ≥ 1), authored per canvas:
   ann = announcement, pater = Our Father, b[0..9] = the ten Hail Marys, gloria, fatima, salve.
   Small sources (rosary-13 Ascension 553 px, rosary-14 Pentecost 567 px) keep gentle zooms.
   STG-pray.rosary-16 (glo5) and -17 stay on editorial hold: never bound here. */
const P="Public domain",PU="https://commons.wikimedia.org/wiki/Special:MyLanguage/Commons:Reuse_of_PD-Art_photographs";
export const SLOT_IMAGES={
 // joy2 · Philippe de Champaigne, The Visitation
 "STG-pray.rosary-03":{src:"assets/art/slots/rosary-03-visitation.webp",w:1115,h:1500,license:P,licenseUrl:PU,
  sourcePage:"https://commons.wikimedia.org/wiki/File:Philippe_de_Champaigne_-_The_Visitation_-_y1994-17_-_Princeton_University_Art_Museum.jpg",
  keyframes:{ann:[.45,.3,1.0],pater:[.5,.18,1.06],
   b:[[.42,.2,1.55],[.56,.21,1.6],[.46,.32,1.45],[.46,.52,1.55],[.13,.17,1.5],[.82,.1,1.55],[.25,.58,1.3],[.62,.62,1.3],[.16,.1,1.4],[.48,.35,1.12]],
   gloria:[.48,.3,1.03],fatima:[.45,.4,1.0]}},
 // joy4 · Philippe de Champaigne, Presentation of Jesus at the Temple (1150 px upgrade)
 "STG-pray.rosary-05":{src:"assets/art/slots/rosary-05-presentation.webp",w:1150,h:1500,license:P,licenseUrl:PU,
  sourcePage:"https://commons.wikimedia.org/wiki/File:Philippe_de_Champaigne-Pr%C3%A9sentation_au_temple.jpg",
  keyframes:{ann:[.5,.4,1.0],pater:[.5,.15,1.06],
   b:[[.47,.36,1.6],[.61,.25,1.55],[.35,.29,1.55],[.33,.48,1.45],[.13,.3,1.5],[.12,.42,1.45],[.8,.25,1.5],[.92,.28,1.5],[.5,.08,1.25],[.52,.38,1.2]],
   gloria:[.5,.38,1.02],fatima:[.45,.45,1.0]}},
 // sor1 · David Teniers the Elder, Agony in the Garden (Antwerp Rosary cycle)
 "STG-pray.rosary-07":{src:"assets/art/slots/rosary-07-agony.webp",w:1111,h:1500,license:P,licenseUrl:PU,
  sourcePage:"https://commons.wikimedia.org/wiki/File:David_Teniers_the_Elder_-_The_Agony_in_the_Garden.jpg",
  keyframes:{ann:[.5,.35,1.0],pater:[.45,.15,1.06],
   b:[[.55,.17,1.6],[.46,.27,1.55],[.22,.07,1.55],[.37,.17,1.65],[.84,.2,1.5],[.35,.48,1.55],[.82,.62,1.5],[.93,.64,1.5],[.3,.87,1.35],[.5,.3,1.15]],
   gloria:[.48,.32,1.03],fatima:[.5,.45,1.0]}},
 // sor2 · Caravaggio, Christ at the Column (landscape: zooms stay moderate)
 "STG-pray.rosary-08":{src:"assets/art/slots/rosary-08-scourging.webp",w:1500,h:1145,license:P,licenseUrl:PU,
  sourcePage:"https://commons.wikimedia.org/wiki/File:Christ_at_the_Column-Caravaggio_(c._1607).jpg",
  keyframes:{ann:[.25,.45,1.0],pater:[.3,.3,1.04],
   b:[[.1,.32,1.35],[.25,.55,1.2],[.53,.24,1.3],[.72,.36,1.3],[.52,.75,1.35],[.93,.12,1.25],[.3,.1,1.15],[.3,.8,1.2],[.68,.6,1.15],[.15,.4,1.1]],
   gloria:[.25,.45,1.02],fatima:[.35,.5,1.0]}},
 // sor3 · Dirck van Baburen, Christ Crowned with Thorns
 "STG-pray.rosary-09":{src:"assets/art/slots/rosary-09-thorns.webp",w:1500,h:1115,license:P,licenseUrl:PU,
  keyframes:{ann:[.5,.45,1.0],pater:[.55,.3,1.04],
   b:[[.57,.42,1.35],[.57,.36,1.4],[.42,.22,1.3],[.55,.12,1.25],[.8,.25,1.3],[.27,.3,1.3],[.08,.24,1.25],[.3,.6,1.2],[.78,.74,1.3],[.6,.5,1.12]],
   gloria:[.55,.45,1.02],fatima:[.5,.5,1.0]}},
 // sor4 · Domenichino, The Way to Calvary
 "STG-pray.rosary-10":{src:"assets/art/slots/rosary-10-carrying-cross.webp",w:1500,h:1195,license:P,licenseUrl:PU,
  keyframes:{ann:[.5,.5,1.0],pater:[.5,.3,1.04],
   b:[[.47,.72,1.35],[.33,.91,1.3],[.11,.14,1.3],[.3,.06,1.25],[.38,.22,1.3],[.63,.1,1.3],[.72,.22,1.25],[.88,.1,1.25],[.75,.62,1.2],[.47,.7,1.15]],
   gloria:[.5,.5,1.02],fatima:[.45,.55,1.0]}},
 // sor5 · Hans Jordaens III, Crucifixion
 "STG-pray.rosary-11":{src:"assets/art/slots/rosary-11-crucifixion.webp",w:1500,h:1163,license:P,licenseUrl:PU,
  keyframes:{ann:[.5,.4,1.0],pater:[.5,.15,1.04],
   b:[[.49,.12,1.35],[.5,.04,1.3],[.21,.48,1.35],[.27,.48,1.35],[.47,.62,1.3],[.83,.22,1.3],[.1,.22,1.3],[.75,.38,1.3],[.63,.58,1.2],[.5,.3,1.12]],
   gloria:[.5,.35,1.02],fatima:[.45,.5,1.0],salve:[.2,.47,1.3]}},
 // glo2 · David Teniers, The Ascension (after Leandro Bassano) — small source: gentle zooms
 "STG-pray.rosary-13":{src:"assets/art/slots/rosary-13-ascension.webp",w:553,h:800,license:P,licenseUrl:PU,
  keyframes:{ann:[.5,.35,1.0],pater:[.55,.12,1.04],
   b:[[.57,.08,1.25],[.34,.14,1.2],[.66,.21,1.2],[.5,.46,1.25],[.17,.5,1.22],[.2,.4,1.18],[.3,.74,1.2],[.78,.61,1.22],[.93,.66,1.2],[.5,.3,1.1]],
   gloria:[.5,.35,1.02],fatima:[.5,.5,1.0]}},
 // glo3 · Mateo Cerezo, Pentecost — very small source (567 px): near-still framing
 "STG-pray.rosary-14":{src:"assets/art/slots/rosary-14-pentecost.webp",w:567,h:479,license:P,licenseUrl:PU,
  keyframes:{ann:[.5,.45,1.0],pater:[.5,.15,1.02],
   b:[[.51,.12,1.08],[.48,.4,1.1],[.72,.42,1.08],[.8,.45,1.08],[.24,.43,1.08],[.15,.6,1.05],[.35,.3,1.06],[.62,.32,1.06],[.88,.5,1.05],[.5,.4,1.02]],
   gloria:[.5,.35,1.0],fatima:[.5,.45,1.0]}},
 // glo4 · Charles de La Fosse, Assumption of Mary
 "STG-pray.rosary-15":{src:"assets/art/slots/rosary-15-assumption.webp",w:1017,h:1500,license:P,licenseUrl:PU,
  keyframes:{ann:[.5,.3,1.0],pater:[.5,.15,1.06],
   b:[[.48,.18,1.55],[.78,.17,1.45],[.18,.23,1.45],[.13,.08,1.45],[.88,.33,1.45],[.36,.55,1.4],[.55,.61,1.45],[.6,.72,1.4],[.82,.82,1.4],[.47,.4,1.15]],
   gloria:[.5,.3,1.03],fatima:[.48,.4,1.0],salve:[.48,.22,1.12]}},
 // glo5 · Diego Velázquez, The Coronation of the Virgin (Museo del Prado, c. 1641–1644; owner-approved v1.2 default)
 "STG-pray.rosary-16":{src:"assets/art/slots/rosary-16-coronation.webp",w:1127,h:1500,license:P,licenseUrl:PU,
  sourcePage:"https://commons.wikimedia.org/wiki/File:Diego_Vel%C3%A1zquez_-_Coronation_of_the_Virgin_-_Prado.jpg",
  keyframes:{ann:[.5,.42,1.0],pater:[.5,.2,1.08],
   b:[[.5,.18,1.5],[.28,.36,1.55],[.72,.35,1.55],[.5,.4,1.6],[.5,.54,1.6],[.46,.62,1.45],[.26,.78,1.35],[.74,.78,1.35],[.5,.38,1.3],[.5,.48,1.15]],
   gloria:[.5,.36,1.04],fatima:[.5,.5,1.0],salve:[.5,.52,1.25]}}
};
