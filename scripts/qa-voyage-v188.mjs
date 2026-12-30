// V188 spec 015 — Chromium QA of the interstellar voyage on the real page, desktop (1440×900) and phone (390×844, touch).
// Real inputs: keyboard walk in the hub (D, E), mouse click, wheel and drag on the chart, keyboard on the chart,
// Escape on the sequence, clicks in the dialogs, taps on the phone.
// Fixtures (declared):
//   A/B/D: createDefaultSave() with needsPlayerCreationV84 = false, statistics.playSeconds = 600, the Tantalus above
//          Cocyte (worldId / galaxy.shipWorldIdV116), Port-Méridien's quay sequence complete (receipt of port-meridien-v90.js),
//          every cinematic marked seen (no auto-play), Nacre-7's route open, the hub pose on the bridge, a creation time
//          whose second jump draws no mid-route wake (wakes are deterministic per save); written to
//          localStorage before the page loads.
//   C:     the dev launcher fixtures `voyage-wake-*` (devtools/dev-fixtures-v188.js; their own injections are listed
//          in the report: forced wake, fuel topped up, no world simulation for the first half of the trip).
// Injections (declared): (1) C, stowaway and deck alert: after the choice, the walk back to the cryo bay through the
// lifts is replaced by the QA hook `__ATF_VOYAGE_V188__.sleep()` (the same pod action as E at the pod);
// (2) C, deck alert: the crisis is ended by the hub's own event (`crisis:resolved`), no combat is played.
// Usage: PORT=4851 node scripts/dev.mjs & ; BASE_URL=http://127.0.0.1:4851/ node scripts/qa-voyage-v188.mjs <out-dir>
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { createDefaultSave } from '../src/save.js';
import { CINEMATIC_IDS_V188 } from '../src/story-cinematics-v188.js';
import { jumpLegV188 } from '../src/star-chart-v188.js';
import { voyageSuppliesCostV188, WAKE_EVENTS_V188, plannedWakeV188 } from '../src/voyage-v188.js';
import { buildDevCatalogV188 } from '../devtools/dev-catalog-v188.js';
import { buildDevSessionV188 } from '../devtools/dev-fixtures-v188.js';

const require = createRequire(import.meta.url);
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const baseUrl = process.env.BASE_URL || 'http://127.0.0.1:4851/';
const out = process.argv[2] || 'qa-voyage';
await mkdir(out, { recursive: true });
const report = { checks: [], pageErrors: [], shots: [], fixtures: {} };
const check = (label, condition, evidence = null) => { report.checks.push({ label, passed: Boolean(condition), evidence }); console.log(JSON.stringify({ check: label, passed: Boolean(condition), evidence })); };
const COCYTE = 'world-05-lethe', NACRE = 'world-31-nacre-7', FIORINA = 'world-03-fiorina-161', ACHERON = 'world-01-acheron-lv-426';

