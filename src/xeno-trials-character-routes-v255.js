import { routeReading as bout, createRouteAuthor, indexRouteSeries } from './xeno-trials-character-route-series.js';
import { XENO_TRIALS_CHARACTER_ROUTES_V254, XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V254,
  getXenoTrialsCharacterRouteViewV254, resolveXenoTrialsCharacterRouteChapterV254 } from './xeno-trials-character-routes-v254.js';

// The same hearing is reconstructed from eight independent sources. All clues
// are written in the observation log, including sounds described by witnesses.
export const XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V255 = XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V254;
const recording = createRouteAuthor({
  revision: 255, branch: XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V255, program: ['RÉSONANCE / −36', 'RESONANCE / −36'],
  acts: [
    ['I · Prise de son', 'I · Recording', 'easy', 120],
    ['II · Filtrage', 'II · Filtering', 'normal', 160],
    ['III · Double écoute', 'III · Cross-check', 'normal', 200],
    ['IV · Restitution', 'IV · Playback', 'hard', 300]
  ]
});

const roster = 'src/xeno-trials-data-v96.js', imports = 'src/enemy-user-imports-v106.js';
const duel = { timeLimitSeconds: 60 };
const short = { timeLimitSeconds: 30 };
const close = { ...duel, noSpecial: true };
const delay = { timeLimitSeconds: 75, specialLockSeconds: 20 };
const lastTen = { ...short, specialLockSeconds: 20 };
const hold = { ...short, goal: 'survive' };
const silent = { ...hold, noSpecial: true };
const signal = { ...hold, specialLockSeconds: 20 };
const fragile = { ...short, noSpecial: true, initialHp: 1 };

const chameleon = recording({
  id: 'chameleon', fighterId: 'user-chameleon', source: roster,
  sourceWork: 'Chameleon · modèle utilisateur V95', channel: ['Cabine vitrée', 'Glass Booth'],
  label: ['Chameleon · L’autre côté de la vitre', 'Chameleon · Through the Glass'],
  prologue: ['Au trente-sixième sous-sol de la station d’écoute Résonance, une opératrice aurait demandé la fermeture de son propre service. Sur le relevé ARBITER, sa voix vient des deux côtés de la vitre. Suivez le Chameleon dans la cabine simulée.',
    'On the thirty-sixth basement level of Resonance listening station, an operator supposedly asked to close her own department. On the ARBITER recording, her voice comes from both sides of the glass. Follow the Chameleon into the simulated booth.'],
  epilogue: ['La vitre a gardé la voix de l’opératrice qui demandait une pause. Le mot « fermeture » vient du haut-parleur des visiteurs. La direction avait réuni les deux prises sous un seul nom.',
    'The glass picked up the operator asking for a break. The word “closure” came from the visitors’ speaker. Management filed both takes under one name.']
}, [
  bout('runner', 'pursuit', 'xt179-arrival', duel,
    ['Le battant', 'Swing Door'],
    ['Le Runner suit le battement de la porte. Laissez-le venir à portée de queue avant de reprendre le seuil.',
      'The Runner follows the swing of the door. Let it enter tail range before reclaiming the threshold.'],
    ['La porte claque deux fois sur la même syllabe.', 'The door slams twice on the same syllable.']),
  bout('synth-guard', 'containment', 'xt179-colony-security', silent,
    ['La loge des visiteurs', 'Visitors’ Booth'],
    ['Sans spéciaux, battez le Guard ou tenez trente secondes par manche pour laisser MIRE isoler la voix du haut-parleur.',
      'With specials off, beat the Guard or last thirty seconds each round while MIRE isolates the voice on the speaker.'],
    ['Le haut-parleur prononce le dernier mot tout seul.', 'The speaker says the last word on its own.']),
  bout('arachnoid', 'rival-lab', 'xt179-sensors', delay,
    ['La main sur le verre', 'Hand on Glass'],
    ['L’Arachnoid couvre le capteur de contact. Pendant les vingt secondes sans spéciaux, reprenez le centre après chaque échange.',
      'The Arachnoid covers the contact sensor. Reclaim the centre after each exchange during the twenty seconds without specials.'],
    ['Côté opératrice, le verre cesse de vibrer avant ce mot.', 'On the operator’s side, the glass stops vibrating before that word.']),
  bout('user-chameleon-2', 'pursuit', 'xt190-executive-gallery', short,
    ['Le reflet', 'Reflection'],
    ['Chameleon II incarne la seconde prise. Sur trente secondes par manche, anticipez son bond et gardez l’avantage.',
      'Chameleon II represents the second take. Anticipate its pounce and hold the lead through each thirty-second round.'],
    ['La seconde prise porte le numéro de la loge de direction.', 'The second take carries the number of the executive booth.'])
]);

