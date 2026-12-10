import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createDefaultSave, migrateSave } from '../src/save.js';
import { HUB_DECKS } from '../src/hub-game.js';
import { getTantalusHullLayoutV193, pointInTantalusHullV193 } from '../src/tantalus-hull-layout-v193.js';

// Source-app QA. Every starting pose is an explicit imported save fixture. Once
// imported, the route uses keyboard input and the real Save UI only. Runtime
// hooks are read for observations, never changed to make the route pass.
const root = fileURLToPath(new URL('../', import.meta.url));
const segment = process.env.ATF_HULL_QA_SEGMENT || 'all';
if (!['all', 'frames', 'mobile'].includes(segment)) throw Error('Unsupported QA segment.');
const base = process.env.ATF_BASE_URL || 'http://127.0.0.1:4173';
const output = resolve(process.env.ATF_HULL_QA_OUTPUT || join(tmpdir(), 'atf-tantalus-hull-v193'));
const outputRelative = relative(root, output);
if (!outputRelative || (!outputRelative.startsWith('..') && !isAbsolute(outputRelative))) throw Error('QA output must be outside the checkout.');
const report = { status: 'running', method: 'Imported legacy-profile pose fixtures; native keyboard, physical doors/lift and Save UI. Runtime globals observed only.',
  startedAt: new Date().toISOString(), segment, captures: [], checks: [], pageErrors: [], failedResponses: [], requestFailures: [] };
