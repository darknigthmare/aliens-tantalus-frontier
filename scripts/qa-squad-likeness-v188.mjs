// V188 — browser contact sheet and frame time for the owner decisions Q-M5/Q-M6 of 2026-11-28:
// the sixteen named squad mates on the modular rig, in their own likeness (Canvas placeholders behind
// named slots), compared with their atlases at game scale and magnified; squad rounds from the drawn muzzle.
// Fixture (declared): the hidden dev launcher's `range` session (isolated tab storage, real mission engine).
// Injections (declared):
//   - the squad is replaced by named crew from CREW (src/content.js), in groups the mission accepts:
//     `engine.crewRuntime` = [the operator, ...group] then `engine.configureMissionSquad()`;
//   - the operator's id becomes 'qa-operator-v188' so that Mara Vega (embodied by the range session) can join;
//   - each cell is one member drawn alone by engine.drawSquadActor into its own canvas (no scene behind);
//   - members are placed 150 px apart on the operator's floor, facing right; the operator is moved 700 px away;
//   - frames advance with the dev frame step (1/60 s, dev pause); "atlas" cells set `squadRigDevOffV188`
//     (what the dev panel toggle sets), "rig" cells clear it;
//   - walking cells write `vx`/`facing` on the members for one frame (presentation sample, not AI);
//   - frame time: the same paused scene, alternating series, switch off/on; a full named squad of four
//     (`engine.playerIdentityV84.id` = operator id 'player-echo9', the V84 commander that keeps four allies).
// Usage: PORT=4941 node scripts/dev.mjs & ; BASE_URL=http://127.0.0.1:4941 node scripts/qa-squad-likeness-v188.mjs <out-dir>
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.ATF_PLAYWRIGHT_MODULE || '/opt/node-tools/node_modules/playwright');
const base = (process.env.BASE_URL || 'http://127.0.0.1:4941').replace(/\/$/, '');
const out = process.argv[2] || 'qa-squad-likeness';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.ATF_CHROMIUM_EXECUTABLE || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const page = await (await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 800 } })).newPage();
page.setDefaultTimeout(60000);
const report = { baseUrl: base, pageErrors: [], characters: [], frameTime: null, checks: [] };
page.on('pageerror', error => report.pageErrors.push(error.message));
const check = (label, passed, evidence = null) => { report.checks.push({ label, passed: Boolean(passed), evidence }); console.log(JSON.stringify({ check: label, passed: Boolean(passed), evidence })); };

await page.goto(`${base}/devtools/`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => globalThis.__ATF_DEV_LAUNCHER_V188__);
await page.fill('[data-dev-search]', 'range');
await page.locator('[data-dev-launch="range"]').click();
await page.waitForURL(/atf-dev=v188/, { waitUntil: 'commit' });
await page.waitForFunction(() => ['ready', 'error'].includes(globalThis.__ATF_DEV_V188__?.status), null, { timeout: 150000 });
await page.waitForTimeout(2500);

