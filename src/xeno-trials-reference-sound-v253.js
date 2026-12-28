import { XENO_REFERENCE_ASSETS_V251 } from './xeno-reference-assets-v251.js';

export const XENO_REFERENCE_SOUNDS_V253 = Object.freeze(Object.fromEntries(
  ['servo','coil','charge','royal','wing','dive'].map(id => [id, '/assets/audio/sfx/xeno-' + id + '-v253.wav'])));
const families = new Map(XENO_REFERENCE_ASSETS_V251.map(({slug,series}) => {
  const keys = slug.startsWith('robot-xeno-') ? ['servo'] : slug.endsWith('serpentine') ? ['coil']
    : ['xeno-elephant','dinho-variant'].includes(slug) ? ['charge']
    : slug.startsWith('xeno-flying-') ? ['wing','dive']
    : slug === 'queen-four-wings-flying' ? ['wing','dive','royal']
    : ['mother-xeno','red-devil-xeno','king-red-xeno'].includes(slug) ? ['royal'] : ['coil'];
  return ['reference-v' + series + '-' + slug,keys];
}));
const specimens = new Map([...families.keys()].map(id => [id.replace('reference-','pose-'),{id}]));

export function getXenoReferenceSoundPathsV253(id) {
  return (families.get(id) || []).map(key => XENO_REFERENCE_SOUNDS_V253[key]);
}
export function getXenoReferenceCueV253(fighters,event) {
  if (!Array.isArray(fighters) || event?.type !== 'attack') return null;
  const actor = fighters.find(f => f.side === event.side
    && (!event.attackerInstanceV180 || (f.instanceIdV180 || f.side) === event.attackerInstanceV180));
  return attackCue(actor?.id,event.kind);
}
function attackCue(id,kind) {
  const keys = families.get(id);
  if (!keys) return null;
  if (kind === 'air-dive-v252' && keys.includes('dive')) return 'dive';
  return keys.includes('royal') ? 'royal' : keys[0];
}

/** No queued playback. A decode only prepares a later live observation. */
export function createXenoReferenceSoundBankV253(fetchAudio = globalThis.fetch?.bind(globalThis)) {
  const attempted = new Set(), buffers = new Map(), played = {};
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  let closed = false;
  function warm(context,fighters) {
    if (closed || !fetchAudio || !context?.decodeAudioData || !context.createBufferSource || !Array.isArray(fighters)) return;
    for (const actor of fighters) for (const key of families.get(actor.id) || []) {
      if (attempted.has(key)) continue;
      attempted.add(key);
      void (async () => {
        const response = await fetchAudio(XENO_REFERENCE_SOUNDS_V253[key],{ signal:controller?.signal });
        if (closed || !response.ok) return;
        const data = await response.arrayBuffer();
        if (closed || !data.byteLength || data.byteLength > 65536) return;
        const audio = await context.decodeAudioData(data);
        if (!closed && audio?.duration > 0 && audio.duration <= 1) buffers.set(key,audio);
      })().catch(() => {}); // optional sample, procedural contact stays available
    }
  }
  function travel(fighters) {
    for (const actor of fighters || []) {
      if (actor.hp <= 0 || actor.attack || actor.guard || actor.stun > 0 || actor.hitFlash > 0) continue;
      const key = families.get(actor.id)?.[0];
      if (!key || !buffers.has(key)) continue;
      if (key === 'wing' || key !== 'royal' && (Boolean(actor.previousInput?.left) !== Boolean(actor.previousInput?.right))) return key;
    }
    return null;
  }
  return {warm,travel,buffer:key => buffers.get(key),heard(key) { played[key] = (played[key] || 0) + 1; },
    view:() => ({ loaded:buffers.size, played:{...played} }),
    stop() { closed = true; controller?.abort(); buffers.clear(); attempted.clear(); } };
}

/** BIOFORGE owns its session and borrows only the unlocked effects bus.
 * The warning belongs to the first windup frame, even if a hit interrupts
 * the lunge. A late decode can only serve a future warning. */
export function createXenoLabSoundsV253(audio,fetchAudio) {
  const bank = createXenoReferenceSoundBankV253(fetchAudio), warmed = new Set(), voices = new Set();
  let next = 0, closed = false;
  function observe(actor,wasWinding,now) {
    const specimen = specimens.get(actor.profileId);
    if (closed || !specimen || !actor.alive || !audio?.enabled || audio.disposed || !audio.volumes?.master
      || !audio.volumes.effects || audio.context?.state !== 'running' || !audio.master || !audio.trackEffect) return;
    if (!warmed.has(specimen)) {
      warmed.add(specimen);
      bank.warm(audio.context,[specimen]);
    }
    if (wasWinding || !(actor.attackWindupClock>0 || actor.attacking) || now<next || voices.size>=3) return;
    const buffer = bank.buffer(attackCue(specimen.id));
    if (!buffer) return;
    try {
      const source = audio.context.createBufferSource();
      source.buffer = buffer;
      source.connect(audio.master);
      source.addEventListener('ended',()=>voices.delete(source),{once:true});
      audio.trackEffect(source);
      source.start();
      voices.add(source); next = now + .18;
    } catch {} // No audio failure can interrupt the laboratory simulation.
  }
  function pause() {
    for (const voice of voices) { try { voice.stop(); } catch {} }
    voices.clear();
  }
  return {observe,pause,stop() { closed = true; pause(); bank.stop(); }};
}
