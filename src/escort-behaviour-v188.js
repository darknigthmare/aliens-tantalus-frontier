// V188 — escorted civilians keep their nerves only so long (bible §38.10): they walk, stop, crouch when a creature is
// close or a shot leaves near them, then get up and hurry on. One reader for every mission that leads people.
// The rule of each mission is untouched: who takes them, how long it lasts, where they are safe, what the count is worth.
// Fear costs little time by construction: `crouchMax` seconds at most, never again before `calm` seconds, `budget`
// seconds in all (`limitShare` of the time given when a mission counts it), and the hurried walk that follows gives most
// of it back. It breaks off when the marine moves away. Every value is [PROPOSÉ]. Nothing is saved: a resumed or
// restarted escort starts standing. Deterministic: no random number, the reaction delay comes from the rank.
import { createCivilianBodyV188, stepCivilianBodyV188, drawCivilianBodyV188, civilianHandV188, civilianSkeletonV188 } from './civilian-rig-v188.js';
import { drawColonyCivilianV188, colonyCivilianPictureV188 } from './colony-level-art-v188.js';

export const ESCORT_NERVES_V188 = Object.freeze({ near: 230, level: 90, shot: 420, memory: .6, react: .09, crouchMin: .8, crouchMax: 2.2, calm: 5.5, hurry: 1.28, hurrySeconds: 4, budget: 16, limitShare: .07, breakAway: 340 });
export const CARRIED_V188 = Object.freeze({ litter: 60, crate: 46, bed: 9 });
const N = ESCORT_NERVES_V188, centre = actor => actor.x + (actor.w || 0) / 2, feet = actor => actor.y + (actor.h || 0);
const minds = new WeakMap(), bodies = new WeakMap();
const freshMind = () => ({ mode: 'calm', clock: 0, rest: 0, spent: 0, alarm: 0 });
export const escortMindV188 = person => { if (!minds.has(person)) minds.set(person, freshMind()); return minds.get(person); };
export const escortBodyV188 = person => { if (!bodies.has(person)) bodies.set(person, createCivilianBodyV188(person.x, person.facing || 1)); return bodies.get(person); };

/** Pure: one step of the nerves. Returns the pace: 0 crouched, 1 walking, `hurry` just after a fright. */
export function stepNervesV188(mind, { dt, alarm = false, gap = 0, rank = 0, budget = N.budget }) {
  if (mind.mode === 'crouch') {
    mind.clock += dt; mind.spent += dt;
    if (mind.clock >= N.crouchMax || mind.spent >= budget || gap > N.breakAway || (!alarm && mind.clock >= N.crouchMin)) Object.assign(mind, { mode: 'hurry', clock: 0, rest: N.calm, alarm: 0 });
    return mind.mode === 'crouch' ? 0 : N.hurry;
  }
  mind.rest = Math.max(0, mind.rest - dt);
  if (mind.mode === 'hurry' && (mind.clock += dt) >= N.hurrySeconds) Object.assign(mind, { mode: 'calm', clock: 0 });
  mind.alarm = alarm && !mind.rest && mind.spent < budget && gap <= N.breakAway ? mind.alarm + dt : 0;
  if (mind.alarm > rank * N.react) { Object.assign(mind, { mode: 'crouch', clock: 0, alarm: 0 }); return 0; }
  return mind.mode === 'hurry' ? N.hurry : 1;
}
/** What frightens someone standing at x: a living creature close by on the same level, or a shot. */
export function escortAlarmV188(engine, x, y) {
  if ((engine.enemies || []).some(enemy => enemy.alive && !enemy.dormant && !(enemy.annexGraceV188 > 0 || enemy.addedGraceV188 > 0 || enemy.colonyGraceV188 > 0 || enemy.storyQuaiNordGraceV188 > 0) && Math.abs(centre(enemy) - x) < N.near && Math.abs(feet(enemy) - y) < N.level)) return 'creature';
  const now = Number(engine.mission?.elapsed) || 0, heard = engine.escortShotsV188 ||= { count: null, at: -99, x: 0 };
  const shooters = [engine.player, engine.coopEnabled ? engine.coop : null, ...(engine.activeSquadActors?.() || [])].filter(Boolean), count = shooters.reduce((sum, actor) => sum + (Number(actor.shots) || 0), 0);
  if (heard.count !== null && count > heard.count) { heard.at = now; const actor = shooters.find(item => item.fireClock > 0 || item.v52FireClock > 0) || engine.player; heard.x = actor ? centre(actor) : x; }
  heard.count = count;
  return now - heard.at < N.memory && now >= heard.at && Math.abs(heard.x - x) < N.shot ? 'shot' : null;
}

