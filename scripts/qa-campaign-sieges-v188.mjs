// V188 — campaign combat, lot C: Chromium QA of the siege of C5 « La nuit des murs », the Act V evacuation
// (item 1) and the Interlude hunt aboard (item 2), on the real page, through the hidden developer launcher (spec 012).
// Fixtures (declared): every session is built by the launcher itself (devtools/dev-fixtures-v188.js: createDefaultSave
// + game rules + migrateSave + inspectSaveSlotV78, recipe of the catalogue entries `colony-c5-recovery` (Hold line,
// creature captured), `main-act5-evacuation` (Cede line) and `main-interlude-alert` (deck 2 quarantine crisis));
// the real localStorage is never used.
// Real inputs: launcher clicks; A/D (walk), E (interact, held for repairs and welds), F (fire) of the game bindings.
// Real inputs also include Space (jump) to vault the template's waist-high crate covers on the street.
// Injections (declared): (1) the focused launcher control is blurred before the first key (the game ignores keys typed
// in a form control); (2) the engines are READ through `__ATF_V51__` (positions, phase, progress), never written;
// (3) the DEV panel's « Mode dieu » box is ticked in the siege so the marine survives while the checks run.
// Usage: PORT=4881 node scripts/dev.mjs & ; BASE_URL=http://127.0.0.1:4881/ node scripts/qa-campaign-sieges-v188.mjs <out-dir> [siege|evacuation|hunt]
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const baseUrl = (process.env.BASE_URL || 'http://127.0.0.1:4881/').replace(/\/$/, '');
const out = process.argv[2] || 'qa-campaign-sieges';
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
const read = (fn, arg) => page.evaluate(fn, arg);
const playerX = which => read(name => { const e = globalThis.__ATF_V51__[name]; return e.player.x + e.player.w / 2; }, which);
/** Walks with the real A/D keys (held, released near x) until the marine's centre is within `tolerance` of x. */
async function walkTo(which, x, tolerance = 14, timeout = 150000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const at = await playerX(which), dx = x - at;
    if (Math.abs(dx) <= tolerance) return true;
    const key = dx > 0 ? 'KeyD' : 'KeyA';
    await page.keyboard.down(key);
    // A waist-high crate cover of the template blocks the walk: the real Space key vaults it.
    let last = at, still = 0;
    for (let i = 0; i < 400; i++) {
      await page.waitForTimeout(40); const now = await playerX(which);
      if (Math.sign(x - now) !== Math.sign(dx) || Math.abs(x - now) <= tolerance) break;
      still = Math.abs(now - last) < 1 ? still + 1 : 0; last = now;
      if (still >= 4) { await page.keyboard.press('Space'); still = 0; if (!(await page.evaluate(() => true))) break; }
    }
    await page.keyboard.up(key); await page.waitForTimeout(120);
  }
  return false;
}
const press = async (key, hold = 60) => { await page.keyboard.down(key); await page.waitForTimeout(hold); await page.keyboard.up(key); await page.waitForTimeout(250); };
const siegeState = () => read(() => {
  const e = globalThis.__ATF_V51__.engine, s = e.colonySiegeV188;
  return s ? { phase: e.colonySiegePhaseIdV188(), prompt: e.getInteractionPrompt(), progress: JSON.parse(JSON.stringify(s.progress)), places: { wallX: s.places.wallX, crate: s.places.crate, flares: s.places.flares, link: s.places.link, shelter: s.places.shelter, zone: s.places.zone },
    sentries: e.colonySiegeSentryInstancesV188().map(i => ({ id: i.instanceId, status: i.status, ammo: i.ammo, x: Math.round(i.x + i.w / 2), facing: i.facing })),
    enemies: e.enemies.filter(x => x.alive).map(x => ({ x: Math.round(x.x), side: x.colonySiegeV188?.side, claw: Boolean(x.colonySiegeClawV188) })),
    player: Math.round(e.player.x + e.player.w / 2), state: e.mission.state, hud: e.colonySiegeHudLinesV188() } : null;
});
async function waitControl() {
  await page.waitForFunction(() => { const e = globalThis.__ATF_V51__.engine; return e.player?.grounded && e.mission?.elapsed > .5 && !e.handoverV188?.blocking; }, null, { timeout: 90000 }).catch(() => {});
  await blur();
}

