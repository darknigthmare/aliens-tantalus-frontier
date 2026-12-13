import { XENO_TRIALS_CHARACTER_ROUTES_V251, XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V251,
  getXenoTrialsCharacterRouteViewV251, resolveXenoTrialsCharacterRouteChapterV251 } from './xeno-trials-character-routes-v251.js';

// Eight stand-alone records from a seized terminal. Each wager concerns a different
// right aboard the same fictional relief convoy. Only existing MIRE models fight.
export const XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V252 = XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V251;
const rounds = [
  ['I · La mise', 'I · The Stake', 'easy', 120],
  ['II · La contrepartie', 'II · The Price', 'normal', 160],
  ['III · Le recours', 'III · The Appeal', 'normal', 200],
  ['IV · La mainlevée', 'IV · The Release', 'hard', 300]
];
const duel = { timeLimitSeconds: 60 };
const restraint = { noSpecial: true, timeLimitSeconds: 60 };
const delay = { specialLockSeconds: 20, timeLimitSeconds: 75 };
const hold = { goal: 'survive', timeLimitSeconds: 30 };
const blackout = { ...hold, noSpecial: true };
const suddenDeath = { initialHp: 1, noSpecial: true, timeLimitSeconds: 30 };

function reading(opponentId, factionId, stageId, rules, [title, titleEn], [briefing, briefingEn], [event, eventEn]) {
  return { opponentId, factionId, stageId, rules: Object.freeze(rules), title, titleEn, briefing, briefingEn, event, eventEn };
}

function dossier({ id, fighterId, sourceWork, source, label, supervisor, prologue, epilogue }, entries) {
  const shared = { canonStatus: 'original-tantalus-simulation',
    supervisor: 'MIRE / ' + supervisor[0], supervisorEn: 'MIRE / ' + supervisor[1] };
  const chapters = entries.map((entry, index) => {
    const [act, actEn, difficulty, reward] = rounds[index];
    return Object.freeze({ ...shared, ...entry, act, actEn, difficulty, reward,
      id: `xt252-${id}-${index + 1}`, routeId: id, branch: XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V252,
      forcedPlayerId: fighterId, dossierId: entry.opponentId,
      ...(index === entries.length - 1 ? { unlockId: fighterId } : {}) });
  });
  return Object.freeze({ ...shared, id, fighterId, sourceWork, sourceUrls: Object.freeze([source]),
    label: label[0], labelEn: label[1], prologue: prologue[0], prologueEn: prologue[1],
    epilogue: epilogue[0], epilogueEn: epilogue[1], chapters: Object.freeze(chapters) });
}

const defender = dossier({
  id: 'defender-lock', fighterId: 'defender', sourceWork: 'Defender · modèle utilisateur V95',
  source: 'src/xeno-trials-data-v96.js', supervisor: ['Service des écluses', 'Lock Control'],
  label: ['Defender · La porte des familles', 'Defender · The Family Gate'],
  prologue: ['Le convoi Atlas attend devant une écluse fermée. Un cadre a inscrit le droit de passage des familles à son compte de jeu. MIRE vous prête le Defender qui gardait la porte dans sa simulation.',
    'The Atlas convoy waits outside a sealed lock. An executive put the families’ right of passage on his betting account. MIRE lends you the Defender that guarded the gate in his simulation.'],
  epilogue: ['Les familles entrent par la grande porte. Les billets de passage payants finissent au broyeur. Dans la dernière image du sas, un enfant a laissé une empreinte de main sur la vitre.',
    'The families walk in through the main gate. Paid passes go into the shredder. In the last airlock image a child has left a handprint on the glass.']
}, [
  reading('runner', 'pursuit', 'xt179-arrival', restraint,
    ['Un ticket par tête', 'One Ticket Each'],
    ['Bloquez la course du Runner sans spécial. Le Defender se déplace au sol. Ménagez de la place pour reculer sous garde.',
      'Stop the Runner without specials. The Defender travels along the ground, so leave room to back away under guard.'],
    ['La machine imprime un billet au nom d’un enfant absent.', 'The machine prints a ticket for a child who is not there.']),
  reading('synth-guard', 'containment', 'xt179-colony-security', delay,
    ['Le tourniquet', 'The Turnstile'],
    ['Le poste prélève chaque billet deux fois. Gardez le Guard à portée pendant les vingt secondes de verrou commun.',
      'The checkpoint charges twice for every ticket. Keep the Guard within reach during the twenty-second lock on both fighters.'],
    ['La seconde souche alimente le compte du directeur.', 'The second stub feeds the director’s account.']),
  reading('smasher', 'containment', 'xt193-orbital-concourse', hold,
    ['Le hall se remplit', 'The Hall Fills Up'],
    ['Battez le Smasher ou tenez trente secondes par manche. La file doit pouvoir quitter le hall avant la fermeture des grilles.',
      'Defeat the Smasher or last thirty seconds per round. The queue needs time to leave before the shutters close.'],
    ['Le dernier groupe rejoint le sas extérieur.', 'The last group reaches the outer lock.']),
  reading('synth-enforcer', 'rival-lab', 'xt179-ship-docking', duel,
    ['Passage libre', 'Free Passage'],
    ['L’Enforcer exige le prix de la traversée. Avancez après sa frappe pour le chasser de l’amarrage.',
      'The Enforcer demands the crossing fee. Advance after its strike to drive it from the dock.'],
    ['Les deux vantaux se replient. Le compteur reste à zéro.', 'Both doors fold back. The fare counter stays at zero.'])
]);

