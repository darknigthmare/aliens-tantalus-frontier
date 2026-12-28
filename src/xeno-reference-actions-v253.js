import { getXenoReferenceAnimationV252, XENO_REFERENCE_ANIMATIONS_V252,
  isXenoReferenceAnimationReadyV252 } from './xeno-reference-animation-v252.js';
import { XENO_REFERENCE_ACTION_DATA_V253, XENO_FOLDED_FLIGHT_DATA_V253 } from './xeno-reference-action-data-v253.js';

export const XENO_REFERENCE_ACTION_ROOT_V253 = '/assets/openai/sprites/reference-actions-v253/';
const names = ['windup','surge','contact','recovery','raise','brace','recoil','stagger','yield','buckle','fall','down'];
const foldedNames = [...names,'lift','tuck','hover','descend'];
const motions = new Map(XENO_REFERENCE_ANIMATIONS_V252.map(row => [row.slug,row]));
const clamp = p => Math.max(0,Math.min(1,p));
const pad = 4;
const overlaps = ([x,y,w,h],[l,t,a,b]) => x < l+a && l < x+w && y < t+b && t < y+h;

/** Every action was authored facing left, including the frontal royal attacks.
 * The fifth field is the anatomical anchor, in pixels from the left of the cell.
 * One scale for all twelve beats keeps the body low as it hits the ground. */
export function createXenoReferenceActionsV253(row) {
  return makeSheet(row,false);
}
function makeSheet(row,folded) {
  const motion = motions.get(row?.slug);
  const labels = folded ? foldedNames : names;
  const fail = () => { throw new Error('Invalid V253 action sheet ' + row?.slug); };
  if (!motion || (folded ? motion.kind !== 'flight' :
    row.motionSha256 !== motion.sha256 || row.sourcePoseSha256 !== motion.sourcePoseSha256)
    || !/^[0-9a-f]{64}$/.test(row.sha256) || !Array.isArray(row.cells) || row.cells.length !== labels.length
    || ![row.width,row.height].every(n => Number.isInteger(n) && n > 0 && n <= 2048)) fail();
  const frames = [];
  for (const [index,cell] of row.cells.entries()) {
    if (!Array.isArray(cell) || cell.length !== 5 || !cell.every(Number.isInteger)) fail();
    const [x,y,w,h,anchor] = cell, rect = Object.freeze([x,y,w,h]);
    if (x < 0 || y < 0 || w <= pad*2 || h <= pad*2 || x+w > row.width || y+h > row.height
      || anchor <= pad || anchor >= w-pad || frames.some(other => overlaps(rect,other.rect))) fail();
    frames.push(Object.freeze({ id:labels[index], index, rect, anchor }));
  }
  const stature = Math.max(...frames.filter(f => f.index<8 || f.index>=12).map(frame => frame.rect[3])) - pad*2;
  const extent = Math.max(...frames.flatMap(({rect,anchor}) => [anchor-pad,rect[2]-pad-anchor])) / stature;
  return Object.freeze({ slug:row.slug, profileId:motion.profileId, sourcePoseSha256:motion.sourcePoseSha256,
    motionSha256:motion.sha256, sha256:row.sha256, path:XENO_REFERENCE_ACTION_ROOT_V253 + row.slug + (folded ? '-folded.webp' : '.webp'),
    sourceWidth:row.width, sourceHeight:row.height, sourceFacing:-1, stature, extent, frames:Object.freeze(frames) });
}
export const XENO_REFERENCE_ACTIONS_V253 = Object.freeze(XENO_REFERENCE_ACTION_DATA_V253.map(createXenoReferenceActionsV253));
const sheets = new Map(XENO_REFERENCE_ACTIONS_V253.map(sheet => [sheet.profileId,sheet]));
if (sheets.size !== motions.size || sheets.size !== XENO_REFERENCE_ACTIONS_V253.length) throw new Error('Incomplete V253 action roster');
export const XENO_LAB_FLIGHT_V253 = Object.freeze(XENO_FOLDED_FLIGHT_DATA_V253.map(row => makeSheet(row,true)));
const foldedWings = new Map(XENO_LAB_FLIGHT_V253.map(sheet => [sheet.profileId,sheet]));
export function getXenoLabFlightV253(definition) {
  return foldedWings.get(getXenoReferenceAnimationV252(definition)?.profileId) || null;
}

