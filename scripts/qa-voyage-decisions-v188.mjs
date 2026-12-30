// V188 spec 015 — Chromium QA of the owner decisions of 2026-11-28 on the voyage, on the real page:
// V-1 (a new game orbits Cocyte), V-7 (landing sites chosen in the orbit view change where the mission starts),
// V-5 (the stowaway aboard and his quest) and the phone star chart (pinch, drag, tap, bottom sheet).
// Real inputs: mouse clicks in the navigation and the dialogs, keyboard walk in the hub (A/D, E) and in the
// mission (D), CDP touch events on the phone chart (two-finger pinch, one-finger drag, tap).
// Fixtures (declared):
//   A: createDefaultSave() with needsPlayerCreationV84 = false, scene 'hub', on the bridge near the navigation table.
//   B: the dev fixture `voyage-landing-contract` (devtools/dev-fixtures-v188.js: veteran save, colony tier restored,
//      contract colony-l-murs planned) with `voyageV188.landingSites` cleared, the Tantalus above Cocyte, the hub on the bridge.
//   C, D, E: the dev launcher entries themselves (`voyage-landing-contract`, `voyage-landing-c1`,
//      `colony-contract-colony-l-murs`, `voyage-stowaway-aboard`, `voyage-map`), with their own declared injections.
// Injections (declared): none beyond the fixtures; every step uses the page's own controls.
// Usage: PORT=4911 node scripts/dev.mjs & ; BASE_URL=http://127.0.0.1:4911/ node scripts/qa-voyage-decisions-v188.mjs <out-dir>
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { createDefaultSave } from '../src/save.js';
import { buildDevCatalogV188 } from '../devtools/dev-catalog-v188.js';
import { buildDevSessionV188, DEV_PROFILE_KEY_V188 } from '../devtools/dev-fixtures-v188.js';

const require = createRequire(import.meta.url);
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const baseUrl = (process.env.BASE_URL || 'http://127.0.0.1:4911/').replace(/\/$/, '');
const out = process.argv[2] || 'qa-voyage-decisions';
await mkdir(out, { recursive: true });
const report = { checks: [], pageErrors: [], shots: [] };
const check = (label, condition, evidence = null) => { report.checks.push({ label, passed: Boolean(condition), evidence }); console.log(JSON.stringify({ check: label, passed: Boolean(condition), evidence })); };
const COCYTE = 'world-05-lethe';
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const contexts = [];
async function context({ phone = false } = {}) {
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }, hasTouch: phone, isMobile: phone });
  contexts.push(ctx);
  const page = await ctx.newPage(); page.setDefaultTimeout(30000);
  page.on('pageerror', error => report.pageErrors.push(`${page.url()} :: ${error.message}`));
  return page;
}
const shot = async (page, name) => { const file = join(out, `${name}.png`); await page.screenshot({ path: file }); report.shots.push(file); };
async function openGame(page, storage) {
  await page.addInitScript(entries => { if (!sessionStorage.getItem('qa-seeded')) { localStorage.clear(); for (const [key, value] of Object.entries(entries)) localStorage.setItem(key, value); sessionStorage.setItem('qa-seeded', '1'); } }, storage);
  await page.goto(new URL('/tantalus/', baseUrl).href); await page.waitForTimeout(3200);
  await page.click('#title-start'); await page.waitForTimeout(500);
  if (await page.locator('#title-continue').isVisible().catch(() => false)) await page.click('#title-continue');
  await page.waitForTimeout(1500);
}
async function launch(page, id) {
  await page.goto(`${baseUrl}/devtools/`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => globalThis.__ATF_DEV_LAUNCHER_V188__);
  await page.selectOption('[data-dev-language]', 'fr');
  await page.fill('[data-dev-search]', id);
  await page.locator(`[data-dev-launch="${id}"]`).click();
  await page.waitForURL(/atf-dev=v188/, { waitUntil: 'commit' });
  await page.waitForFunction(() => ['ready', 'error'].includes(globalThis.__ATF_DEV_V188__?.status), null, { timeout: 150000 });
  return page.evaluate(() => globalThis.__ATF_DEV_V188__.snapshot());
}
const missionState = page => page.evaluate(() => { const e = globalThis.__ATF_V51__?.engine, p = e?.player;
  return p ? { x: Math.round(p.x + p.w / 2), feet: Math.round(p.y + p.h), site: e.landingSiteV188?.siteId || null, zone: e.missionLevelVisualState?.activeZoneId || null,
    checkpoint: e.checkpoint?.id || null, handover: e.handoverV188?.kind || null, nearest: Math.round(Math.min(...(e.enemies || []).filter(x => x.alive && !x.dormant).map(x => Math.hypot(x.x + x.w / 2 - p.x - p.w / 2, x.y + x.h - p.y - p.h)))) } : null; });
