// V188 — browser capture of the marine's secondary motion: before/after contact sheets and measurements.
// Fixtures (declared): sessions built by the hidden dev launcher (`range` and `hub-armory`), isolated storage.
// Injections (declared):
//   - held keys are written to `engine.keys`; frames advance with the dev frame step (mission) or with
//     `update(1/60)` + the hub's own appearance observation + `draw()` (hub), so both runs see the same inputs;
//   - the squad receives the range order "hold"; before each run the operator is put back at the same start
//     (mission x = 300, hub: its entry position) and its V129/V188 presentation states are dropped (fresh seed);
//   - jump writes `jumpBuffer`, the hurt pose writes `v52HurtClock`, aim writes `pointerAimV83`;
//   - the "before" run disables the V188 observation (mission: `observePlayerMotionV188` returns null; hub: the
//     state is deleted after each observation). That is the unchanged V129 path, also used under reduced motion.
// Usage: PORT=4861 node scripts/dev.mjs & ; BASE_URL=http://127.0.0.1:4861 node scripts/qa-player-motion-v188.mjs <out-dir>
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.ATF_PLAYWRIGHT_MODULE || '/opt/node-tools/node_modules/playwright');
const base = (process.env.BASE_URL || 'http://127.0.0.1:4861').replace(/\/$/, '');
const out = process.argv[2] || 'qa-player-motion';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.ATF_CHROMIUM_EXECUTABLE || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const page = await (await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 800 } })).newPage();
page.setDefaultTimeout(60000);
const report = { baseUrl: base, pageErrors: [], scenarios: {}, checks: [] };
page.on('pageerror', error => report.pageErrors.push(error.message));
const check = (label, passed, evidence = null) => { report.checks.push({ label, passed: Boolean(passed), evidence }); console.log(JSON.stringify({ check: label, passed: Boolean(passed), evidence })); };

async function launch(id) {
  await page.goto(`${base}/devtools/`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => globalThis.__ATF_DEV_LAUNCHER_V188__);
  await page.fill('[data-dev-search]', id);
  await page.locator(`[data-dev-launch="${id}"]`).click();
  await page.waitForURL(/atf-dev=v188/, { waitUntil: 'commit' });
  await page.waitForFunction(() => ['ready', 'error'].includes(globalThis.__ATF_DEV_V188__?.status), null, { timeout: 150000 });
  await page.waitForTimeout(2500);
}
// [frames, held keys, hook]
const SCENARIOS = {
  mission: {
    idle: { every: 20, script: [[120, []]] },
    run: { every: 2, start: 44, script: [[56, ['KeyD']]] },
    'start-stop': { every: 6, script: [[42, ['KeyD']], [30, []]] },
    turn: { every: 3, start: 40, script: [[46, ['KeyD']], [20, ['KeyA']]] },
    crouch: { every: 6, script: [[8, []], [20, ['KeyZ']], [30, ['KeyZ', 'KeyD']], [14, []]] },
    jump: { every: 6, script: [[20, ['KeyD']], [2, ['KeyD'], 'jump'], [56, ['KeyD']], [16, []]] },
    aim: { every: 12, script: [[14, ['ShiftLeft'], 'aimUp'], [14, ['ShiftLeft'], 'aimLevel'], [14, ['ShiftLeft'], 'aimDown'], [14, []]] },
    fire: { every: 5, script: [[6, []], [30, ['KeyF']], [12, []]] },
    'run-fire': { every: 5, script: [[24, ['KeyD']], [30, ['KeyD', 'KeyF']], [10, []]] },
    hurt: { every: 5, script: [[6, []], [1, [], 'hurt'], [30, []]] },
    ladder: { every: 10, script: [[2, [], 'ladder'], [50, ['KeyW']]] }
  },
  hub: {
    'hub-walk': { every: 4, start: 26, script: [[20, []], [54, ['KeyD']], [24, []]] },
    'hub-turn': { every: 4, start: 30, script: [[46, ['KeyD']], [30, ['KeyA']], [20, []]] },
    'hub-run': { every: 4, start: 20, script: [[50, ['KeyD', 'ShiftLeft']], [20, []]] }
  }
};

