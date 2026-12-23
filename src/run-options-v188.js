// V188 — new-game choices and run options (bible §2.4, §55.4-55.6; values
// §56.4 [PROPOSÉ]): Echo-9 origin, optional crew permadeath, custom difficulty.
// Pure helpers; save.js calls them so every rule stays in one place.

const o = (id, fr, en, abilityFr, abilityEn, value = null) => Object.freeze({ id, label: Object.freeze({ fr, en }),
  ability: Object.freeze({ fr: abilityFr, en: abilityEn }), value });

export const ORIGINS_V188 = Object.freeze([
  o('origin-01', 'Survivant d’une section anéantie', 'Survivor of a wiped-out section', 'Sang-froid : −15 % de dispersion en alerte', 'Composure: −15% spread during an alert', { alertSpread: -.15 }),
  o('origin-02', 'Ancien garde de colonie', 'Former colony guard', 'Calmer les civils : panique −25 %', 'Calm civilians: panic −25%', { civilianPanic: -.25 }),
  o('origin-03', 'Adjoint des Marshals coloniaux', 'Colonial Marshals deputy', 'Procès-verbal : la première pièce lue recoupe les autres', 'Report: the first piece read cross-checks the others', { clues: 1 }),
  o('origin-04', 'Docker de frontière', 'Frontier docker', 'Cariste : chargeur +10 %', 'Loader operator: power loader +10%', { loaderSpeed: .1 }),
  o('origin-05', 'Technicien de terraformation', 'Terraforming technician', 'Processeur : réparation atmosphérique +20 %', 'Processor: atmospheric repair +20%', { atmosphericRepair: .2 }),
  o('origin-06', 'Enfant d’une colonie évacuée', 'Child of an evacuated colony', 'Réflexe d’abri : abris et sas sûrs signalés', 'Shelter reflex: safe shelters marked', { shelters: true }),
  o('origin-07', 'Mineur sous contrat endetté', 'Indebted contract miner', 'Galeries : +15 % en conduit', 'Tunnels: +15% in ducts', { ductSpeed: .15 }),
  o('origin-08', 'Infirmier de vaisseau-hôpital', 'Hospital-ship nurse', 'Triage : soin d’un équipier +20 %', 'Triage: teammate healing +20%', { allyHealing: .2 }),
  o('origin-09', 'Pilote de navette suspendu', 'Suspended shuttle pilot', 'Approche : extraction +10 s', 'Approach: extraction +10 s', { extractionSeconds: 10 }),
  o('origin-10', 'Ancien agent de sécurité de la compagnie', 'Former company security officer', 'Codes périmés : une porte de la compagnie par mission', 'Expired codes: one company door per mission', { companyDoors: 1 }),
  o('origin-11', 'Transfuge de l’UPP', 'UPP defector', 'Matériel de l’Union : +10 % de dégâts avec les armes UPP', 'Union gear: +10% damage with UPP weapons', { uppDamage: .1 }),
  o('origin-12', 'Récupérateur de frontière', 'Frontier salvager', 'Fouille : matériaux +10 %', 'Scavenging: materials +10%', { salvage: .1 }),
  o('origin-13', 'Opérateur de relais', 'Relay operator', 'Triangulation : faux échos identifiés, rayon −30 %', 'Triangulation: false echoes identified, radius −30%', { falseEchoIdentified: true, falseEchoRadius: -.3 }),
  o('origin-14', 'Condamnation commuée en engagement', 'Sentence commuted to enlistment', 'Débrouille : casiers sans outil', 'Resourceful: lockers without tools', { lockers: true }),
  o('origin-15', 'Mécanicien de blindés', 'Armoured vehicle mechanic', 'Atelier : réparation M577 et tourelles +20 %', 'Workshop: M577 and turret repair +20%', { vehicleRepair: .2 }),
  o('origin-16', 'Biologiste de terrain', 'Field biologist', 'Échantillons : +1 échantillon biologique par mission réussie', 'Samples: +1 biological sample per successful mission', { cleanSample: 1 }),
  o('origin-17', 'Enfant de Marines', 'Child of Marines', 'Discipline : ordres +15 % plus rapides', 'Discipline: orders 15% faster', { orderSpeed: .15 }),
  o('origin-18', 'Garde de convoi', 'Convoy guard', 'Formation de convoi : véhicule escorté −10 % de dégâts', 'Convoy formation: escorted vehicle −10% damage', { vehicleDamage: -.1 }),
  o('origin-19', 'Survivant d’un abordage', 'Boarding survivor', 'Combat rapproché : +10 % en couloir étroit', 'Close quarters: +10% in narrow corridors', { corridorDamage: .1 }),
  o('origin-20', 'Dossier caviardé', 'Redacted file', 'Aucune capacité ; fil secondaire propre', 'No ability; own side thread')
]);
export const DEFAULT_ORIGIN_V188 = 'origin-20';
// Every ability (origin-01 to origin-19) is connected; origin-20 has none.
// 03, 11 and 16 follow the owner-requested proposals of bible §56.6 [PROPOSÉ].
export const CONNECTED_ORIGIN_ABILITIES_V188 = Object.freeze(Array.from({ length: 19 }, (_, i) => `origin-${String(i + 1).padStart(2, '0')}`));

