// TR-0, local chapter only. Original project designs. No new actors, clocks,
// combat rules or persisted fields. The intact ganglion keeps its PASS8 art.
import {
  createHiveWorldSpriteLoader, preloadHiveWorldGanglionArtPass8,
  disposeHiveWorldGanglionArtPass8, drawHiveWorldGanglionArtPass8
} from './hive-world-ganglion-art-pass8.js';

import {
  HIVE_WORLD_NUCLEUS_PASS10, HIVE_WORLD_GUARDS_PASS10, drawNucleusLightPass10, drawNucleusFragmentsPass10
} from './hive-world-nucleus-pass10.js';

// Each source window includes a 12 px guard around the alpha>=128 body.
// Uniform projection preserves proportions. The nucleus pivot is the midpoint
// between its two feet on the sole line; its large rear fin is off centre.
function sprite(id, sha256, sourceRect, width = 1254, height = 1254) {
  const core = id === 'nucleus', [, , w, h] = sourceRect;
  return Object.freeze({
    path: '/assets/story/hive-world-pass9/' + id + '.png', imageKey: 'tr0:' + id + ':pass9',
    width, height, sha256, sourceRect: Object.freeze(sourceRect),
    pivot: Object.freeze(core ? [424, 857] : [w / 2, h / 2]),
    scale: (core ? 205.8 : 70.2) / (h - 24), canonExact: false
  });
}
export const HIVE_WORLD_ORGANS_PASS9 = Object.freeze({
  'ganglion-depleted': sprite('ganglion-depleted', 'b345e292ea9d6bd44b06edf3b1c1ee4693ff355dc1f16d1df259517ee7d171fc', [388, 336, 495, 572]),
  'lung-depleted': sprite('lung-depleted', '5bd49f0c94be69b02bc7a82a171b9e5bec5acfb1d2d7375c677382f2116d44c0', [378, 329, 499, 582]),
  'lung-intact': sprite('lung-intact', 'fcfe13dcd79c1b1d1edb874abdb1a9ff435f7d022a81f4959d7dbbcaf4c8d052', [382, 332, 496, 577]),
  'nucleus': sprite('nucleus', '109199ce041851ceba729b657aef60f641ef2572e01aaf73cdb445501975aa75', [86, 176, 1070, 869], 1290, 1219),
  'stomach-depleted': sprite('stomach-depleted', '2ce1d5e41a911a4b9a8793c701f2432e6f4b6ae7e88fc1517fdbbad3360a8539', [387, 335, 490, 576]),
  'stomach-intact': sprite('stomach-intact', 'eba1de7d1a5248e56f8f589fa3d173e5f5455afa61561535222286ca9c316e1c', [390, 336, 486, 574]),
  'ventricle-depleted': sprite('ventricle-depleted', 'dc9c06f63bf5fa024f9ee163381c8f63788fd1e9059250da85a785b96962a1dc', [386, 337, 500, 569]),
  'ventricle-intact': sprite('ventricle-intact', '44013bd010f3c88b4d6d76ec4723f8ac6e347bad1919adbcf7d86f1b07e8259e', [389, 338, 495, 568]),
});
const loaders = new Map([...Object.values(HIVE_WORLD_ORGANS_PASS9), ...Object.values(HIVE_WORLD_NUCLEUS_PASS10),
  ...Object.values(HIVE_WORLD_GUARDS_PASS10)]
  .map(art => [art, createHiveWorldSpriteLoader(art)]));
export function preloadHiveWorldOrgansPass9(images, options) {
  preloadHiveWorldGanglionArtPass8(images, options);
  for (const loader of loaders.values()) loader.preload(images, options);
}
export function disposeHiveWorldOrgansPass9(images) {
  disposeHiveWorldGanglionArtPass8(images);
  for (const loader of loaders.values()) loader.dispose(images);
}

const actors = new Map([
  ['eco131-target-0', { slug: 'lung', label: 'POUMON', x: 950, floorY: 355, index: 0 }],
  ['eco131-target-1', { slug: 'stomach', label: 'ESTOMAC', x: 1720, floorY: 570, index: 1 }],
  ['eco131-target-2', { slug: 'ganglion', label: 'GANGLION', x: 2460, floorY: 355, index: 2 }],
  ['eco131-target-3', { slug: 'ventricle', label: 'VENTRICULE', x: 3100, floorY: 570, index: 3 }],
  ['eco131-boss', { slug: 'nucleus', label: 'NOYAU PLANÉTAIRE', x: 3780, floorY: 570 }]
]);
const unsupported = ['deathClock', 'stunClock', 'attackWindupClock', 'attackAnimationClock',
  'supportStunV72', 'jammedClock', 'restrainedClock', 'supportSlowClockV72', 'vx', 'vy'];

