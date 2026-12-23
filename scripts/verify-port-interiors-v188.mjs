// V188 spec 026 (T2606) — the five interiors of Port-Méridien: in by the building's door, out in front of it, on the real hub.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HubGame } from '../src/hub-opening-v88.js';
import { withHubDepthRoomsV188 } from '../src/hub-depth-runtime-v188.js';
import { withHubAsphodeleV188 } from '../src/hub-asphodele-v188.js';
import { withPortVisitV188 } from '../src/hub-port-visit-v188.js';
import { createDefaultSave } from '../src/save.js';
import { PORT_INTERIORS_V188, PORT_INTERIOR_IDS_V188, createPortInteriorCrowdV188, portInteriorContactV188, portInteriorDepthRoomV188, portInteriorGeometryV188, portInteriorLookCardV188, portInteriorStateV188 } from '../src/port-interiors-v188.js';
import { createPortInteriorArtV188 } from '../src/port-interiors-art-v188.js';
import { PORT_INTERIOR_POSTS_V188, PORT_PLAN_POSTS_V188, createPortGridV188, createPortPlanCrowdV188, getPortBuildingV188, portBuildingCardV188, portDoorV188, portHasInteriorV188, portPlanBlocksV188, portPlanContactV188 } from '../src/port-plan-v188.js';
import { portResidentCardV188 } from '../src/port-life-v188.js';
import { blockedByFootprintV188 } from '../src/hub-depth-rooms-v188.js';

const SITES = ['atmosphere', 'infirmary', 'walls', 'power', 'comms', 'docks', 'habitat'], HOURS = [9, 13, 16, 20, 23.5];
const view = (level, more = {}) => ({ hour: 10, day: 1, population: 40, levels: Object.fromEntries(SITES.map(id => [id, level])), works: [], ...more });
const surface = () => new Proxy({ createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), measureText: value => ({ width: String(value).length * 8 }) }, { get: (target, key) => key in target ? target[key] : () => undefined, set: (target, key, value) => { target[key] = value; return true; } });
const documentStub = { documentElement: { lang: 'fr' }, createElement: () => { const ctx = surface(); return { width: 0, height: 0, getContext: () => ctx }; } };
function withDocument(run) { const before = globalThis.document; globalThis.document = documentStub; try { return run(); } finally { if (before === undefined) delete globalThis.document; else globalThis.document = before; } }

class ImageStub { constructor() { this.complete = false; this.naturalWidth = 0; } addEventListener() {} removeEventListener() {} }
globalThis.Image ||= ImageStub; globalThis.requestAnimationFrame ||= () => 0; globalThis.cancelAnimationFrame ||= () => {}; globalThis.addEventListener ||= () => {}; globalThis.removeEventListener ||= () => {};
const ctx = surface(), Hub = withHubAsphodeleV188(withPortVisitV188(withHubDepthRoomsV188(HubGame)));
function visit(plan, hour = plan.hour) {
  const calls = [], hub = new Hub({ width: 1280, height: 720, getContext: () => ctx, addEventListener() {}, removeEventListener() {} }, { onAction: entry => calls.push(entry.action), onPersist: () => calls.push('persist') });
  hub.canActivate = () => true; hub.preloadPortVisitV188 = () => {}; hub.start({ deck: 3 }, { portVisitV188: { hour, plan } }); assert.ok(hub.isPortVisitV188()); assert.ok(hub.enterPortPlanV188()); calls.length = 0; return { hub, calls };
}
const stand = (hub, id) => Object.assign(hub.portPlanV188.marine, portDoorV188(getPortBuildingV188(id)));
const run = (hub, seconds) => { for (let i = 0; i < seconds * 60; i++) hub.update(1 / 60); };

