import { getXenoTrialsOperatorV261 as operator, getXenoTrialsOperatorsV261 as operators } from './xeno-trials-operators-v261.js';
import { getXenoTrialsHordeGateV213, getXenoTrialsHordeMinigameV213 } from './xeno-trials-horde-minigames-v213.js';
import { getXenoTrialsBodyBoundsV105, XENO_TRIALS_ARENA_V105 as arena } from './xeno-trials-geometry-v105.js';

// After the last reserve enters, the director leaves its next admission
// tick fixed. The lock equalises 48 ticks later, after the V254 signal.
// Hold off until four seconds into a finale to let V253 finish first.
const warningTicks = 120, activeTicks = 144;
const reach = 620, clearance = 42;
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

function cycle(match) {
  const horde = match?.hordeV180;
  if (!horde || horde.phase !== 'active' || horde.remaining !== 0 || !horde.alive
    || match.paused || match.result || match.phase !== 'active' || !(match.timeRemaining > 0)
    || match.operationV188 || !(operator(match)?.hp > 0)
    || !Number.isSafeInteger(horde.nextSpawnTick) || !Number.isSafeInteger(horde.nextWaveTick)) return null;
  const first = Math.max(horde.nextSpawnTick + 48, horde.nextWaveTick + (horde.wave === horde.waveCount ? 480 : 120));
  const activationTick = first + warningTicks, endTick = activationTick + activeTicks;
  if (match.tick < first || match.tick >= endTick) return null;
  const wave = getXenoTrialsHordeMinigameV213(horde.protocolId)?.waves[horde.wave - 1];
  if (!wave || horde.waveSpawned !== wave.total || wave.total <= wave.concurrent) return null;
  const gate = getXenoTrialsHordeGateV213(wave, wave.total - 1).side;
  return { wave: horde.wave, gate, activationTick, endTick };
}

function control(player) {
  // Read the held command after release gating, like a V252 pad. At low
  // stamina the physical guard toggles repeatedly. The vent stays steady
  // without granting a block. Impacts still interrupt steering immediately.
  if (!player.previousInput?.guard || player.rearmControls?.guard || player.attack || player.y !== 0
    || player.stun > 0 || player.groundRecoveryV211 || player.parryV208?.started || player.movesetV207?.evade) return 'neutral';
  return player.movesetV207?.low ? 'pull' : 'push';
}

// Calculate from the inner body edge, not the tail or feet. No pulling
// through the operator or out of the arena. Existing attacks, airborne
// paths, evasions, knockdowns and boss footing take priority over the vent.
function controller(match, gate) {
  const team = operators(match);
  // A shared fan has one direction per step. The nearer active guard on
  // the boosted side gets priority, with stable slot order on a tie.
  const steering = team.filter(actor => control(actor) !== 'neutral');
  return steering.sort((a, b) => gate === 'right' ? b.x - a.x : a.x - b.x)[0] ?? team[0];
}

function displacement(player, body, enemy, gate, mode) {
  if (enemy.side !== 'opponent' || enemy.hp <= 0 || enemy.enemyRankV186 === 'boss' || enemy.y !== 0
    || enemy.attack || enemy.stun > 0 || enemy.movesetV207?.evade || enemy.groundRecoveryV211) return 0;
  const sign = enemy.x >= player.x ? 1 : -1;
  const other = getXenoTrialsBodyBoundsV105(enemy);
  const gap = sign > 0 ? other.left - body.right : body.left - other.right;
  if (gap >= reach || (mode === 'pull' && gap <= clearance)) return 0;
  const stronger = sign === (gate === 'right' ? 1 : -1);
  const distance = mode === 'pull' ? -Math.min(stronger ? 3 : 2, gap - clearance)
    : Math.min(stronger ? 4 : 3, reach - gap);
  return clamp(enemy.x + sign * distance, arena.left, arena.right) - enemy.x;
}

/** Called exactly once per fixed step after native collisions, impacts and
 * removal of casualties. No event, DOM flag or extra save field drives it. */
export function advanceXenoTrialsHordeAirflowV255(match, notify) {
  const timing = cycle(match);
  if (!timing) return;
  if (match.tick === timing.activationTick - warningTicks) notify('horde-airflow-warning-v255', timing);
  if (match.tick < timing.activationTick) return;
  const player = controller(match, timing.gate), mode = control(player);
  let affected = 0;
  if (mode !== 'neutral') {
    const body = getXenoTrialsBodyBoundsV105(player);
    const partner = match.coopV234 && operators(match).find(a => a !== player && a.y === 0);
    const barrier = partner && getXenoTrialsBodyBoundsV105(partner);
    for (const enemy of match.fighters) {
      let delta = displacement(player, body, enemy, timing.gate, mode);
      if (delta && barrier && (partner.x - enemy.x) * delta > 0) {
        const bounds = getXenoTrialsBodyBoundsV105(enemy);
        const room = delta > 0 ? barrier.left - bounds.right : bounds.left - barrier.right;
        delta = Math.sign(delta) * Math.min(Math.abs(delta), Math.max(0, room));
      }
      if (delta) { enemy.x += delta; affected++; }
    }
  }
  if (match.tick === timing.activationTick) notify('horde-airflow-v255', { ...timing, mode, affected });
}

