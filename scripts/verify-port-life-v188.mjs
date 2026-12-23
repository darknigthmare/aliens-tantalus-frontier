// Spec 020 — day and night at Port-Méridien, its twelve inhabitants, the visit, and the crew status in free play.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PORT_RESIDENTS_V188, PORT_PHASES_V188, portPhaseV188, portClockTextV188, createPortCrowdV188, stepPortCrowdV188, nearestPortResidentV188,
  portResidentLineV188, portResidentCardV188, portVisitStatusV188, portBoardV188, PORT_VISIT_TEXT_V188 } from '../src/port-life-v188.js';
import { PORT_DEPTH_ROOM_V188, blockedByFootprintV188 } from '../src/hub-depth-rooms-v188.js';
import { withPortVisitV188 } from '../src/hub-port-visit-v188.js';
import { act5CrewStatusV188, act5EpilogueV188 } from '../src/story-act5-v188.js';
import { advanceColonyLifeV188 } from '../src/colony-life-v188.js';
import { COLONY_SITE_IDS_V188 } from '../src/colony-reconstruction-v188.js';
import { createDefaultSave } from '../src/save.js';
import { buildDevSaveV188 } from '../devtools/dev-fixtures-v188.js';
import { buildDevCatalogV188 } from '../devtools/dev-catalog-v188.js';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const entries = new Map(buildDevCatalogV188().map(entry => [entry.id, entry])), dev = id => buildDevSaveV188(entries.get(id).launch).save;
const HOURS = { morning: 9, noon: 12.5, afternoon: 16, evening: 20, night: 23.5 };

test('the day of the port follows the clock of the ship', () => {
  assert.deepEqual([0, 5.99, 6, 11.9, 12, 14, 18.9, 19, 22, 24, 30, -1].map(portPhaseV188),
    ['night', 'night', 'morning', 'morning', 'noon', 'afternoon', 'afternoon', 'evening', 'night', 'night', 'morning', 'night']);
  assert.deepEqual([portClockTextV188(12.5), portClockTextV188(23.99), portClockTextV188(0)], ['12:30', '23:59', '00:00']);
  assert.deepEqual(Object.values(PORT_PHASES_V188).map(entry => entry.light), ['day', 'day', 'day', 'dusk', 'night']);
});

test('twelve named inhabitants, FR and EN, a line for every hour they are out', () => {
  assert.equal(PORT_RESIDENTS_V188.length, 12); assert.equal(new Set(PORT_RESIDENTS_V188.map(entry => entry.name)).size, 12);
  const save = createDefaultSave(1);
  for (const entry of PORT_RESIDENTS_V188) {
    for (const text of [entry.role, ...Object.values(entry.lines)]) assert.ok(text.fr && text.en && text.fr !== text.en, entry.id);
    for (const [phase, hour] of Object.entries(HOURS)) {
      const line = portResidentLineV188(save, entry.id, hour);
      assert.equal(Boolean(line), Boolean(entry.posts[phase]), `${entry.id} ${phase}`);
      if (line) assert.notEqual(line, portResidentLineV188(save, entry.id, hour, 'en'));
    }
  }
  assert.deepEqual(createPortCrowdV188(HOURS.night).map(entry => entry.id), ['lucia-ferro', 'samuel-crane', 'nell-hartigan'], 'at night: the doctor on duty and two rounds');
  assert.ok(createPortCrowdV188(HOURS.evening).filter(entry => entry.x > 1240 && entry.x < 1580).length >= 6, 'the evening meal gathers people');
  assert.equal(portResidentCardV188(save, 'milo-hartigan', HOURS.night), null, 'the child is indoors at night');
  for (const text of Object.values(PORT_VISIT_TEXT_V188)) assert.ok(text.fr && text.en);
});