const carrier = recording({
  id: 'carrier-loaded', fighterId: 'user-carrier', source: roster,
  sourceWork: 'Carrier chargé · modèle utilisateur V95', channel: ['Messagerie interne', 'Internal Mail'],
  label: ['Carrier chargé · Les cylindres bleus', 'Loaded Carrier · Blue Cylinders'],
  prologue: ['Tous les soirs, un tube pneumatique descend les originaux au niveau −36 de Résonance. Le soir du vote, ARBITER accuse réception avant le départ du premier cylindre. MIRE prête le Carrier pour retracer la livraison.',
    'Every evening a pneumatic tube sends the originals down to level −36 of Resonance. On the night of the vote, ARBITER confirmed delivery before the first cylinder left. MIRE lends you the Carrier to trace the shipment.'],
  epilogue: ['Le cylindre bleu arrive enfin au greffe. Il contient huit avis de maintien du service. Le reçu anticipé correspondait à une boîte vide que la direction faisait circuler chaque matin pour essayer la ligne.',
    'The blue cylinder finally reaches the clerk. It contains eight votes to keep the department open. The early receipt belonged to an empty tube management sent through every morning to test the line.']
}, [
  bout('panther', 'pursuit', 'xt179-logistics', close,
    ['Le casier bleu', 'Blue Locker'],
    ['Le Panther Alien surveille le départ des plis. Interceptez sa course sans spéciaux grâce à l’allonge du Carrier.',
      'The Panther Alien watches the outgoing mail. Use the Carrier’s reach to intercept its run without specials.'],
    ['Le casier bleu ne contient plus qu’une bague de feutre.', 'Only a felt ring remains in the blue locker.']),
  bout('defender', 'containment', 'xt193-abyssal-pumps', hold,
    ['L’appel d’air', 'Inrush'],
    ['Battez le Defender ou survivez trente secondes par manche. Gardez de la place derrière vous au passage du cylindre.',
      'Beat the Defender or survive thirty seconds each round. Leave room to retreat as the cylinder passes.'],
    ['La pompe n’a démarré qu’après l’impression du reçu.', 'The pump started only after the receipt printed.']),
  bout('synth-trooper', 'rival-lab', 'xt198-hadleys-hope-service-corridor', lastTen,
    ['Une minute dans les murs', 'A Minute in the Walls'],
    ['Le Trooper remonte la conduite. Les spéciaux ne reviennent que pour les dix dernières secondes de chaque manche de trente secondes.',
      'The Trooper follows the pipe upstream. Specials return only for the last ten seconds of each thirty-second round.'],
    ['Le cylindre fait deux arrêts dans le couloir de service.', 'The cylinder stops twice in the service corridor.']),
  bout('synth-automated-powerloader', 'rival-lab', 'xt190-specimen-transfer', duel,
    ['Livraison contre signature', 'Signature Required'],
    ['Le chargeur automatique saisit le mauvais cylindre. Évitez sa traversée au sol avant de le repousser avec la queue.',
      'The automated loader takes the wrong cylinder. Evade its ground dash before driving it back with your tail.'],
    ['Le vrai cylindre porte huit cachets encore intacts.', 'The real cylinder bears eight unbroken seals.'])
]);

