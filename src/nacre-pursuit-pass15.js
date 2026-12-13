// Nacre-7, §14.4. One depth order per crossing between two sonar returns.
// A fixed step is shared by the live vehicle and the save replay. Neither
// animation time nor a claimed position is authoritative.
export const NACRE_STAGES_PASS15 = [
  { id: 'nacre-pursuit', title: ['Poursuite', 'Pursuit'], score: 'queens',
    briefing: ['Navarre suit un double écho. Gardez le MANTA dans le sillage entre les arêtes.',
      'Navarre is tracking a double echo. Keep the MANTA in its wake between the spurs.'] },
  { id: 'nacre-nest', title: ['Le nid', 'The nest'], score: 'deep',
    briefing: ['Trois cheminées ferment le nid. Le courant de fond inverse la dérive. Passez au centre des anneaux.',
      'Three chimneys enclose the nest. The bottom current reverses the drift. Cross the middle of each ring.'] },
  { id: 'nacre-ascent', title: ['Remontée', 'Ascent'], score: 'queens',
    briefing: ['La Reine coupe le faisceau derrière vous. Remontez le câble avant le retour du ressac.',
      'The queen crosses the beam behind you. Follow the cable up before the surge returns.'] }
];
export const NACRE_GATES_PASS15 = [143, 211, 294, 247, 309, 203, 116, 227, 309, 228, 305, 238, 175, 212, 98];
export const NACRE_CURRENTS_PASS15 = [8, 15, -16, 10, -21, 31, -30, 27, -36, 33, -29, 38, -32, 39, 34];
export const SPAN_PASS15 = 415;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const middle = i => i < 0 ? 216 : NACRE_GATES_PASS15[Math.min(i, 14)];
export function trenchPass15(x) {
  const n = clamp(x / SPAN_PASS15, 0, 15);
  const i = Math.floor(n), f = n - i;
  const curve = f * f * (3 - 2 * f);
  const center = middle(i - 1) + (middle(i) - middle(i - 1)) * curve;
  const flex = 8 * Math.sin(x * .026) + 4 * Math.cos(.071 * x);
  const gap = Math.min(140, 94 + Math.sin(f * Math.PI) * 45 - 7 * Math.floor(i / 5));
  return { top: Math.max(0, center - gap + flex), bottom: Math.min(432, center + gap + flex) };
}

export function diveStepPass15(orders, trim) {
  const index = orders.length;
  if (index > 14 || !Number.isInteger(trim) || trim < 40 || trim > 392) return null;
  let y = 216;
  if (index) {
    const prev = orders.at(-1);
    y = altitude(index - 1, prev);
  }
  return crossing(index, y, trim);
}

// Each successful pass brakes against the guide ring. Its final depth is
// determined by the commanded depth and the measured cross-current.
function altitude(index, trim) { return trim + NACRE_CURRENTS_PASS15[index]; }
function crossing(index, start, trim) {
  const frames = [];
  const drift = NACRE_CURRENTS_PASS15[index], target = NACRE_GATES_PASS15[index];
  const end = altitude(index, trim), delta = trim - start;
  let hit = false;
  for (let tick = 0; tick <= 120; tick++) {
    const u = tick / 120;
    // Ease off both motors at the ring. The cross-current peaks in the
    // middle of the pass, then settles as the pilot reclaims the rudder.
    const ease = u * u * (3 - 2 * u);
    const x = SPAN_PASS15 * (index + u);
    const y = tick === 120 ? end : start + (delta + drift) * ease + drift * .35 * Math.sin(Math.PI * u) ** 2;
    const slope = ((delta + drift) * 6 * u * (1 - u) + drift * .35 * Math.PI * Math.sin(2 * Math.PI * u)) / SPAN_PASS15;
    const pitch = Math.atan(slope) * .78;
    frames.push({ x, y, pitch });
    for (const dx of [-43, 0, 43]) {
      const rock = trenchPass15(x + dx), hull = y + Math.sin(pitch) * dx;
      const half = dx ? 10 : 21;
      if (hull - half < rock.top || hull + half > rock.bottom) hit = true;
    }
    if (hit) break;
  }
  const radius = 38 - Math.floor(index / 5) * 6;
  const missed = Math.abs(end - target) > radius;
  return { frames, target, drift, radius, hit, missed, success: !hit && !missed };
}

export function cleanDivePass15(raw) {
  const orders = [];
  if (!Array.isArray(raw)) return orders;
  for (const trim of raw.slice(0, 15)) {
    if (!diveStepPass15(orders, trim)?.success) break;
    orders.push(trim);
  }
  return orders;
}

export function divePositionPass15(orders) {
  const n = orders.length, index = Math.min(14, n);
  const gate = NACRE_GATES_PASS15[index], drift = NACRE_CURRENTS_PASS15[index];
  return { stage: NACRE_STAGES_PASS15[Math.floor(index / 5)], index, gate, drift, radius: 38 - Math.floor(index / 5) * 6,
    x: n * SPAN_PASS15, y: n ? altitude(n - 1, orders.at(-1)) : 216, pitch: 0, done: n === 15 };
}