test('nobody stands in an object of the quay, and two people never share a place', () => {
  for (const [phase, hour] of Object.entries(HOURS)) {
    const crowd = createPortCrowdV188(hour);
    for (const actor of crowd) for (let x = actor.x; x <= (actor.to ?? actor.x); x += 10)
      assert.ok(!blockedByFootprintV188(PORT_DEPTH_ROOM_V188, x, actor.z, 14), `${phase} ${actor.id} at ${x}`);
    for (const a of crowd) for (const b of crowd) if (a !== b && a.to === null && b.to === null) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) >= 28, `${phase} ${a.id}/${b.id}`);
    for (let i = 0; i < 1200; i += 1) stepPortCrowdV188(crowd, .05);
    for (const actor of crowd) assert.ok(actor.x >= Math.min(actor.from, actor.to ?? actor.from) && actor.x <= Math.max(actor.from, actor.to ?? actor.from));
  }
  const watch = createPortCrowdV188(HOURS.night), samuel = watch.find(entry => entry.id === 'samuel-crane');
  for (let i = 0; i < 300; i += 1) stepPortCrowdV188(watch, .05);
  assert.ok(samuel.x > samuel.from, 'the round walks'); const at = samuel.x;
  assert.equal(nearestPortResidentV188(watch, { x: at - 20, z: samuel.z }).id, 'samuel-crane');
  for (let i = 0; i < 40; i += 1) stepPortCrowdV188(watch, .05, { x: at - 20, z: samuel.z });
  assert.equal(samuel.x, at); assert.equal(samuel.facing, -1, 'stops and turns to the marine');
});

test('the visit: open after the arrival, only from Cocyte, never under siege; it leaves the save alone', () => {
  const save = dev('port-visit-noon'); assert.equal(portVisitStatusV188(save), 'ready');
  const before = structuredClone(save); portResidentCardV188(save, 'dalia-moreau', 12.5); portBoardV188(save); assert.deepEqual(save, before);
  const change = mutate => { const copy = structuredClone(save); mutate(copy); return portVisitStatusV188(copy); };
  assert.equal(change(copy => { copy.galaxy.shipWorldIdV116 = 'world-01-acheron-lv-426'; }), 'away');
  assert.equal(change(copy => { copy.strategy.currentOperation = { campaignId: 'colony-c1' }; }), 'operation');
  assert.equal(change(copy => { copy.galaxy.jumpV116 = { phase: 'charging' }; }), 'jumping');
  assert.equal(change(copy => { copy.storyCampaignV188.act5 = { phase: 'final' }; }), 'siege');
  assert.equal(change(copy => { copy.portMeridienV90 = { phase: 'triage' }; copy.openingV88 = { phase: 'ready' }; }), 'hub-closed');
  assert.equal(portVisitStatusV188(null), 'hub-closed'); assert.equal(portVisitStatusV188(createDefaultSave(1)), 'hub-closed');
  assert.match(portBoardV188(save).text, /Rétablie · \d+ habitants/); assert.match(portBoardV188(save, 'en').text, /Restored · \d+ inhabitants/);
});

test('the hub layer: contacts, no write to the quay state, and no effect outside a visit', () => {
  const calls = [];
  class Base {
    start(state, options) { this.options = options; this.state = { deck: 3 }; this.port = options.portMeridienV90?.phase === 'complete'; this.player = { x: 1348, y: 532, w: 44, h: 92, grounded: true, alive: true, depthZ: -10 }; this.running = true; }
    isPortMeridienV90() { return this.port; } nearestInteraction() { return 'base'; } interact() { calls.push('base'); return 'base'; } update() {} submitPortV90() { calls.push('write'); return false; }
    persist() { calls.push('persist'); } statusPrompt() { return 'A/D marcher'; } emitStatus() {} getSnapshot() { return {}; }
  }
  const hub = new (withPortVisitV188(Base))(); hub.onAction = action => calls.push(action.action);
  hub.start({}, { portVisitV188: { hour: 12.5 }, portMeridienV90: { phase: 'triage' }, openingV88: { phase: 'complete', freight: 'energy' } });
  assert.ok(hub.isPortVisitV188()); assert.equal(hub.options.openingV88.freight, 'energy'); assert.equal(hub.options.portMeridienV90.phase, 'complete');
  hub.interact(); assert.deepEqual(calls, ['port-visit:talk:dalia-moreau']); assert.match(hub.statusPrompt(), /DALIA MOREAU/);
  assert.equal(hub.submitPortV90('checkpoint'), true); hub.persist(); assert.equal(calls.length, 1, 'nothing is written');
  hub.player.x = 166; assert.equal(hub.nearestInteraction().action, 'port-visit:return'); hub.player.x = 2288; assert.equal(hub.nearestInteraction().action, 'port-visit:board');
  hub.start({}, { portMeridienV90: { phase: 'triage' } }); assert.equal(hub.isPortVisitV188(), false); assert.equal(hub.nearestInteraction(), 'base'); assert.equal(hub.submitPortV90('x'), false);
  const app = read('src/app.js');
  assert.match(app, /withHubAsphodeleV188\(withPortVisitV188\(HubGame\)\)/); assert.match(app, /hubEngine\.isPortVisitV188\?\.\(\)\) return \{\}/); assert.match(app, /startsWith\('port-visit:'\)/);
});

