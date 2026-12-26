// V188 (bible §38.7) — working clothes of the colony, the station and the companies, for the wardrobe and the archives.
// No image is generated: each piece is one of the separated wardrobe pieces, dyed, under an id of its own, so that a
// saved selection stays readable. The body rigs only know the original piece (`playerRigSlotsV188`), hence the same cut,
// joints and length; colour is applied when the piece is drawn (player-outfit-dyes-v188.js).
// Data only. Cuts and colours are adaptations of the project [PROPOSÉ]; none is presented as a costume of the works.

const F = Object.freeze;
const SLOT_NAMES = F({ helmet: ['Coiffe', 'Headgear'], torso: ['Haut', 'Top'], arms: ['Manches', 'Sleeves'], legs: ['Pantalon', 'Trousers'], back: ['Dos', 'Back'] });
// pieces: slot → [original piece, cloth colour, boots colour (legs)]; a slot written as a string is worn as it is.
const SOURCES = [
  ['port-rain', 'Ciré de Port-Méridien', 'Port-Méridien oilskin', 'Ciré à capuche, pantalon de quai et bottes ; tenue des colons sous la pluie de Cocyte.', 'Hooded oilskin, dock trousers and boots; what the colonists wear in Cocyte’s rain.',
    { torso: ['torso-fury-ripley-v180', '#8f7a35'], arms: ['arms-andy-coveralls-v181', '#8f7a35'], legs: ['legs-bishop-utility-v165', '#39424a', '#23211f'] }],
  ['station-technician', 'Technique d’Asphodèle', 'Asphodel technician', 'Combinaison de maintenance bleu-vert et sacoche d’outils, pour les équipes de la station.', 'Blue-green maintenance coveralls and tool pouch, for the station crews.',
    { torso: ['torso-andy-coveralls-v181', '#3f6a6c'], arms: ['arms-andy-coveralls-v181', '#3f6a6c'], legs: ['legs-andy-coveralls-v181', '#345659', '#2a2b2c'], back: 'back-andy-pouch-v181' }],
  ['medical-isolation', 'Isolement médical', 'Medical isolation', 'Combinaison étanche blanche à visière, portée au chevet des patients isolés. Aucun effet protecteur.', 'White sealed suit with visor, worn beside isolated patients. No protective effect.',
    { helmet: ['helmet-romulus-hazmat-v185', '#aab2ae'], torso: ['torso-romulus-hazmat-v185', '#aab2ae'], arms: ['arms-romulus-hazmat-v185', '#aab2ae'], legs: ['legs-romulus-hazmat-v185', '#aab2ae', '#5b6163'] }],
  ['refinery', 'Combinaison de raffinerie', 'Refinery coveralls', 'Salopette rouille, manches épaisses et genouillères, pour les postes chauds.', 'Rust bib overalls, heavy sleeves and knee pads, for the hot stations.',
    { torso: ['torso-fireteam-seegson-maintenance-v165', '#7c4428'], arms: ['arms-amanda-working-v165', '#7c4428'], legs: ['legs-amanda-working-v165', '#4b3a31', '#211c19'] }],
  ['hadley-colonist', 'Colon d’Hadley’s Hope', 'Hadley’s Hope colonist', 'Veste matelassée brune, pantalon de travail et bottes ; adaptation originale, pas un costume du film.', 'Brown quilted jacket, work trousers and boots; an original adaptation, not a costume from the film.',
    { torso: ['torso-rain-jacket-v165', '#6e5a42'], arms: ['arms-rain-jacket-v165', '#6e5a42'], legs: ['legs-bishop-utility-v165', '#4c4a42', '#2b2420'] }],
  ['wy-expedition', 'Expédition Weyland-Yutani', 'Weyland-Yutani expedition', 'Tenue d’expédition anthracite à harnais, sans casque ni paquetage.', 'Charcoal expedition suit with harness, without helmet or pack.',
    { torso: ['torso-covenant-expedition-v183', '#3a4148'], arms: ['arms-covenant-expedition-v183', '#3a4148'], legs: ['legs-covenant-expedition-v183', '#30363c'] }],
  ['crucible-salvager', 'Récupérateur du Crucible', 'Crucible salvager', 'Cuir usé, pantalon renforcé aux genoux et sac de terrain, pour les découpeurs d’épaves.', 'Worn leather, trousers with reinforced knees and a field pack, for the wreck cutters.',
    { torso: ['torso-navarro-jacket-v181', '#5a4a3a'], arms: ['arms-navarro-jacket-v181', '#5a4a3a'], legs: ['legs-sevastopol-security-v165', '#4a4638', '#26211d'], back: 'back-field-pack-v126' }],
  ['medical-tunic', 'Tenue de soins', 'Medical tunic', 'Chemise de soins claire à col et pantalon vert d’eau ; le personnel médical, hors isolement.', 'Pale collared care shirt and sea-green trousers; medical staff, outside isolation.',
    { torso: ['torso-bishop-utility-v165', '#b4bcb6'], arms: ['arms-bishop-utility-v165', '#b4bcb6'], legs: ['legs-bishop-utility-v165', '#6f8f86', '#4a4e4e'] }],
  ['company-office', 'Tenue de bureau', 'Office wear', 'Chemise grise boutonnée et pantalon sombre ; administrateurs, juristes et cadres de la Compagnie.', 'Buttoned grey shirt and dark trousers; administrators, lawyers and Company executives.',
    { torso: ['torso-bishop-utility-v165', '#6b6f78'], arms: ['arms-bishop-utility-v165', '#6b6f78'], legs: ['legs-bishop-utility-v165', '#2c2e35', '#1c1a1a'] }],
  ['extreme-cold', 'Grand froid', 'Extreme cold', 'Veste matelassée blanc cassé, pantalon doublé et bottes, pour les glaces de Hiéron. Aucun effet protecteur.', 'Off-white quilted jacket, lined trousers and boots, for the ice of Hiéron. No protective effect.',
    { torso: ['torso-rain-jacket-v165', '#b9bfc0'], arms: ['arms-rain-jacket-v165', '#b9bfc0'], legs: ['legs-andy-coveralls-v181', '#8f989b', '#3a3f42'], back: 'back-field-pack-v126' }]
];
const items = [], presets = [], variants = {}, pairs = [];
for (const [slug, name, nameEn, description, descriptionEn, pieces] of SOURCES) {
  const slots = { helmet: null, mask: null, torso: null, arms: null, legs: null, back: null };
  for (const [slot, piece] of Object.entries(pieces)) {
    if (typeof piece === 'string') { slots[slot] = piece; continue; }
    const id = `${slot}-${slug}-v188`, [base, cloth, boots = null] = piece, label = `${SLOT_NAMES[slot][0]} · ${name}`;
    slots[slot] = id; variants[id] = F({ base, cloth, boots });
    items.push(F({ id, slot, name: label, label, description, cosmeticOnly: true, provenance: 'project-adaptation', rigType: 'echo9', collection: 'work-outfits-v188', exact: false }));
    pairs.push([label, `${SLOT_NAMES[slot][1]} · ${nameEn}`]);
  }
  presets.push(F({ id: `outfit-${slug}-v188`, name, label: name, description, collection: 'work-outfits-v188', cosmeticOnly: true, provenance: 'project-adaptation', exact: false, slots: F(slots) }));
  pairs.push([name, nameEn], [description, descriptionEn]);
}
export const WORK_OUTFIT_ITEMS_V188 = F(items), WORK_OUTFIT_PRESETS_V188 = F(presets), WORK_OUTFIT_VARIANTS_V188 = F(variants), WORK_OUTFIT_PAIRS_V188 = F(pairs);

const bySlug = new Map(presets.map(preset => [preset.id, preset]));
export const workOutfitV188 = id => bySlug.get(id) || null;
/** The six slots as the rigs know them: a dyed piece is its original. Same object when nothing is dyed. */
export function playerRigSlotsV188(slots) {
  if (!slots || !Object.values(slots).some(id => Object.hasOwn(variants, id || ''))) return slots;
  return Object.fromEntries(Object.entries(slots).map(([slot, id]) => [slot, variants[id]?.base || id]));
}
