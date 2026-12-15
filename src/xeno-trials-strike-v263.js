import { XENO_TRIALS_FIGHTERS_V96, getXenoTrialsFighterV96, getXenoTrialsArtV96 } from './xeno-trials-data-v96.js';
import { XENO_TRIALS_ATTACKS_V96 } from './xeno-trials-combat-contract-v186.js';
import { getXenoTrialsAttackV147 } from './xeno-trials-signatures-v147.js';
import { getXenoTrialsLegacyStrikeV263 } from './xeno-trials-poses-v209.js';
import { getXenoTrialsPaintedEntriesV262 } from './xeno-trials-painted-atlas-v262.js';
import { getXenoTrialsPaintedEntriesV263 } from './xeno-trials-painted-atlas-v263.js';

const strikes = ['light', 'heavy', 'low', 'anti-air'];
const phases = ['windup', 'contact', 'recovery'];

// Count unique playable phases, not textures. Legacy sheets cover a few
// models absent from the atlas and two of Grid's keys have both sources.
export function getXenoTrialsStrikeCoverageV263(previous = false) {
  return measureXenoTrialsStrikeCoverage(previous ? getXenoTrialsPaintedEntriesV262 : getXenoTrialsPaintedEntriesV263);
}

export function measureXenoTrialsStrikeCoverage(entries) {
  return XENO_TRIALS_FIGHTERS_V96.flatMap(({ id, variants }) =>
    (variants.length ? variants : [null]).map(variant => {
      const fighter = { id, variant }, art = getXenoTrialsArtV96(id, variant);
      const frames = entries(fighter, art);
      const actions = strikes.filter(kind => {
        const old = getXenoTrialsLegacyStrikeV263(fighter, art, kind);
        return phases.every((phase, i) => old?.[i]?.phase === phase
          || frames.some(frame => frame.action === kind && frame.phase === phase));
      });
      return { id, variant, actions };
    }));
}

// Show the engine's windows in milliseconds. At 120 Hz fractional windows
// share a boundary, so independently rounding each to ticks can overcount.
export function getXenoTrialsStrikeDataV263(id) {
  const definition = getXenoTrialsFighterV96(id);
  if (!definition) return [];
  return strikes.map(kind => {
    const spec = getXenoTrialsAttackV147(definition, kind, XENO_TRIALS_ATTACKS_V96[kind]);
    const times = [spec.startup, spec.active, spec.recovery].map(n => Math.round(n * 1000));
    return { kind, times, cost: spec.cost };
  });
}