// One group at a time: capture each member with the switch off (atlas) and on (rig), idle and walking.
const capture = await page.evaluate(async () => {
  const { CREW } = await import('/src/content.js');
  const engine = globalThis.__ATF_V51__.engine, dev = globalThis.__ATF_DEV_V188__, canvas = document.querySelector('#game-canvas');
  dev.setPause(true);
  engine.enemies = [];
  const W = 70, H = 112, result = [];
  // Each member is drawn alone into its own cell by the engine's squad renderer (same call as the game).
  const crop = member => {
    const cell = document.createElement('canvas'); cell.width = W; cell.height = H;
    const g = cell.getContext('2d'); g.fillStyle = '#3a4044'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#23272a'; g.fillRect(0, H - 8, W, 8);
    g.save(); g.translate(W / 2 - member.x - member.w / 2, H - 8 - member.y - member.h); engine.drawSquadActor(g, member); g.restore();
    return cell.toDataURL('image/png');
  };
  const place = () => engine.activeSquadActors().forEach((member, index) => {
    Object.assign(member, { x: engine.player.x - 620 + index * 150, y: engine.player.y + engine.player.h - member.h, vx: 0, vy: 0, facing: 1, grounded: true, fireClock: 9, supportClock: 9, workClock: 0, alertClock: 0 });
  });
  for (let start = 0; start < CREW.length; start += 3) {
    const group = CREW.slice(start, start + 3).map(member => ({ ...member }));
    engine.player.operatorId = 'qa-operator-v188';
    engine.crewRuntime = [{ id: 'qa-operator-v188', status: 'active' }, ...group];
    engine.configureMissionSquad();
    engine.player.x = Math.max(engine.player.x, 900);
    for (const legacy of [true, false]) {
      engine.squadRigDevOffV188 = legacy; dev.toggles.squadLegacyAtlas = legacy;
      for (const member of engine.activeSquadActors()) for (const key of Object.keys(member)) if (/^squadRig/.test(key)) delete member[key];
      place();
      for (let i = 0; i < 40; i++) { place(); dev.frameStep(1); }
      for (const member of engine.activeSquadActors()) {
        let entry = result.find(e => e.crewId === member.crewId);
        if (!entry) result.push(entry = { crewId: member.crewId, name: member.name, cells: {} });
        entry.cells[legacy ? 'atlasIdle' : 'rigIdle'] = crop(member);
        if (!legacy) entry.rig = Boolean(member.squadRigVisualV188), entry.likeness = member.squadRigVisualV188?.likeness || null,
          entry.muzzleAboveFeet = member.squadRigVisualV188?.muzzle ? +(member.y + member.h - member.squadRigVisualV188.muzzle.y).toFixed(1) : null;
      }
      // Walking sample: the operator walks right from just ahead of the group; the AI follows in formation.
      const saved = engine.player.x;
      engine.player.x = Math.max(...engine.activeSquadActors().map(member => member.x)) + 260;
      engine.keys.clear(); engine.keys.add('KeyD');
      for (let i = 0; i < 36; i++) dev.frameStep(1);
      engine.keys.clear();
      for (const member of engine.activeSquadActors()) {
        const entry = result.find(e => e.crewId === member.crewId);
        entry.cells[legacy ? 'atlasWalk' : 'rigWalk'] = crop(member);
        entry[legacy ? 'atlasWalkVx' : 'rigWalkVx'] = Math.round(member.vx);
      }
      engine.player.x = saved;
    }
  }
  engine.squadRigDevOffV188 = false; dev.toggles.squadLegacyAtlas = false;
  return result;
});
report.characters = capture.map(({ cells, ...rest }) => rest);
check('all sixteen named crew captured', capture.length === 16, capture.map(c => c.crewId));
check('every named mate is drawn on the rig with its likeness slots', capture.every(c => c.rig && c.likeness?.slots?.head === `crew.${c.crewId.replace(/^crew-\d\d-/, '')}.head.v188`),
  capture.filter(c => !c.rig).map(c => c.crewId));

// Contact sheet: per character, atlas vs rig at game scale (idle, walk) and the idle pair magnified ×3.
async function sheet(name, entries) {
  const png = await page.evaluate(async entries => {
    const W = 70, H = 112, Z = 3, columnWidth = W * 4 + W * Z * 2 + 24, rowHeight = H * Z + 26;
    const columns = 2, canvas = document.createElement('canvas');
    canvas.width = columns * columnWidth; canvas.height = Math.ceil(entries.length / columns) * rowHeight;
    const g = canvas.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#2a2e31'; g.fillRect(0, 0, canvas.width, canvas.height);
    const load = async url => { const image = new Image(); image.src = url; await image.decode(); return image; };
    for (const [index, entry] of entries.entries()) {
      const x0 = (index % columns) * columnWidth, y0 = Math.floor(index / columns) * rowHeight;
      g.fillStyle = '#cfe9d6'; g.font = '12px monospace'; g.fillText(`${entry.name} — atlas | rig (×1 idle, walk) · atlas | rig ×3`, x0 + 4, y0 + 14);
      const order = ['atlasIdle', 'rigIdle', 'atlasWalk', 'rigWalk'];
      for (const [k, key] of order.entries()) if (entry.cells[key]) g.drawImage(await load(entry.cells[key]), x0 + k * W, y0 + 20 + H * (Z - 1), W, H);
      for (const [k, key] of ['atlasIdle', 'rigIdle'].entries()) if (entry.cells[key]) g.drawImage(await load(entry.cells[key]), x0 + W * 4 + 12 + k * W * Z, y0 + 20, W * Z, H * Z);
    }
    return canvas.toDataURL('image/jpeg', .82);
  }, entries);
  await writeFile(join(out, name), Buffer.from(png.split(',')[1], 'base64'));
}
await sheet('SQUAD_LIKENESS_V188_A.jpg', capture.slice(0, 8));
await sheet('SQUAD_LIKENESS_V188_B.jpg', capture.slice(8));

