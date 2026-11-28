// V188 — browser capture of the owner decisions of 2026-11-28: posture transitions (Q-M2), upright jump (Q-M1)
// and the squad mates on the modular rig behind a switch (Q-M4). Contact sheets, measurements, frame time.
// Fixture (declared): the hidden dev launcher's `range` session (isolated tab storage, real mission engine).
// Injections (declared):
//   - held keys are written to `engine.keys`; frames advance with the dev frame step (1/60 s, dev pause);
//   - the squad is replaced by V85 recruits in the Echo9 standard uniform: `engine.crewRuntime` receives
//     createRecruitmentV85 candidates (seeds 85001/85002) and `engine.configureMissionSquad()` is called again;
//   - "before" runs: the player's posture observation returns null (`observePlayerPostureV188`) and the squad
//     switch is off (`squadRigDevOffV188`, what the dev panel toggle sets); "after" runs restore both;
//   - every run puts the operator back at x = 300, facing right, with fresh presentation states.
// Usage: PORT=4901 node scripts/dev.mjs & ; BASE_URL=http://127.0.0.1:4901 node scripts/qa-posture-squad-v188.mjs <out-dir>
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.ATF_PLAYWRIGHT_MODULE || '/opt/node-tools/node_modules/playwright');
const base = (process.env.BASE_URL || 'http://127.0.0.1:4901').replace(/\/$/, '');
const out = process.argv[2] || 'qa-posture-squad';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.ATF_CHROMIUM_EXECUTABLE || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const page = await (await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 800 } })).newPage();
page.setDefaultTimeout(60000);
const report = { baseUrl: base, pageErrors: [], scenarios: {}, frameTime: null, checks: [] };
page.on('pageerror', error => report.pageErrors.push(error.message));
const check = (label, passed, evidence = null) => { report.checks.push({ label, passed: Boolean(passed), evidence }); console.log(JSON.stringify({ check: label, passed: Boolean(passed), evidence })); };

await page.goto(`${base}/devtools/`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => globalThis.__ATF_DEV_LAUNCHER_V188__);
await page.fill('[data-dev-search]', 'range');
await page.locator('[data-dev-launch="range"]').click();
await page.waitForURL(/atf-dev=v188/, { waitUntil: 'commit' });
await page.waitForFunction(() => ['ready', 'error'].includes(globalThis.__ATF_DEV_V188__?.status), null, { timeout: 150000 });
await page.waitForTimeout(2500);
const squadCount = await page.evaluate(async () => {
  const { createRecruitmentV85 } = await import('/src/crew-recruitment-v85.js');
  const engine = globalThis.__ATF_V51__.engine;
  const recruits = [...createRecruitmentV85(85001).candidates, ...createRecruitmentV85(85002).candidates].slice(0, 5)
    .map(profile => ({ id: profile.id, name: profile.name, recruitV85: profile, status: 'active', health: 100, stress: 0, fatigue: 0, specialty: 'assault' }));
  engine.crewRuntime = [{ id: engine.player.operatorId || 'player-echo9', status: 'active' }, ...recruits];
  engine.configureMissionSquad();
  engine.activeSquadActors().forEach((member, index) => Object.assign(member, { x: 240 - index * 46, y: engine.player.y + engine.player.h - member.h, vx: 0, vy: 0, grounded: true }));
  globalThis.__ATF_DEV_V188__.setPause(true);
  for (let i = 0; i < 90; i++) globalThis.__ATF_DEV_V188__.frameStep(1);
  return engine.activeSquadActors().length;
});
check('recruit squad injected', squadCount >= 3, { squadCount });

const SCENARIOS = {
  crouch: { start: 10, every: 1, script: [[10, []], [16, ['KeyZ']], [14, []]] },
  'fire-idle': { start: 10, every: 1, script: [[10, []], [8, ['KeyF']], [10, []]] },
  jump: { start: 18, every: 6, script: [[18, ['KeyD']], [2, ['KeyD'], 'jump'], [50, ['KeyD']]] },
  squad: { start: 20, every: 4, squad: true, script: [[10, []], [60, ['KeyD']], [20, []]] }
};

