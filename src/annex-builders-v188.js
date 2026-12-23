// V188 spec 016 — annex campaign 3 « Les Bâtisseurs » (bible §16): data only.
// Titles, places, givers, objectives, cinematics and endings come from §16.1-§16.10; briefings, steps, values and lines
// are [PROPOSÉ]. 2.1 and 2.3-2.5 are the existing chapter « Pangaea · la seconde extinction » (three nests, three healthy
// hosts, the Colossus Hivebearer): identifier, world and free access unchanged.
// Fidelity (no « 1:1 »): crescent ship, fossil pilot, urn chambers, black fluid, murals and tall hostile builders
// (Alien, 1979; Prometheus, 2012; Alien: Covenant, 2017). The origin of the organism is suggested, never explained.
import { tx, look, hold, reach, escort, defend, clear, boss, choice, phase, back, campaignWriterV188, fx } from './annex-mission-kit-v188.js';

const PLACES = Object.freeze({
  1: Object.freeze({ worldId: 'world-68-tyndare', name: tx('Tyndare|Tyndare') }),
  2: Object.freeze({ worldId: 'world-69-pangaea', name: tx('Pangaea|Pangaea') }),
  3: Object.freeze({ worldId: 'world-70-hieron', name: tx('Hiéron|Hiéron') })
});
const NEO = 'enemy-037-neomorph', DEACON = 'enemy-036-deacon-line', PROTO = 'enemy-038-protomorph', MIMIC = 'enemy-040-pathogen-mimic',
  UPP = 'enemy-044-upp-vanguard', COMMANDO = 'enemy-043-weyland-yutani-commando', RAIDER = 'enemy-046-colonial-raider', RUNNER = 'enemy-006-runner', TUNNEL = 'enemy-052-tantalus-tunnel-vermin';
const m = campaignWriterV188('builders', PLACES), a1 = m(1), a2 = m(2), a3 = m(3);
const DECON = [.03, .5];

