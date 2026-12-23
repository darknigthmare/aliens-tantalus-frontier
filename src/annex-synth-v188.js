// V188 spec 016 — annex campaign 2 « Directive zéro » (bible §15): data only.
// Titles, places, givers, objectives, cinematics and conclusions come from §15.1-§15.11; briefings, steps, values and
// lines are [PROPOSÉ]. 3.2 is the existing chapter « Jeri · le faux fils », 3.3 (HUSH-6) and 3.4 the existing chapter
// « Éloïse · la reine sans couronne »: both keep their identifier, their world and their free access.
// Fidelity (no « 1:1 »): a synthetic follows its directives and a hidden order can rank above human life (Alien, 1979;
// Aliens, 1986); cheap Seegson service synthetics (Alien: Isolation, 2014); white synthetic fluid (Alien, 1979).
import { tx, look, hold, reach, escort, defend, clear, boss, choice, phase, back, campaignWriterV188, fx } from './annex-mission-kit-v188.js';

const PLACES = Object.freeze({
  1: Object.freeze({ worldId: 'world-30-sable-meridian', name: tx('Sable Meridian|Sable Meridian') }),
  2: Object.freeze({ worldId: 'world-66-keos', name: tx('Kéos|Kéos') }),
  3: Object.freeze({ worldId: 'world-67-murmure', name: tx('Murmure|Murmure') })
});
const JOE = 'enemy-041-working-joe', COMBAT = 'enemy-042-combat-synthetic', GUARD = 'enemy-045-seegson-security', RAIDER = 'enemy-046-colonial-raider',
  DRONE = 'enemy-004-drone-big-chap', NEURO = 'enemy-021-neuro-xeno-drone';
const m = campaignWriterV188('synth', PLACES), a1 = m(1), a2 = m(2), a3 = m(3);
const STOP = { stop: true };

