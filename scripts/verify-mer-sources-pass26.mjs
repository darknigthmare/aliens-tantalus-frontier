// La Mer des Chagrins 0.10.22. Contrôles hors ligne, sans copie du livre.
// MER_HEYNE_PREVIEW=/chemin/extrait.epub node --test scripts/verify-mer-sources-pass26.mjs
// permet aussi de recompter les paragraphes dans la Leseprobe officielle (unzip).
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import vm from 'node:vm';

const read = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url)));
const docs = 'docs/mer-des-chagrins-20261126/';
const bible = read(docs + 'BIBLE_COMPLETION_20261126.json');
const receipt = 'VALIDATION_0_10_22.json';
const { sources, reviews } = read(docs + receipt).civilReferences;
const campaign = read('dlc/sea-of-sorrows/data/campaign.json');
const { characters } = read('dlc/sea-of-sorrows/data/fidelity.json');
const rooms = new Map(campaign.rooms.map(room => [room.id, room]));
const version = '0.10.22';
const ledger = v => [bible, ...bible.editionHistory].find(e => e.currentEdition.version === v).currentWorkLedger.items;
const current = ledger(version), previous = ledger('0.10.21');
const [excerpt, contents, gazetteer] = sources;
const [markowitz, herschel, colony, earth, tram, shuttle] = reviews;
const excerptHash = '235378dd2ed8a415e983a86182ef48040a39c4547349a69964598e35a466f9fa';

test('Six renvois au reçu civil, deux résolutions de référence sans nouveaux acteurs', () => {
  assert.deepEqual(sources.map(s => s.id), ['NOVEL-DE-CH01-04', 'NOVEL-EN-CONTENTS', 'US-CENSUS-IL-2024']);
  for (const source of sources) {
    assert.deepEqual(bible.sources.filter(s => s.id === source.id), [source]);
    assert.equal(source.verification.status, 200);
    assert.match(source.verification.sha256, /^[a-f0-9]{64}$/);
    assert.ok(source.verifiedInThisPass && source.scope && source.limits);
  }
  assert.deepEqual(reviews.map(r => r.workId), [
    'MER-PERS-check-markowitz-W01', 'MER-PERS-check-herschel-W01',
    'MER-PLANETE-lv178-W02', 'MER-PLANETE-earth-W02', 'MER-VEH-tram-W01', 'MER-LIEU-s37-W04'
  ]);
  for (const [i, review] of reviews.entries()) {
    const work = current.find(w => w.id === review.workId);
    const prior = previous.find(w => w.id === work.id);
    const entry = bible.entries.find(e => e.id === work.entryId);
    assert.deepEqual(entry.civilReferenceReview, {
      version, receipt: receipt + '#/civilReferences/reviews/' + i, workId: work.id
    });
    assert.ok(review.note && review.limits && review.sourceIds.every(id => bible.sources.some(s => s.id === id)));
    assert.equal(work.status, review.status);
    assert.equal(prior.status, review === tram ? 'open' : 'partially-implemented');
    assert.equal(work.status, review.person ? 'resolved-for-declared-scope' : prior.status);
    assert.deepEqual(work.assetIds, prior.assetIds);
    if (review.person) {
      assert.equal(work.evidenceVersion, version);
      assert.equal(entry.missingWork.find(w => w.id === work.id).domain, 'reference');
      assert.equal(entry.evidence.canonicalOneToOneCertified, false);
      assert.deepEqual(entry.runtime.roomIds, []);
    }
    for (const path of review.game) {
      const [room, flag] = path.split('/');
      assert.ok(rooms.has(room) && (!flag || rooms.get(room).interactables.some(a => a.flag === flag)), path);
    }
  }
});

test('Chapitre 3, deux secouristes nommés au carottier et un rôle composite distinct', () => {
  assert.equal(excerpt.tier, 'primary-authorized-excerpt');
  assert.equal(excerpt.continuity, 'roman_2014');
  assert.equal(excerpt.verification.sha256, excerptHash);
  assert.equal(excerpt.url, 'https://www.bic-media.com/books/content/shortened/9783641162610.epub');
  assert.deepEqual(excerpt.verification.sections.map(s => s.chapter), [null, 1, 2, 3, 4]);
  for (const r of [markowitz, herschel]) {
    assert.equal(r.chapter, 3);
    assert.ok(r.sourceIds.includes(excerpt.id) && r.sourceIds.includes(r.nextScene.sourceId));
    assert.deepEqual(r.game, ['s02/accident', 's03/report_sent']);
    assert.deepEqual(r.nextScene, { chapter: 4, paragraphs: [9, 12], sourceId: 'NOVEL-CH04' });
    assert.deepEqual(r.roleParagraphs, [9, 23, 48, 49]);
    assert.ok(!characters[r.person.toLowerCase()]);
  }
  assert.deepEqual([markowitz.person, markowitz.mentions, markowitz.paragraphs], ['Markowitz', 9, [23, 31, 47, 48, 52, 55, 69]]);
  assert.deepEqual([herschel.person, herschel.mentions, herschel.paragraphs], ['Herschel', 8, [23, 24, 27, 31, 32, 47, 53]]);
  assert.match(characters.medic.known, /composite/);
  assert.ok(rooms.get('s03').cast.some(c => c.id === 'medic'));
});

