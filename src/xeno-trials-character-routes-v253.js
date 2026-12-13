import { XENO_TRIALS_CHARACTER_ROUTES_V252, XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V252,
  getXenoTrialsCharacterRouteViewV252, resolveXenoTrialsCharacterRouteChapterV252 } from './xeno-trials-character-routes-v252.js';

// The arenas are MIRE reconstructions. Each tape can be recovered independently.
// The eight borrowed models preserve their existing identity, edition and stats.
export const XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V253 = XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V252;
const acts = [
  ['I · Le signal', 'I · Signal', 'easy', 120],
  ['II · La coupure', 'II · Dropout', 'normal', 160],
  ['III · La copie', 'III · Copy', 'normal', 200],
  ['IV · La pièce à conviction', 'IV · Evidence', 'hard', 300]
];
const archiveV106 = 'src/enemy-user-imports-v106.js';
const archiveV123 = 'src/enemy-drive-imports-v123.js';
const duel = { timeLimitSeconds: 60 };
const rush = { timeLimitSeconds: 30 };
const lock = { timeLimitSeconds: 75, specialLockSeconds: 20 };
const close = { timeLimitSeconds: 60, noSpecial: true };
const hold = { timeLimitSeconds: 30, goal: 'survive' };
const signal = { ...hold, specialLockSeconds: 20 };
const silent = { ...hold, noSpecial: true };
const fragile = { ...rush, noSpecial: true, initialHp: 1 };

function clip(opponentId, factionId, stageId, rules, [title, titleEn], [briefing, briefingEn], [event, eventEn]) {
  return { opponentId, factionId, stageId, rules: Object.freeze(rules), title, titleEn, briefing, briefingEn, event, eventEn };
}

function tape({ id, fighterId, sourceWork, source, channel, label, prologue, epilogue }, clips) {
  const program = { canonStatus: 'original-tantalus-simulation',
    supervisor: 'MIRE / NÉRÉE / ' + channel[0], supervisorEn: 'MIRE / NEREID / ' + channel[1] };
  const chapters = clips.map((entry, i) => {
    const [act, actEn, difficulty, reward] = acts[i];
    return Object.freeze({ ...program, ...entry, act, actEn, difficulty, reward,
      id: `xt253-${id}-${i + 1}`, routeId: id, branch: XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V253,
      forcedPlayerId: fighterId, dossierId: entry.opponentId, ...(i === clips.length - 1 ? { unlockId: fighterId } : {}) });
  });
  return Object.freeze({ ...program, id, fighterId, sourceWork, sourceUrls: Object.freeze([source]),
    label: label[0], labelEn: label[1], prologue: prologue[0], prologueEn: prologue[1],
    epilogue: epilogue[0], epilogueEn: epilogue[1], chapters: Object.freeze(chapters) });
}

