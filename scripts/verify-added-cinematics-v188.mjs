// V188 — the cinematics of the added missions (CIN-21, CIN-59, CIN-73, CIN-50 degradation and reprise) and the
// aft-quay variant of CIN-10 (src/added-cinematics-v188.js): registration, FR/EN text, triggers fired once,
// skip, seen flag (additive), reduced motion, audio cues, dev launcher entries, shell admission.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CINEMATICS_V188, CINEMATIC_IDS_V188, cinematicDurationV188, drawCinematicFrameV188, CinematicPlayerV188, cinematicSpeakerPortraitKindV188 } from '../src/story-cinematics-v188.js';
import { ADDED_CINEMATICS_V188, ADDED_CINEMATIC_IDS_V188, ADDED_CINEMATIC_SLOTS_V188, ADDED_CINEMATIC_TRIGGERS_V188, ADDED_CINEMATIC_FIDELITY_V188,
  ADDED_CINEMATIC_CUES_V188, addedCinematicCuesDueV188, addedMissionStartCinematicV188, addedEventCinematicV188, addedQz17ApproachCinematicV188,
  addedCinematicSourcesV188, drawHelmetDegradeV188, act4Cin50PlanV188, ADDED_ANNEX_INTRO_CINEMATICS_V188,
  ANNEX_ART_PASS9, drawAddedCinematicBackgroundV188 } from '../src/added-cinematics-v188.js';
import { PUBLIC_ANNEX_ART_PASS9, publicAnnexArtPathAdmissionPass9, verifyPublicAnnexArtPass9 } from './public-annex-art-pass9.mjs';
import { fileURLToPath } from 'node:url';
import { getNpcDialoguePortraitV168 } from '../src/npc-dialogue-portraits-v168.js';
import { AUDIO_CUES_V188 } from '../src/audio-cues-v188.js';
import { createDefaultSave, migrateSave } from '../src/save.js';
import { markStoryCinematicSeenV188, normalizeStoryCampaignV188 } from '../src/story-campaign-v188.js';
import { buildDevCatalogV188 } from '../devtools/dev-catalog-v188.js';
import { buildDevSessionV188 } from '../devtools/dev-fixtures-v188.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
function recorder() {
  const calls = [], text = [];
  const ctx = new Proxy({ measureText: value => ({ width: String(value).length * 9 }), createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }), fillText(value) { text.push(String(value)); calls.push(['text', String(value)]); } },
  { get: (object, key) => key in object ? object[key] : (...args) => calls.push([key, ...args.map(a => typeof a === 'number' ? Math.round(a * 100) / 100 : typeof a)]) });
  return { ctx, calls, text };
}

