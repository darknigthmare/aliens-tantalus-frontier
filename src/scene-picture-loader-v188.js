// V188 — loads the pictures of a dialog scene (content-gap-ui-v188 `loader` contract: draw / preload / subscribe) and
// repaints it when they are all there. `sources(slot)` lists the files, `paint(ctx, slot, images, language)` composes
// them on a 1280 × 560 stage. Until then the frame is dark: no half scene, no label.
const waiting = () => {};
export const SCENE_STAGE_V188 = Object.freeze({ width: 1280, height: 560 });
export class ScenePictureLoaderV188 {
  constructor({ sources, paint, extra = null, ImageCtor = null }) { Object.assign(this, { sources, paint, extra, ImageCtor, images: {}, listeners: new Set() }); }
  subscribe(slot, repaint) { const entry = { slot, repaint }; this.listeners.add(entry); return () => this.listeners.delete(entry); }
  notify() { for (const { slot, repaint } of this.listeners) if (this.ready(slot)) repaint(); }
  ready(slot) { const list = this.sources(slot); return Boolean(list?.length) && list.every(src => { const image = this.images[src]; return image?.complete && image.naturalWidth > 0; }) && (!this.extra || this.extra(slot)); }
  preload(slots = []) {
    const Ctor = this.ImageCtor || globalThis.Image; if (!Ctor) return;
    for (const slot of slots) {
      for (const src of this.sources(slot) || []) { if (this.images[src]) continue; const image = this.images[src] = new Ctor(); image.onload = () => this.notify(); image.onerror = waiting; image.src = src; }
      if (this.extra && globalThis.document && !this.extra(slot)) { let tries = 60; const again = () => { if (this.extra(slot)) this.notify(); else if (tries-- > 0) setTimeout(again, 100); }; again(); } // a painted person takes a moment more
    }
  }
  draw(ctx, slot, width, height, { language = 'fr' } = {}) {
    if (!ctx?.fillRect) return false;
    const { width: W, height: H } = SCENE_STAGE_V188, scale = Math.max(width / W, height / H);
    ctx.save();
    try {
      ctx.fillStyle = '#060b0d'; ctx.fillRect(0, 0, width, height);
      ctx.translate((width - W * scale) / 2, (height - H * scale) / 2); ctx.scale(scale, scale);
      if (this.ready(slot)) this.paint(ctx, slot, this.images, language);
    } finally { ctx.restore(); }
    return true;
  }
}