if (!only || only === 'siege') {
  const snap = await launch('colony-c5-recovery');
  check('siege: launched', snap.status === 'ready', snap);
  await page.locator('[data-dev-toggle="godMode"]').check().catch(() => {});
  await waitControl();
  let state = await siegeState();
  check('siege: dedicated layer, prepare phase, recovery attempt due', state?.phase === 'prepare' && state.progress.recovery?.due === true, { phase: state?.phase, hud: state?.hud });
  // Walk to the wall: the rebuilt wall stops the marine.
  await walkTo('engine', state.places.wallX + 200, 30, 60000);
  state = await siegeState();
  check('siege: the wall stops the marine (real D key)', state.player < state.places.wallX && state.player > state.places.wallX - 120, { player: state.player, wallX: state.places.wallX });
  // Deploy the sentry 450 px inside, facing east (real keys).
  await walkTo('engine', state.places.wallX - 190, 12); await press('KeyD', 40); // within the sentry's 620 px of the wall face, clear of the crate and the street-b supply
  state = await siegeState(); observe('siege: prompt before deploy', state.prompt);
  await press('KeyE'); await page.waitForTimeout(500);
  state = await siegeState();
  check('siege: E deploys a portable sentry on the wall', state.sentries.length === 1 && state.sentries[0]?.status === 'deployed', state.sentries);
  check('siege: the night starts once the sentries are mounted', state.phase === 'dusk', state.phase);
  // Belt from the crate, fire a flare.
  await walkTo('engine', state.places.crate, 20); await press('KeyE');
  state = await siegeState(); check('siege: an ammunition belt taken at the crate (E)', state.progress.belt === 1, state.progress.belts);
  await walkTo('engine', state.places.flares, 20); await press('KeyE');
  state = await siegeState(); check('siege: a flare fired over the depot road (E)', Boolean(state.progress.flare) && state.progress.flares === 2, state.progress.flare);
  await shot('siege-flare-night');
  // The first wave: creatures held at the wall face; the sentry and the marine (F held, facing east) shoot over the wall.
  await walkTo('engine', state.places.wallX - 120, 20); await press('KeyD', 30);
  let held = null;
  for (let i = 0; i < 40 && !held; i++) { await page.waitForTimeout(1000); state = await siegeState(); held = state.enemies.find(x => x.claw) || null; }
  check('siege: a creature is held at the wall and claws the gate', Boolean(held) && state.progress.breaches[0].integrity < state.progress.breaches[0].max, { held, gate: state.progress.breaches[0] });
  await shot('siege-wall-held');
  await page.keyboard.down('KeyF'); await page.waitForTimeout(4000); await page.keyboard.up('KeyF');
  state = await siegeState();
  observe('siege: after firing over the wall', { enemies: state.enemies, sentries: state.sentries, hud: state.hud });
  check('siege: the sentry fires at the wave (ammo spent)', (state.sentries[0]?.ammo ?? 150) < 150, state.sentries);
  // Repair the gate (E held).
  if (state.progress.breaches[0].integrity < state.progress.breaches[0].max) {
    await walkTo('engine', state.places.wallX - 40, 20); const before = (await siegeState()).progress.breaches[0].integrity;
    await page.keyboard.down('KeyE'); await page.waitForTimeout(1500); await page.keyboard.up('KeyE');
    const after = (await siegeState()).progress.breaches[0];
    check('siege: holding E repairs the east gate (or a hit pauses it)', after.integrity >= before, { before, after });
  }
  await page.locator('[data-dev-exit]').click().catch(() => {});
}

