// V188 — owner decision MC-1 of 2026-11-29: the 206 former original archives (`pair-NNN-mire`, class
// `annex-archive`) read proper annex names through a display-name layer (src/annex-mission-names-v188.js);
// ids, catalogue declarations (pinned by the Fiorina receipt) and saves are unchanged.
// Fixtures: the game catalogue (CAMPAIGNS, WORLDS). No injection.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CAMPAIGNS, WORLDS } from '../src/content.js';
import { classifyMissionV188 } from '../src/mission-classes-v188.js';
import { buildAnnexMissionNamesV188, bindAnnexMissionNamesV188, annexMissionNameV188, campaignDisplayNameV188, annexEraSuffixV188, isRenamedAnnexV188,
  ANNEX_TITLES_V188, annexPlaceNameV188, annexOnWorkWorldV188 } from '../src/annex-mission-names-v188.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
// Works, scene and character names that a generated title must never carry (bible §21.2 rules 1-2).
const FORBIDDEN = /Adaptation|Simulation originale|\bAliens?\b|Prometheus|Covenant|Romulus|Resurrection|Isolation|Fireteam|Dark Descent|Colonial Marines|Predator|Ripley|Bishop|Hicks|Hudson|Vasquez|Newt|Burke|Dallas|Lambert|Kane|Parker|Ash\b|Brett|Amanda|Weyland|Hadley|Engineer|Ingénieur|Space Jockey|Get away from her|Game over|Nostromo destruct|Bug hunt/i;

test('MC-1: 206 annexes renamed, unique, deterministic, FR and EN, ids and catalogue names untouched', () => {
  const renamed = CAMPAIGNS.filter(isRenamedAnnexV188);
  assert.equal(renamed.length, 206);
  assert.ok(renamed.every(campaign => classifyMissionV188(campaign, WORLDS).classId === 'annex-archive'));
  const names = buildAnnexMissionNamesV188(CAMPAIGNS, WORLDS);
  assert.deepEqual(Object.keys(names), renamed.map(campaign => campaign.id));
  assert.deepEqual(buildAnnexMissionNamesV188(CAMPAIGNS, WORLDS), names, 'same catalogue, same names');
  for (const language of ['fr', 'en']) {
    const all = Object.values(names).map(entry => entry[language]);
    assert.equal(new Set(all).size, 206, `${language}: unique`);
    for (const name of all) {
      assert.doesNotMatch(name, FORBIDDEN, name);
      assert.doesNotMatch(name, /\{|\}|undefined|null/, name);
      assert.ok(name.length <= 90, name);
    }
  }
  // The catalogue keeps its pinned names (the layer is read at display time only).
  assert.equal(CAMPAIGNS.find(entry => entry.id === 'pair-001-mire').name, 'Alien 1979 — Adaptation MIRE 001');
  // Echoes, story missions and the two faithful archives keep their names.
  for (const id of ['pair-001-frontier', 'special-nostromo-v131', 'special-alien3-fiorina-161', 'colony-c1']) assert.equal(names[id], undefined, id);
});

test('MC-1: the place is the host world, the era is measured from 2204, the type follows the objective', () => {
  const names = buildAnnexMissionNamesV188(CAMPAIGNS, WORLDS);
  for (const campaign of CAMPAIGNS.filter(isRenamedAnnexV188)) {
    // Owner decision RM-3 (2026-12-05): an annex hosted on a Nostromo world is set aboard a sister ship [PROPOSÉ].
    const world = WORLDS.find(entry => entry.id === campaign.worldId), place = annexPlaceNameV188(world);
    assert.ok(names[campaign.id].fr.startsWith(`${place} · `), campaign.id);
    // Owner decision Q-R2 (2026-12-05): the era suffix only where the host world is the work's own world.
    assert.ok(names[campaign.id].fr.endsWith(annexEraSuffixV188(campaign.source, 'fr', world)), campaign.id);
    if (!annexOnWorkWorldV188(campaign.source, world)) assert.doesNotMatch(names[campaign.id].fr, /, \d+ ans (après|avant)$/, campaign.id);
    assert.ok(Object.hasOwn(ANNEX_TITLES_V188, campaign.objective), campaign.objective);
  }
  assert.equal(annexEraSuffixV188('Alien 1979', 'fr'), ', 82 ans après');
  assert.equal(annexEraSuffixV188('Alien Resurrection', 'en'), ', before the incident', 'a prequel: no number (Q-R2)');
  assert.equal(annexEraSuffixV188('Dark Horse', 'fr'), '', 'an undated work gets no invented date (§21.2 rule 6)');
  // A sample reviewed by eye (2026-11-29), pinned so a change of the generator is deliberate.
  assert.deepEqual(names['pair-001-mire'], { fr: 'USCSS Halyard · Personne ne répond à l’anneau extérieur', en: 'USCSS Halyard · No Answer at the Outer Ring' }, 'RM-3 and Q-R2 (2026-12-05)');
  assert.deepEqual(names['pair-171-mire'], { fr: 'Fiorina 161 · Le confinement de la fonderie, 25 ans après', en: 'Fiorina 161 · Containment at the Foundry, 25 years on' });
  assert.deepEqual(names['pair-018-mire'], { fr: 'New Galveston · Les filtres de la fonderie', en: 'New Galveston · The Filters of the Foundry' });
});

test('MC-1: the layer is read wherever the player sees a mission name', () => {
  bindAnnexMissionNamesV188(CAMPAIGNS, WORLDS);
  const campaign = CAMPAIGNS.find(entry => entry.id === 'pair-002-mire');
  assert.match(annexMissionNameV188(campaign, 'fr'), /^Acheron \/ LV-426 · /);
  assert.equal(campaignDisplayNameV188(CAMPAIGNS.find(entry => entry.id === 'colony-c1')), CAMPAIGNS.find(entry => entry.id === 'colony-c1').name);
  const app = read('src/app.js');
  assert.match(app, /bindAnnexMissionNamesV188\(CAMPAIGNS, WORLDS\);/);
  assert.match(app, /function missionNameV188\(campaign\) \{\n  const annex = annexNameV188\(campaign\); if \(annex\) return annex;/);
  assert.match(app, /<h3>\$\{escapeHtml\(annexNameV188\(campaign\) \|\| campaign\.name\)\}<\/h3><p>\$\{escapeHtml\(annexSettingNoteV188\(campaign, WORLDS, document\.documentElement\.lang\) \|\| campaign\.summary\)\}/, 'campaign card');
  assert.match(app, /PLAN OPÉRATIONNEL · \$\{escapeHtml\(campaign\.mode\)\}<\/span><h3>\$\{escapeHtml\(annexNameV188\(campaign\) \|\| campaign\.name\)\}/, 'operation plan');
  assert.match(app, /byId\('mission-title'\)\.textContent = annexNameV188\(campaign\) \|\| campaign\.name;/, 'mission title');
  assert.match(app, /annexNameV188\(entry\?\.title\) \? escapeHtml\(annexNameV188\(entry\.title\)\) : escapeHtml\(strategyLogTextV188\(strategyLogTitleV188\(entry, CAMPAIGNS\)\)\)/, 'strategic log');
});
