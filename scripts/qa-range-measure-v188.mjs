// Spec 012 — measurement pass of the hidden shooting range (tuning report of 2026-11-23).
// Not a pass/fail QA: it drives the range of a dev session and writes what the real engine does with each
// weapon (observed rate, damage per second, time-to-kill on a warrior, reload, spread, recoil) and with each
// squad order, as JSON for docs/development/STAND_DE_TIR_REGLAGES_V188.md.
// Fixtures (declared): the dev session « range » built by the launcher (devtools/dev-fixtures-v188.js); targets
// created by the range with the engine's own createEnemy: a 5000 HP dummy of `enemy-005-warrior` for the damage
// window, then a catalogue `enemy-005-warrior` (static, behaviour off) for the time-to-kill. Distance 5 m centre to
// centre; 1 m for melee, and inside the reach of a shorter action (flame stream 190 px: 2 m; contact tool: 1 m).
// Injections (declared): the range API only (`setWeapon`, `spawn`, `clearTargets`, `restart`, `autoFire`,
// `reload`, `resetMeasures`, `squad`, `squadFire`, `tune`, `measures`, `state`); the session toggle `infiniteAmmo` is left off.
// During the weapon pass the squad holds its fire (`range.squadFire(false)`): damage and time-to-kill are the marine's weapon alone.
// Optional overrides (declared when used): TUNING=<file.json> applies a range diff ({ changes: { weapon: { id:
// { field: { to } } } } }) through `range.tune` before measuring, to compare before/after without touching sources.
// Usage: PORT=4811 node scripts/dev.mjs & ; BASE_URL=http://127.0.0.1:4811/ node scripts/qa-range-measure-v188.mjs <out.json> [weapons|squad|all] [ids,comma,separated] [shard/of]
import { createRequire } from 'node:module';
import { readFile, writeFile } from 'node:fs/promises';

const require = createRequire(import.meta.url);
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const baseUrl = (process.env.BASE_URL || 'http://127.0.0.1:4711/').replace(/\/$/, '');
const out = process.argv[2] || 'range-measures.json';
const mode = process.argv[3] || 'all';
const onlyIds = process.argv[4] && process.argv[4] !== '-' ? process.argv[4].split(',') : null;
const [shard, shards] = (process.argv[5] || '1/1').split('/').map(Number);
const tuning = process.env.TUNING ? JSON.parse(await readFile(process.env.TUNING, 'utf8')) : null;
const WARRIOR = 'enemy-005-warrior';

const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 900 } });
const page = await context.newPage(); page.setDefaultTimeout(30000);
const pageErrors = []; page.on('pageerror', error => pageErrors.push(error.message));
await page.goto(`${baseUrl}/devtools/`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => globalThis.__ATF_DEV_LAUNCHER_V188__);
await page.fill('[data-dev-search]', 'range');
await page.locator('[data-dev-launch="range"]').click();
await page.waitForURL(/atf-dev=v188/, { waitUntil: 'commit' });
await page.waitForFunction(() => ['ready', 'error'].includes(globalThis.__ATF_DEV_V188__?.status), null, { timeout: 150000 });

const engineTime = () => page.evaluate(() => globalThis.__ATF_V51__.engine.animationTime);
const waitEngine = async seconds => { const until = await engineTime() + seconds; await page.waitForFunction(t => globalThis.__ATF_V51__.engine.animationTime >= t, until, { timeout: 120000 }); };
if (tuning) await page.evaluate(changes => { for (const [kind, byId] of Object.entries(changes)) for (const [id, fields] of Object.entries(byId))
  globalThis.__ATF_DEV_V188__.range.tune(kind, id, Object.fromEntries(Object.entries(fields).map(([field, value]) => [field, value.to]))); }, tuning.changes || {});

await page.evaluate(() => globalThis.__ATF_DEV_V188__.range.squadFire(false));
const report = { schema: 188, tool: 'tantalus-dev-range-measure', baseUrl, tuning: tuning ? tuning.changes : null, warrior: null, weapons: [], squad: null, pageErrors };