const prowler = dossier({
  id: 'prowler-katanga', fighterId: 'prowler', sourceWork: 'Aliens: Fireteam Elite (2021)',
  source: 'https://store.necaonline.com/products/aliens-fireteam-elite-7-scale-action-figure-prowler-alien',
  supervisor: ['Liaisons de veille', 'Watch Communications'],
  label: ['Prowler · Le message en retard', 'Prowler · The Late Message'],
  prologue: ['Une dépêche prévient Atlas que son quai est condamné. La messagerie de Weyland-Yutani retient le pli depuis trois quarts. Sur la tablette, les cadres parient sur le retard. Suivez la piste avec le Prowler.',
    'A dispatch warns Atlas that its berth is condemned. Weyland-Yutani’s mail service has held it for three shifts. Executives are betting on the delay. Follow the trail with the Prowler.'],
  epilogue: ['Le pilote reçoit la dépêche avant l’approche. Trois quarts de retard disparaissent des statistiques de la Compagnie. MIRE conserve les heures d’arrivée sur votre tablette.',
    'The pilot receives the dispatch before approach. Three shifts of delay disappear from the Company figures. MIRE keeps the arrival times on your tablet.']
}, [
  reading('burster', 'hive', 'xt192-katanga-refinery', duel,
    ['Courrier interne', 'Internal Mail'],
    ['La dépêche a quitté la raffinerie dans la sacoche d’un coursier. Profitez du bond du Prowler pour passer le Burster.',
      'The dispatch left the refinery in a courier’s bag. Use the Prowler’s leap to get past the Burster.'],
    ['Le coursier a signé deux fois, à six heures d’écart.', 'The courier signed twice, six hours apart.']),
  reading('synth-trooper', 'rival-lab', 'xt192-endeavor-hangar', blackout,
    ['Le casier de nuit', 'Night Locker'],
    ['Aucun spécial dans le hangar. Survivez trente secondes par manche ou battez le Trooper pendant que le casier dégivre.',
      'No specials in the hangar. Last thirty seconds per round or defeat the Trooper while the locker thaws.'],
    ['La dépêche était rangée parmi les colis réfrigérés.', 'The dispatch was filed with refrigerated freight.']),
  reading('arachnoid', 'rival-lab', 'xt193-tender-service-rack', delay,
    ['À contre-quart', 'Off Shift'],
    ['L’Arachnoid barre la passerelle de la navette. Fermez la distance avant la fin des vingt secondes sans spéciaux.',
      'The Arachnoid blocks the shuttle gantry. Close the gap before the twenty seconds without specials expire.'],
    ['L’horloge avance dès que le bordereau touche la passerelle.', 'The clock moves forward as the slip reaches the gantry.']),
  reading('synth-sniper', 'rival-lab', 'xt193-freight-flight-deck', duel,
    ['Remise en main propre', 'Hand Delivery'],
    ['Il reste une minute par manche. Approchez le Sniper par bonds courts pour remettre la dépêche au pilote.',
      'You have a minute per round. Close on the Sniper in short leaps to hand the dispatch to the pilot.'],
    ['Le pilote accuse réception et change de cap.', 'The pilot acknowledges receipt and changes course.'])
]);

