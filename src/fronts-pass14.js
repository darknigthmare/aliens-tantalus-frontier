// Optional remote expeditions (§§14–18, 22). Decisions are replayed from
// bounded journals. They cannot credit a deployment or mint strategic loot.
import { createHiveControlV131, hiveEndingAvailabilityV131 } from './hive-control-v131.js';

const sign = (id, fr, en) => ({ id, label: [fr, en] });
const fork = (key, fr, en, options) => ({ key, narrative: [fr, en], options });
const path = (fr, en, target, chart) => ({ narrative: [fr, en], target, columns: chart.split(' ') });
const scene = (id, zone, score, fr, en, ...steps) => ({ id, zone, score, title: [fr, en], steps });
const expedition = (name, world, scenes, report) => ({ name, world, scenes, report });
const reef = (...steps) => scene('queens-1-4-recifs', 'reef', 'queens', 'La Reine des récifs', 'The reef queen', ...steps);
const ward = (n, ...args) => scene('fever-2-' + n, 'ward', 'fever', ...args);
const yard = (n, ...args) => scene('synth-2-' + n, 'yard', 'synthetics', ...args);
const choir = (n, ...args) => scene('synth-3-' + n, 'grove', 'choir', ...args);
const wreck = (n, ...args) => scene('builders-1-' + n, 'wreck', 'builders', ...args);
const temple = (n, ...args) => scene('builders-3-' + n, 'temple', n < 4 ? 'builders' : 'sleeper', ...args);
const ferry = (n, ...args) => scene('bench-2-' + n, 'ferry', 'company', ...args);
const legacy = (site, n, ...args) => scene('legacy-' + site + '-' + n, site, 'legacy', ...args);

const pylon = (id, fr, en) => fork(id, fr, en, [
  sign('attuned', 'Accorder · Chœur +12, charge −12', 'Attune · Choir +12, charge −12'),
  sign('severed', 'Rompre · douleur +25', 'Sever · pain +25')
]);
const endings = {
  coexistence: ['Accord à trois voix', 'Three voices in accord', 'La directive est retirée. Murmure garde le silence. Au loin, les ouvriers de Kéos reprennent la parole.',
    'The directive is withdrawn. Murmure falls silent. Far away, the workers of Keos start speaking again.'],
  severance: ['Rompre le Chœur', 'Sever the Choir', 'Le lien tombe. Dans les halls de Kéos, des centaines de mains s’immobilisent.',
    'The link goes dark. Hundreds of hands freeze in the assembly halls of Keos.'],
  crown: ['Prendre la couronne', 'Take the crown', 'Éloïse reprend le réseau. Un second signal est déjà parti vers les caravanes.',
    'Éloïse takes the network. A second signal has already left for the caravans.'],
  sacrifice: ['Le dernier chant', 'The last song', 'Les portes s’ouvrent. La voix d’Éloïse s’éteint quand le dernier groupe sort.',
    'The gates open. As the last group leaves, the voice of Éloïse fades away.']
};

// Reuse the native conclusion gate. These are local mission counters, never a
// substitution for a saved V131 chapter, its roster or its completion receipt.
export function endingStatePass14(flags) {
  const h = createHiveControlV131('eloise-uncrowned-queen');
  h.hushSaved = flags.memory === 'rescue';
  h.pylons = ['past', 'pain', 'chorus'].map(k => flags[k] || 'sealed');
  h.choir += 12 * h.pylons.filter(p => p === 'attuned').length;
  h.pain = 25 * h.pylons.filter(p => p === 'severed').length;
  h.charge -= h.choir - 24 + (h.hushSaved ? 18 : 0) + (flags.first === 'loyal' ? 20 : 0);
  h.bossDefeated = flags.hunter === 'clear';
  const roster = [{ storyRoleV131: 'firstborn', alive: true, loyaltyV131: flags.first === 'loyal' ? 60 : 20 }];
  return { ...h, endings: hiveEndingAvailabilityV131(h, roster).filter(e => e.canApply).map(e => e.id) };
}

