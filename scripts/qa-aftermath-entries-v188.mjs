// V188 — Chromium QA of the owner decisions of 2026-11-29 on the real page, through the hidden developer launcher (spec 012):
// MD-1 (the added missions' outcomes, seen where they apply) and V-7b (the second entries of S4 and 2.1), plus a look at MC-1.
// Fixtures (declared): every session is built by the launcher itself (devtools/dev-fixtures-v188.js: createDefaultSave + game
// rules + migrateSave + inspectSaveSlotV78) from the entries main-aftermath-command, main-aftermath-locker, main-aftermath-s4,
// main-aftermath-act4, voyage-landing-s4 and voyage-landing-relais. An added mission completed by a fixture records the outcome
// its debrief would, through applyAddedMissionResultV188 (defaults declared in DEV_ADDED_RECORDS_V188; Act IV uses `fence`).
// Real inputs: launcher clicks; A/D (walk), Space (jump over crate covers), E (doors, talk, the locker). The real localStorage is never used.
// Injections (declared): (1) the focused launcher control is blurred before the first key; (2) the engines are READ through
// `__ATF_V51__` / `__ATF_HUB_V51__` (positions, phases, progress), never written; (3) the DEV panel's « Mode dieu » box is
// ticked when available so the marine survives while the checks run.
// Usage: PORT=4971 node scripts/dev.mjs & ; BASE_URL=http://127.0.0.1:4971/ node scripts/qa-aftermath-entries-v188.mjs <out-dir> [only]
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const baseUrl = (process.env.BASE_URL || 'http://127.0.0.1:4971/').replace(/\/$/, '');
const out = process.argv[2] || 'qa-aftermath-entries';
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
const shot = async name => { const file = join(out, `${name}.jpg`); await page.screenshot({ path: file, type: 'jpeg', quality: 50 }); report.shots.push(file); };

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
const engineX = () => read(() => { const e = globalThis.__ATF_V51__.engine; return e.player.x + e.player.w / 2; });
async function walkTo(x, { tolerance = 14, timeout = 120000, doors = true } = {}) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const at = await engineX(), dx = x - at;
    if (Math.abs(dx) <= tolerance) return true;
    const key = dx > 0 ? 'KeyD' : 'KeyA';
    await page.keyboard.down(key);
    let last = at, still = 0;
    for (let i = 0; i < 400; i++) {
      await page.waitForTimeout(40); const now = await engineX();
      if (Math.sign(x - now) !== Math.sign(dx) || Math.abs(x - now) <= tolerance) break;
      still = Math.abs(now - last) < 1 ? still + 1 : 0; last = now;
      if (still >= 4) {
        const prompt = await read(() => globalThis.__ATF_V51__.engine.getInteractionPrompt?.() || '');
        // A closed door is opened with E (« ACTIONNER LA PORTE »); otherwise a crate cover is jumped (Space).
        if (doors && /PORTE/.test(prompt)) { await page.keyboard.up(key); await press('KeyE'); await page.waitForTimeout(1200); await page.keyboard.down(key); }
        else await page.keyboard.press('Space');
        still = 0;
      }
    }
    await page.keyboard.up(key); await page.waitForTimeout(120);
  }
  return false;
}
const press = async (key, hold = 60) => { await page.keyboard.down(key); await page.waitForTimeout(hold); await page.keyboard.up(key); await page.waitForTimeout(250); };
async function waitControl() {
  await page.waitForFunction(() => { const e = globalThis.__ATF_V51__?.engine; return e?.player?.grounded && e.mission?.elapsed > .5 && !e.handoverV188?.blocking; }, null, { timeout: 90000 }).catch(() => {});
  await blur();
  await page.evaluate(() => { const box = [...document.querySelectorAll('input[type=checkbox]')].find(input => /dieu|god/i.test(input.closest('label')?.textContent || '')); if (box && !box.checked) box.click(); });
  await blur();
}
const captions = () => read(() => JSON.stringify(globalThis.__ATF_V51__.engine.captions || globalThis.__ATF_V51__.engine.captionLog || null) + ' ' + document.body.innerText);

