// V188 — owner decisions of 2026-12-06 (review C: title, DLC menu, player screens, « La route du dépôt », CIN-A-1).
//  1. every DLC entry is grouped in the EXTENSIONS / DLC sub-menu of the title (one title entry opens it; callbacks,
//     ids and saves kept; keyboard, gamepad and the way back);   2. RM-7 — Alien: Blackout in the DLC menu (exact build
//     admission of its wrapper page);   3. Q-R5 — compact title menu, footer hidden while a menu is open;
//  4. RM-5-c — « ESCOUADE » (EN « SQUAD ») instead of « ESCOUADE IA »;   5. RM-5-b — expeditions page in the universe's
//     voice, the fan-work notice moved to a credits line;   6. Q-IF-4-b — « La route du dépôt » gets its own exterior
//     geometry (road, wrecks, pylons, puddles, cover, depot gate): logical access, physical passage, arrivals, round trip
//     and resume;   7. CIN-A-1 — Grue's drawn placeholder portrait in cin-a-anneau.
// Fixtures: a declared DOM/RAF host for the title controller (ids copied from index.html); the production GameEngine in
// Node (scripts/engine-host-v188.mjs) on the mission's own level (LEVEL_SEEDS, seed 7). Declared injections: the player
// placed next to a step (as in verify-added-missions-v188), health kept full during the walks, enemies cleared to close
// the patrol branch, a resume capture fed back to a fresh engine, one saved x moved past the gate to test the clamp.
// The walks themselves use the real movement keys and the jump key. Values marked [PROPOSÉ] in the sources.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fixture, tick } from './engine-host-v188.mjs';
import { CAMPAIGNS, WORLDS, LEVEL_SEEDS } from '../src/content.js';
import { buildMissionLevelV52 } from '../src/mission-levels-v52.js';
import { TitleScreenController, DLC_MENU_ENTRIES_V188 } from '../src/title-screen-v61.js';
import { ADDED_MISSION_SPECS_V188 } from '../src/added-missions-v188.js';
import { ROUTE_DEPOT_ROAD_SLOTS_V188, ROUTE_DEPOT_WRECKS_V188, routeDepotRoadLayoutV188, drawRouteDepotSetPiecesV188,
  drawRouteDepotRoadV188, drawRouteDepotPropV188 } from '../src/route-depot-exterior-v188.js';
import { getPlaceholderPortraitV188 } from '../src/placeholder-portraits-v188.js';
import { cinematicSpeakerPortraitKindV188, CINEMATICS_V188 } from '../src/story-cinematics-v188.js';
import { ADDED_CINEMATICS_V188 } from '../src/added-cinematics-v188.js';
import { EN_CATALOG_V185 } from '../src/i18n-en-catalog-v185.js';
import { currentLanguageV185, setLanguageV185 } from '../src/i18n-v185.js';
import { ALIEN_BLACKOUT_PUBLIC_ART_PASS8 } from './public-alien-blackout-art-pass8.mjs';
import { isPublicDistributionPathV86 } from './verify-public-release-v86.mjs';
import { MER_CATALOG_20261125 } from './mer-des-chagrins-admission-20261125.mjs';
import { MER_CATALOG_20261206, MER_CATALOG_SUCCESSORS_20261206 } from './mer-des-chagrins-catalog-20261206.mjs';
import { createHash } from 'node:crypto';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const centre = actor => actor.x + actor.w / 2;

