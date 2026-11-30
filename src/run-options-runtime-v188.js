// V188 — runtime side of the run options: custom difficulty extras (ammo found,
// alert frequency, no false alarms), the register resource rule (bible §0.3), the
// mission loadout rule (§6.2) and the origin abilities connected to a hook.
import { originV188, ORIGIN_CLUES_V188 } from './run-options-v188.js';
import { currentLanguageV185 } from './i18n-v185.js';
import { measureThreatV188, registerAmmoFactorV188, registerResourcesV188, registerResourceLineV188,
  missionLoadoutVerdictV188, missionRegisterProfileV188 } from './mission-register-v188.js';
import { WEAPONS } from './content-core-v50.js';
import { getPlaceableDefinitionV86 } from './placeables-state-v86.js';

const REGISTER_NAMES_V188 = Object.freeze({ horror: ['Horreur', 'Horror'], tension: ['Tension', 'Tension'], action: ['Action', 'Action'], calm: ['Calme', 'Calm'] });
const languageV188 = () => { try { return currentLanguageV185() === 'en' ? 'en' : 'fr'; } catch { return 'fr'; } };

const near = (a, b, reach) => Math.hypot((a.x + (a.w || 0) / 2) - (b.x + (b.w || 0) / 2), (a.y + (a.h || 0) / 2) - (b.y + (b.h || 0) / 2)) < reach;