async function run(def, kind, legacy) {
  return page.evaluate(async ({ def, kind, legacy }) => {
    const mission = kind === 'mission';
    const engine = mission ? globalThis.__ATF_V51__.engine : globalThis.__ATF_HUB__;
    const canvas = document.querySelector(mission ? '#game-canvas' : '#hub-canvas');
    const advanceHub = mission ? null : (await import('/src/player-appearance-hub-v126.js')).advanceHubPlayerAppearanceV126;
    const p = engine.player;
    if (mission) {
      globalThis.__ATF_DEV_V188__.setPause(true);
      if (legacy) engine.observePlayerMotionV188 = () => null; else delete engine.observePlayerMotionV188;
    }
    const step = () => {
      if (mission) globalThis.__ATF_DEV_V188__.frameStep(1);
      else { engine.update(1 / 60); advanceHub(engine); if (legacy) delete p.playerMotionStateV188; engine.draw(); }
    };
    const aim = (x, y) => () => { p.pointerAimV83 = Object.freeze({ x: x * p.facing, y, source: 'pointer' }); };
    const hooks = { aimUp: aim(200, -150), aimLevel: aim(260, 0), aimDown: aim(200, 160), jump: () => { p.jumpBuffer = .14; },
      hurt: () => { p.v52HurtClock = .32; },
      ladder: () => { const ladder = engine.ladders?.[0]; if (ladder) { p.x = ladder.x + ladder.w / 2 - p.w / 2; p.vx = 0; } } };
    engine.keys.clear();
    // Start every run from the same neutral, freshly seeded body (declared injection).
    engine.qaMotionStartV188 ||= { x: mission ? 300 : p.x, y: p.y };
    Object.assign(p, { x: engine.qaMotionStartV188.x, y: mission ? p.y : engine.qaMotionStartV188.y, vx: 0, vy: 0, facing: 1 });
    if (mission) p.pointerAimV83 = null;
    delete p.playerMotionStateV188; delete p.playerLocomotionStateV129;
    for (let i = 0; i < 40; i++) step();
    const W = 110, H = 125, cells = [], frames = [];
    let frame = 0;
    for (const [count, keys, hook] of def.script) {
      engine.keys.clear(); for (const key of keys) engine.keys.add(key);
      for (let i = 0; i < count; i++, frame++) {
        if (hook) hooks[hook]();
        step();
        const loco = p.playerLocomotionVisualV129, motion = p.playerMotionVisualV188, held = p.heldWeaponVisualV125;
        // Same frame, same actor: the weapon frame resolved with and without the observed motion state.
        let weaponFrame = null;
        if (mission && !legacy && p.playerMotionStateV188) {
          const pick = rig => rig?.eligible ? JSON.stringify([rig.matrix, rig.shoulders, rig.neutralGrip, rig.pouch, rig.sprite, rig.frame, rig.atlas, rig.weightTransferV160]) : null;
          const withMotion = pick(engine.resolvePlayerAppearanceBodyV126(p)), state = p.playerMotionStateV188;
          p.playerMotionStateV188 = null; const without = pick(engine.resolvePlayerAppearanceBodyV126(p)); p.playerMotionStateV188 = state;
          weaponFrame = withMotion === without;
        }
        frames.push({ weaponFrame, x: p.x, y: p.y, vx: p.vx, facing: p.facing, grounded: p.grounded, crouching: Boolean(p.crouching), mode: loco?.mode || null,
          muzzle: held?.muzzle ? [held.muzzle.x, held.muzzle.y] : null, grip: held?.grip ? [held.grip.x, held.grip.y] : null,
          feet: loco ? ['near', 'far'].map(side => ({ planted: loco.contacts.feet[side].planted, point: loco.contacts.feet[side].point, roll: loco.contacts.feet[side].rollV188 || 0 })) : null,
          presented: motion?.presented ? { weight: motion.presented.weight, pitch: motion.presented.pitch, breath: motion.presented.breath, twist: motion.presented.twist, offset: motion.presented.shoulderOffset } : null,
          reach: motion?.arms ? Math.max(motion.arms.near.reachError, motion.arms.far.reachError) : null,
          clamped: motion?.arms ? motion.arms.near.reachClamped || motion.arms.far.reachClamped : null });
        if (frame >= (def.start || 0) && (frame - (def.start || 0)) % def.every === 0 && cells.length < 6) {
          const cell = document.createElement('canvas'); cell.width = W; cell.height = H;
          const camera = engine.camera || {};
          cell.getContext('2d').drawImage(canvas, p.x + p.w / 2 - (camera.x || 0) - W / 2, p.y + p.h - (camera.y || 0) - H + 14, W, H, 0, 0, W, H);
          cells.push(cell.toDataURL('image/png'));
        }
      }
    }
    engine.keys.clear();
    // Same paused scene, same pose: mean cost of one complete draw.
    const t0 = performance.now(); for (let i = 0; i < 240; i++) engine.draw(); const drawMs = (performance.now() - t0) / 240;
    return { frames, cells, drawMs };
  }, { def, kind, legacy });
}

