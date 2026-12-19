'use strict';
// Unit fixtures here replace Canvas, Image and the parent renderer.
// Gameplay and real PNG decoding are exercised separately by the historical
// pilots and browser QA; these tests make no claim about film likeness.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { compileManifest, createRegistry } = require('../dlc/covenant/sprite-registry-v011.js');
const rendererSource = fs.readFileSync(path.join(__dirname, '../dlc/covenant/sprite-art-v011.js'), 'utf8');

function asset(overrides = {}) {
  return {
    id: 'daniels-work', kind: 'human', key: 'daniels-work', state: 'idle',
    path: '/assets/openai/sprites/alien-covenant-v011/daniels-work.png',
    width: 140, height: 240, bytes: 100, sha256: 'a'.repeat(64),
    alphaBounds: [10, 20, 110, 220], alphaThreshold: 32,
    anchor: [60, 220], logicalHeight: 122, sourceFacing: 1,
    verified1to1: false, ...overrides
  };
}
function manifest(assets = [asset()]) {
  return { schemaVersion: 1, release: '0.11.0', verified1to1: false, assets };
}
function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) freeze(child);
  }
  return value;
}

test('manifest admits exact state and optional room only', () => {
  const compiled = compileManifest(manifest([asset({ rooms: ['cryo'] })]));
  assert.equal(compiled.resolve('human', 'daniels-work', 'idle', 'cryo').id, 'daniels-work');
  assert.equal(compiled.resolve('human', 'daniels-work', 'walk', 'cryo'), null);
  assert.equal(compiled.resolve('human', 'daniels-work', 'idle', 'cargo'), null);
  assert.equal(compiled.resolve('creature', 'daniels-work', 'idle', 'cryo'), null);
  assert.throws(() => { compiled.entries[0].anchor[0] = 12; }, TypeError);
});

test('unsafe path, duplicate identity/state and invalid geometry are rejected', () => {
  const invalid = [
    { path: 'https://example.invalid/daniels-work.png' },
    { path: '/assets/openai/sprites/alien-covenant-v011/../outside.png' },
    { id: '../outside' }, { key: '' }, { state: 'anything' },
    { width: 0 }, { height: 9000 }, { bytes: 0 }, { sha256: 'unverified' },
    { alphaBounds: [0, 0, 150, 240] }, { alphaBounds: [20, 20, 10, 220] },
    { anchor: [1, 220] }, { logicalHeight: NaN }, { sourceFacing: 0 },
    { verified1to1: true }, { rooms: ['../cargo'] }, { heldGrip: [1, Infinity] }
  ];
  for (const change of invalid) assert.throws(() => compileManifest(manifest([asset(change)])));
  assert.throws(() => compileManifest(manifest([asset(), asset()])), /identity/);
  assert.throws(() => compileManifest(manifest([
    asset(), asset({ id: 'other', path: '/assets/openai/sprites/alien-covenant-v011/other.png' })
  ])), /Duplicate visual state/);
});

test('failed manifest replacement leaves the last admitted set intact', () => {
  const registry = createRegistry({ manifest: manifest(), ImageClass: null });
  assert.throws(() => registry.useManifest(manifest([asset({ verified1to1: true })])));
  assert.equal(registry.entries().length, 1);
  assert.equal(registry.entry('human', 'daniels-work').id, 'daniels-work');
});

test('loading is lazy, exact decode dimensions are required, and images are reused', () => {
  const created = [];
  class ImageDouble {
    constructor() { created.push(this); }
  }
  const registry = createRegistry({ manifest: manifest(), ImageClass: ImageDouble });
  assert.equal(created.length, 0);
  assert.equal(registry.sprite('human', 'daniels-work', 'walk'), null);
  assert.equal(created.length, 0);
  assert.equal(registry.sprite('human', 'daniels-work'), null);
  assert.equal(created.length, 1);
  assert.equal(created[0].src, asset().path);
  created[0].naturalWidth = 140; created[0].naturalHeight = 240; created[0].onload();
  assert.equal(registry.sprite('human', 'daniels-work').image, created[0]);
  assert.equal(registry.sprite('human', 'daniels-work').image, created[0]);
  assert.equal(created.length, 1);
});

test('wrong image size or image failure remains a visible fallback signal', () => {
  const created = [];
  class ImageDouble { constructor() { created.push(this); } }
  const registry = createRegistry({ manifest: manifest(), ImageClass: ImageDouble });
  registry.sprite('human', 'daniels-work');
  created[0].naturalWidth = 141; created[0].naturalHeight = 240; created[0].onload();
  assert.equal(registry.sprite('human', 'daniels-work'), null);
  assert.equal(registry.inspect().images[0].status, 'invalid-size');
  registry.useManifest(manifest());
  registry.sprite('human', 'daniels-work');
  created[1].onerror();
  assert.equal(registry.sprite('human', 'daniels-work'), null);
  assert.equal(registry.inspect().images[0].status, 'unavailable');
});

test('network error resolves to zero sprites without replacing Canvas', async () => {
  const registry = createRegistry({ ImageClass: null, fetcher: async () => ({ ok: false }) });
  assert.equal(await registry.load(), 0);
  assert.equal(registry.inspect().status, 'unavailable');
  assert.equal(registry.sprite('human', 'daniels-work'), null);
});

test('concurrent manifest loads share one request and valid inline data avoids fetch', async () => {
  let requests = 0;
  const fetcher = async () => { requests++; return { ok: true, json: async () => manifest() }; };
  const registry = createRegistry({ ImageClass: null, fetcher });
  assert.deepEqual(await Promise.all([registry.load(), registry.load()]), [1, 1]);
  assert.equal(requests, 1);
  const inline = createRegistry({ manifest: manifest(), ImageClass: null, fetcher });
  assert.equal(await inline.load(), 1);
  assert.equal(requests, 1);
});

function harness(rows = [], options = {}) {
  const commands = [], inherited = [];
  const profile = { id: 'daniels-work', build: 1, gun: null, ...options.profile };
  const engine = options.realEngine || {
    room: { id: 'cryo', exits: [], props: [], ...options.room },
    state: { weapon: false, hidden: false, sequence: null, ...options.state },
    motion: { moving: false, run: false, crouch: false, ...options.motion },
    appearance: () => profile, currentWeapon: () => ({ id: 'beretta' }),
    done: () => false, ...options.engine
  };
  const compiled = compileManifest(options.manifest || manifest(rows));
  const registry = {
    sprite(kind, key, state = 'idle', room = null, time = 0, actorId = null) {
      const entry = compiled.resolve(kind, key, state, room, time, actorId);
      const cycle = compiled.cycle(kind, key, state, room, actorId);
      return entry ? { entry, image: { id: entry.id },
        ...(cycle ? { cycle: cycle.id, consumer: cycle.consumer || 'player' } : {}) } : null;
    }
  };
  const context2d = new Proxy({}, {
    get(_target, method) { return (...args) => commands.push([method, ...args]); },
    set() { return true; }
  });
  class Parent {
    constructor(canvas, E) { this.c = context2d; this.engine = E; this.W = 1440; }
    project(x) { return { x, y: 420, s: 1 }; }
    propPoint(o) { return this.project(o.x); }
    ellipse(...args) { commands.push(['ellipse', ...args]); }
    line(...args) { commands.push(['line', ...args]); }
    poly(...args) { commands.push(['poly', ...args]); }
    human(...args) { inherited.push(['human', ...args]); }
    creature(...args) { inherited.push(['creature', ...args]); }
    gun(...args) { inherited.push(['gun', ...args]); }
    prop(...args) { inherited.push(['prop', ...args]); }
    sky(...args) { inherited.push(['sky', ...args]); }
  }
  const context = { CovenantRenderer: Parent, CovenantSpritesV011: registry };
  vm.runInNewContext(rendererSource, context, { filename: 'sprite-art-v011.js' });
  if (!options.realEngine) freeze(engine);
  freeze(profile);
  return { renderer: new context.CovenantRenderer({}, engine), engine, commands, inherited };
}
const actor = () => ({ x: 100, z: 0.5, y: 0, facing: 1, phase: 'idle' });
const creature = (phase = 'idle') => ({
  id: 'neo-test', kind: 'neomorph', x: 100, z: 0.5, y: 0,
  facing: 1, phase, alive: true, stun: 0
});
const creatureAsset = (state = 'idle') => asset({
  id: state === 'attack' ? 'neomorph-attack' : 'neomorph',
  path: '/assets/openai/sprites/alien-covenant-v011/' + (state === 'attack' ? 'neomorph-attack' : 'neomorph') + '.png',
  kind: 'creature', key: 'neomorph', state, logicalHeight: 176
});
const propAsset = (key, overrides = {}) => asset({
  id: 'prop-' + key, path: '/assets/openai/sprites/alien-covenant-v011/prop-' + key + '.png',
  kind: 'prop', key, logicalHeight: 100, ...overrides
});

test('neutral human uses meaningful alpha bounds and anchors feet at the ground', () => {
  const h = harness([asset()]);
  h.renderer.human(actor());
  const call = h.commands.find(row => row[0] === 'drawImage');
  assert.deepEqual(call.slice(2), [10, 20, 100, 200, -30.5, -122, 61, 122]);
  assert.equal(h.inherited.length, 0);
  assert.equal(h.renderer.spriteDrawsV011.human, 1);
});

test('facing reflection does not mutate actor or engine', () => {
  const h = harness([asset()]);
  const a = freeze({ ...actor(), facing: -1 });
  const before = JSON.stringify(h.engine);
  h.renderer.human(a);
  assert.ok(h.commands.some(row => row[0] === 'scale' && row[1] === -1 && row[2] === 1));
  assert.equal(JSON.stringify(h.engine), before);
  assert.equal(a.facing, -1);
});

test('Walter left-hand injury cannot become a right-hand injury through reflection', () => {
  for (const sourceFacing of [1, -1]) {
    const row = asset({ id: 'walter-injured', key: 'walter-injured', sourceFacing,
      path: '/assets/openai/sprites/alien-covenant-v011/walter-injured.png' });
    for (const facing of [1, -1]) {
      const h = harness([row], { profile: { id: 'walter-injured' } });
      const person = freeze({ ...actor(), id: 'synthetic-return', facing });
      h.renderer.human(person, 'walter');
      const images = h.commands.filter(command => command[0] === 'drawImage');
      if (facing === sourceFacing) {
        assert.equal(images.length, 1);
        assert.equal(h.inherited.length, 0);
        assert.ok(h.commands.some(command => command[0] === 'scale' && command[1] === 1));
      } else {
        assert.equal(images.length, 0);
        assert.equal(h.inherited[0][0], 'human');
        assert.equal(h.renderer.spriteDrawsV011.human, 0);
      }
    }
  }
});

test('moving and armed characters do not borrow a neutral free-hands pose', () => {
  const walking = harness([asset()]);
  walking.renderer.human(actor(), 'daniels', true);
  assert.equal(walking.inherited[0][0], 'human');
  const armed = harness([asset()], { state: { weapon: true } });
  armed.renderer.human(actor());
  assert.equal(armed.inherited[0][0], 'human');
  const noGrip = harness([asset({ state: 'armed' })], { state: { weapon: true } });
  noGrip.renderer.human(actor());
  assert.equal(noGrip.inherited[0][0], 'human');
});

test('crawl, airborne, hidden and death states retain original behavior', () => {
  for (const options of [{ room: { crawl: true } }, { engine: { dead: true } }, { engine: { scanning: true } }]) {
    const h = harness([asset()], options); h.renderer.human(actor());
    assert.equal(h.inherited[0][0], 'human');
  }
  const airborne = harness([asset()]); airborne.renderer.human({ ...actor(), y: 20 });
  assert.equal(airborne.inherited[0][0], 'human');
  const hidden = harness([asset()], { state: { hidden: true } }); hidden.renderer.human(actor());
  assert.equal(hidden.inherited.length, 0);
  assert.equal(hidden.commands.length, 0);
});

test('airborne attack image appears only during lunge; windup keeps native telegraph', () => {
  const h = harness([creatureAsset(), creatureAsset('attack')]);
  h.renderer.creature(creature('windup'));
  assert.equal(h.inherited[0][0], 'creature');
  assert.equal(h.commands.filter(row => row[0] === 'drawImage').length, 0);
  h.renderer.creature(creature('lunge'));
  assert.equal(h.commands.find(row => row[0] === 'drawImage')[1].id, 'neomorph-attack');
  assert.equal(h.renderer.spriteDrawsV011.creature, 1);
});

test('creature movement, death, stun and scripted sequence remain procedural', () => {
  for (const enemy of [
    creature('chase'), { ...creature(), alive: false }, { ...creature(), stun: 1 },
    creature('captured'), creature('retreated')
  ]) {
    const h = harness([creatureAsset()]); h.renderer.creature(freeze(enemy));
    assert.equal(h.inherited[0][0], 'creature');
    assert.equal(h.renderer.spriteDrawsV011.creature, 0);
  }
  const scripted = harness([creatureAsset()], { state: { sequence: { enemy: 'neo-test' } } });
  scripted.renderer.creature(creature());
  assert.equal(scripted.inherited[0][0], 'creature');
});

test('a real weapon footprint is fitted without stretching its aspect ratio', () => {
  const row = asset({ id: 'weapon-beretta', kind: 'weapon', key: 'beretta',
    path: '/assets/openai/sprites/alien-covenant-v011/weapon-beretta.png' });
  const h = harness([row]); h.renderer.gun('beretta');
  const call = h.commands.find(value => value[0] === 'drawImage');
  assert.equal(call[8] / call[9], 100 / 200);
  assert.equal(h.renderer.spriteDrawsV011.weapon, 1);
});

test('tabletop object keeps a support and live mechanisms remain native', () => {
  const h = harness([propAsset('flute'), propAsset('crane')]);
  h.renderer.prop({ id: 'flute-room', kind: 'flute', x: 100, w: 120, h: 100 });
  assert.ok(h.commands.some(row => row[0] === 'poly'));
  assert.ok(h.commands.some(row => row[0] === 'drawImage' && row[1].id === 'prop-flute'));
  h.renderer.prop({ id: 'crane-room', kind: 'crane', x: 100, w: 120, h: 100 });
  assert.equal(h.inherited.at(-1)[0], 'prop');
});

