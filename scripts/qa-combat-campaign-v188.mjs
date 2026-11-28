// V188 — campaign combat, lot B: Chromium QA of the caste behaviours (item 4) and the squad orders in the story
// chapters (item 5), on the real page, through the hidden developer launcher (spec 012).
// Fixtures (declared): every session is built by the launcher itself (devtools/dev-fixtures-v188.js: createDefaultSave +
// game rules + migrateSave + inspectSaveSlotV78, recipe of each catalogue entry); the real localStorage is never used.
// Real inputs: launcher clicks; the C key (game binding) opens the squad orders dock, the order buttons are clicked;
// in the shooting range the Cibles tab, the caste select, the « Comportement actif » box and « Ajouter la cible » are
// clicked, the F key (fire binding) is held, the « Mode dieu » box of the DEV panel is ticked.
// Injections (declared): (1) the focused DEV control is blurred before the C key (the game ignores keys typed in a
// form control); (2) the engine is READ through `__ATF_V51__.engine` (squad state, caste counters, enemies), never
// written; (3) in the range, the marine is turned to face the targets with the real A/D keys only.
// Usage: PORT=4871 node scripts/dev.mjs & ; BASE_URL=http://127.0.0.1:4871/ node scripts/qa-combat-campaign-v188.mjs <out-dir> [squad|castes]
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const baseUrl = (process.env.BASE_URL || 'http://127.0.0.1:4871/').replace(/\/$/, '');
const out = process.argv[2] || 'qa-combat-campaign';
const only = process.argv[3] || '';
await mkdir(out, { recursive: true });
const report = { baseUrl, checks: [], observations: [], pageErrors: [], consoleErrors: [], shots: [] };
const check = (label, condition, evidence = null) => { report.checks.push({ label, passed: Boolean(condition), evidence }); console.log(JSON.stringify({ check: label, passed: Boolean(condition), evidence })); };
const observe = (label, evidence) => { report.observations.push({ label, evidence }); console.log(JSON.stringify({ observe: label, evidence })); };

const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 800 } });
const page = await context.newPage(); page.setDefaultTimeout(30000);
page.on('pageerror', error => report.pageErrors.push(`${page.url()} :: ${error.message}`));
page.on('console', message => { if (message.type() === 'error' && !/Service Worker registration blocked|Failed to load resource/.test(message.text())) report.consoleErrors.push(message.text().slice(0, 300)); });
const shot = async name => { const file = join(out, `${name}.png`); await page.screenshot({ path: file, type: 'png' }); report.shots.push(file); };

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

// —— Item 5: squad orders in every story chapter (main campaign §5, colony §6, station §7, Act V) ——
// Expected after lot B: the dock opens wherever the chapter deploys an AI squad (Act I now included); QZ-18, C-12 and
// the Black Cocoon are solo by their sheet; the convoy and the Act V race are vehicle scenes.
const SQUAD_ENTRIES = [
  ['main-act1-qz17', true], ['main-act2-qz18', false], ['main-act3-convoy', false], ['main-act3-c12', false], ['main-act4', false],
  ['colony-c1', true], ['colony-c2', true], ['colony-c3', true], ['colony-c4', true],
  ['station-s1', true], ['station-s2', true], ['station-s3', true], ['station-s4', true],
  ['main-act5-last-run', false], ['main-act5-depot-queen', false], ['main-act5-port-walls', true], ['main-act5-evacuation', true]
];
if (!only || only === 'squad') for (const [id, expected] of SQUAD_ENTRIES) {
  let snap;
  try { snap = await launch(id); if (snap.status !== 'ready') snap = await launch(id); } // one retry: a busy machine can outlast the launcher's wait
  catch (error) { check(`${id}: launched`, false, error.message); continue; }
  if (snap.status !== 'ready') { check(`${id}: launched`, false, snap); continue; }
  // The insertion descends for a few seconds: orders need the marine on a stable floor (V124 field-action rule).
  await page.waitForFunction(() => { const engine = globalThis.__ATF_V51__.engine; return engine.player?.grounded && engine.mission?.elapsed > .5; }, null, { timeout: 60000 }).catch(() => {});
  const before = await page.evaluate(() => {
    const engine = globalThis.__ATF_V51__.engine;
    return { campaign: engine.campaign?.id, doctrine: Boolean(engine.squadDoctrineV132), squad: (engine.squadActorsV132?.() || []).length,
      button: !document.getElementById('mission-squad-command-v132')?.hidden };
  });
  await blur(); await page.keyboard.press('KeyC'); await page.waitForTimeout(400);
  const dock = page.locator('.squad-command-v132').first();
  const open = await dock.isVisible().catch(() => false);
  let order = null;
  if (open) {
    const hold = dock.locator('[data-squad-action="order"][data-squad-value="hold"]');
    if (await hold.isEnabled().catch(() => false)) {
      await hold.click(); await page.waitForTimeout(300);
      order = await page.evaluate(() => structuredClone(globalThis.__ATF_V51__.engine.squadDoctrineV132?.teams));
    } else order = { disabled: await dock.locator('[role="status"]').textContent() };
    if (id === 'main-act1-qz17') await shot('squad-dock-act1');
    await page.keyboard.press('Escape'); await page.waitForTimeout(200);
  }
  const applied = Boolean(order?.alpha?.order === 'hold' || order?.bravo?.order === 'hold');
  check(`${id}: squad orders ${expected ? 'reachable with the C key and an order applied' : 'absent (no AI squad in this chapter)'}`,
    expected ? open && applied : !open, { ...before, dockOpened: open, order });
}