export function getXenoTrialsHordeAirflowV255(match) {
  if (match?.presentation?.blocksSimulation) return null;
  const timing = cycle(match);
  if (!timing) return null;
  const player = controller(match, timing.gate), body = getXenoTrialsBodyBoundsV105(player);
  const warning = match.tick < timing.activationTick;
  return { ...timing, phase: warning ? 'warning' : 'active', mode: control(player),
    remaining: (warning ? timing.activationTick : timing.endTick) - match.tick,
    ...(match.coopV234 && control(player) !== 'neutral' ? { slot: player.controlSideV234 } : {}),
    left: body.left, right: body.right };
}

export function getXenoTrialsHordeAirflowLabelV255(view, language) {
  const en = language === 'en', warning = view.phase === 'warning';
  const gate = view.gate === 'left' ? en ? 'WEST' : 'OUEST' : en ? 'EAST' : 'EST';
  return en ? `Airflow ${warning ? 'incoming' : 'active'}. Stronger on the ${gate} side. High guard pushes, low guard pulls.`
    : `Souffle ${warning ? 'imminent' : 'actif'}. Plus fort à l’${gate.toLowerCase()}. La garde haute repousse, la garde basse attire.`;
}

const high = '#ffcf83', low = '#82ecdb', pale = '#c8e6f6', dark = '#09171e';
function lane(ctx, origin, edge, side, view, reducedMotion) {
  const strong = view.gate === (side === 1 ? 'right' : 'left');
  const active = view.phase === 'active' && view.mode !== 'neutral';
  const tint = !active ? pale : view.mode === 'push' ? high : low;
  const direction = view.mode === 'pull' ? -side : side;
  const width = Math.abs(edge - origin);
  if (width < 1) return;
  ctx.fillStyle = dark; ctx.fillRect(origin, 459, edge - origin, 19);
  ctx.fillStyle = tint;
  ctx.fillRect(origin, 459, edge - origin, strong ? 3 : 1);
  ctx.fillRect(origin, 459, side * 3, 19);
  ctx.fillRect(edge, 459, -side * 3, 19);
  ctx.strokeStyle = tint;
  ctx.lineWidth = strong ? 3 : 2;
  const offset = active && !reducedMotion ? (activeTicks - view.remaining) % 36 : 0;
  ctx.beginPath();
  for (let p = 12 + offset; p < width - 8; p += 36) {
    const x = (direction === side ? origin : edge) + p * direction;
    ctx.moveTo(x - direction * 5, 465);
    if (active) ctx.lineTo(x + direction * 3, 470);
    ctx.lineTo(x - direction * 5, 475);
  }
  ctx.stroke();
}

export function drawXenoTrialsHordeAirflowV255(ctx, match, camera, language, reducedMotion = false) {
  const view = getXenoTrialsHordeAirflowV255(match);
  if (!view) return;
  const en = language === 'en', warning = view.phase === 'warning';
  const project = x => clamp(camera.translateX + x * camera.zoom, 16, 984);
  const gate = view.gate === 'left' ? en ? 'WEST' : 'OUEST' : en ? 'EAST' : 'EST';
  const tenths = Math.ceil(view.remaining / 12);
  const time = Math.floor(tenths / 10) + (en ? '.' : ',') + tenths % 10 + ' s';
  const title = en ? (warning ? 'VENT IN' : 'AIRFLOW') : (warning ? 'SOUFFLE DANS' : 'SOUFFLE');
  ctx.save();
  for (const sign of [-1, 1]) {
    const origin = clamp(sign < 0 ? view.left : view.right, arena.left, arena.right);
    const edge = clamp(origin + sign * reach, arena.left, arena.right);
    lane(ctx, project(origin), project(edge), sign, view, reducedMotion);
  }
  ctx.fillStyle = dark; ctx.fillRect(85, 484, 830, 50);
  ctx.textAlign = 'center';
  ctx.fillStyle = pale;
  ctx.font = 'bold 17px monospace';
  const slot = view.slot ? (en ? 'P' : 'J') + (view.slot === 'player' ? '1 · ' : '2 · ') : '';
  ctx.fillText(slot + title + ' ' + time, 500, 504);
  ctx.font = 'bold 15px monospace';
  ctx.fillText((en ? 'BOOST · ' : 'DÉBIT + · ') + gate, 500, 524);
  ctx.font = 'bold 18px monospace';
  for (const [x, mode, tint, label] of [[94, 'push', high, en ? 'HIGH GUARD · PUSH' : 'GARDE HAUTE · REPOUSSER'],
    [625, 'pull', low, en ? 'LOW GUARD · PULL' : 'GARDE BASSE · ATTIRER']]) {
    const selected = view.mode === mode;
    ctx.fillStyle = selected ? tint : '#162933';
    ctx.fillRect(x, 490, 281, 38);
    ctx.fillStyle = selected ? dark : tint;
    ctx.fillRect(x, 490, 4, 38);
    ctx.fillText(label, x + 141, 515);
  }
  ctx.fillStyle = '#29434e'; ctx.fillRect(85, 534, 830, 4);
  ctx.fillStyle = pale; ctx.fillRect(85, 534, 830 * view.remaining / (warning ? warningTicks : activeTicks), 4);
  ctx.restore();
}
