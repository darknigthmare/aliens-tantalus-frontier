// V188 (bible §38.10) — the crew aboard sits down: a standing specialist walks to a free chair of the room, sits facing its
// table, works on a tablet, then gets up and goes back. During a dialogue: points at the room's map, or opens a hand.
// Everything is cut from the shipped atlases (assets/openai/sprites/normalized/npcs/<slug>-locomotion-sheet.png). Runtime
// only: nothing is saved, no service, schedule or dialogue changes. Durations and distances are [PROPOSÉ].
import { getHubRoomLifePlanV136 } from './hub-room-life-v136.js';
import { getHubInteractionPropBoundsV136 } from './hub-prop-placements-v136.js';
import { resolveHumanSpriteDrawableV164 } from './npc-matte-apertures-v164.js';
import { resolveHumanAtlasGeometryV133 } from './human-visual-contract-v133.js';
import { clearRoomDoorwayPostV188 } from './npc-life-v136.js';
import { CREW_SPRITE_IDS } from './sprite-animation-runtime.js';
import { HUB_DECKS } from './hub-opening-v88.js';

const finite = (value, fallback = 0) => Number.isFinite(value) ? value : fallback, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const HUB_SEATED_V188 = Object.freeze({ reach: 460, near: 420, tries: 2, delay: 5, stay: 26, sit: .7, ahead: 24, boot: 11, hip: .47, knee: .735, breadth: .8, lean: -.05 });
// Cell with both hands on a tablet or a tool, standing, nothing hanging over the thighs. Armed crew (Doyle, Rook, Velez, ECHO-A) stay up.
export const SEATED_CELL = Object.freeze({ 'asha-mbaye': 8, 'bishop-9': 10, 'cal-mercer': 8, 'david-8r': 10, 'idris-kwan': 8, 'jun-park': 8, 'leila-s-rensen': 9, 'maksim-orlov': 8, 'mara-vega': 8, 'noor-okafor': 0, 'pablo-reyes': 0 });
const LEG_X = Object.freeze({ 'noor-okafor': 131, 'pablo-reyes': 129, 'bishop-9': 108 }); // middle of the legs in the cell, 113 for the others
// Cells drawn in a stride: each leg on its own [hip, knee, sole, half-width], far leg first.
const STRIDE = Object.freeze({ 'leila-s-rensen': [[112, 103, 87, 17], [130, 146, 143, 17]], 'idris-kwan': [[106, 104, 91, 19], [126, 142, 136, 19]] });
const POINT_CELL = Object.freeze({ 'asha-mbaye': 10, 'cal-mercer': 10, 'david-8r': 9, 'idris-kwan': 9, 'jun-park': 9 });
const HAND_CELL = Object.freeze({ 'asha-mbaye': 10, 'echo-a': 10, 'tamsin-velez': 10, rook: 10 });
/** Rooms with a map or a planning table to point at: from the station itself, or where the bridge's map table stands. */
const MAPS = Object.freeze({ briefing: null, 'combat-information': null, bridge: Object.freeze({ x: 225 }) });
const slugOf = npc => String(npc?.crewId || '').replace(/^crew-\d+-/, '');
const smooth = t => { const u = clamp(t, 0, 1); return u * u * (3 - 2 * u); };

