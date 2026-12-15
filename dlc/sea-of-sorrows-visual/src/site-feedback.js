// The visual edition observes the existing survey. No changes to work, flags or saves.
(function (root) {
  'use strict';
  const sound = root.SoSSoundscape;
  if (!sound || sound.site || !root.SoSPngRenderer?.excavatorPhase) return;
  const phases = {
    start:  ['Pompe en marche',       .34,  46, 112, .10, .015],
    lower:  ['Descente du bras',      .45, 180,  71, .36, .38],
    curl:   ['Repli du godet',        .46,  84, 164, .48, .07],
    return: ['Retour du bras',        .35, 119,  51, .19, .24]
  };
  const kind = 'excavator';

  // Pitch follows the pump load. Filtered air, a second harmonic and a short
  // metallic stop give each movement a distinct sound without using game RNG.
  function samples(phase, rate) {
    const [, duration, from, to, air, impact] = phases[phase];
    const data = new Float32Array(Math.ceil(duration * rate));
    let seed = 721, noise = 0;
    const filter = 1 - Math.exp(-2 * Math.PI * 1550 / rate);
    for (let i = 0; i < data.length; i++) {
      const t = i / rate, u = t / duration;
      const angle = 2 * Math.PI * t * (from + .5 * u * (to - from));
      const envelope = Math.min(1, t / .018, (duration - t) / .065);
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      noise += filter * (seed / 2147483648 - 1 - noise);
      const pump = .45 * Math.sin(angle) + .23 * Math.sin(angle * 2.01);
      const delay = t - impact;
      const clank = delay < 0 ? 0 : Math.exp(-delay * 34) *
        (.42 * Math.sin(2 * Math.PI * 475 * delay) + .8 * noise);
      data[i] = .073 * envelope * (pump + air * noise + clank);
    }
    return data;
  }

  class SurveyBus extends sound.CueBus {
    reset() {
      super.reset();
      this.sitePhase = null;
    }
    push(id, time, options) {
      // Suppress only the repeated generic cue while this particular work is active.
      if (id === 'work' && this.sitePhase) return false;
      return super.push(id, time, options);
    }
    update(game) {
      const time = this.sync(game);
      const work = game.activeWork;
      let phase = null;
      if (game.room.id === 's21' && work?.id === 'o07-02') {
        const pose = root.SoSPngRenderer.excavatorPhase(game);
        phase = pose === 'idle' ? (work.progress < .5 ? 'start' : 'return') : pose;
      }
      if (phase !== this.sitePhase) {
        this.sitePhase = phase;
        this.captions = this.captions.filter(c => c.kind !== kind);
        const cue = {kind, phase, time, bus:'effects', text:phase ? phases[phase][0] : ''};
        this.pending.push(cue);
        if (phase) this.captions = [...this.captions, cue].slice(-8);
      }
      super.update(game);
    }
  }

  class SurveyMixer extends sound.Mixer {
    play(cue) {
      if (cue.kind !== kind) return super.play(cue);
      this.siteVoice?.stop();
      const ctx = this.ctx;
      if (!Object.hasOwn(phases, cue.phase) || !this.desired || !this.options.enabled ||
          !this.options.master || !this.options.effects || this.voices.size >= 16 ||
          ctx?.state !== 'running') return false;
      const pcm = samples(cue.phase, ctx.sampleRate);
      const buffer = ctx.createBuffer(1, pcm.length, ctx.sampleRate);
      buffer.copyToChannel(pcm, 0);
      const node = ctx.createBufferSource();
      node.buffer = buffer;
      node.connect(this.buses.effects);
      const clean = () => {
        node.disconnect();
        this.voices.delete(voice);
        if (this.siteVoice === voice) this.siteVoice = null;
      };
      const voice = {stop() { node.onended = null; node.stop(); clean(); }};
      node.onended = clean;
      this.voices.add(voice);
      this.siteVoice = voice;
      node.start();
      return true;
    }
  }

  root.SoSSoundscape = {...sound, CueBus:SurveyBus, Mixer:SurveyMixer, site:{samples}};
})(globalThis);
