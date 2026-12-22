// V188 spec 019 — Port-Méridien between two missions (bible §43.3, Q29), the « Libre » tier (§6.3)
// and the redacted file of origin 20 (§2.4.3). Pure rules and texts (FR/EN), no DOM.
// Additive save field `colonyLifeV188`. Texts, thresholds and amounts are [PROPOSÉ].
import { normalizeColonyV188, colonyTierV188, colonyReconstructionOpenV188, COLONY_WORLD_ID_V188 } from './colony-reconstruction-v188.js';
import { addColonyPopulationV188 } from './colony-missions-v188.js';
import { asphodeleRelayReadyV188 } from './asphodele-hub-v188.js';
import { davidMemoryRestoredV188 } from './crew-quests-v188.js';
import { ORIGINS_V188 } from './run-options-v188.js';
import { portNightV188 } from './port-life-v188.js';
import { ACT5_ORIGIN_RETURN_LINES_V188 } from './story-act5-v188.js';

const t = (fr, en) => Object.freeze({ fr, en });
const L = language => language === 'en' ? 'en' : 'fr';
const has = (save, id) => (save?.galaxy?.completedCampaignIds || []).includes(id);
const level = (save, site) => normalizeColonyV188(save?.colonyV188).sites[site].validated;
const levels = save => Object.values(normalizeColonyV188(save?.colonyV188).sites).reduce((sum, site) => sum + site.validated, 0);
const clamp = value => Math.round(Math.max(0, Math.min(100, value)) * 100) / 100;

/** One call from the port every this many finished operations [PROPOSÉ]. */
export const COLONY_EVENT_EVERY_V188 = 2;
const answer = (id, label, said, { cost = {}, gain = {}, population = 0 } = {}) => Object.freeze({ id, label, said, cost: Object.freeze(cost), gain: Object.freeze(gain), population });
const event = (id, from, title, text, when, answers) => Object.freeze({ id, from, title, text, when, answers: Object.freeze(answers) });