const gorilla = dossier({
  id: 'gorilla-kenner', fighterId: 'gorilla', sourceWork: 'NECA Kenner Tribute · Gorilla Alien, Series 10',
  source: 'https://necaonline.com/2016/12/closer-look-aliens-series-10-kenner-tribute-action-figures/',
  supervisor: ['Gestion des eaux', 'Water Allocation'],
  label: ['Gorilla Alien · L’eau des cales', 'Gorilla Alien · Bilge Water'],
  prologue: ['Les réserves d’Atlas sentent le sel. Le responsable des pompes a vendu l’eau douce du convoi en quatre lots clandestins. Empruntez le Gorilla Alien pour refaire le trajet d’un seul litre.',
    'The Atlas water supply smells of salt. The pump chief sold the convoy’s fresh water in four secret lots. Borrow the Gorilla Alien to trace the journey of a single litre.'],
  epilogue: ['L’équipe de pont goûte l’eau après la relève. Plus de sel. Au fond de la première citerne, un robinet neuf porte encore l’étiquette d’un hôtel de la Compagnie.',
    'The deck crew taste the water after shift change. No salt. A new tap at the bottom of the first tank still bears the label of a Company hotel.']
}, [
  reading('panther', 'pursuit', 'xt193-cloud-harvester', restraint,
    ['Condensation', 'Condensation Run'],
    ['Panther circule entre les collecteurs. Sans bélier spécial, attendez sa course et répondez au corps à corps.',
      'Panther moves between the collectors. With your special ram disabled, wait for its run and answer at close range.'],
    ['Les compteurs enregistrent deux litres pour chaque litre recueilli.', 'The meters record two litres for every litre collected.']),
  reading('mantis', 'pursuit', 'xt193-abyssal-pumps', duel,
    ['La roue des vannes', 'Valve Wheel'],
    ['Le Mantis Alien contrôle la station. Passez sous la garde de ses longs bras avant de lancer votre charge.',
      'The Mantis Alien controls the station. Get inside its long reach before you charge.'],
    ['La conduite de trop plonge sous la coque.', 'The extra pipe dives beneath the hull.']),
  reading('crusher-acm', 'containment', 'xt179-ship-engineering', hold,
    ['Coup de bélier', 'Water Hammer'],
    ['Le Crusher suit la conduite. Tenez trente secondes par manche ou battez-le avant que la pression ne retombe.',
      'The Crusher follows the pipe. Hold for thirty seconds each round or defeat it before the pressure falls.'],
    ['La fuite mène droit aux quartiers de direction.', 'The leak leads straight to the executive quarters.']),
  reading('rhino', 'containment', 'xt179-quarters', delay,
    ['La chambre avec bain', 'Room with a Bath'],
    ['Un Rhino protège la citerne privée. Vingt secondes de verrou vous séparent du premier choc de charges.',
      'A Rhino guards the private cistern. A twenty-second lock delays the first clash of charges.'],
    ['Le bassin privé se vide dans les réservoirs d’Atlas.', 'The private pool drains back into the Atlas tanks.'])
]);

