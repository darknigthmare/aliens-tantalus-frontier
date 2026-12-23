// V188 spec 018 — what the campaigns and the crew leave aboard: rewards of « La Saison des Reines » (bible §14.10),
// the collapsed Hive World (§14.6), and the time the crew sleeps through (§13.6). State: `save.shipLifeV188`.
// Values are [PROPOSÉ].
import { queensCampaignCompleteV188, queensConsequencesV188, QUEENS_TR0_WORLD_ID_V188 } from './side-campaign-queens-v188.js';
import { crewAgeGapV188 } from './voyage-v188.js';

const t = (fr, en) => Object.freeze({ fr, en }), L = language => (language === 'en' ? 'en' : 'fr');
export const CAMPAIGN_REWARD_RULES_V188 = Object.freeze({ antiQueen: .25, extractionSeconds: 8, vehicleDamage: -.1, navarreResearch: 1 });
export const TR0_COLLAPSED_V188 = Object.freeze({ infestation: 15, stability: 0, quarantine: 100, population: 0 });

export function createShipLifeV188() { return { schema: 188, hadalSuit: false, tr0Collapsed: false }; }
export function normalizeShipLifeV188(raw) { return { schema: 188, hadalSuit: raw?.hadalSuit === true, tr0Collapsed: raw?.tr0Collapsed === true }; }

const questOf = (save, id) => save?.crewQuestsV188?.quests?.[id];
const finished = (save, id) => questOf(save, id)?.stage === 'done';
export const navarreAboardV188 = save => finished(save, 'recruit-navarre') && questOf(save, 'recruit-navarre').answer === 'aboard';

/** `engine.start` option: only what is earned and, for the suit, worn. Null when there is nothing. */
export function campaignRewardsV188(save) {
  const over = queensCampaignCompleteV188(save), rules = CAMPAIGN_REWARD_RULES_V188;
  const rewards = {
    ...(over && queensConsequencesV188(save).antiQueenResearch ? { antiQueen: rules.antiQueen } : {}),
    ...(over ? { extractionSeconds: rules.extractionSeconds } : {}),
    ...(over && normalizeShipLifeV188(save?.shipLifeV188).hadalSuit ? { hadalSuit: true } : {}),
    ...(finished(save, 'recruit-balise') ? { vehicleDamage: rules.vehicleDamage } : {})
  };
  return Object.keys(rewards).length ? Object.freeze(rewards) : null;
}
/** Mutates the candidate save: the HADAL suit is worn or put away, once the campaign is over. */
export function wearHadalSuitV188(save, worn) {
  if (!queensCampaignCompleteV188(save)) return false;
  save.shipLifeV188 = { ...normalizeShipLifeV188(save.shipLifeV188), hadalSuit: Boolean(worn) }; return true;
}
const REWARD_TEXT = Object.freeze({
  title: t('ACQUIS DE LA CAMPAGNE', 'WHAT THE CAMPAIGN LEFT'),
  antiQueen: t('Munitions anti-Reine (travaux d’Inez Harlow) : +25 % de dégâts contre les reines.', 'Anti-queen rounds (Inez Harlow’s work): +25% damage against queens.'),
  cheyenne: t('Cheyenne révisé : 8 secondes de plus pour une extraction chronométrée.', 'Cheyenne overhauled: 8 more seconds on a timed extraction.'),
  hadal: t('Scaphandre HADAL : étanche, il ignore les zones de vide. Il remplace la tenue visible.', 'HADAL suit: sealed, it ignores vacuum zones. It replaces the visible outfit.'),
  wear: t('PORTER LE SCAPHANDRE HADAL EN MISSION', 'WEAR THE HADAL SUIT ON MISSIONS'),
  navarre: t('Dr Ilse Navarre est à bord : +1 recherche par opération réussie.', 'Dr Ilse Navarre is aboard: +1 research per successful operation.')
});
/** What the briefing table lists under a finished « La Saison des Reines », or null. */
export function campaignRewardsSnapshotV188(save, language = 'fr') {
  if (!queensCampaignCompleteV188(save)) return null;
  const lang = L(language), say = key => REWARD_TEXT[key][lang];
  return Object.freeze({ title: say('title'), wearLabel: say('wear'), worn: normalizeShipLifeV188(save.shipLifeV188).hadalSuit,
    lines: Object.freeze([...(queensConsequencesV188(save).antiQueenResearch ? [say('antiQueen')] : []), say('cheyenne'), say('hadal'), ...(navarreAboardV188(save) ? [say('navarre')] : [])]) });
}

/** After an operation, in its transaction: Navarre's work, and the Hive World collapses once the Red Hive is dead. */
export function applyShipLifeResultV188(save, { success = false } = {}) {
  if (success && navarreAboardV188(save) && save.galaxy?.resources) save.galaxy.resources.research = (Number(save.galaxy.resources.research) || 0) + CAMPAIGN_REWARD_RULES_V188.navarreResearch;
  return collapseHiveWorldV188(save);
}
export function collapseHiveWorldV188(save) {
  const state = normalizeShipLifeV188(save?.shipLifeV188), world = save?.galaxy?.worldState?.[QUEENS_TR0_WORLD_ID_V188];
  if (state.tr0Collapsed || !world || !queensCampaignCompleteV188(save)) return false;
  Object.assign(world, TR0_COLLAPSED_V188); save.shipLifeV188 = { ...state, tr0Collapsed: true }; return true;
}
const COLLAPSED = Object.freeze({
  population: t('AUCUNE', 'NONE'),
  note: t('Monde effondré : la Ruche rouge est morte. Sans elle, les galeries s’affaissent et la surface se referme sur Base Ombelle. Quelques survivants des nids errent encore ; rien ne les commande plus.',
    'Collapsed world: the Red Hive is dead. Without it the galleries cave in and the surface closes over Ombelle Base. A few survivors of the nests still roam; nothing commands them any more.')
});
/** The world sheet of TR-0 after the campaign, in the shape of `destroyedSiteV188`; null otherwise. */
export const collapsedWorldV188 = (save, worldId) => (worldId === QUEENS_TR0_WORLD_ID_V188 && queensCampaignCompleteV188(save) ? COLLAPSED : null);

