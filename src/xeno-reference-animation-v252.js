import { XENO_REFERENCE_ASSETS_V251 } from './xeno-reference-assets-v251.js';
import { XENO_REFERENCE_ANIMATION_DATA_V252 } from './xeno-reference-animation-data-v252.js';
import { resolveSpriteDrawableV134 } from './sprite-alpha-policy-v134.js';

export const XENO_REFERENCE_ANIMATION_ROOT_V252 = '/assets/openai/sprites/reference-motion-v252/';
const sources = new Map(XENO_REFERENCE_ASSETS_V251.map(source => [`pose-v${source.series}-${source.slug}`, source]));
const flyers = new Set(['xeno-flying-azure', 'xeno-flying-crown', 'queen-four-wings-flying']);
const serpents = new Set(['xeno-serpentine', 'xeno-albino-serpentine', 'queen-xeno-serpentine', 'xeno-praetorian-serpentine']);
const quadrupeds = new Set(['xeno-elephant', 'dinho-variant']);
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
};
const positive = value => Number.isFinite(value) && value > 0;
const hash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
function motionStyle(slug) {
  if (flyers.has(slug)) return { kind: 'flight', fps: slug === 'queen-four-wings-flying' ? 3.2 : slug === 'xeno-flying-azure' ? 6 : 4.5,
    stride: 0, label: 'Vol : quatre poses alaires adaptées' };
  if (serpents.has(slug)) return { kind: 'serpentine', fps: 5, stride: .52, label: 'Ondulation : quatre poses adaptées' };
  if (slug === 'robot-xeno-ivory') return { kind: 'servo-quadruped', fps: 6, stride: .82, label: 'Marche quadrupède mécanique : quatre poses adaptées' };
  if (quadrupeds.has(slug)) return { kind: 'quadruped', fps: 6, stride: .88, label: 'Marche quadrupède : quatre poses adaptées' };
  if (slug.startsWith('robot-xeno-')) return { kind: 'servo', fps: 7, stride: .62, label: 'Marche mécanique : quatre poses adaptées' };
  return { kind: 'biped', fps: 7, stride: .70, label: 'Marche bipède : quatre poses adaptées' };
}

/** Atlas geometry is measured, not inferred from a generated grid. */
export function createXenoReferenceAnimationV252(input) {
  const row = JSON.parse(JSON.stringify(input)), source = sources.get(row?.profileId);
  const fail = reason => { throw new Error(`Invalid reference motion V252: ${row?.slug || 'unknown'} / ${reason}`); };
  if (!source || row.slug !== source.slug || row.sourcePoseSha256 !== source.sha256) fail('source identity');
  if (row.path !== `${XENO_REFERENCE_ANIMATION_ROOT_V252}${row.slug}.png` || !hash(row.sha256)) fail('atlas identity');
  if (![row.sourceWidth, row.sourceHeight].every(n => Number.isInteger(n) && n > 0)
    || row.sourceWidth * row.sourceHeight > 16777216 || row.sourceFacing !== source.sourceFacing || !positive(row.referenceHeight)) fail('geometry');
  if (!Array.isArray(row.frames) || row.frames.length !== 4 || new Set(row.frames.map(frame => frame.id)).size !== 4) fail('four distinct poses');
  for (const [index, frame] of row.frames.entries()) {
    if (frame.id !== `motion-${index}` || !Array.isArray(frame.rect) || frame.rect.length !== 4 || !frame.rect.every(Number.isInteger)) fail('frame');
    const [x,y,w,h] = frame.rect, b = frame.alphaBounds, p = frame.pivot;
    if (x < 0 || y < 0 || w <= 0 || h <= 0 || x + w > row.sourceWidth || y + h > row.sourceHeight) fail('rectangle');
    if (!Array.isArray(b) || b.length !== 4 || !b.every(Number.isInteger)
      || b[0] <= 0 || b[1] <= 0 || b[2] <= b[0] || b[3] <= b[1] || b[2] >= w || b[3] >= h) fail('alpha margins');
    if (!p || ![p.x,p.y].every(n => Number.isFinite(n) && n >= 0 && n <= 1)
      || p.x * w < b[0] || p.x * w > b[2]) fail('pivot');
    if (flyers.has(row.slug) ? p.y * h <= b[1] || p.y * h >= b[3] : Math.abs(p.y * h - b[3]) > 1e-5) fail('support');
    if (row.frames.slice(0,index).some(other => {
      const [xx,yy,ww,hh] = other.rect; return x < xx + ww && x + w > xx && y < yy + hh && y + h > yy;
    })) fail('overlapping frames');
  }
  if (Math.abs(row.referenceHeight - Math.max(...row.frames.map(frame => frame.alphaBounds[3] - frame.alphaBounds[1]))) > 1e-5) fail('reference height');
  return freeze({ ...row, ...motionStyle(row.slug), canonExact: false, geometryStatus: 'measured-alpha-envelope', animationStatus: 'four-pose-adaptation' });
}
export const XENO_REFERENCE_ANIMATIONS_V252 = freeze(XENO_REFERENCE_ANIMATION_DATA_V252.map(createXenoReferenceAnimationV252));
if (new Set(XENO_REFERENCE_ANIMATIONS_V252.map(row => row.profileId)).size !== XENO_REFERENCE_ANIMATIONS_V252.length) throw new Error('Duplicate V252 motion identity');
const animations = new Map(XENO_REFERENCE_ANIMATIONS_V252.map(row => [row.profileId,row]));
function sameSource(definition,animation) {
  const source = sources.get(animation?.profileId);
  return Boolean(source && definition && (definition.profileId || definition.id) === animation.profileId
    && definition.sha256 === source.sha256 && animation.sourcePoseSha256 === source.sha256 && definition.path === source.path
    && definition.sourceWidth === source.sourceWidth && definition.sourceHeight === source.sourceHeight
    && definition.sourceFacing === source.sourceFacing && definition.pivot?.x === source.pivot.x && definition.pivot?.y === source.pivot.y
    && Array.isArray(definition.alphaBounds) && definition.alphaBounds.length === 4
    && definition.alphaBounds.every((n,index) => n === source.alphaBounds[index]));
}
export function getXenoReferenceAnimationV252(definition) {
  const row = animations.get(definition?.profileId || definition?.id);
  return row && sameSource(definition,row) ? row : null;
}
export function getXenoReferenceAnimationPathsV252(definition = null) {
  return definition ? [getXenoReferenceAnimationV252(definition)?.path].filter(Boolean) : XENO_REFERENCE_ANIMATIONS_V252.map(row => row.path);
}

