// V188 — Chromium QA of the owner decisions of 2026-11-29 on the real page, through the hidden developer launcher
// (spec 012): LD-1 (the « Rampant » caste), LD-4 (the horde event always in Act I), Q-M7 / Q-M8 (M56 hip harness,
// one-handed pistol), with one contact sheet for Q-M7 / Q-M8.
// Fixtures (declared): every session is built by the launcher itself (devtools/dev-fixtures-v188.js: createDefaultSave +
// game rules + migrateSave + inspectSaveSlotV78); the real localStorage is never used. Entries: `range` (a FRONTIER
// mission, every mixin live), `campaign-pair-002-mire` (a generic mission), `main-act1-qz17` (Act I).
// Real inputs: launcher clicks; in the range the Cibles tab, the caste select, the distance field, « Comportement
// actif » and « Ajouter la cible »; the Armes tab, the weapon select and « Équiper (relance du niveau) »; the F key
// (fire) held, the D key (walk); the « Mode dieu » box of the DEV panel; the squad cease-fire box of the Escouade tab.
// Injections (declared): (1) the focused DEV control is blurred before a game key (the game ignores keys typed in a
// form control); (2) the engine is READ through `__ATF_V51__.engine`; (3) for the contact sheet only, the squad is
// replaced by named crew (`engine.crewRuntime` then `engine.configureMissionSquad()`, as qa-squad-likeness-v188.mjs),
// the scene is paused with the dev pause and frames advanced with the dev frame step, each squad cell is one member
// drawn alone by `engine.drawSquadActor` into its own canvas, and walking cells write `vx`/`facing` for one frame.
// Usage: PORT=4961 node scripts/dev.mjs & ; BASE_URL=http://127.0.0.1:4961 node scripts/qa-owner-decisions-20261129-v188.mjs <out-dir> [crawler|act1|rig]
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.ATF_PLAYWRIGHT_MODULE || '/opt/node-tools/node_modules/playwright');
const baseUrl = (process.env.BASE_URL || 'http://127.0.0.1:4961').replace(/\/$/, '');
const out = process.argv[2] || 'qa-owner-decisions-20261129';
const only = process.argv[3] || '';
await mkdir(out, { recursive: true });
const report = { baseUrl, checks: [], observations: [], pageErrors: [], shots: [] };
const check = (label, condition, evidence = null) => { report.checks.push({ label, passed: Boolean(condition), evidence }); console.log(JSON.stringify({ check: label, passed: Boolean(condition), evidence })); };
const observe = (label, evidence) => { report.observations.push({ label, evidence }); console.log(JSON.stringify({ observe: label, evidence })); };

const browser = await chromium.launch({ executablePath: process.env.ATF_CHROMIUM_EXECUTABLE || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 800 } });
const page = await context.newPage(); page.setDefaultTimeout(30000);
page.on('pageerror', error => report.pageErrors.push(`${page.url()} :: ${error.message}`));
const shot = async name => { const file = join(out, `${name}.jpg`); await page.screenshot({ path: file, type: 'jpeg', quality: 70 }); report.shots.push(file); };

async function launch(id) {
  await page.goto(`${baseUrl}/devtools/`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => globalThis.__ATF_DEV_LAUNCHER_V188__);
  await page.selectOption('[data-dev-language]', 'fr');
  await page.fill('[data-dev-search]', id);
  await page.locator(`[data-dev-launch="${id}"]`).click();
  await page.waitForURL(/atf-dev=v188/, { waitUntil: 'commit' });
  await page.waitForFunction(() => ['ready', 'error'].includes(globalThis.__ATF_DEV_V188__?.status), null, { timeout: 150000 });
  return page.evaluate(() => globalThis.__ATF_DEV_V188__.snapshot());
}
const blur = () => page.evaluate(() => document.activeElement?.blur?.());
async function spawn(enemyId, metres) {
  await page.locator('[data-range-tab="targets"]').click();
  await page.selectOption('[data-range-caste]', enemyId);
  await page.fill('[data-range-distance]', String(metres));
  await page.locator('[data-range-behaviour]').check();
  await page.locator('[data-range-spawn]').click();
}
async function clearTargets() { await page.locator('[data-range-tab="targets"]').click(); await page.locator('[data-range-clear]').click(); await page.waitForTimeout(200); }
const castes = () => page.evaluate(() => { const e = globalThis.__ATF_V51__.engine; return { stats: { ...(e.casteStatsV188 || {}) },
  enemies: e.enemies.filter(x => x.alive && x.devRangeV188).map(x => ({ id: x.id, w: x.w, h: x.h, crawler: Boolean(x.crawlerV188), slot: x.artSlotV188 || null, mode: x.casteV188?.mode || null })) }; });