// —— MD-1 · Command panel « Suites des missions » ——
if (!only || only === 'command') {
  const snap = await launch('main-aftermath-command');
  await page.waitForTimeout(800);
  const panel = await read(() => { const host = document.getElementById('added-outcomes-v188'); return host ? { hidden: host.hidden, visible: host.offsetParent !== null, items: [...host.querySelectorAll('li')].map(li => [li.dataset.addedOutcomeV188, li.textContent.slice(0, 90)]) } : null; });
  check('MD-1 · Command lists the aftermath of the added missions (visible)', panel && !panel.hidden && panel.items.length >= 10, { status: snap?.status, injections: snap?.injections, panel });
  await page.locator('#added-outcomes-v188').scrollIntoViewIfNeeded().catch(() => {});
  await shot('md1-command-panel');
}

// —— MD-1 · ECHO-8 locker (real E in the cryo bay) ——
if (!only || only === 'locker') {
  await launch('main-aftermath-locker'); await page.waitForTimeout(1200); await blur();
  const before = await read(() => { const h = globalThis.__ATF_V51__?.hub || globalThis.__ATF_HUB_V51__ || null; return { belongings: Boolean(h?.kesslerBelongingsV188), x: h?.player ? Math.round(h.player.x) : null, room: h?.currentRoom?.()?.id || null }; });
  observe('MD-1 · hub before E', before);
  await press('KeyE'); await page.waitForTimeout(500);
  const text = await read(() => document.body.innerText);
  check('MD-1 · the ECHO-8 locker shows Kessler’s belongings and Tamsin Velez’s line (real E)', /lettre jamais envoyée/.test(text) && /Tamsin Velez/.test(text), text.match(/Les effets du sergent Kessler[^·]*/)?.[0]?.slice(0, 200) || null);
  await shot('md1-locker');
}

// —— MD-1 · S4 starts with the primed repressurisation ——
if (!only || only === 's4') {
  await launch('main-aftermath-s4'); await waitControl();
  const s4 = await read(() => { const e = globalThis.__ATF_V51__.engine, l = e.stationLevelV188; return l ? { phase: e.stationPhaseIdV188(), valves: { ...l.progress.valves }, primed: Boolean(l.primedV188) } : null; });
  const said = await captions();
  check('MD-1 · S4: the junction valve is open from the start (« Le moyeu »)', s4?.valves?.junction === 1 && s4.valves.habitation === 0 && s4.primed, s4);
  observe('MD-1 · S4: Kwan’s radio line on screen or in the caption log', /KWAN/.test(said));
  // Real input: the marine walks from the quay with A/D (to the cargo bulkhead) and the level stays in its nest phase.
  const startX = await engineX(); await walkTo(startX + 700); const moved = Math.round(await engineX() - startX);
  check('MD-1 · S4: real keys move the marine, the level keeps the primed valve', moved > 400 && (await read(() => globalThis.__ATF_V51__.engine.stationLevelV188.progress.valves.junction)) === 1, { moved });
  await shot('md1-s4');
}

// —— MD-1 · Act IV after the depot road (fence → industrial ladder half done) ——
if (!only || only === 'act4') {
  await launch('main-aftermath-act4'); await waitControl();
  const bc = await read(() => { const e = globalThis.__ATF_V51__.engine, s = e.blackCocoonV121; return s ? { lift: s.liftProgress, valve: s.valveProgress, route: s.route, exit: e.addedDepotExitV188?.route || null,
    checkpoint: e.blackCocoonCheckpointV121?.specialOperation?.blackCocoonV121?.liftProgress ?? null } : null; });
  const said = await captions();
  check('MD-1 · Act IV: the industrial ladder scouted by the fence starts half done (live and checkpoint)', bc?.lift === 3 && bc.valve === 0 && bc.exit === 'industrial' && bc.checkpoint === 3, bc);
  observe('MD-1 · Act IV: Harlow’s radio line on screen or in the caption log', /HARLOW/.test(said));
  // Real input: E held at the cocoon cuts the resin (the same mission, played from the scouted state).
  await page.keyboard.down('KeyE'); await page.waitForTimeout(4600); await page.keyboard.up('KeyE'); await page.waitForTimeout(300);
  const freed = await read(() => globalThis.__ATF_V51__.engine.blackCocoonV121?.freed);
  check('MD-1 · Act IV: real held E frees the operator; the scouted preset is kept', freed === true && (await read(() => globalThis.__ATF_V51__.engine.blackCocoonV121.liftProgress)) === 3, { freed });
  await shot('md1-act4');
}