/** The pace of one person for this step. `steady`: a synthetic does not flinch. */
export function escortPaceV188(engine, person, { dt, rank = 0, feetY, limit = 0, steady = false }) {
  const mind = escortMindV188(person), actor = engine.player;
  if (steady || !(dt > 0)) return 1;
  if (mind.at === engine.mission?.elapsed && mind.pace !== undefined) return mind.pace; // a carried group shares one mind
  mind.at = engine.mission?.elapsed;
  return mind.pace = stepNervesV188(mind, { dt, rank, alarm: Boolean(escortAlarmV188(engine, person.x, feetY)), gap: actor ? Math.abs(centre(actor) - person.x) : 0, budget: limit ? Math.min(N.budget, limit * N.limitShare) : N.budget });
}

/** Two bearers and the one they carry (`litter`), or two bearers and a crate: they stay a pole apart and share one fright. */
export function carriedGroupV188(people, kind) {
  const members = kind === 'litter' ? people.slice(0, 3) : kind === 'crate' ? people.slice(0, 2) : [];
  if (members.length !== (kind === 'litter' ? 3 : 2) || !members[0] || members.some(person => person.state !== members[0].state || person.state === 'lost' || person.state === 'aboard')) return null;
  return { kind, members, lead: members[0], rear: members.at(-1), patient: kind === 'litter' ? members[1] : null };
}
/** Before the walk: one mind for the group. After it: everyone in place behind the first bearer, on the side they come from. */
export function shareCarriedMindV188(group) { if (group) for (const person of group.members) minds.set(person, escortMindV188(group.lead)); }
export function alignCarriedV188(group, axis = 1) {
  if (!group) return;
  const reach = CARRIED_V188[group.kind], { lead, rear, patient } = group, side = axis < 0 ? -1 : 1;
  rear.x = lead.x - side * reach * 2; if (patient) patient.x = lead.x - side * reach;
  for (const person of group.members) { person.facing = side; person.moving = lead.moving; }
}
/** A bearer has fallen: the one who was lying gets up from the ground and walks. */
export function dropCarriedV188(group) { if (group?.patient) Object.assign(escortBodyV188(group.patient), { x: group.patient.x, low: 1, lowV: 0 }); }
/** After the mission moved its people: boots, knees and trunk answer. `low(person)` overrides the crouch. */
export function settleEscortV188(people, dt, { scale = 1, low = null } = {}) {
  for (const person of people) {
    const mind = minds.get(person), down = low?.(person) ?? (mind?.mode === 'crouch' || person.clawed > .2 ? 1 : 0);
    stepCivilianBodyV188(escortBodyV188(person), { x: person.x, facing: person.facing || 1, dt, low: down, lean: mind?.mode === 'hurry' ? .13 : 0, scale });
  }
}

/** One escorted person, on their own legs; the whole drawing of the sheet when it cannot be cut. */
export function drawEscortedV188(ctx, person, { x = person.x, feetY, row = person.row || 0, scale = 1, tint = null, time = 0, upper = null, still = false } = {}) {
  const body = escortBodyV188(person), picture = colonyCivilianPictureV188(), shake = body.low > .9 && !still ? Math.sin(time * 31 + row) * .35 : 0;
  if (picture && drawCivilianBodyV188(ctx, picture, body, { x, feetY, row, scale, shake, upper })) {
    if (tint) { ctx.save(); ctx.globalAlpha = .18; ctx.fillStyle = tint; ctx.fillRect(x - 16, feetY - 79 + body.low * 24, 32, 76 - body.low * 24); ctx.restore(); } // same mark as the still drawing
    return 'rig';
  }
  ctx.save();
  try { ctx.translate(x, feetY); ctx.scale(scale, scale); return drawColonyCivilianV188(ctx, { x: 0, feetY: 0, row, pose: body.low > .5 ? 'cower' : person.moving ? 'walk' : 'idle', facing: body.facing, tint }); } finally { ctx.restore(); }
}