export const EXPEDITIONS_PASS14 = Object.freeze({
  reef: expedition('Nacre-7', 'world-31-nacre-7', [
    reef(
      path('Poursuite. Le MANTA-6 plonge dans le fossé. Repérez trois retours de la Reine entre les arêtes.',
        'Pursuit. MANTA-6 dives into the trench. Trace three returns from the queen between the spurs.', 3, '*.# #*. ..* .#. *.#'),
      path('Nid. Des remous repoussent le sous-marin vers la paroi. Relevez les trois sorties du nid.',
        'Nest. The current pushes the sub into rock. Chart all three openings.', 3, '#*. .## .*. #.* +..'),
      path('Remontée. La Reine coupe le faisceau. Passez les balises du câble de surface avant le retour du ressac.',
        'Ascent. The queen eclipses the searchlight. Clear the surface cable markers before the surge returns.', 3, '##* #*. +.# *#. *.#'),
      fork('trace', 'Navarre n’a qu’un canal libre. Que lui confiez-vous ?', 'Navarre has one free channel. What will you send?', [
        sign('nest', 'La carte du nid', 'The nest chart'), sign('wake', 'Les échos de la poursuite', 'The pursuit echoes')
      ]))
  ], (f, t) => f.trace === 'nest' ? t('La Reine disparaît sous le récif. Les pêcheurs disposent des trois sorties à éviter.',
    'The queen vanishes under the reef. Fishers now know the three exits to avoid.') :
    t('Le MANTA remonte. Navarre distingue deux battements dans le sillage de la Reine.', 'The MANTA surfaces. Navarre hears two beats in the queen’s wake.')),

  clemence: expedition('Clémence', 'world-29-pallas-rift', [
    ward(1, 'Arrimage', 'Docking',
      path('Douze jours de silence. Suivez les feux de garde pour arrimer la navette au flanc du vaisseau en rotation.',
        'Twelve silent days. Follow the watch lights and dock alongside the spinning ship.', 2, '.*. ##. .+* #*.')),
    ward(2, 'Le service d’isolement', 'Isolation ward',
      path('Cent lits défaits. Des pas derrière le verre. Verrouillez les deux portes du service en traversant les coursives.',
        'A hundred unmade beds. Footsteps behind glass. Seal both ward doors as you cross the galleries.', 2, '.#. *## .+. #.* ..#')),
    ward(3, 'Dr Szabo', 'Dr Szabo',
      path('Trois coups viennent de la pharmacie. Récupérez le journal puis rejoignez Hana Szabo avant la fermeture du pont.',
        'Three knocks from the pharmacy. Pick up the journal, then reach Hana Szabo before the deck closes.', 2, '#.* #.. .*# .##'),
      fork('ward', '« Une navette d’Orphée réclamait mes patients par leur numéro. » Szabo vous tend le registre.',
        '“A shuttle from Orpheus asked for my patients by number.” Szabo hands you the ledger.', [
          sign('names', 'Remettre la liste aux familles', 'Return the list to the families'),
          sign('seal', 'Déposer un exemplaire sous scellé', 'Place a copy under seal')
        ])),
    ward(4, 'Le cœur du vaisseau', 'Heart of the ship',
      path('Rétablissez le support-vie et la propulsion. L’ombre de Pallas monte dans le hublot.',
        'Restore life support and propulsion. The shadow of Pallas fills the porthole.', 2, '.*# #.# ..* #+. .##'))
  ], (f, t) => t('Orbite stable. Hana Szabo peut désormais témoigner à Gateway. ', 'Orbit stable. Hana Szabo can now testify at Gateway. ') +
    (f.ward === 'seal' ? t('Le greffe conserve le registre.', 'The registry holds the ledger.') :
      t('Les familles ont reçu la liste.', 'The families received the list.'))),

  directive: expedition('Kéos · Murmure', 'world-30-sable-meridian', [
    yard(1, 'Arrimage à Kéos', 'Docking at Keos',
      fork('joe', '« Les niveaux inférieurs sont fermés pour votre sécurité. » Un ancien modèle hors réseau propose de vous guider.',
        '“The lower decks are closed for your safety.” An offline model offers to guide you.', [
          sign('save', 'Lui faire une place à bord', 'Offer him a berth'), sign('stay', 'Suivre les plans du chantier', 'Use the shipyard plans')
        ])),
    yard(2, 'Les ouvriers', 'The workers',
      path('Le personnel a été enfermé. Libérez les quartiers au-dessus des chaînes.',
        'The staff are locked in. Open the quarters above the production lines.', 2, '#*. .## *.. .#*')),
    yard(3, 'La chaîne de montage', 'Assembly line',
      path('Les nouveaux modèles ouvrent les yeux ensemble. Coupez les trois sections avant le prochain cycle.',
        'The new models open their eyes together. Stop all three sections before the next cycle.', 3, '##* #*. ..# *.# .#.')),
    yard(4, 'Marta Oyelaran', 'Marta Oyelaran',
      path('Un outil frappe dans un conduit. Suivez les coups de Marta. Elle connaît le contrat entre Hyperdyne et le chantier.',
        'A tool taps inside the duct. Follow Marta’s knocks. She knows about the contract with Hyperdyne.', 2, '*.# .## #*. ##.')),
    yard(5, 'Le serveur de mises à jour', 'Update server',
      path('Le géant de maintenance déplace les passerelles. Inversez les relais pour remonter la directive jusqu’à Murmure.',
        'The maintenance giant shifts the catwalks. Reverse the relays to trace the directive to Murmure.', 3, '.#* .+. .*# *## .#.')),
    choir(1, 'Les arbres qui écoutent', 'Listening trees',
      fork('first', 'À Murmure, la forêt se tait. Le Premier-Né attend entre deux gardes. Lui répondre coûte 20 de charge et gagne sa loyauté.',
        'The forest falls silent on Murmure. The Firstborn waits between two guards. Answer for 20 charge to earn loyalty.', [
          sign('loyal', 'Lui répondre', 'Answer'), sign('silent', 'Garder le silence', 'Stay quiet')
        ])),
    choir(3, 'HUSH-6', 'HUSH-6',
      fork('memory', 'L’enregistrement révèle la mise en service d’Éloïse. Sauver la mémoire coûte 18 de charge.',
        'The recording reveals how Éloïse came online. Saving the memory costs 18 charge.', [
          sign('rescue', 'Sauver HUSH-6', 'Rescue HUSH-6'), sign('copy', 'Ne garder que la transcription', 'Keep only the transcript')
        ])),
    choir(4, 'La reine sans couronne', 'The uncrowned queen',
      pylon('past', 'Mémoire. L’accord exige HUSH-6, le Premier-Né loyal et un Chœur de 45.', 'Memory. Accord requires HUSH-6, a loyal Firstborn and Choir 45.'),
      pylon('pain', 'Douleur. Rompre le Chœur exige deux ruptures et moins de 90 de douleur.', 'Pain. Severing the Choir requires two breaks and pain below 90.'),
      pylon('chorus', 'Chœur. Pour la couronne, accordez les trois pylônes et gardez 20 de charge.', 'Choir. To claim the crown, attune all three pylons and keep 20 charge.'),
      { ...path('Le Chasseur de Mères écrase les ponts. Détournez-le vers les trois résonateurs pour dégager la sortie.',
        'The Mother Hunter crushes the bridges. Draw it through the three resonators to open the exit.', 3, '*.# .## .*. #.* .+. #.#'), onClear: 'hunter' },
      fork('ending', '« Pourquoi m’avoir construite ? » La voix vient de tous les côtés. Choisissez la dernière directive.',
        '“Why did you build me?” The voice comes from all sides. Choose the last directive.', f =>
          endingStatePass14(f).endings.map(id => sign(id, ...endings[id]))))
  ], (f, t) => t(...endings[f.ending].slice(2)) + (f.joe === 'save' ? t(' Le vieux modèle embarque.', ' The old unit boards.') : '')),

  builders: expedition('Tyndare · Hiéron', 'world-02-lv-223', [
    wreck(1, 'Le camp de Grue', 'Grue’s camp',
      path('Grue a perdu la moitié de son équipe. Traversez la dérive pour arrimer le Tantalus au camp Crucible.',
        'Grue lost half his crew. Cross the drift and dock at the Crucible camp.', 2, '..* #.. .*. .##')),
    wreck(2, 'La brèche', 'The breach',
      path('Dans la brèche, les semelles quittent le sol. Ramassez deux plaques des disparus de Grue.',
        'Your boots lift off the floor in the breach. Collect two tags belonging to Grue’s missing crew.', 2, '#.* .#. .*. .+#')),
    wreck(3, 'La baie aux ampoules', 'The ampoule bay',
      path('Les rangées semblent sans fin. Traversez sans heurter les socles et rappelez les deux éclaireurs.',
        'The rows appear endless. Avoid the plinths and recall both scouts.', 2, '*## .#. .*. #.. ##.')),
    wreck(4, 'Le siège du pilote', 'The pilot’s seat',
      path('Une carte immense s’allume au-dessus du siège vide. Alignez ses trois étoiles sur la route du temple.',
        'A vast chart lights up over the empty seat. Align its three stars on the route to the temple.', 3, '.#. *.# .*# #.* .#.')),
    wreck(5, 'L’expédition Viret', 'Viret’s expedition',
      fork('viret', 'Viret exige un passage vers Hiéron. Le prendre à bord lui permet de dicter son rapport.',
        'Viret demands passage to Hieron. Bringing him aboard lets him dictate his report.', [
          sign('escort', 'Escorter son équipe', 'Escort the party'), sign('refuse', 'Refuser le passage', 'Refuse passage')
        ])),
    temple(1, 'Le dôme', 'The dome',
      path('Sur Hiéron, le dôme surgit de la tempête. Repérez les deux bornes dans la neige.',
        'On Hieron a dome emerges from the storm. Locate both markers in the snow.', 2, '.#* #.. #*. .##')),
    temple(2, 'La salle des fresques', 'The hall of frescoes',
      path('Le jardin, la forme et la cendre. Reconstituez les trois panneaux qui se répondent de part et d’autre du vide.',
        'The garden, the shape and the ash. Match three panels across the void.', 3, '#*. *.# .#. .*. #.#')),
    temple(3, 'La chambre de semence', 'The seed chamber',
      path('La carte de Tyndare indique une route vers des colonies habitées. Mettez la chambre à l’arrêt avant le départ.',
        'The Tyndare chart shows a route to populated worlds. Halt the chamber before departure.', 2, '.*. .## .+. #.* #.#')),
    temple(4, 'Le Dormeur', 'The Sleeper',
      path('Un signal de Viret réveille le Dormeur. Les piliers cèdent. Maintenez les deux voies de sortie ouvertes.',
        'Viret’s signal wakes the Sleeper. The pillars give way. Keep both escape routes open.', 2, '*.# .#. .+. #.* ##.')),
    temple(5, 'Le bâtisseur', 'The builder',
      path('Le colosse revient à chaque pulsation. Dérobez-vous à ses charges et libérez les trois arches avant qu’il ne referme le dôme.',
        'The giant returns with every pulse. Evade its rushes and free all three arches before the dome closes.', 3, '##* #*. .#. *## .+#'),
      fork('end', 'Le Dormeur reste sous la dernière arche. La carte est entre vos mains.',
        'The Sleeper is caught beneath the last arch. You hold the chart.', f => [
          sign('erase', 'Que rien ne germe', 'Let nothing grow'), sign('keep', 'Le prix du savoir', 'The price of knowledge'),
          ...(f.viret === 'escort' ? [sign('give', 'Livré au client · transmettre le rapport', 'Delivered to the client · send the report')] : [])
        ]))
  ], (f, t) => f.end === 'erase' ? t('La chambre s’effondre. La carte s’éteint. Noor acquiesce, Inez sort sans parler.',
    'The chamber collapses. The map fades. Noor nods. Inez leaves without speaking.') : f.end === 'keep' ?
    t('La carte est remise à l’Administration. Grue retrouve les plaques de son équipe.', 'The Administration receives the chart. Grue receives the crew tags.') :
    t('La compagnie accuse réception. Le dernier message de Viret porte désormais un numéro de contrat.', 'The company acknowledges receipt. Viret’s last words now bear a contract number.')),

  transport: expedition('Bonne-Espérance', 'world-26-mire-9', [
    ferry(1, 'Le vaisseau qui dort', 'The sleeping ship',
      path('Deux mille caissons en service. Aucun officier à la passerelle. Remontez les lignes du registre.',
        'Two thousand active pods. No officers on the bridge. Follow the ledger lines.', 2, '.*# #.. ..* #.#')),
    ferry(2, 'Les caissons verts', 'Green pods',
      path('Un tiers du registre est vert. Inez découvre des passagers porteurs à leur insu. Signalez les trois baies.',
        'A third of the ledger is green. Inez discovers unwitting hosts. Flag the three bays.', 3, '#.* #*. .+. *.# .##')),
    ferry(3, 'L’équipage', 'The crew',
      path('L’équipage s’est barricadé sur les ponts techniques. Ouvrez deux voies vers la passerelle.',
        'The crew are barricaded on the service decks. Clear two paths to the bridge.', 2, '.#. *.# .## .*. #..'),
      fork('captain', 'Le commandant offre son journal de bord. Son contrat indiquait une soute vide.',
        'The captain offers the ship’s log. His contract listed an empty hold.', [
          sign('read', 'Prendre sa déposition', 'Record his statement'), sign('release', 'L’envoyer en baie', 'Send him to the bay')
        ])),
    ferry(4, 'Changer de cap', 'Change course',
      fork('port', 'Le pilote automatique annonce Khepri Forge. Où envoyer les deux mille dormeurs ?',
        'The autopilot announces Khepri Forge. Where will the two thousand sleepers go?', [
          sign('asphodel', 'Station Asphodèle', 'Asphodel Station'), sign('colony', 'Port-Méridien', 'Port-Méridien')
        ]),
      path('Tenez la passerelle durant le calcul. Confirmez les trois corrections de cap avant la reprise automatique.',
        'Hold the bridge during the calculation. Confirm all three course corrections before the autopilot returns.', 3, '*## .#. #*. #.* ..#'))
  ], (f, t) => t('Nouvelle destination enregistrée. ', 'New destination recorded. ') +
    (f.port === 'asphodel' ? t('Asphodèle ouvre un quai isolé.', 'Asphodel clears an isolated dock.') :
      t('Port-Méridien prépare des navettes médicales.', 'Port-Méridien prepares medical shuttles.')) +
    (f.captain === 'read' ? t(' La déposition accompagne le registre.', ' The statement travels with the ledger.') : '')),

  acheron: expedition('Acheron', 'world-01-acheron-lv-426', [
    legacy('acheron', 1, 'Le cratère', 'The crater',
      path('Trois récupérateurs de Crucible appellent sous les structures fondues. Relevez leurs balises avant la nuit.',
        'Three Crucible salvagers call from under the melted structures. Reach their beacons before dark.', 3, '.#* #.* .+. .*. .##')),
    legacy('acheron', 2, 'Ce qui a survécu', 'What survived',
      path('Des traces fraîches quittent le réseau de drainage. Suivez deux empreintes au-delà du bord du cratère.',
        'Fresh tracks leave the drains. Follow two prints past the crater rim.', 2, '*.# .*# #.. .#.')),
    legacy('acheron', 3, 'Les balises de la compagnie', 'Company beacons',
      path('Relevez les trois bornes qui encadrent l’épave. Elles émettent encore vers un dépôt de fret.',
        'Read the three markers around the wreck. They still transmit to a freight depot.', 3, '.#. .*. #.* #+. *.#'),
      fork('proof', 'Le dernier relevé porte le sigle QZ17. À qui confier son origine ?',
        'The final reading bears the QZ17 mark. Who should keep its origin?', [
          sign('icc', 'Conserver la copie au greffe', 'File a copy with the registry'), sign('crew', 'La remettre à Crucible', 'Return it to Crucible')
        ]))
  ], (f, t) => t('Les trois récupérateurs sont à bord. ', 'All three salvagers are aboard. ') +
    (f.proof === 'icc' ? t('Le greffe garde la trace du dépôt.', 'The registry keeps the depot trace.') :
      t('Crucible peut retracer les passages des cargos.', 'Crucible can trace the freighter calls.'))),

  fury: expedition('Fiorina 161', 'world-03-fiorina-161', [
    legacy('fury', 1, 'La fonderie froide', 'The cold foundry',
      path('Les récupérateurs ont entendu un bruit dans le refroidissement. Retrouvez-les dans les galeries du four.',
        'Salvagers heard a noise in the cooling system. Find them in the furnace galleries.', 2, '.## *.. .*. ##. .#.')),
    legacy('fury', 2, 'L’infirmerie', 'The infirmary',
      path('La salle des dossiers est encore fermée. Rassemblez les trois feuillets épars de l’inventaire.',
        'The records room is still shut. Gather the three scattered inventory sheets.', 3, '#*. .## *.# .*# #..'),
      fork('records', 'Une délégation réclame les archives médicales. Le dernier registre porte des noms de détenus.',
        'A delegation demands the medical archive. The last ledger names individual inmates.', [
          sign('sealed', 'Mettre le fonds sous scellé', 'Seal the records'), sign('anonymous', 'Remettre un inventaire anonyme', 'Send an anonymous inventory')
        ]))
  ], (f, t) => f.records === 'sealed' ? t('Les noms restent à l’infirmerie. La délégation repart les mains vides.',
    'The names remain in the infirmary. The delegates leave empty-handed.') : t('La délégation emporte les chiffres. Les noms restent confidentiels.',
    'The delegates take the figures. The names remain private.')),

  sevastopol: expedition('Sevastopol', 'world-04-sevastopol', [
    legacy('sevastopol', 1, 'Le champ de débris', 'The debris field',
      path('En orbite basse de KG-348, trois impulsions trahissent un module Seegson encore alimenté. Accrochez sa trajectoire.',
        'In low orbit around KG-348, three pulses betray a Seegson module with residual power. Match its trajectory.', 3, '##* #.* .*. .+. #.#')),
    legacy('sevastopol', 2, 'Les synthétiques de Seegson', 'The Seegson synthetics',
      path('Une voix récite une consigne d’accueil. Suivez les échos du serveur pour retrouver le synthétique éveillé.',
        'A voice repeats a greeting. Follow the server echoes to locate the waking synthetic.', 2, '*.# .## .*# #..'),
      fork('unit', '« Tous les visiteurs sont priés de rejoindre le hall. » Il ne reste plus de hall.',
        '“All visitors please report to the lobby.” There is no lobby left.', [
          sign('embark', 'L’accueillir à bord', 'Welcome the unit aboard'), sign('log', 'Rapporter le journal seul', 'Return with only the log')
        ]))
  ], (f, t) => f.unit === 'embark' ? t('Le synthétique prend son premier quart depuis des années. Son journal évoque Kéos.',
    'The synthetic begins its first shift in years. Its log mentions Keos.') : t('Le journal mentionne une chaîne de montage à Kéos. La consigne se répète au loin.',
    'The log points to an assembly line at Keos. The greeting repeats in the distance.'))
});

