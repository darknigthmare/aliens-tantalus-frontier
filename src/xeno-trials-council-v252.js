import { getXenoTrialsCharacterRouteViewV252 } from './xeno-trials-character-routes-v252.js';
import { getXenoTrialsExhibitionCatalogV232 } from './xeno-trials-exhibition-ui-v232.js';
import { buildExhibitionConfigV239 } from './xeno-trials-exhibition-ui-v239.js';

// The eight proxies appear in public routes. Their pairings, votes and minutes
// are private. Never include unrecovered material in the terminal's view model.
const hearings = [
  {
    routes: ['defender-lock', 'prowler-katanga'], stage: 'xt190-specimen-transfer',
    hint: ['Retrouvez le premier billet du convoi Atlas.', 'Find the first passage ticket issued to the Atlas convoy.'],
    trace: ['Le quai a fermé trois minutes avant l’envoi de l’avis. Cherchez le double du message.',
      'The dock closed three minutes before the notice went out. Find the duplicate message.'],
    title: ['Le prix du retard', 'The price of delay'],
    minutes: ['La direction a retardé le départ pour vendre une seconde fois les places des familles. Le perdant devait signer le rapport de panne.',
      'Management delayed departure to sell the families’ berths twice. The loser had to sign the breakdown report.']
  },
  {
    routes: ['gorilla-kenner', 'engineer-respirator'], stage: 'xt190-evidence-stack',
    hint: ['Le compteur de la cale tourne à vide.', 'The hold meter is running on empty.'],
    trace: ['Une facture au litre, une autre à la minute. Le numéro de contrat est identique.',
      'One invoice bills by the litre, the other by the minute. Both bear the same contract number.'],
    title: ['La concession des vivres', 'The supply concession'],
    minutes: ['Le même siège contrôlait l’eau et l’air. Sa titulaire a mis son mandat en jeu après avoir vendu les réserves à son propre hôtel.',
      'The same seat controlled water and air. Its holder wagered her mandate after selling the reserves to her own hotel.']
  },
  {
    routes: ['eloise', 'warden-afe'], stage: 'xt190-executive-gallery',
    hint: ['Un témoin a signé deux fois le registre.', 'A witness signed the register twice.'],
    trace: ['Les signatures se ressemblent. Une seule a été enregistrée devant le conseil.',
      'The signatures look alike. Only one was entered in front of the board.'],
    title: ['Le témoin de réserve', 'The spare witness'],
    minutes: ['Le secrétaire gardait deux versions de la séance. Le duel décidait laquelle serait versée au dossier du personnel.',
      'The secretary kept two accounts of the meeting. The duel decided which one would reach the personnel file.']
  },
  {
    routes: ['power-loader', 'pathogen-brute'], stage: 'xt190-adjudication-vault',
    hint: ['Inspectez le dernier bordereau de chargement.', 'Inspect the last loading slip.'],
    trace: ['Une caisse revient dans deux registres. Les manutentionnaires n’ont reçu qu’un seul ordre.',
      'One crate appears in two ledgers. The handlers received a single order.'],
    title: ['La part du risque', 'The risk premium'],
    minutes: ['Les cadres ont misé les indemnités du quai sur le sort de la cargaison. La prime devait revenir au service qui avait autorisé son départ.',
      'The executives staked dockside compensation on the fate of the cargo. The premium was due to the office that cleared it for departure.']
  }
];

function readHearing(slot, profile) {
  const hearing = hearings[slot];
  const routes = hearing.routes.map(id => getXenoTrialsCharacterRouteViewV252(id, profile?.modesV119));
  const count = routes.reduce((total, route) => total + route.clearedCount, 0);
  const missing = routes.filter(route => !route.completed);
  // Follow the most advanced open case first, even when the second proxy
  // was discovered before the first. Never grant a permanent right here.
  const next = missing.sort((a, b) => b.clearedCount - a.clearedCount)[0];
  const ready = !next && routes.every(route => profile?.unlocked?.includes(route.fighterId));
  return { routes, count, next, ready, hearing };
}

