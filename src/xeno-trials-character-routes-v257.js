import { routeReading as bout, createRouteAuthor, indexRouteSeries } from './xeno-trials-character-route-series.js';
import { XENO_TRIALS_CHARACTER_ROUTES_V256, XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V256,
  getXenoTrialsCharacterRouteViewV256, resolveXenoTrialsCharacterRouteChapterV256 } from './xeno-trials-character-routes-v256.js';

export const XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V257 = XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V256;
const record = createRouteAuthor({
  revision: 257, branch: XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V257, program: ['ÉCHO', 'ECHO'],
  acts: [
    ['I · Appel', 'I · Call', 'easy', 120],
    ['II · Réponse', 'II · Response', 'normal', 160],
    ['III · Rémanence', 'III · Afterimage', 'normal', 200],
    ['IV · Déposition', 'IV · Testimony', 'hard', 300]
  ]
});

const roster = 'src/xeno-trials-data-v96.js', imports = 'src/enemy-user-imports-v106.js';
const drive = 'src/enemy-drive-imports-v123.js', afe = 'src/enemy-afe2-adaptations-v113.js';
const admissions = 'src/xeno-trials-user-admissions-v105.js';
const duel = { timeLimitSeconds: 60 };
const sprint = { timeLimitSeconds: 30 };
const long = { timeLimitSeconds: 99 };
const close = { ...duel, noSpecial: true };
const quick = { ...sprint, noSpecial: true };
const lock = { timeLimitSeconds: 75, specialLockSeconds: 20 };
const rush = { ...sprint, specialLockSeconds: 20 };
const hold = { ...sprint, goal: 'survive' };
const silent = { ...hold, noSpecial: true };
const late = { ...hold, specialLockSeconds: 20 };
const lockedHold = { ...duel, goal: 'survive', specialLockSeconds: 20 };
const fragile = { ...quick, initialHp: 1 };
const sudden = { ...duel, initialHp: 1 };

// Each strand is independent. The written conclusions are derived strictly
// from completed prefixes, so a transfer needs no extra flags or unlocks.
function strand(id, [title, titleEn], [conclusion, conclusionEn], routes) {
  return Object.freeze({ id, title, titleEn, conclusion, conclusionEn,
    routeIds: Object.freeze(routes.map(route => route.id)) });
}

const joeTactical = record({
  id: 'joe-tactical', fighterId: 'import-joe-tactical', source: 'src/enemy-user-imports-v103.js', sourceWork: 'Working Joe — Tactical — Altered',
  label: ['Joe tactique · Le mot coupé', 'Tactical Joe · Clipped Word'], channel: ['La voix empruntée · 01', 'Borrowed Voice · 01'],
  prologue: ['Après Cadence, deux sœurs réclament leur part du fret. Selon ARBITER, l’aînée aurait dit « Je cède ». Le Joe tactique rejoue la séance depuis sa place au premier rang.',
    'After Cadence, two sisters claim their share of the freight. ARBITER says the elder said “I yield”. The Tactical Joe replays the hearing from his front row seat.'],
  epilogue: ['Le voyant reste vert après « Je cède ». Le Joe a enregistré une inspiration au moment précis où le greffe a clos la séance.',
    'The light stays green after “I yield”. The Joe recorded an intake of breath just as the clerk closed the hearing.']
}, [
  bout('import-joe-classic', 'containment', 'xt198-sevastopol-synthetic-line', close,
    ['La file de service', 'Service Line'],
    ['Avancez sous la garde du Joe classique, sans spéciaux.', 'Walk inside the Classic Joe’s guard without specials.'],
    ['Deux Joe identifient la même voix.', 'Both Joes recognise the same voice.']),
  bout('import-synth-eloise', 'rival-lab', 'xt192-sevastopol-lorenz-systech', duel,
    ['Le voyant vert', 'Green Light'],
    ['Attendez le recul d’Éloïse pour charger.', 'Ram as Eloise steps back.'],
    ['Le voyant du pupitre reste allumé.', 'The lectern light stays on.']),
  bout('import-synth-jerri-1', 'rival-lab', 'xt179-synthetic-bay', silent,
    ['Un souffle', 'A Breath'],
    ['Sans spéciaux, battez Jerri ou tenez trente secondes.', 'Beat Jerri without specials or last thirty seconds.'],
    ['Une inspiration suit le mot « cède ».', 'An intake of breath follows “yield”.']),
  bout('import-joe-battle', 'containment', 'xt179-briefing', lock,
    ['Le premier rang', 'Front Row'],
    ['Tenez le Joe de combat à distance avant le retour de la charge à vingt secondes.', 'Keep the Battle Joe out until your ram returns at twenty seconds.'],
    ['Le greffe clôt la séance pendant le souffle.', 'The clerk closes the hearing mid-breath.'])
]);

const phanteraBlack = record({
  id: 'phantera-black', fighterId: 'user-phantera-black', source: roster, sourceWork: 'Phantera Black — référence utilisateur',
  label: ['Phantera Black · Les deux estrades', 'Phantera Black · Twin Platforms'], channel: ['La voix empruntée · 02', 'Borrowed Voice · 02'],
  prologue: ['La cadette place sa Phantera sur le trajet du micro. Si le câble a bougé, sa griffe doit accrocher le ruban posé entre les deux estrades.',
    'The younger sister sends her Phantera along the microphone cable. If the cable moved, her claw should catch the tape between the two platforms.'],
  epilogue: ['La griffe soulève le ruban devant la seconde estrade. Le micro passait déjà des mains de l’aînée à celles de la cadette.',
    'The claw lifts the tape at the second platform. The microphone was already passing from one sister to the other.']
}, [
  bout('user-antilope', 'pursuit', 'xt179-planet-ridge', sprint,
    ['Le ruban blanc', 'White Tape'],
    ['Coupez la route de l’Antilope dans les trente premières secondes.', 'Cut off the Antelope within thirty seconds.'],
    ['Une première entaille marque le départ.', 'One nick marks the start.']),
  bout('panther', 'pursuit', 'xt192-neverland-jungle', rush,
    ['La trace souple', 'Soft Track'],
    ['Restez mobile avant le retour du bond pour les dix dernières secondes.', 'Keep moving until your leap returns for the final ten seconds.'],
    ['La trace du câble contourne les sièges.', 'The cable trail curves around the seats.']),
  bout('prowler', 'pursuit', 'xt179-planet-approach', hold,
    ['La boucle', 'Cable Loop'],
    ['Battez le Prowler ou tenez trente secondes hors de sa portée.', 'Beat the Prowler or last thirty seconds outside its reach.'],
    ['Une boucle rejoint l’autre estrade.', 'A loop reaches the other platform.']),
  bout('user-chameleon', 'rival-lab', 'xt179-sensors', close,
    ['Le passage de main', 'Handing Over'],
    ['Sans bond spécial, attrapez le Chameleon à la réception.', 'Without your special leap, catch the Chameleon on landing.'],
    ['Deux paumes ont tenu le même micro.', 'Two palms held the same microphone.'])
]);

