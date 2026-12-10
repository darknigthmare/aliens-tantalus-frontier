import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join, resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createDefaultSave } from '../src/save.js';
import { HUB_DECKS } from '../src/hub-game.js';
import { createHubCommercialStateV137 } from '../src/hub-annex-registry-v137.js';
import { HUB_SHIP_CONNECTIONS_V137 } from '../src/hub-ship-layout-v137.js';

// A rendering gallery, not 20 played campaign routes. The application is booted
// normally, then its native start(hubState, options) loads each declared fixture.
// Maintenance's east crossing and the hangar depth movement use actual input after start.
const root = fileURLToPath(new URL('../', import.meta.url));
const base = process.env.ATF_BASE_URL || 'http://127.0.0.1:4173';
const output = resolve(process.env.ATF_PERSPECTIVE_QA_OUTPUT || join(tmpdir(), 'atf-tantalus-perspective-v193'));
const outputRelative = relative(root, output);
if (!outputRelative || (!outputRelative.startsWith('..') && !isAbsolute(outputRelative))) throw Error('QA output must remain outside checkout.');
const report = { status: 'running', method: 'Native hub.start rendering fixtures with real PNG/WebP assets; 16 main rooms and cockpit/maintenance endpoints. Separate native E passage through the maintenance east socket and keyboard depth movement around the hangar cart.',
  startedAt: new Date().toISOString(), captures: [], checks: [], pageErrors: [], failedResponses: [] };
let browser, page;
const sourcePaths = ['src/app.js', 'src/npc-annex-leases-v163.js', 'src/hub-game.js', 'src/hub-v71-runtime.js', 'src/hub-depth-runtime-v188.js',
  'src/tantalus-hull-layout-v193.js', 'src/tantalus-hull-renderer-v193.js', 'src/tantalus-hull-runtime-v193.js',
  'src/tantalus-depth-section-v193.js', 'src/tantalus-volume-layout-v193.js', 'src/tantalus-volume-presentation-v193.js', 'src/tantalus-volume-runtime-v193.js'];