const joe = recording({
  id: 'joe-hazmat', fighterId: 'import-joe-hazmat', source: imports,
  sourceWork: 'Working Joe · Hazmat, Altered V106', channel: ['Décontamination', 'Decontamination'],
  label: ['Working Joe Hazmat · Le souffle blanc', 'Hazmat Working Joe · White Noise'],
  prologue: ['Le procès-verbal ARBITER attribue les silences du vote à une fuite au niveau −36 de Résonance. Le Joe de décontamination a traversé la salle pendant l’alerte. Reprenez sa ronde avec le son de sa combinaison.',
    'The ARBITER minutes blame the gaps in the vote on a leak at level −36 of Resonance. A decontamination Joe crossed the room during the alarm. Retrace its patrol with the sound from its suit.'],
  epilogue: ['La combinaison a enregistré les voix pendant toute la séance. La prétendue fuite venait de la piste d’essai des filtres. Le Joe classe la bande au rayon des consommables avec sa date de fabrication.',
    'The suit recorded voices throughout the meeting. The supposed leak came from a filter test recording. The Joe files the tape with the consumables under its date of manufacture.']
}, [
  bout('burster', 'hive', 'xt192-sevastopol-san-cristobal', delay,
    ['Contrôle du masque', 'Mask Check'],
    ['Gardez le Burster devant vous durant les vingt secondes de verrou. La voix témoin sert à régler le micro du masque.',
      'Keep the Burster in front during the twenty-second lock. A test voice sets the level on the mask microphone.'],
    ['La voix témoin compte jusqu’à sept avant le sifflement.', 'The test voice counts to seven before the hiss.']),
  bout('import-joe-classic', 'containment', 'xt198-sevastopol-synthetic-line', close,
    ['La série témoin', 'Control Batch'],
    ['Le Joe classique refait la ronde en sens inverse. Sans spéciaux, attendez la fin de sa frappe pour réduire la distance.',
      'The classic Joe walks the patrol backwards. With specials off, wait for its strike to finish before closing the gap.'],
    ['Le second micro entend le même décompte.', 'The second microphone picks up the same count.']),
  bout('boiler', 'hive', 'xt179-life-support', signal,
    ['La purge', 'Air Flush'],
    ['Survivez trente secondes par manche ou battez le Boiler. Les spéciaux reviennent après vingt secondes. Restez mobile jusque-là.',
      'Survive thirty seconds per round or beat the Boiler. Specials return after twenty seconds. Keep moving until then.'],
    ['La vanne est restée fermée pendant toute la purge enregistrée.', 'The valve stayed shut throughout the recorded flush.']),
  bout('synth-containment', 'containment', 'xt179-quarantine', short,
    ['Le lot de filtres', 'Filter Batch'],
    ['Le synthétique de confinement protège l’armoire des essais. Trente secondes par manche pour provoquer une ouverture dans sa garde.',
      'The containment synthetic protects the test cabinet. You have thirty seconds each round to draw an opening in its guard.'],
    ['Le sifflement du vote figure sur une bande vieille de trois ans.', 'The hiss from the vote is on a three-year-old tape.'])
]);