function measure(frames) {
  const result = { frames: frames.length, maxSpeed: 0, plantedSlide: 0, rollMin: 0, rollMax: 0, rollStep: 0, pitchMax: 0, offsetMax: 0, offsetStep: 0, reachError: 0, clamped: 0, reducedWeight: 0 };
  for (let n = 0; n < frames.length; n++) {
    const now = frames[n], old = frames[n - 1];
    result.maxSpeed = Math.max(result.maxSpeed, Math.abs(now.vx || 0));
    if (now.reach != null) { result.reachError = Math.max(result.reachError, now.reach); if (now.clamped) result.clamped++; }
    if (now.presented) {
      result.pitchMax = Math.max(result.pitchMax, Math.abs(now.presented.pitch));
      result.offsetMax = Math.max(result.offsetMax, Math.hypot(now.presented.offset.x, now.presented.offset.y));
      if (now.presented.weight < 1) result.reducedWeight++;
    }
    for (const [index, foot] of (now.feet || []).entries()) {
      result.rollMin = Math.min(result.rollMin, foot.roll); result.rollMax = Math.max(result.rollMax, foot.roll);
      const prior = old?.feet?.[index];
      if (!prior || old.facing !== now.facing || old.crouching !== now.crouching || !old.grounded || !now.grounded) continue;
      result.rollStep = Math.max(result.rollStep, Math.abs(foot.roll - prior.roll));
      if (foot.planted && prior.planted && now.mode === old.mode && ['walk', 'run', 'crouch-move'].includes(now.mode))
        result.plantedSlide = Math.max(result.plantedSlide, Math.hypot(foot.point.x - prior.point.x, foot.point.y - prior.point.y));
    }
    if (old?.presented && now.presented && old.facing === now.facing && old.mode === now.mode)
      result.offsetStep = Math.max(result.offsetStep, Math.hypot(now.presented.offset.x - old.presented.offset.x, now.presented.offset.y - old.presented.offset.y));
  }
  for (const key of Object.keys(result)) if (typeof result[key] === 'number') result[key] = Number(result[key].toFixed(4));
  return result;
}

async function sheet(name, rows) {
  const png = await page.evaluate(async rows => {
    const W = 110, H = 125, Z = 2, columns = 6, canvas = document.createElement('canvas');
    canvas.width = columns * W * Z; canvas.height = rows.length * H * Z;
    const g = canvas.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#16191c'; g.fillRect(0, 0, canvas.width, canvas.height);
    for (const [row, entry] of rows.entries()) {
      for (const [column, url] of entry.cells.entries()) { const image = new Image(); image.src = url; await image.decode(); g.drawImage(image, column * W * Z, row * H * Z, W * Z, H * Z); }
      g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, row * H * Z, 210, 18); g.fillStyle = '#cfe9d6'; g.font = '12px monospace'; g.fillText(entry.label, 5, row * H * Z + 13);
    }
    return canvas.toDataURL('image/jpeg', .86);
  }, rows);
  await writeFile(join(out, name), Buffer.from(png.split(',')[1], 'base64'));
}