const engineerArmor = record({
  id: 'engineer-armor', fighterId: 'import-engineer-armorsuit', source: 'src/enemy-user-imports-v105.js', sourceWork: 'Engineer — Armure — design utilisateur',
  label: ['Engineer en armure · Le choc du fermoir', 'Armoured Engineer · Clasp Strike'], channel: ['La voix empruntée · 03', 'Borrowed Voice · 03'],
  prologue: ['Une technicienne a entendu son fermoir heurter le pupitre. Elle reproduit le choc avec l’armure de l’Engineer pour dater la fin de phrase.',
    'A technician heard her clasp hit the lectern. She uses the Engineer’s armour to reproduce the sound and date the end of the sentence.'],
  epilogue: ['Le choc tombe entre deux syllabes. Sur la copie officielle, le métal résonne seul. La voix a disparu sous sa vibration.',
    'The strike falls between two syllables. On the official copy the metal rings alone. The voice beneath it has disappeared.']
}, [
  bout('import-engineer-respirator', 'containment', 'xt192-lv223-ampule-chamber', lock,
    ['Le bord de cuivre', 'Copper Rim'],
    ['Laissez le porteur du respirateur avancer pendant les vingt secondes sans charge.', 'Let the respirator wearer advance during the twenty seconds without a ram.'],
    ['Le cuivre a gardé une encoche.', 'The copper bears a notch.']),
  bout('import-engineer-woman', 'containment', 'xt192-lv223-orrery', silent,
    ['Le cadran', 'Time Dial'],
    ['Sans spéciaux, battez l’Ingénieure ou tenez trente secondes.', 'Beat the Engineer without specials or hold for thirty seconds.'],
    ['Le cadran date le contact.', 'The dial timestamps the contact.']),
  bout('import-engineer-suit-open', 'containment', 'xt194-prometheus-medpod', quick,
    ['Le test à vide', 'Empty Test'],
    ['Sans charge, prenez le dessus en trente secondes par manche.', 'Without a ram, take the lead in thirty seconds per round.'],
    ['Le fermoir seul résonne plus longtemps.', 'The clasp alone rings longer.']),
  bout('import-engineer-wararmor', 'rival-lab', 'xt192-lv895-engineer-ruins', duel,
    ['La seconde syllabe', 'Second Syllable'],
    ['Ripostez par une charge au recul de l’armure de guerre.', 'Counter with a ram as the war armour steps away.'],
    ['Une syllabe coupe la vibration.', 'A syllable interrupts the vibration.'])
]);

const pathogenPopper = record({
  id: 'pathogen-popper', fighterId: 'drive-v123-fte-pathogen-popper-profile-v13', source: drive, sourceWork: 'Pathogen Popper — Altered',
  label: ['Pathogen Popper · La petite bouche', 'Pathogen Popper · Small Opening'], channel: ['La voix empruntée · 04', 'Borrowed Voice · 04'],
  prologue: ['Le micro caché sous la table tient dans une bouche de ventilation. La greffière y fait passer un Popper simulé pour écouter le son qui remonte du sol.',
    'The microphone beneath the table fits in an air vent. The clerk sends a simulated Popper through to hear the sound coming up from the floor.'],
  epilogue: ['Le conduit a conservé les mots « la parole ». Un greffier reconnaît son propre raclement de gorge derrière la voix des sœurs.',
    'The duct preserved the words “the floor”. A clerk recognises his own cough behind the sisters’ voices.']
}, [
  bout('drive-v123-fte-pathogen-runner-nodules-v13', 'pursuit', 'xt179-planet-caves', fragile,
    ['La première fente', 'First Slit'],
    ['Un point de vie sans spéciaux. Touchez le Runner après son bond.', 'One hit point and no specials. Tap the Runner after its leap.'],
    ['Le conduit longe la table.', 'The duct runs under the table.']),
  bout('drive-v123-fte-pathogen-stalker-profile-v13', 'pursuit', 'xt192-euryale-rainforest', duel,
    ['Les gouttes', 'Droplets'],
    ['Bondissez au départ du Stalker et sortez vite de sa portée.', 'Leap as the Stalker moves and slip out of reach.'],
    ['Les gouttes rythment une voix lointaine.', 'Dripping water marks a distant voice.']),
  bout('drive-v123-fte-pathogen-brute-profile-v13', 'hive', 'xt179-quarantine', late,
    ['Le filtre fin', 'Fine Filter'],
    ['Battez le Brute ou survivez trente secondes. Le bond revient à vingt.', 'Beat the Brute or survive thirty seconds. The leap returns at twenty.'],
    ['Les mots « la parole » traversent le filtre.', 'The words “the floor” pass through the filter.']),
  bout('cryo-burster', 'rival-lab', 'xt192-cold-forge-containment', sprint,
    ['La toux', 'A Cough'],
    ['Profitez de chaque recul du Burster cryo dans ces manches de trente secondes.', 'Press every retreat by the Cryo Burster in these thirty-second rounds.'],
    ['Une toux connue confirme le lieu.', 'A familiar cough confirms the location.'])
]);

const armoredJoe = record({
  id: 'armored-joe', fighterId: 'armored-joe', source: roster, sourceWork: 'Working Joe blindé',
  label: ['Joe blindé · La porte ouverte', 'Armoured Joe · Open Door'], channel: ['La voix empruntée · 05', 'Borrowed Voice · 05'],
  prologue: ['Le Joe blindé tenait la porte de la salle. Sa plaque de poitrine a vibré quand la cadette a accepté le micro, côté couloir.',
    'The Armoured Joe held the hearing room door. His chest plate vibrated when the younger sister accepted the microphone out in the hall.'],
  epilogue: ['La voix de la cadette commence dans le couloir. Elle remercie sa sœur sur la plaque témoin, mais son tour de parole ne figure nulle part.',
    'The younger voice starts in the hall. She thanks her sister on the reference plate, yet her speaking turn is missing from the record.']
}, [
  bout('synth-guard', 'containment', 'xt179-colony-security', close,
    ['Le battant', 'Door Leaf'],
    ['Sans spéciaux, contenez le garde au seuil de la porte.', 'Hold the guard at the threshold without specials.'],
    ['Le battant reste ouvert.', 'The door stays open.']),
  bout('acid-joe', 'containment', 'xt192-nostromo-chain-room', long,
    ['Les chaînes', 'Hanging Chains'],
    ['Prenez votre temps pour charger le Joe acide à la sortie de sa garde.', 'Take your time and ram the Acid Joe as its guard drops.'],
    ['Les chaînes vibrent côté couloir.', 'The chains vibrate in the hall.']),
  bout('synth-good-boy', 'rival-lab', 'xt198-nostromo-maintenance', hold,
    ['La plaque', 'Chest Plate'],
    ['Battez Good Boy ou amortissez ses approches pendant trente secondes.', 'Beat Good Boy or absorb its advances for thirty seconds.'],
    ['La plaque rend une voix plus jeune.', 'The plate carries a younger voice.']),
  bout('drive-v123-game-working-joe-hazard', 'containment', 'xt192-sevastopol-reactor-nest', duel,
    ['Le merci', 'Thank You'],
    ['Tenez le centre et laissez le Joe en combinaison venir à vous.', 'Hold the centre and let the suited Joe approach.'],
    ['La cadette remercie sa sœur.', 'The younger sister thanks the elder.'])
]);

const trexKing = record({
  id: 'trex-king', fighterId: 'user-trex-king', source: roster, sourceWork: 'TRex King — référence utilisateur',
  label: ['TRex King · La salle pleine', 'TRex King · Full House'], channel: ['La voix empruntée · 06', 'Borrowed Voice · 06'],
  prologue: ['Le public se souvient du nom de la destinataire. Le TRex King reproduit les vibrations de la tribune pendant que le greffe écoute les sièges du fond.',
    'The audience remembers who was addressed. TRex King recreates the gallery vibrations while the clerk listens from the back row.'],
  epilogue: ['Les sièges du fond ont retenu « à ma sœur ». Pour la première fois, les deux femmes entendent toute la salle leur répondre.',
    'The back row preserved “to my sister”. For the first time the women hear the entire room answer.']
}, [
  bout('gorilla', 'hive', 'xt179-proving-ground', duel,
    ['Les gradins', 'Bleachers'],
    ['Profitez de votre allonge contre le Gorilla avant de charger.', 'Use your reach against the Gorilla before charging.'],
    ['Le premier rang reste silencieux.', 'The front row is silent.']),
  bout('import-alien-king-from-alien-extemrination', 'hive', 'xt192-charon-rogue-lab', quick,
    ['Le dossier de bois', 'Wooden Seat'],
    ['Sans spéciaux, prenez vite le centre. Chaque manche dure trente secondes.', 'Take the centre quickly without specials. Each round lasts thirty seconds.'],
    ['Le bois transmet le premier mot.', 'The wood carries the first word.']),
  bout('import-green-alien-king', 'hive', 'xt192-xenomorph-prime-genocide', lockedHold,
    ['La tribune haute', 'Upper Gallery'],
    ['Battez le roi vert ou tenez une minute. La charge revient après vingt secondes.', 'Beat the Green King or last a minute. The ram returns after twenty seconds.'],
    ['Une voix dit « à ma sœur ».', 'A voice says “to my sister”.']),
  bout('import-xeno-kingrogue', 'hive', 'xt190-adjudication-vault', lock,
    ['Les applaudissements', 'Applause'],
    ['Gardez votre allonge avant le retour des spéciaux à vingt secondes.', 'Maintain your reach until specials return at twenty seconds.'],
    ['La salle applaudit avant le verdict.', 'The room applauds before the verdict.'])
]);

