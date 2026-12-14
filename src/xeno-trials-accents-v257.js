import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsImpactV255 } from './xeno-trials-impact-v255.js';
import { getXenoTrialsRiposteV208 } from './xeno-trials-ripostes-v208.js';
import { XENO_TRIALS_CLASH_V233 } from './xeno-trials-clash-v233.js';
import { XENO_TRIALS_AIR_CLASH_V237 } from './xeno-trials-clash-v237.js';

// Original MIRE signals. Each pulse describes its onset, initial frequency,
// final frequency and decay length in seconds. Timbres share one mono buffer
// per motif and material. The first interval also works on oscillator-only hosts.
function accent(priority, cooldown, color, ...pulses) {
  const [, start, end, duration] = pulses[0];
  const fallback = pulses[1]?.[1] ?? end;
  return Object.freeze({ priority, cooldown, color, pulses: Object.freeze(pulses.map(Object.freeze)),
    tones: Object.freeze([Object.freeze([start, duration, 'sine', .077, fallback - start])]) });
}
export const XENO_TRIALS_ACCENTS_V257 = Object.freeze({
  // Echo. Two descending pings lead into a single ascending sweep. The terminal
  // patterns differ in rhythm as well as pitch so that mono playback suffices.
  echoWarning: accent(98, 90, 'ping', [0, 1056, 988, .17], [.157, 792, 738, .21]),
  echoOpen: accent(98, 90, 'sweep', [0, 396, 1188, .29]),
  echoLocked: accent(98, 90, 'ping', [0, 528, 528, .16], [.086, 792, 792, .19], [.169, 1056, 1056, .23]),
  echoEvaded: accent(98, 90, 'sweep', [0, 888, 362, .29]),
  echoDrained: accent(98, 90, 'coil', [0, 268, 162, .22], [.109, 178, 73, .28]),
  echoIntercept: accent(85, 32, 'metal', [0, 612, 131, .112]),
  roundWin: accent(99, 120, 'chime', [0, 330, 330, .34], [.124, 494, 494, .41]),
  roundLoss: accent(99, 120, 'chime', [0, 330, 330, .34], [.124, 220, 220, .41]),
  roundDraw: accent(99, 120, 'chime', [0, 330, 330, .27], [.194, 330, 330, .27]),
  clashGround: accent(95, 90, 'coil', [0, 182, 92, .22], [.06, 455, 260, .23]),
  clashAir: accent(95, 90, 'metal', [0, 643, 1022, .21], [.06, 966, 1346, .24]),
  clashResolve: accent(91, 60, 'metal', [0, 712, 896, .16], [.057, 355, 190, .23]),
  clashTie: accent(91, 60, 'coil', [0, 266, 385, .14], [.09, 266, 146, .15]),
  parry: accent(89, 14, 'metal', [0, 935, 1020, .22]),
  riposte: accent(88, 28, 'sweep', [0, 462, 902, .17]),
  riposteHit: accent(92, 20, 'coil', [0, 144, 74, .24], [.046, 620, 276, .21])
});
const accents = XENO_TRIALS_ACCENTS_V257;
const responses = new Set(['parry', 'riposte', 'riposteHit']);
const timbres = {
  // Inharmonic partial, body, brightness, decay. Shared materials, individual
  // pitch and launch length from the current combatant's authored counter.
  human: [1.47, 118, .46, 21], synthetic: [2.71, 181, .94, 12], engineer: [1.24, 87, .37, 15],
  xenomorph: [1.83, 139, .69, 22], pathogen: [1.65, 102, .54, 33], hybrid: [2.31, 127, .84, 18]
};

