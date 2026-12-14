import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsBodyBoundsV105 } from './xeno-trials-geometry-v105.js';
import { getXenoTrialsHurtBoundsV207, getXenoTrialsStrikeBandV207 } from './xeno-trials-moveset-v207.js';

// A receipt is already bounded by the engine's event ring. Keep presentation
// data off its wire format, including the strict V208 parry evidence.
const contacts = new WeakMap();

export function getXenoTrialsImpactV255(event) {
  return contacts.get(event) ?? null;
}

export function rememberXenoTrialsImpactV255(event, contact) {
  if (contact) contacts.set(event, contact);
}

// Replay seeks resimulate events and then hand detached snapshots to the
// renderer. Only the engine's own fresh JSON clone inherits the immutable data.
export function copyXenoTrialsImpactsV255(events, copies) {
  if (!events || !copies) return;
  for (let i = 0; i < events.length; i++) {
    const contact = contacts.get(events[i]);
    if (contact && copies[i]?.id === events[i].id) contacts.set(copies[i], contact);
  }
}

// Called before pushback, loss of crouch, or a forced get-up. Y is height
// above the arena floor. Repeated exposure ticks are not new strike contacts.
export function describeXenoTrialsImpactV255(match, impact) {
  const { from, to, spec, direction, projectileV255, meleeAttackIdV208: attackId } = impact;
  if (spec.continuousV152 || spec.continuousV153 || (!attackId && !projectileV255)) return null;
  const target = getXenoTrialsHurtBoundsV207(to);
  let kind = 'projectile', x = direction > 0 ? target.left : target.right, y = projectileV255?.y;
  if (!projectileV255) {
    // The other half of a trade or a resolved clash may have cleared attack.
    kind = from.attack?.id === attackId ? from.attack.kind
      : match.events.findLast(row => row.type === 'attack' && row.id === attackId + 1 && row.side === from.side)?.kind;
    if (!kind) return null;
    const source = getXenoTrialsBodyBoundsV105(from), band = getXenoTrialsStrikeBandV207(source, spec);
    const low = Math.max(target.bottom, band.bottom), high = Math.min(target.top, band.top);
    // A straight reaches shoulder level. Sweeps and launches already carry
    // their own narrow vertical bands. At range the cue stops on the near edge.
    y = low + (high - low) * (kind === 'light' ? .74 : .6);
    const face = direction > 0 ? source.right : source.left;
    const reach = (spec.reach || 0) * getXenoTrialsFighterV96(from.id).reach;
    const overlap = Math.max(0, reach - (x - face) * direction);
    x += direction * Math.min(target.width * .42, overlap * .72);
  }
  return Object.freeze({ kind, style: projectileV255?.style ?? null, sourceId: from.id, targetId: to.id,
    direction, x, y: Math.max(target.bottom, Math.min(target.top, y)),
    height: target.height, round: match.round, passes: match.stageLinksV239?.passes ?? 0 });
}