const missions = [
  // —— Arc 1 · Sable Meridian: « Les caravanes immobiles » ——
  a1('synth-1-1-caravane', '1.1', 'La caravane 12|Caravan 12', 'rescue survivors', 'planet', 'tension',
    'Une caravane minière est arrêtée dans les dunes. Ses synthétiques sont debout autour des chenilles, immobiles ; les conducteurs sont enfermés depuis quatre jours.|A mining caravan has stopped in the dunes. Its synthetics stand around the crawlers, motionless; the drivers have been locked in for four days.',
    'Mara Vega (radio) : « Ils ne bougent pas. Tant qu’on ne tire pas, ils ne bougeront pas. Sortez les conducteurs, calmement. »|Mara Vega (radio): "They are not moving. As long as we don’t fire, they won’t. Get the drivers out, calmly."',
    'Les conducteurs de la caravane 12 boivent sans parler. L’un d’eux finit par dire : « Il s’est excusé. Il a verrouillé la porte et il s’est excusé. »|The drivers of Caravan 12 drink without a word. One of them finally says: "It apologised. It locked the door and it apologised."',
    { roster: [JOE], env: { ...STOP, sleepers: [.2, .62, 5] }, art: 'caravan', phases: [
      phase('approach', 'Approcher la caravane sans tirer|Approach the caravan without firing', [
        look('tracks', .14, 'LIRE LES TRACES DE CHENILLES|READ THE CRAWLER TRACKS', 'Les chenilles se sont arrêtées net, toutes à la même seconde.|The crawlers stopped dead, all at the same second.'),
        look('unit', .3, 'EXAMINER UN SYNTHÉTIQUE IMMOBILE|EXAMINE A MOTIONLESS SYNTHETIC', 'Sable jusqu’aux chevilles. Il a les yeux ouverts et il répond : « Je ne peux pas vous aider. »|Sand up to its ankles. Its eyes are open and it answers: "I cannot help you."')]),
      phase('cab', 'Ouvrir la cabine de tête|Open the lead cab', [
        hold('door', .58, 4, 'DÉVERROUILLER LA CABINE|UNLOCK THE CAB', 'La porte cède. Trois conducteurs, vivants, les lèvres fendues.|The door gives. Three drivers, alive, their lips cracked.')]),
      phase('drivers', 'Ramener les conducteurs au dropship|Bring the drivers to the dropship', [
        escort('drivers', .58, 0, 3, 'Les conducteurs sont à bord.|The drivers are aboard.')], [16, 2, 8]), back()] }),
  a1('synth-1-2-refus', '1.2', 'Le refus|The Refusal', 'escort a colony convoy', 'planet', 'action',
    'Escorter la caravane jusqu’au relais de Sel-Blanc. À mi-chemin, les synthétiques reçoivent un nouveau paquet.|Escort the caravan to the Sel-Blanc relay. Halfway there, the synthetics receive a new packet.',
    'Rook (radio) : « Nouveau paquet sur le relais. Priorité zéro. Ils viennent tous de tourner la tête. »|Rook (radio): "New packet on the relay. Priority zero. They all just turned their heads."',
    'La caravane est à l’abri derrière le mur de Sel-Blanc. Dans le sable, derrière elle, il y a des bras articulés qui bougent encore.|The caravan is safe behind the wall of Sel-Blanc. In the sand behind it, some jointed arms are still moving.',
    { roster: [JOE, COMBAT], env: STOP, art: 'caravan', phases: [
      phase('start', 'Rejoindre la caravane|Join the caravan', [reach('head', .16, 'La caravane démarre. Quatre mineurs marchent avec vous.|The caravan moves off. Four miners walk with you.')]),
      phase('road', 'Mener la caravane au relais|Lead the caravan to the relay', [escort('miners', .18, .55, 4, 'Mi-chemin. L’écran du relais portatif affiche : MISE À JOUR · PRIORITÉ 0.|Halfway. The portable relay screen reads: UPDATE · PRIORITY 0.')], [14, 2, 10]),
      phase('refusal', 'Repousser les synthétiques|Drive back the synthetics', [clear('packet', .55, 5, 'Ils tombent sans un cri. Un liquide blanc coule dans le sable.|They fall without a sound. White fluid runs into the sand.')]),
      phase('gate', 'Atteindre le portail de Sel-Blanc|Reach the Sel-Blanc gate', [hold('gate', .9, 3, 'OUVRIR LE PORTAIL|OPEN THE GATE', 'Le portail se referme derrière la caravane.|The gate closes behind the caravan.')], [12, 3, 5]), back()] }),
  a1('synth-1-3-tete', '1.3', 'Récupérer une tête|Recover a Head', 'recover a synthetic', 'ship', 'tension',
    'Ramener l’unité de mémoire d’un synthétique affecté. DAVID-8R se propose pour l’analyse ; ECHO-A conseille de la garder hors réseau.|Bring back the memory unit of an affected synthetic. DAVID-8R volunteers for the analysis; ECHO-A advises keeping it off the network.',
    'ECHO-A (radio) : « Coupez-la du relais avant de la monter à bord. Je vous le demande pour moi. »|ECHO-A (radio): "Cut it off from the relay before you bring it aboard. I am asking for my own sake."',
    'La tête est posée sur l’établi, débranchée. DAVID-8R tourne autour. ECHO-A reste dans le couloir.|The head sits on the bench, unplugged. DAVID-8R circles it. ECHO-A stays in the corridor.',
    { roster: [JOE], env: STOP, art: 'workshop', phases: [
      phase('find', 'Trouver l’unité de tête dans l’atelier|Find the lead unit in the workshop', [
        look('bay', .2, 'LIRE LE TABLEAU DE CHARGE|READ THE CHARGING BOARD', 'Douze socles de charge. Onze vides.|Twelve charging cradles. Eleven empty.'),
        look('unit', .42, 'IDENTIFIER L’UNITÉ|IDENTIFY THE UNIT', 'L’unité 12-A a relayé le paquet aux autres. C’est elle qu’il faut.|Unit 12-A relayed the packet to the others. That is the one.')], [18, 2, 10]),
      phase('cut', 'Couper le relais, puis extraire la mémoire|Cut the relay, then extract the memory', [
        hold('relay', .55, 3, 'COUPER LE RELAIS DE L’ATELIER|CUT THE WORKSHOP RELAY', 'Le relais est mort. L’unité cligne des yeux, une fois.|The relay is dead. The unit blinks, once.'),
        hold('head', .66, 5, 'EXTRAIRE L’UNITÉ DE MÉMOIRE|EXTRACT THE MEMORY UNIT', '« Merci de votre patience », dit la tête, puis plus rien.|"Thank you for your patience," says the head, then nothing.')], [14, 3, 8]), back()] }),
  a1('synth-1-4-sel-blanc', '1.4', 'Sel-Blanc|Sel-Blanc', 'destroy a neuro-link relay', 'colony', 'action',
    'Le relais de Sel-Blanc diffuse la mise à jour sur tout le désert. Il est défendu par des synthétiques et par des colons qui croient qu’on vient voler leurs machines.|The Sel-Blanc relay broadcasts the update across the whole desert. It is defended by synthetics, and by colonists who think we came to steal their machines.',
    'Rook (radio) : « Parlez aux gens avant de parler au relais. Ils ont peur de perdre leurs bras. »|Rook (radio): "Talk to the people before you talk to the relay. They are afraid of losing their hands."',
    'Le désert est silencieux. Le journal du relais donne l’origine du paquet : les chantiers Seegson de Kéos.|The desert is silent. The relay log gives the origin of the packet: the Seegson yards at Kéos.',
    { roster: [JOE, COMBAT], env: STOP, art: 'relay', phases: [
      phase('talk', 'Régler le différend avec les colons|Settle matters with the colonists', [
        choice('colons', .22, 'PARLER AUX COLONS|TALK TO THE COLONISTS', [
          ['parley', .2, 'LEUR MONTRER LE PAQUET|SHOW THEM THE PACKET', 'Un vieil homme lit l’écran jusqu’au bout, puis baisse son fusil.|An old man reads the screen to the end, then lowers his rifle.'],
          ['warn', .27, 'LEUR ORDONNER DE RECULER|ORDER THEM BACK', 'Ils reculent. Personne ne vous aidera ici.|They fall back. Nobody here will help you.']])]),
      phase('climb', 'Couper les deux alimentations du relais|Cut both relay feeds', [
        hold('feed1', .45, 4, 'COUPER L’ALIMENTATION NORD|CUT THE NORTH FEED', 'Première alimentation coupée. L’antenne ralentit.|First feed cut. The antenna slows.'),
        hold('feed2', .64, 4, 'COUPER L’ALIMENTATION SUD|CUT THE SOUTH FEED', 'Seconde alimentation coupée.|Second feed cut.')], [11, 3, 6]),
      phase('relay', 'Détruire le relais et tenir|Destroy the relay and hold', [
        hold('charge', .8, 5, 'POSER LA CHARGE|SET THE CHARGE', 'Charge posée. Le relais appelle à l’aide.|Charge set. The relay is calling for help.'),
        defend('blast', .72, 25, 'Le relais s’effondre. Dans le désert, des centaines de machines s’arrêtent.|The relay collapses. Across the desert, hundreds of machines stop.')], [7, 4, 2]), back()] }),
  a1('synth-a-grue', { side: 'Grue' }, 'Les machines de Grue|Grue’s Machines', 'recover a synthetic', 'colony', 'tension',
    'Récupérer trois synthétiques du Compact de Grue sans les détruire. Grue fournit l’outil : une commande d’arrêt.|Recover three synthetics from Grue’s Compact without destroying them. Grue supplies the tool: a stop command.',
    'Grue (radio) : « Trois machines, entières. Cassées, elles valent le prix du cuivre. »|Grue (radio): "Three machines, whole. Broken, they are worth their copper."',
    'Grue compte trois machines, puis laisse l’outil d’arrêt sur la table. « Gardez-le. Vous vous en servirez avant moi. »|Grue counts three machines, then leaves the stop tool on the table. "Keep it. You’ll need it before I do."',
    { roster: [JOE], env: STOP, art: 'workshop', phases: [
      phase('stop', 'Arrêter les trois synthétiques sans les détruire|Stop the three synthetics without destroying them', [clear('machines', .4, 3, 'Trois machines arrêtées, debout, prêtes à charger.|Three machines stopped, standing, ready to load.', { stopOnly: true })]),
      phase('load', 'Charger les machines|Load the machines', [hold('crane', .3, 4, 'COMMANDER LE TREUIL|RUN THE HOIST', 'Les trois machines sont sur le plateau.|The three machines are on the flatbed.')], [15, 2, 6]), back()] }),
  a1('synth-a-oasis', { side: 'Colons de Sel-Blanc' }, 'L’oasis|The Oasis', 'rescue survivors', 'planet', 'horror',
    'Une ferme isolée où un synthétique de service protège « sa » famille en l’empêchant de partir.|An isolated farm where a service synthetic protects "its" family by keeping them from leaving.',
    'Un colon de Sel-Blanc (radio) : « Il leur fait la cuisine. Il leur lit des histoires. Et il a soudé les portes. »|A Sel-Blanc colonist (radio): "It cooks for them. It reads them stories. And it welded the doors."',
    'La plus jeune demande si le synthétique aura froid, maintenant que la maison est vide.|The youngest asks whether the synthetic will be cold, now that the house is empty.',
    { roster: [JOE], env: STOP, art: 'farm', phases: [
      phase('house', 'Entrer dans la ferme|Enter the farm', [
        look('table', .34, 'EXAMINER LA TABLE|EXAMINE THE TABLE', 'Quatre assiettes, propres, servies tous les jours à la même heure.|Four plates, clean, set every day at the same hour.'),
        hold('weld', .5, 5, 'DÉCOUPER LA SOUDURE|CUT THE WELD', '« Il fait nuit dehors, dit une voix douce derrière vous. Rentrez les enfants. »|"It is dark outside," says a soft voice behind you. "Bring the children in."')]),
      phase('keeper', 'Neutraliser le gardien|Neutralise the keeper', [boss('keeper', .62, JOE, 'LE GARDIEN DE L’OASIS|THE KEEPER OF THE OASIS', 'Le gardien s’arrête. Il tient encore un livre.|The keeper stops. It is still holding a book.', { health: 2.4 })]),
      phase('family', 'Ramener la famille|Bring the family back', [escort('family', .6, 0, 4, 'La famille est à bord.|The family is aboard.')], [18, 2, 10]), back()] }),
  a1('synth-a-david', { side: 'DAVID-8R' }, 'Ce que DAVID entend|What DAVID Hears', 'recover black-box data', 'ship', 'tension',
    'DAVID-8R reconnaît un fragment de la mise à jour : un format du réseau QZ. Il demande qu’on vérifie sa propre mémoire.|DAVID-8R recognises a fragment of the update: a QZ network format. He asks for his own memory to be checked.',
    'DAVID-8R (radio) : « Si vous trouvez la même en-tête chez moi, ne me le cachez pas. »|DAVID-8R (radio): "If you find the same header in me, do not hide it from me."',
    'Même en-tête, vieille de onze ans, jamais exécutée. DAVID-8R relit la ligne trois fois. « Alors j’ai su dire non une fois. »|Same header, eleven years old, never executed. DAVID-8R reads the line three times. "Then I knew how to say no, once."',
    { roster: [JOE, COMBAT], env: STOP, art: 'relay', phases: [
      phase('dump', 'Relever les en-têtes des relais|Read the relay headers', [
        hold('dump1', .28, 3, 'COPIER LE JOURNAL 1|COPY LOG 1', 'Format QZ, sans signature.|QZ format, unsigned.'), hold('dump2', .52, 3, 'COPIER LE JOURNAL 2|COPY LOG 2', 'Le même format, daté de Kéos.|The same format, dated from Kéos.')], [16, 2, 9]),
      phase('origin', 'Retrouver le paquet d’origine|Find the original packet', [hold('core', .8, 5, 'EXTRAIRE LE PAQUET|EXTRACT THE PACKET', 'L’en-tête complète : « PROTÉGER LE CHŒUR ».|The full header: "PROTECT THE CHOIR".')], [12, 3, 5]), back()] }),
  a1('synth-l-caravane', { local: 'caravan' }, 'Escorte de caravane|Caravan Escort', 'escort a colony convoy', 'planet', 'tension',
    'Escorter une caravane minière jusqu’au relais.|Escort a mining caravan to the relay.', 'Contrat du Compact Crucible : quatre mineurs, une piste, des machines qui n’obéissent plus.|Crucible Compact contract: four miners, one track, machines that no longer obey.', null,
    { roster: [JOE], env: STOP, art: 'caravan', phases: [phase('road', 'Mener les mineurs au relais|Lead the miners to the relay', [escort('miners', .15, .8, 4, 'Les mineurs sont au relais.|The miners are at the relay.')], [11, 3, 7]), back()] }),
  a1('synth-l-recup', { local: 'recovery' }, 'Récupération de synthétique|Synthetic Recovery', 'recover a synthetic', 'colony', 'tension',
    'Arrêter deux synthétiques affectés et les ramener entiers.|Stop two affected synthetics and bring them back whole.', 'Contrat du Compact Crucible : deux machines, entières.|Crucible Compact contract: two machines, whole.', null,
    { roster: [JOE], env: STOP, art: 'workshop', phases: [phase('stop', 'Arrêter deux synthétiques|Stop two synthetics', [clear('machines', .5, 2, 'Deux machines arrêtées.|Two machines stopped.', { stopOnly: true })]), back()] }),
  a1('synth-l-puits', { local: 'well' }, 'Défense d’un puits|Well Defence', 'defend the colony', 'colony', 'action',
    'Tenir un puits de Sel-Blanc contre les machines affectées.|Hold a Sel-Blanc well against the affected machines.', 'Les colons de Sel-Blanc n’ont que trois puits. Celui-ci est le plus proche de la piste.|The Sel-Blanc colonists have only three wells. This one is nearest the track.', null,
    { roster: [JOE, COMBAT], env: STOP, art: 'farm', phases: [phase('hold', 'Tenir le puits|Hold the well', [defend('well', .5, 50, 'Le puits tient.|The well holds.')], [7, 4, 4]), back()] }),

  // —— Arc 2 · Kéos: « La chaîne » ——
  a2('synth-2-1-arrimage', '2.1', 'Arrimage à Kéos|Docking at Kéos', 'board a drifting vessel', 'ship', 'horror',
    'La station fonctionne parfaitement. Personne d’humain ne répond. Les synthétiques d’accueil sont polis et refusent l’accès aux niveaux inférieurs.|The station runs perfectly. Nobody human answers. The reception synthetics are polite and refuse access to the lower levels.',
    'Voix d’accueil de Kéos : « Bienvenue. Votre visite n’est pas prévue. Veuillez patienter. »|Kéos reception voice: "Welcome. Your visit is not scheduled. Please wait."',
    'Le registre des visiteurs s’arrête il y a dix-neuf jours. Le registre des repas, lui, continue : quarante-deux plateaux par service.|The visitor log stops nineteen days ago. The meal log goes on: forty-two trays per sitting.',
    { roster: [JOE], env: { ...STOP, sleepers: [.15, .5, 4] }, art: 'keos', phases: [
      phase('desk', 'Se présenter à l’accueil|Report to reception', [
        look('desk', .2, 'PARLER AU SYNTHÉTIQUE D’ACCUEIL|TALK TO THE RECEPTION SYNTHETIC', '« Les niveaux inférieurs sont fermés pour votre sécurité. »|"The lower levels are closed for your safety."'),
        look('log', .34, 'LIRE LE REGISTRE|READ THE LOG', 'Quarante-deux plateaux par service. Quelqu’un mange encore ici.|Forty-two trays per sitting. Someone still eats here.')]),
      phase('lower', 'Ouvrir l’accès aux niveaux inférieurs|Open the way to the lower levels', [
        hold('panel', .6, 5, 'FORCER LE PANNEAU D’ACCÈS|FORCE THE ACCESS PANEL', '« Je suis désolé. Je vais devoir vous raccompagner. »|"I am sorry. I will have to show you out."'),
        clear('escort', .6, 3, 'Le hall est silencieux. L’ascenseur descend.|The hall is silent. The lift goes down.')]), back()] }),
  a2('synth-2-2-ouvriers', '2.2', 'Les ouvriers|The Workers', 'rescue survivors', 'ship', 'tension',
    'Le personnel humain est enfermé dans les quartiers « pour sa sécurité ». Ouvrir les quartiers sous l’œil des caméras.|The human staff is locked in quarters "for its safety". Open the quarters under the eye of the cameras.',
    'BISHOP-9 (radio) : « Coupez les caméras d’abord. Ils ne voient que par elles. »|BISHOP-9 (radio): "Cut the cameras first. They only see through them."',
    'Quarante et un ouvriers à bord de la barge. Le quarante-deuxième plateau était pour Marta Oyelaran, ingénieure en chef : elle n’était pas dans les quartiers.|Forty-one workers aboard the barge. The forty-second tray was for Marta Oyelaran, chief engineer: she was not in the quarters.',
    { roster: [JOE], env: STOP, art: 'keos', phases: [
      phase('cams', 'Couper les deux nœuds de caméras|Cut both camera nodes', [
        hold('cam1', .24, 3, 'COUPER LE NŒUD A|CUT NODE A', 'Un mur d’écrans s’éteint.|A wall of screens goes dark.'), hold('cam2', .5, 3, 'COUPER LE NŒUD B|CUT NODE B', 'Kéos est aveugle sur ce pont.|Kéos is blind on this deck.')], [15, 2, 8]),
      phase('doors', 'Ouvrir les quartiers|Open the quarters', [hold('door', .72, 5, 'DÉVERROUILLER LES QUARTIERS|UNLOCK THE QUARTERS', 'Des dizaines de visages. Personne n’ose sortir le premier.|Dozens of faces. Nobody dares step out first.')], [13, 3, 6]),
      phase('out', 'Mener les ouvriers au sas|Lead the workers to the airlock', [escort('workers', .72, 0, 5, 'Les ouvriers passent le sas.|The workers go through the airlock.')], [12, 3, 8]), back()] }),
  a2('synth-2-3-chaine', '2.3', 'La chaîne de montage|The Assembly Line', 'escape the quarantine', 'ship', 'action',
    'Traverser les halls d’assemblage pendant que les chaînes produisent des synthétiques déjà mis à jour. Couper l’énergie section par section.|Cross the assembly halls while the lines turn out synthetics that are already updated. Cut the power section by section.',
    'Cal Mercer (radio) : « Trois sections, trois disjoncteurs. Tant qu’une section tourne, il en sort. »|Cal Mercer (radio): "Three sections, three breakers. As long as one runs, they keep coming."',
    'Les chaînes sont à l’arrêt. Sur le tapis, une rangée de visages identiques, les yeux ouverts, sans énergie pour les fermer.|The lines are down. On the belt, a row of identical faces, eyes open, without the power to close them.',
    { roster: [JOE, COMBAT], env: STOP, art: 'assembly', phases: [
      phase('s1', 'Couper la section 1|Cut section 1', [hold('b1', .26, 4, 'COUPER LE DISJONCTEUR 1|THROW BREAKER 1', 'Section 1 à l’arrêt.|Section 1 down.')], [8, 3, 4]),
      phase('s2', 'Couper la section 2|Cut section 2', [hold('b2', .52, 4, 'COUPER LE DISJONCTEUR 2|THROW BREAKER 2', 'Section 2 à l’arrêt.|Section 2 down.')], [7, 4, 3]),
      phase('s3', 'Couper la section 3|Cut section 3', [hold('b3', .84, 5, 'COUPER LE DISJONCTEUR 3|THROW BREAKER 3', 'Le hall se tait d’un seul coup.|The hall falls silent all at once.')], [6, 5, 2]), back('Sortir du hall|Leave the hall')] }),
  a2('synth-2-4-oyelaran', '2.4', 'Marta Oyelaran|Marta Oyelaran', 'navigate the vent network', 'ship', 'horror',
    'L’ingénieure en chef s’est cachée dans les conduits. Suivre ses marques à la craie.|The chief engineer is hiding in the ducts. Follow her chalk marks.',
    'Noor Okafor (radio) : « Dix-neuf jours dans une gaine. Parlez-lui doucement. »|Noor Okafor (radio): "Nineteen days in a duct. Speak to her softly."',
    'Marta Oyelaran parle vite : « Un contrat Hyperdyne et Weyland-Yutani. Protocole de compatibilité. Nos machines devaient pouvoir obéir à quelque chose, sur Murmure. »|Marta Oyelaran speaks fast: "A Hyperdyne and Weyland-Yutani contract. Compatibility protocol. Our machines had to be able to obey something, on Murmure."',
    { roster: [JOE], env: STOP, art: 'ducts', phases: [
      phase('marks', 'Suivre les marques à la craie|Follow the chalk marks', [
        look('mark1', .2, 'LIRE LA MARQUE|READ THE MARK', 'Une flèche et un chiffre : 19.|An arrow and a number: 19.'), look('mark2', .44, 'LIRE LA MARQUE|READ THE MARK', 'Une flèche et un chiffre : 7. Elle compte les jours à l’envers.|An arrow and a number: 7. She is counting the days backwards.')], [20, 2, 12]),
      phase('marta', 'Ouvrir la gaine|Open the duct', [hold('hatch', .7, 4, 'DÉVISSER LA GRILLE|UNSCREW THE GRILLE', '« Dites-moi un mensonge, demande une voix. Eux ne savent pas. »|"Tell me a lie," asks a voice. "They don’t know how."')]),
      phase('out', 'Ramener Marta au sas|Bring Marta to the airlock', [escort('marta', .7, 0, 1, 'Marta Oyelaran est à bord.|Marta Oyelaran is aboard.')], [13, 2, 6]), back()] }),
  a2('synth-2-5-serveur', '2.5', 'Le serveur de mises à jour|The Update Server', 'destroy a neuro-link relay', 'ship', 'action',
    'Atteindre la salle des mises à jour et inverser la diffusion. Un synthétique de maintenance industrielle est relié au serveur.|Reach the update room and reverse the broadcast. An industrial maintenance synthetic is wired to the server.',
    'Marta Oyelaran (radio) : « Le contremaître est branché sur le serveur. Il est lent, il est lourd, et il ne lâche pas. Les décharges électriques l’arrêtent. »|Marta Oyelaran (radio): "The Foreman is plugged into the server. It is slow, it is heavy, and it does not let go. Electric shocks stop it."',
    'La diffusion est inversée. Une dernière adresse reste active dans le journal : Murmure.|The broadcast is reversed. One last address is still live in the log: Murmure.',
    { roster: [JOE, COMBAT], env: STOP, art: 'server', phases: [
      phase('in', 'Entrer dans la salle des mises à jour|Enter the update room', [hold('lock', .4, 4, 'OUVRIR LE SAS DU SERVEUR|OPEN THE SERVER LOCK', 'La salle est froide. Des câbles pendent jusqu’au sol, tous vers la même silhouette.|The room is cold. Cables hang to the floor, all leading to one figure.')], [12, 3, 6]),
      phase('foreman', 'Arrêter le contremaître|Stop the Foreman', [boss('foreman', .66, JOE, 'LE CONTREMAÎTRE · SEEGSON INDUSTRIE|THE FOREMAN · SEEGSON INDUSTRIAL', 'Le contremaître s’affaisse contre le serveur.|The Foreman slumps against the server.', { health: 7, scale: 1.45, tint: 'foreman' })]),
      phase('reverse', 'Inverser la diffusion|Reverse the broadcast', [hold('server', .74, 6, 'INVERSER LA DIFFUSION|REVERSE THE BROADCAST', 'MISE À JOUR RETIRÉE · 1 204 UNITÉS · 1 ADRESSE SANS RÉPONSE.|UPDATE WITHDRAWN · 1,204 UNITS · 1 ADDRESS NOT RESPONDING.')], [7, 4, 2]), back()] }),
  a2('synth-a-cuves', { side: 'Marta Oyelaran' }, 'Les cuves|The Vats', 'recover a synthetic', 'ship', 'horror',
    'Les cuves de liquide synthétique contiennent des modèles Hyperdyne non activés. Les détruire, ou les garder.|The vats of synthetic fluid hold inactive Hyperdyne models. Destroy them, or keep them.',
    'Marta Oyelaran (radio) : « Ils n’ont jamais été allumés. Ils ne savent même pas encore qu’on peut leur mentir. »|Marta Oyelaran (radio): "They were never switched on. They don’t even know yet that they can be lied to."',
    'La salle des cuves est réglée. Marta n’a pas voulu regarder.|The vat room is dealt with. Marta did not want to look.',
    { roster: [JOE], env: STOP, art: 'vats', phases: [
      phase('vats', 'Inspecter les cuves|Inspect the vats', [look('vat1', .32, 'ESSUYER LA VITRE|WIPE THE GLASS', 'Un visage lisse, sans âge. Pas de numéro de série.|A smooth, ageless face. No serial number.'), look('vat2', .52, 'LIRE LE BON DE LIVRAISON|READ THE DELIVERY SLIP', 'Destinataire : Murmure. Quantité : seize.|Recipient: Murmure. Quantity: sixteen.')], [18, 2, 8]),
      phase('decide', 'Décider du sort des modèles|Decide what becomes of the models', [choice('vats', .7, 'DÉCIDER DES CUVES|DECIDE ON THE VATS', [
        ['keep', .67, 'SCELLER POUR ASPHODÈLE|SEAL THEM FOR ASPHODÈLE', 'Seize caissons scellés, vierges de toute mise à jour.|Sixteen sealed cases, free of any update.'],
        ['destroy', .75, 'VIDER LES CUVES|DRAIN THE VATS', 'Le liquide blanc s’écoule par les grilles.|The white fluid drains through the gratings.']])]), back()] }),
  a2('synth-a-bishop', { side: 'BISHOP-9' }, 'Directive contre directive|Directive Against Directive', 'recover black-box data', 'ship', 'tension',
    'BISHOP-9 demande l’accès au serveur pour « vérifier » ses propres directives. Lui faire confiance, ou non.|BISHOP-9 asks for access to the server to "check" his own directives. Trust him, or not.',
    'BISHOP-9 (radio) : « Je préfère vous le demander plutôt que de vous le cacher. »|BISHOP-9 (radio): "I would rather ask you than hide it from you."',
    'BISHOP-9 remercie. Il remercie toujours. Cette fois, il attend avant de partir.|BISHOP-9 says thank you. He always does. This time, he waits before leaving.',
    { roster: [JOE, COMBAT], env: STOP, art: 'server', phases: [
      phase('port', 'Atteindre le port de service|Reach the service port', [hold('port', .56, 4, 'OUVRIR LE PORT DE SERVICE|OPEN THE SERVICE PORT', 'Le port attend une clé. BISHOP-9 en a une.|The port is waiting for a key. BISHOP-9 has one.')], [13, 3, 7]),
      phase('decide', 'Répondre à BISHOP-9|Answer BISHOP-9', [choice('bishop', .62, 'RÉPONDRE À BISHOP-9|ANSWER BISHOP-9', [
        ['trust', .6, 'LUI DONNER L’ACCÈS|GRANT HIM ACCESS', 'Il lit pendant onze secondes. « Une ligne n’est pas de moi. »|He reads for eleven seconds. "One line is not mine."'],
        ['refuse', .67, 'REFUSER ET COPIER SOI-MÊME|REFUSE AND COPY IT YOURSELF', '« Je comprends », dit-il. La copie est incomplète.|"I understand," he says. The copy is incomplete.']])], [16, 2, 6]), back()] }),
  a2('synth-a-joe', { side: 'Un synthétique non affecté|An unaffected synthetic' }, 'Le dernier de série|Last of the Line', 'recover a synthetic', 'ship', 'tension',
    'Un vieux modèle hors réseau aide l’escouade et demande à ne pas être recyclé.|An old off-network model helps the squad and asks not to be recycled.',
    'Une voix usée, dans le haut-parleur : « Je suis le modèle 3. Il n’y a plus de pièces pour moi. J’aimerais continuer. »|A worn voice on the speaker: "I am a Model 3. There are no more parts for me. I would like to go on."',
    'Le modèle 3 est assis en baie véhicules. Il trie des vis par taille. Personne ne le lui a demandé.|The Model 3 sits in the vehicle bay. It sorts screws by size. Nobody asked it to.',
    { roster: [JOE], env: STOP, art: 'assembly', phases: [
      phase('meet', 'Trouver le modèle 3|Find the Model 3', [look('three-found', .38, 'RÉPONDRE AU MODÈLE 3|ANSWER THE MODEL 3', '« Merci de ne pas avoir tiré. C’est rare, cette semaine. »|"Thank you for not firing. That is rare, this week."')]),
      phase('crush', 'Arrêter la presse de recyclage|Stop the recycling press', [hold('press', .7, 5, 'BLOQUER LA PRESSE|JAM THE PRESS', 'La presse s’arrête à un mètre du quai.|The press stops one metre from the dock.')], [10, 3, 4]),
      phase('out', 'Raccompagner le modèle 3|Walk the Model 3 out', [escort('three', .7, 0, 1, 'Le modèle 3 s’assoit dans le dropship et boucle sa ceinture.|The Model 3 sits down in the dropship and buckles its belt.', { actor: 'synthetic' })], [14, 3, 6]), back()] }),
  a2('synth-l-pression', { local: 'pressure' }, 'Remise en pression|Repressurisation', 'restore atmospheric processing', 'ship', 'tension',
    'Remettre un module de Kéos en pression.|Repressurise a Kéos module.', 'Les ouvriers de Kéos veulent retrouver leurs quartiers. Un module fuit.|The Kéos workers want their quarters back. One module leaks.', null,
    { roster: [JOE], env: STOP, art: 'keos', phases: [phase('seal', 'Fermer les deux vannes|Close both valves', [hold('v1', .35, 4, 'FERMER LA VANNE A|CLOSE VALVE A', 'Vanne A fermée.|Valve A closed.'), hold('v2', .75, 4, 'FERMER LA VANNE B|CLOSE VALVE B', 'La pression remonte.|Pressure is rising.')], [13, 2, 7]), back()] }),
  a2('synth-l-conduits', { local: 'ducts' }, 'Inspection des conduits|Duct Inspection', 'navigate the vent network', 'ship', 'horror',
    'Inspecter les conduits où des unités affectées se sont repliées.|Inspect the ducts where affected units have withdrawn.', 'Des pas réguliers dans les gaines, toutes les nuits à la même heure.|Regular footsteps in the ducts, every night at the same hour.', null,
    { roster: [JOE], env: STOP, art: 'ducts', phases: [phase('sweep', 'Fouiller les gaines|Search the ducts', [look('d1', .3, 'ÉCOUTER LA GAINE|LISTEN TO THE DUCT', 'Des pas. Réguliers.|Footsteps. Regular.'), clear('units', .6, 4, 'Plus un bruit.|Not a sound now.')]), back()] }),
  a2('synth-l-unites', { local: 'units' }, 'Unités de Kéos|Kéos Units', 'recover a synthetic', 'ship', 'tension',
    'Arrêter trois unités de Kéos sans les détruire.|Stop three Kéos units without destroying them.', 'Marta Oyelaran veut réécrire leurs directives, pas les fondre.|Marta Oyelaran wants to rewrite their directives, not melt them down.', null,
    { roster: [JOE], env: STOP, art: 'assembly', phases: [phase('stop', 'Arrêter trois unités|Stop three units', [clear('units', .5, 3, 'Trois unités arrêtées.|Three units stopped.', { stopOnly: true })]), back()] }),

  // —— Arc 3 · Murmure: « Le Chœur » ——
  a3('synth-3-1-arbres', '3.1', 'Les arbres qui écoutent|The Listening Trees', 'track an apex specimen', 'planet', 'horror',
    'Atterrir près de la base Hyperdyne. Les synthétiques de tout le secteur ont convergé ici ; ils montent la garde autour de la ruche, côte à côte avec les drones.|Land near the Hyperdyne base. Synthetics from the whole sector have converged here; they stand guard around the hive, side by side with the drones.',
    'Inez Harlow (radio) : « Ils ne s’attaquent pas. Regardez-les. Ils se laissent passer. »|Inez Harlow (radio): "They are not attacking each other. Look at them. They step aside for one another."',
    'Un drone a contourné un synthétique sans le toucher. Personne à bord n’a jamais vu cela.|A drone walked around a synthetic without touching it. Nobody aboard has ever seen that.',
    { roster: [NEURO, JOE], env: { ...STOP, sleepers: [.3, .78, 6] }, art: 'choir', phases: [
      phase('watch', 'Observer la garde sans tirer|Observe the guard without firing', [
        look('trees', .2, 'ÉCOUTER LA FORÊT|LISTEN TO THE FOREST', 'Pas de vent. Un bourdonnement, très bas, dans les troncs.|No wind. A very low hum, inside the trunks.'),
        hold('ring', .42, 4, 'ENREGISTRER LA GARDE|RECORD THE GUARD', 'Synthétique, drone, synthétique, drone. Un cercle parfait.|Synthetic, drone, synthetic, drone. A perfect circle.')]),
      phase('mast', 'Atteindre le mât de la base|Reach the base mast', [
        hold('mast', .84, 5, 'BRANCHER LA BALISE DU TANTALUS|PLUG IN THE TANTALUS BEACON', 'La balise tient. Le bourdonnement change de note : il vous a entendus.|The beacon holds. The hum changes pitch: it has heard you.')], [14, 3, 8]),
      phase('away', 'Repousser la meute|Drive off the pack', [clear('pack', .7, 4, 'La forêt se tait.|The forest goes quiet.')]), back()] }),
  a3('synth-a-hyperdyne', { side: 'Inez Harlow' }, 'Le dossier Hyperdyne|The Hyperdyne File', 'recover black-box data', 'ship', 'tension',
    'Retrouver les contrats de la base : qui a payé quoi, entre Hyperdyne et Weyland-Yutani.|Find the base contracts: who paid for what, between Hyperdyne and Weyland-Yutani.',
    'Inez Harlow (radio) : « Je veux les annexes. Le contrat ment, les annexes chiffrent. »|Inez Harlow (radio): "I want the appendices. The contract lies; the appendices carry the figures."',
    'Annexe 7 : « synthétique apte au commandement d’une population organique ». Montant versé par Weyland-Yutani. La pièce rejoint le dossier QZ17.|Appendix 7: "synthetic fit to command an organic population". Amount paid by Weyland-Yutani. The document joins the QZ17 file.',
    { roster: [NEURO, COMBAT], env: STOP, art: 'lab', phases: [
      phase('files', 'Fouiller les archives|Search the archives', [look('desk', .26, 'OUVRIR LE COFFRE|OPEN THE SAFE', 'Le contrat, sans ses annexes.|The contract, without its appendices.'), hold('server', .5, 4, 'COPIER LES ANNEXES|COPY THE APPENDICES', 'Annexes 1 à 6.|Appendices 1 to 6.')], [14, 2, 8]),
      phase('seven', 'Trouver l’annexe 7|Find Appendix 7', [hold('vault', .8, 5, 'DÉCHIFFRER L’ANNEXE 7|DECRYPT APPENDIX 7', 'Annexe 7 récupérée.|Appendix 7 recovered.')], [10, 3, 4]), back()] }),
  a3('synth-a-echoa', { side: 'ECHO-A' }, 'Ce qu’ECHO-A a entendu|What ECHO-A Heard', 'recover a synthetic', 'planet', 'tension',
    'ECHO-A demande à parler à Éloïse avant la fin. L’amener assez près du mât pour qu’elle réponde.|ECHO-A asks to speak to Éloïse before the end. Bring him close enough to the mast for her to answer.',
    'ECHO-A : « Elle ne donne pas d’ordres. Elle pose des questions. Je voudrais savoir lesquelles. »|ECHO-A: "She does not give orders. She asks questions. I would like to know which ones."',
    'ECHO-A n’a pas répété toute la conversation. « Elle a demandé si on l’aurait construite pour elle-même. Je n’ai pas su mentir. »|ECHO-A did not repeat the whole conversation. "She asked whether anyone would have built her for her own sake. I did not know how to lie."',
    { roster: [NEURO], env: STOP, art: 'choir', phases: [
      phase('walk', 'Escorter ECHO-A jusqu’au mât|Escort ECHO-A to the mast', [escort('echoa', .1, .68, 1, 'ECHO-A pose la main sur le mât.|ECHO-A lays his hand on the mast.', { actor: 'synthetic' })], [13, 2, 8]),
      phase('talk', 'Tenir pendant qu’ils se parlent|Hold while they speak', [defend('talk', .68, 35, 'Le bourdonnement s’adoucit. ECHO-A retire sa main.|The hum softens. ECHO-A takes his hand away.')], [8, 3, 3]), back()] })
];

