// V188 — tension director, register-aware saves and motion-tracker false echoes
// (bible §53.3, §55.3, §55.7; values §56.4 [PROPOSÉ]). The director only gates
// and paces existing spawners; it never fabricates enemies.
import { missionRegisterProfileV188, resolveMissionRegisterV188, measureThreatV188,
  evaluateFreeSaveV188, evaluateTerminalSaveV188, SAVE_RULES_V188 } from './mission-register-v188.js';

export const TENSION_DIRECTOR_V188 = Object.freeze({
  schema: 188, peakAt: 85, relaxBelow: 30, decayPerSecond: 6,
  damageWeight: 1, nearbyPerEnemySecond: 4, nearbyCapPerSecond: 12, lowAmmoPerSecond: 5, lowAmmoRatio: .2,
  falseEcho: Object.freeze({ minGap: 45, maxGap: 90, quietContactSeconds: 15, seconds: 1.2,
    minDistance: 300, maxDistance: 600, revealDistance: 160, revealWindow: 8 }),
  falseEchoSources: Object.freeze(['ventilation', 'porte', 'machine'])
});

// Authored encounters (story chapters, colony C1-C4, station S1-S4) paced by the director
// (bible §0.3, §56.4) [PROPOSÉ]. The director never fabricates or removes an authored
// creature: it defers the next one during a peak or a relax, and stretches or tightens the
// authored interval by the register multiplier (0.5 / 0.8 / 1.2). A deferred spawn is
// retried every `retrySeconds`; after `relaxSeconds + holdCapExtra` of continuous refusal one
// spawn is let through, so a written phase is slowed down, never blocked. Plans marked
// `scripted` (an ambush sprung by the player, a scripted peak) are left exactly as written.
export const AUTHORED_PACING_V188 = Object.freeze({ retrySeconds: 2, holdCapExtra: 10, minPace: .25, maxPace: 3,
  vehicleDamageWeight: .5 });

export function createAuthoredPacingV188() { return { heldSince: null, deferred: 0, released: 0 }; }

/** Pure verdict for one authored spawn at mission time `now`. */
export function authoredSpawnGateV188(tension, pacing, now) {
  const profile = missionRegisterProfileV188(tension?.register);
  if (!tension || tensionAllowsSpawnV188(tension)) { if (pacing) pacing.heldSince = null; return { allowed: true, reason: 'build' }; }
  if (!(profile.spawnMultiplier > 0)) return { allowed: false, reason: 'calm' };
  if (pacing.heldSince === null) pacing.heldSince = now;
  if (now - pacing.heldSince >= profile.relaxSeconds + AUTHORED_PACING_V188.holdCapExtra) {
    pacing.heldSince = now; pacing.released += 1; return { allowed: true, reason: 'hold-cap' };
  }
  pacing.deferred += 1; return { allowed: false, reason: tension.phase };
}

/** Rate of authored and generic waves: register multiplier × custom "alert frequency". */
export function authoredSpawnPaceV188(register, alertFrequency = 1) {
  const multiplier = missionRegisterProfileV188(register).spawnMultiplier, frequency = Number.isFinite(alertFrequency) && alertFrequency > 0 ? alertFrequency : 1;
  return multiplier > 0 ? Math.max(AUTHORED_PACING_V188.minPace, Math.min(AUTHORED_PACING_V188.maxPace, multiplier * frequency)) : 0;
}

const boxCentre = item => ({ x: (Number(item?.x) || 0) + (Number(item?.w) || 0) / 2, y: (Number(item?.y) || 0) + (Number(item?.h) || 0) });

/** False echo tied to a real object of the level (§56.4: « dans la direction d'une source plausible »).
 * A source inside the 300-600 px band carries the echo itself; otherwise the echo is placed in the band,
 * in the direction of the nearest real source. Without any source the caller keeps the random placement. */
