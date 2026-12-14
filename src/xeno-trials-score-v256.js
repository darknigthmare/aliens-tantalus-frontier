// Cadence. Original eight-bar parts, in semitones relative to each tonic.
// The first line is heard through the entire bout. The bass ostinato and the
// counter-line enter independently. A dash in the grid is a rest.
const parts = {
  deck: { bpm: 100, tonic: 38, title: ['Quart de veille', 'Watchkeeping'],
    roots: [0, 0, -4, -4, 3, 0, -2, -5], call: [7, 12, 10, 3, 2, 5, 3, 0],
    bass: 'x--x--x---x-x---', beat: 'K---t---k--t--t-', answer: '----x--x-----x--' },
  furnace: { bpm: 128, tonic: 36, title: ['À blanc', 'White Heat'],
    roots: [0, 0, 1, 0, 6, 5, 1, 1], call: [12, 7, 8, 1, 0, 6, 5, 0],
    bass: 'x-xx--x-x-x--x--', beat: 'K--t--K-T--kk--t', answer: '--x--x----xx--x-' },
  hive: { bpm: 88, tonic: 35, title: ['Sous la peau', 'Under the Skin'],
    roots: [0, -1, 0, 3, -1, 0, 6, 3], call: [12, 13, 7, 6, 1, 3, 1, 0],
    bass: 'x-----xx--x---x-', beat: 'Kk------t--K-t--', answer: '---x-----x--x--x' },
  bridge: { bpm: 96, tonic: 41, title: ['Dernier ordre', 'Final Order'],
    roots: [0, -2, -5, -4, 0, 3, -2, -5], call: [3, 7, 14, 12, 9, 5, 7, 0],
    bass: 'x---x--x--x---x-', beat: 'K--t----T---k--t', answer: '--x---x---x---x-' },
  hangar: { bpm: 112, tonic: 37, title: ['Charge suspendue', 'Suspended Load'],
    roots: [0, 0, -2, -2, 5, 3, 0, 7], call: [7, 0, 3, 10, 12, 5, 3, 2],
    bass: 'x--x-x--x--x--x-', beat: 'K--k--t---K--t--', answer: '---x--x--x-x----' },
  wind: { bpm: 80, tonic: 40, title: ['Ligne de crête', 'Ridgeline'],
    roots: [0, -5, 0, -2, 3, -2, -4, -5], call: [14, 10, 7, 5, 3, 7, 2, 0],
    bass: 'x-----x---x--x--', beat: 'K-------k---t---', answer: '------x--x----x-' },
  // Eight bars in 18 seconds, the duration of one train pass at Orsay.
  rail: { bpm: 320 / 3, tonic: 39, title: ['Voie onze', 'Track Eleven'],
    roots: [0, -2, 0, 1, 0, -2, -5, -2], call: [7, 8, 7, 0, 3, 2, 5, 0],
    bass: 'x-x---x-x-x---x-', beat: 'K-tk--tkK-tk--T-', answer: '--x---x---x--x-x' }
};
export const XENO_TRIALS_SCORE_MODES_V256 = Object.freeze(['adaptive', 'calm', 'off']);
export function getXenoTrialsArrangementV256(stageId, room, cadence = false) {
  const key = Object.hasOwn(parts, room) ? room : 'deck';
  const part = parts[key];
  // Stable ornament, tuning and response for each location, independent of
  // roster order, simulation random stream, language or the chosen side.
  let seed = 2166136261;
  for (const ch of String(stageId)) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619) >>> 0;
  return { room: key, title: [...part.title], bpm: cadence ? 120 : stageId === 'xt193-hibernation-ring' ? 72 : part.bpm,
    tonic: part.tonic + seed % 6 - 2, inversion: (seed >>> 6) % 8, echo: (seed >>> 12) % 4,
    offset: (seed >>> 16) % 8, pan: ((seed >>> 20) % 11 - 5) * .074 };
}

export function getXenoTrialsBarNotesV256(arrangement, step, tension) {
  const { room, tonic, inversion, offset, echo, pan } = arrangement;
  const part = parts[room], bar = (step >> 4) & 7, slot = step & 15;
  const root = tonic + part.roots[bar];
  const notes = [];
  function add(instrument, pitch, gain, position = 0) { notes.push({ instrument, pitch, gain, pan: position }); }
  const lead = tonic + 12 + part.call[(bar + offset) % 8];
  if (!slot) add('bow', root, .52, pan);
  if (slot === 8) add('bow', root + (bar === 7 ? 5 : 7), .31, -pan);
  if (slot === 2 + echo || (bar % 2 && slot === 11 + echo)) {
    add('glass', lead + (slot > 8 ? -12 : 0), slot > 8 ? .18 : .30, slot > 8 ? .54 : -.49);
  }
  if (tension > 0 && part.bass[slot] === 'x') add('pluck', root + (slot % 3 ? 12 : 0), .39);
  const hit = part.beat[slot];
  if (hit === 'K' || (tension > 0 && hit === 'k')) add('drum', 36, hit === 'K' ? .56 : .31);
  if ((hit === 'T' || hit === 't') && tension > 0) add('rim', 60 + echo, hit === 'T' ? .38 : .21, pan - .23);
  if (tension === 2) {
    if (part.answer[slot] === 'x') add('pluck', tonic + 19 + part.call[(bar + inversion + slot) % 8], .28, .43);
    if (slot % 2 && (bar === 7 || slot % 4 === 3)) add('rim', 67 + echo, .16, .52);
  }
  return notes;
}

