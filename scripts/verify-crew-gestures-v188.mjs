// V188 (bible §38.10) — dedicated gestures: catch pole, emergency surgery, synthetic head carried, stretcher carried by two; crew seated in the hub, pointing while talking.
// Production engine. Injections declared: position, contacts removed, steps marked done, a creature marked weak, a mate downed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { CREW } from '../src/content.js';
import { tick } from './engine-host-v188.mjs';
import { annexRun } from './annex-play-v188.mjs';
import { holdGestureForV188 } from '../src/body-effort-v188.js';
import { carriedHeadV188, swingHeadBagV188, HEAD_BAG_V188 } from '../src/carried-things-v188.js';
import { withHubNpcLifeV136 } from '../src/npc-life-v136.js';
import { withHubSeatedCrewV188, hubSeatsV188, seatedPoseV188, SEATED_CELL, HUB_SEATED_V188 as H } from '../src/hub-seated-crew-v188.js';
import { HUB_DECKS } from '../src/hub-opening-v88.js';
import { resolveNpcAnimation } from '../src/sprite-animation-runtime.js';
import { PLAYER_ACTION_PROP_ASSETS_V127, resolvePlayerActionStateV127 } from '../src/player-action-rig-v127.js';

const open = async (id, extra) => { const run = await annexRun(id, extra); run.clear(); tick(run.engine, .2); return run; };
const reaches = (engine, mode) => { const p = engine.player; for (const facing of [1, -1]) for (let elapsed = 0; elapsed < 6; elapsed += .11) { p.facing = facing; p.holdGestureV188 = { schema: 188, mode, elapsed };
  const rig = engine.resolvePlayerAppearanceActionV127(p); assert.equal(rig.eligible, true, `${mode}@${elapsed}: ${rig.reason}`); assert.ok(Math.max(rig.arms.near.reachError, rig.arms.far.reachError) <= .01, `${mode}@${elapsed.toFixed(2)}: hands on it`); assert.doesNotThrow(() => engine.drawActor(engine.ctx, p)); } };

test('words on screen choose the gesture, French and English', () => {
  for (const [words, mode] of [['TENIR LE CHAMP OPÉRATOIRE', 'surgery'], ['HOLD THE SURGICAL FIELD', 'surgery'], ['PASSER LA PERCHE', 'catch-pole'], ['USE THE CATCH POLE', 'catch-pole'], ['FERMER LA VANNE A', 'valve-turn'], ['COPIER LA FICHE', 'control-use']]) assert.equal(holdGestureForV188(words), mode);
});

test('the catch pole is the shipped sheet, and the capture shows it for as long as it lasts', async () => {
  const pole = PLAYER_ACTION_PROP_ASSETS_V127.find(asset => asset.path.endsWith('catch-pole-use-sheet.png')); assert.ok(pole);
  assert.equal(createHash('sha256').update(readFileSync(new URL(`..${pole.path}`, import.meta.url))).digest('hex'), pole.sha256);
  const { engine, m } = await open('builders-l-capture'), p = engine.player; engine.spawnAnnexEnemyV188({ near: p.x + 500, scripted: true }); const beast = engine.enemies.at(-1);
  beast.annexV188 = { ...beast.annexV188, weak: true }; beast.x = p.x - 90; m.runtime.stopping = { id: beast.id, value: 0 }; p.holdPromptV188 = 'E PASSER LA PERCHE'; engine.keys.add('KeyE');
  engine.observeHoldGestureV188(p, .1, {}); assert.equal(p.holdGestureV188.mode, 'catch-pole'); assert.equal(p.facing, -1, 'turned towards the creature');
  m.runtime.stopping = null; engine.observeHoldGestureV188(p, .1, {}); assert.equal(p.holdGestureV188, null); engine.keys.clear(); reaches(engine, 'catch-pole');
  p.holdGestureV188 = null; p.fieldActionV124 = { kind: 'live-restraint', phase: 'working', elapsed: .5, duration: 1.4 }; assert.equal(resolvePlayerActionStateV127({ actor: p }).mode, 'catch-pole', 'the field tool shows the same pose');
});

