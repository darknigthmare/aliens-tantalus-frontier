// V188 — the CASSIUS terminal (bible §7.4, §29.4): three moods after S2, truthful sectors and archives, nothing written.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createDefaultSave } from '../src/save.js';
import { ASPHODELE_ROOMS_V188, doorLockV188 } from '../src/asphodele-hub-v188.js';
import { CASSIUS_PAGES_V188, cassiusTerminalV188 } from '../src/cassius-terminal-v188.js';

const saveWith = (cassius, ids = []) => { const save = createDefaultSave(); save.galaxy.completedCampaignIds.push('station-s1', 'station-s2', ...ids); save.stationV188 = { ...save.stationV188, cassius }; return save; };
const text = view => view.lines.map(line => line.text || `${line.label} ${line.value}`).join(' ');

test('the owner decision after S2 sets what the terminal answers', () => {
  const full = saveWith('rewrite', ['station-s3', 'station-s4']);
  assert.deepEqual(cassiusTerminalV188(full).tabs.map(tab => tab.id), [...CASSIUS_PAGES_V188, 'close']);
  assert.match(text(cassiusTerminalV188(full)), /LES VIVANTS D’ABORD/); assert.match(text(cassiusTerminalV188(full, 'voice')), /KESSLER/);
  assert.match(text(cassiusTerminalV188(saveWith('restrain'), 'voice')), /CODE 403/);
  const dark = cassiusTerminalV188(saveWith('erase'), 'voice');
  assert.equal(dark.page, 'status', 'an erased core cannot speak'); assert.deepEqual(dark.tabs.map(tab => tab.id), ['status', 'sectors', 'close']);
});

test('sectors follow the real doors and the archives follow what was recovered', () => {
  const save = saveWith('rewrite', ['station-s3', 'station-s4']), view = cassiusTerminalV188(save, 'sectors');
  assert.equal(view.sectors.length, Object.keys(ASPHODELE_ROOMS_V188).length);
  for (const sector of view.sectors) assert.equal(sector.open, !doorLockV188(save, sector.id, null), sector.id);
  assert.equal(view.sectors.find(sector => sector.id === 'asph-lab').open, true); assert.equal(view.sectors.find(sector => sector.id === 'asph-relay').open, false);
  assert.match(text(cassiusTerminalV188(save, 'archives')), /SEGMENT MANQUANT/);
  assert.match(text(cassiusTerminalV188(saveWith('rewrite', ['station-a-cassius']), 'archives')), /LECTURE EN BOUCLE/);
});

test('both languages answer on every page and the save is untouched', () => {
  for (const mode of ['rewrite', 'restrain', 'erase']) for (const page of CASSIUS_PAGES_V188) {
    const save = saveWith(mode, ['station-s3', 'station-s4']), before = JSON.stringify(save), fr = cassiusTerminalV188(save, page, 'fr'), en = cassiusTerminalV188(save, page, 'en');
    assert.equal(JSON.stringify(save), before); assert.equal(fr.lines.length, en.lines.length); assert.ok(fr.lines.length + fr.sectors.length > 0);
    assert.doesNotMatch(text(en), /[éèêàç]|SÉCURITÉ|RELAIS/i, `${mode}/${page}`);
  }
});

test('the control deck opens the terminal and the module ships', () => {
  const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  assert.match(read('src/app.js'), /openCassiusTerminalV188\(\{ save: saveSystem\.data/); assert.match(read('sw.js'), /'\/src\/cassius-terminal-v188\.js'/);
});
