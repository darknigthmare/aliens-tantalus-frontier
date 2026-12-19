/* La Mer des Chagrins 0.10.13. Check the recorded Chromium states against
 * current campaign data. Recreate the visits independently in the engine. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
const { Game, ROOMS } = require('../dlc/sea-of-sorrows/src/core.js');
const { traverse } = require('../dlc/sea-of-sorrows/qa/tactical.cjs');
const bytes = path => readFileSync(new URL('../' + path, import.meta.url));
const digest = path => createHash('sha256').update(bytes(path)).digest('hex');
const docs = name => JSON.parse(bytes('docs/mer-des-chagrins-20261126/' + name + '.json'));
const bible = docs('BIBLE_COMPLETION_20261126');
const receipt = docs('VALIDATION_0_10_13');
const generation = docs('GENERATION_0_10_13');
const manifest = JSON.parse(bytes('dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json'));
const assets = new Map(manifest.assets.map(a => [a.id, a]));
const rooms = Object.values(ROOMS);
const { browser } = receipt;

function approach(game, actor) {
  const speaking = () => {
    const near = game.nearby();
    return near?.action === 'cast' && near.id === actor.id;
  };
  let path = game.pathTo(game.p, actor);
  for (let step = 0; step < 400 && !game.state.failed; step++) {
    if (speaking()) {
      for (let i = 0; i < 11; i++) game.step(.05, {});
      return speaking() && !game.state.failed;
    }
    while (path.length && game.distance(game.p, path[0]) < 10) path.shift();
    const next = path[0] || actor;
    const x = next.x - game.p.x, z = game.zFor(next) - game.p.z;
    if (Math.abs(x) < 6 && Math.abs(z) < .013) return false;
    game.step(.05, { right: x > 5, left: x < -5, down: z > .012, up: z < -.012 });
  }
  return false;
}

function conversations(mode) {
  const starts = new Map(), voices = new Map();
  const run = traverse(mode, false, 'exploration', {
    fullTour: true, defensive: true, resumeEach: true, fieldFeatures: true, pursuitTour: true,
    sensorTour: true, lightingTour: true, storageTour: true,
    observe(g) {
      const key = g.room.id + '-' + g.state.objectiveIndex;
      if (g.room.cast.length && !starts.has(key) && g.validate(g.state)) starts.set(key, g.exportSave());
    },
  });
  for (const save of starts.values()) {
    const state = new Game();
    state.importSave(save);
    for (const actor of state.castForRoom()) {
      const key = state.room.id + '-' + actor.id;
      if (voices.has(key)) continue;
      const g = new Game();
      g.importSave(save);
      if (approach(g, actor) && g.validate(g.state)) voices.set(key, g.exportSave());
    }
  }
  return { run, voices };
}

test('Mer · eleven speaking poses retain their source references and have exactly one native role', () => {
  assert.equal(receipt.canonicalOneToOneCertified, false);
  assert.equal(receipt.fullNovelCompared, false);
  assert.equal(receipt.browserFullCampaignPlayed, false);
  assert.deepEqual(browser.errors, []);
  // The recovery test independently reconstructs those two historical files.
  const archived = new Map([
    ['dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json', 'b90d549bd532bab4813820502795421d1dfd586d871fae6d3f5c72059dd115f8'],
    ['dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json', '064ea9c234446239056206287ceca621995a66fb66064d68af74f56cafe97a44'],
  ]);
  for (const input of [...receipt.inputs, ...generation.projectSources]) {
    assert.equal(archived.get(input.path) || digest(input.path), input.sha256, input.path);
  }
  assert.equal(manifest.priorEdition0_10_13Integrity.uniquePng, 210);
  assert.equal(generation.assets.length, 11);
  assert.equal(new Set(generation.assets.map(a => a.id)).size, 11);
  assert.equal(browser.reviews.length, 26);
  assert.equal(browser.reviews.filter(x => x.captureSha256).length, 11);
  for (const a of generation.assets) {
    const sprite = assets.get(a.id);
    const original = assets.get(a.id.replace(/-dialogue$/, ''));
    assert.equal(original.path, a.referenceSourcePath);
    assert.equal(sprite.path, a.path);
    assert.equal(sprite.sha256, a.sha256);
    assert.equal(digest(a.path), a.sha256);
    assert.ok(sprite.transparentPixelCount && sprite.visiblePixelCountAlpha8);
    assert.equal(sprite.provenance.referenceSourcePath, original.path);
    assert.equal(sprite.completeAnimationCycle, false);
    assert.equal(sprite.metadata.worldHeight, 110);
    assert.deepEqual(sprite.metadata.sceneScope, a.roomIds);
    const reviews = browser.reviews.filter(x => x.pose === a.id);
    assert.equal(reviews.length, 2 * a.roomIds.length);
    assert.deepEqual(new Set(reviews.map(x => x.actor)), new Set([sprite.metadata.speaker]));
    assert.deepEqual(new Set(reviews.map(x => x.room)), new Set(a.roomIds));
  }
});

for (const mode of ['HYBRID', 'CLASSIC']) {
  test('Mer · ' + mode + ' · walk to every native encounter, speak and restore the same state', () => {
    const { run, voices } = conversations(mode);
    const expected = rooms.flatMap(r => r.cast.map(a => r.id + '-' + a.id));
    assert.equal(expected.length, 13);
    assert.deepEqual(new Set(voices.keys()), new Set(expected));
    assert.ok(run.passed && run.objectives === 33);
    assert.deepEqual(new Set(run.rooms), new Set(Object.keys(ROOMS)));
    const reviews = browser.reviews.filter(x => x.mode === mode);
    assert.deepEqual(new Set(reviews.map(x => x.room + '-' + x.actor)), new Set(expected));
    for (const row of reviews) {
      const g = new Game();
      g.importSave(voices.get(row.room + '-' + row.actor));
      g.drainEvents();
      for (let tick = 0; tick < 11; tick++) g.step(.05, {});
      const before = g.exportSave();
      assert.equal(g.nearby().action, 'cast');
      assert.equal(g.nearby().id, row.actor);
      assert.equal(g.interact(), true);
      const story = g.drainEvents().find(ev => ev.type === 'story');
      assert.equal(story.text, g.castLine(row.actor));
      assert.equal(story.title, row.title);
      assert.ok(story.completed.startsWith('DIALOGUE ORIGINAL · '));
      assert.equal(g.exportSave(), before);
      assert.equal(row.selected, row.actor);
      assert.equal(row.near, row.actor);
      const identity = row.room === 's03' ? 'carlyle-physician' : row.actor;
      assert.equal(row.idle, 'characters/' + identity);
      assert.equal(row.pose, row.idle + '-dialogue');
      assert.equal(row.image, row.pose);
      assert.deepEqual(row.drawn, [row.pose]);
      assert.ok(row.cleared && row.unchanged && row.match && row.released && row.preserve);
      assert.ok(row.visible.every(n => n > 0) && row.restored && row.inactive);
    }
  });
}

test('Mer · preserve each historical decision and leave transport animation open', () => {
  const now = bible.editionHistory.find(e => e.version === '0.10.13').currentWorkLedger;
  const old = bible.editionHistory.find(e => e.version === '0.10.12').currentWorkLedger;
  assert.equal(now.items.length, 576);
  const counts = {};
  for (const [i, row] of now.items.entries()) {
    counts[row.status] = (counts[row.status] || 0) + 1;
    const prior = old.items[i];
    assert.equal(row.id, prior.id);
    if (row.evidenceVersion !== '0.10.13') assert.deepEqual(row, prior);
    else {
      const { evidenceHistory, ...saved } = prior;
      assert.deepEqual(row.evidenceHistory, [...(evidenceHistory || []), saved]);
      assert.ok(row.assetIds.every(k => assets.has(k)));
      assert.ok(row.assetIds.some(k => k.endsWith('-dialogue')));
      const partial = ['MER-PERS-adams', 'MER-PERS-elway'].includes(row.entryId);
      assert.equal(row.status, partial ? 'partially-implemented' : 'resolved-for-declared-scope');
    }
  }
  assert.deepEqual(counts, now.counts);
  assert.deepEqual(counts, receipt.workLedger.counts);
  assert.equal(counts['resolved-for-declared-scope'] - old.counts['resolved-for-declared-scope'], 10);
  assert.equal(old.counts.open - counts.open, 12);
});