test('open cryopod cannot replace a closed colonist capsule in another room', () => {
  const image = propAsset('cryopod', { rooms: ['cryo'] });
  const h = harness([image], { room: { id: 'colonistvault' } });
  h.renderer.prop({ id: 'vault-pod', kind: 'cryopod', x: 100, w: 120, h: 100 });
  assert.equal(h.inherited[0][0], 'prop');
  assert.equal(h.renderer.spriteDrawsV011.prop, 0);
});

test('suppressed props and burning lander do not reappear through sprite overrides', () => {
  const h = harness([propAsset('lander')], { room: { exits: [{ id: 'door-a' }] } });
  h.renderer.prop({ id: 'lander-prop', kind: 'lander', x: 100, w: 120, h: 100, renderSuppressedByExit: 'door-a' });
  assert.equal(h.inherited.length, 0); assert.equal(h.commands.length, 0);
  const burning = harness([propAsset('lander')], { room: { id: 'burning' } });
  burning.renderer.prop({ id: 'lander-prop', kind: 'lander', x: 100, w: 120, h: 100 });
  assert.equal(burning.inherited[0][0], 'prop');
});

test('console PNGs cannot mask functional panels or navigation displays', () => {
  const h = harness([propAsset('console'), propAsset('navigationdisplay')]);
  for (const kind of ['console', 'navigationdisplay']) {
    h.renderer.prop({ id: kind + '-bridge', kind, x: 100, w: 120, h: 100 });
  }
  assert.equal(h.inherited.filter(row => row[0] === 'prop').length, 2);
  assert.equal(h.renderer.spriteDrawsV011.prop, 0);
});


function walkingManifest(key = 'daniels-work', rooms = ['cryo', 'service', 'cabin', 'funeralairlock', 'evaprep', 'bridge', 'comms']) {
  const folder = key === 'daniels-work' ? 'v012' : 'v013';
  const frames = Array.from({ length: 8 }, (_, index) => {
    const id = key + '-walk-' + String(index + 1).padStart(2, '0');
    return asset({ id, key, state: 'walk', logicalHeight: key === 'daniels-eva' ? 139 : 122,
      path: '/assets/openai/sprites/alien-covenant-' + folder + '/' + id + '.png', rooms });
  });
  return { schemaVersion: 1, release: key === 'daniels-work' ? '0.12.0' : '0.13.0', verified1to1: false,
    assets: [asset(), ...frames], cycles: [{
      id: key + '-walk', kind: 'human', key, state: 'walk',
      angularFrequency: 11, frames: frames.map(frame => frame.id)
    }] };
}

test('explicit walk cycle keeps the legacy idle binding and selects supplied phases by simulation time', () => {
  const raw = walkingManifest(), compiled = compileManifest(raw), period = 2 * Math.PI / 11;
  assert.equal(compiled.resolve('human', 'daniels-work', 'idle', 'cryo').id, 'daniels-work');
  assert.equal(compiled.cycles.length, 1);
  assert.equal(compiled.entries.length, 9);
  for (let index = 0; index < 8; index++) {
    const time = period * (index + .25) / 8;
    const current = compiled.resolve('human', 'daniels-work', 'walk', 'cryo', time);
    assert.equal(current.id, raw.cycles[0].frames[index]);
    assert.equal(compiled.resolve('human', 'daniels-work', 'walk', 'cryo', time + period).id, current.id);
  }
  assert.equal(compiled.resolve('human', 'daniels-work', 'walk', 'landing', 0), null);
  assert.equal(compiled.resolve('human', 'daniels-work', 'run', 'cryo', 0), null);
  assert.equal(compiled.resolve('human', 'daniels-work', 'walk', 'cryo', NaN), null);
  assert.throws(() => { compiled.cycles[0].frames.pop(); }, TypeError);
});

test('missing, shared, incompatible and implicit cycle phases cannot replace an admitted set', () => {
  const variants = [
    raw => raw.assets.pop(),
    raw => raw.cycles[0].frames.pop(),
    raw => { raw.cycles[0].frames[1] = raw.cycles[0].frames[0]; },
    raw => { raw.cycles[0].angularFrequency = 12; },
    raw => { raw.assets[1].heldGrip = [30, 50]; },
    raw => { raw.assets[1].sourceFacing = -1; },
    raw => { raw.assets[1].rooms = ['landing']; },
    raw => { raw.assets[1].key = 'walter'; },
    raw => raw.assets.push(asset({ id: 'extra-walk', state: 'walk',
      path: '/assets/openai/sprites/alien-covenant-v012/extra-walk.png' })),
    raw => raw.cycles.push({ ...raw.cycles[0], id: 'another-cycle' })
  ];
  const registry = createRegistry({ manifest: manifest(), ImageClass: null });
  for (const change of variants) {
    const raw = walkingManifest(); change(raw);
    assert.throws(() => registry.useManifest(raw));
    assert.equal(registry.entries().length, 1);
    assert.equal(registry.entry('human', 'daniels-work').id, 'daniels-work');
  }
  const raw = walkingManifest(); delete raw.cycles;
  assert.throws(() => compileManifest(raw), /complete declared cycle/);
  assert.throws(() => compileManifest({ ...walkingManifest(), release: '0.11.0' }), /cycles/);
});

test('all eight frames must decode before any cycle frame can draw', () => {
  const created = [];
  class ImageDouble { constructor() { created.push(this); } }
  const registry = createRegistry({ manifest: walkingManifest(), ImageClass: ImageDouble });
  assert.equal(registry.sprite('human', 'daniels-work', 'walk', 'cryo', .1), null);
  assert.equal(created.length, 8);
  for (const image of created.slice(0, 7)) {
    image.naturalWidth = 140; image.naturalHeight = 240; image.onload();
  }
  assert.equal(registry.sprite('human', 'daniels-work', 'walk', 'cryo', .1), null);
  assert.equal(registry.inspect().cycles[0].ready, false);
  created[7].naturalWidth = 140; created[7].naturalHeight = 240; created[7].onload();
  const ready = registry.sprite('human', 'daniels-work', 'walk', 'cryo', .1);
  assert.equal(ready.cycle, 'daniels-work-walk');
  assert.equal(registry.inspect().cycles[0].ready, true);
  assert.equal(registry.sprite('human', 'daniels-work', 'walk', 'cryo', .1).image, ready.image);
  created[7].onerror();
  assert.equal(registry.sprite('human', 'daniels-work', 'walk', 'cryo', .1), null);
});

test('cycle rendering reads a frozen simulation clock and preserves the engine and source geometry', () => {
  const raw = walkingManifest(), h = harness([], {
    manifest: raw, motion: { moving: true }, state: { time: .2 }, engine: { paused: true }
  });
  const before = JSON.stringify(h.engine), person = freeze(actor());
  h.renderer.human(person, 'daniels', true);
  h.renderer.human(person, 'daniels', true);
  const calls = h.commands.filter(row => row[0] === 'drawImage');
  assert.equal(calls.length, 2);
  assert.equal(calls[0][1].id, calls[1][1].id, 'Paused redraws keep the same supplied frame');
  assert.deepEqual(calls[0].slice(2), [10, 20, 100, 200, -30.5, -122, 61, 122]);
  assert.equal(h.inherited.length, 0);
  assert.equal(JSON.stringify(h.engine), before);
  assert.equal(h.renderer.spriteFrameDrawsV012[calls[0][1].id], 2);
});

test('walk cycle cannot cover blocked input, sprinting, weapons or special interactions', () => {
  const variants = [
    { motion: { moving: false } },
    { motion: { moving: true, run: true } },
    { state: { weapon: true } },
    { room: { crawl: true } },
    { engine: { grip: {} } },
    { engine: { work: {} } },
    { engine: { scanning: {} } },
    { engine: { healing: 1 } },
    { engine: { rotating: {} } },
    { engine: { detector: true } },
    { engine: { reloadTime: 1 } },
    { engine: { shoveCooldown: 2 } },
    { motion: { moving: true, crouch: true } },
    { engine: { dead: true } }
  ];
  for (const options of variants) {
    const h = harness([], { ...options, manifest: walkingManifest(),
      motion: { moving: true, ...options.motion } });
    h.renderer.human(actor(), 'daniels', true);
    assert.equal(h.commands.filter(row => row[0] === 'drawImage').length, 0);
    assert.equal(h.inherited[0][0], 'human');
  }
  const airborne = harness([], { manifest: walkingManifest(), motion: { moving: true } });
  airborne.renderer.human({ ...actor(), y: 3 }, 'daniels', true);
  assert.equal(airborne.inherited[0][0], 'human');
});

test('a V012 prop binds to the reviewed instance and room, without replacing its whole family', () => {
  const row = propAsset('identification', {
    key: 'shaw-f10-identification', rooms: ['shaw'],
    path: '/assets/openai/sprites/alien-covenant-v012/prop-identification.png'
  });
  const raw = { schemaVersion: 1, release: '0.12.0', assets: [row] };
  const approved = harness([], { manifest: raw, room: { id: 'shaw' } });
  approved.renderer.prop({ id: 'shaw-f10-identification', kind: 'identification', x: 100, w: 70, h: 80 });
  assert.equal(approved.commands.filter(command => command[0] === 'drawImage').length, 1);
  const other = harness([], { manifest: raw, room: { id: 'shaw' } });
  other.renderer.prop({ id: 'another-identification', kind: 'identification', x: 100, w: 70, h: 80 });
  assert.equal(other.inherited[0][0], 'prop');
  const wrongRoom = harness([], { manifest: raw, room: { id: 'cryo' } });
  wrongRoom.renderer.prop({ id: 'shaw-f10-identification', kind: 'identification', x: 100, w: 70, h: 80 });
  assert.equal(wrongRoom.inherited[0][0], 'prop');
});

const newPlayerCycles = [
  { key: 'daniels', room: 'landing', height: 122 },
  { key: 'daniels-eva', room: 'sailaccess', height: 139 },
  { key: 'david-young', room: 'whiteroom', height: 122, safePresentation: true }
];

for (const profile of newPlayerCycles) {
  test(profile.key + ': all eight clock phases render in both directions without changing simulation', () => {
    const raw = walkingManifest(profile.key, [profile.room]);
    for (const facing of [-1, 1]) for (let index = 0; index < 8; index++) {
      const h = harness([], { manifest: raw, profile: { id: profile.key },
        room: { id: profile.room, safePresentation: !!profile.safePresentation },
        motion: { moving: true }, state: { time: (index + .25) / 8 * 2 * Math.PI / 11 },
        engine: { paused: true } });
      const person = freeze({ ...actor(), facing }), before = JSON.stringify(h.engine);
      h.renderer.human(person, 'daniels', true);
      const calls = h.commands.filter(row => row[0] === 'drawImage');
      assert.equal(calls.length, 1);
      assert.equal(calls[0][1].id, raw.cycles[0].frames[index]);
      assert.equal(calls[0][9], profile.height);
      assert.ok(h.commands.some(row => row[0] === 'scale' && row[1] === facing && row[2] === 1));
      assert.equal(h.inherited.length, 0);
      assert.equal(JSON.stringify(h.engine), before);
      assert.equal(person.facing, facing);
    }
  });

  test(profile.key + ': unsupported motion, actor roles and action states keep the native renderer', () => {
    const raw = walkingManifest(profile.key, [profile.room]);
    const variants = [
      { motion: { moving: false } }, { motion: { run: true } }, { motion: { crouch: true } },
      { room: { crawl: true } }, { engine: { grip: {} } }, { engine: { work: {} } },
      { engine: { scanning: {} } }, { engine: { healing: 1 } }, { engine: { rotating: {} } },
      { engine: { detector: true } }, { engine: { reloadTime: 1 } },
      { engine: { shoveCooldown: 2 } }, { engine: { dead: true } },
      { person: { y: 12 } }, { person: { id: 'npc-fixture', phase: 'walk' } }
    ];
    if (!profile.safePresentation) variants.push({ state: { weapon: true } });
    for (const change of variants) {
      const h = harness([], { manifest: raw, profile: { id: profile.key },
        room: { id: profile.room, safePresentation: !!profile.safePresentation, ...change.room },
        motion: { moving: true, ...change.motion }, state: change.state,
        engine: change.engine });
      h.renderer.human({ ...actor(), ...change.person }, 'daniels', true);
      assert.equal(h.commands.filter(row => row[0] === 'drawImage').length, 0);
      assert.equal(h.inherited[0][0], 'human');
    }
    if (profile.safePresentation) {
      const h = harness([], { manifest: raw, profile: { id: profile.key },
        room: { id: profile.room, safePresentation: true }, motion: { moving: true },
        state: { weapon: true }, engine: { currentWeapon() { throw Error('Tableau must not select a weapon'); } } });
      h.renderer.human(actor(), 'daniels', true);
      assert.equal(h.commands.filter(row => row[0] === 'drawImage').length, 1);
      assert.equal(h.inherited.length, 0);
    }
  });

  test(profile.key + ': one failed phase disables this cycle without disabling a ready costume', () => {
    const work = walkingManifest(), added = walkingManifest(profile.key, [profile.room]);
    const raw = { ...work, release: '0.13.0',
      assets: [...work.assets, ...added.assets.slice(1)], cycles: [...work.cycles, ...added.cycles] };
    const created = [];
    class ImageDouble { constructor() { created.push(this); } }
    const registry = createRegistry({ manifest: raw, ImageClass: ImageDouble });
    registry.sprite('human', 'daniels-work', 'walk', 'cryo', .1);
    for (const image of created) {
      image.naturalWidth = 140; image.naturalHeight = 240; image.onload();
    }
    assert.ok(registry.sprite('human', 'daniels-work', 'walk', 'cryo', .1));
    registry.sprite('human', profile.key, 'walk', profile.room, .1);
    assert.equal(created.length, 16);
    for (const image of created.slice(8, 15)) {
      image.naturalWidth = 140; image.naturalHeight = 240; image.onload();
    }
    created[15].onerror();
    for (let phase = 0; phase < 8; phase++) {
      assert.equal(registry.sprite('human', profile.key, 'walk', profile.room, phase / 8 * 2 * Math.PI / 11), null);
    }
    assert.ok(registry.sprite('human', 'daniels-work', 'walk', 'cryo', .1));
    assert.equal(registry.inspect().cycles.find(row => row.key === profile.key).ready, false);
    assert.equal(registry.inspect().cycles.find(row => row.key === 'daniels-work').ready, true);
  });
}