// —— Time (§13.6): what hypersleep does to those who sleep and to those who do not ——
const SYNTHETIC = new Set(['crew-05-bishop-9', 'crew-10-david-8r', 'crew-14-echo-a']);
const TIME = Object.freeze({
  'crew-01-mara-vega': t('« {days} jours sans signer un ordre. À l’état-major, ils ont eu le temps de changer d’avis trois fois. »', '"{days} days without signing an order. At headquarters they’ve had time to change their minds three times."'),
  'crew-02-tamsin-velez': t('« {days} jours. Mes réflexes croient que c’était hier. Mes muscles, non. »', '"{days} days. My reflexes think it was yesterday. My muscles don’t."'),
  'crew-03-idris-kwan': t('« Le réacteur a vieilli de {days} jours. Nous, à peine. C’est lui le doyen maintenant. »', '"The reactor aged {days} days. We hardly did. It’s the elder of the crew now."'),
  'crew-04-noor-okafor': t('« Je relève vos constantes au réveil : {days} jours dehors, une nuit dedans. Le corps ne sait pas quoi en faire. »', '"I read your vitals when we wake: {days} days out there, one night in here. The body doesn’t know what to do with that."'),
  'crew-06-rook': t('« {days} jours de messages d’un coup. J’écoute les plus vieux d’abord. Parfois la réponse n’est plus utile. »', '"{days} days of messages at once. I play the oldest first. Sometimes the answer is no longer any use."'),
  'crew-07-sanaa-doyle': t('« Ma sœur a fêté son anniversaire pendant qu’on dormait. {days} jours. Elle va finir par être l’aînée. »', '"My sister had her birthday while we slept. {days} days. She’ll end up the elder one."'),
  'crew-08-maksim-orlov': t('« Le carnet de vol dit {days} jours. Mes mains disent une sieste. Je crois le carnet. »', '"The flight log says {days} days. My hands say a nap. I believe the log."'),
  'crew-09-inez-harlow': t('« {days} jours : c’est assez pour plusieurs générations, chez ce qu’on étudie. Nous, on n’a pas bougé. »', '"{days} days: that’s several generations, for what we study. We haven’t moved."'),
  'crew-11-jun-park': t('« Je vérifie mon caisson deux fois avant chaque sommeil. {days} jours, c’est long pour un joint. »', '"I check my pod twice before every sleep. {days} days is a long time for a seal."'),
  'crew-12-asha-mbaye': t('« À Port-Méridien, {days} jours, ce sont des semailles, une naissance, un enterrement. Je demande toujours les trois. »', '"In Port-Méridien, {days} days is a sowing, a birth, a burial. I always ask about all three."'),
  'crew-13-pablo-reyes': t('« {days} jours. Les barbes ne poussent presque pas dans ces boîtes. C’est tout ce que j’ai à en dire de bien. »', '"{days} days. Beards hardly grow in those boxes. That’s the only good thing I have to say about it."'),
  'crew-15-leila-s-rensen': t('« Les sentiers que j’ai balisés ont {days} jours de plus. Il faudra les refaire. »', '"The trails I marked are {days} days older. They’ll need doing again."'),
  'crew-16-cal-mercer': t('« {days} jours à l’arrêt : les joints sèchent, l’huile se dépose. Le blindé, lui, n’a pas de caisson. »', '"{days} days standing still: seals dry out, oil settles. The APC doesn’t get a pod."'),
  synthetic: t('« Je suis resté éveillé pendant {days} jours. J’ai compté vos respirations. Elles étaient toutes là. »', '"I stayed awake for {days} days. I counted your breaths. They were all there."')
});
/** « Le temps qui passe »: what a crew member says about the sleep, from thirty days on; null before, or for a recruit. */
export function crewTimeLineV188(save, crewId, language = 'fr') {
  const gap = crewAgeGapV188(save), line = SYNTHETIC.has(crewId) ? TIME.synthetic : TIME[crewId];
  return line && gap.tier !== 'none' ? line[L(language)].replace('{days}', String(gap.sleptDays)) : null;
}
/** Crew sheet: days lived aboard since the first watch, against the days that passed outside. Null while nobody has slept. */
export function crewTimeRecordV188(save, crewId, language = 'fr') {
  const gap = crewAgeGapV188(save), outside = Math.max(0, (Number(save?.clock?.day) || 1) - 1);
  if (!gap.sleptDays || !(SYNTHETIC.has(crewId) || TIME[crewId])) return null;
  const lived = Math.max(0, outside - gap.sleptDays), en = L(language) === 'en';
  if (SYNTHETIC.has(crewId)) return en ? `Awake for all ${outside} days of the voyage. Does not age.` : `En veille pendant les ${outside} jours du voyage. Ne vieillit pas.`;
  return en ? `${lived} days lived aboard, ${gap.sleptDays} in hypersleep. ${outside} days have passed in the colonies.`
    : `${lived} jours vécus à bord, ${gap.sleptDays} en hypersommeil. ${outside} jours ont passé dans les colonies.`;
}
