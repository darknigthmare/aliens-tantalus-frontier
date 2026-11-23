// V188 dedicated levels of « La Saison des Reines », arcs 2 and 3 — Chromium QA of the six levels on the real page
// (spec 011, T106). Each level is walked from its insertion to its extraction.
// Fixtures (declared): every session is built by the hidden dev launcher (devtools/dev-fixtures-v188.js: createDefaultSave
// + game rules + migrateSave + inspectSaveSlotV78) from its entries `queens-arc2-…` / `queens-arc3-…`: campaign accepted,
// previous arcs done, the Tantalus in the arc's orbit, the missions before this one done. The session uses the launcher's
// isolated storage; the mission is launched by the app's own `launchCampaign` and its real insertion.
// Injections (declared): (1) the marine is moved between the level's places (`player.x/y`), and kept beside the hauler
// in 2.2; (2) hostile spawns are removed with the engine's own `defeatEnemy` (no combat is claimed, the Queen of 2.4
// included) and the marine's health is restored; (3) 3.1: noise is added once through the level's own channel
// (`addQueensNoiseV188`) to reach the first threshold. Nothing else: interactions use the real keyboard (E pressed or
// held, Q for the tracker, A/D/S to move and crouch, F to fire), clocks and gauges run in real time.
// Usage: PORT=4831 node scripts/dev.mjs & ; BASE_URL=http://127.0.0.1:4831/ node scripts/qa-queens-levels-v188.mjs <out-dir> [ids]
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const baseUrl = (process.env.BASE_URL || 'http://127.0.0.1:4831/').replace(/\/$/, '');
const out = process.argv[2] || 'qa-queens-levels';
const ORDER = ['queens-2-1-relais', 'queens-2-2-sol', 'queens-2-4-aire', 'queens-2-5-carte', 'queens-3-1-peau', 'queens-3-2-ombelle'];
const only = process.argv[3] ? process.argv[3].split(',') : ORDER;
await mkdir(out, { recursive: true });
const report = { baseUrl, checks: [], pageErrors: [], consoleErrors: [], shots: [] };
const check = (label, condition, evidence = null) => { report.checks.push({ label, passed: Boolean(condition), evidence }); console.log(JSON.stringify({ check: label, passed: Boolean(condition), evidence })); };

const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 900 } });
const page = await context.newPage(); page.setDefaultTimeout(30000);
page.on('pageerror', error => report.pageErrors.push(`${page.url()} :: ${error.message}`));
page.on('console', message => { if (message.type() === 'error' && !/Service Worker registration blocked|Failed to load resource/.test(message.text())) report.consoleErrors.push(message.text().slice(0, 300)); });
const shot = async name => { const file = join(out, `${name}.png`); await page.screenshot({ path: file }); report.shots.push(file); };
const game = (fn, arg) => page.evaluate(fn, arg);
const wait = ms => page.waitForTimeout(ms);
const level = () => game(() => { const e = globalThis.__ATF_GAME__, s = e.getSnapshot().queensLevelV188; return s ? { ...s, hud: e.queensHudLinesV188(), message: e.queensLevelV188.message?.text || null, checkpoint: e.checkpoint?.id || null } : null; });
const phase = () => game(() => globalThis.__ATF_GAME__.queensPhaseIdV188());
const prompt = () => game(() => globalThis.__ATF_GAME__.getInteractionPrompt());
const places = () => game(() => JSON.parse(JSON.stringify(globalThis.__ATF_GAME__.queensLevelV188.places, (key, value) => key === 'doors' ? undefined : value)));
// Injection (1): the marine stands at x on a deck (number) or on a route of the planet template.
async function moveTo(x, where = 'surface') {
  await game(([px, at]) => { const e = globalThis.__ATF_GAME__, y = typeof at === 'number' ? at : e.queensFloorAtV188(px, at);
    Object.assign(e.player, { x: px - e.player.w / 2, y: y - e.player.h - 2, vx: 0, vy: 0, grounded: true, depthZ: 0, climbing: false }); }, [x, where]);
  await wait(300);
}
// Injection (2).
const clearSpawns = () => game(() => { const e = globalThis.__ATF_GAME__; let removed = 0;
  for (const enemy of [...e.enemies]) if (enemy.alive && enemy.queensLevelSpawnV188) { e.defeatEnemy(enemy, e.player); removed += 1; }
  e.queensLevelV188.lastHitAt = -Infinity; e.player.health = Math.max(e.player.health, 100); return removed; });
