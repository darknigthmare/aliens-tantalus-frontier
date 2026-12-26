// V188 — sound of the Bioforge laboratory cycles (spec 013 T106): airlock steps, exit decontamination, incinerator.
// Uses the project's own synthesized cues and one filtered-noise burn; everything goes through the effects bus.

/** Pure: the cues owed between two states of the laboratory (`{ stage, mode, decon: { active, complete, interrupted } }`). */
export function bioforgeLabCuesV188(before, after) {
  if (!before || !after) return [];
  const cues = [];
  if (after.stage > before.stage) cues.push(after.stage === 2 ? 'airlock-depressurize' : 'door-open');
  if (after.mode === 'egress' && before.mode !== 'egress') cues.push('burn');
  if (after.active && !before.active) cues.push('airlock-pressurize');
  if (after.interrupted > before.interrupted) cues.push('panel-refused');
  if (after.complete && !before.complete) cues.push('door-open');
  return cues;
}
/** The incinerator: a low roar that swells and dies with the purge picture. */
export function playPurgeBurnV188(audio, seconds = 3, random = Math.random) {
  const context = audio?.context;
  if (!context?.createBufferSource || context.state !== 'running' || !audio._enabled || !audio.volumes?.effects || !audio.volumes?.master || audio.disposed) return false;
  try {
    const rate = context.sampleRate, buffer = context.createBuffer(1, Math.max(1, Math.round(seconds * rate)), rate), data = buffer.getChannelData(0); let low = 0;
    for (let i = 0; i < data.length; i++) { const k = i / data.length; low = low * .96 + (random() * 2 - 1) * .2; data[i] = low * Math.min(1, k * 8) * (1 - k) ** 1.4 * (.8 + .2 * Math.sin(i / rate * 41)); }
    const source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain(), now = context.currentTime;
    source.buffer = buffer; filter.type = 'lowpass'; filter.frequency.setValueAtTime(900, now); filter.frequency.linearRampToValueAtTime(240, now + seconds); gain.gain.setValueAtTime(.3, now);
    source.connect(filter).connect(gain).connect(audio.master); audio.trackEffect?.(source);
    source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); audio.effectVoices?.delete(source); };
    source.start(now); return true;
  } catch { return false; }
}
