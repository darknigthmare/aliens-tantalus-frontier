import { getXenoTrialsOperatorV261 as operator, getXenoTrialsOperatorsV261 as operators } from './xeno-trials-operators-v261.js';
import { getXenoTrialsHordeMinigameV213 } from './xeno-trials-horde-minigames-v213.js';
import { XENO_TRIALS_MOVE_CONTROLS_V207 } from './xeno-trials-moveset-v207.js';

// One pressure discharge in the last wave. V252 owns the first second of
// that wave. Both events read the same saved opening tick at 120 Hz.
const warningTicks = 240, dischargeAge = 120 + warningTicks, resultTicks = 108;
const receiptType = 'horde-purge-v253';
const vents = Object.freeze([-700, -300, 100, 500, 900, 1300, 1700]);
const dangerRadius = 120, valveRadius = 56, maximumDrain = 12;
const crouchControl = 1 << XENO_TRIALS_MOVE_CONTROLS_V207.indexOf('crouch');

function dischargeTick(match) {
  const horde = match?.hordeV180;
  if (!horde || match.phase !== 'active' || horde.phase !== 'active' || match.result
    || match.operationV188 || !(match.timeRemaining > 0) || !(operator(match)?.hp > 0)
    || horde.wave !== horde.waveCount || !Number.isSafeInteger(horde.nextWaveTick) || horde.nextWaveTick <= 0
    || !getXenoTrialsHordeMinigameV213(horde.protocolId)) return null;
  return horde.nextWaveTick + dischargeAge;
}

function position(player) {
  const vent = vents.find(center => Math.abs(player.x - center) <= dangerRadius);
  if (vent === undefined || player.y > 0) return 'safe';
  if (Math.abs(player.x - vent) > valveRadius) return 'exposed';
  // A low strike can leave its pose for one tick as recovery ends. Check
  // the held, rearmed command too, without accepting a rolling retreat.
  const moves = player.movesetV207;
  return moves?.low && (moves.held & ~moves.rearm & crouchControl) && !player.attack && !moves.evade && player.stun <= 0
    ? 'reversing' : 'valve';
}

/** Only the director resolves the pulse. No saved event or rendered flag
 * authorizes a drain. The current attack and any projectiles keep travelling. */
export function resolveXenoTrialsHordePurgeV253(match, notify) {
  if (match.paused || match.tick !== dischargeTick(match)) return;
  const team = operators(match);
  const reversed = team.some(actor => position(actor) === 'reversing');
  const exposed = team.filter(actor => position(actor) !== 'safe');
  let affected = 0, drain = 0;
  if (reversed) {
    for (const enemy of match.fighters) {
      if (enemy.side !== 'opponent' || enemy.enemyRankV186 === 'boss' || enemy.hp <= 0) continue;
      enemy.stamina = 0;
      affected++;
    }
  } else for (const actor of exposed) {
    const loss = Math.min(maximumDrain, Math.floor(actor.stamina));
    actor.stamina -= loss;
    drain = Math.max(drain, loss);
  }
  notify(receiptType, { outcome: reversed ? 'reversed' : exposed.length ? 'drained' : 'avoided',
    drain, affected });
}

export function getXenoTrialsHordePurgeV253(match) {
  const tick = dischargeTick(match);
  if (tick === null || match.paused || match.presentation?.blocksSimulation) return null;
  const remaining = tick - match.tick;
  if (remaining > warningTicks || remaining <= -resultTicks) return null;
  if (remaining > 0) {
    const team = operators(match);
    const actor = team.find(a => position(a) === 'reversing') ?? team.find(a => position(a) !== 'safe') ?? team[0];
    return { phase: 'warning', remaining, pivot: actor.x, position: position(actor),
      ...(match.coopV234 ? { slot: actor.controlSideV234 } : {}) };
  }
  const receipt = match.events?.find(event => event.type === receiptType && event.tick === tick);
  if (!receipt || !['reversed', 'avoided', 'drained'].includes(receipt.outcome)
    || !Number.isInteger(receipt.drain) || receipt.drain < 0 || receipt.drain > maximumDrain
    || !Number.isInteger(receipt.affected) || receipt.affected < 0 || receipt.affected > match.hordeV180.concurrent) return null;
  return { phase: receipt.outcome, age: match.tick - tick, affected: receipt.affected, drain: receipt.drain };
}

const instructions = {
  fr: {
    safe: 'HORS ZONE',
    exposed: 'QUITTEZ LA GRILLE OU SAUTEZ',
    valve: 'VANNE · ACCROUPISSEZ-VOUS POUR INVERSER',
    reversing: 'VANNE · RESTEZ ACCROUPI'
  },
  en: {
    safe: 'CLEAR OF VENTS',
    exposed: 'CLEAR THE VENT OR JUMP',
    valve: 'VALVE · CROUCH TO REVERSE',
    reversing: 'VALVE · STAY CROUCHED'
  }
};