function activeHive(engine) {
  return engine?.running === true && engine.ecosystemActiveV131
    && engine.campaign?.id === 'special-hive-world-v131' && engine.ecosystemV131?.operationId === 'hive-world';
}

// IDs overlap with Pangaea and the Choirs. Both the actual current actor and
// its recorded origin must agree with this chapter before selecting any art.
function recordedOwner(engine, actor, spec) {
  const state = engine.ecosystemV131, core = spec.slug === 'nucleus';
  if (!Array.isArray(state.targets) || state.targets.length !== 4 || state.complete
    || state.targets.some(done => typeof done !== 'boolean')
    || !Array.isArray(state.actors) || !Array.isArray(engine.enemies)
    || !engine.enemies.includes(actor) || engine.ecosystemActorV131?.(actor.id) !== actor
    || engine.enemies.filter(entry => entry?.id === actor.id).length !== 1) return false;
  const role = core ? 'boss' : spec.slug === 'guard' ? 'guard' : 'target';
  const matches = d => d?.id === actor.id && d.label === spec.label && d.role === role
    && d.targetIndex === spec.index && d.x === spec.x && d.floorY === spec.floorY && d.caste == null;
  const records = state.actors.filter(d => d?.id === actor.id);
  if (records.length !== 1 || !matches(records[0]) || !matches(actor.ecosystemActorV131)) return false;
  return true;
}

export function hiveWorldOrganSpritePass9(engine, actor) {
  const spec = actors.get(actor?.id);
  if (!spec || !activeHive(engine) || actor.alive !== true || actor.name !== spec.label
    || !Number.isFinite(actor.x) || actor.y + actor.h !== spec.floorY || ![-1, 1].includes(actor.facing)
    || actor.actionPhase !== 0 || actor.attacking || actor.pendingMelee || actor.dormant || actor.ventTransit
    || unsupported.some(key => (actor[key] ?? 0) !== 0)
    || !Number.isFinite(actor.health) || actor.health <= 0 || actor.health > actor.maxHealth) return null;
  const state = engine.ecosystemV131, core = spec.slug === 'nucleus';
  // Damage can push a target horizontally and leave a nonzero staggerClock
  // on these stationary enemies. Follow the actual surviving actor while
  // its body still overlaps its authored position. Never move it back.
  if (actor.health === actor.maxHealth && actor.staggerClock) return null;
  if (core || actor.health === actor.maxHealth ? actor.x !== spec.x : Math.abs(actor.x - spec.x) >= actor.w)
    return null;
  if (!recordedOwner(engine, actor, spec) || state.bossDefeated) return null;
  if (core) {
    if (actor.w !== 170 || actor.h !== 210 || actor.maxHealth !== 540 || !actor.isBoss
      || !Number.isFinite(actor.windup) || actor.windup < 0) return null;
    const dormant = state.targets.includes(false);
    if (dormant ? state.phase !== 'organs' || state.bossPhase !== 1 || actor.health !== 540 || actor.windup !== 0
      : ![1, 2, 3].includes(state.bossPhase) || state.phase !== 'nucleus-' + state.bossPhase) return null;
    if (!dormant && (actor.health > 180 * (4 - state.bossPhase) + .001
      || actor.health <= 180 * (3 - state.bossPhase) - .001)) return null;
    return state.bossPhase === 1 ? HIVE_WORLD_ORGANS_PASS9.nucleus : HIVE_WORLD_NUCLEUS_PASS10[state.phase];
  }
  if (actor.w !== 66 || actor.h !== 90 || actor.maxHealth !== 110 || actor.isBoss || actor.windup !== 0
    || state.phase !== 'organs' || state.targets[spec.index] !== false) return null;
  if (actor.health === 110 && (actor.hurtClock || spec.index === 2)) return null;
  return HIVE_WORLD_ORGANS_PASS9[spec.slug + (actor.health === 110 ? '-intact' : '-depleted')];
}

const waveGuard = /^eco131-wave-boss-phase-([23])-([01])$/;

