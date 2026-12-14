import { XENO_TRIALS_ACCENTS_V257, getXenoTrialsAccentCueV257, getXenoTrialsAccentSoundV257,
  getXenoTrialsAccentWaveV257 } from './xeno-trials-accents-v257.js';
import { getXenoTrialsFootworkV256 } from './xeno-trials-footwork-v256.js';
import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { createXenoTrialsScoreV256, XENO_TRIALS_SCORE_MODES_V256 } from './xeno-trials-score-v256.js';
import { getXenoTrialsRailCueV255, getXenoTrialsRoomV255, getXenoTrialsSoundV255,
  getXenoTrialsWaveV255 } from './xeno-trials-soundscape-v255.js';

/** Original procedural MIRE cues, never extracted film/game recordings.
 * Observation only: this controller owns its nodes, never gameplay, timers,
 * animation frames, a shared director's context, or a persistent music scene. */
export const XENO_TRIALS_AUDIO_LIMITS_V189 = Object.freeze({ maxVoices: 8, maxCuesPerObservation: 3,
  maxCuesPerSecond: 10, eventAgeTicks: 36, ticksPerSecond: 120 });
const limits = XENO_TRIALS_AUDIO_LIMITS_V189;
const level = (value, fallback) => Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : fallback;
const integer = value => Number.isSafeInteger(value) && value >= 0;
const gestures = new Set(['pointerdown', 'keydown', 'click', 'touchstart']);
// Tones are also the fallback on Web Audio implementations without PCM sources.
const textured = new Set(['step', 'jump', 'brake', 'pair', 'pairStart', 'super', 'light', 'heavy', 'special', 'hit', 'hurt', 'block', 'parry', 'guardBreak',
  'evade', 'clasp', 'breakout', 'shatter', 'land', 'burst', 'acid', 'push', 'pull', 'vent', 'beacon', 'axle', 'steam']);
const recipes = Object.freeze({
  jump: { priority: 17, cooldown: 18, tones: [[117, .095, 'sine', .038, 102]] },
  brake: { priority: 12, cooldown: 23, tones: [[180, .095, 'triangle', .032, -111]] },
  pairStart: { priority: 83, cooldown: 16, tones: [[523, .12, 'sine', .06, -67]] },
  pair: { priority: 91, cooldown: 12, tones: [[523, .17, 'sine', .06, 261]] },
  evade: { priority: 31, cooldown: 21, tones: [[230, .09, 'sine', .031, -130]] },
  land: { priority: 15, cooldown: 15, tones: [[107, .07, 'triangle', .055, -52]] },
  step: { priority: 11, cooldown: 23, tones: [[135, .046, 'triangle', .026, -72]] },
  ...XENO_TRIALS_ACCENTS_V257,
  clasp: { priority: 67, cooldown: 22, tones: [[201, .06, 'triangle', .065, -110]] },
  breakout: { priority: 86, cooldown: 26, tones: [[525, .14, 'triangle', .05, 225]] },
  tag: { priority: 68, cooldown: 18, tones: [[415, .15, 'sine', .05, 210], [623, .10, 'triangle', .034, 310]] },
  assist: { priority: 48, cooldown: 24, tones: [[721, .12, 'sine', .048, -361]] },
  acid: { priority: 44, cooldown: 40, tones: [[317, .13, 'triangle', .036, -230]] },
  burst: { priority: 73, cooldown: 18, tones: [[100, .16, 'triangle', .092, -67]] },
  shatter: { priority: 87, cooldown: 34, tones: [[438, .15, 'triangle', .054, -320]] },
  pressure: { priority: 92, cooldown: 48, tones: [[528, .21, 'sine', .078, 176], [266, .16, 'triangle', .033, 88]] },
  push: { priority: 81, cooldown: 48, tones: [[238, .22, 'triangle', .072, -170]] },
  pull: { priority: 81, cooldown: 48, tones: [[84, .25, 'triangle', .072, 200]] },
  vent: { priority: 52, cooldown: 35, tones: [[159, .14, 'sine', .062, -91]] },
  beacon: { priority: 9, cooldown: 80, tones: [[363, .17, 'sine', .022, 0]] },
  axle: { priority: 7, cooldown: 65, tones: [[92, .17, 'triangle', .028, -38]] },
  steam: { priority: 6, cooldown: 72, tones: [[184, .2, 'sine', .019, -49]] },
  fight: { priority: 65, cooldown: 60, tones: [[310, .075, 'sine', .045, 90]] },
  light: { priority: 20, cooldown: 12, tones: [[155, .045, 'triangle', .045, -75]] },
  heavy: { priority: 25, cooldown: 16, tones: [[91, .075, 'triangle', .06, -43]] },
  special: { priority: 30, cooldown: 20, tones: [[205, .11, 'sine', .045, 145]] },
  super: { priority: 70, cooldown: 36, tones: [[130, .18, 'sawtooth', .035, -55], [390, .15, 'sine', .025, 135]] },
  hit: { priority: 60, cooldown: 9, tones: [[118, .065, 'triangle', .085, -68]] },
  hurt: { priority: 75, cooldown: 12, tones: [[66, .11, 'triangle', .095, -32]] },
  block: { priority: 62, cooldown: 12, tones: [[470, .055, 'square', .035, -170]] },
  guardBreak: { priority: 82, cooldown: 24, tones: [[84, .17, 'sawtooth', .055, -40], [317, .075, 'triangle', .035, -190]] },
  boss: { priority: 88, cooldown: 90, tones: [[103, .22, 'triangle', .065, 44], [226, .16, 'sine', .035, -46]] },
  warning: { priority: 85, cooldown: 60, tones: [[675, .10, 'sine', .035, -115]] },
  hazard: { priority: 76, cooldown: 18, tones: [[147, .10, 'sawtooth', .035, -93]] },
  linkedPads: { priority: 94, cooldown: 30, tones: [[392, .22, 'sine', .04, 131], [587, .28, 'triangle', .024, 197]] },
  partnerDown: { priority: 96, cooldown: 60, tones: [[332, .29, 'triangle', .04, -166], [166, .33, 'sine', .035, -83]] },
  objective: { priority: 90, cooldown: 20, tones: [[365, .11, 'sine', .045, 125], [705, .12, 'triangle', .025, -60]] },
  victory: { priority: 100, cooldown: 120, tones: [[294, .23, 'sine', .045, 115], [620, .19, 'triangle', .025, 73]] },
  defeat: { priority: 100, cooldown: 120, tones: [[178, .24, 'triangle', .055, -105]] },
  draw: { priority: 100, cooldown: 120, tones: [[220, .14, 'triangle', .035, 0]] }
});

