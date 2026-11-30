// V188 — owner decision LC-5 (2026-11-28): specific effects of three field tools that only had the
// generic V124 effect (`live-restraint`, `deep-scan`). All values are [PROPOSÉ].
//   * Catch Pole: immobilises a facehugger or a small creature (stops it in place); a larger target
//     keeps the generic 8 s restraint (slowed, not held).
//   * Seismic Surveyor: on top of the scan, reveals what moves in the ducts or under the floor
//     (vent transit, dormant or ambush lurkers) and heavy steps (heavy castes and large statures),
//     at a longer range than the motion pulse.
//   * Pathogen Scanner (contamination scanner): on top of the scan, marks embryo carriers (C3's
//     carrier civilian, any actor flagged as a host) and contaminated creatures (pathogen biology).
// The layer only reads the existing V124 commit (`commitFieldActionV124`) and the actors; it adds
// world markers drawn with Canvas primitives (no art). No save field.
//
// Fidelity (no « 1:1 »): documented — catch pole and medical scan of a host (*Alien 3*, 1992),
// motion tracker that cannot tell what it hears (*Aliens*, 1986); adapted — seismic sensors and
// a contamination scanner as field tools of the project.
export const FIELD_EQUIPMENT_RULES_V188 = Object.freeze({
  catchPole: Object.freeze({ holdSeconds: 10, smallHeight: 64 }),
  seismic: Object.freeze({ radius: 1600, reveal: 12, heavyHeight: 150 }),
  contamination: Object.freeze({ radius: 900, reveal: 12 })
});
const R = FIELD_EQUIPMENT_RULES_V188;
const SMALL_CASTES = new Set(['parasite', 'juvenile']);
const HEAVY_CASTES = new Set(['guardian', 'royal', 'siege', 'brute']);
const HEAVY_BEHAVIOURS = new Set(['bruiser', 'charger', 'boss', 'hybrid-boss']);
const centre = actor => (Number(actor?.x) || 0) + (Number(actor?.w) || 0) / 2;
const id = enemy => String(enemy?.profileId || enemy?.sourceId || enemy?.id || '');

export const fieldToolKindV188 = name => /catch pole/i.test(String(name || '')) ? 'catch-pole'
  : /seismic surveyor/i.test(String(name || '')) ? 'seismic' : /pathogen scanner/i.test(String(name || '')) ? 'contamination' : null;
export function isSmallCreatureV188(enemy) {
  if (!enemy || enemy.isBoss || enemy.isRoyal) return false;
  return SMALL_CASTES.has(enemy.caste) || /facehugger|chestburster|vermin|parasite/i.test(id(enemy) + ' ' + String(enemy.name || ''))
    || (Number(enemy.h) > 0 && Number(enemy.h) <= R.catchPole.smallHeight);
}
export function isBurrowingV188(enemy) {
  return Boolean(enemy?.alive !== false && (enemy?.ventTransit || enemy?.dormant || enemy?.burrowedV188 || (enemy?.caste === 'ambush' && !enemy?.alert) || /burrow|tunnel|vermin/i.test(id(enemy))));
}
export function hasHeavyStepV188(enemy) {
  return Boolean(enemy && (HEAVY_CASTES.has(enemy.caste) || HEAVY_BEHAVIOURS.has(enemy.behavior) || enemy.isBoss || Number(enemy.h) >= R.seismic.heavyHeight));
}
export const isContaminatedV188 = enemy => Boolean(enemy && (enemy.biology === 'pathogen' || enemy.contaminatedV188));