export function withRunOptionsRuntimeV188(Base) {
  if (Base.runOptionsRuntimeV188) return Base;
  return class RunOptionsRuntimeV188 extends Base {
    static runOptionsRuntimeV188 = true;
    start(options = {}) {
      this.originV188 = originV188(options.originV188); this.originClueGivenV188 = false;
      // Mission loadout rule (bible §6.2): a heavy weapon stays aboard in a civilian area; the standard-issue
      // rifle replaces it for this mission only (the save and the armoury are not touched). Announced below.
      this.loadoutSwapV188 = null;
      const loadout = missionLoadoutVerdictV188(options.campaign || options.missionPlan?.campaign || options.campaignId, options.weapon);
      const issued = loadout.allowed ? null : WEAPONS.find(entry => entry.id === loadout.replacementId);
      if (issued && !options.resumeState && !options.editorProject) {
        this.loadoutSwapV188 = { rule: loadout.rule, fromId: options.weapon?.id || null, toId: issued.id, notice: loadout.notice };
        options = { ...options, weapon: issued };
      }
      this.uppWeaponV188 = /\bUPP\b|Union des Peuples|Type 88|AK-4047/i.test(JSON.stringify(options.weapon || {}));
      const result = super.start(options);
      const tuning = this.difficultyRuntime || {};
      this.ammoFoundV188 = Number.isFinite(tuning.ammoFound) ? tuning.ammoFound : 1;
      this.alertFrequencyV188 = Number.isFinite(tuning.alertFrequency) ? tuning.alertFrequency : 1;
      this.falseEchoesDisabledV188 = tuning.noFalseAlarms === true;
      // Register resource rule (§0.3): what the register does to the ammunition found, times the custom setting.
      this.resourceFactorV188 = registerAmmoFactorV188(this.missionRegisterV188, { difficultyId: tuning.id, customAmmoFound: this.ammoFoundV188 });
      const done = options.resumeState?.registerResupplyV188;
      this.registerResupplyDoneV188 = new Set(Array.isArray(done) ? done.filter(id => typeof id === 'string').slice(0, 64) : []);
      this.resourceStatsV188 = { scaledDrops: 0, scaledCrates: 0, resupplies: 0, resupplyRounds: 0 };
      if (this.alertFrequencyV188 !== 1 && Number.isFinite(this.nextFalseEchoAtV188)) {
        this.nextFalseEchoAtV188 = this.nextFalseEchoAtV188 / this.alertFrequencyV188;
      }
      if (!options.resumeState) this.announceMissionRulesV188();
      return result;
    }
    /** Never a hidden rule: the loadout swap and the register resource rule are said at insertion. */
    announceMissionRulesV188() {
      const language = languageV188(), swap = this.loadoutSwapV188;
      if (swap) { this.pushCaption?.('mission', swap.notice[language]); this.onEvent?.({ type: 'mission-loadout-rule-v188', ...swap }); }
      if (this.resourceFactorV188 !== 1 || registerResourcesV188(this.missionRegisterV188).resupplyMagazines > 0) {
        const name = REGISTER_NAMES_V188[missionRegisterProfileV188(this.missionRegisterV188).id][language === 'en' ? 1 : 0];
        this.pushCaption?.('mission', `${language === 'en' ? 'Register' : 'Registre'} ${name} · ${this.registerResourceLineV188(language)}`);
        this.onEvent?.({ type: 'register-resources-v188', register: this.missionRegisterV188, factor: this.resourceFactorV188 });
      }
    }
    registerResourceLineV188(language = languageV188()) {
      return registerResourceLineV188(this.missionRegisterV188, { factor: this.resourceFactorV188 ?? 1, language });
    }
    captureResumeState() {
      const state = super.captureResumeState();
      return state && typeof state === 'object' ? { ...state, registerResupplyV188: [...(this.registerResupplyDoneV188 || [])] } : state;
    }
    // Action register: one magazine of resupply at each new checkpoint after the insertion (one per phase).
    setCheckpoint(id, x, y) {
      const result = super.setCheckpoint(id, x, y);
      const magazines = registerResourcesV188(this.missionRegisterV188).resupplyMagazines, done = this.registerResupplyDoneV188;
      if (!(magazines > 0) || !done || typeof id !== 'string' || done.has(id) || this.mission?.state !== 'active' || !((this.mission?.elapsed || 0) > 1)) return result;
      done.add(id); let total = 0;
      for (const actor of [this.player, this.coopEnabled ? this.coop : null]) {
        if (!actor?.alive || !Number.isFinite(actor.ammoReserve) || !(actor.magazineSize > 0)) continue;
        const rounds = Math.round(actor.magazineSize * magazines); actor.ammoReserve += rounds; total += rounds;
      }
      if (total > 0) {
        this.resourceStatsV188.resupplies += 1; this.resourceStatsV188.resupplyRounds += total;
        this.onEvent?.({ type: 'resource', resource: 'ammo', amount: total });
        this.onEvent?.({ type: 'register-resupply-v188', checkpoint: id, rounds: total });
        this.pushCaption?.('mission', languageV188() === 'en' ? `Resupply: +${total} rounds.` : `Ravitaillement : +${total} munitions.`);
      }
      return result;
    }
    // origin-13 Triangulation: false echoes come from a radius 30 % shorter.
    falseEchoRadiusScaleV188() { return Math.max(.1, super.falseEchoRadiusScaleV188() * (1 + (this.originValueV188('falseEchoRadius') || 0))); }
    // More frequent alerts shorten the gap to the next false echo; horde waves and written phases read
    // `alertFrequencyV188` through the tension director's pace (tension-director-v188.js).
    advanceFalseEchoV188(now) {
      const scheduled = this.nextFalseEchoAtV188, result = super.advanceFalseEchoV188(now);
      if (this.alertFrequencyV188 !== 1 && this.nextFalseEchoAtV188 !== scheduled && this.nextFalseEchoAtV188 > now) {
        this.nextFalseEchoAtV188 = now + (this.nextFalseEchoAtV188 - now) / this.alertFrequencyV188;
      }
      // origin-13 Triangulation: a false echo is identified as soon as it appears.
      const echo = this.falseEchoV188;
      if (echo && !echo.revealed && this.originV188?.value?.falseEchoIdentified) {
        echo.revealed = true; this.pushCaption?.('environment', `Écho filtré : ${echo.source}.`);
        this.onEvent?.({ type: 'false-echo-revealed-v188', source: echo.source, origin: this.originV188.id });
      }
      return result;
    }
    defeatEnemy(enemy, owner) {
      const before = this.drops?.length ?? 0, result = super.defeatEnemy(enemy, owner);
      const factor = this.resourceFactorV188 ?? this.ammoFoundV188 ?? 1;
      if (factor !== 1 && Array.isArray(this.drops)) for (const drop of this.drops.slice(before)) {
        if (drop.type === 'ammo') { drop.amount = Math.max(1, Math.round(drop.amount * factor)); if (this.resourceStatsV188) this.resourceStatsV188.scaledDrops += 1; }
      }
      return result;
    }
    originValueV188(key) { return this.originV188?.value?.[key]; }
    // origin-01 Composure: −15% spread of multi-pellet/stream weapons during an alert.
    weaponActionProfileV131(actor = this.player) {
      const profile = super.weaponActionProfileV131(actor), factor = 1 + (this.originValueV188('alertSpread') || 0);
      if (!profile || actor !== this.player || factor === 1 || !Number.isFinite(profile.spread)) return profile;
      return measureThreatV188(this.enemies, this.player).alerted > 0 ? { ...profile, spread: profile.spread * factor } : profile;
    }
    // origin-02 Calm civilians: the escorted survivor convoy loses 25% less health.
    updateCargoConvoyV67(delta) {
      const convoy = this.cargoBrutalV67?.convoy, before = convoy?.health, result = super.updateCargoConvoyV67(delta);
      const factor = this.originValueV188('civilianPanic');
      if (factor && convoy && Number.isFinite(before) && convoy.health < before) convoy.health += (before - convoy.health) * -factor;
      return result;
    }
    // origin-04 Loader operator: driven power loader +10% speed.
    updateVehicleDriver(player, delta, controls) {
      const bonus = this.originValueV188('loaderSpeed'), vehicle = this.vehicle;
      const loader = bonus && vehicle && /power-?loader|p-5000/i.test(`${vehicle.id || ''} ${vehicle.name || ''}`);
      if (!loader || !Number.isFinite(vehicle.runtimeSpeed)) return super.updateVehicleDriver(player, delta, controls);
      const speed = vehicle.runtimeSpeed; vehicle.runtimeSpeed = speed * (1 + bonus);
      try { return super.updateVehicleDriver(player, delta, controls); } finally { vehicle.runtimeSpeed = speed; }
    }
    // origin-05 Processor (+20% power/atmosphere transfer) and origin-15 Workshop (+20% field repair).
    beginFieldActionV124(actor, plan) {
      const repair = plan?.kind === 'power-transfer' ? this.originValueV188('atmosphericRepair')
        : plan?.kind === 'field-repair' ? this.originValueV188('vehicleRepair') : 0;
      if (actor === this.player && repair && Number.isFinite(plan.duration)) plan = { ...plan, duration: plan.duration / (1 + repair) };
      return super.beginFieldActionV124(actor, plan);
    }
    // origin-15 Workshop, turrets: Echo-9 installs and folds a portable sentry 20% faster.
    scaleSentryTaskV188(actor) {
      const bonus = this.originValueV188('vehicleRepair'), serial = actor?.placeableActionV124?.serial;
      const task = bonus && actor === this.player && serial ? [...(this.placeableTasksV86?.values?.() || [])].find(entry => entry.serial === serial) : null;
      const kind = task && (task.kind || this.placeableInstanceV86?.(task.instanceId)?.kind || getPlaceableDefinitionV86(task.catalogId)?.kind);
      if (!task || task.sentryWorkshopV188 || kind !== 'sentry') return false;
      task.duration /= 1 + bonus; task.sentryWorkshopV188 = true;
      if (actor.placeableActionV124) actor.placeableActionV124.duration = task.duration;
      return true;
    }
    confirmPlaceableV86(actor = this.player) {
      const result = super.confirmPlaceableV86(actor);
      if (result) this.scaleSentryTaskV188(actor);
      return result;
    }
    recoverPlaceableV86(instanceId, actor = this.player) {
      const result = super.recoverPlaceableV86(instanceId, actor);
      if (result) this.scaleSentryTaskV188(actor);
      return result;
    }
    // origin-06 Shelter reflex: secured checkpoint and pressure airlocks shown on the map.
    missionNavigationMapV121() {
      const map = super.missionNavigationMapV121();
      if (!map || !this.originValueV188('shelters') || !Array.isArray(map.goals)) return map;
      const shelters = [...(this.checkpoint ? [{ id: 'shelter-checkpoint', x: this.checkpoint.x, y: this.checkpoint.y + (this.player?.h || 80) }] : []),
        ...(this.doors || []).filter(door => door.visualRole === 'pressure-airlock').map(door => ({ id: `shelter-${door.id}`, x: door.x + (door.w || 0) / 2, y: door.y + (door.h || 0) }))]
        .filter(entry => Number.isFinite(entry.x) && Number.isFinite(entry.y));
      return { ...map, goals: [...map.goals, ...shelters], sheltersV188: shelters.length };
    }
    // origin-07 Tunnels: +15% movement in ducts.
    updateMissionVentPlayerV62(actor, delta) {
      const bonus = this.originValueV188('ductSpeed');
      return super.updateMissionVentPlayerV62(actor, bonus && actor === this.player && Number.isFinite(delta) ? delta * (1 + bonus) : delta);
    }
    // origin-08 Triage: the player's rescue of a teammate is 20% faster.
    reserveSquadRescueV132(actor, target, kind = 'rescue', helperId = null) {
      const result = super.reserveSquadRescueV132(actor, target, kind, helperId), bonus = this.originValueV188('allyHealing');
      const task = this.squadDoctrineV132?.tasks?.at?.(-1);
      if (result?.reserved && bonus && actor === this.player && task?.kind === 'rescue') task.duration /= 1 + bonus;
      return result;
    }
    // origin-09 Approach: +10 s on a timed escape.
    configureObjectiveRuntime() {
      const result = super.configureObjectiveRuntime(), extra = this.originValueV188('extractionSeconds');
      const runtime = this.objectiveRuntime;
      if (extra && runtime?.timeLimit > 0) this.objectiveRuntime = Object.freeze({ ...runtime, timeLimit: runtime.timeLimit + extra });
      return result;
    }
    // origin-10 Expired codes (one security door) and origin-14 Resourceful (tool-locked accesses without the torch).
    interact(actor) {
      if (actor === this.player && this.originValueV188('companyDoors') && !this.companyDoorClaimV188) {
        const door = (this.doors || []).find(entry => !entry.open && entry.lockedBy === 'security' && near(actor, entry, 140)
          && super.doorRequirement(entry));
        if (door) { this.companyDoorClaimV188 = door.id; this.pushCaption?.('mission', 'Codes périmés : la porte de la compagnie s’ouvre.'); }
      }
      // origin-14 Resourceful: every tool-locked access of the mission opens without the torch (the missions have
      // no locker object yet; the tool-locked vent grates are the accesses a tool opens today).
      if (actor === this.player && this.originValueV188('lockers') && this.inventory && !this.inventory.cutter) {
        const vent = (this.vents || []).find(entry => entry.requiresTool && !entry.open && near(actor, entry, 125));
        if (vent) {
          this.toolFreeUsedV188 = true; this.toolFreeCountV188 = (this.toolFreeCountV188 || 0) + 1; this.inventory.cutter = true;
          try { return super.interact(actor); } finally { this.inventory.cutter = false; }
        }
      }
      return super.interact(actor);
    }
    doorRequirement(door) {
      return door && this.companyDoorClaimV188 && door.id === this.companyDoorClaimV188 ? '' : super.doorRequirement(door);
    }
    // Register resource rule on ammunition crates (once per crate), then origin-12 Scavenging: +10% per supply crate.
    collectSupply(actor, supply) {
      const factor = this.resourceFactorV188 ?? 1;
      if (factor !== 1 && supply?.type === 'ammo' && Number.isFinite(supply.amount) && !supply.registerScaledV188) {
        supply.amount = Math.max(1, Math.round(supply.amount * factor)); supply.registerScaledV188 = true;
        if (this.resourceStatsV188) this.resourceStatsV188.scaledCrates += 1;
      }
      const bonus = this.originValueV188('salvage');
      if (bonus && supply && Number.isFinite(supply.amount) && !supply.scavengedV188) {
        supply.amount = Math.max(supply.amount + 1, Math.round(supply.amount * (1 + bonus))); supply.scavengedV188 = true;
      }
      return super.collectSupply(actor, supply);
    }
    // origin-17 Discipline: squad members carry out orders 15% faster.
    squadCarrySpeedScaleV132(actor) {
      const scale = super.squadCarrySpeedScaleV132(actor), bonus = this.originValueV188('orderSpeed');
      return bonus && actor?.squadMember ? scale * (1 + bonus) : scale;
    }
    // origin-19 Close quarters: +10% damage when a platform is close above the player's head.
    narrowCorridorV188() {
      const p = this.player; if (!p) return false;
      const cx = p.x + (p.w || 0) / 2, head = p.y;
      return (this.platforms || []).some(surface => !surface.lift && cx >= surface.x && cx <= surface.x + surface.w
        && head - (surface.y + (surface.h || 0)) >= 0 && head - (surface.y + (surface.h || 0)) < 140);
    }
    applyEnemyDamage(enemy, rawDamage, source = {}) {
      const bonus = this.originValueV188('corridorDamage');
      const boosted = bonus && source.owner === this.player && Number.isFinite(rawDamage) && this.narrowCorridorV188();
      // origin-11 Matériel de l'Union [PROPOSÉ]: +10% with a UPP primary weapon.
      const upp = this.originValueV188('uppDamage'), uppShot = upp && this.uppWeaponV188 && source.owner === this.player
        && this.player?.weaponMode !== 'secondary' && Number.isFinite(rawDamage);
      const damage = Number.isFinite(rawDamage) ? rawDamage * (boosted ? 1 + bonus : 1) * (uppShot ? 1 + upp : 1) : rawDamage;
      return super.applyEnemyDamage(enemy, damage, source);
    }
    // origin-03 Procès-verbal [PROPOSÉ]: the first piece read in the mission adds a cross-checking clue.
    giveOriginClueV188(documentId) {
      const clue = ORIGIN_CLUES_V188[documentId];
      if (this.originClueGivenV188 || !this.originValueV188('clues') || !clue) return false;
      let language = 'fr'; try { language = currentLanguageV185(); } catch {}
      this.originClueGivenV188 = true;
      this.pushCaption?.('mission', clue[language === 'en' ? 'en' : 'fr']);
      this.onEvent?.({ type: 'origin-clue-v188', documentId, text: clue[language === 'en' ? 'en' : 'fr'] });
      return true;
    }
    markArchiveRelayReadV122(documentId) {
      const result = super.markArchiveRelayReadV122(documentId);
      if (result?.applied) this.giveOriginClueV188(documentId);
      return result;
    }
    collectNarrativeEvidenceV132(actor = this.player, evidenceId = this.nearestNarrativeEvidenceV132?.(actor)?.id) {
      const result = super.collectNarrativeEvidenceV132(actor, evidenceId);
      if (result) this.giveOriginClueV188(evidenceId);
      return result;
    }
    // origin-18 Convoy formation: the escorted vehicle takes 10% less damage.
    damageVehicle(amount, source) {
      const factor = 1 + (this.originV188?.value?.vehicleDamage || 0);
      return super.damageVehicle(Number.isFinite(amount) ? amount * factor : amount, source);
    }
  };
}
