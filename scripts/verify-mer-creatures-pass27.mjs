/* Real approach saves, explicitly separate boundary fixtures, and the
 * Chromium witness from the unmodified continuous simulation driver. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const core = require('../dlc/sea-of-sorrows/src/core.js');
const { encounters } = require('./mer-encounters-pass27.cjs');
const read = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const visual = 'dlc/sea-of-sorrows-visual/';
const pack = {};
vm.runInNewContext(read(visual + 'src/art-pack.js').toString(), pack);
const { creatures } = pack.SoSArtPack.assets;
const adapter = new vm.Script(read(visual + 'src/png-renderer.js').toString());
const kinds = ['adult', 'facehugger', 'queen', 'captureAdult'];
const modes = ['HYBRID', 'CLASSIC'];
const form = kind => kind === 'captureAdult' ? 'adult' : kind;
const cases = Object.fromEntries(modes.map(mode => [mode, encounters(mode)]));
const assets = {
  adult: ['step-2', 'ready', 'reach', 'fold'],
  facehugger: ['step-1', 'step-2', 'ready', 'reach', 'fold'],
  queen: ['reach', 'fold'],
};

test('Mer · onze poses distinctes, appuis, morphologies et orientations', () => {
  const hashes = new Set();
  for (const [kind, names] of Object.entries(assets)) {
    for (const suffix of names) {
      const id = kind + '-' + suffix, entry = creatures[id];
      const phase = suffix.startsWith('step-') ? Number(suffix.at(-1)) : suffix;
      assert.deepEqual([entry.morphology, entry.phase, entry.stateSource, entry.facing],
        [kind, phase, 'creatures/' + kind, 'right']);
      assert.equal(entry.src, 'sprites/creatures/' + id + '.png');
      assert.deepEqual([...entry.kindScope], kinds.filter(k => form(k) === kind));
      assert.ok(entry.sceneScope.length && entry.sceneScope.every(room => core.ROOMS[room]));
      const [x,y,w,h] = entry.crop;
      assert.ok(x <= entry.pivot[0] && entry.pivot[0] <= x+w);
      if (id === 'facehugger-reach') assert.ok(entry.pivot[1] > y+h, 'pattes décollées');
      else assert.ok(y <= entry.pivot[1] && entry.pivot[1] <= y+h);
      const png = read(visual + entry.src);
      assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20), png[25]],
        [entry.width, entry.height, 6]);
      assert.notEqual(sha(png), sha(read(visual + creatures[kind].src)));
      hashes.add(sha(png));
    }
  }
  assert.equal(hashes.size, 11);
});

function renderer(game, { broken, reason } = {}) {
  const assets = { ...pack.SoSArtPack.assets, creatures:{ ...creatures } };
  if (reason === 'absent') delete assets.creatures[broken];
  if (reason === 'wrong-phase') assets.creatures[broken] = { ...creatures[broken], phase:-1 };
  const calls = [], stack = [];
  class Image {
    set src(path) {
      this.id = path.slice('sprites/'.length, -4);
      const [group, key] = this.id.split('/');
      const entry = assets[group][key];
      this.naturalWidth = entry.width;
      this.naturalHeight = entry.height;
      if (key === broken) {
        if (reason === 'error') return this.onerror();
        if (reason === 'loading') return;
        if (reason === 'size') this.naturalWidth++;
      }
      this.onload();
    }
  }
  class Renderer {
    constructor() {
      this.game = game;
      this.unit = 1;
      this.effects = [];
      this.ctx = {
        globalAlpha:1, translate() {}, scale() {},
        save() { stack.push(this.globalAlpha); }, restore() { this.globalAlpha = stack.pop(); },
        drawImage(image) {
          if (reason === 'draw' && image.id === 'creatures/' + broken) throw Error('draw failed');
          calls.push(image.id);
        },
      };
    }
    pos(x,y) { return { x,y }; }
    shadow() {}
    ellipse() {}
    alien() { calls.push('vector'); }
  }
  adapter.runInNewContext({ Image, SoSCore:core, SoSRenderer:Renderer, SoSArtPack:{ assets } });
  const r = new Renderer();
  return (actor, reduced=false, clock=game.time) => {
    const save = game.exportSave();
    calls.length = 0;
    r.reduced = reduced;
    r.alien(actor,clock);
    assert.equal(stack.length, 0);
    assert.equal(r.ctx.globalAlpha, 1);
    assert.equal(save, game.exportSave());
    return [...calls];
  };
}

function load(row) {
  const game = new core.Game();
  game.importSave(row.save);
  const actor = game.rs.enemies.find(e => e.id === row.enemyId);
  assert.equal(actor.kind, row.kind);
  return { game, actor };
}

for (const mode of modes) {
  test('Mer · ' + mode + ' · anticipation, extension et retour sur les quatre approches', () => {
    assert.deepEqual(cases[mode].map(row => row.kind), kinds);
    for (const row of cases[mode]) {
      const { game, actor } = load(row);
      const draw = renderer(game), sequence = [], base = 'creatures/' + form(actor.kind);
      for (let i = 0; i <= row.frames; i++) {
        if (i) game.step(1/30, {});
        const [image] = draw(actor);
        if (sequence.at(-1) !== image) sequence.push(image);
        assert.equal(draw(actor,false,game.time+3600)[0], image);
        if (image === base + '-reach') {
          assert.ok(actor.attack?.remaining <= actor.attack?.duration * .25 + 1e-9);
          assert.equal(renderer(game)(actor,true)[0], base);
        }
      }
      const index = sequence.indexOf(base+'-reach');
      assert.ok(index > 0, row.kind);
      const preparation = actor.kind === 'queen' ? base+'-step-2' : base+'-ready';
      assert.equal(sequence[index-1], preparation);
      assert.equal(sequence[index+1], preparation);
      const idle = actor.kind === 'queen' ? index+3 : index+2;
      if (actor.kind === 'queen') assert.equal(sequence[index+2], base+'-step-1');
      assert.equal(sequence[idle], base);
    }
  });

  test('Mer · ' + mode + ' · cas préparés de blocage et de reprise sur le seuil de mousse', () => {
    for (const row of cases[mode]) {
      const original = load(row);
      for (let i=0; i<row.frames && !original.actor.attack; i++) original.game.step(1/30, {});
      assert.ok(original.actor.attack);
      // One controlled input fixture per role. Only the foam quantity in a
      // copy is set. The real step must cancel the pending action, hold the
      // actor and release it again. These samples are not counted as tours.
      const copy = JSON.parse(original.game.exportSave());
      copy.state.roomStates[row.room].enemies.find(e => e.id === row.enemyId).foam = .951;
      const { game, actor } = load({ ...row, save:JSON.stringify(copy) });
      const draw = renderer(game), base = 'creatures/' + form(row.kind);
      for (let i=0; i<2; i++) {
        game.step(1/30,{});
        assert.ok(game.validate(game.state));
        assert.equal(actor.mode, 'stunned');
        assert.equal(actor.attack, null);
        assert.equal(actor.moving, false);
        assert.deepEqual(draw(actor), [base+'-fold', 'effects/foam']);
        assert.deepEqual(draw(actor,true), [base,'effects/foam']);
      }
      game.step(1/30,{});
      assert.ok(game.validate(game.state));
      assert.notEqual(actor.mode, 'stunned');
      assert.notEqual(draw(actor)[0], base+'-fold');
      assert.ok(actor.foam < .95 && actor.hp > 0);
    }
  });
}

test('Mer · repli sur le corps de référence, puis le dessin natif', () => {
  for (const row of cases.HYBRID) {
    const { game, actor } = load(row), kind = form(row.kind);
    for (let i=0; i<row.frames && !(actor.attack?.remaining <= actor.attack?.duration*.25); i++)
      game.step(1/30, {});
    assert.equal(renderer(game)(actor)[0], 'creatures/'+kind+'-reach');
    for (const reason of ['absent','error','loading','wrong-phase','size','draw']) {
      const draw = renderer(game,{ broken:kind+'-reach', reason });
      assert.equal(draw(actor)[0], 'creatures/'+kind);
    }
    assert.equal(renderer(game,{broken:kind,reason:'error'})(actor)[0], 'vector');
  }
});

test('Mer · Chromium, trois formats, deux traversées continues et contrôle des reprises', () => {
  const receipt = JSON.parse(read('docs/mer-des-chagrins-20261126/VALIDATION_0_10_23.json')).creatures;
  assert.deepEqual(receipt.errors, []);
  assert.deepEqual(receipt.blocked.toSorted(), ['adult-reach.png','facehugger-reach.png','queen-reach.png']);
  assert.equal(receipt.views.length, 32);
  assert.equal(receipt.tours.length, 2);
  for (const view of receipt.views) {
    assert.ok(view.observed >= view.frames.length && view.pauses > 0);
    assert.equal(view.clipped, 0);
    for (const frame of view.frames) {
      if (frame.phase === 'captured') {
        assert.equal(frame.asset, null);
        continue;
      }
      assert.ok(frame.error <= .01 && Math.min(...frame.edges) >= -.01);
      if (frame.asset !== 'corpses/facehugger') assert.equal(frame.flip, frame.facing);
    }
  }
  for (const mode of modes) {
    const tour = receipt.tours.find(t => t.mode === mode);
    assert.deepEqual([tour.rooms,tour.objectives],[50,33]);
    for (const row of cases[mode]) {
      const { kind } = row, base = 'creatures/' + form(kind);
      const views = receipt.views.filter(v => v.mode === mode && v.kind === kind);
      assert.equal(receipt.saveSources[mode][kind], sha(row.save));
      for (const [width,height] of [[1366,768],[390,844],[844,390]]) {
        const view = views.find(v => v.source === 'approach' && v.width === width && v.height === height);
        assert.equal(view.reloaded, base+'-reach');
        assert.equal(view.reduced, base);
        assert.ok(view.frames.some(f => f.phase === 'prepare'));
        assert.ok(view.frames.some(f => f.phase === 'reach' && f.asset === base+'-reach'));
        assert.ok(view.frames.some(f => f.phase === 'recover' && f.asset === base));
      }
      const { frames } = views.find(v => v.source === 'tour');
      const saved = tour.checks.find(c => c.kind === kind);
      if (kind === 'captureAdult') {
        const held = frames.findIndex(f => f.phase === 'held');
        assert.ok(held > 0 && frames[held-1].phase === 'prepare');
        assert.equal(frames[held].foam, 'effects/foam');
        assert.equal(frames[held].asset, base+'-fold');
        assert.ok(frames.slice(held+1).some(f => f.moving && f.phase === 'walk'));
        assert.equal(frames.at(-1).phase, 'captured');
        assert.equal(saved.after, base+'-fold');
      } else {
        assert.deepEqual(frames.slice(-2).map(f => f.asset), [base+'-fold', 'corpses/'+kind]);
        assert.equal(saved.after, 'corpses/'+kind);
      }
      const drawn = new Set(views.flatMap(v => v.frames.map(f => f.asset)));
      for (const suffix of assets[form(kind)]) assert.ok(drawn.has(base+'-'+suffix), kind+' '+suffix);
    }
  }
  assert.deepEqual(receipt.fallback.map(v => v.kind), kinds);
  for (const view of receipt.fallback) {
    const reach = view.frames.find(f => f.phase === 'reach');
    assert.equal(reach.asset, 'creatures/' + form(view.kind));
  }
  for (const [name,hash] of Object.entries(receipt.captures)) {
    assert.match(name, /^creatures-(HYBRID-1366|CLASSIC-390)-[\w-]+\.png$/);
    assert.match(hash, /^[a-f0-9]{64}$/);
  }
});