export function hiveWorldGuardSpritePass10(engine, actor) {
  if (!activeHive(engine) || actor?.ecosystemActorV131?.role !== 'guard' || actor.alive !== true
    || actor.isBoss || actor.w !== 58 || actor.h !== 70 || actor.maxHealth !== 105
    || !Number.isFinite(actor.health) || actor.health <= 0 || actor.health > actor.maxHealth
    || !Number.isFinite(actor.x) || actor.x < 0 || actor.x > 5200 - actor.w
    || !Number.isFinite(actor.windup) || actor.windup < 0 || ![-1, 1].includes(actor.facing)
    || actor.actionPhase !== 0 || actor.attacking || actor.pendingMelee || actor.dormant || actor.ventTransit
    || unsupported.some(key => (actor[key] ?? 0) !== 0)) return null;
  const state = engine.ecosystemV131;
  const guard = /^eco131-guard-([0-5])$/.exec(actor.id);
  const wave = waveGuard.exec(actor.id);
  let spec;
  if (guard) {
    const index = Number(guard[1]);
    spec = { slug: 'guard', label: 'GARDE D’ORGANE', x: 800 + index * 520, floorY: index % 2 ? 355 : 570 };
  } else if (wave) {
    const x = actor.ecosystemActorV131.x;
    if (![3530, 3870].includes(x - 75 * Number(wave[2])) || !Number.isFinite(x)
      || ![2, 3].includes(state.bossPhase) || state.bossPhase < Number(wave[1])
      || !Array.isArray(state.journal) || !state.journal.includes('wave-boss-phase-' + wave[1])
      || !Array.isArray(state.targets) || !state.targets.every(Boolean)) return null;
    spec = { slug: 'guard', label: 'RENFORT BIOLOGIQUE · ADAPTATION', x, floorY: 570 };
  } else return null;
  if (actor.name !== spec.label || actor.y + actor.h !== spec.floorY || !recordedOwner(engine, actor, spec)) return null;
  return guard ? HIVE_WORLD_GUARDS_PASS10.guard : HIVE_WORLD_GUARDS_PASS10.reinforcement;
}

// Both waves can share their spawn points. Pack the short captions and bars
// by current position without moving actors or changing their saved names.
export function hiveWorldGuardCaptionPass10(engine, actor, translatedGuard) {
  if (!activeHive(engine) || actor.ecosystemActorV131?.role !== 'guard') return null;
  const rows = [];
  for (const other of engine.enemies) {
    if (!other.alive || other.ecosystemActorV131?.role !== 'guard' || other.y !== actor.y) continue;
    let row = 0;
    while (rows[row]?.some(x => Math.abs(x - other.x) < 66)) row++;
    if (other === actor) {
      const wave = waveGuard.exec(actor.id);
      const suffix = wave ? ' ' + ((Number(wave[1]) - 2) * 2 + Number(wave[2]) + 1) : '';
      return { label: translatedGuard + suffix, y: actor.y - 20 * row };
    }
    (rows[row] ||= []).push(other.x);
  }
  return null;
}

export function drawHiveWorldOrgansPass9(ctx, images, engine, actor) {
  if (!activeHive(engine)) return false;
  if (drawHiveWorldGanglionArtPass8(ctx, images, engine, actor)) return true;
  const guard = actor.ecosystemActorV131?.role === 'guard';
  let art = guard ? hiveWorldGuardSpritePass10(engine, actor) : hiveWorldOrganSpritePass9(engine, actor);
  if (!art) return false;
  const core = actor.id === 'eco131-boss';
  // Losing one live variant cannot hide the earlier intact artwork.
  if (core && !loaders.get(art).ready(images)) art = HIVE_WORLD_ORGANS_PASS9.nucleus;
  if (!loaders.get(art).ready(images)) return false;
  ctx.save();
  try {
    ctx.translate(actor.x + actor.w / 2, actor.y + actor.h * (core || guard ? 1 : .52));
    if (!core && !guard) ctx.rotate(actor.facing * .18);
    // Both side profiles face left.
    drawPlate(ctx, images, art, core || guard ? -actor.facing : 1);
    if (core) drawNucleusLightPass10(ctx, engine, actor);
  } finally { ctx.restore(); }
  return true;
}

function drawPlate(ctx, images, art, direction) {
  ctx.save();
  try {
    ctx.scale(direction * art.scale, art.scale);
    ctx.drawImage(images.get(art.imageKey), ...art.sourceRect, -art.pivot[0], -art.pivot[1],
      art.sourceRect[2], art.sourceRect[3]);
  } finally { ctx.restore(); }
}