test('each added cinematic is registered, sized as in bible §10 and bilingual', () => {
  // Owner decisions 2026-12-05: the CIN-50 reprise is removed (CIN-B option C), the eight CIN-A intros are added.
  assert.deepEqual(ADDED_CINEMATIC_IDS_V188, ['cin-10-arriere', 'cin-21', 'cin-59', 'cin-73', 'cin-a-ecole', 'cin-a-pluie', 'cin-a-registre', 'cin-a-ferme', 'cin-a-kessler', 'cin-a-ivarsson', 'cin-a-anneau', 'cin-a-sas']);
  for (const id of ADDED_CINEMATIC_IDS_V188) { assert.ok(CINEMATIC_IDS_V188.includes(id), id); assert.equal(CINEMATICS_V188[id], ADDED_CINEMATICS_V188[id]); }
  assert.deepEqual(Object.fromEntries(ADDED_CINEMATIC_IDS_V188.map(id => [id, cinematicDurationV188(id)])),
    { 'cin-10-arriere': 30, 'cin-21': 25, 'cin-59': 20, 'cin-73': 20, ...Object.fromEntries(['cin-a-ecole', 'cin-a-pluie', 'cin-a-registre', 'cin-a-ferme', 'cin-a-kessler', 'cin-a-ivarsson', 'cin-a-anneau', 'cin-a-sas'].map(id => [id, 12])) });
  assert.equal(cinematicDurationV188('cin-50'), 35, 'CIN-50 keeps its length');
  for (const id of ADDED_CINEMATIC_IDS_V188) {
    const cinematic = CINEMATICS_V188[id]; assert.ok(cinematic.title.fr && cinematic.title.en, id);
    for (const entry of cinematic.shots) {
      if (entry.caption) assert.ok(entry.caption.fr && entry.caption.en, `${id} caption`);
      // A crew speaker has its reviewed portrait; a colonist speaks without crew id and gets the colony portrait;
      // Grue gets her own radio portrait with the original drawn bust as fallback.
      if (entry.line) { assert.ok(entry.line.text.fr && entry.line.text.en && entry.line.speaker, `${id} line`);
        if (entry.line.crewId) assert.ok(getNpcDialoguePortraitV168(entry.line.crewId), entry.line.crewId);
        else assert.equal(cinematicSpeakerPortraitKindV188(entry.line), entry.line.speaker === 'GRUE · RADIO' ? 'grue-radio-portrait' : 'colony-portrait', entry.line.speaker); }
      if (entry.kind === 'added-shot') assert.ok(ADDED_CINEMATIC_SLOTS_V188[entry.scene], `${id} ${entry.scene} has a named slot`);
    }
  }
  const rook = CINEMATICS_V188['cin-10-arriere'].shots[2].line;
  assert.match(rook.text.fr, /^Quatre accès\. Aucun ne répond à distance\./); assert.match(rook.text.en, /^Four accesses\. None answering remotely\./);
  for (const id of ['cin-10-arriere', 'cin-21', 'cin-50', 'cin-59', 'cin-73', 'cin-a-ecole', 'cin-a-pluie', 'cin-a-registre', 'cin-a-ferme', 'cin-a-kessler', 'cin-a-ivarsson', 'cin-a-anneau', 'cin-a-sas']) assert.ok(ADDED_CINEMATIC_FIDELITY_V188[id], `${id} cites its sources`);
  assert.ok(!/1:1/.test(JSON.stringify(ADDED_CINEMATIC_FIDELITY_V188)));
});

