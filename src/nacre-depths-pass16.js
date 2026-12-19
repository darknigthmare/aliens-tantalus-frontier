// A free MANTA survey in the separate Nacre-7 Depths orbit (§25). The
// horizontal sonar course in §14.4 keeps its own controls and save.
export const NACRE_WORLD_PASS16 = 'world-63-nacre-7-depths';
export const FIELD_PASS16 = Object.freeze({ width: 2020, height: 1120, viewport: [960, 504], hz: 60 });
export const SITES_PASS16 = Object.freeze({
  dock: { x: 174, y: 236, label: ['Ponton', 'Pier'] },
  west: { x: 656, y: 202, label: ['Chalutier A', 'Trawler A'] },
  charge: { x: 1240, y: 246, label: ['Borne de recharge', 'Charging buoy'] },
  east: { x: 1640, y: 576, label: ['Chalutier B', 'Trawler B'] },
  beacon: { x: 928, y: 926, label: ['Balise de fond', 'Depth beacon'] }
});
// The chart, illustrated terrain and collision solver share these ellipses.
export const REEFS_PASS16 = Object.freeze([
  [406, 523, 269, 106], [914, 140, 79, 114], [1126, 628, 211, 93],
  [1458, 90, 137, 107], [1830, 392, 174, 110], [1821, 973, 293, 166],
  [1428, 765, 80, 56], [581, 1028, 147, 97], [156, 907, 115, 72]
]);
export const CURRENTS_PASS16 = Object.freeze([
  { x: 880, y: 385, rx: 320, ry: 60, u: 52, v: 4 },
  { x: 1540, y: 656, rx: 112, ry: 215, u: -14, v: 64 },
  { x: 982, y: 835, rx: 295, ry: 60, u: -77, v: 6 },
  { x: 766, y: 595, rx: 76, ry: 220, u: -3, v: -64 }
]);
const topics = ['west', 'east', 'charge', 'beacon'];
const legal = ['fleet', 'archive'];
const clamp = (x, lo, hi) => Math.max(lo, Math.min(x, hi));
const round = n => Math.round(n * 1000) / 1000;
const valid = (n, lo, hi) => Number.isFinite(n) && n >= lo && n <= hi;
const natural = (n, max) => Number.isSafeInteger(n) && valid(n, 0, max);
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const hasSitePass16 = (run, id) => run.events.some(e => e.id === id);
export function newRunPass16() {
  return { x: SITES_PASS16.dock.x, y: SITES_PASS16.dock.y, vx: 0, vy: 0, facing: 1,
    battery: 100, hull: 100, ticks: 0, immunity: 0, events: [], holding: '', dwell: 0 };
}
export const emptyDepthsPass16 = () => ({ schema: 16, revision: 0, visited: false, run: null, report: null, trawlers: null });
export function inRockPass16(x, y) {
  if (x < 53 || x > FIELD_PASS16.width - 53 || y < 40 || y > FIELD_PASS16.height - 38) return true;
  for (const [cx, cy, rx, ry] of REEFS_PASS16) {
    for (const dx of [-32, 0, 32]) {
      const h = dx ? 15 : 22;
      if (((x + dx - cx) / (rx + h)) ** 2 + ((y - cy) / (ry + h)) ** 2 < 1) return true;
    }
  }
  return false;
}

export function currentPass16(x, y) {
  let u = 0, v = 0;
  for (const flow of CURRENTS_PASS16) {
    const r = ((x - flow.x) / flow.rx) ** 2 + ((y - flow.y) / flow.ry) ** 2;
    if (r < 1) {
      u += flow.u * (1 - r); v += flow.v * (1 - r);
    }
  }
  return { u, v };
}

export function dockedPass16(run) {
  return distance(run, SITES_PASS16.dock) <= 80 && Math.hypot(run.vx, run.vy) < 58;
}
export const lostPass16 = r => r.battery <= 0 || r.hull <= 0;
export const canReturnPass16 = r => !lostPass16(r) && hasSitePass16(r, 'beacon') && dockedPass16(r);

