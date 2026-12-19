import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { MISSION_ART_PASS10, drawMissionArtPass10 } from '../src/mission-art-pass10.js';
import { CinematicPlayerV188, CINEMATICS_V188, drawCinematicFrameV188 } from '../src/story-cinematics-v188.js';
import { PUBLIC_MISSION_ART_PASS10, publicMissionArtPathAdmissionPass10 as admit, verifyPublicMissionArtPass10 } from './public-mission-art-pass10.mjs';

const path = name => MISSION_ART_PASS10[name].path;
const fixtures = {
  'cin-10-arriere': [['aft-quay', 'shuttle'], ['access-frame'], ['aft-quay', 'shuttle']],
  'cin-21': [['north-quay', 'shuttle'], ['stretcher'], ['stretcher']],
  'cin-59': [['basin', 'transport'], ['basin', 'unloading'], ['basin', 'unloading']],
  'cin-73': [['spokes'], ['spokes']]
};
const images = Object.fromEntries(Object.values(MISSION_ART_PASS10).map(({ path, width, height }) =>
  [path, { src: path, complete: true, naturalWidth: width, naturalHeight: height }]));
function recorder() {
  const calls = [], text = [], sources = [];
  const gradient = () => ({ addColorStop() {} });
  const ctx = new Proxy({
    measureText: line => ({ width: line.length * 8 }),
    createLinearGradient: gradient, createRadialGradient: gradient,
    fillText(line) { text.push(line); },
    drawImage(img, ...p) { sources.push(img.src); calls.push(['drawImage', img.src, ...p]); }
  }, { get(target, key) { return key in target ? target[key] : (...args) => calls.push([key, ...args]); } });
  return { ctx, calls, text, sources };
}

test('PASS10 • nine original files and an exact list of admitted public paths', async () => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  assert.deepEqual(await verifyPublicMissionArtPass10(root, { strict: true }), { originals: 9, approved1to1: 0 });
  assert.deepEqual(PUBLIC_MISSION_ART_PASS10, Object.keys(images).map(key => key.slice(1)));
  for (const file of PUBLIC_MISSION_ART_PASS10) {
    assert.equal(admit(file, { built: true }), true);
    for (const bad of [file + '.bak', file.toUpperCase(), file.replace('story/', 'story/../story/'), file.replace('story/', 'story//')])
      assert.equal(admit(bad), false, bad);
  }
  assert.equal(admit('scripts/verify-mission-art-pass10.mjs', { built: true }), false);
  assert.equal(admit('assets/story/mission-pass10', { directory: true }), true);
  assert.equal(admit('assets/story/another/file.png'), null);
});

test('PASS10 • preload only the relevant art, retry failed decodes on replay and retain pending work', () => {
  for (const [id, shots] of Object.entries(fixtures)) {
    const player = new CinematicPlayerV188({ ImageCtor: class {} });
    player.preload(id);
    const list = [...new Set(shots.flat().map(path))];
    assert.deepEqual(Object.keys(player.images).filter(p => p.includes('mission-pass10')).sort(), list.sort());
    const pending = player.images[list[0]];
    player.preload(id);
    assert.equal(player.images[list[0]], pending);
    Object.assign(pending, { complete: true, naturalWidth: 0 });
    player.preload(id);
    assert.notEqual(player.images[list[0]], pending);
    assert.equal(player.images[list[0]].src, list[0]);
  }
});

test('PASS10 • 11 bilingual shots including radio, full reduced-motion subtitles, deterministic stills and fallbacks', () => {
  let total = 0;
  for (const [id, expected] of Object.entries(fixtures)) {
    let start = 0;
    const shots = CINEMATICS_V188[id].shots;
    assert.equal(shots.length, expected.length);
    for (const [index, shot] of shots.entries()) {
      total++;
      const paths = expected[index].map(path);
      for (const language of ['fr', 'en']) {
        const render = (fraction, reducedMotion, cache = images) => {
          const r = recorder();
          const at = drawCinematicFrameV188(r.ctx, id, start + shot.seconds * fraction, { images: cache, language, reducedMotion });
          assert.equal(at.index, index);
          assert.equal(r.calls.filter(c => c[0] === 'save').length, r.calls.filter(c => c[0] === 'restore').length);
          return { calls: r.calls, text: r.text, sources: r.sources };
        };
        const frame = render(.29, true);
        assert.deepEqual(frame.sources, paths, shot.scene);
        assert.deepEqual(render(.76, true), frame, shot.scene);
        assert.notDeepEqual(render(.29, false).calls, render(.76, false).calls, shot.scene);
        if (shot.line) {
          assert.ok(frame.text.includes(shot.line.speaker));
          assert.ok(frame.text.join(' ').includes(shot.line.text[language]), shot.scene + ' ' + language);
        } else assert.ok(frame.text.includes(shot.caption[language]));
        if (shot.scene === 'qz17-aft-quay') assert.ok(frame.text.includes(language === 'fr' ? 'MANUEL' : 'MANUAL'));
        if (shot.scene === 'qz17-access-board') assert.ok(frame.text.includes(language === 'fr' ? '4 CONDUIT DE MAINTENANCE · MANUEL' : '4 MAINTENANCE DUCT · MANUAL'));
        const legacy = render(.76, true, {});
        for (const key of paths) {
          for (const variant of [{ complete: false }, { naturalHeight: 1 }, { src: path('spokes') + '?test' }]) {
            assert.deepEqual(render(.76, true, { ...images, [key]: { ...images[key], ...variant } }), legacy, key);
          }
        }
      }
      start += shot.seconds;
    }
  }
  assert.equal(total, 11);
});

test('PASS10 • six spokes in five sections, lights synchronized to the four cues and the radio cut', () => {
  for (const [second, segments] of [[0, 30], [2.499, 30], [2.5, 24], [5, 18], [7.5, 12], [10, 6], [12.99, 6], [13, 0]]) {
    const { ctx, calls } = recorder();
    assert.ok(drawMissionArtPass10(ctx, second < 13 ? 'hub-spokes' : 'hub-spokes-dark',
      { images, local: second, progress: second / 13, W: 1280, H: 720 }));
    assert.equal(calls.filter(([kind]) => kind === 'stroke').length, segments);
  }
});

test('PASS10 • incomplete downloads or a lost image never leave a transformed Canvas', () => {
  const { ctx, calls } = recorder();
  ctx.drawImage = () => { throw new Error('decode lost'); };
  assert.equal(drawMissionArtPass10(ctx, 'north-quay-landing', { images, W: 1280, H: 720, progress: 1 }), false);
  assert.equal(calls.at(-1)[0], 'restore');
  assert.equal(drawMissionArtPass10(ctx, 'constructor', { images }), false);
});