export function getXenoTrialsPurgeNoticeV253(view, language) {
  const en = language === 'en';
  if (view.phase === 'warning') return en
    ? 'Purge imminent. Clear the vents or crouch on a valve.'
    : 'Purge imminente. Évitez les grilles ou accroupissez-vous sur une vanne.';
  if (view.phase === 'avoided') return en ? 'PURGE AVOIDED' : 'PURGE ÉVITÉE';
  if (view.phase === 'drained' && !view.drain) return en ? 'PURGE · STAMINA ALREADY DEPLETED' : 'PURGE · ENDURANCE DÉJÀ ÉPUISÉE';
  if (view.phase === 'drained') return en ? `PURGE · −${view.drain} STAMINA` : `PURGE · −${view.drain} ENDURANCE`;
  if (!view.affected) return en ? 'PURGE REVERSED · NO TROOPS EXPOSED' : 'PURGE INVERSÉE · AUCUNE TROUPE EXPOSÉE';
  return en ? `PURGE REVERSED · TROOPS EXHAUSTED × ${view.affected}`
    : `PURGE INVERSÉE · TROUPES ÉPUISÉES × ${view.affected}`;
}

// The physical bands project into a narrow strip under the feet. Hatching
// marks the entire exposed width. Double braces identify the reversible core.
function drawVent(ctx, x, y, zoom, view, reducedMotion) {
  const width = dangerRadius * zoom, core = valveRadius * zoom;
  if (x + width < 0 || x - width > 1000) return;
  const selected = view.screenX !== null && Math.abs(x - view.screenX) <= core;
  const reversed = view.phase === 'reversed' || selected && view.position === 'reversing';
  const tint = reversed ? '#7ef2d0' : '#ff995e';
  ctx.fillStyle = '#091319';
  ctx.fillRect(x - width, y, 2 * width, 19);
  ctx.strokeStyle = tint;
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let left = x - width + 2; left < x + width - 7; left += 11) {
    ctx.moveTo(left, y + 16); ctx.lineTo(left + 6, y + 6);
  }
  ctx.stroke();
  ctx.fillStyle = tint;
  ctx.fillRect(x - width, y, 2 * width, 3);
  ctx.fillStyle = reversed ? '#195849' : '#14292f';
  ctx.fillRect(x - core, y, 2 * core, 19);
  ctx.fillStyle = selected || reversed ? '#f2fff6' : '#8dd8db';
  for (const edge of [-1, 1]) {
    ctx.fillRect(x + edge * core, y, -edge * 3, 19);
    ctx.fillRect(x + edge * core, y + 16, -edge * Math.min(core, 10), 3);
  }
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 4); ctx.lineTo(x + 8, y + 4); ctx.lineTo(x, y + 13); ctx.closePath(); ctx.fill();
  if (view.age === undefined || reducedMotion || view.age >= 48) return;
  // The purge has no lingering collider. Local vapor recedes as the outcome
  // stays legible, without a screen flash, camera motion or random particles.
  const strength = 1 - view.age / 48;
  for (const edge of [-1, 1]) {
    const jet = x + edge * (width + core) / 2;
    const radius = (width - core) / 3;
    const top = y - (reversed ? strength : 1 - strength) * 42 - 12;
    ctx.fillStyle = tint;
    ctx.globalAlpha = .18 * strength;
    ctx.beginPath(); ctx.moveTo(jet - radius, y); ctx.lineTo(jet - radius * 1.5, top);
    ctx.lineTo(jet + radius * 1.5, top); ctx.lineTo(jet + radius, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e2f6ed';
    for (let i = 0; i < 4; i++) {
      const progress = (i + 1) / 4;
      ctx.globalAlpha = (.24 - .14 * progress) * strength;
      ctx.beginPath();
      ctx.ellipse(jet + edge * radius * Math.sin(i * 3.5 + strength * 3) * .55,
        y + (top - y) * progress, radius * (.55 + progress), 2 + progress * 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

export function drawXenoTrialsHordePurgeV253(ctx, view, camera, language, reducedMotion = false) {
  const en = language === 'en', warning = view.phase === 'warning';
  const tint = view.phase === 'reversed' || ['safe', 'reversing'].includes(view.position) || view.phase === 'avoided'
    ? '#99ffda' : '#ffb27c';
  const floor = camera.floor + 4;
  const project = x => camera.translateX + x * camera.zoom;
  ctx.save();
  const projected = { ...view, screenX: warning ? project(view.pivot) : null };
  for (const vent of vents) drawVent(ctx, project(vent), floor, camera.zoom, projected, reducedMotion);
  let label;
  if (warning) {
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#071819'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(projected.screenX, floor + 12); ctx.lineTo(projected.screenX - 9, floor + 27);
    ctx.lineTo(projected.screenX + 9, floor + 27); ctx.closePath(); ctx.fill(); ctx.stroke();
    const tenths = Math.ceil(view.remaining / 12);
    const time = `${Math.floor(tenths / 10)}${en ? '.' : ','}${tenths % 10}`;
    const slot = view.slot ? (en ? 'P' : 'J') + (view.slot === 'player' ? '1 · ' : '2 · ') : '';
    label = `${slot}PURGE  ${time} s   /   ${instructions[en ? 'en' : 'fr'][view.position]}`;
  } else label = getXenoTrialsPurgeNoticeV253(view, language);
  const width = label.length * 12 + 44, left = (1000 - width) / 2;
  ctx.fillStyle = '#071319ef'; ctx.fillRect(left, 492, width, 37);
  ctx.fillStyle = tint;
  ctx.font = 'bold 19px monospace'; ctx.textAlign = 'center';
  ctx.fillText(label, 500, 517);
  if (warning) ctx.fillRect(left, 529, width * view.remaining / warningTicks, 4);
  ctx.restore();
}