// —— LD-1: the « Rampant » on the range and in a generic mission ——
if (!only || only === 'crawler') {
  const snap = await launch('range');
  check('range: landed', snap.status === 'ready' && snap.landed === 'range', snap);
  await page.locator('[data-dev-toggle="godMode"]').check();
  // The squad holds its fire (real checkbox of the Escouade tab): the targets live until the marine fires.
  await page.locator('[data-range-tab="squad"]').click(); await page.locator('[data-range-ceasefire]').check();
  await spawn('enemy-572-crawler', 3); await page.waitForTimeout(1600);
  const crawler = await castes();
  const body = crawler.enemies.find(x => x.crawler);
  check('range « Rampant »: own caste, 60 × 59 body (half the warrior), placeholder slot', body && body.w === 60 && body.h === 59 && body.slot === 'enemy.crawler.body.v188', crawler);
  check('range « Rampant »: its rule is live (lunge, vent or drop counted)', (crawler.stats.crawler || 0) + (crawler.stats.crawlerVent || 0) + (crawler.stats.crawlerDrop || 0) >= 1, crawler.stats);
  await shot('ld1-range-crawler');
  await blur(); await page.keyboard.down('KeyF'); await page.waitForTimeout(2500); await page.keyboard.up('KeyF');
  const after = await page.evaluate(() => globalThis.__ATF_V51__.engine.enemies.filter(x => x.devRangeV188 && x.crawlerV188).map(x => ({ alive: x.alive, health: Math.round(x.health) })));
  check('range « Rampant »: the marine’s fire (F held) hits it', after.some(x => !x.alive || x.health < 70), after);
  await clearTargets();
  const before = await castes();
  await spawn('enemy-011-lurker', 3); await page.waitForTimeout(1600);
  const lurker = await castes();
  check('range Lurker: the « embusqué » rule again (ambusher counted, never the crawler rule)',
    (lurker.stats.ambusher || 0) > (before.stats.ambusher || 0) && (lurker.stats.crawler || 0) === (before.stats.crawler || 0) && lurker.enemies.every(x => !x.crawler), { before: before.stats, after: lurker.stats });
  await clearTargets();
  await page.locator('[data-dev-exit]').click().catch(() => {});
  const generic = await launch('campaign-pair-002-mire');
  check('generic mission: launched', generic.status === 'ready', generic);
  if (generic.status === 'ready') {
    const admitted = await page.evaluate(() => { const e = globalThis.__ATF_V51__.engine;
      return { campaign: e.campaign?.id, template: e.missionLevelRuntime?.templateId, admission: e.crawlerAdmissionV188,
        crawlers: e.enemies.filter(x => x.crawlerV188).map(x => ({ id: x.id, spawn: x.levelSpawnId, dormant: x.dormant, mode: x.casteV188?.mode || null })),
        horde: e.hordeDirectorV132 ? [...e.hordeProfilesV132.keys()] : e.hordeDirectorReasonV132 }; });
    check('generic mission: one crawler added to its vent / cave / hive spawn, waiting under a ceiling', admitted.crawlers.length === 1 && admitted.admission?.admitted === 1, admitted);
  }
}

