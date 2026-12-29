// Deterministic French feast-title backfill for app/src/mass/propers/{index.json,pack-*.json}
// Sources: app/src/calendar/home-calendar.data.js + standard French 1962 liturgical equivalents.
import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const PROPERS_DIR = path.join(ROOT, "app/src/mass/propers");
const CAL_PATH = path.join(ROOT, "app/src/calendar/home-calendar.data.js");

const calSrc = fs.readFileSync(CAL_PATH, "utf8");
const calM = calSrc.match(/const D=(\{[\s\S]*?\});/);
if (!calM) throw new Error("Could not parse home-calendar.data.js");
const CAL = JSON.parse(calM[1]);
const DAYS = CAL.days || {};

const ORD_FR = {
  I: "Ier", II: "IIe", III: "IIIe", IV: "IVe", V: "Ve", VI: "VIe",
  "1st": "1er", "2nd": "2e", "3rd": "3e", "4th": "4e"
};
const FERIA_FR = {
  "Feria II": "Férie (lundi)",
  "Feria III": "Férie (mardi)",
  "Feria IV": "Férie (mercredi)",
  "Feria V": "Férie (jeudi)",
  "Feria VI": "Férie (vendredi)",
  "Sabbato": "Samedi"
};
const PHRASE_FR = [
  [/^Feria in the Octave of Christmas$/i, "Férie dans l’octave de Noël"],
  [/^Christ the King$/i, "Le Christ-Roi"],
  [/^All Saints$/i, "Toussaint"],
  [/^All Souls.*$/i, "Commémoration de tous les fidèles défunts"],
  [/^Mass I · Midnight$/i, "Messe I · Minuit"],
  [/^Mass II · Dawn$/i, "Messe II · Aurore"],
  [/^Mass III · Day$/i, "Messe III · Jour"],
  [/^Mass I$/i, "Messe I"],
  [/^Mass II$/i, "Messe II"],
  [/^Mass III$/i, "Messe III"],
  [/^Nativity of the Lord.*$/i, "Nativité du Seigneur"],
  [/^Christmas.*$/i, "Noël"],
  [/^Epiphany of the Lord$/i, "Épiphanie du Seigneur"],
  [/^Holy Family$/i, "La Sainte Famille"],
  [/^Ash Wednesday$/i, "Mercredi des Cendres"],
  [/^Palm Sunday$/i, "Dimanche des Rameaux"],
  [/^Easter Sunday$/i, "Dimanche de Pâques"],
  [/^Low Sunday$/i, "Dimanche de Quasimodo"],
  [/^Immaculate Conception$/i, "Immaculée Conception"],
  [/^Circumcision of the Lord$/i, "Circoncision du Seigneur"],
  [/^Most Holy Name of Jesus$/i, "Très Saint Nom de Jésus"],
  [/^Purification of the B\.?V\.?M\.?$/i, "Purification de la Bienheureuse Vierge Marie"],
  [/^Annunciation.*$/i, "Annonciation de la Bienheureuse Vierge Marie"],
  [/^Presentation of the Blessed Virgin Mary$/i, "Présentation de la Bienheureuse Vierge Marie"],
  [/^V Mass of the B\.?\s*V\.?\s*M\.?\s*[–-]\s*Salve,\s*Sancta Parens$/i, "Messe votive de la Ste Vierge · Salve, Sancta Parens"],
  [/^Dedication of the Archbasilica.*$/i, "Dédicace de l’archibasilique du Latran"],
  [/^Dedication of the Basilicas.*$/i, "Dédicace des basiliques Sts Pierre et Paul"],
  [/^Chair of St\.? Peter.*$/i, "Chaire de saint Pierre"],
  [/^Conversion of St\.? Paul$/i, "Conversion de saint Paul"],
  [/^Holy Innocents$/i, "Saints Innocents"],
  [/^Septuagesima Sunday$/i, "Dimanche de la Septuagésime"],
  [/^Sexagesima Sunday$/i, "Dimanche de la Sexagésime"],
  [/^Quinquagesima Sunday$/i, "Dimanche de la Quinquagésime"],
  [/^Passion Sunday$/i, "Dimanche de la Passion"],
  [/^Ember Wednesday (?:in|of) Advent$/i, "Mercredi des Quatre-Temps de l’Avent"],
  [/^Ember Friday (?:in|of) Advent$/i, "Vendredi des Quatre-Temps de l’Avent"],
  [/^Ember Saturday (?:in|of) Advent$/i, "Samedi des Quatre-Temps de l’Avent"],
  [/^Ember Wednesday (?:in|of) Lent$/i, "Mercredi des Quatre-Temps de Carême"],
  [/^Ember Friday (?:in|of) Lent$/i, "Vendredi des Quatre-Temps de Carême"],
  [/^Ember Saturday (?:in|of) Lent$/i, "Samedi des Quatre-Temps de Carême"],
  [/^Vigil of Christmas$/i, "Vigile de Noël"],
  [/^Vigil of the Epiphany$/i, "Vigile de l’Épiphanie"],
  [/^Sunday (?:within|in) the Octave of Christmas$/i, "Dimanche dans l’octave de Noël"],
  [/^II Mass of the B\.?\s*V\.?\s*M\.?\s*[–-]\s*Vultum Tuum$/i, "Messe de la Ste Vierge · Vultum tuum"],
  [/^XXIV Sunday after Pentecost$/i, "XXIVe dimanche après la Pentecôte"],
  [/^St\.\s*Stephen$/i, "Saint Étienne, protomartyr"],
  [/^St\.\s*John the Evangelist$/i, "Saint Jean, apôtre et évangéliste"],
  [/^St\.\s*Thomas of Canterbury$/i, "Saint Thomas Becket, évêque et martyr"],
  [/^St\.\s*Sylvester$/i, "Saint Sylvestre, pape"],
  [/^St\.\s*Joseph.*$/i, "Saint Joseph, époux de la B. V. Marie"],
  [/^St\.\s*Matthias$/i, "Saint Matthias, apôtre"],
  [/^St\.\s*Andrew$/i, "Saint André, apôtre"],
  [/^St\.\s*Thomas$/i, "Saint Thomas, apôtre"],
  [/^Sts?\.\s*Simon\s*&\s*Jude$/i, "Saints Simon et Jude, apôtres"],
  [/^St\.\s*Martin.*$/i, "Saint Martin de Tours, évêque"],
  [/^St\.\s*Cecilia$/i, "Sainte Cécile, vierge et martyre"],
  [/^St\.\s*Catherine of Alexandria$/i, "Sainte Catherine d’Alexandrie, vierge et martyre"],
  [/^St\.\s*Francis Xavier$/i, "Saint François-Xavier, confesseur"],
  [/^St\.\s*Nicholas$/i, "Saint Nicolas, évêque"],
  [/^St\.\s*Ambrose$/i, "Saint Ambroise, évêque et docteur"],
  [/^St\.\s*Lucy$/i, "Sainte Lucie, vierge et martyre"],
  [/^St\.\s*Thomas Aquinas$/i, "Saint Thomas d’Aquin, docteur"],
  [/^St\.\s*Benedict$/i, "Saint Benoît, abbé"],
  [/^St\.\s*Patrick$/i, "Saint Patrick, évêque"],
  [/^St\.\s*Gabriel.*$/i, "Saint Gabriel Archange"],
  [/^St\.\s*John Chrysostom$/i, "Saint Jean Chrysostome, docteur"],
  [/^St\.\s*Francis de Sales$/i, "Saint François de Sales, docteur"],
  [/^St\.\s*Agnes$/i, "Sainte Agnès, vierge et martyre"],
  [/^St\.\s*Agatha$/i, "Sainte Agathe, vierge et martyre"],
  [/^St\.\s*Scholastica$/i, "Sainte Scholastique, vierge"],
  [/^St\.\s*Polycarp$/i, "Saint Polycarpe, évêque et martyr"],
  [/^St\.\s*Ignatius of Antioch$/i, "Saint Ignace d’Antioche, évêque et martyr"],
  [/^St\.\s*Blaise$/i, "Saint Blaise, évêque et martyr"],
  [/^St\.\s*Hilary$/i, "Saint Hilaire, évêque et docteur"],
  [/^St\.\s*Anthony.*$/i, "Saint Antoine, abbé"],
  [/^St\.\s*Paul.*First Hermit$/i, "Saint Paul, premier ermite"],
  [/^St\.\s*Charles Borromeo$/i, "Saint Charles Borromée, évêque"],
  [/^St\.\s*Josaphat$/i, "Saint Josaphat, évêque et martyr"],
  [/^St\.\s*Albert the Great$/i, "Saint Albert le Grand, docteur"],
  [/^St\.\s*Elizabeth of Hungary$/i, "Sainte Élisabeth de Hongrie"],
  [/^St\.\s*John of the Cross$/i, "Saint Jean de la Croix, docteur"],
  [/^St\.\s*Martina$/i, "Sainte Martine, vierge et martyre"],
  [/^St\.\s*Raymond of Penafort$/i, "Saint Raymond de Peñafort"],
  [/^St\.\s*Peter Nolasco$/i, "Saint Pierre Nolasque"],
  [/^St\.\s*John Bosco$/i, "Saint Jean Bosco, confesseur"],
  [/^St\.\s*Cyril of Alexandria$/i, "Saint Cyrille d’Alexandrie, docteur"],
  [/^St\.\s*Peter Damian$/i, "Saint Pierre Damien, docteur"],
  [/^St\.\s*John of God$/i, "Saint Jean de Dieu"],
  [/^St\.\s*Frances of Rome$/i, "Sainte Françoise Romaine"],
  [/^Forty Holy Martyrs$/i, "Les Quarante Martyrs de Sébaste"],
  [/^St\.\s*Gregory.*Great$/i, "Saint Grégoire le Grand, pape et docteur"],
  [/^St\.\s*John of Capistrano$/i, "Saint Jean de Capistran"],
  [/^St\.\s*Cyril of Jerusalem$/i, "Saint Cyrille de Jérusalem, docteur"],
  [/^St\.\s*Francis of Paola$/i, "Saint François de Paule"],
  [/^St\.\s*Isidore$/i, "Saint Isidore, évêque et docteur"],
  [/^St\.\s*Vincent Ferrer$/i, "Saint Vincent Ferrier"],
  [/^Our Lady of Lourdes$/i, "Notre-Dame de Lourdes"],
  [/^Apparition of the Immaculate Virgin Mary$/i, "Apparition de la B. V. Marie à Lourdes"],
  [/^Gaudete Sunday.*$/i, "IIIe dimanche de l’Avent (Gaudete)"],
  [/^Laetare Sunday.*$/i, "IVe dimanche de Carême (Lætare)"]
];