const SEATS = new Map();
/** The real chairs drawn in a room: middle and height of the seat, side the sitter faces. */
export function hubSeatsV188(room) {
  if (!room?.id) return [];
  if (!SEATS.has(room.id)) SEATS.set(room.id, (getHubRoomLifePlanV136(room)?.items || []).filter(item => item.cell === 'seat-side' && item.usefulSurfaceV139?.bounds)
    .map(item => { const facing = item.mirroredV139 ? 1 : -1, x = item.usefulSurfaceV139.bounds.x + item.usefulSurfaceV139.bounds.w / 2; return Object.freeze({ role: item.role, x, y: item.usefulSurfaceV139.bounds.y, facing, stand: x + facing * HUB_SEATED_V188.ahead }); }));
  return SEATS.get(room.id);
}
/** Pure: hip of the sitter for `u` from 0 (standing) to 1 (seated), feet at the origin, y up. */
export function seatedHipV188(u, { height = 92, seatHeight = 25 } = {}) {
  const S = HUB_SEATED_V188, thigh = height * (S.knee - S.hip), shin = height * (1 - S.knee), k = smooth(u), low = Math.min(seatHeight + 6, shin + 2);
  let x = -Math.sqrt(Math.max(0, thigh ** 2 - (low - shin) ** 2)) * Math.sin(k * Math.PI / 2), y = shin + thigh - (shin + thigh - low) * k; const d = Math.hypot(x, y), limit = thigh + shin - .01;
  if (d > limit) { x *= limit / d; y *= limit / d; } return { x, y };
}
/** Pure: knee between a hip and a planted ankle, both bones at their own length, bent forward. */
export function seatedKneeV188(hip, ankle, thigh, shin) {
  const dx = hip.x - ankle.x, dy = hip.y - ankle.y, r = clamp(Math.hypot(dx, dy), Math.abs(thigh - shin) + .01, thigh + shin), a = Math.acos(clamp((shin ** 2 + r ** 2 - thigh ** 2) / (2 * shin * r), -1, 1)), base = Math.atan2(dy, dx) - a;
  return { x: ankle.x + Math.cos(base) * shin, y: ankle.y + Math.sin(base) * shin };
}
/** Pure: the legs of one cell, back to front, at `u`: source points (cell pixels) and solved points (pixels from the feet, y up). */
export function seatedPoseV188(slug, u, { scale = .42, bottom = 240, seatHeight = 25 } = {}) {
  const S = HUB_SEATED_V188, height = 92, top = bottom - height / scale, hipY = top + height * S.hip / scale, kneeY = top + height * S.knee / scale, mid = LEG_X[slug] || 113, hip = seatedHipV188(u, { height, seatHeight });
  const legs = (STRIDE[slug] || [[mid, mid, mid, 88]]).map(([hx, kx, sx, half]) => {
    const from = { hip: { x: hx, y: hipY }, knee: { x: kx, y: kneeY }, ankle: { x: sx, y: bottom - S.boot / scale }, sole: { x: sx, y: bottom } }, thigh = Math.hypot(kx - hx, kneeY - hipY) * scale, shin = Math.hypot(sx - kx, from.ankle.y - kneeY) * scale;
    const ankle = { x: (sx - mid) * scale, y: S.boot }, own = { x: hip.x + (hx - mid) * scale * (1 - smooth(u)), y: hip.y }, d = Math.hypot(own.x - ankle.x, own.y - ankle.y), limit = thigh + shin - .01; if (d > limit) { own.x = ankle.x + (own.x - ankle.x) * limit / d; own.y = ankle.y + (own.y - ankle.y) * limit / d; }
    return { from, half, thigh, shin, hip: own, knee: seatedKneeV188(own, ankle, thigh, shin), ankle }; });
  return { legs, hip, mid, hipY };
}
function bone(ctx, image, source, s, from, to, a, b, half, breadth) { // the source segment from→to laid on a→b
  const turn = Math.atan2(to.x - from.x, to.y - from.y), length = Math.hypot(to.x - from.x, to.y - from.y), pad = 9;
  ctx.save(); ctx.translate(a.x, -a.y); ctx.rotate(Math.atan2(a.y - b.y, b.x - a.x) - Math.PI / 2); ctx.scale(breadth, 1);
  ctx.beginPath(); ctx.rect(-half * s, -pad * s, 2 * half * s, (length + 2 * pad) * s); ctx.clip(); ctx.rotate(turn);
  ctx.drawImage(image, source.x, source.y, source.width, source.height, -from.x * s, -from.y * s, source.width * s, source.height * s); ctx.restore();
}
/** Draws a crew member at `u` of sitting down, from one atlas cell. */
export function drawSeatedCrewV188(ctx, image, geometry, slug, u, { seatHeight, breath = 0 } = {}) {
  const S = HUB_SEATED_V188, { source, scale: s, flip, pivot } = geometry, pose = seatedPoseV188(slug, u, { scale: s, bottom: (pivot.y - geometry.sprite.y) / s, seatHeight }), k = smooth(u), breadth = 1 - (1 - S.breadth) * k, drawable = resolveHumanSpriteDrawableV164(image);
  ctx.save(); ctx.translate(pivot.x, pivot.y); if (flip) ctx.scale(-1, 1); ctx.translate((pose.mid - source.width / 2) * s, 0);
  for (const leg of pose.legs) { 
    const boot = leg.from.ankle.y - 3; ctx.drawImage(drawable, source.x + leg.from.sole.x - leg.half, source.y + boot, 2 * leg.half, leg.from.sole.y - boot, leg.ankle.x - leg.half * s, -(leg.from.sole.y - boot) * s, 2 * leg.half * s, (leg.from.sole.y - boot) * s); // the boot stays flat and still
    bone(ctx, drawable, source, s, leg.from.knee, leg.from.ankle, leg.knee, leg.ankle, leg.half, breadth); bone(ctx, drawable, source, s, leg.from.hip, leg.from.knee, leg.hip, leg.knee, leg.half, breadth); }
  const cut = pose.hipY + 7; ctx.translate(pose.hip.x, -pose.hip.y + breath); ctx.rotate(S.lean * k);
  ctx.drawImage(drawable, source.x, source.y, source.width, cut, -pose.mid * s, -pose.hipY * s, source.width * s, cut * s);
  ctx.restore(); return true;
}

