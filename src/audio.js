import { AudioAssetBankV77, emptyAudioManifestV77, normalizeAudioManifestV77, AUDIO_MUSIC_FALLBACK_V184, AUDIO_SLOTS_V77 } from './audio-assets-v77.js';

// V188: the scene to return to after a story cinematic. In a mission that did
// not end meanwhile, the mood that was live before (tension, alert, boss) wins.
export function cinematicReturnSceneV188({ viewBefore, viewAfter, sceneBefore, viewScene } = {}) {
  return viewBefore === 'play' && viewAfter === 'play' && AUDIO_SLOTS_V77.music.includes(sceneBefore) ? sceneBefore : viewScene;
}
// The recorded flight sounds, with the former tones until the file is decoded.
const VEHICLE_CUES_V188 = Object.freeze({ 'shot:release': 'vehicle-release', 'shot:undock': 'vehicle-release', 'shot:docking': 'vehicle-docking', 'shot:entry': 'vehicle-entry',
  'shot:powered-descent': 'vehicle-dropship', 'shot:approach': 'vehicle-dropship', 'shot:liftoff': 'vehicle-dropship-liftoff', 'shot:climb': 'vehicle-dropship-liftoff', 'shot:ascent': 'vehicle-dropship-liftoff' });
const level = (value, fallback = 1) => Number.isFinite(Number(value)) ? Math.max(0, Math.min(1, Number(value))) : fallback;
export class AudioDirector {
  constructor({ manifestUrl = '/assets/audio/manifest.json', fetchImpl = globalThis.fetch?.bind(globalThis),
    AudioContextCtor = globalThis.AudioContext || globalThis.webkitAudioContext, AudioCtor = globalThis.Audio,
    urlApi = globalThis.URL, now = () => Date.now(), bank = null } = {}) {
    Object.assign(this, { manifestUrl, fetchImpl, AudioContextCtor, AudioCtor, urlApi, now });
    this.context = null; this.master = null; this._enabled = true; this.disposed = false;
    this.volumes = { master: 1, effects: 0.7, music: 0.6 };
    this.bank = bank || new AudioAssetBankV77({ fetchImpl, now });
    this.manifest = emptyAudioManifestV77(); this.manifestStatus = 'unloaded'; this.manifestRetryAt = 0;
    this.manifestPending = null; this.manifestAbort = null;
    this.effectBuffers = new Map(); this.effectPending = new Map(); this.decodeFailures = new Map();
    this.effectBytes = 0; this.effectVoices = new Set(); this.timers = new Set();
    this.scene = null; this.sceneGeneration = 0; this.musicVoices = new Set(); this.musicPendingGeneration = -1;
    this.musicStatus = 'silent'; this.unlockStatus = 'locked';
    try { this.probe = AudioCtor ? new AudioCtor() : null; } catch { this.probe = null; }
  }
  get enabled() { return this._enabled; }
  set enabled(value) {
    const wasEnabled = this._enabled;
    this._enabled = Boolean(value);
    if (wasEnabled && !this._enabled) this.sceneGeneration += 1;
    this.applyVolumes();
    if (!this._enabled) { this.stopEffects(); this.stopMusic(0); }
    else if (this.context?.state === 'running') void this.playScene();
  }
  setVolumes(values = {}) {
    const musicWasAudible = this._enabled && this.volumes.music > 0 && this.volumes.master > 0;
    for (const key of ['master', 'effects', 'music']) if (values[key] !== undefined) this.volumes[key] = level(values[key], this.volumes[key]);
    // Muting releases the media even if play() has not resolved. Invalidate
    // that attempt so an immediate unmute can start its own pending playback.
    if (musicWasAudible && (!this.volumes.music || !this.volumes.master)) this.sceneGeneration += 1;
    this.applyVolumes();
    if (!this.volumes.effects || !this.volumes.master) this.stopEffects();
    if (!this.volumes.music || !this.volumes.master) this.stopMusic(0);
    else if (this._enabled && this.context?.state === 'running' && !this.musicVoices.size) void this.playScene();
    return { ...this.volumes };
  }
  applyVolumes() {
    if (this.master) this.master.gain.value = this._enabled ? this.volumes.effects * this.volumes.master * 0.26 : 0;
    for (const voice of this.musicVoices) voice.audio.volume = this._enabled ? this.volumes.music * this.volumes.master * voice.weight : 0;
  }
  async prepare() {
    if (this.disposed || this.manifestStatus === 'ready' || this.manifestRetryAt > this.now()) return this.manifest;
    if (this.manifestPending) return this.manifestPending;
    const controller = new AbortController(); this.manifestAbort = controller;
    const timer = setTimeout(() => controller.abort(), 8000);
    this.manifestPending = (async () => {
      try {
        if (!this.fetchImpl) throw new Error('fetch-unavailable');
        const response = await this.fetchImpl(this.manifestUrl, { signal: controller.signal, cache: 'no-cache' });
        if (!response.ok || !String(response.headers.get('content-type')).includes('application/json')) throw new Error('manifest-http-or-mime');
        const text = await response.text(); if (text.length > 131072) throw new Error('manifest-too-large');
        const raw = JSON.parse(text); if (raw.schema !== 1) throw new Error('manifest-schema');
        if (!this.disposed) { this.manifest = normalizeAudioManifestV77(raw); this.manifestStatus = 'ready'; }
      } catch { if (!this.disposed) { this.manifestStatus = 'unavailable'; this.manifestRetryAt = this.now() + 60000; }
      } finally { clearTimeout(timer); controller.abort(); this.manifestPending = null; this.manifestAbort = null; }
      return this.manifest;
    })();
    return this.manifestPending;
  }
  async unlock() {
    if (!this._enabled || this.disposed) return false;
    try {
      // Context creation/resume happens synchronously within the user gesture.
      if (!this.context && this.AudioContextCtor) {
        this.context = new this.AudioContextCtor(); this.master = this.context.createGain();
        this.master.connect(this.context.destination); this.applyVolumes();
      }
      if (!this.context) { this.unlockStatus = 'unsupported'; return false; }
      if (this.context.state === 'suspended') await this.context.resume();
      this.unlockStatus = this.context.state === 'running' ? 'running' : 'blocked';
      if (this.unlockStatus !== 'running') return false;
      void this.prepare().then(() => {
        for (const id of Object.keys(this.manifest.tracks.sfx)) void this.warmEffect(id);
        void this.playScene();
      });
      return true;
    } catch { this.unlockStatus = 'blocked'; return false; }
  }
  sources(kind, id) {
    return (this.manifest.tracks[kind]?.[id]?.sources || []).filter(source => {
      try { return !this.probe?.canPlayType || Boolean(this.probe.canPlayType(source.mime)); } catch { return true; }
    });
  }
  async warmEffect(id) {
    if (!this.context || this.disposed) return null;
    if (this.effectBuffers.has(id)) return this.effectBuffers.get(id);
    if (this.effectPending.has(id)) return this.effectPending.get(id);
    const work = (async () => {
      for (const source of this.sources('sfx', id)) {
        const key = `${source.path}:${source.sha256}`;
        if ((this.decodeFailures.get(key) || 0) > this.now()) continue;
        const file = await this.bank.load(source); if (!file || this.disposed) continue;
        try {
          const buffer = await this.context.decodeAudioData(file.data.slice(0));
          const bytes = buffer.length * buffer.numberOfChannels * 4;
          if (this.disposed) return null;
          if (!(bytes > 0) || bytes > 16 * 1024 * 1024) { this.decodeFailures.set(key, this.now() + 60000); continue; }
          while (this.effectBytes + bytes > 32 * 1024 * 1024 && this.effectBuffers.size) {
            const first = this.effectBuffers.keys().next().value, removed = this.effectBuffers.get(first);
            this.effectBytes -= removed.length * removed.numberOfChannels * 4; this.effectBuffers.delete(first);
          }
          this.effectBuffers.set(id, buffer); this.effectBytes += bytes; return buffer;
        } catch { this.decodeFailures.set(key, this.now() + 60000); }
      }
      return null;
    })().catch(() => null).finally(() => this.effectPending.delete(id));
    this.effectPending.set(id, work); return work;
  }
  playEffect(id, fallback) {
    // Admit only audible events. A source started under a zero master gain
    // could reveal its remaining tail (or a delayed alarm) on a quick unmute.
    if (!this._enabled || !this.volumes.effects || !this.volumes.master || this.disposed || this.context?.state !== 'running') return false;
    const buffer = this.effectBuffers.get(id);
    if (buffer) {
      try {
        const source = this.context.createBufferSource(); source.buffer = buffer; source.connect(this.master);
        this.trackEffect(source); source.start(); return true;
      } catch { this.effectBuffers.delete(id); this.effectBytes -= buffer.length * buffer.numberOfChannels * 4; }
    }
    // Loading prepares FUTURE events. A shot heard late would misrepresent play.
    void this.prepare().then(() => this.warmEffect(id));
    fallback?.(); return false;
  }
  trackEffect(source) {
    while (this.effectVoices.size >= 24) { const oldest = this.effectVoices.values().next().value;
      try { oldest.stop(); oldest.disconnect(); } catch {} this.effectVoices.delete(oldest); }
    this.effectVoices.add(source);
    source.onended = () => { source.disconnect(); this.effectVoices.delete(source); };
  }
  /** V188: one looping bed under the live scene. Asked again every half second, so it recovers from a mute or a late file. */
  ambience(id) {
    const next = id && AUDIO_SLOTS_V77.sfx.includes(id) ? id : null, now = this.context?.currentTime || 0;
    if (this.bedV188 && this.bedV188.id !== next) {
      const { source, gain } = this.bedV188; this.bedV188 = null;
      try { gain.gain.setValueAtTime(gain.gain.value, now); gain.gain.linearRampToValueAtTime(0, now + .8); source.stop(now + .85); } catch {}
    }
    if (!next || this.bedV188 || !this._enabled || this.disposed || this.context?.state !== 'running') return Boolean(this.bedV188);
    const buffer = this.effectBuffers.get(next);
    if (!buffer) { void this.prepare().then(() => this.warmEffect(next)); return false; }
    try {
      const source = this.context.createBufferSource(), gain = this.context.createGain();
      source.buffer = buffer; source.loop = true; source.connect(gain); gain.connect(this.master);
      gain.gain.setValueAtTime(0, now); gain.gain.linearRampToValueAtTime(.32, now + 1.2);
      source.onended = () => { source.disconnect(); gain.disconnect(); };
      source.start(); this.bedV188 = { id: next, source, gain }; return true;
    } catch { return false; }
  }
  stopEffects() {
    this.ambience(null);
    for (const voice of this.effectVoices) { try { voice.stop(); voice.disconnect(); } catch {} }
    this.effectVoices.clear(); for (const timer of this.timers) clearTimeout(timer); this.timers.clear();
  }
  tone(frequency = 220, duration = 0.08, type = 'square', volume = 0.08, glide = 0) {
    if (!this.context || this.context.state !== 'running' || !this._enabled || !this.volumes.effects || !this.volumes.master || this.disposed) return false;
    try {
      const now = this.context.currentTime, oscillator = this.context.createOscillator(), gain = this.context.createGain();
      oscillator.type = type; oscillator.frequency.setValueAtTime(frequency, now);
      if (glide) oscillator.frequency.exponentialRampToValueAtTime(Math.max(24, frequency + glide), now + duration);
      gain.gain.setValueAtTime(volume, now); gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(gain).connect(this.master); this.trackEffect(oscillator);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); this.effectVoices.delete(oscillator); };
      oscillator.start(now); oscillator.stop(now + duration); return true;
    } catch { return false; }
  }
  shot() {
    // V188: a weapon-specific single-shot cue when the engine named one.
    const cue = this.nextShotCueV188; this.nextShotCueV188 = null;
    return this.playEffect(cue && AUDIO_SLOTS_V77.sfx.includes(cue) ? cue : 'shot', () => this.tone(92, 0.06, 'sawtooth', 0.18, -35));
  }
  tracker() { return this.playEffect('tracker', () => this.tone(880, 0.055, 'sine', 0.12, 120)); }
  hit() { return this.playEffect('hit', () => this.tone(55, 0.12, 'square', 0.12, -20)); }
  ui() { return this.playEffect('ui', () => this.tone(420, 0.035, 'square', 0.05, 40)); }
  vent(payload = {}) {
    const occluded = Boolean(payload.occluded), distance = Math.max(0, Number(payload.distance) || 0);
    const volume = Math.max(0.025, 0.09 - Math.min(0.06, distance / 18000));
    if (String(payload.cue || '').includes('hatch')) { this.tone(118, 0.14, 'square', volume, -42); return; }
    this.tone(occluded ? 72 : 96, 0.08, 'triangle', volume, -18);
    this.tone(occluded ? 54 : 68, 0.11, 'square', volume * 0.55, -8);
  }
  alarm() {
    return this.playEffect('alarm', () => {
      this.tone(160, 0.28, 'sawtooth', 0.07, 80); const generation = this.sceneGeneration;
      const timer = setTimeout(() => { this.timers.delete(timer);
        if (generation === this.sceneGeneration) this.tone(115, 0.24, 'sawtooth', 0.06, 45);
      }, 180); this.timers.add(timer);
    });
  }
  // V184 mission feedback. Each effect keeps a short synth fallback until a file exists.
  checkpoint() { return this.playEffect('checkpoint', () => { this.tone(523, 0.09, 'sine', 0.07, 0); this.tone(784, 0.16, 'sine', 0.05, 0); }); }
  locked() { return this.playEffect('locked', () => this.tone(110, 0.16, 'square', 0.07, -30)); }
  kill() { return this.playEffect('kill', () => this.tone(68, 0.1, 'triangle', 0.08, -28)); }
  pickup() { return this.playEffect('pickup', () => this.tone(660, 0.07, 'triangle', 0.05, 90)); }
  victory() { return this.playEffect('victory', () => { this.tone(392, 0.22, 'sine', 0.06, 0); this.tone(587, 0.34, 'sine', 0.045, 0); }); }
  // V188 priority cues (bible §56.4): file when generated, short synth otherwise.
  cue(id) {
    if (!AUDIO_SLOTS_V77.sfx.includes(id)) return false;
    const family = id.split('-')[0];
    const fallback = {
      tracker: () => this.tone(id === 'tracker-near' ? 1180 : 760, 0.06, 'sine', 0.1, id === 'tracker-false-echo' ? -60 : 80),
      step: () => this.tone(id === 'step-grating' ? 330 : 160, 0.04, 'triangle', 0.025, -40),
      door: () => this.tone(id === 'door-locked' ? 180 : 120, 0.18, 'square', 0.05, id === 'door-close' ? -40 : 40),
      airlock: () => this.tone(70, 0.5, 'sawtooth', 0.03, id.endsWith('depressurize') ? -30 : 30),
      lift: () => this.tone(58, 0.4, 'triangle', 0.05, id === 'lift-arrive' ? -10 : 18),
      alarm: () => this.tone(id === 'alarm-countdown' ? 880 : 380, 0.25, 'sawtooth', 0.06, 40),
      ambience: () => false,
      panel: () => this.tone(id === 'panel-refused' ? 190 : 640, 0.08, 'square', 0.03, id === 'panel-refused' ? -60 : 90),
      vehicle: () => this.tone(54, 0.6, 'sawtooth', 0.05, 20), travel: () => this.tone(44, 1.2, 'triangle', 0.07, 60),
      cry: () => this.tone(id === 'cry-queen' ? 210 : 520, 0.3, 'sawtooth', 0.05, -160),
      weapon: () => this.tone(id === 'weapon-reload' || id === 'weapon-dry-fire' ? 1800 : 120, 0.05, 'square', 0.06, -30),
      container: () => this.tone(70, 0.18, 'triangle', 0.09, -20)
    }[family];
    return this.playEffect(id, fallback);
  }
  // V188 insertion / extraction cinematic cues (insertion-cinematic-v188.js). Procedural
  // placeholders until recorded effects exist; muted and volume-scaled like every effect.
  insertionCueV188(id) {
    const cue = String(id || '');
    const tones = {
      'insertion-start': [[46, 1.6, 'sawtooth', 0.05, 8]],
      'shot:bay': [[300, 0.35, 'square', 0.04, -120], [300, 0.35, 'square', 0.04, -120]],
      'shot:bay-return': [[300, 0.35, 'square', 0.04, -120]],
      'shot:release': [[90, 0.22, 'square', 0.09, -50], [54, 0.9, 'triangle', 0.06, -20]],
      'shot:entry': [[38, 2.4, 'sawtooth', 0.07, 30]],
      'shot:powered-descent': [[64, 2, 'sawtooth', 0.05, -10]],
      'shot:approach': [[58, 2, 'sawtooth', 0.06, -8]],
      'shot:liftoff': [[50, 2, 'sawtooth', 0.06, 40]],
      'shot:climb': [[44, 2, 'sawtooth', 0.05, 30]],
      'shot:ascent': [[60, 2, 'sawtooth', 0.05, 20]],
      'shot:docking': [[120, 0.2, 'square', 0.07, -60], [70, 0.5, 'triangle', 0.06, -10]],
      'shot:undock': [[110, 0.25, 'square', 0.06, -40]],
      'insertion-radio': [[1400, 0.04, 'square', 0.03, -600]],
      'insertion-warning': [[880, 0.12, 'square', 0.05, 0], [660, 0.12, 'square', 0.05, 0]]
    }[cue];
    if (!tones) return false;
    const vehicle = VEHICLE_CUES_V188[cue];
    if (vehicle && this.playEffect(vehicle)) return true;
    return this.insertionTonesV188(tones);
  }
  insertionTonesV188(tones) {
    const generation = this.sceneGeneration;
    tones.forEach((args, index) => {
      if (!index) { this.tone(...args); return; }
      const timer = setTimeout(() => { this.timers.delete(timer); if (generation === this.sceneGeneration) this.tone(...args); }, index * 180);
      this.timers.add(timer);
    });
    return true;
  }
  // V188 (§38.13): a campaign or a harbour has its own loop in place of the mission or hub track. The scene keeps its name.
  setThemeV188(kind, theme = null) {
    const next = AUDIO_SLOTS_V77.music.includes(theme) ? theme : null;
    this.themesV188 ||= {}; if ((this.themesV188[kind] || null) === next) return false;
    this.themesV188[kind] = next;
    if (this.scene === kind) { this.sceneGeneration += 1; this.stopMusic(0.8); void this.playScene(); }
    return true;
  }
  // Mood changes inside a mission keep effects playing (unlike a view change).
  setMusicMoodV188(scene) {
    if (!AUDIO_SLOTS_V77.music.includes(scene) || this.scene === scene) return false;
    this.scene = scene; this.sceneGeneration += 1; this.stopMusic(0.6);
    void this.playScene(); return true;
  }
  // V188: back from a cinematic. A music slot is resumed as a mood (effects of
  // the live scene keep playing); anything else falls back to a scene change.
  restoreMoodV188(scene) {
    if (!AUDIO_SLOTS_V77.music.includes(scene)) return this.setScene(scene);
    if (this.scene === scene) return this.playScene();
    return this.setMusicMoodV188(scene);
  }
  setScene(scene) {
    const next = AUDIO_SLOTS_V77.music.includes(scene) ? scene : null;
    if (this.scene === next) return this.playScene();
    this.scene = next; this.sceneGeneration += 1; this.stopEffects(); this.stopMusic(0.35);
    return this.playScene();
  }
  async playScene() {
    const generation = this.sceneGeneration, scene = this.scene;
    if (this.disposed || !scene || !this._enabled || !this.volumes.music || !this.volumes.master || this.context?.state !== 'running') return false;
    if ([...this.musicVoices].some(voice => voice.scene === scene && !voice.stopping)) return true;
    if (this.musicPendingGeneration === generation) return false;
    this.musicPendingGeneration = generation;
    const current = () => !this.disposed && generation === this.sceneGeneration && this._enabled && this.volumes.music > 0 && this.volumes.master > 0;
    try {
      await this.prepare();
      const theme = this.themesV188?.[scene], own = theme && this.sources('music', theme).length ? this.sources('music', theme) : this.sources('music', scene);
      const playlist = own.length || !AUDIO_MUSIC_FALLBACK_V184[scene] ? own : this.sources('music', AUDIO_MUSIC_FALLBACK_V184[scene]);
      for (const source of playlist) {
        const failureKey = `music:${source.path}:${source.sha256}`;
        if ((this.decodeFailures.get(failureKey) || 0) > this.now()) continue;
        const file = await this.bank.load(source); if (!current()) return false; if (!file) continue;
        let voice;
        try {
          if (!this.AudioCtor || !this.urlApi?.createObjectURL) break;
          const audio = new this.AudioCtor(), url = this.urlApi.createObjectURL(new Blob([file.data], { type: file.mime }));
          voice = { audio, url, scene, weight: 0, timer: null, stopping: false };
          audio.loop = true; audio.preload = 'auto'; audio.volume = 0; audio.src = url;
          this.musicVoices.add(voice);
          while (this.musicVoices.size > 2) this.releaseMusic(this.musicVoices.values().next().value);
          let timeout;
          try {
            await Promise.race([audio.play(), new Promise((_, reject) => {
              timeout = setTimeout(() => reject(new Error('audio-play-timeout')), 8000);
            })]);
          } finally { clearTimeout(timeout); }
          if (!current() || !this.musicVoices.has(voice)) { this.releaseMusic(voice); return false; }
          this.fadeMusic(voice, 1, 0.6); this.musicStatus = 'playing'; return true;
        } catch (error) {
          if (voice) this.releaseMusic(voice);
          if (!current()) return false;
          if (error?.name === 'NotAllowedError') { this.musicStatus = 'autoplay-blocked'; return false; }
          this.decodeFailures.set(failureKey, this.now() + 60000);
          // Unsupported/corrupt MP3 can fall through to a readable WAV/OGG.
        }
      }
      if (current()) this.musicStatus = 'silent-missing'; return false;
    } catch { if (current()) this.musicStatus = 'unavailable'; return false;
    } finally { if (this.musicPendingGeneration === generation) this.musicPendingGeneration = -1; }
  }
  fadeMusic(voice, target, duration) {
    clearTimeout(voice.timer); const start = this.now(), initial = voice.weight;
    if (target === 0) voice.stopping = true;
    const tick = () => {
      if (!this.musicVoices.has(voice)) return;
      const progress = duration > 0 ? Math.min(1, (this.now() - start) / (duration * 1000)) : 1;
      voice.weight = initial + (target - initial) * progress; this.applyVolumes();
      if (progress >= 1) { if (target === 0) this.releaseMusic(voice); return; }
      voice.timer = setTimeout(tick, 40);
    }; tick();
  }
  releaseMusic(voice) {
    if (!voice || !this.musicVoices.delete(voice)) return;
    clearTimeout(voice.timer);
    try { voice.audio.pause(); voice.audio.removeAttribute('src'); voice.audio.load(); } catch {}
    this.urlApi?.revokeObjectURL?.(voice.url);
  }
  stopMusic(fadeSeconds = 0) { for (const voice of this.musicVoices) this.fadeMusic(voice, 0, fadeSeconds); this.musicStatus = 'silent'; }
  dispose() {
    if (this.disposed) return;
    this.disposed = true; this.sceneGeneration += 1; this.manifestAbort?.abort(); this.stopEffects(); this.stopMusic(0);
    this.bank.dispose(); this.effectBuffers.clear(); this.effectBytes = 0;
    try { const closing = this.context?.close?.(); closing?.catch?.(() => {}); } catch {}
  }
}