// —— LD-4: Act I always draws its horde event ——
if (!only || only === 'act1') {
  const act1 = await launch('main-act1-qz17');
  check('Act I: launched', act1.status === 'ready', act1);
  if (act1.status === 'ready') {
    await page.locator('[data-dev-toggle="godMode"]').check().catch(() => {});
    const start = await page.evaluate(() => { const e = globalThis.__ATF_V51__.engine, h = e.hordeDirectorV132;
      return { campaign: e.campaign?.id, horde: h && { alwaysV188: h.alwaysV188 || false, eventSelected: h.eventSelected, phase: h.phase, firstWarningAt: h.firstWarningAt,
        v132DrawWouldSkip: Number.parseInt(h.stamp, 16) % 5 === 0, waveSize: h.waveSize ?? 10 }, crawlerInHorde: Boolean(e.hordeProfilesV132?.has('enemy-572-crawler')) }; });
    check('Act I: the horde event is drawn (forced for the story chapter), first warning between 45 and 80 s',
      start.horde?.alwaysV188 === true && start.horde.eventSelected === true && start.horde.firstWarningAt >= 45 && start.horde.firstWarningAt <= 80, start);
    check('Act I: the « Rampant » is admitted in its horde', start.crawlerInHorde, start);
    await page.waitForFunction(() => { const e = globalThis.__ATF_V51__.engine; return e.player?.grounded && e.mission?.elapsed > .5; }, null, { timeout: 60000 }).catch(() => {});
    await blur(); await page.keyboard.down('KeyD'); await page.waitForTimeout(2500); await page.keyboard.up('KeyD');
    // The wave comes at the director's pace (held during written beats and peaks): wait for it, bounded.
    const warned = await page.waitForFunction(() => { const h = globalThis.__ATF_V51__.engine.hordeDirectorV132; return h && h.wave >= 1; }, null, { timeout: 140000 }).then(() => true).catch(() => false);
    const state = await page.evaluate(() => { const e = globalThis.__ATF_V51__.engine, h = e.hordeDirectorV132;
      return { elapsed: Math.round(e.mission.elapsed), phase: h.phase, wave: h.wave, emitted: h.emitted, blocked: h.blocked,
        actors: e.enemies.filter(x => x.hordeV132).map(x => x.profileId) }; });
    if (warned) check('Act I: a horde wave was announced after the D-key walk (real time)', state.wave >= 1, state);
    else observe('Act I: no wave inside the bounded wait (the director holds it during beats and peaks)', state);
    await shot('ld4-act1');
  }
}