async function sourceHashes() {
  const extra = (await fs.readdir(join(root, 'src'))).filter(name => /tantalus.*(perspective|floor|door).*v193\.js$/.test(name)).map(name => `src/${name}`);
  return Object.fromEntries(await Promise.all([...new Set([...sourcePaths, ...extra])].map(async path => [path, createHash('sha256').update(await fs.readFile(join(root, path))).digest('hex')])));
}
function pose(deck, x, y = 532) {
  const save = createDefaultSave(); save.needsPlayerCreationV84 = false; save.scene = 'hub'; save.settings.reducedMotion = true;
  Object.assign(save.hub, { deck, roomId: HUB_DECKS[deck].rooms[Math.min(3, Math.floor(x / 1280))].id,
    positionX: x, positionY: y, facing: 1, visited: [], depthV188: null }); return save;
}
function annexPose(endpoint, localX, localY = 532) {
  const deck = HUB_DECKS.findIndex(row => row.id === endpoint.parentDeck), parentX = endpoint.parentDoorBounds.x + 37;
  const save = pose(deck, parentX), raw = structuredClone(createHubCommercialStateV137());
  Object.assign(raw, { activeAnnexId: endpoint.spaceId, annexPositionX: localX, annexPositionY: localY,
    annexClimbing: false, returnContext: { endpointId: endpoint.id, deckId: endpoint.parentDeck,
      roomId: endpoint.parentRoomId, x: parentX, facing: 1 } });
  save.hub.hubCommercialV71 = createHubCommercialStateV137(raw); return save;
}
function observe() {
  const h = globalThis.__ATF_HUB__, snap = h.getSnapshot();
  return { roomId: h.currentAnnexV71?.()?.id || h.currentRoom().id, deck: h.state.deck,
    player: { x: h.player.x, y: h.player.y, w: h.player.w, h: h.player.h, z: h.player.depthZ || 0, grounded: h.player.grounded },
    details: Object.fromEntries(Object.entries(snap).filter(([key]) => /presentation|parallax|shell|floor|support|projection|depth|hull|volume|assets/i.test(key))),
    doorFaces: h.getSnapshot().tantalusVolumeV193?.doorCues || [] };
}
async function capture(name) {
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const file = `${name}.png`; await page.locator('#hub-canvas').screenshot({ path: join(output, file) });
  const state = await page.evaluate(observe); report.captures.push({ file, state });
  const volume = state.details.tantalusVolumeV193;
  if (state.roomId === 'dropship-hangar') {
    assert.equal(volume.section.bounds.y, 625); assert.equal(volume.section.frontY, 704);
    assert.equal(volume.section.bounds.h, 79);
  }
  for (const mount of volume?.doorMounts || []) {
    assert.ok(mount.panel.y < mount.target.y, 'Rear door belongs to a full wall panel.');
    assert.equal(mount.panel.y + mount.panel.h, mount.standingY);
    assert.ok(Math.abs(mount.target.y + mount.target.h - mount.standingY) < .01);
  }
  console.log(JSON.stringify({ capture: file, room: state.roomId, z: state.player.z })); return state;
}
async function load(save, expectedRoom, label) {
  await fs.writeFile(join(output, `${label}.json`), JSON.stringify(save, null, 2));
  await page.evaluate(save => {
    const h = globalThis.__ATF_HUB__; h.stop(false); h.setReducedMotion(true);
    h.start(save.hub, { routineContextV62: { save }, asphodeleSaveViewV188: null });
  }, save);
  await page.waitForFunction(room => { const h = globalThis.__ATF_HUB__; return h.running && (h.currentAnnexV71?.()?.id || h.currentRoom().id) === room; }, expectedRoom);
  await page.locator('#hub-canvas').focus();
}
async function pressEUntil(predicate) {
  const deadline = Date.now() + 30000;
  for (;;) {
    await page.locator('#hub-canvas').focus(); await page.keyboard.press('KeyE');
    try { await page.waitForFunction(predicate, null, { timeout: 1500, polling: 'raf' }); return; }
    catch (error) { if (Date.now() > deadline) throw Error('Native maintenance E passage remained unavailable.', { cause: error }); }
  }
}
async function main() {
  await fs.mkdir(output, { recursive: true }); report.sourceHashes = await sourceHashes();
  let playwright; try { playwright = await import('playwright'); }
  catch (error) { if (!process.env.ATF_PLAYWRIGHT_MODULE) throw error; playwright = await import(pathToFileURL(resolve(process.env.ATF_PLAYWRIGHT_MODULE)).href); }
  browser = await playwright.chromium.launch({ headless: true, executablePath: process.env.ATF_CHROMIUM_EXECUTABLE || '/usr/bin/chromium', args: ['--no-sandbox'] });
  const context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, serviceWorkers: 'block' });
  page = await context.newPage(); page.setDefaultTimeout(20000);
  page.on('pageerror', error => report.pageErrors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) report.failedResponses.push({ url: response.url(), status: response.status() }); });
  await page.goto(base, { waitUntil: 'domcontentloaded' }); await page.locator('#title-start').click(); await page.locator('#title-options').click();
  await page.locator('[data-view="settings"]').click();
  const save = pose(0, 620);
  await page.locator('#save-import').setInputFiles({ name: 'perspective-fixture.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(save)) });
  await page.getByText('Sauvegarde importée et migrée.', { exact: true }).last().waitFor(); await page.locator('[data-view="hub"]').click();
  await page.waitForFunction(() => globalThis.__ATF_HUB__?.running);
  for (let deck = 0; deck < 4; deck++) for (const room of HUB_DECKS[deck].rooms) {
    const label = `${String(deck + 1)}-${room.id}`;
    await load(pose(deck, room.xStart + 620), room.id, label); await capture(label);
  }
  const cockpit = HUB_SHIP_CONNECTIONS_V137.find(entry => entry.spaceId === 'flight-control-cockpit');
  await load(annexPose(cockpit, 260), 'flight-control-cockpit', 'cockpit-annex'); await capture('cockpit-annex');
  for (const endpoint of HUB_SHIP_CONNECTIONS_V137.filter(entry => entry.spaceId === 'maintenance-spine')) {
    const localX = endpoint.annexDoorBounds.x + 80, localY = endpoint.annexDoorBounds.y + endpoint.annexDoorBounds.h - 92;
    const label = `maintenance-${endpoint.entranceSide}`;
    await load(annexPose(endpoint, localX, localY), 'maintenance-spine', label); const state = await capture(label);
    const cues = state.doorFaces, west = cues.find(cue => cue.endpointId === 'maintenance-spine:primary'), east = cues.find(cue => cue.endpointId === 'maintenance-spine:workshop');
    assert.ok(west && east && east.bounds.x > west.bounds.x + 2000, 'Both real maintenance faces must occupy their own wall sockets.');
    if (endpoint.entranceSide === 'east') {
      await pressEUntil(() => { const h = globalThis.__ATF_HUB__; return Boolean(h.annexTransitionV71 || !h.currentAnnexV71?.()); });
      await page.waitForFunction(() => { const h = globalThis.__ATF_HUB__; return !h.currentAnnexV71?.() && !h.annexTransitionV71 && !h.hubDoorClosingV142; });
      const outside = await page.evaluate(observe); assert.equal(outside.roomId, 'workshop'); assert.equal(outside.deck, 2);
      assert.equal(outside.player.y + outside.player.h, endpoint.parentDoorBounds.y + endpoint.parentDoorBounds.h);
      await pressEUntil(() => { const h = globalThis.__ATF_HUB__; return Boolean(h.annexTransitionV71 || h.currentAnnexV71?.()); });
      await page.waitForFunction(() => { const h = globalThis.__ATF_HUB__; return h.currentAnnexV71?.()?.id === 'maintenance-spine' && !h.annexTransitionV71 && !h.hubDoorClosingV142; });
      const returned = await page.evaluate(observe); assert.equal(returned.deck, 2);
      assert.equal(returned.player.y + returned.player.h, endpoint.annexDoorBounds.y + endpoint.annexDoorBounds.h);
      assert.ok(returned.player.x > 2300, 'The return stays on the elevated east landing.');
      report.checks.push({ name: 'Maintenance east E exit to workshop and native return use the elevated atelier endpoint', outside, returned });
    }
  }
  // The cart is at x852..928. The rail pose is behind it. Move right around its
  // genuine footprint, then toward the camera and back left to its front face.
  await load(pose(3, 880), 'dropship-hangar', 'hangar-cart-rail'); await capture('hangar-cart-z0');
  await page.keyboard.down('KeyD');
  try { await page.waitForFunction(() => globalThis.__ATF_HUB__.player.x >= 930); } finally { await page.keyboard.up('KeyD'); }
  await page.waitForFunction(() => globalThis.__ATF_HUB__.player.vx === 0);
  await page.keyboard.down('KeyS');
  try { await page.waitForFunction(() => globalThis.__ATF_HUB__.player.depthZ <= -79.9); } finally { await page.keyboard.up('KeyS'); }
  await page.keyboard.down('KeyA');
  try { await page.waitForFunction(() => globalThis.__ATF_HUB__.player.x <= 898); } finally { await page.keyboard.up('KeyA'); }
  await page.waitForFunction(() => globalThis.__ATF_HUB__.player.vx === 0);
  const front = await capture('hangar-cart-zminus80'); assert.equal(front.player.z, -80); assert.equal(front.player.y, 532);
  report.checks.push('Native held keyboard input reaches hangar z=-80 around the existing cart footprint.');
  report.finishedSourceHashes = await sourceHashes(); assert.deepEqual(report.finishedSourceHashes, report.sourceHashes, 'Source product changed during the gallery.');
  assert.deepEqual(report.pageErrors, []); assert.deepEqual(report.failedResponses.filter(row => row.url.includes('/assets/')), []);
  const cards = report.captures.map(({ file, state }) => `<figure><a href="${file}"><img src="${file}" alt="${state.roomId}"></a><figcaption>${file} — z=${state.player.z}</figcaption></figure>`).join('\n');
  await fs.writeFile(join(output, 'gallery.html'), `<!doctype html><meta charset="utf-8"><title>Tantalus perspective — rendering fixtures</title><style>body{background:#071013;color:#d7e3dd;font:14px system-ui;margin:20px}main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}figure{margin:0}img{width:100%;display:block}figcaption{padding:8px}a{color:inherit}</style><h1>Tantalus perspective</h1><p>Rendering fixtures, real assets; only the maintenance east passage and hangar depth movement are played by native keyboard input.</p><main>${cards}</main>`);
  const galleryPage = await context.newPage();
  await galleryPage.setViewportSize({ width: 2000, height: 1900 });
  const galleryHtml = await fs.readFile(join(output, 'gallery.html'), 'utf8');
  const embedded = Object.fromEntries(await Promise.all(report.captures.map(async ({ file }) =>
    [file, `data:image/png;base64,${(await fs.readFile(join(output, file))).toString('base64')}`])));
  await galleryPage.setContent(galleryHtml.replace(/src="([^"]+\.png)"/g,
    (attribute, file) => embedded[file] ? `src="${embedded[file]}"` : attribute));
  await galleryPage.addStyleTag({ content: 'main{grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}figcaption{font-size:11px;padding:4px}h1{font-size:20px}' });
  await galleryPage.waitForFunction(() => [...document.images].every(image => image.complete && image.naturalWidth > 0));
  await galleryPage.screenshot({ path: join(output, 'contact-sheet.png'), fullPage: true }); await galleryPage.close();
  report.status = 'passed';
}
await main().catch(async error => { report.status = 'failed'; report.error = { message: error.message, stack: error.stack }; process.exitCode = 1;
  if (page) { report.lastObservedState = await page.evaluate(observe).catch(() => null); await capture('failure-context').catch(() => {}); }
}).finally(async () => { report.finishedAt = new Date().toISOString(); await fs.mkdir(output, { recursive: true });
  await fs.writeFile(join(output, 'report.json'), JSON.stringify(report, null, 2)); await browser?.close();
  console.log(JSON.stringify({ status: report.status, captures: report.captures.length, error: report.error?.message, report: join(output, 'report.json') }));
});
