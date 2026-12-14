import { getXenoTrialsOperatorV261 as operator } from './xeno-trials-operators-v261.js';
import { getXenoTrialsHordeGateV213, getXenoTrialsHordeMinigameV213 } from './xeno-trials-horde-minigames-v213.js';
import { getXenoTrialsHordeRelayV252 } from './xeno-trials-horde-relay-v252.js';
import { getXenoTrialsBodyBoundsV105, getXenoTrialsGeometryV105 } from './xeno-trials-geometry-v105.js';
import { clearXenoTrialsMovePoseV207 } from './xeno-trials-moveset-v207.js';
import { clearXenoTrialsParryV208 } from './xeno-trials-defense-v208.js';
import { clearXenoTrialsMovementV210 } from './xeno-trials-movement-v210.js';
import { clearXenoTrialsGroundRecoveryV211 } from './xeno-trials-defense-v211.js';

// Zero-based ingress slot for each non-final detachment. The simulation
// designates one of its existing weak contacts; there is no extra boss.
// A slot survives crossing, player movement, duplicate fighter IDs and reload.
const leaders = new Map([
  ['containment-deck', [0, 2]],
  ['tantalus-cargo', [1, 2]],
  ['reactor-ring', [2, 2, 0]],
  ['xt179-bridge', [1, 2]],
  ['xt179-ship-extraction', [2, 0, 2]],
  ['xt179-hangar', [1, 0]],
  ['xt179-logistics', [0, 1]],
  ['xt179-reactor', [0, 1]],
  ['xt179-colony-utility', [1, 0]],
  ['xt179-archives', [0, 3]],
  ['xt179-proving-ground', [0, 1]]
]);
const duration = Object.freeze({ front: 60, support: 72, flank: 90, rear: 108 });
const receiptType = 'horde-formation-v254';

function formation(match) {
  const horde = match?.hordeV180;
  if (!horde || match.paused || match.result || match.phase !== 'active' || horde.phase !== 'active'
    || horde.wave >= horde.waveCount || match.operationV188
    || !(match.timeRemaining > 0) || !(operator(match)?.hp > 0)) return null;
  const protocol = getXenoTrialsHordeMinigameV213(horde.protocolId);
  const wave = protocol?.waves[horde.wave - 1];
  const slot = leaders.get(protocol?.stageId)?.[horde.wave - 1];
  if (!wave || !Number.isInteger(slot) || slot >= wave.concurrent || horde.waveSpawned < wave.concurrent) return null;
  const gate = getXenoTrialsHordeGateV213(wave, slot);
  const rank = wave.ingressV213 === 'split' ? 'flank' : slot === 0 ? 'front' : slot === wave.concurrent - 1 ? 'rear' : 'support';
  const preceding = horde.serial - horde.waveSpawned;
  return { leaderId: 'horde-' + (preceding + slot + 1), side: gate.side, rank, ticks: duration[rank] };
}

// The director calls before it removes casualties or brings in a replacement.
// Resolve the whole contact batch together: a sweeping first blow that also
// downs another contact counts regardless of the fighters' iteration order.
export function resolveXenoTrialsHordeFormationV254(match, notify) {
  if (match?.hordeV180?.waveKills !== 0) return;
  const mark = formation(match);
  if (!mark || !match.fighters.some(f => f.instanceIdV180 === mark.leaderId && f.hp === 0)) return;
  const affected = [];
  for (const fighter of match.fighters) {
    if (fighter.side !== 'opponent' || fighter.hp <= 0 || fighter.enemyRankV186 === 'boss') continue;
    // Break the current action using native stun, preserving already emitted
    // projectiles, longer incapacitations and every fighter's HP and meter.
    if (fighter.stun >= mark.ticks / 120) continue;
    fighter.stun = mark.ticks / 120;
    fighter.attack = null;
    fighter.guard = false;
    fighter.guardBrokenV147 = false;
    clearXenoTrialsMovePoseV207(fighter);
    clearXenoTrialsMovementV210(fighter);
    clearXenoTrialsGroundRecoveryV211(fighter);
    clearXenoTrialsParryV208(fighter);
    affected.push(fighter.instanceIdV180);
  }
  if (affected.length) notify(receiptType, { wave: match.hordeV180.wave, leaderId: mark.leaderId, affected });
}

function marker(fighter) {
  const geometry = getXenoTrialsGeometryV105(fighter.id, fighter.variant);
  return { x: getXenoTrialsBodyBoundsV105(fighter).center, top: fighter.y + geometry.visibleHeight };
}

