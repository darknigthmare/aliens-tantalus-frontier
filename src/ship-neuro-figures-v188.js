// V188 spec 023 — ship modules do what their name says, and a mind-controlled creature resists according to its caste. The core
// catalogue drew both from the rank in the list: a medical module repaired the hull, a sensor module raised
// morale, a facehugger was as hard to hold as a queen. Identifiers, names, levels, power (hence prices) are unchanged.
// Every value is [PROPOSÉ]: no source gives a figure for either.
import { SHIP_MODULES as CORE_MODULES, NEURO_XENO_PROFILES as CORE_PROFILES, ENEMIES } from './content-core-v50.js';

/** Module kind → [category, effect]. */
export const MODULE_USES_V188 = Object.freeze({
  Command: ['system', 'security'], Power: ['system', 'repair'], 'Life Support': ['system', 'healing'], Quarantine: ['defense', 'security'], Armory: ['defense', 'security'],
  Hangar: ['production', 'repair'], Science: ['production', 'research'], Medical: ['room', 'healing'], Crew: ['comfort', 'morale'], Sensor: ['system', 'detection']
});
export const SHIP_MODULES = Object.freeze(CORE_MODULES.map(module => {
  const [category, effect] = MODULE_USES_V188[module.name.split(' Module ')[0]];
  return Object.freeze({ ...module, category, effects: Object.freeze([effect]) });
}));
/** Caste → control difficulty (20–100): the higher the caste stands in the hive, the harder it is to hold. */
export const NEURO_DIFFICULTY_V188 = Object.freeze({
  egg: 20, parasite: 25, juvenile: 30, controlled: 30, cybernetic: 35, runner: 45, stalker: 50, ranged: 50, assault: 55, ambush: 55, explosive: 55, carrier: 60,
  armored: 65, adaptive: 70, 'rival-hive': 70, 'concept-acm': 60, 'concept-crucible': 60, guardian: 80, siege: 80, royal: 100
});
const byId = new Map(ENEMIES.map(enemy => [enemy.id, enemy]));
export const NEURO_XENO_PROFILES = Object.freeze(CORE_PROFILES.map(profile => {
  const enemy = byId.get(profile.enemyId), base = NEURO_DIFFICULTY_V188[enemy?.caste];
  if (!base) return profile;
  const shift = { Juvenile: -10, 'Neuro-Linked': -10, Elder: 5, Apex: 10 }[enemy.modifier] || 0;
  return Object.freeze({ ...profile, controlDifficulty: Math.max(20, Math.min(100, base + shift)) });
}));
