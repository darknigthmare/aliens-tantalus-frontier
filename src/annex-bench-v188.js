// V188 spec 016 — annex campaign 5 « Le banc d’essai » (bible §18): data only.
// Titles, places, givers, objectives, cinematics and endings come from §18.1-§18.10; briefings, steps, values and lines
// are [PROPOSÉ]. 1.4, 3.2, 3.3 and 3.6 are existing chapters (Mire Archive 001, Protocol Z-110, A.T.A.X.-Q, Talos):
// identifier, world and free access unchanged.
// Fidelity (no « 1:1 »): the company treats colonists as potential hosts and signs for it (Alien, 1979; Aliens, 1986);
// sleeping passengers implanted without their knowledge (Aliens, 1986; Alien 3, 1992).
import { tx, look, hold, reach, escort, defend, clear, choice, phase, back, campaignWriterV188, fx } from './annex-mission-kit-v188.js';

const PLACES = Object.freeze({
  1: Object.freeze({ worldId: 'world-26-mire-9', name: tx('MIRE-9|MIRE-9') }),
  2: Object.freeze({ worldId: 'world-72-bonne-esperance', name: tx('Bonne-Espérance|Bonne-Espérance') }),
  3: Object.freeze({ worldId: 'world-32-khepri-forge', name: tx('Khepri Forge|Khepri Forge') })
});
const DRONE = 'enemy-004-drone-big-chap', WARRIOR = 'enemy-005-warrior', RUNNER = 'enemy-006-runner', KSERIES = 'enemy-020-k-series-yellow-xenomorph',
  RIPPER = 'enemy-023-atarax-ripper', COMMANDO = 'enemy-043-weyland-yutani-commando', CONTROLLER = 'enemy-047-atarax-controller', JOE = 'enemy-041-working-joe';
const m = campaignWriterV188('bench', PLACES), a1 = m(1), a2 = m(2), a3 = m(3);