function fixture() {
  const save = createDefaultSave(); save.needsPlayerCreationV84 = false; save.scene = 'hub';
  save.worldId = COCYTE; save.galaxy.shipWorldIdV116 = COCYTE; save.statistics.playSeconds = 600;
  save.galaxy.unlockedWorldIds = [...new Set([...save.galaxy.unlockedWorldIds, NACRE])];
  save.portMeridienV90 = { schema: 90, phase: 'complete', revision: 9, freight: 'medical', x: 2310, y: 532, facing: 1, climbing: false, z: 0,
    civiliansX: [2100, 2155, 2210], following: false, receipt: 'port-meridien:quai-des-vivants:v90' };
  save.storyCampaignV188.cinematicsSeen = [...CINEMATIC_IDS_V188];
  Object.assign(save.hub, { deck: 0, roomId: 'bridge', positionX: 300, facing: 1 });
  // Wakes are drawn from the save's creation time: pick one whose second jump (Nacre-7 → Cocyte) has no wake, so section A
  // always plays the short sequence (the wakes themselves are section C).
  for (let n = 0; n < 200 && plannedWakeV188({ ...save, voyageV188: { ...save.voyageV188, jumps: 1 } }, NACRE, COCYTE); n++) save.createdAt = 1795000000000 + n;
  return save;
}
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
async function open(storage, { viewport = { width: 1440, height: 900 }, touch = false } = {}) {
  const context = await browser.newContext({ serviceWorkers: 'block', viewport, hasTouch: touch, isMobile: touch });
  const page = await context.newPage(); page.setDefaultTimeout(30000);
  page.on('pageerror', error => report.pageErrors.push(error.message));
  await page.addInitScript(entries => { if (!sessionStorage.getItem('qa-seeded')) { for (const [key, value] of Object.entries(entries)) localStorage.setItem(key, value); sessionStorage.setItem('qa-seeded', '1'); } }, storage);
  await page.goto(new URL('/tantalus/', baseUrl).href); await page.waitForTimeout(3200);
  return { context, page };
}
const stored = page => page.evaluate(() => JSON.parse(localStorage.getItem('atf-v47-profile-1')));
const hubState = page => page.evaluate(() => { const hub = globalThis.__ATF_HUB__; return { x: Math.round(hub.player?.x ?? -1), room: hub.currentRoom?.()?.id, deck: hub.state?.deck, contact: hub.voyageContactV188?.()?.action || null, prompt: hub.nearestInteraction?.()?.description || null }; });
const shot = async (page, name) => { const file = join(out, `${name}.png`); await page.screenshot({ path: file }); report.shots.push(file); };
const enter = async page => { await page.click('#title-start'); await page.waitForTimeout(500); await page.click('#title-continue'); await page.waitForTimeout(1500); };
const view = page => page.evaluate(() => document.querySelector('.view.active')?.dataset.panel || null);
const dialogText = page => page.evaluate(() => document.querySelector('dialog.content-scene-v188')?.innerText || null);
async function walkUntil(page, key, done, limit = 90) {
  await page.keyboard.down(key);
  let state = null;
  for (let i = 0; i < limit; i++) { await page.waitForTimeout(250); state = await hubState(page); if (done(state)) break; }
  await page.keyboard.up(key); await page.waitForTimeout(250);
  return hubState(page);
}
async function skipSequence(page, expectTitle) {
  await page.waitForFunction(() => document.querySelector('.cinematic-v188'), null, { timeout: 8000 }).catch(() => {});
  const title = await page.evaluate(() => document.querySelector('.cinematic-v188')?.getAttribute('aria-label') || null);
  await page.waitForTimeout(1600);
  await page.keyboard.press('Escape'); await page.waitForTimeout(2000); // the player then gets up from the pod (about 1 s)
  return { title, matched: title === expectTitle, gone: !(await page.evaluate(() => Boolean(document.querySelector('.cinematic-v188')))) };
}