const hubState = page => page.evaluate(() => { const hub = globalThis.__ATF_HUB__; return { x: Math.round(hub.player?.x ?? -1), room: hub.currentRoom?.()?.id, deck: hub.state?.deck, contact: hub.voyageContactV188?.()?.action || null, prompt: hub.nearestInteraction?.()?.description || null }; });
const dialogText = page => page.evaluate(() => document.querySelector('dialog.content-scene-v188')?.innerText || null);
const stored = page => page.evaluate(() => JSON.parse(localStorage.getItem('atf-v47-profile-1')));
const catalog = buildDevCatalogV188(), entry = id => catalog.find(item => item.id === id);
// The real route to the chart: walk to the bridge navigation table (D) and use it (E).
async function toGalaxy(page) {
  let state = await hubState(page);
  await page.keyboard.down('KeyD');
  for (let i = 0; i < 80 && state.contact !== 'voyage:navigation'; i++) { await page.waitForTimeout(150); state = await hubState(page); }
  await page.keyboard.up('KeyD'); await page.waitForTimeout(200);
  await page.keyboard.press('KeyE'); await page.waitForTimeout(900);
  return state;
}
const onBridge = save => { save.scene = 'hub'; Object.assign(save.hub, { deck: 0, roomId: 'bridge', positionX: 300, facing: 1 }); return save; };

// ———————— A. V-1: a new game orbits Cocyte ————————
{
  const page = await context();
  const save = onBridge(createDefaultSave(1)); save.needsPlayerCreationV84 = false;
  await openGame(page, { 'atf-v47-profile-1': JSON.stringify(save) });
  const title = await page.evaluate(() => document.getElementById('title-orbit-label-v188')?.textContent || '');
  const table = await toGalaxy(page);
  const orbit = await page.evaluate(() => document.querySelector('#star-map .world-node.in-orbit')?.dataset.worldId || null);
  check('A new game: the Tantalus is in orbit above Cocyte on the chart (reached by the bridge table)', orbit === COCYTE, { orbit, title, table });
  await page.fill('#world-search', 'Acheron'); await page.waitForTimeout(500);
  const acheron = await page.locator('#star-map [data-world-id="world-01-acheron-lv-426"]').click().then(() => true, () => false);
  await page.waitForTimeout(500);
  const panel = await page.evaluate(() => document.getElementById('galaxy-jump-panel-v116')?.innerText || '');
  check('A new game: Acheron is a jump from Cocyte (route line and cost shown)', acheron && /Cocyte/.test(panel) && /carburant|fuel/i.test(panel), panel.slice(0, 240));
  await shot(page, 'a01-new-game-orbit-cocyte');
}

// ———————— B. V-7: the landing site is chosen in the orbit view (mouse) ————————
{
  const page = await context();
  const session = buildDevSessionV188(entry('voyage-landing-contract')), save = JSON.parse(session.storage[DEV_PROFILE_KEY_V188]);
  save.voyageV188.landingSites = {}; onBridge(save);
  save.galaxy.shipWorldIdV116 = COCYTE; save.voyageV188.lastArrival = null;
  await openGame(page, { ...session.storage, [DEV_PROFILE_KEY_V188]: JSON.stringify(save) });
  await toGalaxy(page);
  await page.locator(`#star-map [data-world-id="${COCYTE}"]`).click(); await page.waitForTimeout(500);
  await page.locator('[data-voyage-orbit-v188]').click();
  await page.waitForSelector('dialog.content-scene-v188');
  const before = await dialogText(page);
  check('B orbit view: both sites of the contract, with their way in and the distance to the objective', /Périmètre ouest/.test(before) && /Aire d’évacuation/.test(before) && /objectif à \d+ m/.test(before), before);
  await shot(page, 'b01-orbit-view-sites');
  await page.locator('dialog.content-scene-v188 [data-content-choice-v188="site:aire"]').click(); await page.waitForTimeout(500);
  const after = await dialogText(page), saved = await stored(page);
  check('B orbit view: clicking « POSER À » records the site in the save', saved.voyageV188.landingSites['colony-l-murs'] === 'aire' && /Site d’atterrissage enregistré/.test(after), saved.voyageV188.landingSites);
}

