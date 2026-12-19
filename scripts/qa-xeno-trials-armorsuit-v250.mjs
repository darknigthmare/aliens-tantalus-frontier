/** Current V250 Chromium evidence. Strategic fixture: ordinary native save with
 * 30000 Trials credits and player creation complete. The model remains locked
 * until its real UI purchase. The exhibition uses native local controls with
 * operator 2 left inactive, ordinary spawns and full native resources. No actor,
 * phase, HP, velocity, attack, clock, RAF rate, result or replay is injected.
 * A read-only RAF observer samples already drawn receipts. A second scenario
 * declares the optional V250 PNG unavailable, checking the inherited fallback.
 */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, join, relative } from 'node:path';
import { createDefaultSave } from '../src/save.js';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const out = resolve(process.argv[2] || '/workspace/work/pass8-retro/trials/current-browser');
assert.ok(relative(root, out).startsWith('..'), 'Keep browser evidence outside the checkout.');
const base = process.env.BASE_URL || 'http://127.0.0.1:4173/';
const fighterId = 'import-engineer-armorsuit';
const artPath = '/assets/openai/xeno-trials-v250/humanoid/engineer-armorsuit-heavy-guard-atlas-v250.png';
const artHash = 'a337991bc74adbafa07d62eb20fc44692bec883174c706c8fa8989656f8fc74d';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const sourceFiles = [
  'scripts/qa-xeno-trials-armorsuit-v250.mjs', 'src/xeno-trials-ui-v96.js',
  'src/xeno-trials-runtime-v96.js', 'src/xeno-trials-engine-v96.js',
  'src/xeno-trials-painted-atlas-v250.js', 'src/xeno-trials-painted-humanoid-v250.js',
  artPath.slice(1)
];
const sourceHashes = async () => Object.fromEntries(await Promise.all(sourceFiles.map(async path => [path, hash(await readFile(join(root, path)))])));
await mkdir(out, { recursive: true });
const report = { schema: 'xeno-trials-armorsuit-v250-browser-pass8', base,
  scope: { fighterId, variant: null, artworkRevision: 250, existingDrawings: 4, newOriginals: 0, canonExact: false },
  fixtures: ['Ordinary native save: player creation complete, command scene, 30000 Trials credits, audio muted.',
    'The model starts locked and is purchased through the real roster for its native cost.',
    'Exhibition: native local duel, inactive second operator, recording unchecked in UI, ordinary spawn/resources.',
    'Second scenario only: optional V250 armorsuit PNG responds 404.'],
  limits: ['Source server Chromium, not a built/offline distribution or physical device.',
    'Four drawn states of this exact identity, not a complete animation set or completed match.',
    'Read-only frame observer does not rescale simulation time or guarantee a sample of every rendered frame.'],
  sourceBefore: await sourceHashes(), checks: [], scenarios: {}, pageErrors: [], pngResponses: [] };