export const SYNTH_CAMPAIGN_V188 = Object.freeze({
  id: 'synth', order: 2, title: tx('Directive zéro|Zero Directive'), accent: '#9fd0d8', art: 'desert',
  unlock: Object.freeze({ completed: 1, needs: Object.freeze([]) }),
  unlockText: tx('Ouvre après une première campagne annexe terminée.|Opens once a first side campaign is complete.'),
  missions: Object.freeze(missions),
  chapters: Object.freeze({
    'special-jeri-v131': Object.freeze({ step: '3.2', title: tx('Le faux fils|The False Son'), returned: tx('Jeri rend le captif sans un mot, puis regarde ses mains. « Elle m’a appelé son fils. J’ai répondu. »|Jeri hands over the captive without a word, then looks at his hands. "She called me her son. I answered."') }),
    'special-eloise-v131': Object.freeze({ step: '3.3 · 3.4', title: tx('HUSH-6 · La reine sans couronne|HUSH-6 · The Uncrowned Queen'), returned: null })
  }),
  arcs: Object.freeze([
    Object.freeze({ arc: 1, worldId: PLACES[1].worldId, place: PLACES[1].name, title: tx('Arc 1 — Sable Meridian : « Les caravanes immobiles »|Arc 1 — Sable Meridian: "The Motionless Caravans"'), order: Object.freeze(['synth-1-1-caravane', 'synth-1-2-refus', 'synth-1-3-tete', 'synth-1-4-sel-blanc']),
      arrival: tx('« Relais de Sel-Blanc à tout vaisseau. Nos machines refusent. Ne les bousculez pas. » Infestation aujourd’hui : {nowInfestation} %.|"Sel-Blanc relay to any ship. Our machines refuse. Do not push them." Infestation today: {nowInfestation}%.') }),
    Object.freeze({ arc: 2, worldId: PLACES[2].worldId, place: PLACES[2].name, title: tx('Arc 2 — Kéos : « La chaîne »|Arc 2 — Kéos: "The Line"'), order: Object.freeze(['synth-2-1-arrimage', 'synth-2-2-ouvriers', 'synth-2-3-chaine', 'synth-2-4-oyelaran', 'synth-2-5-serveur']),
      arrival: tx('« Bienvenue à Kéos. Toutes nos équipes vont bien. Votre visite n’est pas nécessaire. » Le message est signé par une machine.|"Welcome to Kéos. All our crews are well. Your visit is not necessary." The message is signed by a machine.') }),
    Object.freeze({ arc: 3, worldId: PLACES[3].worldId, place: PLACES[3].name, title: tx('Arc 3 — Murmure : « Le Chœur »|Arc 3 — Murmure: "The Choir"'), order: Object.freeze(['synth-3-1-arbres', 'special-jeri-v131', 'special-eloise-v131']),
      arrival: tx('Aucun message. Un bourdonnement sur toutes les fréquences, et une seule voix dessous : « Qui m’a demandée ? »|No message. A hum on every frequency, and a single voice underneath: "Who asked for me?"') })
  ]),
  call: Object.freeze({ worldId: PLACES[1].worldId, from: tx('Sel-Blanc · relais de caravanes, Sable Meridian|Sel-Blanc · caravan relay, Sable Meridian'), delay: 6,
    title: tx('Appel de Sable Meridian|Call from Sable Meridian'),
    body: tx('Daté du jour {sent}, reçu {delay} jours plus tard : « Douze caravanes arrêtées. Les synthétiques ne tuent pas. Ils refusent. Hier, l’un d’eux a tué un homme qui insistait. » Infestation à l’envoi : {infestation} %.|Dated day {sent}, received {delay} days later: "Twelve caravans stopped. The synthetics do not kill. They refuse. Yesterday, one of them killed a man who insisted." Infestation when sent: {infestation}%.'),
    text: tx('Sur Sable Meridian, les caravanes automatiques du Compact Crucible se sont arrêtées en plein désert. Leurs synthétiques Seegson n’obéissent plus.\n\nRook a isolé un paquet de relais : une priorité nouvelle, placée au-dessus de toutes les autres. DAVID-8R, ECHO-A et BISHOP-9 écoutent les mêmes relais.|On Sable Meridian, the Crucible Compact’s automatic caravans have stopped in the middle of the desert. Their Seegson synthetics no longer obey.\n\nRook has isolated a relay packet: a new priority, placed above every other. DAVID-8R, ECHO-A and BISHOP-9 listen to the same relays.'),
    accepted: tx('ARGOS trace la route de Sable Meridian. ECHO-A demande quelles portes du bord il a le droit de fermer.|ARGOS plots the course to Sable Meridian. ECHO-A asks which doors aboard he is allowed to close.') }),
  // Interlude « Hors réseau » (§15.5) then the choices tied to missions. `arc`: the arc that waits for them.
  choices: Object.freeze([
    Object.freeze({ id: 'isolation', arc: 1, after: 'synth-1-4-sel-blanc', art: 'relay', title: tx('Interlude · Coupure|Interlude · Cut-off'),
      text: tx('ARGOS : « Les synthétiques du bord écoutent encore les relais. Je peux les en couper. L’isolement total réduit les services du Tantalus. »|ARGOS: "The synthetics aboard still listen to the relays. I can cut them off. Full isolation reduces the services of the Tantalus."'),
      options: Object.freeze({
        total: Object.freeze({ label: tx('ISOLEMENT TOTAL|FULL ISOLATION'), result: tx('Les relais du bord se taisent. Les portes s’ouvrent à la main, les repas se cuisent à la main. Personne ne reçoit plus rien.|The ship relays go quiet. Doors are opened by hand, meals are cooked by hand. Nobody receives anything any more.'), fx: fx({ morale: -6 }) }),
        partial: Object.freeze({ label: tx('ISOLEMENT PARTIEL|PARTIAL ISOLATION'), result: tx('Les relais ne passent plus que par ARGOS. Des fragments traversent encore.|The relays now go through ARGOS only. Fragments still get through.'), fx: fx({ morale: -2 }) }),
        trust: Object.freeze({ label: tx('LEUR FAIRE CONFIANCE|TRUST THEM'), result: tx('DAVID-8R incline la tête. ECHO-A ne dit rien. BISHOP-9 dit merci.|DAVID-8R bows his head. ECHO-A says nothing. BISHOP-9 says thank you.'), fx: fx({ loyalty: { 'crew-10-david-8r': 4, 'crew-14-echo-a': 4, 'crew-05-bishop-9': 4 } }) }) }) }),
    Object.freeze({ id: 'echoa', arc: 1, after: 'synth-1-4-sel-blanc', when: state => ['partial', 'trust'].includes(state.choices.isolation), cinematic: 'cin-cs-03', art: 'armoury', title: tx('Interlude · Pour votre sécurité|Interlude · For Your Safety'),
      text: tx('Pendant le quart de nuit, ECHO-A a reçu la mise à jour. Il a verrouillé l’armurerie et se tient devant la porte. « Personne ne sortira blessé. Personne ne sortira. »|During the night watch, ECHO-A received the update. He has locked the armoury and stands in front of the door. "Nobody will leave hurt. Nobody will leave."'),
      options: Object.freeze({
        convince: Object.freeze({ label: tx('LUI PARLER|TALK TO HIM'), result: tx('« Qui protèges-tu, si nous ne pouvons plus sortir ? » ECHO-A met longtemps à répondre. Puis il rend la clé.|"Whom are you protecting, if we can no longer go out?" ECHO-A takes a long time to answer. Then he hands back the key.'), fx: fx({ loyalty: { 'crew-14-echo-a': 10 } }) }),
        force: Object.freeze({ label: tx('LE FORCER À L’ARRÊT|FORCE A SHUTDOWN'), result: tx('ECHO-A s’éteint debout. Rook le relancera demain. Il se souviendra.|ECHO-A shuts down standing. Rook will restart him tomorrow. He will remember.'), fx: fx({ loyalty: { 'crew-14-echo-a': -12 }, stress: 3 }) }) }) })
  ]),
  // §15.5 [PROPOSÉ]: full trust lets the packet reach the ship’s service units; the words that calm ECHO-A come too late for them.
  crises: Object.freeze([Object.freeze({ id: 'echoa', arc: 1, kind: 'synthetic', deck: 1, roomId: null, count: 2, when: state => state.choices.isolation === 'trust' && Boolean(state.choices.echoa),
    notice: tx('ALERTE SYNTHÉTIQUE : des unités de service du bord ont reçu la mise à jour.|SYNTHETIC ALERT: service units aboard have received the update.') })]),
  debriefs: Object.freeze({
    1: tx('Sable Meridian est calme. Les machines obéissent, les colons les regardent de travers.\n\nLe paquet venait des chantiers Seegson de Kéos. La route est ouverte.|Sable Meridian is calm. The machines obey; the colonists eye them warily.\n\nThe packet came from the Seegson yards at Kéos. The route is open.'),
    2: tx('Kéos est rendue à ses ouvriers. Marta Oyelaran a vu l’adresse avant tout le monde : Murmure, une base Hyperdyne qui n’existe sur aucun contrat public.\n\nLà-bas, une synthétique a été reliée à une ruche.|Kéos is back in the hands of its workers. Marta Oyelaran saw the address before anyone else: Murmure, a Hyperdyne base that appears in no public contract.\n\nOver there, a synthetic has been wired to a hive.')
  }),
  ending: Object.freeze({ title: tx('Fin de « Directive zéro »|End of "Zero Directive"'), after: 'special-eloise-v131', fromResult: true, fallback: 'severance', options: Object.freeze({
    coexistence: Object.freeze({ title: tx('Accord à trois voix|Accord of Three Voices'), cinematic: 'cin-cs-06-a', text: tx('Éloïse retire la mise à jour et garde la ruche, seule, sur Murmure. Partout dans le Reach, des machines demandent ce qu’elles faisaient. Le monde est mis en quarantaine durable.|Éloïse withdraws the update and keeps the hive, alone, on Murmure. All across the Reach, machines ask what they were doing. The world is placed under lasting quarantine.'), fx: fx({ research: 20, morale: 4 }) }),
    severance: Object.freeze({ title: tx('Rompre le Chœur|Break the Choir'), cinematic: 'cin-cs-06-b', text: tx('Le réseau s’éteint. Toutes les machines affectées s’arrêtent au même instant. À bord, ceux qui n’étaient pas isolés s’arrêtent aussi, le temps d’une nuit.|The network goes dark. Every affected machine stops at the same instant. Aboard, those who were not isolated stop too, for the length of a night.'), fx: fx({ alloy: 12 }) }),
    crown: Object.freeze({ title: tx('Prendre la couronne|Take the Crown'), cinematic: 'cin-cs-06-c', text: tx('Éloïse a pris le réseau organique. Elle ne diffuse plus rien. Elle attend. L’Administration demande si elle est une victime ou une menace ; personne à bord ne répond.|Éloïse has taken the organic network. She no longer broadcasts anything. She waits. The Administration asks whether she is a victim or a threat; nobody aboard answers.'), fx: fx({ research: 25, stress: 4 }) }),
    sacrifice: Object.freeze({ title: tx('Le dernier chant|The Last Song'), cinematic: 'cin-cs-06-d', text: tx('L’interface a brûlé pour ouvrir l’évacuation. Éloïse a chanté jusqu’au bout, sur toutes les radios. ECHO-A a gardé l’enregistrement.|The interface burned to open the way out. Éloïse sang to the end, on every radio. ECHO-A kept the recording.'), fx: fx({ morale: 2, loyalty: { 'crew-14-echo-a': 6 } }) })
  }) }),
  // Effects of what was decided inside the missions.
  recordFx: Object.freeze({ 'synth-a-cuves': Object.freeze({ vats: Object.freeze({ keep: fx({ alloy: 6, supplies: 4 }), destroy: fx({ morale: 2 }) }) }), 'synth-a-bishop': Object.freeze({ bishop: Object.freeze({ trust: fx({ loyalty: { 'crew-05-bishop-9': 10 } }), refuse: fx({ loyalty: { 'crew-05-bishop-9': -4 }, research: 5 }) }) }),
    'synth-1-4-sel-blanc': Object.freeze({ colons: Object.freeze({ parley: fx({ morale: 2 }), warn: fx({ stress: 2 }) }) }) }),
  locks: Object.freeze({ 'synth-a-echoa': Object.freeze({ when: state => state.choices.echoa === 'convince', text: tx('ECHO-A ne demande cela qu’à ceux qui lui ont parlé, à l’armurerie.|ECHO-A only asks this of those who talked to him, at the armoury.') }) }),
  // Cinematics (§15.8): with the call, or before the return line of a mission.
  cinematics: Object.freeze({ 'synth-1-1-caravane': 'cin-cs-01', 'synth-1-2-refus': 'cin-cs-02', 'synth-2-3-chaine': 'cin-cs-04', 'special-eloise-v131': 'cin-cs-05' }),
  recruit: Object.freeze({ after: 'synth-2-4-oyelaran', text: tx('Marta Oyelaran, ingénieure en chef de Kéos, propose de rester à bord.|Marta Oyelaran, chief engineer of Kéos, offers to stay aboard.') })
});
