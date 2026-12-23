/** V188 placed mines (spec 014, T409; bible §38.11): the three mines of the catalogue are put down, not thrown.
 *
 * Pose at the operator's feet, arming delay, trigger on an active hostile, directional blast for the two marine
 * mines, pulse on the machines for the Sevastopol one. The device spent is the one the weapon row counts
 * (`ammo`/`ammoReserve`): picking a mine up gives that same device back, a checkpoint mints none.
 *
 * Documented (secondary sources):
 *  - M20 Claymore: laser trip-wire, steel balls, « explosive cone » (d-infinity.net fan article on Aliens: Colonial Marines);
 *  - GEM-80: « emits a laser beam that, if tripped, causes the device to explode », « drives the fragmentation matrix
 *    forward », activation radius 2.5 m, outer blast 6 m (avpgalaxy.net list of Aliens: Dark Descent);
 *  - EMP mine: stuns everyone around it, « great against humans and androids », and makes noise (gamepressure.com guide of
 *    Alien: Isolation). In that game it is THROWN: putting it down is a project adaptation.
 * [PROPOSÉ]: every other value below, the pick-up, the ceiling and the grace of the placer. Scale: 1 m = 51 px.
 */
import { firstProjectileObstacleV83 } from './projectile-collision-v83.js';
import { resolveWeaponActionProfileV130 } from './weapon-actions-v130.js';
import { drawWeaponShapeV188, weaponShapeBoundsV188 } from './weapon-shapes-v188.js';

const M = 51;
export const PLACED_MINE_RULES_V188 = Object.freeze({
  armSeconds: 1.2, graceSeconds: 3, maxPlaced: 6, maxCarried: 6, minGap: 34, reach: 74, width: 26, height: 18, beamHeight: 12,
  empHold: Object.freeze({ synthetic: 6, human: 2.5, bossShare: .35 }), pulseSeconds: .6
});
const R = PLACED_MINE_RULES_V188;
/** `beam`: length of the trip laser; `cone`: half-angle of the blast (90° = forward half-plane); `trigger`: radius around the mine. */
export const PLACED_MINES_V188 = Object.freeze({
  'weapon-260-m20-claymore-mine': Object.freeze({ kind: 'claymore', beam: 150, cone: 30, radius: 390 }),
  'weapon-293-gem-80-mine': Object.freeze({ kind: 'gem-80', beam: Math.round(2.5 * M), cone: 90, radius: 6 * M }),
  'weapon-290-sevastopol-emp-mine': Object.freeze({ kind: 'emp', trigger: 90, radius: 200 })
});
export const placedMineSpecV188 = weaponId => Object.hasOwn(PLACED_MINES_V188, weaponId) ? PLACED_MINES_V188[weaponId] : null;

export const PLACED_MINE_PAIRS_V188 = Object.freeze([
  ['F  POSER LA MINE', 'F  PLACE THE MINE'], ['E  RÉCUPÉRER LA MINE', 'E  RECOVER THE MINE'],
  ['S  COUVERTURE · F  POSER LA MINE', 'S  COVER · F  PLACE THE MINE'],
  ['ARMEMENT', 'ARMING'], ['ARMÉE', 'ARMED'], ['TROP DE MINES POSÉES', 'TOO MANY MINES PLACED'],
  ['UNE MINE EST DÉJÀ POSÉE ICI', 'A MINE IS ALREADY PLACED HERE']
]);

const finite = (value, fallback = 0) => Number.isFinite(value) ? value : fallback;
const list = value => Array.isArray(value) ? value : [];
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const activeEnemy = enemy => enemy?.alive && !enemy.dormant && !enemy.ventTransit && !enemy.captured
  && (!enemy.rearEntryV130 || enemy.rearEntryV130.phase === 'active') && (enemy.planeV130 || enemy.plane || 'gameplay') === 'gameplay';
const surfaces = engine => [...new Set([...list(engine.platforms), ...list(engine.lifts)])].filter(item => !item.destroyed);
const solids = engine => ({ walls: [...list(engine.walls), ...list(engine.covers)], doors: engine.closedDoorColliders?.() || engine.doors || [],
  platforms: [], bounds: engine.missionLevelBounds || { width: 6200, height: 1080 } });