test('triggers: mission start, annex intros, ridge, grille, Act IV full replay and the aft quay; each fires once', () => {
  assert.equal(addedMissionStartCinematicV188('story-quai-nord'), 'cin-21');
  assert.equal(addedMissionStartCinematicV188('story-moyeu'), 'cin-73');
  assert.equal(addedMissionStartCinematicV188('story-quai-nord', { resumed: true }), null, 'never on a mid-mission resume');
  assert.equal(addedMissionStartCinematicV188('colony-a-ecole'), 'cin-a-ecole', 'CIN-A (2026-12-05): the annexes open on their intro');
  assert.equal(addedMissionStartCinematicV188('station-a-sas', { resumed: true }), null);
  assert.equal(addedMissionStartCinematicV188('colony-a-quai'), null, 'only the eight added annexes');
  const ridge = { type: 'added-mission-step-v188', mission: 'story-recuperation', step: 'ridge' };
  const grille = { type: 'added-mission-step-v188', mission: 'story-route-depot', step: 'grille' };
  const act4 = { type: 'special-operation-started', campaignId: 'special-black-cocoon' };
  assert.equal(addedEventCinematicV188(ridge), 'cin-59'); assert.equal(addedEventCinematicV188(grille), 'cin-50');
  assert.equal(addedEventCinematicV188({ ...ridge, step: 'count' }), null);
  assert.equal(addedEventCinematicV188(act4), null, 'Act IV plays the full CIN-50 itself the first time');
  assert.equal(addedEventCinematicV188(act4, { seen: ['cin-50'] }), null, 'no reprise any more');
  assert.deepEqual(act4Cin50PlanV188({ seen: [] }), { id: 'cin-50', replay: false, marker: null });
  assert.deepEqual(act4Cin50PlanV188({ seen: ['cin-50'] }), { id: 'cin-50', replay: true, marker: 'cin-50-acte4' });
  assert.equal(act4Cin50PlanV188({ seen: ['cin-50', 'cin-50-acte4'] }), null, 'replayed once');
  assert.equal(act4Cin50PlanV188({ seen: ['cin-50', 'cin-50-court'] }), null, 'a save that saw the old reprise had its replay');
  assert.equal(addedQz17ApproachCinematicV188('sas-arriere'), 'cin-10-arriere'); assert.equal(addedQz17ApproachCinematicV188(null), 'cin-10');
  // Once: after the seen flag is saved, no trigger returns the cinematic again.
  const save = createDefaultSave();
  for (const [id, fire] of [['cin-21', () => addedMissionStartCinematicV188('story-quai-nord', { seen: save.storyCampaignV188.cinematicsSeen })],
    ['cin-73', () => addedMissionStartCinematicV188('story-moyeu', { seen: save.storyCampaignV188.cinematicsSeen })],
    ['cin-59', () => addedEventCinematicV188(ridge, { seen: save.storyCampaignV188.cinematicsSeen })],
    ['cin-50', () => addedEventCinematicV188(grille, { seen: save.storyCampaignV188.cinematicsSeen })],
    ['cin-50-acte4', () => act4Cin50PlanV188({ seen: save.storyCampaignV188.cinematicsSeen })?.marker || null],
    ['cin-a-pluie', () => addedMissionStartCinematicV188('colony-a-pluie', { seen: save.storyCampaignV188.cinematicsSeen })]]) {
    assert.equal(fire(), id, `${id} fires`); assert.equal(markStoryCinematicSeenV188(save, id), true); assert.equal(fire(), null, `${id} fires once`);
  }
  for (const [id, trigger] of Object.entries(ADDED_CINEMATIC_TRIGGERS_V188)) assert.ok(CINEMATICS_V188[trigger.plays || id], id);
  const app = read('src/app.js');
  assert.match(app, /addedMissionStartCinematicV188\(campaign\.id, \{ seen: saveSystem\.data\.storyCampaignV188\?\.cinematicsSeen, resumed: resumedMissionV88 \}\)/);
  assert.match(app, /const addedCinematicV188 = addedEventCinematicV188\(event, \{ seen: saveSystem\.data\.storyCampaignV188\?\.cinematicsSeen \}\);\n  if \(addedCinematicV188\) void playStoryCinematicV188\(addedCinematicV188\);/);
  assert.match(app, /engine\.landingSiteV188\?\.siteId === 'sas-arriere'\) void playStoryCinematicV188\(addedQz17ApproachCinematicV188\('sas-arriere'\)\);\n  else if/);
  assert.match(app, /onCue: cue => audio\.cue\(cue\)/);
});

test('skip with Escape, next shot with Space, seen flag saved additively', async () => {
  let now = 0; const listeners = new Map(), appended = [], frames = [];
  const element = () => ({ append(...children) { this.children = children; }, setAttribute() {}, remove() { this.removed = true; }, getContext: () => recorder().ctx, set onclick(fn) { this._click = fn; } });
  const document = { body: { append: node => appended.push(node) }, createElement: element,
    addEventListener: (type, fn) => listeners.set(type, fn), removeEventListener: type => listeners.delete(type) };
  const player = new CinematicPlayerV188({ document, now: () => now, requestFrame: fn => frames.push(fn), ImageCtor: class { set src(v) { this._src = v; } } });
  const key = code => listeners.get('keydown')({ code, preventDefault() {}, stopImmediatePropagation() {} });
  for (const id of ADDED_CINEMATIC_IDS_V188) {
    const cues = [], skipped = player.play(id, { onCue: cue => cues.push(cue) }); key('Escape');
    assert.equal(await skipped, 'skipped', id); assert.ok(appended.at(-1).removed); assert.equal(listeners.size, 0);
    assert.deepEqual(cues, addedCinematicCuesDueV188(id, -1, 0), `${id} cue at 0 only`);
  }
  now = 0; const done = player.play('cin-73'); key('Space'); now = 1; frames.at(-1)(); key('Space'); now = 2; frames.at(-1)();
  assert.equal(await done, 'complete', 'Space walks through both shots');
  const save = createDefaultSave(); assert.equal(markStoryCinematicSeenV188(save, 'cin-10-arriere'), true);
  const migrated = migrateSave(JSON.parse(JSON.stringify(save)));
  assert.ok(migrated.storyCampaignV188.cinematicsSeen.includes('cin-10-arriere'));
  assert.deepEqual(normalizeStoryCampaignV188({ cinematicsSeen: ['cin-50-court'] }).cinematicsSeen, ['cin-50-court']);
});