const engineer = recording({
  id: 'engineer-woman', fighterId: 'import-engineer-woman', source: imports,
  sourceWork: 'Engineer · Femme, adaptation V106', channel: ['Salle de mesure', 'Survey Room'],
  label: ['Ingénieure · La taille de la salle', 'Engineer · Room Tone'],
  prologue: ['Une acousticienne de Résonance vient de trouver un plafond haut de vingt mètres dans la déposition d’un cadre. Au niveau −36, elle le touche du bout des doigts. Elle confie à l’Ingénieure la reconstitution de la salle dans MIRE.',
    'A Resonance acoustician has found a twenty-metre ceiling in an executive’s statement. On level −36 she can touch the ceiling with her fingertips. She asks the Engineer to reconstruct the room in MIRE.'],
  epilogue: ['La déposition a été faite dans le hall des visiteurs, deux étages au-dessus du poste de vote. L’acousticienne remet au greffe une ficelle coupée à la hauteur exacte du plafond du niveau −36.',
    'The statement was made in the visitors’ hall, two floors above the polling room. The acoustician gives the clerk a piece of string cut to the exact height of the ceiling on level −36.']
}, [
  bout('import-engineer-ceremonialsuit', 'containment', 'xt192-lv223-orrery', duel,
    ['La voûte', 'Vaulted Ceiling'],
    ['Le modèle cérémoniel prend le centre de la salle simulée. Laissez-le avancer avant de lancer votre charge.',
      'The ceremonial model takes the centre of the simulated chamber. Let it advance before committing to your charge.'],
    ['Le premier écho met autant de temps à revenir que sur la déposition.', 'The first echo takes as long to return as it does in the statement.']),
  bout('mire-v209-deacon', 'pursuit', 'xt192-lv223-ampule-chamber', fragile,
    ['Un seul choc', 'Single Impact'],
    ['Un point de vie chacun, sans spéciaux. Évitez la première frappe du Deacon. Même bloquée, elle peut finir la manche.',
      'One hit point each and no specials. Evade the Deacon’s first strike. Even a blocked hit can end the round.'],
    ['Une seule percussion suffit à mesurer la profondeur de la pièce.', 'One impact is enough to measure the depth of the room.']),
  bout('crusher-acm', 'containment', 'xt193-basalt-survey-vault', hold,
    ['Sous la roche', 'Under the Rock'],
    ['Battez le Crusher ou tenez trente secondes par manche pendant la mesure. Esquivez son passage au sol dans la galerie basse.',
      'Beat the Crusher or hold for thirty seconds per round during the survey. Evade its ground rush through the low gallery.'],
    ['Sous le plafond du poste de vote, l’écho revient aussitôt.', 'Under the polling room ceiling the echo returns at once.']),
  bout('import-engineer-wararmor', 'rival-lab', 'xt193-orbital-concourse', delay,
    ['Le plafond du hall', 'The Hall Ceiling'],
    ['Rapprochez-vous du modèle en armure durant les vingt secondes sans spéciaux. Sa première impulsion peut vous repousser hors de portée.',
      'Close on the armoured model during the twenty seconds without specials. Its first pulse could push you out of range.'],
    ['Au fond de la déposition résonne le carillon du hall.', 'The hall chime rings in the background of the statement.'])
]);

const goodBoy = recording({
  id: 'good-boy', fighterId: 'synth-good-boy', source: 'src/enemy-automaton-adaptations-v116.js',
  sourceWork: 'SunSpot « Good Boy » · registre MIRE V116', channel: ['Ronde de nuit', 'Night Patrol'],
  label: ['Good Boy · Le sifflet', 'Good Boy · The Whistle'],
  prologue: ['Un sifflet rappelle Good Boy à sa borne pendant le vote de Résonance. Sur la copie ARBITER, le même appel revient à chaque changement de voix. Accompagnez le SunSpot dans sa dernière ronde au niveau −36.',
    'A whistle calls Good Boy back to its dock during the Resonance vote. On the ARBITER copy the same call returns with each change of speaker. Join the SunSpot on its last patrol of level −36.'],
  epilogue: ['L’appel n’a retenti qu’une fois. Le mécanicien de nuit retrouve son sifflet sous la borne et récupère les sept copies du même rappel. MIRE marque ainsi chaque endroit où la bande du vote a été coupée.',
    'The call sounded only once. The night mechanic finds his whistle under the dock and recovers seven copies of the same call. MIRE can now mark each cut in the voting tape.']
}, [
  bout('prowler', 'pursuit', 'xt179-workshop', short,
    ['Le rappel', 'Recall'],
    ['Le Prowler surgit entre les établis. Interceptez son bond avec une impulsion et prenez la tête en trente secondes par manche.',
      'The Prowler springs between workbenches. Intercept its leap with a pulse and take the lead within thirty seconds each round.'],
    ['Le sifflet donne deux notes, la seconde un peu fêlée.', 'The whistle sounds two notes. The second cracks slightly.']),
  bout('synth-heavy', 'rival-lab', 'xt193-robotics-theater', silent,
    ['Borne de recharge', 'Charging Dock'],
    ['Les spéciaux sont coupés. Battez le Heavy ou tenez trente secondes par manche pendant la lecture des heures de retour.',
      'Specials are off. Defeat the Heavy or last thirty seconds per round while the return times load.'],
    ['La borne ne signale qu’un seul retour de ronde.', 'The dock logs only one return from patrol.']),
  bout('mecha', 'rival-lab', 'xt179-synthetic-bay', close,
    ['La note fêlée', 'Cracked Note'],
    ['Sans impulsion de part et d’autre, utilisez la vitesse du SunSpot pour atteindre le Xeno Mecha après son attaque.',
      'With pulses disabled on both sides, use the SunSpot’s speed to reach the Xeno Mecha after its attack.'],
    ['Toutes les copies de la seconde note portent la même fêlure.', 'Every copy of the second note cracks in exactly the same place.']),
  bout('synth-tecsek', 'rival-lab', 'xt179-archives', lastTen,
    ['Sept raccords', 'Seven Splices'],
    ['Trente secondes par manche contre le TecSek. Évitez le contact pendant les vingt premières, puis profitez du retour des spéciaux.',
      'Thirty seconds per round against the TecSek. Avoid contact for the first twenty, then take advantage of the returning specials.'],
    ['Sept coups de sifflet recouvrent sept changements de voix.', 'Seven whistles cover seven changes of speaker.'])
]);

