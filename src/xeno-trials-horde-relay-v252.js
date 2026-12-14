import { addXenoTrialsSuperMeterV148 } from './xeno-trials-supers-v148.js';
import { getXenoTrialsOperatorV261 as operator, getXenoTrialsOperatorsV261 as operators } from './xeno-trials-operators-v261.js';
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
  if (!horde || match.phase !== 'active' || match.result || match.operationV188
    || match.presentation?.blocksSimulation || !getXenoTrialsHordeMinigameV213(horde.protocolId)) return null;
  const player = operator(match);
  if (!player || player.hp <= 0 || match.timeRemaining <= 0) return null;
  const remaining = horde.nextWaveTick - match.tick;
  const incoming = horde.phase === 'intermission';
  const preview = horde.phase === 'active' && horde.remaining === 0 && horde.alive <= 2;
  // The airflow prompt takes priority over a preview, never over an open pad.
  if (preview && getXenoTrialsHordeAirflowV255(match)) return null;
  if (horde.wave < horde.waveCount && (incoming || preview)) {
    // Use the held command after pause gating, even when exhausted.
    const contacts = operators(match).map(actor => {
      const pad = pads.find(x => Math.abs(x - actor.x) <= halfWidth) ?? null;
      const armed = pad !== null && actor.previousInput?.guard === true && actor.y === 0
        && !(match.coopV234 && actor.rearmControls?.guard) && !actor.attack && !actor.movesetV207?.evade && actor.stun <= 0;
      return { pad, armed, pivot: actor.x, slot: actor.controlSideV234 };
    });
    const { pad, pivot, armed } = contacts.find(c => c.armed) ?? contacts.find(c => c.pad !== null) ?? contacts[0];
    const linkedV261 = new Set(contacts.filter(c => c.armed).map(c => c.pad)).size === 2;
    return { phase: !incoming ? 'preview' : armed ? 'armed' : 'open',
      ...(match.coopV234 ? { contacts, linkedV261 } : {}), pad, pivot,
      wave: horde.wave + 1, remainingTicks: incoming ? remaining : null };
  }
  if (horde.phase !== 'active' || horde.wave < 2 || remaining > 0 || remaining <= -120) return null;
  // This short-lived receipt only drives the readout. It grants nothing,
  // including after a checkpoint resume or a replay seek.
  const receipt = match.events?.find(event => event.type === pulse && event.tick === horde.nextWaveTick
    && event.wave === horde.wave && pads.includes(event.pad));
  return { phase: receipt ? 'charged' : 'missed', pad: receipt?.pad ?? null, wave: horde.wave,
    ...(match.coopV234 ? { linkedV261: receipt?.linkedV261 === true, slots: receipt?.slots } : {}) };
}

// The director calls once, on the transition out of intermission, after
// native guard, attack recovery and exhaustion have all been resolved.
export function resolveXenoTrialsHordeRelayV252(match, notify) {
  const relay = getXenoTrialsHordeRelayV252(match);
  if (match.paused || relay?.phase !== 'armed' || relay.remainingTicks !== 0) return;
  const slots = [];
  for (const actor of operators(match)) {
    if (relay.contacts && !relay.contacts.some(c => c.slot === actor.controlSideV234 && c.armed)) continue;
    actor.stamina = getXenoTrialsFighterV96(actor.id).stamina;
    actor.specialCooldown = 0;
    if (relay.linkedV261) addXenoTrialsSuperMeterV148(actor, 12);
    slots.push(actor.controlSideV234);
  }
  notify(pulse, { wave: relay.wave, pad: relay.pad,
    ...(match.coopV234 ? { slots, linkedV261: relay.linkedV261 } : {}) });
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
  const en = language === 'en';
  if (view.linkedV261 && view.phase === 'charged') return en ? 'LINKED · BOTH RECHARGED · +12 SUPER' : 'LIAISON · DUO RECHARGÉ · +12 SUPER';
  if (view.phase === 'charged' && view.slots?.length === 1)
    return (en ? 'P' : 'J') + (view.slots[0] === 'player' ? 1 : 2) + (en ? ' · RECHARGED' : ' · RECHARGE RÉUSSIE');
  if (view.contacts?.length === 2) return view.linkedV261
    ? en ? 'LINKED · HOLD GUARD' : 'LIAISON · MAINTENEZ LA GARDE'
    : en ? 'GUARD ON TWO SEPARATE PADS · +12 SUPER' : 'GARDE SUR DEUX DALLES DISTINCTES · +12 SUPER';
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
      const selected = view.contacts ? view.contacts.some(c => c.pad === pad) : pad === view.pad;
      const lit = !view.contacts || view.contacts.some(c => c.pad === pad && c.armed);
      ctx.fillStyle = '#061519';
      ctx.fillRect(x - half, floor, half * 2, 16);
      ctx.fillStyle = selected ? lit ? light : '#ffd184' : '#c48e4b';
      ctx.fillRect(x - half, floor, half * 2, selected ? 5 : 2);
      for (const end of [-1, 1]) ctx.fillRect(x + end * half, floor, -end * 3, 12);
      // Lit contacts flank the player marker. The marker always identifies
      // the tested pivot, even for an asymmetric stance or very wide tail.
      if (selected) for (let i = 1; i < 6; i++) {
        ctx.fillRect(x - half + half * i / 3 - 2, floor + 8, 4, 4);
      }
    }
    for (const contact of view.contacts ?? [view]) {
      const pivot = project(contact.pivot);
      ctx.fillStyle = contact.slot === 'opponent' ? '#96d3ff' : '#f7fffc';
      ctx.strokeStyle = '#061519'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(pivot, floor + 2); ctx.lineTo(pivot - 9, floor + 20);
      ctx.lineTo(pivot + 9, floor + 20); ctx.closePath(); ctx.fill(); ctx.stroke();
      if (contact.slot) {
        ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#061519';
        ctx.fillText(contact.slot === 'player' ? '1' : '2', pivot, floor + 19);
      }
    }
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
