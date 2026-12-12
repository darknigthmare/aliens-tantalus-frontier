// V188 — owner decisions of 2026-12-06 (review D: Xeno Trials standalone, DLC voice and English, the depot ditch).
//  1. XT-250-a — Xeno Trials stays in the main game and gets its standalone edition (page, own save key, build, CI
//     build/test only);   2. Q-IF-4-c — « La route du dépôt » gets a playable trench below the road: one entry, one
//     exit, its own shelters, out of sight of the road; logical access, physical passage, round trip and resume;
//  3. RM-7-c — the Hors des ombres title offers a direct way back to the Tantalus;   4. RM-5-b-2 / RM-7-b — the
//     expeditions speak in the universe's voice and follow the game's English setting (voice layer);   5. the dev
//     launcher carries the game language into its isolated session.
// Fixtures: the production GameEngine in Node (scripts/engine-host-v188.mjs) on the mission's own level (LEVEL_SEEDS,
// seed 7). Declared injections: the player placed on the road next to a step (as in verify-review-decisions-c), health
// kept full during the walks, a resume capture fed back to a fresh engine. Movement through the trench uses the real
// movement and climb keys (ArrowDown / ArrowUp, ArrowLeft / ArrowRight). Values marked [PROPOSÉ] in the sources.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fixture, tick } from './engine-host-v188.mjs';
import { CAMPAIGNS, WORLDS, LEVEL_SEEDS } from '../src/content.js';
import { buildMissionLevelV52 } from '../src/mission-levels-v52.js';
import { ROUTE_DEPOT_DITCH_SLOTS_V188, ROUTE_DEPOT_DITCH_RULES_V188, routeDepotRoadLayoutV188, drawRouteDepotDitchV188,
  inRouteDepotDitchV188 } from '../src/route-depot-exterior-v188.js';
import { isPublicDistributionPathV86 } from './verify-public-release-v86.mjs';
import { EXPEDITION_VOICE_TEXTS_V188 } from '../src/dlc-voice-texts-v188.js';
import { EXPEDITION_FRAME_TARGETS_V188, EXPEDITION_FRAME_PATH_V188, ALIEN_BLACKOUT_ENGLISH_PATH_V188, ALIEN_BLACKOUT_ENGLISH_ART_PATH_PASS8, compileExpeditionVoiceV188,
  framedExpeditionEntryV188, expeditionFrameHrefV188, readExpeditionLanguageV188 } from '../src/dlc-voice-v188.js';
import { buildAlienBlackoutEnglishV188, readAlienBlackoutEnglishInputsV188, ALIEN_BLACKOUT_ENGLISH_OUTPUT_V188 } from './build-alien-blackout-english-v188.mjs';
import { EXPEDITION_VOICE_PUBLIC_FILES_20261206, verifyExpeditionVoice20261206 } from './public-expedition-voice-20261206.mjs';
import { STANDALONE_TRIALS_STORAGE_KEY } from '../src/xeno-trials-standalone-save.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const centre = actor => actor.x + actor.w / 2;
const feet = actor => actor.y + actor.h;

// ---------------------------------------------------------------- Q-IF-4-c the depot ditch
async function road(extra = {}) {
  const campaign = CAMPAIGNS.find(entry => entry.id === 'story-route-depot'), world = WORLDS.find(entry => entry.id === campaign.worldId);
  const missionLevel = buildMissionLevelV52({ campaign, world, levelSeeds: LEVEL_SEEDS });
  const run = await fixture({ campaign, seed: 7, options: { world, missionLevel, narrativeArchiveSave: {}, ...extra } });
  const engine = run.engine, p = engine.addedMissionV188.places;
  const place = x => Object.assign(engine.player, { x: x - engine.player.w / 2, y: p.floorY - engine.player.h, vx: 0, vy: 0, grounded: true, depthZ: 0, facing: 1 });
  const use = fraction => { place(p.at(fraction)); const ok = engine.interact(engine.player); tick(engine, .2); return ok; };
  const phase = () => engine.addedPhaseV188()?.id;
  /** Holds the given keys until `until()` or the time runs out; health kept full (declared injection). */
  const press = (codes, until, seconds = 30) => {
    for (const code of codes) engine.keys.add(code);
    let s = 0;
    for (; s < seconds && !until(); s += 1 / 30) { engine.player.health = engine.player.maxHealth || 100; tick(engine, 1 / 30); }
    for (const code of codes) engine.keys.delete(code);
    tick(engine, .2); return s;
  };
  return { ...run, engine, p, place, use, phase, press };
}

