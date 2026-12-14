// Sous-Récif, §14.4. A separate rescue watch, gated exactly like the boats
// contract. It never impersonates a deployed V188 operation or spends its receipt.
import { QUEENS_NACRE_WORLD_ID_V188, queensLockReasonV188, queensLockTextV188 } from './side-campaign-queens-v188.js';

export const LENSES_PASS18 = Object.freeze([0, 1, 5]);
export const CALLS_PASS18 = Object.freeze([0, 3, 6]);
// Each chart has an entry, a narrow pass and one optional tide recorder.
// Rows run from the horizon to the viewer. A dot is navigable water.
export const CROSSINGS_PASS18 = Object.freeze([
  { start: 2, berth: 1, length: 12, tide: [0,1,0,-1,0,1,0,0],
    rows: ['..##...##','...#.#...','.#..#.#.#','....*..##','..#..#..#'] },
  { start: 3, berth: 3, length: 15, tide: [-1,0,1,1,0,-1,0,1],
    rows: ['.#..#..##','...#*.#.#','..#..#..#','.#.##.#..','...#....#'] },
  { start: 1, berth: 2, length: 18, tide: [1,0,-1,1,-1,0,1,-1],
    rows: ['...#.#.##','.#.....##','..#.#.#..','.#.#*.#.#','....#..##'] }
]);

export const emptyWatchPass18 = () => ({ schema: 18, revision: 0, trace: '', report: null });
const choices = ['harbour', 'ship'];
const channels = { U: -1, F: 0, D: 1 };
export function driftPass18(run) {
  const flow = CROSSINGS_PASS18[run.landed]?.tide[run.column] || 0;
  return run.waited ? -flow : flow;
}
function embark(run) {
  const crossing = CROSSINGS_PASS18[run.landed];
  run.phase = 'channel'; run.column = 0; run.row = crossing.start;
  run.waited = false; run.speed = 0; run.left = crossing.length;
}

// Simulate exactly one accepted manoeuvre. The canonical record contains
// no calculated positions, counters, success flags or player-supplied rewards.
function move(run, op) {
  if (run.phase === 'lens') {
    const i = ['A', 'B', 'C'].indexOf(op);
    if (i >= 0) {
      run.dials[i] = (run.dials[i] + 1) % 6;
      const neighbour = (i + 1) % 3;
      run.dials[neighbour] = (run.dials[neighbour] + 5) % 6;
    } else if (op === 'E') {
      if (!run.dials.every((v,j) => v === LENSES_PASS18[j])) return 'power';
      run.phase = 'signal';
    } else return 'input';
  } else if (run.phase === 'signal') {
    if (op === 'E') {
      const signal = CALLS_PASS18.indexOf(run.beam);
      if (signal < 0 || run.found.includes(signal)) return 'signal';
      run.found.push(signal);
      if (run.found.length === 3) embark(run);
    } else if (op === 'U' || op === 'D') {
      run.beam = (run.beam + channels[op] + 7) % 7;
    } else return 'input';
  } else if (run.phase === 'channel') {
    const chart = CROSSINGS_PASS18[run.landed];
    if (op === 'W') {
      if (!driftPass18(run)) return 'slack';
      run.waited = !run.waited;
    } else if (Object.hasOwn(channels, op)) {
      const row = run.row + driftPass18(run) + channels[op];
      const tile = chart.rows[row]?.[run.column + 1];
      if (!tile || tile === '#') return 'reef';
      if (tile === '*') run.records.push(run.landed);
      run.row = row; run.column++; run.waited = false;
      if (run.column === 8) run.phase = 'pier';
    } else return 'input';
  } else if (run.phase === 'pier') {
    if (op === 'E') {
      if (run.left !== 0) return 'distance';
      if (++run.landed === 3) run.phase = 'file';
      else embark(run);
    } else if (Object.hasOwn(channels, op)) {
      const speed = run.speed - channels[op];
      if (run.left === 0) return 'tie';
      if (speed < 0 || speed > 4 || (!speed && !run.speed)) return 'motor';
      const left = run.left - speed;
      // Next turn we can brake by one knot. Reject an approach that
      // could no longer stop at the pontoon even under full braking.
      if (left < speed * (speed - 1) / 2) return 'fast';
      run.speed = speed; run.left = left;
    } else return 'input';
  } else return 'file';
  return '';
}

