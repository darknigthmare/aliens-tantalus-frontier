// V188 — thunder: a synthesized rumble (filtered noise, no recording), sent through the effects
// bus so the player's effect and master volumes apply. A near bolt cracks first, a far one only rolls.
export function playThunderV188(audio, strength = .5, random = Math.random) {
  const context = audio?.context;
  if (!context?.createBufferSource || context.state !== 'running' || !audio._enabled || !audio.volumes?.effects || !audio.volumes?.master || audio.disposed) return false;
  try {
    const near = Math.max(0, Math.min(1, strength)), seconds = 2.4 + (1 - near) * 1.8, rate = context.sampleRate, buffer = context.createBuffer(1, Math.round(seconds * rate), rate), data = buffer.getChannelData(0);
    const rolls = Array.from({ length: 4 }, (_, i) => ({ at: i * seconds * .2 * (.7 + random() * .6), gain: 1 - i * .2 })); let brown = 0;
    for (let i = 0; i < data.length; i++) {
      const t = i / rate, white = random() * 2 - 1; brown = brown * .985 + white * .12; let envelope = 0;
      for (const roll of rolls) if (t >= roll.at) envelope += roll.gain * Math.exp(-(t - roll.at) * 2.6) * Math.min(1, (t - roll.at) * 30);
      data[i] = (brown * envelope * .8 + white * near * .3 * Math.exp(-t * 22)) * Math.min(1, (seconds - t) * 3);
    }
    const source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain(), now = context.currentTime;
    source.buffer = buffer; filter.type = 'lowpass'; filter.frequency.setValueAtTime(180 + near * 900, now); filter.frequency.exponentialRampToValueAtTime(110, now + seconds);
    gain.gain.setValueAtTime(.08 + near * .16, now); source.connect(filter).connect(gain).connect(audio.master); audio.trackEffect?.(source);
    source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); audio.effectVoices?.delete(source); };
    source.start(now); return true;
  } catch { return false; }
}
