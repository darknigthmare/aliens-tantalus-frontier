// V188 — mission pictures loaded when they are needed instead of all at once.
// The engine keeps its `images` Map; entries declared with `defer()` hold an Image with no
// source until something asks for them (`get`, i.e. the first draw) or until `warm()` prepares
// them ahead (next zone, hazards and vehicle of the mission). `release()` gives the decoded
// picture back and leaves the entry ready to load again. The files, the keys and the order of
// the Map are unchanged; the engine already draws a fallback while a picture is not ready.
const createImage = () => { const image = new globalThis.Image(); image.decoding = 'async'; return image; };

export class MissionImageStoreV188 extends Map {
  defer(key, path, { decorate = null } = {}) {
    if (this.has(key)) return super.get(key);
    const image = createImage(); decorate?.(image); super.set(key, image);
    (this.deferredV188 ||= new Map()).set(key, { path, decorate, started: false, usedAt: 0 }); return image;
  }
  start(key, entry, image) {
    entry.started = true; image.src = entry.path;
    // Decode before the first draw, off the drawing path.
    try { image.decode?.()?.catch?.(() => {}); } catch { /* the draw decodes it */ }
  }
  get(key) {
    const image = super.get(key), entry = this.deferredV188?.get(key);
    if (entry && image) { entry.usedAt = this.clockV188 || 0; if (!entry.started) this.start(key, entry, image); }
    return image;
  }
  set(key, value) { this.deferredV188?.delete(key); return super.set(key, value); }
  delete(key) { this.deferredV188?.delete(key); return super.delete(key); }
  warm(keys) { let started = 0; for (const key of keys) { const entry = this.deferredV188?.get(key); if (entry && !entry.started) { this.start(key, entry, super.get(key)); started++; } if (entry) entry.usedAt = this.clockV188 || 0; } return started; }
  release(key) {
    const entry = this.deferredV188?.get(key); if (!entry?.started) return false;
    const image = createImage(); entry.decorate?.(image); entry.started = false; super.set(key, image); this.releasesV188 = (this.releasesV188 || 0) + 1; return true;
  }
  /** Releases the started entries of `keys` left unused for `seconds`. */
  releaseIdle(keys, seconds) { let count = 0; for (const key of keys) { const entry = this.deferredV188?.get(key); if (entry?.started && (this.clockV188 || 0) - entry.usedAt > seconds && this.release(key)) count++; } return count; }
  report() {
    let ready = 0, decodedBytes = 0, cold = 0;
    for (const [key, image] of this.entries()) { const entry = this.deferredV188?.get(key); if (entry && !entry.started) cold++; if (image?.complete && image.naturalWidth > 0) { ready++; decodedBytes += image.naturalWidth * image.naturalHeight * 4; } }
    return { total: this.size, ready, cold, decodedMB: Math.round(decodedBytes / 1048576), releases: this.releasesV188 || 0 };
  }
}

// Large sheets only some missions show. Everything else (operator, props, doors, effects) stays loaded at start.
const ON_DEMAND = /\/(?:hazards|vehicles|tools|ship-animals)\/|\/tantalus-mission-(?:far|mid|foreground)\.png$|\/openai\/(?:human-factions|synthetic-android|pathogen-fauna|neuro-xeno)-animation-sheet\.png$/;
export const loadsOnDemandV188 = path => ON_DEMAND.test(String(path || ''));
export function createMissionImageStoreV188(assets, createEager) {
  const store = new MissionImageStoreV188();
  for (const [key, path] of Object.entries(assets)) if (loadsOnDemandV188(path)) store.defer(key, path); else store.set(key, createEager(path));
  return store;
}
