import { XENO_REFERENCE_ASSETS_V251 } from './xeno-reference-assets-v251.js';
import { getXenoTrialsBodyGapV105 } from './xeno-trials-geometry-v105.js';
import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { XENO_TRIALS_ATTACKS_V96 } from './xeno-trials-combat-contract-v186.js';
import { getXenoTrialsAttackV147 } from './xeno-trials-signatures-v147.js';
import { XENO_TRIALS_AIR_DIVE_V252, getXenoTrialsAirCombatV252 } from './xeno-trials-air-combat-v252.js';

const king = 'reference-v195-king-red-xeno', queen = 'reference-v195-queen-four-wings-flying';
const families = new Map(XENO_REFERENCE_ASSETS_V251.map(({ slug, series }) => [
  'reference-v' + series + '-' + slug, slug.startsWith('robot-xeno-') ? 'robot'
    : slug.endsWith('serpentine') ? 'serpent' : ['xeno-elephant','dinho-variant'].includes(slug) ? 'ram'
    : slug.startsWith('xeno-flying-') || slug === 'queen-four-wings-flying' ? 'flyer' : 'hunter'
]));
const move = direction => ({ left: direction < 0, right: direction > 0 });
const boss = actor => actor.side === 'opponent' && actor.enemyRankV186 === 'boss'
  && actor.bossIdV186 === actor.id && [king,queen].includes(actor.id);
const phase = actor => actor.hp * 3 <= actor.maxHpV180 ? 3 : actor.hp * 3 <= actor.maxHpV180 * 2 ? 2 : 1;
const phases = {
  [king]: ['Couronne', 'Brise-garde', 'Frénésie'],
  [queen]: ['Survol', 'Rafale', 'Chasse basse']
};
// The advertised attack is locked until release. Damage can advance a phase,
// never shorten a warning in progress. 120 simulation ticks per second.
const plans = {
  [king]: { special: ['Fouet caudal','Reculez ou bloquez',90], heavy: ['Marteau','Sortez de portée',76],
    light: ['Griffe éclair','Bloquez puis ripostez',60] },
  [queen]: { special: ['Piqué royal','Reculez ou utilisez l’anti-air',98], heavy: ['Coup d’aile','Reculez ou bloquez',78],
    light: ['Serres','Bloquez puis ripostez',66] }
};
function duration(actor, intent) { return plans[actor.id][intent.action][2] - 6 * (intent.phase - 1); }
const specFor = (actor, kind) => getXenoTrialsAttackV147(getXenoTrialsFighterV96(actor.id),kind,XENO_TRIALS_ATTACKS_V96[kind]);
const actualKind = (actor, action) => actor.id === queen && action === 'special' ? XENO_TRIALS_AIR_DIVE_V252 : action;
export function validXenoRoyalIntentV253(match, actor) {
  const cue = actor.aiV180?.intentV253;
  if (cue === undefined) return true; // pre-V253 checkpoints have no pending order
  return Boolean(cue && boss(actor) && match.phase === 'active' && !actor.attack && match.opponentInputSourceV163 === 'cpu'
    && Object.keys(cue).length === 3 && ['special','heavy','light'].includes(cue.action)
    && Number.isInteger(cue.phase) && cue.phase >= 1 && cue.phase <= phase(actor)
    && (cue.action === 'special' ? !match.config.rulesV119?.noSpecial && actor.specialCooldown === 0
      : cue.phase >= (cue.action === 'heavy' ? 2 : 3))
    && Number.isSafeInteger(cue.tick) && cue.tick >= actor.spawnTickV180 + 60 && cue.tick <= match.tick
    && match.tick - cue.tick < duration(actor,cue) + 32);
}