test('at night an intrusion call comes before the others (§43.3)', () => {
  const at = hour => { const save = createDefaultSave(1); save.galaxy.completedCampaignIds = ['special-archive-relay', 'colony-c1'];
    save.colonyV188 = { schema: 188, sites: Object.fromEntries(COLONY_SITE_IDS_V188.map(id => [id, { invested: 1, validated: 1 }])) }; save.clock.hour = hour; advanceColonyLifeV188(save); return advanceColonyLifeV188(save)?.id; };
  assert.equal(at(10), 'processor'); assert.equal(at(23), 'intrusion');
});

test('free play: Vega relieved or Inez resigned stay aboard under a new status', () => {
  const vega = dev('life-status-vega'), inez = dev('life-status-inez'), has = (save, id) => save.crew.some(member => member.id === id && member.status !== 'dead');
  assert.match(act5CrewStatusV188(vega, 'crew-01-mara-vega').status, /Relevée/); assert.equal(act5CrewStatusV188(vega, 'crew-09-inez-harlow'), null);
  assert.match(act5CrewStatusV188(inez, 'crew-09-inez-harlow', 'en').status, /Resigned/); assert.equal(act5CrewStatusV188(inez, 'crew-01-mara-vega'), null);
  assert.ok(has(vega, 'crew-01-mara-vega') && has(inez, 'crew-09-inez-harlow'));
  assert.match(JSON.stringify(act5EpilogueV188(vega)), /reste à bord, sans commandement/); assert.match(JSON.stringify(act5EpilogueV188(inez)), /reste à bord, hors contrat/);
  assert.equal(act5CrewStatusV188(dev('life-free-convoy'), 'crew-01-mara-vega'), null, 'nothing changes when the relay speaks'); assert.equal(act5CrewStatusV188(createDefaultSave(1), 'crew-01-mara-vega'), null);
});

test('each resident shows a face when spoken to: the port portraits, or their own figure framed', async () => {
  const { portPortraitLoaderV188 } = await import('../src/port-portraits-v188.js'), { PORT_RESIDENTS_V188 } = await import('../src/port-life-v188.js');
  const ctx = new Proxy({}, { get: (target, key) => key in target ? target[key] : /Gradient/.test(String(key)) ? () => ({ addColorStop() {} }) : () => {}, set: (target, key, value) => { target[key] = value; return true; } });
  let figures = 0, portraits = 0;
  for (const resident of PORT_RESIDENTS_V188) portPortraitLoaderV188(resident.id, 'night', (c, actor, x, feet) => { figures++; assert.equal(actor.art, resident.art); assert.equal(feet, resident.h); }, profile => { portraits++; return { complete: false, src: profile.source }; }).draw(ctx, 'x', 640, 280);
  assert.equal(portraits, 3); assert.equal(figures, PORT_RESIDENTS_V188.length - 3); assert.equal(portPortraitLoaderV188('nobody', 'day'), null);
});