const boneRaptor = record({
  id: 'bone-raptor', fighterId: 'user-black-bone-raptor', source: roster, sourceWork: 'Rapace noir et os — référence 11',
  label: ['Rapace noir et os · Les six sirènes', 'Black Bone Raptor · Six Sirens'], channel: ['Le relais dormant · 01', 'Sleeping Relay · 01'],
  prologue: ['La voix des sœurs traverse six quartiers en une nuit. Un coursier lance son Rapace le long de la ligne de relève pour trouver la première sirène.',
    'The sisters’ voices cross six districts in one night. A courier sends his Raptor along the shift line to locate the first siren.'],
  epilogue: ['Le Rapace arrive à la mine avant la relève. Une sirène y diffuse déjà la voix du quai. Elle porte encore son étiquette d’exercice.',
    'The Raptor reaches the mine ahead of shift change. A siren already carries the dockside voice. It still bears a drill label.']
}, [
  bout('runner', 'pursuit', 'xt192-hadleys-hope-street', sprint,
    ['La rue déserte', 'Empty Street'],
    ['Dépassez le Runner en trente secondes par manche.', 'Outpace the Runner in thirty seconds per round.'],
    ['La première rue résonne à vide.', 'The first street echoes empty.']),
  bout('user-tiger-biped', 'pursuit', 'xt179-colony-approach', close,
    ['Le virage', 'Street Corner'],
    ['Sans spéciaux, arrêtez le tigre sur son appui.', 'Stop the tiger as it plants its foot, without specials.'],
    ['La deuxième sirène précède les pas.', 'The second siren comes before the footsteps.']),
  bout('drive-v123-afe-runner', 'pursuit', 'xt179-planet-evac', late,
    ['Le départ retardé', 'Late Departure'],
    ['Battez le Runner ou tenez trente secondes. Bond disponible après vingt secondes.', 'Beat the Runner or hold for thirty seconds. Leap after twenty.'],
    ['Le convoi attend encore le départ.', 'The convoy is still waiting to leave.']),
  bout('user-skeletal-quadruped', 'pursuit', 'xt192-lv178-trimonite-mine', duel,
    ['La sirène de mine', 'Mine Siren'],
    ['Prenez le quadrupède de vitesse avec un bond court.', 'Beat the quadruped to the mark with a short leap.'],
    ['La mine joue la bande des exercices.', 'The mine plays the drill tape.'])
]);

const synthDetonator = record({
  id: 'synth-detonator', fighterId: 'synth-detonator', source: 'src/enemy-synth-adaptations-v110.js', sourceWork: 'Synth Detonator',
  label: ['Synth Detonator · La seconde muette', 'Synth Detonator · Silent Second'], channel: ['Le relais dormant · 02', 'Sleeping Relay · 02'],
  prologue: ['Le relais général passe par une salle où le synthétique perd le son pendant une seconde. Une opératrice compare son journal interne au haut-parleur.',
    'The main relay crosses a room where the synthetic loses sound for one second. An operator compares its internal log with the speaker.'],
  epilogue: ['Durant le silence du synthétique, le haut-parleur dit encore « Je cède ». Un second circuit diffuse seul dans les ateliers.',
    'During the synthetic’s silence, the speaker still says “I yield”. A second circuit broadcasts alone in the workshops.']
}, [
  bout('synth-trooper', 'rival-lab', 'xt179-ship-engineering', close,
    ['Le fil rouge', 'Red Lead'],
    ['Sans spéciaux, répondez de près aux attaques du soldat.', 'Answer the trooper’s attacks up close without specials.'],
    ['Le journal suit le circuit rouge.', 'The log follows the red circuit.']),
  bout('import-game-afe-synth-warden', 'rival-lab', 'xt179-reactor', hold,
    ['Le silence bref', 'Brief Silence'],
    ['Battez le Warden ou survivez trente secondes en changeant de côté.', 'Beat the Warden or survive thirty seconds by switching sides.'],
    ['Une seconde manque au journal.', 'The log skips one second.']),
  bout('afe2-igniter', 'rival-lab', 'reactor-ring', rush,
    ['Le son persistant', 'Lingering Sound'],
    ['Laissez l’Igniter s’épuiser avant les dix dernières secondes avec spéciaux.', 'Let the Igniter tire before specials return for the final ten seconds.'],
    ['Le haut-parleur continue seul.', 'The speaker continues alone.']),
  bout('synth-containment', 'containment', 'xt179-colony-utility', long,
    ['Le voyant jaune', 'Yellow Light'],
    ['Gardez de l’endurance pour la fin de cette longue manche.', 'Save stamina for the end of this long round.'],
    ['Un circuit jaune dessert les ateliers.', 'A yellow circuit feeds the workshops.'])
]);

const cryoReefStalker = record({
  id: 'cryo-reef-stalker', fighterId: 'cryo-reef-stalker', source: roster, sourceWork: 'Reef Stalker — variante cryo',
  label: ['Reef Stalker cryo · Sous la glace', 'Cryo Reef Stalker · Under Ice'], channel: ['Le relais dormant · 03', 'Sleeping Relay · 03'],
  prologue: ['Le relais des ateliers descend jusqu’aux pompes. Une plongeuse prête son Reef Stalker pour suivre la vibration sous la glace du bassin.',
    'The workshop relay runs down to the pumps. A diver lends her Reef Stalker to follow the vibration under the ice.'],
  epilogue: ['Les pompes sont à l’arrêt depuis des mois. La seule vibration vient du vieux boîtier de relève fixé sur leur support.',
    'The pumps have been idle for months. The only vibration comes from the old shift box on their mounting.']
}, [
  bout('armored-reef-stalker', 'pursuit', 'xt192-auriga-flooded-galley', lock,
    ['La ligne d’eau', 'Waterline'],
    ['Gardez vos distances avec le modèle blindé pendant les vingt secondes sans bond.', 'Keep away from the armoured model during the twenty seconds without a leap.'],
    ['La surface tremble à chaque annonce.', 'The surface trembles at each announcement.']),
  bout('cryo-pale-hunter', 'hive', 'xt193-polar-operations', sprint,
    ['La croûte', 'Ice Crust'],
    ['Interceptez le chasseur pâle dans les trente secondes.', 'Intercept the Pale Hunter within thirty seconds.'],
    ['Le givre dessine une ligne droite.', 'Frost traces a straight line.']),
  bout('cryo-ripper', 'pursuit', 'xt192-renaissance-cryo-chamber', silent,
    ['Les pompes arrêtées', 'Idle Pumps'],
    ['Sans spéciaux, battez le Ripper ou tenez trente secondes.', 'Beat the Ripper without specials or last thirty seconds.'],
    ['Les rotors sont immobiles.', 'The rotors are still.']),
  bout('cryo-crusher', 'containment', 'xt193-abyssal-pumps', duel,
    ['La patte de fixation', 'Mounting Bracket'],
    ['Bondissez après la charge du Crusher pour reprendre le centre.', 'Leap after the Crusher charges to retake the centre.'],
    ['Le boîtier vibre sur la fixation.', 'The box vibrates on the bracket.'])
]);