function translateEnToFr(name, date) {
  const s = String(name || "").trim();
  if (!s) return "";
  // 1. Exact calendar French match (skipping generic "Férie" when English has a richer name)
  const calFr = DAYS[date]?.fr;
  if (calFr && calFr !== "Férie" && calFr !== s && !/^(?:Feria|Mass\s)/i.test(s)) {
    return calFr;
  }
  // 2. Direct phrase map
  for (const [re, rep] of PHRASE_FR) {
    if (re.test(s)) return s.replace(re, rep);
  }
  // 3. Patterned Sundays & Ferias
  let m;
  if ((m = s.match(/^(I|II|III|IV|V|VI)\s+Sunday\s+(of|after)\s+(Advent|Lent|Epiphany|Pentecost)$/i))) {
    const sea = { advent: "de l’Avent", lent: "de Carême", epiphany: "après l’Épiphanie", pentecost: "après la Pentecôte" }[m[3].toLowerCase()];
    return `${ORD_FR[m[1].toUpperCase()] || m[1]} dimanche ${sea}`;
  }
  if ((m = s.match(/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)\s+after\s+Ash Wednesday$/i))) {
    const dow = { monday: "Lundi", tuesday: "Mardi", wednesday: "Mercredi", thursday: "Jeudi", friday: "Vendredi", saturday: "Samedi" }[m[1].toLowerCase()];
    return `${dow} après les Cendres`;
  }
  if ((m = s.match(/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)\s+of\s+(?:the\s+)?(I|II|III|IV|V|VI|1st|2nd|3rd|4th)\s+Week\s+of\s+(Advent|Lent|Passiontide|Easter)$/i))) {
    const dow = { monday: "Lundi", tuesday: "Mardi", wednesday: "Mercredi", thursday: "Jeudi", friday: "Vendredi", saturday: "Samedi" }[m[1].toLowerCase()];
    const sea = { advent: "de l’Avent", lent: "de Carême", passiontide: "de la Passion", easter: "de Pâques" }[m[3].toLowerCase()];
    return `${dow} de la ${ORD_FR[m[2]] || m[2]} semaine ${sea}`;
  }
  if ((m = s.match(/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)\s+in\s+Holy Week$/i))) {
    const dow = { monday: "Lundi", tuesday: "Mardi", wednesday: "Mercredi", thursday: "Jeudi", friday: "Vendredi", saturday: "Samedi" }[m[1].toLowerCase()];
    return `${dow} saint`;
  }
  if ((m = s.match(/^Easter\s+(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)$/i))) {
    const dow = { monday: "Lundi", tuesday: "Mardi", wednesday: "Mercredi", thursday: "Jeudi", friday: "Vendredi", saturday: "Samedi" }[m[1].toLowerCase()];
    return `${dow} de Pâques`;
  }
  if ((m = s.match(/^(Feria\s+(?:II|III|IV|V|VI)|Sabbato)\s+after\s+(I|II|III|IV|V|VI|[IVX]+)\s+Sunday\s+(after|of)\s+(Pentecost|Epiphany|Advent|Lent)$/i))) {
    const day = FERIA_FR[m[1]] || m[1];
    const sea = { pentecost: "après la Pentecôte", epiphany: "après l’Épiphanie", advent: "de l’Avent", lent: "de Carême" }[m[4].toLowerCase()];
    return `${day} · ${ORD_FR[m[2]] || m[2]} dim. ${sea}`;
  }
  if ((m = s.match(/^Feria\s+(.+)$/i)) && calFr && calFr !== "Férie") return calFr;
  if (s === "Feria") return DAYS[date]?.t ? translateEnToFr(DAYS[date].t, date) : "Férie";
  if ((m = s.match(/^St\.\s*(.+)$/i))) return `Saint ${m[1]}`;
  if ((m = s.match(/^Sts\.\s*(.+)$/i))) return `Saints ${m[1].replace(/\s*&\s*/g, " et ")}`;
  return calFr || s;
}

