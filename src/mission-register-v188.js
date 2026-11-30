// V188 — mission register (bible §0.3, §55.3, §55.7, values §56.4 [PROPOSÉ]).
// Pure data and rules: no DOM, no save mutation. The register is a field of
// the mission sheet; the player cannot change it (difficulty stays separate).

export const MISSION_REGISTERS_V188 = Object.freeze(['horror', 'tension', 'action', 'calm']);

export const MISSION_REGISTER_PROFILES_V188 = Object.freeze({
  horror: Object.freeze({ id: 'horror', label: 'Horreur', spawnMultiplier: .5, relaxSeconds: 30, falseEchoes: true,
    save: Object.freeze({ checkpoint: true, terminal: true, free: false }), music: 'silence-then-alert' }),
  tension: Object.freeze({ id: 'tension', label: 'Tension', spawnMultiplier: .8, relaxSeconds: 20, falseEchoes: true,
    save: Object.freeze({ checkpoint: true, terminal: true, free: true }), music: 'alert' }),
  action: Object.freeze({ id: 'action', label: 'Action', spawnMultiplier: 1.2, relaxSeconds: 10, falseEchoes: false,
    save: Object.freeze({ checkpoint: true, terminal: false, free: true }), music: 'early-alert' }),
  calm: Object.freeze({ id: 'calm', label: 'Calme', spawnMultiplier: 0, relaxSeconds: 0, falseEchoes: false,
    save: Object.freeze({ checkpoint: false, terminal: false, free: true }), music: 'calm' })
});

// Existing chapter identifiers keep their ids; only the register is attached.
export const CAMPAIGN_REGISTERS_V188 = Object.freeze({
  'special-narrative-qz17': 'horror',   // Acte I — La cargaison fantôme
  'special-archive-relay': 'tension',   // Acte II — Le dernier relais (QZ-18)
  'special-apc-convoy': 'action',       // Acte III A — Ramener le blindé
  'special-c12-horde': 'tension',       // Acte III B — C-12
  'special-black-cocoon': 'horror'      // Acte IV — Cocon noir
});

// —— Register resource rule (bible §0.3 « Ressources », §45.1; Q41 default A) [PROPOSÉ] ——
// Horror: ammunition found −30 % (−15 % in Story difficulty); Action: +20 % and one magazine
// of resupply at each new phase checkpoint. Tension and Calm: unchanged. The rule applies to
// ammunition FOUND in the mission (crates and enemy drops), never to the loadout the marine
// leaves with; it is shown in the objective panel and announced at insertion.
export const REGISTER_RESOURCES_V188 = Object.freeze({
  horror: Object.freeze({ ammoFound: .7, ammoFoundStory: .85, resupplyMagazines: 0, level: 'scarce' }),
  tension: Object.freeze({ ammoFound: 1, ammoFoundStory: 1, resupplyMagazines: 0, level: 'normal' }),
  action: Object.freeze({ ammoFound: 1.2, ammoFoundStory: 1.2, resupplyMagazines: 1, level: 'abundant' }),
  calm: Object.freeze({ ammoFound: 1, ammoFoundStory: 1, resupplyMagazines: 0, level: 'normal' })
});
export function registerResourcesV188(register) {
  return REGISTER_RESOURCES_V188[MISSION_REGISTERS_V188.includes(register) ? register : 'tension'];
}
/** Ammunition-found factor of the register, softened in Story; the custom "ammo found" setting multiplies it. */
export function registerAmmoFactorV188(register, { difficultyId = 'standard', customAmmoFound = 1 } = {}) {
  const rule = registerResourcesV188(register), base = difficultyId === 'story' ? rule.ammoFoundStory : rule.ammoFound;
  const custom = Number.isFinite(customAmmoFound) && customAmmoFound > 0 ? customAmmoFound : 1;
  return Math.round(base * custom * 100) / 100;
}
const percent = factor => { const value = Math.round((factor - 1) * 100); return `${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(value)} %`; };
/** The line of the objective panel: what the register does to the ammunition the player finds. */
export function registerResourceLineV188(register, { factor = registerAmmoFactorV188(register), language = 'fr' } = {}) {
  const rule = registerResourcesV188(register), en = language === 'en';
  const word = factor < 1 ? (en ? 'scarce' : 'rares') : factor > 1 ? (en ? 'plentiful' : 'abondantes') : (en ? 'standard' : 'normales');
  const amount = factor === 1 ? '' : ` (${en ? percent(factor).replace(' %', '%') : percent(factor)} ${en ? 'found' : 'trouvées'})`;
  const resupply = rule.resupplyMagazines > 0 ? (en ? ' · resupply at each checkpoint' : ' · ravitaillement à chaque checkpoint') : '';
  return `${en ? 'Ammunition' : 'Munitions'} : ${word}${amount}${resupply}`.replace('Ammunition :', 'Ammunition:');
}

