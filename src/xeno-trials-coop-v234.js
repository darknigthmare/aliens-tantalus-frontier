import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { XENO_TRIALS_HORDE_PROTOCOLS_V180, XENO_TRIALS_HORDE_LIMITS_V180 as limits,
  advanceXenoTrialsHordeDirectorV180 } from './xeno-trials-horde-v180.js';

/** Free local play only. These original weak-contact protocols retain their
 * existing waves, limits and native geometry; boss/operation rules are absent. */
export const XENO_TRIALS_COOP_PROTOCOLS_V234 = XENO_TRIALS_HORDE_PROTOCOLS_V180;

export function normalizeXenoTrialsCoopV234(config = {}) {
  if (!XENO_TRIALS_COOP_PROTOCOLS_V234.some(entry => entry.id === config.coopV234?.protocolId)) return null;
  return normalizeXenoTrialsCoopRosterV261(config);
}

// Shared admission checks. The caller resolves the protocol against its
// own versioned catalog before normalizing the partner and exclusions.
export function normalizeXenoTrialsCoopRosterV261(config) {
  const value = config.coopV234;
  if (!value || typeof value !== 'object' || config.activityV119 || config.operationV188 || config.exhibitionV232
    || config.practice || config.practiceV164 || config.practiceV207 || config.practiceV208 || config.practiceV232
    || config.practiceSandboxV208 || config.training || config.trainingV164
    || config.resumeSnapshot || config.resumeDuelSnapshot) return null;
  const partner = getXenoTrialsFighterV96(value.partnerId);
  if (!partner || partner.id !== value.partnerId) return null;
  const partnerVariant = value.partnerVariant ?? partner.variants[0] ?? null;
  if (partner.variants.length ? !partner.variants.includes(partnerVariant) : partnerVariant !== null) return null;
  return { partnerId: partner.id, partnerVariant, protocolId: value.protocolId };
}

/** Both input owners have the friendly combat side. The controller's historical
 * `opponent` name addresses P2 input only, never an enemy CPU. */
export function getXenoTrialsCoopActorsV234(match) {
  if (!match?.coopV234) return null;
  return { player: match.fighters.find(actor => actor.controlSideV234 === 'player') || null,
    partner: match.fighters.find(actor => actor.controlSideV234 === 'opponent') || null,
    enemies: match.fighters.filter(actor => actor.side === 'opponent') };
}
const totalStats = actors => {
  const stats = { hits: 0, damage: 0, blocks: 0, specials: 0 };
  for (const actor of actors) for (const [key, value] of Object.entries(actor.stats)) stats[key] = (stats[key] || 0) + value;
  return stats;
};
export function getXenoTrialsCoopViewV234(match) {
  const actors = getXenoTrialsCoopActorsV234(match);
  if (!actors) return null;
  const friendlies = [actors.player, actors.partner];
  return { schema: 234, protocolId: match.coopV234.protocolId, friendlyFire: false,
    players: friendlies.map(actor => ({ id: actor.id, variant: actor.variant, controlSide: actor.controlSideV234,
      instanceId: actor.instanceIdV180, hp: actor.hp, maxHp: actor.maxHpV234, alive: actor.hp > 0 })),
    alive: friendlies.filter(actor => actor.hp > 0).length, stats: totalStats(friendlies),
    enemiesAlive: actors.enemies.filter(actor => actor.hp > 0).length,
    wave: match.hordeV180.wave, waveCount: match.hordeV180.waveCount, kills: match.hordeV180.totalKills };
}