export function pickFalseEchoSourceV188({ origin, sources = [], random = Math.random, rules = TENSION_DIRECTOR_V188.falseEcho, radiusScale = 1 } = {}) {
  const max = rules.minDistance + (rules.maxDistance - rules.minDistance) * Math.max(0, Math.min(1, radiusScale));
  const ranked = sources.filter(entry => entry && Number.isFinite(entry.x) && Number.isFinite(entry.y) && TENSION_DIRECTOR_V188.falseEchoSources.includes(entry.source))
    .map(entry => ({ ...entry, distance: Math.hypot(entry.x - origin.x, entry.y - origin.y) })).sort((a, b) => a.distance - b.distance || String(a.id).localeCompare(String(b.id)));
  if (!ranked.length) return null;
  const inBand = ranked.filter(entry => entry.distance >= rules.minDistance && entry.distance <= max);
  if (inBand.length) { const chosen = inBand[Math.floor(random() * inBand.length) % inBand.length]; return { ...chosen, anchored: true }; }
  const nearest = ranked[0], direction = Math.sign(nearest.x - origin.x) || (random() < .5 ? -1 : 1);
  const distance = rules.minDistance + (max - rules.minDistance) * random();
  return { id: nearest.id, source: nearest.source, x: origin.x + direction * distance, y: origin.y, distance, anchored: false };
}

const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
import { placeWorldLabelV188 } from './world-label-layout-v188.js';
const finite = (n, fallback = 0) => Number.isFinite(n) ? n : fallback;

export function createTensionStateV188(register = 'tension') {
  return { schema: 188, register, intensity: 0, phase: 'build', relaxRemaining: 0, peaks: 0 };
}

/** Pure step. Inputs: damage taken this step, enemies within the threat radius,
 * low ammunition flag, real contact flag. Returns the possibly changed phase. */
export function advanceTensionV188(state, { damage = 0, nearby = 0, lowAmmo = false } = {}, delta = 0) {
  const limits = TENSION_DIRECTOR_V188, profile = missionRegisterProfileV188(state.register);
  const dt = clamp(finite(delta), 0, .25);
  const rise = Math.max(0, finite(damage)) * limits.damageWeight
    + Math.min(limits.nearbyCapPerSecond, Math.max(0, finite(nearby)) * limits.nearbyPerEnemySecond) * dt
    + (lowAmmo ? limits.lowAmmoPerSecond * dt : 0);
  const fall = nearby > 0 || damage > 0 ? 0 : limits.decayPerSecond * dt;
  state.intensity = clamp(state.intensity + rise - fall, 0, 100);
  const previous = state.phase;
  if (state.phase === 'build' && state.intensity >= limits.peakAt) { state.phase = 'peak'; state.peaks++; }
  else if (state.phase === 'peak' && state.intensity < limits.relaxBelow) { state.phase = 'relax'; state.relaxRemaining = profile.relaxSeconds; }
  else if (state.phase === 'relax') {
    state.relaxRemaining = Math.max(0, state.relaxRemaining - dt);
    if (state.relaxRemaining === 0) state.phase = 'build';
  }
  return previous !== state.phase ? state.phase : null;
}

export function tensionAllowsSpawnV188(state) {
  const profile = missionRegisterProfileV188(state?.register);
  return profile.spawnMultiplier > 0 && state?.phase === 'build';
}