/** Renderer-owned observation only: repeated draws, pauses and teleports spend no travel. */
export function createXenoReferenceMotionTrackerV252() {
  const states = new WeakMap();
  return (actor,timeSeconds,{ context = '', enabled = true, stature = 180, stride = .7 } = {}) => {
    if (!actor || ![actor.x,actor.y,timeSeconds].every(Number.isFinite)) return null;
    const old = states.get(actor), time = Math.max(0,timeSeconds), same = old?.context === context && time >= old.time;
    if (same && time === old.time) return old;
    const dt = same ? time - old.time : 0, dx = same ? actor.x - old.x : 0;
    const continuous = dt > 0 && dt <= .5 && Math.abs(dx) <= Math.max(4,800 * dt)
      && Math.abs(actor.y - old.y) <= Math.max(4,800 * dt);
    const distance = (same ? old.distance : 0) + (enabled && continuous ? Math.abs(dx) : 0);
    const state = Object.freeze({ context, time, x:actor.x, y:actor.y, distance,
      cycles: distance / Math.max(24,stature * stride), moving: Boolean(enabled && continuous && Math.abs(dx) > 1e-7) });
    states.set(actor,state); return state;
  };
}
export function sampleXenoReferenceFrameV252(animation,actor,timeSeconds,options = {}) {
  if (!animation || !Number.isFinite(timeSeconds) || timeSeconds < 0) return null;
  let index = 0;
  if (!options.reducedMotion && options.enabled !== false && actor?.hp !== 0 && actor?.alive !== false) {
    if (animation.kind === 'flight') {
      const air = options.airAttack;
      if (air && ['windup','dive','recovery'].includes(air.phase) && Number.isFinite(air.progress)) {
        index = air.phase === 'windup' ? 0 : air.phase === 'dive' ? 1 + Math.min(1,Math.floor(Math.max(0,air.progress) * 2)) : 3;
      } else index = Math.floor(timeSeconds * animation.fps) % 4;
    } else if (options.motion?.moving && !options.attacking && !(actor?.stun > 0) && !actor?.attacking) index = Math.floor(options.motion.cycles * 4 + 1e-9) % 4;
  }
  return animation.frames[index];
}