const engineerMalakak = record({
  id: 'engineer-malakak', fighterId: 'import-engineer-mala-kak', source: imports, sourceWork: 'Engineer — Mala\'kak — adaptation',
  label: ['Engineer Mala’kak · Le siège vide', 'Mala’kak Engineer · Empty Seat'], channel: ['Le relais dormant · 04', 'Sleeping Relay · 04'],
  prologue: ['Qui commande le relais à la relève ? Le Mala’kak reproduit la posture du pilote assis devant un pupitre qu’aucun agent ne veut revendiquer.',
    'Who controls the relay at shift change? The Mala’kak recreates the pilot’s posture at a console nobody will claim.'],
  epilogue: ['Le coussin ne porte aucune empreinte depuis trois semaines. Le pupitre lance le programme d’exercice à la seule sonnerie de relève.',
    'The cushion has held no imprint for three weeks. The shift bell alone starts the drill program.']
}, [
  bout('import-engineer-original-space-jokey-variant', 'containment', 'xt192-lv426-derelict-pilot', duel,
    ['Le coussin', 'Seat Cushion'],
    ['Repoussez le pilote avec une charge au bon moment.', 'Move the pilot aside with a well-timed ram.'],
    ['Le coussin a repris sa forme.', 'The cushion has sprung back.']),
  bout('drive-v123-prometheus-engineer-chair-suit-v16', 'containment', 'xt193-basalt-survey-vault', quick,
    ['Le compteur de service', 'Duty Counter'],
    ['Sans charge, prenez l’avantage avant la fin des trente secondes.', 'Build a lead without a ram before the thirty seconds expire.'],
    ['Le dernier service date de trois semaines.', 'The last duty record is three weeks old.']),
  bout('import-engineer-ceremonialsuit', 'containment', 'xt192-bg386-pyramid', hold,
    ['La sonnerie', 'Shift Bell'],
    ['Battez l’Engineer de cérémonie ou tenez trente secondes.', 'Beat the Ceremonial Engineer or hold for thirty seconds.'],
    ['Une sonnerie lance la séquence.', 'One bell starts the sequence.']),
  bout('drive-v123-creature-prometheus-engineer-biosuit', 'containment', 'xt192-lv1201-ancient-ruins', lock,
    ['Les mains libres', 'Hands Clear'],
    ['Tenez la combinaison à distance avant le retour des spéciaux à vingt secondes.', 'Keep the suited rival away until specials return at twenty seconds.'],
    ['Le pupitre fonctionne sans pilote.', 'The console runs without a pilot.'])
]);

const pathogenRunner = record({
  id: 'pathogen-runner', fighterId: 'drive-v123-fte-pathogen-runner-nodules-v13', source: drive, sourceWork: 'Pathogen Runner — Altered',
  label: ['Pathogen Runner · Le bracelet', 'Pathogen Runner · Wristband'], channel: ['Le relais dormant · 05', 'Sleeping Relay · 05'],
  prologue: ['Une infirmière a reconnu son bracelet de formation au poignet d’une absente. Elle confie au Runner le trajet entre les six lecteurs du dispensaire.',
    'A nurse recognises her training wristband on an absentee’s wrist. She sends the Runner between the six clinic readers.'],
  epilogue: ['Un seul bracelet d’exercice répond aux six lecteurs. Les noms des absents changent alors que la voix reste celle de l’aînée.',
    'One training band answers all six readers. The absentees’ names change while the voice remains the elder sister’s.']
}, [
  bout('drive-v123-afe-burster', 'pursuit', 'xt192-neverland-laboratory', sprint,
    ['Le témoin souple', 'Flexible Tag'],
    ['Bondissez au recul du Burster avant la fin des trente secondes.', 'Leap as the Burster withdraws before the thirty seconds expire.'],
    ['Le bracelet porte une encoche verte.', 'The band has a green notch.']),
  bout('drive-v123-fte-pathogen-popper-profile-v13', 'pursuit', 'xt179-medical', close,
    ['Les deux lits', 'Twin Beds'],
    ['Sans bond, attendez le Popper au pied du lit.', 'Without a leap, meet the Popper at the foot of the bed.'],
    ['Deux lits affichent le même numéro.', 'Two beds show the same number.']),
  bout('mire-v209-blight', 'rival-lab', 'xt194-hadleys-hope-medlab', late,
    ['Le sixième lecteur', 'Sixth Reader'],
    ['Battez Blight ou tenez trente secondes. Le bond revient après vingt secondes.', 'Beat Blight or last thirty seconds. Leap returns after twenty.'],
    ['Six lecteurs reconnaissent la même encoche.', 'Six readers recognise the same notch.']),
  bout('afe2-engineer-hybrid', 'hive', 'xt192-jericho-three-laboratory', rush,
    ['Les noms tournants', 'Changing Names'],
    ['Prenez l’hybride de vitesse avant les dix dernières secondes avec spéciaux.', 'Outrun the hybrid before the final ten seconds with specials.'],
    ['Les noms changent sous une voix unique.', 'The names change under one voice.'])
]);

const bulwarkAfe2 = record({
  id: 'bulwark-afe2', fighterId: 'import-game-afe2-bulwark', source: imports, sourceWork: 'Bulwark — adaptation',
  label: ['Bulwark AFE2 · Dernier rappel', 'AFE2 Bulwark · Final Call'], channel: ['Le relais dormant · 06', 'Sleeping Relay · 06'],
  prologue: ['Le chef de quart veut entendre le relais une dernière fois avant sa dépose. Il poste son Bulwark devant les six interrupteurs.',
    'The shift chief wants to hear the relay once more before removal. He posts his Bulwark at the six switches.'],
  epilogue: ['Le dernier rappel attribue six abandons à six absents. Le chef de quart retire le boîtier jaune devant les familles réunies.',
    'The last call assigns six forfeits to six absentees. The shift chief removes the yellow box in front of the assembled families.']
}, [
  bout('import-game-afe2-exploder', 'hive', 'xt192-katanga-refinery', long,
    ['La relève de nuit', 'Night Relief'],
    ['Économisez vos déplacements face à l’Exploder pendant la longue manche.', 'Limit your movement against the Exploder during the long round.'],
    ['La relève entend le premier nom.', 'The new shift hears the first name.']),
  bout('import-game-afe2-harbinger', 'hive', 'xt192-endeavor-hangar', duel,
    ['Le hangar plein', 'Packed Hangar'],
    ['Parez le Harbinger avant de charger à courte portée.', 'Parry the Harbinger before ramming from close range.'],
    ['Six absents figurent au tableau.', 'Six absentees appear on the board.']),
  bout('afe2-bombardier', 'rival-lab', 'xt179-ship-extraction', silent,
    ['Le dernier tour', 'Last Circuit'],
    ['Sans charge, battez le Bombardier ou survivez trente secondes.', 'Beat the Bombardier without a ram or survive thirty seconds.'],
    ['La bande tourne une dernière fois.', 'The tape makes one last turn.']),
  bout('import-game-afe2-warden', 'hive', 'xt193-orbital-concourse', close,
    ['Les interrupteurs', 'Switches'],
    ['Sans spéciaux, occupez le milieu devant le Warden.', 'Hold the middle against the Warden without specials.'],
    ['Le relais jaune quitte son socle.', 'The yellow relay lifts off its base.'])
]);