test('Q-IF-4-c: the trench layout — named slots, deeper than a jump and a body, one way in, one way out [PROPOSÉ]', () => {
  assert.deepEqual(ROUTE_DEPOT_DITCH_SLOTS_V188, ['route-depot-ditch', 'route-depot-ditch-ladder', 'route-depot-ditch-shelter']);
  const layout = routeDepotRoadLayoutV188({ floorY: 636, x0: 55, x1: 5045 }), ditch = layout.ditch;
  assert.ok(ditch.bottom - ditch.floorY > 116 + 20, 'no jumping out of it');
  assert.ok(ditch.bottom - ditch.floorY - 92 > 40, 'a standing body passes under the road wrecks');
  assert.deepEqual(ditch.ladders.map(ladder => ladder.role), ['in', 'out']);
  assert.equal(ditch.ladders[0].x, layout.culverts[0].x + ROUTE_DEPOT_DITCH_RULES_V188.mouthOffset, 'the way in is the first culvert mouth');
  assert.equal(ditch.ladders[1].x, layout.culverts[1].x - ROUTE_DEPOT_DITCH_RULES_V188.mouthOffset, 'the way out is the second');
  const under = layout.wrecks.filter(wreck => wreck.x > ditch.x && wreck.x + wreck.w < ditch.x + ditch.w);
  assert.deepEqual(under.map(wreck => wreck.id), ['route-depot-wreck-4'], 'the trench passes under one road wreck');
  assert.equal(ditch.shelters.length, 2);
  for (const shelter of ditch.shelters) assert.ok(shelter.y + shelter.h === ditch.bottom && shelter.h >= 28, `${shelter.id} stands in the trench`);
  const calls = [], ctx = new Proxy({ save() {}, restore() {} }, { get: (object, name) => name in object ? object[name] : (...args) => calls.push(name) });
  assert.equal(drawRouteDepotDitchV188(ctx, ditch, { time: 3 }), true);
  assert.ok(calls.length > 20);
  // This suite is admitted by exact path in the source tree, and stays out of the built distribution.
  assert.equal(isPublicDistributionPathV86('scripts/verify-review-decisions-d-20261206-v188.mjs'), true);
  assert.equal(isPublicDistributionPathV86('scripts/verify-review-decisions-d-20261206-v188.mjs', { built: true }), false);
});

test('Q-IF-4-c: physical passage — down the first mouth, along the trench under a wreck, up the second; the silent way', async () => {
  const run = await road(), { engine, p, use, phase, press, place } = run, ditch = engine.routeDepotRoadV188.ditch;
  // The template lists stay those of the road (the trench is the road's own terrain).
  assert.equal(engine.platforms.length, 1); assert.equal(engine.ladders.length, 0);
  use(.12); use(.24); use(.38); use(.46); assert.equal(phase(), 'patrol');
  place(ditch.entryX);
  press(['ArrowDown'], () => engine.player.grounded && feet(engine.player) >= ditch.bottom - 1, 6);
  assert.equal(Math.round(feet(engine.player)), ditch.bottom, 'down in the trench');
  assert.equal(inRouteDepotDitchV188(ditch, engine.player), true);
  // A jump does not take the player out: the trench is deeper than a jump.
  engine.setHeldGameplayKeyV77('Space', true); tick(engine, 1 / 30); engine.setHeldGameplayKeyV77('Space', false); tick(engine, 1);
  assert.equal(Math.round(feet(engine.player)), ditch.bottom, 'landed back in the trench');
  // Along the trench, under the fourth wreck, past the patrol's line: no patrol is drawn.
  press(['ArrowRight'], () => centre(engine.player) >= ditch.exitX - 4, 20);
  assert.ok(Math.abs(centre(engine.player) - ditch.exitX) < 30, `at the far mouth (${Math.round(centre(engine.player))})`);
  assert.equal(engine.addedMissionV188.runtime.patrol, undefined, 'the patrol is not drawn from the trench');
  assert.equal(engine.enemies.filter(enemy => enemy.alive && enemy.addedMissionV188?.tag === 'patrol').length, 0);
  // The far bank closes it: walking on does not leave the trench.
  press(['ArrowRight'], () => false, 1.5);
  assert.ok(engine.player.x + engine.player.w <= ditch.x + ditch.w + 1 && inRouteDepotDitchV188(ditch, engine.player), 'stopped by the bank');
  press(['ArrowLeft'], () => Math.abs(centre(engine.player) - ditch.exitX) < 10, 3);
  press(['ArrowUp'], () => phase() === 'grille', 6);
  assert.equal(phase(), 'grille', 'climbing out at the second mouth completes the approach');
  assert.equal(Math.round(feet(engine.player)), p.floorY, 'back on the road');
  assert.equal(engine.addedMissionV188.progress.values.approach, 'drain');
  engine.stop?.();
});