export function withFieldEquipmentV188(Base) {
  if (Base.fieldEquipmentV188) return Base;
  return class FieldEquipmentV188 extends Base {
    static fieldEquipmentV188 = true;

    commitFieldActionV124(actor, task) {
      const state = this.equipmentActions?.get?.(task?.equipmentId), tool = task?.source === 'crew' || task?.source === 'medkit' ? null : fieldToolKindV188(state?.name);
      const target = task?.target;
      const applied = super.commitFieldActionV124(actor, task);
      if (!applied || !tool) return applied;
      if (tool === 'catch-pole' && task.kind === 'live-restraint' && target && isSmallCreatureV188(target)) {
        target.catchPoleHeldV188 = R.catchPole.holdSeconds; target.restrainedClock = Math.max(Number(target.restrainedClock) || 0, R.catchPole.holdSeconds);
        target.vx = 0; target.attacking = false;
        this.onEvent?.({ type: 'catch-pole-hold-v188', enemyId: target.id, seconds: R.catchPole.holdSeconds });
      }
      if (task.kind === 'deep-scan' && tool === 'seismic') this.seismicScanV188(actor);
      if (task.kind === 'deep-scan' && tool === 'contamination') this.contaminationScanV188(actor);
      return applied;
    }
    fieldMarkersV188() { return (this.fieldMarkersStateV188 ||= []); }
    addFieldMarkerV188(target, kind, seconds) {
      const list = this.fieldMarkersV188().filter(entry => entry.target !== target);
      list.push({ target, kind, remaining: seconds }); this.fieldMarkersStateV188 = list.slice(-24);
    }
    seismicScanV188(actor) {
      const found = { burrow: 0, heavy: 0 };
      for (const enemy of this.enemies || []) {
        if (!enemy.alive || Math.abs(centre(enemy) - centre(actor)) > R.seismic.radius) continue;
        const kind = isBurrowingV188(enemy) ? 'burrow' : hasHeavyStepV188(enemy) ? 'heavy' : null;
        if (!kind) continue;
        enemy.revealed = Math.max(Number(enemy.revealed) || 0, R.seismic.reveal); found[kind] += 1;
        this.addFieldMarkerV188(enemy, kind, R.seismic.reveal);
      }
      this.onEvent?.({ type: 'seismic-scan-v188', ...found });
      return found;
    }
    /** Hosts the current layer knows about: C3's carrier civilian (colony-mission-levels-v188.js) and flagged actors. */
    contaminationHostsV188() {
      const level = this.colonyLevelV188, hosts = [];
      if (level?.campaignId === 'colony-c3') {
        const entry = level.progress?.civilians?.[level.progress.carrier];
        if (entry && entry.state !== 'gone') hosts.push({ x: entry.x, w: 0, y: (level.places?.floorY ?? 636) - 92, h: 92, civilianV188: entry });
      }
      for (const actor of [...(this.npcs || []), ...(this.activeSquadActors?.() || [])]) if (actor?.embryoCarrierV188) hosts.push(actor);
      return hosts;
    }
    contaminationScanV188(actor) {
      const found = { carriers: 0, contaminated: 0 };
      for (const host of this.contaminationHostsV188()) {
        if (Math.abs(centre(host) - centre(actor)) > R.contamination.radius) continue;
        found.carriers += 1; this.addFieldMarkerV188(host, 'carrier', R.contamination.reveal);
      }
      for (const enemy of this.enemies || []) {
        if (!enemy.alive || !isContaminatedV188(enemy) || Math.abs(centre(enemy) - centre(actor)) > R.contamination.radius) continue;
        enemy.revealed = Math.max(Number(enemy.revealed) || 0, R.contamination.reveal); found.contaminated += 1;
        this.addFieldMarkerV188(enemy, 'contaminated', R.contamination.reveal);
      }
      this.onEvent?.({ type: 'contamination-scan-v188', ...found });
      return found;
    }
    updateEnemy(enemy, delta) {
      if (enemy?.catchPoleHeldV188 > 0 && enemy.alive) {
        enemy.catchPoleHeldV188 = Math.max(0, enemy.catchPoleHeldV188 - Math.max(0, Number(delta) || 0));
        enemy.vx = 0; enemy.attacking = false; return undefined;
      }
      return super.updateEnemy(enemy, delta);
    }
    update(delta) {
      const result = super.update(delta), dt = Math.max(0, Math.min(.1, Number(delta) || 0));
      if (this.fieldMarkersStateV188?.length) this.fieldMarkersStateV188 = this.fieldMarkersStateV188.filter(entry => (entry.remaining -= dt) > 0 && entry.target?.alive !== false);
      return result;
    }
    /** Slots field-marker-seismic, field-marker-carrier (Canvas primitives, art to create). */
    drawForgeNpcsV158(ctx) {
      super.drawForgeNpcsV158?.(ctx);
      if (!ctx || !this.fieldMarkersStateV188?.length) return;
      ctx.save();
      try {
        ctx.lineWidth = 2; ctx.font = '700 11px monospace'; ctx.textAlign = 'center';
        for (const entry of this.fieldMarkersStateV188) {
          const t = entry.target, x = centre(t) + (t.civilianV188 ? t.civilianV188.x - t.x : 0), top = (Number(t.y) || 0) - 14;
          ctx.strokeStyle = ctx.fillStyle = { burrow: '#d9a441', heavy: '#e07a3f', carrier: '#e04f6a', contaminated: '#9bd36a' }[entry.kind];
          ctx.globalAlpha = Math.min(1, entry.remaining / 2);
          ctx.beginPath(); ctx.arc(x, top, 9, 0, Math.PI * 2); ctx.stroke();
          ctx.fillText({ burrow: 'SOUS LE SOL', heavy: 'PAS LOURDS', carrier: 'PORTEUR', contaminated: 'CONTAMINÉ' }[entry.kind], x, top - 14);
        }
      } finally { ctx.restore(); }
    }
  };
}