// origin-03 Procès-verbal [PROPOSÉ]: each clue only cross-references facts that
// other pieces of the same file already state (bible §5.2, archive-relay-state-v122).
export const ORIGIN_CLUES_V188 = Object.freeze({
  'pda-custody': Object.freeze({ fr: 'Procès-verbal : le badge n’ouvre que les postes locaux ; la commande de 18:43 a donc été passée au poste fret lui-même.',
    en: 'Report: the badge only opens local posts, so the 18:43 command was entered at the freight post itself.' }),
  'engineering-clock': Object.freeze({ fr: 'Procès-verbal : avec moins d’une seconde d’écart, les heures 18:41, 18:42 et 18:54 des autres pièces se comparent directement.',
    en: 'Report: with less than a second of drift, the 18:41, 18:42 and 18:54 times of the other pieces compare directly.' }),
  'engineering-power': Object.freeze({ fr: 'Procès-verbal : la priorité change à 18:42, une minute avant l’usage du badge de Voss au poste fret.',
    en: 'Report: priority changes at 18:42, one minute before Voss’s badge is used at the freight post.' }),
  'security-access': Object.freeze({ fr: 'Procès-verbal : Voss est sorti par l’escalier nord à 18:39 ; quatre minutes plus tard, seul son badge est prouvé, pas sa présence.',
    en: 'Report: Voss left by the north stairs at 18:39; four minutes later only his badge is proven, not his presence.' }),
  'freight-manifest': Object.freeze({ fr: 'Procès-verbal : le courriel invoque un incident technique, alors que la télémétrie de 18:42 n’enregistre aucun défaut.',
    en: 'Report: the email cites a technical incident, yet the 18:42 telemetry records no fault.' }),
  'freight-draft': Object.freeze({ fr: 'Procès-verbal : le message de secours est resté treize minutes en attente, de 18:41 à 18:54.',
    en: 'Report: the distress message waited thirteen minutes in the queue, from 18:41 to 18:54.' }),
  'colony-custody-ticket-v132': Object.freeze({ fr: 'Procès-verbal : la référence QZ17-04 appartient à la série de scellés QZ17 du fret prioritaire.',
    en: 'Report: reference QZ17-04 belongs to the QZ17 seal series of the priority freight.' }),
  'colony-sterilization-report-v132': Object.freeze({ fr: 'Procès-verbal : le rapport est clos avant l’examen extérieur du résidu ; sa conclusion précède sa propre analyse.',
    en: 'Report: the report was closed before the outer residue exam; its conclusion precedes its own analysis.' }),
  'cargo-service-queue-v132': Object.freeze({ fr: 'Procès-verbal : le numéro de caisse du registre contredit le courriel du quai ; une des deux pièces a été réécrite.',
    en: 'Report: the crate number in the register contradicts the dock email; one of the two pieces was rewritten.' }),
  'field-custody-marker-v132': Object.freeze({ fr: 'Procès-verbal : la balise relie le prélèvement à la quarantaine, mais la rupture de garde survient avant le transfert.',
    en: 'Report: the beacon ties the sample to quarantine, but custody breaks before the transfer.' })
});

