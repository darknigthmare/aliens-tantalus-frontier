// V188 — combat de la campagne, lot C : la traque de l'Interlude « Quarantaine »
// à bord du Tantalus (bible §5.4 étape 3, §9.1). La crise de l'Interlude reste
// la crise du hub liée au pont 2 (décision du propriétaire du 2026-11-23, P-4) ;
// cette couche lui ajoute, sur ce pont et pendant cette crise seulement, les
// systèmes de survie que la bible lui attribue et qui n'existaient que dans
// l'opération de survie V70 :
// - coupure de courant au début de la traque : pont 2 dans le noir (lampe du
//   marine) ;
// - routage d'énergie au tableau de l'atelier : LUMIÈRES (le pont s'éclaire),
//   CAMÉRAS (chaque menace est signalée à travers l'obscurité et le relevé donne
//   les menaces par salle), CLOISONS (les cloisons fermées retiennent les
//   créatures ; seul le marine les ouvre en s'approchant) ; une voie à la fois ;
// - soudure des cloisons (E maintenu) : une cloison soudée reste fermée pour le
//   marine comme pour les créatures ; celles qui s'y heurtent l'entament, la
//   soudure finit par céder ; on peut la défaire (E maintenu) ;
// - acide persistant : une créature abattue laisse une flaque qui brûle.
// Les autres crises du hub ne changent pas. Décision du propriétaire LC-4
// (2026-11-28) : le routage et les soudures (avec leur intégrité) sont sauvegardés
// dans la crise du hub (`hub.activeCrisis.interludeHuntV188`, champ additif) et
// retrouvés à la reprise ; l'acide et la soudure en cours restent de la session.
// Toutes les valeurs sont [PROPOSÉ].
//
// Décisions du propriétaire du 2026-12-05 (revue INTERLUDE-FIN, Q-IF-1 et Q-IF-2) : une seule créature, plus
// résistante, traquée à travers le pont (et non quatre menaces) ; le tir maintenu du hub (F ou Entrée) tire en
// continu comme en mission. Pour que la traque ne se résume pas à tenir la gâchette, la créature encaisse
// (dégâts réduits tant qu’elle a une issue), fuit après une rafale et se régénère en fuyant ; au bout du pont
// elle passe par un conduit et ressort à l’autre bout de son secteur. Elle ne prend tous les dégâts qu’acculée :
// entre le marine et une cloison qui la retient (soudée, ou fermée sous l’énergie des cloisons). Souder et router
// redeviennent nécessaires. Chaque blessure (28 points encaissés) laisse une flaque d’acide. Valeurs `INTERLUDE_STALKER_V188` : [PROPOSÉ].
//
// Fidélité (aucune fidélité « 1:1 ») — documenté : portes soudées et conduits
// (*Alien*, 1979 ; *Aliens*, 1986), sang acide (*Alien*, 1979) ; adapté par le
// projet : tableau de routage à trois voies, cloisons alimentées ; à définir :
// l'art du tableau et des cordons de soudure (primitives Canvas).

import { HUB_DECKS, HUB_WORLD } from './hub-game.js';

