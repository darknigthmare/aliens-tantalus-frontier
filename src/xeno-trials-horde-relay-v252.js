import { getXenoTrialsHordeAirflowV255 } from './xeno-trials-horde-airflow-v255.js';
import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsHordeMinigameV213 } from './xeno-trials-horde-minigames-v213.js';

// Fixed deck sockets, independent of camera zoom and fighter silhouette.
// In the -800..1800 arena every pivot is at most 65 units from a live edge.
const halfWidth = 65;
const pads = Object.freeze(Array.from({ length: 10 }, (_, i) => -670 + i * 260));
const pulse = 'horde-relay-v252';

export function getXenoTrialsHordeRelayV252(match) {
  const horde = match?.hordeV180;
  if (!horde || match.phase !== 'active' || match.result || match.coopV234 || match.operationV188
    || match.presentation?.blocksSimulation || !getXenoTrialsHordeMinigameV213(horde.protocolId)) return null;
  const player = match.fighters?.[0];
  if (!player || player.hp <= 0 || match.timeRemaining <= 0) return null;
  const remaining = horde.nextWaveTick - match.tick;
  const incoming = horde.phase === 'intermission';
  const preview = horde.phase === 'active' && horde.remaining === 0 && horde.alive <= 2;
  // The airflow prompt takes priority over a preview, never over an open pad.
  if (preview && getXenoTrialsHordeAirflowV255(match)) return null;
  if (horde.wave < horde.waveCount && (incoming || preview)) {
    const pad = pads.find(x => Math.abs(x - player.x) <= halfWidth) ?? null;
    // fighterStep records the held input after pause/release gating. At
    // exhaustion the physical guard can flicker as stamina crosses 1. The
    // socket still detects the held command, without granting a free block.
    const armed = pad !== null && player.previousInput?.guard === true && player.y === 0
      && !player.attack && !player.movesetV207?.evade && player.stun <= 0;
    return { phase: !incoming ? 'preview' : armed ? 'armed' : 'open',
      pad, pivot: player.x, wave: horde.wave + 1, remainingTicks: incoming ? remaining : null };
  }
  if (horde.phase !== 'active' || horde.wave < 2 || remaining > 0 || remaining <= -120) return null;
  // This short-lived receipt only drives the readout. It grants nothing,
  // including after a checkpoint resume or a replay seek.
  const receipt = match.events?.find(event => event.type === pulse && event.tick === horde.nextWaveTick
    && event.wave === horde.wave && pads.includes(event.pad));
  return { phase: receipt ? 'charged' : 'missed', pad: receipt?.pad ?? null, wave: horde.wave };
}

// The director calls once, on the transition out of intermission, after
// native guard, attack recovery and exhaustion have all been resolved.
export function resolveXenoTrialsHordeRelayV252(match, notify) {
  const relay = getXenoTrialsHordeRelayV252(match);
  if (match.paused || relay?.phase !== 'armed' || relay.remainingTicks !== 0) return;
  const player = match.fighters[0];
  player.stamina = getXenoTrialsFighterV96(player.id).stamina;
  player.specialCooldown = 0;
  notify(pulse, { wave: relay.wave, pad: relay.pad });
}

const messages = {
  fr: {
    preview: 'RECHARGE · GARDE SUR UNE DALLE À L’OUVERTURE',
    open: 'RECHARGE · GARDE SUR UNE DALLE',
    armed: 'DALLE ACTIVE · MAINTENEZ LA GARDE',
    charged: 'ENDURANCE ET SPÉCIALE RECHARGÉES',
    missed: 'RECHARGE MANQUÉE'
  },
  en: {
    preview: 'RECHARGE · GUARD ON A PAD AS THE GATES OPEN',
    open: 'RECHARGE · GUARD ON A PAD',
    armed: 'PAD ACTIVE · KEEP GUARDING',
    charged: 'STAMINA AND SPECIAL RECHARGED',
    missed: 'RECHARGE MISSED'
  }
};

export function getXenoTrialsHordeRelayLabelV252(view, language) {
  return messages[language === 'en' ? 'en' : 'fr'][view.phase];
}

/** Project each socket at its real width, with a fixed-height lip below
 * the feet. No flash, movement, key binding or separate animation clock. */
export function drawXenoTrialsHordeRelayV252(ctx, view, camera, language) {
  const active = view.phase === 'armed' || view.phase === 'charged';
  const light = active ? '#97ffe0' : view.phase === 'missed' ? '#c0cdd1' : '#ffd184';
  const floor = camera.floor + 4;
  const project = x => camera.translateX + camera.zoom * x;
  ctx.save();
  if (view.pivot !== undefined) {
    const half = halfWidth * camera.zoom;
    for (const pad of pads) {
      const x = project(pad);
      if (x + half < 0 || x - half > 1000) continue;
      const selected = pad === view.pad;
      ctx.fillStyle = '#061519';
      ctx.fillRect(x - half, floor, half * 2, 16);
      ctx.fillStyle = selected ? light : '#c48e4b';
      ctx.fillRect(x - half, floor, half * 2, selected ? 5 : 2);
      for (const end of [-1, 1]) ctx.fillRect(x + end * half, floor, -end * 3, 12);
      // Lit contacts flank the player marker. The marker always identifies
      // the tested pivot, even for an asymmetric stance or very wide tail.
      if (selected) for (let i = 1; i < 6; i++) {
        ctx.fillRect(x - half + half * i / 3 - 2, floor + 8, 4, 4);
      }
    }
    const pivot = project(view.pivot);
    ctx.fillStyle = '#f7fffc'; ctx.strokeStyle = '#061519'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(pivot, floor + 2); ctx.lineTo(pivot - 9, floor + 20);
    ctx.lineTo(pivot + 9, floor + 20); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.font = 'bold 19px monospace'; ctx.textAlign = 'center';
  const label = getXenoTrialsHordeRelayLabelV252(view, language);
  const width = label.length * 12 + 44;
  const left = (1000 - width) / 2;
  ctx.fillStyle = '#061519f0'; ctx.fillRect(left, 489, width, 40);
  ctx.fillStyle = light;
  ctx.fillRect(left, 489, 4, 40); ctx.fillRect(left + width - 4, 489, 4, 40);
  ctx.fillText(label, 500, 515);
  if (view.remainingTicks != null) {
    ctx.fillStyle = '#345052'; ctx.fillRect(left, 529, width, 4);
    ctx.fillStyle = light; ctx.fillRect(left, 529, width * view.remainingTicks / 120, 4);
  }
  ctx.restore();
}