// ---------------------------------------------------------------- title fixture (declared DOM host)
class NodeFixture extends EventTarget {
  constructor(tag, document) {
    super(); this.tagName = tag.toUpperCase(); this.ownerDocument = document; this.children = []; this.dataset = {}; this.attributes = {};
    this.hidden = false; this.disabled = false; this.textContent = ''; this.className = ''; this.classList = { add() {}, remove() {} };
  }
  append(...nodes) { for (const node of nodes) { node.parent = this; this.children.push(node); } }
  prepend(...nodes) { this.children.unshift(...nodes); }
  replaceChildren(...nodes) { this.children = []; this.append(...nodes); this.textContent = nodes.map(node => node.textContent).join(' '); }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return this.attributes[name] ?? null; }
  focus() { this.ownerDocument.activeElement = this; }
  scrollIntoView() {}
  click() { if (!this.disabled) { const event = new Event('click'); event.detail = 1; this.dispatchEvent(event); } }
}
const key = (code, extra = {}) => ({ code, preventDefault() {}, stopPropagation() {}, stopImmediatePropagation() {}, ...extra });
const pad = (pressed = []) => ({ index: 0, id: 'fixture-pad', mapping: 'standard', connected: true, axes: [0, 0],
  buttons: Array.from({ length: 16 }, (_, index) => ({ pressed: pressed.includes(index), value: pressed.includes(index) ? 1 : 0 })) });
function titleFixture(t) {
  const names = ['document', 'addEventListener', 'removeEventListener', 'requestAnimationFrame', 'cancelAnimationFrame'];
  const descriptors = new Map(names.map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)]));
  const target = new EventTarget(), frames = new Map(); let serial = 0;
  const document = Object.assign(new EventTarget(), { hidden: false, activeElement: null, hasFocus: () => true });
  document.createElement = tag => new NodeFixture(tag, document);
  document.documentElement = document.createElement('html');
  Object.assign(globalThis, { document, addEventListener: target.addEventListener.bind(target), removeEventListener: target.removeEventListener.bind(target),
    requestAnimationFrame: callback => { frames.set(++serial, callback); return serial; }, cancelAnimationFrame: id => frames.delete(id) });
  const ids = ['title-start', 'title-menu', 'title-continue', 'title-new', 'title-dlc', 'title-forge', 'title-options', 'title-profile-status', 'title-live-status',
    'title-recovery-warning', 'title-resume-context-v89', 'title-dlc-menu', 'title-dlc-back', ...DLC_MENU_ENTRIES_V188];
  const nodes = new Map(ids.map(id => { const node = document.createElement(id === 'title-expeditions' ? 'a' : 'button'); node.id = id; return [id, node]; }));
  const heading = document.createElement('p'); heading.className = 'title-dlc-heading';
  nodes.get('title-dlc-menu').querySelector = selector => selector === '.title-dlc-heading' ? heading : null;
  const root = document.createElement('section'); root.querySelector = selector => nodes.get(selector.slice(1)) || null;
  const save = { profile: 1, createdAt: 100, statistics: { playSeconds: 12 }, clock: { day: 2, hour: 8 }, scene: 'hub' };
  const original = JSON.stringify(save), calls = [];
  const title = new TitleScreenController({ root, app: document.createElement('main'), getSave: () => save, onContinue: () => calls.push('continue'),
    onAliens1986: () => calls.push('aliens1986'), onCovenant: () => calls.push('covenant'), onRiverOfPain: () => calls.push('river'), onAlienEarth: () => calls.push('earth'),
    onHorsDesOmbres: () => calls.push('hors-des-ombres'), onDlcExpedition: id => calls.push('expedition:' + id), onBlackout: () => calls.push('blackout') });
  t.after(() => {
    title.dispose(); assert.equal(JSON.stringify(save), original, 'title navigation preserves the campaign');
    for (const [name, descriptor] of descriptors) descriptor ? Object.defineProperty(globalThis, name, descriptor) : delete globalThis[name];
  });
  title.show(); title.openMenu();
  return { title, document, nodes, heading, calls, root };
}