test('Q-IF-4-c: hiding and the round trip — out of sight from the road, back up the same mouth, resume on the road', async () => {
  const run = await road(), { engine, p, use, phase, press, place } = run, ditch = engine.routeDepotRoadV188.ditch;
  use(.12); use(.24); use(.38); use(.46);
  place(ditch.entryX);
  press(['ArrowDown'], () => engine.player.grounded && feet(engine.player) >= ditch.bottom - 1, 6);
  // Hidden: an enemy on the road does not perceive a body in the trench; the shelter gives cover in it.
  const enemy = { x: ditch.entryX + 40, y: p.floorY - 60, w: 40, h: 60, alive: true };
  assert.equal(engine.enemyTargetPerceivedV130(enemy, engine.player), false);
  const shelter = ditch.shelters[0];
  press([shelter.x > engine.player.x ? 'ArrowRight' : 'ArrowLeft'], () => Math.abs(centre(engine.player) - (shelter.x + shelter.w / 2)) < 20, 10);
  assert.equal(engine.findCover(engine.player)?.id, shelter.id, 'the trench has its own cover');
  // Resume while in the trench: the capture brings the player back on the road at the phase checkpoint.
  const capture = engine.captureResumeState();
  // Round trip: back to the first mouth and up it, onto the road, the step still open.
  press(['ArrowLeft'], () => Math.abs(centre(engine.player) - ditch.entryX) < 10, 10);
  press(['ArrowUp'], () => !engine.player.climbing && Math.round(feet(engine.player)) === p.floorY, 6);
  assert.equal(Math.round(feet(engine.player)), p.floorY, 'back on the road at the way in');
  assert.equal(phase(), 'patrol', 'turning back does not complete the approach');
  engine.stop?.();
  const resumed = await road({ resumeState: capture });
  assert.equal(resumed.engine.lastResumeResult?.applied, true);
  assert.equal(resumed.phase(), 'patrol');
  assert.equal(Math.round(feet(resumed.engine.player)), p.floorY, 'resumed on the road');
  assert.equal(inRouteDepotDitchV188(resumed.engine.routeDepotRoadV188.ditch, resumed.engine.player), false);
  resumed.engine.stop?.();
});

// ---------------------------------------------------------------- RM-5-b-2 / RM-7-b / RM-7-c the expedition voice
// Production wording that the player must no longer read (module versions, prototype notes, “unofficial adaptation”).
const PRODUCTION = /\b[Vv]\d{1,3}(?:\.\d+)*\b|PROTOTYPE|[Pp]rototype|BRANCHE AUTONOME|EXTENSION AUTONOME|ADAPTATION NON OFFICIELLE|[Aa]daptation (?:condensée )?non officielle|Version de travail|Édition visuelle \d|1:1/;
const EXPEDITIONS = ['avp-2004', 'alien-isolation', 'aliens-1986', 'fleuve-de-la-douleur', 'covenant', 'alien-earth', 'hors-des-ombres', 'mer-des-chagrins', 'alien-blackout'];

