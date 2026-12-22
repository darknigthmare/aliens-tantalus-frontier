// V188 spec 016 — the full world list: the core catalogue (content-core-v50.js, left untouched: the Xeno Trials
// replay identity covers it) followed by the places of the annex campaigns.
import { WORLDS as CORE_WORLDS } from './content-core-v50.js';
import { ANNEX_WORLDS_V188 } from './annex-worlds-v188.js';

// Spec 020 (owner decision 2026-12-22, bible §14.5 and §24): Echo Basin is a land of red canyons and caves; the
// generated catalogue carried `cryogenic` / `reactor`. The floor of the
// basin holds an underground lake (§24), so it has thin air, like Echo Basin, not a vacuum. Identifier, danger and seeds
// are unchanged.
const CANYONS = Object.freeze(['badlands', 'caverns']);
export const WORLD_CORRECTIONS_V188 = Object.freeze({
  'world-27-echo-basin': Object.freeze({ biomes: CANYONS }), 'world-59-echo-basin-basin': Object.freeze({ biomes: CANYONS, atmosphere: 'thin' })
});
export const WORLDS = Object.freeze([
  ...CORE_WORLDS.map(world => WORLD_CORRECTIONS_V188[world.id] ? Object.freeze({ ...world, ...WORLD_CORRECTIONS_V188[world.id] }) : world),
  ...ANNEX_WORLDS_V188
]);