// ---------------------------------------------------------------- 1. the DLC menu
test('DLC menu: the title keeps one EXTENSIONS entry; every DLC lives in the sub-menu with its own callback', t => {
  const html = read('index.html');
  const mainMenu = html.match(/<nav id="title-menu"[\s\S]*?<\/nav>/)?.[0] || '';
  const dlcMenu = html.match(/<nav id="title-dlc-menu"[\s\S]*?<\/nav>/)?.[0] || '';
  assert.ok(mainMenu && dlcMenu, 'both menus are in index.html');
  assert.deepEqual([...mainMenu.matchAll(/id="(title-[a-z0-9-]+)"/g)].map(match => match[1]).filter(id => id !== 'title-menu'),
    ['title-continue', 'title-new', 'title-dlc', 'title-forge', 'title-options']);
  assert.match(mainMenu, /id="title-dlc"[^>]*aria-controls="title-dlc-menu"/);
  for (const id of [...DLC_MENU_ENTRIES_V188, 'title-dlc-back']) assert.match(dlcMenu, new RegExp(`id="${id}"`), id);
  assert.match(dlcMenu, /<nav id="title-dlc-menu"[^>]*hidden/);
  assert.match(dlcMenu, /id="title-expeditions" href="\/dlc\/"/, 'Sea of Sorrows keeps its page');

  const { title, document, nodes, calls, root } = titleFixture(t);
  assert.equal(title.state, 'menu'); assert.equal(root.dataset.state, 'menu');
  assert.deepEqual(title.menuButtons().map(node => node.id), ['title-continue', 'title-new', 'title-dlc', 'title-forge', 'title-options']);
  // Keyboard: down twice to EXTENSIONS, Enter opens the sub-menu with focus on its first entry.
  title.handleKeydown(key('ArrowDown')); title.handleKeydown(key('ArrowDown'));
  assert.equal(document.activeElement.id, 'title-dlc');
  title.handleKeydown(key('Enter'));
  assert.equal(title.state, 'dlc'); assert.equal(root.dataset.state, 'dlc');
  assert.equal(nodes.get('title-dlc-menu').hidden, false); assert.equal(nodes.get('title-menu').hidden, true);
  assert.deepEqual(title.menuButtons().map(node => node.id), [...DLC_MENU_ENTRIES_V188, 'title-dlc-back']);
  assert.equal(document.activeElement.id, 'title-dlc-avp');
  title.handleKeydown(key('End')); assert.equal(document.activeElement.id, 'title-dlc-back');
  title.handleKeydown(key('ArrowDown')); assert.equal(document.activeElement.id, 'title-dlc-avp', 'focus wraps');
  title.handleKeydown(key('Tab', { shiftKey: true })); assert.equal(document.activeElement.id, 'title-dlc-back');
  // Escape returns to the main menu with focus on EXTENSIONS; RETOUR does the same.
  title.handleKeydown(key('Escape'));
  assert.equal(title.state, 'menu'); assert.equal(document.activeElement.id, 'title-dlc'); assert.equal(nodes.get('title-dlc-menu').hidden, true);
  title.handleKeydown(key('Enter')); title.handleKeydown(key('End')); title.handleKeydown(key('Enter'));
  assert.equal(title.state, 'menu', 'RETOUR closes the sub-menu');
  // Gamepad: A opens, down moves, B returns; a held button does not repeat.
  title.focusButton(nodes.get('title-dlc'));
  title.pollGamepads([pad()]); title.pollGamepads([pad([0])]); assert.equal(title.state, 'dlc');
  title.pollGamepads([pad()]); title.pollGamepads([pad([13])]); assert.equal(document.activeElement.id, 'title-dlc-isolation');
  title.pollGamepads([pad([13])]); assert.equal(document.activeElement.id, 'title-dlc-isolation', 'held direction does not skip');
  title.pollGamepads([pad()]); title.pollGamepads([pad([1])]); assert.equal(title.state, 'menu'); assert.equal(document.activeElement.id, 'title-dlc');
  // Each entry calls its own handler, with its id.
  const expected = { 'title-dlc-avp': 'expedition:avp-2004', 'title-dlc-isolation': 'expedition:alien-isolation', 'title-river-of-pain': 'river',
    'title-aliens1986': 'aliens1986', 'title-alien-earth': 'earth', 'title-covenant': 'covenant', 'title-hors-des-ombres': 'hors-des-ombres', 'title-blackout': 'blackout' };
  for (const [id, call] of Object.entries(expected)) {
    title.resumeInput?.(); title.state = 'menu'; root.hidden = false; title.openDlcMenu();
    calls.length = 0; nodes.get(id).click(); assert.deepEqual(calls, [call], id);
  }
});