async function run(def, legacy) {
  return page.evaluate(async ({ def, legacy }) => {
    const engine = globalThis.__ATF_V51__.engine, canvas = document.querySelector('#game-canvas'), p = engine.player;
    const dev = globalThis.__ATF_DEV_V188__;
    dev.setPause(true);
    if (legacy) engine.observePlayerPostureV188 = () => null; else delete engine.observePlayerPostureV188;
    engine.squadRigDevOffV188 = legacy; dev.toggles.squadLegacyAtlas = legacy;
    engine.keys.clear();
    Object.assign(p, { x: 300, vx: 0, vy: 0, facing: 1, pointerAimV83: null, crouching: false });
    for (const key of ['playerPostureStateV188', 'playerMotionStateV188', 'playerLocomotionStateV129']) delete p[key];
    engine.activeSquadActors().forEach((member, index) => {
      Object.assign(member, { x: 240 - index * 46, vx: 0, facing: 1 });
      for (const key of Object.keys(member)) if (/^squadRig/.test(key)) delete member[key];
    });
    for (let i = 0; i < 40; i++) dev.frameStep(1);
    const W = 110, H = 125, cells = [], frames = [];
    let frame = 0;
    for (const [count, keys, hook] of def.script) {
      engine.keys.clear(); for (const key of keys) engine.keys.add(key);
      for (let i = 0; i < count; i++, frame++) {
        if (hook === 'jump') p.jumpBuffer = .14;
        dev.frameStep(1);
        const held = p.heldWeaponVisualV125, member = engine.activeSquadActors()[1];
        frames.push({ frame, crouching: Boolean(p.crouching), grounded: p.grounded,
          shoulder: held ? [held.nearShoulder.x - p.x, held.nearShoulder.y - (p.y + p.h)] : null,
          muzzle: held ? [held.muzzle.x - p.x, held.muzzle.y - (p.y + p.h)] : null,
          posture: p.playerPostureStateV188?.family || null, shots: engine.bullets?.filter?.(b => b.owner === p).length || 0,
          squad: member ? { rig: Boolean(member.squadRigVisualV188), x: member.x } : null });
        if (frame >= def.start && (frame - def.start) % def.every === 0 && cells.length < 6) {
          const cell = document.createElement('canvas'); cell.width = def.squad ? 260 : W; cell.height = H;
          const camera = engine.camera || {}, sx = canvas.width / 1280, sy = canvas.height / 720;
          const focus = def.squad ? (engine.activeSquadActors()[0]?.x ?? p.x) - 90 : p.x + p.w / 2 - W / 2;
          cell.getContext('2d').drawImage(canvas, (focus - (camera.x || 0)) * sx, (p.y + p.h - (camera.y || 0) - H + 14) * sy, cell.width * sx, H * sy, 0, 0, cell.width, H);
          cells.push(cell.toDataURL('image/png'));
        }
      }
    }
    engine.keys.clear();
    return { frames, cells };
  }, { def, legacy });
}

function shoulderStep(frames) {
  let worst = 0;
  for (let n = 1; n < frames.length; n++) if (frames[n].shoulder && frames[n - 1].shoulder && frames[n].grounded === frames[n - 1].grounded)
    worst = Math.max(worst, Math.hypot(frames[n].shoulder[0] - frames[n - 1].shoulder[0], frames[n].shoulder[1] - frames[n - 1].shoulder[1]));
  return Number(worst.toFixed(2));
}

async function sheet(name, rows, width = 110) {
  const png = await page.evaluate(async ({ rows, width }) => {
    const H = 125, Z = 2, columns = 6, canvas = document.createElement('canvas');
    canvas.width = columns * width * Z; canvas.height = rows.length * H * Z;
    const g = canvas.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#16191c'; g.fillRect(0, 0, canvas.width, canvas.height);
    for (const [row, entry] of rows.entries()) {
      for (const [column, url] of entry.cells.entries()) { const image = new Image(); image.src = url; await image.decode(); g.drawImage(image, column * width * Z, row * H * Z, width * Z, H * Z); }
      g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, row * H * Z, 300, 18); g.fillStyle = '#cfe9d6'; g.font = '12px monospace'; g.fillText(entry.label, 5, row * H * Z + 13);
    }
    return canvas.toDataURL('image/jpeg', .8);
  }, { rows, width });
  await writeFile(join(out, name), Buffer.from(png.split(',')[1], 'base64'));
}

