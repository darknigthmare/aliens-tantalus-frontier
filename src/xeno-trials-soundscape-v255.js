/** Original mono source material. One procedural buffer per timbre combines
 * the transient, body and tail. Stereo position is applied at playback, never
 * baked into a sample. There are no network fetches or simulation RNG calls. */
import { getXenoTrialsFighterV96, XENO_TRIALS_STAGES_V96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsAttackStyleV147 } from './xeno-trials-signatures-v147.js';
import { getXenoTrialsImpactV255 } from './xeno-trials-impact-v255.js';

const rate = 24000, tau = 2 * Math.PI;
const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
const caches = new WeakMap();
const materials = {
  // Body, resonant partial, ringing decay, noise bandwidth, double strike.
  human:     [119,  329, .022, .43, .008],
  synthetic: [164, 1841, .067, .92, .015],
  xenomorph: [141,  841, .037, .68, .021],
  engineer:  [ 87,  258, .058, .33, .025],
  pathogen:  [102,  547, .028, .51, .032],
  hybrid:    [123, 1207, .043, .76, .012]
};
const rooms = {
  // Two-second loops. Half-integer partials meet at their zero crossing.
  deck: [47, 94.5, 142, .5], furnace: [35, 71, 106.5, 2], hive: [53, 80.5, 162, 1],
  bridge: [62, 124.5, 310, 1.5], hangar: [40, 79, 121.5, 1], wind: [38, 57.5, 97, .5],
  rail: [42, 84.5, 251, 2.5]
};
const baseRooms = { 'containment-deck': 'deck', 'reactor-ring': 'furnace', 'hive-vault': 'hive',
  'planet-surface': 'wind', 'tantalus-bridge': 'bridge', 'tantalus-cargo': 'hangar' };
const byStage = new Map(XENO_TRIALS_STAGES_V96.map(({ id, motionBaseStageId }) => {
  const room = id === 'xt254-orsay' ? 'rail' : baseRooms[motionBaseStageId || id]
    || (/reactor|leadworks|refinery|factory|industrial|engineering|forge/.test(id) ? 'furnace'
      : /hive|nest|xenomorph|derelict|ampule|necropolis|labyrinth/.test(id) ? 'hive'
      : /planet|street|hills|field|jungle|forest|ruins|mountain|crash-site|earth-war/.test(id) ? 'wind'
      : /docks|hangar|cargo|freight|flight-deck|mine|workshop|chain-room/.test(id) ? 'hangar'
      : /bridge|orrery|gallery|evidence|station|systech|archive/.test(id) ? 'bridge' : 'deck');
  return [id, room];
}));
export const getXenoTrialsRoomV255 = id => byStage.get(id) || 'deck';

// A moving contact uses its position before pushback. A missing horde actor
// must not be replaced by an unrelated enemy who happens to have the same side.
export function getXenoTrialsSoundV255(cue, event, match, camera = {}) {
  const contact = getXenoTrialsImpactV255(event);
  const instance = event.targetInstanceV180 || event.attackerInstanceV180;
  const actor = match.fighters?.find(f => instance && instance !== 'player' ? f.instanceIdV180 === instance
    : event.targetInstanceV232 ? f.instanceIdV232 === event.targetInstanceV232 : f.side === event.side);
  const definition = getXenoTrialsFighterV96(contact?.targetId || actor?.id);
  const family = Object.hasOwn(materials, definition?.family) ? definition.family : 'human';
  const x = contact?.x ?? event.pad ?? event.x ?? actor?.x;
  const position = (x - (camera.center ?? 500)) * (camera.zoom ?? 1) / 500;
  const pan = event.gate === 'left' ? -.74 : event.gate === 'right' ? .74
    : Number.isFinite(position) ? clamp(position, -1, 1) * .72 : 0;
  const kind = contact?.kind || event.kind;
  const heavy = ['heavy', 'special', 'anti-air', 'super', 'super-riposte', 'signature-2', 'signature-3'].includes(kind);
  const size = clamp(1 + (118 - (definition?.height || 118)) / 700, .84, 1.12);
  const variance = ((event.id || match.tick) % 5 - 2) * .017;
  const rate = (definition ? size : 1) * (1 + variance);
  if (definition && (cue === 'special' || cue === 'super')) {
    const style = getXenoTrialsAttackStyleV147(definition, kind);
    // Heavier bodies have a slower fundamental. A longer limb gives the
    // sweep more low end. Alternates follow the selected move, not slot 1.
    const tuning = clamp(1 + (66 - definition.width) / 760 + (225 - definition.speed) / 1520
      + (1 - definition.reach) * .09, .81, 1.17);
    return { cue, pan, family, heavy, rate: rate * tuning, style };
  }
  return { cue, pan, family, heavy, rate };
}