function royalControls(match, actor, target, decided, canEngage) {
  const ai = actor.aiV180, direction = target.x >= actor.x ? 1 : -1;
  const gap = getXenoTrialsBodyGapV105(actor,target,direction), stage = phase(actor), airborne = actor.id === queen;
  if (!canEngage || actor.attack) { delete ai.intentV253; return {}; }
  if (!ai.intentV253 && decided && actor.stun <= 0) {
    const action = actor.specialCooldown <= 0 ? 'special'
      : stage === 3 ? 'light' : stage === 2 ? 'heavy' : null;
    if (action) {
      const spec = specFor(actor,actualKind(actor,action));
      // Leave room to close distance while signalling. No tracking on launch.
      if (actor.stamina >= spec.cost && gap <= spec.reach + (action === 'special' ? 76 : 42)) ai.intentV253 = { action, tick:match.tick, phase:stage };
    }
  }
  const cue = ai.intentV253;
  if (cue) {
    const remaining = duration(actor,cue) - (match.tick - cue.tick);
    if (remaining <= 0) {
      if (actor.stun > 0 && remaining > -32) return {};
      delete ai.intentV253;
      return actor.stun > 0 ? {} : { [cue.action]:true };
    }
    const distance = cue.action === 'special' ? (airborne ? 72 : 98) : cue.action === 'heavy' ? 55 : 27;
    const controls = move(remaining > 22 && gap > distance ? direction : 0);
    if (airborne) {
      const altitude = Math.max(25,target.y + (cue.action === 'special' ? 45 : 28));
      controls.guard = actor.y > altitude + 3;
      controls.jump = actor.y < altitude - 3;
    }
    return controls;
  }
  const cooling = stage === 1 && actor.specialCooldown > 0;
  if (airborne) {
    const altitude = target.y + (cooling ? 100 : stage === 1 ? 64 : 30);
    return { ...move(cooling && gap < 104 ? -direction : gap > 47 ? direction : 0),
      jump:actor.y < altitude - 3, guard:actor.y > altitude + 3 };
  }
  if (cooling && gap < 108 && actor.stamina >= 50) return { ...move(-direction),guard:true };
  return move(gap > (stage === 1 ? 82 : 28) ? direction : 0);
}

// A coiled second attacker vaults over the front line. At 1,450 units/s²
// these launch and travel speeds clear a 117-unit push band for ~0.85 s.
// The usual separation, gravity, anti-air hits and wall clamps still apply.
const vault = Object.freeze({jump:870,speed:316});
export function getXenoSerpentVaultV253(match,actor,controls) {
  if ((!controls.jump && actor.y <= 0) || families.get(actor.id) !== 'serpent'
    || !match.hordeV180 || match.coopV234 || match.tagV232 || actor.side !== 'opponent') return null;
  const ally = match.fighters.find(f => f.side === 'opponent' && f.hp > 0 && f.spawnSlotV186 < actor.spawnSlotV186);
  if (!ally) return null;
  if (actor.y > 0) return vault;
  const target = match.fighters[0];
  return (ally.x-target.x)*(actor.x-target.x)>0 && Math.abs(actor.x-target.x)<260 ? vault : null;
}

/** Return ordinary controls. Only the native engine spends resources, applies
 * hits or moves bodies. Direct and local inputs never reach this policy. */
