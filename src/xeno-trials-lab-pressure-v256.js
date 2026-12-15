import { XENO_TRIALS_STEP_V96 as STEP } from './xeno-trials-engine-v96.js';

// Single input pulses, subject to all native movement, stamina and targeting rules.
const counters = new Map([
  ['light', { light: true }], ['heavy', { heavy: true }],
  ['low', { crouch: true, light: true }], ['anti-air', { antiAir: true }]
]);
export const isXenoTrialsPressureCounterV264 = mode => counters.has(mode);

export const XENO_TRIALS_LAB_PRESSURE_V256 = Object.freeze({
  modes: Object.freeze(['off', 'stand', 'crouch', ...counters.keys()]),
  delays: Object.freeze([0, 6, 12, 24, 36]), history: 5, holdTicks: 120
});
const limits = XENO_TRIALS_LAB_PRESSURE_V256;
const impact = row => ['hit', 'block', 'guard-break'].includes(row.type);
const copy = row => row && { ...row };

// The runtime admits only a free lab or a verified duel takeover. The probe
// returns ordinary opponent inputs. No rewind, stat override or match field.
export function createXenoTrialsLabPressureV256(match) {
  let mode = 'off', delayTicks = 0, trial = null, step = null, sequence = 0;
  const history = [];
  function configure(next, delay) {
    if (!limits.modes.includes(next) || !limits.delays.includes(delay)) return false;
    if (next !== mode || delay !== delayTicks) {
      trial = step = null;
      mode = next;
      delayTicks = delay;
    }
    return true;
  }
  function reset() {
    trial = step = null;
    history.length = sequence = 0;
  }
  function finish(outcome, damage = 0) {
    history.unshift({ ...trial, outcome, endTick: match.tick, contactDamage: damage });
    history.length = Math.min(history.length, limits.history);
    trial = null;
  }
  function beforeStep() {
    step = null;
    if (mode === 'off') return undefined;
    if (match.paused || match.phase !== 'active' || match.result) return {};
    const [player, dummy] = match.fighters;
    if (trial && (trial.round !== match.round || trial.lastTick !== match.tick)) trial = null;
    // fighterStep decrements stun before it reads guard or launches a counter.
    // Count the contact tick itself when a defence can start on that tick.
    const free = Boolean(trial && !match.grappleV153 && dummy.y === 0 && dummy.stun <= STEP
      && !dummy.attack && !dummy.movesetV207?.evade && !dummy.parryV208?.started);
    const respond = free && trial.freeTicks >= delayTicks && (!counters.has(mode) || !trial.responseTick);
    step = { tick: match.tick, round: match.round, serial: match.serial, free, respond,
      playerHits: player.stats.hits, dummyHits: dummy.stats.hits, grappling: Boolean(match.grappleV153) };
    if (!respond) return {};
    return counters.has(mode) ? { ...counters.get(mode) } : { guard: true, crouch: mode === 'crouch' };
  }
  function afterStep() {
    const prior = step;
    step = null;
    if (!prior || match.tick === prior.tick) return;
    // A partial browser interval need not advance the native clock. Only
    // consume a delay or a contact after exactly one accepted native step.
    if (match.tick !== prior.tick + 1 || match.round !== prior.round) { trial = null; return; }
    const [player, dummy] = match.fighters;
    const rows = match.events.filter(row => row.id > prior.serial && row.tick === match.tick);
    const dealt = rows.filter(row => impact(row) && row.attacker === 'player' && row.side === 'opponent');
    const received = rows.filter(row => impact(row) && row.attacker === 'opponent' && row.side === 'player');
    // Residues and held grabs report damage without a direct hit. Never label
    // these, simultaneous trades or mixed contact ticks as a confirmed link.
    if (prior.grappling || match.grappleV153 || player.stats.hits - prior.playerHits !== dealt.length
      || dummy.stats.hits - prior.dummyHits !== received.length || dealt.length && received.length) {
      if (trial) finish('mixed');
      return;
    }
    if (trial) {
      trial.lastTick = match.tick;
      if (prior.free && !(counters.has(mode) && trial.responseTick)) {
        trial.freeTicks++;
        trial.openingTick ??= match.tick;
      }
      if (prior.respond && !trial.responseTick) {
        const launched = rows.some(row => row.type === 'attack' && row.side === 'opponent' && row.kind === mode);
        if (counters.has(mode) ? launched : dummy.guard || dealt.some(row => row.type === 'block'))
          trial.responseTick = match.tick;
        else if (!dealt.length) { finish('unavailable'); return; }
      }
      if (counters.has(mode) && trial.responseTick) {
        if (rows.some(row => row.type === 'parry-v208' && row.side === 'player')) { finish('parried'); return; }
        if (received.length) {
          finish(received[0].type === 'block' ? 'counter-block' : 'counter-hit', received[0].damage);
          return;
        }
        if (!dummy.attack && !dealt.length) { finish('whiff'); return; }
      }
    }
    if (dealt.length) {
      const damage = dealt.reduce((total, row) => total + row.damage, 0);
      if (trial && trial.openingTick) {
        // The first actionable tick breaks the streak even when the selected
        // reaction was deliberately late or the player struck under high guard.
        const result = dealt[0].type === 'block' ? 'blocked' : dealt[0].type === 'guard-break' ? 'broken'
          : trial.freeTicks <= delayTicks ? 'delayed' : counters.has(mode) ? 'interrupted' : 'through';
        finish(result, damage);
        return;
      }
      if (dealt.some(row => row.type !== 'hit') || dummy.y !== 0 || dummy.hp > 0 && dummy.stun <= 0) {
        if (trial) finish('mixed');
        return;
      }
      trial ??= { number: ++sequence, mode, delayTicks, round: match.round, startTick: match.tick,
        hits: 0, damage: 0, freeTicks: 0, openingTick: null, responseTick: null };
      trial.lastTick = trial.lastHitTick = match.tick;
      trial.hits += dealt.length;
      trial.damage += damage;
    }
    if (!trial) return;
    if (match.phase !== 'active') finish('round-end');
    else if (trial.responseTick && match.tick - trial.responseTick + 1 >= limits.holdTicks) finish('unanswered');
  }
  function view() {
    return { mode, delayTicks, enabled: mode !== 'off', rewardEligible: false,
      current: copy(trial), history: history.map(copy) };
  }
  return Object.freeze({ configure, reset, beforeStep, afterStep, view, get enabled() { return mode !== 'off'; } });
}
