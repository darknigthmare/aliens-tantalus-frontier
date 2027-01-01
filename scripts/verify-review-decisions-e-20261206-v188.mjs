// V188 — owner decisions of 2026-12-06 (review E): the expeditions in English (RM-5-b-3), the depot ditch only
// (Q-IF-4-d), the voice layer's cost, Covenant's icon (RM-5-b-4) and the Xeno Trials edition in the main deployment.
//
//   node --test scripts/verify-review-decisions-e-20261206-v188.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EXPEDITION_ENGLISH_TABLES_V188, EXPEDITION_ENGLISH_ROOT_V188, buildExpeditionEnglishV188, entryProblems, scanLiterals, dataBodies }
  from './build-expedition-english-v188.mjs';
import { EXPEDITION_ENGLISH_PUBLIC_FILES_20261206, EXPEDITION_ENGLISH_CURRENT_PUBLIC_FILES_V132, EXPEDITION_ENGLISH_SOURCE_ONLY_20261206, expeditionEnglishPathAdmission20261206,
  verifyExpeditionEnglish20261206 } from './public-expedition-english-20261206.mjs';
import { EXPEDITION_VOICE_TEXTS_V188 } from '../src/dlc-voice-texts-v188.js';
import { EXPEDITION_FRAME_TARGETS_V188, EXPEDITION_VOICE_CACHE_LIMIT_V188, compileExpeditionVoiceV188, followExpeditionFrameV188, installExpeditionVoiceV188 }
  from '../src/dlc-voice-v188.js';
import { isPublicDistributionPathV86 } from './verify-public-release-v86.mjs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const exists = path => { try { readFileSync(new URL(path, root)); return true; } catch { return false; } };

// ------------------------------------------------------------------------------------- RM-5-b-3 the expeditions in English
/** The expeditions translated so far, in the owner's order (Aliens 1986, AVP, Isolation, then the others). */
const TRANSLATED = Object.keys(EXPEDITION_ENGLISH_TABLES_V188).filter(id => exists(EXPEDITION_ENGLISH_TABLES_V188[id]));

test('V132 English delivery advances one reviewed file while preserving every published receipt', () => {
  const path = 'dlc/expedition-english/aliens-1986/game.html';
  const published = EXPEDITION_ENGLISH_PUBLIC_FILES_20261206.find(row => row.path === path);
  assert.deepEqual(published, { path, bytes: 1455983,
    sha256: 'ba6ddffb0a1b7251c7948f0d3966a22e9a00e6b18cbffe81e01b1659d6259354' });
  assert.ok(Object.isFrozen(EXPEDITION_ENGLISH_PUBLIC_FILES_20261206) && Object.isFrozen(published));
  assert.deepEqual(EXPEDITION_ENGLISH_CURRENT_PUBLIC_FILES_V132.map(row => row.path),
    EXPEDITION_ENGLISH_PUBLIC_FILES_20261206.map(row => row.path));
  const changed = EXPEDITION_ENGLISH_CURRENT_PUBLIC_FILES_V132.filter((row, i) => row !== EXPEDITION_ENGLISH_PUBLIC_FILES_20261206[i]);
  assert.deepEqual(changed, [{ path, bytes: 1465766,
    sha256: 'd2d98f6d58d8fa8a082174c7c594ad2d8fc2e25c6a342a39707aa7f8985651a5' }]);
  assert.ok(Object.isFrozen(EXPEDITION_ENGLISH_CURRENT_PUBLIC_FILES_V132) && Object.isFrozen(changed[0]));
});

test('RM-5-b-3: the owner\'s order is kept — each translated expedition follows every one before it', () => {
  const order = ['aliens-1986', 'avp-2004', 'alien-isolation', 'covenant', 'alien-earth', 'fleuve-de-la-douleur', 'hors-des-ombres', 'mer-des-chagrins'];
  assert.deepEqual(Object.keys(EXPEDITION_ENGLISH_TABLES_V188), order);
  assert.deepEqual(TRANSLATED, order.slice(0, TRANSLATED.length), 'translated expeditions form a prefix of the owner\'s order');
  assert.ok(TRANSLATED.length >= 1);
});