const commando = tape({
  id: 'commando-dd', fighterId: 'import-game-dd-wy-commando', source: archiveV106,
  sourceWork: 'Aliens: Dark Descent · Weyland-Yutani Commando, Altered V106',
  channel: ['Passerelle mobile', 'Boarding Ramp'],
  label: ['Commando WY · La file bleue', 'WY Commando · The Blue Queue'],
  prologue: ['Sur la première image de la boîte noire du Nérée, un agent tend des ciseaux à son collègue. La file bleue attend de monter à bord du remorqueur de sauvetage. MIRE a conservé la vue du casque de service.',
    'In the first frame from the Nereid black box, an officer hands scissors to a colleague. The blue queue waits to board the rescue tug. MIRE has kept the view from the duty helmet.'],
  epilogue: ['Le sac de service contient douze bracelets bleus coupés au même endroit. Une passagère avait écrit son nom à l’intérieur du sien. La tablette en prend l’empreinte pour la comparer à l’appel.',
    'The duty bag holds twelve blue wristbands cut in the same place. One passenger had written her name inside hers. The tablet takes an impression for comparison with the roll call.']
}, [
  clip('runner', 'pursuit', 'xt192-lethe-dead-hills', duel,
    ['La marque au sol', 'Paint on the Ground'],
    ['La file commence derrière cette ligne. Gardez le Runner à distance avec une impulsion pendant que MIRE stabilise la vue.',
      'The queue starts behind this line. Keep the Runner at a distance with a pulse while MIRE stabilises the picture.'],
    ['Deux traces de peinture bleue partent de la même porte.', 'Two trails of blue paint lead away from the same door.']),
  clip('import-game-dd-guardian', 'rival-lab', 'xt192-lethe-berkleys-docks', lock,
    ['Accès réservé', 'Restricted Access'],
    ['Le Guardian filtre les arrivants. Pendant les vingt secondes sans spéciaux, laissez-le avancer avant de reprendre le centre.',
      'The Guardian screens arrivals. Let it advance during the twenty seconds without specials, then take back the centre.'],
    ['Le collègue aux ciseaux détourne une partie de la file.', 'The officer with the scissors redirects part of the queue.']),
  clip('synth-guard', 'containment', 'xt179-colony-security', silent,
    ['La consigne', 'Left Luggage'],
    ['La caméra fixe un sac de service. Sans spéciaux, battez le Guard ou tenez trente secondes par manche pour lire le numéro du casier.',
      'The camera holds on a duty bag. With specials off, beat the Guard or last thirty seconds per round to read the locker number.'],
    ['La clef du casier reste attachée au poste du chef de quart.', 'The locker key is still tethered to the watch supervisor’s desk.']),
  clip('import-game-dd-synthetic', 'containment', 'xt192-otago-flight-deck', rush,
    ['Effets personnels', 'Personal Effects'],
    ['Le Synthetic emporte le sac vers la navette. Vous avez trente secondes par manche pour prendre l’avantage. Interceptez sa course.',
      'The Synthetic takes the bag towards the shuttle. You have thirty seconds per round to take the lead. Intercept its run.'],
    ['Douze boucles de plastique bleu glissent sur le pont.', 'Twelve loops of blue plastic spill onto the deck.'])
]);

const jerri = tape({
  id: 'jerri-first', fighterId: 'import-synth-jerri-1', source: archiveV106,
  sourceWork: 'Jerri · apparence 1, adaptation V106',
  channel: ['Interphone', 'Public Address'],
  label: ['Jerri I · Présent', 'Jerri I · Here'],
  prologue: ['Au dernier appel du Nérée, une voix répond « présent » au milieu d’un silence. Jerri reconnaît dans la boîte noire le bruit d’une bande qu’on a recollée. Faites-lui reprendre le compte depuis le début.',
    'During the last roll call on the Nereid, a voice answers “here” in the middle of a silence. Jerri recognises the sound of a splice in the black box recording. Have him count from the start.'],
  epilogue: ['Douze noms reviennent à l’appel. À chaque nom, quelqu’un répond. Jerri laisse tourner la bande quelques secondes de plus pour que l’enquête entende aussi les familles qui applaudissent au fond du hall.',
    'Twelve names return to the roll call. Each gets an answer. Jerri lets the tape run a few seconds longer so the inquiry can hear the families applauding at the back of the hall.']
}, [
  clip('import-joe-classic', 'containment', 'xt179-mess', close,
    ['Un couvert de plus', 'One More Place'],
    ['Le Working Joe recompte les plateaux du dernier service. Sans spéciaux, attendez la fin de sa frappe et ripostez à courte portée.',
      'A Working Joe counts the trays from the last meal. With specials disabled, wait for its strike to end and counter up close.'],
    ['Le réfectoire a servi douze repas de plus que prévu.', 'The galley served twelve more meals than expected.']),
  clip('import-synth-eloise', 'rival-lab', 'xt193-orbital-concourse', signal,
    ['Les haut-parleurs', 'Loudspeakers'],
    ['Tenez trente secondes par manche face à Eloise ou battez-la. Les spéciaux reviennent pour les dix dernières secondes de l’appel.',
      'Last thirty seconds per round against Eloise or beat her. Specials come back for the final ten seconds of the roll call.'],
    ['L’écho des haut-parleurs contient le début d’un nom.', 'The echo from the loudspeakers carries the start of a name.']),
  clip('synth-trooper', 'rival-lab', 'xt179-synthetic-bay', duel,
    ['Voix de secours', 'Backup Voice'],
    ['Le Trooper occupe le pupitre de doublage. Utilisez la portée de l’impulsion de Jerri pour libérer la seconde piste.',
      'The Trooper holds the dubbing desk. Use the reach of Jerri’s pulse to free the second track.'],
    ['La piste de secours contient encore toutes les réponses.', 'The backup track still contains every reply.']),
  clip('import-synth-jerri-2', 'rival-lab', 'xt193-robotics-theater', lock,
    ['Raccord invisible', 'Hidden Splice'],
    ['MIRE donne à la version coupée une autre apparence de Jerri. Vingt secondes sans spéciaux pour lire les gestes de ce double.',
      'MIRE gives the edited version another likeness of Jerri. Use the first twenty seconds without specials to read the double’s movements.'],
    ['Au raccord, le double saute douze noms sans reprendre son souffle.', 'At the splice the double skips twelve names without drawing breath.'])
]);