test('every shot draws in FR and EN, reduced motion freezes the added scenes, the helmet feed degrades', () => {
  for (const id of [...ADDED_CINEMATIC_IDS_V188, 'cin-50']) {
    let start = 0;
    for (const entry of CINEMATICS_V188[id].shots) {
      for (const language of ['fr', 'en']) {
        const { ctx, text } = recorder();
        assert.ok(drawCinematicFrameV188(ctx, id, start + entry.seconds * .9, { language }), `${id} draws`);
        if (entry.caption) assert.ok(text.includes(entry.caption[language]), `${id} ${language} caption`);
        if (entry.line) assert.ok(text.some(row => entry.line.text[language].startsWith(row.slice(0, 20))), `${id} ${language} subtitle`);
      }
      if (entry.kind === 'added-shot') {
        const a = recorder(), b = recorder();
        drawCinematicFrameV188(a.ctx, id, start + entry.seconds * .3, { reducedMotion: true });
        drawCinematicFrameV188(b.ctx, id, start + entry.seconds * .6, { reducedMotion: true });
        assert.deepEqual(a.calls, b.calls, `${id} ${entry.scene} is still with reduced motion`);
      }
      start += entry.seconds;
    }
  }
  const light = recorder(), heavy = recorder();
  drawHelmetDegradeV188(light.ctx, { strength: .1, local: 3 }); drawHelmetDegradeV188(heavy.ctx, { strength: 1, local: 3 });
  assert.ok(heavy.calls.length > light.calls.length * 2, 'more tears and blocks as the signal fails');
  const late = recorder(); drawCinematicFrameV188(late.ctx, 'cin-50', 21, {});
  assert.ok(late.text.some(row => /TRAMES PERDUES/.test(row)), 'CIN-50 shows the lost frames before the cut');
});

test('audio cues come from the existing set; sources stay scoped', () => {
  const known = new Set(AUDIO_CUES_V188.map(cue => cue.id));
  for (const [id, cues] of Object.entries(ADDED_CINEMATIC_CUES_V188)) {
    for (const [at, cue] of cues) { assert.ok(known.has(cue), `${id} ${cue}`); assert.ok(at >= 0 && at < cinematicDurationV188(id), `${id} ${at}`); }
  }
  assert.deepEqual(addedCinematicCuesDueV188('cin-73', 2, 2.6), ['door-close']);
  assert.deepEqual(addedCinematicCuesDueV188('cin-73', 0, 12), [], 'cues skipped past by Space are dropped');
  const plates = (...names) => names.map(name => '/assets/story/mission-pass10/' + name + '.png');
  assert.deepEqual(addedCinematicSourcesV188('cin-10-arriere'),
    ['/assets/openai/mission/insertion/tantalus-dropship-approach-v62.png', ...plates('aft-quay', 'access-frame', 'shuttle')]);
  assert.deepEqual(addedCinematicSourcesV188('cin-21'), plates('north-quay', 'stretcher', 'shuttle'));
  assert.deepEqual(addedCinematicSourcesV188('cin-59'), plates('basin', 'transport', 'unloading'));
  assert.deepEqual(addedCinematicSourcesV188('cin-73'), plates('spokes'));
  assert.equal(addedCinematicSourcesV188('cin-02'), null);
});