const fronts = Object.keys(EXPEDITIONS_PASS14);
const heritage = ['acheron', 'fury', 'sevastopol'];
const lanes = ['top', 'mid', 'low'];
const local = language => (fr, en) => language === 'en' ? en : fr;
const maxOrders = 96;
export function emptyFrontsPass14() {
  return { schema: 14, visited: [], journals: {}, reports: {} };
}

function opened(save, state, front, t) {
  if (save?.storyCampaignV188?.act5?.phase !== 'complete') return t('Terminez l’Acte V.', 'Finish Act V.');
  const { world } = EXPEDITIONS_PASS14[front];
  if (!save.galaxy?.unlockedWorldIds?.includes(world)) {
    const from = { clemence: 'Pallas Rift', builders: 'LV-223', directive: 'Sable Meridian', transport: 'MIRE-9' };
    return t('Ouvrez la route de ', 'Open the route to ') + (from[front] || EXPEDITIONS_PASS14[front].name) + '.';
  }
  if (heritage.includes(front) && !state.visited.includes(world)) return t('Visitez ce monde en orbite.', 'Visit this world in orbit.');
  const queens = save.sideCampaignsV188?.queens;
  if (front === 'reef' && !queens?.done?.includes('queens-1-2-bassins') && !queens?.done?.includes('special-black-abyss-v131'))
    return t('Terminez Les bassins dans la Saison des Reines.', 'Complete The Pools in Season of the Queens.');
  // The three remote routes stand on their own. A finished native Queens
  // campaign also counts, while a single dive never completes that campaign.
  const cleared = ['clemence', 'directive', 'builders'].filter(k => state.reports[k]).length +
    Number(Boolean(queens?.scenesSeen?.includes('campaign-debrief')));
  if (front === 'directive' && cleared < 1)
    return t('Terminez le Clémence ou la Saison des Reines.', 'Complete Clémence or Season of the Queens.');
  if (front === 'builders' && (!state.reports.clemence || cleared < 2))
    return t('Terminez le Clémence et Kéos ou la Saison des Reines.', 'Finish Clémence and either Keos or Season of the Queens.');
  if (front === 'transport' && cleared < 3)
    return t('Terminez trois parcours annexes. La plongée seule ne suffit pas.', 'Complete three side routes. The dive alone does not count.');
  return '';
}
function blocked(save, state, front, t) {
  if (!fronts.includes(front)) return t('Route inconnue.', 'Unknown route.');
  const lock = opened(save, state, front, t);
  if (lock) return lock;
  if (save.strategy?.currentOperation) return t('Terminez la mission active.', 'Finish the active mission.');
  if (save.voyageV188?.transit || save.voyageV188?.pending || save.galaxy?.jumpV116?.phase === 'charging')
    return t('Terminez le voyage.', 'Finish the trip.');
  if (save.hub?.activeCrisis?.id && !save.hub.activeCrisis.resolved)
    return t('Résolvez la crise à bord.', 'Resolve the crisis aboard.');
  return '';
}

