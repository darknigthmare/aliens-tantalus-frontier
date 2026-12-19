// The first state of the TR-0 core retains the original PASS9 painting.
// Each rectangle surrounds the alpha >=128 bounds by 12 px. All pivots
// lie between the soles. The spent shell keeps the original pixel scale,
// so it actually loses height when the upper plates crumple.
function sprite(id, sha256, sourceRect, pivot, scale, width = 1290, height = 1219) {
  return Object.freeze({
    path: '/assets/story/hive-world-pass10/' + id + '.png', imageKey: 'tr0:' + id + ':pass10',
    width, height, sha256, sourceRect: Object.freeze(sourceRect),
    pivot: Object.freeze(pivot), scale, canonExact: false
  });
}

export const HIVE_WORLD_NUCLEUS_PASS10 = Object.freeze({
  'nucleus-2': sprite('nucleus-2', '89df461f242a7789e7cdd7a2cda8039fb51380954551992b972c5f9b841f55b1',
    [85, 172, 1067, 874], [425, 862], 205.8 / 850),
  'nucleus-3': sprite('nucleus-3', '4cca8518168696f115e8bb91b95e95bc935ba441067f641eb3da3b5f3b147803',
    [84, 165, 1074, 880], [422, 868], 205.8 / 856),
  'nucleus-spent': sprite('nucleus-spent', 'ccc34886a2330d95a261e5ef1cee135fd6fb352f15ac494faae9ae5cf560278e',
    [85, 490, 1071, 468], [426, 456], 205.8 / 845)
});

// The standing guard profile reaches 87% of the authored 70 px box.
export const HIVE_WORLD_GUARDS_PASS10 = Object.freeze({
  guard: sprite('guard', 'b136c7b7b241600779f4f7bfa084422b09c1b87db6a2225b0d63091d5f96a7b9',
    [133, 252, 1015, 745], [407, 733], 60.9 / 721, 1330, 1182),
  reinforcement: sprite('reinforcement', 'cf55d9b11053bcc1c736b068b24728ba48f97523c043add7f1c59f3e41eddadb',
    [136, 253, 1013, 738], [406, 726], 60.9 / 714, 1330, 1182)
});

// Draw light, not another simulation. The actor clock is already paused and
// restored by V131. Whole cycles over its 60 s wrap avoid a pulse discontinuity.
const colors = ['#fae0ff', '#ffd56c', '#ff6935'];
const tau = 2 * Math.PI;
function light(ctx, y, radius, color, alpha) {
  const halo = ctx.createRadialGradient(0, y, 0, 0, y, radius);
  halo.addColorStop(0, '#fff5e0');
  halo.addColorStop(.38, color);
  halo.addColorStop(1, color + '00');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(0, y, radius, 0, tau); ctx.fill();
}

// Local origin at the ground contact. The native warning and labels follow
// this pass. A closed core gets no active signal while an organ remains.
export function drawNucleusLightPass10(ctx, engine, actor) {
  const state = engine.ecosystemV131;
  if (state.phase === 'organs' || engine.reducedMotion || engine.accessibilityRuntime?.reducedMotion
    || !Number.isFinite(actor.clock)) return;
  const phase = state.bossPhase;
  const beat = (1 - Math.cos(actor.clock * tau * (phase + 2) / 4)) / 2;
  light(ctx, -95, 14 + 8 * phase + 12 * beat, colors[phase - 1], .1 + .35 * beat);
}

// Dislodged chips travel in world space behind the actors. Their short
// ballistic flight and single bounce are analytical functions of the
// existing 100 s countdown. There is no RNG or per-frame particle state.
export function drawNucleusFragmentsPass10(ctx, age) {
  if (age >= 2.4) return;
  const energy = 1 - age / 2.4;
  light(ctx, -53, 65, '#e99a5c', energy * energy * .6);
  const gravity = 480;
  for (let i = 0; i < 18; i++) {
    const t = age - i % 5 * .047;
    if (t < 0) continue;
    const rise = 146 + (i * 41 % 123), height = 50 + (i * 17 % 26);
    const impact = Math.sqrt(rise * rise + 2 * gravity * height);
    const ground = (rise + impact) / gravity, rebound = impact * .27;
    const bounce = t - ground;
    const duration = 2 * rebound / gravity;
    if (bounce >= duration) continue;
    const y = bounce < 0 ? -height - rise * t + gravity * t * t / 2
      : -rebound * bounce + gravity * bounce * bounce / 2;
    const speed = 41 + i * 31 % 107;
    const x = (i % 2 ? 1 : -1) * (12 + speed * (Math.min(t, ground) + .5 * Math.max(0, bounce)));
    const radius = 2 + i % 4;
    ctx.save();
    ctx.globalAlpha = bounce < 0 ? .9 : .9 * (1 - bounce / duration);
    ctx.translate(x, y - radius); ctx.rotate(t * ((i % 2 ? -1 : 1) * 5 + i % 3));
    ctx.beginPath(); ctx.moveTo(-radius, 0); ctx.lineTo(0, -radius);
    ctx.lineTo(radius, radius); ctx.closePath();
    ctx.fillStyle = bounce >= 0 ? '#8e8d9b' : i % 3 ? '#c5a2ac' : '#fdb56c';
    ctx.fill(); ctx.restore();
  }
}

// The native objective panel occupies the same area as the chapter panel.
// Put the current objective in the remaining strip below the minimap.
export function drawHiveProgressPass10(ctx, state, core, translate) {
  const organs = state.phase === 'organs', escape = state.bossDefeated;
  const total = escape ? 100 : organs ? 4 : 540;
  const current = escape ? state.collapseRemaining : organs ? state.targets.filter(Boolean).length : core?.health;
  const amount = Number.isFinite(current) ? Math.min(total, Math.max(0, current)) : 0;
  const value = escape ? Math.ceil(amount) + ' S' : (amount > 0 ? Math.max(1, Math.round(amount)) : 0) + '/' + total;
  const label = translate(escape ? 'EFFONDREMENT' : organs ? 'ORGANES' : 'NOYAU');
  const color = escape ? amount <= 20 ? '#ff9677' : '#f5cb91' : organs ? '#91d9bc' : colors[state.bossPhase - 1];
  ctx.save();
  ctx.fillStyle = '#091819'; ctx.fillRect(474, 94, 333, 20);
  ctx.font = 'bold 11px monospace'; ctx.fillStyle = color;
  ctx.fillText(label + ' ' + value, 483, 108);
  ctx.fillStyle = '#334045'; ctx.fillRect(618, 101, 180, 6);
  ctx.fillStyle = color; ctx.fillRect(618, 101, 180 * amount / total, 6);
  const segments = escape ? 1 : organs ? 4 : 3;
  ctx.fillStyle = '#091819';
  for (let i = 1; i < segments; i++) ctx.fillRect(618 + i * 180 / segments - 1, 101, 2, 6);
  ctx.restore();
}