test('new costume cycles reject foreign rooms, unsupplied order and cross-version image substitution', () => {
  for (const profile of newPlayerCycles) {
    const otherRoom = profile.key === 'david-young' ? 'landing' : 'whiteroom';
    const variants = [
      raw => { raw.release = '0.12.0'; },
      raw => { for (const row of raw.assets.slice(1)) row.rooms = [otherRoom]; },
      raw => { for (const row of raw.assets.slice(1)) row.rooms = ['filterduct']; },
      raw => { for (const row of raw.assets.slice(1)) row.rooms = null; },
      raw => { for (const row of raw.assets.slice(1)) row.rooms = [profile.room, profile.room]; },
      raw => { for (const row of raw.assets.slice(1)) row.path = row.path.replace('v013', 'v012'); },
      raw => { raw.cycles[0].frames.reverse(); },
      raw => { delete raw.cycles; }
    ];
    for (const change of variants) {
      const raw = walkingManifest(profile.key, [profile.room]); change(raw);
      assert.throws(() => compileManifest(raw));
    }
  }
});

function npcWalkingManifest(frequency = 2.1, key = 'walter') {
  const onboard = ['ricks', 'oram'].includes(key);
  const room = key === 'weyland' ? 'whiteroom' : key === 'tennessee-eva' ? 'sailaccess' : key === 'karine' ? 'landerhold' : key === 'faris' ? 'landercockpit' : onboard ? 'bridge' : key === 'upworth' ? 'comms' : 'cryo';
  const version = key === 'weyland' ? '024' : key === 'tennessee-eva' ? '023' : key === 'karine' ? '022' : key === 'faris' ? '021' : onboard ? '015' : key === 'upworth' ? '017' : '014', actorId = key === 'weyland' ? 'weyland-opening' : key === 'tennessee-eva' ? key : key === 'karine' ? 'karine-hold' : key === 'faris' ? 'faris-cockpit' : key + '-' + room;
  const frames = Array.from({ length: 8 }, (_, index) => {
    const id = key + '-walk-' + String(index + 1).padStart(2, '0');
    return asset({ id, key, state: 'walk', rooms: [room], actors: [actorId],
      path: '/assets/openai/sprites/alien-covenant-v' + version + '/' + id + '.png' });
  });
  return { schemaVersion: 1, release: key === 'weyland' ? '0.24.0' : key === 'tennessee-eva' ? '0.23.0' : key === 'karine' ? '0.22.0' : key === 'faris' ? '0.21.0' : onboard ? '0.19.0' : key === 'upworth' ? '0.17.0' : '0.14.0', assets: frames, cycles: [{
    id: key + '-walk', kind: 'human', key, state: 'walk', consumer: 'npc',
    actors: [actorId], angularFrequency: frequency, frames: frames.map(row => row.id)
  }] };
}

function npcHarness(key = 'walter') {
  // Accessors let the test advance an external observation timeline while the
  // actual objects read by the renderer remain deeply frozen.
  const room = key === 'weyland' ? 'whiteroom' : key === 'tennessee-eva' ? 'sailaccess' : key === 'karine' ? 'landerhold' : key === 'faris' ? 'landercockpit' : ['ricks', 'oram'].includes(key) ? 'bridge' : key === 'upworth' ? 'comms' : 'cryo';
  const speed = ['ricks', 'upworth', 'faris', 'karine', 'tennessee-eva', 'weyland'].includes(key) ? 22 : 26;
  const timeline = { time: 0, x: key === 'weyland' ? 1520 : key === 'tennessee-eva' ? 1160 : key === 'karine' ? 350 : key === 'faris' ? 580 : key === 'upworth' ? 1050 : 450, z: key === 'weyland' ? .68 : .5, y: 0, facing: 1, phase: 'walk',
    room, profile: key, gun: null };
  const person = freeze({ id: key === 'weyland' ? 'weyland-opening' : key === 'tennessee-eva' ? key : key === 'karine' ? 'karine-hold' : key === 'faris' ? 'faris-cockpit' : key + '-' + room, room,
    get x() { return timeline.x; }, get z() { return timeline.z; }, get y() { return timeline.y; },
    get facing() { return timeline.facing; }, get phase() { return timeline.phase; } });
  const h = harness([], { manifest: npcWalkingManifest(2.1, key), engine: {
    state: { get time() { return timeline.time; }, weapon: false },
    room: { get id() { return timeline.room; } },
    appearance: () => freeze({ id: timeline.profile, gun: timeline.gun }), paused: false
  } });
  return { ...h, person, timeline,
    draw: () => h.renderer.human(person, key, true),
    step: (dx = speed / 60, dt = 1 / 60) => { timeline.time += dt; timeline.x += dx; },
    pngs: () => h.commands.filter(row => row[0] === 'drawImage') };
}

test('Walter cycle has a configurable simulation cadence and requires the exact NPC actor and room', () => {
  const raw = npcWalkingManifest(), compiled = compileManifest(raw), period = 2 * Math.PI / 2.1;
  for (let phase = 0; phase < 8; phase++) {
    const time = period * (phase + .25) / 8;
    const current = compiled.resolve('human', 'walter', 'walk', 'cryo', time, 'walter-cryo');
    assert.equal(current.id, raw.cycles[0].frames[phase]);
    assert.equal(compiled.resolve('human', 'walter', 'walk', 'cryo', time + period, 'walter-cryo').id, current.id);
  }
  for (const id of [null, 'walter-nave', 'synthetic-return', 'another-walter']) {
    assert.equal(compiled.resolve('human', 'walter', 'walk', 'cryo', .1, id), null);
  }
  for (const room of ['nave', 'returncryo', 'landing', 'whiteroom']) {
    assert.equal(compiled.resolve('human', 'walter', 'walk', room, .1, 'walter-cryo'), null);
  }
  for (const frequency of [.7, 2.1, 4]) assert.equal(compileManifest(npcWalkingManifest(frequency)).cycles[0].angularFrequency, frequency);
  for (const frequency of [0, -1, NaN, Infinity, 12]) assert.throws(() => compileManifest(npcWalkingManifest(frequency)));
  for (const change of [
    raw => { raw.release = '0.13.0'; }, raw => { delete raw.cycles[0].consumer; },
    raw => { raw.cycles[0].actors = ['walter-nave']; },
    raw => { delete raw.assets[0].actors; }, raw => { raw.assets[0].actors = ['walter-cryo', 'walter-nave']; },
    raw => { for (const row of raw.assets) row.rooms = ['cryo', 'nave']; },
    raw => { raw.assets[0].path = raw.assets[0].path.replace('v014', 'v013'); }
  ]) {
    const invalid = npcWalkingManifest(); change(invalid); assert.throws(() => compileManifest(invalid));
  }
});

test('Walter renders all eight supplied phases in both directions and keeps repeated paused draws stable', () => {
  const period = 2 * Math.PI / 2.1;
  for (const facing of [-1, 1]) for (let phase = 0; phase < 8; phase++) {
    const h = npcHarness(); h.timeline.time = period * (phase + .25) / 8 - 1 / 60;
    h.timeline.facing = facing; h.draw();
    assert.equal(h.pngs().length, 0, 'The first observation cannot prove movement');
    h.step(facing * 26 / 60);
    const before = JSON.stringify({ engine: h.engine, person: h.person });
    h.draw(); h.draw();
    const calls = h.pngs();
    assert.equal(calls.length, 2);
    assert.equal(calls[0][1].id, 'walter-walk-' + String(phase + 1).padStart(2, '0'));
    assert.equal(calls[1][1].id, calls[0][1].id);
    assert.ok(h.commands.some(row => row[0] === 'scale' && row[1] === facing && row[2] === 1));
    assert.equal(JSON.stringify({ engine: h.engine, person: h.person }), before);
  }
});

test('paused Walter and Upworth restore their observed movement after the player draw clears the compatibility alias', () => {
  for (const key of ['walter', 'upworth']) {
    const h = npcHarness(key);
    h.draw(); h.step(); h.draw();
    const observation = h.renderer.npcWalkObservationsV019.get(h.person.id);
    assert.equal(observation.moving, true);
    const frame = h.pngs().at(-1)[1].id;
    const player = freeze({ x: 120, z: .5, y: 0, facing: 1, phase: 'walk' });
    const before = JSON.stringify({ engine: h.engine, person: h.person, player });
    for (let draw = 0; draw < 3; draw++) {
      h.renderer.human(player, 'daniels', true);
      assert.equal(h.renderer.npcWalkObservationV014, null);
      assert.equal(h.renderer.npcWalkObservationsV019.get(h.person.id), observation);
      h.draw(); // Same actor, simulation time, position and phase while paused.
      assert.equal(h.renderer.npcWalkObservationV014, observation);
      assert.equal(h.renderer.npcWalkObservationV014.moving, true);
      assert.equal(h.pngs().at(-1)[1].id, frame);
      assert.equal(JSON.stringify({ engine: h.engine, person: h.person, player }), before);
    }
  }
});

test('paused bridge redraws restore the alias for each exact actor without borrowing the other patrol observation', () => {
  const { CovenantEngine } = require('../dlc/covenant/core.js');
  const engine = new CovenantEngine(require('../dlc/covenant/content.js'));
  engine.enter('bridge'); // Declared room fixture; displacement comes from native ticks.
  const h = harness([], { manifest: bridgeWalkingManifest(), realEngine: engine });
  h.renderer.W = 3000;
  const people = ['ricks', 'oram'].map(key => engine.crew().find(person => person.id === key + '-bridge'));
  const draw = person => h.renderer.human(person, engine.crewRole(person), person.phase === 'walk');
  for (let tick = 0; tick < 7200; tick++) {
    for (const person of people) draw(person);
    if (people.every(person => h.renderer.npcWalkObservationsV019.get(person.id)?.moving)) break;
    engine.tick(1 / 60, {});
  }
  const observations = people.map(person => h.renderer.npcWalkObservationsV019.get(person.id));
  assert.ok(observations.every(observation => observation.moving));
  const before = JSON.stringify(engine.state);
  for (const index of [0, 1, 0, 1]) {
    draw(people[index]); // No tick: the immediately preceding draw belongs to the other actor.
    assert.equal(h.renderer.npcWalkObservationV014, observations[index]);
    assert.equal(h.renderer.npcWalkObservationV014.actor, people[index]);
    assert.equal(h.renderer.npcWalkObservationV014.moving, true);
    assert.equal(h.renderer.npcWalkObservationsV019.get(people[1 - index].id), observations[1 - index]);
    assert.equal(JSON.stringify(engine.state), before);
  }
});

test('Walter walk intent alone, a blocked step and a nonwalking state never draw a walk PNG', () => {
  const h = npcHarness(); h.draw(); h.step(0); h.draw();
  assert.equal(h.pngs().length, 0);
  h.step(); h.draw(); assert.equal(h.pngs().length, 1);
  h.step(0); h.draw(); h.draw(); assert.equal(h.pngs().length, 1);
  for (const phase of ['idle', 'caution']) {
    h.timeline.phase = phase; h.step(); h.draw();
    assert.equal(h.pngs().length, 1);
  }
  assert.equal(h.inherited.length, 6, 'Unsupported observations return to the native renderer');
});

test('Walter observation is invalidated by room, state, actor, clock and visibility gaps', () => {
  for (const invalidate of [
    h => { h.timeline.room = 'service'; h.draw(); h.timeline.room = 'cryo'; },
    h => { h.renderer.engine = freeze({ ...h.engine, state: { time: h.timeline.time } }); },
    h => { h.renderer.human(freeze({ ...h.person }), 'walter', true); },
    h => { h.timeline.time -= 2; },
    h => { h.timeline.time += .2; }
  ]) {
    const h = npcHarness(); h.timeline.time = 3; h.draw(); h.step(); h.draw();
    assert.equal(h.pngs().length, 1);
    invalidate(h); h.step(); h.draw();
    assert.equal(h.pngs().length, 1);
  }
});

test('Walter cycle excludes arms, jumps, injured profiles, disguise and other identities', () => {
  for (const change of [
    h => { h.timeline.gun = 'f90'; }, h => { h.timeline.y = 3; },
    h => { h.timeline.profile = 'walter-injured'; }, h => { h.timeline.profile = 'walter-field'; },
    h => { h.timeline.room = 'nave'; }
  ]) {
    const h = npcHarness(); h.draw(); change(h); h.step(); h.draw();
    assert.equal(h.pngs().length, 0);
  }
  for (const id of ['walter-nave', 'synthetic-return', 'another-walter']) {
    const h = npcHarness(); h.draw(); h.step();
    h.renderer.human(freeze({ ...h.person, id }), 'walter', true);
    assert.equal(h.pngs().length, 0);
  }
});

test('one unavailable Walter frame disables only his complete cycle, not a ready player cycle', () => {
  const work = walkingManifest(), npc = npcWalkingManifest();
  const raw = { ...npc, assets: [...work.assets, ...npc.assets], cycles: [...work.cycles, ...npc.cycles] };
  const created = [];
  class ImageDouble { constructor() { created.push(this); } }
  const registry = createRegistry({ manifest: raw, ImageClass: ImageDouble });
  registry.sprite('human', 'daniels-work', 'walk', 'cryo', .1);
  for (const image of created) { image.naturalWidth = 140; image.naturalHeight = 240; image.onload(); }
  registry.sprite('human', 'walter', 'walk', 'cryo', .1, 'walter-cryo');
  assert.equal(created.length, 16);
  for (const image of created.slice(8, 15)) { image.naturalWidth = 140; image.naturalHeight = 240; image.onload(); }
  created[15].onerror();
  for (let phase = 0; phase < 8; phase++) {
    assert.equal(registry.sprite('human', 'walter', 'walk', 'cryo', (phase + .1) / 8 * 2 * Math.PI / 2.1, 'walter-cryo'), null);
  }
  assert.ok(registry.sprite('human', 'daniels-work', 'walk', 'cryo', .1));
  assert.equal(registry.inspect().cycles.find(row => row.key === 'walter').ready, false);
});