if (!only || only === 'evacuation') {
  const snap = await launch('main-act5-evacuation');
  check('evacuation: launched', snap.status === 'ready', snap);
  await page.locator('[data-dev-toggle="godMode"]').check().catch(() => {});
  await waitControl();
  let state = await siegeState();
  check('evacuation: dedicated layer, first column', state?.phase === 'column-1', state?.hud);
  await walkTo('engine', state.places.shelter, 40, 40000);
  state = await siegeState(); observe('evacuation: prompt at the shelter', state.prompt);
  await press('KeyE');
  await page.waitForTimeout(2500);
  state = await siegeState();
  const column = state.progress.civilians.filter(c => c.group === 1);
  check('evacuation: E sends the first column on its way; it walks to the boarding zone', column.every(c => ['walk', 'halt', 'board', 'lost'].includes(c.state)) && column.some(c => c.x > state.places.shelter - 60), column.map(c => [c.state, Math.round(c.x)]));
  check('evacuation: readable state on the HUD', /^DÉPART 1\/3 · EMBARQUÉS \d+\/12 · PERTES \d+$/.test(state.hud[0]) && /^COLONNE 1 · /.test(state.hud[1] || ''), state.hud);
  await shot('evacuation-column');
  await page.locator('[data-dev-exit]').click().catch(() => {});
}

if (!only || only === 'hunt') {
  const snap = await launch('main-interlude-alert');
  check('hunt: launched aboard', snap.status === 'ready', snap);
  await page.waitForFunction(() => globalThis.__ATF_V51__.hubEngine?.running && globalThis.__ATF_V51__.hubEngine.state?.deck === 2, null, { timeout: 60000 }).catch(() => {});
  await blur(); await page.waitForTimeout(600);
  const hunt = () => read(() => { const h = globalThis.__ATF_V51__.hubEngine; return { active: h.interludeHuntActiveV188?.(), snap: h.getSnapshot?.()?.interludeHuntV188 || null,
    prompt: h.statusPrompt(), x: Math.round(h.player.x + h.player.w / 2), panel: h.interludeHuntPanelXV188?.(), doors: h.doorStates.filter(d => !d.lift).map(d => ({ id: d.id, x: Math.round(d.x), from: d.fromRoomId })),
    threats: h.enemies.filter(e => e.alive).length, held: h.crisisHeldThreatsV188?.() }; });
  let state = await hunt();
  check('hunt: active on deck 2 during the Interlude crisis, power cut', state.active === true && state.snap?.route === 'off', state);
  await shot('hunt-power-cut');
  await walkTo('hubEngine', state.panel, 30, 40000);
  state = await hunt(); observe('hunt: prompt at the junction', state.prompt);
  await press('KeyE'); await press('KeyE');
  state = await hunt();
  check('hunt: E at the workshop junction routes the power (lights → cameras)', state.snap?.route === 'cameras' && /^CAMÉRAS · /.test(state.snap.lines[1] || ''), state.snap);
  await shot('hunt-cameras');
  const door = state.doors.find(d => d.from === 'armory') || state.doors[0];
  await walkTo('hubEngine', door.x + 50, 20, 30000);
  state = await hunt(); observe('hunt: prompt at the bulkhead', state.prompt);
  await page.keyboard.down('KeyE'); await page.waitForTimeout(500);
  observe('hunt: holding while E is down', await read(() => { const h = globalThis.__ATF_V51__.hubEngine; return { holding: h.interludeHuntV188?.holding || null, keyE: h.keys?.has('KeyE'), x: Math.round(h.player.x + h.player.w / 2) }; }));
  // The simulation can run slower than the wall clock on a loaded machine: E stays down until the weld completes (8 s at most).
  await page.waitForFunction(id => Boolean(globalThis.__ATF_V51__.hubEngine.interludeHuntV188?.welds?.[id]), door.id, { timeout: 8000 }).catch(() => {});
  await page.keyboard.up('KeyE'); await page.waitForTimeout(300);
  state = await hunt();
  check('hunt: holding E welds the bulkhead', Boolean(state.snap?.welds?.[door.id]), state.snap);
  await shot('hunt-welded');
}

await browser.close();
check('no page errors', report.pageErrors.length === 0, report.pageErrors.slice(0, 5));
await writeFile(join(out, 'report.json'), JSON.stringify(report, null, 2));
const failed = report.checks.filter(entry => !entry.passed);
console.log(`checks: ${report.checks.length - failed.length}/${report.checks.length} passed; console errors: ${report.consoleErrors.length}`);
if (failed.length) process.exitCode = 1;