export const INTERLUDE_HUNT_DECK_V188 = 2;
export const INTERLUDE_HUNT_RULES_V188 = Object.freeze({
  weldSeconds: 3, unweldSeconds: 2, weldReach: 90, panelReach: 110, maxWelds: 2,
  clawPerSecond: 9, weldIntegrity: 100,
  acid: Object.freeze({ seconds: 6, damage: 5, interval: .5, w: 64, cap: 6 }),
  routes: Object.freeze(['lights', 'cameras', 'doors'])
});
const R = INTERLUDE_HUNT_RULES_V188;
/** Q-IF-1/Q-IF-2 (2026-12-05): the one creature of the hunt. All values [PROPOSÉ]. */
export const INTERLUDE_STALKER_V188 = Object.freeze({
  health: 420, damage: 12, attackSeconds: .9, reach: 16, speed: 118, w: 56, h: 80,
  openDamageFactor: .1, edgeReach: 24,
  woundForAcid: 28, burstToFlee: 40, burstDecayPerSecond: 4, fleeSeconds: 5, fleeSpeed: 210, regenPerSecond: 8
});
const S = INTERLUDE_STALKER_V188;
export const INTERLUDE_HUNT_ROUTE_LABELS_V188 = Object.freeze({
  off: Object.freeze({ fr: 'COUPÉ', en: 'CUT' }), lights: Object.freeze({ fr: 'LUMIÈRES', en: 'LIGHTS' }),
  cameras: Object.freeze({ fr: 'CAMÉRAS', en: 'CAMERAS' }), doors: Object.freeze({ fr: 'CLOISONS', en: 'BULKHEADS' })
});
/** The next route of the junction (cut → lights → cameras → bulkheads → lights …). */
export const nextInterludeRouteV188 = route => R.routes[(R.routes.indexOf(route) + 1) % R.routes.length];
/** One step of a weld under claws: never below zero; at zero the weld gives way. */
export function stepInterludeWeldV188(integrity, { clawing = 0, dt = 0 } = {}) {
  const value = Math.max(0, (Number(integrity) || 0) - Math.max(0, clawing) * R.clawPerSecond * Math.max(0, Number(dt) || 0));
  return { integrity: value, broken: value <= 0 };
}
/** Bulkheads that hold creatures back: welded ones always, closed ones when the power feeds the bulkheads. */
export function interludeBlockingDoorsV188(doors, hunt) {
  return (Array.isArray(doors) ? doors : []).filter(door => !door.lift && (hunt?.welds?.[door.id]?.integrity > 0 || (hunt?.route === 'doors' && !(door.progress >= .82))));
}

/** LC-4: the saved part of the hunt (route and welds), or null when there is nothing valid for this crisis. */
export function normalizeInterludeHuntRecordV188(raw, crisisId) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || raw.schema !== 188 || typeof crisisId !== 'string' || raw.crisisId !== crisisId) return null;
  const route = raw.route === 'off' || R.routes.includes(raw.route) ? raw.route : 'off';
  const welds = {};
  for (const [id, weld] of Object.entries(raw.welds && typeof raw.welds === 'object' && !Array.isArray(raw.welds) ? raw.welds : {})) {
    const integrity = Math.round(Number(weld?.integrity));
    if (!/^[a-z0-9:_-]{1,80}$/i.test(id) || !Number.isFinite(integrity) || integrity <= 0 || Object.keys(welds).length >= R.maxWelds) continue;
    welds[id] = { integrity: Math.min(R.weldIntegrity, integrity) };
  }
  return { schema: 188, crisisId, route, welds };
}
export const interludeHuntRecordV188 = hunt => hunt ? normalizeInterludeHuntRecordV188({ schema: 188, crisisId: hunt.crisisId, route: hunt.route, welds: hunt.welds }, hunt.crisisId) : null;

const centre = actor => actor.x + actor.w / 2;