// Frame time with a full named squad (switch off/on, alternating series), and the squad draw alone.
if (process.env.QA_SKIP_FRAME_TIME) { await writeFile(join(out, 'report.json'), JSON.stringify(report, null, 1)); await browser.close(); process.exit(0); }
report.frameTime = await page.evaluate(async () => {
  const { CREW } = await import('/src/content.js');
  const engine = globalThis.__ATF_V51__.engine, dev = globalThis.__ATF_DEV_V188__;
  // Full squad: the V84 independent commander keeps all four manifested allies (configureMissionSquad).
  engine.player.operatorId = 'player-echo9';
  engine.playerIdentityV84 = { ...(engine.playerIdentityV84 || {}), id: 'player-echo9' };
  engine.crewRuntime = [{ id: 'player-echo9', status: 'active' }, ...['crew-01-mara-vega', 'crew-05-bishop-9', 'crew-06-rook', 'crew-07-sanaa-doyle']
    .map(id => ({ ...CREW.find(member => member.id === id) }))];
  engine.configureMissionSquad();
  const members = engine.activeSquadActors(), reset = () => {
    Object.assign(engine.player, { x: 900, vx: 0 }); engine.keys.clear();
    members.forEach((member, index) => Object.assign(member, { x: 840 - index * 52, vx: 0, y: engine.player.y + engine.player.h - member.h }));
  };
  const series = { before: [], after: [] };
  for (let round = 0; round < 6; round++) for (const legacy of [true, false]) {
    engine.squadRigDevOffV188 = legacy; reset(); engine.keys.add('KeyD');
    for (let i = 0; i < 20; i++) dev.frameStep(1);
    const t0 = performance.now();
    for (let i = 0; i < 120; i++) dev.frameStep(1);
    series[legacy ? 'before' : 'after'].push((performance.now() - t0) / 120);
  }
  reset();
  for (let i = 0; i < 20; i++) dev.frameStep(1);
  const median = list => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
  const ctx = document.querySelector('#game-canvas').getContext('2d'), drawCost = { before: [], after: [] };
  for (let round = 0; round < 6; round++) for (const legacy of [true, false]) {
    engine.squadRigDevOffV188 = legacy;
    const t0 = performance.now();
    for (let i = 0; i < 200; i++) for (const member of members) { ctx.save(); engine.drawSquadActor(ctx, member); ctx.restore(); }
    drawCost[legacy ? 'before' : 'after'].push((performance.now() - t0) / 200);
  }
  engine.squadRigDevOffV188 = false;
  const rigged = members.filter(member => member.squadRigVisualV188?.likeness).length;
  return { squad: members.map(member => member.crewId), rigged, unit: 'ms per frame (update 1/60 s + draw), dev frame step, Chromium software rendering',
    before: series.before.map(v => +v.toFixed(2)), after: series.after.map(v => +v.toFixed(2)),
    medianBefore: +median(series.before).toFixed(2), medianAfter: +median(series.after).toFixed(2),
    squadDrawMs: { before: +median(drawCost.before).toFixed(3), after: +median(drawCost.after).toFixed(3) },
    perMateMs: +((median(drawCost.after) - median(drawCost.before)) / members.length).toFixed(3) };
});
console.log(JSON.stringify({ frameTime: report.frameTime }));
check('frame time measured with a full named squad on the rig', report.frameTime.rigged === report.frameTime.squad.length && report.frameTime.squad.length === 4, report.frameTime);
check('no page error', report.pageErrors.length === 0, report.pageErrors.slice(0, 3));
await writeFile(join(out, 'report.json'), JSON.stringify(report, null, 1));
await browser.close();
const failed = report.checks.filter(entry => !entry.passed);
console.log(JSON.stringify({ checks: report.checks.length, failed: failed.length }));
process.exit(failed.length ? 1 : 0);
