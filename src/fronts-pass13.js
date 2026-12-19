// Two optional operations played from Command (§22.9 and §22.16).
// Only a bounded journal of accepted decisions is saved. A result is derived
// by replay, never imported as a reward or credited to the main campaign.
import { frontExhibitsPass15 } from './fronts-pass15.js';
import { storyDossierV188 } from './story-dossier-v188.js';

export const WORLD_PASS13 = Object.freeze({ gateway: 'world-17-gateway-station', reserve: 'world-25-lv-742' });
const fronts = Object.keys(WORLD_PASS13);
const local = language => (fr, en) => language === 'en' ? en : fr;
const choice = (id, label) => ({ id, label });
const WITNESSES = Object.freeze({ wren: 'Tomas Wren', rask: 'Tobiah Rask', szabo: 'Dr Hana Szabo' });

function witnesses(save) {
  const available = [];
  if (save.galaxy?.completedCampaignIds?.includes('colony-a-quai')) available.push('wren');
  if (save.sideCampaignsV188?.queens?.done?.includes('queens-a-rask')) available.push('rask');
  if (save.frontsPass14?.reports?.clemence?.length) available.push('szabo');
  return available;
}

export function frontLockPass13(save, front, lang) {
  const t = local(lang);
  if (!fronts.includes(front) || !save?.galaxy?.unlockedWorldIds?.includes(WORLD_PASS13[front]))
    return t('Ouvrez la route avec la reconnaissance longue portée.', 'Open the route with long-range recon.');
  if (save.strategy?.currentOperation) return t('Terminez la mission active.', 'Finish the active mission.');
  if (save.voyageV188?.pending || save.voyageV188?.transit || save.galaxy.jumpV116?.phase === 'charging')
    return t('Terminez le voyage.', 'Finish the voyage.');
  if (save.hub?.activeCrisis?.id && !save.hub.activeCrisis.resolved)
    return t('Résolvez la crise à bord.', 'Resolve the ship crisis.');
  return '';
}

function hearingQuestions(t) {
  return [
    {
      topic: t('01 · Le chargement', '01 · Loading'),
      objection: t('« Le quai a reçu du matériel de forage. Pourquoi remettre le manifeste en cause ? »',
        '“The quay received drilling equipment. Why question the manifest?”'),
      evidence: ['pda-email', 'seal-or-cradle', 'wren-testimony', 'depot-cradles', 'transport-log', 'fury-inventory'],
      replies: [
        choice('accuse', t('Accuser le contremaître de falsification.', 'Accuse the foreman of forgery.')),
        choice('compare', t('Comparer le bordereau et le chargement constaté.', 'Compare the waybill with the observed cargo.'))
      ],
      answer: 'compare',
      finding: t('Le manifeste ne suffit pas à décrire la cargaison.', 'The manifest alone cannot establish the contents.')
    },
    {
      topic: t('02 · Les transmissions', '02 · Transmissions'),
      objection: t('« La panne du relais explique le silence. Avez-vous une trace d’arbitrage ? »',
        '“A relay fault explains the silence. Do you have a record of intervention?”'),
      evidence: ['priority-1843', 'cassius-orders', 'acheron-beacons'],
      replies: [
        choice('queue', t('Demander la chronologie du fret et de la détresse.', 'Request the freight and distress timeline.')),
        choice('name', t('Désigner le technicien qui portait le badge.', 'Name the technician wearing the badge.'))
      ],
      answer: 'queue',
      finding: t('La priorité accordée au fret justifie un audit des relais.', 'Freight priority warrants a relay audit.')
    },
    {
      topic: t('03 · La chaîne de décision', '03 · Chain of command'),
      objection: t('« Une équipe isolée peut avoir agi sans ordre. Qui a fixé sa priorité ? »',
        '“An isolated crew may have acted alone. Who set its priorities?”'),
      evidence: ['bishop-directive', 'written-order', 'cassius-orders', 'clemence-register'],
      replies: [
        choice('rumour', t('Rapporter une rumeur du quai.', 'Repeat a rumour from the quay.')),
        choice('instruction', t('Faire verser les instructions reçues au procès-verbal.', 'Enter the instructions into the record.'))
      ],
      answer: 'instruction',
      finding: t('La consigne dépasse le cadre d’une initiative locale.', 'The instruction goes beyond a local initiative.')
    }
  ];
}