test('the untouched native Walter patrol supplies all phases in both directions without renderer state writes', () => {
  const { CovenantEngine } = require('../dlc/covenant/core.js');
  const data = require('../dlc/covenant/content.js');
  const engine = new CovenantEngine(data), h = harness([], { manifest: npcWalkingManifest(), realEngine: engine });
  const observed = { '-1': new Set(), '1': new Set() };
  for (let tick = 0; tick < 2400; tick++) {
    engine.tick(1 / 60, {});
    const person = engine.crew().find(row => row.id === 'walter-cryo');
    const before = JSON.stringify(engine.state), count = h.commands.length;
    h.renderer.human(person, engine.crewRole(person), person.phase === 'walk');
    assert.equal(JSON.stringify(engine.state), before);
    for (const row of h.commands.slice(count)) if (row[0] === 'drawImage') observed[person.facing].add(row[1].id);
  }
  assert.equal(observed['1'].size, 8); assert.equal(observed['-1'].size, 8);
  assert.equal(engine.state.room, 'cryo'); assert.equal(engine.state.player.x, 160);
  assert.equal(engine.state.player.z, .5);
});

test('Upworth requires her complete V017 cycle, exact actor and communications room', () => {
  const raw = npcWalkingManifest(2.1, 'upworth'), compiled = compileManifest(raw);
  assert.equal(compiled.resolve('human', 'upworth', 'walk', 'comms', .1, 'upworth-comms').id, 'upworth-walk-01');
  for (const id of [null, 'upworth-infirmary', 'walter-cryo', 'daniels']) {
    assert.equal(compiled.resolve('human', 'upworth', 'walk', 'comms', .1, id), null);
  }
  for (const room of ['cryo', 'infirmary', 'corridor']) {
    assert.equal(compiled.resolve('human', 'upworth', 'walk', room, .1, 'upworth-comms'), null);
  }
  for (const mutate of [
    x => { x.release = '0.14.0'; }, x => { x.assets.pop(); }, x => { x.cycles[0].frames.reverse(); },
    x => { delete x.cycles; }, x => { delete x.cycles[0].consumer; },
    x => { x.assets[0].actors = ['upworth-infirmary']; },
    x => { x.assets[0].rooms = ['comms', 'infirmary']; },
    x => { x.assets[0].path = x.assets[0].path.replace('v017', 'v014'); }
  ]) {
    const invalid = npcWalkingManifest(2.1, 'upworth'); mutate(invalid);
    assert.throws(() => compileManifest(invalid));
  }
});

test('Upworth movement, stopped steps and invalid observations select PNGs without simulation writes', () => {
  for (const facing of [-1, 1]) for (let phase = 0; phase < 8; phase++) {
    const h = npcHarness('upworth'); h.timeline.time = 2 * Math.PI / 2.1 * (phase + .25) / 8 - 1 / 60;
    h.timeline.facing = facing; h.draw();
    assert.equal(h.pngs().length, 0);
    h.step(facing * 22 / 60);
    const before = JSON.stringify({ engine: h.engine, person: h.person });
    h.draw(); h.draw();
    assert.equal(h.pngs().length, 2);
    assert.equal(h.pngs()[0][1].id, 'upworth-walk-' + String(phase + 1).padStart(2, '0'));
    assert.equal(h.pngs()[1][1].id, h.pngs()[0][1].id);
    assert.ok(h.commands.some(row => row[0] === 'scale' && row[1] === facing && row[2] === 1));
    assert.equal(JSON.stringify({ engine: h.engine, person: h.person }), before);
    h.step(0); h.draw(); assert.equal(h.pngs().length, 2, 'Blocked intent falls back');
  }
  for (const invalidate of [
    h => { h.timeline.gun = 'beretta'; }, h => { h.timeline.y = 1; },
    h => { h.timeline.phase = 'idle'; }, h => { h.timeline.profile = 'daniels-work'; },
    h => { h.timeline.room = 'infirmary'; }, h => { h.timeline.time -= 2; },
    h => { h.timeline.time += .2; },
    h => { h.renderer.human(freeze({ ...h.person }), 'upworth', true); }
  ]) {
    const h = npcHarness('upworth'); h.timeline.time = 3; h.draw(); h.step(); h.draw();
    assert.equal(h.pngs().length, 1);
    invalidate(h); h.step(); h.draw(); assert.equal(h.pngs().length, 1);
  }
});

test('an unavailable Upworth phase disables her entire cycle while Walter remains available', () => {
  const upworth = npcWalkingManifest(2.1, 'upworth'), walter = npcWalkingManifest();
  const raw = { ...upworth, assets: [...walter.assets, ...upworth.assets], cycles: [...walter.cycles, ...upworth.cycles] };
  const created = [];
  class ImageDouble { constructor() { created.push(this); } }
  const registry = createRegistry({ manifest: raw, ImageClass: ImageDouble });
  registry.sprite('human', 'walter', 'walk', 'cryo', .1, 'walter-cryo');
  for (const image of created) { image.naturalWidth = 140; image.naturalHeight = 240; image.onload(); }
  registry.sprite('human', 'upworth', 'walk', 'comms', .1, 'upworth-comms');
  assert.equal(created.length, 16);
  for (const image of created.slice(8, 15)) { image.naturalWidth = 140; image.naturalHeight = 240; image.onload(); }
  created[15].onerror();
  for (let phase = 0; phase < 8; phase++) {
    assert.equal(registry.sprite('human', 'upworth', 'walk', 'comms', phase / 8 * 2 * Math.PI / 2.1, 'upworth-comms'), null);
  }
  assert.ok(registry.sprite('human', 'walter', 'walk', 'cryo', .1, 'walter-cryo'));
});

test('the native Upworth communications patrol supplies both directions without actor or renderer state writes', () => {
  const { CovenantEngine } = require('../dlc/covenant/core.js');
  const data = require('../dlc/covenant/content.js');
  const engine = new CovenantEngine(data);
  engine.enter('comms'); // Explicit room fixture; native route, speed and clock remain untouched.
  const h = harness([], { manifest: npcWalkingManifest(2.1, 'upworth'), realEngine: engine });
  const initialPlayer = JSON.stringify(engine.state.player), observed = { '-1': new Set(), '1': new Set() };
  // Native pauses and the effective patrol leg need a full cadence beat.
  for (let tick = 0; tick < 4800 && (observed['1'].size < 8 || observed['-1'].size < 8); tick++) {
    engine.tick(1 / 60, {});
    const person = engine.crew().find(row => row.id === 'upworth-comms');
    const before = JSON.stringify(engine.state), count = h.commands.length;
    h.renderer.human(person, engine.crewRole(person), person.phase === 'walk');
    assert.equal(JSON.stringify(engine.state), before);
    for (const row of h.commands.slice(count)) if (row[0] === 'drawImage') observed[person.facing].add(row[1].id);
  }
  assert.equal(observed['1'].size, 8); assert.equal(observed['-1'].size, 8);
  assert.equal(engine.state.room, 'comms'); assert.equal(JSON.stringify(engine.state.player), initialPlayer);
});

function shoreRockManifest() {
  return { schemaVersion: 1, release: '0.17.0', assets: [asset({
    id: 'world-planet4-shore-rock', kind: 'prop', key: 'landing-light2', rooms: ['landing'],
    path: '/assets/openai/sprites/alien-covenant-v016/world-planet4-shore-rock.png'
  })] };
}

test('the V016 shore rock is admitted only at its reviewed non-solid landing occurrence', () => {
  const raw = shoreRockManifest(), compiled = compileManifest(raw);
  assert.equal(compiled.resolve('prop', 'landing-light2', 'idle', 'landing').id, 'world-planet4-shore-rock');
  assert.equal(compiled.resolve('prop', 'rock', 'idle', 'landing'), null);
  assert.equal(compiled.resolve('prop', 'landing-light2', 'idle', 'wheat'), null);
  for (const change of [
    { key: 'rock' }, { key: 'landing-light1' }, { rooms: ['landing', 'wheat'] },
    { kind: 'human' }, { state: 'walk' }, { actors: ['upworth-comms'] },
    { id: 'world-planet4-scorched-grass', path: '/assets/openai/sprites/alien-covenant-v016/world-planet4-scorched-grass.png' }
  ]) {
    const invalid = shoreRockManifest(); Object.assign(invalid.assets[0], change);
    assert.throws(() => compileManifest(invalid));
  }
  const prop = freeze({ id: 'landing-light2', kind: 'rock', x: 1750, z: .02, w: 110, h: 65, solid: false });
  const h = harness([], { manifest: raw, room: { id: 'landing' } });
  h.renderer.W = 2400;
  const before = JSON.stringify({ engine: h.engine, prop }); h.renderer.prop(prop);
  assert.equal(h.commands.filter(row => row[0] === 'drawImage').length, 1);
  assert.equal(JSON.stringify({ engine: h.engine, prop }), before);
  h.renderer.prop(freeze({ ...prop, id: 'another-rock' }));
  assert.equal(h.inherited.at(-1)[0], 'prop');
  const fallback = harness([], { room: { id: 'landing' } }); fallback.renderer.prop(prop);
  assert.equal(fallback.inherited[0][0], 'prop');
});

function lakeManifest() {
  return { schemaVersion: 1, release: '0.14.0', assets: [asset({
    id: 'background-planet4-lake', kind: 'background', key: 'landing', rooms: ['landing'],
    path: '/assets/openai/sprites/alien-covenant-v014/background-planet4-lake.png',
    width: 1914, height: 822, alphaBounds: [0, 0, 1914, 822], alphaThreshold: 0,
    anchor: [957, 822], logicalHeight: 555, imagePolicy: 'opaque-background',
    renderLayer: 'sky', backgroundFit: 'cover-bottom'
  })] };
}

test('opaque scenery has a separate closed admission and cannot weaken sprite alpha contracts', () => {
  assert.equal(compileManifest(lakeManifest()).resolve('background', 'landing', 'idle', 'landing').id, 'background-planet4-lake');
  for (const change of [
    { key: 'necropolis' }, { rooms: ['landing', 'wheat'] }, { imagePolicy: undefined },
    { renderLayer: 'foreground' }, { backgroundFit: 'stretch' }, { alphaThreshold: 32 },
    { alphaBounds: [1, 0, 1914, 822] }, { logicalHeight: 760 }, { anchor: [950, 822] },
    { kind: 'prop' }, { sourceFacing: -1 }
  ]) {
    const raw = lakeManifest(); Object.assign(raw.assets[0], change); assert.throws(() => compileManifest(raw));
  }
  assert.throws(() => compileManifest(manifest([asset({ imagePolicy: 'opaque-background' })])));
});

test('lake sky preserves aspect ratio, clips only the native sky band, and remains behind native geometry', () => {
  for (const width of [800, 1440, 2400]) {
    const h = harness([], { manifest: lakeManifest(), room: { id: 'landing' } });
    h.renderer.W = width;
    const before = JSON.stringify(h.engine); h.renderer.sky({}, false);
    const draw = h.commands.find(row => row[0] === 'drawImage');
    assert.ok(draw); assert.equal(draw.length, 6);
    const [, , x, y, w, height] = draw;
    assert.ok(Math.abs(w / height - 1914 / 822) < 1e-12);
    assert.ok(Math.abs(x - (width - w) / 2) < 1e-12);
    assert.ok(Math.abs(y + height - 555) < 1e-12);
    assert.ok(w >= width && height >= 555);
    assert.ok(h.commands.some(row => row[0] === 'rect' && row.slice(1).join(',') === [0, 0, width, 555].join(',')));
    assert.ok(h.commands.findIndex(row => row[0] === 'clip') < h.commands.indexOf(draw));
    assert.equal(h.commands.at(-1)[0], 'restore');
    assert.equal(h.inherited.length, 0); assert.equal(h.renderer.spriteDrawsV011.background, 1);
    assert.equal(JSON.stringify(h.engine), before);
  }
});

test('unavailable lake, every other room and a night request retain their native sky', () => {
  for (const options of [
    { manifest: lakeManifest(), room: { id: 'wheat' } },
    { manifest: lakeManifest(), room: { id: 'necropolis' } },
    { manifest: lakeManifest(), room: { id: 'landing' }, night: true },
    { manifest: { schemaVersion: 1, release: '0.14.0', assets: [] }, room: { id: 'landing' } }
  ]) {
    const h = harness([], options); h.renderer.sky({}, !!options.night);
    assert.equal(h.commands.filter(row => row[0] === 'drawImage').length, 0);
    assert.equal(h.inherited[0][0], 'sky');
  }
});



// V019: these tests use two real native bridge patrols together. A single
// last-observed actor cannot animate both inhabitants of the same room.
function bridgeWalkingManifest() {
  const ricks = npcWalkingManifest(1.8, 'ricks'), oram = npcWalkingManifest(2.1, 'oram');
  return { ...ricks, assets: [...ricks.assets, ...oram.assets], cycles: [...ricks.cycles, ...oram.cycles] };
}

test('V019 promotes only complete Ricks and Oram bridge cycles at exact identities', () => {
  const raw = bridgeWalkingManifest(), compiled = compileManifest(raw);
  assert.equal(compiled.entries.length, 16); assert.equal(compiled.cycles.length, 2);
  for (const key of ['ricks', 'oram']) {
    assert.ok(compiled.resolve('human', key, 'walk', 'bridge', 1, key + '-bridge'));
    for (const id of [null, key + '-field', 'walter-cryo', 'daniels'])
      assert.equal(compiled.resolve('human', key, 'walk', 'bridge', 1, id), null);
    for (const room of ['cryo', 'landing', 'infirmary'])
      assert.equal(compiled.resolve('human', key, 'walk', room, 1, key + '-bridge'), null);
  }
  for (const mutate of [
    x => { x.release = '0.17.0'; }, x => { x.assets.pop(); },
    x => { x.assets[0].actors = ['oram-bridge']; }, x => { x.assets[0].rooms = ['landing']; },
    x => { x.assets[0].path = x.assets[0].path.replace('v015', 'v017'); },
    x => { x.cycles[0].frames.reverse(); }, x => { x.cycles[0].consumer = 'player'; },
    x => { x.assets.push(asset({ id: 'prop-david-sketchbook', kind: 'prop', key: 'notebook',
      path: '/assets/openai/sprites/alien-covenant-v015/prop-david-sketchbook.png' })); }
  ]) { const invalid = bridgeWalkingManifest(); mutate(invalid); assert.throws(() => compileManifest(invalid)); }
});

