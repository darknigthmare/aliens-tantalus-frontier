import { WEAPONS_ADDITIONS_V116 } from './weapon-native-visuals-v116.js';
import { ADMITTED_WEAPON_ADDITIONS_V121 } from './weapon-release-v121.js';
import { ADMITTED_WEAPON_ADDITIONS_V122 } from './weapon-release-v122.js';
import { WEAPON_CATALOG_ADDITIONS_V188 } from './weapon-catalog-additions-v188.js';
import { VEHICLE_CATALOG_ADDITIONS_V121 } from './vehicle-catalog-additions-v121.js';
import { VEHICLE_CATALOG_ADDITIONS_V122 } from './vehicle-catalog-additions-v122.js';
import { VEHICLE_NATIVE_POSES_V122 } from './vehicle-native-visuals-v122.js';
import { isEquipmentAdmittedV122 } from './equipment-release-v122.js';
import { REVIEWED_EQUIPMENT_V121 } from './equipment-release-v121.js';
import { resolveEnemyBehaviorV119 } from './enemy-behavior-registry-v119.js';
import { CRAWLER_CATALOG_ENTRY_V188 } from './crawler-caste-v188.js';

export const RELEASE = Object.freeze({
  name: 'ALIENS: TANTALUS FRONTIER',
  version: '50.0.0',
  subtitle: 'Metroidvania Level & Normalized OpenAI Sprite Runtime',
  year: 2204,
  sourceVersion: '46.0.0'
});

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const slug = (value) => value
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/(^-|-$)/g, '');