// Small mono instrument bank, transposed at the source. No rendering of
// whole loops in the animation callback, no timers and no external samples.
const rate = 24000;
const instruments = { bow: [36, 2.3], glass: [60, 1.63], pluck: [42, .41], drum: [36, .36], rim: [60, .115] };
const banks = new WeakMap();
function instrumentBuffer(context, name) {
  if (!banks.has(context)) banks.set(context, new Map());
  const bank = banks.get(context);
  if (bank.has(name)) return bank.get(name);
  const [note, duration] = instruments[name], length = Math.round(duration * rate);
  const buffer = context.createBuffer(1, length, rate);
  const data = buffer.getChannelData(0), fundamental = 440 * 2 ** ((note - 69) / 12);
  let seed = 73, last = 0;
  for (let i = 0; i < length; i++) {
    const t = i / rate, p = 2 * Math.PI * fundamental * t;
    const noise = ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 2147483648) - 1;
    let value;
    switch (name) {
      case 'bow':
        value = Math.sin(Math.PI * i / length) * (.48 * Math.sin(p) + .32 * Math.sin(p * 1.012)
          + .19 * Math.sin(p * 2.001 + .52 * Math.sin(p * .085)) + .08 * Math.sin(3 * p)); break;
      case 'glass':
        value = Math.exp(-3.1 * t) * (.65 * Math.sin(p + .34 * Math.sin(p * 2.012))
          + .24 * Math.sin(2.005 * p) + .16 * Math.sin(4.71 * p) * Math.exp(-8 * t)); break;
      case 'pluck':
        value = Math.exp(-11 * t) * (.64 * Math.sin(p) + .36 * Math.sin(2 * p + Math.sin(3 * p) * Math.exp(-9 * t))); break;
      case 'drum':
        value = Math.exp(-13 * t) * (.87 * Math.sin(2 * Math.PI * (46 * t + 2.4 * (1 - Math.exp(-40 * t))))
          + .18 * noise * Math.exp(-115 * t)); break;
      case 'rim':
        value = (.39 * (noise - last) + .24 * Math.sin(7.7 * p)) * Math.exp(-39 * t); break;
    }
    last = noise;
    data[i] = value * Math.min(1, i / 45, (length - i - 1) / 460);
  }
  bank.set(name, buffer);
  return buffer;
}

export function createXenoTrialsScoreV256() {
  let output, location, chart, next = 0, anchor = 0, previous = -1, tension = 0, duckUntil = 0, volume = 0;
  let played = 0;
  const voices = new Set();
  function release(voice) {
    if (!voices.delete(voice)) return;
    voice.source.onended = null;
    try { voice.source.stop(); } catch {}
    for (const node of [voice.source, voice.gain, voice.pan]) { try { node?.disconnect(); } catch {} }
  }
  function silence() {
    for (const voice of voices) release(voice);
    try { output?.disconnect(); } catch {}
    output = null; previous = -1; duckUntil = volume = 0;
  }
  function play(context, note, at) {
    if (voices.size >= 14) return;
    const voice = { source: context.createBufferSource() };
    voices.add(voice);
    try {
      const source = voice.source;
      voice.gain = context.createGain();
      source.buffer = instrumentBuffer(context, note.instrument);
      source.playbackRate.value = 2 ** ((note.pitch - instruments[note.instrument][0]) / 12);
      voice.gain.gain.value = note.gain;
      source.connect(voice.gain);
      if (note.pan && context.createStereoPanner) {
        voice.pan = context.createStereoPanner();
        voice.pan.pan.value = note.pan;
        voice.gain.connect(voice.pan); voice.pan.connect(output);
      } else voice.gain.connect(output);
      voice.end = at + source.buffer.duration / source.playbackRate.value;
      source.onended = () => release(voice);
      source.start(at); played++;
    } catch (error) { release(voice); throw error; }
  }
  function observe(context, { stageId, room, cadence, tick, level, intensity, alert = false }) {
    if (!(level > 0) || context?.state !== 'running' || !context.createBufferSource || !context.createBuffer) {
      silence(); return;
    }
    const key = stageId + '/' + room + '/' + Boolean(cadence);
    try {
      const now = context.currentTime;
      if (!output || location !== key || output.context !== context || tick < previous || tick - previous > 36) {
        silence();
        if (key !== location) chart = getXenoTrialsArrangementV256(stageId, room, cadence);
        location = key;
        output = context.createGain(); output.gain.value = 0; output.connect(context.destination);
        // Resume on the current sixteenth, never play a backlog of paused or
        // skipped notes. The audio clock then keeps pitch stable in slow motion.
        next = Math.floor(tick * chart.bpm / 1800);
        anchor = now - next * 15 / chart.bpm;
      }
      previous = tick; tension = intensity;
      if (alert) duckUntil = now + .38;
      const target = level * .074 * (now < duckUntil ? .26 : 1);
      if (volume !== target) {
        volume = target;
        output.gain.setTargetAtTime(target, now, now < duckUntil ? .012 : .084);
      }
      for (const voice of voices) if (voice.end <= now) release(voice);
      const seconds = 15 / chart.bpm;
      next = Math.max(next, Math.ceil((now - anchor - .05) / seconds));
      while (anchor + next * seconds <= now + .116) {
        const at = Math.max(now, anchor + next * seconds);
        for (const note of getXenoTrialsBarNotesV256(chart, next, tension)) play(context, note, at);
        next++;
      }
    } catch { silence(); }
  }
  return { observe, silence, state: () => ({ active: Boolean(output), activeVoices: voices.size, played,
    title: chart ? [...chart.title] : null, bpm: chart?.bpm ?? null, stageId: location?.split('/')[0] ?? null,
    intensity: tension, ducked: Boolean(output && duckUntil > output.context.currentTime), volume }) };
}