test('RM-5-b-3: every English copy is rebuilt byte for byte from its pinned French source and its reviewed table', async () => {
  for (const id of TRANSLATED) {
    const built = await buildExpeditionEnglishV188(id);
    assert.deepEqual(built.problems, [], `${id}: reviewed entries keep expressions, markup, placeholders and edge whitespace; no data string`);
    assert.deepEqual(built.unused, [], `${id}: every reviewed entry is used`);
    assert.ok(built.entries >= 300 && built.replaced >= built.entries, `${id}: ${built.entries} entries, ${built.replaced} replacements`);
    for (const output of built.outputs) {
      assert.ok(output.path.startsWith(`${EXPEDITION_ENGLISH_ROOT_V188}/${id}/`));
      assert.ok(readFileSync(new URL(output.path, root)).equals(output.content), `${output.path} matches its rebuild`);
    }
  }
});

test('RM-5-b-3: same code, same saves — only text changes; scripts still parse; franchise terms follow the main game', async () => {
  const FRANCHISE = [[/fusil à impulsion/i, /pulse rifle/i], [/détecteur de mouvement/i, /motion tracker/i], [/Weyland-Yutani|Weyland–Yutani/, /Weyland[-–]Yutani/],
    [/Xénomorphe/i, /xenomorph/i], [/facehugger/i, /facehugger/i], [/chestburster/i, /chestburster/i], [/Marines? coloniaux|Colonial Marines/i, /Colonial Marines?/]];
  for (const id of TRANSLATED) {
    const built = await buildExpeditionEnglishV188(id);
    for (const output of built.outputs) {
      const text = output.content.toString('utf8');
      for (const key of text.match(/localStorage\.(?:getItem|setItem)\(([^)]{1,60})\)/g) || []) assert.ok(!/[À-ÿ]/.test(key), `${id}: save key untouched ${key}`);
      if (/\.html$/.test(output.path)) {
        assert.match(text, /<html lang="en"/, `${output.path} declares English`);
        assert.match(text, /<head><base href="\/[^"]+\/">/, `${output.path} keeps resolving against its reviewed directory`);
      }
    }
    for (const [fr, en] of built.spec.entries) {
      for (const [french, english] of FRANCHISE) if (french.test(fr)) assert.match(en, english, `${id}: « ${fr.slice(0, 60)} »`);
    }
  }
  // Data strings are never rewritten: a body compared or used as a key stays as it is.
  const code = "if(a.fire==='non armée')x(); const t={ 'Survie': 1 }; label='Survie totale'; s=k['Ripley']";
  assert.deepEqual([...dataBodies(code, scanLiterals(code))].sort(), ['Ripley', 'Survie', 'non armée']);
  assert.deepEqual(entryProblems(['Il reste ${n} balises', 'There are ${count} beacons left']), ['expressions differ']);
  assert.deepEqual(entryProblems([' Balise ', 'Beacon']), ['edge whitespace differs']);
});