// ———————————————— A. Desktop: title, table, chart, confirm, pod, sequence, report, orbit ————————————————
{
  const { context, page } = await open({ 'atf-v47-profile-1': JSON.stringify(fixture()) });
  const title = await page.evaluate(() => ({ label: document.getElementById('title-orbit-label-v188')?.textContent, disc: document.querySelector('#title-scene-v79 [data-title-orbit-disc-v188]')?.dataset.worldIdV188 || null,
    mode: document.getElementById('title-orbit-v188')?.dataset.modeV188 }));
  check('A title: the orbited world of the last save is behind the title (Cocyte)', /EN ORBITE · Cocyte · Tantalus Reach/.test(title.label || '') && (title.disc === COCYTE || title.mode === 'fallback'), title);
  await shot(page, 'a01-title-cocyte');
  await enter(page);
  check('A hub: the save opens on the bridge', await view(page) === 'hub' && (await hubState(page)).room === 'bridge', await hubState(page));
  const atTable = await walkUntil(page, 'KeyD', state => state.contact === 'voyage:navigation');
  check('A hub: walking to the navigation table shows its prompt', atTable.contact === 'voyage:navigation' && /Table de navigation/.test(atTable.prompt || ''), atTable);
  await shot(page, 'a02-bridge-navigation-table');
  await page.keyboard.press('KeyE'); await page.waitForTimeout(900);
  check('A table: E opens the star chart', await view(page) === 'galaxy');
  const chart = () => page.evaluate(() => { const map = document.getElementById('star-map'), canvas = map.querySelector('[data-star-chart-v188]'), view = globalThis.__ATF_VOYAGE_V188__.ui.view();
    return { zoom: map.dataset.zoomV188, scale: Math.round(view.scale * 100) / 100, cx: Math.round(view.cx * 10) / 10, cy: Math.round(view.cy * 10) / 10, canvas: [canvas?.width, canvas?.height],
      nodes: map.querySelectorAll('.world-node').length, landmarks: map.querySelectorAll('[data-landmark-v188]').length, hasTr0: Boolean(map.querySelector('[data-world-id="world-65-tr-0"]')) }; });
  const start = await chart();
  check('A chart: 64 known worlds on the chart, TR-0 absent, six landmarks, centred on the ship’s sector', start.nodes === 64 && !start.hasTr0 && start.landmarks === 6 && start.cx === 40.5 && start.cy === 33.5 && start.canvas[0] > 300, start);
  await shot(page, 'a03-chart-sector');
  const box = await page.locator('#star-map').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.wheel(0, 600); await page.waitForTimeout(300);
  const zoomedOut = await chart();
  check('A chart: the mouse wheel zooms out', zoomedOut.scale < start.scale, [start.scale, zoomedOut.scale]);
  await page.mouse.move(box.x + 300, box.y + 300); await page.mouse.down(); await page.mouse.move(box.x + 420, box.y + 360, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(300);
  const panned = await chart();
  check('A chart: dragging pans', panned.cx < zoomedOut.cx && panned.cy < zoomedOut.cy, [zoomedOut.cx, zoomedOut.cy, panned.cx, panned.cy]);
  await page.locator('#star-map').focus(); await page.keyboard.press('+'); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(200);
  const keyed = await chart();
  check('A chart: the keyboard zooms (+) and pans (arrows)', keyed.scale > panned.scale && keyed.cx > panned.cx, [panned.scale, keyed.scale, panned.cx, keyed.cx]);
  await page.locator('[data-chart-zoom-v188="fit"]').click(); await page.waitForTimeout(300);
  const fit = await chart();
  check('A chart: « CARTE ENTIÈRE » shows every sector', fit.zoom === 'far' && fit.scale < 8, fit);
  await shot(page, 'a04-chart-whole');
  // A landmark opens an archive card and is not a destination.
  await page.locator('.landmark-node-v188[data-landmark-v188="lv-426"]').click(); await page.waitForTimeout(400);
  const card = await dialogText(page);
  // RM-5 (owner decision 2026-12-05): the player reads the navigation log; the sourced card stays in docs and tests.
  check('A landmark: LV-426 opens its navigation record (in-universe), and is not a destination', /ARCHIVE · Zeta II Reticuli · LV-426/.test(card || '') && /HORS ROUTE · FICHE DE NAVIGATION/.test(card) && /39 années-lumière/.test(card) && !/ADAPTATION DU PROJET|DOCUMENTÉ —|À DÉFINIR —|1:1|\(1979\)/.test(card), (card || '').slice(0, 400));
  await shot(page, 'a05-landmark-card');
  await page.locator('dialog.content-scene-v188 [data-content-dismiss-v188]').click(); await page.waitForTimeout(300);
  // A closed zone explains itself.
  await page.locator(`.world-node[data-world-id="${FIORINA}"]`).click(); await page.waitForTimeout(400);
  const sealed = await page.locator('#galaxy-jump-panel-v116').innerText();
  check('A closed zone: Fiorina 161 is refused with the reason and what to do', /sous scellés/.test(sealed) && /À faire : terminer « Le dernier relais »/.test(sealed) && await page.locator('[data-confirm-jump-v115]').isDisabled(), sealed.slice(0, 500));
  await shot(page, 'a06-closed-zone');
  // The system view: Zeta II Reticuli, six bodies; a body button selects a world.
  await page.locator(`.world-node[data-world-id="${ACHERON}"]`).click(); await page.waitForTimeout(400);
  const system = await page.evaluate(() => ({ id: document.querySelector('[data-system-view-v188]')?.dataset.systemViewV188, bodies: document.querySelectorAll('[data-voyage-body-v188]').length,
    canvas: document.querySelector('[data-system-canvas-v188]')?.width, route: document.querySelector('[data-voyage-route-v188]')?.textContent }));
  check('A system view: Zeta II Reticuli shows its six bodies; the lane to Acheron is costed', system.id === 'zeta-ii-reticuli' && system.bodies === 6 && system.canvas === 320 && /COULOIR DE SAUT BALISÉ · 10\.7 années-lumière · 15 jours/.test(system.route || ''), system);
  await shot(page, 'a07-system-view');
  await page.locator('[data-chart-zoom-v188="sector"]').click(); await page.waitForTimeout(300);
  await page.locator(`.world-node[data-world-id="${NACRE}"]`).click(); await page.waitForTimeout(400);
  const leg = jumpLegV188(COCYTE, NACRE), panel = await page.locator('#galaxy-jump-panel-v116').innerText();
  check('A before departure: distance, days, fuel, tank after, dates, supplies and the navigator are shown',
    panel.includes(`SAUT LIBRE DANS LE SECTEUR · ${String(leg.ly).replace('.', ',')} années-lumière · ${leg.days} jours en hypersommeil · ${leg.fuel} unités de carburant · réservoir 64 → ${64 - leg.fuel}`)
    && panel.includes(`Départ jour 1 · arrivée jour ${1 + leg.days}`) && panel.includes(`Vivres du trajet : ${voyageSuppliesCostV188(leg.days)}`) && /MARA VEGA · NAVIGATION/.test(panel) && /Saut libre dans le secteur/.test(panel), panel.slice(0, 600));
  await shot(page, 'a08-route-nacre');
  const before = await stored(page);
  await page.locator('[data-confirm-jump-v115]').click(); await page.waitForTimeout(500);
  const pending = await stored(page);
  check('A confirm: the jump waits for the pod; nothing is debited, the ship has not moved', pending.voyageV188.pending?.destinationId === NACRE && pending.galaxy.resources.fuel === before.galaxy.resources.fuel
    && pending.galaxy.shipWorldIdV116 === COCYTE && /Rejoignez votre caisson/.test(await page.locator('[data-voyage-pending-v188]').innerText()), pending.voyageV188.pending);
  await page.evaluate(() => globalThis.__ATF_V51__.showView('hub')); await page.waitForTimeout(1200);
  const atPod = await walkUntil(page, 'KeyD', state => state.contact === 'voyage:pod' || state.x > 5000, 140);
  check('A hub: the player walks from the bridge to the pod in the cryo bay', atPod.contact === 'voyage:pod' && atPod.room === 'cryo-bay' && /S’allonger dans votre caisson/.test(atPod.prompt || ''), atPod);
  await shot(page, 'a09-cryo-bay-pod');
  await page.keyboard.press('KeyE');
  await page.waitForTimeout(450);
  const lying = await page.evaluate(() => ({ pose: globalThis.__ATF_HUB__.podPoseStateV188?.() || null, x: Math.round(globalThis.__ATF_HUB__.player.x), cinematic: Boolean(document.querySelector('.cinematic-v188')) }));
  await shot(page, 'a09b-lying-down');
  await page.keyboard.down('KeyA'); await page.waitForTimeout(300); await page.keyboard.up('KeyA');
  const held = await page.evaluate(() => Math.round(globalThis.__ATF_HUB__.player.x));
  check('A pod: the player lies down in the capsule before the sequence and cannot walk away', lying.pose?.phase === 'lie' && lying.pose.amount > 0 && !lying.cinematic && held === lying.x, { lying, held });
  await page.waitForFunction(() => document.querySelector('.cinematic-v188'), null, { timeout: 8000 });
  const sequenceTitle = await page.evaluate(() => document.querySelector('.cinematic-v188')?.getAttribute('aria-label'));
  await page.waitForTimeout(2500); await shot(page, 'a10-sequence-walk');
  await page.keyboard.press('Space'); await page.waitForTimeout(1200); await shot(page, 'a11-sequence-hypersleep');
  await page.keyboard.press('Space'); await page.waitForTimeout(1500); await shot(page, 'a12-sequence-departure');
  await page.keyboard.press('Space'); await page.waitForTimeout(1500); await shot(page, 'a13-sequence-crossing');
  await page.keyboard.press('Space'); await page.waitForTimeout(1500); await shot(page, 'a14-sequence-wake');
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  const rising = await page.evaluate(() => globalThis.__ATF_HUB__.podPoseStateV188?.() || null);
  await shot(page, 'a14b-getting-up');
  await page.waitForTimeout(1500);
  const standing = await page.evaluate(() => globalThis.__ATF_HUB__.podPoseStateV188?.() || null);
  check('A pod: after the sequence the player gets up from the same capsule, then stands', rising?.phase === 'rise' && standing === null, { rising, standing });
  check('A sequence: the first jump plays the full sequence, which can be advanced and skipped', sequenceTitle === 'Le saut' && !(await page.evaluate(() => Boolean(document.querySelector('.cinematic-v188')))), sequenceTitle);
  const arrived = await stored(page), reportText = await dialogText(page);
  check('A arrival: fuel, days and supplies are debited once; the ship orbits Nacre-7; the player wakes at the pod',
    arrived.galaxy.shipWorldIdV116 === NACRE && arrived.galaxy.resources.fuel === before.galaxy.resources.fuel - leg.fuel && arrived.clock.day === before.clock.day + leg.days
    && arrived.hub.systems.supplies === before.hub.systems.supplies - voyageSuppliesCostV188(leg.days) && arrived.voyageV188.jumps === 1 && arrived.hub.roomId === 'cryo-bay' && (await hubState(page)).room === 'cryo-bay',
    { fuel: [before.galaxy.resources.fuel, arrived.galaxy.resources.fuel], day: arrived.clock.day, supplies: arrived.hub.systems.supplies, hub: arrived.hub.roomId });
  check('A wake: ARGOS gives its watch report (trip, cost, worlds that changed, late messages)', /ARGOS · RAPPORT DE VEILLE/.test(reportText || '') && /Trajet Cocyte → Nacre-7/.test(reportText) && /Veille sans incident/.test(reportText)
    && /messages reçus en retard/.test(reportText) && /Nacre-7 : infestation \d+ % → \d+ %/.test(reportText), (reportText || '').slice(0, 500));
  check('A summary: the worlds evolved during the trip (existing simulation)', arrived.voyageV188.lastArrival.changes.some(row => row.infestation[0] !== row.infestation[1]) && arrived.voyageV188.lastArrival.before === undefined
    && arrived.travelMessagesV188.messages.length === arrived.voyageV188.lastArrival.messages, arrived.voyageV188.lastArrival.changes.slice(0, 2));
  await shot(page, 'a15-watch-report');
  await page.locator('dialog.content-scene-v188 [data-content-choice-v188="orbit"]').click(); await page.waitForTimeout(3000);
  const orbit = await dialogText(page);
  check('A orbit view: the world from orbit, the sensor sweep, the trip summary and the landing note', /EN ORBITE · Nacre-7/.test(orbit || '') && /Balayage capteurs · infestation \d+[ \u00a0]%/.test(orbit) && /Trajet : [\d.,]+ années-lumière en \d+ jours depuis Cocyte/.test(orbit)
    && /Atterrissage : un seul site/.test(orbit), (orbit || '').slice(0, 400));
  await shot(page, 'a16-orbit-view');
  await page.locator('dialog.content-scene-v188 [data-content-choice-v188="continue"]').click(); await page.waitForTimeout(400);
  // The ship log and a second, short sequence back to Cocyte.
  await page.evaluate(() => globalThis.__ATF_V51__.showView('galaxy')); await page.waitForTimeout(700);
  await page.locator('[data-voyage-log-v188] summary').click(); await page.waitForTimeout(200);
  const log = await page.locator('[data-voyage-log-v188]').innerText();
  check('A ship log: dated departure and arrival', /JOUR \d+ · \d\d h\s+Arrivée en orbite de Nacre-7/.test(log) && /JOUR 1 · \d\d h\s+Départ de Cocyte vers Nacre-7/.test(log), log.slice(0, 400));
  await shot(page, 'a17-ship-log');
  await page.locator(`.world-node[data-world-id="${COCYTE}"]`).click(); await page.waitForTimeout(300);
  await page.locator('[data-confirm-jump-v115]').click(); await page.waitForTimeout(400);
  await page.evaluate(() => globalThis.__ATF_V51__.showView('hub')); await page.waitForTimeout(1200);
  const again = await hubState(page);
  await page.keyboard.press('KeyE');
  const short = await skipSequence(page, 'Le saut (court)');
  check('A second jump: the player is still at the pod and the short sequence plays', again.contact === 'voyage:pod' && short.matched && short.gone, { again, short });
  await page.locator('dialog.content-scene-v188 [data-content-dismiss-v188]').click().catch(() => {}); await page.waitForTimeout(300);
  // The setting: always the full sequence.
  await page.evaluate(() => globalThis.__ATF_V51__.showView('settings')); await page.waitForTimeout(500);
  await page.locator('#setting-voyage-full-v188').check(); await page.waitForTimeout(300);
  check('A setting: « Sauts : toujours la séquence complète » is saved', (await stored(page)).settings.voyageAlwaysFullV188 === true);
  // Back to the title: it now shows the last save's orbit.
  await page.evaluate(() => globalThis.__ATF_V61__.showTitleScreen()); await page.waitForTimeout(1500);
  const titleAfter = await page.evaluate(() => document.getElementById('title-orbit-label-v188')?.textContent);
  check('A title: after the jumps the title reflects the current orbit', /EN ORBITE · Cocyte/.test(titleAfter || ''), titleAfter);
  await context.close();
}

// ———————————————— B. No played save: the title's default ————————————————
{
  const { context, page } = await open({});
  const title = await page.evaluate(() => ({ label: document.getElementById('title-orbit-label-v188')?.textContent, hidden: document.getElementById('title-screen')?.hidden }));
  if (title.hidden) { await page.keyboard.press('Escape'); await page.waitForTimeout(1500); }
  const label = await page.evaluate(() => document.getElementById('title-orbit-label-v188')?.textContent);
  check('B title without a save: Cocyte, where the story opens', /EN ORBITE · Cocyte · Tantalus Reach/.test(label || title.label || ''), label || title.label);
  await shot(page, 'b01-title-default');
  await context.close();
}

// ———————————————— C. Each mid-route wake (dev launcher fixtures) ————————————————
const catalog = buildDevCatalogV188();
for (const event of WAKE_EVENTS_V188) {
  const session = buildDevSessionV188(catalog.find(entry => entry.id === `voyage-wake-${event.id}`), { language: 'fr' });
  report.fixtures[`voyage-wake-${event.id}`] = { injections: session.injections };
  const { context, page } = await open(session.storage);
  await enter(page);
  const before = await stored(page), destination = before.voyageV188.transit.destinationId;
  let step = await hubState(page);
  if (event.id === 'stowaway') {
    const found = await walkUntil(page, 'KeyA', state => state.contact === 'voyage:wake-search' || state.x < 3860, 60);
    check(`C ${event.id}: the stowaway is found on foot in the vehicle bay`, found.contact === 'voyage:wake-search' && found.room === 'vehicle-bay', found);
    await shot(page, `c-${event.id}-search`);
    await page.keyboard.press('KeyE'); await page.waitForTimeout(700);
  } else if (event.id === 'intruder') {
    const crisis = before.hub.activeCrisis;
    check(`C ${event.id}: the deck alert is a real hub crisis; the trip cannot resume before it ends`, crisis && crisis.resolved === false && before.voyageV188.transit.phase === 'aboard', crisis);
    await page.keyboard.press('KeyE'); await page.waitForTimeout(600);
    check(`C ${event.id}: the pod refuses while the alert runs`, (await stored(page)).galaxy.shipWorldIdV116 !== destination && !(await dialogText(page)));
    await shot(page, `c-${event.id}-alert`);
    // Declared injection: the hub's own event ends the crisis (no combat played).
    await page.evaluate(([id, kind]) => globalThis.__ATF_HUB__.onAction({ action: 'crisis:resolved', crisisId: id, kind }), [crisis.id, crisis.kind]); await page.waitForTimeout(600);
    check(`C ${event.id}: the crisis closed, the choice opens at the pod`, (await stored(page)).voyageV188.transit.phase === 'card');
    await page.evaluate(() => globalThis.__ATF_VOYAGE_V188__.ui.openWakeCard()); await page.waitForTimeout(500);
  } else {
    check(`C ${event.id}: the player is at the pod with the card to settle`, step.room === 'cryo-bay' && before.voyageV188.transit.phase === 'card', step);
    if (!(await dialogText(page))) { await page.keyboard.press('KeyE'); await page.waitForTimeout(700); }
  }
  const card = await dialogText(page);
  check(`C ${event.id}: the choice card opens with the event and its choices`, new RegExp(`ARGOS · ${event.title.fr.replace(/[()]/g, '\\$&')}`).test(card || '') && event.choices.some(entry => (card || '').includes(entry.label.fr)), (card || '').slice(0, 300));
  await shot(page, `c-${event.id}-card`);
  const free = event.choices.find(entry => !entry.needs);
  await page.locator(`dialog.content-scene-v188 [data-content-choice-v188="${free.id}"]`).click(); await page.waitForTimeout(500);
  const result = await dialogText(page);
  await page.locator('dialog.content-scene-v188 [data-content-choice-v188="back"]').click(); await page.waitForTimeout(400);
  const resolved = await stored(page);
  check(`C ${event.id}: the choice is recorded and the trip may resume`, resolved.voyageV188.transit?.phase === 'resolved' && resolved.voyageV188.transit.choiceId === free.id && (result || '').includes(free.result.fr), (result || '').slice(0, 200));
  step = await hubState(page);
  if (step.contact === 'voyage:pod') { await page.keyboard.press('KeyE'); await skipSequence(page, 'Le saut'); }
  else { await page.evaluate(() => globalThis.__ATF_VOYAGE_V188__.sleep({ skipSequence: true })); await page.waitForTimeout(1500); } // declared injection (1)
  const arrived = await stored(page), reportText = await dialogText(page);
  check(`C ${event.id}: the trip ends at its destination and the watch report names the wake`, arrived.galaxy.shipWorldIdV116 === destination && arrived.voyageV188.transit === null && arrived.voyageV188.lastArrival.wakeId === event.id
    && (reportText || '').includes(`Réveil en cours de route : ${event.title.fr}`), { ship: arrived.galaxy.shipWorldIdV116, report: (reportText || '').slice(0, 260) });
  await context.close();
}

// ———————————————— D. Phone: short labels, bottom sheet, touch ————————————————
{
  const { context, page } = await open({ 'atf-v47-profile-1': JSON.stringify(fixture()) }, { viewport: { width: 390, height: 844 }, touch: true });
  const label = await page.evaluate(() => { const node = document.getElementById('title-orbit-label-v188'), box = node.getBoundingClientRect(); return { text: node.textContent, inside: box.left >= 0 && box.right <= innerWidth }; });
  check('D phone title: the orbit label fits the screen', /Cocyte/.test(label.text) && label.inside, label);
  await shot(page, 'd01-phone-title');
  await page.tap('#title-start'); await page.waitForTimeout(500); await page.tap('#title-continue'); await page.waitForTimeout(1500);
  await page.evaluate(() => globalThis.__ATF_V51__.showView('galaxy')); await page.waitForTimeout(900);
  const grid = await page.evaluate(() => { const map = document.getElementById('star-map'), nodes = [...map.querySelectorAll('.world-node')], boxes = nodes.map(node => node.getBoundingClientRect());
    const overlap = boxes.some((a, i) => boxes.some((b, j) => j > i && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1));
    return { nodes: nodes.length, minW: Math.min(...boxes.map(box => box.width)), minH: Math.min(...boxes.map(box => box.height)), overlap,
      code: getComputedStyle(nodes[0].querySelector('.world-node-code-v188')).display, canvas: getComputedStyle(map.querySelector('[data-star-chart-v188]')).display,
      controls: getComputedStyle(map.querySelector('.chart-controls-v188')).display, scroll: document.documentElement.scrollWidth <= innerWidth + 1 }; });
  check('D phone map: short labels on a grid of 44 px targets, no overlap, no sideways scroll', grid.nodes === 64 && grid.minW >= 44 && grid.minH >= 44 && !grid.overlap && grid.code !== 'none' && grid.canvas === 'none' && grid.controls === 'none' && grid.scroll, grid);
  await shot(page, 'd02-phone-map');
  const strip = await page.evaluate(() => { const nav = document.querySelector('[data-chart-archives-v188]'), buttons = [...(nav?.querySelectorAll('[data-landmark-v188]') || [])];
    return { shown: nav ? getComputedStyle(nav).display : 'none', count: buttons.length, minH: Math.min(...buttons.map(button => button.getBoundingClientRect().height)), scroll: document.documentElement.scrollWidth <= innerWidth + 1 }; });
  check('D phone landmarks: the archive cards stay reachable in a strip under the map (44 px targets)', strip.shown === 'flex' && strip.count === 6 && strip.minH >= 44 && strip.scroll, strip);
  await page.locator('[data-chart-archives-v188] [data-landmark-v188="lv-426"]').scrollIntoViewIfNeeded(); await page.tap('[data-chart-archives-v188] [data-landmark-v188="lv-426"]'); await page.waitForTimeout(500);
  const phoneCard = await dialogText(page);
  check('D phone landmarks: a tap opens the archive card with its source', /ARCHIVE · /.test(phoneCard || '') && /SOURCE/i.test(phoneCard || ''), (phoneCard || '').slice(0, 200));
  await shot(page, 'd02b-phone-archive');
  await page.locator('dialog.content-scene-v188 [data-content-dismiss-v188]').tap().catch(() => {}); await page.waitForTimeout(300);
  await page.tap(`.world-node[data-world-id="${NACRE}"]`); await page.waitForTimeout(500);
  const sheet = await page.evaluate(() => { const layout = document.querySelector('.galaxy-layout'), detail = document.getElementById('world-detail'), confirm = detail.querySelector('[data-confirm-jump-v115]'), box = confirm?.getBoundingClientRect();
    return { open: layout.classList.contains('world-sheet-open-v188'), role: detail.getAttribute('role'), system: Boolean(detail.querySelector('[data-system-canvas-v188]')), route: detail.querySelector('[data-voyage-route-v188]')?.textContent || '',
      confirmHeight: box?.height || 0, navigator: Boolean(detail.querySelector('[data-voyage-navigator-v188]')) }; });
  check('D phone sheet: the bottom sheet carries the system view, the route and the confirm control', sheet.open && sheet.role === 'dialog' && sheet.system && /années-lumière/.test(sheet.route) && sheet.confirmHeight >= 44 && sheet.navigator, sheet);
  await shot(page, 'd03-phone-sheet');
  await page.locator('[data-confirm-jump-v115]').scrollIntoViewIfNeeded(); await page.tap('[data-confirm-jump-v115]'); await page.waitForTimeout(500);
  check('D phone: a tap confirms the jump', (await stored(page)).voyageV188.pending?.destinationId === NACRE);
  await page.locator('[data-voyage-cancel-v188]').scrollIntoViewIfNeeded(); await page.tap('[data-voyage-cancel-v188]'); await page.waitForTimeout(400);
  check('D phone: a tap cancels it, nothing debited', (await stored(page)).voyageV188.pending === null && (await stored(page)).galaxy.resources.fuel === 64);
  await context.close();
}

// ———————————————— E. English ————————————————
{
  const save = fixture(); save.settings.language = 'en';
  const { context, page } = await open({ 'atf-v47-profile-1': JSON.stringify(save), 'atf-language-v185': 'en' });
  const label = await page.evaluate(() => document.getElementById('title-orbit-label-v188')?.textContent);
  await enter(page);
  await page.evaluate(() => globalThis.__ATF_V51__.showView('galaxy')); await page.waitForTimeout(900);
  await page.locator(`.world-node[data-world-id="${NACRE}"]`).click(); await page.waitForTimeout(400);
  const panel = await page.locator('#galaxy-jump-panel-v116').innerText();
  await page.locator(`.world-node[data-world-id="${FIORINA}"]`).click({ force: true }).catch(() => {});
  await page.evaluate(id => globalThis.__ATF_VOYAGE_V188__.ui.select(id), FIORINA); await page.waitForTimeout(300);
  const sealed = await page.locator('#galaxy-jump-panel-v116').innerText();
  await page.evaluate(() => globalThis.__ATF_VOYAGE_V188__.ui.openLandmark('fiorina-161')); await page.waitForTimeout(300);
  const card = await dialogText(page);
  check('E English: title label, route line, navigator, closed zone and archive card are in English', /IN ORBIT · Cocyte/.test(label || '') && /FREE JUMP INSIDE THE SECTOR · [\d.]+ light-years · \d+ days in hypersleep · \d+ fuel units · tank 64 → \d+/.test(panel)
    && /CONFIRM THE JUMP/.test(panel) && /Free jump inside the sector/.test(panel) && /To do: complete "The last relay"/.test(sealed) && /DOCUMENTED —/.test(card || '') && /not a 1:1 reproduction/.test(card || ''),
    { label, panel: panel.slice(0, 260), sealed: sealed.slice(0, 200), card: (card || '').slice(0, 160) });
  await shot(page, 'e01-english');
  await context.close();
}

await browser.close();
report.passed = report.checks.filter(entry => entry.passed).length; report.failed = report.checks.length - report.passed;
await writeFile(join(out, 'report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ passed: report.passed, failed: report.failed, pageErrors: report.pageErrors }));
if (report.failed || report.pageErrors.length) process.exitCode = 1;