const kept = {};
for (const [name, def] of Object.entries(SCENARIOS)) {
  const before = await run(def, true), after = await run(def, false);
  kept[name] = { before: before.cells, after: after.cells };
  report.scenarios[name] = { before: { shoulderStep: shoulderStep(before.frames) }, after: { shoulderStep: shoulderStep(after.frames) },
    squadRigFrames: { before: before.frames.filter(f => f.squad?.rig).length, after: after.frames.filter(f => f.squad?.rig).length },
    sameTrajectory: before.frames.every((f, n) => f.crouching === after.frames[n].crouching && f.grounded === after.frames[n].grounded) };
  const m = report.scenarios[name];
  check(`${name}: same input response (crouch and ground flags identical frame by frame)`, m.sameTrajectory);
  if (name === 'crouch' || name === 'fire-idle') check(`${name}: shoulder step reduced`, m.after.shoulderStep < m.before.shoulderStep || m.before.shoulderStep < 1, m);
  if (name === 'squad') check('squad: articulated with the switch on, atlas with it off', m.squadRigFrames.after > 0 && m.squadRigFrames.before === 0, m.squadRigFrames);
}

// Frame time on the same paused scene (full recruit squad), alternating series: update + draw per frame.
report.frameTime = await page.evaluate(() => {
  const engine = globalThis.__ATF_V51__.engine, dev = globalThis.__ATF_DEV_V188__;
  const series = { before: [], after: [] };
  for (let round = 0; round < 6; round++) for (const legacy of [true, false]) {
    if (legacy) engine.observePlayerPostureV188 = () => null; else delete engine.observePlayerPostureV188;
    engine.squadRigDevOffV188 = legacy;
    engine.keys.clear(); engine.keys.add('KeyD');
    for (let i = 0; i < 20; i++) dev.frameStep(1);
    const t0 = performance.now();
    for (let i = 0; i < 120; i++) dev.frameStep(1);
    series[legacy ? 'before' : 'after'].push((performance.now() - t0) / 120);
    engine.keys.clear();
    Object.assign(engine.player, { x: 300, vx: 0 });
    engine.activeSquadActors().forEach((member, index) => Object.assign(member, { x: 240 - index * 46, vx: 0 }));
    for (let i = 0; i < 20; i++) dev.frameStep(1);
  }
  const median = list => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
  // Squad draw alone (same frame, same members), atlas vs rig: the cost the switch adds per frame.
  const ctx = document.querySelector('#game-canvas').getContext('2d'), members = engine.activeSquadActors(), drawCost = { before: [], after: [] };
  for (let round = 0; round < 6; round++) for (const legacy of [true, false]) {
    engine.squadRigDevOffV188 = legacy;
    const t0 = performance.now();
    for (let i = 0; i < 200; i++) for (const member of members) { ctx.save(); engine.drawSquadActor(ctx, member); ctx.restore(); }
    drawCost[legacy ? 'before' : 'after'].push((performance.now() - t0) / 200);
  }
  engine.squadRigDevOffV188 = false;
  return { squadDrawMs: { before: +median(drawCost.before).toFixed(3), after: +median(drawCost.after).toFixed(3) }, unit: 'ms per frame (update 1/60 s + draw), dev frame step, Chromium software rendering',
    squad: engine.activeSquadActors().length, before: series.before.map(v => +v.toFixed(2)), after: series.after.map(v => +v.toFixed(2)),
    medianBefore: +median(series.before).toFixed(2), medianAfter: +median(series.after).toFixed(2) };
});
console.log(JSON.stringify({ frameTime: report.frameTime }));
await sheet('POSTURE_V188_TRANSITIONS.jpg', ['crouch', 'fire-idle', 'jump'].flatMap(name => [
  { label: `${name} · avant`, cells: kept[name].before }, { label: `${name} · après (Q-M2/Q-M1)`, cells: kept[name].after }]));
await sheet('SQUAD_RIG_V188.jpg', [{ label: 'escouade · interrupteur OFF (atlas)', cells: kept.squad.before },
  { label: 'escouade · interrupteur ON (rig)', cells: kept.squad.after }], 260);
check('no page error', report.pageErrors.length === 0, report.pageErrors.slice(0, 3));
await writeFile(join(out, 'report.json'), JSON.stringify(report, null, 1));
await browser.close();
const failed = report.checks.filter(entry => !entry.passed);
console.log(JSON.stringify({ checks: report.checks.length, failed: failed.length }));
process.exit(failed.length ? 1 : 0);