const newborn = tape({
  id: 'newborn-resurrection', fighterId: 'drive-v123-creature-resurrection-newborn-v2', source: archiveV123,
  sourceWork: 'Alien Resurrection · Newborn, Altered V123',
  channel: ['Pesée du fret', 'Freight Scales'],
  label: ['Newborn · Le poids du vide', 'Newborn · The Weight of Air'],
  prologue: ['La soute du Nérée aurait accueilli un service médical entier. Les balances du remorqueur disent autre chose. Le pari inscrit dans la boîte noire donne au Newborn le rôle du contrepoids. Faites rejouer la pesée.',
    'The Nereid supposedly took on a whole medical ward. The tug’s scales tell a different story. The wager in the black box casts the Newborn as a counterweight. Replay the weighing.'],
  epilogue: ['La caméra se relève sur douze sièges rabattus, sangles intactes. La direction les a déclarés occupés par des caissons médicaux. La balance, elle, a enregistré le poids exact des housses.',
    'The camera tilts up to twelve folded seats with their straps intact. Management declared them occupied by medical pods. The scales recorded the exact weight of the dust covers.']
}, [
  clip('burster', 'hive', 'xt192-auriga-clone-laboratory', lock,
    ['La tare', 'Tare Weight'],
    ['MIRE étalonne la balance dans un laboratoire simulé. Repoussez le Burster à la main pendant les vingt secondes de verrou.',
      'MIRE calibrates the scales in a simulated lab. Drive the Burster back at close range during the twenty-second lock.'],
    ['La balance revient exactement à zéro.', 'The scale returns to exactly zero.']),
  clip('synth-automated-powerloader', 'rival-lab', 'xt179-vehicle-bay', duel,
    ['Quatre voyages', 'Four Trips'],
    ['Le chargeur automatique traverse la baie au sol. Écartez-vous de sa trajectoire avant d’engager la charge du Newborn.',
      'The automated loader crosses the bay on the ground. Get clear of its path before committing to the Newborn’s charge.'],
    ['Les quatre trajets du chargeur ont laissé les mêmes marques légères.', 'All four trips left the same shallow tracks.']),
  clip('synth-containment', 'containment', 'xt193-triage-pavilion', fragile,
    ['Un cran de trop', 'One Notch Too Far'],
    ['Le curseur de la balance vacille. Un point de vie chacun, sans spéciaux. Évitez le contact avec le bouclier, même sous garde.',
      'The needle trembles. One hit point each and no specials. Avoid contact with the shield, even when guarding.'],
    ['Le curseur s’arrête au poids d’une toile pliée.', 'The needle settles at the weight of a folded sheet.']),
  clip('royal-guard', 'containment', 'tantalus-cargo', hold,
    ['Les housses blanches', 'White Covers'],
    ['Le Royal Guard masque la dernière rangée. Battez-le ou restez en vie trente secondes par manche pour laisser la caméra remonter.',
      'The Royal Guard obscures the back row. Beat it or stay alive for thirty seconds each round to let the camera rise.'],
    ['Un courant d’air soulève les housses de douze sièges vides.', 'A draught lifts the covers from twelve empty seats.'])
]);