test('geometry: true to the building, nothing overlaps, every thing and every person is reached on foot', () => {
  assert.deepEqual([...PORT_INTERIOR_IDS_V188].sort(), ['hall', 'infirmary', 'processor', 'shelter', 'warehouse']);
  for (const id of PORT_INTERIOR_IDS_V188) { const place = PORT_INTERIORS_V188[id], entry = getPortBuildingV188(id), room = portInteriorDepthRoomV188(id), free = (x, z) => x > place.x0 + 16 && x < place.x1 - 16 && !blockedByFootprintV188(room, x, z, 16);
    assert.ok(portHasInteriorV188(id)); if (!place.ground) { assert.ok(Math.abs((place.x1 - place.x0) / 51 - entry.w - entry.d) < .1, id); assert.ok(id === 'processor' || Math.abs((624 - place.ceil) / 51 - entry.h) < .06, id); }
    assert.ok(place.spots.length >= 2 && place.spots.length <= 4); assert.ok(free(place.exit + 34, -30), `${id} arrival`);
    for (const hour of HOURS) { const crowd = createPortInteriorCrowdV188(id, view(2, { hour })), found = new Set(), feet = [624, ...place.catwalks.map(entry => entry.y)];
      for (const y of feet) for (let x = place.x0 + 18; x < place.x1; x += 4) for (let z = -76; z <= 0; z += 4) if (free(x, z)) { const contact = portInteriorContactV188(id, { x, z, y }, crowd); if (contact) found.add(contact.action); }
      for (const spot of place.spots) assert.ok(found.has(`port-visit:look:${id}/${spot.id}`), `${id} ${spot.id} at ${hour}`); for (const actor of crowd) { if (actor.id) assert.ok(found.has(`port-visit:talk:${actor.id}`), `${actor.id} at ${hour}`); assert.ok(actor.x > place.x0 && actor.x < place.x1); for (const x of [actor.from, actor.to ?? actor.from]) assert.ok(!blockedByFootprintV188(room, x, actor.z, 8), `${id} ${x}`); }
      assert.ok(found.has(`port-visit:building:${id}`) && found.has('port-visit:outside')); } }
});
test('people: a post inside is a post of that hour, has something to say, and leaves the street', () => {
  const save = createDefaultSave(1);
  for (const [id, posts] of Object.entries(PORT_INTERIOR_POSTS_V188)) for (const [phase, [place]] of Object.entries(posts)) { assert.ok(PORT_PLAN_POSTS_V188[id][phase], `${id} ${phase}`); assert.ok(PORT_INTERIORS_V188[place]); }
  for (const hour of HOURS) { const v = view(2, { hour }), street = createPortPlanCrowdV188(v, createPortGridV188(portPlanBlocksV188(v))).map(actor => actor.id).filter(Boolean), inside = PORT_INTERIOR_IDS_V188.flatMap(id => createPortInteriorCrowdV188(id, v)).map(actor => actor.id).filter(Boolean);
    assert.equal(new Set([...street, ...inside]).size, street.length + inside.length); for (const id of inside) for (const lang of ['fr', 'en']) assert.ok(portResidentCardV188(save, id, hour, lang)?.text, `${id} ${hour}`); }
  assert.ok(createPortInteriorCrowdV188('hall', view(1, { hour: 13 })).filter(actor => actor.id).length >= 8, 'the midday meal is eaten in the hall');
});
test('texts: FR and EN, by level of the works, without production notes', () => {
  const save = createDefaultSave(1);
  for (const id of PORT_INTERIOR_IDS_V188) for (const { id: thing, lines } of PORT_INTERIORS_V188[id].spots) { assert.equal(lines[0][0], 0); const fr = portInteriorLookCardV188(save, `${id}/${thing}`), en = portInteriorLookCardV188(save, `${id}/${thing}`, 'en'); assert.notEqual(fr.text, en.text); for (const [, line] of lines) for (const value of [line.fr, line.en]) { assert.ok(value.length > 30 && value.length < 190, value); assert.doesNotMatch(value, /\[|PROPOS|undefined|TODO/); } }
  assert.equal(portInteriorLookCardV188(save, 'hall/none'), null); assert.equal(portInteriorLookCardV188(save, 'nowhere/x'), null);
  assert.equal(portInteriorStateV188('hall', view(0)).level, 0); assert.equal(portInteriorStateV188('hall', view(3)).level, 3); assert.ok(portInteriorStateV188('infirmary', view(1, { works: ['infirmary'] })).works);
});
test('on the hub: E at the door goes in, the sheet and the things answer, the way out leads back in front of the door, nothing is saved', () => withDocument(() => {
  for (const id of PORT_INTERIOR_IDS_V188) { const { hub, calls } = visit(view(1)), place = PORT_INTERIORS_V188[id]; stand(hub, id); hub.portPlanV188.crowd = [];
    assert.equal(hub.nearestInteraction().action, `port-visit:inside:${id}`); assert.equal(hub.interact(), true); assert.ok(hub.isPortInteriorV188() && !hub.isPortPlanV188()); assert.equal(hub.currentAnnexV71().id, `port-interior-${id}`); run(hub, .2); assert.ok(hub.player.grounded);
    hub.setControl('right', true); run(hub, 1); hub.setControl('right', false); assert.ok(hub.player.x > place.exit + 150, 'walks like on the quay'); const depth = hub.player.depthZ; hub.setControl('down', true); run(hub, .2); hub.setControl('down', false); assert.ok(hub.player.depthZ < depth);
    hub.keys.add('KeyD'); run(hub, 12); hub.keys.clear(); assert.ok(hub.player.x + hub.player.w <= place.x1 + 1, 'the wall holds'); hub.keys.add('KeyA'); run(hub, 12); hub.keys.clear(); assert.ok(hub.player.x >= place.x0 - 1);
    hub.portInteriorV188.crowd = []; Object.assign(hub.player, { x: place.sheet - 22, depthZ: -10, vx: 0 }); hub.interact(); const spot = place.spots[0]; Object.assign(hub.player, { x: spot.x - 22, depthZ: spot.z - 2 }); hub.interact(); assert.deepEqual(calls, [`port-visit:building:${id}`, `port-visit:look:${id}/${spot.id}`]); assert.ok(portBuildingCardV188(createDefaultSave(1), id).text);
    hub.draw(); hub.persist(); Object.assign(hub.player, { x: place.exit - 22, depthZ: -30 }); assert.equal(hub.interact(), true); assert.ok(hub.isPortPlanV188()); const door = portDoorV188(getPortBuildingV188(id)), { marine, crowd } = hub.portPlanV188; assert.deepEqual([marine.x, marine.y], [door.x, door.y]); assert.equal(portPlanContactV188(marine, crowd, view(1)).action, `port-visit:inside:${id}`);
    assert.ok(hub.leavePortPlanV188()); assert.equal(hub.currentAnnexV71().id, 'port-meridien-quay'); run(hub, .2); assert.ok(hub.player.grounded && Math.abs(hub.player.y + hub.player.h - 624) < 2); assert.equal(calls.length, 2); hub.stop?.(false); }
}));
test('processor: E takes the ladder, W climbs to the catwalk, the list hangs there', () => withDocument(() => {
  const { hub, calls } = visit(view(2)); assert.ok(hub.enterPortInteriorV188('processor')); const ladder = PORT_INTERIORS_V188.processor.ladders[0]; hub.portInteriorV188.crowd = []; Object.assign(hub.player, { x: ladder.x, depthZ: 0 }); run(hub, .1); hub.interact(); assert.ok(hub.player.climbing);
  hub.keys.add('KeyW'); run(hub, 3); hub.keys.clear(); hub.keys.add('KeyD'); run(hub, 1.2); hub.keys.clear(); run(hub, .4); assert.ok(Math.abs(hub.player.y + hub.player.h - 432) < 2, `feet ${hub.player.y + hub.player.h}`); hub.player.x = 1270 - 22; hub.interact(); assert.deepEqual(calls, ['port-visit:look:processor/failures']); assert.equal(hub.getSnapshot().portInteriorV188.id, 'processor');
}));
test('pause freezes the room; a new visit starts outside; drawing holds at every level and hour', () => withDocument(() => {
  const { hub } = visit(view(1, { hour: 9 })); hub.enterPortInteriorV188('processor'); const before = JSON.stringify(hub.portInteriorV188.crowd); hub.running = false; run(hub, 3); assert.equal(JSON.stringify(hub.portInteriorV188.crowd), before); hub.running = true; run(hub, 4); assert.notEqual(JSON.stringify(hub.portInteriorV188.crowd), before);
  hub.start({ deck: 3 }, { portVisitV188: { hour: 9, plan: view(1) } }); assert.equal(hub.isPortInteriorV188(), false);
  for (const id of PORT_INTERIOR_IDS_V188) { let last = 0; for (const level of [0, 1, 2, 3]) for (const [light, phase] of [['day', 'noon'], ['dusk', 'evening'], ['night', 'night']]) { const art = createPortInteriorArtV188(id, { level, works: level === 1 }, { light, phase, language: 'en' }); assert.ok(art.lamps >= last || level === 0); last = art.lamps; art.draw(ctx, { time: 2.2, items: [], rain: true }); } }
  const { width, colliders } = { width: portInteriorGeometryV188('hall').world.width, colliders: portInteriorGeometryV188('hall').colliders }; assert.ok(width >= 1280 && colliders.length === 3);
}));