test('both native bridge patrols show eight phases in both directions without changing simulation', () => {
  const { CovenantEngine } = require('../dlc/covenant/core.js');
  const data = require('../dlc/covenant/content.js'), engine = new CovenantEngine(data);
  engine.enter('bridge'); // Disclosed room fixture; positions, routes and speeds are native.
  const h = harness([], { manifest: bridgeWalkingManifest(), realEngine: engine });
  h.renderer.W = 3000; // Canvas double covers the full native room, without camera mutation.
  const playerBefore = JSON.stringify(engine.state.player), observed = {};
  for (const key of ['ricks', 'oram']) observed[key] = { '-1': new Set(), '1': new Set() };
  for (let tick = 0; tick < 7200; tick++) {
    engine.tick(1 / 60, {});
    for (const person of engine.crew()) {
      const key = engine.crewRole(person), before = JSON.stringify(engine.state), count = h.commands.length;
      h.renderer.human(person, key, person.phase === 'walk');
      assert.equal(JSON.stringify(engine.state), before);
      if (observed[key]) for (const row of h.commands.slice(count))
        if (row[0] === 'drawImage') observed[key][person.facing].add(row[1].id);
    }
    if (Object.values(observed).every(d => d['1'].size === 8 && d['-1'].size === 8)) break;
  }
  for (const key of ['ricks', 'oram']) {
    assert.equal(observed[key]['1'].size, 8, key + ' forward phases');
    assert.equal(observed[key]['-1'].size, 8, key + ' reverse phases');
  }
  assert.equal(JSON.stringify(engine.state.player), playerBefore);
});

for (const key of ['ricks', 'oram']) test(key + ': blocked intent and departed or changed actor retain native rendering', () => {
  for (const invalidate of [
    h => { h.step(0); }, h => { h.timeline.phase = 'idle'; h.step(); },
    h => { h.timeline.y = 1; h.step(); }, h => { h.timeline.gun = 'f90'; h.step(); },
    h => { h.timeline.profile = 'daniels-work'; h.step(); },
    h => { h.timeline.room = 'landing'; h.step(); }, h => { h.step(1, .2); },
    h => { h.timeline.time -= 1; h.step(); }
  ]) {
    const h = npcHarness(key); h.renderer.W = 3000; h.draw(); h.step(); h.draw();
    assert.equal(h.pngs().length, 1); invalidate(h); h.draw(); assert.equal(h.pngs().length, 1);
  }
  const { CovenantEngine } = require('../dlc/covenant/core.js');
  const data = require('../dlc/covenant/content.js'), engine = new CovenantEngine(data);
  engine.enter('bridge'); const person = engine.crew().find(a => a.id === key + '-bridge');
  const h = harness([], { manifest: npcWalkingManifest(2.1, key), realEngine: engine }); h.renderer.W = 3000;
  h.renderer.human(person, key); engine.state.visited.push(key === 'oram' ? 'landing' : 'infirmary');
  assert.equal(engine.crew().some(a => a.id === person.id), false);
  // Even an obsolete draw request cannot animate someone who has departed.
  person.phase = 'walk'; person.x += 1; engine.state.time += 1 / 60;
  h.renderer.human(person, key, true);
  assert.equal(h.commands.filter(row => row[0] === 'drawImage').length, 0);
});

test('a failed Ricks frame disables only his cycle while Oram remains fully available', () => {
  const raw = bridgeWalkingManifest(), created = [];
  class ImageDouble { constructor() { created.push(this); } }
  const registry = createRegistry({ manifest: raw, ImageClass: ImageDouble });
  registry.sprite('human', 'oram', 'walk', 'bridge', .1, 'oram-bridge');
  for (const image of created) { image.naturalWidth = 140; image.naturalHeight = 240; image.onload(); }
  registry.sprite('human', 'ricks', 'walk', 'bridge', .1, 'ricks-bridge');
  for (const image of created.slice(8, 15)) { image.naturalWidth = 140; image.naturalHeight = 240; image.onload(); }
  created[15].onerror();
  assert.equal(registry.sprite('human', 'ricks', 'walk', 'bridge', .1, 'ricks-bridge'), null);
  assert.ok(registry.sprite('human', 'oram', 'walk', 'bridge', .1, 'oram-bridge'));
});

const seatsV020 = () => JSON.parse(fs.readFileSync(path.join(__dirname, '../../../docs/covenant/history/RUNTIME_V020.json'), 'utf8'));
test('V020 preserves every V019 binding and admits two seat PNGs for four exact native occurrences', () => {
  const raw = seatsV020(), compiled = compileManifest(raw);
  const previous = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../docs/covenant/history/RUNTIME_V019.json'), 'utf8'));
  assert.equal(raw.release, '0.20.0'); assert.equal(compiled.entries.length, 99);
  for (const row of previous.assets) assert.deepEqual(raw.assets.find(asset => asset.id === row.id), row);
  assert.deepEqual(raw.cycles, previous.cycles);
  const seats = compiled.entries.filter(row => row.instances);
  assert.equal(seats.length, 2); assert.equal(seats.reduce((sum, row) => sum + row.instances.length, 0), 4);
  for (const row of seats) for (const key of row.instances) {
    assert.equal(compiled.resolve('prop', key, 'idle', row.rooms[0]), row);
    assert.equal(compiled.resolve('prop', key, 'idle', 'cryo'), null);
  }
  assert.equal(compiled.resolve('prop', 'seat', 'idle', 'bridge'), null);
  assert.equal(compiled.resolve('prop', 'chair', 'idle', 'landercockpit'), null);
});

test('V020 rejects extra seat occurrences, wrong rooms, broad family aliases and unknown V015 props', () => {
  for (const mutation of [
    row => { row.instances.push('bridge-p0'); }, row => { row.rooms = ['cryo']; },
    row => { row.key = 'seat'; }, row => { delete row.instances; },
    row => { row.state = 'attack'; }, row => { row.kind = 'human'; },
    row => { row.path = row.path.replace(row.id, 'prop-seat-lander'); },
    row => { row.id = 'prop-medbay-table'; row.path = row.path.replace('prop-seat-covenant-bridge', row.id); }
  ]) {
    const raw = seatsV020(); mutation(raw.assets.find(row => row.id === 'prop-seat-covenant-bridge'));
    assert.throws(() => compileManifest(raw));
  }
});

test('all four native seats fit their original footprints and preserve simulation and live controls', () => {
  const data = require('../dlc/covenant/content.js'), raw = seatsV020();
  for (const roomId of ['bridge', 'landercockpit']) {
    const room = data.rooms.find(room => room.id === roomId);
    const h = harness([], { manifest: raw, room });
    h.renderer.W = 3000; // Canvas double covers every native occurrence without a camera fixture.
    for (const prop of room.props.filter(prop => ['seat', 'chair', 'console', 'navigationdisplay'].includes(prop.kind))) {
      const before = h.commands.length, state = JSON.stringify(h.engine);
      h.renderer.prop(prop); assert.equal(JSON.stringify(h.engine), state);
      const draws = h.commands.slice(before).filter(row => row[0] === 'drawImage');
      if (['console', 'navigationdisplay'].includes(prop.kind)) {
        assert.equal(draws.length, 0); assert.ok(h.inherited.some(row => row[1] === prop)); continue;
      }
      assert.equal(draws.length, 1);
      assert.equal(h.commands.slice(before).filter(row => row[0] === 'ellipse' && row.at(-1) === '#020f0b90').length, 1);
      const draw = draws[0], entry = raw.assets.find(row => row.id === draw[1].id);
      assert.ok(draw[8] <= prop.w && draw[9] <= prop.h);
      assert.equal(draw[7] + draw[9], 0, 'Seat support remains at the native ground line');
      assert.deepEqual(draw.slice(2, 6), [entry.alphaBounds[0], entry.alphaBounds[1],
        entry.alphaBounds[2] - entry.alphaBounds[0], entry.alphaBounds[3] - entry.alphaBounds[1]]);
    }
  }
});

test('three bridge occurrences share one decoded original and a failed seat preserves the native fallback', () => {
  const raw = seatsV020(), created = [];
  class ImageDouble { constructor() { created.push(this); } }
  const registry = createRegistry({ manifest: raw, ImageClass: ImageDouble });
  for (const key of ['bridge-detail-1', 'bridge-detail-2', 'bridge-detail-3'])
    assert.equal(registry.sprite('prop', key, 'idle', 'bridge'), null);
  assert.equal(created.length, 1); created[0].onerror();
  for (const key of ['bridge-detail-1', 'bridge-detail-2', 'bridge-detail-3'])
    assert.equal(registry.sprite('prop', key, 'idle', 'bridge'), null);
  const room = require('../dlc/covenant/content.js').rooms.find(room => room.id === 'bridge');
  const h = harness([], { room });
  h.renderer.W = 3000;
  for (const prop of room.props.filter(prop => prop.kind === 'seat')) h.renderer.prop(prop);
  assert.equal(h.inherited.filter(row => row[0] === 'prop').length, 3);
  assert.equal(h.inherited[0][1].x, 640, 'Fallback shares the presentation offset beyond the rear-wall door');
  assert.equal(room.props.find(row => row.id === 'bridge-detail-1').x, 580, 'Native prop and simulation remain unchanged');
  const first = h.inherited[0][1], exit = room.exits.find(row => row.id === 'bridge-evaprep');
  assert.ok(first.x - first.w / 2 > exit.x + 131.5 + 16);
  assert.equal(h.commands.filter(row => row[0] === 'ellipse' && row.at(-1) === '#020f0b90').length, 3);
});

test('V021 preserves all 99 V020 bindings and admits only one complete exact Faris consumer', () => {
  const raw = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../docs/covenant/history/RUNTIME_V021.json'), 'utf8'));
  const previous = seatsV020(), compiled = compileManifest(raw);
  assert.equal(raw.release, '0.21.0'); assert.equal(compiled.entries.length, 107); assert.equal(compiled.cycles.length, 9);
  for (const row of previous.assets) assert.deepEqual(raw.assets.find(entry => entry.id === row.id), row);
  for (const row of previous.cycles) assert.deepEqual(raw.cycles.find(entry => entry.id === row.id), row);
  const cycle = compiled.cycle('human', 'faris', 'walk', 'landercockpit', 'faris-cockpit');
  assert.equal(cycle.frames.length, 8);
  for (const room of ['cryo', 'bridge', 'landerhold']) assert.equal(compiled.cycle('human', 'faris', 'walk', room, 'faris-cockpit'), null);
  assert.equal(compiled.cycle('human', 'faris', 'walk', 'landercockpit', 'karine-hold'), null);
  for (const change of [
    m => m.assets.pop(), m => { m.cycles[0].frames[0] = 'faris-walk-09'; },
    m => { m.assets[0].actors = ['karine-hold']; }, m => { m.assets[0].rooms = ['landerhold']; },
    m => { m.assets[0].key = 'karine'; }, m => { m.assets[0].state = 'idle'; },
    m => { m.assets[0].path = m.assets[0].path.replace('v021', 'v011'); },
    m => { m.assets[0].kind = 'prop'; }, m => { m.release = '0.20.0'; }
  ]) { const invalid = npcWalkingManifest(2.1, 'faris'); change(invalid); assert.throws(() => compileManifest(invalid)); }
});

test('the real unchanged Faris patrol draws eight phases both ways and stays pure through pause', () => {
  const { CovenantEngine } = require('../dlc/covenant/core.js'), data = require('../dlc/covenant/content.js');
  const engine = new CovenantEngine(data); engine.enter('landercockpit');
  const person = engine.crew().find(row => row.id === 'faris-cockpit');
  const h = harness([], { manifest: npcWalkingManifest(2.1, 'faris'), realEngine: engine });
  const seen = { '-1': new Set(), '1': new Set() }, beforePlayer = JSON.stringify(engine.state.player);
  for (let tick = 0; tick < 7200; tick++) {
    engine.tick(1 / 60, {}); const before = JSON.stringify(engine.state), count = h.commands.length;
    h.renderer.human(person, engine.crewRole(person), person.phase === 'walk');
    assert.equal(JSON.stringify(engine.state), before);
    for (const row of h.commands.slice(count)) if (row[0] === 'drawImage') seen[person.facing].add(row[1].id);
    if (seen['-1'].size === 8 && seen['1'].size === 8) break;
  }
  assert.equal(seen['-1'].size, 8); assert.equal(seen['1'].size, 8);
  assert.equal(JSON.stringify(engine.state.player), beforePlayer);
  engine.paused = true; const before = JSON.stringify(engine.state), count = h.commands.length;
  for (let tick = 0; tick < 4; tick++) h.renderer.human(person, 'faris', true);
  assert.equal(JSON.stringify(engine.state), before);
  assert.equal(new Set(h.commands.slice(count).filter(row => row[0] === 'drawImage').map(row => row[1].id)).size, 1);
});

test('Faris rejects blocked intent, incompatible state, stale observation and departure', () => {
  for (const invalidate of [
    h => h.step(0), h => { h.timeline.phase = 'idle'; h.step(); },
    h => { h.timeline.y = 1; h.step(); }, h => { h.timeline.gun = 'f90'; h.step(); },
    h => { h.timeline.profile = 'karine'; h.step(); }, h => { h.timeline.room = 'landerhold'; h.step(); },
    h => h.step(1, .2), h => { h.timeline.time -= 1; h.step(); }
  ]) {
    const h = npcHarness('faris'); h.draw(); h.step(); h.draw(); assert.equal(h.pngs().length, 1);
    invalidate(h); h.draw(); assert.equal(h.pngs().length, 1);
  }
  const { CovenantEngine } = require('../dlc/covenant/core.js'), data = require('../dlc/covenant/content.js');
  const engine = new CovenantEngine(data); engine.enter('landercockpit');
  const person = engine.crew().find(row => row.id === 'faris-cockpit');
  const h = harness([], { manifest: npcWalkingManifest(2.1, 'faris'), realEngine: engine });
  h.renderer.human(person, 'faris'); engine.state.visited.push('burning');
  assert.equal(engine.crew().some(row => row.id === person.id), false);
  person.phase = 'walk'; person.x += 1; engine.state.time += 1 / 60;
  h.renderer.human(person, 'faris', true);
  assert.equal(h.commands.filter(row => row[0] === 'drawImage').length, 0);
});

