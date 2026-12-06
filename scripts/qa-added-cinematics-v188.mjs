// V188 — Chromium QA of the added-mission cinematics on the real page (src/added-cinematics-v188.js):
// CIN-21, CIN-73 (mission start), CIN-59 (the ridge of « L'atterrissage »), CIN-50 (the grille of « La route du
// dépôt », helmet degradation), the Act IV full replay of CIN-50 (marker cin-50-acte4), a CIN-A annex intro, CIN-10-ARRIÈRE (QZ-17 by the aft quay), then
// the replay from Système → Cinématiques and one play with reduced motion.
// Real inputs: the dev launcher (search field, launch button), Space (next shot), Escape and the PASSER button
// (skip), E pressed or held in the level, clicks on the archive buttons.
// Fixtures (declared): the dev launcher entries `cinematic-trigger-*` (devtools/dev-catalog-v188.js, built by
// devtools/dev-fixtures-v188.js; their own injections are reported per entry, e.g. `cinematics-seen` for the reprise,
// `landing-site-chosen` for the aft quay).
// Injections (declared): (1) CIN-59: the marine is placed at the ridge marker (engine.player.x) before E is pressed;
// (2) CIN-50: the depot road's earlier steps are completed by the mission's own step function
// (engine.addedCompleteStepV188) and the marine placed at the grille before E is held; (3) archive: the settings view
// is opened through the app's showView('settings') and redrawn by renderAll(); (4) reduced motion: settings.reducedMotion set in the live save.
// Usage: PORT=4991 node scripts/dev.mjs & ; BASE_URL=http://127.0.0.1:4991/ node scripts/qa-added-cinematics-v188.mjs <out-dir>
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { CINEMATICS_V188 } from '../src/story-cinematics-v188.js';
import { buildDevCatalogV188 } from '../devtools/dev-catalog-v188.js';
import { buildDevSessionV188 } from '../devtools/dev-fixtures-v188.js';

const require = createRequire(import.meta.url);
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const baseUrl = (process.env.BASE_URL || 'http://127.0.0.1:4991/').replace(/\/$/, '');
const out = process.argv[2] || 'qa-added-cinematics';
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
await mkdir(out, { recursive: true });
const report = { checks: [], pageErrors: [], shots: [], fixtures: {} };
const check = (label, condition, evidence = null) => { report.checks.push({ label, passed: Boolean(condition), evidence }); console.log(JSON.stringify({ check: label, passed: Boolean(condition), evidence })); };
const catalog = buildDevCatalogV188();

const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 800 } });
const page = await context.newPage(); page.setDefaultTimeout(30000);
page.on('pageerror', error => report.pageErrors.push(`${page.url()} :: ${error.message}`));
const shot = async name => { const file = join(out, `${name}.jpg`); await page.screenshot({ path: file, type: 'jpeg', quality: 55, clip: { x: 0, y: 0, width: 1280, height: 800 } }); report.shots.push(file); };
const overlay = () => page.evaluate(() => document.querySelector('.cinematic-v188')?.getAttribute('aria-label') || null);
const seen = () => page.evaluate(() => globalThis.__ATF_V51__.saveSystem.data.storyCampaignV188?.cinematicsSeen || []);
const engineState = () => page.evaluate(() => { const e = globalThis.__ATF_V51__.engine; return { running: e.running, paused: e.paused, state: e.mission?.state }; });

async function launch(id, language = 'fr') {
  const entry = catalog.find(item => item.id === id);
  report.fixtures[id] = { injections: buildDevSessionV188(entry, { language }).injections, launch: entry.launch };
  await page.goto(`${baseUrl}/devtools/`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => globalThis.__ATF_DEV_LAUNCHER_V188__);
  await page.selectOption('[data-dev-language]', language);
  await page.fill('[data-dev-search]', id);
  await page.locator(`[data-dev-launch="${id}"]`).click();
  await page.waitForURL(/atf-dev=v188/, { waitUntil: 'commit' });
  await page.waitForFunction(() => ['ready', 'error'].includes(globalThis.__ATF_DEV_V188__?.status), null, { timeout: 150000 });
  return page.evaluate(() => globalThis.__ATF_DEV_V188__.snapshot());
}
async function waitOverlay(title, timeout = 20000) {
  await page.waitForFunction(expected => document.querySelector('.cinematic-v188')?.getAttribute('aria-label') === expected, title, { timeout }).catch(() => {});
  return overlay();
}
const landed = () => page.waitForFunction(() => { const e = globalThis.__ATF_V51__.engine; return e.running && !e.paused && !e.dropshipHandoverBlocksV188?.() && e.addedMissionV188; }, null, { timeout: 30000 });
const title = (id, language = 'fr') => CINEMATICS_V188[id].title[language];