export const COLONY_EVENTS_V188 = Object.freeze([
  event('processor', 'Jun Park', t('Panne au processeur', 'Processor failure'),
    t('« Une pompe a lâché cette nuit. L’air tient jusqu’à demain soir. J’ai besoin de métal, ou de fermer le quartier bas. »', '"A pump gave out last night. The air holds until tomorrow evening. I need metal, or I close the lower quarter."'),
    save => level(save, 'atmosphere') >= 1, [
      answer('parts', t('Envoyer les pièces du Tantalus', 'Send parts from the Tantalus'), t('Park a remonté la pompe avant l’aube. Le quartier bas n’a rien su.', 'Park had the pump back before dawn. The lower quarter never knew.'), { cost: { alloy: 15 }, gain: { stability: 3 } }),
      answer('close', t('Fermer le quartier bas quelques jours', 'Close the lower quarter for a few days'), t('Quarante personnes ont dormi dans la salle commune. Le quartier a rouvert six jours plus tard.', 'Forty people slept in the common room. The quarter reopened six days later.'), { gain: { stability: -2 } })]),
  event('refugees', 'Adèle Sarrazin', t('Des gens à la porte nord', 'People at the north gate'),
    t('« Trois personnes d’une ferme isolée. Elles ont marché onze jours. Ferro veut les isoler avant de les laisser entrer. Elles, elles veulent dormir. »', '"Three people from an outlying farm. They walked eleven days. Ferro wants them isolated before they come in. They want to sleep."'),
    save => level(save, 'infirmary') >= 1, [
      answer('isolate', t('Isolement d’abord, avec des couvertures', 'Isolation first, with blankets'), t('Quarante-huit heures derrière une vitre. Rien. Les enfants de l’école leur avaient fait des dessins.', 'Forty-eight hours behind glass. Nothing. The school children had drawn them pictures.'), { gain: { stability: 1 }, population: 3 }),
      answer('open', t('Ouvrir la porte tout de suite', 'Open the gate at once'), t('Personne n’était malade. Ferro n’a pas dormi de la semaine pour en être sûre.', 'No one was sick. Ferro did not sleep all week to be sure of it.'), { gain: { infestation: 2 }, population: 3 })]),
  event('intrusion', 'Pablo Reyes', t('Quelque chose dans le sas trois', 'Something in airlock three'),
    t('« Le sas trois s’est ouvert de l’intérieur. Pas de trace, pas d’empreinte. Il manque une chèvre. Je double la garde, ou je soude ? »', '"Airlock three opened from the inside. No trail, no prints. One goat is missing. Do I double the watch, or weld it?"'),
    save => level(save, 'walls') >= 1 && has(save, 'colony-c1'), [
      answer('watch', t('Doubler la garde, avec nos munitions', 'Double the watch, on our ammunition'), t('La garde a tiré deux fois, la quatrième nuit. Le matin, il y avait un trou dans le sol. Le métal avait fondu.', 'The watch fired twice, on the fourth night. By morning there was a hole in the floor. The metal had melted.'), { cost: { credits: 200 }, gain: { infestation: -3 } }),
      answer('weld', t('Souder le sas trois', 'Weld airlock three'), t('Le sas est soudé. On entend parfois gratter derrière. Puis plus rien.', 'The airlock is welded. Sometimes there is scratching behind it. Then nothing.'), { gain: { stability: -1 } })]),
  event('storm', 'Adèle Sarrazin', t('La tempête de cendre', 'The ash storm'),
    t('« Trois jours de cendre annoncés. Les serres ne tiendront pas bâchées. On rentre la récolte verte, ou on parie ? »', '"Three days of ash on the way. The greenhouses won’t hold under covers. Do we bring the harvest in green, or gamble?"'),
    save => level(save, 'atmosphere') >= 2, [
      answer('harvest', t('Rentrer la récolte verte', 'Bring it in green'), t('Tout le port a cueilli à la lampe. On a mangé acide pendant un mois, mais on a mangé.', 'The whole port picked by lamplight. It tasted sour for a month, but we ate.'), { gain: { stability: 2 } }),
      answer('gamble', t('Parier, et étayer les serres', 'Gamble, and brace the greenhouses'), t('Deux serres sur trois ont tenu. La troisième sert maintenant d’atelier.', 'Two greenhouses out of three held. The third one is a workshop now.'), { cost: { alloy: 10 }, gain: { stability: 3 } })]),
  event('agent', 'Adèle Sarrazin', t('Une visite de la compagnie', 'A visit from the company'),
    t('« Un agent de Weyland-Yutani est là, costume propre. Il veut visiter les serres et parler aux familles. Il a un contrat dans sa mallette. »', '"A Weyland-Yutani agent is here, clean suit. They want to tour the greenhouses and talk to the families. There is a contract in the briefcase."'),
    save => colonyTierV188(save?.colonyV188) !== 'survival' && has(save, 'special-c12-horde'), [
      answer('tour', t('Visite accompagnée, sans signature', 'A guided tour, no signature'), t('L’agent a tout noté, y compris qu’on ne signait pas. Trois semaines plus tard, une caisse de filtres est arrivée, sans facture.', 'The agent wrote everything down, including that we did not sign. Three weeks later a crate of filters arrived, with no invoice.'), { gain: { credits: 150 } }),
      answer('leave', t('Refuser l’entrée', 'Refuse entry'), t('L’agent a laissé sa carte sur la clôture. Les enfants en ont fait un bateau.', 'The agent left a card on the fence. The children folded it into a boat.'), { gain: { stability: 2 } })]),
  event('feast', 'Adèle Sarrazin', t('La fête des chantiers', 'The builders’ feast'),
    t('« Dix niveaux de chantier finis. Les gens veulent fêter ça samedi. Il manque une chose : quelqu’un du Tantalus à table. »', '"Ten levels of site work done. People want to celebrate on Saturday. One thing is missing: someone from the Tantalus at the table."'),
    save => levels(save) >= 10, [
      answer('send', t('Descendre avec des vivres', 'Go down with supplies'), t('On a poussé les tables jusqu’au quai. Reyes a chanté faux. Personne n’a regardé le ciel de la soirée.', 'They pushed the tables out to the quay. Reyes sang off key. No one looked up at the sky all evening.'), { cost: { credits: 100 }, gain: { stability: 4 } }),
      answer('call', t('Porter un toast par radio', 'Raise a toast over the radio'), t('Le relais a grésillé, puis cent voix ont répondu ensemble.', 'The relay crackled, then a hundred voices answered at once.'), { gain: { stability: 2 } })])
]);