const engineer = dossier({
  id: 'engineer-respirator', fighterId: 'import-engineer-respirator', sourceWork: 'Engineer · Respirateur, adaptation du registre V106',
  source: 'src/xeno-trials-painted-humanoid-v250.js', supervisor: ['Hygiène respiratoire', 'Respiratory Health'],
  label: ['Engineer Respirateur · La part du souffle', 'Respirator Engineer · A Share of Breath'],
  prologue: ['La facture d’oxygène du convoi inclut désormais les heures de stase. MIRE superpose les courbes d’Atlas au souffle d’un Engineer équipé d’un respirateur. Prenez ce modèle et contestez chaque prélèvement.',
    'The convoy’s oxygen bill now includes hours spent in stasis. MIRE overlays the Atlas readings on the breathing cycle of an Engineer in a respirator. Take that model and challenge each charge.'],
  epilogue: ['Le bureau facturait la ventilation des caissons vides. Les familles récupèrent leurs heures d’air. La dernière courbe révèle un passager éveillé depuis le départ, seul dans la salle des machines.',
    'The office billed families for ventilating empty pods. Their air allowance is restored. The last trace reveals a passenger who has been awake since departure, alone in engineering.']
}, [
  reading('import-joe-classic', 'containment', 'xt193-hibernation-ring', delay,
    ['La première inspiration', 'First Breath'],
    ['Vingt secondes sans spéciaux pour traverser la ligne du Working Joe. MIRE isole la respiration qui a déclenché la facture.',
      'You have twenty seconds without specials to cross the Working Joe’s line. MIRE isolates the breath that triggered the bill.'],
    ['Le caisson facturé est vide depuis deux ans.', 'The billed pod has been empty for two years.']),
  reading('mire-v209-deacon', 'pursuit', 'xt194-prometheus-medpod', restraint,
    ['La courbe témoin', 'Control Trace'],
    ['Dans le relevé médical, le Deacon occupe la place du patient. Gardez votre assise et gagnez sans spéciaux.',
      'In the medical record the Deacon has taken the patient’s place. Keep your footing and win without specials.'],
    ['Le compteur tourne même lorsque le patient disparaît.', 'The meter keeps running after the patient disappears.']),
  reading('synth-containment', 'containment', 'xt179-life-support', suddenDeath,
    ['Un seul souffle', 'One Breath'],
    ['Chaque combattant commence à un point de vie, sans spéciaux. Même une frappe bloquée suffit à vous mettre hors combat.',
      'Both fighters start on one hit point with specials disabled. Even a blocked strike can knock you out.'],
    ['L’arrêt des compteurs dévoile une respiration régulière.', 'When the meters stop, one steady breath comes through.']),
  reading('synth-guard', 'containment', 'xt179-ship-engineering', hold,
    ['Le veilleur', 'The Watchkeeper'],
    ['Le Guard protège la dernière cabine alimentée. Tenez trente secondes par manche ou battez-le pour laisser le veilleur répondre.',
      'The Guard protects the last cabin with an air supply. Last thirty seconds per round or beat it to let the watchkeeper answer.'],
    ['Une voix demande si le convoi est déjà arrivé.', 'A voice asks whether the convoy has arrived yet.'])
]);

const eloise = dossier({
  id: 'eloise', fighterId: 'import-synth-eloise', sourceWork: 'Eloise · adaptation du registre V106',
  source: 'src/xeno-trials-rig-data-v199.js', supervisor: ['Recours du personnel', 'Personnel Appeals'],
  label: ['Eloise · La mémoire du greffe', 'Eloise · The Clerk’s Memory'],
  prologue: ['Une greffière synthétique a enregistré la vente du convoi Atlas. Au matin, personne ne se rappelle son nom. Dans les marges du contrat, Eloise a laissé quatre dates. Remontez le registre avec elle.',
    'A synthetic clerk recorded the sale of the Atlas convoy. By morning nobody can remember her name. Eloise left four dates in the contract margins. Trace the record with her.'],
  epilogue: ['Sur le dernier feuillet, la greffière a écrit son nom de sa propre main. MIRE joint sa déposition au contrat. La direction perd le droit d’en effacer les témoins.',
    'On the last page the clerk wrote her own name by hand. MIRE attaches her testimony to the contract. Management loses the right to erase its witnesses.']
}, [
  reading('import-joe-tactical', 'rival-lab', 'xt179-archives', restraint,
    ['La page arrachée', 'Torn Page'],
    ['Le Working Joe surveille les rayonnages. Sans spéciaux, interrompez ses gestes à courte portée et récupérez la feuille.',
      'A Working Joe patrols the shelves. Interrupt its movements at close range without specials and recover the page.'],
    ['Il reste une empreinte de stylet sur la page suivante.', 'A stylus imprint remains on the following page.']),
  reading('synth-trooper', 'rival-lab', 'xt193-robotics-theater', delay,
    ['L’empreinte', 'The Imprint'],
    ['Le Trooper garde le relevé du poignet de la greffière. Profitez des vingt secondes sans spéciaux pour prendre le centre.',
      'The Trooper guards a scan of the clerk’s wrist. Use the twenty seconds without specials to take the centre.'],
    ['La main qui a signé la vente appartenait à une autre unité.', 'The hand that signed the sale belonged to a different unit.']),
  reading('import-game-dd-synthetic', 'containment', 'xt190-evidence-stack', blackout,
    ['La déposition', 'Witness Statement'],
    ['Le double a été convoqué aux archives. Sans spéciaux, battez-le ou tenez trente secondes à chaque manche pendant la copie.',
      'The double has been summoned to the archive. With specials disabled, defeat it or last thirty seconds each round while the record copies.'],
    ['La copie contient un nom que le contrat avait perdu.', 'The copy contains a name the contract had lost.']),
  reading('synth-guard', 'containment', 'xt190-executive-gallery', duel,
    ['Signature manuscrite', 'Signed by Hand'],
    ['Le Guard s’interpose entre Eloise et les mandataires. Provoquez son attaque, puis répondez pour obtenir la parole.',
      'The Guard stands between Eloise and the proxies. Draw out its attack and counter to claim the floor.'],
    ['Le nom de la greffière est lu devant les huit mandataires.', 'The clerk’s name is read to all eight proxies.'])
]);

