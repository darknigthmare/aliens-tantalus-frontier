// V188 — Chromium QA of the owner decisions of 2026-12-05 on the real page, through the hidden developer launcher (spec
// 012): MD-4b (Act IV: Delta and Kappa follow the approach of « La route du dépôt », ditch and industrial ladder) and Q-M9-b
// (Sanaa Doyle's smartgun sight raised aboard, lowered in missions, nothing with the squad-rig switch off).
// Fixtures (declared): every session is built by the launcher itself (devtools/dev-fixtures-v188.js: createDefaultSave +
// game rules + migrateSave + inspectSaveSlotV78) from the entries main-aftermath-act4-drain, main-aftermath-act4 (fence),
// main-sanaa-hub and main-smartgun-mission. The real localStorage is never used.
// Real inputs: launcher clicks; A/D (walk), W (climb), E (Delta), E held (valve, industrial ladder, Kappa beacons).
// Injections (declared): (1) the focused launcher control is blurred before the first key; (2) the engines are READ through
// `__ATF_V51__`, never written — except (3) MD-4b: the Black Cocoon state is advanced to « relay contacted » and the
// marine placed at the scouted exit, then at the tunnel's east end (ditch) or the industrial ladder foot (fence) (the
// cocoon, the bag and the relay are covered by the Act IV suites); (4) the DEV panel's « Mode dieu » box is ticked when
// available; (5) Q-M9-b mission: the squad is set to Sanaa Doyle (`engine.crewRuntime` + `configureMissionSquad()`, as
// qa-squad-likeness-v188.mjs), and the members' V188 fields cleared after the DEV panel's « ancien rendu (atlas) » box is
// clicked; (6) Q-M9-b hub: `settings.squadRigV188 = false` in the hub's routine-context copy of the save (what the Options
// switch stores) for the switch-off check.
// Usage: PORT=5001 node scripts/dev.mjs & ; BASE_URL=http://127.0.0.1:5001/ node scripts/qa-owner-decisions-20261205-v188.mjs <out-dir> [only]
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.ATF_PLAYWRIGHT_MODULE || '/opt/node-tools/node_modules/playwright');
const baseUrl = (process.env.BASE_URL || 'http://127.0.0.1:5001/').replace(/\/$/, '');
const out = process.argv[2] || 'qa-owner-decisions-20261205';
const only = process.argv[3] || '';
await mkdir(out, { recursive: true });
const report = { baseUrl, checks: [], observations: [], pageErrors: [], consoleErrors: [], shots: [] };
const check = (label, condition, evidence = null) => { report.checks.push({ label, passed: Boolean(condition), evidence }); console.log(JSON.stringify({ check: label, passed: Boolean(condition), evidence })); };
const observe = (label, evidence) => { report.observations.push({ label, evidence }); console.log(JSON.stringify({ observe: label, evidence })); };

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 800 } });
const page = await context.newPage(); page.setDefaultTimeout(30000);
page.on('pageerror', error => report.pageErrors.push(`${page.url()} :: ${error.message}`));
page.on('console', message => { if (message.type() === 'error' && !/Service Worker registration blocked|Failed to load resource/.test(message.text())) report.consoleErrors.push(message.text().slice(0, 300)); });
const shot = async (name, clip) => { const file = join(out, `${name}.jpg`); await page.screenshot({ path: file, type: 'jpeg', quality: 45, ...(clip ? { clip } : {}) }); report.shots.push(file); };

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
const prompt = () => read(() => globalThis.__ATF_V51__.engine.getInteractionPrompt?.() || '');
async function walkTo(x, { tolerance = 14, timeout = 60000 } = {}) {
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
      if (still >= 4) { await page.keyboard.press('Space'); still = 0; }
    }
    await page.keyboard.up(key); await page.waitForTimeout(120);
  }
  return false;
}
async function waitControl() {
  await page.waitForFunction(() => { const e = globalThis.__ATF_V51__?.engine; return e?.player?.grounded && e.mission?.elapsed > .5 && !e.handoverV188?.blocking; }, null, { timeout: 90000 }).catch(() => {});
  await blur();
  await page.evaluate(() => { const box = [...document.querySelectorAll('input[type=checkbox]')].find(input => /dieu|god/i.test(input.closest('label')?.textContent || '')); if (box && !box.checked) box.click(); });
  await blur();
}
const holdE = async ms => { await page.keyboard.down('KeyE'); await page.waitForTimeout(ms); await page.keyboard.up('KeyE'); await page.waitForTimeout(300); };
const props = () => read(() => { const p = globalThis.__ATF_V51__.engine.blackCocoonPropsV121; return Object.fromEntries(['surface', 'delta', 'beacon1', 'beacon2', 'ramp'].map(k => [k, Math.round(p[k].x)])); });