// The beacon has two beats. Wheel pairs follow the cars through the plane
// behind the fight. Seek, pause, scene changes and muted ticks do not queue up.
export function getXenoTrialsRailCueV255(previous, tick) {
  if (!(previous >= 0 && tick > previous && tick - previous <= 36)) return null;
  const cycle = tick % 2160, direction = Math.floor(tick / 2160) % 2 ? -1 : 1;
  const cross = at => cycle >= at && cycle - at < tick - previous;
  if (cross(240) || cross(360)) return { cue: 'beacon', pan: -.6 * direction, rate: 1 };
  if (cross(1440)) return { cue: 'steam', pan: .62 * direction, rate: 1 };
  const axle = Math.floor((cycle - 528) / 96);
  if (axle < 0 || axle > 9 || !cross(528 + axle * 96)) return null;
  return { cue: 'axle', pan: (axle / 9 - .5) * 1.5 * direction, rate: 1.08 - axle * .016,
    volume: .42 + .58 * Math.sin(Math.PI * axle / 9) };
}

// Each row shapes a wind-up only. A collision, miss or interruption is
// resolved by the engine and no future impact is included in this sound.
// Peak time, pitch bend, body, air, resonance and pulse count.
const gestures = {
  tail:           [.53,  .74, .40, .81, .26, 1],
  'tail-sweep':   [.67, -.41, .45, .91, .17, 2],
  pounce:         [.26,  .54, .64, .59, .13, 1],
  leap:           [.42,  .89, .49, .68, .22, 1],
  ram:            [.32, -.37, .93, .41, .09, 1],
  acid:           [.18, -.33, .10, .96, .08, 2],
  'acid-cluster': [.23, -.21, .16, .92, .13, 4],
  'aimed-acid':   [.31,  .34, .14, .74, .29, 2],
  slash:          [.21, -.46, .24, .95, .22, 1],
  pulse:          [.13, -.26, .23, .41, .79, 3],
  detonation:     [.81,  .93, .57, .53, .49, 5],
  flame:          [.33,  .16, .15, .97, .08, 1],
  shield:         [.17, -.14, .49, .22, .77, 1],
  baton:          [.41,  .34, .32, .48, .63, 2],
  dash:           [.12, -.37, .36, .87, .07, 1],
  physical:       [.25, -.09, .61, .59, .08, 1],
  'ground-wave':  [.45, -.39, .91, .25, .14, 3]
};