test('RM-5-b-2: every expedition speaks in the universe\'s voice, and keeps the real fan-work notice as a credits line', () => {
  assert.deepEqual(Object.keys(EXPEDITION_VOICE_TEXTS_V188).sort(), [...EXPEDITIONS].sort());
  for (const id of EXPEDITIONS) {
    const spec = EXPEDITION_VOICE_TEXTS_V188[id];
    for (const language of ['fr', 'en']) {
      const { translate } = compileExpeditionVoiceV188(id, language);
      const outputs = [];
      for (const rule of spec.voice || []) {
        if (typeof rule.from !== 'string') { outputs.push(language === 'en' && rule.en !== undefined ? rule.en : rule.fr); continue; }
        const out = translate(rule.from);
        assert.notEqual(out, rule.from, `${id}/${language}: « ${rule.from} » is rewritten`);
        assert.doesNotMatch(out, PRODUCTION, `${id}/${language}: no production wording in « ${out} »`);
        outputs.push(out);
      }
      if (spec.credits) outputs.push(language === 'en' ? spec.credits.en : spec.credits.fr);
      const notice = language === 'en' ? /fan work[\s\S]*not affiliated with the rights holders/i : /œuvre de fan[\s\S]*sans lien avec les ayants droit/;
      assert.ok(outputs.some(text => notice.test(text)), `${id}/${language}: the fan-work notice stays, as credits`);
      // Whitespace around a text node is kept; a string without letters is left alone.
      assert.equal(translate('  \n'), '  \n'); assert.equal(translate('12 / 40'), '12 / 40');
    }
    // French stays French: the English dictionary only applies in English.
    const fr = compileExpeditionVoiceV188(id, 'fr').translate, en = compileExpeditionVoiceV188(id, 'en').translate;
    for (const [from, to] of Object.entries(spec.en || {})) {
      assert.equal(fr(from), from, `${id}: « ${from} » unchanged in French`);
      assert.equal(en(' ' + from + ' '), ' ' + to + ' ', `${id}: « ${from} » in English`);
    }
  }
  assert.equal(compileExpeditionVoiceV188('unknown'), null);
  // Regular-expression rules: the Isolation briefing keeps its content, and Blackout's 1:1 disclaimer leaves the screen.
  const isolation = compileExpeditionVoiceV188('alien-isolation', 'fr').translate('Adaptation condensée non officielle du jeu de 2014. Survivants.');
  assert.match(isolation, /Sauvegarde locale séparée[\s\S]*œuvre de fan d’après le jeu Alien: Isolation/);
  const blackout = 'Sept réseaux distincts, 56 pièces et 21 interventions annexes (dont sept maintenances). Les circuits marqués + sur la carte offrent une recharge ou une isolation temporaire des gaines. Plans, objectifs et dialogues originaux : ce prototype autonome n’est pas un portage 1:1 du jeu mobile, ni une fusion au moteur Tantalus. Les pertes persistent entre secteurs ; recommencer restaure les effectifs et les ressources d’entrée du secteur.';
  assert.equal(compileExpeditionVoiceV188('alien-blackout', 'fr').translate(blackout), blackout.replace(/ Plans, objectifs[^.]*Tantalus\./, ''));
});