const peacekeeper = recording({
  id: 'peacekeeper', fighterId: 'synth-peacekeeper', source: 'src/enemy-automaton-adaptations-v112.js',
  sourceWork: 'Peacekeeper · adaptation V112', channel: ['Police de séance', 'Hearing Security'],
  label: ['Peacekeeper · La chaise vide', 'Peacekeeper · The Empty Chair'],
  prologue: ['Au niveau −36 de Résonance, la présidente de séance aurait voté la fermeture à main levée. Un Peacekeeper a consigné le déplacement de chaque chaise. Examinez son service de garde dans la mémoire ARBITER.',
    'On level −36 of Resonance, the chair of the hearing reportedly raised her hand for closure. A Peacekeeper logged the movement of every seat. Review its watch in the ARBITER memory.'],
  epilogue: ['La présidente était encore dans l’ascenseur au moment du vote. Le Peacekeeper rend sa chaise à la salle et inscrit au registre la première objection de la séance, déposée depuis la cabine.',
    'The chair of the hearing was still in the lift when the vote took place. The Peacekeeper returns her seat to the room and enters the first objection in the minutes, filed from the lift.']
}, [
  bout('import-joe-tactical', 'rival-lab', 'xt179-briefing', close,
    ['Plan de table', 'Seating Plan'],
    ['Le Joe déplace la chaise de la présidente. Sans spéciaux, coupez son avancée à la limite de votre portée.',
      'The Joe moves the presiding officer’s seat. With specials off, stop its advance at the edge of your reach.'],
    ['Un pied de chaise grince à chaque ouverture de séance.', 'A chair leg squeaks whenever a hearing opens.']),
  bout('smasher', 'containment', 'xt179-colony-civic', delay,
    ['La travée centrale', 'Centre Aisle'],
    ['Tenez la travée face au Smasher. Pendant les vingt secondes de verrou, laissez-le dépasser le pupitre avant de riposter.',
      'Hold the aisle against the Smasher. During the twenty-second lock, let it pass the lectern before countering.'],
    ['Au vote de fermeture, la chaise reste silencieuse.', 'The seat is silent during the closure vote.']),
  bout('import-game-afe-synth-warden', 'rival-lab', 'xt179-cic', signal,
    ['Entre deux étages', 'Between Floors'],
    ['Battez le Warden ou survivez trente secondes par manche. Rapprochez-vous pendant les vingt secondes sans spéciaux.',
      'Beat the Warden or survive thirty seconds each round. Close the gap during the twenty seconds without specials.'],
    ['L’interphone de l’ascenseur reçoit une objection à l’heure du vote.', 'The lift intercom receives an objection at the time of the vote.']),
  bout('import-synth-eloise', 'rival-lab', 'xt190-adjudication-vault', duel,
    ['Objection reçue', 'Objection Received'],
    ['Eloise protège le registre de séance. Provoquez sa charge et attendez qu’elle reprenne ses appuis pour avancer.',
      'Eloise protects the minutes. Draw out her charge and step in as she regains her footing.'],
    ['La voix de l’ascenseur est celle de la présidente.', 'The voice in the lift belongs to the presiding officer.'])
]);