const warden = dossier({
  id: 'warden-afe', fighterId: 'import-game-afe-synth-warden', sourceWork: 'Aliens: Fireteam Elite · Synth Warden, adaptation V106',
  source: 'https://store.steampowered.com/app/1549970/Aliens_Fireteam_Elite/', supervisor: ['Police du transit', 'Transit Authority'],
  label: ['Synth Warden AFE · La cabine vide', 'AFE Synth Warden · The Empty Cabin'],
  prologue: ['Le manifeste réserve une cabine d’Atlas à un détenu sans matricule. Trois directions ont acheté la clef au même courtier. MIRE vous confie le Warden affecté à son transfert.',
    'The manifest reserves an Atlas cabin for a prisoner with no number. Three divisions bought the key from the same broker. MIRE assigns you the Warden responsible for the transfer.'],
  epilogue: ['Le détenu était le nom donné à la caisse de paris. Le courtier voyageait dans la cabine voisine avec trois billets de retour. Le Warden conserve les clefs à votre nom.',
    'The prisoner was a code name for the betting fund. The broker occupied the next cabin with three return tickets. The Warden keeps the keys in your name.']
}, [
  reading('prowler', 'pursuit', 'xt192-endeavor-hangar', duel,
    ['Mandat de transfert', 'Transfer Warrant'],
    ['Le Prowler coupe la ligne du quai. Gardez assez de distance pour le recevoir avec une impulsion.',
      'The Prowler cuts across the dock. Keep enough distance to meet its approach with a pulse.'],
    ['Le mandat porte le poids d’une caisse et la taille d’un homme.', 'The warrant lists the weight of a crate and the height of a man.']),
  reading('import-joe-classic', 'containment', 'xt179-ship-habitation', suddenDeath,
    ['L’œil du judas', 'Through the Peephole'],
    ['Un Working Joe surveille la cabine. Un point de vie chacun, sans spéciaux. Attendez une ouverture avant d’engager la première frappe.',
      'A Working Joe watches the cabin. One hit point each, no specials. Wait for an opening before committing to the first strike.'],
    ['Le judas donne sur une couchette sans matelas.', 'The peephole looks onto a bunk with no mattress.']),
  reading('synth-enforcer', 'rival-lab', 'xt179-logistics', hold,
    ['Fouille des bagages', 'Baggage Search'],
    ['Battez l’Enforcer ou tenez trente secondes par manche pour laisser la balance identifier le bagage manquant.',
      'Defeat the Enforcer or hold for thirty seconds per round while the scales identify the missing bag.'],
    ['Le poids correspond à la réserve de jetons des cadres.', 'The weight matches the executives’ reserve of betting chips.']),
  reading('warrior', 'hive', 'xt179-escape-pods', delay,
    ['Les trois clefs', 'Three Keys'],
    ['Le Warrior garde la capsule du courtier. Passez les vingt secondes de verrou en défense, puis dégagez le seuil.',
      'A Warrior guards the broker’s pod. Stay defensive through the twenty-second lock, then clear the threshold.'],
    ['Les trois clefs ouvrent le même tiroir sous le siège.', 'All three keys open the same drawer under the seat.'])
]);