test('dev launcher: one replay entry and one trigger entry per added cinematic; shell admission', () => {
  const catalog = buildDevCatalogV188(), ids = new Set(catalog.map(entry => entry.id));
  for (const id of ADDED_CINEMATIC_IDS_V188) assert.ok(ids.has(`cinematic-${id}`), id);
  for (const id of ['cin-21', 'cin-73', 'cin-59', 'cin-50', 'cin-50-acte4', 'cin-10-arriere', 'cin-a-ecole', 'cin-a-pluie', 'cin-a-registre', 'cin-a-ferme', 'cin-a-kessler', 'cin-a-ivarsson', 'cin-a-anneau', 'cin-a-sas']) {
    const entry = catalog.find(item => item.id === `cinematic-trigger-${id}`); assert.ok(entry, id);
    const session = buildDevSessionV188(entry); const save = JSON.parse(Object.values(session.storage)[0]);
    const seen = save.storyCampaignV188.cinematicsSeen;
    assert.equal(seen.includes(id), false, `${id} not seen yet`);
    if (id === 'cin-50-acte4') { assert.ok(seen.includes('cin-50')); assert.ok(session.injections.includes('cinematics-seen')); }
    if (id.startsWith('cin-a-')) { const campaignId = Object.keys(ADDED_ANNEX_INTRO_CINEMATICS_V188).find(key => ADDED_ANNEX_INTRO_CINEMATICS_V188[key] === id);
      assert.equal(entry.sceneId, `mission:${campaignId}#${id}`, `${id} launches its own mission`); }
  }
  assert.match(read('sw.js'), /'\/src\/added-cinematics-v188\.js',/);
  assert.equal(read('devtools/index.html').length > 0, true);
});

const annexShots = {
  'cin-a-ecole': 'classroom', 'cin-a-pluie': 'cisterns', 'cin-a-registre': 'harbour-office',
  'cin-a-ferme': 'greenhouses', 'cin-a-kessler': 'echo8-hold', 'cin-a-ivarsson': 'sealed-office',
  'cin-a-anneau': 'ring-market', 'cin-a-sas': 'airlock-7'
};
const loaded = art => ({ complete: true, src: art.path, naturalWidth: art.width, naturalHeight: art.height });
const scenes = Object.fromEntries(Object.values(ANNEX_ART_PASS9).map(art => [art.path, loaded(art)]));

test('CIN-A and P0-8: exact ten PNG paths, unique originals, source-only notes and no unreviewed siblings', async () => {
  const project = fileURLToPath(new URL('../', import.meta.url));
  assert.deepEqual(await verifyPublicAnnexArtPass9(project, { strict: true }),
    { newOriginalPngs: 10, scenes: 8, portraits: 1, saveTerminals: 1, approved1to1: 0 });
  assert.equal(new Set(PUBLIC_ANNEX_ART_PASS9).size, 10);
  for (const path of PUBLIC_ANNEX_ART_PASS9) {
    assert.equal(publicAnnexArtPathAdmissionPass9(path, { built: true }), true);
    assert.equal(publicAnnexArtPathAdmissionPass9(path, { directory: true }), false);
  }
  for (const path of ['scripts/public-annex-art-pass9.mjs', 'docs/development/ANNEX_ART_PASS9_20261212.json']) {
    assert.equal(publicAnnexArtPathAdmissionPass9(path), true);
    assert.equal(publicAnnexArtPathAdmissionPass9(path, { built: true }), false);
  }
  assert.equal(publicAnnexArtPathAdmissionPass9('assets/story/annex-pass9', { directory: true }), true);
  for (const path of ['new.png', 'Grue.png', 'grue.png?v=1', '../grue.png', 'bad/grue.png'])
    assert.equal(publicAnnexArtPathAdmissionPass9('assets/story/annex-pass9/' + path), false);
});

