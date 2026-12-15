/* La Mer des Chagrins 0.10.19. Check the recorded Chromium states against
 * current campaign data. Recreate the visits independently in the engine. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import vm from 'node:vm';
import { stripPostPasse12Links20261205 as inverse } from './post-passe12-recovery-20261205.mjs';

const require = createRequire(import.meta.url);
const { Game } = require('../dlc/sea-of-sorrows/src/core.js');
const { traverse } = require('../dlc/sea-of-sorrows/qa/tactical.cjs');
const bytes = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = data => createHash('sha256').update(data).digest('hex');
const digest = path => sha(bytes(path));
const docs = name => JSON.parse(bytes('docs/mer-des-chagrins-20261126/' + name + '.json'));
const bible = docs('BIBLE_COMPLETION_20261126');
const receipt = docs('VALIDATION_0_10_19');
const generation = docs('GENERATION_0_10_19');
const manifest = JSON.parse(bytes('dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json'));
const assets = new Map(manifest.assets.map(a => [a.id, a]));
const { browser } = receipt;

const modes = ['HYBRID', 'CLASSIC'];

const project = 'dlc/sea-of-sorrows-visual/';
const rooms = JSON.parse(bytes('dlc/sea-of-sorrows/data/campaign.json')).rooms;
const form = kind => kind === 'captureAdult' ? 'adult' : kind;
test('Mer · nine new PNGs, one byte-preserved reuse and two distinct declined requests', () => {
  // Recover the two PASS21 manifests from the reviewed successor chain.
  // Keep the live assets, renderer and campaign in the behavioural tests.
  for (const { path, sha256 } of [...receipt.inputs, ...generation.projectSources]) {
    const current = bytes(path);
    const published = sha(current) === sha256 ? current : inverse(path, current, sha256);
    assert.equal(sha(published), sha256, path);
    if (path === project + 'SPRITE_MANIFEST.json') {
      const prior = JSON.parse(published).assets;
      assert.equal(prior.length, 263);
      // The missing contact was a refusal in this specific publication.
      assert.ok(!prior.some(row => row.id === 'creatures/adult-step-2'));
      for (const row of prior) assert.equal(assets.get(row.id).sha256, row.sha256, row.id);
    }
  }
  assert.equal(assets.size, manifest.assets.length);
  assert.equal(generation.assets.length, 10);
  assert.equal(generation.successfulImageCalls, 9);
  assert.deepEqual(generation.refusedNewAssetIds, ['creatures/adult', 'creatures/adult-step-2']);
  assert.deepEqual(generation.reusedProjectAssetIds, ['creatures/adult']);
  assert.ok(!assets.has('creatures/captureAdult') && !assets.has('corpses/captureAdult'));
  for (const row of generation.assets) {
    const asset = assets.get(row.id);
    assert.equal(digest(asset.path), row.sha256);
    assert.equal(row.referenceSha256, digest(row.referenceSourcePath));
    assert.equal(row.reused, row.sha256 === row.referenceSha256);
    assert.equal(row.reused, row.id === 'creatures/adult');
    assert.equal(asset.provenance.kind, row.reused ? 'project-reuse' : 'imagegen-new-source');
    assert.equal(row.provenance, asset.provenance.kind);
    assert.ok(row.originalBytesPreserved && asset.runtimeSurfaces.includes('world-renderer'));
    if (row.id.startsWith('effects/')) continue;
    const { metadata } = asset;
    assert.equal(metadata.pivot[1], asset.visibleBoundsAlpha8[3]);
    assert.equal(metadata.facing, 'right');
    assert.deepEqual(metadata.kindScope, row.id.includes('queen') ? ['queen'] : ['adult','captureAdult']);
    const spawns = rooms.filter(r => r.enemySpawns.some(e => metadata.kindScope.includes(e.kind)));
    assert.deepEqual(metadata.sceneScope, spawns.map(r => r.id));
  }
  const cast = rooms.flatMap(room => room.cast || []);
  assert.equal(cast.length, 13);
  assert.ok(!cast.some(a => a.id === 'worker'));
  assert.deepEqual(browser.errors, []);
});

function checkDraw(draw, type) {
  assert.ok(draw.key.startsWith(type + '/'));
  assert.equal(draw.error, 0);
  const entry = assets.get(draw.key);
  assert.deepEqual(entry.metadata.crop, draw.source);
  assert.ok(draw.height > 0);
  assert.equal(entry.id.split('/')[1].split('-step-')[0], form(draw.kind));
}
for (const mode of modes) {
  const records = key => browser[key].filter(row => row.mode === mode);
  test('Mer · ' + mode + ' · all 40 initial creatures, native outcomes and preserved identities', () => {
    const seen = new Set();
    const run = traverse(mode, false, 'exploration', {
      fullTour: true, defensive: true, resumeEach: true, fieldFeatures: true, pursuitTour: true,
      sensorTour: true, lightingTour: true, storageTour: true,
      observe(g) {
        const room = g.room.id;
        if (seen.has(room) || !g.room.enemySpawns.length || !g.validate(g.state)) return;
        seen.add(room);
        const row = records('coverage').find(a => a.room === room);
        assert.ok(row.valid);
        assert.equal(row.projection, g.mode);
        assert.deepEqual(row.actors, g.rs.enemies.map(e => [e.id, e.kind, e.facing]));
        assert.equal(row.draws.length, row.actors.length);
        for (const [id, kind, facing] of row.actors) {
          const draw = row.draws.find(d => d.actor === id);
          assert.equal(draw.kind, kind);
          assert.equal(draw.sign, facing);
          checkDraw(draw, 'creatures');
        }
      }
    });
    assert.ok(run.passed);
    assert.equal(run.rooms.length, 50);
    assert.equal(run.objectives, 33);
    assert.equal(seen.size, 21);
    assert.equal(new Set(records('coverage').flatMap(r => r.actors.map(a => a[0]))).size, 40);
    assert.equal(records('states').length, 7);
    for (const { save, frame, reloaded } of records('states')) {
      assert.deepEqual(frame, reloaded);
      assert.ok(frame.valid);
      if (save === 'captured') {
        assert.equal(frame.mode, 'captured');
        assert.ok(frame.alive);
        assert.deepEqual(frame.draws, []);
      } else {
        assert.equal(frame.draws.length, 1);
        const draw = frame.draws[0];
        assert.equal(draw.sign, frame.facing);
        if (save === 'queen-dead') assert.equal(draw.opacity, mode === 'HYBRID' ? .42 : 1);
        checkDraw(draw, frame.alive ? 'creatures' : 'corpses');
      }
    }
    const [loss] = records('failure');
    assert.equal(loss.after.id, loss.before.id);
    assert.ok(loss.before.alive && !loss.after.alive && loss.after.failed);
    assert.equal(loss.bodyCount, 1);
    assert.equal(loss.after.draws[0].key, 'corpses/adult');
    checkDraw(loss.after.draws[0], 'corpses');
  });

  test('Mer · ' + mode + ' · moving contacts, stationary alert, pause and reduced motion', () => {
    const rows = records('motion');
    assert.equal(rows.length, 3);
    for (const { frames, pause, reduced, reloaded } of rows) {
      const kind = frames[0].kind;
      const base = 'creatures/' + form(kind);
      assert.deepEqual(pause.frame, frames[pause.index]);
      const phases = frames.map(f => {
        assert.equal(f.kind, kind);
        assert.ok(f.alive && f.valid);
        assert.equal(f.draws.length, 1);
        checkDraw(f.draws[0], 'creatures');
        return f.draws[0].key;
      }).filter((k, i, all) => i === 0 || all[i-1] !== k);
      if (kind === 'queen') {
        assert.ok(frames.every(f => !f.moving && f.x === frames[0].x && f.z === frames[0].z));
        assert.deepEqual(phases, [base + '-step-1', base + '-step-2', base + '-step-1', base]);
      } else {
        assert.deepEqual(phases.slice(0, 3), [base, base + '-step-1', base]);
      }
      assert.equal(reduced.draws[0].key, base);
      assert.equal(reloaded.draws[0].key, base);
    }
  });
}

test('Mer · the five narrow landscape fixtures fit and portrait clipping is reported explicitly', () => {
  const cases = browser.mobile;
  assert.equal(cases.length, 10);
  for (const row of cases) {
    assert.ok(row.frame.valid && row.reduced.valid);
    assert.equal(row.frame.draws.length, 1);
    const type = row.frame.alive ? 'creatures' : 'corpses';
    checkDraw(row.frame.draws[0], type);
    checkDraw(row.reduced.draws[0], type);
    assert.equal(row.reduced.draws[0].key, type + '/' + form(row.frame.kind));
  }
  const landscape = cases.filter(row => row.width === 844);
  assert.equal(landscape.length, 5);
  assert.ok(landscape.every(row => row.frame.draws[0].full));
  const portrait = cases.filter(row => row.width === 390);
  assert.equal(portrait.length, 5);
  assert.equal(portrait.filter(row => !row.frame.draws[0].full).length, browser.portraitClipped);
});

test('Mer · missing artwork restores the native drawing for each life state', async () => {
  const calls = [];
  class Renderer {
    alien(e) { calls.push('living:' + e.kind); }
    corpse(e) { calls.push('resting:' + e.kind); }
  }
  const sandbox = vm.createContext({ SoSRenderer: Renderer, Image: class {
    set src(path) { this.onerror(); }
  } });
  for (const name of ['art-pack','png-renderer']) {
    vm.runInContext(bytes(project + 'src/' + name + '.js').toString(), sandbox);
  }
  await sandbox.SoSPngRenderer.preload(['creatures','corpses']);
  const game = new Game();
  const renderer = Object.assign(new Renderer(), { game, unit: 1, pos: (x,y) => ({ x,y }) });
  for (const kind of ['adult','queen','captureAdult']) {
    const actor = { x: 500, z: .55, kind, facing: 1, hp: 1 };
    renderer.alien(actor, 0);
    renderer.corpse({ ...actor, hp: 0 });
    renderer.alien({ ...actor, mode: 'captured' }, 0);
    renderer.alien({ ...actor, mode: 'dead', hp: 0 }, 0);
    assert.deepEqual(calls.splice(0), ['living:' + kind, 'resting:' + kind]);
  }
});


// Exercise the shipped PNG adapter against the native room clocks. Loads use
// the real PNG headers. No test-specific branch is added to the renderer.
async function groundRenderer(missing = []) {
  const visual = 'dlc/sea-of-sorrows-visual/';
  const draws = [], stack = [];
  const ctx = {
    globalAlpha: 1, save() { stack.push(this.globalAlpha); },
    restore() { this.globalAlpha = stack.pop(); }, translate() {}, scale() {},
    drawImage(img) { if (img.path.startsWith('sprites/effects/')) draws.push(img.path.split('/').pop().slice(0, -4)); },
  };
  class Renderer { tacticalGround() {} }
  const sandbox = vm.createContext({
    SoSRenderer: Renderer,
    Image: class {
      set src(path) {
        this.path = path;
        if (missing.includes(path.split('/').pop())) return this.onerror();
        const data = bytes(visual + path);
        this.naturalWidth = data.readUInt32BE(16);
        this.naturalHeight = data.readUInt32BE(20);
        this.onload();
      }
    }
  });
  for (const module of ['art-pack','png-renderer']) {
    vm.runInContext(bytes(visual + 'src/' + module + '.js').toString(), sandbox);
  }
  await sandbox.SoSPngRenderer.preload(['effects']);
  const renderer = Object.assign(new Renderer(), { ctx, unit: 1, pos: (x,y) => ({x,y}) });
  return (game, reduced = false) => {
    draws.length = 0;
    renderer.game = game;
    renderer.reduced = reduced;
    const snapshot = game.exportSave();
    renderer.tacticalGround(0);
    assert.equal(game.exportSave(), snapshot);
    assert.equal(ctx.globalAlpha, 1);
    assert.equal(stack.length, 0);
    return [...draws];
  };
}

test('Mer · les deux arcs suivent exclusivement la phase active de chaque salle', async () => {
  const render = await groundRenderer();
  const fallback = await groundRenderer(['spark-fade.png']);
  for (const room of ['s18', 's31']) {
    const game = new Game();
    game.enter(room);
    const h = game.room.hazards.find(v => v.kind === 'arc');
    assert.ok(h);
    for (const [time, phase, frames] of [
      [0,'safe',[]], [6.5,'warning',[]],
      [7.6,'active',Array(3).fill('spark-rise')],
      [7.8,'active',['spark-rise','spark','spark-rise']],
      [8.2,'active',Array(3).fill('spark')],
      [8.75,'active',['spark-fade','spark','spark-fade']],
      [8.85,'active',Array(3).fill('spark-fade')],
      [9.2,'safe',[]],
    ]) {
      while (game.rs.localTime < time - 1e-6) game.stepHazards(.05);
      assert.equal(game.hazardStatus(h).phase, phase);
      assert.deepEqual(render(game), frames);
      assert.deepEqual(render(game, true), frames.map(() => 'spark'));
      assert.deepEqual(fallback(game), frames.map(f => f === 'spark-fade' ? 'spark' : f));
    }
    while (game.rs.localTime < 17) game.stepHazards(.05);
    assert.equal(render(game).length, 3);
    game.state.optional[h.disableDevice] = true;
    assert.equal(game.hazardStatus(h).phase, 'stopped');
    assert.deepEqual(render(game), []);
  }
  const steam = new Game();
  steam.enter('s25');
  for (let i = 0; i < 25; i++) {
    steam.stepHazards(.5);
    assert.deepEqual(render(steam), []);
  }
});

test('Mer · la flaque de la sauvegarde historique se dissipe sans écriture du rendu', async () => {
  const game = new Game();
  game.importSave(bytes('dlc/sea-of-sorrows/qa/fidelity-fixtures/trace-secured.json').toString());
  assert.equal(game.room.id, 's43');
  assert.ok(game.rs.enemies.every(e => e.hp === 0));
  const render = await groundRenderer();
  const fallback = await groundRenderer(['acid-rise.png', 'acid-fade.png']);
  for (const [ticks, frame] of [[0,'acid'], [6,'acid-rise'], [35,'acid'], [75,'acid-fade'], [18,'acid-fade'], [7,null]]) {
    for (let i = 0; i < ticks; i++) game.step(.05, {});
    assert.deepEqual(render(game), frame ? [frame] : []);
    assert.deepEqual(render(game, true), frame ? ['acid'] : []);
    assert.deepEqual(fallback(game), frame ? ['acid'] : []);
    game.importSave(game.exportSave());
    assert.deepEqual(render(game), frame ? [frame] : []);
  }
  assert.equal(game.rs.acid.length, 0);
});

test('Mer · six cycles Chromium, ancrages et repli des effets au sol', () => {
  const v = receipt.vfx;
  assert.deepEqual(v.errors, []);
  assert.deepEqual([...v.blocked].sort(), ['acid-rise.png', 'spark-fade.png']);
  assert.deepEqual(v.fallback.map(e => e.draws.map(d => d.id)), [['acid'], ['spark','spark','spark']]);
  assert.equal(v.cycles.length, 6);
  assert.equal(Object.keys(v.captures).length, 18);
  for (const mode of modes) for (const room of ['s18', 's31', 's48']) {
    const row = v.cycles.find(item => item.mode === mode && item.room === room);
    assert.ok(row?.resumed && /^[0-9a-f]{64}$/.test(v.sources[row.source]));
    assert.equal(row.simulation, room === 's31' ? 'stepHazards' : 'step');
    const base = room === 's48' ? 'acid' : 'spark';
    const count = base === 'acid' ? 1 : 3;
    assert.deepEqual(row.reduced.draws.map(d => d.id), Array(count).fill(base));
    for (const frame of [base+'-rise', base, base+'-fade']) {
      const step = row.steps.find(s => s.frame === frame);
      assert.equal(step.phase, 'active');
      assert.deepEqual(step.draws.map(d => d.id), Array(count).fill(frame));
      assert.match(v.captures[mode+'-'+room+'-'+frame+'.png'], /^[0-9a-f]{64}$/);
    }
    for (const step of row.steps) {
      assert.ok(step.sameSave && step.inside);
      assert.ok(step.draws.every(d => d.inside && d.alpha > 0 && d.alpha <= 1));
      if (step.phase !== 'active') assert.deepEqual(step.draws, []);
    }
    if (room === 's18') assert.equal(row.isolated.phase, 'stopped');
    assert.equal(row.steps.at(-1).draws.length, 0);
  }
});

test('Mer · the historical work register retains all 576 identifiers and reviews', () => {
  const now = bible.editionHistory.find(e => e.version === '0.10.19').currentWorkLedger;
  const old = bible.editionHistory.find(e => e.version === '0.10.18').currentWorkLedger;
  assert.equal(now.items.length, 576);
  const counts = {};
  for (const [i, row] of now.items.entries()) {
    counts[row.status] = (counts[row.status] || 0) + 1;
    const prior = old.items[i];
    assert.equal(row.id, prior.id);
    if (row.evidenceVersion !== '0.10.19') assert.deepEqual(row, prior);
    else {
      const { evidenceHistory, ...saved } = prior;
      assert.deepEqual(row.evidenceHistory, [...(evidenceHistory || []), saved]);
      assert.ok(row.assetIds.every(k => assets.has(k)));
    }
  }
  assert.deepEqual(counts, now.counts);
  assert.deepEqual(counts, receipt.workLedger.counts);
  assert.equal(counts['resolved-for-declared-scope'] - old.counts['resolved-for-declared-scope'], 7);
  assert.equal(old.counts.open - counts.open, 9);
});