export function normalizeOriginV188(value) {
  return ORIGINS_V188.some(origin => origin.id === value) ? value : DEFAULT_ORIGIN_V188;
}
export function originV188(id) { return ORIGINS_V188.find(origin => origin.id === normalizeOriginV188(id)); }

// —— Optional crew permadeath (§55.5) ——
export const GRAVE_WOUND_CONVALESCENCE_DAYS_V188 = 3;

export function crewPermadeathEnabledV188(save) { return save?.settings?.crewPermadeathV188 !== false; }

/** Existing parties keep permadeath; it can be switched off, never back on. */
export function normalizeCrewPermadeathV188(previous, requested) {
  const before = previous !== false;
  return before ? requested !== false : false;
}

/** Last day of convalescence of a grave wound (0 when the member has none). */
export function crewConvalescenceDayV188(member) {
  let day = 0;
  for (const injury of Array.isArray(member?.injuries) ? member.injuries : []) {
    if (injury?.type === 'grave-wound' && Number.isFinite(injury.convalescenceUntilDay)) day = Math.max(day, injury.convalescenceUntilDay);
  }
  return day;
}
/** A grave wound keeps its member off the roster until its convalescence day, whatever the care given. */
export function crewConvalescingV188(member, day) {
  return member?.status === 'injured' && crewConvalescenceDayV188(member) > (Number(day) || 1);
}
/** Called when the strategic clock moves: convalescents whose day has come and who are healed return to duty. */
export function releaseConvalescentCrewV188(save) {
  const day = Number(save?.clock?.day) || 1, released = [];
  for (const member of Array.isArray(save?.crew) ? save.crew : []) {
    const until = crewConvalescenceDayV188(member);
    if (until > 0 && member.status === 'injured' && until <= day && (Number(member.health) || 0) >= 70) {
      member.status = 'active'; released.push(member.id);
    }
  }
  return released;
}
// —— Story characters (owner decision 2026-11-29, R1 of the 2026-11-28 playthrough) ——
// The named Echo-9 roster (content-core CREW) carries the story: combat never kills them, whatever the
// permadeath option. At 0 HP they fall gravely wounded into the convalescence above; generated recruits stay
// mortal under permadeath. A story character dies only through a scripted choice (recordScriptedCrewDeathV188).
export const STORY_CREW_IDS_V188 = Object.freeze(['crew-01-mara-vega', 'crew-02-tamsin-velez', 'crew-03-idris-kwan',
  'crew-04-noor-okafor', 'crew-05-bishop-9', 'crew-06-rook', 'crew-07-sanaa-doyle', 'crew-08-maksim-orlov',
  'crew-09-inez-harlow', 'crew-10-david-8r', 'crew-11-jun-park', 'crew-12-asha-mbaye', 'crew-13-pablo-reyes',
  'crew-14-echo-a', 'crew-15-leila-s-rensen', 'crew-16-cal-mercer']);
const STORY_CREW_SET_V188 = new Set(STORY_CREW_IDS_V188);
export const SCRIPTED_DEATH_REASON_V188 = 'scripted-choice';
export function storyCrewMemberV188(member) {
  return Boolean(member && !member.recruitV85 && STORY_CREW_SET_V188.has(member.id));
}
/** The only way a story character dies: a written choice of the story (none is written yet). */
export function recordScriptedCrewDeathV188(save, member, { choiceId, campaignId = null, operationId = null } = {}) {
  if (!member || !storyCrewMemberV188(member) || typeof choiceId !== 'string' || !choiceId) return false;
  member.health = 0; member.status = 'deceased';
  save.memorial = Array.isArray(save.memorial) ? save.memorial : [];
  save.memorial.push({ crewId: member.id, day: Number(save?.clock?.day) || 1, campaignId, operationId,
    reason: SCRIPTED_DEATH_REASON_V188, choiceId });
  return true;
}

