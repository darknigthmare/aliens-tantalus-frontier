import { XENO_TRIALS_HORDE_LIMITS_V180 as limits } from './xeno-trials-horde-v180.js';
import { drawXenoTrialsReinforcementV201 } from './xeno-trials-reinforcements-v201.js';

// Continue the two existing confinement instruments down into their release
// valves. Only the authored ingress programs know the flank before a spawn.
// A free approach instead uses both indicators without directional arrows.
function drawValve(ctx, x, y, direction, cue, pressure, release, purge) {
  const amber = cue.major ? '#ff8754' : '#ffc674';
  const light = cue.phase === 'incoming' || cue.major ? amber : '#acffd9';
  const directed = Boolean(cue.gateContactsV213);
  const size = cue.kind === 'wave' ? 1 : .73;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(direction * size, size);

  // Shutter well, machined guides and the segmented pressure strip. Keep
  // clear of the V201 lamps above, which already count the actual contacts.
  ctx.globalAlpha = .87;
  ctx.fillStyle = '#09171c';
  ctx.fillRect(-36, 0, 72, 68);
  ctx.fillStyle = '#516167';
  ctx.fillRect(-33, 0, 3, 61);
  ctx.fillRect(30, 0, 3, 61);
  ctx.fillStyle = '#26383c';
  ctx.fillRect(-30, 60, 60, 5);
  ctx.fillStyle = light;
  for (let i = 0; i < 6; i++) {
    ctx.globalAlpha = i < pressure ? .92 : .12;
    ctx.fillRect(-26 + i * 9, 4, 7, 4);
  }

  const gap = 22 * release;
  ctx.globalAlpha = .7;
  ctx.fillStyle = '#467078';
  ctx.fillRect(-27, 12, 54, 45);
  ctx.fillStyle = '#0c2025';
  ctx.fillRect(-25, 14, 50, 41);
  // Lit pressure seal behind two doors. The ribs move with the leaves.
  ctx.fillStyle = light;
  ctx.globalAlpha = .12 + release * .22;
  ctx.fillRect(-gap, 14, gap * 2, 41);
  if (gap > 1) {
    // Light reflected from the recessed conduit. The inner slats remain
    // stationary while the foreground doors retract.
    ctx.globalAlpha = .48;
    ctx.fillStyle = '#0b1a1f';
    for (let i = 0; i < 7; i++) ctx.fillRect(-gap, 16 + i * 5, gap * 2, 2);
    ctx.fillStyle = light;
    ctx.globalAlpha = release * .68;
    ctx.fillRect(-gap, 51, gap * 2, 3);
  }
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.fillStyle = '#31454b';
    ctx.globalAlpha = .95;
    ctx.fillRect(gap, 14, 25 - gap, 41);
    ctx.fillStyle = '#14252b';
    for (let i = 0; i < 4; i++) ctx.fillRect(gap + 2, 17 + 10 * i, 23 - gap, 3);
    ctx.fillStyle = light;
    ctx.globalAlpha = .9;
    ctx.fillRect(gap, 14, 1.5, 41);
    if (cue.major) ctx.fillRect(36, 8, 3, 48);
    ctx.restore();
  }
  if (directed) {
    ctx.fillStyle = light;
    for (let i = 0; i < 3; i++) {
      const lead = 44 + i * 13;
      ctx.globalAlpha = pressure >= 2 * i + 1 ? .94 : .24;
      ctx.beginPath();
      ctx.moveTo(lead, 23); ctx.lineTo(lead + 7, 23); ctx.lineTo(lead + 15, 34);
      ctx.lineTo(lead + 7, 45); ctx.lineTo(lead, 45); ctx.lineTo(lead + 8, 34);
      ctx.closePath(); ctx.fill();
    }
  }
  if (purge > 0) {
    // The vent is local to the seal. No shake, canvas-wide flash or RNG.
    ctx.globalAlpha = purge * .17;
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.moveTo(-gap, 54); ctx.lineTo(gap, 54);
    ctx.lineTo(54, 98); ctx.lineTo(-31, 98); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ceede9';
    for (let i = 0; i < 5; i++) {
      const drift = (1 - purge) * (32 + i * 8);
      ctx.globalAlpha = purge * .3;
      ctx.beginPath();
      ctx.ellipse((i - 2) * 7 + drift * .44, 56 + drift * .65 + i * 3,
        8 + drift * .20, 4 + drift * .17, .28, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawXenoTrialsHordeBreachV251(ctx, match, camera, reducedMotion = false) {
  if (!match?.hordeV180) return null;
  // Wide horde pans can carry the old peripheral lamps off the canvas.
  // Limit only their rear parallax travel, never the camera or spawn point.
  const center = reducedMotion ? 500 : Math.max(150, Math.min(850, camera.center));
  const cue = drawXenoTrialsReinforcementV201(ctx, match, { ...camera, center }, reducedMotion);
  if (!cue) return null;

  const incoming = cue.phase === 'incoming';
  const duration = cue.kind === 'wave' ? limits.intermissionTicks : limits.reinforcementTicks;
  const charge = 1 - cue.remainingTicks / duration;
  const age = match.tick - cue.arrivalTick;
  const pressure = incoming ? (reducedMotion ? 3 : 1 + Math.floor(charge * 5)) : 6;
  const purge = incoming || reducedMotion ? 0 : Math.max(0, 1 - age / 24);
  const release = reducedMotion ? (incoming ? 0 : 1)
    : incoming ? .35 * charge ** 3 : 1 - (1 - purge) ** 2;
  const y = Math.round(camera.floor * .31) + 42;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, y, 1000, cue.clipBottom - y); ctx.clip();
  if (cue.gateContactsV213?.left !== 0) drawValve(ctx, cue.fixtures[0], y, 1, cue, pressure, release, purge);
  if (cue.gateContactsV213?.right !== 0) drawValve(ctx, cue.fixtures[1], y, -1, cue, pressure, release, purge);
  ctx.restore();
  return cue;
}