export function withHubInterludeHuntV188(Base) {
  if (Base.hubInterludeHuntV188) return Base;
  return class HubInterludeHuntV188 extends Base {
    static hubInterludeHuntV188 = true;

    /** The hunt runs while the deck-bound Interlude crisis is active and the marine is on its deck. */
    interludeHuntActiveV188() {
      return Boolean(!this.editorPlaytest && this.crisis?.active && this.crisis.deckV188 === INTERLUDE_HUNT_DECK_V188 && this.state?.deck === INTERLUDE_HUNT_DECK_V188);
    }
    interludeHuntV188State() {
      if (!this.crisis?.active || this.crisis.deckV188 !== INTERLUDE_HUNT_DECK_V188) { this.interludeHuntV188 = null; return null; }
      if (!this.interludeHuntV188 || this.interludeHuntV188.crisisId !== this.crisis.id) {
        // LC-4: a resumed crisis finds its route and its welds again (the power cut was already announced).
        const saved = normalizeInterludeHuntRecordV188(this.state?.activeCrisis?.interludeHuntV188, this.crisis.id);
        this.interludeHuntV188 = { crisisId: this.crisis.id, route: saved?.route || 'off', welds: saved ? { ...saved.welds } : {}, acid: [], holding: null, announced: Boolean(saved), message: null };
        if (saved) this.onAction?.({ action: 'interlude-hunt:resumed', route: saved.route, welds: Object.keys(saved.welds).length });
      }
      return this.interludeHuntV188;
    }
    /** LC-4: writes the route and the welds into the saved crisis (persisted with the hub), then asks for a save when `now`. */
    storeInterludeHuntV188({ now = true } = {}) {
      const hunt = this.interludeHuntV188, crisis = this.state?.activeCrisis;
      if (!hunt || !crisis || typeof crisis !== 'object' || crisis.id !== hunt.crisisId) return false;
      crisis.interludeHuntV188 = interludeHuntRecordV188(hunt);
      if (now) this.persist?.();
      return true;
    }
    /** The power junction stands in the workshop (room 3 of deck 2). */
    interludeHuntPanelXV188() { return (2 + .3) * HUB_WORLD.roomWidth; }
    interludeHuntBulkheadsV188() { return (this.doorStates || []).filter(door => !door.lift && door.kind !== 'lift'); }
    interludeHuntNearestDoorV188() {
      const x = centre(this.player);
      return this.interludeHuntBulkheadsV188().filter(door => Math.abs(door.x - x) <= R.weldReach).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0] || null;
    }
    interludeHuntMessageV188(text, seconds = 4) { const hunt = this.interludeHuntV188; if (hunt) hunt.message = { text, until: seconds }; }

    update(delta) {
      const active = this.interludeHuntActiveV188(), hunt = active ? this.interludeHuntV188State() : null;
      const before = hunt ? new Map((this.enemies || []).map(enemy => [enemy, enemy.x])) : null;
      const result = super.update(delta);
      if (!hunt || !this.interludeHuntActiveV188()) return result;
      const dt = Math.max(0, Math.min(.1, Number(delta) || 0));
      if (!hunt.announced) { hunt.announced = true; this.interludeHuntMessageV188('Coupure de courant au pont 2. Tableau de l’atelier : router l’énergie. Les cloisons se soudent (E maintenu).', 7); this.onAction?.({ action: 'interlude-hunt:power-cut', crisisId: hunt.crisisId }); }
      if (hunt.message && (hunt.message.until -= dt) <= 0) hunt.message = null;
      this.stepInterludeHuntHoldV188(dt);
      // Bulkheads that hold: welded ones (and closed ones fed by the power) stop the creatures; they claw the welds.
      const blocking = interludeBlockingDoorsV188(this.interludeHuntBulkheadsV188(), hunt);
      for (const enemy of this.enemies || []) {
        if (!enemy.alive || !before.has(enemy)) continue;
        const from = before.get(enemy) + enemy.w / 2, to = centre(enemy), gap = enemy.w / 2 + 14;
        // Held when its leading edge reaches the bulkhead from the side it came from.
        const door = blocking.find(entry => { const side = Math.sign(from - entry.x) || 1; return side < 0 ? to > entry.x - gap - .01 : to < entry.x + gap + .01; });
        if (!door) continue;
        const side = Math.sign(from - door.x) || 1;
        enemy.x = door.x + side * (enemy.w / 2 + 14) - enemy.w / 2; enemy.attacking = true;
        const weld = hunt.welds[door.id];
        if (weld) {
          const step = stepInterludeWeldV188(weld.integrity, { clawing: 1, dt });
          weld.integrity = step.integrity;
          if (step.broken) { delete hunt.welds[door.id]; this.storeInterludeHuntV188(); this.interludeHuntMessageV188('Une soudure cède : la créature passe la cloison !', 4); this.onAction?.({ action: 'interlude-hunt:weld-broken', doorId: door.id }); }
          else if (Math.floor(step.integrity / 10) !== Math.floor((step.integrity + R.clawPerSecond * dt) / 10)) this.storeInterludeHuntV188({ now: false });
        }
      }
      // A welded bulkhead stays shut for the marine too.
      for (const door of this.interludeHuntBulkheadsV188()) if (hunt.welds[door.id]) door.progress = 0;
      // Persistent acid.
      hunt.acid = hunt.acid.filter(pool => (pool.remaining -= dt) > 0);
      for (const pool of hunt.acid) {
        pool.clock = (pool.clock || 0) + dt;
        if (this.player?.alive && this.player.grounded && Math.abs(centre(this.player) - pool.x) < R.acid.w / 2 + this.player.w / 2 - 6 && pool.clock >= R.acid.interval) {
          pool.clock = 0; this.damagePlayer(R.acid.damage);
        }
      }
      return result;
    }
    /** Q-IF-1: the Interlude crisis brings one tougher creature, whatever count the host recorded. */
    configureCrisis(rawCrisis) {
      const result = super.configureCrisis(rawCrisis);
      if (this.crisis?.deckV188 !== INTERLUDE_HUNT_DECK_V188) return result;
      const crisisEnemies = [...(this.enemies || []), ...(this.crisisHeldV188 || [])].filter(enemy => enemy.source === 'crisis');
      const [stalker] = crisisEnemies;
      if (!stalker) return result;
      const drop = new Set(crisisEnemies.slice(1));
      this.enemies = (this.enemies || []).filter(enemy => !drop.has(enemy));
      this.crisisHeldV188 = (this.crisisHeldV188 || []).filter(enemy => !drop.has(enemy));
      const floor = stalker.y + stalker.h;
      Object.assign(stalker, { health: S.health, maxHealth: S.health, damage: S.damage, speed: S.speed, w: S.w, h: S.h, y: floor - S.h,
        stalkerV188: true, burstV188: 0, fleeV188: 0 });
      this.crisis.initialThreats = 1;
      return result;
    }
    interludeStalkerV188() { return (this.enemies || []).find(enemy => enemy.stalkerV188 && enemy.alive) || null; }
    /** The side the creature would run to (away from the marine): -1 or 1. */
    interludeStalkerAwayV188(enemy) { return Math.sign(centre(enemy) - centre(this.player)) || enemy.fleeDirV188 || 1; }
    /** Cornered: shut in between the marine and a bulkhead that holds it, on its way out. The deck ends are vents, not corners. */
    interludeStalkerCorneredV188(enemy, hunt = this.interludeHuntV188) {
      const away = this.interludeStalkerAwayV188(enemy), x = centre(enemy);
      return interludeBlockingDoorsV188(this.interludeHuntBulkheadsV188(), hunt).some(door => Math.sign(door.x - x) === away);
    }
    updateCombat(delta) {
      const hunt = this.interludeHuntActiveV188() ? this.interludeHuntV188State() : null;
      const alive = hunt ? (this.enemies || []).filter(enemy => enemy.alive) : [];
      const stalker = hunt ? this.interludeStalkerV188() : null, dt = Math.max(0, Math.min(.1, Number(delta) || 0));
      let stalkerBefore = null;
      if (stalker) {
        // Q-IF-2: with a way out it shrugs off most of a shot; held against a bulkhead it takes all of it.
        const cornered = this.interludeStalkerCorneredV188(stalker, hunt);
        for (const projectile of this.projectiles || []) {
          projectile.baseDamageV188 ??= projectile.damage;
          projectile.damage = cornered ? projectile.baseDamageV188 : projectile.baseDamageV188 * S.openDamageFactor;
        }
        if (stalker.fleeV188 > 0) stalker.attackClock = Math.max(stalker.attackClock || 0, .5);
        stalkerBefore = { x: stalker.x, health: stalker.health, cornered };
      }
      const result = super.updateCombat(delta);
      if (stalker && stalker.alive) this.stepInterludeStalkerV188(stalker, stalkerBefore, dt);
      if (hunt) for (const enemy of alive) if (!enemy.alive && hunt.acid.length < 32) {
        hunt.acid.push({ x: centre(enemy), remaining: R.acid.seconds, clock: 0 });
        hunt.acid = hunt.acid.slice(-R.acid.cap);
      }
      return result;
    }
    stepInterludeStalkerV188(stalker, before, dt) {
      const taken = Math.max(0, before.health - stalker.health), hunt = this.interludeHuntV188;
      // Acid blood (Alien, 1979): every wound of a shot's weight spills a pool where it stands.
      stalker.woundV188 = (stalker.woundV188 || 0) + taken;
      while (hunt && stalker.woundV188 >= S.woundForAcid) {
        stalker.woundV188 -= S.woundForAcid;
        hunt.acid.push({ x: centre(stalker), remaining: R.acid.seconds, clock: 0 }); hunt.acid = hunt.acid.slice(-R.acid.cap);
      }
      stalker.burstV188 = Math.max(0, (stalker.burstV188 || 0) - S.burstDecayPerSecond * dt) + taken;
      if (stalker.fleeV188 <= 0 && !before.cornered && stalker.burstV188 >= S.burstToFlee) {
        stalker.fleeV188 = S.fleeSeconds; stalker.burstV188 = 0; stalker.fleeDirV188 = this.interludeStalkerAwayV188(stalker);
        this.interludeHuntMessageV188('La créature encaisse et décroche. Acculez-la contre une cloison.', 4);
        this.onAction?.({ action: 'interlude-hunt:creature-fled', health: Math.round(stalker.health) });
      }
      if (!(stalker.fleeV188 > 0)) {
        // It closes the last stride: the hub's crisis creatures stop a step short of the marine, this one strikes.
        const reach = (stalker.w + this.player.w) / 2 + S.reach;
        if (this.player?.alive && stalker.attackClock <= 0 && Math.abs(centre(stalker) - centre(this.player)) <= reach) {
          this.damagePlayer(stalker.damage); stalker.attackClock = S.attackSeconds; stalker.attacking = true;
        }
        return;
      }
      if (before.cornered) { stalker.fleeV188 = 0; return; } // held at a bulkhead: it turns and fights
      stalker.fleeV188 = Math.max(0, stalker.fleeV188 - dt);
      stalker.health = Math.min(stalker.maxHealth, stalker.health + S.regenPerSecond * dt);
      stalker.facing = stalker.fleeDirV188; stalker.attacking = false;
      stalker.x = Math.max(10, Math.min(HUB_WORLD.width - stalker.w - 10, before.x + stalker.fleeDirV188 * S.fleeSpeed * dt));
      const atEdge = stalker.fleeDirV188 < 0 ? stalker.x <= 10 + S.edgeReach : stalker.x >= HUB_WORLD.width - stalker.w - 10 - S.edgeReach;
      if (!atEdge) return;
      // The deck end is a vent: it comes out at the other end of its sector (the nearest holding bulkhead or the other end).
      const back = -stalker.fleeDirV188, x = centre(stalker);
      const doors = interludeBlockingDoorsV188(this.interludeHuntBulkheadsV188(), this.interludeHuntV188).filter(door => Math.sign(door.x - x) === back)
        .sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x));
      const exitX = doors[0] ? doors[0].x - back * (stalker.w / 2 + 40) : (back < 0 ? 10 + S.edgeReach + 40 + stalker.w / 2 : HUB_WORLD.width - 10 - S.edgeReach - 40 - stalker.w / 2);
      stalker.x = Math.max(10, Math.min(HUB_WORLD.width - stalker.w - 10, exitX - stalker.w / 2));
      stalker.fleeV188 = 0; stalker.ventedV188 = (stalker.ventedV188 || 0) + 1;
      this.interludeHuntMessageV188('Elle s’engouffre dans un conduit… et ressort plus loin.', 4);
      this.onAction?.({ action: 'interlude-hunt:creature-vented', x: Math.round(stalker.x) });
    }
    stepInterludeHuntHoldV188(dt) {
      const hunt = this.interludeHuntV188, holding = hunt?.holding;
      if (!holding) return;
      const door = this.interludeHuntBulkheadsV188().find(entry => entry.id === holding.doorId);
      if (!door || !this.keys?.has('KeyE') || !this.player?.alive || Math.abs(centre(this.player) - door.x) > R.weldReach + 10) { hunt.holding = null; return; }
      holding.progress = Math.min(1, holding.progress + dt / (holding.kind === 'weld' ? R.weldSeconds : R.unweldSeconds));
      if (holding.progress < 1) return;
      hunt.holding = null;
      if (holding.kind === 'weld') {
        hunt.welds[door.id] = { integrity: R.weldIntegrity }; door.progress = 0; this.storeInterludeHuntV188();
        this.interludeHuntMessageV188('Cloison soudée.', 3); this.onAction?.({ action: 'interlude-hunt:welded', doorId: door.id });
      } else { delete hunt.welds[door.id]; this.storeInterludeHuntV188(); this.interludeHuntMessageV188('Soudure défaite.', 3); this.onAction?.({ action: 'interlude-hunt:unwelded', doorId: door.id }); }
    }
    /** What E does during the hunt, or null (then the hub's own interaction runs). */
    interludeHuntActionV188() {
      if (!this.interludeHuntActiveV188() || !this.player?.alive) return null;
      const hunt = this.interludeHuntV188State(), x = centre(this.player);
      if (Math.abs(x - this.interludeHuntPanelXV188()) <= R.panelReach) return { kind: 'route', prompt: `E — ROUTER L’ÉNERGIE · ${INTERLUDE_HUNT_ROUTE_LABELS_V188[hunt.route].fr} → ${INTERLUDE_HUNT_ROUTE_LABELS_V188[nextInterludeRouteV188(hunt.route)].fr}` };
      const door = this.interludeHuntNearestDoorV188();
      if (door) {
        const weld = hunt.welds[door.id], progress = hunt.holding?.doorId === door.id ? Math.round(hunt.holding.progress * 100) : 0;
        if (weld) return { kind: 'unweld', door, prompt: `E (MAINTENIR) — DESSOUDER LA CLOISON · SOUDURE ${Math.round(weld.integrity)} %${progress ? ` · ${progress} %` : ''}` };
        if (Object.keys(hunt.welds).length < R.maxWelds) return { kind: 'weld', door, prompt: `E (MAINTENIR) — SOUDER LA CLOISON${progress ? ` · ${progress} %` : ''}` };
      }
      return null;
    }
    interact() {
      const action = this.running ? this.interludeHuntActionV188() : null;
      if (!action) return super.interact();
      const hunt = this.interludeHuntV188;
      if (action.kind === 'route') {
        hunt.route = nextInterludeRouteV188(hunt.route); this.storeInterludeHuntV188();
        this.audio?.ui?.();
        this.interludeHuntMessageV188({ lights: 'Énergie vers les lumières : le pont 2 s’éclaire.', cameras: 'Énergie vers les caméras : chaque menace est signalée.', doors: 'Énergie vers les cloisons : fermées, elles retiennent les créatures.' }[hunt.route], 4);
        this.onAction?.({ action: 'interlude-hunt:route', route: hunt.route });
        return;
      }
      hunt.holding = { kind: action.kind, doorId: action.door.id, progress: 0 };
    }
    statusPrompt() { return this.interludeHuntActionV188()?.prompt || super.statusPrompt(); }
    /** Readable state of the hunt (HUD and snapshot). */
    interludeHuntLinesV188() {
      const hunt = this.interludeHuntV188;
      if (!hunt || !this.interludeHuntActiveV188()) return [];
      const lines = [`ÉNERGIE · ${INTERLUDE_HUNT_ROUTE_LABELS_V188[hunt.route].fr} · CLOISONS SOUDÉES ${Object.keys(hunt.welds).length}/${R.maxWelds}`];
      if (hunt.route === 'cameras') {
        const width = HUB_WORLD.roomWidth, deck = HUB_DECKS[INTERLUDE_HUNT_DECK_V188];
        const counts = new Map();
        for (const enemy of this.enemies || []) if (enemy.alive) { const room = Math.max(0, Math.min(3, Math.floor(centre(enemy) / width))); counts.set(room, (counts.get(room) || 0) + 1); }
        lines.push(`CAMÉRAS · ${[...counts].sort((a, b) => a[0] - b[0]).map(([room, count]) => `${deck?.rooms?.[room]?.name?.toUpperCase?.() || `SALLE ${room + 1}`} ${count}`).join(' · ') || 'AUCUN MOUVEMENT'}`);
      }
      return lines;
    }
    getSnapshot() {
      const snapshot = super.getSnapshot?.() || {}, hunt = this.interludeHuntV188;
      return hunt ? { ...snapshot, interludeHuntV188: { route: hunt.route, welds: Object.fromEntries(Object.entries(hunt.welds).map(([id, weld]) => [id, Math.round(weld.integrity)])),
        acid: hunt.acid.length, active: this.interludeHuntActiveV188(), lines: this.interludeHuntLinesV188() } } : snapshot;
    }

    drawWorld(ctx) {
      super.drawWorld(ctx);
      const hunt = this.interludeHuntV188;
      if (!hunt || !this.interludeHuntActiveV188() || !ctx) return;
      ctx.save();
      try {
        const floor = this.player.y + this.player.h;
        // Slot interlude-power-junction: the junction of the workshop.
        const px = this.interludeHuntPanelXV188();
        ctx.fillStyle = '#26323a'; ctx.fillRect(px - 22, floor - 110, 44, 70);
        ctx.fillStyle = { off: '#e15b4f', lights: '#f1d37a', cameras: '#5fb9d1', doors: '#5fd18b' }[hunt.route]; ctx.fillRect(px - 14, floor - 100, 28, 10);
        // Slot interlude-weld-bead: the welded bulkheads.
        for (const door of this.interludeHuntBulkheadsV188()) if (hunt.welds[door.id]) {
          ctx.fillStyle = '#e0a33a'; ctx.fillRect(door.x - 5, floor - 200, 10, 200 * hunt.welds[door.id].integrity / R.weldIntegrity);
        }
        // Slot interlude-acid-pool.
        for (const pool of hunt.acid) { ctx.fillStyle = `rgba(167,199,66,${Math.min(.8, pool.remaining / 3)})`; ctx.fillRect(pool.x - R.acid.w / 2, floor - 6, R.acid.w, 6); }
      } finally { ctx.restore(); }
    }
    drawHud(ctx) {
      const hunt = this.interludeHuntV188;
      if (hunt && this.interludeHuntActiveV188() && ctx && hunt.route !== 'lights') {
        // Power cut: the deck is dark around the marine's lamp (screen space, under the HUD).
        const sx = centre(this.player) - (this.camera?.x || 0), sy = this.player.y + 40;
        ctx.save();
        const gradient = ctx.createRadialGradient?.(sx, sy, 60, sx, sy, 300);
        if (gradient) { gradient.addColorStop(0, 'rgba(2,4,6,0)'); gradient.addColorStop(1, 'rgba(2,4,6,.78)'); ctx.fillStyle = gradient; } else ctx.fillStyle = 'rgba(2,4,6,.5)';
        ctx.fillRect(0, 0, 1280, 720);
        // Cameras: every threat marked through the dark.
        if (hunt.route === 'cameras') for (const enemy of this.enemies || []) if (enemy.alive) {
          ctx.strokeStyle = '#5fb9d1'; ctx.lineWidth = 2; ctx.strokeRect(enemy.x - (this.camera?.x || 0) - 6, enemy.y - 6, enemy.w + 12, enemy.h + 12);
        }
        ctx.restore();
      }
      super.drawHud(ctx);
      if (!hunt || !this.interludeHuntActiveV188() || !ctx) return;
      ctx.save();
      try {
        ctx.font = '700 12px ui-monospace, monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#e2d6a8';
        this.interludeHuntLinesV188().forEach((line, index) => ctx.fillText(line, 640, 110 + index * 16));
        if (hunt.holding) { ctx.fillStyle = 'rgba(4,12,9,.85)'; ctx.fillRect(490, 580, 300, 12); ctx.fillStyle = '#e0a33a'; ctx.fillRect(490, 580, 300 * hunt.holding.progress, 12); }
        if (hunt.message) { ctx.font = '14px sans-serif'; ctx.fillStyle = '#d8e6d8'; ctx.fillText(hunt.message.text, 640, 150); }
      } finally { ctx.restore(); }
    }
  };
}
