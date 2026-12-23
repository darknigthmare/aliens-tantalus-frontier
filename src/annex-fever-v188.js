// V188 spec 016 — annex campaign 4 « Fièvre noire » (bible §17): data only.
// Titles, places, givers, objectives, cinematics and endings come from §17.1-§17.10; briefings, steps, values and lines
// are [PROPOSÉ]. The Orphée station is the catalogue world 08 (Pioneer Station).
// Fidelity (no « 1:1 »): black fluid, water-borne contamination, pale solitary forms without a queen (Prometheus, 2012;
// Alien: Covenant, 2017); quarantine that outranks people, and a company that knew (Alien, 1979; Aliens, 1986).
import { tx, look, hold, reach, escort, defend, clear, choice, triage, phase, back, campaignWriterV188, fx } from './annex-mission-kit-v188.js';

const PLACES = Object.freeze({
  1: Object.freeze({ worldId: 'world-29-pallas-rift', name: tx('Pallas Rift|Pallas Rift') }),
  2: Object.freeze({ worldId: 'world-71-clemence', name: tx('Le Clémence|The Clémence') }),
  3: Object.freeze({ worldId: 'world-08-pioneer-station', name: tx('Station Orphée|Orphée Station') })
});
const NEO = 'enemy-037-neomorph', DEACON = 'enemy-036-deacon-line', PROTO = 'enemy-038-protomorph', MIMIC = 'enemy-040-pathogen-mimic', GUARD = 'enemy-043-weyland-yutani-commando';
const m = campaignWriterV188('fever', PLACES), a1 = m(1), a2 = m(2), a3 = m(3);

