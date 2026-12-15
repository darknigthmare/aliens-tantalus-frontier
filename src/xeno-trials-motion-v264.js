import { getXenoTrialsArtV96, getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { XENO_TRIALS_ATTACKS_V96 } from './xeno-trials-combat-contract-v186.js';
import { getXenoTrialsAttackV147 } from './xeno-trials-signatures-v147.js';
import { getXenoTrialsRenderMetricsV110 } from './xeno-trials-scale-v110.js';
import { prepareXenoTrialsLegacyKeyV264 } from './xeno-trials-poses-v209.js';
import { getXenoTrialsPaintedNativePoseV264, getXenoTrialsPaintedEnvelopeV264,
  drawXenoTrialsPaintedFrameV264 } from './xeno-trials-painted-atlas-v264.js';

const actions = ['light', 'heavy', 'low', 'anti-air'];

// Use the exact same samples, stance height and pivots as the arena. Do not
// step, copy or reset a match to look at a technique.
function prepareKey(actor, art, metrics, images, spec) {
  const frame = getXenoTrialsPaintedNativePoseV264(actor, art, { spec });
  const image = frame && images.get(frame.path);
  const { visibleHeight } = metrics, { facing } = actor;
  if (image && image.complete !== false && image.naturalWidth === frame.sourceWidth
    && image.naturalHeight === frame.sourceHeight) {
    return {
      box: getXenoTrialsPaintedEnvelopeV264(frame, visibleHeight, facing),
      paint: ctx => drawXenoTrialsPaintedFrameV264(ctx, image, frame, { x: 0, ground: 0, visibleHeight, facing })
    };
  }
  return prepareXenoTrialsLegacyKeyV264(actor, art, images, {
    groundedHeight: metrics.height, spec, ground: 0, x: 0
  });
}

function reference(art, metrics, facing, images) {
  const image = images.get(art.path);
  const rect = art.sourceRectV209 ?? [0, 0, art.sourceWidth, art.sourceHeight];
  if (!image || image.complete === false || !(image.naturalWidth >= rect[0] + rect[2])
    || !(image.naturalHeight >= rect[1] + rect[3])) return null;
  const { width, height, pivotX, bottom, sourceFacing } = metrics;
  const flip = sourceFacing === facing ? 1 : -1;
  const x = -pivotX * width, y = -bottom * height;
  return {
    box: { left: flip === 1 ? x : -x - width, right: flip === 1 ? x + width : -x, top: -y, bottom: height + y },
    paint(ctx) {
      ctx.scale(flip, 1);
      ctx.drawImage(image, ...rect, x, y, width, height);
      return { reference: true };
    }
  };
}

export function prepareXenoTrialsMotionV264(fighter, kind, images) {
  if (!fighter || !actions.includes(kind) || !images?.get) return null;
  const { id, variant } = fighter;
  const definition = getXenoTrialsFighterV96(id);
  if (!definition || (definition.variants?.length ? !definition.variants.includes(variant) : variant != null)) return null;
  const art = getXenoTrialsArtV96(id, variant);
  const metrics = getXenoTrialsRenderMetricsV110(id, variant);
  if (!art || !metrics) return null;
  const spec = getXenoTrialsAttackV147(definition, kind, XENO_TRIALS_ATTACKS_V96[kind]);
  // The sampling boundaries stay in native seconds. The controls use the
  // same rounded millisecond readings as the command tables.
  const { startup, active, recovery } = spec;
  const times = [startup, active, recovery].map(n => Math.round(n * 1000));
  const duration = times[0] + times[1] + times[2];
  const facing = fighter.facing === -1 ? -1 : 1;
  const keys = [0, startup, startup + active].map(age => prepareKey({
    id, variant, facing, y: 0, hp: 1, attack: { kind, age, facing }
  }, art, metrics, images, spec));
  // An incomplete set must not make a neutral sprite look like an active hit.
  const illustrated = keys.every(Boolean);
  const neutral = illustrated ? null : reference(art, metrics, facing, images);
  const boxes = (illustrated ? keys : [neutral]).filter(Boolean).map(key => key.box);
  const left = Math.min(0, ...boxes.map(b => b.left)), right = Math.max(0, ...boxes.map(b => b.right));
  const top = Math.max(1, ...boxes.map(b => b.top)), bottom = Math.max(0, ...boxes.map(b => b.bottom));
  function phaseAt(ms) {
    if (!Number.isFinite(ms) || ms < 0 || ms >= duration) return -1;
    return ms < times[0] ? 0 : ms < times[0] + times[1] ? 1 : 2;
  }
  return Object.freeze({
    illustrated, duration, times: Object.freeze(times), cost: spec.cost, phaseAt,
    draw(context, ms) {
      const phase = phaseAt(ms);
      if (phase < 0 || !context?.canvas) return null;
      const { width, height } = context.canvas;
      context.clearRect(0, 0, width, height);
      const key = illustrated ? keys[phase] : neutral;
      if (!key) return null;
      // Keep one projection for the whole motion, even on a low strike.
      const scale = Math.min(width * .94 / (right - left), height * .89 / (top + bottom));
      const x = (width - (left + right) * scale) / 2;
      const y = height * .95 - bottom * scale;
      context.save();
      try {
        context.fillStyle = phase === 1 ? '#f6bc55' : '#7bb7a4';
        context.fillRect(0, y, width, 1.5);
        context.fillRect(x - 1, y, 2, 8);
        context.translate(x, y);
        context.scale(scale, scale);
        return key.paint(context);
      } finally { context.restore(); }
    }
  });
}
