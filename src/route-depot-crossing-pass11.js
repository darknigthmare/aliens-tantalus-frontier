// One crossing only. The optional marker is the last safe landing, never a saved
// world position. Existing phase checkpoints and the drain/fence record stay valid.
export const DITCH_ON_FOOT_PASS11 = Object.freeze({ fr: 'Traverser le fossé à pied', en: 'Cross the ditch on foot' });
export const DITCH_LADDER_REACH_PASS11 = 46;
const landings = Object.freeze({
  road: { fr: 'Fossé à pied obligatoire', en: 'Ditch crossing required' },
  entry: { fr: 'Fossé · échelle d’entrée', en: 'Ditch · entry ladder' },
  exit: { fr: 'Fossé · échelle de sortie', en: 'Ditch · exit ladder' },
  free: { fr: 'Raccourci et route rétablis', en: 'Shortcut and road available again' }
});

export function markDepotLandingPass11(engine, landing, language) {
  const m = engine.addedMissionV188, runtime = m.runtime;
  if (runtime.crossingPass11 === landing) return;
  if (landing) runtime.crossingPass11 = landing;
  else delete runtime.crossingPass11;
  runtime.holding = null;
  delete m.progress.holdProgress.approach;
  // The host persists objective actions immediately, including a change of mind.
  engine.onEvent?.({ type: 'objective-action', action: landings[landing || 'free'][language] });
}

export function restoreDepotLandingPass11(engine, saved) {
  const { player, routeDepotRoadV188: road, addedMissionV188: m } = engine;
  const landing = saved.crossingPass11;
  if (!road?.ditch || !player || m.finished || saved.checkpoint !== 'story-route-depot-patrol'
    || engine.addedOpenStepV188()?.key !== 'approach' || !['road', 'entry', 'exit'].includes(landing)) return;
  const ditch = road.ditch;
  m.runtime.crossingPass11 = landing;
  m.runtime.ditchEntered = landing !== 'road';
  m.runtime.ditchExitReached = landing === 'exit';
  delete m.progress.holdProgress.approach;
  Object.assign(player, {
    x: (landing === 'exit' ? ditch.exitX : ditch.entryX) - player.w / 2,
    y: (landing === 'road' ? ditch.floorY : ditch.bottom) - player.h,
    vx: 0, vy: 0, depthZ: 0, grounded: true, climbing: false, ladderId: null, ladderDetachClock: 0, jumpBuffer: 0
  });
}

// In the approach phase, only a complete trip starting at the first mouth
// counts. Returning to the road there leaves the objective open.
export function stepDepotCrossingPass11(engine, inDitch, language) {
  const { player, addedMissionV188: m } = engine, { ditch } = engine.routeDepotRoadV188, rt = m.runtime;
  if (!player?.alive || player.downed || rt.patrol) return false;
  const x = player.x + player.w / 2, feet = player.y + player.h;
  const nearEntry = Math.abs(x - ditch.entryX) < DITCH_LADDER_REACH_PASS11;
  const nearExit = Math.abs(x - ditch.exitX) < DITCH_LADDER_REACH_PASS11;
  if (inDitch) {
    if (rt.holding) rt.holding = null;
    if (m.progress.holdProgress.approach) delete m.progress.holdProgress.approach;
    if (nearEntry && !rt.ditchEntered) {
      rt.ditchEntered = true;
      engine.addedMessageV188(language === 'en' ? 'In the ditch. The patrol has lost sight of you.' : 'Dans le fossé, la patrouille vous perd de vue.', 4);
    }
    if (!rt.ditchEntered) return false;
    if (nearExit) rt.ditchExitReached = true;
    else if (x < ditch.exitX - 120) rt.ditchExitReached = false;
    if (rt.crossingPass11 && Math.abs(feet - ditch.bottom) < 1 && (nearEntry || nearExit))
      markDepotLandingPass11(engine, nearExit ? 'exit' : 'entry', language);
  } else if (!player.climbing && Math.abs(feet - ditch.floorY) < 3) {
    // A jump off the last rungs may land a few strides beyond the ladder.
    if (rt.ditchEntered && rt.ditchExitReached && x > ditch.exitX - 160 && player.grounded) return true;
    if (nearEntry && rt.ditchEntered) {
      rt.ditchEntered = rt.ditchExitReached = false;
      if (rt.crossingPass11) markDepotLandingPass11(engine, 'road', language);
    }
  }
  return false;
}