// —— Mission-start cinematics, the variant, a CIN-A intro, the Act IV full replay of CIN-50 (2026-12-05) ——
for (const [entryId, cin, language, how] of [['cinematic-trigger-cin-21', 'cin-21', 'fr', 'space'], ['cinematic-trigger-cin-73', 'cin-73', 'en', 'button'],
  ['cinematic-trigger-cin-10-arriere', 'cin-10-arriere', 'fr', 'space'], ['cinematic-trigger-cin-a-sas', 'cin-a-sas', 'fr', 'space'],
  ['cinematic-trigger-cin-50-acte4', 'cin-50', 'fr', 'escape']]) {
  if (only && !only.includes(cin)) continue;
  let snap; try { snap = await launch(entryId, language); } catch (error) { check(`${cin}: launched`, false, error.message); continue; }
  check(`${cin}: mission landed`, snap.status === 'ready', { landed: snap.landed, expected: snap.expected });
  const shown = await waitOverlay(title(cin, language));
  check(`${cin}: plays at its trigger (${language})`, shown === title(cin, language), shown);
  check(`${cin}: the mission is paused under it, not ended`, await engineState().then(s => s.running && s.paused && s.state === 'active'), await engineState());
  await page.waitForTimeout(2500); await shot(`${cin}-1`);
  if (how === 'space') { // Space walks shot by shot to the end
    for (let i = 0; i < 6 && await overlay(); i++) { await page.keyboard.press('Space'); await page.waitForTimeout(900); if (i === 1 && cin === 'cin-10-arriere') await shot(`${cin}-board`); }
  } else if (how === 'button') { await page.click('.cinematic-skip-v188'); await page.waitForTimeout(600); }
  else { await page.keyboard.press('Escape'); await page.waitForTimeout(600); }
  check(`${cin}: closed by ${how}`, !(await overlay()));
  check(`${cin}: seen flag saved`, (await seen()).includes(cin), await seen());
  if (entryId.endsWith('cin-50-acte4')) check('cin-50: Act IV replay marker saved', (await seen()).includes('cin-50-acte4'), await seen());
  const after = await engineState();
  check(`${cin}: play resumes`, after.running && !after.paused && after.state === 'active', after);
  if (cin === 'cin-10-arriere') check('cin-10-arriere: CIN-10 itself did not play', !(await seen()).includes('cin-10'));
}

// —— CIN-59 on the ridge (E pressed at the ridge marker) ——
if (!only || only.includes('cin-59')) {
  try {
    await launch('cinematic-trigger-cin-59');
    await landed(); await page.waitForTimeout(600);
    check('cin-59: not played at the mission start', !(await overlay()));
    await page.evaluate(() => { const e = globalThis.__ATF_V51__.engine, m = e.addedMissionV188; e.player.x = m.places.at(.3) - e.player.w / 2; e.player.y = m.places.floorY - e.player.h; e.player.vx = 0; e.player.vy = 0; }); // injection (1)
    await page.waitForTimeout(400); await page.focus('#game-canvas'); await page.keyboard.press('KeyE');
    const shown = await waitOverlay(title('cin-59'), 8000);
    check('cin-59: plays when the squad takes position on the ridge', shown === title('cin-59'), shown);
    await page.waitForTimeout(6200); await shot('cin-59-commandos');
    await page.keyboard.press('Escape'); await page.waitForTimeout(500);
    check('cin-59: skipped and seen', !(await overlay()) && (await seen()).includes('cin-59'));
  } catch (error) { check('cin-59: run', false, error.message); }
}

// —— CIN-50 at the depot grille (E held), then replay from the archive, then reduced motion ——
if (!only || only.includes('cin-50')) {
  try {
    await launch('cinematic-trigger-cin-50'); await landed();
    await page.evaluate(() => { // injection (2): the earlier steps through the mission's own function, the marine at the grille
      const e = globalThis.__ATF_V51__.engine, m = e.addedMissionV188;
      for (let guard = 0; guard < 8 && e.addedPhaseV188().id !== 'grille'; guard++) { const step = e.addedOpenStepV188(); if (!step) break; e.addedCompleteStepV188(step, step.kind === 'choice' ? step.values.hold : null); }
      e.player.x = m.places.at(.9) - e.player.w / 2; e.player.y = m.places.floorY - e.player.h; e.player.vx = 0; e.player.vy = 0; e.enemies = (e.enemies || []).filter(enemy => !enemy.addedMissionV188);
    });
    await page.waitForTimeout(600); await page.focus('#game-canvas');
    await page.keyboard.down('KeyE');
    const shown = await waitOverlay(title('cin-50'), 15000);
    await page.keyboard.up('KeyE');
    check('cin-50: the depot grille opens CIN-50 (transition directe)', shown === title('cin-50'), shown);
    await page.keyboard.press('Space'); await page.waitForTimeout(200); // stays in shot 1 → next shot, then back is impossible: take the cut
    await shot('cin-50-cut');
    await page.keyboard.press('Escape'); await page.waitForTimeout(500);
    check('cin-50: seen after the grille', (await seen()).includes('cin-50'));
    // Archive: Système → Cinématiques lists the seen cinematics; a click replays one (injection 3 opens the view).
    await page.evaluate(() => { globalThis.__ATF_V51__.showView('settings'); globalThis.__ATF_V51__.renderAll(); }); await page.waitForTimeout(800);
    const buttons = await page.evaluate(() => [...document.querySelectorAll('#setting-cinematics-v188 button')].map(button => button.textContent));
    check('archive: CIN-50 listed once seen', buttons.some(text => /^CIN-50 · /.test(text)), buttons.filter(text => /CIN-(50|21|59|73|10)/.test(text)));
    // Reduced motion (injection 4), then the archive replay of CIN-50.
    await page.evaluate(() => { globalThis.__ATF_V51__.saveSystem.data.settings.reducedMotion = true; });
    await page.locator('#setting-cinematics-v188 button', { hasText: /^CIN-50 · / }).first().click();
    const replay = await waitOverlay(title('cin-50'), 6000);
    check('archive: replay plays CIN-50 with reduced motion', replay === title('cin-50'), replay);
    await page.waitForTimeout(4000); await shot('cin-50-reduced-motion');
    await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    check('archive: replay skipped', !(await overlay()));
  } catch (error) { check('cin-50: run', false, error.message); }
}

report.pageErrors = [...new Set(report.pageErrors)];
check('no page error', report.pageErrors.length === 0, report.pageErrors.slice(0, 5));
await writeFile(join(out, 'report.json'), JSON.stringify(report, null, 2));
await browser.close();
const failed = report.checks.filter(entry => !entry.passed);
console.log(JSON.stringify({ passed: report.checks.length - failed.length, failed: failed.length }));
process.exit(failed.length ? 1 : 0);
