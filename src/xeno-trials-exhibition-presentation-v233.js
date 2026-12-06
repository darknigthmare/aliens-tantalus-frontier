const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

/** Keep legacy touch regions untouched outside team exhibitions. A repeated
 * special region becomes relay; an unused operation region becomes support. */
export function getXenoTrialsTouchZonesV233(config, legacy) {
  if (config?.exhibitionV232?.mode !== 'tag') return legacy;
  return legacy.map((action, index) => index === 7 ? 'tag' : index === 15 ? 'assist' : action);
}

/** A read-only MIRE instrument in viewport coordinates. Timing and outcomes
 * come from the native fixed-step state; drawing never accepts an input. */
export function drawXenoTrialsClashV233(ctx, view, { language = 'fr', width = 1000 } = {}) {
  if (!view?.active) return null;
  const english = language === 'en', left = width / 2 - 286, top = 196;
  ctx.save();
  ctx.fillStyle = '#061115f2'; ctx.fillRect(left, top, 572, 174);
  ctx.strokeStyle = '#bca56c'; ctx.lineWidth = 1; ctx.strokeRect(left, top, 572, 174);
  ctx.textAlign = 'center'; ctx.fillStyle = '#d6c087'; ctx.font = 'bold 18px monospace';
  const heading = view.phase === 'cue' ? (english ? 'MIRE / SYNCHRONIZATION' : 'MIRE / SYNCHRONISATION')
    : view.phase === 'result' ? (english ? 'CONFRONTATION RESOLVED' : 'CONFRONTATION RÉSOLUE')
      : english ? 'SINGLE IMPULSE' : 'IMPULSION UNIQUE';
  ctx.fillText(heading, width / 2, top + 30);
  const progress = clamp((view.elapsedTicks - view.cueTicks) / view.responseTicks, 0, 1);
  const target = clamp((view.targetTick - view.cueTicks) / view.responseTicks, 0, 1);
  const channels = [];
  for (const [index, side] of ['player', 'opponent'].entries()) {
    const x = left + 24 + index * 280, y = top + 79, barWidth = 244;
    const response = view.responses?.[side];
    ctx.font = '12px monospace'; ctx.fillStyle = '#b8c9c9';
    ctx.fillText(`${english ? 'CHANNEL' : 'CANAL'} ${index + 1}`, x + barWidth / 2, y - 16);
    ctx.fillStyle = '#263a3c'; ctx.fillRect(x, y, barWidth, 12);
    ctx.fillStyle = '#bca56c'; ctx.fillRect(x + target * barWidth - 3, y - 5, 6, 22);
    ctx.fillStyle = '#d8eeeb'; ctx.fillRect(x + progress * barWidth - 1, y - 2, 2, 16);
    const status = response?.status === 'early' ? (english ? 'EARLY' : 'PRÉMATURÉ')
      : response?.status === 'accepted' ? (english ? 'RECORDED' : 'ENREGISTRÉ')
        : response?.status === 'absent' ? (english ? 'NO IMPULSE' : 'SANS IMPULSION') : '—';
    ctx.fillStyle = response?.status === 'early' ? '#e59b83' : '#b8c9c9';
    ctx.fillText(status, x + barWidth / 2, y + 39);
    channels.push({ side, status: response?.status || 'pending', progress, target });
  }
  ctx.fillStyle = '#8fa7a5'; ctx.font = '11px monospace';
  ctx.fillText(view.mode === 'auto' ? (english ? 'AUTOMATIC SEPARATION' : 'SÉPARATION AUTOMATIQUE')
    : english ? 'One light impulse at the marker' : 'Une impulsion rapide au repère', width / 2, top + 155);
  ctx.restore();
  return { phase: view.phase, elapsedTicks: view.elapsedTicks, channels };
}