const maxTrace = 384;
export function replayWatchPass18(trace) {
  if (typeof trace !== 'string' || trace.length > maxTrace) return null;
  const run = { phase: 'lens', dials: [4,2,0], beam: 1, found: [], landed: 0, records: [] };
  for (const op of trace) if (move(run, op)) return null;
  return run;
}
export function previewWatchPass18(run, op) {
  if (typeof op !== 'string' || op.length !== 1) return { error: 'input' };
  const next = { ...run, dials: [...run.dials], found: [...run.found], records: [...run.records] };
  return { error: move(next, op), next };
}
export function normalizeWatchPass18(raw) {
  const s = emptyWatchPass18();
  if (raw?.schema !== 18 || !Number.isSafeInteger(raw.revision) || raw.revision < 0 || raw.revision > 1e9) return s;
  s.revision = raw.revision;
  if (replayWatchPass18(raw.trace)) s.trace = raw.trace;
  if (choices.includes(raw.report?.choice) && replayWatchPass18(raw.report.trace)?.phase === 'file')
    s.report = { trace: raw.report.trace, choice: raw.report.choice };
  return s;
}
export function watchLockPass18(save, lang = 'fr') {
  const t = (fr, en) => lang === 'en' ? en : fr;
  const reason = queensLockReasonV188(save, 'queens-l-canots');
  if (reason) return queensLockTextV188(reason, lang);
  if (!save?.galaxy?.worldState?.[QUEENS_NACRE_WORLD_ID_V188] || !save.galaxy.resources)
    return t('Nacre-7 indisponible.', 'Nacre-7 is unavailable.');
  if (save.strategy?.currentOperation) return t('Terminez la mission active.', 'Complete the active mission.');
  if (save.voyageV188?.pending || save.voyageV188?.transit || save.galaxy.jumpV116?.phase === 'charging')
    return t('Terminez le voyage.', 'Complete your voyage.');
  if (save.hub?.activeCrisis?.id && !save.hub.activeCrisis.resolved)
    return t('Résolvez la crise à bord.', 'Resolve the onboard crisis.');
  return '';
}
export function watchStepPass18(save, revision, op) {
  if (watchLockPass18(save)) return { error: 'locked' };
  const s = normalizeWatchPass18(save.nacreWatchPass18);
  if (revision !== s.revision || revision >= 1e9) return { error: 'stale' };
  const run = replayWatchPass18(s.trace);
  const patch = { nacreWatchPass18: s };
  if (op === 'R') {
    if (!s.trace) return { error: 'empty' };
    s.trace = s.trace.slice(0, -1);
  } else if (choices.includes(op) || op === 'return') {
    if (run.phase !== 'file' || Boolean(s.report) !== (op === 'return')) return { error: 'file' };
    if (!s.report) {
      s.report = { trace: s.trace, choice: op };
      const galaxy = patch.galaxy = structuredClone(save.galaxy);
      const site = galaxy.worldState[QUEENS_NACRE_WORLD_ID_V188];
      if (op === 'harbour') site.stability = Math.min(100, site.stability + 6);
      else galaxy.resources.fuel = Math.min(999999999, galaxy.resources.fuel + 4);
      galaxy.resources.research = Math.min(999999999, galaxy.resources.research + run.records.length);
    }
    s.trace = '';
  } else {
    const { error } = previewWatchPass18(run, op);
    if (error) return { error };
    if (s.trace.length >= maxTrace) return { error: 'limit' };
    // Full revolutions, countermanded beam moves and double tide waits
    // cancel. Backtracking remains available throughout a live watch.
    const inverse = { U: 'D', D: 'U' };
    if (run.phase === 'signal' && s.trace.at(-1) === inverse[op] ||
        op === 'W' && s.trace.endsWith('W')) s.trace = s.trace.slice(0, -1);
    else if (run.phase === 'lens' && s.trace.endsWith(op.repeat(5))) s.trace = s.trace.slice(0, -5);
    else s.trace += op;
  }
  s.revision++;
  return { patch };
}