const missions = [
  a1('fever-1-1-pluie', '1.1', 'La pluie noire|Black Rain', 'rescue survivors', 'colony', 'horror',
    'Atterrir dans la fracture et établir le contact avec les colons barricadés dans l’infirmerie. Ils tirent sur tout ce qui bouge. Ne pas répondre.|Land in the rift and make contact with the colonists barricaded in the infirmary. They shoot at anything that moves. Do not shoot back.',
    'Noor Okafor (radio) : « Masques. La pluie coule le long de la roche, et la roche est malade. Restez au sec quand vous pouvez. »|Noor Okafor (radio): "Masks. The rain runs down the rock, and the rock is sick. Stay dry when you can."',
    'Trente et une personnes derrière une porte d’infirmerie. La première question a été : « Vous êtes combien à tousser ? »|Thirty-one people behind an infirmary door. The first question was: "How many of you are coughing?"',
    { roster: [MIMIC], env: { blackRain: true, spores: [[.24, .4]], decon: [.03, .5], flows: [[.2, 120, true], [.281, 150], [.62, 130, true]], pools: [[.283, 40]] }, art: 'rift', phases: [
      phase('rain', 'Traverser la rue noire|Cross the black street', [look('stain', .2, 'EXAMINER LA PAROI|EXAMINE THE WALL', 'Le noir ne coule pas. Il pousse, vers le haut.|The black does not run. It grows, upwards.'), look('body', .44, 'EXAMINER LE MINEUR|EXAMINE THE MINER', 'Mort d’une balle, pas de la fièvre. Il levait les mains.|Killed by a bullet, not by the fever. The hands were raised.')], [22, 1, 14]),
      phase('contact', 'Se faire reconnaître sans tirer|Identify yourself without firing', [hold('horn', .62, 4, 'PARLER AU MÉGAPHONE|USE THE LOUDHAILER', 'Les tirs s’arrêtent. Une voix : « Approchez à découvert. Lentement. »|The firing stops. A voice: "Come out in the open. Slowly."'), reach('door-found', .74, 'La porte s’entrouvre sur une rangée d’yeux.|The door opens a crack onto a row of eyes.')]),
      phase('breach', 'Protéger l’infirmerie|Protect the infirmary', [defend('door', .72, 30, 'La porte a tenu. À l’intérieur, quelqu’un pleure de soulagement.|The door held. Inside, someone is crying with relief.')], [9, 3, 3]), back()] }),
  a1('fever-1-2-triage', '1.2', 'Le triage|Triage', 'rescue survivors', 'colony', 'horror',
    'Tester les colons avec le matériel de Noor. Certains résultats sont incertains : c’est vous qui décidez qui embarque.|Test the colonists with Noor’s kit. Some results are uncertain: you decide who boards.',
    'Noor Okafor (radio) : « Le test se trompe. Pas souvent. Si vous n’êtes pas sûr, dites-le moi, ne le leur dites pas à eux. »|Noor Okafor (radio): "The test gets it wrong. Not often. If you are not sure, tell me; don’t tell them."',
    'Noor recopie la liste à la main : embarqués, isolés. Il n’y a pas de troisième colonne.|Noor copies the list out by hand: boarded, isolated. There is no third column.',
    { roster: [NEO, MIMIC], env: { decon: [.03, .5] }, art: 'clinic', phases: [
      phase('test', 'Tester chaque colon et décider|Test each colonist and decide', [triage('line', .42, 5, 'Le dernier colon a été testé. Dans la file, quelqu’un vient de tomber.|The last colonist has been tested. In the queue, someone has just collapsed.')]),
      phase('burst', 'Contenir l’éclosion|Contain the burst', [clear('burst', .46, 3, 'La salle d’attente est silencieuse. Il reste des chaises renversées.|The waiting room is silent. Only overturned chairs remain.')]),
      phase('board', 'Conduire les colons autorisés au dropship|Lead the cleared colonists to the dropship', [escort('cleared', .42, 0, 3, 'Les colons embarquent. Personne ne se retourne.|The colonists board. Nobody looks back.')], [15, 2, 8]), back()] }),
  a1('fever-1-3-reservoirs', '1.3', 'Les réservoirs|The Reservoirs', 'purge a reactor nest', 'colony', 'horror',
    'Le Pathogène se propage par l’eau. Descendre avec Jun Park couper les réservoirs du niveau bas, envahis de spores.|The Pathogen spreads through the water. Go down with Jun Park and shut off the lower reservoirs, overrun with spores.',
    'Jun Park (radio) : « Trois vannes. Les filtres tiennent une demi-heure si vous respirez comme des gens calmes. »|Jun Park (radio): "Three valves. The filters last half an hour if you breathe like calm people."',
    'Les réservoirs sont coupés. La colonie boira de l’eau du Tantalus, au litre, sous clé.|The reservoirs are shut off. The colony will drink water from the Tantalus, by the litre, under lock and key.',
    { roster: [NEO, MIMIC], env: { spores: [[.2, .34], [.46, .6], [.72, .86]], decon: [.03, .4, .66], flows: [[.25, 170], [.53, 150], [.8, 170]], pools: [[.25, 46], [.535, 38], [.8, 50]] }, art: 'tanks', phases: [
      phase('v1', 'Fermer le réservoir A|Shut reservoir A', [hold('v1', .28, 4, 'FERMER LA VANNE A|CLOSE VALVE A', 'Vanne A fermée. L’eau est épaisse.|Valve A closed. The water is thick.')], [16, 2, 8]),
      phase('v2', 'Fermer le réservoir B|Shut reservoir B', [hold('v2', .54, 4, 'FERMER LA VANNE B|CLOSE VALVE B', 'Vanne B fermée. Quelque chose nage dans la C.|Valve B closed. Something is swimming in C.')], [13, 3, 6]),
      phase('v3', 'Fermer le réservoir C et purger|Shut reservoir C and purge', [hold('v3', .8, 5, 'FERMER LA VANNE C|CLOSE VALVE C', 'Vanne C fermée.|Valve C closed.'), clear('swim', .7, 4, 'Plus rien ne bouge dans l’eau.|Nothing moves in the water now.')]), back()] }),
  a1('fever-1-4-cavite', '1.4', 'La cavité|The Cavity', 'seal the hive', 'colony', 'horror',
    'Atteindre la cavité forée : des parois sculptées, des ampoules fendues, un liquide qui coule toujours. Sceller le puits.|Reach the drilled cavity: carved walls, cracked urns, a fluid that still flows. Seal the shaft.',
    'Inez Harlow (radio) : « Ce n’est pas une poche. C’est une cave. Quelqu’un y a rangé quelque chose. »|Inez Harlow (radio): "It is not a pocket. It is a cellar. Someone stored something there."',
    'Le puits est scellé. Inez garde un éclat de paroi : la même courbe, la même main que rien d’humain.|The shaft is sealed. Inez keeps a shard of the wall: the same curve, made by no human hand.',
    { roster: [NEO, PROTO], env: { ampoules: [.5, .57, .74], spores: [[.62, .7]], decon: [.03, .42], flows: [[.36, 160], [.66, 180], [.86, 170]], pools: [[.365, 40], [.665, 48], [.86, 54]] }, art: 'cavity', phases: [
      phase('down', 'Descendre à la cavité|Go down to the cavity', [look('drill', .3, 'EXAMINER LA FOREUSE|EXAMINE THE DRILL', 'La tête de forage a traversé une paroi lisse, taillée, d’un mètre d’épaisseur.|The drill head went through a smooth, carved wall, one metre thick.'), look('urns', .6, 'ÉCLAIRER LES AMPOULES|LIGHT THE URNS', 'Douze ampoules. Neuf sont fendues.|Twelve urns. Nine are cracked.')], [18, 2, 9]),
      phase('charges', 'Poser les charges|Set the charges', [hold('c1', .7, 4, 'POSER LA CHARGE 1|SET CHARGE 1', 'Première charge.|First charge.'), hold('c2', .84, 4, 'POSER LA CHARGE 2|SET CHARGE 2', 'Seconde charge. Le compte à rebours attend votre sortie.|Second charge. The countdown waits for you to leave.')], [11, 3, 5]),
      phase('seal', 'Tenir le temps du scellement|Hold while the shaft seals', [defend('seal', .4, 35, 'Le sol se soulève, puis retombe. Le puits est fermé.|The ground heaves, then settles. The shaft is closed.')], [7, 4, 2]), back()] }),
  a1('fever-1-5-moreau', '1.5', 'Le directeur Moreau|Director Moreau', 'escort a colony convoy', 'colony', 'tension',
    'Moreau, directeur des laboratoires Weyland-Yutani de la colonie, demande une escorte vers son laboratoire « pour sauver les données du vaccin ». Il ment à moitié.|Moreau, director of the colony’s Weyland-Yutani laboratories, asks for an escort to his laboratory "to save the vaccine data". It is half a lie.',
    'Aurèle Moreau (radio) : « Je suis le seul à pouvoir ouvrir ce coffre. Traitez-moi en conséquence. »|Aurèle Moreau (radio): "I am the only one who can open that safe. Treat me accordingly."',
    'Moreau a deux valises. Il n’en déclare qu’une. Le vaisseau-hôpital Clémence ne répond toujours pas.|Moreau has two cases. He declares only one. The hospital ship Clémence is still not answering.',
    { roster: [NEO, MIMIC], env: { spores: [[.5, .6]], decon: [.03, .44] }, art: 'clinic', phases: [
      phase('there', 'Escorter Moreau au laboratoire|Escort Moreau to the laboratory', [escort('moreau', .12, .78, 1, 'Moreau compose un code de seize chiffres, de mémoire.|Moreau enters a sixteen-digit code from memory.')], [13, 2, 8]),
      phase('safe', 'Couvrir l’ouverture du coffre|Cover the opening of the safe', [defend('safe', .78, 30, 'Le coffre est ouvert. Deux valises en sortent.|The safe is open. Two cases come out.')], [8, 3, 3]),
      phase('home', 'Ramener Moreau|Bring Moreau back', [escort('moreau2', .78, 0, 1, 'Moreau s’assoit entre ses valises.|Moreau sits down between his cases.')], [12, 3, 6]), back()] }),
  a1('fever-a-ecole', { side: 'Une institutrice|A schoolteacher' }, 'L’école du niveau 3|The Level 3 School', 'rescue survivors', 'colony', 'tension',
    'Évacuer une classe retranchée. Tous les enfants doivent être testés.|Evacuate a class that has barricaded itself in. Every child must be tested.',
    'L’institutrice (radio) : « Je leur ai dit que c’était un exercice. Tenez-vous-en à ça, s’il vous plaît. »|The schoolteacher (radio): "I told them it was a drill. Please stick to that."',
    'La classe chante à voix basse dans la soute. Noor n’a annoncé aucun résultat avant le dernier.|The class is singing softly in the hold. Noor kept the results private until the very last one.',
    { roster: [MIMIC], env: { decon: [.03, .5] }, art: 'school', phases: [
      phase('knock', 'Atteindre la classe|Reach the class', [hold('desk', .56, 4, 'DÉGAGER LES PUPITRES|CLEAR THE DESKS', 'Onze enfants, en rang par taille.|Eleven children, lined up by height.')], [18, 2, 9]),
      phase('test', 'Tester les enfants|Test the children', [triage('class-found', .58, 4, 'Tous testés. L’institutrice passe en dernier, sans qu’on le lui demande.|All tested. The teacher goes last, without being asked.', { safe: true })]),
      phase('out', 'Conduire la classe au dropship|Lead the class to the dropship', [escort('class', .56, 0, 4, 'La classe est à bord. L’exercice est terminé.|The class is aboard. The drill is over.')], [14, 2, 7]), back()] }),
  a1('fever-a-foreuse', { side: 'Le chef foreur|The chief driller' }, 'Le foreur|The Driller', 'recover black-box data', 'colony', 'horror',
    'Il a vu le liquide en premier. Le retrouver dans les galeries : il est infecté, mais lucide.|The driller saw the fluid first. Find them in the galleries: infected, but lucid.',
    'Le chef foreur (radio) : « Ne me ramenez pas. Écoutez-moi, c’est tout. Après, je ne serai plus là pour le dire. »|The chief driller (radio): "Don’t bring me back. Just listen. Afterwards I won’t be here to say it."',
    'L’enregistrement dure six minutes. Les deux dernières sont inaudibles. Les quatre premières suffisent : l’ordre de forer venait d’en haut, avec les coordonnées exactes.|The recording lasts six minutes. The last two are inaudible. The first four are enough: the order to drill came from above, with the exact coordinates.',
    { roster: [NEO, MIMIC], env: { spores: [[.36, .5]], decon: [.03, .56], flows: [[.44, 160], [.64, 150]], pools: [[.445, 40]] }, art: 'cavity', phases: [
      phase('find', 'Retrouver le chef foreur|Find the chief driller', [look('lamp', .3, 'SUIVRE LA LAMPE|FOLLOW THE LAMP', 'Une lampe frontale, posée au sol, allumée, vers le fond.|A head-lamp left on the ground, lit, pointing deeper.'), look('driller', .7, 'ÉCOUTER LE FOREUR|LISTEN TO THE DRILLER', '« Ils savaient où creuser. Au mètre près. »|"They knew where to dig. To the metre."', { sick: true })], [17, 2, 9]),
      phase('record', 'Protéger l’enregistrement|Protect the recording', [defend('record', .7, 30, '« Partez », dit la voix. Elle a changé.|"Go," says the voice. It has changed.')], [9, 3, 4]), back()] }),
  a1('fever-a-noor', { side: 'Noor Okafor' }, 'Les mains de Noor|Noor’s Hands', 'rescue survivors', 'colony', 'horror',
    'Noor s’est exposée pendant le triage. L’amener au poste de traitement de la colonie avant le seuil.|Noor was exposed during triage. Get her to the colony treatment post before the threshold.',
    'Noor Okafor : « J’ai mis des gants. J’en ai mis deux paires. Marchez devant, je ne veux pas que vous voyiez mes mains. »|Noor Okafor: "I wore gloves. I wore two pairs. Walk ahead of me; I don’t want you to see my hands."',
    'Noor garde les mains dans les poches pendant trois jours. Le quatrième, les consultations reprennent. Le poste vous confie sa dernière dose.|Noor keeps both hands in her pockets for three days. On the fourth, she starts seeing patients again. The post hands you its last dose.',
    { roster: [NEO], env: { spores: [[.3, .4]], decon: [.03] }, art: 'clinic', phases: [
      phase('walk', 'Conduire Noor au traitement|Take Noor to treatment', [escort('noor', .06, .82, 1, 'Le poste de traitement est ouvert.|The treatment post is open.', { limit: 150 })], [14, 2, 8]),
      phase('treat', 'Tenir pendant le traitement|Hold during the treatment', [defend('treat', .82, 35, 'La couleur s’arrête au poignet. Puis elle recule.|The colour stops at the wrist. Then it recedes.')], [9, 3, 3]), back()] }),
  a1('fever-l-reservoir', { local: 'reservoir' }, 'Purge de réservoir|Reservoir Purge', 'purge a reactor nest', 'colony', 'tension', 'Purger un réservoir contaminé de Pallas Rift.|Purge a contaminated Pallas Rift reservoir.', 'L’eau du secteur 9 a un reflet. Les colons ont cessé de boire.|The water in sector 9 has a sheen. The colonists have stopped drinking.', null,
    { roster: [MIMIC, NEO], env: { spores: [[.5, .7]], decon: [.03, .42], flows: [[.52, 160]], pools: [[.52, 46]] }, art: 'tanks', phases: [phase('purge', 'Purger le réservoir|Purge the reservoir', [hold('purge', .6, 6, 'OUVRIR LA PURGE|OPEN THE PURGE', 'Le réservoir se vide.|The reservoir drains.'), clear('left', .5, 3, 'Le secteur 9 est propre.|Sector 9 is clean.')], [12, 3, 6]), back()] }),
  a1('fever-l-disparus', { local: 'missing' }, 'Recherche de disparus|Search for the Missing', 'rescue survivors', 'colony', 'horror', 'Retrouver des mineurs disparus et les ramener.|Find missing miners and bring them back.', 'Trois mineurs manquent à l’appel depuis la relève.|Three miners have been missing since the shift change.', null,
    { roster: [NEO], env: { decon: [.03, .5] }, art: 'rift', phases: [phase('find', 'Retrouver les mineurs|Find the miners', [reach('miners-found', .8, 'Trois lampes dans le noir. Vivants.|Three lamps in the dark. Alive.')], [17, 2, 9]), phase('out', 'Les ramener|Bring them back', [escort('miners', .8, 0, 3, 'Les mineurs sont à bord.|The miners are aboard.')], [13, 2, 6]), back()] }),
  a1('fever-l-galerie', { local: 'gallery' }, 'Sceller une galerie|Seal a Gallery', 'seal the hive', 'colony', 'action', 'Faire tomber une galerie d’où sortent des formes pâles.|Bring down a gallery that pale forms are coming out of.', 'Galerie 12. Quelque chose remonte chaque nuit.|Gallery 12. Something comes up every night.', null,
    { roster: [NEO, PROTO], art: 'cavity', phases: [phase('charge', 'Poser la charge et tenir|Set the charge and hold', [hold('charge', .7, 5, 'POSER LA CHARGE|SET THE CHARGE', 'Charge posée.|Charge set.'), defend('blast', .5, 30, 'La galerie est fermée.|The gallery is closed.')], [8, 3, 4]), back()] }),

  // —— Arc 2 · Clémence: « Les lits » ——
  a2('fever-2-1-arrimage', '2.1', 'Arrimage|Docking', 'board a drifting vessel', 'ship', 'horror',
    'Le Clémence tourne lentement. Les lumières de garde clignotent. Les sas s’ouvrent sur des couloirs vides et des lits défaits.|The Clémence turns slowly. The night lights flicker. The airlocks open onto empty corridors and unmade beds.',
    'Noor Okafor (radio) : « Cent douze lits. Comptez les draps, pas les lits. »|Noor Okafor (radio): "One hundred and twelve beds. Count the sheets, not the beds."',
    'Cent douze lits défaits. Trente-neuf draps manquent.|One hundred and twelve unmade beds. Thirty-nine sheets are missing.',
    { roster: [MIMIC], env: { decon: [.03, .6] }, art: 'ward', phases: [
      phase('ward', 'Traverser la salle commune|Cross the main ward', [look('chart', .22, 'LIRE LA FICHE DE GARDE|READ THE NIGHT CHART', '02 h 10 : « agités ». 02 h 40 : « calmes ». Rien ensuite.|02:10: "restless". 02:40: "calm". Nothing after that.'), look('sheet', .46, 'SOULEVER LE DRAP|LIFT THE SHEET', 'Le matelas est percé, de l’intérieur du corps vers le sol.|The mattress is pierced, from inside the body to the floor.')]),
      phase('bridge', 'Atteindre le poste de garde|Reach the nurses’ station', [hold('station', .78, 4, 'RALLUMER LE POSTE DE GARDE|POWER UP THE STATION', 'Les veilleuses se rallument une à une, jusqu’au fond. Il y a quelqu’un debout, là-bas.|The night lights come back one by one, all the way down. Someone is standing there.'), clear('standing', .6, 2, 'Ce n’était plus quelqu’un.|It was no longer someone.')]), back()] }),
  a2('fever-2-2-isolement', '2.2', 'Le service d’isolement|The Isolation Ward', 'escape the quarantine', 'ship', 'action',
    'Traverser le service d’isolement, où les patients se sont transformés. Couloirs étroits, portes à souder.|Cross the isolation ward, where the patients have changed. Narrow corridors, doors to weld.',
    'Cal Mercer (radio) : « Soudez derrière vous. Une porte soudée, c’est un ennemi de moins à surveiller. »|Cal Mercer (radio): "Weld behind you. A welded door is one less thing to watch."',
    'Trois portes soudées. Derrière la dernière, on frappe encore, trois coups, puis trois coups.|Three welded doors. Behind the last one, something is still knocking: three times, then three times.',
    { roster: [NEO, MIMIC], env: { spores: [[.4, .52]], decon: [.03, .58] }, art: 'ward', phases: [
      phase('w1', 'Souder la première porte|Weld the first door', [hold('d1', .28, 5, 'SOUDER LA PORTE 1|WELD DOOR 1', 'Porte 1 soudée.|Door 1 welded.')], [9, 3, 5]),
      phase('w2', 'Souder la deuxième porte|Weld the second door', [hold('d2', .56, 5, 'SOUDER LA PORTE 2|WELD DOOR 2', 'Porte 2 soudée.|Door 2 welded.')], [8, 4, 4]),
      phase('w3', 'Souder la dernière porte|Weld the last door', [hold('d3', .84, 6, 'SOUDER LA PORTE 3|WELD DOOR 3', 'Porte 3 soudée. Le service est coupé du reste du vaisseau.|Door 3 welded. The ward is cut off from the rest of the ship.')], [7, 4, 2]), back('Rejoindre le dropship par les coursives|Return to the dropship by the gangways')] }),
  a2('fever-2-3-szabo', '2.3', 'Dr Szabo|Dr Szabo', 'rescue survivors', 'ship', 'tension',
    'Retrouver la médecin-chef, enfermée en pharmacie, et son journal.|Find the chief physician, locked in the pharmacy, and her log.',
    'Une voix, sur l’interphone de la pharmacie : « Dites-moi votre température. Tous. »|A voice on the pharmacy intercom: "Tell me your temperature. All of you."',
    'Dr Szabo pose son journal sur la table. « Ils sont venus d’Orphée. Ils avaient une liste. Ils ont pris les transformés et laissé les autres. »|Dr Szabo puts her log on the table. "They came from Orphée. They had a list. They took the changed ones and left the others."',
    { roster: [NEO, MIMIC], env: { decon: [.03, .5] }, art: 'ward', phases: [
      phase('way', 'Atteindre la pharmacie|Reach the pharmacy', [look('list', .34, 'LIRE LE BON D’ENLÈVEMENT|READ THE COLLECTION SLIP', 'Destinataire : Station Orphée. Quantité : trente-neuf.|Recipient: Orphée Station. Quantity: thirty-nine.'), hold('door', .74, 4, 'PRÉSENTER LE THERMOMÈTRE|SHOW THE THERMOMETER', '« Trente-six neuf. Entrez vite. »|"Thirty-six point nine. Come in quickly."')], [16, 2, 9]),
      phase('out', 'Ramener Dr Szabo|Bring Dr Szabo back', [escort('szabo', .74, 0, 1, 'Dr Szabo est à bord.|Dr Szabo is aboard.')], [11, 3, 5]), back()] }),
  a2('fever-2-4-coeur', '2.4', 'Le cœur du vaisseau|The Heart of the Ship', 'restore atmospheric processing', 'ship', 'action',
    'Rétablir la propulsion et le support-vie avant qu’Orphée ne classe le Clémence comme menace.|Restore propulsion and life support before Orphée classifies the Clémence as a threat.',
    'Rook (radio) : « Orphée nous a en visée. Elle compte. Moi aussi. »|Rook (radio): "Orphée has us in its sights. It is counting. So am I."',
    'Le Clémence est sur une orbite stable. Orphée a retiré sa visée, sans un mot.|The Clémence is in a stable orbit. Orphée has withdrawn its lock, without a word.',
    { roster: [NEO, MIMIC], env: { spores: [[.66, .76]], decon: [.03, .5] }, art: 'engine', phases: [
      phase('life', 'Rétablir le support-vie|Restore life support', [hold('life', .36, 5, 'RELANCER LE SUPPORT-VIE|RESTART LIFE SUPPORT', 'De l’air, froid, propre.|Air: cold, clean.')], [12, 3, 6]),
      phase('drive', 'Relancer la propulsion|Restart propulsion', [hold('drive', .82, 6, 'RELANCER LA PROPULSION|RESTART PROPULSION', 'La coque vibre. Allumage.|The hull shudders. Ignition.')], [10, 3, 4]),
      phase('burn', 'Tenir pendant la poussée|Hold during the burn', [defend('burn', .74, 40, 'Orbite stable.|Stable orbit.')], [7, 4, 2]), back()] }),
  a2('fever-a-maternite', { side: 'Dr Szabo' }, 'La maternité|The Maternity Ward', 'rescue survivors', 'ship', 'horror',
    'Une mère et son nouveau-né sont cachés dans une soute. Le test du bébé est négatif ; celui de la mère ne l’est pas.|A mother and her newborn are hiding in a hold. The baby tests negative; the mother does not.',
    'Dr Szabo (radio) : « Je l’ai accouchée il y a treize jours. Laissez-lui le temps de comprendre ce que vous dites. »|Dr Szabo (radio): "I delivered her child thirteen days ago. Give her time to understand what you are saying."',
    'Le nouveau-né dort au bloc médical. Sur le bracelet, un prénom a été ajouté à la main : Espérance.|The newborn is asleep in the medical bay. A name has been added by hand on the bracelet: Espérance.',
    { roster: [NEO], env: { decon: [.03, .5] }, art: 'ward', phases: [
      phase('find', 'Trouver la soute|Find the hold', [look('cry', .4, 'ÉCOUTER|LISTEN', 'Un bébé pleure, étouffé par une main.|A baby cries, muffled by a hand.'), look('mother-found', .72, 'PARLER À LA MÈRE|TALK TO THE MOTHER', '« Lui d’abord. Dites-moi pour lui d’abord. »|"Him first. Tell me about him first."')], [17, 2, 9]),
      phase('decide', 'Décider pour la mère|Decide for the mother', [choice('mother', .74, 'DÉCIDER POUR LA MÈRE|DECIDE FOR THE MOTHER', [
        ['treat', .7, 'TENTER LE TRAITEMENT, EN CAISSON ISOLÉ|TRY TREATMENT, IN A SEALED CASE', 'Elle entre dans le caisson en regardant son fils à travers la vitre.|She steps into the case, watching her son through the glass.'],
        ['stay', .79, 'EMMENER L’ENFANT SEUL|TAKE THE CHILD ALONE', 'Elle le tend, puis serre ses propres bras. « Partez avant que je change d’avis. »|She holds him out, then hugs her own arms. "Go before I change my mind."']])]),
      phase('out', 'Regagner le dropship avec l’enfant|Return to the dropship with the child', [reach('ship', .08, 'L’enfant ne pleure pas une seule fois.|The child does not cry once.', { back: true })], [12, 2, 5]), back()] }),
  a2('fever-a-park', { side: 'Jun Park' }, 'Les filtres|The Filters', 'recover black-box data', 'ship', 'tension',
    'Récupérer les filtres médicaux du Clémence pour améliorer les masques de l’escouade.|Recover the Clémence’s medical filters to improve the squad’s masks.',
    'Jun Park (radio) : « Deux caisses, sinon je bricole avec du café et des prières. »|Jun Park (radio): "Two crates, or I’m making do with coffee and prayers."',
    'Jun monte le premier filtre avec un soin d’horloger. Les masques tiendront plus longtemps.|Jun fits the first filter with a watchmaker’s care. The masks will last longer.',
    { roster: [MIMIC, NEO], env: { spores: [[.5, .64]], decon: [.03, .44] }, art: 'ward', phases: [
      phase('crates', 'Récupérer les deux caisses|Recover both crates', [hold('f1', .38, 3, 'PRENDRE LA CAISSE 1|TAKE CRATE 1', 'Première caisse.|First crate.'), hold('f2', .8, 3, 'PRENDRE LA CAISSE 2|TAKE CRATE 2', 'Seconde caisse, intacte.|Second crate, intact.')], [14, 3, 7]), back()] }),

  // —— Arc 3 · Orphée: « La décision » ——
  a3('fever-3-1-feu', '3.1', 'Feu de quarantaine|Quarantine Fire', 'hold the extraction zone', 'ship', 'action',
    'Les satellites d’Orphée tirent sur une navette civile. S’approcher sous le réseau, puis tenir le sas le temps qu’Orlov coupe la visée.|Orphée’s satellites fire on a civilian shuttle. Get in under the grid, then hold the airlock while Orlov breaks the lock.',
    'Maksim Orlov (radio) : « Je passe dessous, moteurs coupés. Si ça chauffe, c’est que je me suis trompé. »|Maksim Orlov (radio): "I’m going under, engines off. If it gets hot, I was wrong."',
    'La navette avait quarante places. Orphée a envoyé un accusé de réception.|The shuttle had forty seats. Orphée sent an acknowledgement.',
    { roster: [GUARD], art: 'orphee', phases: [
      phase('lock', 'Prendre le sas de service|Take the service airlock', [hold('lock', .24, 4, 'FORCER LE SAS|FORCE THE AIRLOCK', 'Le sas s’ouvre sur un poste de garde éclairé.|The airlock opens onto a lit guard post.')], [14, 2, 7]),
      phase('dish', 'Couper la visée|Break the lock', [hold('dish', .7, 5, 'DÉRÉGLER LE RADAR DE TIR|DETUNE THE FIRE RADAR', 'La visée tourne dans le vide.|The lock swings into empty space.')], [10, 3, 4]),
      phase('hold', 'Tenir le sas pour le dropship|Hold the airlock for the dropship', [defend('hold', .2, 40, 'Orlov est accroché. « Je ne m’étais pas trompé. »|Orlov is docked. "I wasn’t wrong."')], [8, 4, 3]), back()] }),
  a3('fever-3-2-zero', '3.2', 'Le laboratoire du niveau zéro|The Level Zero Laboratory', 'escape the quarantine', 'ship', 'horror',
    'Le laboratoire secret d’Orphée étudie les patients du Clémence. Les sujets se sont échappés.|Orphée’s secret laboratory studies the patients of the Clémence. The subjects have escaped.',
    'Dr Szabo (radio) : « Chaque cellule a un numéro. Chez moi, chaque lit avait un nom. »|Dr Szabo (radio): "Every cell has a number. On my ship, every bed had a name."',
    'Trente-neuf cellules, trente-neuf fiches. Dr Szabo a passé la nuit à recopier les noms par-dessus les numéros.|Thirty-nine cells, thirty-nine files. Dr Szabo spent the night copying the names over the numbers.',
    { roster: [DEACON, PROTO], env: { spores: [[.44, .56]], decon: [.03, .36, .64] }, art: 'lab', phases: [
      phase('cells', 'Traverser les cellules|Cross the cells', [look('cell', .24, 'LIRE LA FICHE DE CELLULE|READ THE CELL FILE', '« Sujet 17. Stade 4. Conserver éveillé. »|"Subject 17. Stage 4. Keep awake."'), look('glass', .4, 'EXAMINER LA VITRE|EXAMINE THE GLASS', 'Brisée vers le couloir.|Broken towards the corridor.')], [16, 2, 8]),
      phase('loose', 'Survivre aux sujets échappés|Survive the escaped subjects', [clear('loose', .58, 5, 'Le niveau zéro se tait.|Level Zero falls silent.')]),
      phase('gas', 'Isoler le niveau|Isolate the level', [hold('gas', .84, 5, 'FERMER LES CLOISONS|CLOSE THE BULKHEADS', 'Niveau zéro isolé.|Level Zero isolated.')], [9, 3, 3]), back()] }),
  a3('fever-3-3-vaccin', '3.3', 'Le vaccin et l’arme|The Vaccine and the Weapon', 'recover black-box data', 'ship', 'tension',
    'Les données de Moreau contiennent un traitement de l’exposition précoce, et une souche stabilisée destinée à la compagnie. Extraire les deux.|Moreau’s data holds a treatment for early exposure, and a stabilised strain meant for the company. Extract both.',
    'Aurèle Moreau (radio) : « On ne trouve pas l’un sans l’autre. C’est ce que personne ne veut entendre. »|Aurèle Moreau (radio): "You don’t find one without the other. That is what nobody wants to hear."',
    'Noor a le traitement. Inez a la souche, dans un caisson à trois serrures. Moreau a cessé de sourire.|Noor has the treatment. Inez has the strain, in a case with three locks. Moreau has stopped smiling.',
    { roster: [GUARD, DEACON], env: { decon: [.03, .5] }, art: 'lab', phases: [
      phase('cure', 'Extraire le traitement|Extract the treatment', [hold('cure', .4, 5, 'COPIER LE PROTOCOLE DE SOIN|COPY THE TREATMENT PROTOCOL', 'Traitement de l’exposition précoce : copié.|Early exposure treatment: copied.')], [13, 3, 7]),
      phase('strain', 'Mettre la souche en caisson|Case the strain', [look('freezer', .66, 'LIRE L’ÉTIQUETTE|READ THE LABEL', '« Souche stabilisée. Usage : contrat de défense. »|"Stabilised strain. Use: defence contract."'), hold('strain', .76, 6, 'SCELLER LA SOUCHE|SEAL THE STRAIN', 'La souche est sous scellés.|The strain is under seal.')], [10, 3, 4]), back()] }),
  a3('fever-3-4-reseau', '3.4', 'Le réseau de défense|The Defence Grid', 'destroy a neuro-link relay', 'ship', 'action',
    'Prendre le contrôle des satellites d’Orphée pendant que la station est envahie.|Take control of Orphée’s satellites while the station is being overrun.',
    'Mara Vega (radio) : « L’ordre de tir est déjà signé. Il manque quelqu’un pour l’exécuter, ou pour l’arrêter. Allez à la console. »|Mara Vega (radio): "The firing order is already signed. All it needs is someone to carry it out, or to stop it. Get to the console."',
    'Le réseau est à vous. En bas, la fracture est noire, avec quelques lumières.|The grid is yours. Below, the rift is dark, with a few lights.',
    { roster: [DEACON, PROTO, NEO], env: { decon: [.03, .5] }, art: 'orphee', phases: [
      phase('n1', 'Reprendre le nœud bâbord|Retake the port node', [hold('n1', .3, 5, 'REPRENDRE LE NŒUD BÂBORD|RETAKE THE PORT NODE', 'Nœud bâbord en main.|Port node in hand.')], [10, 3, 5]),
      phase('n2', 'Reprendre le nœud tribord|Retake the starboard node', [hold('n2', .62, 5, 'REPRENDRE LE NŒUD TRIBORD|RETAKE THE STARBOARD NODE', 'Nœud tribord en main.|Starboard node in hand.')], [8, 4, 3]),
      phase('core', 'Tenir la salle de tir|Hold the fire control room', [hold('core', .84, 4, 'OUVRIR LA CONSOLE DE TIR|OPEN THE FIRE CONSOLE', '« Ordre de stérilisation : en attente de confirmation. »|"Sterilisation order: awaiting confirmation."'), defend('fire', .8, 45, 'La salle est tenue. La console attend.|The room is held. The console waits.')], [6, 5, 2]), back()] }),
  a3('fever-a-moreau', { side: 'Inez Harlow' }, 'Le vrai Moreau|The Real Moreau', 'recover black-box data', 'ship', 'tension',
    'Retrouver les ordres reçus par Moreau : la cavité était connue avant le forage.|Find the orders Moreau received: the cavity was known before the drilling.',
    'Inez Harlow (radio) : « Il a obéi à quelqu’un. Je veux le nom, et surtout la date. »|Inez Harlow (radio): "He obeyed someone. I want the name, and above all the date."',
    'L’ordre de forage est daté de deux ans avant le premier relevé géologique. La pièce rejoint le dossier QZ17.|The drilling order is dated two years before the first geological survey. The document joins the QZ17 file.',
    { roster: [GUARD, DEACON], art: 'lab', phases: [
      phase('office', 'Fouiller le bureau de Moreau|Search Moreau’s office', [look('photo', .34, 'EXAMINER LA PHOTO|EXAMINE THE PHOTO', 'Moreau, jeune, devant la fracture. Avant la colonie.|Moreau, young, in front of the rift. Before the colony.'), hold('safe', .52, 4, 'OUVRIR LE COFFRE|OPEN THE SAFE', 'Des ordres. Tous répondent à une même adresse.|Orders. All replying to the same address.')], [14, 3, 7]),
      phase('date', 'Authentifier l’ordre|Authenticate the order', [hold('stamp', .8, 5, 'AUTHENTIFIER LA SIGNATURE|AUTHENTICATE THE SIGNATURE', 'Direction régionale Weyland-Yutani. Deux ans avant le forage.|Weyland-Yutani regional office. Two years before the drilling.')], [10, 3, 4]), back()] }),
  a3('fever-a-szabo', { side: 'Dr Szabo' }, 'Les patients de Szabo|Szabo’s Patients', 'rescue survivors', 'ship', 'horror',
    'Retrouver les patients encore humains dans les cellules du laboratoire.|Find the patients who are still human in the laboratory cells.',
    'Dr Szabo (radio) : « Appelez-les par leur nom. Ceux qui répondent sont encore les miens. »|Dr Szabo (radio): "Call them by name. The ones who answer are still mine."',
    'Quatre patients ont répondu à leur nom. Dr Szabo a lu les trente-cinq autres à voix haute, quand même.|Four patients answered to their names. Dr Szabo read the other thirty-five aloud, all the same.',
    { roster: [DEACON, MIMIC], env: { decon: [.03, .5] }, art: 'lab', phases: [
      phase('names', 'Ouvrir les cellules occupées|Open the occupied cells', [hold('c1', .46, 4, 'OUVRIR LA CELLULE 8|OPEN CELL 8', '« Tomas Lindt », répond une voix. Deux personnes derrière lui.|"Tomas Lindt," a voice answers. Two people behind him.'), hold('c2', .72, 4, 'OUVRIR LA CELLULE 21|OPEN CELL 21', 'Une femme sort en tenant son drap comme un manteau.|A woman comes out holding her sheet like a coat.')], [14, 2, 8]),
      phase('test', 'Tester les patients|Test the patients', [triage('patients-found', .7, 4, 'Ils sont testés. Aucun n’a protesté.|They have been tested. None of them protested.')]),
      phase('out', 'Les conduire au dropship|Lead them to the dropship', [escort('patients', .7, 0, 4, 'Les patients de Szabo sont à bord.|Szabo’s patients are aboard.', { carried: 'litter' })], [11, 3, 5]), back()] })
];

