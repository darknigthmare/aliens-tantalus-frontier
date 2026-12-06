// V188 — the cinematics of the added missions (CIN-21, CIN-59, CIN-73, CIN-50 degradation and reprise) and the
// aft-quay variant of CIN-10 (src/added-cinematics-v188.js): registration, FR/EN text, triggers fired once,
// skip, seen flag (additive), reduced motion, audio cues, dev launcher entries, shell admission.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CINEMATICS_V188, CINEMATIC_IDS_V188, cinematicDurationV188, drawCinematicFrameV188, CinematicPlayerV188, cinematicSpeakerPortraitKindV188 } from '../src/story-cinematics-v188.js';
import { ADDED_CINEMATICS_V188, ADDED_CINEMATIC_IDS_V188, ADDED_CINEMATIC_SLOTS_V188, ADDED_CINEMATIC_TRIGGERS_V188, ADDED_CINEMATIC_FIDELITY_V188,
  ADDED_CINEMATIC_CUES_V188, addedCinematicCuesDueV188, addedMissionStartCinematicV188, addedEventCinematicV188, addedQz17ApproachCinematicV188,
  addedCinematicSourcesV188, drawHelmetDegradeV188, act4Cin50PlanV188, ADDED_ANNEX_INTRO_CINEMATICS_V188 } from '../src/added-cinematics-v188.js';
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
      // Grue has no portrait yet (initials, listed as a placeholder in the bible).
      if (entry.line) { assert.ok(entry.line.text.fr && entry.line.text.en && entry.line.speaker, `${id} line`);
        if (entry.line.crewId) assert.ok(getNpcDialoguePortraitV168(entry.line.crewId), entry.line.crewId);
        else assert.ok(cinematicSpeakerPortraitKindV188(entry.line) === 'colony-portrait' || entry.line.speaker === 'GRUE · RADIO', entry.line.speaker); }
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
  assert.deepEqual(addedCinematicSourcesV188('cin-10-arriere'), ['/assets/openai/mission/insertion/tantalus-dropship-approach-v62.png']);
  assert.deepEqual(addedCinematicSourcesV188('cin-21'), []); assert.equal(addedCinematicSourcesV188('cin-02'), null);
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