function gateway(save, log, inventory, lang) {
  const t = local(lang), names = witnesses(save), witness = WITNESSES[log[0]];
  const dock = (step, body, choices, status = '') => ({
    id: 'active-gateway-2', score: 'inquiry', title: t('Les quais civils', 'Civilian docks'), step,
    body, choices, status, progress: Math.min(3, log.length), total: 3, route: log[1] || null, witness: witness || null
  });
  if (!log.length) return dock(t('Terminal des arrivées', 'Arrivals terminal'),
    names.length ? t('La commission siège dans trois minutes. La sûreté privée a réservé les ascenseurs. Qui accompagnez-vous ?',
      'The hearing starts in three minutes. Private security has reserved the lifts. Who will you escort?')
      : t('Aucun témoin disponible. Retrouvez les carnets de Wren au port, sauvez Rask dans le canyon ou secourez Szabo sur le Clémence. Le greffe accepte aussi un dossier écrit.',
        'No witness available. Recover Wren’s notebooks at the port, help Rask in the canyon or rescue Szabo aboard Clémence. Written evidence is also accepted.'),
    [...names.map(id => choice(id, WITNESSES[id])), choice('written', t('Déposer le dossier sans témoin', 'File without a witness'))]);

  // A detour buys privacy but costs two of the three minutes. With the
  // public lift, the witness still needs a separate room with a clerk.
  if (witness && log.length === 1) return dock(t('Passerelle B', 'Concourse B'),
    witness + t(' reconnaît un agent de la compagnie. Il photographie les passagers qui prennent la navette publique.',
      ' recognises a company agent. He is photographing passengers boarding the public shuttle.'),
    [choice('lift', t('Ascenseur public · 1 min, identité exposée', 'Public lift · 1 min, identity exposed')),
      choice('freight', t('Coursive de service · 2 min, à couvert', 'Service passage · 2 min, private'))],
    t('Délai · 3 min', 'Time left · 3 min'));
  const exposed = log[1] === 'lift';
  if (witness && log.length === 2) return dock(t('Galerie du greffe', 'Registry gallery'),
    exposed ? t('Un agent attend votre témoin à la porte publique. Une greffière vous propose un entretien séparé.',
      'An agent is waiting at the public entrance. A clerk offers a private interview.')
      : t('Le couloir est libre. Le greffe annonce le dernier appel.', 'The corridor is empty. The clerk calls the last names.'),
    [choice('main', t('Entrée publique · 1 min', 'Public entrance · 1 min')),
      choice('private', t('Entretien séparé · 2 min', 'Private interview · 2 min'))],
    witness + ' · ' + (exposed ? 2 : 1) + ' min');
  const delivered = Boolean(witness && (exposed ? log[2] === 'private' : log[2] === 'main'));
  const statement = delivered ? witness + t(' témoigne sous serment.', ' testifies under oath.')
    : !witness ? t('Procédure écrite.', 'Written procedure.')
      : exposed ? t('Le témoin se rétracte devant l’agent.', 'The witness withdraws on seeing the agent.')
        : t('Audience déjà ouverte. Le témoin reste au greffe.', 'The hearing has begun. The witness waits at the registry.');
  const start = witness ? 3 : 1;
  const rounds = log.slice(start);
  const questions = hearingQuestions(t);
  const exhibits = exhibitsAtGateway(save, lang).filter(p => inventory.includes(p.id));
  const findings = [];
  for (let i = 0; i < Math.floor(rounds.length / 2); i++) {
    const q = questions[i], item = rounds[i * 2], reply = rounds[i * 2 + 1];
    const relevant = q.evidence.includes(item);
    const upheld = relevant && q.answer === reply;
    const reason = upheld ? q.finding
      : item === 'reserve' ? t('Question laissée en réserve.', 'Question reserved.')
        : !relevant ? t('La pièce ne répond pas à cette objection.', 'The exhibit does not address the objection.')
          : t('Votre réponse excède les faits établis.', 'Your answer goes beyond the evidence.');
    findings.push({ upheld, reason, item });
  }
  const admitted = findings.filter(row => row.upheld).length;
  const header = { id: 'active-gateway-1', score: 'hearing', title: t('L’audience de l’ICC', 'ICC hearing'),
    progress: findings.length, total: 3, findings, admitted, delivered, witness: witness || null,
    status: statement + ' · ' + (inventory.length === 0 ? t('Aucune pièce au dépôt', 'No exhibits filed')
      : inventory.length === 1 ? t('1 pièce au dépôt', '1 exhibit filed')
        : inventory.length + t(' pièces au dépôt', ' exhibits filed')) };
  if (findings.length === 3) {
    const verdict = admitted === 3 && inventory.length >= 6 ? 'inquiry'
      : admitted >= 2 || (admitted === 1 && delivered) ? 'audit' : 'deferred';
    const body = {
      inquiry: t('Six pièces ou plus se recoupent. La commission ouvre une enquête sur la chaîne de décision et demande l’identité du signataire.',
        'Six or more exhibits corroborate each other. The commission opens an inquiry into the chain of command and requests the identity of the signatory.'),
      audit: t('Le greffe ordonne la conservation des registres du fret. Les responsabilités individuelles restent à établir.',
        'The registry orders preservation of freight records. Individual responsibility remains undetermined.'),
      deferred: t('Le dossier est ajourné. Rapportez des pièces ou faites venir un témoin avant de saisir à nouveau l’ICC.',
        'The case is adjourned. Bring more exhibits or a witness before filing again.')
    }[verdict];
    return { ...header, done: true, verdict, step: t('Décision', 'Decision'), body,
      choices: [choice('again', t('Reprendre depuis les quais', 'Start again at the docks'))] };
  }
  const q = questions[findings.length], chosen = rounds.length % 2 ? rounds.at(-1) : null;
  const piece = exhibits.find(p => p.id === chosen);
  const choices = chosen ? q.replies : [
    ...exhibits.filter(p => !rounds.includes(p.id)).map(p => choice(p.id, p.label)),
    choice('reserve', t('Laisser la question en réserve', 'Reserve this question'))];
  return { ...header, step: q.topic, body: q.objection, choices,
    prompt: chosen ? (piece?.label || t('Aucune pièce', 'No exhibit')) + t(' · Votre réponse', ' · Your reply')
      : t('Présentez une pièce. Chaque original ne peut être versé qu’une fois.', 'Submit one exhibit. Each original may be submitted only once.') };
}