const idxPath = path.join(PROPERS_DIR, "index.json");
const idx = JSON.parse(fs.readFileSync(idxPath, "utf8"));
let idxUpdated = 0;
let packUpdated = 0;
let remaining = [];

const packCache = new Map();
const getPack = m => {
  const p = path.join(PROPERS_DIR, `pack-${m}.json`);
  if (!packCache.has(m)) packCache.set(m, { p, data: JSON.parse(fs.readFileSync(p, "utf8")) });
  return packCache.get(m);
};

for (const d of idx.dates || []) {
  const fr = translateEnToFr(d.name, d.date);
  if (fr && fr !== d.name) { d.nameFr = fr; idxUpdated++; }
  for (const f of d.files || []) {
    if (f.label) {
      const lfr = translateEnToFr(f.label, d.date);
      if (lfr && lfr !== f.label) f.labelFr = lfr;
    }
    const pk = getPack(f.file.slice(0, 7));
    const rec = pk.data.files[f.file];
    if (!rec) continue;
    const rfr = translateEnToFr(rec.name, d.date);
    if (rfr && rfr !== rec.name) {
      rec.nameFr = rfr;
      packUpdated++;
    } else if (rec.nameFr === rec.name) {
      remaining.push(`${d.date}: ${rec.name}`);
    }
  }
}

fs.writeFileSync(idxPath, JSON.stringify(idx));
for (const { p, data } of packCache.values()) {
  fs.writeFileSync(p, JSON.stringify(data));
}
console.log({ idxUpdated, packUpdated, remainingCount: remaining.length, remaining: remaining.slice(0, 20) });