export function chooseXenoReferenceTacticsV253(match, actor, target, base, decided, canEngage) {
  const family = families.get(actor.id);
  if (!family || match.coopV234 || match.tagV232) return base;
  const rules = match.config.rulesV119;
  const specialOpen = !rules?.noSpecial && match.config.roundSeconds - match.timeRemaining >= (rules?.specialLockSeconds || 0);
  if (boss(actor)) return specialOpen ? royalControls(match,actor,target,decided,canEngage) : base;
  if (actor.stun > 0 || actor.attack || !canEngage) return base;
  const direction = target.x >= actor.x ? 1 : -1, gap = getXenoTrialsBodyGapV105(actor,target,direction);
  const ready = specialOpen && actor.specialCooldown <= 0 && actor.stamina >= XENO_TRIALS_ATTACKS_V96.special.cost;
  if (family === 'robot' && match.hordeV180) {
    const pack = match.fighters.filter(f => f.side === 'opponent' && f.hp > 0 && families.get(f.id) === 'robot');
    if (pack.length > 1) {
      const lead = pack.find(f => f.attack) || pack[Math.floor(match.tick / 150) % pack.length];
      if (lead !== actor) return gap > 116 ? move(direction) : { ...move(gap < 64 ? -direction : 0),guard:actor.stamina > 28 };
      if (gap > 70) return move(direction);
    }
  }
  if (family === 'serpent') {
    // When both approach from one side, one takes the high crossing lane.
    // Once split, each keeps tail distance on its own side of the player.
    const flank = match.hordeV180 && match.fighters.find(f => f.side === 'opponent' && f !== actor && f.hp > 0);
    const sameSide = flank && (flank.x - target.x) * (actor.x - target.x) > 0;
    if (actor.y > 0 && flank) return move(actor.previousInput.left ? -1 : 1);
    if (sameSide && actor.spawnSlotV186 > flank.spawnSlotV186 && gap < 65 && decided) return { ...move(direction),jump:true };
    if (ready && decided && gap < 126) return {special:true};
    if (ready && gap > 113) return move(direction);
    if (!ready && actor.specialCooldown > .7 && gap < 63) return move(-direction);
  }
  if (family === 'ram' && ready) {
    if (gap > 166) return move(direction);
    if (decided) return {special:true};
    return move(gap > 126 ? direction : 0);
  }
  if (family === 'flyer' && actor.specialCooldown > 0 && !base.special) {
    const air = getXenoTrialsAirCombatV252(getXenoTrialsFighterV96(actor.id));
    if (actor.specialCooldown > Math.min(.38,air.spec.cooldown / 4)) {
      const altitude = target.y + (air.launchGap >= 150 ? 102 : 78);
      return { ...move(gap < air.launchGap * .76 ? -direction : 0),jump:actor.y < altitude - 3,guard:actor.y > altitude + 3 };
    }
  }
  return base;
}

export function getXenoTrialsThreatV253(match) {
  if (match.phase !== 'active') return null;
  let highest = null;
  for (const actor of match.fighters) {
    if (actor.side !== 'opponent' || actor.hp <= 0 || !families.has(actor.id)) continue;
    const royal = boss(actor), cue = royal && actor.aiV180?.intentV253, attack = actor.attack;
    const where = actor.x < match.fighters[0].x ? 'Gauche' : 'Droite';
    const stage = royal ? phase(actor) : 0;
    const identity = { id:actor.id, where, stage, phaseName:royal ? phases[actor.id][stage - 1] : '' };
    if (cue) {
      const [label,counter] = plans[actor.id][cue.action];
      const ticks = Math.max(0,duration(actor,cue) - (match.tick - cue.tick));
      return { ...identity, state:'warning', label, counter, ticks, kind:actualKind(actor,cue.action) };
    }
    if (attack) {
      const spec = specFor(actor,attack.kind);
      if (!spec) continue;
      const action = attack.kind === XENO_TRIALS_AIR_DIVE_V252 ? 'special' : attack.kind;
      const family = families.get(actor.id);
      const label = attack.kind === XENO_TRIALS_AIR_DIVE_V252 ? 'Piqué'
        : action === 'special' && family === 'ram' ? 'Charge' : action === 'special' && family === 'serpent' ? 'Fouet caudal'
        : ({light:'Griffe',heavy:'Frappe lourde',special:'Attaque spéciale',super:'Super'})[action] || 'Attaque';
      const plan = royal && plans[actor.id][action];
      const state = attack.age < spec.startup ? 'startup' : attack.age < spec.startup + spec.active ? 'strike' : 'recovery';
      if (state !== 'recovery') return { ...identity, state, label:plan?.[0] || label,
        counter:plan?.[1] || (attack.kind === XENO_TRIALS_AIR_DIVE_V252 ? 'Anti-air ou recul' : 'Bloquez ou reculez'),
        ticks:Math.max(0, Math.ceil((spec.startup - attack.age) * 120)), kind:attack.kind };
      if (royal) return { ...identity, state, label:'Ouverture',counter:'Ripostez',ticks:0 };
    }
    if (royal) highest = { ...identity,state:'approach',label:identity.phaseName,counter:'Gardez vos distances',ticks:0 };
  }
  return highest;
}