const stalker = recording({
  id: 'pathogen-stalker', fighterId: 'drive-v123-fte-pathogen-stalker-profile-v13', source: 'src/enemy-drive-imports-v123.js',
  sourceWork: 'Aliens: Fireteam Elite · Pathogen Stalker, Altered V123', channel: ['Galerie des câbles', 'Cable Gallery'],
  label: ['Pathogen Stalker · Les pas du dessous', 'Pathogen Stalker · Footsteps Below'],
  prologue: ['Le niveau −36 est le dernier étage habité de Résonance. Pourtant, sur le relevé ARBITER, quelqu’un marche sous la salle du vote. La technicienne de garde confie la piste au Pathogen Stalker dans le simulateur.',
    'Level −36 is the lowest inhabited floor at Resonance. Yet on the ARBITER recording someone walks beneath the polling room. The duty technician gives the trail to the Pathogen Stalker in the simulator.'],
  epilogue: ['Le marcheur était un chariot de maintenance. Sous le plancher, il transportait une copie du vote enregistrée la veille. La technicienne place le bordereau de livraison dans le dossier de la direction.',
    'The walker was a maintenance trolley. Beneath the floor it carried a copy of the vote recorded the day before. The technician puts the delivery slip in management’s file.']
}, [
  bout('drive-v123-fte-pathogen-runner-nodules-v13', 'pursuit', 'xt192-lv895-engineer-ruins', duel,
    ['Quatre temps', 'Four Beats'],
    ['Dans les ruines simulées, le Runner suit le premier bruit. Utilisez votre vitesse pour revenir après son bond.',
      'In the simulated ruins the Runner follows the first sound. Use your speed to move back in after its leap.'],
    ['Tous les quatre pas, le même claquement métallique revient.', 'The same metallic click returns every four steps.']),
  bout('mire-v209-blight', 'rival-lab', 'xt194-fiorina-tunnels', lastTen,
    ['Sous le plancher', 'Under the Floor'],
    ['Le Blight masque l’entrée de la galerie. Vingt secondes de verrou sur trente par manche. Prenez le centre avant le retour des spéciaux.',
      'The Blight obscures the entrance. Specials are locked for twenty of each round’s thirty seconds. Take the centre before they return.'],
    ['Le claquement suit le rail de la galerie technique.', 'The click follows the service rail.']),
  bout('drive-v123-fte-pathogen-brute-profile-v13', 'hive', 'xt198-nostromo-maintenance', silent,
    ['Une roue carrée', 'A Square Wheel'],
    ['Sans spéciaux, battez le Brute ou survivez trente secondes par manche. Laissez passer son attaque avant de changer de côté.',
      'With specials off, defeat the Brute or survive thirty seconds each round. Wait out its attack before changing sides.'],
    ['Une roue du chariot porte une entaille au bord de la jante.', 'One trolley wheel has a notch in its rim.']),
  bout('synth-enforcer', 'rival-lab', 'xt193-salvage-cradle', close,
    ['Livraison anticipée', 'Early Delivery'],
    ['L’Enforcer retient le chariot. Sans spéciaux, attirez-le hors du berceau et frappez pendant sa récupération.',
      'The Enforcer holds the trolley. With specials off, draw it out of the cradle and strike during recovery.'],
    ['Le bordereau donne la date de la veille et le résultat exact du vote.', 'The slip bears yesterday’s date and the exact result of the vote.'])
]);