test('Échelles distinctes du chantier, du vol et de Chicago, limites du sommaire et du résumé', () => {
  assert.ok(colony.sourceIds.includes(excerpt.id));
  assert.deepEqual(colony.measures.map(m => [m.chapter, m.paragraph, m.value, m.unit]), [
    [1, 5, 60, 'mi'], [2, 3, 100, 'm'], [3, 53, 100, 'mi']
  ]);
  assert.equal(earth.transitDays, 47);
  assert.ok(earth.sourceIds.includes(gazetteer.id));
  assert.equal(gazetteer.continuity, 'real_world_2024');
  assert.equal(earth.contemporaryPlace, gazetteer.verification.row.GEOID);
  assert.deepEqual(gazetteer.verification.row, { GEOID: '1714000', NAME: 'Chicago city', INTPTLAT: 41.837045, INTPTLONG: -87.684939 });
  const link = campaign.edges.find(e => e.id === tram.edgeId);
  assert.deepEqual([link.a, link.b], tram.game);
  assert.ok(link.bidirectional && link.kind === 'tram' && tram.game.every(id => rooms.get(id).zone === 'Terre'));
  assert.equal(contents.tier, 'bibliographic-index');
  for (const r of [tram, shuttle]) {
    assert.ok(r.sourceIds.includes(contents.id) && r.readingLeads.every(k => contents.verification.positions[k]));
  }
  assert.equal(bible.sources.find(s => s.id === 'plot').tier, 'secondary');
  assert.deepEqual(shuttle.game, ['s34/hosts_secured', 's11/beacon_lit', 's37/live_capture', 's38/specimens_delivered']);
  const flight = campaign.edges.find(e => e.a === 's37' && e.b === 's38');
  assert.equal(flight.gate, 'live_capture');
});

if (process.env.MER_HEYNE_PREVIEW) test('Extrait Heyne fourni localement, empreintes et repères dans les cinq fichiers XHTML', () => {
  const path = resolve(process.env.MER_HEYNE_PREVIEW);
  const sha = bytes => createHash('sha256').update(bytes).digest('hex');
  assert.equal(sha(readFileSync(path)), excerptHash);
  const chapters = excerpt.verification.sections.map(section => {
    const bytes = execFileSync('unzip', ['-p', path, section.path]);
    assert.equal(sha(bytes), section.sha256);
    assert.equal(bytes.length, section.bytes);
    // Format fixe du fichier authentifié ci-dessus. Ignorer les p vides de mise en page.
    const html = bytes.toString('utf8').replace(/<p\b[^>]*\/>/g, '');
    const paragraphs = [...html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)]
      .map(m => m[1].replace(/<[^>]*>/g, '').replaceAll('&#160;', ' ').trim()).filter(Boolean);
    assert.equal(paragraphs.length, section.paragraphs);
    if (section.chapter) assert.equal(paragraphs[1], section.title);
    return [null, ...paragraphs];
  });
  assert.match(chapters[0][2], /Sea of Sorrows/);
  for (const r of [markowitz, herschel]) {
    const text = chapters[r.chapter];
    assert.equal(text.join(' ').split(r.person).length - 1, r.mentions);
    assert.deepEqual(text.flatMap((p, i) => p?.includes(r.person) ? [i] : []), r.paragraphs);
    assert.ok(!chapters[4].join(' ').includes(r.person));
  }
  for (const [ch, p, pattern] of [
    [1, 5, /sechzig Meilen/], [1, 18, /High-Speed-Zügen/], [2, 3, /hundert Metern/],
    [3, 9, /Sanitätern/], [3, 23, /Sanitätstasche/], [3, 47, /Herschel/],
    [3, 48, /Markowitz/], [3, 53, /Rutledge/], [4, 12, /CARLYLE/]
  ]) assert.ok(pattern.test(chapters[ch][p]), '§' + p + ' du chapitre ' + ch);
});

test('Le plan du Carlyle ne révèle les secours qu’après l’accident et la visite de S03', () => {
  // Isoler le vrai sélecteur de coupes avec un DOM minimal. Les onglets et
  // les événements sont réels dans la recette Chromium complémentaire.
  const visual = name => readFileSync(new URL('../dlc/sea-of-sorrows-visual/src/' + name + '.js', import.meta.url), 'utf8');
  const element = (tag, className, text) => ({
    tag, className, text, children: [], dataset: {},
    append(...nodes) { this.children.push(...nodes); },
    replaceChildren(...nodes) { this.children = nodes; },
    setAttribute() {},
    addEventListener(type, fn) { this[type] = fn; }
  });
  const source = visual('equipment-ui');
  const context = vm.createContext({ element, illustrate() {} });
  vm.runInContext(visual('art-pack'), context);
  context.pack = context.SoSArtPack.assets;
  vm.runInContext(source.slice(source.indexOf('function deckPlans('), source.indexOf('function previewRoute(')), context);
  for (const accident of [false, true]) for (const visited of [['s02'], ['s02', 's03', 's07']]) {
    const section = element('section');
    const state = { flags: { accident }, visited };
    const saved = JSON.stringify(state);
    context.deckPlans({ state, room: rooms.get(visited.at(-1)) }, section, null, new Map());
    const [panel] = section.children;
    if (!visited.includes('s03')) {
      assert.equal(panel, undefined);
      continue;
    }
    panel.open = true;
    panel.toggle();
    const [, tabs, article] = panel.children;
    for (const key of ['carlyle-section', 'contractual-section', 'audio-kiangya', 'carlyle-section']) {
      tabs.children.find(tab => tab.dataset.plan === key).click();
      const notes = article.children.filter(n => n.className === 'sos-medical-handover');
      assert.equal(notes.length, Number(accident && key === 'carlyle-section'));
      if (notes.length) assert.match(notes[0].text, /Markowitz et Herschel.*chantier.*médecin de bord/);
    }
    assert.equal(JSON.stringify(state), saved);
  }
});