function cueFor(event, snapshot) {
  switch (event.type) {
    case 'fight': return 'fight';
    case 'attack': return ['light', 'heavy', 'special', 'super'].includes(event.kind) ? event.kind
      : ['signature-2', 'signature-3'].includes(event.kind) ? 'special' : event.kind === 'super-riposte' ? 'riposte'
      : ['ground-grab-v212', 'low', 'advance', 'air-hit'].includes(event.kind) ? 'light'
      : event.kind === 'anti-air' ? 'heavy' : null;
    case 'hit': return getXenoTrialsAccentCueV257(event, snapshot)
      ?? (event.damage > 0 ? event.side === 'player' ? 'hurt' : 'hit' : null);
    case 'block': return 'block';
    case 'parry-v208': return 'parry';
    case 'get-up-v211': case 'evade-v207': return 'evade';
    case 'grapple-start-v153': return 'clasp';
    case 'grapple-end-v153': return ['escaped', 'countered'].includes(event.reason) ? 'breakout' : null;
    case 'tag-change-v232': case 'tag-auto-v232': return 'tag';
    case 'assist-start-v232': return 'assist';
    case 'acid-contact-v152': return 'acid';
    case 'synth-detonation': case 'xeno-detonation': case 'burster-death-v151': return 'burst';
    case 'horde-formation-v254': return 'shatter';
    case 'horde-relay-v252': return snapshot.coopV234 && event.linkedV261 === true ? 'linkedPads' : 'objective';
    case 'coop-player-ko-v234': return snapshot.coopV234 && !snapshot.result ? 'partnerDown' : null;
    case 'horde-purge-v253': return event.outcome === 'reversed' ? 'objective' : 'vent';
    case 'horde-cadence-start-v256': return 'pairStart';
    case 'horde-cadence-v256': return 'pair';
    case 'horde-airflow-warning-v255': return 'pressure';
    case 'horde-airflow-v255': return ['push', 'pull'].includes(event.mode) ? event.mode : 'vent';
    case 'guard-break': return 'guardBreak';
    case 'horde-boss-incoming-v186': case 'horde-boss-spawn-v186': return 'boss';
    case 'horde-boss-telegraph-v186': case 'stage-hazard-warning-v188': return 'warning';
    case 'stage-hazard-contact-v188': return event.damage > 0 ? event.actorId === 'player' ? 'hurt' : 'hazard' : null;
    case 'operation-objective-v188': case 'operation-delivery-v188': return 'objective';
    case 'match-end': return snapshot?.phase === 'match-over' && snapshot.result?.completed === true
      && snapshot.result.winner === event.winner ? event.winner === 'player' ? 'victory' : event.winner === 'draw' ? 'draw' : 'defeat' : null;
    default: return getXenoTrialsAccentCueV257(event, snapshot);
  }
}
function identityFor(snapshot) {
  return snapshot?.config && typeof snapshot.config.matchId === 'string' && integer(snapshot.tick) && integer(snapshot.serial)
    ? `${snapshot.config.matchId}:${snapshot.config.seed}:${snapshot.config.stageId}` : null;
}