export function getXenoTrialsAccentCueV257(event, snapshot) {
  switch (event.type) {
    case 'horde-echo-warning-v257': return 'echoWarning';
    case 'horde-echo-open-v257': return 'echoOpen';
    case 'horde-echo-v257':
      return event.outcome === 'locked' ? 'echoLocked' : event.outcome === 'evaded' ? 'echoEvaded'
        : event.outcome === 'drained' ? 'echoDrained' : null;
    case 'horde-echo-intercept-v257': return event.count > 0 ? 'echoIntercept' : null;
    case 'clash-start-v233':
      return event.compatibilityGroup === XENO_TRIALS_CLASH_V233.compatibilityGroup ? 'clashGround'
        : event.compatibilityGroup === XENO_TRIALS_AIR_CLASH_V237.compatibilityGroup ? 'clashAir' : null;
    case 'clash-end-v233':
      if (event.reason === 'timing' && ['player', 'opponent'].includes(event.winner)) return 'clashResolve';
      return ['tie', 'no-response'].includes(event.reason) ? 'clashTie' : null;
    case 'round-end':
      // The final round also emits match-end. Do not announce two verdicts.
      if (snapshot.phase !== 'round-over' || snapshot.result || snapshot.round !== event.round
        || snapshot.roundWinner !== event.winner || snapshot.roundReason !== event.reason) return null;
      return event.winner === 'player' ? 'roundWin' : event.winner === 'opponent' ? 'roundLoss'
        : event.winner === 'draw' ? 'roundDraw' : null;
    case 'hit':
      // No anticipation on a blocked, escaped or interrupted counter.
      return event.damage > 0 && getXenoTrialsImpactV255(event)?.kind === 'super-riposte' ? 'riposteHit' : null;
    default: return null;
  }
}

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
export function getXenoTrialsAccentSoundV257(sound, event, snapshot) {
  const { cue } = sound;
  if (!Object.hasOwn(accents, cue)) return sound;
  if (responses.has(cue)) {
    const source = cue === 'riposteHit' ? getXenoTrialsImpactV255(event)?.sourceId : null;
    const actor = source ? null : snapshot.fighters?.find(f => event.attackerInstanceV180 && cue === 'riposte'
      && event.attackerInstanceV180 !== 'player' ? f.instanceIdV180 === event.attackerInstanceV180 : f.side === event.side);
    const fighter = getXenoTrialsFighterV96(source ?? actor?.id);
    const spec = fighter && getXenoTrialsRiposteV208(fighter)?.spec;
    const family = fighter?.family || sound.family;
    const rate = spec ? clamp(1 + (45 - spec.damage) / 185 + (.205 - spec.startup) * .68
      + (118 - fighter.height) / 900 + (fighter.speed - 220) / 2700, .8, 1.2) : 1;
    return { ...sound, family, rate };
  }
  // Side on an Echo ticket denotes motion, not the origin of the sound.
  // The shared camera projection already anchors the emitter at the beacon.
  if (cue.startsWith('echo')) {
    const sweep = cue === 'echoWarning' ? .48 : cue === 'echoOpen' ? .21 : 0;
    const drift = event.side === 'left' ? -sweep : event.side === 'right' ? sweep : 0;
    return { cue, pan: sound.pan, endPan: drift ? clamp(sound.pan + drift, -.8, .8) : null, rate: 1 };
  }
  if (cue === 'clashResolve') {
    const winner = snapshot.fighters?.find(f => f.side === event.winner);
    const other = snapshot.fighters?.find(f => f.side !== event.winner);
    return { cue, pan: winner && other ? Math.sign(winner.x - other.x) * .42 : 0, rate: 1 };
  }
  return { cue, pan: 0, rate: 1 };
}

const sampleRate = 24000;
const sin = x => Math.sin(2 * Math.PI * x);
function render(context, motif, family) {
  const length = Math.ceil(sampleRate * Math.max(...motif.pulses.map(([at, , , duration]) => at + duration)));
  const buffer = context.createBuffer(1, length, sampleRate), data = buffer.getChannelData(0);
  const [partial, body, brightness, decay] = timbres[family] || [2.18, 128, .67, 17];
  let seed = 0x25705a, previous = 0;
  for (const [onset, start, end, duration] of motif.pulses) {
    const offset = Math.round(onset * sampleRate);
    for (let i = offset; i < length; i++) {
      const t = (i - offset) / sampleRate, u = t / duration;
      if (u >= 1) break;
      // Integral of linear frequency, so the sweep has continuous phase.
      const phase = t * (start + .5 * (end - start) * u);
      const fade = Math.min(1, t * 840, (duration - t) * 90, (length - 1 - i) / 120);
      const ring = sin(phase) + .34 * sin(partial * phase);
      let sample;
      switch (motif.color) {
        case 'chime':
          sample = (.119 * sin(phase) + .043 * sin(2.004 * phase) + .03 * sin(3.17 * phase)) * Math.exp(-4 * u);
          break;
        case 'ping':
          sample = (.16 * sin(phase) + .039 * sin(1.5 * phase)) * Math.exp(-5 * u);
          break;
        case 'sweep':
          sample = (.102 * ring + .046 * sin(phase * .5)) * Math.sin(Math.PI * (.14 + .86 * u)) * (1 - u * .56);
          break;
        default: {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          const noise = seed / 2147483648 - 1;
          const click = (noise - previous) * brightness * .074 * Math.exp(-85 * t);
          previous = noise;
          const strike = sin(body * (t + .015 * (1 - Math.exp(-88 * t))));
          sample = click + .099 * ring * Math.exp(-decay * t) +
            (motif.color === 'metal' ? .044 : .128) * strike * Math.exp(-18 * t);
        }
      }
      data[i] += sample * fade;
    }
  }
  // Keep the combined transient and overlapping pulses below a fixed peak,
  // without hard clipping or a compressor on the game's shared audio graph.
  let peak = 0;
  for (const sample of data) peak = Math.max(peak, Math.abs(sample));
  if (peak > .215) for (let i = 0; i < data.length; i++) data[i] *= .215 / peak;
  return buffer;
}

// Fixed bank of 13 scene cues plus three responses for each of six materials.
// No per-fighter copies and no scheduled events survive a pause or seek.
const banks = new WeakMap();
export function getXenoTrialsAccentWaveV257(context, { cue, family }) {
  if (!Object.hasOwn(accents, cue)) return null;
  let bank = banks.get(context);
  if (!bank) { bank = new Map(); banks.set(context, bank); }
  const material = responses.has(cue) ? Object.hasOwn(timbres, family) ? family : 'human' : null;
  const key = cue + '/' + material;
  if (!bank.has(key)) bank.set(key, render(context, accents[cue], material));
  return bank.get(key);
}