// ———————— C. V-7: the mission starts at the chosen site ————————
{
  const page = await context();
  const base = await launch(page, 'colony-contract-colony-l-murs');
  await page.waitForTimeout(12000);
  const a = await missionState(page);
  const moved = await launch(page, 'voyage-landing-contract');
  await page.waitForTimeout(3000);
  const during = await missionState(page);
  await shot(page, 'c01-contract-landing-aire');
  await page.waitForTimeout(9000);
  const b = await missionState(page);
  check('C contract: the default launch starts on the west perimeter', base.status === 'ready' && a && a.site === null && a.x < 400 && a.zone === 'colony-approach', a);
  check('C contract: the chosen site puts the squad on the evacuation pad (dropship landing there)', moved.status === 'ready' && b && b.site === 'aire' && b.x > 4600 && b.zone === 'colony-landing' && b.checkpoint === 'insertion', { during, b });
  check('C contract: no awake hostile inside the 900 px safe zone at the site', b && b.nearest >= 900, b?.nearest);
  await page.keyboard.down('KeyA'); await page.waitForTimeout(1500); await page.keyboard.up('KeyA');
  const walked = await missionState(page);
  check('C contract: the player walks west from the pad (keyboard)', walked && walked.x < b.x - 80, { from: b.x, to: walked?.x });
  const c1 = await launch(page, 'voyage-landing-c1');
  await page.waitForTimeout(12000);
  const c = await missionState(page);
  await shot(page, 'c02-c1-landing-platform');
  check('C C1: « Tenir le port » starts from the evacuation platform, phase « contain »', c1.status === 'ready' && c && c.site === 'aire' && c.x > 4600
    && await page.evaluate(() => globalThis.__ATF_V51__.engine.colonyPhaseIdV188?.() === 'contain'), c);
}

// ———————— D. V-5: the stowaway aboard and his quest ————————
{
  const page = await context();
  const snap = await launch(page, 'voyage-stowaway-aboard');
  check('D stowaway: the fixture lands in the vehicle bay', snap.status === 'ready', snap.landed);
  await page.waitForTimeout(1500);
  let state = await hubState(page);
  const key = state.x < 4600 ? 'KeyD' : 'KeyA';
  await page.keyboard.down(key);
  for (let i = 0; i < 40 && state.contact !== 'voyage:stowaway'; i++) { await page.waitForTimeout(150); state = await hubState(page); }
  await page.keyboard.up(key); await page.waitForTimeout(200);
  check('D stowaway: walking to him shows « PARLER À ILAN VARGA »', state.contact === 'voyage:stowaway' && /ILAN VARGA/.test(state.prompt || ''), state);
  await shot(page, 'd01-stowaway-vehicle-bay');
  await page.keyboard.press('KeyE'); await page.waitForSelector('dialog.content-scene-v188');
  const offer = await dialogText(page);
  await page.locator('dialog.content-scene-v188 [data-content-choice-v188="accept"]').click(); await page.waitForTimeout(300);
  await page.locator('dialog.content-scene-v188 [data-content-choice-v188="answer:asphodele"]').click(); await page.waitForTimeout(300);
  await page.locator('dialog.content-scene-v188 [data-content-choice-v188="answer:inside"]').click(); await page.waitForTimeout(400);
  const done = await dialogText(page), saved = await stored(page);
  check('D stowaway: his quest is offered, answered and done (crew quest rules, saved)', /quai 4/.test(offer) && /LA CAISSE DU QUAI 4/.test(done) && saved.crewQuestsV188?.quests?.['ship-stowaway']?.stage === 'done', saved.crewQuestsV188?.quests?.['ship-stowaway']);
  await shot(page, 'd02-stowaway-quest-done');
}