const loader = dossier({
  id: 'power-loader', fighterId: 'synth-automated-powerloader', sourceWork: 'Automated Power Loader · registre MIRE V116',
  source: 'src/xeno-trials-rig-data-v165.js', supervisor: ['Manutention lourde', 'Heavy Handling'],
  label: ['Power Loader · Le lot indivisible', 'Power Loader · Sold as One'],
  prologue: ['Un acheteur a raflé les pièces de rechange d’Atlas dans une vente privée. La caisse porte la mention « lot indivisible ». Prenez la commande du chargeur automatique pour découvrir ce qui retient les pièces ensemble.',
    'A buyer took all the Atlas spares at a private auction. The crate is marked “Sold as one.” Take control of the automated loader to find out what holds the parts together.'],
  epilogue: ['Sous le feuillard, les pièces forment une pompe de secours complète. Le mécanicien récupère son matériel et barre au pochoir le nom de l’acheteur sur la caisse.',
    'Beneath the straps the parts make up a complete emergency pump. The mechanic takes back the equipment and paints over the buyer’s name on the crate.']
}, [
  reading('arachnoid', 'rival-lab', 'xt179-vehicle-bay', restraint,
    ['Prise au sol', 'Floor Pickup'],
    ['Le chargeur reste au sol. Utilisez sa traversée pour couper la route de l’Arachnoid sans recourir aux spéciaux.',
      'The loader stays grounded. Use its ground dash to intercept the Arachnoid without resorting to specials.'],
    ['La caisse pèse trois fois le poids annoncé.', 'The crate weighs three times the declared weight.']),
  reading('synth-heavy', 'rival-lab', 'xt179-hangar', hold,
    ['Sous le palan', 'Under the Hoist'],
    ['Tenez trente secondes par manche contre le Heavy ou battez-le. Le palan doit soulever le lot sans rompre le feuillard.',
      'Hold against the Heavy for thirty seconds per round or defeat it. The hoist must lift the lot without snapping its straps.'],
    ['Les numéros des pièces se suivent à une exception près.', 'All but one part have consecutive serial numbers.']),
  reading('synth-trooper', 'rival-lab', 'xt193-salvage-cradle', delay,
    ['Pièce de rebut', 'Scrap Part'],
    ['Le Trooper expédie la pièce manquante au broyeur. Rapprochez-vous avant la fin des vingt secondes de verrou.',
      'The Trooper is sending the missing part to the shredder. Close the gap before the twenty-second lock ends.'],
    ['Une plaque de laiton indique le numéro de la pompe.', 'A brass plate gives the pump number.']),
  reading('defender', 'containment', 'xt179-workshop', duel,
    ['Retour à l’atelier', 'Back to the Workshop'],
    ['Deux gabarits au sol se disputent l’établi. Reculez, levez la garde et laissez le Defender finir sa charge avant de riposter.',
      'Two grounded heavyweights contest the workbench. Step back, raise your guard and let the Defender finish its rush before countering.'],
    ['La pompe repart dès le premier tour de moteur.', 'The pump starts on the first turn of the motor.'])
]);