const brute = record({
  id: 'brute', fighterId: 'user-brute', source: roster, sourceWork: 'Xeno-Brute — référence utilisateur',
  label: ['Xeno-Brute · Le poids d’une part', 'Xeno-Brute · Weight of a Share'], channel: ['La caisse des absents · 01', 'The Absentees’ Fund · 01'],
  prologue: ['Une caisse de fret monte deux fois sur la balance. Le manutentionnaire reprend son Xeno-Brute pour retrouver la part disparue entre les pesées.',
    'A cargo crate crosses the scales twice. Its handler takes back his Xeno-Brute to find the share lost between weighings.'],
  epilogue: ['La caisse pèse toujours autant. Seule la part de la manutention a diminué. Un tampon bleu dirige la différence vers un fonds privé.',
    'The crate weighs the same. Only the handling share has shrunk. A blue stamp directs the difference to a private fund.']
}, [
  bout('smasher', 'containment', 'tantalus-cargo', duel,
    ['Le premier poids', 'First Weight'],
    ['Chargez après le coup lourd du Smasher.', 'Ram after the Smasher’s heavy blow.'],
    ['Le poids brut est certifié.', 'Gross weight is certified.']),
  bout('armored-salvage-brute', 'containment', 'xt193-salvage-cradle', close,
    ['Le double blindé', 'Armoured Double'],
    ['Sans spéciaux, parez votre double pour reprendre la balance.', 'Parry your double without specials to reclaim the scales.'],
    ['La seconde pesée donne le même total.', 'The second weighing gives the same total.']),
  bout('armored-foundry-crusher', 'containment', 'xt193-casting-floor', lockedHold,
    ['La part ouvrière', 'Labour Share'],
    ['Battez le Crusher ou tenez une minute. Charge disponible à vingt secondes.', 'Beat the Crusher or last a minute. Ram after twenty seconds.'],
    ['La part ouvrière baisse de moitié.', 'The labour share falls by half.']),
  bout('synth-automated-powerloader', 'rival-lab', 'xt179-logistics', sprint,
    ['Le tampon bleu', 'Blue Stamp'],
    ['Coincez le chargeur pendant les manches de trente secondes.', 'Corner the loader during thirty-second rounds.'],
    ['Le fonds privé reçoit la différence.', 'The private fund receives the difference.'])
]);

const chameleonIi = record({
  id: 'chameleon-ii', fighterId: 'user-chameleon-2', source: roster, sourceWork: 'Chameleon II — référence utilisateur',
  label: ['Chameleon II · Le lit occupé', 'Chameleon II · Occupied Bunk'], channel: ['La caisse des absents · 02', 'The Absentees’ Fund · 02'],
  prologue: ['Une couchette est louée au nom d’une absente qui y dort encore. Le Chameleon II suit son jeton depuis la chambre jusqu’aux archives.',
    'A berth is rented to an absentee who still sleeps there. Chameleon II follows her token from the room to the archives.'],
  epilogue: ['Le jeton a payé le lit le soir de l’abandon supposé. La propriétaire était de service et son nom reste sur le livre des absents.',
    'The token paid for the bunk on the night of the supposed forfeit. Its owner was on duty and her name remains on the absentee ledger.']
}, [
  bout('import-blue-drone', 'pursuit', 'xt179-quarters', fragile,
    ['La veille bleue', 'Blue Watch'],
    ['Un point de vie, sans spéciaux. Interceptez le Drone à sa réception.', 'One hit point and no specials. Catch the Drone on landing.'],
    ['Une couchette reste occupée.', 'One berth remains occupied.']),
  bout('user-black-dome', 'pursuit', 'xt179-ship-habitation', sprint,
    ['Le jeton chaud', 'Warm Token'],
    ['Prenez le Dôme noir de vitesse en trente secondes.', 'Outmanoeuvre the Black Dome in thirty seconds.'],
    ['Un jeton frais paie la nuit.', 'A fresh token pays for the night.']),
  bout('import-synth-jerri-2', 'rival-lab', 'xt179-mess', silent,
    ['Le plateau', 'Meal Tray'],
    ['Sans spéciaux, battez Jerri ou tenez trente secondes au réfectoire.', 'Beat Jerri without specials or hold the mess for thirty seconds.'],
    ['La même main signe le repas.', 'The same hand signs for dinner.']),
  bout('user-phantera-black', 'pursuit', 'xt179-archives', lock,
    ['Le livre bleu', 'Blue Book'],
    ['Évitez la Phantera avant le retour du bond à vingt secondes.', 'Evade the Phantera until your leap returns at twenty seconds.'],
    ['Le livre déclare la locataire absente.', 'The ledger marks the tenant absent.'])
]);

const spiderAfe2 = record({
  id: 'spider-afe2', fighterId: 'afe2-spider', source: afe, sourceWork: 'Spider — adaptation',
  label: ['Spider AFE2 · Sous le tiroir', 'AFE2 Spider · Under the Drawer'], channel: ['La caisse des absents · 03', 'The Absentees’ Fund · 03'],
  prologue: ['Un rouleau de caisse a glissé derrière le meuble des arbitres. Le petit Spider de maintenance suit le papier entre les glissières.',
    'A till roll slipped behind the arbitrators’ cabinet. A small maintenance Spider follows the paper between the runners.'],
  epilogue: ['La bande conserve le premier reçu signé du cabinet. Une agrafe retient cinq autres talons du même montant.',
    'The tape holds the office’s first signed receipt. A staple binds five more stubs for the same amount.']
}, [
  bout('mechanoid', 'rival-lab', 'xt193-robotics-theater', sprint,
    ['Les glissières', 'Drawer Runners'],
    ['Esquivez le Mechanoid dans les manches de trente secondes.', 'Dodge the Mechanoid in thirty-second rounds.'],
    ['Le papier dépasse de la glissière.', 'Paper sticks out of the runner.']),
  bout('synth-tecsek', 'rival-lab', 'xt179-workshop', rush,
    ['Le rouleau coincé', 'Jammed Roll'],
    ['Gardez vos distances avant le retour de la ruée pour dix secondes.', 'Keep away until your dash returns for ten seconds.'],
    ['Un premier talon se déroule.', 'The first stub unrolls.']),
  bout('xenoborg', 'rival-lab', 'xt179-vehicle-bay', hold,
    ['Les cinq talons', 'Five Stubs'],
    ['Battez le Xenoborg ou restez en mouvement trente secondes.', 'Beat the Xenoborg or stay on the move for thirty seconds.'],
    ['Cinq autres talons suivent le premier.', 'Five more stubs follow the first.']),
  bout('mecha-2', 'rival-lab', 'xt198-covenant-maintenance-workshop', duel,
    ['Le premier reçu', 'First Receipt'],
    ['Profitez de votre ruée pour éviter l’allonge du Mecha II.', 'Use your dash to avoid Mecha II’s reach.'],
    ['Le cabinet a signé le reçu.', 'The office signed the receipt.'])
]);

const acidLurker = record({
  id: 'acid-lurker', fighterId: 'acid-lurker', source: roster, sourceWork: 'Lurker — variante acide',
  label: ['Lurker acide · Les chiffres pâles', 'Acid Lurker · Faded Figures'], channel: ['La caisse des absents · 04', 'The Absentees’ Fund · 04'],
  prologue: ['La pluie acide a effacé le total des reçus. Le Lurker reprend dans MIRE le trajet des talons avant leur passage en fonderie.',
    'Acid rain washed the total off the receipts. The Lurker retraces the stubs in MIRE before their trip through the foundry.'],
  epilogue: ['Les copies sous carbone gardent six montants égaux. Leur somme correspond au prélèvement du cabinet sur les familles du quai.',
    'The carbon copies preserve six equal amounts. Their sum matches the office’s levy on the dock families.']
}, [
  bout('acid-runner', 'pursuit', 'xt194-fiorina-tunnels', close,
    ['Les traces humides', 'Wet Prints'],
    ['Sans spéciaux, bloquez le Runner à la sortie du tunnel.', 'Block the Runner at the tunnel exit without specials.'],
    ['Le premier talon reste humide.', 'The first stub is still wet.']),
  bout('acid-boiler', 'rival-lab', 'xt192-fury161-leadworks', duel,
    ['Le bord brûlé', 'Scorched Edge'],
    ['Attendez le recul du Boiler pour trancher de près.', 'Slash at close range as the Boiler steps back.'],
    ['Un bord révèle du papier carbone.', 'One edge reveals carbon paper.']),
  bout('acid-combat-synth', 'rival-lab', 'xt179-morgue', late,
    ['Le double carbone', 'Carbon Copy'],
    ['Battez le synthétique ou tenez trente secondes. Les spéciaux reviennent à vingt.', 'Beat the synthetic or last thirty seconds. Specials return at twenty.'],
    ['Le carbone restitue les six montants.', 'The carbon restores all six amounts.']),
  bout('acid-queen', 'hive', 'xt179-bioforge', quick,
    ['La retenue', 'Deduction'],
    ['Sans spéciaux, entrez sous la garde de la Reine en trente secondes.', 'Get inside the Queen’s guard in thirty seconds without specials.'],
    ['Le total rejoint la retenue du cabinet.', 'The total matches the office deduction.'])
]);