export const createColonyLifeV188 = () => ({ schema: 188, operations: 0, pending: null, answers: {}, convoy: false, origin: null });
export const ORIGIN_FILE_CHOICES_V188 = Object.freeze(['origin-01', 'origin-06', 'origin-10', 'origin-13', 'closed']);
export function normalizeColonyLifeV188(raw) {
  const state = createColonyLifeV188();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return state;
  state.operations = Math.max(0, Math.min(COLONY_EVENT_EVERY_V188, Math.floor(Number(raw.operations)) || 0));
  for (const entry of COLONY_EVENTS_V188) if (entry.answers.some(option => option.id === raw.answers?.[entry.id])) state.answers[entry.id] = raw.answers[entry.id];
  state.pending = COLONY_EVENTS_V188.some(entry => entry.id === raw.pending) && !state.answers[raw.pending] ? raw.pending : null;
  state.convoy = raw.convoy === true;
  state.origin = ORIGIN_FILE_CHOICES_V188.includes(raw.origin) ? raw.origin : null;
  return state;
}
const write = (save, mutate) => { const state = normalizeColonyLifeV188(save.colonyLifeV188); mutate(state); save.colonyLifeV188 = state; return state; };

/** Once per resolved operation, on the candidate save. Returns the event that has just arrived, or null. */
export function advanceColonyLifeV188(save) {
  if (!colonyReconstructionOpenV188(save)) return null;
  let arrived = null;
  write(save, state => {
    if (state.pending) return;
    state.operations = Math.min(COLONY_EVENT_EVERY_V188, state.operations + 1);
    if (state.operations < COLONY_EVENT_EVERY_V188) return;
    const ready = COLONY_EVENTS_V188.filter(entry => !state.answers[entry.id] && entry.when(save));
    arrived = (portNightV188(save.clock?.hour) && ready.find(entry => entry.id === 'intrusion')) || ready[0] || null; // §43.3: at night the airlocks come first
    if (arrived) { state.pending = arrived.id; state.operations = 0; }
  });
  return arrived;
}
const affordable = (save, cost) => Object.entries(cost).every(([key, value]) => Number(save?.galaxy?.resources?.[key]) >= value);
/** Mutates the candidate save once: the cost is paid, the effect applied. */
export function answerColonyEventV188(save, answerId) {
  const state = normalizeColonyLifeV188(save?.colonyLifeV188), entry = COLONY_EVENTS_V188.find(item => item.id === state.pending);
  const option = entry?.answers.find(item => item.id === answerId);
  if (!option || save.strategy?.currentOperation || !affordable(save, option.cost)) return null;
  const resources = save.galaxy.resources, world = save.galaxy.worldState?.[COLONY_WORLD_ID_V188];
  for (const [key, value] of Object.entries(option.cost)) resources[key] = Math.round((resources[key] - value) * 100) / 100;
  for (const [key, value] of Object.entries(option.gain)) {
    if (key === 'credits') resources.credits += value;
    else if (world && Number.isFinite(world[key])) world[key] = clamp(world[key] + value);
  }
  if (option.population) addColonyPopulationV188(save, option.population);
  write(save, next => { next.answers[entry.id] = option.id; next.pending = null; });
  return Object.freeze({ id: entry.id, answer: option.id, said: option.said });
}

