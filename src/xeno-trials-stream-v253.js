import { getXenoTrialsArtV96 } from './xeno-trials-data-v96.js';
import { getXenoReferenceAnimationV252, isXenoReferenceAnimationReadyV252 } from './xeno-reference-animation-v252.js';
import { getXenoReferenceActionsV253 } from './xeno-reference-actions-v253.js';

/** The director owns spawning. Keep the two current contacts, the next slot
 * (next opening group in an intermission) and bodies still falling on screen.
 * Only a missing live neutral can suspend time. A late optional decode can
 * never change combat, re-admit a retired body or refill a stopped runtime. */
export function createXenoTrialsStreamV253(protocol,images,loadImage) {
  if (!protocol?.escapeV252 && !protocol?.referenceV253) return null;
  let previous = '', stopped = false, required = [];
  const residents = new Map(), pending = new Map(), failed = new Set();
  function request(asset, url = asset.path) {
    const path = asset.path;
    if (pending.has(path) || failed.has(path) || images.has(path)) return;
    const job = Promise.resolve().then(() => !stopped && residents.has(path) ? loadImage(url) : null)
      .then(image => {
        if (stopped || !residents.has(path)) return;
        if (isXenoReferenceAnimationReadyV252(image,asset)) images.set(path,image);
        else failed.add(path);
      }).catch(() => { if (!stopped && residents.has(path)) failed.add(path); })
      .finally(() => pending.delete(path));
    pending.set(path,job);
  }
  function update(match,ghosts) {
    if (stopped) return;
    const state = match.hordeV180;
    const key = [state.serial,state.totalKills,state.phase,state.wave,ghosts.length,match.phase].join('/');
    if (key === previous) return;
    previous = key;
    const active = match.fighters.map(f => getXenoTrialsArtV96(f.id,f.variant));
    const needed = new Map();
    function include(art) {
      const motion = getXenoReferenceAnimationV252(art);
      if (!motion) return;
      for (const asset of [art,motion,getXenoReferenceActionsV253(art)]) needed.set(asset.path,asset);
    }
    active.forEach(include);
    required = active.filter(art => needed.has(art.path)).map(art => art.path);
    for (const {fighter} of ghosts) include(getXenoTrialsArtV96(fighter.id,fighter.variant));
    const between = state.phase === 'intermission';
    const wave = protocol.waves[state.wave - (between ? 0 : 1)];
    if (!match.result && wave) {
      const start = between ? 0 : state.waveSpawned;
      for (const slot of wave.enemySlotsV186.slice(start,start + (between ? wave.concurrent : 1)))
        include(getXenoTrialsArtV96(slot.fighterId));
    }
    for (const path of residents.keys()) if (!needed.has(path)) {
      residents.delete(path); images.delete(path); failed.delete(path);
    }
    for (const [path,asset] of needed) if (!residents.has(path)) {
      residents.set(path,asset);
      request(asset);
    }
  }
  const missing = () => [...new Set(required.filter(path => failed.has(path)))];
  const waiting = () => required.some(path => !images.has(path) && !failed.has(path));
  // Only an explicit resume retries a missing body. Keep every other image
  // and do not refetch failed cosmetic sheets or future contacts.
  function retryMissing() {
    if (stopped) return false;
    const paths = missing().filter(path => !pending.has(path));
    for (const path of paths) {
      failed.delete(path);
      // Chromium can reuse a decoded, wrong-sized PNG even after a second
      // Image request. Refresh this URL only, keeping the canonical map key.
      request(residents.get(path),`${path}?retry=${Date.now()}`);
    }
    return paths.length > 0;
  }
  return {
    update, missing, waiting, retryMissing,
    view:() => ({ waiting:waiting(), pending:pending.size, failed:failed.size,
      loaded:[...residents.keys()].filter(path => images.has(path)) }),
    stop() {
      stopped = true;
      for (const path of residents.keys()) images.delete(path);
      residents.clear(); failed.clear(); pending.clear(); required = [];
    }
  };
}