/** Saves made before the 2026-11-29 decision: a story character the memorial records as killed in combat
 * comes back gravely wounded (convalescence from the load day); a scripted death, or a death the memorial
 * does not explain, is kept. Returns the restored entries; the caller records them for a one-time notice. */
export function restoreStoryCrewCombatDeathsV188(save) {
  const memorial = Array.isArray(save?.memorial) ? save.memorial : [];
  const day = Number(save?.clock?.day) || 1, restored = [];
  for (const member of Array.isArray(save?.crew) ? save.crew : []) {
    if (member?.status !== 'deceased' || !storyCrewMemberV188(member)) continue;
    const records = memorial.filter((entry) => entry?.crewId === member.id);
    if (!records.length || records.some((entry) => entry.reason === SCRIPTED_DEATH_REASON_V188)) continue;
    member.status = 'injured'; member.health = Math.max(1, Math.min(100, Number(member.health) || 0), 20);
    member.injuries = Array.isArray(member.injuries) ? member.injuries : [];
    member.injuries.push({ type: 'grave-wound', day, severity: 100, operationId: records.at(-1).operationId || null,
      convalescenceUntilDay: day + GRAVE_WOUND_CONVALESCENCE_DAYS_V188, restoredV188: true });
    member.injuries = member.injuries.slice(-64);
    restored.push({ crewId: member.id, day, reason: String(records.at(-1).reason || 'combat').slice(0, 40),
      campaignId: typeof records.at(-1).campaignId === 'string' ? records.at(-1).campaignId : null });
  }
  if (restored.length) save.memorial = memorial.filter((entry) => !restored.some((item) => item.crewId === entry?.crewId));
  return restored;
}
/** Additive record of the restoration: kept until the player has read its notice once. */
export function normalizeStoryCrewRestoredV188(raw) {
  const entries = Array.isArray(raw?.entries) ? raw.entries.filter((entry) => STORY_CREW_SET_V188.has(entry?.crewId))
    .slice(0, 16).map((entry) => ({ crewId: entry.crewId, day: Math.max(1, Math.floor(Number(entry.day) || 1)),
      reason: String(entry.reason || 'combat').slice(0, 40), campaignId: typeof entry.campaignId === 'string' ? entry.campaignId.slice(0, 120) : null })) : [];
  return { schema: 1, entries, noticeRead: raw?.noticeRead === true || !entries.length };
}
export function acknowledgeStoryCrewRestoredV188(save) {
  save.storyCrewRestoredV188 = { ...normalizeStoryCrewRestoredV188(save.storyCrewRestoredV188), noticeRead: true };
  return save.storyCrewRestoredV188;
}