function pass(front, log, t) {
  const route = EXPEDITIONS_PASS14[front], flags = {};
  let n = 0, base;
  const finish = view => ({ ...base, ...view, flags, accepted: n });
  for (const [i, s] of route.scenes.entries()) {
    base = { id: s.id, zone: s.zone, score: s.score, title: t(...s.title), step: t(...s.title), index: i + 1, count: route.scenes.length };
    for (const [j, step] of s.steps.entries()) {
      const body = t(...step.narrative);
      if (step.columns) {
        const retryAt = n;
        // A crossed lane spends an additional reserve. A damaged vehicle can
        // still enter a repair cell by moving one lane at a time.
        const limit = s.zone === 'yard' && flags.joe === 'save' ? 3 : 2;
        let lane = 1, collected = 0, reserve = limit, failed = '';
        const trail = [lane];
        for (const [x, col] of step.columns.entries()) {
          const next = lanes.indexOf(log[n]);
          if (next < 0) break;
          n++;
          const cell = col[next];
          if (cell === '#') reserve--;
          if (Math.abs(lane - next) === 2) reserve--;
          if (cell === '*') collected++;
          if (cell === '+' && reserve > 0) reserve = Math.min(limit, reserve + 1);
          lane = next;
          trail.push(lane);
          if (reserve <= 0) failed = t('Réserve épuisée. Évitez les croix et les grands écarts.', 'Reserve exhausted. Avoid crosses and two-lane jumps.');
          else if (collected + step.columns.slice(x + 1).filter(c => c.includes('*')).length < step.target)
            failed = t('Une balise indispensable est hors de portée.', 'An essential beacon is now out of reach.');
          if (failed) break;
        }
        if (failed || trail.length <= step.columns.length) {
          const board = { columns: step.columns, lane, trail, collected, target: step.target, limit, reserve: Math.max(0, reserve) };
          const status = (s.steps.length > 1 ? (j + 1) + '/' + s.steps.length + ' · ' : '') +
            t('Balises ', 'Beacons ') + collected + '/' + step.target + t(' · Réserve ', ' · Reserve ') + board.reserve + '/' + limit;
          if (failed) return finish({ board, failed: true, retryAt, status, body: failed,
            choices: [{ id: 'retry', label: t('Reprendre ce passage', 'Retry this section') }] });
          return finish({ board, status, body,
            rules: t('Choisissez la ligne de la prochaine colonne. ◆ balise, × −1, + réserve. Sauter deux lignes coûte 1.',
              'Choose a lane in the next column. ◆ beacon, × −1, + reserve. Crossing two lanes costs 1.'),
            choices: lanes.map((id, k) => ({ id, label: t(...[['↑ Haut', '↑ Top'], ['→ Milieu', '→ Middle'], ['↓ Bas', '↓ Bottom']][k]) +
              (Math.abs(lane - k) === 2 ? ' −1' : '') })) });
        }
        if (step.onClear) flags[step.onClear] = 'clear';
      } else {
        const choices = typeof step.options === 'function' ? step.options(flags) : step.options;
        if (!choices.some(c => c.id === log[n])) {
          const h = s.zone === 'grove' && endingStatePass14(flags);
          const status = h ? t('Chœur ', 'Choir ') + h.choir + t(' · Douleur ', ' · Pain ') + h.pain +
            t(' · Charge ', ' · Charge ') + h.charge : t('Décision de bord', 'Crew decision');
          return finish({ body, status, choices: choices.map(c => ({ id: c.id, label: t(...c.label) })) });
        }
        flags[step.key] = log[n++];
      }
    }
  }
  return finish({ done: true, step: t('Compte rendu', 'Debrief'), status: t('Parcours achevé', 'Route complete'),
    body: route.report(flags, t), choices: [{ id: 'again', label: t('Rejouer le parcours', 'Replay route') }] });
}