const check = (name, value, evidence = null) => {
  report.checks.push({ name, passed: Boolean(value), evidence });
  assert.ok(value, `${name}: ${JSON.stringify(evidence)}`);
};
const snapshot = page => page.evaluate(() => globalThis.__ATF_XENO_TRIALS_V96__.snapshot());
const save = createDefaultSave();
save.needsPlayerCreationV84 = false; save.player.name = 'QA_ARMORSUIT_V250';
save.settings.music = 0; save.settings.effects = 0; save.scene = 'command'; save.xenoTrialsV96.credits = 30000;
await writeFile(join(out, 'strategic-fixture.json'), JSON.stringify(save, null, 2));
report.fixtureSha256 = hash(await readFile(join(out, 'strategic-fixture.json')));
let browser;
async function enterTerminal(page) {
  await page.waitForFunction(() => !document.querySelector('#intro-v188')?.offsetParent, null, { timeout: 60000 });
  await page.locator('#title-start').click();
  await page.locator('#title-continue').click();
  await page.locator('[data-view="xenotrials"]').click();
  await page.locator('[data-xt-branch="on-demand"]').waitFor({ state: 'visible' });
}
async function buyAndLaunch(page, name) {
  const initial = await snapshot(page);
  check(`${name}: native roster starts with this model locked`, !initial.progress.unlocked.includes(fighterId));
  await page.locator('[data-xt-branch="on-demand"]').click();
  await page.locator('[name="opponentFamily"]').selectOption('xenomorph');
  await page.locator('[name="opponentId"]').selectOption('runner');
  await page.locator('[data-xt="confirm-target"]').click();
  await page.locator('[data-xt="search"]').fill('Engineer — Armure — design utilisateur');
  await page.locator(`[data-xt-unlock="${fighterId}"]`).click();
  const purchased = await snapshot(page);
  check(`${name}: native purchase spends exactly 600 credits for the same identity`,
    purchased.progress.unlocked.includes(fighterId) && purchased.progress.credits === initial.progress.credits - 600,
    { before: initial.progress.credits, after: purchased.progress.credits });
  await page.locator(`[data-xt-fighter="${fighterId}"]`).click();
  await page.locator('[data-xt="branch-return"]').click();
  await page.locator('[data-xt-exhibitions]').click();
  await page.locator('[data-xt-exhibition="controls"]').selectOption('local');
  await page.locator('[data-xt-exhibition="player0"]').selectOption(fighterId + '::');
  await page.locator('[data-xt-exhibition="opponent0"]').selectOption('runner::');
  await page.locator('[data-xt-exhibition="record"]').uncheck();
  await page.locator('[data-xt="exhibition-start"]').click();
  await page.waitForFunction(() => {
    const m = globalThis.__ATF_XENO_TRIALS_V96__?.snapshot().match;
    return m && !m.paused && !m.presentation.blocksSimulation;
  }, null, { timeout: 60000 });
  const started = await snapshot(page);
  check(`${name}: native local exhibition has exact model and ordinary full resources`,
    started.match.config.playerId === fighterId && started.match.config.playerVariant === null
      && started.match.config.exhibitionV232.controls === 'local'
      && started.match.fighters[0].hp === 285 && started.match.fighters[0].stamina === 100
      && started.match.fighters[0].x === 310 && started.match.fighters[1].x === 690
      && started.progress.pending === null, started.match.config);
  return { initial, purchased, started };
}
async function observeKeys(page) {
  await page.locator('[data-xt="canvas"]').focus();
  await page.evaluate(() => {
    const records = [], nativeAttacks = [], trustedKeys = [];
    globalThis.__QA_ARMORSUIT_OBSERVER_V250__ = { records, nativeAttacks, trustedKeys };
    const deadline = performance.now() + 10000;
    const onKey = event => trustedKeys.push({ code: event.code, type: event.type, trusted: event.isTrusted });
    addEventListener('keydown', onKey); addEventListener('keyup', onKey);
    function sample() {
      const m = globalThis.__ATF_XENO_TRIALS_V96__?.snapshot().match;
      const fighter = m?.fighters[0];
      const pose = m?.rigViewsV154?.find(row => row.side === 'player')?.poseV240;
      if (pose && !records.some(row => row.pose.kind === pose.kind && row.pose.action === pose.action && row.pose.phase === pose.phase))
        records.push({ tick: m.tick, phase: m.phase, pose, canvasDataURL: document.querySelector('[data-xt="canvas"]').toDataURL('image/png') });
      if (fighter?.attack && !nativeAttacks.some(row => row.kind === fighter.attack.kind))
        nativeAttacks.push({ tick: m.tick, kind: fighter.attack.kind, attack: fighter.attack });
      if (performance.now() < deadline) requestAnimationFrame(sample);
      else { removeEventListener('keydown', onKey); removeEventListener('keyup', onKey); }
    }
    requestAnimationFrame(sample);
  });
  await page.keyboard.down('s');
  await page.waitForTimeout(300);
  await page.keyboard.up('s');
  // Give release one native frame before pressing the next ordinary command.
  await page.waitForTimeout(50);
  await page.keyboard.press('k', { delay: 100 });
  await page.waitForTimeout(1200);
  return page.evaluate(() => globalThis.__QA_ARMORSUIT_OBSERVER_V250__);
}
try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE || '/usr/bin/chromium', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  for (const failed of [false, true]) {
    const name = failed ? 'optional-image-unavailable' : 'delivered-four-poses';
    const scenario = report.scenarios[name] = { failedImage: failed, draws: null };
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, serviceWorkers: 'block' });
    const page = await context.newPage();
    page.setDefaultTimeout(20000);
    page.on('pageerror', error => report.pageErrors.push({ name, message: error.message }));
    const reads = [];
    page.on('response', response => {
      if (new URL(response.url()).pathname === artPath) reads.push((async () => {
        report.pngResponses.push({ name, status: response.status(), sha256: hash(await response.body()) });
      })().catch(error => report.pngResponses.push({ name, bodyError: error.message })));
    });
    if (failed) await page.route('**' + artPath, route => route.fulfill({ status: 404, contentType: 'text/plain', body: 'Declared optional PNG unavailable in scoped QA.' }));
    await context.addInitScript(data => {
      if (localStorage.getItem('armorsuit-qa-v250-seeded')) return;
      localStorage.setItem('atf-v47-profile-1', JSON.stringify(data));
      localStorage.setItem('atf-v78-selected-profile', '1');
      localStorage.setItem('atf-language-v185', 'fr');
      localStorage.setItem('armorsuit-qa-v250-seeded', '1');
    }, save);
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await enterTerminal(page);
    Object.assign(scenario, await buyAndLaunch(page, name));
    scenario.draws = await observeKeys(page);
    scenario.captures = [];
    for (const row of scenario.draws.records) {
      const filename = `${name}-${row.pose.kind === 'guard' ? 'guard' : row.pose.action + '-' + row.pose.phase}.png`;
      const bytes = Buffer.from(row.canvasDataURL.split(',')[1], 'base64');
      await writeFile(join(out, filename), bytes);
      scenario.captures.push({ file: filename, tick: row.tick, receipt: row.pose, bytes: bytes.length, sha256: hash(bytes) });
      delete row.canvasDataURL;
    }
    scenario.afterCommands = await snapshot(page);
    check(`${name}: commands are trusted Chromium keyboard events`,
      ['KeyS', 'KeyK'].every(code => scenario.draws.trustedKeys.some(key => key.code === code && key.trusted))
      && scenario.draws.trustedKeys.every(key => key.trusted));
    if (!failed) {
      const seen = scenario.draws.records.filter(row => row.pose.fighterId === fighterId && row.pose.path === artPath);
      check(`${name}: all three native heavy phases and guard actually draw the V250 atlas`,
        ['windup', 'contact', 'recovery'].every(phase => seen.some(row => row.pose.action === 'heavy' && row.pose.phase === phase))
        && seen.some(row => row.pose.kind === 'guard'), seen);
      check(`${name}: drawn receipts retain exact null variant, hash and uncertified status`,
        seen.every(row => row.pose.variant === null && row.pose.sha256 === artHash && row.pose.canonExact === false));
    } else {
      check(`${name}: optional art failure preserves native heavy command and ticking`,
        scenario.draws.nativeAttacks.some(row => row.kind === 'heavy')
        && scenario.afterCommands.match.tick > scenario.started.match.tick
        && !scenario.afterCommands.match.paused, scenario.draws.nativeAttacks);
      check(`${name}: missing V250 image cannot produce a false painted draw receipt`,
        !scenario.draws.records.some(row => row.pose.path === artPath), scenario.draws.records);
    }
    await page.locator('[data-xt="canvas"]').screenshot({ path: join(out, name + '.png') });
    await page.keyboard.press('p');
    await page.waitForFunction(() => globalThis.__ATF_XENO_TRIALS_V96__.snapshot().match.paused);
    const paused = (await snapshot(page)).match;
    await page.waitForTimeout(300);
    const still = (await snapshot(page)).match;
    check(`${name}: native pause freezes tick, clock, positions and resources`,
      paused.tick === still.tick && paused.timeRemaining === still.timeRemaining
      && JSON.stringify(paused.fighters) === JSON.stringify(still.fighters), { tick: still.tick, time: still.timeRemaining });
    await page.locator('[data-xt="exhibition-leave"]').click();
    scenario.returned = await snapshot(page);
    check(`${name}: returning adds no progression, reward or pending ticket`,
      scenario.returned.progress.credits === 29400 && scenario.returned.progress.wins === 0
      && scenario.returned.progress.losses === 0 && scenario.returned.progress.pending === null, scenario.returned.progress);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await enterTerminal(page);
    scenario.reloaded = await snapshot(page);
    check(`${name}: real reload preserves the native purchase and its remaining credits`,
      scenario.reloaded.progress.unlocked.includes(fighterId) && scenario.reloaded.progress.credits === 29400
      && scenario.reloaded.progress.pending === null, scenario.reloaded.progress);
    await Promise.all(reads);
    await context.close();
  }
  check('delivered browser response has exact original PNG bytes', report.pngResponses.some(row => row.name === 'delivered-four-poses' && row.status === 200 && row.sha256 === artHash), report.pngResponses);
  check('no JavaScript page errors', report.pageErrors.length === 0, report.pageErrors);
} catch (error) {
  report.error = error.stack || error.message; process.exitCode = 1;
} finally {
  report.sourceAfter = await sourceHashes();
  report.sourceStable = JSON.stringify(report.sourceBefore) === JSON.stringify(report.sourceAfter);
  if (!report.sourceStable) { report.error ||= 'Scoped input bytes changed while QA ran.'; process.exitCode = 1; }
  report.ok = !report.error && report.checks.every(row => row.passed);
  await writeFile(join(out, 'report.json'), JSON.stringify(report, null, 2));
  await browser?.close();
}
console.log(JSON.stringify({ ok: report.ok, checks: report.checks.length, error: report.error?.split('\n')[0], sourceStable: report.sourceStable, out }, null, 2));