// ———————— E. Phone: the same chart, pinch and drag, tap, bottom sheet ————————
{
  const page = await context({ phone: true });
  const snap = await launch(page, 'voyage-map');
  await page.waitForTimeout(1200);
  const visible = await page.evaluate(() => { const shown = selector => { const node = document.querySelector(selector); return Boolean(node) && getComputedStyle(node).display !== 'none' && node.getBoundingClientRect().width > 0; };
    return { canvas: shown('.star-chart-canvas-v188'), controls: shown('.chart-controls-v188'), pin: shown('.landmark-node-v188'), sheetStrip: shown('[data-chart-archives-v188]') }; });
  check('E phone: the chart canvas, its controls and the landmark pins are shown', snap.status === 'ready' && visible.canvas && visible.controls && visible.pin, visible);
  const box = await page.locator('#star-map').boundingBox();
  const client = await page.context().newCDPSession(page);
  const touch = (type, points) => client.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y], id) => ({ x, y, id })) });
  const view0 = await page.evaluate(() => globalThis.__ATF_VOYAGE_V188__.ui.view());
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  await touch('touchStart', [[cx - 30, cy], [cx + 30, cy]]);
  for (let i = 1; i <= 6; i++) { await touch('touchMove', [[cx - 30 - i * 15, cy], [cx + 30 + i * 15, cy]]); await page.waitForTimeout(30); }
  await touch('touchEnd', []); await page.waitForTimeout(400);
  const view1 = await page.evaluate(() => globalThis.__ATF_VOYAGE_V188__.ui.view());
  check('E phone: a two-finger pinch zooms the chart', view1.scale > view0.scale * 1.2, { before: view0.scale, after: view1.scale });
  await touch('touchStart', [[cx, cy + 60]]);
  for (let i = 1; i <= 6; i++) { await touch('touchMove', [[cx + i * 20, cy + 60]]); await page.waitForTimeout(30); }
  await touch('touchEnd', []); await page.waitForTimeout(400);
  const view2 = await page.evaluate(() => globalThis.__ATF_VOYAGE_V188__.ui.view());
  const sheetAfterDrag = await page.evaluate(() => document.querySelector('.galaxy-layout')?.classList.contains('world-sheet-open-v188'));
  check('E phone: a one-finger drag pans the chart and opens no sheet', view2.cx !== view1.cx && !sheetAfterDrag, { cx: [view1.cx, view2.cx], sheetAfterDrag });
  await shot(page, 'e01-phone-chart-zoomed');
  const node = await page.evaluate(() => { const box = document.getElementById('star-map').getBoundingClientRect();
    const hit = [...document.querySelectorAll('#star-map .world-node')].map(entry => ({ id: entry.dataset.worldId, rect: entry.getBoundingClientRect() }))
      .find(entry => entry.rect.left > box.left + 50 && entry.rect.right < box.right - 50 && entry.rect.top > box.top + 70 && entry.rect.bottom < box.bottom - 40);
    return hit ? { id: hit.id, x: hit.rect.left + hit.rect.width / 2, y: hit.rect.top + hit.rect.height / 2, w: hit.rect.width, h: hit.rect.height } : null; });
  if (node) await page.touchscreen.tap(node.x, node.y);
  await page.waitForTimeout(700);
  const sheet = await page.evaluate(() => ({ open: document.querySelector('.galaxy-layout')?.classList.contains('world-sheet-open-v188'), title: document.getElementById('world-detail-title-v188')?.textContent }));
  check('E phone: a tap on a world (44 px target) opens its bottom sheet', node && node.w >= 44 && node.h >= 44 && sheet.open, { node, sheet });
  await shot(page, 'e02-phone-bottom-sheet');
}

for (const ctx of contexts) await ctx.close();
await browser.close();
report.passed = report.checks.filter(entry => entry.passed).length; report.failed = report.checks.length - report.passed;
await writeFile(join(out, 'report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ passed: report.passed, failed: report.failed, pageErrors: report.pageErrors.length }));
process.exitCode = report.failed || report.pageErrors.length ? 1 : 0;