const offspring = tape({
  id: 'offspring-romulus', fighterId: 'drive-v123-creature-romulus-offspring', source: archiveV123,
  sourceWork: 'Alien: Romulus · Offspring, Altered V123',
  channel: ['Visa sanitaire', 'Medical Clearance'],
  label: ['Offspring · Le cachet rouge', 'Offspring · The Red Stamp'],
  prologue: ['Le médecin du Nérée conteste le certificat qui a condamné une rangée de sièges. Sur la tablette des cadres, un duel de l’Offspring porte le même numéro de dossier. La boîte noire a enregistré les deux versions.',
    'The doctor on the Nereid disputes the certificate that sealed off a row of seats. On the executives’ tablet an Offspring bout bears the same case number. The black box recorded both versions.'],
  epilogue: ['L’ordre de quarantaine porte le cachet d’un service fermé depuis un an. Le médecin récupère l’original vierge. MIRE transmet les deux feuillets avec leurs heures d’impression.',
    'The quarantine order bears the stamp of an office closed a year ago. The doctor recovers the blank original. MIRE forwards both sheets with their print times.']
}, [
  clip('mire-v210-scorched', 'pursuit', 'xt192-jacksons-star-street', duel,
    ['Le porteur', 'The Courier'],
    ['Le relevé de rue se brouille au passage de Scorched. Laissez-le approcher et utilisez la portée de l’Offspring pour le repousser.',
      'The street recording flickers as Scorched passes. Let it close in and use the Offspring’s reach to drive it back.'],
    ['Une enveloppe est remise au coursier avant la visite médicale.', 'A courier gets an envelope before the medical checks begin.']),
  clip('synth-incinerator', 'rival-lab', 'xt196-renaissance-laboratory', close,
    ['Papier thermique', 'Thermal Paper'],
    ['L’Incinerator s’approche de la copie. Sans spéciaux, réduisez la distance par étapes et répondez après son attaque.',
      'The Incinerator closes in on the copy. With specials off, move in by stages and answer after its attack.'],
    ['Sous le cachet rouge apparaît une ancienne adresse.', 'An old address shows through the red stamp.']),
  clip('import-joe-hazmat', 'containment', 'xt179-quarantine', hold,
    ['Douze places sous scellés', 'Twelve Seats Under Seal'],
    ['Battez le Joe en combinaison ou tenez trente secondes par manche pour lire la liste des places interdites.',
      'Beat the suited Joe or last thirty seconds per round to read the list of seats under quarantine.'],
    ['Le certificat interdit la rangée entière sans citer un seul patient.', 'The certificate closes off the whole row without naming a single patient.']),
  clip('mire-v209-deacon', 'pursuit', 'xt179-medical', close,
    ['Le double du médecin', 'The Doctor’s Copy'],
    ['Le Deacon se tient entre les deux dossiers. Sans spéciaux, laissez sa première frappe passer dans le vide avant d’avancer.',
      'The Deacon stands between the two files. With specials disabled, let its first blow miss before stepping in.'],
    ['Le double du médecin est vierge. La date de fermeture figure sous le cachet.', 'The doctor’s copy is blank. The closure date shows beneath the stamp.'])
]);