// —— MD-4b · Act IV, Delta and Kappa by the approach ——
for (const [name, entry, exit, holdMs] of [['ditch', 'main-aftermath-act4-drain', 'cooling', 2200], ['ladder', 'main-aftermath-act4', 'industrial', 4400]]) {
  if (only && only !== name) continue;
  const snap = await launch(entry); await waitControl();
  const ready = await read(() => { const e = globalThis.__ATF_V51__.engine, a = e.addedDepotArrivalV188; return a ? { kind: a.kind, ladderX: a.ladderX ?? null, x: a.x, cover: a.cover } : null; });
  check(`MD-4b · ${name}: the arrival and its Delta/Kappa cover are prepared`, ready?.cover?.beacon2 && ready.cover.delta, { status: snap?.status, injections: snap?.injections, ready });
  // Injection (3): « relay contacted », the marine at the scouted exit.
  await read(exit => { const e = globalThis.__ATF_V51__.engine, s = e.blackCocoonV121, v = e.blackCocoonPropsV121[exit];
    Object.assign(s, { freed: true, equipmentRecovered: true, relayContact: true, power: 'battery', battery: true }); e.syncBlackCocoonWorldV121();
    Object.assign(e.player, { x: v.x - e.player.w / 2, y: v.groundY - e.player.h, vx: 0, vy: 0 }); }, exit);
  await page.waitForTimeout(300);
  // Real E held; a creature's hit pauses a held action, so up to three tries (the marine re-placed at the exit: injection 3).
  for (let attempt = 0; attempt < 3 && !(await read(() => globalThis.__ATF_V51__.engine.blackCocoonV121.route)); attempt++) {
    if (attempt) await read(exit => { const e = globalThis.__ATF_V51__.engine, v = e.blackCocoonPropsV121[exit]; Object.assign(e.player, { x: v.x - e.player.w / 2, y: v.groundY - e.player.h, vx: 0, vy: 0 }); }, exit);
    await page.waitForTimeout(200);
    await holdE(holdMs);
  }
  const opened = await read(() => globalThis.__ATF_V51__.engine.blackCocoonV121.route);
  check(`MD-4b · ${name}: real E held finishes the half-done exit`, opened === (name === 'ditch' ? 'cooling' : 'industrial'), opened);
  const layout = await props();
  check(`MD-4b · ${name}: Delta and Kappa now stand on the cover of this approach`, ['delta', 'beacon1', 'beacon2', 'ramp'].every(k => layout[k] === ready.cover[k].x), { layout, cover: ready.cover });
  // Injection (3): the tunnel's east end (ditch) or the industrial ladder foot (fence); then real D / W / D.
  await read(name => { const e = globalThis.__ATF_V51__.engine, l = e.ladders.find(x => x.id === 'colony-e19');
    Object.assign(e.player, { x: (name === 'ditch' ? 3600 : l.x) - e.player.w / 2, y: 570 - e.player.h, vx: 0, vy: 0 }); }, name);
  await page.waitForTimeout(300);
  if (name === 'ditch') await walkTo(ready.ladderX, { tolerance: 8, timeout: 30000 });
  await page.keyboard.down('KeyW');
  await page.waitForFunction(() => { const p = globalThis.__ATF_V51__.engine.player; return !p.climbing && p.y + p.h <= 471; }, null, { timeout: 15000 }).catch(() => {});
  await page.keyboard.up('KeyW');
  await page.keyboard.down('KeyD');
  await page.waitForFunction(() => globalThis.__ATF_V51__.engine.blackCocoonV121.surfaceReached, null, { timeout: 15000 }).catch(() => {});
  await page.keyboard.up('KeyD'); await page.waitForTimeout(300);
  const arrived = await read(() => { const e = globalThis.__ATF_V51__.engine; return { surface: e.blackCocoonV121.surfaceReached, grace: Boolean(e.insertionGraceV188?.surfaceArrivalV188), checkpoint: e.blackCocoonCheckpointV121?.blackCocoonV121?.surfaceReached ?? e.blackCocoonCheckpointV121?.specialOperation?.blackCocoonV121?.surfaceReached ?? null,
    captions: (e.captionsV188 || e.captions || []).slice?.(-4)?.map?.(c => c.text || c) || null }; });
  check(`MD-4b · ${name}: real W/D: out on the surface (arrival, grace)`, arrived.surface && arrived.grace, arrived);
  const reachedDelta = await walkTo(ready.cover.delta.x, { tolerance: 40 });
  const deltaPrompt = await prompt();
  await page.keyboard.press('KeyE'); await page.waitForTimeout(400);
  const refused = await read(() => { const e = globalThis.__ATF_V51__.engine; return { abandoned: e.blackCocoonV121.deltaAbandoned, journal: [...e.blackCocoonV121.journal], x: Math.round(e.player.x + e.player.w / 2) }; });
  check(`MD-4b · ${name}: real D to Delta beyond the approach, E has it evaluated and refused (checkpoint)`, reachedDelta && /DELTA/.test(deltaPrompt) && refused.abandoned && refused.journal.includes('delta'), { deltaPrompt, refused });
  await shot(`md4b-${name}-delta`);
  for (const [index, key] of [[1, 'beacon2'], [0, 'beacon1']]) {
    // Real A and E held; a hit pauses a held action, so up to three tries.
    for (let attempt = 0; attempt < 3 && !(await read(i => globalThis.__ATF_V51__.engine.blackCocoonV121.beacons[i], index)); attempt++) {
      await walkTo(ready.cover[key].x, { tolerance: 30 });
      await holdE(2400);
    }
  }
  const kappa = await read(() => { const e = globalThis.__ATF_V51__.engine, s = e.blackCocoonV121, c = e.blackCocoonCheckpointV121; return { beacons: [...s.beacons], phase: s.phase, x: Math.round(e.player.x + e.player.w / 2),
    checkpointX: c ? Math.round(c.player.x + e.player.w / 2) : null, inZone: Math.abs(e.player.x + e.player.w / 2 - e.blackCocoonPropsV121.beacon2.x) < 610 }; });
  check(`MD-4b · ${name}: real A back over the approach, E held arms both Kappa beacons; hold phase and its checkpoint at Kappa`, kappa.beacons.every(Boolean) && kappa.phase === 'hold' && Math.abs(kappa.checkpointX - ready.cover.beacon1.x) < 80 && kappa.inZone, kappa);
  observe(`MD-4b · ${name}: the zone covers the ladder head`, { anchor: ready.cover.anchorX, beacon2: ready.cover.beacon2.x, distance: Math.abs(ready.cover.beacon2.x - ready.cover.anchorX) });
  await shot(`md4b-${name}-kappa`);
}

