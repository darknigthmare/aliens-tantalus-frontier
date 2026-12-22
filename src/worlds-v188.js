// V188 spec 016 — the full world list: the core catalogue (content-core-v50.js, left untouched: the Xeno Trials
// replay identity covers it) followed by the places of the annex campaigns.
import { WORLDS as CORE_WORLDS } from './content-core-v50.js';
import { ANNEX_WORLDS_V188 } from './annex-worlds-v188.js';
export const WORLDS = Object.freeze([...CORE_WORLDS, ...ANNEX_WORLDS_V188]);