// A spent shell is scenery, not an enemy. It remains at the floor anchor
// after the native death-clock window and never covers the escaping crew.
export function spentNucleusReadyPass10(engine, actor) {
  if (!activeHive(engine) || engine.ecosystemV131.phase !== 'collapse' || actor?.id !== 'eco131-boss'
    || actor.alive !== false || actor.health !== 0 || !actor.isBoss || actor.maxHealth !== 540
    || ![-1, 1].includes(actor.facing) || actor.w !== 170 || actor.h !== 210) return false;
  const spec = actors.get(actor.id), state = engine.ecosystemV131;
  return state.bossDefeated === true && state.bossPhase === 3 && actor.name === spec.label
    && actor.x === spec.x && actor.y + actor.h === spec.floorY && recordedOwner(engine, actor, spec)
    && state.targets.every(Boolean) && Number.isFinite(state.collapseRemaining)
    && state.collapseRemaining >= 0 && state.collapseRemaining <= 100
    && loaders.get(HIVE_WORLD_NUCLEUS_PASS10['nucleus-spent']).ready(engine.images);
}

export function drawSpentNucleusPass10(ctx, engine) {
  if (engine.ecosystemV131?.phase !== 'collapse') return false;
  const actor = engine.ecosystemActorV131?.('eco131-boss');
  if (!spentNucleusReadyPass10(engine, actor)) return false;
  const x = actor.x + actor.w / 2;
  if (engine.camera && (x + 300 < engine.camera.x || x - 300 > engine.camera.x + 1280)) return false;
  ctx.save();
  try {
    ctx.translate(x, actor.y + actor.h);
    drawPlate(ctx, engine.images, HIVE_WORLD_NUCLEUS_PASS10['nucleus-spent'], -actor.facing);
    if (!engine.reducedMotion && !engine.accessibilityRuntime?.reducedMotion)
      drawNucleusFragmentsPass10(ctx, 100 - engine.ecosystemV131.collapseRemaining);
  } finally { ctx.restore(); }
  return true;
}

// Seven existing background veins. A faint wave moves along each original
// cubic, calculated from the native visual clock. During the escape the
// pulse dies and suspended scale fragments fall at two parallax depths.
export function drawHiveWorldArteriesPass9(ctx, engine) {
  if (!activeHive(engine)) return;
  const state = engine.ecosystemV131;
  const still = engine.reducedMotion || engine.accessibilityRuntime?.reducedMotion;
  const time = still || !Number.isFinite(engine.animationTime) ? 0 : engine.animationTime;
  const collapsed = state.bossDefeated && state.phase === 'collapse';
  ctx.save();
  try {
    ctx.strokeStyle = collapsed ? '#683e4b66' : '#a3676460';
    ctx.lineWidth = collapsed ? 5 : 7 + Math.sin(time * 2) * 2;
    for (let index = 0; index < 7; index++) {
      const x = index * 220;
      ctx.beginPath();
      ctx.moveTo(x, 720);
      ctx.bezierCurveTo(x + 40, 520, x - 100, 240, x + 30, 0);
      ctx.stroke();
      if (collapsed || still) continue;
      const t = (time * .28 + index * .31) % 1, u = 1 - t;
      const px = x + 120 * u * u * t - 300 * u * t * t + 30 * t * t * t;
      const py = 720 * u * u * u + 1560 * u * u * t + 720 * u * t * t;
      const glow = ctx.createRadialGradient(px, py, 1, px, py, 27);
      glow.addColorStop(0, '#ffbba9ac'); glow.addColorStop(.24, '#f0808e65'); glow.addColorStop(1, '#e0698300');
      ctx.fillStyle = glow;
      ctx.fillRect(px - 27, py - 27, 54, 54);
    }
    if (!collapsed) return;
    const age = still ? 0 : 100 - state.collapseRemaining;
    for (let i = 0; i < 96; i++) {
      const front = i % 3 === 0;
      const drift = still ? 0 : 22 * Math.sin(age * .8 + i);
      const x = ((i * 193 - engine.camera.x * (front ? .32 : .17) + drift) % 1330 + 1330) % 1330 - 25;
      const y = ((i * 347 + age * (front ? 105 : 57)) % 760) - 20;
      ctx.fillStyle = front ? '#e5b3a78a' : '#dab8b467';
      ctx.fillRect(x, y, front ? 3 : 1.5, front ? 5 : 2);
    }
  } finally { ctx.restore(); }
}