// A fixed tick costs a small amount even while hovering. The explicit
// pause/close paths never tick. Motor thrust is bounded on diagonals.
export function steerPass16(run, input = {}) {
  if (lostPass16(run)) return 'lost';
  const current = currentPass16(run.x, run.y);
  let u = Number.isFinite(input.x) ? input.x : 0, v = Number.isFinite(input.y) ? input.y : 0;
  if (input.target && Number.isFinite(input.target.x) && Number.isFinite(input.target.y)) {
    u = (input.target.x - run.x) / 85;
    v = (input.target.y - run.y) / 85;
  }
  const length = Math.max(1, Math.hypot(u, v));
  u /= length; v /= length;
  const brake = !!input.brake, dt = 1 / FIELD_PASS16.hz;
  const desiredX = brake ? 0 : u * 264 + current.u;
  const desiredY = brake ? 0 : v * 246 + current.v;
  const gain = Math.min(1, dt * (brake ? 13 : 5.2));
  run.vx = round(run.vx + (desiredX - run.vx) * gain);
  run.vy = round(run.vy + (desiredY - run.vy) * gain);
  if (Math.abs(run.vx) > 12) run.facing = Math.sign(run.vx);
  const nx = round(run.x + run.vx * dt), ny = round(run.y + run.vy * dt);
  let impact = 0;
  if (inRockPass16(nx, run.y)) { impact = Math.abs(run.vx); run.vx = round(-run.vx * .22); }
  else run.x = nx;
  if (inRockPass16(run.x, ny)) { impact = Math.max(impact, Math.abs(run.vy)); run.vy = round(-run.vy * .22); }
  else run.y = ny;
  run.ticks++;
  run.immunity = Math.max(0, run.immunity - 1);
  if (impact > 94 && run.immunity === 0) {
    run.hull = Math.max(0, run.hull - Math.ceil(impact / 13));
    run.immunity = 54;
  }
  run.battery = Math.max(0, round(run.battery - dt * (.42 + .88 * Math.hypot(u, v) + (brake ? .16 : 0))));
  if (lostPass16(run)) return 'lost';
  const speed = Math.hypot(run.vx, run.vy);
  const id = speed < 58 && topics.find(k => !hasSitePass16(run, k) && distance(run, SITES_PASS16[k]) <= 73);
  if (!id) { run.holding = ''; run.dwell = 0; return run.immunity === 54 ? 'impact' : ''; }
  run.dwell = run.holding === id ? run.dwell + 1 : 1;
  run.holding = id;
  if (run.dwell < 40) return '';
  run.events.push({ id, x: run.x, y: run.y, tick: run.ticks });
  run.holding = ''; run.dwell = 0;
  if (id === 'charge') { run.battery = 100; run.hull = Math.min(100, run.hull + 30); }
  return id;
}

// A checkpoint stores only the vehicle and contacts. The objective list,
// reward amounts and return eligibility are rebuilt, never read as booleans.
function cleanRun(raw) {
  if (!raw || !valid(raw.x, 0, FIELD_PASS16.width) || !valid(raw.y, 0, FIELD_PASS16.height) ||
    inRockPass16(raw.x, raw.y) || !valid(raw.vx, -360, 360) || !valid(raw.vy, -360, 360) ||
    !valid(raw.battery, 0, 100) || !valid(raw.hull, 0, 100) || !natural(raw.ticks, 36000) ||
    !Array.isArray(raw.events) || raw.events.length > topics.length) return null;
  const run = newRunPass16();
  const start = { ...run, tick: 0 };
  for (const key of ['x', 'y', 'vx', 'vy', 'battery', 'hull', 'ticks']) run[key] = raw[key];
  run.facing = raw.facing === -1 ? -1 : 1;
  run.immunity = natural(raw.immunity, 54) ? raw.immunity : 0;
  let previous = start;
  for (const event of raw.events) {
    if (!topics.includes(event?.id) || hasSitePass16(run, event.id) || !natural(event.tick, run.ticks) ||
      !Number.isFinite(event.x) || !Number.isFinite(event.y) || inRockPass16(event.x, event.y) ||
      distance(event, SITES_PASS16[event.id]) > 73 ||
      event.tick - previous.tick < 40 + Math.floor(distance(event, previous) / 6)) return null;
    run.events.push({ id: event.id, x: event.x, y: event.y, tick: event.tick });
    previous = event;
  }
  if (run.ticks - previous.tick < Math.floor(distance(run, previous) / 6)) return null;
  if (topics.includes(raw.holding) && !hasSitePass16(run, raw.holding) &&
    natural(raw.dwell, 39) && distance(run, SITES_PASS16[raw.holding]) <= 73) {
    run.holding = raw.holding; run.dwell = raw.dwell;
  }
  return run;
}

