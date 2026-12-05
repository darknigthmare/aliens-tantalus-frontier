// Coherence review of 2026-12-05, segment PROLOGUE-ACTE2 (docs/development/REVUE_COHERENCE_PROLOGUE-ACTE2_20261205.md).
// Regression checks for the defects found while replaying the prologue from a fresh profile.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SaveSystem, NEW_TIMELINE_WEAPON_ORDER_V188 } from '../src/save.js';
import { validatePlayerIdentityV84 } from '../src/player-onboarding-v84.js';
import { normalizeMissionInsertionMediaV62 } from '../src/mission-insertion-ui-v62.js';
import { CINEMATICS_V188 } from '../src/story-cinematics-v188.js';
import { STRINGS_V185 } from '../src/i18n-v185.js';
import { EN_CATALOG_V185 } from '../src/i18n-en-catalog-v185.js';
import { devNewTimelineSaveV188 } from '../devtools/dev-fixtures-v188.js';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const memoryStorage = () => { const values = new Map(); return { getItem: k => values.get(k) ?? null, setItem: (k, v) => values.set(k, v), removeItem: k => values.delete(k) }; };

test('a new Echo-9 leaves cryosleep with the M41A equipped (last of the loadout), the M4A3 as sidearm', () => {
  const system = new SaveSystem(memoryStorage());
  system.newPlayerTimelineV84(validatePlayerIdentityV84({ name: 'Lena Moreau', callsign: 'ECHO-9' }).identity, 1);
  assert.deepEqual(system.data.player.weaponIds, ['weapon-003-m4a3-service-pistol', 'weapon-001-m41a-pulse-rifle']);
  assert.equal(system.data.player.weaponIds.at(-1), 'weapon-001-m41a-pulse-rifle');
  assert.deepEqual([...NEW_TIMELINE_WEAPON_ORDER_V188], system.data.player.weaponIds);
  // The convention the mission start, the brief and the hub sight read: the last weapon is the equipped one.
  assert.match(read('src/save.js'), /weapon: userEquipmentV95\.weapon \|\| weapons\.at\(-1\) \|\| null/);
  // The dev launcher builds the same new timeline.
  assert.equal(devNewTimelineSaveV188().player.weaponIds.at(-1), 'weapon-001-m41a-pulse-rifle');
});

test('an insertion bitmap never shows its production provenance as a caption', () => {
  const media = normalizeMissionInsertionMediaV62({ id: 'briefing', path: '/assets/x.png', alt: 'Salle de briefing', provenance: 'OpenAI project bitmap' });
  assert.equal(media.credit, null);
  assert.equal(media.provenance, 'OpenAI project bitmap');
  const credited = normalizeMissionInsertionMediaV62({ id: 'b', path: '/assets/x.png', credit: 'Relais QZ-18 · quai ouest' });
  assert.equal(credited.credit, 'Relais QZ-18 · quai ouest');
});

test('P-2: Vega shortens the drill without contradicting the next objectives (targets, then the reactor relay)', () => {
  const line = CINEMATICS_V188['cin-p2'].shots.find(shot => shot.line)?.line;
  const fr = line.text?.fr ?? line.fr ?? JSON.stringify(line), en = line.text?.en ?? line.en ?? JSON.stringify(line);
  assert.doesNotMatch(String(fr), /salle de briefing|rendez l’arme/);
  assert.match(String(fr), /relais du réacteur/);
  assert.match(String(en), /reactor relay/);
});

test('P-2/P-3: one beacon story — no approach beacon, the automatic beacon says nobody is left', () => {
  const orlov = JSON.stringify(CINEMATICS_V188['cin-03']);
  assert.match(orlov, /balise d’approche/); assert.match(orlov, /approach beacon/);
  assert.doesNotMatch(STRINGS_V185.fr['dlg.v88.signal.1'], /fonctionnement normal/);
  assert.match(STRINGS_V185.fr['dlg.v88.signal.1'], /balise automatique/);
  assert.ok(read('src/player-opening-v88.js').includes(STRINGS_V185.fr['dlg.v88.signal.1']), 'module and i18n key say the same thing');
  assert.equal(EN_CATALOG_V185[STRINGS_V185.fr['dlg.v88.signal.1']], STRINGS_V185.en['dlg.v88.signal.1']);
});

test('the personnel file speaks in the universe: no production notes on the creation screen', () => {
  const creator = read('src/player-creator-ui-v84.js');
  for (const text of [creator, STRINGS_V185.fr['creator.note'], STRINGS_V185.fr['creator.figure'], STRINGS_V185.en['creator.note'], STRINGS_V185.en['creator.figure']]) {
    assert.doesNotMatch(text, /pas encore|variantes corporelles|existante|not offer|existing/);
  }
  for (const key of ['creator.note', 'creator.figure', 'creator.figureAlt']) assert.equal(EN_CATALOG_V185[STRINGS_V185.fr[key]], STRINGS_V185.en[key], key);
});

test('the title menu reads River of Pain in English', () => {
  assert.match(read('index.html'), /id="title-river-of-pain"[^>]*>FLEUVE DE LA DOULEUR</);
  assert.equal(EN_CATALOG_V185['FLEUVE DE LA DOULEUR'], 'RIVER OF PAIN');
});
