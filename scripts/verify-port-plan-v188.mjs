// V188 spec 026 — Port-Méridien on the ground plane: footprints, access, walking, routines, link with the quay.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PORT_BUILDINGS_V188, PORT_DISTRICTS_V188, PORT_PLAN_ENTRY_V188 as ENTRY, PORT_PLAN_POSTS_V188, PORT_PLAN_SIZE_V188, PORT_PROPS_V188, createPortGridV188, createPortPlanCrowdV188, findPortPathV188, portBuildingCardV188, portBuildingStateV188, portDistrictAtV188, portDoorV188, portPlanBlockedV188, portPlanBlocksV188, portPlanContactV188, portPlanViewV188, stepPortPlanCrowdV188, stepPortWalkerV188 } from '../src/port-plan-v188.js';
import { PORT_RESIDENTS_V188 } from '../src/port-life-v188.js';
import { createDefaultSave } from '../src/save.js';
import { withPortVisitV188, PORT_VISIT_COLONY_X_V188 } from '../src/hub-port-visit-v188.js';

const SITES = ['atmosphere', 'infirmary', 'walls', 'power', 'comms', 'docks', 'habitat'];
const view = (level, more = {}) => ({ hour: 10, day: 1, population: 30, levels: Object.fromEntries(SITES.map(id => [id, level])), works: [], ...more });