test('emergency surgery: two instruments, both hands on them, the retractor does not move', async () => {
  const { engine } = await open('bench-a-noor'), p = engine.player; reaches(engine, 'surgery'); p.facing = 1; const seen = [];
  for (const elapsed of [2, 2.6, 3.2]) { p.holdGestureV188 = { schema: 188, mode: 'surgery', elapsed }; const rig = engine.resolvePlayerAppearanceActionV127(p); assert.deepEqual(rig.props.map(prop => prop.name), ['retractor', 'forceps']); seen.push(rig.props.map(prop => [prop.grip.x, prop.grip.y])); }
  assert.ok(Math.hypot(seen[0][0][0] - seen[2][0][0], seen[0][0][1] - seen[2][0][1]) < .5); assert.ok(Math.abs(seen[0][1][1] - seen[2][1][1]) > .5, 'the forceps work');
});

test('the head hangs at the belt from its extraction to the end, resumed mission included; the weapon stays usable', async () => {
  const run = await open('synth-1-3-tete'), { engine, m } = run, p = engine.player; assert.equal(carriedHeadV188(m), null); m.progress.done.push('head'); assert.equal(carriedHeadV188(m), 'net');
  assert.equal(carriedHeadV188({ id: 'mire-fidele-prometheus-6', progress: { done: ['bag'] } }), 'sack'); assert.equal(carriedHeadV188({ id: 'bench-a-noor', progress: { done: ['head', 'bag'] } }), null); assert.equal(carriedHeadV188(null), null); assert.equal(carriedHeadV188({ id: 'synth-1-3-tete' }), null);
  engine.keys.add('KeyD'); tick(engine, .4); engine.keys.clear(); assert.ok(Math.abs(p.headBagV188.angle) > .01, 'it swings'); engine.paused = true; const held = p.headBagV188.angle; tick(engine, .5); engine.paused = false; assert.equal(p.headBagV188.angle, held);
  assert.doesNotThrow(() => engine.drawActor(engine.ctx, p)); const ammo = p.ammo; engine.keys.add('KeyF'); tick(engine, .5); engine.keys.clear(); assert.ok(p.ammo < ammo);
  let bag = null, widest = 0; for (let i = 0; i < 600; i++) { bag = swingHeadBagV188(bag, i < 60 ? 200 : i < 90 ? -200 : 0, 1 / 60); widest = Math.max(widest, Math.abs(bag.angle)); } assert.ok(widest <= HEAD_BAG_V188.limit); assert.ok(Math.abs(bag.angle) < .01, 'it comes to rest');
});