test('DLC menu: names and short lines in the universe voice, FR and EN', async t => {
  const previous = currentLanguageV185();
  try {
    for (const [language, heading, avp, back] of [['fr', 'EXTENSIONS · DLC', 'AVP · SOUS LA GLACE', 'RETOUR'], ['en', 'EXPANSIONS · DLC', 'AVP · UNDER THE ICE', 'BACK']]) await t.test(language, st => {
      setLanguageV185(language, { document: null, storage: null, persist: false });
      const { title, nodes, heading: node } = titleFixture(st);
      title.openDlcMenu();
      assert.equal(node.textContent, heading, language);
      assert.equal(nodes.get('title-dlc-avp').children[0].textContent, avp, language);
      assert.equal(nodes.get('title-dlc-back').children[0].textContent, back, language);
      for (const id of DLC_MENU_ENTRIES_V188) {
        const [name, line] = nodes.get(id).children.map(child => child.textContent);
        assert.ok(name && line, `${language}:${id} has a name and a line`);
        assert.doesNotMatch(`${name} ${line}`, /\bv?\d+\.\d+(\.\d+)?\b|non officiel|unofficial|prototype|version/i, `${language}:${id}`);
      }
    });
  } finally { setLanguageV185(previous, { document: null, storage: null, persist: false }); }
});

