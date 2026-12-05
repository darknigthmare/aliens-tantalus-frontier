// Original project artwork for spec010 T012. Halloran's face is an adaptation,
// not a film likeness; CASSIUS keeps its native live eye and never becomes a face.
export const CONFRONTATION_PORTRAITS_V192 = Object.freeze([
  Object.freeze({ id:'act5-halloran-quay', slot:'confrontation-halloran-crt', portrait:'crt-bust',
    path:'/assets/story/confrontation-v192/halloran-crt.png', width:1254, height:1254, exact:false }),
  Object.freeze({ id:'station-s2-cassius', slot:'confrontation-cassius-core', portrait:'core-eye',
    path:'/assets/story/confrontation-v192/cassius-core-ring.png', width:1254, height:1254, exact:false })
]);

export function confrontationPortraitProfileV192(view) {
  return CONFRONTATION_PORTRAITS_V192.find(profile => profile.id === view?.id
    && profile.slot === view.slot && profile.portrait === view.portrait) || null;
}

/** Per-dialog ownership. Loading cannot advance an exchange or restart a clock.
 * An unmounted dialog drops handlers; an error stays on its native placeholder. */
export function createConfrontationPortraitPoolV192(view, { makeImage = () => typeof Image === 'function' ? new Image() : null,
  onReady = () => {} } = {}) {
  const profile = confrontationPortraitProfileV192(view);
  let active = true, ready = false, failed = false, image = null;
  const clearHandlers = () => { if (image) { image.onload = null; image.onerror = null; } };
  if (profile) {
    try {
      image = makeImage();
      if (image) {
        image.onload = () => {
          if (!active) return;
          ready = image.complete === true && image.naturalWidth === profile.width && image.naturalHeight === profile.height;
          failed = !ready; clearHandlers(); if (ready) onReady();
        };
        image.onerror = () => { if (!active) return; failed = true; ready = false; clearHandlers(); };
        image.decoding = 'async'; image.src = profile.path;
      }
    } catch { failed = true; clearHandlers(); }
  }
  return Object.freeze({
    get(currentView) {
      if (!active || failed || !ready || confrontationPortraitProfileV192(currentView) !== profile) return null;
      if (!image?.complete || image.naturalWidth !== profile.width || image.naturalHeight !== profile.height) return null;
      try { if (new URL(image.currentSrc || image.src, 'http://portrait.invalid').pathname !== profile.path) return null; }
      catch { return null; }
      return { image, profile };
    },
    dispose() { active = false; ready = false; clearHandlers(); image = null; }
  });
}

/** Paint one accepted image in a square. The caller still paints the live
 * CASSIUS eye underneath its transparent ring. A failed draw restores Canvas
 * state and asks the caller to paint the complete historical placeholder. */
export function drawConfrontationPortraitV192(ctx, view, pool, { x, y, size, time = 0, still = false } = {}) {
  const selected = pool?.get(view);
  if (!ctx || !selected || ![x,y,size,time].every(Number.isFinite) || size <= 0) return null;
  const {image,profile} = selected;
  ctx.save();
  try {
    ctx.beginPath(); ctx.rect(x,y,size,size); ctx.clip();
    if (profile.portrait === 'crt-bust') { ctx.fillStyle = '#0b1a12'; ctx.fillRect(x,y,size,size); }
    else {
      // The untouched PNG has a few alpha1 pixels in its empty center. Keep
      // that entire native pulse aperture out of the image compositing path.
      ctx.beginPath(); ctx.rect(x,y,size,size);
      ctx.arc(x+size/2,y+size/2,size*.20,0,Math.PI*2); ctx.clip('evenodd');
    }
    ctx.drawImage(image,0,0,profile.width,profile.height,x,y,size,size);
    if (profile.portrait === 'crt-bust') {
      ctx.fillStyle = 'rgba(0,0,0,.28)';
      const offset = still ? 0 : Math.floor(time * 30) % 4;
      for (let row=y+offset;row<y+size;row+=4) ctx.fillRect(x,row,size,1.5);
    }
    return {path:profile.path,slot:profile.slot,exact:false};
  } catch { return null; }
  finally { ctx.restore(); }
}