// —— « Libre » (§6.3): seven sites at level 3 and the ending « Le relais parle » ——
export const COLONY_CONVOY_REWARD_V188 = Object.freeze({ credits: 1500, stability: 10, population: 4 });
export const colonyFreeV188 = save => Object.values(normalizeColonyV188(save?.colonyV188).sites).every(site => site.validated >= 3)
  && save?.storyCampaignV188?.act5?.phase === 'complete' && save.storyCampaignV188.act5.decision?.ending === 'relay-speaks';
export const colonyConvoyDueV188 = save => colonyFreeV188(save) && !normalizeColonyLifeV188(save?.colonyLifeV188).convoy;
export const COLONY_CONVOY_TEXT_V188 = Object.freeze({
  title: t('Le premier convoi', 'The first convoy'), button: t('ACCUEILLIR LE CONVOI', 'WELCOME THE CONVOY'), close: t('FERMER', 'CLOSE'),
  body: t('Trois cargos civils se présentent au-dessus de Port-Méridien. Aucun n’est passé par le réseau QZ. Aucun ne porte le sigle de la compagnie. Rook leur donne la fréquence du port. Adèle Sarrazin descend au quai sans manteau. « Dites-leur que la soupe est chaude. »\n\nLe premier à débarquer demande où signer. Il n’y a rien à signer.',
    'Three civilian freighters call in above Port-Méridien. None of them came through the QZ network. None carries the company’s mark. Rook gives them the port’s frequency. Adèle Sarrazin walks down to the quay without a coat. "Tell them the soup is hot."\n\nThe first one ashore asks where to sign. There is nothing to sign.')
});
export function welcomeColonyConvoyV188(save) {
  if (!colonyConvoyDueV188(save)) return false;
  const reward = COLONY_CONVOY_REWARD_V188, world = save.galaxy.worldState?.[COLONY_WORLD_ID_V188];
  save.galaxy.resources.credits += reward.credits; addColonyPopulationV188(save, reward.population);
  if (world && Number.isFinite(world.stability)) world.stability = clamp(world.stability + reward.stability);
  write(save, state => { state.convoy = true; });
  return true;
}

// —— The redacted file (§2.4.3), origin 20 only. No fragment changes the main story; Echo-9 is neither synthetic nor an agent. ——
const FRAGMENTS = Object.freeze([
  [davidMemoryRestoredV188, t('DAVID-8R · Votre matricule a été réaffecté deux fois avant le Tantalus.', 'DAVID-8R · Your service number was reassigned twice before the Tantalus.'), t('Après « Mémoire récupérée », avec DAVID-8R.', 'After "Recovered Memory", with DAVID-8R.')],
  [save => has(save, 'station-s2'), t('CASSIUS · Le même matricule figure sur une liste de transfert vers Asphodèle. Jamais exécutée.', 'CASSIUS · The same number is on a transfer list to Asphodèle. Never carried out.'), t('Avec CASSIUS, sur Asphodèle.', 'With CASSIUS, aboard Asphodèle.')],
  [asphodeleRelayReadyV188, t('SALLE DES RELAIS · Un message retenu, adressé à Echo-9, expéditeur inconnu : « Si tu lis ceci, c’est qu’ils t’ont laissé un nom. Garde-le. »', 'RELAY ROOM · A held message, addressed to Echo-9, sender unknown: "If you are reading this, they left you a name. Keep it."'), t('Dans la salle des relais d’Asphodèle, relais en ligne.', 'In Asphodèle’s relay room, once the relay is online.')]
]);
const CLOSED = t('Garder le dossier fermé', 'Keep the file closed');
const choiceLabel = id => ORIGINS_V188.find(entry => entry.id === id)?.label || CLOSED;
export const originFileChoiceDueV188 = save => save?.player?.originV188 === 'origin-20' && FRAGMENTS.every(([found]) => found(save))
  && save?.storyCampaignV188?.act5?.phase === 'complete' && !normalizeColonyLifeV188(save?.colonyLifeV188).origin;