async function measureWeapon(id) {
  const range = () => globalThis.__ATF_DEV_V188__.range;
  // —— Phase A: 6 s of held trigger on a 5000 HP warrior dummy ——
  const setup = await page.evaluate(([weaponId, warrior]) => {
    const r = globalThis.__ATF_DEV_V188__.range, e = globalThis.__ATF_V51__.engine;
    r.clearTargets(); r.setWeapon(weaponId);
    const m = r.measures(), melee = m.weapon.family === 'melee';
    // 5 m by default; a weapon whose action has a shorter reach (contact tools, flame streams) is measured inside it.
    const reach = Number(e.weaponActionProfileV131?.(e.player)?.range ?? m.actionProfile?.range);
    const distance = melee ? 1 : Number.isFinite(reach) && reach < 5 * 51 + 40 ? Math.max(1, Math.floor((reach - 40) / 51)) : 5;
    r.spawn({ enemyId: warrior, distance, dummy: true });
    return { weapon: m.weapon, descriptor: m.descriptor, action: m.actionProfile && { kind: m.actionProfile.kind || m.actionProfile.id || null }, arsenal: m.arsenal && { feed: m.arsenal.feed, capacity: m.arsenal.capacity },
      magazine: { size: e.player.magazineSize, ammo: e.player.ammo, reserve: e.player.ammoReserve }, distance };
  }, [id, WARRIOR]);
  await waitEngine(0.35);
  await page.evaluate(() => {
    const r = globalThis.__ATF_DEV_V188__.range, e = globalThis.__ATF_V51__.engine;
    r.resetMeasures(); globalThis.__rangeProbe = { start: e.animationTime, recoil: 0, kick: 0 };
    clearInterval(globalThis.__rangeProbeTimer);
    globalThis.__rangeProbeTimer = setInterval(() => { const p = e.player, pose = e.resolvePlayerWeaponPoseV125?.(p, p.combatAimV83);
      if (Number.isFinite(pose?.recoil)) globalThis.__rangeProbe.recoil = Math.max(globalThis.__rangeProbe.recoil, Math.abs(pose.recoil));
      if (Number.isFinite(e.cameraKickV188)) globalThis.__rangeProbe.kick = Math.max(globalThis.__rangeProbe.kick, Math.abs(e.cameraKickV188)); }, 16);
    r.autoFire(6);
  });
  await page.waitForFunction(() => globalThis.__ATF_V51__.engine.animationTime > globalThis.__ATF_DEV_V188__.range.state.autoFireUntil + 0.6, null, { timeout: 120000 });
  const a = await page.evaluate(() => {
    const r = globalThis.__ATF_DEV_V188__.range, s = r.state, m = r.measures(), probe = globalThis.__rangeProbe;
    const mine = s.damage.filter(d => d.owner === 'player'), total = mine.reduce((n, d) => n + d.applied, 0);
    const first = s.shots[0] ?? null, firstReload = s.reloads[0]?.start ?? Infinity;
    const burstEnd = Math.min(probe.start + 6, firstReload, (first ?? probe.start) + 3);
    const burst = mine.filter(d => d.t <= burstEnd + 0.25).reduce((n, d) => n + d.applied, 0);
    const burstSpan = first === null ? null : Math.max(0.25, burstEnd - first);
    return { shots: s.shots.length, hits: mine.length, damage: Math.round(total * 100) / 100, sustainedDps: Math.round(total / 6 * 100) / 100,
      burstDps: burstSpan ? Math.round(burst / burstSpan * 100) / 100 : null, perHit: mine.length ? Math.round(total / mine.length * 100) / 100 : null,
      rate: m.fireRate.rate, reloads: m.reloads, spread: m.spread, recoilPeak: Math.round(probe.recoil * 1000) / 1000, theoretical: m.theoretical,
      thermal: m.magazine.thermal ? JSON.stringify(m.magazine.thermal).slice(0, 120) : null, status: m.magazine.status ? JSON.stringify(m.magazine.status).slice(0, 120) : null,
      projectiles: m.projectiles, ammoLeft: m.magazine.ammo };
  });
  // —— Phase B: fresh magazine, a catalogue warrior, trigger held until it dies (20 s at most) ——
  const health = await page.evaluate(([warrior, distance]) => {
    const r = globalThis.__ATF_DEV_V188__.range; r.clearTargets(); r.restart();
    const enemy = r.spawn({ enemyId: warrior, distance }); return { health: enemy.health, armor: enemy.armor ?? null };
  }, [WARRIOR, setup.distance]);
  report.warrior ||= { enemyId: WARRIOR, ...health };
  await waitEngine(0.35);
  await page.evaluate(() => { const r = globalThis.__ATF_DEV_V188__.range; r.resetMeasures(); r.autoFire(20); });
  await page.waitForFunction(() => { const r = globalThis.__ATF_DEV_V188__.range; return r.state.records.length > 0 || globalThis.__ATF_V51__.engine.animationTime > r.state.autoFireUntil; }, null, { timeout: 180000 });
  const b = await page.evaluate(() => {
    const r = globalThis.__ATF_DEV_V188__.range, s = r.state, record = s.records[0] || null; r.autoFire(0);
    const round = v => Math.round(v * 100) / 100;
    const others = round(s.damage.filter(d => d.owner !== 'player').reduce((n, d) => n + d.applied, 0));
    return record ? { killed: true, otherDamage: others, ttk: round(record.death - record.firstHit), triggerToKill: round(record.death - (s.shots[0] ?? record.firstHit)), shots: s.shots.filter(t => t <= record.death).length,
      reloads: s.reloads.filter(x => x.start <= record.death).length }
      : { killed: false, shots: s.shots.length, damage: round(s.damage.filter(d => d.owner === 'player').reduce((n, d) => n + d.applied, 0)) };
  });
  // —— Reload: one commanded reload on the partly spent magazine, when phase A saw none ——
  let reload = a.reloads.count ? { seconds: a.reloads.mean, source: 'auto (empty magazine)' } : null;
  if (!reload) {
    await waitEngine(0.4);
    const started = await page.evaluate(() => { const r = globalThis.__ATF_DEV_V188__.range; r.resetMeasures(); return Boolean(r.reload()); });
    if (started) {
      await page.waitForFunction(() => { const last = globalThis.__ATF_DEV_V188__.range.state.reloads.at(-1); return last && last.end !== null; }, null, { timeout: 60000 }).catch(() => {});
      const seconds = await page.evaluate(() => globalThis.__ATF_DEV_V188__.range.measures().reloads.last);
      reload = { seconds, source: 'commanded' };
    } else reload = { seconds: null, source: 'refused' };
  }
  return { id, name: setup.weapon.name, family: setup.weapon.family, catalogue: { damage: setup.weapon.damage, fireRate: setup.weapon.fireRate, magazine: setup.weapon.magazine, reload: setup.weapon.reload, penetration: setup.weapon.penetration },
    descriptor: setup.descriptor, arsenal: setup.arsenal, runtimeMagazine: setup.magazine, distance: setup.distance, window: a, warrior: b, reload };
}

