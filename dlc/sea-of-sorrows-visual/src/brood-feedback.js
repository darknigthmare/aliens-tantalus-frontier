// Local sound for the survey in S32. The player never handles the egg.
// The gallery can also render the individual layers without a game or mixer.
(function (root) {
  'use strict';
  if (root.SoSBroodFeedback) return;
  const captions = Object.freeze({
    closed: 'Pulsation sourde',
    tense: 'La membrane se tend',
    opening: 'L’œuf s’entrouvre',
    open: 'Souffle humide'
  });
  const durations = {closed: .42, tense: .66, opening: .54, open: .44, echo: .71};
  const tau = 2 * Math.PI;

  function pulse(s, pitch, decay) {
    return s < 0 ? 0 : Math.exp(-s * decay) * Math.sin(tau * s * (pitch + 34 * Math.exp(-s * 26)));
  }

  function samples(phase, rate = 48000) {
    if (!Object.hasOwn(durations, phase) || !Number.isFinite(rate) || rate < 8000 || rate > 192000)
      throw new RangeError('Invalid survey sound or sample rate');
    const duration = durations[phase];
    const pcm = new Float32Array(Math.ceil(duration * rate));
    // Only the reflected sound is routed through the ambience control.
    if (phase === 'echo') {
      const dry = samples('opening', rate);
      let wall = 0;
      const filter = 1 - Math.exp(-tau * 470 / rate);
      const a = Math.round(.081 * rate), b = Math.round(.163 * rate), c = Math.round(.29 * rate);
      for (let i = a; i < pcm.length; ++i) {
        const reflected = .48 * (dry[i-a] || 0) - .31 * (dry[i-b] || 0) + .22 * (dry[i-c] || 0);
        wall += filter * (reflected - wall);
        pcm[i] = wall * Math.min(1, (pcm.length - i - 1) / (.12 * rate));
      }
      return pcm;
    }

    // Two different air bands, flesh resonance and a pair of short pulses.
    // The local seed never reads or advances the simulation's random stream.
    let seed = 1232, low = 0, high = 0;
    const lowPass = 1 - Math.exp(-tau * 540 / rate);
    const highPass = 1 - Math.exp(-tau * 3250 / rate);
    for (let i = 0; i < pcm.length; ++i) {
      const t = i / rate, u = t / duration;
      const fade = Math.min(1, t / .018, (pcm.length - i - 1) / (.075 * rate));
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const white = seed / 2147483648 - 1;
      low += lowPass * (white - low);
      high += highPass * (white - high);
      const air = high - low;
      if (phase === 'closed') {
        pcm[i] = fade * (.115 * pulse(t, 70, 12) + .064 * pulse(t - .162, 94, 15) + .02 * low);
      } else if (phase === 'tense') {
        const strain = Math.sin(tau * t * (99 + 74 * u) + 1.7 * Math.sin(tau * 8 * t));
        const fibres = .5 + .5 * Math.sin(tau * t * (10 + 7 * u));
        pcm[i] = fade * (.32 + .68 * u) * (.035 * strain + .087 * low + .068 * air * fibres);
      } else if (phase === 'opening') {
        const peel = .8 * Math.exp(-u * 4) + .35 * Math.sin(Math.PI * u);
        pcm[i] = fade * (.111 * pulse(t - .018, 130, 11) + .08 * pulse(t - .172, 88, 14) +
          .058 * pulse(t - .29, 186, 20) + peel * (.12 * low + .054 * air));
      } else {
        const breath = Math.sin(Math.PI * Math.sqrt(u));
        pcm[i] = fade * breath * (.075 * air + .12 * low + .02 * Math.sin(tau * t * (122 - 44 * u)));
      }
    }
    return pcm;
  }
  root.SoSBroodFeedback = Object.freeze({captions, samples});

  const sound = root.SoSSoundscape;
  if (!sound || !root.SoSPngRenderer?.broodPhase) return;
  const kind = 'brood';
  const id = 'o12-02';
  class BroodBus extends sound.CueBus {
    reset() {
      this.broodStop = this.broodStop || !!this.broodPhase;
      super.reset();
      this.broodPhase = this.lastBrood = this.broodGame = null;
    }
    event(event, game) {
      super.event(event, game);
      // A held control can resume the operation on the very first loaded frame.
      if (event?.type === 'room' && game.room.id === 's32' && game.rs.work[id] > 0) {
        this.lastBrood = root.SoSPngRenderer.broodPhase(game);
      }
    }
    push(key, time, options) {
      if (key === 'work' && this.broodPhase) return false;
      return super.push(key, time, options);
    }
    captionsAt(time) {
      const visible = super.captionsAt(time);
      // Opening a menu clears the interaction between simulation updates.
      return this.broodGame?.activeWork?.id === id ? visible : visible.filter(c => c.kind !== kind);
    }
    update(game) {
      const time = this.sync(game);
      const survey = game.room.id === 's32' && game.current?.id === id && !game.state.flags.brood_seen;
      const pose = survey ? root.SoSPngRenderer.broodPhase(game) : null;
      const phase = game.activeWork?.id === id ? pose : null;
      if (phase !== this.broodPhase || this.broodStop) {
        this.broodPhase = phase;
        this.broodGame = phase ? game : null;
        this.captions = this.captions.filter(c => c.kind !== kind);
        this.pending = this.pending.filter(c => c.kind !== kind);
        const cue = {kind, phase, time, bus:'effects', text:captions[phase] || ''};
        if (phase) this.captions = [...this.captions, cue].slice(-8);
        if (!phase || phase !== this.lastBrood) this.pending = [...this.pending, cue].slice(-16);
        this.broodStop = false;
      }
      // Stopping and loading preserve survey progress. Redisplay its caption
      // on resumption, and wait for the next actual transition to play sound.
      this.lastBrood = survey && game.rs.work[id] > 0 ? pose : null;
      super.update(game);
    }
  }

  class BroodMixer extends sound.Mixer {
    scene(room) {
      if (room.id !== 's32') this.broodVoice?.stop();
      super.scene(room);
    }
    play(cue) {
      if (cue.kind !== kind) return super.play(cue);
      this.broodVoice?.stop();
      const ctx = this.ctx;
      if (!Object.hasOwn(captions, cue.phase) || !this.desired || !this.options.enabled ||
          !this.options.master || this.voices.size >= 16 || ctx?.state !== 'running') return false;
      const nodes = [];
      const layer = (phase, bus) => {
        if (!this.options[bus]) return;
        const pcm = samples(phase, ctx.sampleRate);
        const source = ctx.createBufferSource();
        source.buffer = ctx.createBuffer(1, pcm.length, ctx.sampleRate);
        source.buffer.copyToChannel(pcm, 0);
        source.connect(this.buses[bus]);
        nodes.push(source);
      };
      layer(cue.phase, 'effects');
      if (cue.phase === 'opening') layer('echo', 'ambience');
      if (!nodes.length) return false;
      const clean = () => {
        for (const node of nodes) node.disconnect();
        this.voices.delete(voice);
        if (this.broodVoice === voice) this.broodVoice = null;
      };
      const last = nodes.at(-1);
      const voice = {stop() {
        last.onended = null;
        for (const node of nodes) node.stop();
        clean();
      }};
      this.broodVoice = voice;
      this.voices.add(voice);
      last.onended = clean;
      const start = ctx.currentTime;
      for (const node of nodes) node.start(start);
      return true;
    }
  }
  root.SoSSoundscape = {...sound, CueBus:BroodBus, Mixer:BroodMixer};
})(globalThis);