// —— Item 4: caste behaviours on targets of the shooting range (a real FRONTIER mission, every mixin live) ——
async function spawn(enemyId, metres) {
  await page.locator('[data-range-tab="targets"]').click();
  await page.selectOption('[data-range-caste]', enemyId);
  await page.fill('[data-range-distance]', String(metres));
  await page.locator('[data-range-behaviour]').check();
  await page.locator('[data-range-spawn]').click();
}
const casteState = () => page.evaluate(() => {
  const engine = globalThis.__ATF_V51__.engine;
  return { stats: { ...(engine.casteStatsV188 || {}) }, releases: { ...(engine.carrierReleasesV188 || {}) },
    enemies: engine.enemies.filter(enemy => enemy.alive).map(enemy => ({ id: enemy.id, mode: enemy.casteV188?.mode || null, x: Math.round(enemy.x), brood: enemy.carrierBroodV188 || null })),
    player: { x: Math.round(engine.player.x), facing: engine.player.facing, health: Math.round(engine.player.health) } };
});
async function clearTargets() { await page.locator('[data-range-tab="targets"]').click(); await page.locator('[data-range-clear]').click(); await page.waitForTimeout(200); }
if (!only || only === 'castes') {
  const snap = await launch('range');
  check('range: landed', snap.status === 'ready' && snap.landed === 'range', snap);
  await page.locator('[data-dev-toggle="godMode"]').check();
  // Warriors: a pack of three; the marine fires on the nearest (F held), the pack answers.
  await spawn('enemy-005-warrior', 8); await spawn('enemy-005-warrior', 10); await spawn('enemy-005-warrior', 12);
  await blur(); await page.keyboard.down('KeyF'); await page.waitForTimeout(1600); await page.keyboard.up('KeyF');
  const warriors = await casteState();
  check('range warrior pack: a warrior struck or hit calls its mates (surge counted)', (warriors.stats.warrior || 0) >= 1, warriors);
  await shot('caste-warrior-pack');
  await clearTargets();
  // Reef Spitter (a spitting caste without a specialised contract): spawned at 3 m, it backs off to keep its line.
  await spawn('enemy-028-reef-spitter', 3); await page.waitForTimeout(1500);
  const spitter = await casteState();
  check('range spitter: it backs off when the marine is close (« maintain-line-of-fire »)', (spitter.stats.spitter || 0) >= 1, spitter);
  await clearTargets();
  // The exact Spitter keeps its own specialised contract (enemy-batch-combat-v66): the layer does not count it.
  await spawn('enemy-010-spitter', 3); await page.waitForTimeout(1200);
  const exact = await casteState();
  check('range exact Spitter: its own contract, no caste-layer backoff', (exact.stats.spitter || 0) === (spitter.stats.spitter || 0), exact);
  await clearTargets();
  // Carrier at 6 m (306 px, inside 150-420 px): it releases real facehuggers one at a time.
  await spawn('enemy-012-carrier', 6); await page.waitForTimeout(3500);
  const carrier = await casteState();
  const brood = carrier.enemies.filter(enemy => enemy.brood);
  check('range carrier: facehuggers released from its back (real enemy-002 actors)', brood.length >= 1 && (carrier.stats.carrier || 0) >= 1
    && brood.every(enemy => /^carrier-brood-v188:dev-range-/.test(enemy.id)), carrier);
  await shot('caste-carrier-release');
  await page.locator('[data-dev-exit]').click().catch(() => {});
  // Ceiling drones in Act I (the only story chapter the bible's register admits): counted when the level offers a
  // real platform 200-420 px above a drone's floor; reported as an observation (it depends on the generated level).
  const act1 = await launch('main-act1-qz17');
  if (act1.status === 'ready') observe('Act I: ceiling drones attached at start', await page.evaluate(() => globalThis.__ATF_V51__.engine.casteStatsV188?.ceiling || 0));
}

await browser.close();
check('no page errors', report.pageErrors.length === 0, report.pageErrors.slice(0, 5));
await writeFile(join(out, 'report.json'), JSON.stringify(report, null, 2));
const failed = report.checks.filter(entry => !entry.passed);
console.log(`checks: ${report.checks.length - failed.length}/${report.checks.length} passed; console errors: ${report.consoleErrors.length}`);
if (failed.length) process.exitCode = 1;