test('stretcher: with a mate the casualty lies between the two, same speed rule; alone, across the shoulders', async () => {
  const { engine, m } = await open('synth-1-3-tete', { crew: CREW.slice(0, 4) }), p = engine.player; engine.configureMissionSquad(); tick(engine, .3); const [hurt, mate, ...rest] = engine.squadActors.filter(actor => actor.alive);
  p.x = m.places.at(.4); p.y = m.places.groundAt(p.x) - p.h; for (const other of rest) other.x -= 2000; [hurt, mate].forEach((actor, i) => { actor.x = p.x - 34 - i * 46; actor.y = m.places.groundAt(actor.x) - actor.h; });
  tick(engine, .1); Object.assign(hurt, { health: 0, alive: false, downed: true, bleedOut: 90, vx: 0, vy: 0, grounded: true });
  const order = engine.performSquadActionV132('carry', { targetId: `crew:${hurt.crewId}`, helperId: `crew:${mate.crewId}` }); assert.equal(order.applied, true, order.reason);
  const walk = (seconds, each) => { for (let t = 0; t < seconds; t += .1) { engine.enemies = []; p.health = 100; tick(engine, .1); each?.(); } }; walk(2);
  engine.keys.add('KeyD'); const x = p.x; let two = 0, all = 0; const paced = mate.squadRigMotionV188.distance, from = mate.x; walk(3, () => { all++; if (p.holdGestureV188?.mode === 'carry-litter' && engine.squadCarrySpeedScaleV132(p) === .68) two++; }); engine.keys.clear();
  assert.ok(p.x - x > 120, 'they walk'); assert.ok(mate.squadRigMotionV188.distance - paced > (mate.x - from) * .8, 'the legs of the mate walk the distance travelled'); assert.ok(two / all > .9, `the mate keeps hold: ${two}/${all}`);
  const facing = [hurt.facing, mate.facing]; assert.doesNotThrow(() => { engine.drawSquadActor(engine.ctx, hurt); engine.drawSquadActor(engine.ctx, mate); }); assert.deepEqual([hurt.facing, mate.facing], facing, 'drawing changes no state');
  mate.x -= 400; engine.observeHoldGestureV188(p, .1, {}); assert.equal(p.holdGestureV188.mode, 'carry-casualty'); assert.ok(p.holdGestureV188.elapsed > 1, 'not put back on the ground on the way');
  reaches(engine, 'carry-litter');
});

class FakeHub { npcAnimationRequest(npc) { return resolveNpcAnimation(npc); } interactWithNpc(npc) { npc.workClock = 2.4; return npc; } }
const person = (crewId, roomId, x, extra) => ({ id: crewId, crewId, roomId, x, y: 532, w: 44, h: 92, alive: true, mobile: false, min: x, max: x, vx: 0, workClock: 0, routinePhaseV62: 'break', routineDeterministicKeyV62: 'qa', interaction: { kind: 'intel' }, ...extra });
const aboard = (deck, npcs) => { const Hub = withHubSeatedCrewV188(withHubNpcLifeV136(FakeHub)), hub = new Hub(); Object.assign(hub, { state: { deck }, npcs, player: { x: 0, w: 44 } }); const run = (seconds, each) => { for (let i = 0; i < seconds * 60; i++) { for (const npc of npcs) { npc.workClock = Math.max(0, npc.workClock - 1 / 60); hub.stepHubNpcLifeV136(npc, 1 / 60); } each?.(); } }; return { hub, run }; };
const MESS = HUB_DECKS[1].rooms.find(room => room.id === 'mess'), BRIDGE = HUB_DECKS[0].rooms.find(room => room.id === 'bridge');

test('seated: feet never move, thigh and shin keep their length, the hip ends on the seat', () => {
  assert.ok(hubSeatsV188(MESS).length === 2 && hubSeatsV188(BRIDGE).length === 2); assert.deepEqual(hubSeatsV188(null), []);
  for (const slug of Object.keys(SEATED_CELL)) { const first = seatedPoseV188(slug, 0); let last = null;
    for (let u = 0; u <= 1.0001; u += .02) { const pose = seatedPoseV188(slug, u); pose.legs.forEach((leg, i) => {
      assert.deepEqual(leg.ankle, first.legs[i].ankle); assert.ok(Math.abs(Math.hypot(leg.knee.x - leg.hip.x, leg.knee.y - leg.hip.y) - leg.thigh) < .05, `${slug} thigh ${u}`); assert.ok(Math.abs(Math.hypot(leg.knee.x - leg.ankle.x, leg.knee.y - leg.ankle.y) - leg.shin) < .05, `${slug} shin ${u}`);
      assert.ok(leg.knee.y > 0); if (last) assert.ok(Math.hypot(leg.knee.x - last.legs[i].knee.x, leg.knee.y - last.legs[i].knee.y) < 5, 'no jump'); }); last = pose; }
    assert.ok(last.hip.y >= 25 && last.hip.y <= 33 && last.hip.x < -15, `${slug}: on the seat`); }
});