export function createXenoTrialsAudioV189({ audioDirector = null, audioContext = null,
  AudioContextCtor = globalThis.AudioContext || globalThis.webkitAudioContext,
  getSettings = () => ({ enabled: true, master: 1, effects: .7 }), ambience = true, initialSnapshot = null,
  tacticalMix = false, scoreMode = 'off' } = {}) {
  const score = createXenoTrialsScoreV256();
  if (!XENO_TRIALS_SCORE_MODES_V256.includes(scoreMode)) scoreMode = 'off';
  let context = audioDirector?.context || audioContext || null, ownedContext = false, bus = null;
  let enabled = true, stopped = false, paused = false, active = false, focused = true, status = 'locked';
  let identity = null, primed = false, consumedSerial = 0, lastTick = 0, emittedCues = 0, suppressedCues = 0;
  let generation = 0, pendingUnlock = null, cancelUnlock = null;
  const starts = [];
  let background = null, duckUntil = 0;
  const voices = new Set(), cooldowns = new Map(), counts = Object.fromEntries(Object.keys(recipes).map(key => [key, 0]));

  let renderedBuffers = 0, lastSpatial = null, lastRoom = null;
  const feet = new Map();
  function settings() {
    if (audioDirector) return { enabled: audioDirector.enabled !== false && !audioDirector.disposed,
      master: level(audioDirector.volumes?.master, 1), effects: level(audioDirector.volumes?.effects, .7) };
    let value;
    try { value = getSettings() || {}; } catch { value = { enabled: false }; }
    return { enabled: value.enabled !== false, master: level(value.master, 1), effects: level(value.effects, .7) };
  }
  function musicLevel() {
    return scoreMode === 'off' ? 0 : level(audioDirector?.volumes?.music, 0);
  }
  function observeScore(snapshot, stageId, room, pending, enabled) {
    const value = settings(), music = musicLevel();
    if (!enabled || !music || !value.enabled || !value.master || snapshot.phase !== 'active' || snapshot.result) {
      score.silence(); return;
    }
    const horde = snapshot.hordeV180;
    const danger = snapshot.timeRemaining <= 12 || snapshot.fighters?.some(f => {
      if (horde && f.side !== 'player') return false;
      return f.hp > 0 && f.hp <= (getXenoTrialsFighterV96(f.id)?.hp || 0) * .25;
    });
    const pair = horde?.cadenceV256?.openedTick > 0;
    const intensity = scoreMode === 'calm' ? 0 : danger || pair || horde?.wave >= 3 ? 2
      : horde || snapshot.round > 1 || snapshot.tick >= 480 ? 1 : 0;
    score.observe(context, { stageId, room, tick: snapshot.tick, intensity, cadence: Boolean(horde?.cadenceV256),
      level: value.master * music * (tacticalMix ? .28 : 1),
      alert: pending.some(e => snapshot.tick - e.tick <= limits.eventAgeTicks && recipes[cueFor(e, snapshot)]?.priority >= 80) });
  }
  function refreshContext() { if (audioDirector) context = audioDirector.context || null; return context; }
  function audible() {
    const value = settings(); refreshContext();
    return enabled && value.enabled && value.master > 0 && value.effects > 0 && context?.state === 'running';
  }
  function disconnectBus() {
    try { background?.disconnect(); } catch {}
    try { bus?.disconnect(); } catch {}
    bus = background = null;
    duckUntil = 0;
  }
  // The alert and score buses remain independent. Ramp the ordinary effects
  // already sounding as well as new sources, using the audio clock only.
  function lowerBackground() {
    const param = background?.gain, now = context.currentTime;
    if (!param || duckUntil <= now) return;
    try {
      param.cancelScheduledValues?.(now);
      param.setValueAtTime(param.value, now);
      param.linearRampToValueAtTime(.39, now + .009);
      param.setValueAtTime(.39, duckUntil);
      param.linearRampToValueAtTime(1, duckUntil + .09);
    } catch { param.value = 1; }
  }
  function release(voice) {
    if (!voices.delete(voice)) return;
    voice.source.onended = null;
    try { voice.source.stop(); } catch {}
    try { voice.source.disconnect(); } catch {}
    try { voice.pan?.disconnect(); voice.gain.disconnect(); } catch {}
    audioDirector?.effectVoices?.delete?.(voice.source);
    if (!voices.size) disconnectBus();
  }
  function silence(suspendOwned = true, keepMusic = false) {
    if (!keepMusic) score.silence();
    feet.clear();
    for (const voice of [...voices]) release(voice);
    disconnectBus();
    if (suspendOwned && ownedContext && context?.state === 'running') {
      try { context.suspend?.()?.catch?.(() => {}); } catch {}
    }
  }
  function output() {
    if (!audible()) return null;
    if (!bus) {
      const target = audioDirector ? audioDirector.master : context.destination;
      if (!target) return null;
      try { bus = context.createGain(); bus.connect(target); } catch { try { bus?.disconnect(); } catch {} bus = null; return null; }
    }
    const value = settings();
    bus.gain.value = audioDirector ? 1 : value.master * value.effects * .26;
    return bus;
  }
  function reap() {
    for (const voice of [...voices]) if (!voice.hum && voice.endsAt <= (context?.currentTime || 0)) release(voice);
  }
  function play({ pcm, tone, pan = 0, endPan = null, rate = 1, volume = 1, room = null, priority = 0 }) {
    const hum = room !== null;
    while (voices.size >= limits.maxVoices) {
      const victim = [...voices].reduce((best, voice) => !voice.hum && (!best || voice.priority < best.priority) ? voice : best, null);
      if (!victim || (!hum && victim.priority > priority)) return false;
      release(victim);
    }
    let target = output(); if (!target) return false;
    let source, gain, stereo;
    try {
      const now = context.currentTime;
      if (priority < 80) {
        if (!background) {
          background = context.createGain();
          background.connect(target);
          lowerBackground();
        }
        target = background;
      }
      let duration;
      gain = context.createGain();
      if (pcm) {
        source = context.createBufferSource();
        source.buffer = pcm;
        source.loop = hum;
        source.playbackRate.value = rate;
        duration = pcm.duration / rate;
        gain.gain.value = volume;
      } else {
        const [frequency, length, type, amplitude, glide] = tone;
        duration = length;
        source = context.createOscillator();
        source.type = type; source.frequency.setValueAtTime(frequency, now);
        if (!hum && glide) source.frequency.exponentialRampToValueAtTime(Math.max(24, frequency + glide), now + duration);
        gain.gain.setValueAtTime(hum ? amplitude : .0001, now);
        if (!hum) {
          gain.gain.linearRampToValueAtTime(amplitude * volume, now + Math.min(.008, duration / 4));
          gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
        }
      }
      source.connect(gain);
      if ((pan || endPan !== null) && typeof context.createStereoPanner === 'function') {
        stereo = context.createStereoPanner();
        stereo.pan.value = pan;
        if (endPan !== null && stereo.pan.linearRampToValueAtTime) {
          stereo.pan.setValueAtTime?.(pan, now);
          stereo.pan.linearRampToValueAtTime(endPan, now + duration);
        }
        gain.connect(stereo); stereo.connect(target);
      } else gain.connect(target);
      const voice = { source, gain, pan: stereo, hum, room, priority, endsAt: hum ? Infinity : now + duration };
      voices.add(voice);
      audioDirector?.trackEffect?.(source);
      source.onended = () => release(voice);
      source.start(now);
      if (!hum && !pcm) source.stop(now + duration);
      if (pcm) renderedBuffers++;
      return true;
    } catch {
      const failed = [...voices].find(voice => voice.source === source);
      if (failed) release(failed);
      else {
        try { source?.disconnect(); gain?.disconnect(); stereo?.disconnect(); } catch {}
        if (!voices.size) disconnectBus();
      }
      return false;
    }
  }
  function bufferFor(sound) {
    if (!context?.createBufferSource || !context.createBuffer) return null;
    try { return getXenoTrialsAccentWaveV257(context, sound) ?? getXenoTrialsWaveV255(context, sound); } catch { return null; }
  }
  function syncHum(snapshot, room) {
    const existing = [...voices].find(voice => voice.hum);
    const wanted = ambience && !tacticalMix && snapshot.phase === 'active' && !snapshot.result;
    if (existing && (!wanted || existing.room !== room)) release(existing);
    if (wanted && existing?.room !== room) {
      const pcm = bufferFor({ cue: 'room', room });
      if (!pcm || !play({ pcm, room })) play({ room, tone: [43 + ((snapshot.config.seed || 0) % 11), 0, 'sine', .012, 0] });
    }
  }
  function observeFooting(snapshot, previousTick, grouped) {
    if (snapshot.phase !== 'active' || snapshot.tick - previousTick > limits.eventAgeTicks) feet.clear();
    if (snapshot.phase !== 'active') return;
    for (const actor of snapshot.fighters || []) {
      if (actor.side !== 'player' && snapshot.hordeV180 || !Number.isFinite(actor.x)) continue;
      // Only the current front-line pair. A tag, knockback, wall, warp or
      // airborne movement cannot add travelled distance to the next stride.
      const key = actor.instanceIdV232 || actor.id;
      const prev = feet.get(actor.side);
      const same = prev && prev.key === key;
      const grounded = actor.y === 0 && actor.hp > 0;
      const moving = grounded && !actor.attack && !actor.guard && !actor.movesetV207?.evade && !actor.stun
        && Boolean(actor.previousInput?.left) !== Boolean(actor.previousInput?.right);
      const delta = same && prev.moving && moving ? Math.abs(actor.x - prev.x) : 0;
      let travelled = delta > 0 && delta <= (snapshot.tick - previousTick) * 5 ? prev.travelled + delta : 0;
      if (same && prev.air && grounded && !grouped.has('land')) {
        grouped.set('land', { side: actor.side, x: actor.x });
      } else if (travelled >= 68) {
        travelled %= 68;
        if (!tacticalMix && !grouped.has('step')) grouped.set('step', { side: actor.side, x: actor.x });
      }
      if (!same || previousTick !== snapshot.tick) feet.set(actor.side, { key, x: actor.x, moving, travelled, air: actor.y > 0 });
    }
  }
  function prime(snapshot) {
    const nextIdentity = identityFor(snapshot); if (!nextIdentity) return false;
    // A direct resume on an earlier replay frame also primes the cursor.
    // Future cooldowns and budget entries cannot follow it backwards.
    if (primed && (identity !== nextIdentity || snapshot.tick < lastTick || snapshot.serial < consumedSerial)) {
      silence(false); cooldowns.clear(); starts.length = 0;
    }
    while (starts.length && snapshot.tick - starts[0] >= limits.ticksPerSecond) starts.shift();
    identity = nextIdentity; consumedSerial = snapshot.serial; lastTick = snapshot.tick; primed = true;
    return true;
  }
  function blockedStatus() {
    if (stopped) return 'stopped';
    const value = settings();
    if (!enabled || !value.enabled || value.master <= 0 || (!musicLevel() && value.effects <= 0)) return 'muted';
    if (paused || !active || !focused) return 'paused';
    if (!context && !AudioContextCtor && !audioDirector?.unlock) return 'unsupported';
    return 'locked';
  }
  async function unlock(event) {
    if (stopped || event?.isTrusted !== true || !gestures.has(event.type)) return false;
    if (audible()) return true;
    const value = settings(); if (!enabled || !value.enabled || value.master <= 0 || (!musicLevel() && value.effects <= 0)) return false;
    if (pendingUnlock) return pendingUnlock;
    const token = generation;
    // Creation/resume executes synchronously in this trusted input's call stack.
    let result;
    try {
      if (audioDirector) result = audioDirector.unlock?.();
      else {
        if (!context && AudioContextCtor) { context = new AudioContextCtor(); ownedContext = true; }
        result = context?.state === 'suspended' ? context.resume() : context?.state === 'running';
      }
    } catch { status = 'locked'; return false; }
    // The public operation belongs to this controller. A shared context's
    // resume promise may remain pending after this owner has already stopped.
    let settle, settled = false;
    const pending = new Promise(resolve => { settle = resolve; });
    const finish = value => {
      if (settled) return;
      settled = true;
      if (pendingUnlock === pending) { pendingUnlock = null; cancelUnlock = null; }
      settle(value);
    };
    pendingUnlock = pending; cancelUnlock = () => finish(false);
    void Promise.resolve(result).then(() => {
      if (stopped || token !== generation) { finish(false); return; }
      refreshContext(); const ready = context?.state === 'running';
      const current = settings();
      if (!enabled || !current.enabled || !current.master || (!musicLevel() && !current.effects) || paused || !focused) {
        silence(); status = blockedStatus(); finish(false); return;
      }
      status = ready ? paused || !active || !focused ? 'paused' : 'running' : blockedStatus();
      finish(ready);
    }).catch(() => finish(false));
    return pending;
  }
  function observeState(snapshot, options = {}) {
    if (stopped) return false;
    active = options.active !== false && snapshot?.paused !== true; focused = options.focused !== false;
    const nextIdentity = identityFor(snapshot);
    if (!nextIdentity) { active = false; silence(); status = blockedStatus(); return false; }
    const newMatch = !primed || identity !== nextIdentity || snapshot.tick < lastTick || snapshot.serial < consumedSerial;
    const pending = newMatch ? [] : (Array.isArray(snapshot.events) ? snapshot.events : []).filter(event => integer(event?.id)
      && event.id > consumedSerial && event.id <= snapshot.serial && integer(event.tick) && event.tick <= snapshot.tick);
    const previousTick = lastTick;
    prime(snapshot); // Muted, blurred and paused events are consumed, never queued.
    const stageId = options.stageId ?? snapshot.stageLinksV239?.currentStageId ?? snapshot.config.stageId;
    const room = getXenoTrialsRoomV255(stageId);
    const listening = enabled && !paused && active && focused;
    const effects = listening && audible();
    observeScore(snapshot, stageId, room, pending, listening);
    if (!effects) {
      suppressedCues += pending.filter(event => cueFor(event, snapshot)).length;
      silence(true, true);
      status = score.state().active ? 'running' : blockedStatus(); return false;
    }
    const continued = !newMatch && status === 'running' && room === lastRoom;
    reap(); status = 'running'; syncHum(snapshot, room);
    lastRoom = room;
    const grouped = new Map();
    for (const event of pending) {
      const cue = cueFor(event, snapshot); if (!cue) continue;
      if (snapshot.tick - event.tick > limits.eventAgeTicks) { suppressedCues++; continue; }
      // Crowd contacts share one timbre per observation instead of forty voices.
      if (grouped.has(cue)) suppressedCues++;
      else grouped.set(cue, event);
    }
    if (!continued) feet.clear();
    const contacts = getXenoTrialsFootworkV256(snapshot);
    if (!contacts) observeFooting(snapshot, previousTick, grouped);
    else if (continued && snapshot.tick - previousTick <= limits.eventAgeTicks) {
      for (const row of contacts) {
        if (row.tick <= previousTick || row.tick > snapshot.tick || row.kind === 'evade') continue;
        if (tacticalMix && row.kind !== 'land') continue;
        if (!grouped.has(row.kind)) grouped.set(row.kind, row);
      }
    }
    // If the second take-down arrives within one render frame, only announce success.
    if (grouped.has('pair')) grouped.delete('pairStart');
    if (grouped.has('clashResolve') || grouped.has('clashTie')) {
      grouped.delete('clashGround'); grouped.delete('clashAir');
    }
    if (ambience && !tacticalMix && continued && room === 'rail' && !options.reducedMotion && snapshot.phase === 'active') {
      const rail = getXenoTrialsRailCueV255(previousTick, snapshot.tick);
      if (rail) grouped.set(rail.cue, rail);
    }
    let accepted = 0;
    for (const [cue, event] of [...grouped].sort((a, b) => recipes[b[0]].priority - recipes[a[0]].priority)) {
      const recipe = recipes[cue];
      // Sliding one-second budget. Preserve a slot each for a defensive
      // answer, an Echo/round alert, and the definitive match result.
      const reserve = recipe.priority === 100 ? 0 : recipe.priority >= 95 ? 1 : recipe.priority >= 85 ? 2
        : recipe.priority < 20 ? 5 : 3;
      if (accepted >= limits.maxCuesPerObservation || starts.length >= limits.maxCuesPerSecond - reserve
        || snapshot.tick - (cooldowns.get(cue) ?? -Infinity) < recipe.cooldown) { suppressedCues++; continue; }
      const sound = recipe.priority < 10 ? event : getXenoTrialsAccentSoundV257(
        getXenoTrialsSoundV255(cue, event, snapshot, options.camera), event, snapshot);
      const floor = ['step', 'land', 'brake', 'jump'].includes(cue);
      if (floor && Number.isFinite(event.strength)) sound.volume = Math.min(1.12, .63 + .48 * event.strength);
      const pcm = textured.has(cue) || Object.hasOwn(XENO_TRIALS_ACCENTS_V257, cue)
        ? bufferFor(floor ? { ...sound, room } : sound) : null;
      // Keep defensive tells at their calibrated level. Reduce competing
      // actions instead of boosting the shared bus or changing music volume.
      const volume = (sound.volume ?? 1) * (tacticalMix && recipe.priority < 80 ? .42 : 1);
      let heard = pcm && play({ ...sound, pcm, volume, priority: recipe.priority });
      if (!heard) for (const tone of recipe.tones) heard = play({ tone, volume, pan: sound.pan,
        endPan: sound.endPan, priority: recipe.priority }) || heard;
      if (heard && recipe.priority >= 85) {
        duckUntil = context.currentTime + .16;
        lowerBackground();
      }
      if (heard) lastSpatial = { cue, pan: sound.pan, family: sound.family ?? null, heavy: sound.heavy ?? false, style: sound.style ?? null };
      if (heard) { accepted++; starts.push(snapshot.tick); emittedCues++; counts[cue]++; cooldowns.set(cue, snapshot.tick); }
    }
    return accepted > 0;
  }
  function getState() {
    refreshContext(); const value = settings();
    const gain = bus && context?.state === 'running' && enabled && value.enabled
      ? audioDirector ? bus.gain.value * (audioDirector.master?.gain?.value || 0) : bus.gain.value : 0;
    const diag = { enabled, supported: Boolean(context || AudioContextCtor || audioDirector?.unlock), unlocked: context?.state === 'running',
      activeVoices: voices.size, humActive: [...voices].some(voice => voice.hum), consumedSerial, emittedCues, gain };
    return { ...diag, diag: { ...diag }, status: stopped ? 'stopped' : status, contextState: context?.state || 'uncreated',
      usingSharedContext: Boolean(audioDirector || audioContext), lastTick, suppressedCues,
      scoreV256: { ...score.state(), mode: scoreMode },
      accentsV257: { backgroundReduced: Boolean(background && duckUntil && duckUntil + .09 > context?.currentTime), recentCues: starts.length },
      resonanceV255: { tacticalMix, renderedBuffers, room: lastRoom, last: lastSpatial && { ...lastSpatial } }, counts: { ...counts }, timers: 0, animationFrames: 0 };
  }
  if (initialSnapshot) prime(initialSnapshot);
  return Object.freeze({ unlock, observeState, getState,
    setScoreMode(value) {
      if (stopped || value === scoreMode || !XENO_TRIALS_SCORE_MODES_V256.includes(value)) return false;
      scoreMode = value;
      if (value === 'off') score.silence();
      return true;
    },
    setTacticalMix(value) {
      if (stopped || tacticalMix === (value === true)) return false;
      tacticalMix = value === true; silence(false); return true;
    },
    setEnabled(value) { if (stopped) return false; enabled = value === true; if (!enabled) silence(); status = blockedStatus(); return enabled; },
    pause() { if (stopped) return false; paused = true; silence(); status = blockedStatus(); return true; },
    resume(snapshot) { if (stopped) return false; paused = false; if (snapshot) prime(snapshot); status = blockedStatus(); return true; },
    stop() {
      if (stopped) return false;
      stopped = true; generation++; cancelUnlock?.(); silence(); status = 'stopped';
      if (ownedContext) { try { context?.close?.()?.catch?.(() => {}); } catch {} }
      return true;
    }
  });
}