if (mode === 'weapons' || mode === 'all') {
  const ids = onlyIds || await page.evaluate(async () => (await import('/src/weapon-arsenal-v188.js')).listArsenalProfilesV188({}).filter(p => p.weaponId === p.baseId).map(p => p.weaponId));
  for (const [index, id] of ids.entries()) {
    if (index % shards !== shard - 1) continue;
    try { const row = await measureWeapon(id); report.weapons.push(row);
      console.log(JSON.stringify({ id, family: row.family, rate: row.window.rate, burst: row.window.burstDps, sustained: row.window.sustainedDps, ttk: row.warrior.ttk ?? null, killed: row.warrior.killed, reload: row.reload.seconds })); }
    catch (error) { report.weapons.push({ id, error: error.message.slice(0, 300) }); console.log(JSON.stringify({ id, error: error.message.slice(0, 200) })); }
    await writeFile(out, JSON.stringify(report, null, 1));
  }
}

if (mode === 'squad' || mode === 'all') {
  // The reference rifle; the marine first walks 1.5 s to the right (real key presses) so the squad has room behind
  // him without reaching the first bulkhead of the level; a warrior dummy 5 m ahead gives the squad something to engage. Then every order, formation and doctrine
  // of the V132 set. `dx` is each member's distance to the marine in pixels (negative: behind him, 51 px = 1 m).
  await page.evaluate(() => globalThis.__ATF_DEV_V188__.range.squadFire(true));
  const snapshot = () => page.evaluate(() => { const r = globalThis.__ATF_DEV_V188__.range, e = globalThis.__ATF_V51__.engine, m = r.measures(), p = e.player;
    return { t: Math.round(e.animationTime * 100) / 100, player: Math.round(p.x), squad: m.squad.map(member => ({ crewId: member.crewId, team: member.team, dx: member.x - Math.round(p.x), alive: member.alive, downed: member.downed })),
      doctrine: m.doctrine && { selectedTeam: m.doctrine.selectedTeam, formation: m.doctrine.formation, doctrine: m.doctrine.doctrine, teams: m.doctrine.teams } }; });
  const walk = async seconds => { await page.keyboard.down('KeyD'); await waitEngine(seconds); await page.keyboard.up('KeyD'); await waitEngine(0.5); };
  await page.evaluate(() => { const r = globalThis.__ATF_DEV_V188__.range; r.clearTargets(); r.setWeapon('weapon-001-m41a-pulse-rifle'); });
  await waitEngine(1);
  const origin = await snapshot();
  await walk(1.5);
  await page.evaluate(warrior => globalThis.__ATF_DEV_V188__.range.spawn({ enemyId: warrior, distance: 5, dummy: true }), WARRIOR);
  await waitEngine(2);
  const squad = { origin, start: await snapshot(), walkedPx: null, steps: [] };
  squad.walkedPx = squad.start.player - origin.player;
  const step = async (label, action, value, settle = 4, before = null) => {
    const result = await page.evaluate(([a, v]) => { const r = globalThis.__ATF_DEV_V188__.range; r.resetMeasures(); return r.squad(a, v); }, [action, value]);
    if (before) await before();
    await waitEngine(settle);
    const after = await snapshot();
    const dealt = await page.evaluate(() => { const s = globalThis.__ATF_DEV_V188__.range.state; const mine = s.damage.filter(d => d.owner.startsWith('squad:'));
      return { damage: Math.round(mine.reduce((n, d) => n + d.applied, 0) * 100) / 100, hits: mine.length }; });
    squad.steps.push({ label, action, value, applied: result.applied === true, reason: result.reason || null, settle, squadDamage: dealt.damage, squadHits: dealt.hits, squadDps: Math.round(dealt.damage / settle * 100) / 100, after });
    console.log(JSON.stringify({ squad: label, applied: result.applied, reason: result.reason || null, player: after.player, dx: after.squad.map(member => member.dx), squadDps: Math.round(dealt.damage / settle * 100) / 100 }));
  };
  await step('select-team all', 'select-team', 'all', 0.5);
  await step('order follow (dummy at 5 m)', 'order', 'follow', 5);
  for (const doctrine of ['discreet', 'defensive', 'support']) await step(`doctrine ${doctrine}`, 'doctrine', doctrine, 5);
  for (const formation of ['column', 'spread', 'pairs']) await step(`formation ${formation}`, 'formation', formation, 4);
  await step('order hold, then the marine walks 1 s', 'order', 'hold', 1, () => walk(1));
  await step('order follow (catch up)', 'order', 'follow', 4);
  await step('order move (no marker)', 'order', 'move', 1);
  await step('marker 3 m ahead', 'marker', 3, 0.5);
  await step('order move', 'order', 'move', 6);
  await step('order rally', 'order', 'rally', 6);
  await step('select-team alpha', 'select-team', 'alpha', 0.5);
  await step('alpha hold, then the marine walks 1 s back', 'order', 'hold', 1, async () => { await page.keyboard.down('KeyA'); await waitEngine(1); await page.keyboard.up('KeyA'); await waitEngine(0.5); });
  await step('select-team all', 'select-team', 'all', 0.5);
  await step('order follow (catch up)', 'order', 'follow', 4);
  report.squad = squad;
}
await browser.close();
await writeFile(out, JSON.stringify(report, null, 1));
console.log(`measured: ${report.weapons.length} weapons${report.squad ? `, ${report.squad.steps.length} squad steps` : ''}; page errors: ${pageErrors.length}`);