test('RM-7-c: the Hors des ombres title gets « Retour au Tantalus » — the chronicle\'s own exit action (save, then the Tantalus)', () => {
  const rule = EXPEDITION_VOICE_TEXTS_V188['hors-des-ombres'].titleReturn;
  assert.deepEqual({ container: rule.container, fr: rule.fr, en: rule.en, action: rule.attributes['data-action'] },
    { container: '.oth-title-actions', fr: 'Retour au Tantalus', en: 'Back to the Tantalus', action: 'exit' });
  const ui = read('src/oth-v1/oth-ui.js');
  assert.match(ui, /oth-title-actions/, 'the title actions container exists');
  assert.match(ui, /if\(a==='exit'\)\{save\(\);[\s\S]{0,400}location\.href='\/index\.html'/, 'the exit action saves, then leaves for the Tantalus');
  // In the host frame, a navigation to the Tantalus is lifted to the whole window (src/dlc-voice-v188.js).
  assert.match(read('src/dlc-voice-v188.js'), /HOST_PATHS = new Set\(\['\/', '\/index\.html'\]\)[\s\S]*win\.top\.location\.assign\(url\.href\)/);
});

test('RM-5-b-2 / RM-7-b: the title opens pinned expedition pages in the host frame; their bytes and saves are unchanged', () => {
  for (const [id, href] of Object.entries(EXPEDITION_FRAME_TARGETS_V188)) {
    const expected = { id, href: `${EXPEDITION_FRAME_PATH_V188}?x=${id}` };
    assert.deepEqual(framedExpeditionEntryV188({ id, href }), expected);
    assert.deepEqual(framedExpeditionEntryV188({ href }), { href: expected.href }, `${id} by its address`);
    assert.equal(expeditionFrameHrefV188(id), expected.href);
  }
  // Pages that are not pinned load the layer themselves, and open directly.
  for (const [path, id] of [['dlc/aliens-1986/index.html', 'aliens-1986'], ['dlc/fleuve-de-la-douleur/index.html', 'fleuve-de-la-douleur']]) {
    assert.match(read(path), new RegExp(`installExpeditionVoiceV188\\(window, \\{ expedition: '${id}' \\}\\)`), path);
    assert.equal(framedExpeditionEntryV188({ id, href: '/x/' }).href, '/x/');
  }
  // Earth owns local module copies so the independent source package has no /src dependency.
  const earthIndex=read('modules/alien-earth/v12/index.html'),earthUi=read('modules/alien-earth/v12/src/alien-earth-ui.js');
  assert.match(earthIndex,/<script type="module" src="src\/alien-earth-ui\.js"><\/script>/);
  const english=read('modules/alien-earth/v12/src/alien-earth-english-v12.js');
  assert.match(earthUi,/^import \{ earthLanguageV12, installEarthVoiceV12, earthFieldReportV12 \} from '\.\/alien-earth-english-v12\.js';/m);
  assert.match(earthUi,/^installEarthVoiceV12\(window,displayLanguageV12\);/m);
  assert.match(english,/^import \{ installExpeditionVoiceV188, readExpeditionLanguageV188 \} from '\.\/dlc-voice-v188\.js';/m);
  assert.match(english,/return installExpeditionVoiceV188\(win, \{ expedition: 'alien-earth', language \}\);/);
  assert.match(read('modules/alien-earth/v12/src/dlc-voice-v188.js'),/import \{ EXPEDITION_VOICE_TEXTS_V188 \} from '\.\/dlc-voice-texts-v188\.js';/);
  for(const module of ['dlc-voice-v188.js','dlc-voice-texts-v188.js'])
    assert.deepEqual(readFileSync(new URL('../modules/alien-earth/v12/src/'+module,import.meta.url)),readFileSync(new URL('../src/'+module,import.meta.url)),'Earth local module must remain byte-identical: '+module);
  assert.equal(framedExpeditionEntryV188({id:'alien-earth',href:'/x/'}).href,'/x/');
  const app = read('src/app.js');
  assert.match(app, /function launchTitleDlcV188\(entry, label, button\) \{[\s\S]*?entry = framedExpeditionEntryV188\(entry\);[\s\S]*?launchDlcExpedition\(entry\);/);
  assert.match(app, /onCovenant: \(\) => launchTitleDlcV188\(\{ id: 'covenant', href: '\/dlc\/covenant\/\?from=tantalus' \}/);
  assert.match(app, /framedExpeditionEntryV188\(\{ id: 'hors-des-ombres', href: path \}\)/);
  assert.match(app, /launchTitleDlcV188\(\{ id: 'mer-des-chagrins', href: '\/dlc\/' \}/);
  const frame = read('dlc/expedition-voice/index.html');
  assert.match(frame, /<meta name="robots" content="noindex">|noindex/);
  assert.match(frame, /<link rel="icon"[^>]+tantalus-frontier-icon-192-v68\.png/, 'the frame declares its icon (no /favicon.ico request)');
  assert.match(frame, /import \{ startExpeditionFrameV188 \} from '\/src\/dlc-voice-v188\.js';\s*startExpeditionFrameV188\(window\);/);
  // The language is the game's own key; anything else reads as French.
  const storage = value => ({ getItem: key => key === 'atf-language-v185' ? value : null });
  assert.equal(readExpeditionLanguageV188(storage('en')), 'en');
  assert.equal(readExpeditionLanguageV188(storage('de')), 'fr');
  assert.equal(readExpeditionLanguageV188({ getItem() { throw new Error('blocked'); } }), 'fr');
});

test('RM-7-b: Alien: Blackout in English is rebuilt from the reviewed page and its reviewed table, byte for byte', async () => {
  const { source, entries } = readAlienBlackoutEnglishInputsV188();
  const { html, replaced, unused } = buildAlienBlackoutEnglishV188(source, entries);
  assert.deepEqual(unused, []);
  assert.ok(replaced > 2000, `${replaced} strings`);
  assert.equal(read(ALIEN_BLACKOUT_ENGLISH_OUTPUT_V188), html);
  assert.equal('/' + ALIEN_BLACKOUT_ENGLISH_OUTPUT_V188, ALIEN_BLACKOUT_ENGLISH_PATH_V188);
  assert.match(html, /^<!doctype html>\s*<html lang="en">/i);
  // Same code, same save: only literals change, so the save key and data ids are those of the French page.
  for (const key of source.match(/localStorage\.(?:getItem|setItem)\(([^)]{1,60})\)/g) || []) assert.ok(html.includes(key), key);
  for (const script of html.match(/<script>([\s\S]*?)<\/script>/g)) new Function(script.slice(8, -9));
  for (const french of ['Retour au Tantalus', 'Commencer', 'Reprendre', 'Sauvegarde']) assert.doesNotMatch(html, new RegExp(`>\\s*${french}`), french);
  assert.ok(EXPEDITION_VOICE_TEXTS_V188['alien-blackout'].frames.some(rule => rule.language === 'en' && rule.src === ALIEN_BLACKOUT_ENGLISH_ART_PATH_PASS8));
});

test('Distribution: the voice files are admitted by exact path and bytes; the builders stay in the source tree', async () => {
  for (const path of ['src/dlc-voice-v188.js', 'src/dlc-voice-texts-v188.js', ...EXPEDITION_VOICE_PUBLIC_FILES_20261206.map(row => row.path)]) {
    assert.equal(isPublicDistributionPathV86(path), true, path);
    assert.equal(isPublicDistributionPathV86(path, { built: true }), true, path);
  }
  assert.equal(isPublicDistributionPathV86('dlc/expedition-voice', { directory: true, built: true }), true);
  assert.equal(isPublicDistributionPathV86('dlc/expedition-voice/other.html', { built: true }), false);
  for (const path of ['scripts/build-alien-blackout-english-v188.mjs', 'scripts/alien-blackout-english-v188.json', 'scripts/public-expedition-voice-20261206.mjs']) {
    assert.equal(isPublicDistributionPathV86(path), true, path);
    assert.equal(isPublicDistributionPathV86(path, { built: true }), false, path);
  }
  assert.deepEqual(await verifyExpeditionVoice20261206(new URL('../', import.meta.url).pathname), { ok: true, files: 2 });
  const sw = read('sw.js');
  for (const path of ['/src/dlc-voice-v188.js', '/src/dlc-voice-texts-v188.js']) assert.equal(sw.split(`'${path}'`).length, 2, path);
});

// ---------------------------------------------------------------- XT-250-a and the dev launcher
test('XT-250-a: Xeno Trials stays in the main game and has its standalone edition, with its own save and a build-only CI', () => {
  assert.match(read('index.html'), /xeno|XENO/, 'the main game keeps its Xeno Trials');
  const page = read('xeno-trials.html');
  assert.match(page, /src\/xeno-trials-standalone\.js/);
  assert.equal(STANDALONE_TRIALS_STORAGE_KEY, 'atf:xeno-trials:standalone:v1');
  assert.doesNotMatch(STANDALONE_TRIALS_STORAGE_KEY, /^atf-save|atf-profile/);
  const workflow = read('.github/workflows/xeno-trials-standalone-v207.yml');
  assert.match(workflow, /contents: read/);
  // Commands and actions only (comments and step names describe them): no push, no deployment, no secret.
  const steps = workflow.split('\n').filter(line => !/^\s*(?:#|-?\s*name:)/.test(line)).join('\n');
  assert.doesNotMatch(steps, /git push|deploy|vercel|gh-pages|pages@|contents: write|secrets\.|id-token/i);
  assert.deepEqual([...workflow.matchAll(/uses: ([\w-]+\/[\w-]+)@/g)].map(match => match[1]), ['actions/checkout', 'actions/setup-node', 'actions/upload-artifact']);
  const pkg = JSON.parse(read('package.json'));
  assert.ok(pkg.scripts['build:trials'] && pkg.scripts['check:trials:built']);
  assert.equal(pkg.scripts['test:review-decisions-d:v188'], 'node --test scripts/verify-review-decisions-d-20261206-v188.mjs');
});

test('Dev launcher: it starts in the game\'s saved language and takes a language chosen inside a session back', () => {
  const launcher = read('devtools/dev-launcher-v188.js'), session = read('devtools/dev-session-v188.js');
  assert.match(launcher, /readGameLanguageV188 = \(\) => \{ try \{ return globalThis\.localStorage\?\.getItem\('atf-language-v185'\) === 'en'/);
  assert.match(launcher, /let prefs = \{ language: readGameLanguageV188\(\)/);
  assert.match(launcher, /DEV_SESSION_KEY_V188\) \|\| 'null'\)\?\.storage\?\.\['atf-language-v185'\]/);
  assert.match(session, /export function exitSession\(\) \{[\s\S]{0,400}sessionStorage\.setItem\('atf-dev-launcher-prefs-v188', JSON\.stringify\(\{ \.\.\.prefs, language \}\)\)/);
});
