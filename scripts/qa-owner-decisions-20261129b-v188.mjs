// V188 — Chromium QA of the owner decisions of 2026-11-29 (second round) on the real page, through the hidden developer
// launcher (spec 012): MD-4 (Act IV arrival by the ditch), V-7d (QZ-17 by the aft quay and the maintenance duct), V-7e
// (S2 by the aft airlock, 3.1 by the plateau), R1-a (Echo-9 strip) and Q-M9 (the smartgun sight, hub and mission); since
// 2026-12-05 also MD-4b, Q-M9-b (block before the report, with its own declared fixtures and injections).
// Fixtures (declared): every session is built by the launcher itself (devtools/dev-fixtures-v188.js: createDefaultSave +
// game rules + migrateSave + inspectSaveSlotV78) from the entries main-aftermath-act4-drain, voyage-landing-qz17,
// voyage-landing-s2, voyage-landing-peau, main-echo9-reserve, main-smartgun-hub and main-smartgun-mission (declared
// launcher injections: landing-site-chosen, weapon-equipped).
// Real inputs: launcher clicks; A/D (walk), W (climb), S (crouch), Space (jump over crate covers), E (doors, breakers,
// the duct, the marker), E held (valve, override). The real localStorage is never used.
// Injections (declared): (1) the focused launcher control is blurred before the first key; (2) the engines are READ through
// `__ATF_V51__` / `__ATF_HUB_V51__`, never written — except (3) MD-4: the Black Cocoon state is advanced to « relay
// contacted » and the marine placed at the cooling valve, then at the tunnel's east end (the cocoon, the bag and the relay
// are covered by the Act IV suites); (4) the DEV panel's « Mode dieu » box is ticked when available.
// Usage: PORT=4981 node scripts/dev.mjs & ; BASE_URL=http://127.0.0.1:4981/ node scripts/qa-owner-decisions-20261129b-v188.mjs <out-dir> [only]
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const baseUrl = (process.env.BASE_URL || 'http://127.0.0.1:4981/').replace(/\/$/, '');
const out = process.argv[2] || 'qa-owner-decisions-20261129b';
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
const press = async (key, hold = 60) => { await page.keyboard.down(key); await page.waitForTimeout(hold); await page.keyboard.up(key); await page.waitForTimeout(250); };
async function walkTo(x, { tolerance = 14, timeout = 120000, onStuck = null } = {}) {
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
      const said = await prompt();
      if (onStuck && await onStuck(said, key)) { still = 0; continue; }
      still = Math.abs(now - last) < 1 ? still + 1 : 0; last = now;
      if (still >= 4) {
        if (/PORTE/.test(said)) { await page.keyboard.up(key); await press('KeyE'); await page.waitForTimeout(1200); await page.keyboard.down(key); }
        else await page.keyboard.press('Space');
        still = 0;
      }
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

// —— V-7d · QZ-17 by the aft quay ——
if (!only || only === 'qz17') {
  const snap = await launch('voyage-landing-qz17'); await waitControl();
  const arrival = await read(() => { const e = globalThis.__ATF_V51__.engine, r = e.qz17EndAccessV188?.rear; return { site: e.landingSiteV188?.siteId || null, x: Math.round(e.player.x + e.player.w / 2),
    checkpoint: e.checkpoint?.id, aft: r?.aft.x, inner: r?.inner.x, moved: r?.moved?.length ?? null }; });
  check('V-7d · QZ-17: the squad lands on the aft quay (site, insertion checkpoint), the command wave moved past 900 px of the duct', arrival.site === 'sas-arriere' && arrival.x > 4800 && arrival.checkpoint === 'insertion' && arrival.moved >= 4,
    { status: snap?.status, injections: snap?.injections, arrival });
  await shot('v7d-qz17-arrival');
  let cut = false;
  const reached = await walkTo(arrival.aft + 20, { timeout: 90000, onStuck: async (said, key) => {
    if (/COUPER L’ARC/.test(said) && !cut) { await page.keyboard.up(key); await press('KeyE'); cut = true; await page.keyboard.down(key); return true; } return false; } });
  check('V-7d · QZ-17: real A, E at the outer airlock, E at the quay-side breaker panel, to the duct’s aft mouth', reached && cut, { reached, cut, x: Math.round(await engineX()), prompt: await prompt() });
  check('V-7d · QZ-17: the duct offers a manual override', /FORÇAGE MANUEL · CONDUIT DE MAINTENANCE/.test(await prompt()), await prompt());
  await shot('v7d-qz17-override');
  await page.keyboard.down('KeyE'); await page.waitForTimeout(150); await page.keyboard.up('KeyE');
  await page.keyboard.down('KeyE'); await page.waitForTimeout(2600); await page.keyboard.up('KeyE'); await page.waitForTimeout(300);
  const overridden = await read(() => globalThis.__ATF_V51__.engine.qz17EndAccessV188.rear.overridden);
  check('V-7d · QZ-17: E held 2 s overrides the duct', overridden === true, { overridden, prompt: await prompt() });
  await press('KeyE'); await page.waitForTimeout(3200);
  const emerged = await read(() => { const e = globalThis.__ATF_V51__.engine, r = e.qz17EndAccessV188.rear; return { x: Math.round(e.player.x + e.player.w / 2), inner: r.inner.x, checkpoint: e.checkpoint?.id,
    grace: Boolean(e.insertionGraceV188?.qz17RearDuctV188 || r.crossings), near: e.enemies.filter(n => (n.alive || n.dormant) && !n.isBoss && Math.abs(n.x + n.w / 2 - r.inner.x) < 900).length }; });
  check('V-7d · QZ-17: E crawls through the duct; out inside the aft bulkhead, emergence checkpoint, nothing within 900 px', Math.abs(emerged.x - emerged.inner) < 80 && emerged.checkpoint === 'qz17-rear-duct' && emerged.near === 0, emerged);
  await shot('v7d-qz17-emerged');
}

// —— V-7e · S2 by the aft airlock ——
if (!only || only === 's2') {
  const snap = await launch('voyage-landing-s2'); await waitControl();
  const arrival = await read(() => { const e = globalThis.__ATF_V51__.engine, l = e.stationLevelV188; return { site: e.landingSiteV188?.siteId || null, x: Math.round(e.player.x + e.player.w / 2), rear: Boolean(l?.places.rearV188),
    phase: e.stationPhaseIdV188?.(), low: l?.places.breakers[0].x }; });
  check('V-7e · S2: the squad docks at the aft airlock; the breakers are those of the aft side', arrival.site === 'sas-arriere' && arrival.rear && arrival.phase === 'sectors' && arrival.x > 4800, { status: snap?.status, injections: snap?.injections, arrival });
  const reached = await walkTo(arrival.low, { timeout: 90000 });
  await page.waitForTimeout(500);
  const before = { x: Math.round(await engineX()), prompt: await prompt(), state: await read(() => { const e = globalThis.__ATF_V51__.engine; return { feet: e.player.y + e.player.h, grounded: e.player.grounded, cands: (e.interactionCandidatesV188?.(e.player) || []).map(c => [c.kind, c.prompt]), alive: e.player.alive, mission: e.mission?.state }; }) };
  await press('KeyE'); await page.waitForTimeout(300);
  const after = await read(() => { const l = globalThis.__ATF_V51__.engine.stationLevelV188; return { breakers: { ...l.progress.breakers }, message: l.message?.text || null }; });
  Object.assign(after, { reached, before });
  check('V-7e · S2: real A through the outer airlock and the aft bulkhead, E resets the aft-deck breaker', reached && after.breakers.dock === true, after);
  await shot('v7e-s2-breaker');
}

// —— V-7e · 3.1 by the plateau ——
if (!only || only === 'peau') {
  const snap = await launch('voyage-landing-peau'); await waitControl();
  const arrival = await read(() => { const e = globalThis.__ATF_V51__.engine, l = e.queensLevelV188; return { site: e.landingSiteV188?.siteId || null, x: Math.round(e.player.x + e.player.w / 2),
    plateau: l?.places.nodes.surfaceB.x, marker: l?.places.marker.x, noisy: Boolean(l?.plateauLandingV188), noise: Math.round(l?.noise?.level || 0), peak: l?.progress.noisePeak }; });
  check('V-7e · 3.1: the dropship sets down on the exposed plateau, and the landing rings the crust', arrival.site === 'plateau' && Math.abs(arrival.x - arrival.plateau) < 40 && arrival.noisy && arrival.peak >= 40, { status: snap?.status, injections: snap?.injections, arrival });
  await shot('v7e-peau-arrival');
  await page.keyboard.down('KeyS');
  const reached = await walkTo(arrival.marker, { timeout: 150000 });
  await page.keyboard.up('KeyS');
  await press('KeyE'); await page.waitForTimeout(400);
  const after = await read(() => { const e = globalThis.__ATF_V51__.engine; return { phase: e.queensPhaseIdV188(), checkpoint: e.checkpoint?.id }; });
  check('V-7e · 3.1: real S+D to the survey marker, E reads it (hatch phase checkpoint)', reached && after.phase === 'hatch' && after.checkpoint === 'queens-3-1-peau-hatch', after);
  await shot('v7e-peau-marker');
}

// —— MD-4 · Act IV arrival by the ditch ——
if (!only || only === 'act4') {
  const snap = await launch('main-aftermath-act4-drain'); await waitControl();
  const ready = await read(() => { const e = globalThis.__ATF_V51__.engine, a = e.addedDepotArrivalV188; return a ? { kind: a.kind, ladderX: a.ladderX, x: a.x } : null; });
  check('MD-4 · Act IV (drain): the arrival by the ditch is prepared', ready?.kind === 'ditch', { status: snap?.status, injections: snap?.injections, ready });
  // Injection (3): state to « relay contacted », the marine at the cooling valve.
  await read(() => { const e = globalThis.__ATF_V51__.engine, s = e.blackCocoonV121, v = e.blackCocoonPropsV121.cooling;
    Object.assign(s, { freed: true, equipmentRecovered: true, relayContact: true, power: 'battery', battery: true }); e.syncBlackCocoonWorldV121();
    Object.assign(e.player, { x: v.x - e.player.w / 2, y: v.groundY - e.player.h, vx: 0, vy: 0 }); });
  await page.waitForTimeout(300);
  await page.keyboard.down('KeyE'); await page.waitForTimeout(2200); await page.keyboard.up('KeyE'); await page.waitForTimeout(300);
  const drained = await read(() => { const e = globalThis.__ATF_V51__.engine; return { route: e.blackCocoonV121.route, ladder: e.ladders.some(l => l.id === 'bc188-ditch-ladder') }; });
  check('MD-4 · Act IV: real E held finishes the half-done valve; the ditch ladder answers', drained.route === 'cooling' && drained.ladder, drained);
  await read(() => { const e = globalThis.__ATF_V51__.engine; Object.assign(e.player, { x: 3600, y: 570 - e.player.h, vx: 0, vy: 0 }); }); // injection (3): the tunnel's east end
  await page.waitForTimeout(300);
  const atLadder = await walkTo(ready.ladderX, { tolerance: 8, timeout: 30000 });
  await page.keyboard.down('KeyW');
  await page.waitForFunction(() => { const p = globalThis.__ATF_V51__.engine.player; return !p.climbing && p.y + p.h <= 471; }, null, { timeout: 15000 }).catch(() => {});
  await page.keyboard.up('KeyW');
  await page.keyboard.down('KeyD');
  await page.waitForFunction(() => globalThis.__ATF_V51__.engine.blackCocoonV121.surfaceReached, null, { timeout: 15000 }).catch(() => {});
  await page.keyboard.up('KeyD'); await page.waitForTimeout(300);
  const arrived = await read(() => { const e = globalThis.__ATF_V51__.engine, a = e.addedDepotArrivalV188; return { surface: e.blackCocoonV121.surfaceReached, applied: a.applied, x: Math.round(e.player.x + e.player.w / 2), arrival: a.x,
    grace: Boolean(e.insertionGraceV188?.surfaceArrivalV188), near: e.enemies.filter(n => n.alive && !n.alert && Math.abs(n.x + n.w / 2 - a.x) < 900).length }; });
  check('MD-4 · Act IV: real D, W and D: the squad climbs out by the ditch (arrival, grace, safe zone)', atLadder && arrived.surface && arrived.applied && Math.abs(arrived.x - arrived.arrival) < 160 && arrived.near === 0, arrived);
  await shot('md4-ditch');
}

// —— R1-a · Echo-9 strip ——
if (!only || only === 'echo9') {
  const snap = await launch('main-echo9-reserve'); await page.waitForTimeout(1200);
  const strip = await read(() => document.querySelector('.echo9-command-strip-v110 p')?.textContent || '');
  const counts = await read(() => ({ active: document.querySelectorAll('#echo9-active-v110 ~ .crew-grid .crew-card, [aria-labelledby="echo9-active-v110"] article').length }));
  check('R1-a · Echo-9: the strip counts the reserve apart (« N affectés · M disponibles en réserve »)', /\d+ affectés · \d+ disponibles en réserve/.test(strip), { status: snap?.status, strip, counts });
  await shot('r1a-echo9');
}

// —— Q-M9 · the smartgun sight ——
if (!only || only === 'sight') {
  const snap = await launch('main-smartgun-hub'); await page.waitForTimeout(1500); await blur();
  await press('KeyD', 400); await page.waitForTimeout(300);
  const hub = await read(() => { const h = globalThis.__ATF_V51__?.hubEngine || null; return { flag: h?.playerSmartgunSightV188 ?? null, sight: h?.player?.headSightV188 || null }; });
  check('Q-M9 · hub: with the M56 equipped the player wears the sight, swung up', hub.flag === true && hub.sight?.raised === true && hub.sight.slot === 'weapon.m56-smartgun.head-sight.v188', { status: snap?.status, injections: snap?.injections, hub });
  await shot('qm9-hub');
  const snap2 = await launch('main-smartgun-mission'); await waitControl();
  await press('KeyD', 500); await page.waitForTimeout(400);
  const mission = await read(() => { const e = globalThis.__ATF_V51__.engine; return { weapon: e.player.heldWeaponVisualV125?.weaponId || null, sight: e.player.heldWeaponVisualV125?.headSightV188 || null,
    sanaa: (e.squadActors || []).filter(m => m.crewId === 'crew-07-sanaa-doyle').map(m => m.squadRigVisualV188?.headSightV188 || null) }; });
  check('Q-M9 · mission: the player holding the M56 wears the lowered sight', mission.weapon === 'weapon-005-m56-smartgun' && mission.sight?.raised === false, { status: snap2?.status, injections: snap2?.injections, mission });
  observe('Q-M9 · mission: Sanaa Doyle in this squad (sight when present)', mission.sanaa);
  await shot('qm9-mission');
}

// —— Owner decisions of 2026-12-05 (follow-ups of this round): MD-4b (Act IV: Delta and Kappa follow the approach of « La route du dépôt », ditch and industrial ladder) and Q-M9-b
// (Sanaa Doyle's smartgun sight raised aboard, lowered in missions, nothing with the squad-rig switch off).
// Fixtures (declared): every session is built by the launcher itself (devtools/dev-fixtures-v188.js: createDefaultSave +
// game rules + migrateSave + inspectSaveSlotV78) from the entries main-aftermath-act4-drain, main-aftermath-act4 (fence),
// main-sanaa-hub and main-smartgun-mission. The real localStorage is never used.
// Real inputs: launcher clicks; A/D (walk), W (climb), E (Delta), E held (valve, industrial ladder, Kappa beacons).
// Injections (declared): (1) the focused launcher control is blurred before the first key; (2) the engines are READ through
// `__ATF_V51__`, never written — except (3) MD-4b: the Black Cocoon state is advanced to « relay contacted » and the
// marine placed at the scouted exit, then at the tunnel's east end (ditch) or the industrial ladder foot (fence) (the
// cocoon, the bag and the relay are covered by the Act IV suites); (4) the DEV panel's « Mode dieu » box is ticked when
// available; (7) before each Kappa beacon hold, the living hostiles are removed (a hit interrupts a held action);
// (5) Q-M9-b mission: the squad is set to Sanaa Doyle (`engine.crewRuntime` + `configureMissionSquad()`, as
// qa-squad-likeness-v188.mjs), and the members' V188 fields cleared after the DEV panel's « ancien rendu (atlas) » box is
// clicked; (6) Q-M9-b hub: `settings.squadRigV188 = false` in the hub's routine-context copy of the save (what the Options
// switch stores) for the switch-off check.
// Sections (`only`): md4b-ditch, md4b-ladder, qm9b-hub, qm9b-mission.
const holdE = async ms => { await page.keyboard.down('KeyE'); await page.waitForTimeout(ms); await page.keyboard.up('KeyE'); await page.waitForTimeout(300); };
const props = () => read(() => { const p = globalThis.__ATF_V51__.engine.blackCocoonPropsV121; return Object.fromEntries(['surface', 'delta', 'beacon1', 'beacon2', 'ramp'].map(k => [k, Math.round(p[k].x)])); });

// —— MD-4b · Act IV, Delta and Kappa by the approach ——
for (const [name, entry, exit, holdMs] of [['ditch', 'main-aftermath-act4-drain', 'cooling', 2200], ['ladder', 'main-aftermath-act4', 'industrial', 4400]]) {
  if (only && only !== `md4b-${name}`) continue;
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
      // Injection (7): the living hostiles and their projectiles are removed before the hold (a creature's hit interrupts a
      // held action; the check is the placement and the flow, not the fight).
      const cleared = await read(() => { const e = globalThis.__ATF_V51__.engine, before = e.enemies.filter(n => n.alive).length;
        e.enemies = e.enemies.filter(n => !n.alive); e.hostileProjectiles = []; return before; });
      observe(`MD-4b · ${name}: before ${key} (try ${attempt + 1})`, { x: Math.round(await engineX()), prompt: await prompt(), cleared });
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
if (!only || only === 'qm9b-hub') {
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
if (!only || only === 'qm9b-mission') {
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