// —— Mission loadout rules (bible §6.2 `colony-a-abri`: « pas d'arme lourde dans les zones civiles ») [PROPOSÉ] ——
// "Heavy" is read from the weapon itself: smartguns, flamethrowers, explosive launchers, sentry guns, and the
// heavy ballistic frames (minigun, autocannon, heavy pulse/assault rifle). The catalogue tag `heavy` is a
// generated cycle (every fifth entry, the M41A included) and is not an authority.
export const MISSION_LOADOUT_RULES_V188 = Object.freeze({
  'colony-a-abri': Object.freeze({ ban: 'heavy', replacementId: 'weapon-001-m41a-pulse-rifle',
    notice: Object.freeze({ fr: 'Zone civile : arme lourde interdite. Elle reste à bord ; fusil M41A de dotation.',
      en: 'Civilian area: no heavy weapon. It stays aboard; standard-issue M41A rifle.' }) })
});
const HEAVY_FAMILIES_V188 = Object.freeze(['smart', 'flame', 'explosive', 'sentry']);
const HEAVY_NAMES_V188 = /smartgun|minigun|autocannon|heavy (?:pulse|assault)|incinerator|flamethrower|launcher|sadar|rpg|plasma discharger/i;
export function isHeavyWeaponV188(weapon) {
  if (!weapon || typeof weapon !== 'object') return false;
  return HEAVY_FAMILIES_V188.includes(weapon.family) || HEAVY_NAMES_V188.test(String(weapon.name || ''));
}
/** Verdict of the mission's loadout rule for a weapon: allowed, or banned with the replacement and the notice. */
export function missionLoadoutVerdictV188(campaign, weapon) {
  const id = typeof campaign === 'string' ? campaign : campaign?.id;
  const rule = id && Object.hasOwn(MISSION_LOADOUT_RULES_V188, id) ? MISSION_LOADOUT_RULES_V188[id] : null;
  if (!rule) return Object.freeze({ rule: null, allowed: true });
  const banned = rule.ban === 'heavy' && isHeavyWeaponV188(weapon);
  return Object.freeze({ rule: rule.ban, allowed: !banned, replacementId: rule.replacementId, notice: rule.notice });
}

export const SAVE_RULES_V188 = Object.freeze({
  threatRadius: 640,       // px, about one screen width
  damageQuietSeconds: 8,   // free save refused after recent damage
  terminalSeconds: 3,      // exposed interaction at a terminal
  terminalReach: 120       // px from the secured checkpoint/terminal
});

export function resolveMissionRegisterV188(campaign) {
  const id = typeof campaign === 'string' ? campaign : campaign?.id;
  const explicit = typeof campaign === 'object' ? campaign?.registerV188 : null;
  if (MISSION_REGISTERS_V188.includes(explicit)) return explicit;
  if (id && Object.hasOwn(CAMPAIGN_REGISTERS_V188, id)) return CAMPAIGN_REGISTERS_V188[id];
  const text = `${id || ''} ${typeof campaign === 'object' ? campaign?.kind || '' : ''}`.toLowerCase();
  if (/horde|survival|defen[cs]e|siege|convoy/.test(text)) return 'action';
  return 'tension';
}

