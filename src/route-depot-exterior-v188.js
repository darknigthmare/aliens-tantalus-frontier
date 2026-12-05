// V188 — « La route du dépôt » outdoors (owner decision Q-IF-4, 2026-12-05). The mission keeps the geometry of its
// `colony-multiroute` template (append-only catalogue: platforms, ladders, doors, places and saves unchanged), but it is
// drawn as a rainy night exterior on the road from Port-Méridien to the depot instead of the colony's interior layers:
//   - `route-depot-ext-sky`    night sky and low cloud, lit from below by the depot (screen space, slow parallax);
//   - `route-depot-ext-depot`  the depot complex on the horizon: blocks, cooling stacks, floodlights, aircraft light;
//   - `route-depot-ext-fence`  the perimeter fence line between the road and the depot (mid parallax);
//   - `route-depot-ext-ground` mud, tyre ruts and puddles on the walking floors (world space);
//   - `route-depot-ext-rain`   rain in two depths and splashes (screen space; still with reduced motion).
// Canvas primitives only, no image generated; each layer stands for its named slot. Documented in the franchise: rain
// and night on an LV-426-type colony world (Aliens, 1986). The depot and its road are project adaptations [PROPOSÉ].
// Pure drawing module: no engine state.

export const ROUTE_DEPOT_EXTERIOR_CAMPAIGN_V188 = 'story-route-depot';
export const ROUTE_DEPOT_EXTERIOR_SLOTS_V188 = Object.freeze(['route-depot-ext-sky', 'route-depot-ext-depot', 'route-depot-ext-fence', 'route-depot-ext-ground', 'route-depot-ext-rain']);
export const ROUTE_DEPOT_EXTERIOR_SOURCES_V188 = 'Documenté : pluie et nuit sur une colonie de type LV-426 (Aliens, 1986). Adapté du projet : route de Port-Méridien au dépôt, clôture d’enceinte, complexe du dépôt à l’horizon. Primitives Canvas derrière les emplacements nommés route-depot-ext-*, image à produire.';
export const isRouteDepotExteriorV188 = campaignId => campaignId === ROUTE_DEPOT_EXTERIOR_CAMPAIGN_V188;

const wrap = (value, span) => ((value % span) + span) % span;