const engineerBehemot = record({
  id: 'engineer-behemot', fighterId: 'import-engineer-behemotsuit', source: imports, sourceWork: 'Engineer — Armure Behemot — adaptation',
  label: ['Engineer Behemot · Le coffre des témoins', 'Behemot Engineer · Witness Safe'], channel: ['La caisse des absents · 05', 'The Absentees’ Fund · 05'],
  prologue: ['Le cabinet réclame les reçus pour les classer. Une assesseure engage le Behemot afin de laisser le coffre des témoins ouvert jusqu’à la copie du dernier talon.',
    'The office demands the receipts for filing. An assessor enters the Behemot to keep the witness safe open until the last stub is copied.'],
  epilogue: ['Six doubles partent chez les familles. Le coffre ne contient plus que les originaux et une consigne de virement pour le prochain quart.',
    'Six copies go to the families. Only the originals and a transfer order for the next shift remain in the safe.']
}, [
  bout('import-engineer-battlesuit', 'containment', 'xt192-planet4-necropolis', duel,
    ['Le couvercle', 'Safe Lid'],
    ['Attendez que l’armure de combat s’approche pour frapper en taille.', 'Wait for the battle suit to approach before slashing.'],
    ['Le coffre contient les originaux.', 'The safe holds the originals.']),
  bout('import-xeno-spacejokeygiant', 'hive', 'xt192-ataegina-mountain-hold', silent,
    ['Le géant de garde', 'Giant on Watch'],
    ['Sans spéciaux, battez le géant ou tenez trente secondes.', 'Beat the giant without specials or last thirty seconds.'],
    ['Les familles reçoivent les premiers doubles.', 'Families receive the first copies.']),
  bout('import-engineer-spacejokey', 'containment', 'xt196-bouvet-pyramid-entrance', quick,
    ['Le sixième double', 'Sixth Copy'],
    ['Prenez l’avantage sur le pilote sans spéciaux en trente secondes.', 'Build a lead over the pilot without specials in thirty seconds.'],
    ['Le sixième double quitte le coffre.', 'The sixth copy leaves the safe.']),
  bout('import-engineer-armorsuit', 'containment', 'xt179-planet-ruins', long,
    ['L’ordre permanent', 'Standing Order'],
    ['Ménagez votre endurance contre l’Engineer durant cette longue manche.', 'Pace your stamina against the Engineer during this long round.'],
    ['Un prochain virement est déjà prévu.', 'Another transfer is already scheduled.'])
]);

const trexQueen = record({
  id: 'trex-queen', fighterId: 'user-trex-queen', source: roster, sourceWork: 'TRex Queen — référence utilisateur',
  label: ['TRex Queen · Le siège des familles', 'TRex Queen · Family Seat'], channel: ['La caisse des absents · 06', 'The Absentees’ Fund · 06'],
  prologue: ['Le cabinet offre une seule place à six familles. Elles choisissent ensemble la TRex Queen pour défendre leurs reçus depuis ce siège.',
    'The office offers one seat to six families. They choose TRex Queen together to defend their receipts from that seat.'],
  epilogue: ['La représentante dépose les six reçus devant la galerie. La caisse doit attendre la fin de la séance avant de payer les arbitres.',
    'The representative lays all six receipts before the gallery. The fund must wait until the hearing ends to pay the arbitrators.']
}, [
  bout('user-trex-king', 'hive', 'xt179-arrival', lock,
    ['Le fauteuil unique', 'Single Chair'],
    ['Tenez le King au bout de votre portée pendant les vingt secondes sans spéciaux.', 'Hold the King at full reach during the twenty seconds without specials.'],
    ['Un seul fauteuil attend six familles.', 'One chair waits for six families.']),
  bout('import-xeno-titan-queen-nolegs', 'hive', 'xt194-auriga-nursery', close,
    ['Les six rubans', 'Six Ribbons'],
    ['Sans spéciaux, parez la Reine Titan avant de reprendre le centre.', 'Parry the Titan Queen without specials before retaking the centre.'],
    ['Six rubans désignent la représentante.', 'Six ribbons name the representative.']),
  bout('import-blue-queen', 'hive', 'xt194-lv426-egg-hold', hold,
    ['Le silence de la galerie', 'Gallery Silence'],
    ['Battez la Reine bleue ou tenez trente secondes à distance.', 'Beat the Blue Queen or keep away for thirty seconds.'],
    ['Le cabinet réclame le prochain paiement.', 'The office calls for its next payment.']),
  bout('drive-v123-creature-aliens-queen-mobile', 'hive', 'xt190-executive-gallery', duel,
    ['La séance prolongée', 'Extended Hearing'],
    ['Repoussez la Reine mobile avec la queue avant son approche.', 'Use the tail to check the mobile Queen’s advance.'],
    ['Le paiement attend la fin de séance.', 'Payment waits for the hearing to end.'])
]);

const rhinoUser = record({
  id: 'rhino-user', fighterId: 'user-rhino', source: roster, sourceWork: 'Xeno-Rhino — référence utilisateur',
  label: ['Xeno-Rhino · Les portes du recours', 'Xeno-Rhino · Appeal Gates'], channel: ['Le droit de réponse · 01', 'Right of Reply · 01'],
  prologue: ['Le greffe accepte un recours à condition que les deux sœurs se présentent ensemble. Un pilote de quai prête son Rhino pour leur obtenir deux laissez-passer.',
    'The clerk will hear an appeal if both sisters appear together. A dock pilot lends his Rhino to secure two passes for them.'],
  epilogue: ['Les deux laissez-passer portent des couleurs différentes. Le pilote obtient que les deux portes donnent sur la même salle.',
    'The passes carry different colours. The pilot arranges for both gates to open onto the same room.']
}, [
  bout('drive-v123-neca-rhino-kenner-orange-v14', 'hive', 'xt192-lethe-dead-hills', sprint,
    ['La porte orange', 'Orange Gate'],
    ['Interceptez le Rhino orange en trente secondes par manche.', 'Intercept the orange Rhino in thirty seconds per round.'],
    ['Le premier laissez-passer est orange.', 'The first pass is orange.']),
  bout('drive-v123-neca-rhino-kenner-version2-blue-v14', 'hive', 'xt192-lethe-berkleys-docks', duel,
    ['La porte bleue', 'Blue Gate'],
    ['Chargez le modèle bleu dès la fin de sa course.', 'Ram the blue model as its run ends.'],
    ['La seconde porte donne sur le quai.', 'The second gate opens onto the dock.']),
  bout('import-game-dd-wy-commando', 'rival-lab', 'xt192-lethe-pioneer-station', silent,
    ['Le cordon', 'Cordon'],
    ['Sans spéciaux, battez le commando ou tenez trente secondes.', 'Beat the commando without specials or last thirty seconds.'],
    ['Le cordon sépare les deux files.', 'The cordon divides the queues.']),
  bout('import-game-dd-guardian', 'rival-lab', 'xt192-otago-flight-deck', lock,
    ['Le même pont', 'Same Deck'],
    ['Attendez le retour de la charge à vingt secondes pour repousser le Guardian.', 'Wait for your ram at twenty seconds to push the Guardian back.'],
    ['Les deux files se rejoignent enfin.', 'The two queues finally meet.'])
]);