test('CIN-A: preload the current location and its speaker only, reuse pending images and retry failures on replay', () => {
  for (const [id, name] of Object.entries(annexShots)) {
    const expected = ['/assets/story/annex-pass9/' + name + '.png'];
    if (name === 'ring-market') expected.push('/assets/story/annex-pass9/grue.png');
    assert.deepEqual(addedCinematicSourcesV188(id), expected);
    const requests = [];
    const player = new CinematicPlayerV188({ ImageCtor: class { set src(path) { requests.push(path); } } });
    player.preload(id); player.preload(id);
    assert.deepEqual(requests.filter(path => path.includes('/annex-pass9/')), expected);
    const failed = expected.at(-1), pending = player.images[expected[0]];
    Object.assign(player.images[failed], { complete: true, naturalWidth: 0 });
    player.preload(id);
    assert.deepEqual(requests.filter(path => path.includes('/annex-pass9/')), [...expected, failed]);
    if (expected.length > 1) assert.equal(player.images[expected[0]], pending);
    Object.assign(player.images[failed], { complete: true, naturalWidth: scenes[failed].naturalWidth });
    player.preload(id); assert.equal(requests.filter(path => path === failed).length, 2);
  }
});

test('CIN-A: 16 illustrated shots, bilingual radio, independent portrait, frozen motion and exact fallbacks', () => {
  for (const [id, name] of Object.entries(annexShots)) {
    const art = ANNEX_ART_PASS9['annex-' + name];
    for (const language of ['fr', 'en']) for (const time of [3.5, 11]) {
      const { ctx, text } = recorder(), draws = [];
      ctx.drawImage = (...args) => draws.push(args);
      drawCinematicFrameV188(ctx, id, time, { images: scenes, language });
      assert.deepEqual(draws[0], [scenes[art.path], 0, 0, art.width, art.height], id);
      const grue = draws.filter(([image]) => image.src === ANNEX_ART_PASS9.grue.path);
      assert.equal(grue.length, Number(name === 'ring-market' && time > 7));
      if (grue.length) assert.deepEqual(grue[0].slice(1), [0, 0, 1254, 1254, 74, 540, 80, 80]);
      if (name === 'sealed-office') assert.ok(text.includes(language === 'fr' ? 'JOURNAL : FIN' : 'LOG ENDS'));
      if (name === 'airlock-7') assert.equal(draws.length, time > 7 ? 1 : 3, 'two sliding leaves during the cycle only');
      if (time > 7) assert.ok(text.some(row => row.startsWith(CINEMATICS_V188[id].shots[1].line.text[language].slice(0, 20))));
      else assert.ok(text.includes(CINEMATICS_V188[id].shots[0].caption[language]));
    }
    const first = recorder(), last = recorder();
    drawCinematicFrameV188(first.ctx, id, 2, { images: scenes, reducedMotion: true });
    drawCinematicFrameV188(last.ctx, id, 4, { images: scenes, reducedMotion: true });
    assert.deepEqual(first.calls, last.calls, id);
    const fallback = recorder();
    drawCinematicFrameV188(fallback.ctx, id, 3.5);
    for (const patch of [{ complete: false }, { naturalHeight: 1 }, { naturalWidth: 0 },
      { src: art.path + '?v=1' }, { currentSrc: 'https://other.invalid' + art.path }, { src: ANNEX_ART_PASS9.grue.path }]) {
      const actual = recorder();
      drawCinematicFrameV188(actual.ctx, id, 3.5, { images: { [art.path]: { ...loaded(art), ...patch } } });
      assert.deepEqual(actual.calls, fallback.calls, id);
    }
  }
  assert.equal(drawAddedCinematicBackgroundV188(recorder().ctx, scenes, 'cin-a-sas', 'annex-cisterns'), false);
});