const under = (item, x) => x > item.x && x < item.x + item.w;
const nearest = (point, box) => ({ x: clamp(point.x, box.x, box.x + box.w), y: clamp(point.y, box.y, box.y + box.h) });
const roleOf = (engine, actor) => actor === engine.player ? 'player' : actor === engine.coop ? 'coop' : actor?.crewId ? `squad:${actor.crewId}` : null;
const byRole = (engine, role) => [engine.player, engine.coop, ...list(engine.squadActors)].filter(Boolean).find(actor => roleOf(engine, actor) === role) || null;
const isSynthetic = enemy => enemy.biology === 'synthetic' || enemy.mechanical === true || enemy.caste === 'synthetic';

export function withPlacedMinesV188(Base) {
  if (Base.placedMinesV188) return Base;
  return class PlacedMinesRuntimeV188 extends Base {
    static placedMinesV188 = true;

    start(options = {}) { this.minesV188 = []; this.minePulsesV188 = []; this.mineSerialV188 = 0; return super.start(options); }
    stop(...args) { const result = super.stop(...args); this.minesV188 = []; this.minePulsesV188 = []; return result; }

    mineRoomV188() { return this.forgeActiveRoomIdV141 || null; }
    /** The mines of the room being played (a Forge project swaps rooms, coordinates are local to each). */
    roomMinesV188() { const room = this.mineRoomV188(); return list(this.minesV188).filter(mine => mine.roomId === room); }

    performWeaponActionV130(actor, profile, aim) {
      const spec = placedMineSpecV188(profile?.weaponId);
      return spec ? this.placeMineV188(actor, profile, aim) : super.performWeaponActionV130(actor, profile, aim);
    }

    placeMineV188(actor, profile, aim) {
      if (actor.grounded !== true || !(actor.ammo > 0 || actor.ammoReserve > 0)) return false;
      const player = !actor.squadMember, mines = this.roomMinesV188();
      const refuse = text => { if (player) this.locked?.(text); actor.fireClock = Math.max(finite(actor.fireClock), .4); return false; };
      if (this.minesV188.length >= R.maxPlaced) return refuse('TROP DE MINES POSÉES');
      const facing = aim.facing < 0 ? -1 : 1, middle = actor.x + actor.w / 2, feet = actor.y + actor.h;
      const ground = x => surfaces(this).find(item => under(item, x) && Math.abs(item.y - feet) < 8);
      // In front of the boots; against a wall or at a ledge, between them.
      const ahead = middle + facing * (actor.w / 2 + 10);
      const wall = firstProjectileObstacleV83({ x: middle, y: feet - R.height, w: 0, h: 0 }, { x: ahead + facing * R.width / 2 - middle, y: 0 }, solids(this));
      const x = !wall && ground(ahead) ? ahead : middle, support = ground(x);
      if (!support) return false;
      if (mines.some(mine => Math.abs(mine.x - x) < (player ? R.minGap : 220) && Math.abs(mine.y - support.y) < 40)) return refuse('UNE MINE EST DÉJÀ POSÉE ICI');
      if (actor.ammo > 0) actor.ammo -= 1; else actor.ammoReserve -= 1;
      actor.facing = facing; actor.fireClock = profile.cooldown; actor.shots = finite(actor.shots) + 1;
      if (actor.squadMember) actor.actions = finite(actor.actions) + 1;
      this.setInteractionAnimation?.(actor, 'ground-interact', .45);
      const mine = { id: `mine-v188:${++this.mineSerialV188}`, weaponId: profile.weaponId, owner: actor, x, y: support.y, facing, age: 0,
        supportId: support.id || null, roomId: this.mineRoomV188(), beam: 0 };
      this.minesV188.push(mine);
      this.audio?.cue?.('weapon-dry-fire');
      this.onEvent?.({ type: 'mine-placed-v188', mineId: mine.id, weaponId: mine.weaponId, coop: Boolean(actor.coop) });
      return true;
    }

    /** A mine rides its lift and falls to the next surface when its own is destroyed. */
    settleMineV188(mine, dt, ground) {
      const support = ground.find(item => item.id && item.id === mine.supportId && under(item, mine.x));
      if (support) { mine.y = support.y; return; }
      const below = ground.filter(item => under(item, mine.x) && item.y >= mine.y - 1).sort((a, b) => a.y - b.y)[0];
      if (!below) { mine.y += 700 * dt; if (mine.y > (this.missionLevelBounds?.height || 1080)) mine.gone = true; return; }
      mine.y = Math.min(below.y, mine.y + 700 * dt);
      if (mine.y >= below.y) mine.supportId = below.id || null;
    }

    mineTripV188(mine, spec, world) {
      const origin = { x: mine.x, y: mine.y - R.beamHeight, w: 0, h: 0 };
      if (spec.beam) {
        const stop = firstProjectileObstacleV83(origin, { x: mine.facing * spec.beam, y: 0 }, world);
        mine.beam = stop ? Math.abs(stop.x - mine.x) : spec.beam;
        const left = mine.facing > 0 ? mine.x : mine.x - mine.beam;
        return this.enemies.find(enemy => activeEnemy(enemy) && enemy.x < left + mine.beam && enemy.x + enemy.w > left
          && enemy.y < origin.y && enemy.y + enemy.h > origin.y - 4) || null;
      }
      return this.enemies.find(enemy => {
        if (!activeEnemy(enemy)) return false;
        const point = nearest(origin, enemy), dx = point.x - origin.x, dy = point.y - origin.y;
        return Math.hypot(dx, dy) <= spec.trigger && !firstProjectileObstacleV83(origin, { x: dx, y: dy }, world);
      }) || null;
    }

    advanceMinesV188(dt) {
      const world = solids(this), ground = surfaces(this);
      for (const mine of this.roomMinesV188()) {
        const spec = placedMineSpecV188(mine.weaponId), armed = mine.age >= R.armSeconds;
        mine.age = Math.min(600, mine.age + dt);
        this.settleMineV188(mine, dt, ground);
        if (!armed && mine.age >= R.armSeconds) { this.audio?.cue?.('tracker-near'); this.onEvent?.({ type: 'mine-armed-v188', mineId: mine.id, weaponId: mine.weaponId }); }
        if (mine.age < R.armSeconds || mine.gone) continue;
        const target = this.mineTripV188(mine, spec, world);
        if (target) this.detonateMineV188(mine, spec, target);
      }
      this.minesV188 = this.minesV188.filter(mine => !mine.gone);
    }

    detonateMineV188(mine, spec, target) {
      mine.gone = true;
      const damage = finite(resolveWeaponActionProfileV130(mine.weaponId)?.damage);
      this.onEvent?.({ type: 'mine-triggered-v188', mineId: mine.id, weaponId: mine.weaponId, enemyId: target?.id || null });
      if (spec.kind === 'emp') return this.pulseMineV188(mine, spec, damage);
      const limit = Math.cos(spec.cone * Math.PI / 180), operators = [this.player, this.coop, ...list(this.squadActors)];
      const accepts = (box, origin) => {
        // The operator who has just put it down, and the AI squad mates who cannot read the laser, are spared.
        if (operators.includes(box) && (box.squadMember || box === mine.owner && mine.age < R.graceSeconds)) return false;
        const point = nearest(origin, box), dx = point.x - origin.x, dy = point.y - origin.y, length = Math.hypot(dx, dy);
        return length < 1 || dx * mine.facing / length >= limit - 1e-6;
      };
      const size = 10, projectile = { id: mine.id, weaponId: mine.weaponId, owner: mine.owner, kind: 'grenade', x: mine.x - size / 2, y: mine.y - R.beamHeight - size / 2,
        w: size, h: size, age: mine.age, damage, resolved: false };
      this.explodeGrenadeV130(projectile, { weaponId: mine.weaponId, radius: spec.radius, accepts });
      return true;
    }

    /** The pulse holds the machines, dazes the humans, leaves the creatures alone. */
    pulseMineV188(mine, spec, damage) {
      const origin = { x: mine.x, y: mine.y - R.beamHeight, w: 0, h: 0 }, world = solids(this);
      let affected = 0;
      for (const enemy of list(this.enemies)) {
        if (!activeEnemy(enemy)) continue;
        const synthetic = isSynthetic(enemy), human = !synthetic && enemy.biology === 'human';
        if (!synthetic && !human) continue;
        const point = nearest(origin, enemy), dx = point.x - origin.x, dy = point.y - origin.y;
        if (Math.hypot(dx, dy) > spec.radius || firstProjectileObstacleV83(origin, { x: dx, y: dy }, world)) continue;
        enemy.empHoldV188 = Math.max(finite(enemy.empHoldV188), (synthetic ? R.empHold.synthetic : R.empHold.human) * (enemy.isBoss ? R.empHold.bossShare : 1));
        enemy.vx = 0; enemy.attacking = false; affected++;
        if (synthetic) this.applyEnemyDamage(enemy, damage, { owner: mine.owner, kind: 'explosive-splash', family: 'electric', id: mine.id, weaponId: mine.weaponId, x: origin.x, y: origin.y });
      }
      this.minePulsesV188.push({ x: origin.x, y: origin.y, radius: spec.radius, age: 0, roomId: mine.roomId });
      this.audio?.cue?.('door-locked');
      this.emitEnemyNoiseV130?.({ x: mine.x, y: origin.y, w: 1, h: 1 }, 700, 'explosion');
      this.onEvent?.({ type: 'mine-pulse-v188', mineId: mine.id, weaponId: mine.weaponId, x: origin.x, y: origin.y, affected });
      return true;
    }

    updateEnemy(enemy, delta) {
      if (enemy?.empHoldV188 > 0 && enemy.alive) {
        enemy.empHoldV188 = Math.max(0, enemy.empHoldV188 - Math.max(0, finite(delta)));
        if (enemy.grounded !== false) { enemy.vx = 0; enemy.attacking = false; return undefined; }
      }
      return super.updateEnemy(enemy, delta);
    }

    update(delta) {
      const result = super.update(delta);
      if (!this.running || this.paused || this.enemyAtlasLoadingPausedV65 || this.userCasteLoadingV88 || this.mission?.state !== 'active') return result;
      const dt = clamp(finite(delta), 0, .1);
      // The generic start reserve and the ammunition crates count cartridges: nobody carries 72 mines.
      for (const actor of [this.player, this.coop]) if (actor && placedMineSpecV188(this.weaponActionProfileV130?.(actor)?.weaponId))
        actor.ammoReserve = clamp(finite(actor.ammoReserve), 0, Math.max(0, R.maxCarried - finite(actor.ammo)));
      if (this.minesV188?.length) {
        const advance = () => this.advanceMinesV188(dt);
        if (this.withEnemySpriteCollisionGeometry) this.withEnemySpriteCollisionGeometry(advance); else advance();
      }
      if (this.minePulsesV188?.length) this.minePulsesV188 = this.minePulsesV188.filter(pulse => (pulse.age += dt) < R.pulseSeconds);
      return result;
    }

    // —— Pick-up: the shared E selection. Only an operator who carries that mine can stow it again. ——
    recoverableMineV188(actor = this.player) {
      const profile = actor?.alive && !actor.downed && this.weaponActionProfileV130?.(actor);
      if (!profile || !placedMineSpecV188(profile.weaponId) || finite(actor.ammo) + finite(actor.ammoReserve) >= R.maxCarried) return null;
      const x = actor.x + actor.w / 2, feet = actor.y + actor.h;
      return this.roomMinesV188().filter(mine => !mine.gone && mine.weaponId === profile.weaponId && Math.abs(mine.x - x) <= R.reach && Math.abs(mine.y - feet) < 40)
        .sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0] || null;
    }
    interactionCandidatesV188(actor = this.player) {
      const found = super.interactionCandidatesV188?.(actor) || [], mine = this.recoverableMineV188(actor);
      if (mine) found.push({ kind: 'mine-v188', category: 'pickup', target: mine,
        distance: this.interactionRankDistanceV188(actor, { x: mine.x, y: mine.y - R.height, w: 0, h: R.height }), prompt: 'E  RÉCUPÉRER LA MINE' });
      return found;
    }
    interact(actor = this.player) {
      const choice = this.minesV188?.length ? this.selectInteractionTargetV188?.(actor) : null;
      if (choice?.kind !== 'mine-v188') return super.interact(actor);
      if (!this.canPerformGameplayAction?.(actor)) return false;
      const mine = choice.target;
      this.minesV188 = this.minesV188.filter(entry => entry !== mine);
      actor.ammoReserve = finite(actor.ammoReserve) + 1;
      this.setInteractionAnimation?.(actor, 'ground-interact', .35);
      this.onEvent?.({ type: 'mine-recovered-v188', mineId: mine.id, weaponId: mine.weaponId, coop: Boolean(actor.coop) });
      return true;
    }
    getInteractionPrompt(actor = this.player) {
      const prompt = super.getInteractionPrompt(actor);
      if (!placedMineSpecV188(this.weaponActionProfileV130?.(actor)?.weaponId)) return prompt;
      const choice = this.minesV188?.length && actor?.alive ? this.selectInteractionTargetV188?.(actor) : null;
      if (choice?.kind === 'mine-v188') return choice.prompt;
      return typeof prompt === 'string' ? prompt.replace('F  LANCER UNE GRENADE', 'F  POSER LA MINE') : prompt;
    }
    weaponActionHudLabelV130(actor = this.player) {
      const label = super.weaponActionHudLabelV130(actor);
      return placedMineSpecV188(this.weaponActionProfileV130?.(actor)?.weaponId) ? `MINE ${finite(actor.ammo) + finite(actor.ammoReserve)}` : label;
    }

    drawWorld(ctx) {
      const result = super.drawWorld(ctx);
      if (ctx && (this.minesV188?.length || this.minePulsesV188?.length)) { ctx.save(); try { this.drawMinesV188(ctx); } finally { ctx.restore(); } }
      return result;
    }
    drawMinesV188(ctx) {
      const calm = Boolean(this.accessibilityRuntime?.reducedMotion), left = finite(this.camera?.x) - 200, right = left + 1680;
      for (const mine of this.roomMinesV188()) {
        if (mine.x < left || mine.x > right) continue;
        const spec = placedMineSpecV188(mine.weaponId), armed = mine.age >= R.armSeconds, blink = calm || Math.floor(mine.age * (armed ? 2 : 7)) % 2 === 0;
        const bounds = weaponShapeBoundsV188(mine.weaponId);
        ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(mine.x - R.width / 2 - 2, mine.y - 2, R.width + 4, 3);
        if (bounds) {
          const [bl, bt, br, bb] = bounds, scale = Math.min(R.width / (br - bl), R.height / (bb - bt));
          ctx.save(); ctx.translate(mine.x, mine.y); ctx.scale(mine.facing * scale, scale); ctx.translate(-(bl + br) / 2, -bb); drawWeaponShapeV188(ctx, mine.weaponId); ctx.restore();
        }
        if (armed && spec.beam && mine.beam > 0) {
          const from = mine.x + mine.facing * R.width / 2, end = mine.x + mine.facing * mine.beam, y = mine.y - R.beamHeight;
          ctx.strokeStyle = 'rgba(255,70,58,.3)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(from, y); ctx.lineTo(end, y); ctx.stroke();
          ctx.strokeStyle = 'rgba(255,122,104,.95)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(from, y); ctx.lineTo(end, y); ctx.stroke();
          ctx.fillStyle = '#ff8a76'; ctx.fillRect(end - 1.5, y - 2, 3, 4);
        }
        ctx.fillStyle = blink ? armed ? '#ff5a48' : '#ffc45a' : '#40211d'; ctx.beginPath(); ctx.arc(mine.x, mine.y - R.height - 3, 2.4, 0, Math.PI * 2); ctx.fill();
        // The word, not the colour alone, tells the state.
        const text = armed ? 'ARMÉE' : 'ARMEMENT', y = mine.y - R.height - 12;
        ctx.font = '700 10px ui-monospace, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = 'rgba(2,8,7,.78)'; const wide = (ctx.measureText?.(text)?.width || text.length * 6) + 8; ctx.fillRect(mine.x - wide / 2, y - 10, wide, 13);
        ctx.fillStyle = armed ? '#ff9d8c' : '#ffd68a'; ctx.fillText(text, mine.x, y);
        if (!armed) { ctx.fillStyle = '#ffc45a'; ctx.fillRect(mine.x - wide / 2, y + 2, wide * mine.age / R.armSeconds, 1.5); }
      }
      const room = this.mineRoomV188();
      for (const pulse of list(this.minePulsesV188)) {
        if (pulse.roomId !== room) continue;
        const t = pulse.age / R.pulseSeconds, reach = calm ? pulse.radius : pulse.radius * (1 - (1 - t) * (1 - t));
        ctx.strokeStyle = `rgba(150,214,255,${(1 - t) * .9})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(pulse.x, pulse.y, reach, Math.PI, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = `rgba(210,240,255,${(1 - t) * .7})`; ctx.lineWidth = 1.5;
        for (let i = 0; i < 7; i++) {
          const angle = Math.PI + (i + .5) / 7 * Math.PI, c = Math.cos(angle), s = Math.sin(angle);
          ctx.beginPath(); ctx.moveTo(pulse.x + c * reach * .5, pulse.y + s * reach * .5);
          ctx.lineTo(pulse.x + c * reach * .7 - s * 9, pulse.y + s * reach * .7 + c * 9); ctx.lineTo(pulse.x + c * reach * .74 + s * 7, pulse.y + s * reach * .74 - c * 7); ctx.lineTo(pulse.x + c * reach, pulse.y + s * reach); ctx.stroke();
        }
      }
      ctx.strokeStyle = 'rgba(160,220,255,.9)'; ctx.lineWidth = 1.4;
      for (const enemy of list(this.enemies)) {
        if (!(enemy.empHoldV188 > 0) || !enemy.alive || enemy.x + enemy.w < left || enemy.x > right) continue;
        const beat = calm ? 0 : Math.floor(enemy.empHoldV188 * 9) % 3;
        for (let i = 0; i < 3; i++) {
          const x = enemy.x + enemy.w * (.25 + .25 * i), y = enemy.y + enemy.h * (.2 + .22 * ((i + beat) % 3));
          ctx.beginPath(); ctx.moveTo(x - 7, y - 8); ctx.lineTo(x + 2, y - 2); ctx.lineTo(x - 3, y + 2); ctx.lineTo(x + 7, y + 9); ctx.stroke();
        }
      }
    }

    captureResumeState() {
      const state = super.captureResumeState();
      const mines = list(this.minesV188).map(mine => ({ id: mine.id, weaponId: mine.weaponId, ownerId: roleOf(this, mine.owner), x: mine.x, y: mine.y,
        facing: mine.facing, age: mine.age, supportId: mine.supportId, roomId: mine.roomId }));
      const holds = list(this.enemies).filter(enemy => enemy.alive && enemy.empHoldV188 > 0).map(enemy => ({ id: enemy.id, seconds: enemy.empHoldV188 }));
      return mines.length || holds.length ? { ...state, placedMinesV188: { schema: 188, serial: this.mineSerialV188, mines, holds } } : state;
    }
    applyResumeState(raw) {
      const result = super.applyResumeState(raw);
      if (!result?.applied) return result;
      this.minesV188 = []; this.minePulsesV188 = []; this.mineSerialV188 = 0;
      const saved = raw?.placedMinesV188;
      if (saved?.schema !== 188) return result;
      this.mineSerialV188 = clamp(Math.floor(finite(saved.serial)), 0, 999999);
      const bounds = this.missionLevelBounds || { width: 6200, height: 1080 }, seen = new Set();
      for (const entry of list(saved.mines)) {
        if (this.minesV188.length >= R.maxPlaced) break;
        if (!placedMineSpecV188(entry?.weaponId) || !/^mine-v188:\d{1,7}$/.test(String(entry.id)) || seen.has(entry.id)
          || ![entry.x, entry.y, entry.age].every(Number.isFinite) || entry.x < 0 || entry.x > bounds.width || entry.y < 0 || entry.y > bounds.height || entry.age < 0) continue;
        seen.add(entry.id);
        this.minesV188.push({ id: entry.id, weaponId: entry.weaponId, owner: byRole(this, entry.ownerId) || this.player, x: entry.x, y: entry.y, facing: entry.facing < 0 ? -1 : 1,
          age: Math.min(600, entry.age), supportId: typeof entry.supportId === 'string' ? entry.supportId : null, roomId: typeof entry.roomId === 'string' ? entry.roomId : null, beam: 0 });
      }
      for (const entry of list(saved.holds)) {
        const enemy = list(this.enemies).find(item => item.id === entry?.id && item.alive);
        if (enemy) enemy.empHoldV188 = clamp(finite(entry.seconds), 0, R.empHold.synthetic);
      }
      return result;
    }

    /** Read-only state (tests, development tools). */
    getPlacedMinesStateV188() {
      return { maxPlaced: R.maxPlaced, mines: list(this.minesV188).map(mine => ({ id: mine.id, weaponId: mine.weaponId, kind: placedMineSpecV188(mine.weaponId).kind,
        x: mine.x, y: mine.y, facing: mine.facing, armed: mine.age >= R.armSeconds, beam: mine.beam, owner: roleOf(this, mine.owner) })) };
    }
  };
}