export function isXenoReferenceAnimationReadyV252(image,animation) {
  return Boolean(animation && image?.complete !== false && Number(image?.naturalWidth || image?.width) === animation.sourceWidth
    && Number(image?.naturalHeight || image?.height) === animation.sourceHeight);
}
const attempts = new WeakMap();
const browserLoad = path => new Promise((resolve,reject) => {
  if (typeof globalThis.Image !== 'function') { reject(new Error('Image unavailable')); return; }
  const image = new globalThis.Image(); image.onload = () => resolve(image); image.onerror = reject; image.src = path;
});
/** An optional atlas failure leaves the admitted original pose available. */
export function requestXenoReferenceAnimationV252(images,definition,loadImage = browserLoad,isActive = () => true) {
  return requestXenoReferenceSheetV253(images,getXenoReferenceAnimationV252(definition),loadImage,isActive);
}
export function requestXenoReferenceSheetV253(images,animation,loadImage = browserLoad,isActive = () => true) {
  if (!animation || !images?.get || !images?.set || images.has(animation.path)) return Promise.resolve(false);
  let paths = attempts.get(images); if (!paths) { paths = new Map(); attempts.set(images,paths); }
  if (paths.has(animation.path)) return paths.get(animation.path);
  const pending = Promise.resolve().then(() => isActive() ? loadImage(animation.path) : null).then(image => {
    if (!isActive() || !isXenoReferenceAnimationReadyV252(image,animation)) return false;
    images.set(animation.path,image); return true;
  }).catch(() => false);
  paths.set(animation.path,pending); return pending;
}

/** Preserve opaque stature with a uniform scale; the union owns visual framing,
 * never the unchanged collision body. Different poses cannot shrink the actor. */
export function getXenoReferenceFrameLayoutV252(definition,animation,frame,options = {}) {
  if (!sameSource(definition,animation) || !animation?.frames.includes(frame) || !positive(options.height ?? definition?.renderHeight)) return null;
  const height = options.height ?? definition.renderHeight, sourceScale = height / definition.sourceHeight;
  const source = sources.get(animation.profileId), b = source.alphaBounds, p = source.pivot;
  const scale = (b[3] - b[1]) * sourceScale / (frame.alphaBounds[3] - frame.alphaBounds[1]);
  if (!positive(scale) || ![options.x,options.y].every(Number.isFinite)) return null;
  const [, ,w,h] = frame.rect, anchor = frame.pivot, a = frame.alphaBounds;
  const y = options.y - (options.anchor === 'opaque-bottom' ? (b[3] / source.sourceHeight - p.y) * height : 0);
  const flip = (options.facing === -1 ? -1 : 1) * animation.sourceFacing;
  const left = (a[0] - anchor.x * w) * scale, right = (a[2] - anchor.x * w) * scale;
  return { scale,x:options.x,y,flip,destination:[-anchor.x * w * scale,-anchor.y * h * scale,w * scale,h * scale],
    bounds:{left:options.x + Math.min(left * flip,right * flip),right:options.x + Math.max(left * flip,right * flip),
      top:y + (a[1] - anchor.y * h) * scale,bottom:y + (a[3] - anchor.y * h) * scale} };
}
export function getXenoReferenceAnimationEnvelopeV252(definition,options = {}) {
  const animation = getXenoReferenceAnimationV252(definition);
  if (!animation) return null;
  const bounds = animation.frames.map(frame => getXenoReferenceFrameLayoutV252(definition,animation,frame,
    {x:0,y:0,facing:definition.sourceFacing,...options})?.bounds);
  if (bounds.some(value => !value)) return null;
  return {left:Math.min(...bounds.map(value=>value.left)),right:Math.max(...bounds.map(value=>value.right)),
    top:Math.min(...bounds.map(value=>value.top)),bottom:Math.max(...bounds.map(value=>value.bottom))};
}
export function drawXenoReferenceFrameV252(ctx,definition,images,frame,options = {}) {
  const animation = getXenoReferenceAnimationV252(definition), image = animation && images?.get(animation.path);
  if (!isXenoReferenceAnimationReadyV252(image,animation)) return false;
  const layout = getXenoReferenceFrameLayoutV252(definition,animation,frame,options);
  if (!layout) return false;
  ctx.save(); ctx.translate(layout.x,layout.y); ctx.scale(layout.flip,1);
  ctx.drawImage(resolveSpriteDrawableV134(image),...frame.rect,...layout.destination); ctx.restore();
  return { referenceMotionV252:{ path:animation.path,profileId:animation.profileId,sourcePoseSha256:animation.sourcePoseSha256,
    frameId:frame.id,kind:animation.kind,bounds:layout.bounds,canonExact:false } };
}