export const FEVER_CAMPAIGN_V188 = Object.freeze({
  id: 'fever', order: 1, title: tx('Fièvre noire|Black Fever'), accent: '#a8b86a', art: 'rift',
  unlock: Object.freeze({ completed: 0, needs: Object.freeze([]) }),
  unlockText: tx('Ouvre après la fin de la campagne principale.|Opens after the end of the main campaign.'),
  missions: Object.freeze(missions), chapters: Object.freeze({}),
  arcs: Object.freeze([
    Object.freeze({ arc: 1, worldId: PLACES[1].worldId, place: PLACES[1].name, title: tx('Arc 1 — Pallas Rift : « La fracture »|Arc 1 — Pallas Rift: "The Rift"'), order: Object.freeze(['fever-1-1-pluie', 'fever-1-2-triage', 'fever-1-3-reservoirs', 'fever-1-4-cavite', 'fever-1-5-moreau']),
      arrival: tx('« Pallas Rift. Ne vous posez pas sous la pluie. Si vous êtes déjà posés, ne sortez pas. » Infestation aujourd’hui : {nowInfestation} %.|"Pallas Rift. Do not land in the rain. If you have already landed, do not go out." Infestation today: {nowInfestation}%.') }),
    Object.freeze({ arc: 2, worldId: PLACES[2].worldId, place: PLACES[2].name, title: tx('Arc 2 — Le Clémence : « Les lits »|Arc 2 — The Clémence: "The Beds"'), order: Object.freeze(['fever-2-1-arrimage', 'fever-2-2-isolement', 'fever-2-3-szabo', 'fever-2-4-coeur']),
      arrival: tx('Message automatique, en boucle : « Vaisseau-hôpital Clémence. Nous vous recevons. Un soignant va vous répondre. » Personne ne répond.|Automatic message, on a loop: "Hospital ship Clémence. We receive you. A carer will answer you." Nobody answers.') }),
    Object.freeze({ arc: 3, worldId: PLACES[3].worldId, place: PLACES[3].name, title: tx('Arc 3 — Orphée : « La décision »|Arc 3 — Orphée: "The Decision"'), order: Object.freeze(['fever-3-1-feu', 'fever-3-2-zero', 'fever-3-3-vaccin', 'fever-3-4-reseau']),
      arrival: tx('« Station Orphée. Le système est sous quarantaine. Tout départ de Pallas Rift sera détruit. Ceci n’est pas une négociation. »|"Orphée Station. The system is under quarantine. Any departure from Pallas Rift will be destroyed. This is not a negotiation."') })
  ]),
  call: Object.freeze({ worldId: PLACES[1].worldId, from: tx('Infirmerie de Pallas Rift · colonie minière|Pallas Rift infirmary · mining colony'), delay: 5,
    title: tx('Appel de Pallas Rift|Call from Pallas Rift'),
    body: tx('Daté du jour {sent}, reçu {delay} jours plus tard : « Fièvre, éruptions noires, comportements violents. Nous demandons une évacuation médicale. Le Clémence est venu. Il ne répond plus. » Infestation à l’envoi : {infestation} %.|Dated day {sent}, received {delay} days later: "Fever, black eruptions, violent behaviour. We request medical evacuation. The Clémence came. It no longer answers." Infestation when sent: {infestation}%.'),
    text: tx('Les foreuses de Pallas Rift ont percé une cavité ancienne, remplie d’un liquide noir. Six semaines plus tard, la colonie demande de l’aide.\n\nUn vaisseau-hôpital a été envoyé, puis s’est tu. La station Orphée a reçu l’ordre de tirer sur tout départ.|The Pallas Rift drills broke into an ancient cavity filled with black fluid. Six weeks later, the colony is asking for help.\n\nA hospital ship was sent, then went silent. Orphée Station has been ordered to fire on any departure.'),
    accepted: tx('ARGOS trace la route de Pallas Rift. Noor fait monter deux caisses de tests, puis une troisième.|ARGOS plots the course to Pallas Rift. Noor has two crates of tests brought up, then a third.') }),
  choices: Object.freeze([]),
  // §17.3: a contaminated person taken aboard starts a pathogen crisis (once).
  crises: Object.freeze([Object.freeze({ id: 'boarded', arc: 0, kind: 'pathogen', deck: 3, roomId: 'medbay', count: 1,
    when: state => ['fever-1-2-triage', 'fever-a-szabo'].some(id => (state.records[id]?.infected || 0) > 0),
    notice: tx('ALERTE PATHOGÈNE : une personne embarquée était contaminée.|PATHOGEN ALERT: a person taken aboard was contaminated.') })]),
  debriefs: Object.freeze({
    1: tx('Le puits est scellé, l’eau est coupée. Les malades les plus graves avaient déjà été évacués vers le Clémence.\n\nLe vaisseau-hôpital tourne toujours au-dessus de la fracture. Personne n’y répond.|The shaft is sealed, the water is cut off. The worst cases had already been evacuated to the Clémence.\n\nThe hospital ship still circles above the rift. Nobody aboard answers.'),
    2: tx('Trente-neuf patients transformés ont quitté le Clémence sur une navette Weyland-Yutani. Destination : Orphée, la station qui tient la quarantaine.\n\nCeux qui interdisent de partir sont ceux qui se servent.|Thirty-nine changed patients left the Clémence on a Weyland-Yutani shuttle. Destination: Orphée, the station that enforces the quarantine.\n\nThose who forbid anyone to leave are the ones helping themselves.')
  }),
  ending: Object.freeze({ title: tx('Le sort de Pallas Rift|The fate of Pallas Rift'), after: 'fever-3-4-reseau', art: 'orphee',
    text: tx('« Ordre de stérilisation : en attente de confirmation. » Mille neuf cents personnes vivent encore dans la fracture. Noor a le traitement. Inez a la souche. La console attend une réponse.|"Sterilisation order: awaiting confirmation." Nineteen hundred people still live in the rift. Noor has the treatment. Inez has the strain. The console is waiting for an answer.'),
    options: Object.freeze({
      living: Object.freeze({ label: tx('DÉSARMER LES SATELLITES ET ÉVACUER|DISARM THE SATELLITES AND EVACUATE'), title: tx('Les vivants d’abord|The Living First'), cinematic: 'cin-cf-05-a', text: tx('Les satellites s’éteignent un par un. Les navettes montent, pleines de gens testés. Le risque voyage avec eux ; le traitement aussi, transmis à l’Administration.|The satellites go dark one by one. The shuttles climb, full of tested people. The risk travels with them; so does the treatment, handed to the Administration.'), fx: fx({ morale: 6, colonists: 60, medical: -4, loyalty: { 'crew-04-noor-okafor': 10 } }) }),
      fire: Object.freeze({ label: tx('LAISSER TIRER LES SATELLITES|LET THE SATELLITES FIRE'), title: tx('Le feu|The Fire'), cinematic: 'cin-cf-05-b', text: tx('La fracture brille pendant onze minutes. Rien ne s’en échappera. Noor a rangé les tests inutilisés, un par un, sans demander qui avait appuyé.|The rift glows for eleven minutes. Nothing will escape it. Noor put away the unused tests, one by one, without asking who had pressed the key.'), fx: fx({ morale: -14, loyalty: { 'crew-04-noor-okafor': -16 }, stress: 6 }) }),
      deal: Object.freeze({ label: tx('ÉCHANGER LA SOUCHE CONTRE L’ÉVACUATION|TRADE THE STRAIN FOR THE EVACUATION'), title: tx('Le marché|The Deal'), cinematic: 'cin-cf-05-c', text: tx('La compagnie évacue la colonie en deux jours, avec une efficacité parfaite. Le caisson à trois serrures part sur le premier transport, avant les enfants.|The company evacuates the colony in two days, with perfect efficiency. The case with three locks leaves on the first transport, before the children.'), fx: fx({ credits: 600, colonists: 40, morale: -4, loyalty: { 'crew-09-inez-harlow': -8 } }) })
    }) }),
  recordFx: Object.freeze({ 'fever-a-maternite': Object.freeze({ mother: Object.freeze({ treat: fx({ medical: -2, morale: 4 }), stay: fx({ stress: 3 }) }) }) }),
  locks: Object.freeze({ 'fever-a-noor': Object.freeze({ after: 'fever-1-2-triage', text: tx('Après « Le triage » (1.2).|After "Triage" (1.2).') }), 'fever-a-maternite': Object.freeze({ after: 'fever-2-3-szabo', text: tx('Après « Dr Szabo » (2.3).|After "Dr Szabo" (2.3).') }), 'fever-a-szabo': Object.freeze({ after: 'fever-3-2-zero', text: tx('Après « Le laboratoire du niveau zéro » (3.2).|After "The Level Zero Laboratory" (3.2).') }) }),
  cinematics: Object.freeze({ 'fever-1-2-triage': 'cin-cf-02', 'fever-2-1-arrimage': 'cin-cf-03', 'fever-3-1-feu': 'cin-cf-04' }),
  recruit: Object.freeze({ after: 'fever-2-3-szabo', text: tx('Dr Hana Szabo demande un poste au bloc médical, « tant qu’il reste des gens à rendre à leur nom ».|Dr Hana Szabo asks for a post in the medical bay, "as long as there are people to give back their names".') })
});
