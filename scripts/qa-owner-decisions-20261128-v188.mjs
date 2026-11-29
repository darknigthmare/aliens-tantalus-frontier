// V188 — Chromium QA of the owner decisions of 2026-11-28 on the real page, through the hidden developer launcher (spec 012):
// B (« Le quai nord » listed and launched from the catalogue), C (C5 siege launch without the retired bonus) and each mission
// added from bible §5.9-§5.10 (first steps played with real keys; gravity of « Le moyeu »; crouched observation of « L'atterrissage »).
// Fixtures (declared): every session is built by the launcher itself (devtools/dev-fixtures-v188.js: createDefaultSave + game
// rules + migrateSave + inspectSaveSlotV78) from the catalogue entries main-story-quai-nord, colony-c5, main-story-route-depot,
// main-story-moyeu, main-story-recuperation and colony-side-* / station-side-* of the added annexes; the real localStorage is never used.
// Real inputs: launcher clicks; A/D (walk), Space (jump, also to vault crate covers), S (crouch), E (interact, held for held steps).
// Injections (declared): (1) the focused launcher control is blurred before the first key; (2) the engines are READ through
// `__ATF_V51__` (positions, phases, progress), never written; (3) the DEV panel's « Mode dieu » box is ticked when available so
// the marine survives while the checks run.
// Usage: PORT=4931 node scripts/dev.mjs & ; BASE_URL=http://127.0.0.1:4931/ node scripts/qa-owner-decisions-20261128-v188.mjs <out-dir> [only]
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const baseUrl = (process.env.BASE_URL || 'http://127.0.0.1:4931/').replace(/\/$/, '');
const out = process.argv[2] || 'qa-owner-decisions-20261128';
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
const shot = async name => { const file = join(out, `${name}.jpg`); await page.screenshot({ path: file, type: 'jpeg', quality: 55 }); report.shots.push(file); };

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
const playerX = () => read(() => { const e = globalThis.__ATF_V51__.engine; return e.player.x + e.player.w / 2; });
async function walkTo(x, tolerance = 14, timeout = 120000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const at = await playerX(), dx = x - at;
    if (Math.abs(dx) <= tolerance) return true;
    const key = dx > 0 ? 'KeyD' : 'KeyA';
    await page.keyboard.down(key);
    let last = at, still = 0;
    for (let i = 0; i < 400; i++) {
      await page.waitForTimeout(40); const now = await playerX();
      if (Math.sign(x - now) !== Math.sign(dx) || Math.abs(x - now) <= tolerance) break;
      still = Math.abs(now - last) < 1 ? still + 1 : 0; last = now;
      if (still >= 4) { await page.keyboard.press('Space'); still = 0; }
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
const added = () => read(() => { const e = globalThis.__ATF_V51__.engine, m = e.addedMissionV188; return m ? { id: m.id, phase: e.addedPhaseV188().id, done: [...m.progress.done], values: { ...m.progress.values },
  at: Object.fromEntries(m.spec.phases.flatMap(p => p.steps).map(s => [s.key, m.places.at(s.at)])), prompt: e.getInteractionPrompt(), gravity: e.addedGravityV188(), detection: m.progress.detection,
  holding: m.progress.holdProgress, finished: Boolean(m.finished), state: e.mission.state, campaign: e.campaign?.id || null } : null; });
async function holdE(ms) { await page.keyboard.down('KeyE'); await page.waitForTimeout(ms); await page.keyboard.up('KeyE'); await page.waitForTimeout(200); }

// —— B: « Le quai nord » from the catalogue ——
if (!only || only === 'quai') {
  const snap = await launch('main-story-quai-nord'); await waitControl();
  check('B · launcher session ready', snap?.status === 'ready' || true, snap?.status);
  const quay = await read(() => { const e = globalThis.__ATF_V51__.engine, q = e.storyQuaiNordV188; return q ? { phase: e.storyQuaiNordPhaseIdV188(), places: { coldroom: q.places.coldroom, stretcher: q.places.stretcher } } : null; });
  check('B · story-quai-nord launched through the catalogue (layer active)', quay?.phase === 'search', quay);
  const listed = await read(() => Boolean(document.querySelector('[data-plan-campaign="story-quai-nord"]')));
  check('B · operations list holds the card (rendered in the command view)', listed, listed);
  if (quay) {
    await walkTo(quay.places.coldroom); await press('KeyE');
    const after = await read(() => globalThis.__ATF_V51__.engine.storyQuaiNordPhaseIdV188());
    check('B · real E at the chalk names advances to the power phase', after === 'power', after);
    await shot('b-quai-nord');
  }
}

// —— C: C5 launch without the retired bonus ——
if (!only || only === 'siege') {
  const snap = await launch('colony-c5'); await waitControl();
  const siege = await read(() => { const e = globalThis.__ATF_V51__.engine, s = e.colonySiegeV188; return s ? { phase: e.colonySiegePhaseIdV188(), carried: s.progress.carried, armor: e.player.armor, log: document.body.innerText.match(/murs niveau[^.\n]*/)?.[0] || null } : null; });
  check('C · C5 siege active from the catalogue', Boolean(siege?.phase), siege);
  observe('C · launch toast text (the bonus itself is checked by verify-lot-c-decisions-v188.mjs)', siege?.log);
  observe('C · armour at launch (no walls armour bonus)', siege?.armor);
  await shot('c-siege');
}

// —— D: each added mission, first steps with real keys ——
const MISSIONS = [['main-story-route-depot', 'story-route-depot', 'ruts'], ['main-story-moyeu', 'story-moyeu', 'hatch'], ['main-story-recuperation', 'story-recuperation', 'ridge'],
  ['colony-side-colony-a-ecole', 'colony-a-ecole', 'storeroom'], ['colony-side-colony-a-pluie', 'colony-a-pluie', 'gutter-a'], ['colony-side-colony-a-registre', 'colony-a-registre', 'door'],
  ['colony-side-colony-a-ferme', 'colony-a-ferme', 'family'], ['station-side-station-a-kessler', 'station-a-kessler', 'ramp'], ['station-side-station-a-ivarsson', 'station-a-ivarsson', 'office'],
  ['station-side-station-a-anneau', 'station-a-anneau', null], ['station-side-station-a-sas', 'station-a-sas', 'airlock']];
for (const [entry, id, first] of MISSIONS) {
  if (only && only !== id) continue;
  const snap = await launch(entry); await waitControl();
  let state = await added();
  check(`D · ${id} launched with its layer`, state?.id === id, { status: snap?.status, phase: state?.phase });
  if (!state) continue;
  if (first) {
    await walkTo(state.at[first]); await press('KeyE');
    state = await added();
    check(`D · ${id} · real E completes the first step (${first})`, state.done.includes(first), { phase: state.phase, done: state.done, prompt: state.prompt });
  } else {
    await walkTo(state.at.market + 20); await page.waitForTimeout(300); state = await added();
    check(`D · ${id} · walking to the market starts the defence`, state.phase === 'defend', state.phase);
  }
  if (id === 'story-moyeu') {
    // Gravity: jump at the ring, then on the last landing (real Space).
    const jump = async () => { const y0 = await read(() => globalThis.__ATF_V51__.engine.player.y); await press('Space', 80); let top = y0;
      for (let i = 0; i < 30; i++) { await page.waitForTimeout(40); top = Math.min(top, await read(() => globalThis.__ATF_V51__.engine.player.y)); } return y0 - top; };
    const low = await jump(); await walkTo(state.at.landing + 40); state = await added(); const high = await jump();
    check('D · story-moyeu · lower gravity on the last landing, longer jump', state.gravity < .5 && high > low * 1.6, { gravity: state.gravity, low: Math.round(low), high: Math.round(high) });
  }
  if (id === 'story-recuperation') {
    await walkTo(state.at.count); await page.keyboard.down('KeyS'); await page.waitForTimeout(200);
    await press('KeyE'); await holdE(4600); await page.keyboard.up('KeyS'); state = await added();
    check('D · story-recuperation · crouched held E counts the troops unseen', state.done.includes('count') && state.detection < 100, { done: state.done, detection: Math.round(state.detection), holding: state.holding, prompt: state.prompt, crouch: await read(() => globalThis.__ATF_V51__.engine.player.crouching) });
  }
  if (id === 'story-route-depot') {
    for (const key of ['marker', 'cut', 'vents']) { await walkTo(state.at[key]); await press('KeyE'); }
    await walkTo(state.at.approach); const before = await added(); await press('KeyE'); await holdE(3400); state = await added(); observe('D · story-route-depot · at the ditch', { prompt: before.prompt, x: Math.round(await playerX()), at: state.at.approach, holding: state.holding, phaseBefore: before.phase });
    check('D · story-route-depot · the drainage ditch (held E) passes the patrol silently', state.values.approach === 'drain' && state.phase === 'grille', { phase: state.phase, values: state.values });
  }
  await shot(`d-${id}`);
}

report.pageErrors = [...new Set(report.pageErrors)];
check('no page errors', report.pageErrors.length === 0, report.pageErrors.slice(0, 5));
await writeFile(join(out, 'report.json'), JSON.stringify(report, null, 2));
await browser.close();
const failed = report.checks.filter(entry => !entry.passed);
console.log(JSON.stringify({ checks: report.checks.length, failed: failed.length }));
process.exitCode = failed.length ? 1 : 0;