export function chooseOriginFileV188(save, choice) {
  if (!originFileChoiceDueV188(save) || !ORIGIN_FILE_CHOICES_V188.includes(choice)) return false;
  write(save, state => { state.origin = choice; });
  return true;
}
/** Panel « Dossier caviardé »: null for the other origins and before the first fragment. */
export function originFileSnapshotV188(save, language = 'fr') {
  if (save?.player?.originV188 !== 'origin-20') return null;
  const lang = L(language), rows = FRAGMENTS.map(([found, text, where]) => ({ done: Boolean(found(save)), text: found(save) ? text[lang] : where[lang] }));
  if (!rows.some(row => row.done)) return null;
  const chosen = normalizeColonyLifeV188(save.colonyLifeV188).origin, line = chosen && ACT5_ORIGIN_RETURN_LINES_V188[chosen === 'closed' ? 'origin-20' : chosen];
  return Object.freeze({ title: t('DOSSIER CAVIARDÉ · ECHO-9', 'REDACTED FILE · ECHO-9')[lang], rows: Object.freeze(rows),
    chosen: chosen ? `${choiceLabel(chosen)[lang]} · ${line[lang]}` : null,
    prompt: originFileChoiceDueV188(save) ? t('Une page n’est plus noircie. D’où venez-vous ?', 'One page is no longer blacked out. Where do you come from?')[lang] : null,
    options: originFileChoiceDueV188(save) ? ORIGIN_FILE_CHOICES_V188.map(id => ({ id, label: choiceLabel(id)[lang] })) : [] });
}

const NAMES = Object.freeze({ credits: t('crédits', 'credits'), alloy: t('alliage', 'alloy'), stability: t('stabilité', 'stability'), infestation: t('infestation', 'infestation') });
const signed = value => value > 0 ? `+${value}` : `−${Math.abs(value)}`;
/** The line of the mission report that announces a call. */
export function colonyCallLineV188(id, language = 'fr') {
  const entry = COLONY_EVENTS_V188.find(item => item.id === id);
  return entry ? (language === 'en' ? ` · Port-Méridien is calling: ${entry.title.en} (Command).` : ` · Port-Méridien appelle : ${entry.title.fr} (Commandement).`) : '';
}
/** The colony's calls for the Command table: the waiting one (with its answers) and what the others became. */
export function colonyLifeSnapshotV188(save, language = 'fr') {
  const lang = L(language), state = normalizeColonyLifeV188(save?.colonyLifeV188), pending = COLONY_EVENTS_V188.find(entry => entry.id === state.pending);
  const parts = option => [...Object.entries(option.cost).map(([key, value]) => `−${value} ${NAMES[key][lang]}`), ...Object.entries(option.gain).map(([key, value]) => `${signed(value)} ${NAMES[key][lang]}`),
    ...(option.population ? [`+${option.population} ${lang === 'en' ? 'inhabitants' : 'habitants'}`] : [])].join(', ');
  return Object.freeze({
    title: t('VIE DU PORT', 'LIFE IN THE PORT')[lang],
    pending: pending ? Object.freeze({ id: pending.id, title: `${pending.from} · ${pending.title[lang]}`, text: pending.text[lang],
      options: pending.answers.map(option => Object.freeze({ id: option.id, label: `${option.label[lang]} (${parts(option)})`, blocked: Boolean(save?.strategy?.currentOperation) || !affordable(save, option.cost) })) }) : null,
    past: Object.freeze(COLONY_EVENTS_V188.filter(entry => state.answers[entry.id]).map(entry => `${entry.title[lang]} · ${entry.answers.find(option => option.id === state.answers[entry.id]).said[lang]}`)),
    free: colonyFreeV188(save), convoyDue: colonyConvoyDueV188(save), convoyDone: state.convoy
  });
}