/** Why the selected squad cannot leave, in plain words (hero button and Echo-9 strip). */
export function squadAvailabilityV188(save, nameOf = (member) => member?.name || member?.id) {
  const selected = new Set(Array.isArray(save?.strategy?.selectedCrewIds) ? save.strategy.selectedCrewIds : []);
  const day = Number(save?.clock?.day) || 1, crew = Array.isArray(save?.crew) ? save.crew : [];
  const ready = [], convalescent = [], wounded = [], fallen = [], reserve = [];
  for (const member of crew) {
    const entry = { id: member.id, name: nameOf(member), untilDay: crewConvalescenceDayV188(member) };
    if (selected.has(member.id)) {
      if (member.status === 'active') ready.push(entry);
      else if (member.status === 'deceased') fallen.push(entry);
      else if (crewConvalescingV188(member, day)) convalescent.push(entry);
      else wounded.push(entry);
    } else if (member.status === 'active') reserve.push(entry);
  }
  return { day, ready, convalescent, wounded, fallen, reserve };
}
export function squadUnavailableMessageV188(availability, language = 'fr') {
  const a = availability, en = language === 'en', names = (list) => list.map((entry) => entry.name).join(', ');
  const parts = [en ? 'No member of the squad is available.' : 'Aucun membre de l’escouade n’est disponible.'];
  if (a.convalescent.length) parts.push((en ? 'Convalescent: ' : 'En convalescence : ')
    + a.convalescent.map((entry) => `${entry.name} (${en ? 'day' : 'jour'} ${entry.untilDay})`).join(', ') + '.');
  if (a.wounded.length) parts.push((en ? 'Wounded, to be treated: ' : 'Blessés à soigner : ') + names(a.wounded) + '.');
  if (a.fallen.length) parts.push((en ? 'At the memorial: ' : 'Au mémorial : ') + names(a.fallen) + '.');
  const reserve = names(a.reserve.slice(0, 4)) + (a.reserve.length > 4 ? (en ? ` and ${a.reserve.length - 4} more` : ` et ${a.reserve.length - 4} autres`) : '');
  parts.push(a.reserve.length ? (en ? `Available at Echo-9: ${reserve}. Assign them in Echo-9 (Personnel).`
    : `Disponibles à Echo-9 : ${reserve}. Affectez-les dans Echo-9 (Personnel).`)
    : en ? 'No replacement available at Echo-9: treat the team or recruit.' : 'Aucun remplaçant disponible à Echo-9 : soignez l’équipe ou recrutez.');
  return parts.join(' ');
}
/** One-time notice for a save whose story characters were restored (FR and EN). */
export function storyCrewRestoredNoticeV188(record, language = 'fr', nameOf = (id) => id) {
  const entries = normalizeStoryCrewRestoredV188(record).entries;
  if (!entries.length) return '';
  const names = entries.map((entry) => nameOf(entry.crewId)).join(', ');
  return language === 'en'
    ? `Echo-9 record corrected: ${names} survived their wounds. Story characters are no longer killed in combat; they come back gravely wounded and convalesce for ${GRAVE_WOUND_CONVALESCENCE_DAYS_V188} days. Recruits stay mortal.`
    : `Registre Echo-9 corrigé : ${names} ont survécu à leurs blessures. Les personnages du récit ne meurent plus au combat ; ils reviennent grièvement blessés et restent ${GRAVE_WOUND_CONVALESCENCE_DAYS_V188} jours en convalescence. Les recrues restent mortelles.`;
}

/** Those whom a mission can take for good: recruits, while permadeath is on (pathogen-v188.js). */
export function mortalCrewIdsV188(save) {
  return crewPermadeathEnabledV188(save) ? (Array.isArray(save?.crew) ? save.crew : []).filter((member) => member?.id && !storyCrewMemberV188(member)).map((member) => member.id) : [];
}

/** With permadeath off, or for a story character, a member at 0 HP survives with a grave wound.
 * Returns true when the member was spared (caller skips the memorial). */
export function spareCrewMemberV188(save, member, { operationId = null } = {}) {
  if (!member || (crewPermadeathEnabledV188(save) && !storyCrewMemberV188(member))) return false;
  member.health = Math.max(1, Number(member.health) || 0);
  member.status = 'injured';
  member.injuries = Array.isArray(member.injuries) ? member.injuries : [];
  const day = Number(save?.clock?.day) || 1;
  member.injuries.push({ type: 'grave-wound', day, severity: 100, operationId,
    convalescenceUntilDay: day + GRAVE_WOUND_CONVALESCENCE_DAYS_V188 });
  member.injuries = member.injuries.slice(-64);
  return true;
}

