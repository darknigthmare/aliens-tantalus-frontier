import { routeReading as bout } from './xeno-trials-character-route-series.js';

const source = 'src/xeno-trials-data-v96.js';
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
const watch = { ...duel, goal: 'survive', specialLockSeconds: 20 };
const fragile = { ...quick, initialHp: 1 };
const sudden = { ...close, initialHp: 1 };

// Calls one through eight identify the passengers. The other eleven files
// trace the missing return signal from the switchboard to the public record.
export function relayA(record) {
  return [
    record({
      id: 'albino-runner', fighterId: 'albino-runner', source, sourceWork: 'Runner — variante albino',
      label: ['Runner albinos · Le réveil du standard', 'Albino Runner · Waking the Switchboard'],
      channel: ['Le standard · A01', 'Switchboard · A01'],
      prologue: ['Après Manifeste, huit passagers sont déclarés absents. Le Runner albinos suit la sonnerie qui réveille les deux sœurs.', 'After Manifest eight passengers are marked absent. The Albino Runner follows the bell that wakes the sisters.'],
      epilogue: ['La première passagère a laissé son réveil sonner pendant son appel. La cabine répondait bien.', 'The first passenger let her alarm ring throughout her call. The cabin did answer.']
    }, [
      bout('runner', 'pursuit', 'xt179-ship-habitation', close,
        ['La sonnerie de cabine', 'Cabin Bell'],
        ['Sans spéciaux, interceptez le Runner dans la coursive.', 'Intercept the Runner in the corridor without specials.'],
        ['Un réveil sonne derrière la porte.', 'An alarm rings behind the door.']),
      bout('user-antilope', 'pursuit', 'xt179-quarters', sprint,
        ['Le combiné chaud', 'Warm Handset'],
        ['Devancez l’Antilope en trente secondes.', 'Outpace the Antelope within thirty seconds.'],
        ['Le combiné porte une empreinte fraîche.', 'A fresh print marks the handset.']),
      bout('import-joe-classic', 'containment', 'xt179-mess', hold,
        ['Les bols', 'Breakfast Bowls'],
        ['Battez le Joe ou tenez trente secondes près du mess.', 'Beat the Joe or hold the mess for thirty seconds.'],
        ['Le service reconnaît la sonnerie.', 'The staff recognise the bell.']),
      bout('user-chameleon', 'rival-lab', 'xt179-archives', duel,
        ['La bande du matin', 'Morning Tape'],
        ['Bondissez quand le Chameleon recule.', 'Leap as the Chameleon retreats.'],
        ['Le réveil couvre le premier « présent ».', 'The alarm masks the first “here”.'])
    ]),
    record({
      id: 'albino-crusher', fighterId: 'albino-crusher', source, sourceWork: 'Crusher — variante albino',
      label: ['Crusher albinos · Le sas trop lourd', 'Albino Crusher · Heavy Hatch'],
      channel: ['Le standard · A02', 'Switchboard · A02'],
      prologue: ['Un bagagiste dit avoir répondu depuis le sas. Son Crusher reprend le trajet du chariot.', 'A porter says he answered from the lock. His Crusher retraces the trolley route.'],
      epilogue: ['Le chariot a calé la porte. Sur la bande, le bagagiste répète deux fois son numéro.', 'The trolley held the door open. On tape the porter repeats his number twice.']
    }, [
      bout('synth-guard', 'containment', 'xt179-ship-extraction', duel,
        ['Le seuil', 'Threshold'],
        ['Repoussez le garde avec votre charge.', 'Ram the guard away from the threshold.'],
        ['Une roue bloque le battant.', 'A wheel jams the door.']),
      bout('synth-automated-powerloader', 'rival-lab', 'xt179-logistics', lock,
        ['La pesée', 'Weighing In'],
        ['Gardez le centre vingt secondes sans charge.', 'Hold centre for twenty seconds without a ram.'],
        ['La balance reconnaît le chariot.', 'The scales identify the trolley.']),
      bout('user-brute', 'containment', 'tantalus-cargo', silent,
        ['Le pli du métal', 'Bent Metal'],
        ['Sans spéciaux, battez le Brute ou tenez trente secondes.', 'Beat the Brute without specials or last thirty seconds.'],
        ['La porte garde la marque du frein.', 'The door bears the brake mark.']),
      bout('import-joe-battle', 'containment', 'xt179-ship-docking', long,
        ['Le numéro répété', 'Repeated Number'],
        ['Épuisez lentement la garde du Joe de combat.', 'Wear down the Battle Joe’s guard patiently.'],
        ['Deux appels viennent du sas.', 'Two calls came from the lock.'])
    ]),
    record({
      id: 'albino-ravager', fighterId: 'albino-ravager', source, sourceWork: 'Ravager — variante albino',
      label: ['Ravager albinos · La pierre qui chante', 'Albino Ravager · Singing Stone'],
      channel: ['Le standard · A03', 'Switchboard · A03'],
      prologue: ['Une géologue a frappé une pierre pour signaler sa présence. Le Ravager cherche son timbre sur le plateau.', 'A geologist struck a stone to signal her presence. The Ravager searches the plateau for its tone.'],
      epilogue: ['La pierre rend deux notes. Le standard les avait classées parmi les bruits de ligne.', 'The stone sounds two notes. The switchboard filed them as line noise.']
    }, [
      bout('gorilla', 'hive', 'xt179-planet-ruins', sprint,
        ['Le bloc fendu', 'Split Block'],
        ['Tranchez au recul du Gorilla en trente secondes.', 'Slash as the Gorilla retreats within thirty seconds.'],
        ['Un bloc résonne à vide.', 'One block rings hollow.']),
      bout('rhino', 'containment', 'xt193-basalt-survey-vault', close,
        ['La poussière claire', 'Pale Dust'],
        ['Parez le Rhino sans spéciaux.', 'Parry the Rhino without specials.'],
        ['La roche laisse une poudre blanche.', 'The rock leaves white powder.']),
      bout('synth-good-boy', 'rival-lab', 'xt192-lv178-trimonite-mine', late,
        ['Le fond de mine', 'Pit Floor'],
        ['Battez Good Boy ou tenez trente secondes, spéciaux après vingt.', 'Beat Good Boy or last thirty seconds, specials after twenty.'],
        ['La mine renvoie deux notes.', 'The mine returns two notes.']),
      bout('import-engineer-respirator', 'containment', 'xt192-lv1201-ancient-ruins', lock,
        ['La note grave', 'Low Note'],
        ['Approchez le respirateur avant le retour de la taille à vingt secondes.', 'Close on the respirator before slash returns at twenty seconds.'],
        ['La géologue reconnaît sa pierre.', 'The geologist recognises her stone.'])
    ]),
    record({
      id: 'albino-burster', fighterId: 'albino-burster', source, sourceWork: 'Burster — variante albino',
      label: ['Burster albinos · Le billet mouillé', 'Albino Burster · Wet Ticket'],
      channel: ['Le standard · A04', 'Switchboard · A04'],
      prologue: ['Le quatrième voyageur appelle sous la pluie. Le Burster défend son billet taché au contrôle.', 'The fourth traveller calls in the rain. The Burster defends his stained ticket at inspection.'],
      epilogue: ['L’encre humide a marqué le combiné. Le numéro du billet reste lisible à l’envers.', 'Wet ink marked the handset. The ticket number reads backwards.']
    }, [
      bout('prowler', 'pursuit', 'xt179-planet-evac', duel,
        ['La file sous pluie', 'Rain Queue'],
        ['Maintenez le Prowler à distance avec l’acide.', 'Keep the Prowler away with acid.'],
        ['La pluie traverse le toit.', 'Rain leaks through the roof.']),
      bout('panther', 'pursuit', 'xt192-euryale-rainforest', quick,
        ['Le papier mince', 'Thin Paper'],
        ['Sans acide, bloquez la Panther en trente secondes.', 'Stop the Panther without acid in thirty seconds.'],
        ['Le papier colle au gant.', 'Paper sticks to the glove.']),
      bout('import-blue-drone', 'pursuit', 'xt179-vehicle-bay', hold,
        ['La flaque', 'Puddle'],
        ['Évitez le Drone trente secondes ou battez-le.', 'Dodge the Drone for thirty seconds or beat it.'],
        ['Le gant atteint la borne.', 'The glove touches the booth.']),
      bout('albino-joe', 'containment', 'xt179-arrival', close,
        ['Le chiffre retourné', 'Reversed Digit'],
        ['Sans spéciaux, punissez la charge du Joe albinos.', 'Punish the Albino Joe’s ram without specials.'],
        ['La borne porte le numéro quatre.', 'The booth bears number four.'])
    ]),
    record({
      id: 'albino-six', fighterId: 'albino-six', source, sourceWork: 'Lignée Six — variante albino',
      label: ['Six albinos · La cinquième voix', 'Albino Six · Fifth Voice'],
      channel: ['Le standard · A05', 'Switchboard · A05'],
      prologue: ['Une chanteuse affirme avoir improvisé son appel. Six suit la mélodie de falaise en falaise.', 'A singer says she improvised her call. Six follows the melody across the cliffs.'],
      epilogue: ['Les échos prolongent la dernière syllabe. La voix seule donne le nom de la cinquième passagère.', 'Echoes stretch the last syllable. The isolated voice names the fifth passenger.']
    }, [
      bout('mantis', 'pursuit', 'xt179-planet-approach', duel,
        ['La montée', 'Ascent'],
        ['Fauchez la Mantis à la réception.', 'Sweep the Mantis as it lands.'],
        ['Une voix monte de la vallée.', 'A voice rises from the valley.']),
      bout('user-black-bone-raptor', 'pursuit', 'xt179-planet-ridge', rush,
        ['Le refrain', 'Chorus'],
        ['Attendez les dix dernières secondes pour sortir la queue.', 'Use the tail in the final ten seconds.'],
        ['Un refrain traverse la crête.', 'A chorus crosses the ridge.']),
      bout('user-skeletal-quadruped', 'pursuit', 'xt179-planet-caves', silent,
        ['La chambre sourde', 'Quiet Chamber'],
        ['Battez le quadrupède sans spéciaux ou tenez trente secondes.', 'Beat the quadruped without specials or last thirty seconds.'],
        ['La grotte absorbe les échos.', 'The cave absorbs the echoes.']),
      bout('mire-v209-six', 'pursuit', 'xt192-charon-rogue-lab', close,
        ['Le nom chanté', 'Sung Name'],
        ['Sans queue spéciale, lisez les gestes de Six.', 'Read Six’s gestures without your tail special.'],
        ['Le dernier mot est un nom.', 'The last word is a name.'])
    ]),
    record({
      id: 'albino-ripper', fighterId: 'albino-ripper', source, sourceWork: 'ATARAX Ripper — albino',
      label: ['Ripper albinos · La conduite creuse', 'Albino Ripper · Hollow Pipe'],
      channel: ['Le standard · A06', 'Switchboard · A06'],
      prologue: ['Le plombier du sixième siège a appelé dans une conduite. Le Ripper remonte le tuyau.', 'The plumber in seat six called down a pipe. The Ripper follows it upstream.'],
      epilogue: ['La voix traverse le joint ouvert et rejoint le micro de service. On entend le plombier rire.', 'The voice crosses an open joint into the service microphone. The plumber laughs.']
    }, [
      bout('stalker-arcade', 'pursuit', 'xt179-colony-utility', close,
        ['Le coude', 'Elbow Joint'],
        ['Sans spéciaux, coincez le Stalker au tournant.', 'Corner the Stalker at the bend without specials.'],
        ['Le cuivre vibre sous le gant.', 'Copper vibrates beneath the glove.']),
      bout('acid-joe', 'containment', 'xt193-abyssal-pumps', sprint,
        ['Le joint', 'Pipe Seal'],
        ['Passez la garde du Joe acide en trente secondes.', 'Pass the Acid Joe’s guard in thirty seconds.'],
        ['Le joint laisse passer le son.', 'The seal lets sound through.']),
      bout('synth-tecsek', 'rival-lab', 'xt198-nostromo-maintenance', watch,
        ['Le couloir sec', 'Dry Passage'],
        ['Battez TecSek ou tenez une minute, taille après vingt secondes.', 'Beat TecSek or last a minute, slash after twenty seconds.'],
        ['Le couloir amplifie un rire.', 'The passage amplifies laughter.']),
      bout('synth-detonator', 'pursuit', 'xt198-hadleys-hope-service-corridor', duel,
        ['Le rire', 'Laughter'],
        ['Reculez dès le début du spécial adverse pour éviter un double K.-O.', 'Back away as the opponent starts a special to avoid a double K.O.'],
        ['Le plombier plaisante avec le standard.', 'The plumber jokes with the switchboard.'])
    ]),
    record({
      id: 'armored-runner', fighterId: 'armored-runner', source, sourceWork: 'Runner blindé',
      label: ['Runner blindé · Les roues du sept', 'Armoured Runner · Wheels of Seven'],
      channel: ['Le standard · A07', 'Switchboard · A07'],
      prologue: ['Une mécanicienne du quai appelle en roulant. Son Runner blindé suit les secousses du véhicule.', 'A dock mechanic calls on the move. Her Armoured Runner tracks the jolts of the vehicle.'],
      epilogue: ['Sept pavés disjoints séparent la rampe du téléphone. Chaque choc figure sur la bande.', 'Seven loose paving stones separate the ramp from the phone. Every bump is on tape.']
    }, [
      bout('cryo-runner', 'pursuit', 'xt179-colony-landing', duel,
        ['Le départ en roue libre', 'Coasting Start'],
        ['Dépassez le Runner givré après son saut.', 'Pass the frosted Runner after its jump.'],
        ['Le frein se desserre.', 'The brake releases.']),
      bout('user-rhino', 'containment', 'xt179-colony-approach', quick,
        ['Les pavés mobiles', 'Loose Paving'],
        ['Sans bond, esquivez le Rhino en trente secondes.', 'Evade the Rhino within thirty seconds without leaping.'],
        ['Sept pavés basculent.', 'Seven stones tip.']),
      bout('armored-joe', 'containment', 'xt192-lethe-berkleys-docks', late,
        ['La rampe basse', 'Low Ramp'],
        ['Battez le Joe blindé ou survivez trente secondes, bond après vingt.', 'Beat the Armoured Joe or last thirty seconds, leap after twenty.'],
        ['La rampe mène au téléphone.', 'The ramp leads to the phone.']),
      bout('synth-peacekeeper', 'rival-lab', 'xt192-lethe-pioneer-station', lock,
        ['Le septième choc', 'Seventh Bump'],
        ['Approchez le Peacekeeper pendant les vingt secondes sans bond.', 'Approach the Peacekeeper during twenty seconds without a leap.'],
        ['La mécanicienne répond au dernier choc.', 'The mechanic answers on the last bump.'])
    ]),
    record({
      id: 'armored-ravager', fighterId: 'armored-ravager', source, sourceWork: 'Ravager blindé',
      label: ['Ravager blindé · Le marteau du greffe', 'Armoured Ravager · Clerk’s Gavel'],
      channel: ['Le standard · A08', 'Switchboard · A08'],
      prologue: ['Le huitième siège appartient au greffier. Son Ravager réclame le droit de rejouer la séance publique.', 'The clerk holds seat eight. His Ravager claims the right to replay the hearing.'],
      epilogue: ['Le greffier répond entre deux coups de marteau. Sa propre feuille le classe absent.', 'The clerk answers between gavel strikes. His own sheet marks him absent.']
    }, [
      bout('import-game-dd-guardian', 'rival-lab', 'xt179-colony-civic', duel,
        ['La place civique', 'Civic Square'],
        ['Écartez le Guardian avec une taille courte.', 'Move the Guardian aside with a short slash.'],
        ['Le greffe ouvre la séance.', 'The clerk opens proceedings.']),
      bout('import-game-dd-wy-commando', 'rival-lab', 'xt192-lethe-dead-hills', close,
        ['Le premier coup', 'First Knock'],
        ['Contenez le commando sans spéciaux.', 'Contain the commando without specials.'],
        ['Le marteau fait taire le public.', 'The gavel stills the crowd.']),
      bout('import-game-dd-synthetic', 'containment', 'xt192-otago-flight-deck', hold,
        ['Le silence public', 'Public Silence'],
        ['Battez le synthétique ou défendez le pont trente secondes.', 'Beat the synthetic or guard the deck for thirty seconds.'],
        ['Une voix dit « huit ».', 'A voice says “eight”.']),
      bout('import-synth-eloise', 'rival-lab', 'xt190-adjudication-vault', long,
        ['Le second coup', 'Second Knock'],
        ['Gardez votre endurance pour la riposte contre Éloïse.', 'Save stamina for the counter against Eloise.'],
        ['Le greffier signe sa propre absence.', 'The clerk signs his own absence.'])
    ]),
    record({
      id: 'armored-red', fighterId: 'armored-red', source, sourceWork: 'Xénomorphe rouge — variante blindée',
      label: ['Rouge blindé · La fiche rouge', 'Armoured Red · Red Plug'],
      channel: ['Le standard · A09', 'Switchboard · A09'],
      prologue: ['Huit appels sont arrivés. Le Rouge blindé cherche la fiche qui devait les transmettre au greffe.', 'Eight calls came in. Armoured Red searches for the plug that should have routed them to the clerk.'],
      epilogue: ['Le standardiste a branché les huit postes sur une prise peinte en rouge. Cette prise retourne à sa chaise.', 'The operator connected eight phones to a red socket. It leads back to his chair.']
    }, [
      bout('synth-trooper', 'rival-lab', 'xt179-armory', close,
        ['Le casier rouge', 'Red Locker'],
        ['Sans spéciaux, coupez la retraite du soldat.', 'Cut off the trooper’s retreat without specials.'],
        ['Le casier contient une fiche rouge.', 'A red plug lies in the locker.']),
      bout('user-warrior-red', 'hive', 'xt179-workshop', fragile,
        ['La pointe', 'Plug Tip'],
        ['Un PV sans spéciaux. Touchez le Warrior à son recul.', 'One HP without specials. Tag the Warrior as it retreats.'],
        ['La pointe porte huit marques.', 'The tip bears eight marks.']),
      bout('import-joe-tactical', 'rival-lab', 'xt192-sevastopol-lorenz-systech', silent,
        ['La rallonge', 'Extension Lead'],
        ['Sans queue spéciale, battez le Joe tactique ou tenez trente secondes.', 'Beat the Tactical Joe without a tail special or last thirty seconds.'],
        ['Le câble revient au bureau.', 'The cable loops back to the desk.']),
      bout('synth-enforcer', 'rival-lab', 'xt179-colony-security', duel,
        ['Le retour local', 'Local Return'],
        ['Balayez l’Enforcer au seuil du poste.', 'Sweep the Enforcer at the office door.'],
        ['Le standardiste entend sa propre voix.', 'The operator hears himself.'])
    ]),
    record({
      id: 'armored-k-series', fighterId: 'armored-k-series', source, sourceWork: 'K-Series jaune — variante blindée',
      label: ['K-Series blindé · Les voyants jaunes', 'Armoured K-Series · Amber Lamps'],
      channel: ['Le standard · A10', 'Switchboard · A10'],
      prologue: ['Une infirmière a vu les voyants du standard virer au jaune. Le K-Series reproduit cette séquence au dispensaire.', 'A nurse saw the switchboard lamps turn amber. K-Series recreates the sequence at the clinic.'],
      epilogue: ['Les huit lampes jaunes signifiaient « en attente ». Le greffe les avait prises pour des absences.', 'Eight amber lamps meant “on hold”. The clerk read them as absences.']
    }, [
      bout('drive-v123-game-working-joe-hazard', 'containment', 'xt179-medical', sprint,
        ['Le chevet', 'Bedside'],
        ['Repoussez le Joe de protection en trente secondes.', 'Drive the Hazard Joe back within thirty seconds.'],
        ['Le lit possède un bouton jaune.', 'The bed has an amber button.']),
      bout('import-synth-jerri-1', 'rival-lab', 'xt193-triage-pavilion', duel,
        ['Le bouton témoin', 'Test Button'],
        ['Profitez de votre allonge face à Jerri.', 'Use your reach against Jerri.'],
        ['Le bouton allume la première lampe.', 'The button lights the first lamp.']),
      bout('import-synth-jerri-2', 'rival-lab', 'xt192-sevastopol-san-cristobal', late,
        ['La salle de garde', 'Duty Room'],
        ['Battez Jerri II ou tenez trente secondes, queue après vingt.', 'Beat Jerri II or last thirty seconds, tail after twenty.'],
        ['Huit lampes restent allumées.', 'Eight lamps stay lit.']),
      bout('synth-containment', 'containment', 'xt196-nostromo-infirmary', lock,
        ['La légende', 'Lamp Key'],
        ['Parez le gardien du sas vingt secondes avant le retour des spéciaux.', 'Parry the lock keeper for twenty seconds until specials return.'],
        ['La légende indique « en attente ».', 'The key reads “on hold”.'])
    ]),
    record({
      id: 'armored-ripper', fighterId: 'armored-ripper', source, sourceWork: 'ATARAX Ripper — variante blindée',
      label: ['Ripper blindé · L’encre du laboratoire', 'Armoured Ripper · Lab Ink'],
      channel: ['Le standard · A11', 'Switchboard · A11'],
      prologue: ['Les sœurs veulent dater la mention « absent ». Le Ripper suit le flacon utilisé par le greffe.', 'The sisters want to date the word “absent”. The Ripper traces the clerk’s ink bottle.'],
      epilogue: ['L’encre était sèche avant le premier appel. La liste attendait déjà les signatures du matin.', 'The ink dried before the first call. The list already awaited the morning signatures.']
    }, [
      bout('afe2-spider', 'rival-lab', 'xt179-laboratory', quick,
        ['Le flacon', 'Ink Bottle'],
        ['Interceptez Spider sans spéciaux en trente secondes.', 'Intercept Spider without specials in thirty seconds.'],
        ['Le flacon vient du laboratoire.', 'The bottle came from the lab.']),
      bout('mechanoid', 'rival-lab', 'xt193-robotics-theater', duel,
        ['Le buvard', 'Blotter'],
        ['Tranchez de près quand le Mechanoid hésite.', 'Slash up close when the Mechanoid hesitates.'],
        ['Le buvard reste propre.', 'The blotter stays clean.']),
      bout('mecha-2', 'rival-lab', 'xt192-neverland-laboratory', hold,
        ['Le séchoir', 'Drying Rack'],
        ['Survivez trente secondes au Mecha II ou abattez-le.', 'Survive Mecha II for thirty seconds or defeat it.'],
        ['La feuille a séché de nuit.', 'The sheet dried overnight.']),
      bout('user-flesh-experiment', 'rival-lab', 'xt196-renaissance-laboratory', close,
        ['Le mot imprimé', 'Printed Word'],
        ['Sans taille spéciale, punissez l’expérience après sa frappe.', 'Counter the experiment after its swing without a special slash.'],
        ['Le mot précédait les appels.', 'The word came before the calls.'])
    ]),
    record({
      id: 'armored-ripper-queen', fighterId: 'armored-ripper-queen', source, sourceWork: 'Reine Ripper — variante blindée',
      label: ['Reine Ripper blindée · Le compteur muet', 'Armoured Ripper Queen · Silent Counter'],
      channel: ['Le standard · A12', 'Switchboard · A12'],
      prologue: ['La Reine Ripper représente les huit passagers devant les capteurs. Un compteur n’a bougé pour personne.', 'The Ripper Queen represents all eight passengers at the sensors. One counter never moved.'],
      epilogue: ['Le compteur enregistre uniquement les sorties du standard. Les appels reçus restent dans sa mémoire secondaire.', 'The counter logs only outgoing connections. Incoming calls remain in secondary memory.']
    }, [
      bout('cryo-ripper', 'pursuit', 'xt179-sensors', duel,
        ['Le zéro fixe', 'Fixed Zero'],
        ['Gardez le Ripper cryo au bout de la queue.', 'Keep the Cryo Ripper at tail range.'],
        ['Le compteur affiche zéro.', 'The counter reads zero.']),
      bout('import-blue-queen', 'hive', 'xt179-bioforge', close,
        ['Les huit arches', 'Eight Arches'],
        ['Sans spéciaux, avancez entre les coups de la Reine bleue.', 'Advance between the Blue Queen’s strikes without specials.'],
        ['Huit arches signalent une entrée.', 'Eight arches signal arrivals.']),
      bout('import-xeno-titan-queen-nolegs', 'hive', 'xt194-auriga-nursery', watch,
        ['La chambre mère', 'Mother Chamber'],
        ['Battez la Reine Titan ou tenez une minute, queue après vingt secondes.', 'Beat the Titan Queen or last a minute, tail after twenty seconds.'],
        ['Une mémoire annexe répond.', 'An auxiliary memory responds.']),
      bout('drive-v123-creature-aliens-queen-mobile', 'hive', 'xt194-lv426-egg-hold', long,
        ['La sortie seule', 'Outgoing Only'],
        ['Gardez vos distances avec la Reine mobile sur cette longue manche.', 'Keep away from the mobile Queen through this long round.'],
        ['Les huit entrées sont intactes.', 'All eight arrivals are intact.'])
    ]),
    record({
      id: 'acid-runner', fighterId: 'acid-runner', source, sourceWork: 'Runner — variante acide',
      label: ['Runner acide · Le relais chaud', 'Acid Runner · Hot Relay'],
      channel: ['Le standard · A13', 'Switchboard · A13'],
      prologue: ['Un relais surchauffé aurait coupé la ligne. Le Runner acide compare sa course à celle du signal.', 'An overheated relay supposedly cut the line. The Acid Runner races the signal.'],
      epilogue: ['Le relais chauffe après la fermeture du poste. La panne invoquée était trop tardive.', 'The relay heats up after the desk closes. The reported fault came too late.']
    }, [
      bout('boiler', 'hive', 'xt179-reactor', sprint,
        ['La première étincelle', 'First Spark'],
        ['Bondissez hors de portée du Boiler en trente secondes.', 'Leap beyond the Boiler within thirty seconds.'],
        ['Le relais démarre à froid.', 'The relay starts cold.']),
      bout('afe2-igniter', 'rival-lab', 'reactor-ring', rush,
        ['La montée thermique', 'Heat Rise'],
        ['Évitez l’Igniter avant les dix dernières secondes avec bond.', 'Evade the Igniter until the last ten seconds with leap available.'],
        ['La température monte lentement.', 'Temperature climbs slowly.']),
      bout('cryo-boiler', 'rival-lab', 'xt192-sevastopol-reactor-nest', silent,
        ['La vanne froide', 'Cold Valve'],
        ['Battez le Boiler cryo sans bond ou tenez trente secondes.', 'Beat the Cryo Boiler without leaping or hold thirty seconds.'],
        ['La vanne tient jusqu’à la relève.', 'The valve lasts until shift change.']),
      bout('acid-combat-synth', 'rival-lab', 'xt179-ship-engineering', duel,
        ['La panne tardive', 'Late Failure'],
        ['Bondissez entre les impulsions du synthétique acide.', 'Leap between the Acid Synth’s pulses.'],
        ['La panne suit le dernier appel.', 'Failure follows the final call.'])
    ]),
    record({
      id: 'acid-ravager', fighterId: 'acid-ravager', source, sourceWork: 'Ravager — variante acide',
      label: ['Ravager acide · Le filtre neuf', 'Acid Ravager · New Filter'],
      channel: ['Le standard · A14', 'Switchboard · A14'],
      prologue: ['Le poste attribue le silence aux ventilateurs. Le Ravager inspecte les filtres changés à la relève.', 'The desk blames the fans for the silence. The Ravager checks the filters replaced at shift change.'],
      epilogue: ['Le filtre neuf assourdit les machines. On entend clairement une voix ordonner de laisser sonner.', 'The new filter muffles the machinery. A voice clearly orders the operator to let it ring.']
    }, [
      bout('import-joe-hazmat', 'containment', 'xt179-life-support', lock,
        ['La grille', 'Vent Grille'],
        ['Tenez le Joe Hazmat vingt secondes sans taille spéciale.', 'Hold the Hazmat Joe for twenty seconds without special slashes.'],
        ['Le filtre porte la date du jour.', 'The filter bears today’s date.']),
      bout('acid-foundry-crusher', 'containment', 'xt192-fury161-leadworks', duel,
        ['La poussière noire', 'Black Dust'],
        ['Tranchez après la charge du Crusher de fonderie.', 'Slash after the Foundry Crusher charges.'],
        ['La poussière reste en amont.', 'Dust stays upstream.']),
      bout('synth-incinerator', 'rival-lab', 'xt192-marion-engineering', hold,
        ['Le souffle coupé', 'Still Air'],
        ['Battez l’Incinerator ou tenez trente secondes dans le souffle.', 'Beat the Incinerator or withstand the draft for thirty seconds.'],
        ['Le bruit des pales disparaît.', 'The fan noise fades.']),
      bout('afe2-bombardier', 'rival-lab', 'xt192-katanga-refinery', close,
        ['La consigne', 'Standing Order'],
        ['Sans spéciaux, approchez le Bombardier par petites avancées.', 'Close on the Bombardier in small steps without specials.'],
        ['« Laissez sonner. »', '“Let it ring.”'])
    ]),
    record({
      id: 'acid-boiler', fighterId: 'acid-boiler', source, sourceWork: 'Boiler — variante acide',
      label: ['Boiler acide · La voix du commandement', 'Acid Boiler · Command Voice'],
      channel: ['Le standard · A15', 'Switchboard · A15'],
      prologue: ['Qui a donné la consigne ? Le Boiler reprend dans MIRE le trajet du son entre les pupitres.', 'Who gave the order? The Boiler traces the sound between consoles in MIRE.'],
      epilogue: ['Le fauteuil du chef de quart possède un micro privé. La consigne provient de ce micro.', 'The shift chief’s seat has a private microphone. The order came from it.']
    }, [
      bout('synth-sniper', 'rival-lab', 'xt179-cic', duel,
        ['La console haute', 'Upper Console'],
        ['Gardez le tireur à portée de votre acide.', 'Keep the sniper within acid range.'],
        ['Une console domine le standard.', 'A console overlooks the desk.']),
      bout('import-game-afe-synth-warden', 'rival-lab', 'xt196-hadleys-hope-operations', quick,
        ['Le siège pivotant', 'Swivel Chair'],
        ['Débordez le Warden sans acide en trente secondes.', 'Flank the Warden without acid in thirty seconds.'],
        ['Un siège grince avant la consigne.', 'A chair creaks before the order.']),
      bout('import-game-afe2-harbinger', 'hive', 'xt192-maginot-bridge', late,
        ['La prise privée', 'Private Socket'],
        ['Battez le Harbinger ou tenez trente secondes, acide après vingt.', 'Beat the Harbinger or last thirty seconds, acid after twenty.'],
        ['Le micro passe sous le siège.', 'The microphone runs under the chair.']),
      bout('afe2-huntsman', 'rival-lab', 'xt179-briefing', rush,
        ['Le grincement', 'The Creak'],
        ['Esquivez le Huntsman jusqu’aux dix dernières secondes avec acide.', 'Dodge the Huntsman until acid returns for the final ten seconds.'],
        ['Le chef reconnaît son fauteuil.', 'The chief recognises his chair.'])
    ]),
    record({
      id: 'user-big-xeno', fighterId: 'user-big-xeno', source, sourceWork: 'Big Xeno — référence utilisateur',
      label: ['Big Xeno · Le bureau du chef', 'Big Xeno · Chief’s Office'],
      channel: ['Le standard · A16', 'Switchboard · A16'],
      prologue: ['Le chef de quart met son journal en jeu. Big Xeno porte la réclamation des deux sœurs.', 'The shift chief stakes his log. Big Xeno carries the sisters’ claim.'],
      epilogue: ['Une prime récompense les appels oubliés. Le chef touchait une part pour chaque passager déclaré absent.', 'A bonus rewards missed calls. The chief earned a share for every passenger marked absent.']
    }, [
      bout('import-engineer-armorsuit', 'containment', 'xt179-bridge', close,
        ['Le tiroir scellé', 'Sealed Drawer'],
        ['Sans spéciaux, maintenez l’Engineer au bout de votre allonge.', 'Keep the Engineer at maximum reach without specials.'],
        ['Le tiroir contient le journal.', 'The drawer holds the log.']),
      bout('import-engineer-behemotsuit', 'containment', 'xt196-nostromo-bridge', duel,
        ['Les huit colonnes', 'Eight Columns'],
        ['Repoussez le Behemot avec la queue avant sa taille.', 'Check the Behemot with your tail before its slash.'],
        ['Huit colonnes portent un montant.', 'Eight columns list amounts.']),
      bout('import-engineer-wararmor', 'rival-lab', 'xt190-executive-gallery', hold,
        ['La prime', 'The Bonus'],
        ['Battez l’armure de guerre ou tenez trente secondes dans la galerie.', 'Beat the war armour or hold the gallery for thirty seconds.'],
        ['La prime dépend des absences.', 'The bonus depends on absences.']),
      bout('import-engineer-original-space-jokey-variant', 'containment', 'xt192-lv426-derelict-pilot', long,
        ['Le bénéficiaire', 'Beneficiary'],
        ['Conservez votre endurance face au pilote originel.', 'Preserve stamina against the original pilot.'],
        ['Le chef figure au bas du reçu.', 'The chief appears on the receipt.'])
    ]),
    record({
      id: 'user-pale-spined', fighterId: 'user-pale-spined', source, sourceWork: 'Quadrupède pâle épineux — référence 25',
      label: ['Épineux pâle · L’aiguille du lecteur', 'Pale Spine · Reader Needle'],
      channel: ['Le standard · A17', 'Switchboard · A17'],
      prologue: ['L’aiguille du lecteur saute une ligne à chaque appel. L’Épineux pâle reproduit son mouvement devant les Joe.', 'The reader needle skips a line on each call. Pale Spine recreates its motion for the Joes.'],
      epilogue: ['Une cale sous le lecteur écarte les réponses de la transcription. La bande originale reste lisible.', 'A shim under the reader keeps replies out of the transcript. The original tape remains readable.']
    }, [
      bout('albino-combat-synth', 'rival-lab', 'xt179-synthetic-bay', duel,
        ['Le bras mobile', 'Moving Arm'],
        ['Tranchez juste après la charge du synthétique albinos.', 'Slash just after the Albino Synth’s ram.'],
        ['Le bras survole les réponses.', 'The arm skips over replies.']),
      bout('drive-v123-game-working-joe-standard', 'containment', 'xt198-sevastopol-synthetic-line', sudden,
        ['La cale mince', 'Thin Shim'],
        ['Un seul PV sans spéciaux. Attendez que le Joe manque sa frappe.', 'One HP without specials. Wait for the Joe to miss.'],
        ['Une cale soulève le bras.', 'A shim lifts the arm.']),
      bout('drive-v123-game-combat-synthetic-avp2', 'containment', 'xt198-covenant-maintenance-workshop', silent,
        ['Le tour complet', 'Full Turn'],
        ['Sans spéciaux, battez le synthétique de combat ou tenez trente secondes.', 'Beat the combat synthetic without specials or last thirty seconds.'],
        ['La bande fait un tour complet.', 'The tape turns a full circle.']),
      bout('mecha', 'rival-lab', 'xt198-arcade-containment-laboratory', lock,
        ['La lecture nette', 'Clear Playback'],
        ['Parez le Mecha avant le retour de la taille à vingt secondes.', 'Parry Mecha before slash returns at twenty seconds.'],
        ['Huit réponses redeviennent audibles.', 'Eight replies can be heard again.'])
    ]),
    record({
      id: 'user-tiger-biped', fighterId: 'user-tiger-biped', source, sourceWork: 'Bipède tigre — référence 06',
      label: ['Bipède tigre · Le registre des morts', 'Tiger Biped · Death Register'],
      channel: ['Le standard · A18', 'Switchboard · A18'],
      prologue: ['Un appel a été classé parmi les décès. Le Bipède tigre porte la bande au médecin de garde.', 'One call was filed among the deaths. Tiger Biped takes the tape to the duty doctor.'],
      epilogue: ['Le passager répond en personne au médecin. La fiche mortuaire redevient une simple demande de rappel.', 'The passenger answers the doctor in person. The death notice becomes a callback request again.']
    }, [
      bout('cryo-joe', 'containment', 'xt179-morgue', close,
        ['Le tiroir vide', 'Empty Drawer'],
        ['Acculez le Joe cryo sans taille spéciale.', 'Corner the Cryo Joe without a special slash.'],
        ['Le tiroir est vide.', 'The drawer is empty.']),
      bout('cryo-monica', 'pursuit', 'xt194-hadleys-hope-medlab', sprint,
        ['Le pouls', 'Pulse Check'],
        ['Contournez Monica en trente secondes par manche.', 'Circle Monica in thirty seconds per round.'],
        ['Un pouls accompagne l’appel.', 'A pulse accompanies the call.']),
      bout('cryo-combat-synth', 'rival-lab', 'xt193-hibernation-ring', late,
        ['Le réveil demandé', 'Requested Wake Call'],
        ['Battez le synthétique cryo ou restez en vie trente secondes, taille après vingt.', 'Beat the Cryo Synth or survive thirty seconds, slash after twenty.'],
        ['Le passager demandait un rappel.', 'The passenger requested a callback.']),
      bout('import-wy-covenant-david', 'rival-lab', 'xt194-prometheus-medpod', duel,
        ['La consultation', 'Consultation'],
        ['Ripostez après la première attaque de David.', 'Counter after David’s first attack.'],
        ['Le médecin raye la mention de décès.', 'The doctor strikes the death entry.'])
    ]),
    record({
      id: 'user-raised-crest', fighterId: 'user-raised-crest', source, sourceWork: 'Bipède à crête relevée — référence 07',
      label: ['Crête relevée · Le rappel général', 'Raised Crest · All Lines Calling'],
      channel: ['Le standard · A19', 'Switchboard · A19'],
      prologue: ['Les huit passagers veulent répondre ensemble. La Crête relevée défend leur tour de parole depuis les capsules de secours.', 'The eight passengers want to answer together. Raised Crest defends their speaking turn from the escape pods.'],
      epilogue: ['« Présents, tous les huit. » Les deux sœurs font diffuser la réponse sur le quai. Le standard conserve désormais les appels entrants.', '“All eight present.” The sisters broadcast the reply across the dock. The switchboard now retains incoming calls.']
    }, [
      bout('user-chameleon-2', 'pursuit', 'xt179-escape-pods', sprint,
        ['Le bouton commun', 'Shared Button'],
        ['Éloignez le Chameleon II avec la queue en trente secondes.', 'Push Chameleon II away with the tail in thirty seconds.'],
        ['Les capsules partagent une ligne.', 'The pods share one line.']),
      bout('user-phantera-black', 'pursuit', 'xt194-narcissus-cabin', close,
        ['Les voix proches', 'Voices Nearby'],
        ['Interceptez la Phantera sans spéciaux dans la cabine.', 'Intercept the Phantera in the cabin without specials.'],
        ['Les huit passagers se rapprochent.', 'The eight passengers gather.']),
      bout('import-game-afe2-warden', 'hive', 'xt193-orbital-concourse', watch,
        ['Le quai attentif', 'Listening Dock'],
        ['Battez le Warden ou tenez une minute, queue disponible à vingt secondes.', 'Beat the Warden or hold a minute, tail available at twenty seconds.'],
        ['Le quai entend le décompte.', 'The dock hears the count.']),
      bout('defender', 'containment', 'xt254-orsay', duel,
        ['Tous présents', 'All Present'],
        ['Balayez le dernier garde pour rendre la parole au quai.', 'Sweep the last guard aside to give the dock the floor.'],
        ['Huit voix répondent au greffe.', 'Eight voices answer the clerk.'])
    ])
  ];
}