const pilot = tape({
  id: 'space-jockey', fighterId: 'import-engineer-spacejokey', source: archiveV106,
  sourceWork: 'Engineer · Space Jockey, adaptation V106',
  channel: ['Chronomètre de bord', 'Ship’s Clock'],
  label: ['Space Jockey · Le tour mort', 'Space Jockey · The Holding Loop'],
  prologue: ['La boîte noire du Nérée indique une arrivée à l’heure. Pourtant, le pilote se souvient d’avoir fait deux fois le tour de la station. MIRE prête le Space Jockey pour examiner la manœuvre depuis le siège du pilote.',
    'The Nereid black box shows an on-time arrival. Yet the pilot remembers circling the station twice. MIRE lends you the Space Jockey to study the manoeuvre from the pilot’s seat.'],
  epilogue: ['La seconde boucle a duré neuf minutes. Le pilote avait reçu l’ordre de la faire après avoir obtenu le feu vert du quai. Il envoie à l’enquête son carnet de vol, ouvert à la page des corrections.',
    'The second loop took nine minutes. The pilot was ordered to fly it after getting clearance from the dock. He sends the inquiry his logbook, open at the corrections page.']
}, [
  clip('mire-v209-bigchap', 'hive', 'xt192-lv426-derelict-pilot', close,
    ['Point fixe', 'Fixed Point'],
    ['Le siège sert de repère dans la reconstitution. Sans spéciaux, gardez Big Chap devant vous et reprenez le centre après chaque échange.',
      'The seat marks a fixed point in the reconstruction. With specials off, keep Big Chap in front and reclaim the centre after each exchange.'],
    ['Le même feu de navigation passe deux fois devant le siège.', 'The same navigation light passes the seat twice.']),
  clip('drive-v123-creature-prometheus-engineer-biosuit', 'containment', 'xt192-lv223-orrery', lock,
    ['La carte des approches', 'Approach Chart'],
    ['Le pilote en combinaison reproduit l’approche officielle. Tenez-le à portée durant les vingt secondes sans spéciaux, puis prenez sa place.',
      'A suited pilot flies the official approach. Keep the pilot within reach through the twenty-second lock, then take the seat.'],
    ['Le tracé officiel coupe le trajet au milieu du virage.', 'The official plot cuts the journey short halfway through the turn.']),
  clip('spitter', 'rival-lab', 'xt179-sensors', signal,
    ['L’occultation', 'Eclipse'],
    ['Vingt secondes sans spéciaux. Battez le Spitter ou survivez trente secondes par manche pendant que les capteurs suivent l’ombre de la station.',
      'Specials are off for twenty seconds. Beat the Spitter or survive thirty seconds per round as the sensors follow the station’s shadow.'],
    ['La seconde ombre arrive neuf minutes après la première.', 'The second shadow arrives nine minutes after the first.']),
  clip('synth-enforcer', 'rival-lab', 'xt179-bridge', duel,
    ['Dernier ordre reçu', 'Last Order Received'],
    ['L’Enforcer tient la passerelle. Évitez sa première avancée et utilisez la charge du Space Jockey pour atteindre le pupitre de vol.',
      'The Enforcer holds the bridge. Avoid its first advance and use the Space Jockey’s charge to reach the flight console.'],
    ['Un cadre demande au pilote un tour de plus. Le quai est déjà libre.', 'An executive asks the pilot for one more orbit. The dock is already clear.'])
]);