export function withHubSeatedCrewV188(Base) {
  if (Base.hubSeatedCrewV188) return Base;
  return class HubSeatedCrewV188 extends Base {
    static hubSeatedCrewV188 = true;
    /** Seat an idle specialist may walk to now, or null. */
    hubSeatForV188(npc, room) {
      const taken = seat => (this.npcs || []).some(peer => peer !== npc && peer.alive !== false && (peer.seatV188?.seat === seat || Math.abs(peer.x + peer.w / 2 - seat.stand) < 34 && Math.abs(peer.y - npc.y) < 16));
      return hubSeatsV188(room).filter(seat => Math.abs(npc.y + npc.h - seat.y) < 40 && Math.abs(seat.stand - npc.x - npc.w / 2) <= HUB_SEATED_V188.reach && !taken(seat))
        .sort((a, b) => Math.abs(a.stand - npc.x - npc.w / 2) - Math.abs(b.stand - npc.x - npc.w / 2))[0] || null;
    }
    /** On arrival in the scene the person nearest a chair is already seated; someone standing in front of it is moved aside. */
    seatOnArrivalV188(npc, room) {
      const life = npc.lifeV136, free = x => !(this.npcs || []).some(peer => peer.roomId === npc.roomId && peer !== moved && Math.abs(peer.x - x) < 58) && !hubSeatsV188(room).some(seat => Math.abs(seat.stand - x - npc.w / 2) < 54) && x > room.xStart + 96 && x + npc.w < room.xEnd - 96;
      let moved = null;
      const seat = hubSeatsV188(room).filter(entry => Math.abs(npc.y + npc.h - entry.y) < 40 && Math.abs(entry.stand - npc.x - npc.w / 2) <= HUB_SEATED_V188.near && !this.npcs.some(peer => peer !== npc && peer.seatV188?.seat === entry)).sort((a, b) => Math.abs(a.stand - npc.x - npc.w / 2) - Math.abs(b.stand - npc.x - npc.w / 2))[0];
      if (!seat) return false; const x = seat.stand - npc.w / 2, crowd = this.npcs.filter(peer => peer !== npc && peer.roomId === npc.roomId && Math.abs(peer.x - x) < 52), places = [];
      for (const peer of crowd) { // only people this layer owns and who stand still
        if (peer.mobile || !this.seatOwnedV188?.has(peer) || !peer.lifeV136 || peer.seatV188) return false; moved = peer; let spot = null;
        for (let away = 0; away < 700 && spot === null; away += 20) for (const side of [1, -1]) { const at = peer.x + side * away, post = clearRoomDoorwayPostV188(room, at, npc.w); if (spot === null && Math.abs(post - at) < 1 && free(at) && Math.abs(at - x) >= 58 && !places.some(([, taken]) => Math.abs(taken - at) < 58)) spot = at; }
        if (spot === null) return false; places.push([peer, spot]);
      }
      for (const [peer, spot] of [...places, [npc, x]]) { peer.x = peer.min = peer.max = spot; peer.lifeV136 = { ...peer.lifeV136, x: spot, homeX: spot, velocity: 0 }; }
      Object.assign(npc.lifeV136, { workX: x, tripPhase: 'work', tripClock: 0 }); npc.seatXV188 = x; npc.seatV188 = { seat, workX: x, u: 1, time: 0, settled: true }; npc.facing = npc.lifeV136.facing = seat.facing; return true;
    }
    stepHubNpcLifeV136(npc, delta, options) {
      const before = npc.lifeV136, result = super.stepHubNpcLifeV136(npc, delta, options), life = npc.lifeV136, S = HUB_SEATED_V188;
      if (npc.dialogueGestureV188 && !(npc.workClock > 0)) npc.dialogueGestureV188 = null;
      if (!life || !(delta > 0)) return result;
      const calm = !npc.mobile && !npc.annexNativeV141 && npc.alive !== false && !npc.downed && !npc.alerted && !(npc.alertClock > 0) && !(npc.supportClock > 0) && !this.crisis?.active && npc.routinePhaseV62 !== 'onboarding-post';
      (this.seatOwnedV188 ||= new WeakSet()).add(npc);
      const room = HUB_DECKS[this.state?.deck]?.rooms.find(entry => entry.id === npc.roomId), able = Object.hasOwn(SEATED_CELL, slugOf(npc));
      if (npc.seatContextV188 !== life.context) { npc.seatContextV188 = life.context; npc.seatArrivalV188 = .1; npc.seatTriesV188 = 0; npc.seatV188 = null; }
      if (npc.seatArrivalV188 > 0 && (npc.seatArrivalV188 -= delta) <= 0 && calm && able && room && life.tripPhase === 'rest') { if (this.seatOnArrivalV188(npc, room)) return result; }
      let sit = npc.seatV188;
      if (sit && (!calm || !['approach', 'work'].includes(life.tripPhase) || life.workX !== sit.workX)) { if (!(sit.u > 0)) npc.seatTriesV188++; sit = npc.seatV188 = null; }
      if (!sit) {
        npc.seatWaitV188 = calm && life.tripPhase === 'rest' && !(npc.workClock > 0) ? finite(npc.seatWaitV188) + delta : 0;
        if (npc.seatWaitV188 < S.delay + life.seed % 7 || life.workX !== null && life.workX !== npc.seatXV188 || !able || npc.seatTriesV188 >= S.tries) return result;
        npc.seatWaitV188 = 0; const seat = this.hubSeatForV188(npc, room); if (!seat) return result;
        npc.seatXV188 = life.workX = seat.stand - npc.w / 2; life.tripPhase = 'approach'; life.tripClock = 0; npc.seatV188 = { seat, workX: life.workX, u: 0, time: 0 }; return result;
      }
      if (life.tripPhase !== 'work' || Math.abs(npc.x - sit.workX) > 1) return result;
      life.tripClock = 0; npc.facing = life.facing = sit.seat.facing; // the visit lasts as long as the person sits
      if (!(npc.workClock > 0)) sit.time += Math.min(delta, .1);
      const up = !sit.settled && sit.time > S.stay + life.seed % 11; sit.u = this.reducedMotion ? up ? 0 : 1 : clamp(sit.u + (up ? -1 : 1) * delta / S.sit, 0, 1);
      if (up && sit.u === 0) { npc.seatV188 = null; life.tripPhase = 'return'; }
      return result;
    }
    interactWithNpc(npc) {
      if (npc && !npc.alerted) {
        const slug = slugOf(npc), middle = npc.x + npc.w / 2, seated = npc.seatV188?.u > 0, map = !seated && Object.hasOwn(MAPS, npc.roomId) && POINT_CELL[slug] !== undefined;
        const box = map && (MAPS[npc.roomId] || getHubInteractionPropBoundsV136(HUB_DECKS[this.state?.deck]?.rooms.find(entry => entry.id === npc.roomId))), at = box ? box.x + finite(box.w) / 2 : null;
        const target = Number.isFinite(at) && Math.abs(at - middle) > 14 && Math.abs(at - middle) < 480 ? at : null, side = Math.sign((target ?? finite(this.player?.x) + finite(this.player?.w) / 2) - middle);
        if (!seated && side && npc.lifeV136) npc.facing = npc.lifeV136.facing = side;
        npc.dialogueGestureV188 = { kind: target !== null ? 'point-map' : 'speak', frame: target !== null ? POINT_CELL[slug] : HAND_CELL[slug] ?? 8 };
      }
      return super.interactWithNpc(npc);
    }
    npcAnimationRequest(npc) {
      const request = super.npcAnimationRequest(npc), gesture = npc?.dialogueGestureV188, sheetId = CREW_SPRITE_IDS[npc?.crewId]; if (!request || !sheetId || npc.alerted || npc.alertClock > 0) return request;
      const cell = this.crewSeatedV188(npc) ? SEATED_CELL[slugOf(npc)] : gesture && npc.workClock > 0 ? npc.workClock > .7 ? gesture.frame : 8 : null; // the ordinary atlas holds these cells
      return cell === null ? request : { sheetId, clipId: cell < 8 ? 'idle' : 'role-work', frame: cell };
    }
    crewSeatedV188(npc) { const sit = npc?.seatV188; return Boolean(sit?.u > 0 && npc.lifeV136?.tripPhase === 'work' && Math.abs(npc.x - sit.workX) <= 1); }
    drawNpcLifeV136(ctx, image, npc, sample, geometry) {
      const sit = npc?.seatV188;
      if (!this.crewSeatedV188(npc)) return super.drawNpcLifeV136(ctx, image, npc, sample, geometry);
      const cell = SEATED_CELL[slugOf(npc)], sheet = sample?.sheet, seated = sheet && resolveHumanAtlasGeometryV133({ actor: npc, sheet, column: cell % 4, row: Math.floor(cell / 4), surface: 'hub' });
      if (!seated || !image?.complete || image.naturalWidth !== seated.sourceWidth || !String(sheet.path).includes('locomotion')) return super.drawNpcLifeV136(ctx, image, npc, sample, geometry);
      return drawSeatedCrewV188(ctx, image, seated, slugOf(npc), sit.u, { seatHeight: npc.y + npc.h - sit.seat.y, breath: this.reducedMotion ? 0 : Math.sin(npc.lifeV136.time * 1.7) * .35 });
    }
  };
}