const runnerDog = record({
  id: 'runner-dog', fighterId: 'drive-v123-creature-alien3-runner', source: drive, sourceWork: 'Runner — Dog Alien — Altered',
  label: ['Runner canin · Le sentier du retour', 'Dog Runner · Return Trail'], channel: ['Le droit de réponse · 02', 'Right of Reply · 02'],
  prologue: ['Un témoin de la première audience connaît un raccourci jusqu’au quai. Le Runner canin suit ses empreintes pour ramener les retardataires avant l’appel.',
    'A witness from the first hearing knows a shortcut to the dock. The Dog Runner follows the tracks to bring the late arrivals back before roll call.'],
  epilogue: ['Le témoin revient avec le registre du premier trajet. Il reste six lignes libres pour les noms que la tablette avait effacés.',
    'The witness returns with the first journey’s register. Six blank lines remain for the names the tablet erased.']
}, [
  bout('armored-runner', 'pursuit', 'xt192-jacksons-star-street', close,
    ['Les pavés', 'Paving Stones'],
    ['Sans bond, prenez le Runner blindé de vitesse.', 'Outpace the Armoured Runner without a leap.'],
    ['Les empreintes traversent la rue.', 'The tracks cross the street.']),
  bout('stalker-arcade', 'pursuit', 'xt192-bg386-freya-prospect', rush,
    ['Le détour', 'Detour'],
    ['Évitez le Stalker avant les dix dernières secondes avec spéciaux.', 'Evade the Stalker until specials return for the final ten seconds.'],
    ['Le détour rejoint une voie libre.', 'The detour reaches an open lane.']),
  bout('user-red-horned', 'hive', 'xt196-fiorina-evac-shore', hold,
    ['Les retardataires', 'Late Arrivals'],
    ['Battez le Cornu rouge ou tenez trente secondes sur la rive.', 'Beat the Red Horned rival or hold the shore for thirty seconds.'],
    ['Les six retardataires embarquent.', 'Six late arrivals board.']),
  bout('mire-v209-bigchap', 'hive', 'xt192-lv426-atmosphere-hive', duel,
    ['Les lignes libres', 'Blank Lines'],
    ['Bondissez après la frappe du premier spécimen pour passer sa garde.', 'Leap after the first specimen strikes to clear its guard.'],
    ['Le registre offre six lignes libres.', 'The register has six blank lines.'])
]);

const huntsmanAfe2 = record({
  id: 'huntsman-afe2', fighterId: 'afe2-huntsman', source: afe, sourceWork: 'Huntsman — interprétation',
  label: ['Huntsman AFE2 · Le fond de la salle', 'AFE2 Huntsman · Back of the Room'], channel: ['Le droit de réponse · 03', 'Right of Reply · 03'],
  prologue: ['Les familles au dernier rang ne voient pas le pupitre. Un opérateur teste avec le Huntsman le signal lumineux qui donnera la parole au dernier rang.',
    'Families in the back row cannot see the lectern. An operator chooses the Huntsman to check the light that will grant the floor from the rear.'],
  epilogue: ['Le signal atteint le dernier rang. Chaque famille dispose désormais de la même lumière que les arbitres pour demander une correction.',
    'The signal reaches the back row. Each family now has the same light as the arbitrators to request a correction.']
}, [
  bout('synth-sniper', 'rival-lab', 'xt179-hangar', duel,
    ['Le repère lointain', 'Distant Marker'],
    ['Restez à portée de votre impulsion face au tireur.', 'Stay within pulse range against the sniper.'],
    ['Le pupitre disparaît derrière la foule.', 'The lectern vanishes behind the crowd.']),
  bout('drive-v123-afe-spitter', 'rival-lab', 'xt192-new-siam-crash-site', close,
    ['Le fanion', 'Pennant'],
    ['Sans spéciaux, approchez le Spitter entre deux attaques.', 'Approach the Spitter between attacks without specials.'],
    ['Un fanion dépasse de la foule.', 'A pennant rises above the crowd.']),
  bout('afe2-spider', 'rival-lab', 'xt192-lv1201-forward-facility', lockedHold,
    ['La minute d’essai', 'Trial Minute'],
    ['Battez le Spider ou tenez une minute. Impulsion disponible à vingt secondes.', 'Beat the Spider or last a minute. Pulse returns at twenty seconds.'],
    ['Le dernier rang répond à la lumière.', 'The back row answers the light.']),
  bout('combat-synth', 'rival-lab', 'xt179-cic', sudden,
    ['La touche unique', 'Single Touch'],
    ['Un point de vie chacun. Utilisez la distance avant la première touche.', 'One hit point each. Make use of distance before the first touch.'],
    ['Les familles obtiennent le même signal.', 'The families receive the same signal.'])
]);

const engineerOpen = record({
  id: 'engineer-open', fighterId: 'import-engineer-suit-open', source: imports, sourceWork: 'Engineer — Combinaison ouverte — adaptation',
  label: ['Engineer à visage découvert · La vraie voix', 'Open Suit Engineer · True Voice'], channel: ['Le droit de réponse · 04', 'Right of Reply · 04'],
  prologue: ['L’aînée refuse de parler derrière une vitre. L’Engineer à visage découvert teste le pupitre à sa hauteur, sans passer par le relais de formation.',
    'The elder sister refuses to speak behind glass. The Open Suit Engineer tests the lectern at her height, bypassing the training relay.'],
  epilogue: ['Les deux sœurs essaient le micro à tour de rôle. Cette fois, le greffe entend une fin de phrase avant de changer de nom.',
    'The sisters take turns testing the microphone. This time the clerk hears the end of a sentence before changing names.']
}, [
  bout('import-game-dd-synthetic', 'containment', 'xt192-nostromo-galley', lock,
    ['Le pupitre bas', 'Low Lectern'],
    ['Parez le synthétique pendant les vingt secondes sans charge.', 'Parry the synthetic during the twenty seconds without a ram.'],
    ['Le pupitre descend à hauteur des sœurs.', 'The lectern lowers to the sisters’ height.']),
  bout('import-wy-apesuit', 'containment', 'xt194-nostromo-hypersleep', fragile,
    ['La vitre levée', 'Raised Glass'],
    ['Un point de vie sans spéciaux. Attendez une ouverture nette.', 'One hit point without specials. Wait for a clear opening.'],
    ['La vitre laisse passer la voix.', 'The glass lets the voice through.']),
  bout('import-wy-covenant-david', 'rival-lab', 'xt194-narcissus-cabin', late,
    ['La voix directe', 'Direct Voice'],
    ['Battez David ou tenez trente secondes. Charge disponible à vingt secondes.', 'Beat David or last thirty seconds. Ram after twenty seconds.'],
    ['Le relais de formation reste éteint.', 'The training relay stays dark.']),
  bout('import-engineer-mala-kak', 'containment', 'xt196-nostromo-bridge', duel,
    ['La phrase entière', 'Whole Sentence'],
    ['Ripostez au Mala’kak après son premier engagement.', 'Counter the Mala’kak after the first exchange.'],
    ['Le nom change en fin de phrase.', 'The name changes at the sentence end.'])
]);