const missions = [
  a1('bench-1-1-calme', '1.1', 'Une colonie trop calme|Too Quiet a Colony', 'defend the colony', 'colony', 'tension',
    'Répondre à une balise de MIRE-9. Les colons accueillent les Marines avec méfiance. Tout semble normal, sauf que les rues changent de forme la nuit.|Answer a beacon from MIRE-9. The colonists greet the Marines with suspicion. Everything seems normal, except that the streets change shape at night.',
    'Rook (radio) : « Ma carte a douze minutes. Elle est déjà fausse. »|Rook (radio): "My map is twelve minutes old. It is already wrong."',
    'Une colonne a compté ses pas jusqu’au puits, tous les matins, pendant un an. Trois cents pas. Ce matin : trois cent quarante.|A colonist counted the steps to the well, every morning, for a year. Three hundred steps. This morning: three hundred and forty.',
    { roster: [DRONE], art: 'maze', phases: [
      phase('walk', 'Traverser la colonie|Cross the colony', [look('sign', .18, 'LIRE LA PLAQUE DE RUE|READ THE STREET SIGN', '« Rue 4 ». La suivante s’appelle aussi « Rue 4 ».|"Street 4". The next one is also called "Street 4".'), look('seam', .38, 'EXAMINER LE PIED DU MUR|EXAMINE THE FOOT OF THE WALL', 'Le mur ne touche pas le sol. Il y a un rail, graissé de frais.|The wall does not touch the ground. There is a rail, freshly greased.'), look('beacon', .62, 'COUPER LA BALISE|SWITCH OFF THE BEACON', 'Personne ici n’a lancé d’appel. La balise s’est allumée toute seule.|Nobody here sent a call. The beacon came on by itself.')]),
      phase('night', 'Défendre la place à la tombée de la nuit|Defend the square at nightfall', [defend('square', .5, 45, 'L’aube. Les murs ont repris leur place. Presque.|Dawn. The walls are back in place. Almost.')], [8, 4, 5]), back()] }),
  a1('bench-1-2-murs', '1.2', 'Les murs bougent|The Walls Move', 'rescue survivors', 'colony', 'horror',
    'Les murs mobiles se referment et isolent un quartier ; des organismes y sont lâchés. Guider les colons hors du labyrinthe.|The moving walls close in and isolate a district; organisms are released into it. Guide the colonists out of the maze.',
    'Asha Mbaye (radio) : « Ils viennent de sonner le couvre-feu. Il est midi. »|Asha Mbaye (radio): "They have just sounded the curfew. It is noon."',
    'Un haut-parleur a dit « Scénario treize, terminé » avant de se couper. Tout le monde l’a entendu.|A loudspeaker said "Scenario thirteen, complete" before cutting out. Everyone heard it.',
    { roster: [DRONE, RUNNER], env: { walls: [[.32, 'gate'], [.52], [.66]] }, art: 'maze', phases: [
      phase('in', 'Rejoindre le quartier isolé|Reach the isolated district', [hold('gate', .32, 4, 'BLOQUER LE MUR|JAM THE WALL', 'Le mur force contre la cale. Il tient.|The wall strains against the wedge. It holds.'), reach('people-found', .76, 'Cinq colons, dos à dos, au milieu d’une rue sans issue.|Five colonists, back to back, in the middle of a dead-end street.')], [13, 3, 6]),
      phase('out', 'Guider les colons vers la sortie|Guide the colonists out', [escort('people', .76, .1, 5, 'Ils sont dehors. Derrière eux, la rue se referme.|They are out. Behind them, the street closes.')], [9, 4, 5]), back()] }),
  a1('bench-1-3-observation', '1.3', 'La salle d’observation|The Observation Room', 'recover black-box data', 'ship', 'tension',
    'Trouver la salle de contrôle cachée sous la colonie : des écrans, des fiches sur chaque colon, des scénarios numérotés.|Find the control room hidden beneath the colony: screens, a file on every colonist, numbered scenarios.',
    'BISHOP-9 (radio) : « La ventilation dessert un étage qui n’est sur aucun plan. Quelqu’un y respire. »|BISHOP-9 (radio): "The ventilation serves a floor that is on no plan. Someone is breathing down there."',
    'Quarante scénarios. Treize sont cochés. Le quatorzième porte une date : après-demain.|Forty scenarios. Thirteen are ticked. The fourteenth has a date: the day after tomorrow.',
    { roster: [COMMANDO, JOE], env: { stop: true }, art: 'screens', phases: [
      phase('down', 'Descendre sous la colonie|Go down beneath the colony', [hold('duct', .26, 4, 'OUVRIR LA TRAPPE|OPEN THE HATCH', 'De l’air tiède, et une odeur de café.|Warm air, and a smell of coffee.')], [15, 2, 8]),
      phase('room', 'Fouiller la salle d’observation|Search the observation room', [look('wall', .54, 'REGARDER LES ÉCRANS|LOOK AT THE SCREENS', 'Soixante chambres. Soixante lits. Chacun a un numéro.|Sixty bedrooms. Sixty beds. Each has a number.'), hold('files', .72, 5, 'COPIER LES FICHES|COPY THE FILES', '« Seuil de panique. Attachement. Valeur d’hôte. »|"Panic threshold. Attachment. Host value."')], [11, 3, 5]),
      phase('key', 'Trouver la commande des murs|Find the wall control', [look('lock', .86, 'EXAMINER LA CONSOLE DES MURS|EXAMINE THE WALL CONSOLE', 'Elle demande une clé que seul le modèle « Nostromo » délivre.|It demands a key that only the "Nostromo" model provides.')]), back()] }),
  a1('bench-1-5-ouvrir', '1.5', 'Ouvrir les murs|Open the Walls', 'escort a colony convoy', 'colony', 'action',
    'Bloquer les murs mobiles et évacuer toute la colonie vers le Tantalus et Asphodèle.|Lock the moving walls and evacuate the whole colony to the Tantalus and Asphodèle.',
    'Mara Vega (radio) : « La clé ouvre tout, d’un coup. Les gens et le reste. Soyez prêts. »|Mara Vega (radio): "The key opens everything at once. The people, and the rest. Be ready."',
    'MIRE-9 est vide. Les murs sont ouverts sur le désert. Une ligne du registre dit : prochain test, transport Bonne-Espérance.|MIRE-9 is empty. The walls stand open onto the desert. One line in the register reads: next test, transport Bonne-Espérance.',
    { roster: [DRONE, WARRIOR, RUNNER], env: { walls: [[.36, 'w1'], [.52, 'w2'], [.74, 'w2']] }, art: 'maze', phases: [
      phase('walls', 'Bloquer les murs ouverts|Lock the walls open', [hold('w1', .36, 4, 'BLOQUER LE SECTEUR 1|LOCK SECTOR 1', 'Secteur 1 ouvert.|Sector 1 open.'), hold('w2', .74, 4, 'BLOQUER LE SECTEUR 2|LOCK SECTOR 2', 'Secteur 2 ouvert. Au loin, des cris de joie, puis des cris.|Sector 2 open. In the distance, cheers, then screams.')], [11, 3, 5]),
      phase('convoy', 'Escorter la colonne|Escort the column', [escort('column', .74, 0, 5, 'La colonne embarque.|The column boards.')], [8, 4, 4]),
      phase('last', 'Couvrir le dernier départ|Cover the last departure', [defend('last', .1, 35, 'Le dernier transport décolle.|The last transport takes off.')], [6, 5, 2]), back()] }),
  a1('bench-a-fiches', { side: 'Asha Mbaye' }, 'Votre fiche|Your File', 'recover black-box data', 'ship', 'tension',
    'Asha trouve une fiche à son nom : la compagnie suivait aussi les liaisons coloniales. La récupérer avant l’effacement.|Asha finds a file in their name: the company was also tracking colonial liaisons. Recover it before it is wiped.',
    'Asha Mbaye (radio) : « Je veux la lire. Même si elle a raison. Surtout si elle a raison. »|Asha Mbaye (radio): "I want to read it. Even if it is right. Especially if it is right."',
    '« Empathie élevée. Utilisable. » Asha a encadré la page dans sa cabine.|"High empathy. Usable." Asha has framed the page in their cabin.',
    { roster: [COMMANDO, JOE], env: { stop: true }, art: 'screens', phases: [
      phase('purge', 'Arrêter l’effacement|Stop the wipe', [hold('stop', .4, 4, 'COUPER L’EFFACEMENT|HALT THE WIPE', 'Effacement arrêté à 71 %.|Wipe halted at 71%.')], [12, 3, 6]),
      phase('file', 'Copier la fiche d’Asha|Copy Asha’s file', [hold('file', .78, 5, 'COPIER LA FICHE|COPY THE FILE', 'Fiche 0-417 : MBAYE, A.|File 0-417: MBAYE, A.')], [9, 3, 4]), back()] }),
  a1('bench-a-enfant', { side: 'Une colonne|A colonist' }, 'Le scénario 14|Scenario 14', 'rescue survivors', 'colony', 'horror',
    'Un enfant manque à l’appel : il est dans le quartier du prochain scénario.|A child is missing: he is in the district of the next scenario.',
    'Une colonne (radio) : « Il a neuf ans. Il connaît les murs mieux que nous. Il croit que c’est un jeu. »|A colonist (radio): "He is nine. He knows the walls better than we do. He thinks it is a game."',
    'L’enfant a dessiné le labyrinthe, de mémoire, avec les heures. Rook a demandé à garder le dessin.|The child drew the maze from memory, with the times. Rook asked to keep the drawing.',
    { roster: [DRONE], art: 'maze', phases: [
      phase('track', 'Suivre les marques de l’enfant|Follow the child’s marks', [look('chalk1', .26, 'LIRE LA MARQUE|READ THE MARK', 'Une étoile, et « 11 h 10 ».|A star, and "11:10".'), look('chalk2', .52, 'LIRE LA MARQUE|READ THE MARK', 'Une étoile, et « 11 h 20 ». Il est 11 h 18.|A star, and "11:20". It is 11:18.')], [15, 2, 9]),
      phase('hide', 'Rejoindre la cachette|Reach the hiding place', [hold('hide', .84, 3, 'OUVRIR LE COFFRE À JOUETS|OPEN THE TOY CHEST', '« Vous avez perdu, dit l’enfant. Vous faites trop de bruit. »|"You lose," says the child. "You make too much noise."')], [10, 3, 4]),
      phase('home', 'Ramener l’enfant|Bring the child back', [escort('child', .84, 0, 1, 'L’enfant est dans les bras de sa mère.|The child is in his mother’s arms.')], [9, 3, 5]), back()] }),
  a1('bench-a-palimpste', { side: 'DAVID-8R' }, 'Les archives|The Archives', 'recover black-box data', 'ship', 'horror',
    'Une liaison vers Palimpste, monde d’archives MIRE : récupérer d’anciens dossiers d’incidents.|A link to Palimpste, a world of MIRE archives: recover old incident files.',
    'DAVID-8R (radio) : « Ils n’ont pas archivé les morts. Ils ont archivé les réactions. »|DAVID-8R (radio): "They did not archive the dead. They archived the reactions."',
    'Chaque dossier se termine par la même phrase : « Protocole amélioré. » DAVID-8R les a classés par nombre de victimes.|Every file ends with the same sentence: "Protocol improved." DAVID-8R has sorted them by number of victims.',
    { roster: [DRONE, JOE], env: { stop: true }, art: 'archive', phases: [
      phase('stacks', 'Fouiller les rayonnages|Search the stacks', [hold('a1', .3, 3, 'PRENDRE LE DOSSIER 1|TAKE FILE 1', '« Remorqueur commercial, 2122. »|"Commercial towing vehicle, 2122."'), hold('a2', .56, 3, 'PRENDRE LE DOSSIER 2|TAKE FILE 2', '« Colonie de terraformation, 2179. »|"Terraforming colony, 2179."'), hold('a3', .82, 3, 'PRENDRE LE DOSSIER 3|TAKE FILE 3', '« Relais Cocyte, 2204. » Le dossier est encore ouvert.|"Cocyte relay, 2204." The file is still open.')], [14, 3, 7]), back()] }),
  a1('bench-l-quartier', { local: 'district' }, 'Défense de quartier|District Defence', 'defend the colony', 'colony', 'action', 'Tenir un quartier de MIRE-9 pendant un scénario.|Hold a MIRE-9 district during a scenario.', 'Le haut-parleur annonce un exercice. Les murs commencent à glisser.|The loudspeaker announces a drill. The walls begin to slide.', null,
    { roster: [DRONE, RUNNER], art: 'maze', phases: [phase('hold', 'Tenir le quartier|Hold the district', [defend('district', .5, 50, 'Le scénario s’arrête, faute de victimes.|The scenario stops, for want of victims.')], [7, 4, 4]), back()] }),
  a1('bench-l-disparus', { local: 'missing' }, 'Recherche de disparus|Search for the Missing', 'rescue survivors', 'colony', 'horror', 'Retrouver des colons perdus entre deux murs.|Find colonists lost between two walls.', 'Ils sont sortis chercher de l’eau. La rue n’est pas revenue.|They went out for water. The street did not come back.', null,
    { roster: [DRONE], art: 'maze', phases: [phase('find', 'Retrouver les colons|Find the colonists', [reach('lost-found', .8, 'Trois colons, assis contre un mur encore tiède.|Three colonists, sitting against a wall that is still warm.')], [15, 2, 8]), phase('out', 'Les ramener|Bring them back', [escort('lost', .8, 0, 3, 'Ils sont à bord.|They are aboard.')], [11, 3, 5]), back()] }),
  a1('bench-l-ouverture', { local: 'opening' }, 'Sceller une ouverture|Seal an Opening', 'seal the hive', 'colony', 'tension', 'Souder la trappe par où les organismes sont lâchés.|Weld the hatch the organisms are released through.', 'Une trappe s’ouvre sous le marché, toujours à la même heure.|A hatch opens under the market, always at the same hour.', null,
    { roster: [DRONE, RUNNER], art: 'maze', phases: [phase('weld', 'Souder la trappe|Weld the hatch', [hold('weld', .62, 7, 'SOUDER LA TRAPPE|WELD THE HATCH', 'La trappe est soudée.|The hatch is welded.')], [8, 4, 4]), back()] }),

  // —— Arc 2 · Bonne-Espérance: « Deux mille dormeurs » ——
  a2('bench-2-1-dort', '2.1', 'Le vaisseau qui dort|The Sleeping Ship', 'board a drifting vessel', 'ship', 'horror',
    'Abordage. Les baies d’hypersommeil sont intactes, les caissons fonctionnent. Seul l’équipage est absent.|Boarding. The hypersleep bays are intact, the capsules work. Only the crew is missing.',
    'Inez Harlow (radio) : « Deux mille personnes, et on entend les ventilateurs. Parlez bas. »|Inez Harlow (radio): "Two thousand people, and you can hear the fans. Keep your voices down."',
    'Deux mille caissons, deux mille respirations. Un tiers des voyants sont verts, les autres bleus. Le manuel ne connaît pas le vert.|Two thousand capsules, two thousand breaths. A third of the lights are green, the others blue. The manual has no green.',
    { roster: [DRONE], art: 'sleep', phases: [
      phase('bay', 'Traverser la baie d’hypersommeil|Cross the hypersleep bay', [look('pod', .22, 'ESSUYER LE GIVRE|WIPE THE FROST', 'Une famille, trois caissons, le même dessin collé à l’intérieur.|A family, three capsules, the same drawing taped inside.'), look('count', .44, 'LIRE LE COMPTEUR|READ THE COUNTER', '« Occupants : 2 000. Équipage éveillé : 0. »|"Occupants: 2,000. Crew awake: 0."')]),
      phase('mess', 'Fouiller le carré de l’équipage|Search the crew mess', [look('table', .68, 'EXAMINER LA TABLE|EXAMINE THE TABLE', 'Neuf assiettes. Quelqu’un a écrit « NE LES RÉVEILLEZ PAS » au mur.|Nine plates. Someone has written "DO NOT WAKE THEM" on the wall.'), hold('log', .84, 4, 'COPIER LE JOURNAL DE BORD|COPY THE SHIP’S LOG', 'Destination : Khepri Forge. Cap verrouillé.|Destination: Khepri Forge. Course locked.')], [18, 2, 8]), back()] }),
  a2('bench-2-2-verts', '2.2', 'Les caissons verts|The Green Capsules', 'rescue survivors', 'ship', 'horror',
    'Un tiers des caissons sont marqués en vert dans le registre. Ces colons portent un embryon, implanté pendant leur sommeil. Isoler la baie verte.|A third of the capsules are marked green in the register. These colonists carry an embryo, implanted while they slept. Isolate the green bay.',
    'Inez Harlow (radio) : « Vert veut dire « porteur ». Ils ont signé pour un voyage. »|Inez Harlow (radio): "Green means “carrier”. They signed up for a journey."',
    'Six cent soixante-sept noms. Inez les a tous lus à voix haute. Cela a pris la nuit.|Six hundred and sixty-seven names. Inez read them all aloud. It took all night.',
    { roster: [DRONE, RUNNER], art: 'sleep', phases: [
      phase('scan', 'Scanner trois caissons|Scan three capsules', [hold('s1', .24, 3, 'SCANNER LE CAISSON 0212|SCAN CAPSULE 0212', 'Deux battements. Un seul est humain.|Two heartbeats. Only one is human.'), hold('s2', .42, 3, 'SCANNER LE CAISSON 0655|SCAN CAPSULE 0655', 'Même résultat.|Same result.'), hold('s3', .6, 3, 'SCANNER LE CAISSON 1180|SCAN CAPSULE 1180', 'Même résultat. C’est un adolescent.|Same result. This one is a teenager.')], [18, 2, 9]),
      phase('seal', 'Isoler la baie verte|Isolate the green bay', [hold('seal', .8, 5, 'ABAISSER LA TEMPÉRATURE|LOWER THE TEMPERATURE', 'Le froid ralentit tout. Lui aussi.|The cold slows everything. That too.'), defend('cold', .72, 30, 'La baie verte est stable. Pour l’instant.|The green bay is stable. For now.')], [9, 3, 4]), back()] }),
  a2('bench-2-3-equipage', '2.3', 'L’équipage|The Crew', 'escape the quarantine', 'ship', 'action',
    'Retrouver l’équipage dans les ponts techniques : il a appris la vérité et s’est barricadé. Certains caissons verts ont commencé à éclore.|Find the crew in the technical decks: they learned the truth and barricaded themselves in. Some green capsules have begun to hatch.',
    'Une voix, à bout de souffle : « On les a entendus. Les caissons. De l’intérieur. »|A voice, out of breath: "We heard them. The capsules. From inside."',
    'Quatre membres d’équipage sur neuf. « On n’a pas osé les débrancher », dit l’un d’eux. « On n’a pas osé ne pas le faire non plus. »|Four crew members out of nine. "We didn’t dare unplug them," says one. "We didn’t dare not to, either."',
    { roster: [DRONE, RUNNER, WARRIOR], art: 'sleep', phases: [
      phase('decks', 'Descendre aux ponts techniques|Go down to the technical decks', [reach('barricade', .74, 'Une barricade de couchettes. Des yeux derrière.|A barricade of bunks. Eyes behind it.')], [11, 3, 5]),
      phase('hatch', 'Repousser l’éclosion|Push back the hatching', [clear('hatch', .68, 5, 'Les cris s’arrêtent. Ceux des caissons aussi.|The screams stop. So do those from the capsules.')]),
      phase('out', 'Ramener l’équipage|Bring the crew back', [escort('crew', .74, 0, 4, 'L’équipage est au dropship.|The crew is at the dropship.')], [9, 4, 5]), back()] }),
  a2('bench-2-4-cap', '2.4', 'Changer de cap|Change of Course', 'hold the extraction zone', 'ship', 'action',
    'Reprendre la passerelle et dérouter le Bonne-Espérance. Défendre la passerelle pendant le calcul de trajectoire.|Retake the bridge and divert the Bonne-Espérance. Defend the bridge during the trajectory calculation.',
    'Rook (radio) : « Le pilote automatique refuse poliment. Donnez-moi une minute et une porte fermée. »|Rook (radio): "The autopilot refuses, politely. Give me a minute and a closed door."',
    'Le Bonne-Espérance change de cap. Deux mille personnes n’en sauront rien avant leur réveil.|The Bonne-Espérance changes course. Two thousand people will know nothing of it until they wake.',
    { roster: [DRONE, WARRIOR, COMMANDO], art: 'bridge', phases: [
      phase('bridge', 'Reprendre la passerelle|Retake the bridge', [hold('door', .5, 4, 'FORCER LA PASSERELLE|FORCE THE BRIDGE', 'La passerelle est vide. La barre bouge toute seule.|The bridge is empty. The helm moves by itself.')], [11, 3, 5]),
      phase('course', 'Choisir le nouveau cap|Choose the new course', [choice('course', .72, 'CHOISIR LE CAP|CHOOSE THE COURSE', [
        ['asphodele', .68, 'CAP SUR ASPHODÈLE|SET COURSE FOR ASPHODÈLE', 'Une station, une quarantaine, des médecins.|A station, a quarantine, doctors.'],
        ['meridien', .8, 'CAP SUR PORT-MÉRIDIEN|SET COURSE FOR PORT-MÉRIDIEN', 'Une colonie, de la place, des bras.|A colony, room, hands to help.']])]),
      phase('hold', 'Tenir pendant le calcul|Hold during the calculation', [defend('bridge', .74, 60, 'Trajectoire acceptée.|Trajectory accepted.')], [6, 5, 3]), back()] }),
  a2('bench-a-noor', { side: 'Noor Okafor' }, 'Trois battements|Three Heartbeats', 'rescue survivors', 'ship', 'horror',
    'Tenter de retirer des embryons avant éclosion, au bloc du vaisseau. Chaque réussite sauve un colon.|Try to remove embryos before they hatch, in the ship’s operating theatre. Every success saves a colonist.',
    'Noor Okafor (radio) : « Gardez la main immobile. Si on vous touche, je perds quelqu’un. »|Noor Okafor (radio): "Keep your hand still. If anything touches you, I lose someone."',
    'Noor s’est endormie sur une chaise, les gants encore aux mains. Sur le tableau : trois prénoms, trois heures de réveil.|Noor fell asleep sitting up, gloves still on. On the board: three first names, three waking times.',
    { roster: [RUNNER, DRONE], art: 'theatre', phases: [
      phase('op1', 'Opérer le premier colon|Operate on the first colonist', [hold('op1', .5, 6, 'TENIR LE CHAMP OPÉRATOIRE|HOLD THE SURGICAL FIELD', 'Premier retrait. Le cœur repart.|First removal. The heart restarts.', { strict: true })], [12, 2, 6]),
      phase('op2', 'Opérer le deuxième colon|Operate on the second colonist', [hold('op2', .54, 7, 'TENIR LE CHAMP OPÉRATOIRE|HOLD THE SURGICAL FIELD', 'Deuxième retrait. La chose mord la pince.|Second removal. The thing bites the forceps.', { strict: true })], [10, 3, 5]),
      phase('op3', 'Opérer le troisième colon|Operate on the third colonist', [hold('op3', .58, 8, 'TENIR LE CHAMP OPÉRATOIRE|HOLD THE SURGICAL FIELD', 'Troisième retrait. Noor pose les instruments, en ordre.|Third removal. Noor lays down the instruments, in order.', { strict: true })], [8, 3, 4]), back()] }),
  a2('bench-a-capitaine', { side: 'Cal Mercer' }, 'Le journal du commandant|The Captain’s Log', 'recover black-box data', 'ship', 'tension',
    'Retrouver le journal du commandant du transport : il a signé l’itinéraire sans connaître la cargaison.|Find the log of the transport’s captain, who signed the route without knowing the cargo.',
    'Cal Mercer (radio) : « J’ai signé des bordereaux comme ça toute ma vie. Je veux savoir ce qu’on se dit après. »|Cal Mercer (radio): "I’ve signed slips like that my whole life. I want to know what you tell yourself afterwards."',
    'Dernière entrée : « J’ai demandé ce que voulait dire le vert. On m’a félicité pour ma ponctualité. »|Last entry: "I asked what the green meant. I was congratulated on my punctuality."',
    { roster: [DRONE], art: 'bridge', phases: [
      phase('cabin', 'Fouiller la cabine du commandant|Search the captain’s cabin', [look('coat', .36, 'EXAMINER LA VESTE|EXAMINE THE JACKET', 'Repassée. Une lettre de démission dans la poche, non datée.|Pressed. A letter of resignation in the pocket, undated.'), hold('safe', .7, 5, 'OUVRIR LE JOURNAL|OPEN THE LOG', 'Le journal s’ouvre avec la date de naissance de sa fille.|The log opens with a daughter’s date of birth.')], [14, 2, 8]), back()] }),

  // —— Arc 3 · Khepri Forge: « La forge » ——
  a3('bench-3-1-fonderies', '3.1', 'Les fonderies|The Foundries', 'navigate the vent network', 'colony', 'horror',
    'Infiltration de nuit dans les fonderies, entre coulées de métal et broods blindés en cage. Chercher la porte de service.|Night infiltration of the foundries, between metal pours and caged armoured broods. Look for the service door.',
    'Rook (radio) : « Une alarme toutes les huit minutes, pour les coulées. Marchez pendant l’alarme. »|Rook (radio): "One alarm every eight minutes, for the pours. Walk while it sounds."',
    'Les cages ont des plaques : numéro de lot, poids, client.|The cages have plates: batch number, weight, customer.',
    { roster: [KSERIES, COMMANDO], art: 'foundry', phases: [
      phase('vents', 'Longer les cages|Move along the cages', [look('cage', .22, 'LIRE LA PLAQUE DE CAGE|READ THE CAGE PLATE', '« Lot 41. Blindage satisfaisant. Expédié. »|"Batch 41. Armour satisfactory. Shipped."'), look('pour', .42, 'ATTENDRE LA COULÉE|WAIT FOR THE POUR', 'Le métal passe comme un fleuve. L’alarme couvre vos pas.|The metal flows by like a river. The alarm covers your steps.')], [19, 2, 9]),
      phase('door', 'Ouvrir la porte de service|Open the service door', [hold('door', .7, 5, 'OUVRIR LA PORTE DE SERVICE|OPEN THE SERVICE DOOR', 'La porte donne sur les hangars des chargeurs.|The door leads to the loader hangars.')], [12, 3, 5]),
      phase('alarm', 'Quitter le secteur|Leave the sector', [clear('patrol', .6, 4, 'La patrouille ne fera pas de rapport.|The patrol will not be reporting.')]), back()] }),
  a3('bench-3-4-asch', '3.4', 'Dr Asch|Dr Asch', 'recover black-box data', 'ship', 'tension',
    'Atteindre le centre ATARAX. Asch explique tout : les lignées, Murmure, le Pathogène, MIRE, Cocyte. Il ne s’excuse pas, il cite le contrat.|Reach the ATARAX centre. Asch explains everything: the lineages, Murmure, the Pathogen, MIRE, Cocyte. He does not apologise; he quotes the contract.',
    'Dr Corwin Asch (radio) : « Entrez, commandante. Je préfère les visiteurs qui ont lu les annexes. »|Dr Corwin Asch (radio): "Come in, Commander. I prefer visitors who have read the appendices."',
    'L’ordre de livraison QZ17 est signé. Pas par Asch. Par la direction régionale : Halloran. La pièce rejoint le dossier.|The QZ17 delivery order is signed. Not by Asch. By the regional office: Halloran. The document joins the file.',
    { roster: [CONTROLLER, RIPPER], art: 'atarax', phases: [
      phase('in', 'Entrer dans le centre ATARAX|Enter the ATARAX centre', [hold('lock', .34, 4, 'OUVRIR LE SAS ATARAX|OPEN THE ATARAX LOCK', 'Moquette, plantes vertes, une vitre. Derrière la vitre, des griffes.|Carpet, potted plants, a window. Behind the window, claws.')], [12, 3, 6]),
      phase('asch', 'Écouter Asch|Hear Asch out', [look('asch', .62, 'PARLER À ASCH|TALK TO ASCH', '« Personne n’a été trompé. Personne n’a lu. C’est très différent. »|"Nobody was deceived. Nobody read it. That is very different."'), hold('order', .72, 5, 'PRENDRE L’ORDRE QZ17|TAKE THE QZ17 ORDER', '« Emportez-le. Elle a une copie. »|"Take it. She has a copy."')]),
      phase('out', 'Sortir du centre|Get out of the centre', [clear('leash', .5, 4, 'Asch a coupé la laisse. Il a refermé la porte derrière vous.|Asch let go of the leash. He closed the door behind you.')]), back()] }),
  a3('bench-3-5-halloran', '3.5', 'Halloran|Halloran', 'hold the extraction zone', 'colony', 'action',
    'La Directrice Halloran arrive avec une équipe de commandos. Le dossier, les Marshals coloniaux et l’ICC contre les clauses.|Director Halloran arrives with a commando team. The file, the Colonial Marshals and the ICC against the clauses.',
    'Directrice Halloran (radio) : « Vous êtes en infraction, commandante. Clause 14. Je vous laisse le temps de la relire. »|Director Halloran (radio): "You are in breach, Commander. Clause 14. I will give you time to reread it."',
    'Les Marshals ont pris note de tout. Halloran a demandé un verre d’eau et l’orthographe exacte de chaque nom.|The Marshals wrote everything down. Halloran asked for a glass of water and the exact spelling of every name.',
    { roster: [COMMANDO], art: 'foundry', phases: [
      phase('face', 'Répondre à Halloran|Answer Halloran', [choice('halloran', .4, 'RÉPONDRE À LA DIRECTRICE|ANSWER THE DIRECTOR', [
        ['arrest', .37, 'DEMANDER SON ARRESTATION AUX MARSHALS|ASK THE MARSHALS TO ARREST HER', '« Sur quelle base ? » demande Halloran. Vous posez le dossier.|"On what grounds?" asks Halloran. You put down the file.'],
        ['yield', .46, 'CÉDER : CLAUSE 14|YIELD: CLAUSE 14', '« Merci », dit Halloran, et elle a l’air sincère. Ses commandos, eux, n’attendaient pas la réponse.|"Thank you," says Halloran, and seems to mean it. Her commandos had not waited for the answer.']])]),
      phase('siege', 'Tenir contre les commandos|Hold against the commandos', [defend('hold', .42, 50, 'Les commandos décrochent. Une sirène de Marshals, enfin.|The commandos break off. A Marshals’ siren, at last.')], [6, 5, 3]),
      phase('last', 'Neutraliser la garde rapprochée|Neutralise the close guard', [clear('guard', .5, 4, 'La garde de Halloran est à terre. Elle n’a pas reculé d’un pas.|Halloran’s guard is down. Halloran has not taken a single step back.')]), back()] }),
  a3('bench-a-bishop', { side: 'BISHOP-9' }, 'La directive d’origine|The Original Directive', 'recover black-box data', 'ship', 'tension',
    'Au centre ATARAX, BISHOP-9 trouve la source de sa directive de préservation. La supprimer, la garder, ou la livrer comme preuve.|At the ATARAX centre, BISHOP-9 finds the source of his preservation directive. Delete it, keep it, or hand it over as evidence.',
    'BISHOP-9 (radio) : « Onze mots. Toute ma vie tient en onze mots. J’aimerais que quelqu’un d’autre les lise. »|BISHOP-9 (radio): "Eleven words. My whole life fits in eleven words. I would like someone else to read them."',
    'BISHOP-9 a relu ses onze mots une dernière fois, puis il a rangé la chaise.|BISHOP-9 reread his eleven words one last time, then put the chair back in its place.',
    { roster: [CONTROLLER, RIPPER], art: 'atarax', phases: [
      phase('source', 'Atteindre la source|Reach the source', [hold('source', .56, 5, 'OUVRIR L’ARCHIVE DES DIRECTIVES|OPEN THE DIRECTIVE ARCHIVE', '« Préserver le spécimen. Toute autre priorité est annulée. » Et dessous, une signature.|"Preserve the specimen. All other priorities rescinded." And below it, a signature.')], [12, 3, 6]),
      phase('decide', 'Décider avec BISHOP-9|Decide with BISHOP-9', [choice('directive', .6, 'DÉCIDER AVEC BISHOP-9|DECIDE WITH BISHOP-9', [
        ['delete', .52, 'LA SUPPRIMER|DELETE IT', 'Il ferme les yeux. « C’est silencieux », dit-il.|He closes his eyes. "It is quiet," he says.'],
        ['keep', .6, 'LA GARDER, EN LA CONNAISSANT|KEEP IT, KNOWINGLY', '« Alors c’est moi qui choisirai de désobéir. Chaque fois. »|"Then I will be the one who chooses to disobey. Every time."'],
        ['evidence', .68, 'LA LIVRER COMME PREUVE|HAND IT OVER AS EVIDENCE', 'Il se lève. « Je témoignerai. »|He stands up. "I will testify."']])]), back()] }),
  a3('bench-a-cages', { side: 'Inez Harlow' }, 'Les cages|The Cages', 'rescue survivors', 'ship', 'horror',
    'Les élevages contiennent aussi des colons de Cocyte disparus, encore vivants. Les libérer.|The breeding pens also hold missing Cocyte colonists, still alive. Free them.',
    'Inez Harlow (radio) : « Sept signaux humains, au milieu des lots. Ils ont des numéros de lot, eux aussi. »|Inez Harlow (radio): "Seven human signals, in among the batches. They have batch numbers too."',
    'Port-Méridien a rallumé le phare du port pour leur retour. La pièce rejoint le dossier QZ17 : cinq vivants, qui se souviennent.|Port-Méridien relit the harbour light for their return. The document joins the QZ17 file: five living people, who remember.',
    { roster: [KSERIES, WARRIOR], art: 'cages', phases: [
      phase('open', 'Ouvrir les cages humaines|Open the human cages', [hold('k1', .5, 5, 'OUVRIR LA CAGE 17|OPEN CAGE 17', '« Vous venez de Port-Méridien ? » demande un homme. « Est-ce que le phare marche encore ? »|"Are you from Port-Méridien?" asks a man. "Does the light still work?"'), hold('k2', .78, 5, 'OUVRIR LA CAGE 22|OPEN CAGE 22', 'Deux de plus, qui se tiennent par la main.|Two more, holding hands.')], [12, 3, 7]),
      phase('out', 'Conduire les colons dehors|Lead the colonists out', [escort('cocyte', .78, 0, 5, 'Les colons de Cocyte sont à bord.|The Cocyte colonists are aboard.')], [8, 4, 4]), back()] }),
  a3('bench-l-sabotage', { local: 'sabotage' }, 'Sabotage de fonderie|Foundry Sabotage', 'purge a reactor nest', 'colony', 'action', 'Saboter deux fours de Khepri Forge.|Sabotage two Khepri Forge furnaces.', 'Chaque four arrêté, c’est un lot de moins.|Every furnace stopped is one batch fewer.', null,
    { roster: [COMMANDO, KSERIES], art: 'foundry', phases: [phase('ovens', 'Saboter les deux fours|Sabotage both furnaces', [hold('o1', .4, 5, 'SABOTER LE FOUR 1|SABOTAGE FURNACE 1', 'Four 1 figé.|Furnace 1 frozen.'), hold('o2', .8, 5, 'SABOTER LE FOUR 2|SABOTAGE FURNACE 2', 'Four 2 figé.|Furnace 2 frozen.')], [8, 4, 4]), back()] }),
  a3('bench-l-prototypes', { local: 'prototypes' }, 'Récupération de prototypes|Prototype Recovery', 'secure the power loader', 'ship', 'tension', 'Sortir un prototype de chargeur des hangars d’essai.|Get a loader prototype out of the test hangars.', 'Cal Mercer (radio) : « Celui de gauche. Il a encore ses vérins d’origine. »|Cal Mercer (radio): "The one on the left. It still has its original rams."', null,
    { roster: [COMMANDO, KSERIES], art: 'foundry', phases: [phase('proto', 'Libérer le prototype|Free the prototype', [hold('clamp', .56, 6, 'OUVRIR LES MÂCHOIRES|OPEN THE CLAMPS', 'Les mâchoires s’ouvrent.|The clamps open.'), defend('lift', .56, 30, 'Le prototype est sur le treuil.|The prototype is on the hoist.')], [8, 4, 5]), back()] }),
  a3('bench-l-elevage', { local: 'pens' }, 'Purge d’élevage|Pen Purge', 'purge a reactor nest', 'ship', 'action', 'Purger un enclos de la lignée blindée.|Purge a pen of the armoured line.', 'L’enclos 9 a mangé sa porte.|Pen 9 has eaten its door.', null,
    { roster: [KSERIES, WARRIOR], art: 'cages', phases: [phase('purge', 'Purger l’enclos|Purge the pen', [clear('pen', .55, 6, 'L’enclos est vide.|The pen is empty.'), hold('lock', .62, 4, 'CONDAMNER L’ENCLOS|SEAL THE PEN', 'L’enclos est condamné.|The pen is sealed.')]), back()] })
];