function reserve(log, lang) {
  const t = local(lang);
  const station = (n, progress, total, step, body, choices, extra = {}) => ({
    id: 'avp-hunt-' + n, title: [null, t('La réserve', 'The reserve'), t('Les trophées', 'The trophies'),
      t('La saison', 'The season')][n], score: 'reserve', progress, total, step, body, choices, ...extra
  });
  if (!log.length) return station(1, 0, 3, t('Balise 12', 'Beacon 12'),
    t('L’équipe de relevé ne répond plus. Sur une borne, trois traits barrent la piste basse. Un appel intermittent vient du bassin.',
      'The survey team is silent. Three bars on a marker cross the lower trail. An intermittent call comes from the basin.'),
    [choice('markers', t('Comparer les bornes', 'Compare the markers')), choice('call', t('Suivre l’appel', 'Follow the call'))]);
  if (log.length === 1) return station(1, 1, 3, t('Le bassin', 'The basin'),
    log[0] === 'markers'
      ? t('Trois traits veulent dire piste fermée. Les relevés de l’équipe ont continué de l’autre côté. Trois survivants vous appellent depuis une corniche.',
        'Three bars mean a closed trail. The team kept surveying beyond it. Three survivors call from a ledge.')
      : t('Vous trouvez trois des six géomètres. « Les silhouettes tremblaient dans l’air. On a franchi les trois traits, puis tout a basculé. »',
        'You find three of the six surveyors. “The silhouettes shimmered in the air. We crossed the three bars, then everything changed.”'),
    [choice('rope', t('Descendre la nacelle et récupérer les trois survivants', 'Lower the gondola to retrieve all three survivors'))]);
  if (log.length === 2) return station(1, 2, 3, t('Le retour', 'The return'),
    t('La nacelle est pleine. Une piste a trois traits, l’autre une encoche ouverte. Choisissez le retour vers la navette.',
      'The gondola is full. One trail has three bars, the other an open notch. Choose the way back to the shuttle.'),
    [choice('bars', t('||| · Piste basse', '||| · Lower trail')), choice('notch', t('∪ · Ligne de crête', '∪ · Ridge path'))]);
  const crossed = log[2] === 'bars';
  if (log.length === 3) return station(2, 0, 3, t('La galerie des crânes', 'The skull gallery'),
    t('Des crânes d’organismes sont classés par taille. Inez demande un fragment de carapace. Un fil très fin relie chaque pièce à la paroi.',
      'Specimen skulls are sorted by size. Inez asks for a piece of shell. A fine thread connects each exhibit to the wall.'),
    [choice('leave', t('Tout laisser en place', 'Leave everything in place')), choice('sample', t('Prélever le fragment pour Inez', 'Take the fragment for Inez'))],
    { status: crossed ? t('Trois sauvés. Une silhouette vous a suivis jusqu’au sas.', 'Three rescued. A silhouette followed you to the airlock.')
      : t('Trois sauvés. Retour sans rencontre.', 'Three rescued. No encounter on the return trip.') });
  const sample = log[3] === 'sample';
  if (sample && log.length === 4) return station(2, 1, 3, t('La traque', 'The pursuit'),
    t('Le fil se tend. Un reflet traverse la galerie. Le sas se ferme dans trois temps. La passerelle mène à une échelle, le puits à une porte motorisée.',
      'The thread tightens. A shimmer crosses the gallery. The airlock shuts in three beats. The bridge leads to a ladder, the shaft to a powered door.'),
    [choice('bridge', t('Passerelle · 2 temps', 'Bridge · 2 beats')), choice('shaft', t('Puits · 1 temps', 'Shaft · 1 beat'))]);
  if (sample && log.length === 5) {
    const bridge = log[4] === 'bridge';
    return station(2, 2, 3, t('Le dernier appui', 'Last foothold'),
      bridge ? t('L’échelle tient encore. Il reste un temps.', 'The ladder is holding. One beat left.')
        : t('Le puits débouche sur le moteur du sas. Il reste deux temps.', 'The shaft ends at the airlock motor. Two beats left.'),
      [choice('ladder', bridge ? t('Échelle · 1 temps', 'Ladder · 1 beat') : t('Rejoindre l’échelle · 3 temps', 'Reach the ladder · 3 beats')),
        choice('motor', t('Actionner le moteur · 2 temps', 'Run the motor · 2 beats'))]);
  }
  const escaped = !sample || (log[4] === 'bridge' ? log[5] === 'ladder' : log[5] === 'motor');
  if (!escaped) return station(2, 2, 3, t('Sas fermé', 'Airlock closed'),
    t('Le reflet vous rejoint avant la fermeture du sas. Reprenez la fuite depuis la galerie.',
      'The shimmer catches you before the hatch seals. Resume the escape from the gallery.'),
    [choice('retry', t('Reprendre la fuite', 'Retry escape'))], { retryAt: 4 });
  const start = sample ? 6 : 4, turns = log.slice(start);
  // Four groups must cross before the last tide. Once the elder has
  // redirected the flow, the line is clear unless the squad drives him off.
  let groups = 0, pressure = 1, guard = false, withdrew = false;
  for (const [i, action] of turns.entries()) {
    if (i === 1) { guard = true; pressure = 0; }
    if (action === 'send') { groups++; pressure += guard ? 1 : 2; }
    if (action === 'seal') pressure = 0;
    if (action === 'drive-off') { guard = false; withdrew = true; pressure = 1; }
  }
  if (turns.length === 1) { guard = true; pressure = 0; }
  const limit = crossed ? 6 : 7;
  const extra = { sample, crossed, limit, groups, guard, withdrew, pressure, turns: turns.length,
    status: t('Passages', 'Crossings') + ' ' + groups + '/4 · ' + t('Pression', 'Pressure') + ' ' + pressure
      + '/4 · ' + t('Marées', 'Tides') + ' ' + turns.length + '/' + limit };
  if (groups >= 4 && pressure < 4) return station(3, 4, 4, t('Dernier départ', 'Last departure'),
    [t('Les quatre groupes sont à bord. Trois géomètres ont survécu.', 'All four groups are aboard. Three surveyors survived.'),
      sample ? t('Inez reçoit le fragment.', 'Inez receives the fragment.') : t('La galerie est intacte.', 'The gallery is untouched.'),
      withdrew ? t('Le passage est resté ouvert.', 'The passage remained open.') : t('Le couloir se vide. L’ancien a disparu.', 'The corridor empties. The elder is gone.')].join(' '),
    [choice('again', t('Reprendre depuis la balise', 'Start again at the beacon'))], { ...extra, guard: false, done: true });
  if (pressure >= 4 || turns.length >= limit) return station(3, groups, 4, t('Couloir submergé', 'Corridor overrun'),
    t('La navette ne peut plus se poser. Reprenez au camp avant la première marée.', 'The shuttle can no longer land. Resume at camp before the first tide.'),
    [choice('retry', t('Reprendre l’évacuation', 'Retry evacuation'))], { ...extra, retryAt: start });
  const body = turns.length === 1 ? t('Le Garde du Seuil ferme un passage. Le flux dévie vers la faille. L’ancien ne vous adresse pas un mot.',
    'The Threshold Guard seals a passage. The swarm veers into the rift. The elder says nothing to you.')
    : !turns.length ? (sample ? t('Vous échappez à la traque. ', 'You escape the pursuit. ') : t('Aucune poursuite. ', 'No pursuit. '))
      + t('La ruche déborde. Il reste quatre groupes au camp.', 'The hive is spilling over. Four groups remain at camp.')
      : guard ? t('La voie déviée reste libre. Surveillez la pression.', 'The diversion is holding. Watch the pressure.')
        : t('L’ancien s’est retiré. Chaque passage compte double.', 'The elder withdrew. Each crossing now counts double.');
  return station(3, groups, 4, t('Camp de relevé', 'Survey camp'), body,
    [choice('send', t('Évacuer un groupe · +', 'Evacuate a group · +') + (guard ? 1 : 2)),
      choice('seal', t('Fermer le sas · pression à zéro', 'Close the hatch · reset pressure')),
      ...(turns.length === 1 ? [choice('drive-off', t('Chasser l’ancien · fin de la diversion', 'Drive off the elder · end diversion'))] : [])],
    { ...extra, rules: t('Un ordre par marée. Restez sous 4 de pression.', 'One order per tide. Stay below 4 pressure.')
      + (crossed ? '' : t(' Les bornes respectées vous donnent une marée d’avance.', ' Following the markers earned you one extra tide.')) });
}