// —— Q-M9-b · Sanaa's sight ——
if (!only || only === 'hub') {
  const snap = await launch('main-sanaa-hub'); await page.waitForTimeout(1500); await blur();
  const hubX = () => read(() => { const h = globalThis.__ATF_V51__.hubEngine; return h.player.x + h.player.w / 2; });
  const sanaaAt = () => read(() => { const h = globalThis.__ATF_V51__.hubEngine, n = (h.npcs || []).find(x => x.crewId === 'crew-07-sanaa-doyle'); return n ? { x: Math.round(n.x + n.w / 2), sight: n.headSightV188 || null, atlas: n.humanVisualV133?.id || null } : null; });
  const first = await sanaaAt();
  // Real A/D towards her.
  if (first) { const key = first.x > await hubX() ? 'KeyD' : 'KeyA'; await page.keyboard.down(key); for (let i = 0; i < 60 && Math.abs(first.x - await hubX()) > 160; i++) await page.waitForTimeout(50); await page.keyboard.up(key); }
  await page.waitForTimeout(800);
  const hub = await sanaaAt();
  check('Q-M9-b · hub: Sanaa Doyle wears her smartgun sight raised aboard', hub?.sight?.raised === true && hub.sight.slot === 'weapon.m56-smartgun.head-sight.v188', { status: snap?.status, injections: snap?.injections, hub, setting: await read(() => globalThis.__ATF_V51__.hubEngine.npcRoutineContextV62?.save?.settings?.squadRigV188 ?? null) });
  const clip = await read(() => { const h = globalThis.__ATF_V51__.hubEngine, n = h.npcs.find(x => x.crewId === 'crew-07-sanaa-doyle'), c = document.querySelector('#hub-canvas'), r = c.getBoundingClientRect(), k = r.width / 1280;
    const sx = (n.x - (h.camera?.x || 0)) * k + r.left, sy = (n.y - (h.camera?.y || 0)) * k + r.top; return { x: Math.max(0, sx - 90), y: Math.max(0, sy - 80), width: 220, height: 220 }; });
  await shot('qm9b-hub-sanaa', clip);
  // Injection (6): the switch off → nothing drawn, no field.
  await read(() => { const h = globalThis.__ATF_V51__.hubEngine; h.npcRoutineContextV62.save.settings.squadRigV188 = false; for (const n of h.npcs) delete n.headSightV188; });
  await page.waitForTimeout(500);
  const off = await sanaaAt();
  check('Q-M9-b · hub: with the squad-rig switch off, no sight is drawn and no field is written', off && !('sight' in off && off.sight), off);
  await read(() => { globalThis.__ATF_V51__.hubEngine.npcRoutineContextV62.save.settings.squadRigV188 = true; });
}
if (!only || only === 'mission') {
  const snap = await launch('main-smartgun-mission'); await waitControl();
  // Injection (5): Sanaa Doyle in the squad.
  await page.evaluate(async () => {
    const { CREW } = await import('/src/content.js');
    const e = globalThis.__ATF_V51__.engine;
    e.player.operatorId = 'player-echo9'; e.playerIdentityV84 = { ...(e.playerIdentityV84 || {}), id: 'player-echo9' };
    e.crewRuntime = [{ id: 'player-echo9', status: 'active' }, { ...CREW.find(m => m.id === 'crew-07-sanaa-doyle') }];
    e.configureMissionSquad();
  });
  await page.keyboard.down('KeyD'); await page.waitForTimeout(900); await page.keyboard.up('KeyD'); await page.waitForTimeout(400);
  const sanaa = () => read(() => { const e = globalThis.__ATF_V51__.engine, m = (e.activeSquadActors?.() || e.squadActors || []).find(x => x.crewId === 'crew-07-sanaa-doyle');
    return m ? { sight: m.squadRigVisualV188?.headSightV188 ?? null, rig: Boolean(m.squadRigVisualV188), grip: m.squadRigVisualV188 ? 'rig' : 'atlas' } : null; });
  const on = await sanaa();
  check('Q-M9-b · mission: Sanaa Doyle on the squad rig wears the sight (lowered: the mission painter)', on?.sight === 'weapon.m56-smartgun.head-sight.v188', { status: snap?.status, injections: snap?.injections, on });
  await shot('qm9b-mission');
  // The DEV panel's « Coéquipiers : ancien rendu (atlas) » box (a real click), then the members' old V188 fields are cleared (injection 5).
  await page.evaluate(() => { const box = [...document.querySelectorAll('input[type=checkbox]')].find(input => /ancien rendu|legacy/i.test(input.closest('label')?.textContent || '')); if (box && !box.checked) box.click(); });
  await blur();
  await read(() => { const e = globalThis.__ATF_V51__.engine; for (const m of e.activeSquadActors?.() || []) for (const k of Object.keys(m)) if (/^squadRig/.test(k)) delete m[k]; });
  await page.keyboard.down('KeyA'); await page.waitForTimeout(500); await page.keyboard.up('KeyA'); await page.waitForTimeout(300);
  const off = await sanaa();
  check('Q-M9-b · mission: switch off → the old atlas path, no rig and no sight', off && off.rig === false && off.sight === null, off);
  observe('Q-M9-b · mission: dev legacy toggle state', await read(() => ({ off: globalThis.__ATF_V51__.engine.squadRigDevOffV188 ?? null, toggle: globalThis.__ATF_DEV_V188__?.toggles?.squadLegacyAtlas ?? null })));
}

report.pageErrors = [...new Set(report.pageErrors)];
check('no page errors', report.pageErrors.length === 0, report.pageErrors.slice(0, 5));
await writeFile(join(out, 'report.json'), JSON.stringify(report, null, 2));
await browser.close();
const failed = report.checks.filter(entry => !entry.passed);
console.log(JSON.stringify({ checks: report.checks.length, failed: failed.length }));
process.exitCode = failed.length ? 1 : 0;