const bar = (ctx, color, a, b, width) => { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); };
/** The stretcher itself, from the rear hand to the front one: poles, canvas, folded legs. Returns where the back rests. */
export function drawLitterV188(ctx, rear, front) {
  const mid = { x: (rear.x + front.x) / 2, y: (rear.y + front.y) / 2 }, dx = front.x - rear.x || 1, at = t => ({ x: rear.x + dx * t, y: rear.y + (front.y - rear.y) * t });
  for (const t of [.2, .8]) { const p = at(t); bar(ctx, '#2a2f31', p, { x: p.x, y: p.y + 6 }, 2.6); bar(ctx, '#565f62', { x: p.x - 3, y: p.y + 7 }, { x: p.x + 3, y: p.y + 7 }, 2.2); }
  const a = at(.13), b = at(.87);
  ctx.fillStyle = '#4c553f'; ctx.beginPath(); ctx.moveTo(a.x, a.y - 1.5); ctx.lineTo(b.x, b.y - 1.5); ctx.lineTo(b.x, b.y + 2.5); ctx.quadraticCurveTo(mid.x, mid.y + 5, a.x, a.y + 2.5); ctx.closePath(); ctx.fill();
  bar(ctx, '#23282a', at(-.02), at(1.02), 3.2); bar(ctx, '#8d979a', at(-.02), at(1.02), 1.1);
  return mid;
}
/** The one who is carried: on the back, head towards the rear bearer, a blanket from the chest down. */
function drawPatientV188(ctx, mid, facing, row, time) {
  const picture = colonyCivilianPictureV188(), k = .9, breath = Math.sin(time * 1.9) * .5;
  ctx.save();
  try {
    ctx.translate(mid.x, mid.y - 5); ctx.scale(facing, 1);
    if (picture) { ctx.save(); ctx.beginPath(); ctx.rect(-70, -44, 60, 48); ctx.clip(); ctx.translate(5, row % 3 === 1 ? -12 : -7); ctx.rotate(-Math.PI / 2); const body = createCivilianBodyV188(0, 1); drawCivilianBodyV188(ctx, picture, body, { x: 0, feetY: civilianSkeletonV188(body, { scale: k }).height, row, scale: k, upper: 'idle', legs: false }); ctx.restore(); }
    else { ctx.fillStyle = '#8b8f86'; ctx.beginPath(); ctx.arc(-38, -6, 6, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#7b8a86'; ctx.beginPath(); ctx.moveTo(-14, 4); ctx.lineTo(-15, -9 - breath); ctx.quadraticCurveTo(-4, -14 - breath, 8, -10); ctx.quadraticCurveTo(20, -17, 29, -9); ctx.lineTo(44, -8); ctx.quadraticCurveTo(48, -9, 48, -2); ctx.lineTo(48, 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(16,24,24,.28)'; ctx.beginPath(); ctx.moveTo(-14, 4); ctx.lineTo(48, 4); ctx.lineTo(48, -1); ctx.quadraticCurveTo(20, -3, -14, -1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c9cfc6'; ctx.fillRect(-16, -10 - breath, 4, 13 + breath);
    for (const x of [-4, 27]) { ctx.fillStyle = '#2b2f2c'; ctx.fillRect(x, -12, 2.6, 16); }
  } finally { ctx.restore(); }
}
function drawCrateV188(ctx, mid) {
  ctx.fillStyle = '#5a5138'; ctx.fillRect(mid.x - 25, mid.y - 9, 50, 25); ctx.fillStyle = '#756a49'; ctx.fillRect(mid.x - 25, mid.y - 9, 50, 4);
  ctx.fillStyle = '#2f2b20'; for (const dx of [-17, 13]) ctx.fillRect(mid.x + dx, mid.y - 9, 4, 25); ctx.strokeStyle = '#1c1a14'; ctx.lineWidth = 1; ctx.strokeRect(mid.x - 25, mid.y - 9, 50, 25);
}
/** Bearers and what they carry. `rest`: set down on its feet, the bearers standing by it. */
export function drawCarriedV188(ctx, group, { feetY, time = 0, rest = false } = {}) {
  const { lead, rear, patient, kind } = group, facing = lead.x < rear.x ? -1 : 1;
  for (const person of [rear, lead]) drawEscortedV188(ctx, person, { feetY, time, upper: 'idle', still: true });
  const ends = [rear, lead].map(person => { const hand = civilianHandV188(escortBodyV188(person), { x: person.x, feetY }); return { x: hand.x, y: rest ? feetY - CARRIED_V188.bed : Math.min(hand.y, feetY - CARRIED_V188.bed) }; });
  if (kind === 'crate') { const mid = { x: (ends[0].x + ends[1].x) / 2, y: (ends[0].y + ends[1].y) / 2 }; drawCrateV188(ctx, { x: mid.x, y: Math.min(mid.y, feetY - 16) }); bar(ctx, '#23282a', ends[0], ends[1], 3); return; }
  const mid = drawLitterV188(ctx, ends[0], ends[1]);
  drawPatientV188(ctx, mid, facing, patient.row || 0, time);
}
/** Every civilian standing in the current mission, wherever that mission keeps them: { x } in world px. */
export function escortedPeopleV188(engine) {
  const gone = new Set(['lost', 'aboard', 'boarded']), progress = [engine.annexMissionV188, engine.addedMissionV188, engine.storyQuaiNordV188, engine.colonyLevelV188, engine.colonySiegeV188].map(layer => layer?.progress);
  const shelter = engine.colonySiegeV188?.places?.shelter, huddled = Number.isFinite(shelter) ? [-110, 0, 110].map(dx => ({ x: shelter + dx })) : [];
  return huddled.concat(progress.flatMap(pr => pr ? [pr.followers, pr.queue, pr.survivors, pr.civilians].flatMap(group => Array.isArray(group) ? group : []) : []).filter(person => person && Number.isFinite(person.x) && !gone.has(person.state)));
}
