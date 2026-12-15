/* The excavator observes one existing survey. No custom simulation events. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const root = 'dlc/sea-of-sorrows-visual/';
const data = JSON.parse(read('dlc/sea-of-sorrows/data/campaign.json'));
const room = data.rooms.find(r => r.id === 's21');
const objective = room.interactables.find(o => o.id === 'o07-02');
const pack = {};
vm.runInNewContext(read(root + 'src/art-pack.js').toString(), pack);
const { decor } = pack.SoSArtPack.assets;
const states = { idle:'excavator', lower:'excavator-lower', curl:'excavator-curl' };
const adapter = new vm.Script(read(root + 'src/png-renderer.js').toString());
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

test('Mer · deux machines de fond sans collision et trois poses au même calage', () => {
  assert.deepEqual(data.rooms.filter(r => r.dressing.some(a => a.kind === 'excavator')).map(r => r.id), ['s21']);
  const machines = room.dressing.filter(a => ['excavator', 'survey'].includes(a.kind));
  assert.deepEqual(machines.map(a => [a.kind, a.x, a.layer, a.collision]),
    [['excavator', 614, 'background', false], ['survey', 1690, 'background', false]]);
  assert.deepEqual([objective.type, objective.x, objective.flag, objective.operation.duration],
    ['survey', 1715, 'dig_seen', 3]);
  const base = decor.excavator;
  for (const key of [states.lower, states.curl]) {
    const entry = decor[key];
    assert.deepEqual([entry.src, entry.stateSource, entry.operationId, entry.facing],
      ['sprites/decor/' + key + '.png', 'decor/excavator', objective.id, 'none']);
    assert.deepEqual([...entry.sceneScope], [room.id]);
    assert.deepEqual([...entry.pivot], [...base.pivot]);
    assert.deepEqual([...entry.trackAnchor], [110,866]);
    assert.deepEqual([...entry.trackEndAnchor], [857,894]);
    assert.ok(Math.abs(entry.worldHeight / entry.crop[3] - base.worldHeight / base.crop[3]) < 1e-9);
    const bytes = read(root + entry.src);
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20), bytes[25]],
      [base.width, base.height, 6], 'RGBA PNG on the same canvas');
  }
});

// Run the production adapter with a synchronous image loader. A failed draw
// or a missing animation frame must never remove the original machine.
function fixture(broken, failure) {
  const drawn = [], requested = [];
  let depth = 0;
  class Image {
    set src(path) {
      this.id = path.split('/').at(-1).split('.')[0];
      requested.push(this.id);
      this.naturalWidth = decor[this.id].width;
      this.naturalHeight = decor[this.id].height;
      if (this.id === broken) {
        if (failure === 'size') this.naturalWidth++;
        if (failure === 'pending') return;
        if (failure === 'error') return this.onerror();
      }
      this.onload();
    }
  }
  class Renderer {
    constructor() {
      this.W = 1600;
      this.unit = .8;
      this.ctx = {
        save() { depth++; }, restore() { depth--; }, scale() {}, translate() {},
        drawImage(image) {
          if (failure === 'draw' && image.id === broken) throw Error('unusable image');
          drawn.push(image.id);
        },
      };
    }
    decor(id) { drawn.push('native/' + id); }
  }
  const assets = { decor:{ ...decor } };
  if (failure === 'absent') delete assets.decor[broken];
  if (failure === 'wrong-action') assets.decor[broken] = { ...decor[broken], operationId:'other' };
  const context = { Image, SoSRenderer:Renderer, SoSArtPack:{ assets } };
  adapter.runInNewContext(context);
  const renderer = new Renderer();
  function frame(seconds, { current=objective, duration=3, reduced=false, complete=false,
      scene=room, kind='survey', clock=0 } = {}) {
    drawn.length = 0;
    renderer.reduced = reduced;
    renderer.game = Object.freeze({
      room:scene, current, state:{flags:{dig_seen:complete}},
      rs:{work:{[objective.id]:seconds}},
      operation:target => target.action === 'objective' && target.id === objective.id ? { duration } : null,
    });
    const before = JSON.stringify(renderer.game);
    renderer.decor(kind, clock);
    assert.equal(JSON.stringify(renderer.game), before);
    assert.equal(depth, 0);
    assert.equal(drawn.length, 1);
    return drawn[0];
  }
  return { frame, requested };
}

test('Mer · seul le temps de balisage enregistré pilote les poses de s21', () => {
  const { frame } = fixture();
  for (const [at, phase] of [[0,'idle'], [.49,'idle'], [.5,'lower'], [1.49,'lower'],
    [1.5,'curl'], [2.49,'curl'], [2.5,'idle'], [3,'idle']]) {
    assert.equal(frame(at), states[phase]);
    assert.equal(frame(at, { clock:1e8 }), states[phase]);
    assert.equal(frame(at * 2, { duration:6 }), states[phase]);
  }
  for (const option of [{ current:null }, { current:{id:'other'} }, { complete:true },
    { duration:0 }, { reduced:true }]) assert.equal(frame(1, option), states.idle);
  for (const elapsed of [undefined, NaN, Infinity, -1]) assert.equal(frame(elapsed), states.idle);
  assert.equal(frame(1, { kind:'excavator' }), 'survey');
  for (const scene of data.rooms.filter(r => r !== room && r.dressing.some(a => a.kind === 'survey')))
    assert.equal(frame(1, { scene }), 'survey');
  const reduced = fixture();
  reduced.frame(1, { reduced:true });
  assert.deepEqual(reduced.requested, ['excavator']);
});

test('Mer · échec du chargement ou du dessin, repli PNG puis vectoriel', () => {
  for (const key of [states.lower, states.curl]) {
    for (const failure of ['absent', 'pending', 'size', 'error', 'draw', 'wrong-action']) {
      const { frame } = fixture(key, failure);
      assert.equal(frame(key === states.lower ? 1 : 2), states.idle);
      assert.equal(frame(1), states.idle);
      assert.equal(frame(2), states.idle);
    }
  }
  for (const failure of ['absent', 'pending', 'size', 'error', 'draw'])
    assert.equal(fixture(states.idle, failure).frame(0), 'native/excavator');
});

const checkpoints = [
  ['before', 0, 'idle', ''], ['start', .25, 'idle', 'Pompe en marche'],
  ['lower', 1, 'lower', 'Descente du bras'], ['curl', 2, 'curl', 'Repli du godet'],
  ['return', 2.75, 'idle', 'Retour du bras'], ['complete', 3, 'idle', ''],
];

function checkCycle(frames, direction, { reduced=false, fallback=false } = {}) {
  assert.equal(frames.length, checkpoints.length);
  for (const [index, frame] of frames.entries()) {
    assert.deepEqual([frame.name, frame.elapsed, frame.phase, frame.caption], checkpoints[index]);
    assert.equal(frame.working, index > 0 && index < 5);
    assert.equal(frame.complete, index === 5);
    assert.equal(frame.facing, direction === 'left' ? -1 : 1);
    assert.equal(frame.reduced, reduced);
    assert.equal(frame.asset, 'decor/' + states[reduced || fallback ? 'idle' : frame.phase]);
    assert.equal(frame.flip, false);
    assert.ok(Math.min(...frame.edges) >= 0);
    // The camera can still be easing after a resize. Compare in world space.
    for (const key of ['pivot', 'track', 'trackEnd']) {
      const x = f => f[key][0] + f.cameraPx;
      assert.ok(Math.abs(x(frame) - x(frames[0])) < .021);
      assert.equal(frame[key][1], frames[0][key][1]);
    }
  }
}

test('Mer · Chromium, vingt parcours E, quarante captures, reprise, accessibilité et PNG bloqué', () => {
  const { chantier } = JSON.parse(read('docs/mer-des-chagrins-20261126/VALIDATION_0_10_22.json'));
  assert.deepEqual(chantier.scope, ['s21']);
  assert.equal(chantier.operationId, objective.id);
  assert.deepEqual(chantier.errors, []);
  assert.deepEqual(chantier.blocked, ['excavator-lower.png']);
  assert.equal(new Set(Object.values(chantier.sources)).size, 3);
  for (const [phase, name] of Object.entries(states))
    assert.equal(chantier.sources[phase], hash(read(root + decor[name].src)));
  assert.equal(chantier.views.length, 20);
  assert.equal(Object.keys(chantier.captures).length, 40);
  const sizes = [[1366,768], [1024,576], [844,390], [390,844], [320,568]];
  for (const mode of ['HYBRID', 'CLASSIC']) for (const direction of ['left', 'right']) {
    assert.match(chantier.saveSources[mode], /^[a-f0-9]{64}$/);
    for (const [width,height] of sizes) {
      const { frames } = chantier.views.find(v => v.mode === mode && v.width === width &&
        v.height === height && v.direction === direction);
      checkCycle(frames, direction);
      if (width === 1366 || width === 390) for (const [name] of checkpoints.slice(0, 5))
        assert.match(chantier.captures[`chantier-${mode}-${width}-${direction}-${name}.png`], /^[a-f0-9]{64}$/);
    }
  }
  checkCycle(chantier.reduced, 'left', { reduced:true });
  checkCycle(chantier.fallback, 'right', { fallback:true });
  const { before, released, paused, resumed, curl, done } = chantier.interruption;
  for (const frame of [before, released, paused, resumed])
    assert.deepEqual([frame.asset, frame.elapsed, frame.working], ['decor/excavator-lower', 1, frame === before]);
  assert.equal(curl.asset, 'decor/excavator-curl');
  assert.deepEqual([done.asset, done.complete], ['decor/excavator', true]);
});