// —— Custom difficulty (§55.4) ——
// Bounds: 50 % to 150 % of `standard` for each setting (Q40, default answer A); enemy speed keeps its
// narrower 80-125 %. Meaning of the two V188 settings:
// - `ammoFound`: ammunition found in the mission (crates and enemy drops), multiplied with the register rule;
// - `alertFrequency`: how often alerts come — the gap between two motion-tracker false echoes, between two
//   generic horde waves and between two creatures of a written phase is divided by it (the director's peak
//   and guaranteed relax still apply). The number of creatures stays with `spawnMultiplier`.
// - `noFalseAlarms` (Q72, default answer A): switches the false echoes off. An accessibility switch: it does
//   not change the reward.
export const CUSTOM_DIFFICULTY_BOUNDS_V188 = Object.freeze({
  enemyHealth: [.5, 1.5], enemyDamage: [.5, 1.5], enemySpeed: [.8, 1.25], spawnMultiplier: [.5, 1.5],
  ammoFound: [.5, 1.5], alertFrequency: [.5, 1.5]
});
/** Bounds shipped before the Q40 default was applied; a value saved inside them is brought to the nearest new bound. */
export const CUSTOM_DIFFICULTY_LEGACY_BOUNDS_V188 = Object.freeze({
  enemyHealth: [.5, 2], enemyDamage: [.5, 2], enemySpeed: [.8, 1.25], spawnMultiplier: [.5, 2],
  ammoFound: [.5, 2], alertFrequency: [.5, 2]
});
export const DEFAULT_CUSTOM_DIFFICULTY_V188 = Object.freeze({ enemyHealth: 1, enemyDamage: 1, enemySpeed: 1,
  spawnMultiplier: 1, ammoFound: 1, alertFrequency: 1, noFalseAlarms: false });

/** A value inside the bounds is kept; a value a former version accepted (up to 200 %) is brought to the nearest
 * bound, so a stored choice keeps its direction; anything else (never valid, non-numeric) falls back to standard (1). */
export function normalizeCustomDifficultyV188(raw) {
  const result = {};
  for (const [key, [low, high]] of Object.entries(CUSTOM_DIFFICULTY_BOUNDS_V188)) {
    const value = Number(raw?.[key]), [legacyLow, legacyHigh] = CUSTOM_DIFFICULTY_LEGACY_BOUNDS_V188[key];
    const typed = raw?.[key] !== null && raw?.[key] !== '' && typeof raw?.[key] !== 'boolean' && Number.isFinite(value);
    result[key] = typed && value >= low && value <= high ? Math.round(value * 100) / 100
      : typed && value >= legacyLow && value <= legacyHigh ? Math.max(low, Math.min(high, value)) : 1;
  }
  result.noFalseAlarms = raw?.noFalseAlarms === true;
  return Object.freeze(result);
}

/** Reward follows the challenge; it is never chosen freely. */
export function customRewardMultiplierV188(custom) {
  const c = normalizeCustomDifficultyV188(custom);
  const challenge = (c.enemyHealth * c.enemyDamage * c.enemySpeed * c.spawnMultiplier * c.alertFrequency) / c.ammoFound;
  return Math.round(Math.max(.7, Math.min(1.5, Math.pow(challenge, .35))) * 100) / 100;
}

export function buildCustomDifficultyV188(custom) {
  const c = normalizeCustomDifficultyV188(custom);
  return Object.freeze({ id: 'custom', enemyHealth: c.enemyHealth, enemyDamage: c.enemyDamage, enemySpeed: c.enemySpeed,
    spawnMultiplier: c.spawnMultiplier, rewardMultiplier: customRewardMultiplierV188(c), ammoFound: c.ammoFound,
    alertFrequency: c.alertFrequency, noFalseAlarms: c.noFalseAlarms });
}

// The active custom tuning of the running mission (one mission engine at a time).
let activeCustomDifficultyV188 = buildCustomDifficultyV188(DEFAULT_CUSTOM_DIFFICULTY_V188);
export function setActiveCustomDifficultyV188(custom) { activeCustomDifficultyV188 = buildCustomDifficultyV188(custom); return activeCustomDifficultyV188; }
export function activeCustomDifficultyV188Value() { return activeCustomDifficultyV188; }