const hunt = tape({
  id: 'predalien-primal-hunt', fighterId: 'predalien', source: 'src/xeno-trials-data-v96.js',
  sourceWork: 'Aliens versus Predator 2: Primal Hunt · Predalien',
  channel: ['Radio privée', 'Private Radio'],
  label: ['Predalien Primal Hunt · Qui dit mieux ?', 'Primal Hunt Predalien · Any Higher?'],
  prologue: ['Le canal de détresse du Nérée a capté trois coups brefs pendant l’approche. Les cadres ont parié que personne ne retrouverait l’émetteur. Reprenez leur partie de chasse avec le modèle Primal Hunt.',
    'The Nereid distress channel picked up three short taps on approach. The executives bet nobody could trace the transmitter. Take up their hunt with the Primal Hunt model.'],
  epilogue: ['Sur neuf minutes de bande, les trois coups reviennent après chaque vente. Le dernier acquéreur demande si le prix inclut le trajet du quai au remorqueur. MIRE conserve la fréquence de retour.',
    'Across nine minutes of tape the three taps recur after every sale. The final buyer asks whether the price includes the trip from dock to tug. MIRE keeps the return frequency.']
}, [
  clip('stalker-arcade', 'pursuit', 'xt192-lv1201-forward-facility', rush,
    ['Bruit de fond', 'Background Noise'],
    ['Trente secondes par manche. Le Stalker traverse le premier signal. Coupez son approche avec la longue portée du Predalien.',
      'Thirty seconds per round. The Stalker crosses the first signal. Use the Predalien’s long reach to cut off its approach.'],
    ['Un coup sec se détache du grésillement.', 'A sharp tap breaks through the static.']),
  clip('combat-synth', 'rival-lab', 'xt192-lv1201-ancient-ruins', silent,
    ['La chambre d’écho', 'Echo Chamber'],
    ['Les spéciaux sont coupés. Tenez trente secondes par manche ou battez le synthétique de combat pour séparer les échos.',
      'Specials are offline. Hold for thirty seconds each round or defeat the combat synthetic to separate the echoes.'],
    ['Le deuxième et le troisième coups proviennent du même micro.', 'The second and third taps come from the same microphone.']),
  clip('synth-sniper', 'rival-lab', 'xt179-cic', lock,
    ['La voie de retour', 'Return Channel'],
    ['Rapprochez-vous du Sniper pendant les vingt secondes sans spéciaux. La console du centre de commandement enregistre les réponses.',
      'Close on the Sniper during the twenty seconds without specials. The command console is recording the replies.'],
    ['Chaque réponse annonce un nombre supérieur au précédent.', 'Every reply names a higher number.']),
  clip('mire-v210-predalien-avpr', 'hive', 'xt190-executive-gallery', duel,
    ['Adjugé', 'Sold'],
    ['Le dernier pari oppose Primal Hunt au modèle AVPR. Laissez ce rival s’engager, puis reprenez la distance pour trancher le duel.',
      'The last wager pits Primal Hunt against the AVPR model. Let this rival commit, then re-establish your reach to decide the bout.'],
    ['Après neuf minutes, le micro enregistre le dernier prix et trois coups de marteau.', 'After nine minutes the microphone picks up the final price and three taps of a gavel.'])
]);