const spawns = () => game(() => { const e = globalThis.__ATF_GAME__, px = e.player.x + e.player.w / 2;
  return e.enemies.filter(enemy => enemy.alive && enemy.queensLevelSpawnV188).map(enemy => ({ kind: enemy.queensKindV188, id: String(enemy.id).split(':')[0], distance: Math.round(Math.abs(enemy.x + enemy.w / 2 - px)), grace: Number((enemy.queensGraceV188 || 0).toFixed(1)), dive: Boolean(enemy.queensDiveV188), boss: Boolean(enemy.isBoss), h: Math.round(enemy.h) })); });
async function press(clear = true) { if (clear) await clearSpawns(); await page.keyboard.press('KeyE'); await wait(800); }
/** Holds E until the level's own held interaction ends; `keep` re-places the marine (a gust may push it away). */
async function holdE(seconds, keep = null) {
  await clearSpawns(); await page.keyboard.down('KeyE');
  for (let t = 0; t < seconds * 6; t += .5) {
    await clearSpawns(); if (keep) await keep(); await wait(500);
    if (t >= seconds - .5 && await game(() => !globalThis.__ATF_GAME__.queensLevelV188?.runtime?.holding)) break;
  }
  await page.keyboard.up('KeyE'); await wait(300);
}
async function until(fn, arg, { timeout = 60000, step = 250, each = null } = {}) {
  for (let t = 0; t < timeout; t += step) { if (await game(fn, arg)) return true; if (each) await each(); await wait(step); }
  return false;
}
async function launch(id) {
  const entry = `queens-arc${id.startsWith('queens-2') ? 2 : 3}-${id}`;
  await page.goto(`${baseUrl}/devtools/`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => globalThis.__ATF_DEV_LAUNCHER_V188__);
  await page.selectOption('[data-dev-language]', 'fr');
  await page.fill('[data-dev-search]', entry);
  await page.locator(`[data-dev-launch="${entry}"]`).click();
  await page.waitForURL(/atf-dev=v188/, { waitUntil: 'commit' });
  await page.waitForFunction(() => ['ready', 'error'].includes(globalThis.__ATF_DEV_V188__?.status), null, { timeout: 150000 });
  const snap = await game(() => globalThis.__ATF_DEV_V188__.snapshot());
  check(`${id}: launched from the dev launcher entry ${entry}`, snap.status === 'ready' && snap.landed === `mission:${id}`, { status: snap.status, landed: snap.landed, error: snap.error || null });
  await page.waitForFunction(() => { const e = globalThis.__ATF_GAME__; return e?.mission?.state === 'active' && !e.handoverV188?.blocking && (e.mission.elapsed || 0) > .2; }, null, { timeout: 40000 }).catch(() => {});
  await page.locator('#game-canvas').focus().catch(() => {});
  const state = await game(() => { const e = globalThis.__ATF_GAME__; return { campaign: e.queensLevelV188?.campaignId || null, phase: e.queensPhaseIdV188?.(), enemies: e.enemies.length, vehicle: Boolean(e.vehicle?.active),
    depth: e.missionDepthSectionV188?.id || null, zones: e.missionLevelRuntime.biomeZones.map(zone => zone.label), roster: [...new Set((e.v52EnemyCatalog || []).map(enemy => enemy.id))].sort() }; });
  check(`${id}: dedicated level running after the insertion (no generic roster, squad on foot)`, state.campaign === id && state.enemies === 0 && !state.vehicle, state);
  await shot(`${id}-start`);
  return state;
}
async function extract(id) {
  await clearSpawns();
  await game(() => { const e = globalThis.__ATF_GAME__, o = e.objective; Object.assign(e.player, { x: o.x + o.w / 2 - e.player.w / 2, y: o.y + o.h - e.player.h, vx: 0, vy: 0, depthZ: 0, grounded: true, climbing: false }); });
  await wait(500);
  const before = await prompt();
  check(`${id}: extraction offered once the last phase is reached`, /CONFIRMER L’EXTRACTION/.test(before), before);
  await shot(`${id}-extraction`);
  await press();
  const done = await until(campaign => { const save = globalThis.__ATF_V51__?.saveSystem?.data; return Boolean(save?.sideCampaignsV188?.queens?.done?.includes(campaign)); }, id, { timeout: 60000, step: 500,
    each: async () => { if (await page.locator('.cinematic-v188').count()) await page.keyboard.press('Escape'); } });
  const stored = await game(campaign => { const save = globalThis.__ATF_V51__.saveSystem.data; return { done: save.sideCampaignsV188?.queens?.done || [], completed: save.galaxy.completedCampaignIds.includes(campaign) }; }, id);
  check(`${id}: mission completed and recorded by the campaign (isolated dev storage)`, done && stored.completed, stored);
}
const cp = async (id, name) => { const state = await level(); check(`${id}: phase « ${name} » with its checkpoint`, state.phase === name && state.checkpoint === `${id}-${name}`, { phase: state.phase, checkpoint: state.checkpoint }); await shot(`${id}-${name}`); return state; };