const missions = [
  a1('builders-1-1-camp', '1.1', 'Le camp de Grue|Grue’s Camp', 'board a drifting vessel', 'ship', 'tension',
    'Arrimage au camp Crucible, accroché à un astéroïde. Les survivants décrivent une baie remplie d’ampoules. Par le hublot, l’épave est plus grande que le Tantalus.|Dock at the Crucible camp, clinging to an asteroid. The survivors describe a bay full of urns. Through the porthole, the wreck is larger than the Tantalus.',
    'Grue (radio) : « J’ai envoyé seize personnes là-dedans. Sept sont revenues. Demandez-leur, moi je n’arrive plus à écouter. »|Grue (radio): "I sent sixteen people in there. Seven came back. Ask them; I can’t listen to it any more."',
    'Grue montre l’épave du doigt, sans la regarder. « Ça n’a pas de porte. On a fait un trou. »|Grue points at the wreck without looking at it. "It has no door. We cut a hole."',
    { roster: [TUNNEL, MIMIC], art: 'camp', phases: [
      phase('talk', 'Interroger les survivants|Question the survivors', [
        look('miner', .2, 'ÉCOUTER LE FOREUR|LISTEN TO THE DRILLER', '« Des milliers de vases. Alignés. Et de la buée, alors qu’il n’y a pas d’air. »|"Thousands of vases. In rows. And mist, where there is no air."'),
        look('window', .4, 'REGARDER PAR LE HUBLOT|LOOK THROUGH THE PORTHOLE', 'Un croissant noir masque les étoiles, d’un bord à l’autre.|A black crescent blots out the stars from edge to edge.')]),
      phase('quarantine', 'Ouvrir la cabine de quarantaine du camp|Open the camp quarantine cabin', [
        hold('cabin', .7, 4, 'OUVRIR LA CABINE|OPEN THE CABIN', 'La couchette est vide. La grille d’aération pend.|The bunk is empty. The vent grille hangs loose.'),
        clear('cabin-out', .6, 3, 'Le camp est sûr, pour l’instant.|The camp is safe, for now.')]), back()] }),
  a1('builders-1-2-breche', '1.2', 'La brèche|The Breach', 'board a drifting vessel', 'ship', 'horror',
    'Entrer dans l’épave par la brèche des récupérateurs. Gravité faible, couloirs immenses, aucun son. Les corps sont ouverts de l’intérieur.|Enter the wreck through the salvagers’ breach. Low gravity, immense corridors, no sound. The bodies are opened from within.',
    'DAVID-8R (radio) : « Ces couloirs n’ont pas été taillés. Ils ont poussé. »|DAVID-8R (radio): "These corridors were not cut. They grew."',
    'Neuf corps. Aucun tir, aucune lame. Noor écrit la même ligne neuf fois.|Nine bodies. No gunshot, no blade. Noor writes the same line nine times.',
    { roster: [NEO], env: { gravity: .45 }, art: 'crescent', phases: [
      phase('in', 'Passer la brèche|Go through the breach', [reach('hole', .16, 'Le bruit des bottes ne revient pas. L’épave avale le son.|The sound of boots does not come back. The wreck swallows it.'), look('body1', .32, 'EXAMINER LE PREMIER CORPS|EXAMINE THE FIRST BODY', 'Le dos est ouvert. Vers l’extérieur.|The back is open. Outwards.')]),
      phase('deep', 'Suivre le fil des récupérateurs|Follow the salvagers’ line', [look('body2', .55, 'EXAMINER LE DEUXIÈME CORPS|EXAMINE THE SECOND BODY', 'Même blessure. Des spores sèches sur la visière.|Same wound. Dry spores on the visor.'), hold('line', .72, 4, 'FIXER UNE BALISE|FIX A BEACON', 'La balise clignote. Quelque chose de pâle passe devant.|The beacon blinks. Something pale moves past it.')], [22, 1, 12]),
      phase('pale', 'Survivre au contact|Survive the contact', [clear('pale', .7, 2, 'Elle est petite, blanche, et sa tête n’a pas de visage.|It is small, white, and its head has no face.')]), back('Remonter vers la brèche|Climb back to the breach')] }),
  a1('builders-1-3-ampoules', '1.3', 'La baie aux ampoules|The Urn Bay', 'escape the quarantine', 'ship', 'horror',
    'Traverser la baie sans briser les ampoules. Un récupérateur contaminé vit encore.|Cross the bay without breaking the urns. One contaminated salvager is still alive.',
    'Inez Harlow (radio) : « Ne courez pas entre les ampoules. Ne tirez pas dedans. Une seule suffit. »|Inez Harlow (radio): "Do not run between the urns. Do not fire into them. One is enough."',
    'Le récupérateur s’appelait Dov Renner. Il a demandé l’heure, puis son dos s’est ouvert.|The salvager’s name was Dov Renner. He asked what time it was, then his back opened.',
    { roster: [NEO], env: { ampoules: [.24, .3, .36, .52, .58, .64], decon: DECON }, art: 'urns', phases: [
      phase('cross', 'Traverser la première allée|Cross the first aisle', [reach('aisle', .42, 'Une voix humaine, au fond de la baie : « Il y a quelqu’un ? »|A human voice, at the far end of the bay: "Is anyone there?"')]),
      phase('renner', 'Atteindre Dov Renner|Reach Dov Renner', [look('renner', .7, 'PARLER À RENNER|TALK TO RENNER', '« Quelle heure est-il ? J’ai chaud. J’ai tellement chaud. »|"What time is it? I’m hot. I’m so hot."', { sick: 'burst' }), clear('birth', .68, 1, 'La première forme pâle gît au milieu des vases intacts.|The first pale form lies among the intact vases.', { near: true })]),
      phase('seal', 'Sceller la baie|Seal the bay', [hold('seal', .86, 5, 'SCELLER LA PORTE DE LA BAIE|SEAL THE BAY DOOR', 'La baie est scellée. Sous la porte, la buée continue.|The bay is sealed. Under the door, the mist goes on.')], [11, 3, 5]), back('Ressortir par l’allée latérale|Leave by the side aisle')] }),
  a1('builders-1-4-pilote', '1.4', 'Le siège du pilote|The Pilot’s Seat', 'recover black-box data', 'ship', 'horror',
    'Atteindre la salle de navigation : un siège colossal, un pilote fossilisé, et une carte qui s’allume.|Reach the navigation room: a colossal seat, a fossilised pilot, and a map that lights up.',
    'DAVID-8R (radio) : « Laissez-moi toucher la console. Moi, elle me reconnaîtra peut-être. »|DAVID-8R (radio): "Let me touch the console. It may recognise me."',
    'Confiance de la traduction : 61 %. Trois signes reviennent : « semer », « revenir », « finir ». La carte mène à un monde vert.|Translation confidence: 61%. Three signs recur: "sow", "return", "finish". The map leads to a green world.',
    { roster: [NEO], env: { gravity: .6 }, art: 'pilot', phases: [
      phase('climb', 'Monter vers la salle de navigation|Climb to the navigation room', [look('mural', .26, 'ÉCLAIRER LA PAROI|LIGHT THE WALL', 'Des côtes de pierre, partout. Le vaisseau a un squelette.|Stone ribs everywhere. The ship has a skeleton.'), hold('hatch', .5, 4, 'ÉCARTER LE DIAPHRAGME|PRY THE IRIS OPEN', 'Le passage s’ouvre comme une paupière.|The way opens like an eyelid.')], [20, 2, 9]),
      phase('pilot', 'Examiner le pilote|Examine the pilot', [look('pilot', .74, 'EXAMINER LE PILOTE FOSSILISÉ|EXAMINE THE FOSSILISED PILOT', 'Trois fois la taille d’un homme, soudé à son siège. La cage thoracique est ouverte.|Three times the size of a man, fused to the seat. The rib cage is open.')]),
      phase('map', 'Tenir pendant que DAVID-8R lit la carte|Hold while DAVID-8R reads the map', [defend('map', .76, 40, 'Les étoiles s’allument dans la salle. DAVID-8R sourit.|The stars light up in the room. DAVID-8R smiles.')], [9, 3, 3]), back()] }),
  a1('builders-1-5-viret', '1.5', 'L’expédition Viret|The Viret Expedition', 'hold the extraction zone', 'ship', 'action',
    'L’équipe du Dr Viret arrive pour prélever des ampoules pendant que la contamination se répand. L’escorter dehors, ou la laisser.|Dr Viret’s team arrives to take urns while the contamination spreads. Escort them out, or leave them.',
    'Dr Anselme Viret (radio) : « Je suis archéologue, commandante. Je ne prends que ce qui est déjà mort. »|Dr Anselme Viret (radio): "I am an archaeologist, Commander. I only take what is already dead."',
    'L’épave est derrière vous. Viret a une copie de la carte ; il ne s’en cache pas.|The wreck is behind you. Viret has a copy of the map; he makes no secret of it.',
    { roster: [NEO, MIMIC], env: { ampoules: [.46, .54, .6], decon: DECON }, art: 'urns', phases: [
      phase('meet', 'Rejoindre l’équipe Viret|Join Viret’s team', [reach('viret-found', .4, 'Six techniciens, deux caissons réfrigérés, un homme en cravate sous sa combinaison.|Six technicians, two cold cases, one man wearing a tie under his suit.')], [16, 2, 8]),
      phase('decide', 'Décider du sort de l’expédition|Decide what becomes of the expedition', [choice('viret', .44, 'RÉPONDRE À VIRET|ANSWER VIRET', [
        ['escort', .42, 'LES ESCORTER DEHORS, SANS CAISSON|ESCORT THEM OUT, WITHOUT THE CASES', 'Viret pose ses caissons, un par un, comme on borde un enfant.|Viret puts down his cases, one by one, like tucking in a child.'],
        ['leave', .5, 'LES LAISSER À LEURS CAISSONS|LEAVE THEM TO THEIR CASES', '« Nous nous reverrons », dit Viret. Il a l’air d’y croire.|"We will meet again," says Viret. He seems to believe it.']])]),
      phase('hold', 'Tenir la brèche|Hold the breach', [defend('breach', .16, 45, 'Tout le monde est dehors. Ce qui reste ne sera pas compté.|Everyone is out. What remains will not be counted.')], [7, 4, 2]), back()] }),
  a1('builders-a-grue', { side: 'Grue' }, 'Ceux qui ne sont pas revenus|Those Who Did Not Return', 'recover black-box data', 'ship', 'horror',
    'Retrouver les plaques des récupérateurs disparus dans l’épave.|Find the tags of the salvagers lost in the wreck.', 'Grue (radio) : « Neuf plaques. Je les connais par cœur, mais je veux les tenir. »|Grue (radio): "Nine tags. I know them by heart, but I want to hold them."',
    'Grue aligne les plaques sur la table, dans l’ordre d’embauche. Elle paie le contrat en entier.|Grue lines the tags up on the table, in order of hiring. She pays the contract in full.',
    { roster: [NEO], env: { gravity: .45 }, art: 'crescent', phases: [
      phase('tags', 'Relever trois groupes de plaques|Recover three sets of tags', [look('t1', .28, 'RELEVER LES PLAQUES|TAKE THE TAGS', 'Quatre plaques, nouées ensemble.|Four tags, tied together.'), look('t2', .54, 'RELEVER LES PLAQUES|TAKE THE TAGS', 'Trois plaques, au pied d’une paroi grattée à la main.|Three tags, at the foot of a wall clawed by hand.'), look('t3', .82, 'RELEVER LES PLAQUES|TAKE THE TAGS', 'Deux plaques, et un gant qui tient encore l’autre.|Two tags, and a glove still holding the other.')], [17, 2, 10]), back()] }),
  a1('builders-a-sonde', { side: 'Rook' }, 'La sonde rouge|The Red Probe', 'recover black-box data', 'planet', 'action',
    'Une sonde de l’UPP a déjà scanné l’épave. Récupérer ses données avant qu’elle ne parte.|A UPP probe has already scanned the wreck. Recover its data before it leaves.', 'Rook (radio) : « Elle émet dans quatre minutes. Leurs hommes la protègent, poliment, avec des fusils. »|Rook (radio): "It transmits in four minutes. Their people are guarding it, politely, with rifles."',
    'Les données de l’UPP sont propres : ils ont compté les ampoules. Onze mille.|The UPP data is clean: they counted the urns. Eleven thousand.',
    { roster: [UPP], art: 'asteroid', phases: [
      phase('near', 'Approcher de la sonde|Approach the probe', [clear('guards', .5, 4, 'La garde de la sonde est rompue.|The probe’s guard is broken.')], null),
      phase('copy', 'Copier les données|Copy the data', [hold('probe', .72, 6, 'COPIER LA MÉMOIRE DE LA SONDE|COPY THE PROBE MEMORY', 'Copie terminée. L’antenne se replie.|Copy complete. The antenna folds.')], [9, 3, 4]), back()] }),
  a1('builders-a-fresque', { side: 'Inez Harlow' }, 'La première fresque|The First Mural', 'recover black-box data', 'ship', 'horror',
    'Photographier une fresque dans une chapelle du vaisseau : l’organisme y est représenté en position de culte.|Photograph a mural in a chapel of the ship: the organism is shown there as an object of worship.', 'Inez Harlow (radio) : « Trois panneaux. Prenez-les de face, et ne me dites pas ce que vous en pensez. »|Inez Harlow (radio): "Three panels. Take them head-on, and don’t tell me what you think."',
    'La fresque est plus vieille que l’espèce humaine. Inez a tourné la photo vers le mur.|The mural is older than the human species. Inez has turned the photograph to the wall.',
    { roster: [NEO], env: { gravity: .6 }, art: 'mural', phases: [
      phase('panels', 'Photographier les trois panneaux|Photograph the three panels', [hold('p1', .3, 3, 'PHOTOGRAPHIER LE PANNEAU 1|PHOTOGRAPH PANEL 1', 'Des géants versent quelque chose dans une rivière.|Giants pour something into a river.'), hold('p2', .52, 3, 'PHOTOGRAPHIER LE PANNEAU 2|PHOTOGRAPH PANEL 2', 'La rivière se lève et marche.|The river rises and walks.'), hold('p3', .74, 3, 'PHOTOGRAPHIER LE PANNEAU 3|PHOTOGRAPH PANEL 3', 'Une longue tête, les bras ouverts. Les géants sont à genoux.|A long head, its arms open. The giants are kneeling.')], [15, 2, 8]), back()] }),
  a1('builders-l-debris', { local: 'debris' }, 'Récupération dans les débris|Debris Salvage', 'recover black-box data', 'ship', 'tension',
    'Récupérer les enregistreurs perdus autour de l’épave.|Recover the recorders lost around the wreck.', 'Contrat de Grue : deux enregistreurs, une part pour vous.|Grue’s contract: two recorders, one share for you.', null,
    { roster: [TUNNEL, NEO], art: 'camp', phases: [phase('find', 'Récupérer deux enregistreurs|Recover two recorders', [hold('r1', .4, 3, 'EXTRAIRE L’ENREGISTREUR|EXTRACT THE RECORDER', 'Premier enregistreur.|First recorder.'), hold('r2', .78, 3, 'EXTRAIRE L’ENREGISTREUR|EXTRACT THE RECORDER', 'Second enregistreur.|Second recorder.')], [13, 3, 7]), back()] }),
  a1('builders-l-abordage', { local: 'boarding' }, 'Abordage d’un débris|Boarding a Wreck', 'board a drifting vessel', 'ship', 'action',
    'Aborder un cargo pris dans la dérive et le sécuriser.|Board a freighter caught in the drift and secure it.', 'Un cargo tourne avec les pierres. Son sas bat encore.|A freighter tumbles with the rocks. Its airlock still beats.', null,
    { roster: [NEO, RAIDER], art: 'camp', phases: [phase('sweep', 'Sécuriser le cargo|Secure the freighter', [clear('deck', .5, 5, 'Le cargo est sûr.|The freighter is secure.')]), back()] }),

  // —— Arc 2 · Pangaea ——
  a2('builders-2-2-autel', '2.2', 'L’autel de pierre|The Stone Altar', 'recover black-box data', 'planet', 'horror',
    'Trouver le monolithe repéré sur la carte. À son pied, des traces de Pathogène récent et un camp abandonné de l’expédition Viret.|Find the monolith marked on the map. At its foot, traces of recent Pathogen and an abandoned camp of the Viret expedition.',
    'Inez Harlow (radio) : « La pierre a des millions d’années. La flaque, elle, a trois semaines. »|Inez Harlow (radio): "The stone is millions of years old. The puddle is three weeks old."',
    'L’ampoule vide porte une étiquette d’inventaire de Weyland-Yutani. Ils ne l’ont même pas décollée.|The empty urn carries a Weyland-Yutani inventory tag. They did not even peel it off.',
    { roster: [RUNNER, NEO], env: { spores: [[.6, .74]], decon: [.03, .48] }, art: 'altar', phases: [
      phase('path', 'Atteindre le monolithe|Reach the monolith', [look('foot', .3, 'EXAMINER L’EMPREINTE|EXAMINE THE FOOTPRINT', 'Trois doigts, un mètre de long. Et une seconde piste, plus légère, par-dessus.|Three toes, a metre long. And a second track, lighter, on top of it.'), look('stone', .56, 'LIRE LE MONOLITHE|READ THE MONOLITH', 'Le signe « semer ». Confiance : 88 %.|The sign "sow". Confidence: 88%.')], [16, 2, 9]),
      phase('camp', 'Fouiller le camp abandonné|Search the abandoned camp', [hold('sample', .67, 4, 'PRÉLEVER LA FLAQUE|SAMPLE THE PUDDLE', 'Le liquide remonte le long de la pipette, tout seul.|The fluid climbs the pipette by itself.'), look('urn', .8, 'EXAMINER L’AMPOULE VIDE|EXAMINE THE EMPTY URN', 'Elle a été ouverte avec un outil. Proprement.|It was opened with a tool. Cleanly.')], [10, 3, 4]), back()] }),
  a2('builders-a-viret', { side: 'Notes du Dr Viret|Dr Viret’s notes' }, 'Le carnet de Viret|Viret’s Notebook', 'recover black-box data', 'planet', 'tension',
    'Retrouver le campement principal de l’expédition : la compagnie a versé une ampoule pour « tester la réaction de l’écosystème ».|Find the expedition’s main camp: the company poured out an urn to "test the reaction of the ecosystem".',
    'Une page arrachée, sous une pierre : « Je n’ai pas versé. J’ai tenu la lampe. »|A torn page, under a stone: "I did not pour it. I held the lamp."',
    'Le carnet est complet, dates et doses comprises. Le rapport Viret rejoint le dossier QZ17.|The notebook is complete, dates and doses included. The Viret report joins the QZ17 file.',
    { roster: [RUNNER, NEO], env: { spores: [[.5, .62]], decon: [.03, .4] }, art: 'jungle', phases: [
      phase('camp', 'Fouiller le campement|Search the camp', [look('tent', .28, 'FOUILLER LA TENTE|SEARCH THE TENT', 'Un lit de camp fait au carré. Une cravate pliée.|A cot made up square. A folded tie.'), look('grave', .46, 'EXAMINER LES TOMBES|EXAMINE THE GRAVES', 'Trois tombes, deux vides, ouvertes de l’intérieur.|Three graves, two empty, opened from inside.')], [15, 2, 8]),
      phase('book', 'Récupérer le carnet|Recover the notebook', [hold('book', .78, 5, 'FORCER LA MALLETTE|FORCE THE CASE', 'Le carnet est sec. L’écriture tremble à la dernière page.|The notebook is dry. The handwriting shakes on the last page.')], [9, 3, 3]), back()] }),
  a2('builders-a-troupeau', { side: 'Leila Sørensen' }, 'Le troupeau|The Herd', 'escort a colony convoy', 'planet', 'tension',
    'Guider un troupeau sain vers un plateau à l’écart de l’infection, sans tirer sur la faune.|Lead a healthy herd to a plateau away from the infection, without firing on the wildlife.',
    'Leila Sørensen (radio) : « Marchez devant, lentement. Ils suivent ce qui n’a pas peur. »|Leila Sørensen (radio): "Walk ahead, slowly. They follow whatever isn’t afraid."',
    'Le troupeau broute sur le plateau. Leila reste une heure à le regarder. Personne ne la presse.|The herd is grazing on the plateau. Leila stays an hour to watch it. Nobody hurries them.',
    { roster: [RUNNER], art: 'jungle', phases: [
      phase('lead', 'Mener le troupeau au plateau|Lead the herd to the plateau', [escort('herd', .16, .84, 4, 'Le troupeau est sur le plateau.|The herd is on the plateau.', { actor: 'herd' })], [13, 2, 9]),
      phase('fence', 'Fermer le passage derrière lui|Close the pass behind it', [hold('pass', .76, 5, 'FAIRE TOMBER LES ROCHERS|BRING DOWN THE ROCKS', 'Le passage est fermé. Ils sont seuls là-haut, et c’est bien.|The pass is closed. They are alone up there, and that is good.')], [8, 3, 3]), back()] }),
  a2('builders-l-nid', { local: 'nest' }, 'Purge d’un nid|Nest Purge', 'purge a reactor nest', 'planet', 'action', 'Purger un nid Sauria près d’un point d’eau.|Purge a Sauria nest near a waterhole.', 'Les troupeaux sains boivent là. Plus pour longtemps, si le nid reste.|The healthy herds drink there. Not for long, if the nest stays.', null,
    { roster: [RUNNER, NEO], art: 'jungle', phases: [phase('nest', 'Détruire le nid|Destroy the nest', [clear('nest', .55, 5, 'Le nid est vide.|The nest is empty.'), hold('burn', .6, 4, 'BRÛLER LE NID|BURN THE NEST', 'Le nid brûle.|The nest burns.')]), back()] }),
  a2('builders-l-capture', { local: 'capture' }, 'Capture d’un spécimen|Specimen Capture', 'capture a live organism', 'planet', 'tension', 'Poser un piège et ramener un spécimen vivant à Inez Harlow.|Set a trap and bring a live specimen back to Inez Harlow.', 'Inez Harlow (radio) : « Vivant. Entier. Et loin de mes doigts. »|Inez Harlow (radio): "Alive. Whole. And away from my fingers."', null,
    { roster: [RUNNER], art: 'jungle', phases: [phase('trap', 'Poser le piège et tenir|Set the trap and hold', [hold('trap', .5, 4, 'ARMER LE PIÈGE|ARM THE TRAP', 'Le piège est armé.|The trap is armed.'), defend('wait', .5, 35, 'Il vient. Il a senti l’appât.|It is coming. It has smelled the bait.'), clear('specimen', .56, 1, 'Il respire, derrière les barreaux. La cage est au dropship.|It is breathing, behind the bars. The cage goes to the dropship.', { stopOnly: true, live: true })], [8, 3, 4]), back()] }),
  a2('builders-l-equipe', { local: 'science' }, 'Équipe scientifique isolée|Stranded Science Team', 'rescue survivors', 'planet', 'tension', 'Ramener une équipe de l’Administration bloquée dans la forêt.|Bring back an Administration team stranded in the forest.', 'Trois botanistes, une fusée de détresse, et des bruits de branches.|Three botanists, one flare, and the sound of branches.', null,
    { roster: [RUNNER, NEO], art: 'jungle', phases: [phase('find', 'Rejoindre l’équipe|Reach the team', [reach('flare', .75, 'Trois botanistes, vivants, silencieux.|Three botanists, alive, silent.')], [15, 2, 8]), phase('out', 'Les ramener|Bring them back', [escort('team', .75, 0, 3, 'L’équipe est à bord.|The team is aboard.')], [12, 3, 6]), back()] }),

  // —— Arc 3 · Hiéron ——
  a3('builders-3-1-dome', '3.1', 'Le dôme|The Dome', 'navigate the vent network', 'planet', 'horror',
    'Approcher du dôme sous une tempête de neige. Il s’ouvre seul quand DAVID-8R s’en approche.|Approach the dome through a snowstorm. It opens by itself when DAVID-8R comes near.',
    'Maksim Orlov (radio) : « Le vent me couche. Je me pose loin. Marchez au câble, ne vous arrêtez pas. »|Maksim Orlov (radio): "The wind is laying me flat. I’m landing far out. Follow the cable, don’t stop."',
    'Le dôme s’est ouvert avant que DAVID-8R ne touche la porte. Il a dit merci.|The dome opened before DAVID-8R touched the door. He said thank you.',
    { roster: [PROTO], env: { cold: [[.1, .82]], decon: [.03, .34, .6] }, art: 'snow', phases: [
      phase('walk', 'Suivre le câble jusqu’au dôme|Follow the cable to the dome', [look('stake', .3, 'DÉGAGER LE PIQUET|CLEAR THE STAKE', 'Un piquet de l’expédition Viret, planté hier.|A stake from the Viret expedition, planted yesterday.'), reach('shadow', .58, 'Le dôme sort de la neige. Il n’y a pas de neige dessus.|The dome comes out of the snow. There is no snow on it.')], [22, 1, 14]),
      phase('door', 'Attendre DAVID-8R devant la porte|Wait for DAVID-8R at the door', [defend('door', .84, 30, 'La pierre s’écarte sans bruit. À l’intérieur, il fait tiède.|The stone parts without a sound. Inside, it is warm.')], [10, 2, 4]), back()] }),
  a3('builders-3-2-fresques', '3.2', 'La salle des fresques|The Hall of Murals', 'recover black-box data', 'ship', 'horror',
    'Traverser une galerie de fresques : des mondes ensemencés, puis l’organisme, puis la destruction.|Cross a gallery of murals: worlds being seeded, then the organism, then destruction.',
    'DAVID-8R (radio) : « Lisez de gauche à droite. Eux aussi racontaient dans l’ordre. »|DAVID-8R (radio): "Read from left to right. They too told things in order."',
    'Confiance de la traduction : 74 %. Le dernier panneau est vide. DAVID-8R pense qu’il est réservé.|Translation confidence: 74%. The last panel is blank. DAVID-8R thinks it is reserved.',
    { roster: [PROTO, DEACON], art: 'mural', phases: [
      phase('read', 'Lire les trois fresques|Read the three murals', [hold('m1', .24, 3, 'LIRE « SEMER »|READ "SOW"', 'Un géant boit, se défait, et la mer se remplit.|A giant drinks, comes apart, and the sea fills.'), hold('m2', .46, 3, 'LIRE « REVENIR »|READ "RETURN"', 'L’organisme, au centre, dans une lumière. Les géants l’entourent.|The organism, at the centre, in a light. The giants surround it.'), hold('m3', .66, 3, 'LIRE « FINIR »|READ "FINISH"', 'Des villes, sous une pluie noire. Certaines ont des tours comme les nôtres.|Cities, under a black rain. Some have towers like ours.')], [17, 2, 9]),
      phase('seal', 'Ouvrir la porte de la chambre|Open the door to the chamber', [hold('door', .88, 5, 'POSER LA MAIN SUR LE SCEAU|LAY A HAND ON THE SEAL', 'Le sceau est tiède. Il bat.|The seal is warm. It beats.')], [9, 3, 3]), back()] }),
  a3('builders-3-3-semence', '3.3', 'La chambre de semence|The Seed Chamber', 'escape the quarantine', 'ship', 'action',
    'La carte n’était pas un souvenir : c’était un plan de route. Couper l’alimentation des ampoules pendant que des créatures sortent des cuves.|The map was not a memory: it was a route plan. Cut the power to the urns while creatures come out of the vats.',
    'Rook (radio) : « J’ai les cibles. Quatorze mondes. Sept sont habités. Coupez tout. »|Rook (radio): "I have the targets. Fourteen worlds. Seven are inhabited. Cut everything."',
    'La chambre s’est arrêtée à une cible du départ. Port-Méridien était la troisième.|The chamber stopped one target short of launch. Port-Méridien was the third.',
    { roster: [DEACON, PROTO], env: { ampoules: [.3, .38, .56, .7], decon: [.03, .47] }, art: 'seed', phases: [
      phase('c1', 'Couper la première veine|Cut the first vein', [hold('v1', .26, 4, 'COUPER LA VEINE OUEST|CUT THE WEST VEIN', 'Un tiers des ampoules s’éteint.|A third of the urns go dark.')], [10, 3, 5]),
      phase('c2', 'Couper la deuxième veine|Cut the second vein', [hold('v2', .5, 5, 'COUPER LA VEINE CENTRALE|CUT THE CENTRAL VEIN', 'Deux tiers. Les cuves s’ouvrent plus vite.|Two thirds. The vats open faster.')], [8, 4, 3]),
      phase('c3', 'Couper la dernière veine|Cut the last vein', [hold('v3', .82, 6, 'COUPER LA VEINE EST|CUT THE EAST VEIN', 'La chambre s’arrête. Le silence est pire.|The chamber stops. The silence is worse.')], [7, 4, 2]), back()] }),
  a3('builders-3-4-dormeur', '3.4', 'Le Dormeur|The Sleeper', 'hold the extraction zone', 'ship', 'horror',
    'L’expédition Viret réveille l’Ingénieur en stase pour « communiquer ». Il tue l’expédition.|The Viret expedition wakes the Engineer in stasis to "communicate". He kills the expedition.',
    'Dr Viret (radio) : « Il ouvre les yeux. Mon Dieu. Il me regarde. Il va parler. »|Dr Viret (radio): "He is opening his eyes. My God. He is looking at me. He is going to speak."',
    'Il n’a pas parlé.|He did not speak.',
    { roster: [COMMANDO, DEACON], env: { hunter: { at: .62, speed: 105, reachDamage: 45 } }, art: 'stasis', phases: [
      phase('late', 'Atteindre la salle de stase|Reach the stasis room', [reach('stasis', .56, 'Le caisson est ouvert. L’expédition est par terre. Il se retourne.|The pod is open. The expedition is on the floor. He turns around.')], [18, 2, 8]),
      phase('run', 'Fuir : aucune arme ne l’arrête|Run: no weapon stops him', [reach('door', .22, 'La porte de pierre se referme. Il frappe dessus. La pierre se fend.|The stone door closes. He strikes it. The stone cracks.', { back: true })], null, { hunt: true }),
      phase('hold', 'Tenir le vestibule|Hold the vestibule', [defend('hall', .14, 30, 'Les coups cessent. Il a pris un autre chemin.|The blows stop. He has taken another way.')], [9, 3, 3]), back()] }),
  a3('builders-3-5-batisseur', '3.5', 'Le bâtisseur|The Builder', 'track an apex specimen', 'ship', 'action',
    'Affronter l’Ingénieur dans la chambre de semence.|Face the Engineer in the seed chamber.',
    'Mara Vega (radio) : « Il relance la chambre. Il finit ce qu’il avait commencé. Finissez avant lui. »|Mara Vega (radio): "He is restarting the chamber. He is finishing what he began. Finish before he does."',
    'Il est tombé contre la console, une main encore posée dessus, comme quelqu’un qu’on dérange au travail.|He fell against the console, one hand still on it, like someone interrupted at work.',
    { roster: [DEACON, PROTO], env: { ampoules: [.34, .44, .76], decon: [.03, .5] }, art: 'seed', phases: [
      phase('in', 'Entrer dans la chambre|Enter the chamber', [reach('chamber', .46, 'Il vous tourne le dos. Il travaille.|His back is to you. He is working.')], [12, 2, 7]),
      phase('fight', 'Vaincre le bâtisseur|Defeat the Builder', [boss('engineer', .64, 'enemy-041-working-joe', 'LE BÂTISSEUR|THE BUILDER', 'Il met un genou à terre. Puis l’autre.|He goes down on one knee. Then the other.', { health: 11, scale: 1.55, speed: 1.9, damage: 1.7, tint: 'engineer' })], [22, 2, 14]),
      phase('stop', 'Arrêter la chambre pour de bon|Stop the chamber for good', [hold('core', .72, 6, 'ARRÊTER LE CŒUR|STOP THE CORE', 'La chambre est muette. Tout est encore là : à vous de décider.|The chamber is mute. Everything is still here: it is yours to decide.')], [7, 4, 2]), back()] }),
  a3('builders-a-david', { side: 'DAVID-8R' }, 'Ce que DAVID lit|What DAVID Reads', 'recover black-box data', 'ship', 'tension',
    'DAVID-8R traduit une fresque qui le concerne : des êtres « faits par d’autres ». L’emmener devant elle.|DAVID-8R translates a mural that concerns him: beings "made by others". Take him to it.',
    'DAVID-8R : « J’aimerais la voir avec mes yeux. Je sais que l’expression est discutable. »|DAVID-8R: "I would like to see it with my own eyes. I know the phrase is debatable."',
    '« Faits par d’autres », répète DAVID-8R. « La phrase ne dit pas : pour d’autres. »|"Made by others," DAVID-8R repeats. "The sentence does not say: for others."',
    { roster: [PROTO], art: 'mural', phases: [phase('walk', 'Accompagner DAVID-8R|Accompany DAVID-8R', [escort('david', .06, .7, 1, 'DAVID-8R s’arrête devant la pierre.|DAVID-8R stops in front of the stone.', { actor: 'synthetic' })], [14, 2, 8]), phase('read', 'Lui laisser le temps de lire|Give him time to read', [defend('read', .7, 35, 'Il a fini. Il relit.|He has finished. He reads it again.')], [9, 3, 3]), back()] }),
  a3('builders-a-viret2', { side: 'Dr Viret' }, 'Le dernier message de Viret|Viret’s Last Message', 'recover black-box data', 'ship', 'tension',
    'Viret est mourant. Transmettre son rapport à la compagnie, ou le détruire.|Viret is dying. Send his report to the company, or destroy it.',
    'Dr Viret (radio) : « Je suis encore là. Venez vite. J’ai une chose à vous donner, et je ne sais pas laquelle. »|Dr Viret (radio): "I am still here. Come quickly. I have something to give you, and I don’t know what it is."',
    'Anselme Viret, archéologue. Noor a écrit « archéologue » et rien d’autre.|Anselme Viret, archaeologist. Noor wrote "archaeologist" and nothing else.',
    { roster: [DEACON], art: 'stasis', phases: [phase('find', 'Retrouver Viret|Find Viret', [look('viret', .6, 'S’AGENOUILLER PRÈS DE VIRET|KNEEL BESIDE VIRET', '« Il ne voulait pas parler. Il voulait finir. C’est moi qui lui ai rendu l’heure. »|"He did not want to talk. He wanted to finish. I am the one who gave him the time back."')], [14, 2, 7]),
      phase('decide', 'Décider du rapport|Decide on the report', [choice('report', .66, 'DÉCIDER DU RAPPORT|DECIDE ON THE REPORT', [['send', .64, 'LE TRANSMETTRE|SEND IT', 'Le rapport part. Viret hoche la tête, déçu ou soulagé.|The report goes. Viret nods, disappointed or relieved.'], ['burn', .72, 'LE DÉTRUIRE|DESTROY IT', 'Le carnet brûle bien. Viret ferme les yeux.|The notebook burns well. Viret closes his eyes.']])]), back()] })
];