test('one failed Faris phase disables her entire cycle without disabling other costumes', () => {
  const npc = npcWalkingManifest(2.1, 'faris'), player = walkingManifest();
  const raw = { ...npc, assets: [...npc.assets, ...player.assets], cycles: [...npc.cycles, ...player.cycles] }, created = [];
  class ImageDouble { constructor() { created.push(this); } }
  const registry = createRegistry({ manifest: raw, ImageClass: ImageDouble });
  registry.sprite('human', 'faris', 'walk', 'landercockpit', .1, 'faris-cockpit');
  for (const image of created.slice(0, 7)) { image.naturalWidth = 140; image.naturalHeight = 240; image.onload(); }
  created[7].onerror();
  assert.equal(registry.sprite('human', 'faris', 'walk', 'landercockpit', .1, 'faris-cockpit'), null);
  registry.sprite('human', 'daniels-work', 'walk', 'cryo', .1);
  for (const image of created.slice(8)) { image.naturalWidth = 140; image.naturalHeight = 240; image.onload(); }
  assert.ok(registry.sprite('human', 'daniels-work', 'walk', 'cryo', .1));
});


test('V022 preserves all 107 V021 bindings and admits only one complete exact Karine consumer', () => {
  const raw = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../docs/covenant/history/RUNTIME_V022.json'), 'utf8'));
  const previous = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../docs/covenant/history/RUNTIME_V021.json'), 'utf8')), compiled = compileManifest(raw);
  assert.equal(raw.release, '0.22.0'); assert.equal(compiled.entries.length, 115); assert.equal(compiled.cycles.length, 10);
  for (const row of previous.assets) assert.deepEqual(raw.assets.find(entry => entry.id === row.id), row);
  for (const row of previous.cycles) assert.deepEqual(raw.cycles.find(entry => entry.id === row.id), row);
  const cycle = compiled.cycle('human', 'karine', 'walk', 'landerhold', 'karine-hold');
  assert.equal(cycle.frames.length, 8);
  for (const room of ['cryo', 'bridge', 'landercockpit']) assert.equal(compiled.cycle('human', 'karine', 'walk', room, 'karine-hold'), null);
  assert.equal(compiled.cycle('human', 'karine', 'walk', 'landerhold', 'faris-cockpit'), null);
  for (const change of [
    m => m.assets.pop(), m => { m.cycles[0].frames[0] = 'karine-walk-09'; },
    m => { m.assets[0].actors = ['faris-cockpit']; }, m => { m.assets[0].rooms = ['landercockpit']; },
    m => { m.assets[0].key = 'faris'; }, m => { m.assets[0].state = 'idle'; },
    m => { m.assets[0].path = m.assets[0].path.replace('v022', 'v011'); },
    m => { m.assets[0].kind = 'prop'; }, m => { m.release = '0.20.0'; }, m => { m.release = '0.21.0'; }, m => { m.cycles[0].actors = ['faris-cockpit']; }
  ]) { const invalid = npcWalkingManifest(2.1, 'karine'); change(invalid); assert.throws(() => compileManifest(invalid)); }
});

test('the real unchanged Karine patrol draws eight phases both ways and stays pure through pause', () => {
  const { CovenantEngine } = require('../dlc/covenant/core.js'), data = require('../dlc/covenant/content.js');
  const engine = new CovenantEngine(data); engine.enter('landerhold');
  const person = engine.crew().find(row => row.id === 'karine-hold');
  const h = harness([], { manifest: npcWalkingManifest(2.1, 'karine'), realEngine: engine });
  const seen = { '-1': new Set(), '1': new Set() }, beforePlayer = JSON.stringify(engine.state.player);
  for (let tick = 0; tick < 7200; tick++) {
    engine.tick(1 / 60, {}); const before = JSON.stringify(engine.state), count = h.commands.length;
    h.renderer.human(person, engine.crewRole(person), person.phase === 'walk');
    assert.equal(JSON.stringify(engine.state), before);
    for (const row of h.commands.slice(count)) if (row[0] === 'drawImage') seen[person.facing].add(row[1].id);
    if (seen['-1'].size === 8 && seen['1'].size === 8) break;
  }
  assert.equal(seen['-1'].size, 8); assert.equal(seen['1'].size, 8);
  assert.equal(JSON.stringify(engine.state.player), beforePlayer);
  engine.paused = true; const before = JSON.stringify(engine.state), count = h.commands.length;
  for (let tick = 0; tick < 4; tick++) h.renderer.human(person, 'karine', true);
  assert.equal(JSON.stringify(engine.state), before);
  assert.equal(new Set(h.commands.slice(count).filter(row => row[0] === 'drawImage').map(row => row[1].id)).size, 1);
});

test('Karine rejects blocked intent, incompatible state, stale observation and departure', () => {
  for (const invalidate of [
    h => h.step(0), h => { h.timeline.phase = 'idle'; h.step(); },
    h => { h.timeline.y = 1; h.step(); }, h => { h.timeline.gun = 'f90'; h.step(); },
    h => { h.timeline.profile = 'faris'; h.step(); }, h => { h.timeline.room = 'landercockpit'; h.step(); },
    h => h.step(1, .2), h => { h.timeline.time -= 1; h.step(); }
  ]) {
    const h = npcHarness('karine'); h.draw(); h.step(); h.draw(); assert.equal(h.pngs().length, 1);
    invalidate(h); h.draw(); assert.equal(h.pngs().length, 1);
  }
  const { CovenantEngine } = require('../dlc/covenant/core.js'), data = require('../dlc/covenant/content.js');
  const engine = new CovenantEngine(data); engine.enter('landerhold');
  const person = engine.crew().find(row => row.id === 'karine-hold');
  const h = harness([], { manifest: npcWalkingManifest(2.1, 'karine'), realEngine: engine });
  h.renderer.human(person, 'karine'); engine.state.visited.push('medlander');
  assert.equal(engine.crew().some(row => row.id === person.id), false);
  person.phase = 'walk'; person.x += 1; engine.state.time += 1 / 60;
  h.renderer.human(person, 'karine', true);
  assert.equal(h.commands.filter(row => row[0] === 'drawImage').length, 0);
});

test('one failed Karine phase disables her entire cycle without disabling other costumes', () => {
  const npc = npcWalkingManifest(2.1, 'karine'), player = walkingManifest();
  const raw = { ...npc, assets: [...npc.assets, ...player.assets], cycles: [...npc.cycles, ...player.cycles] }, created = [];
  class ImageDouble { constructor() { created.push(this); } }
  const registry = createRegistry({ manifest: raw, ImageClass: ImageDouble });
  registry.sprite('human', 'karine', 'walk', 'landerhold', .1, 'karine-hold');
  for (const image of created.slice(0, 7)) { image.naturalWidth = 140; image.naturalHeight = 240; image.onload(); }
  created[7].onerror();
  assert.equal(registry.sprite('human', 'karine', 'walk', 'landerhold', .1, 'karine-hold'), null);
  registry.sprite('human', 'daniels-work', 'walk', 'cryo', .1);
  for (const image of created.slice(8)) { image.naturalWidth = 140; image.naturalHeight = 240; image.onload(); }
  assert.ok(registry.sprite('human', 'daniels-work', 'walk', 'cryo', .1));
});

test('V023 preserves all 115 V022 bindings and admits only one complete exact Tennessee EVA consumer', () => {
  const raw = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../docs/covenant/history/RUNTIME_V023.json'), 'utf8'));
  const previous = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../docs/covenant/history/RUNTIME_V022.json'), 'utf8')), compiled = compileManifest(raw);
  assert.equal(raw.release, '0.23.0'); assert.equal(compiled.entries.length, 123); assert.equal(compiled.cycles.length, 11);
  for (const row of previous.assets) assert.deepEqual(raw.assets.find(entry => entry.id === row.id), row);
  for (const row of previous.cycles) assert.deepEqual(raw.cycles.find(entry => entry.id === row.id), row);
  const cycle = compiled.cycle('human', 'tennessee-eva', 'walk', 'sailaccess', 'tennessee-eva');
  assert.equal(cycle.frames.length, 8);
  for (const room of ['cryo', 'bridge', 'landercockpit']) assert.equal(compiled.cycle('human', 'tennessee-eva', 'walk', room, 'tennessee-eva'), null);
  assert.equal(compiled.cycle('human', 'tennessee-eva', 'walk', 'sailaccess', 'faris-cockpit'), null);
  for (const change of [
    m => m.assets.pop(), m => { m.cycles[0].frames[0] = 'tennessee-eva-walk-09'; },
    m => { m.assets[0].actors = ['faris-cockpit']; }, m => { m.assets[0].rooms = ['landercockpit']; },
    m => { m.assets[0].key = 'faris'; }, m => { m.assets[0].state = 'idle'; },
    m => { m.assets[0].path = m.assets[0].path.replace('v023', 'v011'); },
    m => { m.assets[0].kind = 'prop'; }, m => { m.release = '0.20.0'; }, m => { m.release = '0.22.0'; }, m => { m.cycles[0].actors = ['faris-cockpit']; }
  ]) { const invalid = npcWalkingManifest(2.1, 'tennessee-eva'); change(invalid); assert.throws(() => compileManifest(invalid)); }
});

test('the real unchanged Tennessee EVA patrol draws eight phases both ways and stays pure through pause', () => {
  const { CovenantEngine } = require('../dlc/covenant/core.js'), data = require('../dlc/covenant/content.js');
  const engine = new CovenantEngine(data); engine.enter('sailaccess');
  const person = engine.crew().find(row => row.id === 'tennessee-eva');
  const h = harness([], { manifest: npcWalkingManifest(2.1, 'tennessee-eva'), realEngine: engine });
  const seen = { '-1': new Set(), '1': new Set() }, beforePlayer = JSON.stringify(engine.state.player);
  for (let tick = 0; tick < 7200; tick++) {
    engine.tick(1 / 60, {}); const before = JSON.stringify(engine.state), count = h.commands.length;
    h.renderer.human(person, engine.crewRole(person), person.phase === 'walk');
    assert.equal(JSON.stringify(engine.state), before);
    for (const row of h.commands.slice(count)) if (row[0] === 'drawImage') seen[person.facing].add(row[1].id);
    if (seen['-1'].size === 8 && seen['1'].size === 8) break;
  }
  assert.equal(seen['-1'].size, 8); assert.equal(seen['1'].size, 8);
  assert.equal(JSON.stringify(engine.state.player), beforePlayer);
  engine.paused = true; const before = JSON.stringify(engine.state), count = h.commands.length;
  for (let tick = 0; tick < 4; tick++) h.renderer.human(person, 'tennessee-eva', true);
  assert.equal(JSON.stringify(engine.state), before);
  assert.equal(new Set(h.commands.slice(count).filter(row => row[0] === 'drawImage').map(row => row[1].id)).size, 1);
});

test('Tennessee EVA rejects blocked intent, incompatible state, stale observation and departure', () => {
  for (const invalidate of [
    h => h.step(0), h => { h.timeline.phase = 'idle'; h.step(); },
    h => { h.timeline.y = 1; h.step(); }, h => { h.timeline.gun = 'f90'; h.step(); },
    h => { h.timeline.profile = 'faris'; h.step(); }, h => { h.timeline.room = 'landercockpit'; h.step(); },
    h => h.step(1, .2), h => { h.timeline.time -= 1; h.step(); }
  ]) {
    const h = npcHarness('tennessee-eva'); h.draw(); h.step(); h.draw(); assert.equal(h.pngs().length, 1);
    invalidate(h); h.draw(); assert.equal(h.pngs().length, 1);
  }
  const { CovenantEngine } = require('../dlc/covenant/core.js'), data = require('../dlc/covenant/content.js');
  const engine = new CovenantEngine(data); engine.enter('sailaccess');
  const person = engine.crew().find(row => row.id === 'tennessee-eva');
  const h = harness([], { manifest: npcWalkingManifest(2.1, 'tennessee-eva'), realEngine: engine });
  h.renderer.human(person, 'tennessee-eva'); engine.state.visited.push('landing');
  assert.equal(engine.crew().some(row => row.id === person.id), false);
  person.phase = 'walk'; person.x += 1; engine.state.time += 1 / 60;
  h.renderer.human(person, 'tennessee-eva', true);
  assert.equal(h.commands.filter(row => row[0] === 'drawImage').length, 0);
});

test('one failed Tennessee EVA phase disables her entire cycle without disabling other costumes', () => {
  const npc = npcWalkingManifest(2.1, 'tennessee-eva'), player = walkingManifest();
  const raw = { ...npc, assets: [...npc.assets, ...player.assets], cycles: [...npc.cycles, ...player.cycles] }, created = [];
  class ImageDouble { constructor() { created.push(this); } }
  const registry = createRegistry({ manifest: raw, ImageClass: ImageDouble });
  registry.sprite('human', 'tennessee-eva', 'walk', 'sailaccess', .1, 'tennessee-eva');
  for (const image of created.slice(0, 7)) { image.naturalWidth = 140; image.naturalHeight = 240; image.onload(); }
  created[7].onerror();
  assert.equal(registry.sprite('human', 'tennessee-eva', 'walk', 'sailaccess', .1, 'tennessee-eva'), null);
  registry.sprite('human', 'daniels-work', 'walk', 'cryo', .1);
  for (const image of created.slice(8)) { image.naturalWidth = 140; image.naturalHeight = 240; image.onload(); }
  assert.ok(registry.sprite('human', 'daniels-work', 'walk', 'cryo', .1));
});