test('RM-5-b-3: the language follows the saved setting — English copies in English, the reviewed French pages unchanged in French', () => {
  for (const id of TRANSLATED) {
    const spec = EXPEDITION_VOICE_TEXTS_V188[id];
    const targets = [spec.englishTarget, spec.englishPage?.to, ...(spec.frames || []).filter(rule => rule.language === 'en').map(rule => rule[rule.attribute || 'src'] ?? rule.src)].filter(Boolean);
    assert.ok(targets.length >= 1, `${id} opens its English copy in English`);
    for (const target of targets) {
      const path = target.replace(/^\//, '').split('?')[0];
      assert.ok(EXPEDITION_ENGLISH_CURRENT_PUBLIC_FILES_V132.some(row => row.path === path), `${id}: ${path} is an admitted English copy`);
    }
    for (const rule of spec.frames || []) assert.equal(rule.language, rule.language === 'fr' ? 'fr' : 'en', `${id}: no French rule rewrites the reviewed page`);
    if (Object.hasOwn(EXPEDITION_FRAME_TARGETS_V188, id)) assert.ok(!EXPEDITION_FRAME_TARGETS_V188[id].includes('expedition-english'), `${id}: French target unchanged`);
  }
  // A page opened on its own (Alien: Earth) leaves for its English copy only in English, at the top level, from its French paths.
  const page = EXPEDITION_VOICE_TEXTS_V188['alien-earth'].englishPage;
  const visit = (language, pathname) => {
    const moves = [], win = { document: { documentElement: {} }, location: { pathname, search: '?a=1', hash: '', replace: url => moves.push(url) } };
    win.top = win;
    // Past the English check the layer needs a browser window; only the navigation decision is observed here.
    let installed;
    try { installed = installExpeditionVoiceV188(win, { expedition: 'alien-earth', language }); } catch { installed = 'installs in place'; }
    return { moves, installed };
  };
  const english = visit('en', '/dlc/alien-earth/v12/index.html');
  assert.deepEqual(english.moves, [page.to + '?a=1']);
  assert.equal(english.installed, null);
  const french = visit('fr', '/dlc/alien-earth/v12/');
  assert.equal(french.moves.length, 0);
  assert.notEqual(french.installed, null);
  const layer = read('src/dlc-voice-v188.js');
  assert.match(layer, /language === 'en' && spec\.englishTarget \? spec\.englishTarget : EXPEDITION_FRAME_TARGETS_V188\[id\]/);
});

test('RM-5-b-3: distribution — the English copies are admitted by exact path and bytes, the tooling stays in the source tree', async () => {
  assert.ok(EXPEDITION_ENGLISH_CURRENT_PUBLIC_FILES_V132.length >= TRANSLATED.length);
  for (const row of EXPEDITION_ENGLISH_CURRENT_PUBLIC_FILES_V132) {
    assert.equal(isPublicDistributionPathV86(row.path, { built: true }), true, row.path);
    assert.equal(expeditionEnglishPathAdmission20261206(row.path, { built: true }), true);
  }
  assert.equal(isPublicDistributionPathV86(EXPEDITION_ENGLISH_ROOT_V188, { directory: true, built: true }), true);
  assert.equal(isPublicDistributionPathV86(`${EXPEDITION_ENGLISH_ROOT_V188}/aliens-1986/other.html`, { built: true }), false);
  for (const path of EXPEDITION_ENGLISH_SOURCE_ONLY_20261206) {
    assert.equal(isPublicDistributionPathV86(path), true, `${path} admitted in the source tree`);
    assert.equal(isPublicDistributionPathV86(path, { built: true }), false, `${path} not published`);
  }
  assert.deepEqual(await verifyExpeditionEnglish20261206(new URL('../', import.meta.url).pathname), { ok: true, files: EXPEDITION_ENGLISH_CURRENT_PUBLIC_FILES_V132.length });
  assert.match(read('scripts/build.mjs'), /await copyExpeditionEnglishPublicFiles20261206\(root, output\);/);
  assert.match(read('scripts/dev.mjs'), /ENGLISH_PUBLIC_PATHS\.has\(relative\)/);
  assert.match(read('package.json'), /"test:review-decisions-e:v188": "node --test scripts\/verify-review-decisions-e-20261206-v188\.mjs"/);
});

// ------------------------------------------------------------------------------------------- voice layer performance
test('Voice layer: no polling — frames are followed by their load and pagehide events, with a bounded watch only during a navigation', () => {
  const layer = read('src/dlc-voice-v188.js');
  assert.doesNotMatch(layer, /setInterval/, 'no periodic timer');
  assert.match(layer, /addEventListener\('pagehide'/);
  assert.match(layer, /addEventListener\('load', \(\) => attempt\(null\)\)/);
  assert.match(layer, /performance\.now\(\) \+ 10000/, 'the navigation watch is bounded');
  // Simulated frame: installed once when its document appears; a navigation reinstalls once; then nothing is scheduled.
  const timers = [], listeners = {};
  const win = { performance: { now: () => 0 }, setTimeout: fn => { timers.push(fn); return timers.length; }, clearTimeout() {} };
  const docs = [{ documentElement: {} }, { documentElement: {} }];
  const child = { document: docs[0], location: { href: 'http://x/a' }, addEventListener: (type, fn) => { listeners[type] = fn; } };
  const frame = { contentWindow: child, addEventListener: (type, fn) => { listeners['frame-' + type] = fn; } };
  const installed = [];
  assert.equal(followExpeditionFrameV188(win, frame, w => { installed.push(w.document); w.document[Symbol.for('atf.expedition-voice.v188')] = true; }), true);
  assert.equal(followExpeditionFrameV188(win, frame, () => {}), false, 'a frame is followed once');
  assert.deepEqual(installed, [docs[0]]);
  assert.equal(timers.length, 0, 'no timer while a document stays in place');
  listeners.pagehide();
  assert.equal(timers.length, 1, 'the old document leaving starts the short watch');
  child.document = docs[1];
  timers.shift()();
  assert.deepEqual(installed, [docs[0], docs[1]]);
  assert.equal(timers.length, 0, 'the watch stops once the new document is installed');
});

test('Voice layer: a bounded two-generation memo — recurring strings stay cached after many distinct ones', () => {
  const { translate } = compileExpeditionVoiceV188('aliens-1986', 'en');
  assert.equal(EXPEDITION_VOICE_CACHE_LIMIT_V188, 4096);
  for (let i = 0; i < EXPEDITION_VOICE_CACHE_LIMIT_V188 * 3; i++) translate(`Contact ${i}`);
  assert.equal(translate('Balise 3 · P'), 'Beacon 3 · P');
  assert.equal(translate('Balise 3 · P'), 'Beacon 3 · P');
  assert.equal(translate('VIE'), 'HEALTH');
  const layer = read('src/dlc-voice-v188.js');
  assert.match(layer, /if \(young\.size >= EXPEDITION_VOICE_CACHE_LIMIT_V188\) \{ old = young; young = new Map\(\); \}/);
  assert.doesNotMatch(layer, /cache\.size < 4000/);
});

// ------------------------------------------------------------------------------------- Q-IF-4-d the depot ditch only
// Fixture: the production GameEngine in Node (scripts/engine-host-v188.mjs) on the mission's own level (LEVEL_SEEDS,
// seed 7). Declared injections: the player placed on the road next to a step, health kept full while keys are held.
async function depotRoad() {
  const { fixture, tick } = await import('./engine-host-v188.mjs');
  const { CAMPAIGNS, WORLDS, LEVEL_SEEDS } = await import('../src/content.js');
  const { buildMissionLevelV52 } = await import('../src/mission-levels-v52.js');
  const campaign = CAMPAIGNS.find(entry => entry.id === 'story-route-depot'), world = WORLDS.find(entry => entry.id === campaign.worldId);
  const missionLevel = buildMissionLevelV52({ campaign, world, levelSeeds: LEVEL_SEEDS });
  const run = await fixture({ campaign, seed: 7, options: { world, missionLevel, narrativeArchiveSave: {} } });
  const engine = run.engine, p = engine.addedMissionV188.places;
  const place = x => Object.assign(engine.player, { x: x - engine.player.w / 2, y: p.floorY - engine.player.h, vx: 0, vy: 0, grounded: true, depthZ: 0, facing: 1 });
  const use = fraction => { place(p.at(fraction)); const ok = engine.interact(engine.player); tick(engine, .2); return ok; };
  const press = (codes, until, seconds = 30) => {
    for (const code of codes) engine.keys.add(code);
    for (let s = 0; s < seconds && !until(); s += 1 / 30) { engine.player.health = engine.player.maxHealth || 100; tick(engine, 1 / 30); }
    for (const code of codes) engine.keys.delete(code);
    tick(engine, .2);
  };
  return { engine, p, place, use, press, tick, phase: () => engine.addedPhaseV188()?.id };
}

test('Q-IF-4-d: no held crossing — E at the culvert does nothing; the drain approach comes only from walking the trench', async () => {
  const { ADDED_MISSION_SPECS_V188 } = await import('../src/added-missions-v188.js');
  const approach = ADDED_MISSION_SPECS_V188['story-route-depot'].phases.flatMap(phase => phase.steps).find(step => step.key === 'approach');
  assert.equal(approach.kind, 'choice'); assert.equal(approach.seconds, undefined, 'no duration: nothing to hold');
  assert.deepEqual(approach.values, { hold: 'drain', beyond: 'fence' }, 'the saved values are unchanged');
  assert.ok(approach.label.fr && approach.label.en && !/MAINTENIR|HOLD/.test(approach.label.fr + approach.label.en));
  const { engine, p, place, use, press, tick, phase } = await depotRoad(), ditch = engine.routeDepotRoadV188.ditch;
  use(.12); use(.24); use(.38); use(.46); assert.equal(phase(), 'patrol');
  place(p.at(.56));
  assert.equal(engine.addedCandidatesV188(engine.player).length, 0, 'no prompt at the culvert');
  const x = engine.player.x;
  engine.interact(engine.player); engine.keys.add('KeyE');
  for (let s = 0; s < 4; s += .1) { engine.player.health = engine.player.maxHealth || 100; place(p.at(.56)); tick(engine, .1); }
  engine.keys.delete('KeyE');
  assert.equal(phase(), 'patrol', 'holding E crosses nothing'); assert.equal(engine.player.x, x, 'no teleport');
  assert.equal(engine.addedMissionV188.runtime.holding ?? null, null);
  // The playable ditch: down the first mouth, along the trench, up the second.
  place(ditch.entryX);
  press(['ArrowDown'], () => engine.player.grounded && engine.player.y + engine.player.h >= ditch.bottom - 1, 6);
  press(['ArrowRight'], () => engine.player.x + engine.player.w / 2 >= ditch.exitX - 4, 20);
  press(['ArrowUp'], () => phase() === 'grille', 6);
  assert.equal(phase(), 'grille'); assert.equal(engine.addedMissionV188.progress.values.approach, 'drain');
  tick(engine, 1);
  assert.equal(engine.addedMissionV188.runtime.patrol, undefined, 'climbing out of the trench draws no patrol (the silent way stays silent)');
  assert.equal(engine.enemies.filter(enemy => enemy.alive && enemy.addedMissionV188?.tag === 'patrol').length, 0);
  engine.stop?.();
  // The published suites that held E run on the reviewed bytes through their additive successor.
  assert.match(read('package.json'), /"test:review-decisions-c:v188": "node --test scripts\/verify-depot-ditch-reviewed-20261206-v188\.mjs"/);
  assert.doesNotMatch(read('package.json'), /"test:priorities:v188": "[^"]*verify-added-missions-v188\.mjs/);
  assert.equal(isPublicDistributionPathV86('scripts/verify-depot-ditch-reviewed-20261206-v188.mjs'), true);
  assert.equal(isPublicDistributionPathV86('scripts/verify-depot-ditch-reviewed-20261206-v188.mjs', { built: true }), false);
});

// ------------------------------------------------------------------------------------- RM-5-b-4 Covenant's icon
test('RM-5-b-4: Covenant\'s pinned page is unchanged; the site root gains /favicon.ico, derived from the game icon', async () => {
  const { SITE_ICON_20261206, SITE_ICON_SOURCE_20261206, siteIconBytes20261206, siteIconPathAdmission20261206, verifySiteIcon20261206 }
    = await import('./public-site-icon-20261206.mjs');
  const covenant = read('dlc/covenant/index.html');
  assert.doesNotMatch(covenant, /rel="?icon/, 'the reviewed Covenant page still declares no icon: the browser falls back to /favicon.ico');
  const icon = readFileSync(new URL(SITE_ICON_20261206.path, root));
  assert.ok(icon.equals(siteIconBytes20261206(readFileSync(new URL(SITE_ICON_SOURCE_20261206, root)))));
  assert.deepEqual([icon.readUInt16LE(2), icon.readUInt16LE(4), icon.readUInt32LE(18)], [1, 1, 22], 'one ICO image');
  assert.equal(icon.subarray(22, 26).toString('latin1'), '\x89PNG');
  assert.deepEqual(await verifySiteIcon20261206(new URL('../', import.meta.url).pathname), { ok: true });
  assert.equal(isPublicDistributionPathV86('favicon.ico', { built: true }), true);
  assert.equal(siteIconPathAdmission20261206('favicon.ico', { directory: true }), false);
  assert.equal(isPublicDistributionPathV86('scripts/public-site-icon-20261206.mjs'), true);
  assert.equal(isPublicDistributionPathV86('scripts/public-site-icon-20261206.mjs', { built: true }), false);
  assert.match(read('scripts/build.mjs'), /await copySiteIcon20261206\(root, output\);/);
  assert.match(read('scripts/verify-public-release-v86.mjs'), /await verifySiteIcon20261206\(root\);/);
  assert.match(read('scripts/dev.mjs'), /'\.ico': 'image\/x-icon'/);
  // A file is served before any rewrite; the SPA fallback would otherwise answer /favicon.ico with the game page.
  const fallback = JSON.parse(read('vercel.json')).rewrites.find(row => row.destination === '/index.html');
  assert.equal(new RegExp('^' + fallback.source + '$').test('/favicon.ico'), true, 'only the file itself keeps /favicon.ico an icon');
});

// ------------------------------------------------------------------------------------- Xeno Trials in the main deployment
test('Xeno Trials: the standalone edition ships in the main deployment at /xeno-trials.html (and /xeno-trials)', () => {
  const config = JSON.parse(read('vercel.json'));
  assert.equal(config.buildCommand, 'npm run build'); assert.equal(config.outputDirectory, 'dist');
  assert.ok(config.rewrites.some(row => row.source === '/xeno-trials' && row.destination === '/xeno-trials.html'));
  const fallback = config.rewrites.find(row => row.destination === '/index.html'), pattern = new RegExp('^' + fallback.source + '$');
  for (const path of ['/xeno-trials', '/xeno-trials.html']) assert.equal(pattern.test(path), false, `${path} is not the game page`);
  assert.match(read('scripts/build.mjs'), /for \(const path of \['xeno-trials\.html', 'xeno-trials-standalone\.css'\]\)/);
  for (const path of ['xeno-trials.html', 'xeno-trials-standalone.css', 'src/xeno-trials-standalone.js', 'src/xeno-trials-standalone-save.js'])
    assert.equal(isPublicDistributionPathV86(path, { built: true }), true, path);
  const ignored = read('.vercelignore').split('\n').map(line => line.trim());
  for (const path of ['xeno-trials.html', 'xeno-trials-standalone.css', 'src', 'src/**']) assert.ok(!ignored.includes(path), `${path} is uploaded`);
  assert.ok(ignored.includes('dist-xeno-trials'), 'the separate package stays out of the upload');
  for (const doc of ['docs/development/QUESTIONS_PROPRIETAIRE_V188.md', 'docs/development/AUDIT_CONTENU_V188.md'])
    assert.match(read(doc), /même déploiement[^\n]*\/xeno-trials\.html/, `${doc} says it ships in the same deployment`);
});