export const BUILDERS_CAMPAIGN_V188 = Object.freeze({
  id: 'builders', order: 3, title: tx('Les Bâtisseurs|The Builders'), accent: '#b9c7a2', art: 'crescent',
  unlock: Object.freeze({ completed: 2, needs: Object.freeze(['fever']) }),
  unlockText: tx('Ouvre après deux campagnes annexes, dont « Fièvre noire ».|Opens after two side campaigns, including "Black Fever".'),
  missions: Object.freeze(missions),
  chapters: Object.freeze({ 'special-pangaea-v131': Object.freeze({ step: '2.1 · 2.3 – 2.5', title: tx('Sous la canopée · Trois nids · Le Porte-Ruche Colosse|Under the Canopy · Three Nests · The Colossus Hivebearer'),
    returned: tx('Le Colosse est tombé en travers de la vallée. Trois animaux sains dorment dans l’enclos d’Inez. La forêt a recommencé à faire du bruit.|The Colossus fell across the valley. Three healthy animals are asleep in Inez’s pen. The forest has started making noise again.') }) }),
  arcs: Object.freeze([
    Object.freeze({ arc: 1, worldId: PLACES[1].worldId, place: PLACES[1].name, title: tx('Arc 1 — Tyndare : « Le croissant »|Arc 1 — Tyndare: "The Crescent"'), order: Object.freeze(['builders-1-1-camp', 'builders-1-2-breche', 'builders-1-3-ampoules', 'builders-1-4-pilote', 'builders-1-5-viret']),
      arrival: tx('« Camp Crucible, Grue. Je vous vois. Vous êtes petits. Restez du côté des pierres, pas du côté de l’ombre. »|"Crucible camp, Grue. I see you. You are small. Stay on the side of the rocks, not on the side of the shadow."') }),
    Object.freeze({ arc: 2, worldId: PLACES[2].worldId, place: PLACES[2].name, title: tx('Arc 2 — Pangaea : « Le jardin »|Arc 2 — Pangaea: "The Garden"'), order: Object.freeze(['builders-2-2-autel', 'special-pangaea-v131']),
      arrival: tx('Aucune balise humaine. Sur la carte du pilote, ce monde porte le signe « semer ». Infestation aujourd’hui : {nowInfestation} %.|No human beacon. On the pilot’s map, this world bears the sign "sow". Infestation today: {nowInfestation}%.') }),
    Object.freeze({ arc: 3, worldId: PLACES[3].worldId, place: PLACES[3].name, title: tx('Arc 3 — Hiéron : « Le temple »|Arc 3 — Hiéron: "The Temple"'), order: Object.freeze(['builders-3-1-dome', 'builders-3-2-fresques', 'builders-3-3-semence', 'builders-3-4-dormeur', 'builders-3-5-batisseur']),
      arrival: tx('« Expédition Viret, site principal. Température extérieure : moins soixante et onze. Nous ne sommes pas seuls à avoir été attendus. »|"Viret expedition, main site. Outside temperature: minus seventy-one. We are not the only ones who were expected."') })
  ]),
  call: Object.freeze({ worldId: PLACES[1].worldId, from: tx('Grue · Compact Crucible, dérive de Tyndare|Grue · Crucible Compact, Tyndare drift'), delay: 7,
    title: tx('Appel de Tyndare|Call from Tyndare'),
    body: tx('Daté du jour {sent}, reçu {delay} jours plus tard : « J’ai trouvé une épave. Elle n’est pas à nous. À nous, les humains. La moitié de mes gens ne sont pas revenus. Venez avant la compagnie. »|Dated day {sent}, received {delay} days later: "I have found a wreck. It isn’t ours. Ours, as in human. Half my people have not come back. Come before the company does."'),
    text: tx('L’équipe de Grue a percé une épave immense dans la dérive de Tyndare, en forme de croissant. Une baie intérieure est remplie d’ampoules.\n\nLa compagnie y envoie déjà le Dr Anselme Viret. L’Administration veut le site sous scellés. DAVID-8R reconnaît les glyphes : une carte.|Grue’s crew has cut into an immense crescent-shaped wreck in the Tyndare drift. One inner bay is full of urns.\n\nThe company is already sending Dr Anselme Viret. The Administration wants the site under seal. DAVID-8R recognises the glyphs: a map.'),
    accepted: tx('ARGOS trace la route de Tyndare. DAVID-8R a demandé un carnet, en papier.|ARGOS plots the course to Tyndare. DAVID-8R has asked for a notebook, a paper one.') }),
  choices: Object.freeze([]),
  // §16.8 « Le prix du savoir »: the sealed samples come alive aboard, once, before the campaign closes.
  crises: Object.freeze([Object.freeze({ id: 'samples', arc: 0, kind: 'pathogen', deck: 2, roomId: 'quarantine', count: 1, when: state => state.ending === 'knowledge',
    notice: tx('ALERTE PATHOGÈNE : un échantillon scellé de Hiéron s’est ouvert.|PATHOGEN ALERT: a sealed sample from Hiéron has opened.') })]),
  debriefs: Object.freeze({
    1: tx('L’épave de Tyndare n’est pas tombée ici : elle y a été garée. La carte du pilote désigne un monde vert, et le signe « semer ».\n\nViret a la même carte. La route de Pangaea est ouverte.|The Tyndare wreck did not crash here: it was parked. The pilot’s map points to a green world, and the sign "sow".\n\nViret has the same map. The route to Pangaea is open.'),
    2: tx('Pangaea a été ensemencée deux fois : la première il y a des millions d’années, la seconde par la compagnie, il y a trois semaines.\n\nLe monolithe indique une dernière étape. DAVID-8R traduit le nom par « le lieu où l’on revient ». Inez l’a appelé Hiéron.|Pangaea was seeded twice: the first time millions of years ago, the second by the company, three weeks ago.\n\nThe monolith points to one last stop. DAVID-8R translates the name as "the place one returns to". Inez has called it Hiéron.')
  }),
  ending: Object.freeze({ title: tx('La chambre de semence|The seed chamber'), after: 'builders-3-5-batisseur', art: 'seed',
    text: tx('La chambre est arrêtée. La carte, les ampoules et les fresques sont intactes. Que fait-on du site ?|The chamber is stopped. The map, the urns and the murals are intact. What becomes of the site?'),
    options: Object.freeze({
      barren: Object.freeze({ label: tx('TOUT DÉTRUIRE|DESTROY EVERYTHING'), title: tx('Que rien ne germe|Let Nothing Grow'), cinematic: 'cin-cb-05-a', text: tx('La montagne s’affaisse sur la chambre. La menace disparaît, et tout ce qu’elle aurait pu apprendre avec elle. Noor respire. Inez ne descend pas dîner.|The mountain settles onto the chamber. The threat is gone, and with it everything it could have taught. Noor breathes again. Inez does not come down to dinner.'), fx: fx({ loyalty: { 'crew-04-noor-okafor': 8, 'crew-09-inez-harlow': -6 } }) }),
      knowledge: Object.freeze({ label: tx('EMPORTER LA CARTE ET DES ÉCHANTILLONS SCELLÉS|TAKE THE MAP AND SEALED SAMPLES'), title: tx('Le prix du savoir|The Price of Knowledge'), cinematic: 'cin-cb-05-b', text: tx('La carte et six échantillons scellés sont à bord, pour l’Administration. Inez dort dans le laboratoire. Noor a fait souder la porte de l’extérieur.|The map and six sealed samples are aboard, for the Administration. Inez sleeps in the laboratory. Noor has had the door welded from outside.'), fx: fx({ research: 40, loyalty: { 'crew-09-inez-harlow': 8, 'crew-04-noor-okafor': -4 } }) }),
      client: Object.freeze({ label: tx('LAISSER LE SITE À LA COMPAGNIE|LEAVE THE SITE TO THE COMPANY'), title: tx('Livré au client|Delivered to the Client'), cinematic: 'cin-cb-05-c', text: tx('Trois transports de Weyland-Yutani se posent autour du dôme. Le virement arrive le soir même. Personne à bord n’en parle.|Three Weyland-Yutani transports land around the dome. The payment arrives that same evening. Nobody aboard mentions it.'), fx: fx({ credits: 900, morale: -8 }) })
    }) }),
  recordFx: Object.freeze({ 'builders-1-5-viret': Object.freeze({ viret: Object.freeze({ escort: fx({ morale: 2 }), leave: fx({ stress: 2 }) }) }),
    'builders-a-viret2': Object.freeze({ report: Object.freeze({ send: fx({ credits: 250 }), burn: fx({ morale: 2 }) }) }) }),
  locks: Object.freeze({ 'builders-a-viret2': Object.freeze({ after: 'builders-3-4-dormeur', when: state => state.records['builders-1-5-viret']?.viret === 'escort', text: tx('Viret n’appellera que ceux qui l’ont sorti de l’épave, et seulement après « Le Dormeur » (3.4).|Viret will only call those who got him out of the wreck, and only after "The Sleeper" (3.4).') }) }),
  cinematics: Object.freeze({ 'builders-1-1-camp': 'cin-cb-01', 'builders-1-4-pilote': 'cin-cb-02', 'special-pangaea-v131': 'cin-cb-03', 'builders-3-4-dormeur': 'cin-cb-04' }),
  recruit: Object.freeze({ after: 'builders-a-grue', text: tx('Grue parle d’une place à bord, « si vous en avez une avec un hublot du bon côté ».|Grue mentions a berth aboard, "if you have one with a porthole on the right side".') })
});