function advanceDirector(match, native) {
  const { player, partner, enemies } = getXenoTrialsCoopActorsV234(match);
  // V180 owns one survivor slot. Its temporary view excludes P2 so P2 cannot
  // count as an enemy, consume a wave slot, receive weak HP, or be retired.
  const view = { ...match, fighters: [player, ...enemies], directorPartnerV261: partner };
  const cleared = advanceXenoTrialsHordeDirectorV180(view, native.spawnEnemy, native.event);
  match.fighters = [player, partner, ...view.fighters.slice(1)];
  match.projectiles = view.projectiles;
  return cleared;
}
export function initializeXenoTrialsCoopV234(match, native) {
  const config = match.config.coopV234;
  if (!config) return false;
  const player = match.fighters[0], partner = native.makeFighter('player', config.partnerId, config.partnerVariant);
  player.x = 420; partner.x = 580;
  for (const [index, actor] of [player, partner].entries()) {
    actor.controlSideV234 = index === 0 ? 'player' : 'opponent';
    actor.instanceIdV180 = index === 0 ? 'player' : 'coop-p2';
    actor.maxHpV234 = actor.hp;
  }
  match.fighters = [player, partner];
  match.coopV234 = { schema: 234, protocolId: config.protocolId,
    playerInstanceId: player.instanceIdV180, partnerInstanceId: partner.instanceIdV180,
    friendlyFire: false, acidNextHitByInstance: {} };
  match.partnerInputSourceV234 = 'direct';
  advanceDirector(match, native);
  return true;
}

export function gateXenoTrialsCoopV234(match, native, controlsBySide) {
  const actors = getXenoTrialsCoopActorsV234(match);
  if (!actors) return false;
  for (const actor of [actors.player, actors.partner]) {
    native.gateFighter(actor, controlsBySide?.[actor.controlSideV234]);
    native.clearFighter(actor);
    actor.attack = null; actor.guard = false;
  }
  match.projectiles = [];
  native.clearHazards();
  return true;
}

function finish(match, winner, reason, native) {
  if (match.result) return;
  const { player, partner, enemies } = getXenoTrialsCoopActorsV234(match), state = match.hordeV180;
  const stats = getXenoTrialsCoopViewV234(match).stats;
  const opponentStats = { ...state.opponentStats };
  for (const [key, value] of Object.entries(totalStats(enemies))) opponentStats[key] = (opponentStats[key] || 0) + value;
  match.wins = { player: winner === 'player' ? 1 : 0, opponent: winner === 'opponent' ? 1 : 0 };
  match.roundWinner = winner; match.roundReason = reason; match.phase = 'match-over'; match.phaseTime = 0;
  gateXenoTrialsCoopV234(match, native);
  for (const enemy of enemies) { enemy.attack = null; enemy.guard = false; native.clearFighter(enemy); }
  match.result = { version: 96, completed: true, matchId: match.config.matchId, seed: match.config.seed,
    winner, reason, rounds: 1, wins: { ...match.wins }, playerId: player.id, opponentId: match.config.opponentId,
    playerVariant: player.variant, opponentVariant: match.config.opponentVariant, factionId: match.config.factionId,
    stageId: match.config.stageId, difficulty: match.config.difficulty, rulesV119: { ...match.config.rulesV119 },
    playerStats: stats, opponentStats, durationTicks: match.tick,
    hordeV180: { protocolId: state.protocolId, wavesCleared: state.wavesCleared, kills: state.totalKills, totalEnemies: state.totalEnemies,
      ...(state.bossFinaleV186 ? { bossFinaleV186: { ...native.bossView() } } : {}) },
    coopV234: { ...match.config.coopV234, friendlyFire: false, players: [player, partner].map(actor => ({
      instanceId: actor.instanceIdV180, id: actor.id, variant: actor.variant, hp: actor.hp, stats: { ...actor.stats } })) } };
  native.event('match-end', { winner, hordeV180: true, coopV234: true });
}
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const nearest = (actor, targets) => [...targets].sort((a, b) => distance(a, actor) - distance(b, actor))[0];

/** Native fixed-step movement, attacks, AI and contact remain engine callbacks.
 * This module owns the two human team, target selection and free-play verdict. */