const both = run => hasSitePass16(run, 'west') && hasSitePass16(run, 'east');
function visited(save) {
  const id = NACRE_WORLD_PASS16;
  return (save?.galaxy?.shipWorldIdV116 ?? save?.worldId) === id ||
    save?.strategy?.insertionSeenWorldIdsV188?.includes(id) ||
    (Array.isArray(save?.voyageV188?.log) && save.voyageV188.log.some(e => e?.kind === 'arrive' && e.b === id));
}
export function normalizeDepthsPass16(save, raw = save?.nacreDepthsPass16) {
  const s = emptyDepthsPass16();
  if (!save?.galaxy?.unlockedWorldIds?.includes(NACRE_WORLD_PASS16)) return s;
  const source = raw?.schema === 16 ? raw : {};
  s.visited = !!visited(save) || source.visited === true;
  if (!s.visited) return s;
  s.revision = natural(source.revision, 1e9) ? source.revision : 0;
  s.run = cleanRun(source.run);
  const proof = cleanRun(source.report?.run);
  if (proof && legal.includes(source.report.choice) && canReturnPass16(proof))
    s.report = { run: proof, choice: source.report.choice };
  const optional = cleanRun(source.trawlers);
  if (s.report && optional && canReturnPass16(optional) && both(optional)) s.trawlers = optional;
  if (s.report && both(s.report.run)) s.trawlers = s.report.run;
  return s;
}

export function depthLockPass16(save, lang = 'fr') {
  const t = (fr, en) => lang === 'en' ? en : fr;
  if (!normalizeDepthsPass16(save).visited)
    return t('Visitez Nacre-7 — grands fonds sur la carte galactique.', 'Visit Nacre-7 Depths on the galaxy map.');
  if (save?.strategy?.currentOperation) return t('Terminez la mission active.', 'Complete the active mission.');
  if (save.voyageV188?.pending || save.voyageV188?.transit || save.galaxy?.jumpV116?.phase === 'charging')
    return t('Terminez le voyage.', 'Complete your voyage.');
  if (save.hub?.activeCrisis?.id && !save.hub.activeCrisis.resolved)
    return t('Résolvez la crise à bord.', 'Resolve the onboard crisis.');
  return '';
}

export function depthPatchPass16(save, expectedRevision, rawRun, decision = 'save') {
  if (depthLockPass16(save)) return null;
  const state = normalizeDepthsPass16(save);
  if (expectedRevision !== state.revision || state.revision >= 1e9) return null;
  let run = cleanRun(rawRun);
  if (!run) return null;
  if (decision === 'retry') {
    if (!lostPass16(run) || !state.run || !lostPass16(state.run)) return null;
    run = newRunPass16();
  } else if (state.run) {
    if (run.ticks < state.run.ticks || state.run.events.some((e, i) => run.events[i]?.id !== e.id ||
      run.events[i]?.tick !== e.tick || run.events[i]?.x !== e.x || run.events[i]?.y !== e.y)) return null;
  }
  state.revision++;
  if (decision === 'save' || decision === 'retry') {
    state.run = run;
    return { nacreDepthsPass16: state };
  }
  if (!canReturnPass16(run) || (state.report ? decision !== 'return' : !legal.includes(decision))) return null;
  const galaxy = structuredClone(save.galaxy), world = galaxy.worldState[NACRE_WORLD_PASS16];
  if (!state.report) {
    state.report = { choice: decision, run };
    if (decision === 'fleet') {
      world.stability = clamp(world.stability + 5, 0, 100);
      galaxy.resources.fuel = clamp(galaxy.resources.fuel + 3, 0, 999999999);
    } else galaxy.resources.research = clamp(galaxy.resources.research + 7, 0, 999999999);
  }
  if (both(run) && !state.trawlers) {
    state.trawlers = run;
    galaxy.resources.credits = clamp(galaxy.resources.credits + 140, 0, 999999999);
  }
  state.run = null;
  return { nacreDepthsPass16: state, galaxy };
}