// A two-line instruction stays above the level, leaving the ladders and the
// existing long-press gauge unobstructed. Draw within the host's saved state.
export function drawDepotCrossingPass11(ctx, engine, language, reach) {
  const { player, addedMissionV188: m } = engine, { ditch } = engine.routeDepotRoadV188;
  const step = engine.addedOpenStepV188(), rt = m.runtime;
  if (step?.key !== 'approach' || !player?.alive || player.downed || rt.patrol) return;
  const x = player.x + player.w / 2, feet = player.y + player.h;
  const en = language === 'en', required = Boolean(rt.crossingPass11);
  const below = feet > ditch.floorY + 2 || player.climbing;
  const canChoose = Math.abs(x - m.places.at(step.at)) <= reach;
  const entry = Math.abs(x - ditch.entryX) < DITCH_LADDER_REACH_PASS11;
  const exit = Math.abs(x - ditch.exitX) < DITCH_LADDER_REACH_PASS11;
  if (!below && !required && Math.abs(x - ditch.entryX) > 225) return;
  let title, hint, fraction;
  if (below) {
    title = required ? landings.road[language] : DITCH_ON_FOOT_PASS11[language];
    hint = exit ? (en ? '↑ Climb out to reach the depot' : '↑ Remonter vers le dépôt')
      : entry && feet < ditch.bottom - 1 ? (en ? '↓ Descend    ↑ Return to the road' : '↓ Descendre    ↑ Revenir sur la route')
      : en ? '→ Follow the ditch    ↑ Climb the far ladder' : '→ Suivre le fossé    ↑ Remonter à la seconde échelle';
    fraction = (x - ditch.entryX) / (ditch.exitX - ditch.entryX);
  } else {
    const align = (x < ditch.entryX ? '→ ' : '← ') + (en ? 'Move to the ladder' : 'Rejoindre l’échelle');
    const descend = en ? '↓ Climb down' : '↓ Descendre';
    if (required) {
      title = landings.road[language];
      hint = (entry ? descend : align) + (canChoose ? (en ? '    ↑ Restore all routes' : '    ↑ Rétablir les autres passages') : '');
    } else {
      title = canChoose ? (en ? 'Hold E for 3 s · Shortcut' : 'Maintenir E 3 s · Raccourci') : (en ? 'Road · Patrol ahead' : 'Route · Patrouille en vue');
      hint = (entry ? descend : align) + (canChoose ? (en ? '    ↑ Require crossing on foot' : '    ↑ Imposer la traversée à pied') : '');
      fraction = m.progress.holdProgress.approach;
    }
  }
  const accent = required ? '#f5d485' : '#89e7ba';
  ctx.fillStyle = 'rgba(5,15,16,.94)'; ctx.fillRect(382, 160, 516, 62);
  ctx.strokeStyle = '#527764'; ctx.lineWidth = 1; ctx.strokeRect(382.5, 160.5, 515, 61);
  ctx.textAlign = 'center'; ctx.font = 'bold 16px monospace'; ctx.fillStyle = accent;
  ctx.fillText(title.toUpperCase(), 640, 182);
  ctx.font = 'bold 15px monospace'; ctx.fillStyle = '#e8f4ec'; ctx.fillText(hint, 640, 205, 494);
  if (Number.isFinite(fraction)) {
    ctx.fillStyle = '#355449'; ctx.fillRect(395, 214, 490, 3);
    ctx.fillStyle = accent; ctx.fillRect(395, 214, Math.min(1, Math.max(0, fraction)) * 490, 3);
  }
}