// ---------------------------------------------------------------- 2. RM-7 Alien: Blackout
test('RM-7: Alien: Blackout opens from the DLC menu through its wrapper page, admitted by exact path', () => {
  const app = read('src/app.js');
  assert.match(app, /const BLACKOUT_EXPEDITION_V188 = Object\.freeze\(\{ id: 'alien-blackout', href: '\/dlc\/alien-blackout\/expedition\.html' \}\);/);
  assert.match(app, /onBlackout: \(\) => launchTitleDlcV188\(BLACKOUT_EXPEDITION_V188/);
  assert.match(app, /onDlcExpedition: \(id\) => launchTitleDlcV188\(expeditionById\(id\)/);
  assert.ok(existsSync(new URL('../dlc/alien-blackout/expedition.html', import.meta.url)));
  const wrapper = read('dlc/alien-blackout/expedition.html');
  assert.match(wrapper, /<iframe id="alien-blackout-game" src="\.\/visual-pass8\.html"/);
  assert.match(wrapper, /href="\.\.\/\.\.\/"/, 'the way back to the Tantalus title');
  assert.match(wrapper, /app\.save\(true\)/, 'a running link is saved through its own contract before leaving');
  assert.match(wrapper, /<footer id="blackout-credits"/, 'the fan-work notice sits in a credits footer');
  assert.deepEqual(ALIEN_BLACKOUT_PUBLIC_ART_PASS8.map(row => row.path).sort(), ['dlc/alien-blackout/art-pass8/screenwide.png', 'dlc/alien-blackout/expedition.html', 'dlc/alien-blackout/index.html', 'dlc/alien-blackout/visual-pass8-en.html', 'dlc/alien-blackout/visual-pass8.html']);
  for (const { path } of ALIEN_BLACKOUT_PUBLIC_ART_PASS8) assert.equal(isPublicDistributionPathV86(path), true, path);
  for (const path of ['dlc/alien-blackout/README.md', 'dlc/alien-blackout/src/main.js', 'dlc/alien-blackout/tests/run.mjs'])
    assert.equal(isPublicDistributionPathV86(path), false, `${path} stays source only`);
  const index = read('index.html');
  assert.match(index, /id="title-blackout"/);
});

// ---------------------------------------------------------------- 3. Q-R5 compact title
test('Q-R5: compact menu; the footer is hidden while the main menu or the DLC menu is open (1280×720, 390×844)', () => {
  const css = read('title-screen-v61.css');
  for (const state of ['menu', 'dlc']) for (const selector of ['.title-profile-status', '.title-build', '.title-orbit-label-v188'])
    assert.ok(css.includes(`.title-screen[data-state='${state}'] ${selector}`), `${state} hides ${selector}`);
  assert.match(css, /\.title-screen\[data-state='dlc'\] \.title-divider \{\s*display: none;/);
  assert.match(css, /\.title-dlc-menu \{/);
  assert.match(css, /@media \(max-height: 620px\)/);
});

// ---------------------------------------------------------------- 4. RM-5-c
test('RM-5-c: the squad panel reads « ESCOUADE » (EN « SQUAD »)', () => {
  const runtime = read('src/game-v52-runtime.js');
  assert.match(runtime, /ctx\.fillText\('ESCOUADE', /);
  assert.doesNotMatch(runtime, /fillText\('ESCOUADE IA'/);
  assert.equal(EN_CATALOG_V185.ESCOUADE, 'SQUAD');
});

// ---------------------------------------------------------------- 5. RM-5-b
test('RM-5-b: the expeditions page speaks in the universe voice; the fan-work notice is a credits line (FR/EN)', () => {
  const page = read('dlc/index.html');
  for (const production of [/Version de travail/, /Édition visuelle/, /Adaptation non officielle/, /VOIR LES SPRITES/, /VERSION ORIGINALE/, /fichier autonome 0\.10\.0/])
    assert.doesNotMatch(page, production);
  assert.match(page, /<p class="credits" data-en="Credits · fan work after the novel by James A\. Moore, not affiliated with the rights holders\.">Crédits · œuvre de fan d’après le roman de James A\. Moore, sans lien avec les ayants droit\.<\/p>/);
  assert.match(page, /localStorage\.getItem\('atf-language-v185'\) === 'en'/);
  for (const match of page.matchAll(/<(p|h1|h2|li|a)\b[^>]*class="(status|action[^"]*|save-note)"[^>]*>/g)) assert.match(match[0], /data-en="/, match[0]);
  const menu = read('src/dlc-menu.js');
  assert.doesNotMatch(menu, /meta\.textContent = `\$\{text\.film\} · v\$\{/);
});

test('RM-5-b: the rewritten expeditions page is admitted by an additive successor of the published Mer catalogue pin', () => {
  const bytes = readFileSync(new URL('../dlc/index.html', import.meta.url));
  assert.equal(bytes.length, MER_CATALOG_20261206.sizeBytes);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), MER_CATALOG_20261206.sha256);
  assert.equal(MER_CATALOG_SUCCESSORS_20261206['dlc/index.html'].previousSha256, MER_CATALOG_20261125.sha256);
  assert.equal(MER_CATALOG_20261125.sha256, 'c45eb662f43c4af95e0a3e274ab38d43bb0946f81debe3747ed7c731b998f262', 'the published pin keeps its bytes');
  for (const caller of ['scripts/build.mjs', 'scripts/verify-public-release-v86.mjs', 'scripts/build-dev-tools-v188.mjs', 'scripts/verify-dev-tools-v188.mjs'])
    assert.match(read(caller), /catalog: MER_CATALOG_20261206/, caller);
});

// ---------------------------------------------------------------- 6. Q-IF-4-b the depot road
async function road(extra = {}) {
  const campaign = CAMPAIGNS.find(entry => entry.id === 'story-route-depot'), world = WORLDS.find(entry => entry.id === campaign.worldId);
  const missionLevel = buildMissionLevelV52({ campaign, world, levelSeeds: LEVEL_SEEDS });
  const run = await fixture({ campaign, seed: 7, options: { world, missionLevel, narrativeArchiveSave: {}, ...extra } });
  const engine = run.engine, p = engine.addedMissionV188.places;
  const place = x => Object.assign(engine.player, { x: x - engine.player.w / 2, y: p.floorY - engine.player.h, vx: 0, vy: 0, grounded: true, depthZ: 0, facing: 1 });
  const use = fraction => { place(p.at(fraction)); const ok = engine.interact(engine.player); tick(engine, .2); return ok; };
  const hold = (fraction, seconds) => { place(p.at(fraction)); engine.interact(engine.player); engine.keys.add('KeyE');
    for (let s = 0; s < seconds + .3 && engine.addedMissionV188.runtime.holding; s += .1) { engine.player.health = engine.player.maxHealth || 100; place(p.at(fraction)); tick(engine, .1); }
    engine.keys.delete('KeyE'); };
  const phase = () => engine.addedPhaseV188()?.id;
  /** Real walk: movement key held, jump pressed in front of a wreck. Returns the x reached. */
  const walk = (direction, toX, seconds = 60) => {
    const pl = engine.player, codes = direction > 0 ? ['ArrowRight', 'KeyD'] : ['ArrowLeft', 'KeyA'];
    for (const code of codes) engine.keys.add(code);
    for (let s = 0; s < seconds && (direction > 0 ? pl.x < toX : pl.x > toX); s += 1 / 30) {
      pl.health = pl.maxHealth || 100;
      const gap = cover => direction > 0 ? cover.x - (pl.x + pl.w) : pl.x - (cover.x + cover.w);
      if (pl.grounded && engine.covers.some(cover => !cover.destroyed && gap(cover) < 40 && gap(cover) > -4)) engine.setHeldGameplayKeyV77('Space', true);
      tick(engine, 1 / 30); engine.setHeldGameplayKeyV77('Space', false);
    }
    for (const code of codes) engine.keys.delete(code);
    tick(engine, .3); return pl.x;
  };
  return { ...run, engine, p, place, use, hold, phase, walk };
}

test('Q-IF-4-b: the road layout — named slots, wrecks clear of the steps, the gate past the grille [PROPOSÉ]', () => {
  assert.deepEqual(ROUTE_DEPOT_ROAD_SLOTS_V188, ['route-depot-road', 'route-depot-pylon', 'route-depot-puddle', 'route-depot-wreck-cart', 'route-depot-wreck-truck',
    'route-depot-wreck-crawler', 'route-depot-marker', 'route-depot-fence-cut', 'route-depot-vent-grate', 'route-depot-culvert', 'route-depot-gate']);
  const layout = routeDepotRoadLayoutV188({ floorY: 636, x0: 55, x1: 5045 }), spec = ADDED_MISSION_SPECS_V188['story-route-depot'];
  const steps = spec.phases.flatMap(phase => phase.steps.flatMap(step => [layout.at(step.at), ...(Number.isFinite(step.exitAt) ? [layout.at(step.exitAt)] : [])]));
  assert.equal(layout.wrecks.length, ROUTE_DEPOT_WRECKS_V188.length);
  for (const wreck of layout.wrecks) {
    assert.ok(wreck.h <= 46, `${wreck.id} jumpable`);
    for (const x of [...steps, 180, 340]) assert.ok(Math.abs(wreck.x + wreck.w / 2 - x) >= 150, `${wreck.id} clear of ${x}`);
  }
  assert.ok(layout.gate.x > layout.at(.9) + 60 + 34, 'the gate stands past the grille objective');
  assert.ok(layout.pylons.length >= 4 && layout.puddles.length >= 6);
  const calls = [], ctx = new Proxy({ save() {}, restore() {}, createRadialGradient: () => ({ addColorStop() {} }) }, { get: (object, name) => name in object ? object[name] : (...args) => calls.push(name) });
  assert.equal(drawRouteDepotSetPiecesV188(ctx, layout, { time: 2 }), true);
  assert.equal(drawRouteDepotRoadV188(ctx, layout, { time: 2, reducedMotion: true }), true);
  for (const art of ['route-depot-wreck-cart', 'route-depot-wreck-truck', 'route-depot-wreck-crawler', 'route-depot-gate']) assert.equal(drawRouteDepotPropV188(ctx, art, 0, 636, 46, 100), true, art);
  assert.equal(drawRouteDepotPropV188(ctx, 'cover', 0, 636, 46, 100), false, 'other props stay with the engine');
  assert.ok(calls.length > 100);
});

test('Q-IF-4-b: one road replaces the interior storeys; every interactive object is on it, clear of the steps', async () => {
  const run = await road(), { engine, p } = run;
  assert.equal(engine.addedMissionV188.id, 'story-route-depot', 'mission id kept');
  assert.deepEqual(engine.addedMissionV188.spec.phases.map(phase => phase.id), ['tracks', 'fence', 'patrol', 'grille'], 'objectives kept');
  assert.deepEqual(engine.platforms.map(platform => [platform.id, platform.y, platform.floor]), [['route-depot-road-v188', 636, true]]);
  for (const list of ['ladders', 'lifts', 'doors', 'vents', 'hazards', 'rearEntrancesV130']) assert.equal(engine[list].length, 0, list);
  assert.equal(engine.destructibleSceneryV130?.objects?.length || 0, 0, 'no interior scenery on the road');
  assert.deepEqual(engine.walls.map(wall => wall.id), ['route-depot-gate-v188']);
  assert.deepEqual(engine.covers.map(cover => cover.art), ROUTE_DEPOT_WRECKS_V188.map(entry => entry.art));
  assert.deepEqual([p.x0, p.x1, p.floorY], [95, 5005, 636], 'places computed on the road, same extent as the template deck');
  const steps = engine.addedMissionV188.spec.phases.flatMap(phase => phase.steps.map(step => p.at(step.at)));
  for (const item of [engine.weaponPickup, engine.toolPickup, engine.archiveTerminal, engine.powerNode, ...engine.supplies, ...engine.evidenceActorsV132].filter(Boolean)) {
    assert.equal(Math.round(item.y + item.h), 636, `${item.id} stands on the road`);
    assert.ok(item.x + item.w < engine.routeDepotRoadV188.walkEnd, `${item.id} before the gate`);
    for (const x of steps) assert.ok(Math.abs(item.x + item.w / 2 - x) > 150, `${item.id} clear of the step at ${x}`);
  }
  assert.ok(engine.objective.x + engine.objective.w < engine.routeDepotRoadV188.walkEnd, 'the grille objective is reachable');
  assert.equal(engine.routeDepotExteriorV188(), true);
  // The zone line names the road, never the colony template's interior zones.
  assert.equal(engine.missionLocalZoneV121().id, 'route-depot-road');
  run.place(p.at(.46)); assert.equal(engine.missionLocalZoneV121().id, 'route-depot-fence');
  run.place(p.at(.9)); assert.equal(engine.missionLocalZoneV121().id, 'route-depot-gate');
  assert.match(engine.missionLocalZoneV121().label, /^Cocyte · /);
  engine.stop?.();
});

test('Q-IF-4-b: physical passage on foot — spawn to the gate and back, over every wreck, the gate shut', async () => {
  const run = await road(), { engine, p, walk } = run, start = engine.player.x;
  assert.ok(Math.abs(centre(engine.player) - p.drop) < 60, 'arrival at the spawn');
  const reached = walk(1, 4800, 90);
  assert.ok(reached + engine.player.w <= engine.routeDepotRoadV188.walkEnd + 1 && reached > p.at(.9), `stopped by the gate after the grille (${Math.round(reached)})`);
  assert.equal(Math.round(engine.player.y + engine.player.h), 636); assert.equal(engine.player.alive, true);
  const back = walk(-1, start, 90);
  assert.ok(back <= start + 2, `walked back to the spawn (${Math.round(back)})`);
  assert.equal(engine.mission.state, 'active');
  engine.stop?.();
});

test('Q-IF-4-b: both approaches, the arrival beyond the ditch, the grille and resume from a capture', async () => {
  const run = await road(), { engine, p, use, hold, phase } = run;
  use(.12); use(.24); assert.equal(phase(), 'fence');
  use(.38); use(.46); assert.equal(phase(), 'patrol');
  const capture = engine.captureResumeState();
  assert.equal(capture.addedMissionV188.checkpoint, 'story-route-depot-patrol');
  hold(.56, 3); assert.equal(phase(), 'grille');
  assert.ok(Math.abs(centre(engine.player) - p.at(.8)) < 4, 'the ditch comes out on the road beyond the patrol');
  assert.ok(!engine.covers.some(cover => engine.player.x < cover.x + cover.w && engine.player.x + engine.player.w > cover.x), 'not inside a wreck');
  hold(.9, 4); assert.equal(engine.addedMissionV188.finished, true);
  assert.equal(engine.addedMissionResultV188().record.approach, 'drain');
  engine.stop?.();
  // Resume: a fresh engine from the capture lands on the road at the patrol checkpoint, with the road built.
  const resumed = await road({ resumeState: capture });
  assert.equal(resumed.engine.lastResumeResult?.applied, true);
  assert.equal(resumed.phase(), 'patrol');
  assert.equal(Math.round(resumed.engine.player.y + resumed.engine.player.h), 636);
  assert.equal(resumed.engine.platforms.length, 1); assert.equal(resumed.engine.walls[0].id, 'route-depot-gate-v188');
  resumed.engine.stop?.();
  // A checkpoint x saved past the gate (old interior deck) is brought back on the walkable road.
  const far = structuredClone(capture); far.addedMissionV188.x = 4990;
  const clamped = await road({ resumeState: far });
  assert.ok(clamped.engine.player.x + clamped.engine.player.w < clamped.engine.routeDepotRoadV188.walkEnd, 'clamped before the gate');
  clamped.engine.stop?.();
  // The other branch: walking on draws the patrol between the ditch mouth and the gate.
  const other = await road();
  other.use(.12); other.use(.24); other.use(.38); other.use(.46);
  other.place(other.p.at(.63)); tick(other.engine, .3);
  const patrol = other.engine.enemies.filter(enemy => enemy.addedMissionV188?.tag === 'patrol');
  assert.equal(patrol.length, 3);
  for (const enemy of patrol) assert.ok(enemy.x + enemy.w < other.engine.routeDepotRoadV188.walkEnd, 'the patrol stands on the walkable road');
  for (const enemy of patrol) other.engine.defeatEnemy(enemy, other.engine.player);
  tick(other.engine, .3); assert.equal(other.phase(), 'grille');
  assert.equal(other.engine.addedMissionResultV188().record.approach, 'fence');
  other.engine.stop?.();
});

// ---------------------------------------------------------------- 7. CIN-A-1
test('CIN-A-1: Grue speaks in cin-a-anneau with her radio portrait and retains her drawn fallback', () => {
  const lines = (CINEMATICS_V188['cin-a-anneau']?.shots || []).map(shot => shot.line).filter(Boolean);
  assert.ok(ADDED_CINEMATICS_V188['cin-a-anneau'], 'cin-a-anneau is an added cinematic');
  const grue = lines.filter(line => /^GRUE/.test(line.speaker || ''));
  assert.ok(grue.length >= 1, 'Grue has a line in cin-a-anneau');
  for (const line of grue) {
    assert.equal(getPlaceholderPortraitV188(line.speaker)?.id, 'placeholder-grue', line.speaker);
    assert.equal(cinematicSpeakerPortraitKindV188(line), 'grue-radio-portrait');
  }
});
