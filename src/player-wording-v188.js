// V188 — owner decision: no production note on a player's screen. The catalogues (creatures, clothes, weapons, special
// chapters) keep how each picture was made, for the project; the player reads the thing itself. One pure function, called
// where every text already passes to be translated (i18n-auto-v185.js), so the data and their receipts do not move.
const QUICK = /adaptation|canon|certif|atlas|pose fixe|(?:fixed|static) pose|Lot AlienT|Pack \d|(?:Références? utilisateur|User reference)|à produire|to be produced|prototype\.|prototype visuals|PNG|sprite|(?:source-setting|project)-|authored-|RUNTIME|non déform|undistorted|PLAQUE EXACTE|EXACT PLATE|fournie?\)/iu;
const NOTE = [
  // "Xeno-Brute — Lot AlienTentalus — adaptation de jeu non canonique · coût 5" → "Xeno-Brute · coût 5"
  /\s*[—·-]\s*(?:Lot AlienTentalus|AlienTentalus (?:batch|lot|set))(?:\s*[—·,]\s*[^—·]*?(?:canoni|canon)[^—·]*)?(?=\s*·|\s*$)/giu,
  /\s*[—·]\s*Pack \d+(?:\s*[—·]\s*[^—·]*)?(?=\s*·|\s*$)/giu,
  /\s*[—·]\s*(?:atlas animé existant|existing animated atlas|pose fixe(?: native)?|(?:fixed|static|native fixed) pose|aperçu non déformé|undistorted preview|animations manquantes|animations missing|adaptation(?: (?:partielle|observationnelle|visuelle utilisateur|de synthétique|Enforcer))?|(?:partial|observational|synthetic|enforcer|user visual) adaptation|design utilisateur[^—·]*|user design[^—·]*|variante fournie|supplied variant|référence utilisateur|user reference)(?=\s*[·—]|\s*$)/giu
];
const TIDY = [
  [/^RUNTIME$/u, 'VERSION'], [/ DU RUNTIME (?=v)/u, ' '], [/ RUNTIME (?=v[\d.]+$)/u, ' '], // the release stamp needs these words in the page source
  [/\s·\sadaptation(?: de| of)?\s(?=[\p{Lu}]|latex)/gu, ' · '], // clothes: "Compression Nostromo · adaptation Dallas" → "· Dallas"
  [/\s*[;,]\s*(?:adaptation (?:du|of the) (?:kit [^.;]*|[^.;]* kit)|adaptation originale, pas un costume du film|adaptation de l’ensemble [^.;]*|adaptation of the [^.;]*(?:suit|set|outfit)[^.;]*|(?:an )?original adaptation, not a (?:film )?costume[^.;]*|ne certifie aucune grenade canonique|certifies no canonical grenade|statistiques adaptées au jeu, canon non certifié|stats adapted for the game, not canon-certified)(?=[.;]|$)/giu, ''],
  [/\s*\((?:nom fourni|supplied name|name supplied)\)/giu, ''],
  [/^Dotation des références utilisateur$/u, 'Équipement spécial'], [/^User reference kit$/u, 'Special equipment'], [/ et armes tenues en pose fixe(?=[,.])/gu, ' et armes tenues'], [/ and weapons held in a fixed pose(?=[,.])/gu, ' and weapons held'],
  [/^(?:Référence utilisateur|User reference) \d+(?: — (.))?/u, (all, first) => first ? first.toUpperCase() : 'Spécimen'],
  [/\s—\s(?:référence|reference) \d+(?=\s|·|$)/giu, ''], [/\bCrudible\b/gu, 'Crucible'], [/\bIngineer\b/gu, 'Engineer'], [/\bSpaceJoc?key\b/gu, 'Space Jockey'], [/Xeno-CasteToDefine-?/gu, 'Xeno sans caste connue'], // slips of the file names
  [/\b([Bb]ip|[Qq]uadrup)ede\b/gu, '$1ède'], [/\bcrete\b/gu, 'crête'], [/\brelevee\b/gu, 'relevée'], [/\bajouree\b/gu, 'ajourée'], [/\bdome\b(?= (?:verdoyant|noir))/gu, 'dôme'], [/\bvesicules\b/gu, 'vésicules'], [/\b([Hh])umanoide\b/gu, '$1umanoïde'],
  [/ · (?:PLAQUE EXACTE REQUISE|EXACT PLATE REQUIRED)$/u, ''], [/Tantalus Original Adaptations/gu, 'Tantalus'],
  [/ · ([\p{Lu}][\p{L}\d .’'-]*|latex) adaptation$/u, ' · $1'], [/(?<=[^\s·])· /gu, ' · '], [/Comportement spécialisé, adaptation 2D/gu, 'Comportement spécialisé'], [/Specialized behavior, 2D adaptation/gu, 'Specialized behavior'],
  [/, sans animation dédiée(?=\.)|, no dedicated animation(?=\.)/gu, '']
];
/** A whole sentence that only speaks of the making. */
const MAKING = /Visuels originaux de prototype|Original prototype visuals|reste(?:nt)? à produire|still to be produced|certification canonique|canonical (?:1:1 )?certification|canon non certifié|canon not certified|mesures canoniques|canonical measurements|adaptation de gameplay|gameplay adaptation|(?:PNG|sprite|atlas) (?:natif|native|existant)|native PNG/iu;
const RAW = /^(?:source-setting-adaptation|project-(?:adaptation|simulation|continuity)|authored-[\w-]+)$/u;
const cache = new Map();
/** The same text without production notes; anything else comes back as it is. */
export function playerWordingV188(text) {
  if (typeof text !== 'string' || text.length < 7 || !QUICK.test(text)) return text;
  const known = cache.get(text); if (known !== undefined) return known;
  let out = text; if (RAW.test(out.trim())) out = out.replace(/\S+/u, 'Tantalus');
  if (MAKING.test(out)) { const kept = out.split(/(?<=[.!?…])\s+/u).filter(sentence => !MAKING.test(sentence)); out = kept.join(' '); if (!out) { cache.set(text, ''); return ''; } }
  for (const pattern of NOTE) { let before; do { before = out; out = out.replace(pattern, ''); } while (out !== before); }
  for (const [pattern, by] of TIDY) out = out.replace(pattern, by);
  if (!out.trim()) out = text;
  if (cache.size > 3000) cache.clear(); cache.set(text, out); return out;
}