export function getXenoReferenceActionsV253(definition) {
  return sheets.get(getXenoReferenceAnimationV252(definition)?.profileId) || null;
}
export function getXenoReferenceActionPathsV253(definition = null) {
  return definition ? [getXenoReferenceActionsV253(definition)?.path].filter(Boolean) : XENO_REFERENCE_ACTIONS_V253.map(a => a.path);
}
export function hasXenoReferenceActionsV253(definition,images) {
  const sheet = getXenoReferenceActionsV253(definition);
  return Boolean(sheet && isXenoReferenceAnimationReadyV252(images?.get(sheet.path),sheet));
}

/** Read the combat clock, never elapsed wall time. Impact is tied to the
 * engine's active interval. Descent input in flight is not a guard. */
export function sampleXenoReferenceActionV253(actor,{spec,cue,reducedMotion=false} = {}) {
  if (!actor) return null;
  const p = Number.isFinite(cue?.progress) ? clamp(cue.progress) : 0;
  if (actor.hp <= 0 || actor.alive === false || cue?.state === 'ko') {
    const progress = reducedMotion || cue?.state !== 'ko' ? 1 : p;
    return { index:8 + Math.min(3,Math.floor(progress*4)), drop:clamp(progress * 1.4) ** 2 };
  }
  const inPain = actor.stun > 0 || actor.hitFlash > 0 || cue?.state === 'guard-break';
  if (!inPain && actor.attack) {
    const { age } = actor.attack;
    if (![spec?.startup,spec?.active,spec?.recovery].every(t => Number.isFinite(t) && t > 0)
      || !Number.isFinite(age) || age < 0 || age >= spec.startup + spec.active + spec.recovery) return null;
    const index = age < spec.startup ? (reducedMotion || age < spec.startup * .54 ? 0 : 1)
      : age < spec.startup + spec.active ? 2 : 3;
    return { index };
  }
  if (inPain || ['hurt','recover'].includes(cue?.state)) return { index:reducedMotion || p >= .42 || cue?.state === 'recover' ? 7 : 6 };
  if (actor.guard && !(actor.y > 0)) return { index:reducedMotion || cue?.state !== 'guard' || p >= .55 ? 5 : 4 };
  return null;
}

export function sampleXenoLabActionV253(actor,reducedMotion) {
  const hurt = Math.max(actor.hurtClock || 0,actor.staggerClock || 0,actor.v52HurtClock || 0);
  if (hurt > 0) return { index:!reducedMotion && hurt > .09 ? 6 : 7 };
  if (actor.attackWindupClock > 0) return { index:reducedMotion || actor.attackWindupClock > .11 ? 0 : 1 };
  if (actor.attacking || actor.attackAnimationClock > .16) return { index:2 };
  if (actor.attackAnimationClock > 0) return { index:3 };
  return null;
}

export function drawXenoReferenceActionV253(ctx,definition,images,pose,options = {}) {
  if (!pose) return false;
  const sheet = options.folded ? getXenoLabFlightV253(definition) : getXenoReferenceActionsV253(definition);
  const image = sheet && images?.get(sheet.path);
  const frame = sheet?.frames[pose.index];
  const { x, y, height = definition?.renderHeight, facing = -1, floor = y } = options;
  if (!frame || !isXenoReferenceAnimationReadyV252(image,sheet)
    || ![x,y,height,floor].every(Number.isFinite) || height <= 0) return false;
  const sourceScale = height / definition.sourceHeight, bounds = definition.alphaBounds;
  const scale = (bounds[3] - bounds[1]) * sourceScale / sheet.stature;
  const offset = options.anchor === 'opaque-bottom' ? 0 : (bounds[3] - definition.pivot.y * definition.sourceHeight) * sourceScale;
  const bottom = y + offset + Math.max(0,floor-y-offset) * (pose.drop || 0);
  const flip = facing === 1 ? -1 : 1, [,,w,h] = frame.rect;
  const left = (pad - frame.anchor) * scale, right = (w-pad-frame.anchor) * scale;
  ctx.save();
  ctx.translate(x,bottom); ctx.scale(flip,1);
  ctx.drawImage(image,...frame.rect,-frame.anchor * scale,(pad-h) * scale,w * scale,h * scale);
  ctx.restore();
  return { referenceActionV253:{ path:sheet.path,profileId:sheet.profileId,frameId:frame.id,
    sourcePoseSha256:sheet.sourcePoseSha256, index:pose.index, canonExact:false,
    bounds:{ left:x + Math.min(left * flip,right * flip), right:x + Math.max(left * flip,right * flip),
      top:bottom - (h-2*pad) * scale,bottom } } };
}