export function getXenoTrialsHordeFormationV254(match) {
  if (match?.presentation?.blocksSimulation) return null;
  const mark = formation(match);
  if (!mark) return null;
  const horde = match.hordeV180;
  if (horde.waveKills === 0) {
    const leader = match.fighters.find(f => f.instanceIdV180 === mark.leaderId && f.hp > 0);
    if (!leader) return null;
    return { ...mark, phase: 'marked', ...marker(leader) };
  }
  // A receipt is only a short-lived readout. It never authorizes a stun.
  const receipt = match.events?.find(e => e.type === receiptType && e.wave === horde.wave
    && e.leaderId === mark.leaderId && Array.isArray(e.affected) && e.affected.length > 0 && e.affected.length < horde.concurrent
    && e.tick <= match.tick && match.tick - e.tick < mark.ticks);
  if (!receipt) return null;
  const stunned = match.fighters.filter(f => f.side === 'opponent' && f.hp > 0 && f.stun > 0
    && receipt.affected.includes(f.instanceIdV180)).map(marker);
  return { ...mark, phase: 'broken', affected: receipt.affected.length, stunned, remaining: mark.ticks - (match.tick - receipt.tick) };
}

export function getXenoTrialsHordeFormationLabelV254(view, language) {
  const en = language === 'en';
  if (view.phase === 'broken') return en ? 'FORMATION BROKEN · STUNNED × ' + view.affected
    : 'FORMATION BRISÉE · ÉTOURDIS × ' + view.affected;
  const rank = en ? { front: 'VANGUARD', support: 'SUPPORT', rear: 'REARGUARD', flank: view.side === 'left' ? 'WEST FLANK' : 'EAST FLANK' }
    : { front: 'AVANT-GARDE', support: 'APPUI', rear: 'ARRIÈRE-GARDE', flank: view.side === 'left' ? 'FLANC OUEST' : 'FLANC EST' };
  return rank[view.rank] + (en ? ' · DEFEAT THE LEADER FIRST' : ' · ÉLIMINEZ LE MENEUR EN PREMIER');
}

// No pulse or scrolling text. The double chevron tracks the same body and
// floor as the small health bars, above the full visible height.
export function drawXenoTrialsHordeFormationV254(ctx, match, camera, language) {
  const view = getXenoTrialsHordeFormationV254(match);
  if (!view) return;
  const marked = view.phase === 'marked';
  const tint = marked ? '#ffe28e' : '#92f9dc';
  const dark = '#07151c';
  ctx.save();
  const screenX = x => Math.max(22, Math.min(978, camera.translateX + x * camera.zoom));
  const screenY = top => Math.max(match.hordeV180?.cadenceV256 ? 214 : 164, camera.floor - (top + 10) * camera.zoom - 3);
  if (marked) {
    const x = screenX(view.x), y = screenY(view.top);
    ctx.lineWidth = 2; ctx.strokeStyle = dark; ctx.fillStyle = tint;
    for (const edge of [y - 12, y]) {
      ctx.beginPath();
      ctx.moveTo(x, edge); ctx.lineTo(x - 14, edge - 8); ctx.lineTo(x - 14, edge - 16);
      ctx.lineTo(x, edge - 9); ctx.lineTo(x + 14, edge - 16); ctx.lineTo(x + 14, edge - 8);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  } else {
    // At wide zoom two contacts can share a silhouette. Separate their
    // indicators horizontally, keeping the group centred above the actors.
    const marks = view.stunned.map(({ x, top }) => ({ x: screenX(x), y: screenY(top) }))
      .sort((a, b) => a.x - b.x);
    let nextFree = 18;
    for (let start = 0, end; start < marks.length; start = end) {
      end = start + 1;
      while (end < marks.length && marks[end].x - marks[end - 1].x < 34) end++;
      const span = 34 * (end - start - 1);
      const centre = (marks[start].x + marks[end - 1].x) / 2;
      const left = Math.max(nextFree, Math.min(982 - 34 * (marks.length - start - 1), centre - span / 2));
      nextFree = left + span + 34;
      for (let i = start; i < end; i++) {
        const x = left + (i - start) * 34, y = marks[i].y;
        ctx.fillStyle = dark; ctx.fillRect(x - 16, y - 22, 32, 22);
        ctx.strokeStyle = tint; ctx.lineWidth = 3; ctx.beginPath();
        for (let offset = -8; offset <= 8; offset += 8) {
          ctx.moveTo(x + offset - 2, y - 9); ctx.lineTo(x + offset + 2, y - 18);
        }
        ctx.stroke();
        ctx.fillStyle = tint; ctx.fillRect(x - 14, y - 5, 28 * view.remaining / view.ticks, 3);
      }
    }
  }
  // Leave the existing recharge prompt and its arrival receipt unobstructed.
  if (!getXenoTrialsHordeRelayV252(match)) {
    const label = getXenoTrialsHordeFormationLabelV254(view, language);
    const width = label.length * 12 + 44, left = (1000 - width) / 2;
    ctx.fillStyle = dark;
    ctx.fillRect(left, 489, width, 40);
    ctx.fillStyle = tint;
    ctx.fillRect(left, 489, 4, 40); ctx.fillRect(left + width - 4, 489, 4, 40);
    ctx.font = 'bold 19px monospace'; ctx.textAlign = 'center';
    ctx.fillText(label, 500, 515);
    if (!marked) ctx.fillRect(left, 529, width * view.remaining / view.ticks, 4);
  }
  ctx.restore();
}
