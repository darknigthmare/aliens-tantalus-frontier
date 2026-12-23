// V188 spec 017 — the original archives of the MIRE programme (bible §26.2 option B, §26.3-§26.7): data only.
// Places, roles, titles, courses, endings and gains come from the tables of §26; briefings, steps, values and lines are
// [PROPOSÉ]. Rules of §26.1: the player is an original person of the place, never someone from the work; the archive stops
// before the event the work tells; the places the company documented poorly look rebuilt (`env.model`). Owner decision of
// 2026-11-28: these archives are side missions of the real campaign. Nobody carries a weapon (`env.unarmed`).
import { worldWriterV188, place, tx, E, look, hold, reach, escort, defend, clear, choice, phase, back, fx } from './world-mission-kit-v188.js';

const m = worldWriterV188('archive');
const CUT = '— MODÈLE INTERROMPU · DONNÉES INSUFFISANTES —|— MODEL INTERRUPTED · INSUFFICIENT DATA —';
/** The line that ends an archive: the cut, then what it leaves. */
const cut = text => { const [fr, en] = text.split('|'), [cutFr, cutEn] = CUT.split('|'); return `${cutFr}\n\n${fr}|${cutEn}\n\n${en}`; };
const role = (name, model, extra = {}) => Object.freeze({ unarmed: true, persona: tx(name), model, ...extra });

const TOWED = place('world-15-uscss-nostromo', 'Raffinerie remorquée, 2122|Towed refinery, 2122'), SEVASTOPOL = place('world-04-sevastopol', 'Sevastopol, 2137|Sevastopol, 2137'), RENAISSANCE = place('world-13-renaissance-station', 'Renaissance, 2142|Renaissance, 2142'),
  ACHERON = place('world-01-acheron-lv-426', 'Hadley’s Hope, 2179|Hadley’s Hope, 2179'), FURY = place('world-03-fiorina-161', 'Fiorina 161, 2179|Fiorina 161, 2179'), KATANGA = place('world-07-katanga', 'Katanga, 2202|Katanga, 2202');
const LEV = 'Lev Marchetti, technicien de la raffinerie|Lev Marchetti, refinery technician', YARA = 'Yara Okonedo, maintenance Seegson|Yara Okonedo, Seegson maintenance', ILAN = 'Ilan Varga, laborantin de nuit|Ilan Varga, night laboratory technician',
  RUBEN = 'Ruben Akintola, technicien du processeur|Ruben Akintola, processor technician', SILAS = 'Silas Brennan, détenu à la fonderie|Silas Brennan, foundry inmate', NADIA = 'Nadia Ferreira, opératrice de raffinage|Nadia Ferreira, refining operator';