test('nine districts tile the colony and footprints never overlap', () => {
  assert.equal(PORT_DISTRICTS_V188.length, 9); assert.equal(portDistrictAtV188(82, 14).id, 'air');
  const solids = [...PORT_BUILDINGS_V188, ...PORT_PROPS_V188];
  for (const [i, a] of solids.entries()) { assert.ok(a.x > 0 && a.y > 0 && a.x + a.w < PORT_PLAN_SIZE_V188.w && a.y + a.d < PORT_PLAN_SIZE_V188.h);
    for (const b of solids.slice(i + 1)) assert.ok(a.x >= b.x + b.w || b.x >= a.x + a.w || a.y >= b.y + b.d || b.y >= a.y + a.d, `${a.id || a.kind} / ${b.id || b.kind}`); }
});
test('at every work level each door and each post is free and reached on foot from the quay, and back', () => {
  for (const level of [0, 1, 2, 3]) { const v = view(level), blocks = portPlanBlocksV188(v), grid = createPortGridV188(blocks), points = PORT_BUILDINGS_V188.map(portDoorV188).filter(Boolean);
    for (const posts of Object.values(PORT_PLAN_POSTS_V188)) for (const post of Object.values(posts)) { points.push({ x: post[0], y: post[1] }); if (post.length === 4) points.push({ x: post[2], y: post[3] }); }
    for (const point of points) { assert.ok(!portPlanBlockedV188(point.x, point.y, blocks), JSON.stringify(point)); const path = findPortPathV188(grid, ENTRY, point); assert.ok(path && findPortPathV188(grid, point, ENTRY), JSON.stringify(point));
      for (const [i, cell] of path.entries()) { assert.ok(!portPlanBlockedV188(cell.x, cell.y, blocks, .4)); if (i) assert.ok(Math.hypot(cell.x - path[i - 1].x, cell.y - path[i - 1].y) < 1.5); } } }
});
test('walking: same speed in eight directions, slides along a wall, never enters a footprint', () => {
  const blocks = portPlanBlocksV188(view(3)); let straight = stepPortWalkerV188({ x: 49, y: 60 }, { dx: 1 }, .1, blocks).walked, slant = stepPortWalkerV188({ x: 49, y: 60 }, { dx: 1, dy: -1 }, .1, blocks).walked; assert.ok(Math.abs(straight - slant) < 1e-9 && straight > .3);
  let marine = { x: 40, y: 41 }; for (let i = 0; i < 60; i++) marine = stepPortWalkerV188(marine, { dx: 1, dy: -1 }, .05, blocks); assert.ok(marine.y > 40.3 && marine.x > 45, 'slid along the common hall');
  let seed = 7; const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647; marine = { ...ENTRY }; for (let i = 0; i < 6000; i++) { if (i % 25 === 0) marine.way = { dx: Math.round(random() * 2 - 1), dy: Math.round(random() * 2 - 1), run: random() > .5 }; marine = { ...stepPortWalkerV188(marine, marine.way, .05, blocks), way: marine.way }; assert.ok(!portPlanBlockedV188(marine.x, marine.y, blocks)); }
});
test('sites change what stands: slab, damaged, levels, works', () => {
  const of = (id, v) => portBuildingStateV188(PORT_BUILDINGS_V188.find(entry => entry.id === id), v);
  assert.equal(of('greenhouse-a', view(1)).look, 'plot'); assert.equal(of('greenhouse-a', view(2)).look, 2); assert.equal(of('infirmary', view(0)).look, 'damaged'); assert.equal(of('hall', view(0)).look, 3); assert.ok(of('infirmary', view(1, { works: ['infirmary'] })).works);
  const save = createDefaultSave(1); for (const entry of PORT_BUILDINGS_V188.filter(item => item.lines)) for (const lang of ['fr', 'en']) { const card = portBuildingCardV188(save, entry.id, lang); assert.ok(card.title && card.text.length > 40); assert.doesNotMatch(card.text, /undefined|\[|PROPOS/); }
  assert.equal(portPlanViewV188(save).levels.docks, 0);
});
test('the twelve keep their hours; walkers stay on free ground; the watch carries the lamps at night', () => {
  assert.deepEqual(Object.keys(PORT_PLAN_POSTS_V188).sort(), PORT_RESIDENTS_V188.map(entry => entry.id).sort());
  for (const entry of PORT_RESIDENTS_V188) assert.deepEqual(Object.keys(PORT_PLAN_POSTS_V188[entry.id]).sort(), Object.keys(entry.posts).sort(), entry.id);
  for (const hour of [9, 13, 16, 20, 23]) { const v = view(2, { hour }), blocks = portPlanBlocksV188(v), crowd = createPortPlanCrowdV188(v, createPortGridV188(blocks)); let moved = false; for (let i = 0; i < 1200; i++) { stepPortPlanCrowdV188(crowd, .1); for (const actor of crowd) { moved ||= actor.moving; if (actor.path) assert.ok(!portPlanBlockedV188(actor.x, actor.y, blocks, .2)); } } assert.ok(moved || hour === 13); if (hour === 23) assert.equal(crowd.filter(actor => actor.lamp).length, 2); }
});
test('contacts: person, building, board, way down; the quay and the colony are one visit that writes nothing', () => {
  const v = view(1); assert.equal(portPlanContactV188({ x: ENTRY.x, y: ENTRY.y }, [], v).action, 'port-visit:quay'); assert.equal(portPlanContactV188({ x: 49, y: 47.3 }, [], v).action, 'port-visit:board'); assert.equal(portPlanContactV188({ x: 78, y: 40.4 }, [], v, 'en').description, 'ENTER · INFIRMARY'); assert.equal(portPlanContactV188({ x: 25, y: 48.3 }, [], v, 'en').description, 'LOOK AT · SCHOOL');
  const calls = []; class Base { constructor() { this.keys = new Set(); this.player = { x: 0, y: 532, w: 44, h: 92, depthZ: 0, grounded: true, alive: true }; this.animationTime = 0; this.state = { deck: 0 }; } start() { this.port = true; this.running = true; } isPortMeridienV90() { return this.port; } interact() { return false; } nearestInteraction() { return null; } statusPrompt() { return ''; } emitStatus() {} persist() { calls.push('persist'); } update() {} onStatus() {} onAction(contact) { calls.push(contact.action); } preloadPortVisitV188() {} }
  const Hub = withPortVisitV188(Base); Hub.prototype.preloadPortVisitV188 = () => {}; const hub = new Hub(); hub.start({}, { portVisitV188: { hour: 10, plan: v } }); hub.player.x = PORT_VISIT_COLONY_X_V188 - 22;
  assert.equal(hub.nearestInteraction().action, 'port-visit:colony'); assert.equal(hub.interact(), true); assert.ok(hub.isPortPlanV188()); const before = hub.portPlanV188.marine.y; hub.keys.add('KeyW'); for (let i = 0; i < 20; i++) hub.update(.05); assert.ok(hub.portPlanV188.marine.y < before - 3); hub.persist();
  hub.keys.clear(); hub.keys.add('KeyS'); for (let i = 0; i < 40; i++) hub.update(.05); hub.keys.clear(); assert.equal(hub.interact(), true); assert.equal(hub.isPortPlanV188(), false); assert.equal(hub.player.x, PORT_VISIT_COLONY_X_V188 - 22); assert.deepEqual(calls, []);
});