const king = tape({
  id: 'rogue-king', fighterId: 'drive-v123-comic-rogue-king', source: archiveV123,
  sourceWork: 'Aliens: Rogue · King, Altered V123',
  channel: ['Caisse de bord', 'Purser’s Office'],
  label: ['Rogue King · Les jetons de cuivre', 'Rogue King · Copper Chips'],
  prologue: ['Le commissaire du Nérée gardait un jeton de cuivre dans chaque liasse de reçus. Un cadre lui a proposé de tout miser sur le King. La boîte noire a filmé ce qui s’est passé sous la table.',
    'The purser of the Nereid kept a copper chip in each bundle of receipts. An executive offered him a chance to stake them all on the King. The black box filmed what went on under the table.'],
  epilogue: ['Le commissaire aligne douze reçus sur la vitre du guichet. Le prix de chaque place a été porté au crédit de la direction. Le dernier jeton est resté dans la fente de la table de jeu.',
    'The purser lines up twelve receipts on the counter glass. The price of every seat went to the management account. The last chip is still wedged in the gaming table.']
}, [
  clip('mire-v209-six', 'pursuit', 'xt192-charon-rogue-lab', duel,
    ['Pile ou face', 'Heads or Tails'],
    ['Six dispute au King le premier jeton du laboratoire simulé. Laissez-la entrer à portée de queue avant de frapper.',
      'Six challenges the King over the first chip in the simulated lab. Let her step within reach of the tail before striking.'],
    ['Le jeton porte le numéro d’un reçu de passage.', 'The chip bears the number of a passage receipt.']),
  clip('mire-v210-praetorian-avp', 'containment', 'xt190-specimen-transfer', close,
    ['Change à parité', 'Even Exchange'],
    ['Le Praetorian garde le guichet. Sans spéciaux, exploitez la portée du King pour l’atteindre avant qu’il ne ferme la distance.',
      'The Praetorian guards the counter. With specials disabled, use the King’s reach to catch it before it closes the gap.'],
    ['Une main passe un jeton sous la table à chaque reçu imprimé.', 'A hand passes a chip under the table each time a receipt prints.']),
  clip('synth-heavy', 'rival-lab', 'xt179-logistics', fragile,
    ['Sur la tranche', 'On Edge'],
    ['Le dernier jeton roule sur la tranche. Un point de vie chacun, sans spéciaux. Esquivez la première frappe du Heavy au lieu de l’encaisser.',
      'The last chip rolls on its edge. One hit point each, no specials. Evade the Heavy’s opening strike to stay in play.'],
    ['Le jeton s’immobilise devant le numéro du compte destinataire.', 'The chip comes to rest beside the destination account number.']),
  clip('queen', 'hive', 'xt190-adjudication-vault', signal,
    ['L’arrêt des comptes', 'Closing the Books'],
    ['Vingt secondes de verrou au départ. Battez la Reine ou tenez trente secondes par manche pour lire le solde avant la fermeture.',
      'Specials start locked for twenty seconds. Beat the Queen or last thirty seconds each round to read the balance before closing.'],
    ['Les douze versements aboutissent au compte de la direction.', 'All twelve payments land in the management account.'])
]);

const pathogen = tape({
  id: 'pathogen-queen', fighterId: 'drive-v123-fte-pathogen-queen-right-v13', source: archiveV123,
  sourceWork: 'Aliens: Fireteam Elite · Pathogen Queen, Altered V123',
  channel: ['Registre de destruction', 'Disposal Register'],
  label: ['Pathogen Queen · Seconde signature', 'Pathogen Queen · Second Signature'],
  prologue: ['La boîte noire du Nérée a été déclarée détruite deux fois. L’ordre le plus récent attend encore une signature dans la mémoire de la tablette. Les cadres en ont fait le prix d’un combat de la Pathogen Queen.',
    'The Nereid black box has been listed as destroyed twice. The latest order still awaits a signature in the tablet’s memory. The executives made that signature the prize in a Pathogen Queen bout.'],
  epilogue: ['La seconde signature est lisible dans le reflet du couvercle. L’officier de sauvetage enveloppe la boîte noire dans sa veste et confie la copie aux enquêteurs. Il reste à identifier les deux signataires.',
    'The second signature is legible in the reflection on the lid. The rescue officer wraps the black box in a jacket and hands the copy to the investigators. Both signatories still need to be identified.']
}, [
  clip('drive-v123-fte-pathogen-stalker-profile-v13', 'pursuit', 'xt192-lv895-engineer-ruins', lock,
    ['La fiche de rebut', 'Scrap Ticket'],
    ['Le Stalker tourne autour de la caisse dans les ruines simulées. Pendant les vingt secondes de verrou, retenez-le à la limite de votre portée.',
      'The Stalker circles the case in the simulated ruins. During the twenty-second lock, keep it at the edge of your reach.'],
    ['La fiche de rebut a été établie avant le départ du Nérée.', 'The scrap ticket was issued before the Nereid sailed.']),
  clip('mire-v209-blight', 'rival-lab', 'xt192-cold-forge-containment', hold,
    ['Le bain de lumière', 'Light Bath'],
    ['La lumière révèle l’encre sous le numéro de série. Battez le Blight ou survivez trente secondes à chaque manche pendant la lecture.',
      'Light reveals ink beneath the serial number. Defeat the Blight or survive thirty seconds per round as the ink comes into view.'],
    ['La caisse porte deux dates de destruction différentes.', 'The case bears two different disposal dates.']),
  clip('drive-v123-fte-pathogen-brute-profile-v13', 'hive', 'xt193-salvage-cradle', close,
    ['Le reflet', 'Reflection'],
    ['Le Brute bloque le berceau de récupération. Sans spéciaux, attendez sa frappe et répondez avant que le couvercle ne retombe.',
      'The Brute blocks the salvage cradle. With specials off, wait for its strike and answer before the lid falls.'],
    ['Dans le couvercle poli, une seconde main approche du registre.', 'In the polished lid a second hand reaches towards the register.']),
  clip('mire-v210-praetorian-afe', 'containment', 'xt190-evidence-stack', duel,
    ['À contresigner', 'Countersign Here'],
    ['Le Praetorian veille sur le registre. Gardez assez de recul pour riposter de la queue et ramener la dernière image aux archives.',
      'The Praetorian watches the register. Leave yourself room for a tail counter and return the final frame to the archive.'],
    ['La seconde signature se dessine à l’envers sur la dernière image.', 'The last frame shows the second signature in reverse.'])
]);

