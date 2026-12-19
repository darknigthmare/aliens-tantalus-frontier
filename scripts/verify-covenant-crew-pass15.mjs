import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import { publicCovenantPathAdmissionV011 as admit } from './public-covenant-admissions-v011.mjs';

const require = createRequire(import.meta.url);
const source = '../modules/covenant/dlc/covenant/';
const { createRegistry, CREW_PORTRAITS, STATION_ART, STATIONS } = require(source + 'sprite-registry-v011.js');
const { CovenantEngine } = require(source + 'core.js');
const data = require(source + 'content.js');
const manifest = require('../dlc/covenant/sprites-v011.json');
const inventory = [...Object.values(STATION_ART), ...Object.values(CREW_PORTRAITS)];
const prefix = '/assets/story/covenant-pass15/';
const historic = '/assets/openai/sprites/alien-covenant-v015/';
const engine = () => new CovenantEngine(data, { difficulty: 'explorer' });

function setup(mode) {
  const urls = [];
  class ImageClass {
    set src(url) {
      urls.push(url);
      if (mode === 'offline') return this.onerror();
      const asset = inventory.find(a => a.path === url);
      this.naturalWidth = asset.width + (mode === 'bad-width' ? 1 : 0);
      this.naturalHeight = asset.height;
      this.onload();
    }
  }
  return { bank: createRegistry({ manifest, ImageClass }), urls };
}

test('The four original furnishings, their four active views and six contact portraits retain distinct identities', () => {
  const originals = inventory.filter(a => a.path.startsWith(historic));
  assert.equal(originals.length, 4);
  const fresh = inventory.filter(a => a.path.startsWith(prefix));
  assert.equal(fresh.length, 10);
  assert.equal(new Set(inventory.map(a => a.sha256)).size, 14);
  assert.deepEqual(readdirSync(new URL('..' + prefix, import.meta.url)).sort(), fresh.map(a => a.id + '.png').sort());
  for (const a of inventory) {
    const bytes = readFileSync(new URL('..' + a.path, import.meta.url));
    assert.equal(bytes.length, a.bytes);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), a.sha256);
    assert.equal(bytes.readUInt32BE(16), a.width);
    assert.equal(bytes.readUInt32BE(20), a.height);
    if (a.alphaBounds) {
      assert.equal(bytes[25], 6);
      const [l, t, r, b] = a.alphaBounds;
      assert.ok(l >= 0 && l < r && r <= a.width && t >= 0 && t < b && b <= a.height);
      assert.deepEqual(a.anchor, [(l + r) / 2, b]);
    }
    if (originals.includes(a)) {
      const name = a.path.slice(1);
      assert.ok(admit(name, { built: true }));
      assert.equal(admit(name, { built: true, directory: true }), false);
      assert.equal(admit(name.replace('.png', '-alt.png'), { built: true }), false);
    }
  }
  assert.equal(admit(historic.slice(1) + 'manifest.json', { built: true }), false);
});

test('All eight props follow the seven existing action records before and after save import', () => {
  const { bank } = setup();
  assert.equal(Object.keys(STATIONS).length, 8);
  assert.equal(new Set(Object.values(STATIONS).map(s => s.action)).size, 7);
  for (const [id, s] of Object.entries(STATIONS)) {
    const e = engine();
    e.enter(s.room, '');
    const prop = e.room.props.find(o => o.id === id);
    assert.equal(prop.solid, false);
    const a = e.room.actions.find(a => a.id === s.action);
    // Complete preceding interaction(s) at the native action point.
    for (const action of e.room.actions) {
      Object.assign(e.state.player, { x: action.x, z: action.z, y: 0 });
      if (action === a) break;
      assert.equal(e.tryAction(action.id), true);
    }
    const before = e.export();
    assert.equal(bank.station(e.room.id, prop, e.done(s.action)).entry, STATION_ART[s.image + '-base']);
    assert.deepEqual(e.export(), before);
    assert.ok(e.tryAction(a.id));
    const copy = engine();
    copy.import(e.export());
    assert.ok(copy.done(a.id));
    const after = copy.export();
    assert.equal(bank.station(copy.room.id, prop, copy.done(a.id)).entry, STATION_ART[s.image]);
    assert.deepEqual(copy.export(), after);
    copy.import(before);
    assert.equal(bank.station(copy.room.id, prop, copy.done(a.id)).entry, STATION_ART[s.image + '-base']);
  }
});

test('Unrelated screens, solids, displaced props and missing views keep the native renderer', () => {
  const { bank, urls } = setup();
  for (const r of data.rooms) for (const prop of r.props) {
    if (!Object.hasOwn(STATIONS, prop.id)) assert.equal(bank.station(r.id, prop, true), null);
    else {
      assert.equal(bank.station('whiteroom', prop, true), null);
      for (const edit of [{ solid: true }, { x: prop.x + 1 }, { z: prop.z - .01 }, { kind: 'bench' }, { h: 1 }, { w: 1 }])
        assert.equal(bank.station(r.id, { ...prop, ...edit }, true), null);
    }
  }
  assert.deepEqual(urls, []);
  const room = data.rooms.find(r => r.id === 'bridge');
  for (const mode of ['bad-width', 'offline']) {
    const db = setup(mode);
    for (const active of [false, true, false, true])
      assert.equal(db.bank.station(room.id, room.props[0], active), null);
    assert.equal(db.urls.length, 2);
  }
});

test('Six native contacts unlock only their own voice after a real exchange, including a saved return', () => {
  assert.equal(Object.keys(CREW_PORTRAITS).length, 6);
  for (const [id, image] of Object.entries(CREW_PORTRAITS)) {
    const e = engine(), def = e.actorDefs.get(id);
    assert.equal(image.id, def.role);
    e.enter(def.room, '');
    const npc = e.crew().find(a => a.id === id);
    Object.assign(e.state.player, { x: npc.x - 36, z: npc.z, y: 0 });
    assert.equal(e.collides(npc.x - 36, npc.z), false);
    const talk = e.beginConversation();
    assert.equal(talk.id, id);
    assert.ok(!e.state.codex.includes(def.codex));
    const topic = id === 'lope-landing' ? 'route' : 'poste';
    assert.ok(e.chooseTopic(topic));
    e.endConversation();
    const resumed = engine();
    resumed.import(e.export());
    assert.deepEqual(resumed.state.contacts, [id + ':' + topic]);
    assert.deepEqual(resumed.state.codex.filter(item => item.startsWith('voice-')), [def.codex]);
  }
});