let browser, page;
function fixture(deck = 0, x = 180) {
  const save = createDefaultSave(); save.needsPlayerCreationV84 = false; save.scene = 'hub';
  save.settings.reducedMotion = true;
  Object.assign(save.hub, { deck, roomId: HUB_DECKS[deck].rooms[Math.min(3, Math.floor(x / 1280))].id,
    positionX: x, positionY: 532, facing: x < 640 ? 1 : -1, visited: [] });
  return save;
}
function observe() {
  const h = globalThis.__ATF_HUB__; if (!h?.player) return null;
  const snap = h.getSnapshot();
  return { running: h.running, deck: h.state?.deck, roomId: h.currentRoom()?.id,
    activeAnnex: h.currentAnnexV71?.()?.id || null, cameraX: snap.cameraX,
    hull: snap.tantalusHullV193, volume: snap.tantalusVolumeV193, hullActive: h.isTantalusHullActiveV193?.(),
    player: { x: h.player.x, y: h.player.y, w: h.player.w, h: h.player.h, health: h.player.health, shockHits: h.player.shockHits },
    transition: Boolean(h.annexTransitionV71 || h.hubLiftTransitV163?.trip || h.hubDoorClosingV142 || h.hubDoorBlockedV142),
    prompt: h.statusPrompt(), lift: h.nearestLift?.()?.shaftId || null };
}
const snapshot = () => page.evaluate(observe);
const readyPredicate = () => { const h = globalThis.__ATF_HUB__; return Boolean(h?.running && !h.annexTransitionV71 && !h.hubLiftTransitV163?.trip && !h.hubDoorClosingV142 && !h.hubDoorBlockedV142); };
const ready = (timeout = 20000) => page.waitForFunction(readyPredicate, null, { timeout, polling: 'raf' });
async function capture(name) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const file = `${name}.png`; await page.locator('#hub-canvas').screenshot({ path: join(output, file) });
  report.captures.push({ file, state: await snapshot() }); console.log(JSON.stringify({ capture: file })); return file;
}
async function navigate(view) {
  const target = page.locator(`[data-view="${view}"]`);
  if (!await target.isVisible()) await page.locator('#menu-toggle').click();
  await target.click();
}
async function importFixture(save, name) {
  if ((await snapshot())?.running) await page.locator('#exit-hub').click();
  await navigate('settings');
  await fs.writeFile(join(output, `${name}.json`), JSON.stringify(save, null, 2));
  await page.locator('#save-import').setInputFiles({ name: `${name}.json`, mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(save)) });
  await page.getByText('Sauvegarde importée et migrée.', { exact: true }).last().waitFor();
  const admitted = migrateSave(structuredClone(save));
  await page.waitForFunction(({ deck, x }) => {
    const save = JSON.parse(localStorage.getItem('atf-v47-profile-1'));
    return save?.hub?.deck === deck && save?.hub?.positionX === x;
  }, { deck: admitted.hub.deck, x: admitted.hub.positionX });
  await navigate('hub'); await ready(); await page.locator('#hub-canvas').focus();
  await page.waitForFunction(() => globalThis.__ATF_HUB__.getSnapshot().tantalusHullV193?.active === true);
}
async function walkTo(x) {
  await ready(); const before = await snapshot(); const right = x > before.player.x;
  if (Math.abs(x - before.player.x) < 8) return;
  const direction = right ? 'KeyD' : 'KeyA', brake = 370 / 15;
  await page.keyboard.down('ShiftLeft'); await page.keyboard.down(direction);
  try { await page.waitForFunction(({ x, right, brake }) => { const p = globalThis.__ATF_HUB__.player; return right ? p.x >= x - brake : p.x <= x + brake; },
    { x, right, brake }, { polling: 'raf', timeout: Math.max(14000, Math.abs(x - before.player.x) / 370 * 2000 + 8000) });
  } finally { await page.keyboard.up(direction); await page.keyboard.up('ShiftLeft'); }
  await page.waitForFunction(() => globalThis.__ATF_HUB__.player.vx === 0, null, { timeout: 5000 });
  const after = await snapshot(); assert.ok(Math.abs(after.player.x - x) <= 72, `Walking ${x} stopped at ${after.player.x}: ${after.prompt}`);
  assert.equal(after.player.health, 100); assert.equal(after.player.shockHits, 0); assert.equal(after.player.y, 532);
}
async function pressUntil(key, predicate, arg = null) {
  const deadline = Date.now() + 30000;
  for (;;) {
    await ready(Math.max(1000, deadline - Date.now())); await page.keyboard.press(key);
    try { await page.waitForFunction(predicate, arg, { timeout: 1500, polling: 'raf' }); return; }
    catch (error) { if (Date.now() > deadline) throw Error(`${key} refused: ${(await snapshot()).prompt}`, { cause: error }); }
  }
}
async function main() {
  await fs.mkdir(output, { recursive: true });
  let playwright;
  try { playwright = await import('playwright'); }
  catch (error) { if (!process.env.ATF_PLAYWRIGHT_MODULE) throw error; playwright = await import(pathToFileURL(resolve(process.env.ATF_PLAYWRIGHT_MODULE)).href); }
  browser = await playwright.chromium.launch({ headless: true, executablePath: process.env.ATF_CHROMIUM_EXECUTABLE || '/usr/bin/chromium', args: ['--no-sandbox'] });
  const context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, serviceWorkers: 'block' });
  page = await context.newPage(); page.setDefaultTimeout(30000);
  page.on('pageerror', error => report.pageErrors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) report.failedResponses.push({ url: response.url(), status: response.status() }); });
  page.on('requestfailed', request => report.requestFailures.push({ url: request.url(), error: request.failure()?.errorText }));
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.locator('#title-start').click(); await page.locator('#title-options').click();
  if (segment === 'all') {
  await importFixture(fixture(), 'route-start');
  await walkTo(24); await capture('command-bow');
  const bow = await snapshot(); assert.ok(bow.cameraX < 0); assert.equal(bow.hull.active, true); assert.equal(bow.hull.layers, 3);
  // At the western end camera=-180: space occupies x<40, the structural
  // section lies x40..180, and the original room starts at x180.
  const samples = await page.locator('#hub-canvas').evaluate(canvas => {
    const ctx = canvas.getContext('2d');
    return [20, 90, 160, 240].map(x => ({ x, rgba: [...ctx.getImageData(x, 350, 1, 1).data] }));
  });
  assert.ok(Math.max(...samples[0].rgba.slice(0, 3)) < 45, 'Space must remain visible beyond the hull.');
  assert.notDeepEqual(samples[0].rgba, samples[1].rgba, 'The hull section must differ from the space background.');
  report.checks.push({ name: 'Visible space and multiple structural layers at bow', samples });
  // One genuine annex entry/return: the cockpit owns its parent socket and
  // its local physics. The hull presentation must be absent inside it.
  const door = await page.evaluate(() => globalThis.__ATF_HUB__.getParentAnnexDoorV71('flight-control-cockpit').bounds);
  await walkTo(door.x + door.w / 2 - 22);
  const parentVolume = (await snapshot()).volume;
  assert.equal(parentVolume.plane, 'main');
  assert.ok(parentVolume.doorCues.some(cue => cue.targetSpaceId === 'flight-control-cockpit' && cue.direction === 'rear'));
  await pressUntil('KeyE', () => { const h = globalThis.__ATF_HUB__; return Boolean(h.annexTransitionV71 || h.currentAnnexV71?.()); });
  await page.waitForFunction(() => globalThis.__ATF_HUB__.currentAnnexV71?.()?.id === 'flight-control-cockpit' && !globalThis.__ATF_HUB__.annexTransitionV71);
  await ready(); const annexObservation = await snapshot();
  assert.equal(annexObservation.hullActive, false); assert.equal(annexObservation.volume.plane, 'rear');
  assert.equal(annexObservation.volume.z, 1);
  assert.ok(annexObservation.volume.doorCues.some(cue => cue.targetSpaceId === 'bridge' && cue.direction === 'front'));
  await capture('cockpit-annex');
  await walkTo(220);
  await pressUntil('KeyE', () => { const h = globalThis.__ATF_HUB__; return Boolean(h.annexTransitionV71 || !h.currentAnnexV71?.()); });
  await page.waitForFunction(() => !globalThis.__ATF_HUB__.currentAnnexV71?.() && !globalThis.__ATF_HUB__.annexTransitionV71);
  await ready(); assert.equal((await snapshot()).hullActive, true);
  assert.equal((await snapshot()).volume.plane, 'main');
  report.checks.push({ name: 'Cockpit entered and returned by E; annex keeps its own presentation' });
  await walkTo(1500); assert.equal((await snapshot()).roomId, 'briefing'); await capture('bulkhead-crossed');
  await walkTo(2350); assert.ok((await snapshot()).lift);
  await pressUntil('KeyS', () => { const h = globalThis.__ATF_HUB__; return Boolean(h.hubLiftTransitV163?.trip || h.state.deck === 1); });
  await page.waitForFunction(() => globalThis.__ATF_HUB__.state.deck === 1 && !globalThis.__ATF_HUB__.hubLiftTransitV163?.trip, null, { timeout: 20000 });
  await ready(); assert.equal((await snapshot()).hull.deckId, 'habitat'); await capture('habitat-lift-arrival');
  // Return by the other real shaft. The central return can legitimately stay
  // occupied by a crew workpost; selecting another physical route preserves
  // that admission rule instead of moving a crew member or changing a timeout.
  await walkTo(4914); assert.ok((await snapshot()).lift);
  await pressUntil('KeyW', () => { const h = globalThis.__ATF_HUB__; return Boolean(h.hubLiftTransitV163?.trip || h.state.deck === 0); });
  await page.waitForFunction(() => globalThis.__ATF_HUB__.state.deck === 0 && !globalThis.__ATF_HUB__.hubLiftTransitV163?.trip, null, { timeout: 20000 });
  await walkTo(180);
  report.checks.push({ name: 'Native keyboard crosses bulkheads, descends by central lift and returns through the aft lift' });
  const beforeSave = await snapshot(); await page.locator('#exit-hub').click();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('atf-v47-profile-1')));
  assert.equal(stored.hub.deck, beforeSave.deck); assert.equal(stored.hub.positionX, Math.round(beforeSave.player.x));
  await page.reload({ waitUntil: 'domcontentloaded' }); await page.locator('#title-start').click();
  await page.locator('#title-continue').click();
  await ready(); const restored = await snapshot();
  assert.equal(Math.round(restored.player.x), stored.hub.positionX); assert.equal(restored.deck, stored.hub.deck); assert.equal(restored.hull.active, true);
  report.checks.push({ name: 'Save UI persists native room pose and reload restores hull context', beforeSave, restored });
  }
  // Coverage of every deck end uses imported pose fixtures, not a claim that
  // eight complete ship traversals have been played.
  if (segment !== 'mobile') {
  for (let deck = 0; deck < 4; deck++) for (const [end, x] of [['bow', 24], ['stern', 5000]]) {
    await importFixture(fixture(deck, x), `pose-${deck}-${end}`); await capture(`${HUB_DECKS[deck].id}-${end}`);
    const state = await snapshot(); assert.equal(state.hull.deckId, HUB_DECKS[deck].id); assert.equal(state.player.health, 100);
    assert.ok(end === 'bow' ? state.cameraX < 0 : state.cameraX > 3840);
  }
  const high = fixture(3, 700); high.hub.positionY = 224;
  await importFixture(high, 'hangar-high-platform');
  assert.equal((await snapshot()).player.y, 224, 'The fixture stands on the actual hangar observation platform at y316.');
  await page.keyboard.press('Space');
  await page.waitForFunction(() => globalThis.__ATF_HUB__.player.vy < 0);
  await page.waitForFunction(() => { const p = globalThis.__ATF_HUB__.player; return p.vy >= 0 && p.y < 224; });
  const apex = await snapshot(), envelope = getTantalusHullLayoutV193('engineering').inner;
  for (const x of [apex.player.x, apex.player.x + apex.player.w]) for (const y of [apex.player.y, apex.player.y + apex.player.h])
    assert.equal(pointInTantalusHullV193({ x, y }, envelope), true, 'Jumping body remains inside the cutaway.');
  await capture('hangar-high-platform-jump');
  await page.waitForFunction(() => globalThis.__ATF_HUB__.player.grounded);
  assert.equal((await snapshot()).player.y, 224);
  report.checks.push({ name: 'Native jump from the highest observation platform retains actor clearance', apex });
  }
  await importFixture(fixture(0, 40), 'mobile-bow');
  await page.setViewportSize({ width: 390, height: 844 }); await capture('mobile-bow');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'No mobile horizontal overflow.');
  assert.deepEqual(report.pageErrors, []);
  assert.deepEqual(report.failedResponses.filter(response => response.url.includes('/assets/')), [], 'Native art requests must succeed.');
  report.status = 'passed';
}
await main().catch(async error => {
  report.status = 'failed'; report.error = { message: error.message, stack: error.stack }; process.exitCode = 1;
  if (page) { report.lastObservedState = await snapshot().catch(() => null); await capture('failure-context').catch(() => {}); }
}).finally(async () => {
  report.finishedAt = new Date().toISOString(); await fs.mkdir(output, { recursive: true });
  await fs.writeFile(join(output, 'report.json'), JSON.stringify(report, null, 2)); await browser?.close();
  console.log(JSON.stringify({ status: report.status, captures: report.captures.length, checks: report.checks.length, error: report.error?.message, report: join(output, 'report.json') }));
});