const blackFin = record({
  id: 'black-fin', fighterId: 'user-black-fin', source: admissions, sourceWork: 'Quadrupède à nageoire noire — référence 24',
  label: ['Nageoire noire · Le quai à marée haute', 'Black Fin · High Tide Dock'], channel: ['Le droit de réponse · 05', 'Right of Reply · 05'],
  prologue: ['Le registre doit atteindre Orsay avant la marée. Une navigatrice choisit le quadrupède à nageoire noire pour gagner le dernier passage jusqu’aux dockers.',
    'The register must reach Orsay before the tide. A navigator picks the black-finned quadruped to win the last crossing to the dockers.'],
  epilogue: ['Le quart d’Orsay reçoit le registre et le lit à voix haute. Six familles peuvent enfin répondre depuis le quai, devant leurs collègues.',
    'The Orsay shift receives the register and reads it aloud. Six families can finally answer from the dock in front of their colleagues.']
}, [
  bout('cryo-dust-runner', 'pursuit', 'xt179-planet-surface', sprint,
    ['La poussière saline', 'Salt Dust'],
    ['Dépassez le Runner de poussière en trente secondes.', 'Outrun the Dust Runner in thirty seconds.'],
    ['Le vent annonce la marée.', 'The wind announces the tide.']),
  bout('cryo-caravan-stalker', 'hive', 'xt192-earth-war-city', close,
    ['Le chenal', 'Channel'],
    ['Sans spéciaux, laissez le Stalker manquer son bond.', 'Let the Stalker miss its leap without specials.'],
    ['Un chenal reste ouvert.', 'One channel remains open.']),
  bout('cryo-joe', 'containment', 'xt193-freight-flight-deck', hold,
    ['La passerelle', 'Gangway'],
    ['Battez le Joe cryo ou défendez la passerelle trente secondes.', 'Beat the Cryo Joe or defend the gangway for thirty seconds.'],
    ['Le registre monte à bord.', 'The register comes aboard.']),
  bout('cryo-combat-synth', 'rival-lab', 'xt254-orsay', rush,
    ['Les voix d’Orsay', 'Voices of Orsay'],
    ['Gardez votre élan jusqu’au retour du bond pour les dix dernières secondes.', 'Keep momentum until your leap returns for the final ten seconds.'],
    ['Les dockers lisent les six noms.', 'The dockers read the six names.'])
]);

const renaissance = record({
  id: 'renaissance', fighterId: 'user-renaissance', source: admissions, sourceWork: 'Expérience Renaissance — référence 61',
  label: ['Expérience Renaissance · L’appel nominal', 'Renaissance Experiment · Roll Call'], channel: ['Le droit de réponse · 06', 'Right of Reply · 06'],
  prologue: ['ARBITER propose de remplacer les six réponses par une voix modèle. Les sœurs engagent l’Expérience Renaissance pour obtenir la lecture de chaque nom en personne.',
    'ARBITER offers to replace six replies with a model voice. The sisters enter the Renaissance Experiment to have each name read in person.'],
  epilogue: ['Six voix distinctes répondent au greffe. La première somme revient au quai. Les sœurs inscrivent le jour du prochain appel au dos de la tablette.',
    'Six distinct voices answer the clerk. The first payment returns to the dock. The sisters write the next hearing date on the back of the tablet.']
}, [
  bout('mire-v210-scorched', 'pursuit', 'xt179-cryo', duel,
    ['La voix modèle', 'Model Voice'],
    ['Frappez en taille après la réception de Scorched.', 'Slash after Scorched lands.'],
    ['La même voix répond à chaque nom.', 'The same voice answers every name.']),
  bout('drive-v123-creature-romulus-offspring', 'hive', 'xt194-renaissance-zero-g', close,
    ['Les deux réponses', 'Two Replies'],
    ['Sans spéciaux, parez l’Offspring et revenez au centre.', 'Parry the Offspring without specials and return to centre.'],
    ['Les deux sœurs répondent séparément.', 'The sisters answer separately.']),
  bout('drive-v123-creature-resurrection-newborn-v2', 'hive', 'xt192-auriga-clone-laboratory', silent,
    ['Les six voix', 'Six Voices'],
    ['Battez le Newborn ou tenez trente secondes sans spéciaux.', 'Beat the Newborn or last thirty seconds without specials.'],
    ['Les six voix entrent au registre.', 'Six voices enter the register.']),
  bout('user-flesh-experiment', 'rival-lab', 'xt190-evidence-stack', long,
    ['La première restitution', 'First Refund'],
    ['Gardez de l’endurance pour le dernier échange face à l’autre expérience.', 'Save stamina for the last exchange against the other experiment.'],
    ['Le premier versement revient aux familles.', 'The first payment returns to the families.'])
]);

// Definition order is the order used by the native picker and the four strands.
export const XENO_TRIALS_NEW_CHARACTER_ROUTES_V257 = Object.freeze([
  joeTactical, phanteraBlack, engineerArmor, pathogenPopper, armoredJoe, trexKing,
  boneRaptor, synthDetonator, cryoReefStalker, engineerMalakak, pathogenRunner, bulwarkAfe2,
  brute, chameleonIi, spiderAfe2, acidLurker, engineerBehemot, trexQueen,
  rhinoUser, runnerDog, huntsmanAfe2, engineerOpen, blackFin, renaissance
]);
export const XENO_TRIALS_CHARACTER_ROUTES_V257 = Object.freeze([
  ...XENO_TRIALS_CHARACTER_ROUTES_V256, ...XENO_TRIALS_NEW_CHARACTER_ROUTES_V257
]);
export const XENO_TRIALS_ECHO_GROUPS_V257 = Object.freeze([
  strand('voice', ['La voix empruntée', 'Borrowed Voice'],
    ['La greffière restitue la phrase entière. « Je cède la parole à ma sœur. » ARBITER avait enregistré un abandon au milieu de la phrase.',
    'The clerk restores the whole sentence. “I yield the floor to my sister.” ARBITER had recorded a forfeit halfway through.'],
    XENO_TRIALS_NEW_CHARACTER_ROUTES_V257.slice(0, 6)),
  strand('relay', ['Le relais dormant', 'Sleeping Relay'],
    ['À chaque relève, le relais des exercices rejouait le même abandon dans six secteurs. Le quart de nuit débranche le haut-parleur et garde la bande.',
    'At every shift change the training relay replayed the same forfeit across six sectors. The night shift disconnects the speaker and keeps the tape.'],
    XENO_TRIALS_NEW_CHARACTER_ROUTES_V257.slice(6, 12)),
  strand('ledger', ['La caisse des absents', 'The Absentees’ Fund'],
    ['La caisse versait les parts confisquées au cabinet des arbitres. Les six reçus signés permettent aux familles de faire suspendre le prochain versement.',
    'The fund paid confiscated shares to the arbitrators’ office. Six signed receipts let the families stop the next payment.'],
    XENO_TRIALS_NEW_CHARACTER_ROUTES_V257.slice(12, 18)),
  strand('appeal', ['Le droit de réponse', 'Right of Reply'],
    ['La présidente rend le micro aux deux sœurs. Elles proposent un appel nominal devant le quai entier. Chaque famille pourra contester son relevé.',
    'The chair hands the microphone back to the sisters. They move for a roll call before the entire dock. Every family may challenge its record.'],
    XENO_TRIALS_NEW_CHARACTER_ROUTES_V257.slice(18, 24))
]);

export const XENO_TRIALS_CHARACTER_ROUTE_SERIES_V257 = indexRouteSeries({
  branch: XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V257, key: 'characterRoutesClearedV257',
  additions: XENO_TRIALS_NEW_CHARACTER_ROUTES_V257, previousView: getXenoTrialsCharacterRouteViewV256,
  previousChapter: resolveXenoTrialsCharacterRouteChapterV256
});
export const {
  clears: normalizeXenoTrialsCharacterRouteClearsV257,
  chapter: resolveXenoTrialsCharacterRouteChapterV257
} = XENO_TRIALS_CHARACTER_ROUTE_SERIES_V257;
export function getXenoTrialsCharacterRouteViewV257(id, modes) {
  const current = XENO_TRIALS_CHARACTER_ROUTE_SERIES_V257.view(id, modes);
  if (!current?.completed) return current;
  const group = XENO_TRIALS_ECHO_GROUPS_V257.find(item => item.routeIds.includes(id));
  if (!group) return current;
  const files = normalizeXenoTrialsCharacterRouteClearsV257(modes?.characterRoutesClearedV257);
  const count = group.routeIds.filter(routeId => files[routeId]?.length === current.chapters.length).length;
  const complete = count === group.routeIds.length;
  const indicator = `${count}/${group.routeIds.length}`;
  return { ...current,
    epilogue: current.epilogue + ' ' + (complete ? group.conclusion : group.title + ' · ' + indicator),
    epilogueEn: current.epilogueEn + ' ' + (complete ? group.conclusionEn : group.titleEn + ' · ' + indicator)
  };
}
