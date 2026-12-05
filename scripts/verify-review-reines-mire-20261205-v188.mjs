// V188 — coherence review of 2026-12-05, segment REINES-MIRE-ANNEXES
// (docs/development/REVUE_COHERENCE_REINES-MIRE-ANNEXES_20261205.md). Regression tests for the fixes made:
//   1. dev fixtures: the C4 decision is applied with a real option (the default was « quarantine », not an option,
//      so every launcher entry from the « colony » milestone on opened on the port-cult decision instead of its scene);
//   2. « La Saison des Reines »: French elision of the orbit line (« en orbite d’Echo Basin »);
//   3. galaxy world sheet: biome tags go through the player-facing label helper (no raw « oceanic », « mines »);
//   4. voyage: French decimals and non-breaking spaces in the watch report, the orbit view and the route line;
//      the navigator does not comment the selected world under a charging jump;
//   5. « Le quai nord »: the outcome line has a singular and a « nobody came back » wording.
// Fixtures (declared): launcher saves built by devtools/dev-fixtures-v188.js (createDefaultSave + game rules +
// migrateSave), and a default save with `storyCampaignV188.quaiNordV188` written as the debrief would.
// Injections: none beyond those fixtures.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildDevCatalogV188 } from '../devtools/dev-catalog-v188.js';
import { buildDevSaveV188 } from '../devtools/dev-fixtures-v188.js';
import { colonyC4DecisionPendingV188, COLONY_C4_CHOICES_V188 } from '../src/colony-missions-v188.js';
import { queensSnapshotV188 } from '../src/side-campaign-queens-v188.js';
import { createDefaultSave } from '../src/save.js';
import { normalizeStoryCampaignV188 } from '../src/story-campaign-v188.js';
import { addedOutcomeLinesV188 } from '../src/added-mission-outcomes-v188.js';
import { watchReportV188 } from '../src/voyage-v188.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const catalog = buildDevCatalogV188();
const entries = Array.isArray(catalog) ? catalog : catalog.entries;
const entry = id => entries.find(item => item.id === id);

test('dev fixtures: the default C4 decision is a real option, so late entries do not open on the cult decision', () => {
  const source = read('devtools/dev-fixtures-v188.js');
  const fallback = /chooseColonyC4V188\(save, choices\.c4 \|\| '([a-z]+)'\)/.exec(source)?.[1];
  assert.ok(COLONY_C4_CHOICES_V188.includes(fallback), `fixture default « ${fallback} » is one of ${COLONY_C4_CHOICES_V188.join(', ')}`);
  for (const id of ['queens-call', 'queens-arrival', 'queens-arc2-arrival']) {
    const { save } = buildDevSaveV188(entry(id).launch, { language: 'fr' });
    assert.equal(colonyC4DecisionPendingV188(save), false, `${id}: no pending port-cult decision over the target scene`);
  }
  // The entry that is meant to open on the decision still does.
  const { save } = buildDevSaveV188(entry('colony-c4-decision').launch, { language: 'fr' });
  assert.equal(colonyC4DecisionPendingV188(save), true);
});

test('Season of Queens: the French orbit line elides « de » before a vowel', () => {
  const { save } = buildDevSaveV188(entry('queens-arc2-arrival').launch, { language: 'fr' });
  const arc2 = queensSnapshotV188(save, 'fr').arcs.find(arc => arc.arc === 2);
  assert.equal(arc2.orbit, 'Le Tantalus est en orbite d’Echo Basin.');
  assert.equal(queensSnapshotV188(save, 'en').arcs.find(arc => arc.arc === 2).orbit, 'The Tantalus is in orbit of Echo Basin.');
  const { save: nacre } = buildDevSaveV188(entry('queens-arrival').launch, { language: 'fr' });
  assert.equal(queensSnapshotV188(nacre, 'fr').arcs.find(arc => arc.arc === 1).orbit, 'Le Tantalus est en orbite de Nacre-7.');
});

test('galaxy world sheet: biome tags use the player-facing labels', () => {
  const app = read('src/app.js');
  assert.match(app, /world\.biomes\.map\(\(biome\) => `<span>\$\{escapeHtml\(biomeLabelV188\(biome\)\)\}<\/span>`\)/);
  assert.doesNotMatch(app, /world\.biomes\.map\(\(biome\) => `<span>\$\{escapeHtml\(biome\)\}<\/span>`\)/);
});

test('voyage: French decimals and non-breaking percent signs; no navigator comment under a charging jump', () => {
  const save = createDefaultSave();
  save.voyageV188 = { schema: 188, lastArrival: { originId: 'world-05-lethe', destinationId: 'world-31-nacre-7', ly: 7.6, days: 11, departDay: 1, arriveDay: 12,
    fuel: 4, supplies: 2, rationed: false, wakeId: null, choiceId: null, messages: 0, alerts: 0, unlocks: 0,
    changes: [{ worldId: 'world-31-nacre-7', infestation: [40, 44], stability: [60, 58] }] } };
  const report = watchReportV188(save, 'fr', id => ({ 'world-05-lethe': 'Cocyte', 'world-31-nacre-7': 'Nacre-7' })[id] || id);
  assert.ok(report, "the constructed arrival yields a watch report");
  assert.match(report.lines[0], /7,6 années-lumière/);
  assert.doesNotMatch(report.lines.join('\n'), /\d unités de|\d mondes suivis/);
  assert.match(report.changes[0], /44 %/);
  assert.match(watchReportV188(save, 'en', id => id).lines[0], /7\.6 light-years/);
  const ui = read('src/voyage-ui-v188.js');
  assert.match(ui, /quarantaine \$\{Math\.round\(state\.quarantine \?\? 0\)\}\\u00a0%/);
  assert.match(ui, /Trajet : \$\{String\(arrival\.ly\)\.replace\('\.', ','\)\} années-lumière/);
  assert.match(ui, /const comment = legacyHtml \? null : navigatorCommentV188/);
});

test('« Le quai nord »: none, one and several survivors have their own wording', () => {
  const at = survivors => { const save = createDefaultSave(); save.storyCampaignV188 = normalizeStoryCampaignV188(save.storyCampaignV188);
    save.storyCampaignV188.quaiNordV188 = { survivors }; return addedOutcomeLinesV188(save, 'fr').find(line => line.id === 'story-quai-nord')?.text; };
  assert.match(at(0), /personne n’est revenu/);
  assert.doesNotMatch(at(0), /0 survivant/);
  assert.match(at(1), /un survivant installé, présent/);
  assert.match(at(3), /3 survivants installés, présents/);
  assert.doesNotMatch(at(3), /\(s\)/);
});