test('Tennessee EVA archive roundtrip resets render observations and preserves chronological retirement', () => {
  const { CovenantEngine } = require('../dlc/covenant/core.js'), data = require('../dlc/covenant/content.js');
  const engine = new CovenantEngine(data); engine.enter('sailaccess');
  const h = harness([], { manifest: npcWalkingManifest(2.1, 'tennessee-eva'), realEngine: engine });
  const draws = () => h.commands.filter(row => row[0] === 'drawImage').length;
  const draw = () => { const a = engine.crew().find(row => row.id === 'tennessee-eva');
    if (a) h.renderer.human(a, engine.crewRole(a), a.phase === 'walk'); };
  for (let tick = 0; tick < 600 && !draws(); tick++) { engine.tick(1 / 60, {}); draw(); }
  assert.ok(draws() > 0);
  const archive = engine.export(), before = JSON.stringify(archive), x = engine.state.crew['tennessee-eva'].x;
  draw(); assert.equal(JSON.stringify(engine.export()), before, 'Rendering cannot enter the archive');
  engine.import(archive); assert.equal(engine.state.crew['tennessee-eva'].x, x);
  const first = draws(); draw(); assert.equal(draws(), first, 'A replaced state requires a fresh displacement observation');
  for (let tick = 0; tick < 60 && draws() === first; tick++) { engine.tick(1 / 60, {}); draw(); }
  assert.ok(draws() > first, 'Native movement resumes the admitted cycle after import');
  engine.enter('landing'); engine.enter('sailaccess');
  assert.equal(engine.crew().some(row => row.id === 'tennessee-eva'), false);
  const retired = engine.export(); engine.import(retired);
  assert.equal(engine.crew().some(row => row.id === 'tennessee-eva'), false);
});

test('V024 preserves all 123 V023 bindings and admits only one complete exact Weyland consumer', () => {
  const raw = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../docs/covenant/history/RUNTIME_V024.json'), 'utf8'));
  const previous = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../docs/covenant/history/RUNTIME_V023.json'), 'utf8')), compiled = compileManifest(raw);
  assert.equal(raw.release, '0.24.0'); assert.equal(compiled.entries.length, 131); assert.equal(compiled.cycles.length, 12);
  for (const row of previous.assets) assert.deepEqual(raw.assets.find(entry => entry.id === row.id), row);
  for (const row of previous.cycles) assert.deepEqual(raw.cycles.find(entry => entry.id === row.id), row);
  const cycle = compiled.cycle('human', 'weyland', 'walk', 'whiteroom', 'weyland-opening');
  assert.equal(cycle.frames.length, 8);
  for (const room of ['cryo', 'bridge', 'landercockpit']) assert.equal(compiled.cycle('human', 'weyland', 'walk', room, 'weyland-opening'), null);
  assert.equal(compiled.cycle('human', 'weyland', 'walk', 'whiteroom', 'faris-cockpit'), null);
  for (const change of [
    m => m.assets.pop(), m => { m.cycles[0].frames[0] = 'weyland-walk-09'; },
    m => { m.assets[0].actors = ['faris-cockpit']; }, m => { m.assets[0].rooms = ['landercockpit']; },
    m => { m.assets[0].key = 'faris'; }, m => { m.assets[0].state = 'idle'; },
    m => { m.assets[0].path = m.assets[0].path.replace('v024', 'v011'); },
    m => { m.assets[0].kind = 'prop'; }, m => { m.release = '0.20.0'; }, m => { m.release = '0.23.0'; }, m => { m.cycles[0].actors = ['faris-cockpit']; }
  ]) { const invalid = npcWalkingManifest(2.1, 'weyland'); change(invalid); assert.throws(() => compileManifest(invalid)); }
});

test('the real unchanged Weyland patrol draws eight phases both ways and stays pure through pause', () => {
  const { CovenantEngine } = require('../dlc/covenant/core.js'), data = require('../dlc/covenant/content.js');
  const engine = new CovenantEngine(data); engine.enter('whiteroom');
  const person = engine.crew().find(row => row.id === 'weyland-opening');
  const h = harness([], { manifest: npcWalkingManifest(2.1, 'weyland'), realEngine: engine });
  const seen = { '-1': new Set(), '1': new Set() }, beforePlayer = JSON.stringify(engine.state.player);
  for (let tick = 0; tick < 7200; tick++) {
    engine.tick(1 / 60, {}); const before = JSON.stringify(engine.state), count = h.commands.length;
    h.renderer.human(person, engine.crewRole(person), person.phase === 'walk');
    assert.equal(JSON.stringify(engine.state), before);
    for (const row of h.commands.slice(count)) if (row[0] === 'drawImage') seen[person.facing].add(row[1].id);
    if (seen['-1'].size === 8 && seen['1'].size === 8) break;
  }
  assert.equal(seen['-1'].size, 8); assert.equal(seen['1'].size, 8);
  assert.equal(JSON.stringify(engine.state.player), beforePlayer);
  engine.paused = true; const before = JSON.stringify(engine.state), count = h.commands.length;
  for (let tick = 0; tick < 4; tick++) h.renderer.human(person, 'weyland', true);
  assert.equal(JSON.stringify(engine.state), before);
  assert.equal(new Set(h.commands.slice(count).filter(row => row[0] === 'drawImage').map(row => row[1].id)).size, 1);
});

test('Weyland rejects blocked, airborne, incompatible and stale states without inventing retirement', () => {
  for (const invalidate of [
    h => h.step(0), h => { h.timeline.phase = 'idle'; h.step(); },
    h => { h.timeline.y = 1; h.step(); }, h => { h.timeline.gun = 'f90'; h.step(); },
    h => { h.timeline.profile = 'faris'; h.step(); }, h => { h.timeline.room = 'cryo'; h.step(); },
    h => h.step(1, .2), h => { h.timeline.time -= 1; h.step(); }
  ]) { const h = npcHarness('weyland'); h.draw(); h.step(); h.draw(); assert.equal(h.pngs().length, 1);
    invalidate(h); h.draw(); assert.equal(h.pngs().length, 1); }
  const { CovenantEngine } = require('../dlc/covenant/core.js'), data = require('../dlc/covenant/content.js');
  const engine = new CovenantEngine(data); engine.enter('whiteroom');
  assert.equal(engine.room.tableau, true); assert.deepEqual(engine.room.exits, []);
  assert.equal(data.actors.find(a => a.id === 'weyland-opening').untilVisited, undefined);
  engine.enter('landing'); assert.equal(engine.crew().some(a => a.id === 'weyland-opening'), false);
  engine.enter('whiteroom'); assert.equal(engine.crew().some(a => a.id === 'weyland-opening'), true);
});

test('one failed Weyland phase disables its entire cycle without disabling other costumes', () => {
  const npc = npcWalkingManifest(2.1, 'weyland'), player = walkingManifest();
  const raw = { ...npc, assets: [...npc.assets, ...player.assets], cycles: [...npc.cycles, ...player.cycles] }, created = [];
  class ImageDouble { constructor() { created.push(this); } }
  const registry = createRegistry({ manifest: raw, ImageClass: ImageDouble });
  registry.sprite('human', 'weyland', 'walk', 'whiteroom', .1, 'weyland-opening');
  for (const image of created.slice(0, 7)) { image.naturalWidth = 140; image.naturalHeight = 240; image.onload(); }
  created[7].onerror();
  assert.equal(registry.sprite('human', 'weyland', 'walk', 'whiteroom', .1, 'weyland-opening'), null);
  registry.sprite('human', 'daniels-work', 'walk', 'cryo', .1);
  for (const image of created.slice(8)) { image.naturalWidth = 140; image.naturalHeight = 240; image.onload(); }
  assert.ok(registry.sprite('human', 'daniels-work', 'walk', 'cryo', .1));
});


test('Weyland archive roundtrip resets render observations and preserves exact scene scope', () => {
  const { CovenantEngine } = require('../dlc/covenant/core.js'), data = require('../dlc/covenant/content.js');
  const engine = new CovenantEngine(data); engine.enter('whiteroom');
  const h = harness([], { manifest: npcWalkingManifest(2.1, 'weyland'), realEngine: engine });
  const draws = () => h.commands.filter(row => row[0] === 'drawImage').length;
  const draw = () => { const a = engine.crew().find(row => row.id === 'weyland-opening');
    if (a) h.renderer.human(a, engine.crewRole(a), a.phase === 'walk'); };
  for (let tick = 0; tick < 600 && !draws(); tick++) { engine.tick(1 / 60, {}); draw(); }
  assert.ok(draws() > 0);
  const archive = engine.export(), before = JSON.stringify(archive), x = engine.state.crew['weyland-opening'].x;
  draw(); assert.equal(JSON.stringify(engine.export()), before);
  engine.import(archive); assert.equal(engine.state.crew['weyland-opening'].x, x);
  const first = draws(); draw(); assert.equal(draws(), first);
  for (let tick = 0; tick < 60 && draws() === first; tick++) { engine.tick(1 / 60, {}); draw(); }
  assert.ok(draws() > first);
  engine.enter('cryo'); assert.equal(engine.crew().some(a => a.id === 'weyland-opening'), false);
  assert.equal(engine.room.tableau, undefined);
});

function injuredWalkingManifest() {
  const assets = [], cycles = [];
  for (const [view, sourceFacing] of [['right', 1], ['left', -1]]) {
    const key = 'walter-injured-' + view;
    const frames = Array.from({ length: 8 }, (_, i) => {
      const id = key + '-walk-' + String(i + 1).padStart(2, '0');
      const row = asset({ id, key, state: 'walk', sourceFacing, rooms: ['nave', 'returncryo'],
        actors: ['walter-nave', 'synthetic-return'], path: '/assets/openai/sprites/alien-covenant-v025/' + id + '.png' });
      assets.push(row); return id;
    });
    cycles.push({ id: key + '-walk', kind: 'human', key, state: 'walk', consumer: 'npc',
      actors: ['walter-nave', 'synthetic-return'], angularFrequency: 2.1, frames });
  }
  return { schemaVersion: 1, release: '0.25.0', assets, cycles };
}
function injuredHarness() {
  const timeline = { time: 0, x: 1920, z: .12, y: 0, phase: 'walk', facing: 1,
    room: 'nave', profile: 'walter-injured', gun: null };
  const person = freeze({ id: 'walter-nave', room: 'nave',
    get x() { return timeline.x; }, get z() { return timeline.z; }, get y() { return timeline.y; },
    get facing() { return timeline.facing; }, get phase() { return timeline.phase; } });
  const h = harness([], { manifest: injuredWalkingManifest(), engine: {
    state: { get time() { return timeline.time; }, weapon: false },
    room: { get id() { return timeline.room; } },
    appearance: () => freeze({ id: timeline.profile, gun: timeline.gun }), paused: false
  } });
  h.renderer.W = 4000; // Canvas double only; native gameplay coordinates are untouched.
  return { ...h, timeline, person, draw: () => h.renderer.human(person, 'walter', true),
    step: (dx = timeline.facing * 26 / 60, dt = 1 / 60) => { timeline.time += dt; timeline.x += dx; },
    pngs: () => h.commands.filter(row => row[0] === 'drawImage') };
}

test('V025 preserves all 131 historical bindings and adds only sixteen intact paired Walter originals', () => {
  const root = path.join(__dirname, '../../..');
  const raw = JSON.parse(fs.readFileSync(path.join(root, 'docs/covenant/history/RUNTIME_V025.json'), 'utf8'));
  const previous = JSON.parse(fs.readFileSync(path.join(root, 'docs/covenant/history/RUNTIME_V024.json'), 'utf8'));
  const source = JSON.parse(fs.readFileSync(path.join(root, 'assets/openai/sprites/alien-covenant-v025/manifest.json'), 'utf8'));
  const compiled = compileManifest(raw);
  assert.equal(raw.release, '0.25.0'); assert.equal(compiled.entries.length, 147); assert.equal(compiled.cycles.length, 14);
  for (const row of previous.assets) assert.deepEqual(raw.assets.find(entry => entry.id === row.id), row);
  for (const row of previous.cycles) assert.deepEqual(raw.cycles.find(entry => entry.id === row.id), row);
  assert.equal(source.assets.length, 16); assert.equal(source.nativeConsumers.length, 2);
  assert.equal(source.distinctVisualCycleGroups, 1); assert.equal(source.newRealProfiles, 0);
  const hashes = new Set();
  for (const row of source.assets) {
    const bytes = fs.readFileSync(path.join(root, row.path));
    const hash = require('node:crypto').createHash('sha256').update(bytes).digest('hex'); hashes.add(hash);
    assert.equal(hash, row.sha256); assert.equal(bytes.length, row.bytes);
    assert.equal(row.profile, 'walter-injured'); assert.equal(row.exact, false);
    assert.equal(row.originalBytesPreserved, true); assert.equal(row.resized, false);
    const actual = raw.assets.find(a => a.id === row.id);
    assert.equal(actual.sha256, row.sha256); assert.equal(actual.sourceFacing, row.sourceFacing);
    assert.equal(actual.anchor[1], actual.alphaBounds[3]); assert.ok(actual.logicalHeight <= 122);
  }
  assert.equal(hashes.size, 16, 'Every direction/phase is a distinct original, never a mirrored alias');
  for (const [room, actor] of [['nave', 'walter-nave'], ['returncryo', 'synthetic-return']]) {
    for (const side of ['right', 'left']) assert.equal(compiled.cycle('human', 'walter-injured-' + side, 'walk', room, actor).frames.length, 8);
  }
});