// Small deterministic generator so a mission replays the same false echoes.
export function seededRandomV188(seed) {
  let value = (Number(seed) >>> 0) || 0x9e3779b9;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

export function scheduleFalseEchoV188(now, random) {
  const { minGap, maxGap } = TENSION_DIRECTOR_V188.falseEcho;
  return now + minGap + (maxGap - minGap) * random();
}

// P0-8. The bitmap contains an unlit display. The screen colour, saving pulse,
// interaction, prompt and HUD remain owned by the world and mission clocks.
export const SAVE_TERMINAL_ART_PASS9 = Object.freeze({
  path: '/assets/story/annex-pass9/save-terminal.png', width: 962, height: 1635,
  source: Object.freeze([130, 206, 703, 1160]), glass: Object.freeze([296, 451, 368, 248])
});

function terminalSource(image) {
  const source = image?.currentSrc || image?.src, origin = globalThis.location?.origin;
  const { path } = SAVE_TERMINAL_ART_PASS9;
  return source === path || Boolean(origin && origin !== 'null' && source === origin + path);
}

function terminalReady(image) {
  return image?.complete && image.naturalWidth === SAVE_TERMINAL_ART_PASS9.width
    && image.naturalHeight === SAVE_TERMINAL_ART_PASS9.height && terminalSource(image);
}

// Use the engine's existing image map on mission entry. There are no per-frame
// requests, callbacks or timers that could outlive a mission.
function preloadTerminal(images) {
  if (!(images instanceof Map) || typeof globalThis.Image !== 'function') return;
  const { path } = SAVE_TERMINAL_ART_PASS9, current = images.get(path);
  if (terminalReady(current) || (current && !current.complete && terminalSource(current))) return;
  try {
    const image = new globalThis.Image();
    image.decoding = 'async'; image.src = path;
    images.set(path, image);
  } catch { /* the primitive remains available */ }
}

function paintTerminal(ctx, image, x, foot, signal) {
  if (!terminalReady(image) || !ctx.drawImage) return false;
  const { source, glass } = SAVE_TERMINAL_ART_PASS9;
  const [sx, sy, w, h] = source, [gx, gy, gw, gh] = glass;
  // The >= 8 alpha envelope fits the same 36 × 62 box without stretching.
  const scale = Math.min(36 / w, 62 / h);
  const left = x - w * scale / 2, top = foot - h * scale;
  ctx.save();
  try {
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(image, sx, sy, w, h, left, top, w * scale, h * scale);
    ctx.fillStyle = signal;
    ctx.fillRect(left + (gx - sx) * scale, top + (gy - sy) * scale, gw * scale, gh * scale);
    return true;
  } catch { return false; }
  finally { ctx.restore(); }
}

export function withTensionDirectorV188(Base) {
  if (Base.tensionDirectorRuntimeV188) return Base;
  return class TensionDirectorV188 extends Base {
    static tensionDirectorRuntimeV188 = true;
    start(options = {}) {
      const campaign = options.campaign || options.missionPlan?.campaign || null;
      this.missionRegisterV188 = resolveMissionRegisterV188(campaign || options.campaignId);
      this.tensionV188 = createTensionStateV188(this.missionRegisterV188);
      this.lastDamageAtV188 = -Infinity; this.pendingDamageV188 = 0; this.lastRealContactAtV188 = 0;
      this.terminalSaveV188 = null; this.falseEchoV188 = null;
      const seed = String(campaign?.id || options.campaignId || '') + ':' + String(options.levelSeedId || options.seed || '');
      let hash = 2166136261; for (const char of seed) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
      this.falseEchoRandomV188 = seededRandomV188(hash >>> 0);
      this.nextFalseEchoAtV188 = scheduleFalseEchoV188(0, this.falseEchoRandomV188);
      this.authoredPacingV188 = createAuthoredPacingV188(); this.hordePacedWaveV188 = 0;
      const result = super.start(options);
      if (missionRegisterProfileV188(this.missionRegisterV188).save.terminal) preloadTerminal(this.images);
      const pacing = options.resumeState?.tensionPacingV188;
      if (pacing && this.lastResumeResult?.applied !== false && Number.isInteger(pacing.hordeWave) && pacing.hordeWave >= 0) this.hordePacedWaveV188 = pacing.hordeWave;
      return result;
    }
    captureResumeState() {
      const state = super.captureResumeState();
      return state && typeof state === 'object' ? { ...state, tensionPacingV188: { schema: 188, hordeWave: this.hordePacedWaveV188 || 0 } } : state;
    }
    // —— Authored encounters paced by the director ——
    /** May the next authored creature appear now? `scripted` plans are never deferred. */
    authoredSpawnAllowedV188(scripted = false) {
      if (scripted || !this.tensionV188) return true;
      const pacing = this.authoredPacingV188 ||= createAuthoredPacingV188(), held = pacing.heldSince !== null;
      const verdict = authoredSpawnGateV188(this.tensionV188, pacing, this.missionElapsedV188());
      if (!verdict.allowed && !held) this.onEvent?.({ type: 'tension-spawn-held-v188', phase: this.tensionV188.phase, register: this.missionRegisterV188 });
      if (verdict.allowed && verdict.reason === 'hold-cap') this.onEvent?.({ type: 'tension-spawn-released-v188', register: this.missionRegisterV188 });
      return verdict.allowed;
    }
    authoredSpawnPaceV188() { return authoredSpawnPaceV188(this.missionRegisterV188, this.alertFrequencyV188); }
    /** The authored interval at the register's rate (Horror ×2, Tension ×1.25, Action ÷1.2). */
    authoredSpawnIntervalV188(seconds, scripted = false) {
      const pace = this.authoredSpawnPaceV188();
      return scripted || !(pace > 0) || !Number.isFinite(seconds) ? seconds : seconds / pace;
    }
    // Act III convoy: the 9 s road waves follow the director; the Crusher and Queen barrages are scripted.
    spawnApcConvoyWaveV121() {
      const state = this.apcConvoyV121;
      if (state && !this.authoredSpawnAllowedV188()) { state.nextWaveAt = state.elapsed + AUTHORED_PACING_V188.retrySeconds; return 0; }
      const count = super.spawnApcConvoyWaveV121();
      if (state && Number.isFinite(state.nextWaveAt) && state.nextWaveAt > state.elapsed) state.nextWaveAt = state.elapsed + this.authoredSpawnIntervalV188(state.nextWaveAt - state.elapsed);
      return count;
    }
    // Act IV hold: a deferred wave is given back to the chapter's counter; the watcher stays scripted.
    spawnBlackCocoonWaveV121() {
      const state = this.blackCocoonV121;
      if (state && !this.authoredSpawnAllowedV188()) {
        state.wavesSpawned = Math.max(0, state.wavesSpawned - 1);
        state.nextWaveAt = Math.min(120, state.extractionElapsed + AUTHORED_PACING_V188.retrySeconds); return 0;
      }
      const count = super.spawnBlackCocoonWaveV121();
      if (state && Number.isFinite(state.nextWaveAt) && state.nextWaveAt > state.extractionElapsed) {
        state.nextWaveAt = Math.min(120, state.extractionElapsed + this.authoredSpawnIntervalV188(state.nextWaveAt - state.extractionElapsed));
      }
      return count;
    }
    // A hull hit on the vehicle the marine rides raises the tension like a wound, at half weight.
    damageVehicle(amount, source) {
      const before = finite(this.vehicle?.hull), result = super.damageVehicle(amount, source);
      const lost = before - finite(this.vehicle?.hull, before);
      if (lost > 0 && this.player?.inVehicle) { this.pendingDamageV188 = finite(this.pendingDamageV188) + lost * AUTHORED_PACING_V188.vehicleDamageWeight; this.lastDamageAtV188 = this.missionElapsedV188(); }
      return result;
    }
    missionElapsedV188() { return finite(this.mission?.elapsed); }
    damagePlayer(player, amount, options = {}) {
      const before = finite(player?.health);
      const result = super.damagePlayer(player, amount, options);
      const lost = before - finite(player?.health, before);
      if (player && player === this.player && lost > 0) { this.pendingDamageV188 += lost; this.lastDamageAtV188 = this.missionElapsedV188(); }
      if (lost > 0 && this.terminalSaveV188) this.cancelTerminalSaveV188('Sauvegarde interrompue : vous êtes attaqué.');
      return result;
    }
    // Horde waves wait for the build phase; a forbidden wave is retried in 2 s.
    beginHordeWarningV132() {
      if (this.tensionV188 && !tensionAllowsSpawnV188(this.tensionV188)) {
        const state = this.hordeDirectorV132; if (state) state.nextWave = state.elapsed + 2;
        return false;
      }
      return super.beginHordeWarningV132();
    }
    lowAmmoV188() {
      const actor = this.player; if (!actor) return false;
      const size = Math.max(1, finite(actor.magazineSize, 1));
      return finite(actor.ammo, size) / size < TENSION_DIRECTOR_V188.lowAmmoRatio
        && finite(actor.ammoReserve, size) < size * TENSION_DIRECTOR_V188.lowAmmoRatio;
    }
    update(delta) {
      const before = this.missionElapsedV188(), result = super.update(delta);
      const now = this.missionElapsedV188();
      if (!this.tensionV188 || !this.running || this.paused || this.mission?.state !== 'active' || !(now > before)) return result;
      const step = now - before;
      const threat = measureThreatV188(this.enemies, this.player);
      if (threat.near > 0 || threat.alerted > 0) this.lastRealContactAtV188 = now;
      const changed = advanceTensionV188(this.tensionV188, { damage: this.pendingDamageV188, nearby: threat.near, lowAmmo: this.lowAmmoV188() }, step);
      this.pendingDamageV188 = 0;
      if (changed) this.onEvent?.({ type: 'tension-phase-v188', phase: changed, register: this.missionRegisterV188,
        intensity: Math.round(this.tensionV188.intensity) });
      this.advanceTerminalSaveV188(step);
      this.advanceFalseEchoV188(now);
      this.paceHordeCooldownV188();
      return result;
    }
    // Generic horde waves: the cooldown between two waves follows the same rate, once per wave.
    // The first warning keeps its own rule (never before 45 s, insertion decision of 2026-11-14).
    paceHordeCooldownV188() {
      const horde = this.hordeDirectorV132, pace = this.authoredSpawnPaceV188();
      if (!horde || horde.phase !== 'cooldown' || !(horde.wave > (this.hordePacedWaveV188 || 0)) || !(pace > 0)) return;
      this.hordePacedWaveV188 = horde.wave;
      if (pace !== 1 && horde.nextWave > horde.elapsed) horde.nextWave = horde.elapsed + (horde.nextWave - horde.elapsed) / pace;
    }
    /** Real objects of the level that can explain an echo: vents, doors, machines (power node, archive terminal, lifts). */
    falseEchoSourcesV188() {
      const list = [], add = (source, item, id) => { if (item && Number.isFinite(item.x) && Number.isFinite(item.y)) list.push({ id: String(item.id || id), source, ...boxCentre(item) }); };
      for (const [index, vent] of (Array.isArray(this.vents) ? this.vents : []).entries()) add('ventilation', vent, `vent-${index}`);
      for (const [index, door] of (Array.isArray(this.doors) ? this.doors : []).entries()) add('porte', door, `door-${index}`);
      for (const [index, lift] of (Array.isArray(this.lifts) ? this.lifts : []).entries()) add('machine', lift, `lift-${index}`);
      add('machine', this.powerNode, 'power-node'); add('machine', this.archiveTerminal, 'archive-terminal');
      return list;
    }
    falseEchoRadiusScaleV188() { return 1; }
    // —— Motion tracker false echoes (horror / tension only) ——
    advanceFalseEchoV188(now) {
      const profile = missionRegisterProfileV188(this.missionRegisterV188), rules = TENSION_DIRECTOR_V188.falseEcho;
      const echo = this.falseEchoV188;
      if (echo) {
        if (!echo.revealed && this.player) {
          const px = finite(this.player.x) + finite(this.player.w) / 2, py = finite(this.player.y) + finite(this.player.h);
          if (now - echo.startedAt <= rules.revealWindow && Math.hypot(echo.x - px, echo.y - py) < rules.revealDistance) {
            echo.revealed = true; this.pushCaption?.('environment', `Écho : ${echo.source}.`);
            this.onEvent?.({ type: 'false-echo-revealed-v188', source: echo.source });
          }
        }
        if (now - echo.startedAt > rules.revealWindow) this.falseEchoV188 = null;
      }
      if (!profile.falseEchoes || this.falseEchoesDisabledV188 || this.falseEchoV188 || now < this.nextFalseEchoAtV188) return;
      if (now - this.lastRealContactAtV188 < rules.quietContactSeconds || !this.player) {
        this.nextFalseEchoAtV188 = now + 5; return;
      }
      const random = this.falseEchoRandomV188, sources = TENSION_DIRECTOR_V188.falseEchoSources;
      const px = finite(this.player.x) + finite(this.player.w) / 2, py = finite(this.player.y) + finite(this.player.h);
      const radiusScale = this.falseEchoRadiusScaleV188();
      const real = pickFalseEchoSourceV188({ origin: { x: px, y: py }, sources: this.falseEchoSourcesV188(), random, radiusScale });
      if (real) {
        this.falseEchoV188 = { id: `false-echo-v188-${Math.round(now * 10)}`, x: real.x, y: real.y, startedAt: now,
          source: real.source, sourceId: real.id, anchored: real.anchored, revealed: false };
      } else {
        // A level without a vent, a door or a machine: the former free placement.
        const direction = random() < .5 ? -1 : 1, distance = rules.minDistance + (rules.maxDistance - rules.minDistance) * radiusScale * random();
        this.falseEchoV188 = { id: `false-echo-v188-${Math.round(now * 10)}`, x: px + direction * distance, y: py, startedAt: now,
          source: sources[Math.floor(random() * sources.length) % sources.length], sourceId: null, anchored: false, revealed: false };
      }
      this.nextFalseEchoAtV188 = scheduleFalseEchoV188(now, random);
      this.onEvent?.({ type: 'false-echo-v188', source: this.falseEchoV188.source, sourceId: this.falseEchoV188.sourceId, anchored: this.falseEchoV188.anchored });
    }
    motionTrackerSnapshotV160() {
      const model = super.motionTrackerSnapshotV160();
      const echo = this.falseEchoV188, rules = TENSION_DIRECTOR_V188.falseEcho;
      if (!model?.active || !echo || !this.player) return model;
      const age = this.missionElapsedV188() - echo.startedAt;
      if (age < 0 || age > rules.seconds) return model;
      const ox = finite(this.player.x) + finite(this.player.w) / 2, oy = finite(this.player.y) + finite(this.player.h);
      const dx = (echo.x - ox) * model.heading, dy = echo.y - oy, distance = Math.hypot(dx, dy);
      if (distance > model.range) return model;
      const contact = { id: echo.id, serial: 0, distance, dx, dy, depth: 0, bearing: Math.atan2(dy, dx),
        sector: dx < 0 ? 'rear' : 'front', age, x: echo.x, y: echo.y, alpha: clamp(1 - age / rules.seconds, 0, 1),
        currentMotion: true, concealed: false, sampledAt: echo.startedAt, falseEchoV188: true };
      const contacts = [...model.contacts, contact].sort((a, b) => a.distance - b.distance);
      return { ...model, contacts, nearestDistance: contacts[0].distance, currentMovement: true };
    }
    // —— Register-aware saves ——
    missionSavePolicyV188() {
      return evaluateFreeSaveV188({ register: this.missionRegisterV188, enemies: this.enemies, player: this.player,
        secondsSinceDamage: this.missionElapsedV188() - this.lastDamageAtV188 });
    }
    beginTerminalSaveV188() {
      const verdict = evaluateTerminalSaveV188({ register: this.missionRegisterV188, enemies: this.enemies,
        player: this.player, terminal: this.checkpoint });
      if (!verdict.allowed) return verdict;
      this.terminalSaveV188 = { remaining: SAVE_RULES_V188.terminalSeconds, total: SAVE_RULES_V188.terminalSeconds };
      this.pushCaption?.('mission', 'Terminal : sauvegarde en cours…');
      return verdict;
    }
    cancelTerminalSaveV188(message) {
      this.terminalSaveV188 = null;
      if (message) this.pushCaption?.('danger', message);
      this.onEvent?.({ type: 'terminal-save-cancelled-v188' });
    }
    advanceTerminalSaveV188(step) {
      const save = this.terminalSaveV188; if (!save) return;
      const threat = measureThreatV188(this.enemies, this.player);
      if (threat.near > 0 || threat.alerted > 0) return this.cancelTerminalSaveV188('Sauvegarde interrompue : menace à proximité.');
      save.remaining = Math.max(0, save.remaining - step);
      if (save.remaining === 0) { this.terminalSaveV188 = null; this.onEvent?.({ type: 'terminal-save-v188' }); }
    }
    // The terminal follows the secured checkpoint in world space.
    saveTerminalVisibleV188() {
      return Boolean(this.checkpoint && Number.isFinite(this.checkpoint.x) && Number.isFinite(this.checkpoint.y)
        && missionRegisterProfileV188(this.missionRegisterV188).save.terminal);
    }
    drawObjective(ctx) {
      super.drawObjective(ctx);
      if (!ctx || !this.saveTerminalVisibleV188()) return;
      const x = this.checkpoint.x, foot = this.checkpoint.y + finite(this.player?.h, 80), saving = Boolean(this.terminalSaveV188);
      const px = finite(this.player?.x) + finite(this.player?.w) / 2;
      const inReach = Math.hypot(px - x, finite(this.player?.y) - this.checkpoint.y) <= SAVE_RULES_V188.terminalReach;
      ctx.save();
      const pulse = .55 + .45 * Math.sin(finite(this.animationTime) * (saving ? 9 : 3));
      const signal = saving ? `rgba(233,208,122,${pulse})` : `rgba(141,240,176,${pulse})`;
      if (!paintTerminal(ctx, this.images?.get?.(SAVE_TERMINAL_ART_PASS9.path), x, foot, signal)) {
        ctx.fillStyle = '#1c2622'; ctx.fillRect(x - 14, foot - 58, 28, 58);
        ctx.fillStyle = '#2e3b35'; ctx.fillRect(x - 18, foot - 62, 36, 8);
        ctx.fillStyle = signal; ctx.fillRect(x - 10, foot - 50, 20, 14);
        ctx.fillStyle = '#0a110e'; ctx.fillRect(x - 8, foot - 30, 16, 3); ctx.fillRect(x - 8, foot - 24, 16, 3);
      }
      if (inReach) {
        // The prompt never covers a marine (at spawn the squad stands on the terminal): raised above the sprites, on a plate.
        const text = saving ? 'SAUVEGARDE…' : 'TERMINAL · SAUVEGARDER';
        ctx.font = '11px monospace'; ctx.textAlign = 'center';
        const label = placeWorldLabelV188({ x, preferredBaseline: foot - 70, textWidth: ctx.measureText(text).width, fontSize: 11,
          actors: [this.player, this.coopEnabled ? this.coop : null, ...(this.squadActors || [])] });
        ctx.fillStyle = 'rgba(4,10,8,.82)'; ctx.fillRect(label.plate.x, label.plate.y, label.plate.w, label.plate.h);
        ctx.strokeStyle = 'rgba(141,240,176,.45)'; ctx.lineWidth = 1; ctx.strokeRect(label.plate.x + .5, label.plate.y + .5, label.plate.w - 1, label.plate.h - 1);
        ctx.fillStyle = '#8df0b0'; ctx.fillText(text, x, label.baseline);
        this.saveTerminalPromptV188 = label;
      }
      ctx.restore();
    }
    drawHud(ctx) {
      super.drawHud(ctx);
      const save = this.terminalSaveV188; if (!save || !ctx) return;
      // Match the V52 squad column, counting the displayed rows (co-op excludes
      // its operator). Mission banners can occupy this column down to y=215.
      const rows = this.activeSquadActors?.().length ?? 0;
      const width = 244, x = 18, y = Math.max(224, 118 + 22 + rows * 24 + 8);
      const ratio = 1 - save.remaining / save.total;
      ctx.save(); ctx.fillStyle = 'rgba(4,10,8,.9)'; ctx.fillRect(x, y, width, 30);
      ctx.strokeStyle = '#668b71'; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, width - 1, 29);
      ctx.fillStyle = '#26372e'; ctx.fillRect(x + 10, y + 19, width - 20, 5);
      ctx.fillStyle = '#8df0b0'; ctx.fillRect(x + 10, y + 19, (width - 20) * ratio, 5);
      ctx.font = 'bold 11px monospace'; ctx.textAlign = 'left'; ctx.fillText('TERMINAL · SAUVEGARDE', x + 10, y + 14); ctx.restore();
    }
    getSnapshot() {
      return { ...super.getSnapshot(), tensionV188: this.tensionV188 ? { ...this.tensionV188 } : null,
        missionRegisterV188: this.missionRegisterV188 || null };
    }
  };
}