export const WORLD_ARCHIVE_V188 = Object.freeze([
  // —— §26.2 option B: the towed refinery, on the way home, before the signal ——
  m('mire-nostromo-b-1', 'R', TOWED, 'bench1', 'La tournée|The Round', 'restore atmospheric processing', 'ship', 'tension',
    'Technicien de la raffinerie remorquée : faire la tournée de maintenance pendant que l’équipage du remorqueur dort.|Technician of the towed refinery: do the maintenance round while the tug’s crew sleeps.',
    'Lev Marchetti (journal) : « Vingt millions de tonnes derrière le remorqueur, et moi dedans. La compagnie a oublié de le dire à l’équipage. »|Lev Marchetti (log): "Twenty million tonnes behind the tug, and me inside. The company forgot to tell the crew."',
    'Le modèle note : « Présence d’un technicien : probable à 61 %. »|The model notes: "Presence of a technician: 61 per cent likely."',
    { year: 2122, art: 'engine', env: role(LEV, [[.6, .82]]), phases: [
      phase('round', 'Relever les manomètres|Read the gauges', [look('g1', .22, 'RELEVER LE MANOMÈTRE 1|READ GAUGE 1', 'Dans le vert.|In the green.'), look('g2', .42, 'RELEVER LE MANOMÈTRE 2|READ GAUGE 2', 'Dans le vert.|In the green.'), look('g3', .64, 'RELEVER LE MANOMÈTRE 3|READ GAUGE 3', 'Dans le vert. Ça ne veut rien dire, le verre est cassé.|In the green. It means nothing, the glass is broken.')]),
      phase('leak', 'Réparer la fuite|Fix the leak', [hold('leak', .8, 7, 'RESSERRER LA BRIDE|TIGHTEN THE FLANGE', 'La vapeur s’arrête. On entend enfin le silence.|The steam stops. At last you can hear the silence.')]), back('Rejoindre la cabine|Get back to the cabin')] }),
  m('mire-nostromo-b-2', 'R', TOWED, 'bench1', 'Les cuves|The Tanks', 'secure the power loader', 'ship', 'tension',
    'Inspecter les cuves : l’une d’elles pèse plus lourd que sur le papier.|Inspect the tanks: one of them weighs more than it does on paper.',
    'Lev Marchetti (journal) : « Cuve onze. Quarante tonnes de trop. Le minerai ne prend pas de poids en voyage. Moi, si. »|Lev Marchetti (log): "Tank eleven. Forty tonnes too many. Ore does not put on weight when travelling. I do."',
    'La différence figurait dans une annexe du contrat, que personne n’avait lue.|The difference was in an appendix of the contract, which nobody had read.',
    { year: 2122, after: 'mire-nostromo-b-1', art: 'works', env: role(LEV, [[.4, .6]]), phases: [
      phase('walk', 'Descendre aux cuves|Go down to the tanks', [look('t9', .26, 'SONDER LA CUVE 9|SOUND TANK 9', 'Le son est plein.|The sound is full.'), look('t11', .5, 'SONDER LA CUVE 11|SOUND TANK 11', 'Le son est creux, puis plein, puis creux.|The sound is hollow, then full, then hollow.')]),
      phase('drain', 'Purger la cuve onze|Bleed tank eleven', [hold('v1', .56, 5, 'OUVRIR LA PURGE|OPEN THE BLEED VALVE', 'De l’eau. Quarante tonnes d’eau.|Water. Forty tonnes of water.'), defend('v2', .56, 22, 'La cuve est vide. Le remorqueur va plus vite, un tout petit peu.|The tank is empty. The tug is going faster, by a very little.')]), back('Rejoindre la cabine|Get back to the cabin')] }),
  m('mire-nostromo-b-3', 'R', TOWED, 'bench1', 'La liaison|The Link', 'recover black-box data', 'ship', 'tension',
    'La liaison avec le remorqueur est tombée. La remettre en route depuis la raffinerie.|The link with the tug has gone down. Restore it from the refinery.',
    'Lev Marchetti (journal) : « Je les appelle depuis quatre jours. Ils dorment. J’aime bien leur raconter ma journée quand même. »|Lev Marchetti (log): "I have been calling them for four days. They are asleep. I like telling them about my day anyway."',
    'La liaison est rétablie. Une machine a répondu : « Noté. »|The link is back. A machine answered: "Noted."',
    { year: 2122, after: 'mire-nostromo-b-2', art: 'server', env: role(LEV, [[.24, .44]]), phases: [
      phase('trace', 'Suivre le câble|Follow the cable', [look('c1', .28, 'CONTRÔLER LE COFFRET|CHECK THE BOX', 'Le câble est bon jusqu’ici.|The cable is good up to here.'), look('c2', .56, 'CONTRÔLER LE COFFRET|CHECK THE BOX', 'Bon ici aussi. Le défaut est de l’autre côté.|Good here too. The fault is on the other side.')]),
      phase('fix', 'Rétablir la liaison|Restore the link', [hold('f1', .78, 6, 'SHUNTER LE RELAIS|BYPASS THE RELAY', 'Un voyant passe au vert. Au loin, un autre lui répond.|A light turns green. Far off, another answers it.')]), back('Rejoindre la cabine|Get back to the cabin')] }),
  m('mire-nostromo-b-4', 'R', TOWED, 'bench1', 'Le signal|The Signal', 'recover black-box data', 'ship', 'horror',
    'La trajectoire change sans raison. Comprendre pourquoi, depuis l’arrière.|The course changes for no reason. Find out why, from the back.',
    'Lev Marchetti (journal) : « On a tourné. Je l’ai senti dans ma tasse. Personne ne tourne ici. Il n’y a rien ici. »|Lev Marchetti (log): "We turned. I felt it in my cup. Nobody turns out here. There is nothing out here."',
    cut('Dernière mesure : un signal répété toutes les douze secondes. Le modèle ignore ce qu’est devenu le technicien. Le contrat ne mentionnait personne.|Last reading: a signal repeating every twelve seconds. The model does not know what became of the technician. The contract mentioned no one.'),
    { year: 2122, after: 'mire-nostromo-b-3', art: 'ring', env: role(LEV, [[.5, .95]]), phases: [
      phase('cup', 'Mesurer le virage|Measure the turn', [look('cup', .24, 'REGARDER LA TASSE|LOOK AT THE CUP', 'Le café penche de deux degrés.|The coffee is tilting by two degrees.'), look('port', .46, 'REGARDER PAR LE HUBLOT|LOOK OUT OF THE PORTHOLE', 'Une étoile qui n’y était pas. Une planète, plutôt.|A star that was not there. A planet, rather.')]),
      phase('signal', 'Écouter|Listen', [hold('signal', .76, 8, 'ÉCOUTER LE SIGNAL|LISTEN TO THE SIGNAL', 'Douze secondes. Rien. Douze secondes. Le voilà.|Twelve seconds. Nothing. Twelve seconds. There it is.')]), back('Rejoindre la cabine|Get back to the cabin')] }),

  // —— §26.3 Sevastopol ——
  m('mire-sevastopol-1', 'R', SEVASTOPOL, 'bench1', 'La ronde|The Rounds', 'restore atmospheric processing', 'ship', 'tension',
    'Faire la ronde du quartier des transits : relever trois compteurs, réparer un ascenseur, répondre à un habitant inquiet.|Do the rounds of the transit quarter: read three meters, repair a lift, answer a worried resident.',
    'Yara Okonedo (carnet) : « Ronde de six heures. Trois compteurs, un ascenseur, et monsieur Adeyemi, qui entend des pas dans son plafond. »|Yara Okonedo (notebook): "Six o’clock rounds. Three meters, one lift, and Mr Adeyemi, who hears footsteps in his ceiling."',
    'Ronde terminée. Dans la case « remarques » : « Pas dans le plafond. À revoir. »|Rounds completed. Under "remarks": "Footsteps in the ceiling. To be looked at."',
    { year: 2137, art: 'server', env: role(YARA, [[.68, .84]]), phases: [
      phase('meters', 'Relever les trois compteurs|Read the three meters', [look('m1', .2, 'RELEVER LE COMPTEUR 1|READ METER 1', '4 117. Comme hier.|4,117. Same as yesterday.'), look('m2', .38, 'RELEVER LE COMPTEUR 2|READ METER 2', '2 960. Comme hier.|2,960. Same as yesterday.'), look('m3', .56, 'RELEVER LE COMPTEUR 3|READ METER 3', '9 002. Hier : 8 400.|9,002. Yesterday: 8,400.')]),
      phase('lift', 'Réparer l’ascenseur|Repair the lift', [hold('lift', .72, 7, 'RÉPARER L’ASCENSEUR|REPAIR THE LIFT', 'La cabine redescend. Elle était montée toute seule.|The cabin comes back down. It had gone up on its own.')]),
      phase('door', 'Répondre à monsieur Adeyemi|Answer Mr Adeyemi', [choice('answer', .86, 'MONSIEUR ADEYEMI|MR ADEYEMI', [['calm', .82, 'LE RASSURER|REASSURE HIM', '« C’est la ventilation. — La ventilation boite ? »|"It is the ventilation." "Does the ventilation limp?"'], ['listen', .91, 'ÉCOUTER LE PLAFOND AVEC LUI|LISTEN TO THE CEILING WITH HIM', 'Vous écoutez ensemble. Rien. Puis un pas. Un seul.|You listen together. Nothing. Then a step. Just one.']])]), back('Finir la ronde|Finish the rounds')] }),
  m('mire-sevastopol-2', 'R', SEVASTOPOL, 'bench1', 'Les rations|The Rations', 'escort a colony convoy', 'ship', 'tension',
    'Escorter une livraison de vivres sans provoquer d’émeute ; un synthétique de service applique la règle à la lettre.|Escort a food delivery without starting a riot; a service synthetic applies the rule to the letter.',
    'Synthétique de service (haut-parleur) : « Une ration par personne présente. Les absents ne sont pas présents. »|Service synthetic (speaker): "One ration per person present. Those absent are not present."',
    'Quarante et une rations, quarante-quatre personnes. Yara a noté : « Compté deux fois. Pareil. »|Forty-one rations, forty-four people. Yara wrote: "Counted twice. Same."',
    { year: 2137, after: 'mire-sevastopol-1', art: 'docks', env: role(YARA, [[.3, .46]]), phases: [
      phase('load', 'Ouvrir la réserve|Open the store', [hold('store', .24, 5, 'OUVRIR LA RÉSERVE|OPEN THE STORE', 'Trois chariots. L’an dernier : neuf.|Three trolleys. Last year: nine.')]),
      phase('walk', 'Conduire les porteurs|Lead the porters', [escort('porters', .24, .74, 3, 'Les chariots sont arrivés. Personne n’a couru. Il s’en est fallu de peu.|The trolleys have arrived. Nobody ran. It was a near thing.')]),
      phase('rule', 'Régler la distribution|Settle the distribution', [choice('rule', .82, 'LE SYNTHÉTIQUE BLOQUE LA FILE|THE SYNTHETIC IS BLOCKING THE QUEUE', [['letter', .78, 'APPLIQUER LA RÈGLE|APPLY THE RULE', '« Merci de votre patience. » La file se vide. Trois enfants restent.|"Thank you for your patience." The queue empties. Three children remain.'], ['spirit', .87, 'DÉCLARER LES ABSENTS PRÉSENTS|DECLARE THE ABSENT PRESENT', '« Présence enregistrée. » La machine salue trois personnes qui ne sont pas là.|"Presence recorded." The machine greets three people who are not there.']])]), back('Rentrer|Go home')] }),
  m('mire-sevastopol-3', 'R', SEVASTOPOL, 'bench1', 'Les disparus du niveau bas|Missing on the Lower Level', 'navigate the vent network', 'ship', 'horror',
    'Deux techniciens ne répondent plus. Descendre dans les niveaux techniques ; ne trouver que des signes.|Two technicians no longer answer. Go down to the technical levels; find nothing but signs.',
    'Yara Okonedo (carnet) : « Bram et Osei, niveau bas, depuis hier. On dit qu’ils ont pris une navette. Aucune navette n’est partie. »|Yara Okonedo (notebook): "Bram and Osei, lower level, since yesterday. People say they took a shuttle. No shuttle has left."',
    'Deux noms ajoutés au tableau des absents. Le tableau est plein.|Two names added to the absence board. The board is full.',
    { year: 2137, after: 'mire-sevastopol-2', art: 'relay', env: role(YARA, [[.5, .8]]), phases: [
      phase('signs', 'Suivre leurs traces|Follow their trail', [look('tools', .26, 'EXAMINER LES OUTILS|EXAMINE THE TOOLS', 'La boîte est ouverte. Les outils sont rangés par taille. Bram ne range jamais.|The box is open. The tools are sorted by size. Bram never sorts anything.'), look('lamp', .46, 'RAMASSER LA LAMPE|PICK UP THE LAMP', 'Elle est encore allumée.|It is still on.'), look('vent', .68, 'ÉCLAIRER LE CONDUIT|LIGHT THE DUCT', 'La grille est ouverte. Les vis sont à l’intérieur.|The grille is open. The screws are on the inside.')]),
      phase('close', 'Refermer le conduit|Close the duct', [hold('close', .76, 7, 'REFERMER LA GRILLE|CLOSE THE GRILLE', 'Quatre vis. Vous en remettez six.|Four screws. You put six back.')]),
      phase('up', 'Remonter|Climb back up', [reach('up', .22, 'Vous n’avez pas couru. Presque pas.|You did not run. Hardly at all.', { back: true })]), back('Rejoindre l’ascenseur|Reach the lift')] }),
  m('mire-sevastopol-4', 'R', SEVASTOPOL, 'bench1', 'Mode de sécurité|Safe Mode', 'escape the quarantine', 'ship', 'horror',
    'Le réseau verrouille les portes et les synthétiques passent en procédure d’urgence. Ramener trois habitants au refuge avant le verrouillage.|The network is locking the doors and the synthetics are switching to emergency procedure. Get three residents to the shelter before lockdown.',
    'Annonce de la station : « Restez calmes. Un assistant va vous rejoindre. Ne quittez pas l’assistant. »|Station announcement: "Remain calm. An assistant will join you. Do not leave the assistant."',
    cut('Trois habitants au refuge. Pièce versée au dossier : le schéma de mise à jour des synthétiques Seegson. Protocole MIRE disponible : procédure Seegson.|Three residents in the shelter. Added to the file: the update schematic of the Seegson synthetics. MIRE protocol available: Seegson procedure.'),
    { year: 2137, after: 'mire-sevastopol-3', roster: [E.JOE], art: 'workshop', env: role(YARA, [[.6, .9]], { stop: true }), phases: [
      phase('door', 'Bloquer la porte du quartier|Jam the quarter’s door', [hold('jam', .4, 6, 'CALER LA PORTE|WEDGE THE DOOR', 'La porte force, puis renonce.|The door strains, then gives up.')]),
      phase('assist', 'Arrêter les assistants|Stop the assistants', [clear('assist', .56, 2, 'Deux assistants immobiles, la main tendue.|Two assistants, motionless, holding out a hand.', { stopOnly: true })]),
      phase('home', 'Conduire les habitants au refuge|Lead the residents to the shelter', [escort('residents', .56, .08, 3, 'La porte du refuge se ferme derrière eux.|The shelter door closes behind them.')]), back('Entrer dans le refuge|Enter the shelter')] }),

  // —— §26.4 Renaissance ——
  m('mire-renaissance-1', 'R', RENAISSANCE, 'bench1', 'Le quart de nuit|The Night Shift', 'recover black-box data', 'ship', 'tension',
    'Prendre la relève, vérifier les chambres froides et les cultures. Les instruments relèvent de petites variations de température.|Take over the shift, check the cold rooms and the cultures. The instruments show small variations in temperature.',
    'Ilan Varga (journal) : « Nuit 212. Chambre 3 : moins 80. Chambre 4 : moins 80. Chambre 5 : moins 79,6. J’aime les nuits où il n’y a que ça. »|Ilan Varga (log): "Night 212. Room 3: minus 80. Room 4: minus 80. Room 5: minus 79.6. I like nights when that is all there is."',
    'Chambre 5 : moins 79,1. Ilan l’a souligné.|Room 5: minus 79.1. Ilan underlined it.',
    { year: 2142, art: 'lab', env: role(ILAN, [[.36, .5]]), phases: [
      phase('rooms', 'Relever les chambres froides|Read the cold rooms', [look('r3', .24, 'RELEVER LA CHAMBRE 3|READ ROOM 3', 'Moins 80.|Minus 80.'), look('r4', .44, 'RELEVER LA CHAMBRE 4|READ ROOM 4', 'Moins 80.|Minus 80.'), look('r5', .64, 'RELEVER LA CHAMBRE 5|READ ROOM 5', 'Moins 79,4. Le joint est neuf.|Minus 79.4. The seal is new.')]),
      phase('fix', 'Régler le compresseur|Adjust the compressor', [hold('fix', .8, 6, 'RÉGLER LE COMPRESSEUR|ADJUST THE COMPRESSOR', 'Le compresseur force. Quelque chose chauffe, dedans.|The compressor is straining. Something in there is giving off heat.')]), back('Finir le quart|Finish the shift')] }),
  m('mire-renaissance-2', 'R', RENAISSANCE, 'bench1', 'La gravité|Gravity', 'restore atmospheric processing', 'ship', 'tension',
    'Un module perd sa gravité artificielle. Remettre en route les stabilisateurs en traversant un module où les objets flottent.|A module is losing its artificial gravity. Restart the stabilisers by crossing a module where objects float.',
    'Ilan Varga (journal) : « Le module C flotte. Quarante boîtes de Petri aussi. L’une est ouverte. »|Ilan Varga (log): "Module C is floating. So are forty Petri dishes. One of them is open."',
    'Trente-neuf boîtes retrouvées. Ilan a cherché la quarantième jusqu’au matin.|Thirty-nine dishes found. Ilan looked for the fortieth until morning.',
    { year: 2142, after: 'mire-renaissance-1', art: 'ring', env: role(ILAN, [[.55, .75]], { zero: { from: .16, to: .92, until: 's2' } }), phases: [
      phase('float', 'Traverser le module|Cross the module', [reach('float', .5, 'Vous poussez une chaise du bout du doigt. Elle part pour longtemps.|You push a chair with one fingertip. It leaves for a long time.')]),
      phase('stab', 'Relancer les stabilisateurs|Restart the stabilisers', [hold('s1', .64, 5, 'RELANCER LE STABILISATEUR 1|RESTART STABILISER 1', 'Les objets hésitent.|The objects hesitate.'), hold('s2', .84, 5, 'RELANCER LE STABILISATEUR 2|RESTART STABILISER 2', 'Tout tombe à la fois. Sauf une chose, qui met un peu plus de temps.|Everything falls at once. Except one thing, which takes a little longer.')]), back('Finir le quart|Finish the shift')] }),
  m('mire-renaissance-3', 'R', RENAISSANCE, 'bench1', 'L’échantillon 14|Sample 14', 'recover black-box data', 'ship', 'horror',
    'Une cuve de l’inventaire est vide sans trace de transfert. Remonter les journaux et les caméras.|One vat in the inventory is empty with no record of a transfer. Trace the logs and the cameras.',
    'Ilan Varga (journal) : « Échantillon 14 : absent. Bon de sortie : absent. Personne n’a l’air surpris, ce qui est la surprise. »|Ilan Varga (log): "Sample 14: absent. Release form: absent. Nobody looks surprised, which is the surprise."',
    'Ilan a rempli le formulaire d’incident. Le formulaire a été classé avant d’être envoyé.|Ilan filled in the incident form. The form was filed before it was sent.',
    { year: 2142, after: 'mire-renaissance-2', art: 'tanks', env: role(ILAN, [[.6, .82]]), phases: [
      phase('vat', 'Examiner la cuve|Examine the vat', [look('vat', .28, 'EXAMINER LA CUVE 14|EXAMINE VAT 14', 'Vide. La buée est à l’intérieur, à hauteur de visage.|Empty. The condensation is on the inside, at face height.'), look('log', .46, 'LIRE LE JOURNAL DES SORTIES|READ THE RELEASE LOG', 'Une ligne effacée. On voit encore la largeur du nom.|One line erased. You can still see how long the name was.')]),
      phase('cam', 'Revoir les images|Review the footage', [hold('cam', .7, 7, 'REVOIR LA NUIT 209|REVIEW NIGHT 209', '3 h 12 : la porte s’ouvre. Personne n’entre. Elle se referme.|3.12 am: the door opens. Nobody comes in. It closes.')]), back('Finir le quart|Finish the shift')] }),
  m('mire-renaissance-4', 'R', RENAISSANCE, 'bench1', 'Verrouillage|Lockdown', 'escape the quarantine', 'ship', 'horror',
    'La station verrouille le laboratoire ; l’alerte d’orbite s’allume. Mettre les données à l’abri avant la coupure.|The station is locking down the laboratory; the orbit alarm comes on. Get the data to safety before the cut.',
    'Ilan Varga (journal) : « L’alerte dit “dérive orbitale”. La porte dit “confinement”. Elles ne se sont pas concertées. »|Ilan Varga (log): "The alarm says \'orbital drift\'. The door says \'containment\'. They have not consulted each other."',
    cut('Les données sont dans la capsule. Pièce versée au dossier : le registre de transfert d’échantillons. Protocole MIRE disponible : chaîne du froid.|The data is in the capsule. Added to the file: the sample transfer register. MIRE protocol available: cold chain.'),
    { year: 2142, after: 'mire-renaissance-3', art: 'lab', env: role(ILAN, [[.44, .95]]), phases: [
      phase('copy', 'Copier le registre|Copy the register', [hold('copy', .3, 6, 'COPIER LE REGISTRE|COPY THE REGISTER', 'Quatre ans de nuits, dans une boîte de la taille d’une main.|Four years of nights, in a box the size of a hand.')]),
      phase('door', 'Passer la porte qui se ferme|Get through the closing door', [hold('door', .52, 5, 'RETENIR LA PORTE|HOLD THE DOOR', 'Vous passez de côté. La blouse reste.|You slip through sideways. The lab coat does not.')]),
      phase('pod', 'Déposer les données dans la capsule|Put the data in the capsule', [hold('pod', .84, 6, 'CHARGER LA CAPSULE|LOAD THE CAPSULE', 'La capsule est pleine. Il n’y avait de place que pour la boîte.|The capsule is full. There was only room for the box.')]), back('Chercher une autre sortie|Look for another way out')] }),

  // —— §26.5 Hadley's Hope ——
  m('mire-acheron-1', 'R', ACHERON, 'bench1', 'Le vent|The Wind', 'restore atmospheric processing', 'colony', 'tension',
    'Une journée de travail : traverser la colonie dans la tempête, réparer une conduite du processeur, retour au mess.|A day’s work: cross the colony in the storm, repair a processor pipe, back to the mess.',
    'Ruben Akintola (carnet) : « Vent : 90. Visibilité : ma main. Menu : maïs. On est mercredi. »|Ruben Akintola (notebook): "Wind: 90. Visibility: my hand. Menu: corn. It is Wednesday."',
    'Conduite réparée. Au mess, on lui avait gardé du maïs.|Pipe repaired. At the mess, they had kept him some corn.',
    { year: 2179, art: 'shaft', env: role(RUBEN, [[.3, .42]]), phases: [
      phase('storm', 'Traverser la tempête|Cross the storm', [look('sign', .26, 'SUIVRE LA CORDE|FOLLOW THE ROPE', 'Quelqu’un a noué un ruban par dizaine de mètres. Des rubans d’école.|Someone has tied a ribbon every ten metres. School ribbons.')]),
      phase('pipe', 'Réparer la conduite|Repair the pipe', [hold('p1', .6, 5, 'FERMER L’AMONT|CLOSE THE UPSTREAM VALVE', 'Le sifflement baisse d’un ton.|The whistling drops by a note.'), hold('p2', .76, 7, 'SOUDER LA CONDUITE|WELD THE PIPE', 'La soudure tient. Le processeur respire.|The weld holds. The processor is breathing.')]), back('Rentrer au mess|Go back to the mess')] }),
  m('mire-acheron-2', 'R', ACHERON, 'bench1', 'Les familles|The Families', 'escort a colony convoy', 'colony', 'tension',
    'Livrer des pièces à l’école et à l’infirmerie ; rencontrer les colons.|Deliver parts to the school and the infirmary; meet the colonists.',
    'L’institutrice (interphone) : « Le chauffage de la classe des petits, Ruben. Et ils veulent savoir si le processeur a un nom. »|The teacher (intercom): "The heating in the little ones’ classroom, Ruben. And they want to know whether the processor has a name."',
    'Le processeur s’appelle Gaston depuis seize heures. Vote à main levée.|The processor has been called Gaston since four o’clock. By a show of hands.',
    { year: 2179, after: 'mire-acheron-1', art: 'ward', env: role(RUBEN, [[.7, .84]]), phases: [
      phase('school', 'Réparer le chauffage de l’école|Repair the school’s heating', [hold('heat', .3, 6, 'CHANGER LE THERMOSTAT|CHANGE THE THERMOSTAT', 'Vingt degrés. Onze manteaux tombent par terre.|Twenty degrees. Eleven coats hit the floor.')]),
      phase('walk', 'Raccompagner la classe|Walk the class home', [escort('class', .3, .76, 4, 'Tout le monde est arrivé. Une moufle manque.|Everyone has arrived. One mitten is missing.')]),
      phase('clinic', 'Livrer l’infirmerie|Deliver to the infirmary', [look('box', .86, 'POSER LA CAISSE|SET DOWN THE CRATE', '« Merci. Rien de grave, cette semaine. »|"Thank you. Nothing serious this week."')]), back('Rentrer au mess|Go back to the mess')] }),
  m('mire-acheron-3', 'R', ACHERON, 'bench1', 'L’infirmerie|The Infirmary', 'rescue survivors', 'colony', 'horror',
    'Un patient est amené dans un état que le médecin ne comprend pas. Récupérer du matériel médical dans un entrepôt du quartier technique.|A patient is brought in with a condition the doctor does not understand. Fetch medical equipment from a store in the technical quarter.',
    'Le médecin de la colonie (interphone) : « Il me faut le scanner portatif. Vite. Et n’entrez pas dans la chambre. »|The colony’s doctor (intercom): "I need the portable scanner. Quickly. And do not go into the room."',
    'Le médecin a regardé l’image, puis a demandé une liaison avec la Terre. File d’attente : dix-neuf jours.|The doctor looked at the picture, then asked for a link to Earth. Waiting time: nineteen days.',
    { year: 2179, after: 'mire-acheron-2', art: 'clinic', env: role(RUBEN, [[.5, .66]]), phases: [
      phase('store', 'Trouver le scanner|Find the scanner', [look('list', .34, 'LIRE L’INVENTAIRE|READ THE INVENTORY', '« Scanner portatif : prêté. » À qui ?|"Portable scanner: on loan." To whom?'), hold('crate', .72, 6, 'OUVRIR LA CAISSE|OPEN THE CRATE', 'Il était au fond, sous les décorations de Noël.|It was at the bottom, under the Christmas decorations.')]),
      phase('back1', 'Le rapporter|Bring it back', [reach('ward', .28, 'Le médecin ouvre juste assez pour passer la main.|The doctor opens the door just wide enough for a hand.', { back: true }), look('glass', .22, 'REGARDER PAR LA VITRE|LOOK THROUGH THE GLASS', 'Le patient dort. Quelque chose, sur son visage, dort aussi.|The patient is asleep. Something on the patient’s face is asleep too.')]), back('Rentrer au mess|Go back to the mess')] }),
  m('mire-acheron-4', 'R', ACHERON, 'bench1', 'Les conduits du niveau C|The Ducts on Level C', 'navigate the vent network', 'colony', 'horror',
    'Des ouvriers ne reviennent pas du niveau C. Y descendre avec une lampe et un détecteur de mouvement.|Workers have not come back from level C. Go down there with a lamp and a motion tracker.',
    'Ruben Akintola (carnet) : « Quatre gars, niveau C, depuis hier soir. Le détecteur dit qu’il y a du monde. Il ne dit pas qui. »|Ruben Akintola (notebook): "Four lads, level C, since last night. The tracker says there are people. It does not say who."',
    'Ruben a fermé la porte du niveau C et s’est assis contre elle. Longtemps.|Ruben closed the level C door and sat down against it. For a long time.',
    { year: 2179, after: 'mire-acheron-3', roster: [E.DRONE], art: 'nest', env: role(RUBEN, [[.56, .9]], { sleepers: [.6, .78, 2] }), phases: [
      phase('down', 'Descendre au niveau C|Go down to level C', [look('glove', .3, 'EXAMINER LE GANT|EXAMINE THE GLOVE', 'Collé au mur. Le mur est tiède.|Stuck to the wall. The wall is warm.'), look('wall', .52, 'ÉCLAIRER LE MUR|LIGHT THE WALL', 'Il y a quelqu’un dans le mur. Il respire encore.|There is someone in the wall. Still breathing.')]),
      phase('see', 'Ne pas faire de bruit|Make no noise', [look('see', .58, 'LEVER LA LAMPE|RAISE THE LAMP', 'Ce que vous preniez pour des tuyaux a des mains.|What you took for pipes has hands.')]),
      phase('up', 'Reculer sans courir|Back away without running', [reach('up', .3, 'La porte. Enfin la porte.|The door. The door at last.', { back: true }), hold('shut', .26, 6, 'FERMER LE NIVEAU C|CLOSE LEVEL C', 'Verrouillé. De l’autre côté, quelque chose essaie la poignée.|Locked. On the other side, something is trying the handle.')]), back('Remonter|Climb back up')] }),
  m('mire-acheron-5', 'R', ACHERON, 'bench1', 'Plus de réponse|No Answer', 'defend the colony', 'colony', 'horror',
    'Les liaisons tombent une par une. Barricader le bloc d’habitation et rassembler les colons.|The links are going down one by one. Barricade the housing block and gather the colonists.',
    'Ruben Akintola (carnet) : « On soude les portes. Les enfants tiennent la lampe. Ils la tiennent très bien. »|Ruben Akintola (notebook): "We are welding the doors shut. The children are holding the lamp. They hold it very well."',
    cut('Dernière liaison éteinte. Pièce versée au dossier : les ordres de la compagnie reçus par la colonie. Protocole MIRE disponible : routine coloniale.|Last link lost. Added to the file: the company orders received by the colony. MIRE protocol available: colonial routine.'),
    { year: 2179, after: 'mire-acheron-4', art: 'ward', env: role(RUBEN, [[.62, .95]]), phases: [
      phase('weld', 'Souder les portes|Weld the doors', [hold('d1', .24, 6, 'SOUDER LA PORTE NORD|WELD THE NORTH DOOR', 'Porte nord.|North door.'), hold('d2', .5, 6, 'SOUDER LA PORTE EST|WELD THE EAST DOOR', 'Porte est. Il reste de quoi souder une porte.|East door. There is enough left to weld one more.')]),
      phase('gather', 'Rassembler les colons|Gather the colonists', [escort('all', .76, .4, 5, 'Tout le monde est là. On ne compte pas à voix haute.|Everyone is here. Nobody counts out loud.')]),
      phase('call', 'Garder la dernière liaison ouverte|Keep the last link open', [defend('call', .4, 30, '« Ici Hadley’s Hope. Nous sommes… » Le voyant s’éteint.|"This is Hadley’s Hope. We are…" The light goes out.')]), back('Rejoindre les autres|Join the others')] }),

  // —— §26.6 Fiorina 161 ——
  m('mire-fiorina-1', 'R', FURY, 'bench1', 'Le plomb|The Lead', 'secure the power loader', 'colony', 'tension',
    'Travail à la fonderie : charger un creuset, faire couler, nettoyer.|Work in the foundry: load a crucible, pour, clean up.',
    'Silas Brennan (carnet) : « Douze heures de plomb, une heure de prière, huit de sommeil. Il en manque trois. Personne ne sait où elles vont. »|Silas Brennan (notebook): "Twelve hours of lead, one of prayer, eight of sleep. That leaves three. Nobody knows where they go."',
    'Quarante lingots. Le chef a dit « bien ». Silas l’a écrit avec la date.|Forty ingots. The boss said "good". Silas wrote it down, with the date.',
    { year: 2179, art: 'foundry', env: role(SILAS, [[.36, .5]]), phases: [
      phase('load', 'Charger le creuset|Load the crucible', [hold('load', .3, 6, 'CHARGER LE CREUSET|LOAD THE CRUCIBLE', 'Le plomb fond sans bruit. C’est le seul ici.|The lead melts without a sound. It is the only one here that does.')]),
      phase('pour', 'Faire couler|Pour', [hold('pour', .58, 6, 'OUVRIR LA COULÉE|OPEN THE POUR', 'La lumière de la coulée fait des ombres à tout le monde. Même aux absents.|The glow of the pour gives everyone a shadow. Even those who are not there.')]),
      phase('clean', 'Nettoyer|Clean up', [look('sweep', .78, 'BALAYER LES SCORIES|SWEEP UP THE SLAG', 'Propre. Demain, pareil.|Clean. Tomorrow, the same.')]), back('Rejoindre le réfectoire|Go to the refectory')] }),
  m('mire-fiorina-2', 'R', FURY, 'bench1', 'Les rats|The Rats', 'purge a reactor nest', 'colony', 'horror',
    'Chasser la vermine des réserves avec les autres détenus, à la torche, dans les galeries.|Drive the vermin from the stores with the other inmates, by torchlight, through the galleries.',
    'Silas Brennan (carnet) : « Les rats mangent la farine. Nous, on mange le reste. On a une question d’équité à régler. »|Silas Brennan (notebook): "The rats eat the flour. We eat what is left. There is a question of fairness to settle."',
    'La farine est sauvée. Les rats ont pris la galerie nord. Ils courent toujours vers le nord.|The flour is saved. The rats took the north gallery. They always run north.',
    { year: 2179, after: 'mire-fiorina-1', art: 'burrow', env: role(SILAS, [[.6, .8]]), phases: [
      phase('torch', 'Allumer les torches|Light the torches', [hold('t1', .26, 3, 'ALLUMER LA TORCHE|LIGHT THE TORCH', 'Une vingtaine d’yeux. Ils s’éloignent.|Twenty eyes or so. They move away.'), hold('t2', .46, 3, 'ALLUMER LA TORCHE|LIGHT THE TORCH', 'Cinquante. Ils s’éloignent.|Fifty. They move away.'), hold('t3', .66, 3, 'ALLUMER LA TORCHE|LIGHT THE TORCH', 'Aucun. C’est pire.|None. That is worse.')]),
      phase('plug', 'Boucher la galerie|Plug the gallery', [hold('plug', .8, 6, 'BOUCHER LA GALERIE|PLUG THE GALLERY', 'Sac de sable, planche, prière.|Sandbag, plank, prayer.')]), back('Rejoindre le réfectoire|Go to the refectory')] }),
  m('mire-fiorina-3', 'R', FURY, 'bench1', 'Le courrier|The Mail', 'recover black-box data', 'colony', 'tension',
    'Le service médical attend une livraison qui n’arrive pas. Aller la chercher dans un hangar à moitié abandonné.|The medical service is waiting for a delivery that has not come. Fetch it from a half-abandoned hangar.',
    'Le médecin de l’installation (interphone) : « Une caisse, Brennan. Pas deux. Ne lisez pas l’étiquette. »|The facility’s doctor (intercom): "One crate, Brennan. Not two. Do not read the label."',
    'Silas a lu l’étiquette. Il a écrit dans son carnet : « Je n’ai rien lu. »|Silas read the label. He wrote in his notebook: "I read nothing."',
    { year: 2179, after: 'mire-fiorina-2', art: 'docks', env: role(SILAS, [[.4, .7]]), phases: [
      phase('hangar', 'Chercher la caisse|Look for the crate', [look('pile', .32, 'FOUILLER LA PILE|SEARCH THE PILE', 'Des bottes, taille unique.|Boots, one size.'), look('coat', .5, 'FOUILLER LES MANTEAUX|SEARCH THE COATS', 'Un mot dans une poche : « Le printemps ne vient pas ici. »|A note in a pocket: "Spring does not come here."')]),
      phase('crate', 'Dégager la caisse|Free the crate', [hold('crate', .76, 6, 'DÉGAGER LA CAISSE|FREE THE CRATE', '« Archives médicales. Conservation illimitée. » Vous n’avez rien lu.|"Medical archives. Unlimited retention." You read nothing.')]), back('Rapporter la caisse|Bring the crate back')] }),
  m('mire-fiorina-4', 'R', FURY, 'bench1', 'La tempête|The Storm', 'restore atmospheric processing', 'colony', 'horror',
    'Une tempête coupe l’énergie. Remettre en route les générateurs avant la nuit.|A storm cuts the power. Restart the generators before nightfall.',
    'Silas Brennan (carnet) : « Quand la lumière part, chacun redevient celui qu’il était dehors. Il faut la remettre vite. »|Silas Brennan (notebook): "When the lights go, everyone turns back into who they were outside. You have to bring them back quickly."',
    cut('Alerte : objet non identifié, trajectoire de chute. Pièce versée au dossier : l’inventaire médical de l’installation. Protocole MIRE disponible : fonderie.|Alert: unidentified object, falling trajectory. Added to the file: the facility’s medical inventory. MIRE protocol available: foundry.'),
    { year: 2179, after: 'mire-fiorina-3', art: 'works', env: role(SILAS, [[.5, .95]]), phases: [
      phase('g1', 'Relancer le premier générateur|Restart the first generator', [hold('g1', .34, 6, 'RELANCER LE GÉNÉRATEUR 1|RESTART GENERATOR 1', 'Une ampoule sur trois.|One bulb in three.')]),
      phase('g2', 'Relancer le second|Restart the second', [hold('g2', .7, 7, 'RELANCER LE GÉNÉRATEUR 2|RESTART GENERATOR 2', 'Toutes les ampoules. Les visages reviennent.|Every bulb. The faces come back.')]),
      phase('alert', 'Lire l’alerte|Read the alert', [look('alert', .86, 'LIRE L’ÉCRAN|READ THE SCREEN', 'Un point descend. Il descend vite.|A dot is coming down. It is coming down fast.')]), back('Monter voir|Go up and look')] }),

  // —— §26.7 Katanga ——
  m('mire-katanga-1', 'R', KATANGA, 'bench1', 'La chaîne|The Line', 'restore atmospheric processing', 'ship', 'tension',
    'Réguler la pression d’une ligne de raffinage.|Regulate the pressure of a refining line.',
    'Nadia Ferreira (journal de quart) : « Ligne 2 : trop haut. Ligne 3 : trop bas. Moi : au milieu, avec une clé. »|Nadia Ferreira (shift log): "Line 2: too high. Line 3: too low. Me: in the middle, with a wrench."',
    'Pression nominale. Nadia l’a tamponné d’un cœur, parce que le tampon officiel est perdu.|Nominal pressure. Nadia stamped it with a heart, because the official stamp is lost.',
    { year: 2202, art: 'works', env: role(NADIA, [[.44, .58]]), phases: [
      phase('valves', 'Régler les vannes|Set the valves', [hold('v1', .28, 4, 'OUVRIR LA VANNE A|OPEN VALVE A', 'La ligne 2 descend.|Line 2 is dropping.'), hold('v2', .5, 4, 'FERMER LA VANNE B|CLOSE VALVE B', 'La ligne 3 monte.|Line 3 is rising.'), hold('v3', .72, 4, 'OUVRIR LA VANNE C|OPEN VALVE C', 'Elles se rejoignent. Elles tremblent, puis se tiennent.|They meet. They tremble, then hold.')]),
      phase('watch', 'Surveiller la montée|Watch it settle', [defend('watch', .72, 20, 'Stable.|Stable.')]), back('Finir le quart|Finish the shift')] }),
  m('mire-katanga-2', 'R', KATANGA, 'bench1', 'Le cargo de surface|The Surface Freighter', 'recover black-box data', 'ship', 'tension',
    'Réceptionner une cargaison venue de la surface ; ses scellés ne correspondent pas au manifeste.|Receive a cargo from the surface; its seals do not match the manifest.',
    'Nadia Ferreira (journal de quart) : « Douze caisses au manifeste, douze sur le quai. Treize scellés. »|Nadia Ferreira (shift log): "Twelve crates on the manifest, twelve on the dock. Thirteen seals."',
    'Le treizième scellé fermait la soute, de l’intérieur.|The thirteenth seal closed the hold, from the inside.',
    { year: 2202, after: 'mire-katanga-1', art: 'docks', env: role(NADIA, [[.6, .76]]), phases: [
      phase('count', 'Compter les caisses|Count the crates', [look('c1', .28, 'CONTRÔLER LES CAISSES 1 À 6|CHECK CRATES 1 TO 6', 'Six scellés. Bon.|Six seals. Good.'), look('c2', .5, 'CONTRÔLER LES CAISSES 7 À 12|CHECK CRATES 7 TO 12', 'Six scellés. Bon. Alors, l’autre ?|Six seals. Good. So where is the other?')]),
      phase('seal', 'Relever le dernier scellé|Record the last seal', [hold('seal', .74, 6, 'RELEVER LE SCELLÉ|RECORD THE SEAL', 'La cire est rayée. En longueur. Par trois.|The wax is scored. Lengthways. In threes.')]), back('Finir le quart|Finish the shift')] }),
  m('mire-katanga-3', 'R', KATANGA, 'bench1', 'La soute 4|Hold 4', 'secure the power loader', 'ship', 'horror',
    'La soute de réception ne répond plus. Y aller avec un chargeur.|The receiving hold no longer answers. Go there with a loader.',
    'Nadia Ferreira (journal de quart) : « Soute 4 : pas de réponse. Équipe envoyée : pas de réponse. On m’envoie, moi. »|Nadia Ferreira (shift log): "Hold 4: no answer. Team sent: no answer. So they are sending me."',
    'Nadia a refermé la soute avec le chargeur, et laissé le chargeur contre la porte.|Nadia closed the hold with the loader, and left the loader against the door.',
    { year: 2202, after: 'mire-katanga-2', roster: [E.WARRIOR], art: 'c12', env: role(NADIA, [[.56, .92]], { sleepers: [.64, .82, 2] }), phases: [
      phase('loader', 'Démarrer le chargeur|Start the loader', [hold('loader', .34, 6, 'DÉMARRER LE CHARGEUR|START THE LOADER', 'Il se lève en grinçant. Trop fort.|It stands up, creaking. Too loudly.')]),
      phase('look', 'Regarder dans la soute|Look into the hold', [look('look', .6, 'REGARDER PAR LE HUBLOT|LOOK THROUGH THE PORTHOLE', 'Deux formes, debout, qui attendent leur tour.|Two shapes, standing, waiting their turn.')]),
      phase('shut', 'Bloquer la soute|Block the hold', [hold('shut', .5, 7, 'BLOQUER LA PORTE|BLOCK THE DOOR', 'Quatre tonnes contre la porte. Ça devrait.|Four tonnes against the door. That ought to do.')]), back('Finir le quart|Finish the shift')] }),
  m('mire-katanga-4', 'R', KATANGA, 'bench1', 'Plus de quais|No More Docks', 'escape the quarantine', 'ship', 'horror',
    'Les quais de réception tombent ; évacuer les opérateurs vers le module central.|The receiving docks are falling; evacuate the operators to the central module.',
    'Nadia Ferreira (journal de quart) : « Quai 1 : perdu. Quai 2 : perdu. Quai 3 : c’est nous. »|Nadia Ferreira (shift log): "Dock 1: lost. Dock 2: lost. Dock 3: that is us."',
    cut('Perte de contact avec les quais. Pièce versée au dossier : les manifestes de cargaison de LV-895. Protocole MIRE disponible : raffinerie.|Contact with the docks lost. Added to the file: the cargo manifests of LV-895. MIRE protocol available: refinery.'),
    { year: 2202, after: 'mire-katanga-3', art: 'works', env: role(NADIA, [[.66, .95]]), phases: [
      phase('steam', 'Lâcher la vapeur dans la coursive|Vent steam into the gangway', [hold('steam', .7, 5, 'OUVRIR LA PURGE|OPEN THE BLEED', 'La coursive disparaît dans le blanc. Rien ne la traverse. Pour l’instant.|The gangway vanishes into white. Nothing crosses it. For now.')]),
      phase('crew', 'Évacuer les opérateurs|Evacuate the operators', [escort('ops', .68, .1, 4, 'Quatre opérateurs au module central. Sept places vides.|Four operators in the central module. Seven empty seats.')]),
      phase('lock', 'Fermer le module|Close the module', [hold('lock', .16, 6, 'FERMER LE MODULE|CLOSE THE MODULE', 'Porte fermée. Nadia garde la clé dans la main.|Door closed. Nadia keeps the key in her hand.')]), back('Attendre|Wait')] })
]);