const cultist = recording({
  id: 'darwin-cultist', fighterId: 'dd-darwin-era-cultist', source: 'src/enemy-source-adaptations-v118.js',
  sourceWork: 'Aliens: Dark Descent · Cultiste Darwin Era, adaptation V118', channel: ['Ligne extérieure', 'Outside Line'],
  label: ['Cultiste Darwin Era · Le dernier auditeur', 'Darwin Era Cultist · The Last Listener'],
  prologue: ['Un auditeur extérieur a entendu le vrai vote de Résonance au niveau −36. Pour l’écarter, les cadres ont classé sa déposition parmi les sermons saisis. Rejouez leur duel ARBITER sous le nom du Cultiste Darwin Era.',
    'An outside listener heard the real vote on level −36 of Resonance. To discredit him, the executives filed his testimony among confiscated sermons. Replay their ARBITER duel under the Darwin Era Cultist’s name.'],
  epilogue: ['L’auditeur remet la bande entière aux opérateurs. Huit voix demandent le maintien de la station. La décision de fermeture est suspendue. À la relève, la première émission du niveau −36 commence par la lecture des noms.',
    'The listener returns the whole tape to the operators. Eight voices ask for the station to stay open. The closure order is suspended. At shift change the first broadcast from level −36 begins with a reading of the names.']
}, [
  bout('import-game-dd-synthetic', 'containment', 'xt192-lethe-dead-hills', short,
    ['Une voix dans la rue', 'A Voice in the Street'],
    ['Le Synthetic surveille la borne publique. Sur trente secondes par manche, frappez brièvement et remettez-vous hors de portée.',
      'The Synthetic watches the public terminal. In each thirty-second round, strike briefly and move back out of reach.'],
    ['La borne publique a reçu un appel du niveau −36.', 'The public terminal received a call from level −36.']),
  bout('import-game-dd-guardian', 'rival-lab', 'xt192-lethe-pioneer-station', hold,
    ['Ligne ouverte', 'Open Line'],
    ['Gardez la ligne ouverte. Battez le Guardian ou tenez trente secondes par manche en ménageant votre endurance.',
      'Keep the line open. Beat the Guardian or last thirty seconds each round by conserving your stamina.'],
    ['L’appel est resté ouvert du premier au dernier témoignage.', 'The call stayed open from the first statement to the last.']),
  bout('import-joe-battle', 'containment', 'xt192-otago-flight-deck', fragile,
    ['Un seul exemplaire', 'Only Copy'],
    ['Le Joe garde l’unique copie. Un point de vie chacun, sans spéciaux. Attendez une ouverture avant le premier contact.',
      'The Joe guards the only copy. One hit point each and no specials. Wait for an opening before making contact.'],
    ['Sur la boîte, le titre du sermon recouvre huit signatures.', 'On the case the sermon title covers eight signatures.']),
  bout('import-game-dd-wy-commando', 'rival-lab', 'xt190-evidence-stack', delay,
    ['À l’antenne', 'On Air'],
    ['Le Commando barre l’accès aux archives. Profitez des vingt secondes sans spéciaux pour passer à courte portée et rendre la bande aux opérateurs.',
      'The Commando blocks the archive. Use the twenty seconds without specials to get close and return the tape to the operators.'],
    ['L’enregistrement public restitue les huit voix sans coupure.', 'The public recording restores all eight voices without a cut.'])
]);

export const XENO_TRIALS_NEW_CHARACTER_ROUTES_V255 = Object.freeze([
  chameleon, carrier, joe, engineer, goodBoy, peacekeeper, stalker, cultist
]);
export const XENO_TRIALS_CHARACTER_ROUTES_V255 = Object.freeze([
  ...XENO_TRIALS_CHARACTER_ROUTES_V254, ...XENO_TRIALS_NEW_CHARACTER_ROUTES_V255
]);

export const XENO_TRIALS_CHARACTER_ROUTE_SERIES_V255 = indexRouteSeries({
  branch: XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V255, key: 'characterRoutesClearedV255',
  additions: XENO_TRIALS_NEW_CHARACTER_ROUTES_V255, previousView: getXenoTrialsCharacterRouteViewV254,
  previousChapter: resolveXenoTrialsCharacterRouteChapterV254
});
export const {
  clears: normalizeXenoTrialsCharacterRouteClearsV255,
  view: getXenoTrialsCharacterRouteViewV255,
  chapter: resolveXenoTrialsCharacterRouteChapterV255
} = XENO_TRIALS_CHARACTER_ROUTE_SERIES_V255;