function synthesize(context, cue, family, heavy, room, style) {
  const seconds = cue === 'super' ? .375 : cue === 'room' ? 2 : cue === 'steam' ? .92 : cue === 'axle' ? .63
    : cue === 'step' ? .115 : cue === 'light' ? .132 : cue === 'special' ? .308
    : ['pull', 'push', 'vent', 'acid', 'breakout', 'shatter', 'parry', 'burst'].includes(cue) ? .4
    : cue === 'hit' || cue === 'hurt' ? heavy ? .31 : .2 : .24;
  const buffer = context.createBuffer(1, Math.round(rate * seconds), rate);
  const data = buffer.getChannelData(0);
  const [body, partial, decay, bandwidth, echo] = materials[family];
  const [fundamental, beat, resonance, pulse] = rooms[room];
  const metal = family === 'synthetic', force = heavy ? .78 : 1.06;
  let seed = 0xf153a7, low = 0, high = 0;
  const sin = phase => Math.sin(tau * phase);
  // A falling pitch with continuous phase, including through the bass tail.
  const drum = (t, f) => sin(f * (.45 * t + .011 * (1 - Math.exp(-86 * t))));
  for (let i = 0; i < data.length; i++) {
    const t = i / rate, u = t / seconds;
    if (cue === 'room') {
      data[i] = .014 * sin(t * fundamental) + .006 * sin(t * beat)
        + .003 * sin(t * resonance) * (1 + .55 * sin(t * pulse));
      continue;
    }
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const white = seed / 2147483648 - 1;
    low += (white - low) * .073;
    high += (white - high) * bandwidth;
    const rasp = high - low;
    let sample = 0;
    switch (cue) {
      case 'hit': case 'hurt': {
        const f = force * (cue === 'hurt' ? .84 : 1);
        const crack = Math.exp(-100 * t) + .55 * Math.exp(-155 * Math.abs(t - echo));
        const tail = (metal ? .088 : .052) * sin(partial * f * t) + .027 * sin(1.51 * partial * t);
        sample = (.19 * drum(t, body * f) * Math.exp(-(heavy ? 16 : 25) * t)
          + .23 * rasp * crack + tail * Math.exp(-t / decay)
          + .18 * low * Math.exp(-24 * t)) * (heavy ? 1.18 : .92);
        break;
      }
      case 'block': case 'parry': case 'guardBreak': case 'shatter': case 'breakout': {
        const bright = cue === 'parry' || cue === 'breakout';
        const broken = cue === 'guardBreak' || cue === 'shatter';
        const tone = cue === 'breakout' ? 642 : cue === 'shatter' ? 318 : bright ? 930 : broken ? 202 : 486;
        const drift = cue === 'breakout' ? 415 : bright ? 80 : broken ? -168 : -84;
        const ring = tone * t + drift * t * t;
        sample = (.108 * sin(ring) + .059 * sin(ring * 1.485) + .036 * sin(ring * 2.47))
          * Math.exp(-(bright ? 11 : 22) * t) + .22 * white * Math.exp(-74 * t);
        if (broken) sample += .23 * drum(t, cue === 'shatter' ? 152 : 103) * Math.exp(-13 * t)
          + .18 * rasp * Math.exp(-32 * Math.abs(t - .049)) * (1 + sin(t * 76));
        break;
      }
      case 'super': case 'special': {
        const [peak, bend, chest, air, ringing, count] = gestures[style] || gestures.physical;
        const arc = u < peak ? u / peak : ((1 - u) / (1 - peak)) ** 2;
        const train = count === 1 ? 1 : .59 - .41 * sin(count * u + .25);
        const throat = sin(body * (t + bend * t * u) + .11 * sin(body * t * .41));
        const ring = sin(partial * t * (1 + .12 * bend * u));
        const rush = (style === 'flame' ? white : rasp) + low * 1.45;
        sample = (.097 * chest * throat + .14 * air * rush + .087 * ringing * ring) * arc * train;
        if (cue === 'super') sample += .081 * sin(u * .5) * (sin(t * (body * .6 + u * 45))
          + .44 * sin(t * (body * 1.51 - u * 30)));
        break;
      }
      case 'pairStart': case 'pair': {
        const success = cue === 'pair', tail = Math.max(0, t - .073);
        sample = .11 * sin(t * (success ? 523 : 659)) * Math.exp(-21 * t)
          + .13 * sin(tail * (success ? 784 : 523)) * Math.exp(-18 * tail);
        break;
      }
      case 'jump': case 'brake': {
        const takeoff = cue === 'jump', weight = room === 'wind' ? .28 : room === 'hive' ? .53 : 1;
        const hiss = takeoff ? rasp * Math.exp(-18 * t) : (high - low * .5) * (1 - u) ** 3;
        const tone = takeoff ? body * (t + t * u) : (beat + resonance) * (t - .48 * t * u);
        sample = .112 * hiss + .049 * sin(tone) * Math.exp(-24 * t) * weight
          + (takeoff ? .063 * drum(t, body) : .048 * low * sin(23 * t)) * Math.exp(-31 * t);
        break;
      }
      case 'step': {
        const surface = room === 'wind' ? .35 : room === 'hive' ? .58 : 1;
        sample = (.064 * drum(t, body) + .08 * low) * Math.exp(-34 * t)
          + (.042 * rasp + .019 * sin(t * (metal ? 1176 : 382))) * surface * Math.exp(-65 * t);
        break;
      }
      case 'axle': case 'land': case 'clasp': case 'burst': {
        const wheel = cue === 'axle', detonate = cue === 'burst';
        const f = wheel ? 88 : detonate ? 67 : cue === 'clasp' ? 224 : body;
        const second = Math.max(0, t - (wheel ? .146 : .041));
        const level = wheel ? .25 : detonate ? 1.1 : .64;
        sample = level * ((.16 * drum(t, f) + .14 * rasp) * Math.exp(-44 * t)
          + (second ? (.105 * drum(second, f * 1.13) + .09 * rasp) * Math.exp(-39 * second) : 0)
          + .28 * low * Math.exp(-(wheel ? 4 : detonate ? 9 : 27) * t));
        break;
      }
      case 'beacon':
        sample = .028 * (sin(t * 363) + .38 * sin(t * 729)) * Math.exp(-10 * t);
        break;
      default: {
        const air = cue === 'steam' || cue === 'acid' || cue === 'vent';
        const suck = cue === 'pull', rush = suck || cue === 'push' || cue === 'evade';
        const peak = suck ? .73 : air ? .08 : rush ? .33 : cue === 'heavy' ? .42 : .21;
        const contour = u < peak ? u / peak : Math.pow((1 - u) / (1 - peak), 2.6);
        const strength = cue === 'steam' ? .049 : cue === 'light' ? .085 : .144;
        sample = contour * strength * (air ? white - low : rasp + 1.52 * low
          + .44 * sin(body * (t + (suck ? .53 : -.35) * t * u)));
        if (cue === 'heavy') sample += .063 * contour * drum(t, body);
        break;
      }
    }
    data[i] = clamp(sample, -.78, .78) * Math.min(1, i / 17, (data.length - 1 - i) / 240);
  }
  return buffer;
}

// Buffer sources are single-use. Cache only the waveform, bounded even if a
// long horde session visits every material. The context owns the cache lifetime.
export function getXenoTrialsWaveV255(context, { cue, family = 'human', heavy = false, room = 'deck', style = 'physical' }) {
  let bank = caches.get(context);
  if (!bank) { bank = new Map(); caches.set(context, bank); }
  const key = cue + '/' + family + '/' + Number(heavy) + '/' + room + '/' + style;
  if (!bank.has(key)) {
    const buffer = synthesize(context, cue, family, heavy, room, style);
    if (bank.size >= 48) bank.delete(bank.keys().next().value);
    bank.set(key, buffer);
  }
  return bank.get(key);
}