const brute = dossier({
  id: 'pathogen-brute', fighterId: 'drive-v123-fte-pathogen-brute-profile-v13',
  sourceWork: 'Aliens: Fireteam Elite · Pathogen Brute, adaptation Altered V123',
  source: 'https://www.aliensfireteamelite.com/en/community/pathogen-deep-dive-an-exhilarating-new-story/',
  supervisor: ['Cellule sanitaire', 'Health Office'],
  label: ['Pathogen Brute · Le pavillon jaune', 'Pathogen Brute · Yellow Flag'],
  prologue: ['Un pavillon de quarantaine flotte sur le remorqueur d’Atlas depuis le départ. Les assureurs doublent la prime à chaque escale. Faites rejouer les contrôles au modèle Brute que leur expert a choisi comme témoin.',
    'A quarantine flag has flown over the Atlas tug since departure. Insurers double the premium at every port. Replay the inspections with the Brute model their assessor chose as a control.'],
  epilogue: ['Le pavillon était cousu au mât avant la première visite. Les primes reviennent aux équipages. Au large, le remorqueur hisse le signal d’accueil.',
    'The flag was sewn to the mast before the first inspection. The crews get their premiums back. Offshore, the tug hoists a welcome signal.']
}, [
  reading('drive-v123-fte-pathogen-runner-nodules-v13', 'pursuit', 'xt192-lv895-engineer-ruins', duel,
    ['Échantillon témoin', 'Control Sample'],
    ['Le Runner surgit dans les ruines du premier relevé. Gardez vos appuis et coupez sa trajectoire avec une percussion.',
      'The Runner springs from the ruins in the first reading. Plant your feet and intercept its approach with a body check.'],
    ['La date du prélèvement précède le départ du laboratoire.', 'The sample predates the laboratory’s departure.']),
  reading('mire-v209-blight', 'rival-lab', 'xt193-triage-pavilion', restraint,
    ['La marque du lot', 'Batch Mark'],
    ['Le Blight masque la seconde étiquette. Sans spéciaux, cherchez le contact bref et gardez du terrain derrière vous.',
      'The Blight obscures a second label. Without specials, make brief contact and leave room to retreat.'],
    ['La même étiquette a voyagé sur deux navires.', 'The same label travelled on two ships.']),
  reading('synth-incinerator', 'rival-lab', 'xt179-quarantine', blackout,
    ['Scellés à froid', 'Cold Seal'],
    ['La cellule suspend les spéciaux. Survivez trente secondes par manche ou battez l’Incinerator pour garder les deux relevés intacts.',
      'The cell disables specials. Last thirty seconds per round or beat the Incinerator to keep both readings intact.'],
    ['L’expert avait déjà rempli les certificats des escales suivantes.', 'The assessor had already completed certificates for the next ports.']),
  reading('mire-v210-striker', 'containment', 'xt193-tender-service-rack', duel,
    ['Le remorqueur', 'The Tug'],
    ['Le Striker défend le dernier contrat. Évitez ses longs bras, puis revenez pendant qu’il reprend ses appuis pour faire tomber le pavillon.',
      'The Striker defends the last contract. Move beyond its reach, then step in during recovery to bring down the flag.'],
    ['Le capitaine retire le dernier fil jaune du mât.', 'The captain pulls the last yellow thread from the mast.'])
]);

export const XENO_TRIALS_NEW_CHARACTER_ROUTES_V252 = Object.freeze([
  defender, prowler, gorilla, engineer, eloise, warden, loader, brute
]);
export const XENO_TRIALS_CHARACTER_ROUTES_V252 = Object.freeze([
  ...XENO_TRIALS_CHARACTER_ROUTES_V251, ...XENO_TRIALS_NEW_CHARACTER_ROUTES_V252
]);

const byId = new Map(XENO_TRIALS_NEW_CHARACTER_ROUTES_V252.map(route => [route.id, route]));
const byChapter = new Map(XENO_TRIALS_NEW_CHARACTER_ROUTES_V252.flatMap(route =>
  route.chapters.map((chapter, index) => [chapter.id, { route, index }])));

function countCleared(route, saved) {
  if (!saved || typeof saved !== 'object' || Array.isArray(saved) || !Object.hasOwn(saved, route.id)) return 0;
  const ids = saved[route.id];
  if (!Array.isArray(ids)) return 0;
  let count = 0;
  while (count < route.chapters.length && ids[count] === route.chapters[count].id) count++;
  return count;
}

export function normalizeXenoTrialsCharacterRouteClearsV252(saved) {
  const result = {};
  for (const route of XENO_TRIALS_NEW_CHARACTER_ROUTES_V252) {
    const count = countCleared(route, saved);
    if (count) result[route.id] = route.chapters.slice(0, count).map(chapter => chapter.id);
  }
  return result;
}

export function getXenoTrialsCharacterRouteViewV252(id, modes) {
  const route = byId.get(id);
  if (!route) return getXenoTrialsCharacterRouteViewV251(id, modes);
  const count = countCleared(route, modes?.characterRoutesClearedV252);
  return { ...route, clearedCount: count, completed: count === route.chapters.length,
    nextChapterId: route.chapters[count]?.id ?? null,
    chapters: route.chapters.map((chapter, index) => ({ ...chapter, open: index <= count, cleared: index < count })) };
}

export function resolveXenoTrialsCharacterRouteChapterV252(id, modes) {
  const entry = byChapter.get(id);
  if (!entry) return resolveXenoTrialsCharacterRouteChapterV251(id, modes);
  const chapter = getXenoTrialsCharacterRouteViewV252(entry.route.id, modes).chapters[entry.index];
  return chapter.open ? chapter : null;
}