export function getXenoTrialsCouncilV252(profile, language = 'fr') {
  const en = language === 'en', lang = en ? 1 : 0;
  const cases = hearings.map((_, index) => {
    const { routes, count, next, ready, hearing } = readHearing(index, profile);
    const base = { slot: String(index + 1), count, ready, canFollow: Boolean(next) };
    if (next) return { ...base, status: count ? 'trace' : 'sealed',
      title: count ? (en ? 'Trace recovered' : 'Trace retrouvée') : (en ? 'Sealed vote' : 'Vote scellé'),
      text: (count ? hearing.trace : hearing.hint)[lang] };
    return { ...base, status: 'open', title: hearing.title[lang], text: hearing.minutes[lang],
      pair: routes.map(route => (en ? route.labelEn : route.label).split(' · ')[0]).join(' / ') };
  });
  const opened = cases.filter(entry => entry.status === 'open').length;
  return { cases, opened, final: cases.every(entry => entry.ready), busy: Boolean(profile?.pending || profile?.modesV119?.challengeRun) };
}

// Slot values come from click targets, never from save data or a caller's config.
export function getXenoTrialsCouncilLeadV252(profile, slot) {
  if (profile?.pending || profile?.modesV119?.challengeRun || typeof slot !== 'string' || !/^[1-4]$/.test(slot)) return null;
  return readHearing(Number(slot) - 1, profile).next?.id ?? null;
}

export function getXenoTrialsCouncilMatchV252(profile, slot) {
  if (profile?.pending || profile?.modesV119?.challengeRun || typeof slot !== 'string' || !/^[1-5]$/.test(slot)) return null;
  const teams = slot === '5';
  const records = teams ? hearings.map((_, index) => readHearing(index, profile)) : [readHearing(Number(slot) - 1, profile)];
  if (!records.every(caseFile => caseFile.ready)) return null;
  const catalog = getXenoTrialsExhibitionCatalogV232(profile);
  const member = route => catalog.find(entry => entry.id === route.fighterId)?.value;
  const players = teams ? records.map(({ routes }, i) => member(routes[i % 2])) : records[0].routes.map(member);
  return buildExhibitionConfigV239({
    mode: teams ? 'tag' : 'duel', controls: 'cpu', assists: teams,
    player0: players[0], opponent0: players[1], player1: players[2], opponent1: players[3],
    stageId: teams ? 'xt190-executive-gallery' : records[0].hearing.stage,
    difficulty: teams ? 'hard' : 'normal', seed: 402520 + Number(slot),
    roundsToWin: teams ? 2 : 1, roundSeconds: teams ? 99 : 60
  }, profile);
}

export function renderXenoTrialsCouncilV252(profile, language = 'fr') {
  const en = language === 'en';
  const { cases, opened, final, busy } = getXenoTrialsCouncilV252(profile, language);
  const launch = (slot, label) => `<button type="button" class="button primary" data-xt-council-play="${slot}"${busy ? ' disabled' : ''}>${label}</button>`;
  const cards = cases.map(entry => {
    return `<article data-state="${entry.status}"><span>Vote 0${entry.slot} · ${entry.count} / 8</span>
      <h4>${entry.title}</h4><p>${entry.text}</p>${entry.pair ? `<strong>${entry.pair}</strong>` : ''}
      ${entry.canFollow ? `<button type="button" class="button" data-xt-council-follow="${entry.slot}"${busy ? ' disabled' : ''}>${en ? 'Follow lead' : 'Suivre la piste'} 0${entry.slot} →</button>`
        : entry.ready ? launch(entry.slot, (en ? 'Replay vote 0' : 'Rejouer le vote 0') + entry.slot)
        : `<p>${en ? 'Two permanent authorizations required.' : 'Deux autorisations permanentes requises.'}</p>`}</article>`;
  }).join('');
  return `<summary><span>ARBITER &nbsp; / &nbsp; ${en ? 'Closed session' : 'Huis clos'}</span>
      <span>${opened} / 4 &nbsp; ${en ? 'VOTES RECOVERED' : 'VOTES RETROUVÉS'}</span></summary>
    <div class="xt-council-hero"><div><span>AB-40 &nbsp; / &nbsp; ATLAS</span>
      <h3>${en ? 'The eighth seat' : 'Le huitième siège'}</h3>
      <p>${en ? 'The tablet holds four disputed votes. Complete both routes behind each vote to read the minutes and replay the deciding duel. No stakes or payouts.'
        : 'La tablette conserve quatre votes contestés. Terminez les deux parcours liés à chaque vote pour lire le procès-verbal et rejouer le duel décisif. Aucune mise ni prime.'}</p></div></div>
    <div class="xt-council-records">${cards}</div>
    ${final ? `<div class="xt-council-final"><p>${en ? 'The chair cast two votes. Reconstruct the final session in a two-on-two relay with assists.' : 'Le président a voté deux fois. Reconstituez la dernière séance en relais à deux contre deux avec soutiens.'}</p>
      ${launch('5', en ? 'Final hearing' : 'Audience finale')}</div>` : ''}`;
}