export const XENO_TRIALS_NEW_CHARACTER_ROUTES_V253 = Object.freeze([
  commando, jerri, newborn, offspring, pilot, hunt, king, pathogen
]);
export const XENO_TRIALS_CHARACTER_ROUTES_V253 = Object.freeze([
  ...XENO_TRIALS_CHARACTER_ROUTES_V252, ...XENO_TRIALS_NEW_CHARACTER_ROUTES_V253
]);

const routes = new Map(XENO_TRIALS_NEW_CHARACTER_ROUTES_V253.map(route => [route.id, route]));
const clips = new Map(XENO_TRIALS_NEW_CHARACTER_ROUTES_V253.flatMap(route =>
  route.chapters.map((chapter, i) => [chapter.id, { route, i }])));

function prefix(route, saved) {
  if (!saved || typeof saved !== 'object' || Array.isArray(saved) || !Object.hasOwn(saved, route.id)) return 0;
  const ids = saved[route.id];
  if (!Array.isArray(ids)) return 0;
  let count = 0;
  while (count < route.chapters.length && Object.hasOwn(ids, count) && ids[count] === route.chapters[count].id) count++;
  return count;
}

export function normalizeXenoTrialsCharacterRouteClearsV253(saved) {
  const result = {};
  for (const route of routes.values()) {
    const length = prefix(route, saved);
    if (length) result[route.id] = route.chapters.slice(0, length).map(chapter => chapter.id);
  }
  return result;
}

export function getXenoTrialsCharacterRouteViewV253(id, modes) {
  const route = routes.get(id);
  if (!route) return getXenoTrialsCharacterRouteViewV252(id, modes);
  const count = prefix(route, modes?.characterRoutesClearedV253);
  return { ...route, clearedCount: count, completed: count === route.chapters.length,
    nextChapterId: route.chapters[count]?.id ?? null,
    chapters: route.chapters.map((chapter, i) => ({ ...chapter, open: i <= count, cleared: i < count })) };
}

export function resolveXenoTrialsCharacterRouteChapterV253(id, modes) {
  const item = clips.get(id);
  if (!item) return resolveXenoTrialsCharacterRouteChapterV252(id, modes);
  const count = prefix(item.route, modes?.characterRoutesClearedV253);
  return item.i <= count ? { ...item.route.chapters[item.i], open: true, cleared: item.i < count } : null;
}