// —— V-7b · S4 by the aft service airlock ——
if (!only || only === 'entry-s4') {
  const snap = await launch('voyage-landing-s4'); await waitControl();
  const arrival = await read(() => { const e = globalThis.__ATF_V51__.engine, l = e.stationLevelV188; return { site: e.landingSiteV188?.siteId || null, x: Math.round(e.player.x + e.player.w / 2), checkpoint: e.checkpoint?.id,
    phase: e.stationPhaseIdV188?.() || null, nest: l?.places.nest.x, outer: l?.places.doors.outer?.x, aft: l?.places.doors.aft?.x }; });
  check('V-7b · S4: the squad lands at the aft service airlock (site, insertion checkpoint, first phase)', arrival.site === 'sas-arriere' && arrival.x > 4800 && arrival.checkpoint === 'insertion' && arrival.phase === 'nest', { status: snap?.status, injections: snap?.injections, arrival });
  await shot('v7b-s4-arrival');
  const reached = await walkTo(arrival.nest - 40, { timeout: 90000 });
  const after = await read(() => { const e = globalThis.__ATF_V51__.engine, l = e.stationLevelV188; return { x: Math.round(e.player.x + e.player.w / 2), outerOpen: l.places.doors.outer.open, aftOpen: l.places.doors.aft.open, alive: e.player.alive }; });
  check('V-7b · S4: real A, E at the outer airlock and the aft bulkhead, under the nest', reached && after.outerOpen && after.aftOpen, after);
  await shot('v7b-s4-under-nest');
}

// —— V-7b · 2.1 by the east flight platform ——
if (!only || only === 'entry-relais') {
  const snap = await launch('voyage-landing-relais'); await waitControl();
  const arrival = await read(() => { const e = globalThis.__ATF_V51__.engine, l = e.queensLevelV188; return { site: e.landingSiteV188?.siteId || null, x: Math.round(e.player.x + e.player.w / 2), checkpoint: e.checkpoint?.id,
    phase: e.queensPhaseIdV188?.() || null, foreman: l?.places.foreman.x, extraction: l?.places.extraction }; });
  check('V-7b · 2.1: Orlov sets the squad down on the east flight platform (site, insertion checkpoint, miners phase)', arrival.site === 'aire' && Math.abs(arrival.x - arrival.extraction) < 40 && arrival.checkpoint === 'insertion' && arrival.phase === 'miners', { status: snap?.status, injections: snap?.injections, arrival });
  await shot('v7b-relais-arrival');
  const reached = await walkTo(arrival.foreman, { timeout: 120000 });
  await press('KeyE'); await page.waitForTimeout(400);
  const after = await read(() => { const e = globalThis.__ATF_V51__.engine; return { phase: e.queensPhaseIdV188(), checkpoint: e.checkpoint?.id, x: Math.round(e.player.x + e.player.w / 2) }; });
  check('V-7b · 2.1: real A through the east shutter to the foreman, E starts the alerts (phase checkpoint at the relay)', reached && after.phase === 'alerts' && after.checkpoint === 'queens-2-1-relais-alerts', after);
  await shot('v7b-relais-foreman');
}

report.pageErrors = [...new Set(report.pageErrors)];
check('no page errors', report.pageErrors.length === 0, report.pageErrors.slice(0, 5));
await writeFile(join(out, 'report.json'), JSON.stringify(report, null, 2));
await browser.close();
const failed = report.checks.filter(entry => !entry.passed);
console.log(JSON.stringify({ checks: report.checks.length, failed: failed.length }));
process.exitCode = failed.length ? 1 : 0;