const WALKS = {
  async 'queens-2-1-relais'(id) {
    const P = await places(), start = await level();
    check(`${id}: both shutters open, extraction closed`, start.missing === 'MINEURS NON REJOINTS' && !start.locks.west && !start.locks.east, start.locks);
    await moveTo(P.foreman.x, P.floorY); check(`${id}: the foreman can be talked to`, (await prompt()) === 'E  PARLER AU CONTREMAÎTRE', await prompt()); await press();
    const told = await cp(id, 'alerts'); check(`${id}: the foreman states the echo rule`, /Un écho saute un balayage sur deux/.test(told.message || ''), told.message);
    const reads = [];
    for (let index = 0; index < 3; index += 1) {
      await moveTo(P.relay.x, P.floorY);
      await until(() => globalThis.__ATF_GAME__.queensLevelV188.progress.alert.stage === 'approach', null, { timeout: 30000 });
      // The tracker, with the real Q key; contacts are read from the tracker's own model, sweep by sweep.
      await page.keyboard.press('KeyQ');
      const seen = {};
      for (let t = 0; t < 4600; t += 150) {
        const sample = await game(() => { const e = globalThis.__ATF_GAME__, m = e.motionTrackerSnapshotV160(); return { active: m.active, cycle: e.motionTrackerStateV160?.sweepCycle ?? null, contacts: m.contacts.map(c => ({ x: Math.round(c.x), d: Math.round(c.distance) })) }; });
        if (sample.active) for (const contact of sample.contacts) { const side = contact.x > P.relay.x ? 'east' : 'west'; (seen[side] ||= { cycles: new Set(), distances: [] }).cycles.add(sample.cycle); seen[side].distances.push(contact.d); }
        await wait(150);
      }
      // Read like a player: the contact that also shows on an odd sweep, and comes closer, is the pack.
      const summary = Object.fromEntries(Object.entries(seen).map(([side, entry]) => [side, { cycles: [...entry.cycles].sort(), closer: entry.distances[0] - entry.distances.at(-1) }]));
      const real = Object.keys(summary).find(side => summary[side].cycles.some(cycle => cycle % 2 === 1)), echo = Object.keys(summary).find(side => side !== real);
      check(`${id}: alert ${index + 1}, the tracker shows a contact on each side; one skips the odd sweeps and keeps its distance`, Boolean(real && echo) && summary[real].closer > 40 && Math.abs(summary[echo].closer) < 3 && summary[echo].cycles.every(cycle => cycle % 2 === 0), summary);
      if (index === 0) await shot(`${id}-tracker`);
      await moveTo(P.relay.x + (real === 'west' ? -30 : 30), P.floorY);
      const lever = await prompt(); await press(false);
      const locked = await level();
      check(`${id}: alert ${index + 1}, the ${real} shutter is lowered from its lever`, new RegExp(real === 'west' ? 'OUEST' : 'EST').test(lever) && locked.locks[real] === 'VOLET BAISSÉ PAR LE RELAIS', { lever, locks: locked.locks });
      if (index === 0) await shot(`${id}-shutter`);
      await moveTo(P.relay.x, P.floorY);
      await until(() => globalThis.__ATF_GAME__.queensLevelV188.progress.alert.stage === 'wave', null, { timeout: 40000 });
      await wait(3500);
      const pack = await spawns(), progress = (await level()).progress;
      reads.push(progress.reads[index]);
      check(`${id}: alert ${index + 1}, a right reading thins the pack to two, behind the safe zone`, progress.reads[index] === true && pack.length === 2 && pack.every(enemy => enemy.distance >= 900), pack);
      await clearSpawns();
      await until(i => { const a = globalThis.__ATF_GAME__.queensLevelV188.progress.alert; return a.index > i || globalThis.__ATF_GAME__.queensPhaseIdV188() !== 'alerts'; }, index, { timeout: 15000, each: clearSpawns });
    }
    check(`${id}: three right readings`, reads.every(Boolean), reads);
    await cp(id, 'extract');
  },
  async 'queens-2-2-sol'(id) {
    const P = await places();
    await moveTo(P.lead.x); check(`${id}: the convoy lead can be talked to`, (await prompt()) === 'E  PARLER AU CHEF DE CONVOI', await prompt()); await press();
    const told = await cp(id, 'crossing'); check(`${id}: the rule of the slabs is stated; the hauler rolls`, /dalle renforcée/.test(told.message || '') && told.progress.convoy.moving, told.message);
    // Played by the rule: beside the hauler (injection 1), halting it (real E) on each slab until the gauge is empty.
    const log = { halts: 0, maxVibration: 0, squadBreaches: 0, burrowers: new Set() };
    const follow = () => game(() => { const e = globalThis.__ATF_GAME__, c = e.queensLevelV188.progress.convoy, x = c.x + 70, y = e.queensFloorAtV188(x);
      Object.assign(e.player, { x: x - e.player.w / 2, y: y - e.player.h - 2, vx: 0, vy: 0, grounded: true, climbing: false }); });
    const stroll = async target => {
      for (let guard = 0; guard < 900; guard += 1) {
        const s = await game(() => { const e = globalThis.__ATF_GAME__, pr = e.queensLevelV188.progress; return { x: pr.convoy.x, moving: pr.convoy.moving, vibration: pr.vibration, slab: e.queensOnSlabV188(pr.convoy.x), phase: e.queensPhaseIdV188(), integrity: pr.convoy.integrity, breaches: pr.breaches.length }; });
        log.maxVibration = Math.max(log.maxVibration, s.vibration);
        if (s.phase === target) return s;
        for (const enemy of await spawns()) log.burrowers.add(enemy.id);
        await clearSpawns(); await follow();
        if (s.slab && s.moving && s.vibration > .3) {
          // Real E at the hauler: halt, wait for the gauge to empty, move on.
          const order = async moving => { for (let n = 0; n < 4 && (await game(() => globalThis.__ATF_GAME__.queensLevelV188.progress.convoy.moving)) !== moving; n += 1) { await follow(); await wait(200); await page.keyboard.press('KeyE'); await wait(300); } };
          await order(false); log.halts += 1;
          await until(() => globalThis.__ATF_GAME__.queensLevelV188.progress.vibration < .03, null, { timeout: 12000, each: clearSpawns });
          await order(true);
        }
        else if (!s.moving) { await wait(300); await page.keyboard.press('KeyE'); await wait(300); }
        await wait(300);
      }
      return null;
    };
    const half = await stroll('gorge');
    check(`${id}: halted on slabs, the hauler reaches the halfway point with its three plates`, Boolean(half) && half.integrity === 3 && log.halts >= 2 && log.maxVibration < 1, { ...log, burrowers: [...log.burrowers], half });
    await cp(id, 'gorge');
    // The squad lingering on soft rock: the ground opens under the marine (real time), a burrower climbs out.
    await game(() => { const e = globalThis.__ATF_GAME__; e.queensLevelV188.progress.convoy.moving = false; });
    const soft = await game(() => { const e = globalThis.__ATF_GAME__, p = e.queensLevelV188.places; return p.slabs[3].x1 + 200; });
    const count = target => game(kind => globalThis.__ATF_GAME__.queensLevelV188.progress.breaches.filter(entry => entry.target === kind).length, target);
    await clearSpawns(); const squadBefore = await count('squad'); await moveTo(soft);
    const tremor = await until(() => globalThis.__ATF_GAME__.getSnapshot().queensLevelV188.tremors.some(entry => entry.target === 'squad'), null, { timeout: 15000 });
    await shot(`${id}-tremor`);
    await moveTo(soft - 260);
    const opened = await until(before => globalThis.__ATF_GAME__.queensLevelV188.progress.breaches.filter(entry => entry.target === 'squad').length > before, squadBefore, { timeout: 8000 });
    const out2 = (await spawns()).filter(enemy => enemy.grace > 0);
    check(`${id}: lingering on soft rock opens the ground under the squad after a warning; a burrower climbs out and waits`, tremor && opened && out2.length === 1 && out2[0].grace > 0 && ['enemy-004-drone-big-chap', 'enemy-009-crusher', 'enemy-016-burster'].includes(out2[0].id), out2);
    await shot(`${id}-breach`); await clearSpawns();
    // Then without halting: the gauge fills and the ground opens under the hauler.
    const breachesBefore = await count('convoy');
    await follow(); await page.keyboard.press('KeyE'); await wait(300);
    let breach = null;
    for (let guard = 0; guard < 240 && !breach; guard += 1) {
      await clearSpawns(); await follow(); await wait(300);
      const s = await game(() => { const e = globalThis.__ATF_GAME__, pr = e.queensLevelV188.progress; return { integrity: pr.convoy.integrity, moving: pr.convoy.moving, phase: e.queensPhaseIdV188(), saves: pr.slabSaves, convoyBreaches: pr.breaches.filter(entry => entry.target === 'convoy').length, spawned: e.enemies.filter(enemy => enemy.alive && enemy.queensLevelSpawnV188).length }; });
      if (s.convoyBreaches > breachesBefore || s.saves || s.phase !== 'gorge') breach = { ...s, breachesBefore };
    }
    check(`${id}: rolling without a halt, the gauge fills: the ground opens under the hauler (one plate lost, hauler stopped; its burrowers are counted by the Node suite) or a slab holds`, Boolean(breach) && (breach.convoyBreaches > breach.breachesBefore ? breach.integrity === 2 && breach.moving === false : breach.saves >= 1 || breach.phase === 'extract'), breach);
    await shot(`${id}-convoy-breach`);
    const end = await stroll('extract');
    check(`${id}: the convoy reaches the cave town`, Boolean(end) && end.integrity >= 1, end);
    await cp(id, 'extract');
  },
  async 'queens-2-4-aire'(id) {
    const P = await places(), start = await level();
    check(`${id}: the eyrie is a depth section; the east face has no hold yet`, start.depth === 'queens-2-4-eyrie' && start.barredEdges.includes('planet-e12') && !(await game(() => globalThis.__ATF_GAME__.ladders.some(l => l.id === 'planet-e12'))), { depth: start.depth, barred: start.barredEdges });
    await moveTo(P.drop + 60);
    for (let pulse = 0; pulse < 2; pulse += 1) { await until(() => globalThis.__ATF_GAME__.tracker.cooldown <= 0, null, { timeout: 8000 }); await page.keyboard.press('KeyQ'); await wait(900); }
    await cp(id, 'ledges');
    // On the ledges: a dive and a gust are observed in real time.
    await moveTo(P.start.x, 'ridge');
    const seen = { dive: null, gust: null };
    for (let t = 0; t < 40000 && !(seen.dive && seen.gust); t += 300) {
      const s = await game(() => { const e = globalThis.__ATF_GAME__, px = e.player.x + e.player.w / 2, d = e.enemies.find(enemy => enemy.queensDiveV188);
        return { dive: d ? { kind: d.queensKindV188, landing: Math.round(Math.abs(d.queensDiveV188.landX + d.w / 2 - px)), above: Math.round(d.queensDiveV188.landFeet - (d.y + d.h)) } : null, gust: e.getSnapshot().queensLevelV188.gust, x: Math.round(px) }; });
      if (s.dive && !seen.dive) { seen.dive = s.dive; await shot(`${id}-dive`); }
      if (s.gust && !s.gust.warning && !seen.gust) { seen.gust = { ...s.gust, from: s.x }; await wait(900); seen.gust.to = await game(() => Math.round(globalThis.__ATF_GAME__.player.x + globalThis.__ATF_GAME__.player.w / 2)); await shot(`${id}-gust`); }
      if (!s.gust) await clearSpawns();
      await wait(300);
    }
    check(`${id}: a glider lands in a dive, from above, behind the safe zone`, Boolean(seen.dive) && seen.dive.landing >= 900 && seen.dive.above > 0 && ['runner', 'spitter'].includes(seen.dive.kind), seen.dive);
    check(`${id}: a gust pushes the upright marine along the ledge`, Boolean(seen.gust) && (seen.gust.to - seen.gust.from) * seen.gust.direction > 40, seen.gust);
    for (const nest of P.nests) {
      await moveTo(nest.x, 'ridge'); const offered = await prompt(); await page.keyboard.press('KeyE');
      await holdE(4, () => game(x => { const e = globalThis.__ATF_GAME__; e.player.x = x - e.player.w / 2; }, nest.x));
      check(`${id}: ${nest.id} burnt with a held E`, /BRÛLER LE NID/.test(offered) && (await game(n => globalThis.__ATF_GAME__.queensLevelV188.progress.nests[n], nest.id)) === 1, offered);
    }
    await cp(id, 'eyrie');
    await clearSpawns(); await moveTo(P.eyrieGate + 30, 'ridge');
    await until(() => globalThis.__ATF_GAME__.enemies.some(enemy => enemy.queensQueenV188), null, { timeout: 8000 });
    const queen = (await spawns()).find(enemy => enemy.boss);
    check(`${id}: the Queen swoops down on the eyrie as the boss, behind the safe zone`, Boolean(queen) && queen.kind === 'queen' && queen.id === 'enemy-008-queen' && queen.distance >= 900, queen);
    await wait(2200);
    const landed = await game(() => { const e = globalThis.__ATF_GAME__, q = e.enemies.find(enemy => enemy.queensQueenV188), s = e.missionDepthSectionV188; return { h: Math.round(q.h), feet: Math.round(q.y + q.h), floor: s.floorY, inside: q.x >= s.x0 && q.x + q.w <= s.x1 }; });
    check(`${id}: she stands on the eyrie floor, inside the depth section, at the Queen's scale (245 px)`, Math.abs(landed.feet - landed.floor) < 8 && landed.inside && Math.abs(landed.h - 245) <= 12, landed);
    // The marine steps in depth on the eyrie with the real S key.
    await moveTo(P.arena.x0 + 220, P.arena.y); await page.keyboard.down('KeyS'); await wait(600); await page.keyboard.up('KeyS');
    const lane = await game(() => globalThis.__ATF_GAME__.player.depthZ || 0);
    check(`${id}: the marine moves in depth on the eyrie (S)`, lane < 0, lane);
    await shot(`${id}-queen`);
    await game(() => { const e = globalThis.__ATF_GAME__; for (const enemy of [...e.enemies]) if (enemy.alive && enemy.queensLevelSpawnV188) e.defeatEnemy(enemy, e.player); });
    await until(() => globalThis.__ATF_GAME__.queensPhaseIdV188() === 'extract', null, { timeout: 10000 });
    const after = await cp(id, 'extract');
    check(`${id}: Queen down, the descent line hangs on the east face (round trip)`, after.progress.queen === 'dead' && after.barredEdges.length === 0 && await game(() => globalThis.__ATF_GAME__.ladders.some(l => l.id === 'planet-e12')), after.progress);
  },
  async 'queens-2-5-carte'(id) {
    const P = await places(), start = await level();
    check(`${id}: store bulkhead without power, upper passages closed`, start.locks.cargo === 'TOUR SANS COURANT · DISJONCTEURS' && start.barriers.length === 2, { locks: start.locks, barriers: start.barriers.map(b => b.id) });
    // Physical: the collapsed passage of the top deck stops a walk east (real D and Space).
    await moveTo(start.barriers[0].x - 160, P.decks.top); await page.keyboard.down('KeyD');
    for (let i = 0; i < 6; i += 1) { await page.keyboard.press('Space'); await wait(350); }
    await page.keyboard.up('KeyD');
    const stopped = await game(() => Math.round(globalThis.__ATF_GAME__.player.x + globalThis.__ATF_GAME__.player.w / 2));
    check(`${id}: the collapsed passage stops the marine on the top deck`, stopped < start.barriers[0].x + 20, { stopped, barrier: start.barriers[0].x });
    for (const breaker of P.breakers) { await moveTo(breaker.x, breaker.y); const offered = await prompt(); await press(); check(`${id}: breaker ${breaker.id} reset`, offered === 'E  RÉARMER LE DISJONCTEUR', offered); }
    const powered = await cp(id, 'registry'); check(`${id}: store bulkhead unlocked, register room still closed off behind the aft bulkhead`, !powered.locks.cargo && powered.locks.aft === 'REGISTRE DE VOL NON COPIÉ', powered.locks);
    await moveTo(P.registry.x, P.registry.y); const offered = await prompt(); await page.keyboard.press('KeyE'); await holdE(5);
    check(`${id}: flight register copied with a held E`, /COPIER LE REGISTRE DE VOL/.test(offered) && (await phase()) === 'extract', offered);
    const done = await cp(id, 'extract'); check(`${id}: the register names TR-0; the way out is open`, /TR-0/.test(done.message || '') && !done.locks.aft, done.message);
  },
  async 'queens-3-1-peau'(id) {
    const P = await places(), noise = () => game(() => globalThis.__ATF_GAME__.queensLevelV188.noise.level);
    await moveTo(P.drop + 80);
    await page.keyboard.down('KeyS'); await page.keyboard.down('KeyD'); await wait(1800); await page.keyboard.up('KeyD'); await page.keyboard.up('KeyS');
    const crouched = await noise(), movedTo = await game(() => globalThis.__ATF_GAME__.player.x);
    await moveTo(P.drop + 80); await page.keyboard.down('KeyD'); await wait(1500); await page.keyboard.up('KeyD');
    const upright = await noise();
    check(`${id}: crouched movement is silent, upright movement is heard`, crouched === 0 && movedTo > P.drop + 120 && upright > 4, { crouched, upright, movedTo: Math.round(movedTo) });
    await wait(4500); const calmed = await noise();
    const shotsBefore = await game(() => globalThis.__ATF_GAME__.player.shots || 0);
    await page.keyboard.down('KeyF'); await wait(450); await page.keyboard.up('KeyF'); await wait(150); const shotNoise = await noise(), shotsFired = (await game(() => globalThis.__ATF_GAME__.player.shots || 0)) - shotsBefore;
    check(`${id}: silence brings the noise down; a real shot (F) raises it`, calmed < upright && shotNoise > calmed + 8 && shotsFired >= 1, { calmed, shotNoise, shotsFired });
    await until(() => globalThis.__ATF_GAME__.queensLevelV188.noise.level < .5, null, { timeout: 60000 });
    const membrane = P.membranes[0], mx = (membrane.x0 + membrane.x1) / 2;
    await moveTo(mx, 'ridge'); await wait(500); const ridge = await noise();
    await moveTo(mx, 'cave'); await wait(500); const cave = await level();
    await moveTo(mx); await wait(400); const rung = await level();
    check(`${id}: the bone ridge and the crust vents avoid the membrane; on the skin it rings`, ridge < 3 && cave.noise.level < 3 && cave.noise.gain === .4 && rung.noise.level >= 20 && /membrane/i.test(rung.message || ''), { ridge, cave: cave.noise, rung: rung.noise });
    await shot(`${id}-membrane`);
    // Injection (3): one addition through the level's channel reaches the first threshold.
    await game(() => globalThis.__ATF_GAME__.addQueensNoiseV188(25)); await wait(2500);
    const woken = await spawns(), stirred = await level();
    check(`${id}: past the first threshold one creature of the Mother lineage comes, behind the safe zone, with its grace`, woken.length >= 1 && woken.every(enemy => enemy.distance >= 880 && ['enemy-004-drone-big-chap', 'enemy-007-praetorian'].includes(enemy.id)), { woken, noise: stirred.noise });
    await shot(`${id}-noise`); await clearSpawns();
    await moveTo(P.marker.x); const marker = await prompt(); await press();
    check(`${id}: the company marker is read`, marker === 'E  EXAMINER LA BALISE DE RELEVÉ', marker); await cp(id, 'hatch');
    await moveTo(P.hatch.x); const before = await noise(); const hatch = await prompt(); await page.keyboard.press('KeyE'); await holdE(5);
    check(`${id}: clearing the hatch (held E) is noisy`, /DÉGAGER L’ÉCOUTILLE/.test(hatch) && (await phase()) === 'extract' && (await noise()) > before, { hatch, noise: await noise() });
    await cp(id, 'extract');
  },
  async 'queens-3-2-ombelle'(id) {
    const P = await places(), start = await level();
    check(`${id}: airlock under resin, noise alert active inside (gain 0.7)`, start.locks.dock === 'SAS SOUS LA RÉSINE · DÉCOUPER' && start.noise.gain === .7 && start.barriers.length === 2, { locks: start.locks, noise: start.noise });
    await moveTo(P.resin.x - 120, P.decks.low); await page.keyboard.down('KeyD'); await wait(2500); await page.keyboard.up('KeyD');
    const stopped = await game(() => Math.round(globalThis.__ATF_GAME__.player.x + globalThis.__ATF_GAME__.player.w / 2)), doorX = await game(() => globalThis.__ATF_GAME__.queensLevelV188.places.doors.dock.x);
    check(`${id}: the resin stops the marine at the airlock`, stopped < doorX, { stopped, doorX });
    await moveTo(P.resin.x, P.resin.y); const cut = await prompt(); await page.keyboard.press('KeyE'); await holdE(5);
    const opened = await cp(id, 'power'); check(`${id}: resin cut with a held E (heard), the airlock stands open`, /DÉCOUPER LA RÉSINE/.test(cut) && !opened.locks.dock && opened.progress.noisePeak > 10, { cut, peak: opened.progress.noisePeak });
    await moveTo(P.power.x, P.power.y); const power = await prompt(); await page.keyboard.press('KeyE'); await holdE(5);
    check(`${id}: emergency power restored`, /RÉTABLIR L’ALIMENTATION DE SECOURS/.test(power), power); await cp(id, 'journals');
    for (const journal of P.journals) { await moveTo(journal.x, journal.y); const offered = await prompt(); await press(); check(`${id}: journal ${journal.id} read`, offered === 'E  LIRE LE JOURNAL', { offered, message: (await level()).message }); }
    await cp(id, 'registers');
    await moveTo(P.registers.x, P.registers.y); const copy = await prompt(); await page.keyboard.press('KeyE'); await holdE(5);
    const done = await cp(id, 'extract'); check(`${id}: shipping registers copied; the way out is open`, /COPIER LES REGISTRES/.test(copy) && /expédiait des œufs/.test(done.message || '') && !done.locks.aft, done.message);
  }
};

for (const id of ORDER.filter(entry => only.includes(entry))) {
  try {
    await launch(id);
    await WALKS[id](id);
    await extract(id);
  } catch (error) { check(`${id}: walked end to end`, false, String(error?.stack || error).slice(0, 600)); await shot(`${id}-error`).catch(() => {}); }
}
check('no page error', report.pageErrors.length === 0, report.pageErrors.slice(0, 5));
check('no console error', report.consoleErrors.length === 0, report.consoleErrors.slice(0, 5));
await writeFile(join(out, 'report.json'), JSON.stringify(report, null, 2));
await browser.close();
const failed = report.checks.filter(entry => !entry.passed);
console.log(JSON.stringify({ checks: report.checks.length, failed: failed.length, shots: report.shots.length }));
process.exit(failed.length ? 1 : 0);
