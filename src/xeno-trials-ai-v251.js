import { getXenoTrialsHorizontalJumpPlanV248 } from './xeno-trials-ai-v248.js';
import { chooseXenoTrialsHardTacticsV250 } from './xeno-trials-ai-v250.js';
import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsLowScaleV207 } from './xeno-trials-moveset-v207.js';
import { getXenoTrialsSpecialStyleV147 } from './xeno-trials-signatures-v147.js';

// A pulse on the low hurtbox's upper boundary still hits. Height is relative
// to the floor even while continuing the jump. High pulses keep V249's duck.
function strikesLowPosture(shot, body) {
  return shot.style === 'pulse' && shot.y <= body.height * getXenoTrialsLowScaleV207(body)
    && Math.abs(shot.direction) === 1 && shot.life <= 1.25
    && shot.vx === undefined && shot.vy === undefined && shot.radiusV147 === undefined
    && shot.groupIdV147 === undefined && shot.superIdV148 === undefined;
}

/** Hard ordinary duel only. Never interrupt a low stance or hazard escape.
 * No extra state is needed to steer an airborne defender past the same shot. */
export function getXenoTrialsLowPulseJumpPlanV251(match, cpu, target, brain, dt) {
  if (!match?.projectiles?.length || !cpu || !target || cpu.movesetV207?.low
    // Story encounters and challenges have authored opponents and progression.
    // Free duels may carry an explicit on-demand ticket from the terminal.
    || match.config?.activityV119 && match.config.activityV119.branch !== 'on-demand'
    || getXenoTrialsSpecialStyleV147(getXenoTrialsFighterV96(target.id)) !== 'pulse'
    || match.acidPoolsV152?.some(pool => pool.owner !== cpu.side && match.tick < pool.expiresTick)
    || match.acidDropsV152?.some(drop => drop.owner !== cpu.side)) return null;
  return getXenoTrialsHorizontalJumpPlanV248(match, cpu, target, brain, dt, strikesLowPosture);
}

const committedActions = ['light', 'heavy', 'special', 'super', 'jump', 'parry', 'evade',
  'antiAir', 'signature2', 'signature3', 'crouch'];

export function chooseXenoTrialsHardTacticsV251(match, cpu, target, brain, specs, controls, dt, decided, prior) {
  const legacy = chooseXenoTrialsHardTacticsV250(match, cpu, target, brain, specs, controls, dt, decided, prior);
  if (!controls || legacy !== controls || committedActions.some(action => controls[action] === true)) return legacy;
  return getXenoTrialsLowPulseJumpPlanV251(match, cpu, target, brain, dt)?.input || legacy;
}
