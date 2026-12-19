import test from 'node:test';
import assert from 'node:assert/strict';
import { EARTH_DATA as data } from '../src/alien-earth-data.js';
import { EarthEngine, sanitizeSave } from '../src/alien-earth-core.js';
import { EXPEDITION_VOICE_TEXTS_V188 as specs } from '../src/dlc-voice-texts-v188.js';
import { EARTH_ENGLISH_V12 as strings, translateEarthLineV12 as tr, earthLanguageV12, installEarthVoiceV12, earthFieldReportV12 } from '../src/alien-earth-english-v12.js';

function covered(label) {
  assert.ok(label && Object.hasOwn(strings, label), label);
  assert.ok(tr(label).trim());
  assert.equal(tr(label), strings[label]);
}

test('English has every room, task, conversation, archive and transition', () => {
  assert.equal(data.rooms.length, 70);
  for (const r of data.rooms) {
    for (const value of [r.title,r.landmark,r.task.label,r.task.dialogue,r.archive.title,r.archive.text,r.geometryStatus]) covered(value);
    for (const p of [...r.interactables,...r.portals]) covered(p.label);
    for (const c of r.task.circuits || []) covered(c);
    assert.equal(tr('E · '+r.task.label), 'E · '+tr(r.task.label));
    assert.equal(tr('Facultatif · ✓ '+r.task.label), 'Optional · ✓ '+tr(r.task.label));
    assert.equal(tr(r.archive.id+' · '+r.archive.title),r.archive.id+' · '+tr(r.archive.title));
    for (const n of [27,32,34,Infinity]) assert.equal(tr(r.title.toUpperCase().slice(0,n).trim()),tr(r.title).toUpperCase().slice(0,n).trim());
    assert.equal(tr(r.title.slice(0,31)),tr(r.title).slice(0,31));
  }
  for (const c of data.chapters) for (const key of ['title','subtitle','context','ending','transfer']) covered(c[key]);
});

test('English covers the notebook, dossiers, cast, equipment and 331 codex rules', () => {
  assert.equal(data.rules.length,331);
  for (const r of data.rules) { covered(r.category); covered(r.text); }
  for (const d of data.investigations) for (const s of [d.title,d.question,d.conclusion,d.localEnding,d.networkEnding,...d.roles]) covered(s);
  for (const c of data.referenceCast) { covered(c.note); covered(c.status); }
  for (const c of data.creatures) for (const s of [c.name,c.canon,c.behavior,c.counter,c.status]) covered(s);
  for (const c of data.equipment) { covered(c.name); covered(c.description); }
  for (const s of data.sources) covered(s.scope ?? s.note);
});

test('Observer passes are idempotent and preserve technical codes, whitespace and approved terminology', () => {
  for (const [fr,en] of Object.entries(strings)) {
    assert.equal(tr(en), en, fr);
    assert.equal(tr('  '+fr+'\n'),'  '+en+'\n',fr);
  }
  for (const [fr,en] of Object.entries(specs['alien-earth'].en)) assert.equal(tr(fr),en);
  assert.equal(tr('C01 · RÉSEAU LOCAL'), 'C01 · LOCAL NETWORK');
  assert.equal(tr('3 sources retrouvées sur trois'), '3 of three sources recovered');
  assert.equal(tr('N0 · ICI'), 'N0 · HERE');
  assert.equal(tr('DT-01 / COLLECTEUR DES JARDINS'), 'DT-01 / '+tr('Collecteur des jardins').toUpperCase());
  assert.equal(tr('E · AR-01 · Un corps, un nom'), 'E · AR-01 · One Body, One Name');
  for (const key of ['AR-01','N2','C01-07','KeyE','EARTH_SAVE_CONFLICT',null,42,'🚪']) assert.equal(tr(key),key);
});

test('Language follows the host, respects a per-page override and tolerates blocked storage', () => {
  const localStorage = {getItem: key => key === 'atf-language-v185' ? 'en' : null};
  const win = {location:{search:''},localStorage};
  assert.equal(earthLanguageV12(win),'en');
  win.location.search = '?lang=fr&qa=1';
  assert.equal(earthLanguageV12(win),'fr');
  win.location.search = '?lang=xx';
  assert.equal(earthLanguageV12(win),'en');
  assert.equal(earthLanguageV12({location:{search:''},get localStorage(){throw new Error('denied');}}),'fr');
  const spec = specs['alien-earth'], before = {...spec};
  assert.equal(installEarthVoiceV12({},'en'),null);
  assert.deepEqual(spec,before);
  assert.throws(()=>installEarthVoiceV12({document:{querySelector(){},get documentElement(){throw Error('test');}}},'en'));
  assert.deepEqual(spec,before);
});

test('Only display fields in a field report are translated, saves and French report are unchanged', () => {
  const engine=new EarthEngine(), report=engine.fieldReport(), copy=structuredClone(report), bytes=JSON.stringify(engine.snapshot());
  assert.equal(earthFieldReportV12(report,'fr'),report);
  const en=earthFieldReportV12(report,'en');
  assert.equal(en.chapters[0].title,'A second birth');
  assert.equal(en.chapters[0].dossier.title,'A Name Is More Than a Badge');
  assert.deepEqual(en.totals,report.totals);
  assert.deepEqual(report,copy);
  assert.equal(JSON.stringify(engine.snapshot()),bytes);
  assert.equal(sanitizeSave(bytes).room,engine.room.id);
});