export const BENCH_CAMPAIGN_V188 = Object.freeze({
  id: 'bench', order: 4, title: tx('Le banc d’essai|The Test Bench'), accent: '#d9a05c', art: 'foundry',
  unlock: Object.freeze({ completed: 3, needs: Object.freeze([]) }),
  unlockText: tx('Ouvre après trois campagnes annexes terminées.|Opens once three side campaigns are complete.'),
  missions: Object.freeze(missions),
  chapters: Object.freeze({
    'special-nostromo-v131': Object.freeze({ step: '1.4', worldId: 'world-15-uscss-nostromo', title: tx('Le modèle Nostromo|The Nostromo Model'), returned: tx('La console a rendu la clé du labyrinthe, avec une note : « Réactions conformes au modèle. »|The console returned the key to the maze, with a note: "Reactions consistent with the model."') }),
    'special-z110-v131': Object.freeze({ step: '3.2', title: tx('Les quatre chargeurs|The Four Loaders'), returned: tx('Morrigan est tombée dans la coulée. Cal Mercer a gardé la main sur le chargeur un long moment, moteur éteint.|Morrigan fell into the pour. Cal Mercer kept a hand on the loader for a long while, engine off.') }),
    'special-atax-v131': Object.freeze({ step: '3.3', title: tx('La fausse reine|The False Queen'), returned: tx('L’armure est rendue. Elle a gardé, à l’intérieur, la chaleur de quelqu’un. Personne ne veut savoir de qui.|The armour has been handed back. Inside, it kept someone’s warmth. Nobody wants to know whose.') }),
    'special-titan-v131': Object.freeze({ step: '3.6', title: tx('Talos contre le Titan|Talos Versus the Titan'), returned: null })
  }),
  arcs: Object.freeze([
    Object.freeze({ arc: 1, worldId: PLACES[1].worldId, place: PLACES[1].name, title: tx('Arc 1 — MIRE-9 : « Le labyrinthe »|Arc 1 — MIRE-9: "The Maze"'), order: Object.freeze(['bench-1-1-calme', 'bench-1-2-murs', 'bench-1-3-observation', 'special-nostromo-v131', 'bench-1-5-ouvrir']),
      arrival: tx('« MIRE-9, colonie minière. Tout va bien. Tout va bien. Tout va bien. » La voix est la même, à la respiration près.|"MIRE-9, mining colony. All is well. All is well. All is well." The voice is identical, down to the breath.') }),
    Object.freeze({ arc: 2, worldId: PLACES[2].worldId, place: PLACES[2].name, title: tx('Arc 2 — Bonne-Espérance : « Deux mille dormeurs »|Arc 2 — Bonne-Espérance: "Two Thousand Sleepers"'), order: Object.freeze(['bench-2-1-dort', 'bench-2-2-verts', 'bench-2-3-equipage', 'bench-2-4-cap']),
      arrival: tx('Transpondeur du Bonne-Espérance : « Deux mille passagers. Aucun incident. Arrivée à Khepri Forge dans les délais. »|Bonne-Espérance transponder: "Two thousand passengers. No incident. Arriving at Khepri Forge on schedule."') }),
    Object.freeze({ arc: 3, worldId: PLACES[3].worldId, place: PLACES[3].name, title: tx('Arc 3 — Khepri Forge : « La forge »|Arc 3 — Khepri Forge: "The Forge"'), order: Object.freeze(['bench-3-1-fonderies', 'special-z110-v131', 'special-atax-v131', 'bench-3-4-asch', 'bench-3-5-halloran', 'special-titan-v131']),
      arrival: tx('« Khepri Forge à Tantalus. Vous êtes attendus. Présentez-vous au bureau des litiges. »|"Khepri Forge to Tantalus. You are expected. Please report to the disputes office."') })
  ]),
  call: Object.freeze({ worldId: PLACES[1].worldId, from: tx('Inez Harlow · table de briefing du Tantalus|Inez Harlow · Tantalus briefing table'), delay: 3,
    title: tx('Le même destinataire|The same recipient'),
    body: tx('Jour {sent}. Inez a aligné quatre documents. Une seule adresse, surlignée : KHEPRI FORGE. Une balise de MIRE-9 vient de s’allumer.|Day {sent}. Inez has lined up four documents. A single address, highlighted: KHEPRI FORGE. A beacon on MIRE-9 has just come on.'),
    text: tx('Tous les fils remontent au même endroit : Khepri Forge, complexe militaire de la compagnie, et son programme ATARAX.\n\nAvant Khepri, deux bancs d’essai : MIRE-9, une colonie construite comme un labyrinthe, et le Bonne-Espérance, dont les deux mille dormeurs n’ont jamais été informés de leur rôle.|Every thread leads to the same place: Khepri Forge, the company’s military complex, and its ATARAX programme.\n\nBefore Khepri, two test benches: MIRE-9, a colony built as a maze, and the Bonne-Espérance, whose two thousand sleepers were never told what they were for.'),
    accepted: tx('ARGOS trace la route de MIRE-9. Mara Vega a demandé une copie du contrat, avec ses annexes.|ARGOS plots the course to MIRE-9. Mara Vega has asked for a copy of the contract, with its appendices.') }),
  choices: Object.freeze([]),
  crises: Object.freeze([]),
  debriefs: Object.freeze({
    1: tx('MIRE-9 est vide. Ses habitants arrivent par groupes ; ils vérifient les murs avant de s’asseoir.\n\nLe registre annonce le test suivant : le Bonne-Espérance, deux mille dormeurs, en route pour Khepri.|MIRE-9 is empty. Its people arrive in groups; they check the walls before sitting down.\n\nThe register announces the next test: the Bonne-Espérance, two thousand sleepers, bound for Khepri.'),
    2: tx('Le Bonne-Espérance a changé de cap. Khepri attend toujours sa livraison.\n\nC’est nous qui arriverons.|The Bonne-Espérance has changed course. Khepri is still waiting for its delivery.\n\nWe will be the ones to arrive.')
  }),
  // §18.8: what is offered depends on the QZ17 file and on what was answered to Halloran.
  ending: Object.freeze({ title: tx('Khepri Forge|Khepri Forge'), after: 'special-titan-v131', art: 'foundry',
    text: tx('Le Titan est mort. La forge tourne encore. Pièces du dossier QZ17 : {evidence} sur 7.|The Titan is dead. The forge is still running. QZ17 file documents: {evidence} of 7.'),
    options: Object.freeze({
      file: Object.freeze({ label: tx('REMETTRE LE DOSSIER À L’ICC|HAND THE FILE TO THE ICC'), title: tx('Le dossier|The File'), cinematic: 'cin-ce-06-a', when: (state, evidence) => evidence >= 6 && state.records['bench-3-5-halloran']?.halloran === 'arrest', why: tx('Il faut au moins 6 pièces du dossier et l’arrestation de Halloran.|Needs at least 6 documents and Halloran’s arrest.'), text: tx('L’ICC suspend le programme ATARAX. Port-Méridien et les colonies du Reach sont placées sous protection. Halloran signe sa déposition d’une belle écriture.|The ICC suspends the ATARAX programme. Port-Méridien and the colonies of the Reach are placed under protection. Halloran signs a statement in fine handwriting.'), fx: fx({ morale: 14, research: 30, colonists: 80 }) }),
      flames: Object.freeze({ label: tx('DÉTRUIRE LA FORGE|DESTROY THE FORGE'), title: tx('La forge en flammes|The Forge in Flames'), cinematic: 'cin-ce-06-b', when: state => state.records['bench-3-5-halloran']?.halloran !== 'yield', why: tx('Vous avez cédé à Halloran.|You yielded to Halloran.'), text: tx('Khepri brûle, visible depuis l’orbite. La compagnie nie tout, puis porte plainte pour sabotage. Le Tantalus a un nouveau numéro de dossier.|Khepri burns, visible from orbit. The company denies everything, then files a complaint for sabotage. The Tantalus has a new case number.'), fx: fx({ alloy: 14, morale: 4, stress: 4, colonists: 40 }) }),
      clause: Object.freeze({ label: tx('REPARTIR AVEC LES RÉFUGIÉS|LEAVE WITH THE REFUGEES'), title: tx('Clause 14|Clause 14'), cinematic: 'cin-ce-06-c', text: tx('Le Tantalus repart avec ses réfugiés. Six mois plus tard, une société inconnue rachète des fours industriels, d’occasion, sans la plaque du constructeur.|The Tantalus leaves with its refugees. Six months later, an unknown company buys industrial furnaces, second-hand, with the maker’s plate removed.'), fx: fx({ credits: 500, morale: -10, colonists: 80 }) })
    }) }),
  recordFx: Object.freeze({ 'bench-2-4-cap': Object.freeze({ course: Object.freeze({ asphodele: fx({ medical: 6 }), meridien: fx({ colonists: 40 }) }) }),
    'bench-a-bishop': Object.freeze({ directive: Object.freeze({ delete: fx({ loyalty: { 'crew-05-bishop-9': 10 } }), keep: fx({ loyalty: { 'crew-05-bishop-9': 6 } }), evidence: fx({ loyalty: { 'crew-05-bishop-9': 8 }, research: 8 }) }) }) }),
  locks: Object.freeze({ 'bench-a-fiches': Object.freeze({ after: 'bench-1-3-observation', text: tx('Après « La salle d’observation » (1.3).|After "The Observation Room" (1.3).') }), 'bench-a-enfant': Object.freeze({ after: 'bench-1-3-observation', text: tx('Après « La salle d’observation » (1.3).|After "The Observation Room" (1.3).') }),
    'bench-a-noor': Object.freeze({ after: 'bench-2-2-verts', text: tx('Après « Les caissons verts » (2.2).|After "The Green Capsules" (2.2).') }), 'bench-a-bishop': Object.freeze({ after: 'bench-3-4-asch', text: tx('Après « Dr Asch » (3.4).|After "Dr Asch" (3.4).') }) }),
  cinematics: Object.freeze({ 'bench-1-2-murs': 'cin-ce-02', 'bench-2-1-dort': 'cin-ce-03', 'bench-3-4-asch': 'cin-ce-04', 'bench-3-5-halloran': 'cin-ce-05' }),
  recruit: Object.freeze({ after: 'bench-3-1-fonderies', text: tx('Le Capitaine Rask, ancien de la compagnie, demande l’asile à bord.|Captain Rask, formerly of the company, asks for asylum aboard.'), needsRask: true })
});