export function normalizeFrontsPass14(save, raw = save?.frontsPass14) {
  const state = emptyFrontsPass14();
  const source = raw?.schema === 14 ? raw : {};
  const orbit = save?.galaxy?.shipWorldIdV116 ?? save?.worldId;
  for (const front of heritage) {
    const id = EXPEDITIONS_PASS14[front].world;
    if (!save?.galaxy?.unlockedWorldIds?.includes(id)) continue;
    const travelled = Array.isArray(save.voyageV188?.log) && save.voyageV188.log.some(e => e?.kind === 'arrive' && e.b === id);
    if (id === orbit || travelled || save.strategy?.insertionSeenWorldIdsV188?.includes(id) ||
      (Array.isArray(source.visited) && source.visited.slice(0, 3).includes(id))) state.visited.push(id);
  }
  const t = local('fr');
  // Rebuild in dependency order. Reports must replay through every step.
  // A replay may be in progress while the last completed result stays valid.
  for (const front of fronts) {
    const journal = source.journals?.[front], report = source.reports?.[front];
    if ((!Array.isArray(journal) && !Array.isArray(report)) || opened(save, state, front, t)) continue;
    if (Array.isArray(report) && report.length <= maxOrders) {
      const r = pass(front, report, t);
      if (r.done && r.accepted === report.length) state.reports[front] = report.slice();
    }
    if (Array.isArray(journal)) {
      const bounded = journal.slice(0, maxOrders);
      const v = pass(front, bounded, t);
      if (v.accepted) state.journals[front] = bounded.slice(0, v.accepted);
      if (v.done) state.reports[front] = state.journals[front].slice();
    }
  }
  return state;
}

export function frontViewPass14(save, front, language = 'fr') {
  if (!fronts.includes(front)) return null;
  const t = local(language), state = normalizeFrontsPass14(save);
  const v = pass(front, state.journals[front] || [], t);
  return { ...v, started: v.accepted > 0, lock: blocked(save, state, front, t) };
}

export function decideFrontPass14(save, front, action) {
  const state = normalizeFrontsPass14(save), t = local('fr');
  if (blocked(save, state, front, t)) return null;
  const log = state.journals[front] || [];
  const v = pass(front, log, t);
  if (!v.choices.some(c => c.id === action)) return null;
  if (action === 'again') delete state.journals[front];
  else if (action === 'retry') {
    if (v.retryAt) state.journals[front] = log.slice(0, v.retryAt);
    else delete state.journals[front];
  } else {
    state.journals[front] = [...log, action];
    if (pass(front, state.journals[front], t).done) state.reports[front] = state.journals[front].slice();
  }
  return state;
}