test('V025 requires two complete asymmetric Walter views and exact native actor-room pairs', () => {
  const m = injuredWalkingManifest(), compiled = compileManifest(m);
  assert.equal(compiled.entries.length, 16); assert.equal(compiled.cycles.length, 2);
  for (const view of ['right', 'left']) {
    const key = 'walter-injured-' + view;
    for (const [room, id] of [['nave', 'walter-nave'], ['returncryo', 'synthetic-return']]) {
      const cycle = compiled.cycle('human', key, 'walk', room, id);
      assert.equal(cycle.frames.length, 8);
      assert.ok(cycle.frames.every(f => f.sourceFacing === (view === 'left' ? -1 : 1)));
    }
    for (const [room, id] of [['nave', 'synthetic-return'], ['returncryo', 'walter-nave'], ['cryo', 'walter-cryo']]) {
      assert.equal(compiled.resolve('human', key, 'walk', room, .1, id), null);
    }
  }
  for (const change of [
    m => { m.cycles.pop(); m.assets.splice(8); }, m => { m.assets[8].sourceFacing = 1; },
    m => { m.assets[0].sourceFacing = -1; }, m => { m.assets[0].actors = ['walter-cryo']; },
    m => { m.assets[0].rooms = ['cryo']; }, m => { m.assets[0].state = 'idle'; },
    m => { m.assets[0].heldGrip = [60, 100]; }, m => { m.release = '0.24.0'; },
    m => { m.assets[0].key = 'walter'; }, m => { m.assets[0].path = m.assets[0].path.replace('v025', 'v011'); }
  ]) { const bad = injuredWalkingManifest(); change(bad); assert.throws(() => compileManifest(bad)); }
});

test('both actual injured-Walter patrols draw all sixteen originals without reflecting the left-hand state', () => {
  const { CovenantEngine } = require('../dlc/covenant/core.js'), data = require('../dlc/covenant/content.js');
  for (const [room, id] of [['nave', 'walter-nave'], ['returncryo', 'synthetic-return']]) {
    const engine = new CovenantEngine(data); engine.enter(room); // Declared room fixture, real native route/tick.
    const h = harness([], { manifest: injuredWalkingManifest(), realEngine: engine }); h.renderer.W = 4000;
    const initialPlayer = JSON.stringify(engine.state.player), seen = { '-1': new Set(), '1': new Set() };
    const person = engine.crew().find(row => row.id === id);
    for (let tick = 0; tick < 7200 && (seen['-1'].size < 8 || seen['1'].size < 8); tick++) {
      engine.tick(1 / 60, {}); const before = JSON.stringify(engine.state), count = h.commands.length;
      h.renderer.human(person, engine.crewRole(person), person.phase === 'walk');
      assert.equal(JSON.stringify(engine.state), before);
      for (const row of h.commands.slice(count)) {
        if (row[0] === 'scale') assert.equal(row[1], 1, 'No horizontal reflection in either source view');
        if (row[0] === 'drawImage') {
          assert.ok(row[1].id.includes(person.facing === -1 ? '-left-' : '-right-'));
          seen[person.facing].add(row[1].id);
        }
      }
    }
    assert.equal(seen['-1'].size, 8); assert.equal(seen['1'].size, 8);
    assert.equal(JSON.stringify(engine.state.player), initialPlayer);
    engine.paused = true; const before = JSON.stringify(engine.state), count = h.commands.length;
    for (let i = 0; i < 4; i++) h.renderer.human(person, 'walter', true);
    assert.equal(JSON.stringify(engine.state), before);
    assert.equal(new Set(h.commands.slice(count).filter(r => r[0] === 'drawImage').map(r => r[1].id)).size, 1);
  }
});

test('injured-Walter views reject blocked, airborne, armed, foreign and stale observations', () => {
  for (const invalidate of [
    h => h.step(0), h => { h.timeline.phase = 'attack'; h.step(); },
    h => { h.timeline.phase = 'idle'; h.step(); }, h => { h.timeline.y = 1; h.step(); },
    h => { h.timeline.gun = 'ar15'; h.step(); }, h => { h.timeline.gun = 'f90'; h.step(); },
    h => { h.timeline.profile = 'walter'; h.step(); }, h => { h.timeline.room = 'returncryo'; h.step(); },
    h => h.step(1, .2), h => { h.timeline.time -= 1; h.step(); }
  ]) {
    const h = injuredHarness(); h.draw(); h.step(); h.draw(); assert.equal(h.pngs().length, 1);
    invalidate(h); h.draw(); assert.equal(h.pngs().length, 1);
  }
  for (const profile of ['lope', 'rosenthal', 'hallett', 'ledward', 'ankor', 'cole']) {
    const h = injuredHarness(); h.timeline.profile = profile; h.timeline.gun = 'ar15';
    h.draw(); h.step(); h.draw(); assert.equal(h.pngs().length, 0);
  }
});

test('one unavailable phase disables both injured-Walter directions while unrelated costumes remain usable', () => {
  const npc = injuredWalkingManifest(), player = walkingManifest();
  const raw = { ...npc, assets: [...npc.assets, ...player.assets], cycles: [...npc.cycles, ...player.cycles] }, created = [];
  class ImageDouble { constructor() { created.push(this); } }
  const registry = createRegistry({ manifest: raw, ImageClass: ImageDouble });
  registry.sprite('human', 'walter-injured-right', 'walk', 'nave', .1, 'walter-nave');
  assert.equal(created.length, 16, 'Both source directions load as one complete presentation group');
  for (const im of created.slice(0, 15)) { im.naturalWidth = 140; im.naturalHeight = 240; im.onload(); }
  created[15].onerror();
  for (const key of ['walter-injured-right', 'walter-injured-left']) {
    assert.equal(registry.sprite('human', key, 'walk', 'nave', .1, 'walter-nave'), null);
    assert.equal(registry.inspect().cycles.find(c => c.key === key).ready, false);
  }
  registry.sprite('human', 'daniels-work', 'walk', 'cryo', .1);
  for (const im of created.slice(16)) { im.naturalWidth = 140; im.naturalHeight = 240; im.onload(); }
  assert.ok(registry.sprite('human', 'daniels-work', 'walk', 'cryo', .1));
});

test('injured-Walter archive import resets observations and final identity retains the same native costume', () => {
  const { CovenantEngine } = require('../dlc/covenant/core.js'), data = require('../dlc/covenant/content.js');
  for (const [room, id] of [['nave', 'walter-nave'], ['returncryo', 'synthetic-return']]) {
    const engine = new CovenantEngine(data); engine.enter(room);
    const h = harness([], { manifest: injuredWalkingManifest(), realEngine: engine }); h.renderer.W = 4000;
    const draws = () => h.commands.filter(r => r[0] === 'drawImage').length;
    const draw = () => { const a = engine.crew().find(v => v.id === id); if (a) h.renderer.human(a, engine.crewRole(a), a.phase === 'walk'); };
    for (let t = 0; t < 300 && !draws(); t++) { engine.tick(1 / 60, {}); draw(); }
    assert.ok(draws() > 0);
    const archive = engine.export(), bytes = JSON.stringify(archive), x = engine.state.crew[id].x;
    draw(); assert.equal(JSON.stringify(engine.export()), bytes);
    engine.import(archive); assert.equal(engine.state.crew[id].x, x);
    const count = draws(); draw(); assert.equal(draws(), count, 'Import needs a fresh actual displacement');
    for (let t = 0; t < 60 && draws() === count; t++) { engine.tick(1 / 60, {}); draw(); }
    assert.ok(draws() > count);
    if (id === 'synthetic-return') {
      const a = engine.crew().find(v => v.id === id); // Separate ending-state role fixture, no new story transition.
      engine.state.complete = true;
      assert.equal(engine.crewRole(a), 'walter'); assert.equal(engine.appearance(a, engine.crewRole(a)).id, 'walter-injured');
    }
    engine.enter('cryo'); assert.equal(engine.crew().some(v => v.id === id), false);
  }
});

const surfaceManifest = () => JSON.parse(fs.readFileSync(
  path.join(__dirname, '../../../dlc/covenant/sprites-v011.json'), 'utf8'));

test('V026 original 17 placements and 15 PASS12 placements use the exact room and prop keys', () => {
  const raw = surfaceManifest(), compiled = compileManifest(raw);
  const previous = fs.readFileSync(path.join(__dirname, '../../../docs/covenant/history/RUNTIME_V025.json'));
  assert.equal(require('node:crypto').createHash('sha256').update(previous).digest('hex'),
    'e06d710e4fce1853ca61c14b8f6d495adb9d9df2a0de398211a62da56f76a99d');
  assert.equal(raw.release, '0.26.0');
  assert.deepEqual({ ...raw, release: '0.25.0', assets: raw.assets.slice(0, 147) }, JSON.parse(previous));
  assert.equal(compiled.entries.length, 152);
  const data = require('../dlc/covenant/content.js');
  const added = compiled.entries.filter(e => e.surfaceKind);
  assert.equal(added.length, 5);
  assert.equal(new Set(added.map(e => e.sha256)).size, 5);
  const placements = new Set();
  for (const entry of added) {
    for (const [i, id] of entry.instances.entries()) {
      const room = data.rooms.find(r => r.id === entry.rooms[i]);
      const prop = room.props.find(p => p.id === id);
      assert.equal(prop.solid, id === 'surveyblind-v8-p10');
      assert.equal(prop.kind, entry.surfaceKind);
      assert.equal(placements.has(id), false);
      placements.add(id);
      for (const candidate of data.rooms) {
        assert.equal(compiled.resolve('prop', id, 'idle', candidate.id), candidate === room ? entry : null);
        assert.equal(compiled.resolve('prop', prop.kind, 'idle', candidate.id), null);
      }
    }
  }
  const packed = raw.assets.filter(asset => asset.path.includes('alien-covenant-v026/'));
  assert.equal(packed.flatMap(asset => asset.instances).length, 17);
  for (const asset of packed) {
    const entry = compiled.get(asset.id);
    assert.deepEqual(entry.instances.slice(0,asset.instances.length),asset.instances);
    assert.deepEqual(entry.rooms.slice(0,asset.rooms.length),asset.rooms);
  }
  const kinds = new Set(added.map(e => e.surfaceKind));
  const expected = data.rooms.flatMap(r => r.props.filter(p => kinds.has(p.kind)).map(p => p.id));
  assert.equal(placements.size, 32);
  assert.deepEqual(placements, new Set(expected));
  for (const id of ['landing-detail-5', 'surveyblind-v8-p11', 'cargo-detail-3']) {
    assert.equal(compiled.resolve('prop', id, 'idle', id.split('-')[0]), null);
  }
});

test('V026 rejects cross-room aliases, pack substitutions, invalid baselines and unknown releases', () => {
  const raw = surfaceManifest(), fern = raw.assets.find(a => a.id === 'world-planet4-fern-crown');
  const only = { ...raw, assets: [fern], cycles: [] };
  assert.equal(compileManifest(only).entries.length, 1);
  for (const release of ['0.11.0', '0.15.0', '0.16.0', '0.18.0', '0.25.0', '0.26.1', '0.27.0', 26]) {
    assert.throws(() => compileManifest({ ...only, release }));
  }
  for (const mutation of [
    { key: 'fern' }, { state: 'walk' }, { kind: 'human' }, { instances: undefined },
    { instances: fern.instances.slice().reverse() }, { rooms: fern.rooms.slice().reverse() },
    { rooms: ['landing'] }, { path: fern.path.replace('v026', 'v014') },
    { id: 'alternate', path: fern.path.replace(fern.id, 'alternate') },
    { sourceFacing: -1 }, { alphaThreshold: 0 }, { anchor: [fern.anchor[0], fern.anchor[1] - 1] }
  ]) assert.throws(() => compileManifest({ ...only, assets: [{ ...fern, ...mutation }] }));
});

test('V026 preserves native feet and aspect ratio, with fallback on changed props or missing images', () => {
  const raw = surfaceManifest(), data = require('../dlc/covenant/content.js');
  const source = JSON.parse(fs.readFileSync(path.join(__dirname,
    '../../../assets/openai/sprites/alien-covenant-v026/manifest.json'), 'utf8'));
  for (const asset of source.assets) for (const occurrence of asset.nativeOccurrences) {
    const room = data.rooms.find(r => r.id === occurrence.room);
    const prop = room.props.find(p => p.id === occurrence.id);
    const { renderer, commands, inherited } = harness([], { manifest: raw, room });
    renderer.W = room.width;
    renderer.prop(prop);
    const images = commands.filter(row => row[0] === 'drawImage');
    assert.equal(images.length, 1);
    const [, image, l, t, sw, sh, dx, dy, w, h] = images[0];
    assert.equal(image.id, asset.id);
    assert.deepEqual([l, t, l + sw, t + sh], asset.alphaBounds);
    assert.ok(Math.abs(dx + w / 2) < 1e-8 && Math.abs(dy + h) < 1e-8);
    assert.ok(w > 0 && h > 0 && w <= prop.w + 1e-8 && h <= prop.h + 1e-8);
    assert.ok(Math.abs(w / h - sw / sh) < 1e-8);
    renderer.prop({ ...prop, solid: true });
    renderer.prop({ ...prop, kind: 'different' });
    renderer.prop({ ...prop, renderSuppressedByExit: room.exits[0].id });
    assert.equal(inherited.length, 2);
    renderer.spriteRegistry = createRegistry({ manifest: raw, ImageClass: null });
    renderer.prop(prop);
    assert.equal(inherited.length, 3);
    assert.equal(inherited.at(-1)[1], prop);
    assert.equal(commands.filter(row => row[0] === 'drawImage').length, 1);
  }
});

test('PASS12 · the jumpable log keeps its geometry and falls back when altered', () => {
  const room = require('../dlc/covenant/content.js').rooms.find(r => r.id === 'surveyblind');
  const log = room.props.find(o => o.id === 'surveyblind-v8-p10');
  const { renderer, commands, inherited } = harness([], { manifest: surfaceManifest(), room });
  renderer.W = room.width;
  const before = JSON.stringify(room);
  renderer.prop(log);
  assert.equal(JSON.stringify(room), before);
  const images = commands.filter(c => c[0] === 'drawImage');
  assert.equal(images.length, 2);
  const height = images[0][9];
  assert.ok(height < log.h && height * 2 >= log.h);
  assert.ok(commands.some(r => r[0] === 'translate' && r[1] === 0 && r[2] === height - log.h));
  assert.equal(inherited.length, 0);
  for (const change of [{solid:false}, {kind:'fern'}, {w:120}, {h:20}, {x:656}, {z:.55}]) {
    renderer.prop({...log,...change});
  }
  assert.equal(inherited.length, 6);
  assert.equal(commands.filter(c => c[0] === 'drawImage').length, 2);
});
