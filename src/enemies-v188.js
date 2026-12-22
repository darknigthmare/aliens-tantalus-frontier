// V188 spec 023 — the creatures with figures that follow the works. The core catalogue (content-core-v50.js) drew health,
// damage, speed and armour from a hash of the name and the rank in the list: a chestburster (159) outlived a praetorian
// (90), a cryo-adapted queen had 26 points. It stays untouched (the Xeno Trials replay identity covers it); this layer
// replaces the four figures of every generated creature.
//   Sourced: the ORDER only (egg < facehugger < chestburster < runner < drone < warrior < praetorian and crusher < queen;
//   runners and neomorphs fast, eggs fixed, Working Joes slow). Every source is SECONDARY (search extracts of fan pages): no
//   film, book or game was opened. No page read gives a health or damage figure.
//   [PROPOSÉ]: every number. The warrior keeps its health, damage and speed: it is the range's reference target.
// The runtime caps a regular enemy at 240 health, 30 damage and 26 armour, and a boss at 35 armour (game-v51-runtime.js).
// Reviewed entries are not touched: Newborn, Offspring, Predalien, Crawler, and Ceto's own predator (051; its variants follow it).
import { ENEMIES as CORE_ENEMIES } from './content-core-v50.js';

export const ENEMY_ORDER_SOURCES_V188 = Object.freeze({
  size: 'https://www.avpcentral.com/biggest-xenomorphs-alien-size-comparison', runner: 'https://dimensions.com/element/runners-alien',
  queen: 'https://dimensions.com/element/xenomorph-queen', drone: 'https://dimensions.com/element/xenomorphs-drones',
  elites: 'https://tvtropes.org/pmwiki/pmwiki.php/Videogame/AliensFireteamElite'
});
/** biological base → [health, armour, damage, speed]; all [PROPOSÉ]. */
export const ENEMY_BASE_FIGURES_V188 = Object.freeze({
  Ovomorph: [60, 0, 12, .1], Facehugger: [28, 0, 13, 1.9], Chestburster: [40, 0, 14, 1.8],
  Runner: [95, 12, 24, 2], 'Drone / Big Chap': [120, 18, 22, 1.5], Warrior: [137, 26, 24, 1.33],
  Praetorian: [220, 30, 30, 1.15], Crusher: [240, 35, 30, 1.6], Queen: [400, 35, 44, 1.2],
  Spitter: [105, 10, 16, 1.3], Lurker: [100, 10, 26, 1.9], Prowler: [95, 10, 26, 1.8], Carrier: [180, 20, 18, 1],
  Ravager: [200, 26, 30, 1.35], Boiler: [110, 8, 30, 1.2], Burster: [90, 6, 28, 1.5],
  'Monica Line': [130, 20, 23, 1.45], 'Specimen Six Line': [160, 24, 27, 1.5], 'Red Xenomorph': [140, 26, 25, 1.4],
  'K-Series Yellow Xenomorph': [125, 20, 23, 1.45], 'Neuro-Xeno Drone': [120, 18, 22, 1.4], Xenoborg: [220, 32, 28, .85],
  'ATARAX Ripper': [200, 30, 30, 1.25], 'Ripper Queen': [360, 34, 40, 1.15],
  'Foundry Drone': [120, 20, 22, 1.45], 'Foundry Crusher': [230, 35, 30, 1.5], 'Reef Stalker': [120, 14, 24, 1.6],
  'Reef Spitter': [100, 10, 16, 1.3], 'Siege Royal': [340, 34, 38, 1.1], 'Pale Crucible Hunter': [150, 20, 27, 1.7],
  'Dust Runner': [95, 12, 24, 2], 'Salvage Hive Brute': [210, 28, 30, 1.1], 'Arcology Lurker': [100, 10, 26, 1.9],
  'Caravan Stalker': [120, 16, 24, 1.6],
  'Trilobite Echo': [320, 14, 30, .9], 'Deacon Line': [320, 24, 32, 1.5], Neomorph: [100, 4, 26, 2],
  Protomorph: [150, 22, 29, 1.8], Abomination: [200, 18, 30, 1.2], 'Pathogen Mimic': [120, 8, 22, 1.4],
  'Working Joe': [140, 10, 20, .7], 'Combat Synthetic': [130, 14, 22, 1.2], 'Weyland-Yutani Commando': [100, 20, 17, 1.1],
  'UPP Vanguard': [100, 18, 16, 1.1], 'Seegson Security': [80, 8, 12, 1], 'Colonial Raider': [80, 6, 12, 1.1],
  'ATARAX Controller': [75, 6, 10, 1], 'Cult Host': [75, 0, 12, 1.1],
  'Wild Boar Host': [90, 8, 20, 1.5], 'Korari Stalker': [150, 12, 26, 1.6], 'Tantalus Tunnel Vermin': [30, 0, 8, 1.6],
  'Ceto Reef Predator': [133, 39, 40, .65] // reviewed entry (051) as it is; only its variants follow it
});
/** Variant → [health ×, armour +, damage ×, speed ×]; all [PROPOSÉ]. A variant never leaves the rank of its base. */
export const ENEMY_VARIANT_FACTORS_V188 = Object.freeze({
  Standard: [1, 0, 1, 1], Albino: [1, 0, 1, 1.05], Armored: [1.1, 8, 1, .95], 'Acid-Blooded': [1, 0, 1.05, 1],
  'Cryo-Adapted': [1.05, 2, 1, .9], 'Vacuum-Adapted': [1, 2, 1, 1.05], 'Hive Guard': [1.15, 4, 1.05, .95],
  Apex: [1.25, 5, 1.15, 1.05], Juvenile: [.65, -6, .7, 1.1], Elder: [1.2, 6, 1.1, .9], 'Neuro-Linked': [1.05, 0, 1, 1.05]
});
const KEEP = 'enemy-051-ceto-reef-predator';
const correct = enemy => {
  const base = ENEMY_BASE_FIGURES_V188[enemy.biologicalBase], variant = ENEMY_VARIANT_FACTORS_V188[enemy.modifier];
  if (!base || !variant || enemy.id === KEEP) return enemy;
  const [health, armor, damage, speed] = base, [h, a, d, s] = variant;
  return Object.freeze({ ...enemy, health: Math.round(health * h), armor: Math.max(0, armor + (armor ? a : Math.max(0, a))),
    damage: Math.round(damage * d), speed: Math.round(speed * s * 100) / 100, figuresV188: 'proposed-order-secondary-v188',
    bossBasisV188: Object.freeze({ health: enemy.health, damage: enemy.damage, armor: enemy.armor, speed: enemy.speed }) });
};
export const ENEMIES = Object.freeze(CORE_ENEMIES.map(correct));