export function emptyFrontsPass13() {
  return { schema: 13, gateway: [], inventory: [], reserve: [] };
}

const inHearing = log => log.length >= (log[0] === 'written' ? 1 : 3);
function exhibitsAtGateway(save, lang) {
  return [...storyDossierV188(save, lang).pieces.filter(p => p.held), ...frontExhibitsPass15(save, lang)];
}

function held(save) {
  return exhibitsAtGateway(save, 'fr').map(p => p.id);
}

function scene(save, state, front, lang) {
  return front === 'gateway' ? gateway(save, state.gateway, state.inventory, lang) : reserve(state.reserve, lang);
}

// Discard a corrupted suffix. Retry and replay are controls, never stored
// actions. Once the hearing opens, later discoveries require a new filing.
export function normalizeFrontsPass13(save, raw = save?.frontsPass13) {
  const state = emptyFrontsPass13();
  if (raw?.schema !== 13) return state;
  for (const front of fronts) {
    if (!Array.isArray(raw[front]) || !save?.galaxy?.unlockedWorldIds?.includes(WORLD_PASS13[front])) continue;
    for (const id of raw[front].slice(0, 12)) {
      if (typeof id !== 'string' || id === 'again' || id === 'retry') break;
      const view = scene(save, state, front, 'fr');
      if (!view.choices.some(c => c.id === id)) break;
      state[front].push(id);
      if (front === 'gateway' && inHearing(state.gateway) && view.id === 'active-gateway-2') {
        const list = Array.isArray(raw.inventory) ? raw.inventory.slice(0, 12) : [];
        state.inventory = held(save).filter(key => list.includes(key));
      }
    }
  }
  return state;
}

export function frontViewPass13(save, front, lang = 'fr') {
  if (!fronts.includes(front)) return null;
  const state = normalizeFrontsPass13(save);
  return { ...scene(save, state, front, lang), started: state[front].length > 0, lock: frontLockPass13(save, front, lang) };
}

// Return a candidate for SaveSystem.commit. The live timeline remains intact
// if persistence fails, or if a choice belongs to a panel that has closed.
export function decideFrontPass13(save, front, action) {
  if (frontLockPass13(save, front)) return null;
  const state = normalizeFrontsPass13(save);
  const view = scene(save, state, front, 'fr');
  if (!view.choices.some(c => c.id === action)) return null;
  if (action === 'again') {
    state[front] = [];
    if (front === 'gateway') state.inventory = [];
  } else if (action === 'retry') {
    state[front] = state[front].slice(0, view.retryAt);
  } else {
    state[front].push(action);
    if (view.id === 'active-gateway-2' && inHearing(state.gateway)) state.inventory = held(save);
  }
  return state;
}