export function stepXenoTrialsCoopV234(match, playerControls, partnerControls, dt, native) {
  match.tick++;
  match.synthEffectsV110 = (match.synthEffectsV110 || []).map(effect => ({ ...effect, life: effect.life - dt }))
    .filter(effect => effect.life > 0).slice(-limits.maxEffects);
  const { player, partner, enemies } = getXenoTrialsCoopActorsV234(match);
  const inputs = { player: playerControls, opponent: partnerControls || {} };
  if (match.phase !== 'active') {
    for (const actor of [player, partner]) native.gateFighter(actor, inputs[actor.controlSideV234]);
    if (match.phase === 'intro') {
      match.phaseTime -= dt;
      if (match.phaseTime <= 0) { match.phase = 'active'; native.event('fight', { round: 1, hordeV180: true, coopV234: true }); }
    }
    return;
  }
  const living = [player, partner].filter(actor => actor.hp > 0);
  if (!living.length) { finish(match, 'opponent', 'coop-ko', native); return; }
  const targets = new Map(enemies.map(enemy => [enemy, nearest(enemy, living)]));
  const sorted = [...enemies].sort((a, b) => distance(a, targets.get(a)) - distance(b, targets.get(b)));
  const engaged = (match.hordeV180.bossFinaleV186
    ? [...sorted.filter(enemy => enemy.attack), ...sorted.filter(enemy => !enemy.attack && enemy.enemyRankV186 === 'boss'),
      ...sorted.filter(enemy => !enemy.attack && enemy.enemyRankV186 !== 'boss')]
    : [...sorted.filter(enemy => enemy.attack), ...sorted.filter(enemy => !enemy.attack)]).slice(0, 2);
  const orders = new Map(engaged.map(enemy => [enemy, targets.get(enemy).x <= enemy.x ? 1 : -1]));
  for (const actor of living) native.fighterStep(actor,
    nearest(actor, enemies) || { ...actor, x: actor.x + actor.facing * 1000 }, inputs[actor.controlSideV234], dt);
  for (const enemy of enemies) {
    const target = targets.get(enemy);
    const canEngage = engaged.includes(enemy) && match.tick >= enemy.spawnTickV180 + limits.spawnGraceTicks;
    let controls = native.cpuInput(enemy, target, dt, canEngage);
    if (!canEngage) controls = { ...controls, light: false, heavy: false, special: false, super: false,
      antiAir: false, signature2: false, signature3: false };
    const previousAttackId = enemy.attack?.id;
    native.fighterStep(enemy, target, controls, dt);
    if (match.hordeV180.bossFinaleV186 && enemy.enemyRankV186 === 'boss'
      && enemy.attack && enemy.attack.id !== previousAttackId) native.bossAttack(enemy);
  }
  for (let a = 0; a < enemies.length; a++) for (let b = a + 1; b < enemies.length; b++) {
    const left = enemies[a].x <= enemies[b].x ? enemies[a] : enemies[b], right = left === enemies[a] ? enemies[b] : enemies[a];
    if (right.x - left.x < 42) {
      const shift = Math.min((42 - (right.x - left.x)) * .5, 35 * dt);
      left.x = Math.max(native.arena.left, left.x - shift); right.x = Math.min(native.arena.right, right.x + shift);
    }
  }
  for (const enemy of engaged) native.resolveBodies(targets.get(enemy), enemy, orders.get(enemy));
  const livingAtStart = native.livingCastes();
  const impacts = [];
  for (const actor of living) native.collectAttack(actor,
    [...enemies].sort((a, b) => Math.abs(a.x - actor.x) - Math.abs(b.x - actor.x)), impacts);
  for (const enemy of enemies) native.collectAttack(enemy, [targets.get(enemy)], impacts);
  native.stepProjectiles(dt, impacts);
  for (const impact of impacts) native.applyImpact(impact);
  native.stepAcid(dt);
  native.deathBursts(livingAtStart);
  for (const actor of [player, partner]) if (actor.hp <= 0 && !actor.eliminatedV234) {
    actor.eliminatedV234 = true; actor.attack = null; actor.guard = false;
    native.clearFighter(actor);
    match.projectiles = match.projectiles.filter(projectile => projectile.ownerInstanceV180 !== actor.instanceIdV180);
    native.event('coop-player-ko-v234', { instanceId: actor.instanceIdV180, controlSide: actor.controlSideV234 });
  }
  match.timeRemaining = Math.max(0, match.timeRemaining - dt);
  const cleared = advanceDirector(match, native);
  if (player.hp <= 0 && partner.hp <= 0) finish(match, 'opponent', 'coop-ko', native);
  else if (cleared) finish(match, 'player', 'coop-cleared', native);
  else if (match.timeRemaining <= 0) finish(match, 'opponent', 'coop-time', native);
}