const kept = {};
for (const [kind, id] of [['mission', 'range'], ['hub', 'hub-armory']]) {
  await launch(id);
  if (kind === 'mission') await page.evaluate(() => { try { globalThis.__ATF_DEV_V188__.range.squad('order', 'hold'); } catch { /* the range API is optional */ } });
  for (const [name, def] of Object.entries(SCENARIOS[kind])) {
    const before = await run(def, kind, true), after = await run(def, kind, false);
    kept[name] = { before: before.cells, after: after.cells };
    const compared = after.frames.filter(frame => frame.weaponFrame != null);
    const sameWeapon = compared.every(frame => frame.weaponFrame === true) && before.frames.every((frame, n) => frame.x === after.frames[n].x && frame.y === after.frames[n].y);
    report.scenarios[name] = { kind, before: measure(before.frames), after: measure(after.frames), drawMs: { before: Number(before.drawMs.toFixed(3)), after: Number(after.drawMs.toFixed(3)) },
      weaponFrameIdentical: sameWeapon, weaponFrameSamples: compared.length };
    const m = report.scenarios[name];
    check(`${name}: same trajectory, and the weapon frame (matrix, shoulders, grip base, pouch) is identical with and without V188`, sameWeapon && (kind === 'hub' || name === 'ladder' || compared.length > 0), { samples: compared.length });
    check(`${name}: hands on their targets`, m.after.reachError < 1e-3 && m.after.clamped === 0, { reachError: m.after.reachError, reduced: m.after.reducedWeight });
    check(`${name}: planted contacts do not slide`, m.after.plantedSlide < .01 || m.after.plantedSlide <= m.before.plantedSlide + 1e-6, { before: m.before.plantedSlide, after: m.after.plantedSlide });
    check(`${name}: bounded ankle and shoulder steps`, m.after.rollStep <= .2001 && m.after.offsetStep < 1.2, { rollStep: m.after.rollStep, offsetStep: m.after.offsetStep });
  }
  if (kind === 'mission') {
    // Reduced motion: the game's own setting removes the observed state and the V129 body is drawn.
    const reduced = await page.evaluate(() => {
      const engine = globalThis.__ATF_V51__.engine, p = engine.player, previous = engine.reducedMotion;
      delete engine.observePlayerMotionV188; engine.reducedMotion = true; engine.keys.clear(); engine.keys.add('KeyD');
      let presented = 0, rolled = 0;
      for (let i = 0; i < 40; i++) { globalThis.__ATF_DEV_V188__.frameStep(1); if (p.playerMotionVisualV188?.presented) presented++;
        for (const side of ['near', 'far']) if (p.playerLocomotionVisualV129?.contacts.feet[side].rollV188) rolled++; }
      engine.keys.clear(); engine.reducedMotion = previous;
      return { presented, rolled, state: p.playerMotionStateV188 };
    });
    check('reduced motion draws the unchanged V129 body', reduced.presented === 0 && reduced.rolled === 0 && reduced.state === null, reduced);
  }
}
await sheet('PLAYER_MOTION_V188_MISSION.jpg', ['run', 'turn', 'jump'].flatMap(name => [
  { label: `${name} · avant (V129)`, cells: kept[name].before }, { label: `${name} · après (V188)`, cells: kept[name].after }]));
await sheet('PLAYER_MOTION_V188_HUB.jpg', ['hub-walk', 'hub-run'].flatMap(name => [
  { label: `${name} · avant (V129)`, cells: kept[name].before }, { label: `${name} · après (V188)`, cells: kept[name].after }]));
check('no page error', report.pageErrors.length === 0, report.pageErrors.slice(0, 3));
await writeFile(join(out, 'report.json'), JSON.stringify(report, null, 1));
await browser.close();
const failed = report.checks.filter(entry => !entry.passed);
console.log(JSON.stringify({ checks: report.checks.length, failed: failed.length }));
process.exit(failed.length ? 1 : 0);
