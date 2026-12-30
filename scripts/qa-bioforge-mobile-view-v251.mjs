// T105 native Chromium QA. Fixture: default profile imported through Options.
// Declared direct entry: __ATF_BIOFORGE_V80__.open(), including after reload.
// Movement, interaction, pause and resume use real keyboard/touch input; runtime observations are read-only.
// The three V195 flyers are also selected in the terminal and physically printed; Azure is reloaded while airborne.
// Usage: BASE_URL=http://127.0.0.1:4722/ node scripts/qa-bioforge-mobile-view-v251.mjs /tmp/bioforge-mobile-v251
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { createDefaultSave } from '../src/save.js';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/node-tools/node_modules/playwright');
const out = process.argv[2] || '/tmp/bioforge-mobile-v251', baseUrl = process.env.BASE_URL || 'http://127.0.0.1:4722/';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox'] });
const report = { checks: [], errors: [], screenshots: [] };
const check = (name, condition, evidence) => { report.checks.push({ name, passed: Boolean(condition), evidence }); assert.ok(condition, `${name}: ${JSON.stringify(evidence)}`); };
try {
  const flyers = ['pose-v195-xeno-flying-azure', 'pose-v195-xeno-flying-crown', 'pose-v195-queen-four-wings-flying'];
  const cases = [{ viewport: { width: 390, height: 844 } }, { viewport: { width: 1366, height: 768 } },
    ...flyers.map(profileId => ({ viewport: { width: 1366, height: 768 }, profileId }))];
  for (const { viewport, profileId } of cases) {
    const mobile = viewport.width === 390;
    const context = await browser.newContext({ viewport, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1, serviceWorkers: 'block' });
    const page = await context.newPage(); page.setDefaultTimeout(45000);
    page.on('pageerror', error => report.errors.push(error.stack || error.message));
    const cdp = await context.newCDPSession(page);
    const state = () => page.evaluate(() => {
      const r = globalThis.__ATF_BIOFORGE_V80__?.runtime; if (!r?.bioforgePreparedV80) return null;
      const rect = r.canvas.getBoundingClientRect(), frame = r.getBioforgeCanvasViewV251(), s = r.getBioforgeSnapshotV80();
      return { x: r.player.x, y: r.player.y, h: r.player.h, running: r.running, paused: r.paused, frame,
        marinePixels: r.player.h / frame.height * rect.height, rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
        session: s.sessionId, stage: s.transferStage, phase: s.phase, world: r.bioforgeLevelV80.world, aim: r.player.pointerAimV83 || null };
    });
    const shot = async name => {
      const path = join(out, `${profileId || viewport.width}-${name}.png`); await page.screenshot({ path }); report.screenshots.push(path);
    };
    const closeDialogs = async () => {
      for (let count = 0; count < 8; count++) {
        if (await page.locator('.cinematic-v188').count()) { await page.keyboard.press('Escape'); await page.waitForTimeout(150); continue; }
        const dialog = page.locator('dialog.content-scene-v188[open]'); if (!await dialog.count()) break;
        await dialog.locator('button').last().click(); await page.waitForTimeout(150);
      }
    };
    const open = async () => {
      await page.evaluate(() => globalThis.__ATF_BIOFORGE_V80__.open());
      await page.locator('#bioforge-canvas-v80').waitFor({ state: 'visible' }); await page.waitForTimeout(1000);
    };
    const touch = async (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map((point, index) => ({ id: index + 1, x: point.x, y: point.y })) });
    const hold = async (code, seconds = .2) => {
      if (mobile) {
        const bounds = await page.locator(`[data-bioforge-key="${code}"]`).boundingBox();
        assert.ok(bounds); await touch('touchStart', [{ x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 }]);
        await page.waitForTimeout(seconds * 1000); await touch('touchEnd', []);
      } else {
        await page.locator('#bioforge-canvas-v80').focus(); await page.keyboard.down(code);
        await page.waitForTimeout(seconds * 1000); await page.keyboard.up(code);
      }
      await page.waitForTimeout(100);
    };
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await page.locator('#launch-tantalus:visible, #title-start:visible').first().waitFor({state:'visible'});
    if (await page.locator('#launch-tantalus').isVisible()) await page.locator('#launch-tantalus').click();
    await page.locator('#title-start').click(); await page.locator('#title-options').click();
    const save = createDefaultSave(); save.needsPlayerCreationV84 = false; save.scene = 'hub';
    Object.assign(save.hub, { deck: 2, roomId: 'quarantine', positionX: 1500, positionY: 532 });
    await page.locator('#save-import').setInputFiles({ name: 'bioforge-mobile-v251.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(save)) });
    await page.getByText('Sauvegarde importée et migrée.', { exact: true }).last().waitFor(); await closeDialogs(); await open();
    if (profileId) {
      await page.locator('#bioforge-profile-v80').selectOption(profileId);
      await page.locator('#bioforge-start-v80').scrollIntoViewIfNeeded(); await page.locator('#bioforge-start-v80').click();
      const walk = async target => {
        const before = await state(), code = target > before.x ? 'KeyD' : 'KeyA';
        await page.locator('#bioforge-canvas-v80').focus(); await page.keyboard.down(code);
        try { await page.waitForFunction(([x, right]) => right ? globalThis.__ATF_BIOFORGE_V80__.runtime.player.x >= x - 5
          : globalThis.__ATF_BIOFORGE_V80__.runtime.player.x <= x + 5, [target, code === 'KeyD'], { polling: 'raf', timeout: 20000 }); }
        finally { await page.keyboard.up(code); }
      };
      for (const target of [335, 565, 1065]) { await walk(target); await page.keyboard.press('KeyE'); await page.waitForTimeout(150); }
      await walk(1330);
      await page.waitForFunction(id => {
        const r = globalThis.__ATF_BIOFORGE_V80__.runtime, enemy = r.enemies.find(actor => actor.profileId === id && actor.alive);
        const image = enemy && r.images.get(enemy.visualImageKey); return image?.complete && image.naturalWidth > 0;
      }, profileId, { timeout: 15000 });
      const observe = (reopen = false) => page.evaluate(({ id, reopen }) => {
        if (reopen) globalThis.__ATF_BIOFORGE_V80__.open();
        const r = globalThis.__ATF_BIOFORGE_V80__.runtime, s = r.getBioforgeSnapshotV80(), enemy = r.enemies.find(actor => actor.profileId === id);
        const bounds = r.bioforgeLevelV80.arenaBounds, image = enemy && r.images.get(enemy.visualImageKey);
        const overlap = surface => enemy.x < surface.x + surface.w && enemy.x + enemy.w > surface.x && enemy.y < surface.y + surface.h && enemy.y + enemy.h > surface.y;
        return { session: s.sessionId, printed: s.printed, phase: s.phase, playerAlive: r.player.alive,
          enemy: enemy && { id: enemy.id, profileId: enemy.profileId, x: enemy.x, y: enemy.y, w: enemy.w, h: enemy.h,
            health: enemy.health, locomotion: enemy.locomotionV95, restored: enemy.restored },
          ready: Boolean(image?.complete && image.naturalWidth > 0), airborne: Boolean(enemy && enemy.y + enemy.h < r.bioforgeLevelV80.world.floorY - .5),
          contained: Boolean(enemy && enemy.x >= bounds.x && enemy.x + enemy.w <= bounds.x + bounds.w && enemy.y >= bounds.y && enemy.y + enemy.h <= bounds.y + bounds.h),
          blocked: Boolean(enemy && [...r.walls, ...r.platforms].some(overlap)) };
      }, { id: profileId, reopen });
      const printed = await observe();
      check(`${profileId}: native print, loaded image and contained airborne body`, printed.printed === 1 && printed.enemy?.locomotion === 'flying'
        && printed.ready && printed.airborne && printed.contained && !printed.blocked && printed.playerAlive, printed);
      await page.waitForTimeout(800); const moved = await observe();
      check(`${profileId}: native flight advances without surface overlap`, moved.enemy && Math.hypot(moved.enemy.x - printed.enemy.x, moved.enemy.y - printed.enemy.y) > 1
        && moved.contained && !moved.blocked && moved.airborne, { before: printed, after: moved });
      await page.locator('#bioforge-canvas-v80').focus(); await page.keyboard.press('KeyP'); await shot('printed-airborne');
      if (profileId === flyers[0]) {
        const before = await observe();
        await page.reload({ waitUntil: 'domcontentloaded' }); await page.locator('#title-start').click(); await page.locator('#title-continue').click();
        await page.waitForTimeout(1000); await closeDialogs(); const after = await observe(true);
        check(`${profileId}: native reload restores the same airborne specimen`, after.session === before.session && after.printed === before.printed
          && after.enemy?.id === before.enemy.id && after.enemy.restored && Math.abs(after.enemy.x - before.enemy.x) < .01
          && Math.abs(after.enemy.y - before.enemy.y) < .01 && after.airborne && after.contained && !after.blocked, { before, after });
        await page.waitForTimeout(700); await shot('airborne-reloaded');
      }
      await context.close(); continue;
    }
    let s = await state();
    check(`${viewport.width}: prepared frame`, s.frame.mobile === mobile && s.world.width === 2880 && s.world.height === 720
      && (mobile ? s.marinePixels >= 54 : s.frame.zoom === 1), s);
    await shot('prepared');
    await page.locator('#bioforge-start-v80').scrollIntoViewIfNeeded(); await page.locator('#bioforge-start-v80').click();
    await page.waitForTimeout(700); const before = await state(); await hold('KeyA'); s = await state();
    check(`${viewport.width}: native ${mobile ? 'touch' : 'keyboard'} movement`, s.running && s.x < before.x - 12, { before: before.x, after: s.x });
    const point = { x: s.rect.x + s.rect.width * .72, y: s.rect.y + s.rect.height * .6 };
    if (mobile) await touch('touchStart', [point]); else { await page.mouse.move(point.x, point.y); await page.mouse.down({ button: 'right' }); }
    await page.waitForTimeout(100);
    const aim = await page.evaluate(async ({ x, y }) => {
      const r = globalThis.__ATF_BIOFORGE_V80__.runtime, rect = r.canvas.getBoundingClientRect(), frame = r.getBioforgeCanvasViewV251();
      const { resolveCombatMuzzleV83 } = await import('/src/combat-aim-v83.js');
      const shoulder = resolveCombatMuzzleV83(r.player, {}, { barrelLength: 0 }), direction = r.player.pointerAimV83;
      return { direction, expected: { x: frame.x + (x - rect.left) / rect.width * frame.width, y: frame.y + (y - rect.top) / rect.height * frame.height },
        actual: direction ? { x: shoulder.x + direction.x, y: shoulder.y + direction.y } : null };
    }, point);
    check(`${viewport.width}: native pointer aims at rendered world point`, aim.direction && Math.hypot(aim.actual.x - aim.expected.x, aim.actual.y - aim.expected.y) < .01, aim);
    if (mobile) await touch('touchEnd', []); else await page.mouse.up({ button: 'right' });
    await page.locator('#bioforge-canvas-v80').focus(); await page.keyboard.press('KeyP'); await page.waitForTimeout(150);
    const paused = await state(); check(`${viewport.width}: native pause`, paused.paused, paused);
    await hold('KeyD'); s = await state(); check(`${viewport.width}: pause blocks movement`, Math.abs(s.x - paused.x) < .01, s);
    await page.setViewportSize(mobile ? { width: 844, height: 390 } : { width: 390, height: 844 });
    await page.waitForTimeout(250); s = await state();
    check(`${viewport.width}: resize while paused`, s.paused && Math.abs(s.x - paused.x) < .01 && Math.abs(s.y - paused.y) < .01
      && s.frame.mobile === (s.rect.width <= 720), s);
    await shot('paused-resize'); await page.setViewportSize(viewport); await page.waitForTimeout(200);
    await page.locator('#bioforge-canvas-v80').focus(); await page.keyboard.press('KeyP'); await page.waitForTimeout(150);
    await hold('KeyD'); s = await state(); check(`${viewport.width}: resume accepts native movement`, !s.paused && s.x > paused.x + 12, s);
    await page.locator('#bioforge-canvas-v80').focus(); await page.keyboard.down('KeyD');
    try { await page.waitForFunction(() => globalThis.__ATF_BIOFORGE_V80__.runtime.player.x >= 325, null, { polling: 'raf', timeout: 10000 }); }
    finally { await page.keyboard.up('KeyD'); }
    if (mobile) await page.locator('#bioforge-interact-v80').tap(); else await page.keyboard.press('KeyE');
    await page.waitForTimeout(700); const checkpoint = await state();
    check(`${viewport.width}: native airlock interaction`, checkpoint.stage === 1, checkpoint); await shot('airlock');
    await page.reload({ waitUntil: 'domcontentloaded' }); await page.locator('#title-start').click(); await page.locator('#title-continue').click();
    await page.waitForTimeout(1000); await closeDialogs(); await open(); s = await state();
    check(`${viewport.width}: reload preserves session/position and recomputes framing`, s.session === checkpoint.session && s.stage === 1
      && Math.abs(s.x - checkpoint.x) < 6 && s.frame.mobile === mobile && (mobile ? s.marinePixels >= 54 : s.frame.zoom === 1), { before: checkpoint, after: s });
    await shot('resumed'); await context.close();
  }
  check('no page errors', report.errors.length === 0, report.errors);
  report.passed = true;
} catch (error) { report.passed = false; report.failure = error.stack; throw error; }
finally { await writeFile(join(out, 'report.json'), JSON.stringify(report, null, 2)); await browser.close(); }
console.log(JSON.stringify({ passed: report.passed, checks: report.checks.length, out }));