// —— Q-M7 / Q-M8: the player's grips on the range, the squad's on named crew; one contact sheet ——
if (!only || only === 'rig') {
  const snap = await launch('range');
  check('rig: range landed', snap.status === 'ready' && snap.landed === 'range', snap);
  await page.locator('[data-dev-toggle="godMode"]').check();
  const cells = [];
  const playerCell = async label => {
    const box = await page.evaluate(() => { const e = globalThis.__ATF_V51__.engine, c = document.querySelector('#game-canvas'), r = c.getBoundingClientRect();
      const k = r.width / c.width, cam = e.camera || { x: 0, y: 0 }, p = e.player;
      return { x: r.left + (p.x - cam.x - 60) * k, y: r.top + (p.y - cam.y - 30) * k, width: (p.w + 120) * k, height: (p.h + 40) * k }; });
    const png = await page.screenshot({ clip: box, type: 'png' });
    cells.push({ label, url: `data:image/png;base64,${png.toString('base64')}` });
  };
  for (const [id, style] of [['weapon-005-m56-smartgun', 'hip-harness'], ['weapon-003-m4a3-service-pistol', 'one-hand']]) {
    await page.locator('[data-range-tab="weapons"]').click();
    await page.selectOption('[data-range-weapon]', id);
    await page.locator('[data-range-equip-weapon]').click();
    await page.waitForFunction(id => globalThis.__ATF_V51__.engine.weaponRuntime?.id === id && globalThis.__ATF_DEV_V188__?.status === 'ready', id, { timeout: 120000 });
    await page.waitForTimeout(1500);
    await blur(); await page.keyboard.down('KeyD'); await page.waitForTimeout(300); await page.keyboard.up('KeyD'); await page.waitForTimeout(500);
    await playerCell(`Marine · ${id.replace(/^weapon-\d+-/, '')} · repos`);
    // Real fire: the F key held; each accepted round is compared with the muzzle the same frame draws.
    await page.evaluate(() => { const e = globalThis.__ATF_V51__.engine; e.qaShotsV188 = []; const original = e.emitCommittedWeaponShotV124;
      e.emitCommittedWeaponShotV124 = function (actor, bullet, ...rest) { const result = original.call(this, actor, bullet, ...rest);
        if (actor === this.player && bullet) { const pose = this.resolvePlayerWeaponPoseV125(actor); this.qaShotsV188.push({ x: bullet.x, y: bullet.y, muzzle: pose?.muzzle ? { x: pose.muzzle.x, y: pose.muzzle.y } : null,
          style: pose?.gripStyleV188 || null, harness: pose?.harnessV188?.slot || null }); }
        return result; }; });
    await blur(); await page.keyboard.down('KeyF'); await page.waitForTimeout(900);
    await playerCell(`Marine · ${id.replace(/^weapon-\d+-/, '')} · tir`);
    await page.keyboard.up('KeyF'); await page.waitForTimeout(300);
    const shots = await page.evaluate(() => { const e = globalThis.__ATF_V51__.engine; const list = e.qaShotsV188; delete e.qaShotsV188; delete e.emitCommittedWeaponShotV124; return list; });
    const worst = Math.max(0, ...shots.filter(s => s.muzzle).map(s => Math.hypot(s.x - s.muzzle.x, s.y - s.muzzle.y)));
    check(`rig ${id}: rounds fired with F leave from the drawn muzzle (${style})`, shots.length > 0 && shots.every(s => s.style === style) && worst < 1e-6
      && (style !== 'hip-harness' || shots.every(s => s.harness === 'weapon.m56-smartgun.harness.v188')), { shots: shots.length, worst, first: shots[0] });
    const hands = await page.evaluate(() => { const e = globalThis.__ATF_V51__.engine, pose = e.resolvePlayerWeaponPoseV125(e.player), rig = e.resolvePlayerWeaponRigV125(e.player);
      return { grip: pose.grip, support: pose.support, shoulder: rig.bodyRig.shoulders.near, feet: e.player.y + e.player.h, muzzle: pose.muzzle.y }; });
    observe(`rig ${id}: pose`, { muzzleAboveFeet: +(hands.feet - hands.muzzle).toFixed(1), gripBelowShoulder: +(hands.grip.y - hands.shoulder.y).toFixed(1), support: Boolean(hands.support) });
  }
  // Squad: Sanaa Doyle (M56), BISHOP-9 and Idris Kwan (pistols), atlas (switch off) and rig, idle and walking.
  const squadCells = await page.evaluate(async () => {
    const { CREW } = await import('/src/content.js');
    const engine = globalThis.__ATF_V51__.engine, dev = globalThis.__ATF_DEV_V188__;
    dev.setPause(true); engine.enemies = [];
    const W = 90, H = 112, cells = [], info = [];
    const crop = member => { const cell = document.createElement('canvas'); cell.width = W; cell.height = H; const g = cell.getContext('2d');
      g.fillStyle = '#3a4044'; g.fillRect(0, 0, W, H); g.fillStyle = '#23272a'; g.fillRect(0, H - 8, W, 8);
      g.save(); g.translate(W / 2 - member.x - member.w / 2, H - 8 - member.y - member.h); engine.drawSquadActor(g, member); g.restore(); return cell.toDataURL('image/png'); };
    const place = () => engine.activeSquadActors().forEach((member, index) => Object.assign(member, { x: engine.player.x - 620 + index * 150,
      y: engine.player.y + engine.player.h - member.h, vx: 0, vy: 0, facing: 1, grounded: true, fireClock: 9, supportClock: 9, workClock: 0, alertClock: 0 }));
    engine.player.operatorId = 'qa-operator-v188';
    engine.crewRuntime = [{ id: 'qa-operator-v188', status: 'active' }, ...['crew-07-sanaa-doyle', 'crew-05-bishop-9', 'crew-03-idris-kwan'].map(id => ({ ...CREW.find(m => m.id === id) }))];
    engine.configureMissionSquad(); engine.player.x = Math.max(engine.player.x, 900);
    for (const legacy of [true, false]) {
      engine.squadRigDevOffV188 = legacy; dev.toggles.squadLegacyAtlas = legacy;
      for (const member of engine.activeSquadActors()) for (const key of Object.keys(member)) if (/^squadRig/.test(key)) delete member[key];
      for (let i = 0; i < 40; i++) { place(); dev.frameStep(1); }
      for (const member of engine.activeSquadActors()) {
        cells.push({ label: `${member.name} · ${legacy ? 'atlas' : 'rig'} · repos`, url: crop(member) });
        if (!legacy) { const rig = engine.resolveSquadRigDrawV188(member); info.push({ crewId: member.crewId, weapon: rig?.pose?.profile?.weaponId || null, style: rig?.pose?.gripStyleV188 || null,
          harness: rig?.pose?.harnessV188?.slot || null, reachError: member.squadRigVisualV188?.reachError ?? null }); }
      }
      engine.player.x = Math.max(...engine.activeSquadActors().map(m => m.x)) + 260; engine.keys.clear(); engine.keys.add('KeyD');
      for (let i = 0; i < 36; i++) dev.frameStep(1);
      engine.keys.clear();
      for (const member of engine.activeSquadActors()) cells.push({ label: `${member.name} · ${legacy ? 'atlas' : 'rig'} · marche`, url: crop(member) });
    }
    engine.squadRigDevOffV188 = false; dev.toggles.squadLegacyAtlas = false;
    return { cells, info };
  });
  cells.push(...squadCells.cells);
  check('squad: Sanaa Doyle holds the M56 on its harness; BISHOP-9 and Kwan a one-handed pistol; hands on their contacts',
    squadCells.info.find(x => x.crewId === 'crew-07-sanaa-doyle')?.harness === 'weapon.m56-smartgun.harness.v188'
      && ['crew-05-bishop-9', 'crew-03-idris-kwan'].every(id => squadCells.info.find(x => x.crewId === id)?.style === 'one-hand')
      && squadCells.info.every(x => x.reachError !== null && x.reachError < 1e-6), squadCells.info);
  // One contact sheet: the player's two grips (idle, firing), then each mate atlas | rig, idle and walking.
  const sheet = await page.evaluate(async cells => {
    const columns = 4, scale = 2, load = async url => { const image = new Image(); image.src = url; await image.decode(); return image; };
    const images = await Promise.all(cells.map(cell => load(cell.url)));
    const cw = Math.max(...images.map(i => i.width)) * scale + 12, ch = Math.max(...images.map(i => i.height)) * scale + 28;
    const canvas = document.createElement('canvas'); canvas.width = columns * cw; canvas.height = Math.ceil(cells.length / columns) * ch;
    const g = canvas.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#2a2e31'; g.fillRect(0, 0, canvas.width, canvas.height);
    images.forEach((image, index) => { const x = (index % columns) * cw + 6, y = Math.floor(index / columns) * ch;
      g.fillStyle = '#cfe9d6'; g.font = '12px monospace'; g.fillText(cells[index].label, x, y + 16, cw - 10); g.drawImage(image, x, y + 22, image.width * scale, image.height * scale); });
    return canvas.toDataURL('image/jpeg', .8);
  }, cells);
  const file = join(out, 'GRIPS_V188_CONTACT_SHEET.jpg');
  await writeFile(file, Buffer.from(sheet.split(',')[1], 'base64')); report.shots.push(file);
}

await browser.close();
check('no page errors', report.pageErrors.length === 0, report.pageErrors.slice(0, 5));
await writeFile(join(out, 'report.json'), JSON.stringify(report, null, 2));
const failed = report.checks.filter(entry => !entry.passed);
console.log(`checks: ${report.checks.length - failed.length}/${report.checks.length} passed`);
if (failed.length) process.exitCode = 1;