export function missionRegisterProfileV188(register) {
  return MISSION_REGISTER_PROFILES_V188[MISSION_REGISTERS_V188.includes(register) ? register : 'tension'];
}

const center = actor => ({ x: (Number(actor?.x) || 0) + (Number(actor?.w) || 0) / 2, y: (Number(actor?.y) || 0) + (Number(actor?.h) || 0) / 2 });

export function enemyIsAlertedV188(enemy) {
  if (!enemy || enemy.alive === false || enemy.dormant) return false;
  const mode = enemy.tacticsV130?.mode;
  if (mode) return mode === 'pursuit';
  return enemy.alert === true;
}

/** Threat picture used by the save rules and the tension director. */
export function measureThreatV188(enemies = [], player, radius = SAVE_RULES_V188.threatRadius) {
  const origin = center(player);
  let alerted = 0, near = 0, nearest = Infinity;
  for (const enemy of Array.isArray(enemies) ? enemies : []) {
    if (!enemy || enemy.alive === false || enemy.dormant || enemy.hordeV132 && enemy.rearEntryV130?.phase && enemy.rearEntryV130.phase !== 'active') continue;
    const p = center(enemy), distance = Math.hypot(p.x - origin.x, p.y - origin.y);
    nearest = Math.min(nearest, distance);
    if (distance < radius) near++;
    if (enemyIsAlertedV188(enemy)) alerted++;
  }
  return Object.freeze({ alerted, near, nearest: Number.isFinite(nearest) ? nearest : null });
}

/** §55.3 / §56.4 — free save outside combat, decided from the register. */
export function evaluateFreeSaveV188({ register, enemies, player, secondsSinceDamage = Infinity } = {}) {
  const profile = missionRegisterProfileV188(register);
  if (!profile.save.free) return Object.freeze({ allowed: false, reason: 'register', mode: profile.save.terminal ? 'terminal' : 'checkpoint',
    message: 'Sauvegarde libre indisponible : trouvez un terminal de sauvegarde.' });
  const threat = measureThreatV188(enemies, player);
  if (threat.alerted > 0 || threat.near > 0) return Object.freeze({ allowed: false, reason: 'threat', mode: 'free', threat,
    message: 'Impossible de sauvegarder : menace à proximité.' });
  if (secondsSinceDamage < SAVE_RULES_V188.damageQuietSeconds) return Object.freeze({ allowed: false, reason: 'recent-damage', mode: 'free', threat,
    message: 'Impossible de sauvegarder : menace à proximité.' });
  return Object.freeze({ allowed: true, reason: 'clear', mode: 'free', threat, message: '' });
}

/** Terminal save: near the secured checkpoint, no threat inside the radius. */
export function evaluateTerminalSaveV188({ register, enemies, player, terminal } = {}) {
  const profile = missionRegisterProfileV188(register);
  if (!profile.save.terminal) return Object.freeze({ allowed: false, reason: 'register', message: 'Aucun terminal de sauvegarde dans cette opération.' });
  if (!terminal || !Number.isFinite(terminal.x) || !Number.isFinite(terminal.y)) return Object.freeze({ allowed: false, reason: 'no-terminal',
    message: 'Aucun terminal sécurisé à portée.' });
  const p = center(player), distance = Math.hypot(p.x - terminal.x, (Number(player?.y) || 0) - terminal.y);
  if (distance > SAVE_RULES_V188.terminalReach) return Object.freeze({ allowed: false, reason: 'out-of-reach',
    message: 'Rejoignez le dernier terminal sécurisé pour sauvegarder.' });
  const threat = measureThreatV188(enemies, player);
  if (threat.alerted > 0 || threat.near > 0) return Object.freeze({ allowed: false, reason: 'threat', threat,
    message: 'Impossible de sauvegarder : menace à proximité.' });
  return Object.freeze({ allowed: true, reason: 'clear', threat, message: '' });
}