/** Screen-space backdrop: sky, cloud, the depot on the horizon, the perimeter fence, the far rain. */
export function drawRouteDepotBackdropV188(ctx, { cameraX = 0, cameraY = 0, time = 0, reducedMotion = false, W = 1280, H = 720 } = {}) {
  if (!ctx?.save) return false;
  ctx.save();
  try {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#04070a'); sky.addColorStop(.55, '#0c1418'); sky.addColorStop(1, '#141c1c');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    const lift = -cameraY * .05;
    // Low cloud lit from below by the depot.
    for (let i = 0; i < 6; i++) {
      const x = wrap(i * 260 - cameraX * .04 + (reducedMotion ? 0 : time * 4), W + 400) - 200;
      ctx.fillStyle = `rgba(70,80,78,${.12 + (i % 3) * .04})`; ctx.beginPath(); ctx.ellipse(x, 90 + (i % 2) * 40 + lift, 260, 40, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Ridge line.
    ctx.fillStyle = '#0a0f10'; ctx.beginPath(); ctx.moveTo(0, 330 + lift);
    for (let x = 0; x <= W; x += 80) ctx.lineTo(x, 300 + lift + 26 * Math.sin((x + cameraX * .08) / 170));
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    // The depot complex (slow parallax, one span repeats along the road).
    const span = 1900, base = 318 + lift;
    for (let k = -1; k <= 1; k++) {
      const ox = wrap(-cameraX * .14, span) + k * span;
      const glow = ctx.createRadialGradient(ox + 760, base - 30, 20, ox + 760, base - 30, 420);
      glow.addColorStop(0, 'rgba(230,190,120,.22)'); glow.addColorStop(1, 'rgba(230,190,120,0)'); ctx.fillStyle = glow; ctx.fillRect(ox + 300, base - 260, 920, 300);
      ctx.fillStyle = '#111719';
      for (const [dx, w, h] of [[520, 160, 70], [690, 220, 110], [920, 140, 84], [1070, 120, 56]]) ctx.fillRect(ox + dx, base - h, w, h);
      for (const dx of [760, 840]) { ctx.fillRect(ox + dx, base - 170, 26, 70); ctx.fillStyle = 'rgba(160,170,165,.08)'; ctx.beginPath(); ctx.ellipse(ox + dx + 13, base - 190 - (reducedMotion ? 0 : (time * 6) % 20), 30, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#111719'; } // cooling stacks
      ctx.fillStyle = 'rgba(255,214,150,.55)'; for (let i = 0; i < 16; i++) ctx.fillRect(ox + 540 + (i * 47) % 600, base - 20 - (i % 4) * 18, 4, 3); // lit windows
      const blink = reducedMotion || Math.floor(time * 1.2) % 2 ? 1 : .25; ctx.fillStyle = `rgba(225,91,79,${blink})`; ctx.fillRect(ox + 851, base - 174, 4, 4); // aircraft warning light
      ctx.fillStyle = 'rgba(240,230,200,.05)'; for (const dx of [600, 980]) { ctx.beginPath(); ctx.moveTo(ox + dx, base - 70); ctx.lineTo(ox + dx - 140, base - 300); ctx.lineTo(ox + dx + 40, base - 300); ctx.closePath(); ctx.fill(); } // floodlight beams in the rain
    }
    // The perimeter fence (mid parallax): posts, three wires, a hazard plate now and then.
    const fenceY = 400 + lift * 2, f = -cameraX * .42;
    ctx.strokeStyle = 'rgba(120,130,125,.45)'; ctx.lineWidth = 1;
    for (const dy of [0, 16, 32]) { ctx.beginPath(); ctx.moveTo(0, fenceY + dy); ctx.lineTo(W, fenceY + dy); ctx.stroke(); }
    ctx.fillStyle = '#1b2223'; for (let x = wrap(f, 90) - 90; x < W + 90; x += 90) ctx.fillRect(x, fenceY - 10, 5, 58);
    ctx.fillStyle = 'rgba(208,166,63,.5)'; for (let x = wrap(f, 630) - 630; x < W + 630; x += 630) ctx.fillRect(x + 30, fenceY + 6, 34, 18);
    // Far rain.
    ctx.strokeStyle = 'rgba(150,175,185,.16)'; ctx.lineWidth = 1;
    const fall = reducedMotion ? 0 : time * 520;
    ctx.beginPath();
    for (let i = 0; i < 120; i++) { const x = wrap(i * 97 - cameraX * .3, W + 40) - 20, y = wrap(i * 53 + fall, H); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 16); }
    ctx.stroke();
    return true;
  } catch { return false; } finally { ctx.restore(); }
}

/** World-space ground of one walking floor: wet mud, two tyre ruts, puddles catching the depot light. */
export function drawRouteDepotGroundV188(ctx, floor, { time = 0, reducedMotion = false } = {}) {
  if (!ctx?.save || !floor) return false;
  ctx.save();
  try {
    const y = Number(floor.y) || 0, h = Math.max(Number(floor.h) || 0, 52), x0 = Number(floor.x) || 0, w = Number(floor.w) || 0;
    ctx.fillStyle = '#1a1713'; ctx.fillRect(x0, y, w, h);
    ctx.fillStyle = '#26211a'; ctx.fillRect(x0, y, w, 6);
    ctx.fillStyle = '#100e0b'; ctx.fillRect(x0, y + 14, w, 4); ctx.fillRect(x0, y + 30, w, 4); // ruts
    for (let x = x0 + 40 - (x0 % 40); x < x0 + w; x += 140) {
      ctx.fillStyle = 'rgba(120,140,140,.22)'; ctx.beginPath(); ctx.ellipse(x + (x % 3) * 20, y + 4, 34 + (x % 5) * 6, 3, 0, 0, Math.PI * 2); ctx.fill();
      if (!reducedMotion && Math.floor(time * 6 + x) % 5 === 0) { ctx.strokeStyle = 'rgba(170,190,195,.35)'; ctx.beginPath(); ctx.ellipse(x + 10, y + 3, 6, 1.5, 0, 0, Math.PI * 2); ctx.stroke(); }
    }
    return true;
  } catch { return false; } finally { ctx.restore(); }
}

/** Screen-space near rain (over the world, under the HUD). Still with reduced motion. */
export function drawRouteDepotRainV188(ctx, { cameraX = 0, time = 0, reducedMotion = false, W = 1280, H = 720 } = {}) {
  if (!ctx?.save) return false;
  ctx.save();
  try {
    ctx.strokeStyle = 'rgba(175,200,210,.28)'; ctx.lineWidth = 1.2;
    const fall = reducedMotion ? 0 : time * 900;
    ctx.beginPath();
    for (let i = 0; i < 140; i++) { const x = wrap(i * 131 - cameraX * 1.1, W + 60) - 30, y = wrap(i * 71 + fall, H + 40) - 20; ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 26); }
    ctx.stroke();
    ctx.fillStyle = 'rgba(10,16,18,.18)'; ctx.fillRect(0, 0, W, H); // wet, low light
    return true;
  } catch { return false; } finally { ctx.restore(); }
}