const hash = (input) => {
  let value = 2166136261;
  for (const char of input) {
    value ^= char.charCodeAt(0);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
};

const pick = (list, index, salt = 0) => list[(index * 7 + salt * 11) % list.length];
const tier = (index) => 1 + (index % 5);
const rarity = (index) => ['common', 'uncommon', 'rare', 'prototype', 'unique'][index % 5];

export const FACTIONS = Object.freeze([
  { id: 'uscm', name: 'United States Colonial Marine Corps', stance: 'allied', color: '#8fb88c' },
  { id: 'weyland-yutani', name: 'Weyland-Yutani', stance: 'volatile', color: '#d6bd72' },
  { id: 'seegson', name: 'Seegson', stance: 'neutral', color: '#d67e55' },
  { id: 'upp', name: 'Union of Progressive Peoples', stance: 'rival', color: '#bb6666' },
  { id: 'colonists', name: 'Frontier Colonies', stance: 'allied', color: '#77b9c5' },
  { id: 'cult', name: 'Children of the Perfected Host', stance: 'hostile', color: '#ab74bd' },
  { id: 'hyperdyne', name: 'Hyperdyne Systems', stance: 'volatile', color: '#75a9cf' },
  { id: 'atarax', name: 'ATARAX Directorate', stance: 'hostile', color: '#cf6d7e' },
  { id: 'crucible', name: 'Crucible Salvage Compact', stance: 'volatile', color: '#c99c64' },
  { id: 'red-hive', name: 'Red Hive', stance: 'hostile', color: '#ca4c42' },
  { id: 'k-series', name: 'K-Series Brood', stance: 'hostile', color: '#d7c94e' },
  { id: 'echo-9', name: 'Echo-9', stance: 'player', color: '#82d8a0' }
]);

const worldSeeds = [
  ['Acheron / LV-426', 'Zeta II Reticuli', 'Hadley’s Hope, processeur atmosphérique et Derelict', 'screen-canon'],
  ['LV-223', 'Zeta II Reticuli', 'temples des Ingénieurs et biologie Pathogen', 'screen-canon'],
  ['Fiorina 161', 'Neroidia', 'fonderie carcérale et tunnels', 'screen-canon'],
  ['Sevastopol', 'KG-348', 'station commerciale en désintégration', 'licensed-continuity'],
  ['Cocyte', 'Tantalus Reach', 'Port-Méridien, relais QZ, complexe C-12 et galeries du dépôt', 'project-canon', 'Lethe'],
  // V188 [PROPOSÉ]: the description stopped at "installations Pala"; completed
  // from CAMPAGNE_PRINCIPALE §22.10 (surface site contested by W-Y and Hyperdyne).
  ['LV-895', 'Outer Veil', 'colonies, ruines et installations disputées par Weyland-Yutani et Hyperdyne', 'licensed-continuity'],
  ['Katanga', 'Frontier Line', 'raffinerie orbitale infestée', 'licensed-continuity'],
  ['Station Orphée', 'Tantalus Reach', 'station de recherche et réseau de défense', 'project-canon', 'Pioneer Station'],
  ['Purdan', 'Far Spinward', 'monde colonial et ruines xénobiologiques', 'licensed-continuity'],
  ['Ceto', 'Frontier Line', 'océan, archipels et cité minière', 'licensed-continuity'],
  ['Hiémale', 'Tantalus Reach', 'colonie minière sous glace', 'project-canon', 'Freya’s Prospect'],
  ['Jackson’s Star', 'Outer Systems', 'colonie industrielle pluvieuse', 'screen-canon'],
  ['Renaissance Station', 'Jackson System', 'laboratoires Renaissance et anneaux techniques', 'screen-canon'],
  ['USM Auriga', 'Deep Space', 'vaisseau-laboratoire militaire', 'screen-canon'],
  ['USCSS Nostromo', 'Zeta route', 'remorqueur, raffinerie et ponts techniques', 'screen-canon'],
  ['Sulaco Drift', 'Acheron orbit', 'épave militaire et baies de largage', 'screen-canon'],
  ['Gateway Station', 'Sol', 'quais civils et commandement colonial', 'screen-canon'],
  ['New Galveston', 'Frontier Line', 'ville-colonie et infrastructures profondes', 'licensed-continuity'],
  ['New Albion', 'Frontier Line', 'méga-colonie et réseau de métro', 'licensed-continuity'],
  ['LV-1201', 'Outer Rim', 'temples, jungle et laboratoires corporatifs', 'licensed-continuity'],
  ['BG-386', 'Outer Rim', 'Freya’s Prospect, raffinerie, pyramides et jungle', 'licensed-continuity'],
  ['Capua VII', 'Far Spinward', 'monde agricole et marais', 'licensed-continuity'],
  ['Ryushi', 'Chigusa', 'ranchs, désert et ruines', 'licensed-continuity'],
  ['Korari', 'Outer Veil', 'forêt hostile et laboratoires abandonnés', 'licensed-continuity'],
  ['LV-742', 'Outer Veil', 'station de terraformation assiégée', 'licensed-continuity'],
  ['MIRE-9', 'Tantalus Reach', 'monde-labyrinthe de la campagne fondatrice', 'project-canon'],
  ['Echo Basin', 'Tantalus Reach', 'canyons, relais et ruches souterraines', 'project-canon'],
  ['Palimpste', 'Far Spinward', 'archives MIRE et anomalies temporelles', 'project-canon'],
  ['Pallas Rift', 'Tantalus Reach', 'fracture minière et laboratoires Pathogen', 'project-canon'],
  ['Sable Meridian', 'Tantalus Reach', 'badlands et caravanes Crucible', 'project-canon'],
  ['Nacre-7', 'Tantalus Reach', 'océan noir et ruches récifales', 'project-canon'],
  ['Khepri Forge', 'Tantalus Reach', 'fonderies militaires et broods blindés', 'project-canon']
];

const worldSuffixes = ['Prime', 'Reach', 'Basin', 'Drift', 'Station', 'Colony', 'Depths', 'Frontier'];
// Owner-validated corrections (2026-11-05) for franchise worlds whose generated
// biome/atmosphere contradicted the source work. Unconfirmed atmospheres keep
// their generated value; identifiers and gameplay hashes are untouched.
const WORLD_ENVIRONMENT_CORRECTIONS = Object.freeze({
  'world-01-acheron-lv-426': { biomes: ['industrial', 'ruins'], atmosphere: 'storm' },
  'world-02-lv-223': { biomes: ['jungle', 'ruins'], atmosphere: 'toxic' },
  'world-03-fiorina-161': { biomes: ['foundry', 'caverns'] },
  'world-04-sevastopol': { biomes: ['orbital', 'ruins'], atmosphere: 'vacuum' },
  'world-06-lv-895': { biomes: ['jungle', 'ruins'] },
  'world-07-katanga': { biomes: ['orbital', 'ruins'], atmosphere: 'vacuum' },
  'world-09-purdan': { biomes: ['colony', 'ruins'] },
  'world-12-jackson-s-star': { biomes: ['colony', 'mines'], atmosphere: 'storm' },
  'world-13-renaissance-station': { biomes: ['orbital', 'laboratory'], atmosphere: 'vacuum' },
  'world-14-usm-auriga': { biomes: ['shipyard', 'laboratory'], atmosphere: 'vacuum' },
  'world-15-uscss-nostromo': { biomes: ['orbital', 'reactor'], atmosphere: 'vacuum' },
  'world-16-sulaco-drift': { biomes: ['orbital', 'shipyard'], atmosphere: 'vacuum' },
  'world-17-gateway-station': { biomes: ['orbital', 'habitation'], atmosphere: 'breathable' },
  'world-20-lv-1201': { biomes: ['jungle', 'ruins'] },
  'world-21-bg-386': { biomes: ['jungle', 'mines'] },
  'world-23-ryushi': { biomes: ['badlands', 'habitation'] },
  'world-25-lv-742': { biomes: ['industrial', 'hive'] }
});
// The 64 generated worlds. The catalogue generators below (lore pairs, level seeds, encounters) keep
// indexing this list, so adding a world to WORLDS never moves an existing id, pairing or seed.
const GENERATED_WORLDS = Object.freeze(Array.from({ length: 64 }, (_, index) => {
  const seed = worldSeeds[index % worldSeeds.length];
  const secondPass = index >= worldSeeds.length;
  const suffix = worldSuffixes[index % worldSuffixes.length];
  const name = secondPass ? `${seed[0]} — ${suffix}` : seed[0];
  // Renamed seeds keep their legacy name for the identifier and gameplay hashes,
  // so saves, references and generated danger/infestation values stay stable.
  const legacy = seed[4] || seed[0];
  const legacyName = secondPass ? `${legacy} — ${suffix}` : legacy;
  const danger = 1 + ((hash(legacyName) >>> 3) % 10);
  const id = `world-${String(index + 1).padStart(2, '0')}-${slug(legacyName)}`;
  const correction = WORLD_ENVIRONMENT_CORRECTIONS[id] || {};
  const biomes = correction.biomes ? [...correction.biomes] : [
    pick(['industrial', 'colony', 'orbital', 'badlands', 'oceanic', 'jungle', 'cryogenic', 'foundry'], index),
    pick(['hive', 'laboratory', 'mines', 'ruins', 'reactor', 'habitation', 'caverns', 'shipyard'], index, 2)
  ];
  return {
    id,
    name,
    sector: seed[1],
    description: seed[2],
    provenance: secondPass ? 'frontier-adaptation' : seed[3],
    danger,
    biomes,
    atmosphere: correction.atmosphere || pick(['breathable', 'toxic', 'thin', 'corrosive', 'vacuum', 'storm'], index),
    infestation: clamp((hash(`${legacyName}:infestation`) % 101), 0, 100),
    stability: clamp(100 - danger * 7 + (index % 13), 5, 95),
    faction: FACTIONS[index % (FACTIONS.length - 1)].id,
    kit: `kit-${String((index % 27) + 1).padStart(2, '0')}`
  };
}));
// V188 spec 011 (owner decision of 2026-11-23, bible §14.6): TR-0, the Hive World, is a 65th world,
// original to the project (`project-canon`). Authored, not generated: no hash, no second pass.
// `hiddenUntilV188`: absent from the galaxy map and never opened by the generic route unlocks; only
// « La Saison des Reines » reveals it, when its Arc 3 opens (side-campaign-queens-v188.js).
// Danger, infestation, stability and biomes are [PROPOSÉ] (a biosphere wholly colonised by the Red Hive).
export const TR0_WORLD_V188 = Object.freeze({
  id: 'world-65-tr-0', name: 'TR-0', sector: 'Tantalus Reach',
  description: 'ruche-monde absente des cartes civiles : surface vivante, organes, Base Ombelle sous la résine',
  provenance: 'project-canon', danger: 10, biomes: Object.freeze(['badlands', 'hive']), atmosphere: 'toxic',
  infestation: 100, stability: 5, faction: 'red-hive', kit: 'kit-11', hiddenUntilV188: 'queens-arc3'
});
export const WORLDS = Object.freeze([...GENERATED_WORLDS, TR0_WORLD_V188]);

const sourceContinuities = [
  'Alien 1979', 'Aliens 1986', 'Alien 3', 'Alien Resurrection', 'Prometheus', 'Alien Covenant',
  'Alien Romulus', 'Alien Earth', 'Alien Isolation', 'Aliens Colonial Marines', 'Aliens Dark Descent',
  'Aliens Fireteam Elite', 'Aliens Rogue Incursion', 'AVP 2000', 'AVP 2010', 'AVP Jaguar',
  'AVP Arcade', 'Aliens Armageddon', 'Alien Infestation', 'Alien RPG', 'Dark Horse', 'Fire and Stone',
  'Kenner', 'NECA', 'Alien Crucible', 'William Gibson Alien III', 'Official Shorts', 'Alien 5 archives'
];
const missionObjectives = [
  'rescue survivors', 'restore atmospheric processing', 'seal the hive', 'recover black-box data',
  'escort a colony convoy', 'purge a reactor nest', 'board a drifting vessel', 'hold the extraction zone',
  'track an apex specimen', 'recover a synthetic', 'capture a live organism', 'destroy a neuro-link relay',
  'defend the colony', 'navigate the vent network', 'secure the power loader', 'escape the quarantine'
];

const lorePairs = Array.from({ length: 206 }, (_, index) => {
  const source = sourceContinuities[index % sourceContinuities.length];
  const world = GENERATED_WORLDS[index % GENERATED_WORLDS.length];
  const objective = missionObjectives[index % missionObjectives.length];
  const pairId = `pair-${String(index + 1).padStart(3, '0')}`;
  return [
    {
      id: `${pairId}-mire`, pairId, mode: 'MIRE',
      name: `${source} — Reconstitution ${String(index + 1).padStart(3, '0')}`,
      source, worldId: world.id, objective,
      year: null, canon: 'archive-reconstruction', routes: 5,
      summary: `Reconstitution isolée de ${source}, sans réécrire la chronologie Frontière.`
    },
    {
      id: `${pairId}-frontier`, pairId, mode: 'FRONTIER',
      name: `${world.name} — Écho ${String(index + 1).padStart(3, '0')}`,
      source, worldId: world.id, objective,
      year: RELEASE.year, canon: 'project-continuity', routes: 5,
      summary: `Conséquence contemporaine en 2204 : descendant, clone, trace ou programme corporatif lié à ${source}.`
    }
  ];
}).flat();

const signatureCampaigns = Array.from({ length: 24 }, (_, index) => {
  const world = GENERATED_WORLDS[(index * 5 + 3) % GENERATED_WORLDS.length];
  return {
    id: `signature-${String(index + 1).padStart(2, '0')}`,
    pairId: null,
    mode: index < 8 ? 'FRONTIER' : index < 16 ? 'SURVIVAL' : 'CRUCIBLE',
    name: `${pick(['Tantalus', 'Echo-9', 'Apex', 'Crucible', 'Neuro-Xeno', 'Red Hive'], index)}: ${world.name}`,
    source: 'Tantalus Frontier', worldId: world.id,
    objective: missionObjectives[(index + 7) % missionObjectives.length],
    year: RELEASE.year, canon: 'project-continuity', routes: 5,
    summary: 'Opération signature avec conséquences persistantes sur le vaisseau, la colonie et l’escouade.'
  };
});
export const CAMPAIGNS = Object.freeze([...lorePairs, ...signatureCampaigns]);

const weaponSeeds = [
  ['M41A Pulse Rifle', 'ballistic', 'USCM'], ['M41A2 Pulse Rifle', 'ballistic', 'USCM'],
  ['M4A3 Service Pistol', 'ballistic', 'USCM'], ['VP70 Combat Pistol', 'ballistic', 'USCM'],
  ['M56 Smartgun', 'smart', 'USCM'], ['M240 Incinerator Unit', 'flame', 'USCM'],
  ['M37A2 Pump Shotgun', 'ballistic', 'USCM'], ['M39 Submachine Gun', 'ballistic', 'USCM'],
  ['M42A Scope Rifle', 'ballistic', 'USCM'], ['M6B Rocket Launcher', 'explosive', 'USCM'],
  ['M83 SADAR', 'explosive', 'USCM'], ['M5 RPG', 'explosive', 'USCM'],
  ['M94 Impact Grenade', 'explosive', 'USCM'], ['M40 HEDP Grenade', 'explosive', 'USCM'],
  ['UA 571-C Sentry Gun', 'sentry', 'USCM'], ['Heavy Pulse Rifle', 'ballistic', 'USCM'],
  ['F44AA Pulse Rifle', 'ballistic', 'USCM'], ['Type 88 Heavy Assault Rifle', 'ballistic', 'UPP'],
  ['AK-4047 Pulse Rifle', 'ballistic', 'UPP'], ['ES-4 Electroshock Pistol', 'electric', 'Weyland Corp'],
  ['.357 Magnum Revolver', 'ballistic', 'Sevastopol'], ['Bolt Gun', 'ballistic', 'Sevastopol'],
  ['Compound Bow', 'silent', 'Frontier'], ['Harpoon Gun', 'ballistic', 'Marine'],
  ['Plasma Rifle', 'energy', 'Yautja archive'], ['Combi-Stick', 'melee', 'Yautja archive'],
  ['Smart Disc', 'melee', 'Yautja archive'], ['Wrist Blades', 'melee', 'Yautja archive'],
  ['Cutting Torch', 'tool', 'Industrial'], ['Maintenance Jack', 'melee', 'Industrial'],
  ['Fire Axe', 'melee', 'Industrial'], ['Combat Knife', 'melee', 'USCM'],
  ['Stun Baton', 'electric', 'Security'], ['Sonic Harpoon', 'sonic', 'Crucible'],
  ['Neuro-Link Disruptor', 'electric', 'ATARAX'], ['Ripper Acid Projector', 'acid', 'ATARAX'],
  ['Reef Caster', 'acid', 'Concept line'], ['Foundry Nailgun', 'ballistic', 'Concept line'],
  ['Cryo Lance', 'cryo', 'Frontier'], ['Pathogen Containment Projector', 'chemical', 'Frontier']
];
const weaponMarks = ['Standard', 'Field', 'Veteran', 'Prototype'];
// V188 shooting-range tuning pass of 2026-11-23 (docs/development/STAND_DE_TIR_REGLAGES_V188.md). Every value is
// [PROPOSÉ] gameplay tuning, never a franchise statistic; each entry answers a measurement of the dev range
// (time-to-kill on `enemy-005-warrior`, damage per second) and is listed with its before/after in the report.
// Ids, names and every other field are unchanged; nothing is stored in a save.
const rocketTuningV188 = (slug, number, damage) => [number, number + 40, number + 80, number + 120].map((n, mark) =>
  [`weapon-${String(n).padStart(3, '0')}-${slug}${['', '-field', '-veteran', '-prototype'][mark]}`, Object.freeze({ damage })]);
export const WEAPON_RANGE_TUNING_V188 = Object.freeze(Object.fromEntries([
  // One rocket per tube (owner decision A2): a rocket now kills a warrior; the finishes take the damage of their base.
  ...rocketTuningV188('m6b-rocket-launcher', 10, 150), ...rocketTuningV188('m83-sadar', 11, 165), ...rocketTuningV188('m5-rpg', 12, 180),
  // Could not kill a warrior, or took more than 5 s: per-hit damage under the flat armour share, or two charges per reload.
  ['weapon-152-type-99-incinerator', Object.freeze({ damage: 28 })], ['weapon-150-l59-minigun', Object.freeze({ damage: 22 })],
  ['weapon-235-m-90-minigun', Object.freeze({ damage: 20 })], ['weapon-036-ripper-acid-projector', Object.freeze({ damage: 60 })],
  ['weapon-031-fire-axe', Object.freeze({ damage: 46 })],
  // Pump and automatic shotguns still above 5 s once a shell's pellets share the armour deduction: four to six shells per warrior.
  ['weapon-194-hicks-ithaca-37-shotgun', Object.freeze({ damage: 56 })], ['weapon-195-sevastopol-pump-shotgun', Object.freeze({ damage: 54 })],
  ['weapon-206-vriess-collapsible-shotgun', Object.freeze({ damage: 54 })], ['weapon-214-covenant-remington-870-short', Object.freeze({ damage: 55 })],
  ['weapon-148-type-76-auto-shotgun', Object.freeze({ damage: 40 })], ['weapon-167-dkt-59-misha', Object.freeze({ damage: 44 })],
  // Above the M56 smartgun (the ceiling kept for a hand weapon): brought under it.
  ['weapon-008-m39-submachine-gun', Object.freeze({ damage: 30 })], ['weapon-009-m42a-scope-rifle', Object.freeze({ fireRate: 2 })],
  ['weapon-017-f44aa-pulse-rifle', Object.freeze({ damage: 30 })], ['weapon-039-cryo-lance', Object.freeze({ fireRate: 4 })]
]));
const rangeTunedV188 = weapon => {
  const tuning = WEAPON_RANGE_TUNING_V188[weapon.id];
  if (!tuning) return weapon;
  const tuned = { ...weapon, ...tuning };
  return Object.isFrozen(weapon) ? Object.freeze(tuned) : tuned;
};
// V188 — finishes derived from their base model (owner decision of 2026-11-28, answer to Q-RT-1) [PROPOSÉ]. Until this
// pass a Field, Veteran or Prototype finish had generated statistics unrelated to its base (M41A — Field: 389 of
// sustained DPS for 85 on the base). A finish now takes every combat statistic of its base model, after the range
// tuning above (cadence, capacity, reload, penetration), and its damage is the base damage + 5 / 10 / 15 %. Ids, names,
// rarity and every other field are unchanged; nothing is stored in a save; the armoury price follows (src/save.js).
// Owner rule: the M56 smartgun stays the ceiling of hand-held weapons. Only the heavy weapons, launchers and
// flamethrowers (WEAPON_CEILING_EXEMPT_V188) may exceed it; a hand-held finish whose measured damage per second would
// cross it is capped (WEAPON_FINISH_CEILING_CAP_V188, measured on the dev range, docs/development/STAND_DE_TIR_REGLAGES_V188.md).
export const WEAPON_FINISH_BONUS_V188 = Object.freeze({ Field: .05, Veteran: .1, Prototype: .15 });
// LD-5 (owner decision of 2026-11-29) [PROPOSÉ]: the armoury price of a finish is the price of its base model
// (src/save.js getProcurementQuote, same rule and rarity of the base) + 10 / 20 / 30 %, not a price of its own statistics.
export const WEAPON_FINISH_PRICE_BONUS_V188 = Object.freeze({ Field: .1, Veteran: .2, Prototype: .3 });
export const WEAPON_CEILING_ID_V188 = 'weapon-005-m56-smartgun';
export const WEAPON_CEILING_EXEMPT_V188 = weapon => ['smart', 'flame', 'explosive', 'sentry'].includes(weapon?.family)
  || /smart ?gun|minigun|autocannon|heavy (?:pulse|assault)|incinerator|flamethrower|launcher|sadar|rpg|plasma discharger/i.test(String(weapon?.name || ''));
/** Damage caps of the hand-held finishes that would otherwise exceed the M56 smartgun (measured). */
export const WEAPON_FINISH_CEILING_CAP_V188 = Object.freeze({
  // Derived 79 / 74 / 35 measured 271.4 / 262.7 / 263.6 of sustained DPS against 261.2 for the M56 in the same pass.
  'weapon-114-sonic-harpoon-veteran': 74, 'weapon-119-cryo-lance-veteran': 71, 'weapon-137-f44aa-pulse-rifle-prototype': 33
});
const finishDerivedV188 = (weapon, index, catalogue) => {
  const bonus = index >= 40 && index < 146 ? WEAPON_FINISH_BONUS_V188[weapon.mark] : undefined;
  if (!Number.isFinite(bonus)) return weapon;
  const base = catalogue[index % 40];
  const derived = Math.round(base.damage * (1 + bonus)), cap = WEAPON_FINISH_CEILING_CAP_V188[weapon.id];
  const finished = { ...weapon, damage: Number.isFinite(cap) ? Math.min(derived, cap) : derived, fireRate: base.fireRate, magazine: base.magazine,
    reload: base.reload, penetration: base.penetration,
    finishV188: Object.freeze({ baseId: base.id, bonus, capped: Number.isFinite(cap) && cap < derived }) };
  return Object.isFrozen(weapon) ? Object.freeze(finished) : finished;
};
// Append sourced additions after the historical range; do not renumber saves.
export const WEAPONS = Object.freeze([...Array.from({ length: 146 }, (_, index) => {
  const seed = weaponSeeds[index % weaponSeeds.length];
  const mark = weaponMarks[Math.floor(index / weaponSeeds.length) % weaponMarks.length];
  const name = index < weaponSeeds.length ? seed[0] : `${seed[0]} — ${mark}`;
  const damage = 12 + ((hash(name) % 52) + tier(index) * 3);
  return {
    id: `weapon-${String(index + 1).padStart(3, '0')}-${slug(name)}`,
    name, family: seed[1], source: seed[2], mark,
    damage, fireRate: 2 + ((index * 13) % 110) / 10,
    magazine: 1 + ((index * 17) % 99), reload: 0.8 + ((index * 7) % 28) / 10,
    // The original modulo recipe gave the default pulse rifle a one-round magazine.
    // Capacity follows the M41A reference; cadence/reload are project gameplay tuning,
    // shared by its authored finish variants, never asserted as film measurements.
    ...(seed[0] === 'M41A Pulse Rifle' ? { magazine: 99, fireRate: 7.7, reload: 1.45 } : {}),
    statsPolicy: seed[0] === 'M41A Pulse Rifle' ? 'm41a-reviewed-v77' : 'legacy-generated-pending-review',
    penetration: clamp(10 + (index * 19) % 95, 0, 100),
    rarity: rarity(index), provenance: index < weaponSeeds.length ? 'licensed-reference' : 'gameplay-variant',
    tags: [seed[1], index % 3 === 0 ? 'acid-safe' : 'field', index % 5 === 0 ? 'heavy' : 'portable']
  };
}), ...WEAPONS_ADDITIONS_V116, ...ADMITTED_WEAPON_ADDITIONS_V121, ...ADMITTED_WEAPON_ADDITIONS_V122,
  // V188 (spec 014): franchise additions without a native plaque, sold behind a provisional drawn plaque since
  // the owner decision of 2026-11-23 (`admissionV188`, weapon-provisional-plaque-v188.js).
  ...WEAPON_CATALOG_ADDITIONS_V188].map(rangeTunedV188).map(finishDerivedV188));

const equipmentSeeds = [
  'Motion Tracker', 'Access Tuner', 'Maintenance Jack', 'Cutting Torch', 'Flashlight', 'Medkit',
  'Trauma Kit', 'Rebreather', 'M3 Personnel Armor', 'APE Suit', 'Pressure Suit', 'Hazmat Suit',
  'Welding Kit', 'Portable Battery', 'Seismic Surveyor', 'Pathogen Scanner', 'Neuro-Link Helmet',
  'ATARAX Control Rig', 'Ripper Xenoarmor', 'Portable Sentry', 'Ammo Satchel', 'Drone Controller',
  'Signal Jammer', 'Cryo Mine', 'Incinerator Fuel Pack', 'Electroshock Trap', 'Catch Pole',
  'Portable Quarantine', 'Synthetic Repair Kit', 'Colony Beacon'
];
const equipmentGrades = ['Civilian', 'Field', 'Military', 'Research'];
export const EQUIPMENT = Object.freeze(Array.from({ length: 106 }, (_, index) => {
  const seed = equipmentSeeds[index % equipmentSeeds.length];
  const grade = equipmentGrades[Math.floor(index / equipmentSeeds.length) % equipmentGrades.length];
  const name = index < equipmentSeeds.length ? seed : `${seed} — ${grade}`;
  return {
    id: `equipment-${String(index + 1).padStart(3, '0')}-${slug(name)}`,
    name, grade, rarity: rarity(index),
    utility: pick(['recon', 'survival', 'engineering', 'medical', 'control', 'defense'], index),
    charges: 1 + (index % 8), mass: 0.4 + ((index * 9) % 75) / 10,
    description: `${grade} equipment configured for ${pick(['colony', 'ship', 'hive', 'vacuum', 'frontier'], index)} operations.`,
    provenance: index < equipmentSeeds.length ? 'licensed-reference' : 'frontier-adaptation'
  };
}));

const enemySeeds = [
  ['Ovomorph', 'xenomorph', 'egg'], ['Facehugger', 'xenomorph', 'parasite'],
  ['Chestburster', 'xenomorph', 'juvenile'], ['Drone / Big Chap', 'xenomorph', 'stalker'],
  ['Warrior', 'xenomorph', 'assault'], ['Runner', 'xenomorph', 'runner'],
  ['Praetorian', 'xenomorph', 'guardian'], ['Queen', 'xenomorph', 'royal'],
  ['Crusher', 'xenomorph', 'siege'], ['Spitter', 'xenomorph', 'ranged'],
  ['Lurker', 'xenomorph', 'ambush'], ['Carrier', 'xenomorph', 'carrier'],
  ['Ravager', 'xenomorph', 'assault'], ['Boiler', 'xenomorph', 'explosive'],
  ['Prowler', 'xenomorph', 'ambush'], ['Burster', 'xenomorph', 'explosive'],
  ['Monica Line', 'xenomorph', 'stalker'], ['Specimen Six Line', 'xenomorph', 'adaptive'],
  ['Red Xenomorph', 'xenomorph', 'rival-hive'], ['K-Series Yellow Xenomorph', 'xenomorph', 'rival-hive'],
  ['Neuro-Xeno Drone', 'xenomorph', 'controlled'], ['Xenoborg', 'xenomorph', 'cybernetic'],
  ['ATARAX Ripper', 'xenomorph', 'armored'], ['Ripper Queen', 'xenomorph', 'royal'],
  ['Foundry Drone', 'xenomorph', 'concept-acm'], ['Foundry Crusher', 'xenomorph', 'concept-acm'],
  ['Reef Stalker', 'xenomorph', 'concept-acm'], ['Reef Spitter', 'xenomorph', 'concept-acm'],
  ['Siege Royal', 'xenomorph', 'concept-acm'], ['Pale Crucible Hunter', 'xenomorph', 'concept-crucible'],
  ['Dust Runner', 'xenomorph', 'concept-crucible'], ['Salvage Hive Brute', 'xenomorph', 'concept-crucible'],
  ['Arcology Lurker', 'xenomorph', 'concept-crucible'], ['Caravan Stalker', 'xenomorph', 'concept-crucible'],
  ['Trilobite Echo', 'pathogen', 'apex'], ['Deacon Line', 'pathogen', 'apex'],
  ['Neomorph', 'pathogen', 'stalker'], ['Protomorph', 'pathogen', 'assault'],
  ['Abomination', 'pathogen', 'brute'], ['Pathogen Mimic', 'pathogen', 'adaptive'],
  ['Working Joe', 'synthetic', 'security'], ['Combat Synthetic', 'synthetic', 'assault'],
  ['Weyland-Yutani Commando', 'human', 'assault'], ['UPP Vanguard', 'human', 'assault'],
  ['Seegson Security', 'human', 'security'], ['Colonial Raider', 'human', 'ambush'],
  ['ATARAX Controller', 'human', 'controller'], ['Cult Host', 'human', 'cult'],
  ['Wild Boar Host', 'fauna', 'host'], ['Korari Stalker', 'fauna', 'predator'],
  ['Ceto Reef Predator', 'fauna', 'aquatic'], ['Tantalus Tunnel Vermin', 'fauna', 'swarm']
];
const enemyModifiers = [
  'Standard', 'Albino', 'Armored', 'Acid-Blooded', 'Cryo-Adapted', 'Vacuum-Adapted',
  'Hive Guard', 'Apex', 'Juvenile', 'Elder', 'Neuro-Linked'
];
const GENERATED_ENEMIES_V50 = Array.from({ length: 568 }, (_, index) => {
  const seed = enemySeeds[index % enemySeeds.length];
  const cycle = Math.floor(index / enemySeeds.length);
  const modifier = enemyModifiers[cycle % enemyModifiers.length];
  const name = index < enemySeeds.length ? seed[0] : `${modifier} ${seed[0]}`;
  const base = 18 + tier(index) * 8;
  const world = GENERATED_WORLDS[(index * 9 + cycle) % GENERATED_WORLDS.length];
  return {
    id: `enemy-${String(index + 1).padStart(3, '0')}-${slug(name)}`,
    name, biologicalBase: seed[0], biology: seed[1], caste: seed[2], modifier,
    health: base + (hash(name) % 190), damage: 4 + (hash(`${name}:damage`) % 48),
    speed: 0.65 + ((index * 17) % 170) / 100,
    armor: clamp((index * 23 + cycle * 7) % 101, 0, 100),
    acid: seed[1] === 'xenomorph' ? 25 + (index % 76) : seed[1] === 'pathogen' ? 12 : 0,
    frequency: pick(['common', 'uncommon', 'rare', 'apex', 'scripted'], index),
    encounterWorldIds: [world.id, GENERATED_WORLDS[(index + 17) % GENERATED_WORLDS.length].id],
    habitats: [world.biomes[0], pick(['vents', 'hive', 'surface', 'reactor', 'water', 'ruins'], index)],
    behavior: resolveEnemyBehaviorV119({ biologicalBase: seed[0], biology: seed[1], caste: seed[2], modifier }).runtimeBehavior,
    provenance: seed[2].startsWith('concept-') ? 'licensed-concept-adaptation' : index < enemySeeds.length ? 'licensed-reference' : 'systemic-variant',
    // Base051 is the project-authored Ceto fauna, not a cyclic terrestrial spawn.
    // Variants retain their separate unfinished contracts; no family-wide promotion.
    ...(index === 50 ? { encounterWorldIds: ['world-10-ceto'], habitats: ['aquatic', 'caves'],
      behavior: 'aquatic', provenance: 'project-original' } : {})
  };
});

const licensedEnemyV64 = (entry) => Object.freeze({
  ...entry,
  modifier: 'Standard',
  frequency: 'scripted',
  provenance: 'licensed-reference',
  referenceStatus: 'CANON_REFERENCE',
  canonExact: true,
  defaultEncounter: entry.defaultEncounter ? Object.freeze({ ...entry.defaultEncounter }) : null,
  encounterWorldIds: Object.freeze(entry.encounterWorldIds),
  habitats: Object.freeze(entry.habitats),
  excelIds: Object.freeze(entry.excelIds),
  referenceUrls: Object.freeze(entry.referenceUrls)
});

export const ENEMY_HYBRIDS_V64 = Object.freeze([
  licensedEnemyV64({
    id: 'enemy-569-newborn',
    name: 'Newborn',
    biology: 'hybrid',
    caste: 'apex',
    health: 420,
    damage: 38,
    speed: 0.94,
    armor: 18,
    acid: 0,
    encounterWorldIds: [WORLDS[13].id],
    habitats: ['laboratory', 'ship'],
    behavior: 'grappler',
    defaultEncounter: { slot: 5, boss: false },
    continuity: 'Alien Resurrection (1997)',
    excelIds: ['CAS-0037', 'RAC-0040'],
    referenceUrls: ['https://necaonline.com/2019/02/alien-resurrection-7-scale-action-figure-deluxe-newborn/']
  }),
  licensedEnemyV64({
    id: 'enemy-570-offspring',
    name: 'Offspring',
    biology: 'pathogen',
    caste: 'apex',
    health: 390,
    damage: 36,
    speed: 1.15,
    armor: 12,
    acid: 0,
    encounterWorldIds: [WORLDS[12].id],
    habitats: ['laboratory', 'ship'],
    behavior: 'reach-hunter',
    defaultEncounter: { slot: 10, boss: false },
    continuity: 'Alien: Romulus (2024)',
    excelIds: ['CAS-0038', 'RAC-0041'],
    referenceUrls: ['https://www.legacyefx.com/alien-romulus']
  }),
  licensedEnemyV64({
    id: 'enemy-571-predalien',
    name: 'Predalien',
    biology: 'xenomorph',
    caste: 'royal',
    health: 480,
    damage: 42,
    speed: 1.05,
    armor: 26,
    acid: 38,
    encounterWorldIds: [WORLDS[27].id],
    habitats: ['archive-simulation', 'hive'],
    behavior: 'hybrid-boss',
    defaultEncounter: { slot: 15, boss: true },
    continuity: 'Aliens vs. Predator: Requiem (2007)',
    encounterContext: 'Palimpste licensed-biosimulation',
    excelIds: ['CAS-0036'],
    referenceUrls: [
      'https://necaonline.com/2011/03/just-in-time-for-halloween-the-hybrid/',
      'https://designstudiopress.com/products/avp-requiem'
    ]
  })
]);

// V188 (owner decision LD-1 of 2026-11-29): the « Rampant » (Crawler) caste, appended after the historical 571
// entries; ids and order unchanged. Kept out of the weighted encounter selection (`encounterAdmissionV188`).
export const ENEMY_CATALOG_ADDITIONS_V188 = Object.freeze([CRAWLER_CATALOG_ENTRY_V188].map(entry => Object.freeze({ ...entry,
  behavior: resolveEnemyBehaviorV119(entry).runtimeBehavior })));
export const ENEMIES = Object.freeze([...GENERATED_ENEMIES_V50, ...ENEMY_HYBRIDS_V64, ...ENEMY_CATALOG_ADDITIONS_V188].map(entry => {
  const behaviorProfileV119 = resolveEnemyBehaviorV119(entry);
  return Object.freeze({ ...entry, behaviorProfileV119, behaviorStatus: behaviorProfileV119.behaviorStatus,
    aiProfile: behaviorProfileV119.aiProfile });
}));

const vehicleSeeds = [
  ['M577 Armored Personnel Carrier', 'ground', 8], ['M577 Command APC', 'ground', 7],
  ['M570 Series APC', 'ground', 13, 'M570 Armored Personnel Carrier', {
    canonicalVariant: 'Alien RPG M570 Series APC (non-M577 configuration unresolved)',
    referenceStatus: 'CANON_REFERENCE',
    visualStatus: 'BLOCKED_NO_PUBLISHED_SILHOUETTE',
    referenceNote: 'The licensed RPG establishes the series and passenger count, but publishes only the M577 standard-model profile.'
  }], ['M22A3 Jackson Tank', 'ground', 4],
  ['M40 Ridgeway Heavy Tank', 'ground', 3, 'M40 Ridgeway Tank'], ['M292 Self-Propelled Artillery', 'ground', 6, 'M292 Combat Buggy', {
    canonicalVariant: 'M292 baseline self-propelled artillery (not M292A2)',
    referenceStatus: 'CANON_REFERENCE',
    visualStatus: 'BLOCKED_SINGLE_LEFT_PROFILE',
    referenceNote: 'Only one licensed left elevation is available; a complete animation sheet would require invented geometry.'
  }],
  ['P-5000 Powered Work Loader', 'exosuit', 1], ['Combat Power Loader', 'exosuit', 1],
  ['UD-4L Cheyenne Dropship', 'air', 12], ['UA Northridge UD-4B Cheyenne', 'air', 10, 'UD-4B Dropship'],
  ['AD-19D Bearcat VTOL Strikeship', 'air', 4, 'AD-19CD Dropship', {
    canonicalVariant: 'UA Northridge AD-19D Bearcat',
    referenceStatus: 'CANON_REFERENCE',
    visualStatus: 'BLOCKED_VARIANT_AND_REAR_GEOMETRY_UNRESOLVED',
    referenceNote: 'The D variant has four crew; optional external medevac panniers are not passenger seats and are not illustrated from enough angles.'
  }], ['UA-571 Remote Sentry Carrier', 'ground', 2],
  ['Narcissus - Nostromo Lifeboat', 'space', 3, 'USCSS Nostromo Shuttle'], ['Lander One - Class E Lander-Type Drop Shuttle', 'air', 12, 'USCSS Covenant Lander'],
  ['RT Series Group Transport / RT01', 'ground', 21, 'USCSS Prometheus Rover'], ['NR-9 Series All Terrain Vehicle / EUV01', 'ground', 2, 'ATV Survey Rover'],
  ['Seegson Maintenance Tram', 'rail', 20], ['Daihotai Tractor / Colony Tractor', 'ground', 5, 'Acheron Colony Tractor'],
  ['Weyland EVA-7C Series Pressure Pod', 'submersible', 6, 'Submersible Survey Skiff'], ['Ceto Patrol Boat', 'maritime', 8],
  ['Tantalus Command Skiff', 'air', 6], ['Echo-9 Recon Bike', 'ground', 2],
  ['Crucible Caravan Crawler', 'ground', 10], ['Neuro-Xeno Transport Rig', 'ground', 5],
  ['USCM Assault Gunship', 'air', 8], ['Orbital Lifeboat', 'space', 12],
  ['Colony Cargo Lifter', 'air', 3], ['Weyland-Yutani Executive Shuttle', 'space', 10],
  ['UPP Combat Aerodyne', 'air', 6], ['Hyperdyne Synthetic Carrier', 'ground', 8],
  ['Mining Bore Crawler', 'ground', 9], ['Atmospheric Processor Elevator', 'rail', 30],
  ['Maglev Personnel Car', 'rail', 18], ['Ice Driller', 'ground', 5],
  ['Reef Hydrofoil', 'maritime', 5], ['Ripper Siege Loader', 'exosuit', 1]
];
const vehicleFits = ['Standard', 'Recon', 'Assault', 'Rescue', 'Colonial', 'Frontier', 'Prototype', 'Apex'];
const legacyVehiclesV50 = Array.from({ length: 279 }, (_, index) => {
  const seed = vehicleSeeds[index % vehicleSeeds.length];
  const reference = seed[4] || null;
  const fit = vehicleFits[Math.floor(index / vehicleSeeds.length) % vehicleFits.length];
  const name = index < vehicleSeeds.length ? seed[0] : `${seed[0]} — ${fit}`;
  const stableBaseName = seed[3] || seed[0];
  const stableName = index < vehicleSeeds.length ? stableBaseName : `${stableBaseName} ${fit}`;
  // Narcissus is a civilian lifeboat, not an armed shuttle. Its existing fits
  // retain the same identity and tuning, but do not inherit the generic gunner.
  const unarmedLifeboat = index % vehicleSeeds.length === 12;
  const seats = Array.from({ length: seed[2] }, (_, seatIndex) => ({
    id: `seat-${seatIndex + 1}`,
    role: seatIndex === 0 ? 'driver' : seatIndex === 1 && seed[2] > 2 && !unarmedLifeboat ? 'gunner' : seatIndex === 2 && seed[2] > 4 ? 'commander' : 'passenger',
    actions: seatIndex === 0 ? ['drive', 'boost', 'brake'] : seatIndex === 1 && !unarmedLifeboat ? ['aim', 'fire', 'reload'] : ['observe', 'support', 'disembark']
  }));
  return {
    id: `vehicle-${String(index + 1).padStart(3, '0')}-${slug(stableName)}`,
    name, family: seed[1], fit, seats,
    legacyCatalogName: seed[3] || null,
    canonicalVariant: reference?.canonicalVariant || null,
    referenceStatus: index < vehicleSeeds.length ? (reference?.referenceStatus || 'CANON_REFERENCE') : 'PROJECT_ADAPTATION',
    visualStatus: reference?.visualStatus || 'ELIGIBLE_FOR_REFERENCE_AUDIT',
    referenceNote: reference?.referenceNote || null,
    hull: 90 + (index * 29) % 410, speed: 18 + (index * 17) % 180,
    cargo: (index * 7) % 60, armor: clamp((index * 13) % 101, 0, 100),
    actions: [...new Set(seats.flatMap((seat) => seat.actions))],
    provenance: index < vehicleSeeds.length ? 'licensed-reference' : 'frontier-fit'
  };
});
// Append distinct models only after independent byte review. The 279 historical
// IDs and configurations remain unchanged; a static inspection is not an atlas.
export const VEHICLES = Object.freeze([...legacyVehiclesV50,
  ...VEHICLE_CATALOG_ADDITIONS_V121.filter(vehicle => {
    const proof = {
      280: ['m579-daisycutter-reference-native-v121.png','dd9bddc52691131bf7ba9b20b47c024d6ef7a18280544bc5d81a0f3e71b2d93e'],
      281: ['audi-lunar-quattro-reference-native-v121.png','d82c4af0c7a164e7e904e61140148ca36c9a88e6e75cbe279b57c78c9fabb2cd']
    }[vehicle.shortId];
    return Boolean(proof && REVIEWED_EQUIPMENT_V121.some(file =>
      file.path === `assets/openai/equipment/v121-vehicles/${proof[0]}` && file.sha256 === proof[1]));
  }),
  ...VEHICLE_CATALOG_ADDITIONS_V122.filter(vehicle => Object.values(VEHICLE_NATIVE_POSES_V122)
    .some(profile => profile.catalogBaseId === vehicle.id && isEquipmentAdmittedV122(profile)))
]);

export const CREW = Object.freeze([
  ['Mara Vega', 'Commander', 'human', 'command'], ['Tamsin Velez', 'Sergeant', 'human', 'assault'],
  ['Idris Kwan', 'Engineer', 'human', 'engineering'], ['Noor Okafor', 'Corpsman', 'human', 'medical'],
  ['BISHOP-9', 'Synthetic Science Officer', 'synthetic', 'science'], ['Rook', 'Recon Marine', 'human', 'recon'],
  ['Sanaa Doyle', 'Smartgunner', 'human', 'heavy'], ['Maksim Orlov', 'Pilot', 'human', 'pilot'],
  ['Inez Harlow', 'Xenobiologist', 'human', 'science'], ['DAVID-8R', 'Recovered Synthetic', 'synthetic', 'infiltration'],
  ['Jun Park', 'Technician', 'human', 'engineering'], ['Asha Mbaye', 'Colonial Liaison', 'human', 'diplomacy'],
  ['Pablo Reyes', 'Demolitions', 'human', 'demolition'], ['ECHO-A', 'Tactical Synthetic', 'synthetic', 'assault'],
  ['Leila Sørensen', 'Pathfinder', 'human', 'survival'], ['Cal Mercer', 'Vehicle Chief', 'human', 'vehicle']
].map(([name, role, species, specialty], index) => ({
  id: `crew-${String(index + 1).padStart(2, '0')}-${slug(name)}`,
  name, role, species, specialty,
  health: 100, stress: 0, fatigue: 0, loyalty: 55 + (index * 7) % 41,
  status: 'active', injuries: [], missions: 0, kills: 0
})));

export const NEURO_XENO_PROFILES = Object.freeze(ENEMIES
  .filter((enemy) => enemy.biology === 'xenomorph')
  .slice(0, 234)
  .map((enemy, index) => ({
    id: `neuro-${String(index + 1).padStart(3, '0')}`,
    enemyId: enemy.id,
    harness: pick(['Xeno-Zip', 'ATARAX', 'Ripper', 'Echo Override', 'W-Y Dominion'], index),
    controlDifficulty: 20 + (index * 17) % 81,
    signalRange: 15 + (index * 13) % 186,
    failureMode: pick(['frenzy', 'signal-loss', 'feedback', 'hive-takeover', 'acid-rupture'], index),
    playerClassCompatible: index % 4 !== 0
  })));

export const APEX_DOSSIERS = Object.freeze(ENEMIES.slice(0, 244).map((enemy, index) => ({
  id: `apex-${String(index + 1).padStart(3, '0')}`,
  enemyId: enemy.id,
  name: `${enemy.name} / Dossier ${String(index + 1).padStart(3, '0')}`,
  origin: index % 2 === 0 ? 'MIRE historical specimen' : 'Frontier descendant or reconstruction',
  spawnChance: Math.max(0.25, 12 - index * 0.035),
  restrictions: [pick(['reactor', 'hive', 'surface', 'laboratory', 'derelict'], index), `danger-${1 + index % 10}`],
  reward: 140 + index * 17
})));

const costumeParts = ['M3 armor', 'pressure suit', 'miner rig', 'flight suit', 'corporate uniform', 'hazmat suit', 'APE suit', 'synthetic shell'];
const costumePalettes = ['Hadley olive', 'Nostromo ivory', 'Sevastopol orange', 'UPP red', 'Tantalus green', 'Renaissance white', 'Fury soot'];
export const COSTUMES = Object.freeze(Array.from({ length: 392 }, (_, index) => ({
  id: `costume-${String(index + 1).padStart(3, '0')}`,
  name: `${costumeParts[index % costumeParts.length]} — ${costumePalettes[(index * 3) % costumePalettes.length]} ${1 + Math.floor(index / 56)}`,
  body: pick(['human-a', 'human-b', 'human-c', 'synthetic-a', 'synthetic-b'], index),
  part: costumeParts[index % costumeParts.length],
  palette: costumePalettes[(index * 3) % costumePalettes.length],
  wear: pick(['clean', 'field', 'damaged', 'acid-scarred'], index),
  provenance: index < 64 ? 'licensed-silhouette-reference' : 'modular-frontier-combination'
})));

export const SHIP_MODULES = Object.freeze(Array.from({ length: 158 }, (_, index) => ({
  id: `module-${String(index + 1).padStart(3, '0')}`,
  name: `${pick(['Command', 'Power', 'Life Support', 'Quarantine', 'Armory', 'Hangar', 'Science', 'Medical', 'Crew', 'Sensor'], index)} Module ${String(index + 1).padStart(3, '0')}`,
  deck: index % 4,
  category: pick(['room', 'system', 'defense', 'production', 'comfort'], index),
  level: 1 + index % 3,
  power: 2 + index % 18,
  effects: [pick(['morale', 'security', 'research', 'repair', 'healing', 'detection'], index)]
})));

export const LEVEL_SEEDS = Object.freeze(Array.from({ length: 800 }, (_, index) => {
  const world = GENERATED_WORLDS[index % GENERATED_WORLDS.length];
  return {
    id: `level-${String(index + 1).padStart(3, '0')}`,
    name: `${world.name} — Plan ${String(index + 1).padStart(3, '0')}`,
    worldId: world.id,
    kit: `kit-${String((index % 27) + 1).padStart(2, '0')}`,
    width: 3 + index % 9,
    height: 2 + (index * 3) % 6,
    seed: hash(`${world.id}:${index}`),
    objective: missionObjectives[index % missionObjectives.length],
    hazards: [pick(['acid', 'vacuum', 'fire', 'steam', 'radiation', 'flood', 'darkness'], index)],
    routes: 3 + index % 3
  };
}));

export const CONTENT_COUNTS = Object.freeze({
  worlds: WORLDS.length,
  campaigns: CAMPAIGNS.length,
  weapons: WEAPONS.length,
  equipment: EQUIPMENT.length,
  enemies: ENEMIES.length,
  vehicles: VEHICLES.length,
  apexDossiers: APEX_DOSSIERS.length,
  neuroXenoProfiles: NEURO_XENO_PROFILES.length,
  crew: CREW.length,
  costumes: COSTUMES.length,
  shipModules: SHIP_MODULES.length,
  levelSeeds: LEVEL_SEEDS.length
});

export const CONTENT_TARGETS = Object.freeze({
  worlds: 65, // 64 generated + TR-0 (V188 spec 011)
  campaigns: 436,
  weapons: 146 + WEAPONS_ADDITIONS_V116.length + ADMITTED_WEAPON_ADDITIONS_V121.length + ADMITTED_WEAPON_ADDITIONS_V122.length + WEAPON_CATALOG_ADDITIONS_V188.length,
  equipment: 106,
  enemies: 571 + ENEMY_CATALOG_ADDITIONS_V188.length, // + the V188 « Rampant » caste (LD-1)
  vehicles: VEHICLES.length,
  apexDossiers: 244,
  neuroXenoProfiles: 234,
  crew: 16,
  costumes: 392,
  shipModules: 158,
  levelSeeds: 800
});

export function validateContent() {
  const failures = [];
  for (const [key, expected] of Object.entries(CONTENT_TARGETS)) {
    if (CONTENT_COUNTS[key] !== expected) failures.push(`${key}: ${CONTENT_COUNTS[key]} != ${expected}`);
  }
  const catalogs = { WORLDS, CAMPAIGNS, WEAPONS, EQUIPMENT, ENEMIES, VEHICLES, APEX_DOSSIERS, NEURO_XENO_PROFILES, CREW, COSTUMES, SHIP_MODULES, LEVEL_SEEDS };
  for (const [name, catalog] of Object.entries(catalogs)) {
    const ids = new Set(catalog.map((entry) => entry.id));
    if (ids.size !== catalog.length) failures.push(`${name}: duplicate ids`);
    if (catalog.some((entry) => !entry.name && !entry.enemyId)) failures.push(`${name}: unnamed entry`);
  }
  return { ok: failures.length === 0, failures, counts: CONTENT_COUNTS };
}