test('meal break: the nearest people are seated, those standing in front of a chair make room, nobody else moves', () => {
  const [west, east] = hubSeatsV188(MESS), mara = person('crew-01-mara-vega', 'mess', west.stand - 70), doyle = person('crew-07-sanaa-doyle', 'mess', east.stand - 30), noor = person('crew-04-noor-okafor', 'mess', east.stand + 60), far = person('crew-06-rook', 'mess', MESS.xStart + 110);
  const { run } = aboard(1, [mara, doyle, noor, far]), x = far.x; run(1); assert.equal(mara.seatV188.seat, west); assert.equal(noor.seatV188.seat, east); assert.equal(doyle.seatV188 ?? null, null, 'armed crew stays up'); assert.equal(far.x, x);
  assert.equal(mara.facing, 1); assert.equal(noor.facing, -1); assert.ok(Math.abs(doyle.x - noor.x) >= 58 && Math.abs(doyle.x - mara.x) >= 58); run(90); assert.equal(mara.seatV188.u, 1, 'seated for the whole break');
});

test('a chair further away: walks, sits, gets up, walks back; an alarm frees it at once', () => {
  const seat = hubSeatsV188(BRIDGE)[0], home = seat.stand - 22 - 440, orlov = person('crew-08-maksim-orlov', 'bridge', home), other = person('crew-04-noor-okafor', 'bridge', hubSeatsV188(BRIDGE)[1].stand - 22);
  const { hub, run } = aboard(0, [other, orlov]); let sat = 0, jump = 0, x = orlov.x; run(80, () => { if (orlov.seatV188?.u === 1) sat++; jump = Math.max(jump, Math.abs(orlov.x - x)); x = orlov.x; });
  assert.ok(sat / 60 > H.stay - 2, `${sat / 60} s seated`); assert.ok(jump < 1, 'walked, never moved in one go'); assert.ok(Math.abs(orlov.x - home) < 200, 'on the way home');
  const chief = person('crew-08-maksim-orlov', 'bridge', seat.stand - 60), second = aboard(0, [chief]); second.run(1); assert.equal(chief.seatV188.u, 1); chief.alerted = true; second.run(.05); assert.equal(chief.seatV188, null); assert.equal(second.hub.crewSeatedV188(chief), false);
  assert.equal(hub.crewSeatedV188({}), false);
});

test('talking: points at the console of the room, opens a hand elsewhere, stays seated when seated', () => {
  const room = HUB_DECKS[0].rooms.find(entry => entry.id === 'combat-information'), david = person('crew-10-david-8r', 'combat-information', 3031, { routinePhaseV62: 'work' }), { hub, run } = aboard(0, [david]); assert.ok(room); hub.player.x = 2900; hub.stepHubNpcLifeV136(david, 1 / 60);
  hub.interactWithNpc(david); assert.equal(david.dialogueGestureV188.kind, 'point-map'); assert.equal(david.facing, 1, 'towards the console, not the marine'); assert.deepEqual([hub.npcAnimationRequest(david).clipId, hub.npcAnimationRequest(david).frame], ['role-work', 9]); run(3); assert.equal(david.dialogueGestureV188, null);
  const asha = person('crew-12-asha-mbaye', 'crew-quarters', 600), quarters = aboard(1, [asha]); quarters.run(.02); quarters.hub.interactWithNpc(asha); assert.deepEqual(asha.dialogueGestureV188, { kind: 'speak', frame: 10 });
  const noor = person('crew-04-noor-okafor', 'mess', hubSeatsV188(MESS)[1].stand - 22), mess = aboard(1, [noor]); mess.run(1); const facing = noor.facing; mess.hub.interactWithNpc(noor); mess.run(1); assert.equal(mess.hub.crewSeatedV188(noor), true); assert.equal(noor.facing, facing); assert.equal(mess.hub.npcAnimationRequest(noor).frame, SEATED_CELL['noor-okafor']);
});
