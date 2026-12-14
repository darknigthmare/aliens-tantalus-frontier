import { routeReading as bout, createRouteAuthor, indexRouteSeries } from './xeno-trials-character-route-series.js';
import { XENO_TRIALS_CHARACTER_ROUTES_V255, XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V255,
  getXenoTrialsCharacterRouteViewV255, resolveXenoTrialsCharacterRouteChapterV255 } from './xeno-trials-character-routes-v255.js';

export const XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V256 = XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V255;
const record = createRouteAuthor({
  revision: 256, branch: XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V256, program: ['CADENCE / −36', 'CADENCE / −36'],
  acts: [
    ['I · Le témoin', 'I · Witness', 'easy', 120],
    ['II · La mesure', 'II · Measurement', 'normal', 160],
    ['III · Le décalage', 'III · Offset', 'normal', 200],
    ['IV · Le douzième temps', 'IV · Twelfth Beat', 'hard', 300]
  ]
});

// Each final bout recovers one numbered word. Completing the files in any
// order reconstructs the appeal from the same words, without another save key.
const message = Object.freeze([
  'Les cadres vendaient les verdicts avant les combats. Gardez les originaux et convoquez les huit témoins.',
  'The executives sold the verdicts before the fights. Keep the originals and summon all eight witnesses.'
]);
export { message as XENO_TRIALS_CADENCE_MESSAGE_V256 };

function file(number, id, fighterId, source, sourceWork, label, channel, prologue, epilogue, chapters) {
  const index = String(number).padStart(2, '0');
  const last = chapters.at(-1);
  last.event += ` Mot ${index}/16 « ${message[0].split(' ')[number - 1]} »`;
  last.eventEn += ` Word ${index}/16 “${message[1].split(' ')[number - 1]}”`;
  return record({ id, fighterId, source, sourceWork, label, channel: channel.map(name => index + ' · ' + name), prologue, epilogue }, chapters);
}

const roster = 'src/xeno-trials-data-v96.js', imports = 'src/enemy-user-imports-v106.js';
const duel = { timeLimitSeconds: 60 };
const sprint = { timeLimitSeconds: 30 };
const close = { ...duel, noSpecial: true };
const quick = { ...sprint, noSpecial: true };
const lock = { timeLimitSeconds: 75, specialLockSeconds: 20 };
const rush = { ...sprint, specialLockSeconds: 20 };
const hold = { ...sprint, goal: 'survive' };
const silent = { ...hold, noSpecial: true };
const late = { ...hold, specialLockSeconds: 20 };
const fragile = { ...quick, initialHp: 1 };

const joe = file(1, 'joe-classic', 'import-joe-classic', imports, 'Working Joe Classic · Altered V106',
  ['Working Joe Classic · L’horloge du fond', 'Classic Working Joe · The Back Clock'], ['Entretien', 'Maintenance'],
  ['Après le vote de Résonance, huit témoins reviennent au niveau −36. Le Joe de service compte onze secondes régulières puis une douzième trop courte. Retrouvez le premier mot de leur appel.',
    'After the Resonance vote, eight witnesses return to level −36. The duty Joe counts eleven even seconds and a short twelfth. Recover the first word of their appeal.'],
  ['L’horloge du fond tient l’heure. Chaque fois que la tablette ARBITER signe un verdict, sa copie du douzième temps arrive en avance.',
    'The back clock keeps good time. Whenever the ARBITER tablet signs a verdict, its copy of the twelfth beat arrives early.'], [
    bout('runner', 'pursuit', 'xt179-quarters', close,
      ['Le réveil', 'The Alarm Clock'],
      ['Sans spéciaux, attendez le Runner près de l’horloge et frappez dès sa réception.', 'With specials off, wait by the clock and catch the Runner on landing.'],
      ['Le réveil égrène douze coups réguliers.', 'The alarm sounds twelve even beats.']),
    bout('synth-guard', 'containment', 'xt179-workshop', duel,
      ['Le balancier', 'Pendulum'],
      ['Sortez de la portée du garde et revenez entre deux coups lourds.', 'Step out of the guard’s reach and return between heavy swings.'],
      ['Le balancier du Joe suit le réveil.', 'The Joe’s pendulum keeps pace with the clock.']),
    bout('user-chameleon', 'rival-lab', 'xt179-sensors', silent,
      ['L’œil du capteur', 'Sensor Eye'],
      ['Sans spéciaux, battez le Chameleon ou tenez trente secondes par manche.', 'Beat the Chameleon without specials or last thirty seconds per round.'],
      ['Le capteur enregistre un douzième temps entier.', 'The sensor records a full twelfth beat.']),
    bout('import-joe-tactical', 'rival-lab', 'xt192-sevastopol-lorenz-systech', lock,
      ['Le visa du Joe', 'Joe’s Stamp'],
      ['Gardez vos distances avec le Joe tactique durant les vingt secondes de verrouillage.', 'Keep your distance from the Tactical Joe during the twenty-second lock.'],
      ['Le visa de la tablette tombe avant le dernier coup.', 'The tablet stamps the record before the last beat.'])
  ]);

const antelope = file(2, 'antilope', 'user-antilope', roster, 'Antilope · modèle utilisateur V95',
  ['Antilope · La semelle blanche', 'Antelope · The White Sole'], ['Courrier', 'Dispatch'],
  ['Une coursière a franchi le quai en douze pas. Le relevé en compte onze. Elle rejoue son trajet avec l’Antilope et une craie blanche sous la semelle.',
    'A courier crossed the dock in twelve steps. The record shows eleven. She retraces her journey with the Antelope and white chalk on one sole.'],
  ['La douzième marque traverse la ligne d’arrivée. ARBITER avait déjà déclaré la coursière absente quand ses deux pieds ont touché le quai.',
    'The twelfth mark crosses the finish line. ARBITER had already marked the courier absent when both feet landed on the dock.'], [
    bout('panther', 'pursuit', 'xt179-planet-ridge', sprint,
      ['La craie', 'Chalk'],
      ['Devancez la Panther à la première ouverture. Trente secondes par manche.', 'Beat the Panther to the first opening. Thirty seconds per round.'],
      ['Une tache blanche donne le départ.', 'A white spot marks the start.']),
    bout('mantis', 'pursuit', 'xt192-planet4-wheat-field', late,
      ['Les tiges pliées', 'Bent Stalks'],
      ['Battez la Mantis ou tenez trente secondes. Les spéciaux reviennent pour les dix dernières.', 'Beat the Mantis or last thirty seconds. Specials return for the final ten.'],
      ['Six empreintes dans le blé, six sur le relevé.', 'Six prints in the wheat, six on the record.']),
    bout('defender', 'containment', 'xt179-colony-approach', close,
      ['La bordure noire', 'Black Kerb'],
      ['Contournez la portée du Defender et ripostez de près, sans spéciaux.', 'Bait the Defender out of reach and counter up close without specials.'],
      ['La onzième trace s’arrête avant le quai.', 'The eleventh print stops short of the dock.']),
    bout('user-phantera-black', 'pursuit', 'xt179-colony-landing', duel,
      ['Un pas de trop', 'One Step Too Many'],
      ['Attendez le bond de la panthère noire pour reprendre le centre à sa réception.', 'Wait for the black panther’s leap and retake the centre as it lands.'],
      ['Une marque fraîche apparaît après la clôture du relevé.', 'A fresh print appears after the record closes.'])
  ]);

const drone = file(3, 'blue-drone', 'import-blue-drone', imports, 'Blueluminescent Drone · Altered V106',
  ['Drone bleu · La veilleuse', 'Blue Drone · Night Light'], ['Optique', 'Optics'],
  ['Au sous-sol, une enfant compte les éclats de la veilleuse pour s’endormir. Le Drone bleu de son père reproduit ce signal devant les caméras de la direction.',
    'In the basement a child counts flashes of the night light to fall asleep. Her father’s Blue Drone reproduces the signal for management’s cameras.'],
  ['La veilleuse et la caméra ont bien produit douze éclats. Seule la copie remise au conseil coupe le dernier. L’enfant avait compté juste.',
    'Both the night light and the camera produced twelve flashes. Only the board’s copy drops the last one. The child counted correctly.'], [
    bout('burster', 'hive', 'xt179-planet-caves', duel,
      ['La paroi bleue', 'Blue Wall'],
      ['Laissez le Burster avancer dans le cône de lumière avant de parer.', 'Let the Burster enter the cone of light before parrying.'],
      ['La roche renvoie douze éclats.', 'The rock reflects twelve flashes.']),
    bout('synth-trooper', 'rival-lab', 'xt193-polar-operations', quick,
      ['Le givre', 'Frost'],
      ['Gagnez du terrain sur le soldat sans spéciaux. Chaque manche dure trente secondes.', 'Gain ground on the trooper without specials. Each round lasts thirty seconds.'],
      ['La douzième lueur persiste dans le givre.', 'The twelfth gleam lingers in the frost.']),
    bout('prowler', 'pursuit', 'xt193-cloud-harvester', hold,
      ['La caméra haute', 'Overhead Camera'],
      ['Battez le Prowler ou restez en vie trente secondes par manche sous la caméra.', 'Beat the Prowler or survive thirty seconds per round beneath the camera.'],
      ['La caméra a capté les douze signaux.', 'The camera caught all twelve signals.']),
    bout('synth-sniper', 'rival-lab', 'xt179-planet-approach', rush,
      ['La copie du conseil', 'Board Copy'],
      ['Réduisez la distance avant le retour des spéciaux pour les dix dernières secondes.', 'Close the gap before specials return for the final ten seconds.'],
      ['Le conseil reçoit onze images sur douze.', 'The board receives eleven frames out of twelve.'])
  ]);

const jerri = file(4, 'jerri-second', 'import-synth-jerri-2', imports, 'Jerri modèle 2 · Altered V106',
  ['Jerri II · Un verre d’eau', 'Jerri II · A Glass of Water'], ['Sténographie', 'Shorthand'],
  ['Sur la bande de Résonance, la greffière déclare un vainqueur sans ouvrir la bouche. Jerri II reconstitue sa dernière demande avant la pause.',
    'On the Resonance reel the clerk names a winner without moving her lips. Jerri II reconstructs her last request before recess.'],
  ['« Un verre d’eau » devient « un verdict ». Le montage commence sur la dernière voyelle. La greffière reconnaît la voix empruntée à une autre audience.',
    '“A glass of water” becomes “a clear winner”. The splice begins on the last vowel. The clerk recognises a voice borrowed from a different hearing.'], [
    bout('import-game-dd-synthetic', 'containment', 'xt179-mess', lock,
      ['Le verre vide', 'Empty Glass'],
      ['Bloquez le synthétique au réfectoire durant les vingt secondes sans spéciaux.', 'Hold the synthetic in the mess during the twenty seconds without specials.'],
      ['Une commande d’eau attend encore au comptoir.', 'An order for water still waits at the counter.']),
    bout('import-synth-eloise', 'rival-lab', 'xt179-briefing', fragile,
      ['Un souffle', 'One Breath'],
      ['Un point de vie chacun, sans spéciaux. Esquivez Éloïse avant de tenter la première touche.', 'One hit point each, no specials. Evade Eloise before going for the first hit.'],
      ['La greffière inspire puis prononce sa demande.', 'The clerk inhales and makes her request.']),
    bout('import-joe-hazmat', 'containment', 'xt179-synthetic-bay', late,
      ['La bouche immobile', 'Still Lips'],
      ['Battez le Joe ou tenez trente secondes. Les spéciaux restent coupés durant les vingt premières.', 'Beat the Joe or last thirty seconds. Specials stay off for the first twenty.'],
      ['La voix continue après la fermeture des lèvres.', 'The voice continues after the lips close.']),
    bout('import-synth-jerri-1', 'rival-lab', 'xt193-robotics-theater', close,
      ['La voyelle volée', 'Stolen Vowel'],
      ['Sans spéciaux, observez le premier modèle et répondez à son dernier geste.', 'With specials off, watch the first model and answer its last move.'],
      ['Une autre audience apparaît dans le reflet du verre.', 'A different hearing appears in the reflection on the glass.'])
  ]);

const armour = file(5, 'armored-combat-synth', 'combat-synth', roster, 'Synthétique de combat blindé · V96',
  ['Synthétique blindé · Poids brut', 'Armoured Synth · Gross Weight'], ['Transit', 'Transit Bay'],
  ['Le service de transit a pesé la tablette avant et après son passage chez le sous-traitant. Même scellé, cent grammes de plus. Le synthétique reprend la tournée du colis.',
    'Transit weighed the tablet before and after its trip to the contractor. Same seal, a hundred extra grams. The synthetic retraces the parcel’s journey.'],
  ['Une plaquette occupe le double fond. Une flèche désigne la douzième dent du mécanisme. Le bon de transit appelle cette pièce un supplément de garantie.',
    'A plate sits in the false bottom. An arrow points to the twelfth tooth on the mechanism. The transit slip calls the part an extended warranty.'], [
    bout('user-brute', 'containment', 'xt179-ship-docking', duel,
      ['Le colis', 'Parcel'],
      ['Reculez devant le Brute et profitez de sa récupération pour rejoindre la balance.', 'Step away from the Brute and approach the scales while it recovers.'],
      ['Le poids de départ correspond au bordereau.', 'The original weight matches the slip.']),
    bout('synth-automated-powerloader', 'rival-lab', 'xt179-logistics', silent,
      ['La balance', 'Scales'],
      ['Sans spéciaux, battez le chargeur ou tenez trente secondes à chaque pesée.', 'Beat the loader without specials or last thirty seconds per weigh-in.'],
      ['La balance de retour affiche cent grammes de plus.', 'The return scales read a hundred grams higher.']),
    bout('synth-enforcer', 'rival-lab', 'xt179-vehicle-bay', sprint,
      ['La bande intacte', 'Unbroken Strip'],
      ['Prenez l’avantage sur l’Enforcer en trente secondes par manche.', 'Get ahead of the Enforcer in thirty seconds per round.'],
      ['La bande de contrôle reste intacte.', 'The inspection strip remains intact.']),
    bout('import-joe-battle', 'containment', 'xt190-specimen-transfer', lock,
      ['Le double fond', 'False Bottom'],
      ['Épuisez la garde du Joe pendant les vingt secondes sans spéciaux.', 'Wear down the Joe’s guard during the twenty seconds without specials.'],
      ['Une plaquette se détache du couvercle.', 'A small plate comes loose from the lid.'])
  ]);

const spiker = file(6, 'spiker', 'user-spiker', roster, 'Spiker · référence utilisateur V95',
  ['Spiker · La dent courte', 'Spiker · The Short Tooth'], ['Outillage', 'Tool Room'],
  ['Une ouvrière reconnaît son poinçon sur la plaquette. Elle met son Spiker en jeu contre le droit de consulter les moules de nuit.',
    'A machinist recognises her stamp on the plate. She stakes her Spiker for the right to inspect the night shift moulds.'],
  ['Le moule de nuit raccourcit la douzième dent. À chaque tour, la tablette rend sa décision un cran trop tôt. La commande émane des arbitres privés.',
    'The night mould shortens the twelfth tooth. On each turn the tablet delivers its decision one notch early. The order came from the private arbitrators.'], [
    bout('gorilla', 'hive', 'xt192-tobler-nine-factory', close,
      ['Le poinçon', 'Maker’s Mark'],
      ['Sans spéciaux, laissez le Gorilla rater sa frappe lourde avant de répondre.', 'With specials off, let the Gorilla miss its heavy strike before replying.'],
      ['Le poinçon date du quart de nuit.', 'The mark dates to the night shift.']),
    bout('rhino', 'containment', 'xt193-casting-floor', rush,
      ['Le modèle de jour', 'Day Pattern'],
      ['Évitez la charge du Rhino. Les spéciaux couvrent les dix dernières secondes.', 'Dodge the Rhino’s charge. Specials cover the last ten seconds.'],
      ['Le moule de jour a douze dents égales.', 'The day mould has twelve equal teeth.']),
    bout('synth-heavy', 'rival-lab', 'xt192-fury161-leadworks', hold,
      ['Le modèle de nuit', 'Night Pattern'],
      ['Battez le synthétique lourd ou tenez trente secondes sur la passerelle.', 'Beat the heavy synthetic or hold the walkway for thirty seconds.'],
      ['Le dernier logement est moins profond.', 'The last recess is shallower.']),
    bout('user-carrier', 'hive', 'xt179-proving-ground', quick,
      ['La commande privée', 'Private Order'],
      ['En trente secondes sans spéciaux, fermez la distance avec le Carrier.', 'Close on the Carrier in thirty seconds without specials.'],
      ['La commande porte le sceau des arbitres privés.', 'The order bears the private arbitrators’ seal.'])
  ]);

const guardian = file(7, 'guardian-dd', 'import-game-dd-guardian', imports, 'Guardian · Darwin Era V106',
  ['Guardian · Les quatre adresses', 'Guardian · Four Addresses'], ['Livraison', 'Delivery'],
  ['Les feuilles de livraison ont été découpées en quatre. Une témoin garde le coin signé par le Guardian. Chaque manche gagnée lui rend le droit de consulter le registre.',
    'Someone cut the delivery notes into quarters. A witness kept the corner signed by the Guardian. Each win restores her access to the ledger.'],
  ['Les quatre adresses sont des salles d’arbitrage. Le même cadre a reçu les colis à quatre endroits différents pendant le même quart.',
    'All four addresses are arbitration rooms. The same executive took delivery at four different locations during a single shift.'], [
    bout('dd-darwin-era-cultist', 'rival-lab', 'xt192-lethe-dead-hills', duel,
      ['Le coin signé', 'Signed Corner'],
      ['Interrompez l’avancée du cultiste pour dégager la première adresse.', 'Stop the cultist’s advance to clear the first address.'],
      ['Une salle louée à l’heure figure en marge.', 'A room rented by the hour appears in the margin.']),
    bout('import-wy-apesuit', 'containment', 'xt192-lethe-berkleys-docks', lock,
      ['La porte du quai', 'Dock Gate'],
      ['Restez à portée de riposte pendant les vingt secondes de verrouillage.', 'Stay in counter range during the twenty-second lock.'],
      ['La deuxième salle donne sur le quai.', 'The second room overlooks the dock.']),
    bout('synth-peacekeeper', 'rival-lab', 'xt192-lethe-pioneer-station', late,
      ['La salle mobile', 'Mobile Hearing Room'],
      ['Battez le Peacekeeper ou survivez trente secondes. Les spéciaux reviennent à vingt.', 'Beat the Peacekeeper or survive thirty seconds. Specials return at twenty.'],
      ['Une cabine est louée au même nom.', 'A cabin is booked under the same name.']),
    bout('import-game-dd-wy-commando', 'rival-lab', 'xt192-otago-flight-deck', duel,
      ['L’adresse en vol', 'Airborne Address'],
      ['Attendez que le commando s’engage et punissez sa récupération.', 'Let the commando commit and punish the recovery.'],
      ['Le quatrième reçu porte la même signature.', 'The fourth receipt bears the same signature.'])
  ]);

const ceremony = file(8, 'engineer-ceremony', 'import-engineer-ceremonialsuit', imports, 'Engineer · Tenue cérémonielle V106',
  ['Engineer de cérémonie · La main du juge', 'Ceremonial Engineer · The Judge’s Hand'], ['Protocole', 'Protocol'],
  ['Le greffe rejoue les gestes du juge sur un modèle cérémoniel. Sa main doit quitter le premier sceau avant de poser le second. Mesurez le délai.',
    'The clerk reenacts the judge’s movements on a ceremonial model. One hand must leave the first seal before applying the second. Measure the interval.'],
  ['Un douzième de seconde sépare les visas. La main du juge est encore en l’air au second. La tablette signe à sa place.',
    'One twelfth of a second separates the stamps. The judge’s hand is still in the air at the second. The tablet signs on his behalf.'], [
    bout('import-engineer-respirator', 'containment', 'xt192-lv223-ampule-chamber', lock,
      ['Le bras levé', 'Raised Arm'],
      ['Observez les bras de l’Engineer pendant les vingt secondes sans spéciaux.', 'Watch the Engineer’s arms during the twenty seconds without specials.'],
      ['La main quitte le premier sceau.', 'The hand leaves the first seal.']),
    bout('import-engineer-woman', 'containment', 'xt192-lv223-orrery', silent,
      ['L’orbite témoin', 'Reference Orbit'],
      ['Sans spéciaux, battez l’Ingénieure ou tenez trente secondes par manche.', 'Beat the Engineer without specials or last thirty seconds per round.'],
      ['Le cadran divise une seconde en douze.', 'The dial divides a second into twelve.']),
    bout('mire-v209-deacon', 'pursuit', 'xt192-planet4-necropolis', fragile,
      ['Le premier contact', 'First Contact'],
      ['Un seul point de vie sans spéciaux. Laissez le Deacon traverser le vide avant de toucher.', 'One hit point and no specials. Let the Deacon cross the gap before striking.'],
      ['La main plane encore au-dessus du premier sceau.', 'The hand still hovers over the first seal.']),
    bout('import-engineer-spacejokey', 'containment', 'xt192-lv426-derelict-pilot', sprint,
      ['Le second visa', 'Second Stamp'],
      ['Prenez le centre avant le pilote. Trente secondes par manche.', 'Take the centre before the pilot. Thirty seconds per round.'],
      ['Le second visa apparaît sans contact.', 'The second stamp appears without contact.'])
  ]);

const mecha = file(9, 'mecha', 'mecha', roster, 'Xeno Mecha · V96',
  ['Xeno Mecha · Le banc A', 'Xeno Mecha · Test Rig A'], ['Étalonnage', 'Calibration'],
  ['Un technicien prête son banc de contrôle aux familles. L’ancien Xeno Mecha frappe la cible. Un cadran indique quand ARBITER donne le point.',
    'A technician lends the families his test rig. The original Xeno Mecha strikes the target. A dial shows when ARBITER awards the point.'],
  ['Sur la tablette témoin, la frappe précède toujours le point. Le technicien laisse la cible en place pour un deuxième passage avec la tablette des cadres.',
    'On the reference tablet the blow always comes before the point. The technician leaves the target in place for a second run with the executives’ tablet.'], [
    bout('mire-v209-six', 'pursuit', 'xt192-charon-rogue-lab', duel,
      ['Le zéro', 'Zero Point'],
      ['Parez le premier assaut de Six puis reprenez le contrôle du banc.', 'Parry Six’s first assault and regain control of the rig.'],
      ['Le cadran affiche zéro au repos.', 'The dial reads zero at rest.']),
    bout('mechanoid', 'rival-lab', 'xt198-arcade-containment-laboratory', close,
      ['Le témoin rouge', 'Red Indicator'],
      ['Sans spéciaux, guettez le recul du Mechanoid pour avancer.', 'Watch the Mechanoid back off and advance without specials.'],
      ['La lampe rougit au contact.', 'The lamp turns red on contact.']),
    bout('smasher', 'containment', 'xt192-marion-engineering', late,
      ['Les vibrations', 'Vibrations'],
      ['Battez le Smasher ou tenez trente secondes. Les spéciaux reviennent à vingt.', 'Beat the Smasher or last thirty seconds. Specials return at twenty.'],
      ['Le choc imprime un trait sur le papier.', 'The impact leaves a line on the paper.']),
    bout('xenoborg', 'rival-lab', 'xt179-laboratory', sprint,
      ['Le point mérité', 'Earned Point'],
      ['Prenez le dessus sur le Xenoborg avant la fin des trente secondes.', 'Gain the upper hand over the Xenoborg before the thirty seconds expire.'],
      ['Le point arrive après le trait.', 'The point comes after the line.'])
  ]);

const second = file(10, 'mecha-ii', 'mecha-2', roster, 'Xeno Mecha II · V96',
  ['Xeno Mecha II · Le banc B', 'Xeno Mecha II · Test Rig B'], ['Contre-épreuve', 'Repeat Test'],
  ['La tablette des cadres arrive sous escorte. Pour le second essai, le technicien place le Mecha II en face du même cadran et interdit de toucher au papier.',
    'The executives’ tablet arrives under escort. For the second trial the technician sets Mecha II against the same dial and forbids anyone to touch the paper.'],
  ['Au banc B, le point tombe avant la frappe qui termine le duel. Sur le papier, le temps gagné suffit pour accepter un dernier pari.',
    'On rig B, the point arrives before the blow that ends the duel. On paper the time gained is enough to accept one last wager.'], [
    bout('user-spiker', 'rival-lab', 'xt192-innominata-labyrinth', quick,
      ['Le trait témoin', 'Reference Line'],
      ['Sans spéciaux, évitez les pointes et marquez en trente secondes par manche.', 'Dodge the spikes and score without specials in thirty seconds per round.'],
      ['Le trait du premier essai reste visible.', 'The first test line is still visible.']),
    bout('user-rhino', 'containment', 'xt192-charybdis-industrial', hold,
      ['La fixation', 'Mounting'],
      ['Battez le Rhino ou tenez trente secondes par manche face à ses charges.', 'Beat the Rhino or withstand its charges for thirty seconds per round.'],
      ['La cible reste à la même hauteur.', 'The target stays at the same height.']),
    bout('synth-tecsek', 'rival-lab', 'xt193-salvage-cradle', lock,
      ['La seconde tablette', 'Second Tablet'],
      ['Prenez de l’espace face au Tecsek avant le retour des spéciaux à vingt secondes.', 'Make room against the Tecsek before specials return at twenty seconds.'],
      ['La seconde tablette avance d’un cran.', 'The second tablet jumps one notch ahead.']),
    bout('mecha', 'rival-lab', 'xt179-bioforge', duel,
      ['Le point d’avance', 'Early Point'],
      ['Laissez le premier Mecha s’approcher et contre-attaquez à sa portée maximale.', 'Let the original Mecha approach and counter at its maximum reach.'],
      ['Le point précède le choc final.', 'The point precedes the final impact.'])
  ]);

const harbinger = file(11, 'harbinger-afe2', 'import-game-afe2-harbinger', imports, 'Harbinger · adaptation AFE2 V106',
  ['Harbinger · Le dernier pari', 'Harbinger · Last Wager'], ['Guichet', 'Betting Window'],
  ['Une caissière de Résonance a conservé son dernier rouleau. Elle engage le Harbinger pour faire rouvrir le guichet pendant le douzième temps.',
    'A Resonance cashier kept her final roll of receipts. She enters the Harbinger to reopen the betting window during beat twelve.'],
  ['Le dernier joueur a payé le prix exact du verdict après sa signature et avant le coup final. La caissière retourne le reçu pour lire le nom du bénéficiaire.',
    'The last bettor paid the exact price of the verdict after it was signed and before the final blow. The cashier turns the receipt over to read the beneficiary’s name.'], [
    bout('drive-v123-afe-runner', 'pursuit', 'xt192-katanga-refinery', sprint,
      ['La mise', 'Stake'],
      ['Interceptez le Runner à la sortie du virage. Chaque manche dure trente secondes.', 'Catch the Runner coming out of the turn. Each round lasts thirty seconds.'],
      ['Le rouleau porte une mise isolée.', 'The roll shows a single stake.']),
    bout('drive-v123-afe-burster', 'pursuit', 'xt192-endeavor-hangar', close,
      ['Le tampon humide', 'Wet Ink'],
      ['Sans spéciaux, attendez la fin du bond du Burster et reprenez la file.', 'With specials off, wait for the Burster to land and retake the queue.'],
      ['Le pari recouvre une signature encore humide.', 'The wager overlaps a signature in wet ink.']),
    bout('import-game-afe2-bulwark', 'containment', 'xt193-orbital-concourse', silent,
      ['La clôture', 'Closing Time'],
      ['Sans spéciaux, battez le Bulwark ou gardez le guichet trente secondes.', 'Beat the Bulwark without specials or hold the window for thirty seconds.'],
      ['Le pari précède la clôture d’un seul cran.', 'The wager beats the deadline by a single notch.']),
    bout('import-game-afe-synth-warden', 'rival-lab', 'xt190-executive-gallery', rush,
      ['Le prix du verdict', 'Price of a Verdict'],
      ['Gagnez du terrain avant les dix dernières secondes avec spéciaux.', 'Gain ground before specials return for the final ten seconds.'],
      ['Le prix du verdict correspond à la mise.', 'The price of the verdict matches the stake.'])
  ]);

const igniter = file(12, 'igniter-afe2', 'afe2-igniter', 'src/enemy-afe2-adaptations-v113.js', 'Igniter · interprétation AFE2 V113',
  ['Igniter · Le reçu noirci', 'Igniter · Blackened Receipt'], ['Comptabilité', 'Accounts'],
  ['Le dos du reçu est noir de chaleur. Une comptable choisit l’Igniter pour défendre la seule pièce encore lisible, le rouleau qui a pressé les chiffres dans le papier.',
    'Heat has blackened the back of the receipt. An accountant picks the Igniter to defend the only readable evidence, the roller that pressed the figures into the paper.'],
  ['À la lumière rasante, les creux livrent le montant de la commission et le compte de la direction. Il reste à confronter les copies aux originaux.',
    'Under a low light the indentations reveal the commission and management’s account number. The copies still need to be checked against the originals.'], [
    bout('import-engineer-battlesuit', 'containment', 'xt179-ship-engineering', hold,
      ['Le papier noir', 'Black Paper'],
      ['Battez l’Engineer ou tenez trente secondes par manche dans la salle des machines.', 'Defeat the Engineer or last thirty seconds per round in engineering.'],
      ['La suie masque toute l’encre.', 'Soot hides all the ink.']),
    bout('boiler', 'hive', 'xt179-reactor', duel,
      ['Les chiffres en creux', 'Indented Figures'],
      ['Restez en mouvement devant le Boiler et frappez entre deux approches.', 'Keep moving against the Boiler and strike between approaches.'],
      ['Les chiffres ont traversé deux feuilles.', 'The figures pressed through two sheets.']),
    bout('synth-incinerator', 'rival-lab', 'reactor-ring', quick,
      ['La marge', 'Margin'],
      ['Sans spéciaux, forcez l’Incinerator à reculer en trente secondes.', 'Force the Incinerator back in thirty seconds without specials.'],
      ['Une commission apparaît dans la marge.', 'A commission appears in the margin.']),
    bout('synth-containment', 'containment', 'xt179-quarantine', lock,
      ['Le compte destinataire', 'Receiving Account'],
      ['Tenez le synthétique à distance durant les vingt secondes de verrouillage.', 'Keep the synthetic away during the twenty-second lock.'],
      ['Le numéro gravé appartient à la direction.', 'The embossed number belongs to management.'])
  ]);

// 13–16. The intact records and the witnesses return to level −36.
const queen = file(13, 'blue-queen', 'import-blue-queen', imports, 'Blueluminescent Queen · Altered V106',
  ['Reine bleue · Le négatif oublié', 'Blue Queen · Forgotten Negative'], ['Chambre froide', 'Cold Store'],
  ['À Résonance, une bobine témoin a été rangée avec les caissons de stase. La Reine bleue garde la dernière lumière que la direction n’a pas pu couper.',
    'At Resonance a reference reel was filed with the stasis pods. The Blue Queen guards the last light management could not cut.'],
  ['Au dégel, la lumière bleue dessine douze points sur chaque verdict original. Les copies des cadres n’en montrent que onze.',
    'As the reel thaws, blue light traces twelve dots on every original verdict. The executive copies show only eleven.'], [
    bout('drive-v123-creature-alien3-runner', 'pursuit', 'xt193-hibernation-ring', close,
      ['Les anneaux', 'Rings'],
      ['Sans spéciaux, utilisez l’allonge de la Reine pour arrêter le Runner entre les caissons.', 'With specials off, use the Queen’s reach to stop the Runner between pods.'],
      ['Une boucle de film dépasse du dernier caisson.', 'A loop of film protrudes from the last pod.']),
    bout('mire-v210-scorched', 'pursuit', 'xt192-renaissance-cryo-chamber', late,
      ['La buée', 'Condensation'],
      ['Battez Scorched ou tenez trente secondes par manche. Le verrou dure vingt secondes.', 'Beat Scorched or last thirty seconds per round. The lock lasts twenty seconds.'],
      ['Douze points percent la buée.', 'Twelve dots pierce the mist.']),
    bout('drive-v123-creature-romulus-offspring', 'hive', 'xt194-renaissance-zero-g', duel,
      ['La bobine libre', 'Loose Reel'],
      ['Reculez devant l’Offspring puis repoussez-le avec la queue avant sa deuxième avancée.', 'Back away from the Offspring, then use the tail to stop its second advance.'],
      ['Les premiers photogrammes portent le cachet des témoins.', 'The first frames bear the witnesses’ seal.']),
    bout('import-blue-drone', 'pursuit', 'xt196-renaissance-laboratory', sprint,
      ['La douzième lumière', 'Twelfth Light'],
      ['Le Drone bleu suit la projection. Gardez-le au bout de votre portée trente secondes par manche.', 'The Blue Drone follows the projection. Keep it at full reach for thirty seconds per round.'],
      ['Chaque original contient le point absent des copies.', 'Every original carries the dot missing from the copies.'])
  ]);

const hybrid = file(14, 'engineer-hybrid', 'afe2-engineer-hybrid', 'src/enemy-afe2-adaptations-v112.js', 'Engineer hybride · adaptation AFE2 V112',
  ['Engineer hybride · Les deux empreintes', 'Hybrid Engineer · Two Impressions'], ['Comparaison', 'Comparison'],
  ['Les huit témoins de Résonance veulent montrer les deux verdicts simultanément. MIRE prête son Engineer hybride pour faire coïncider les premiers temps des deux bandes.',
    'The eight Resonance witnesses want to show both verdicts at once. MIRE lends its Hybrid Engineer to line up the first beats of the two reels.'],
  ['Les onze premiers temps se confondent. Au douzième, deux vainqueurs différents lèvent le bras. La greffière demande une projection publique.',
    'The first eleven beats match. On the twelfth, two different winners raise their arms. The clerk requests a public screening.'], [
    bout('drive-v123-fte-pathogen-runner-nodules-v13', 'pursuit', 'xt192-lv895-engineer-ruins', lock,
      ['Le premier pas', 'First Step'],
      ['Durant les vingt secondes sans spéciaux, laissez le Runner sauter avant de répondre.', 'During the twenty seconds without specials, let the Runner leap before answering.'],
      ['Sur les deux bandes, le premier pas est identique.', 'The first step is identical on both reels.']),
    bout('drive-v123-fte-pathogen-brute-profile-v13', 'hive', 'xt193-basalt-survey-vault', sprint,
      ['La trace au sol', 'Floor Mark'],
      ['Prenez l’avantage sur le Brute en trente secondes par manche. Évitez sa charge au centre.', 'Take the lead over the Brute in thirty seconds per round. Evade its charge in the centre.'],
      ['La même fissure passe sous les pieds du vainqueur.', 'The same crack passes under the winner’s feet.']),
    bout('mire-v209-neomorph', 'pursuit', 'xt194-prometheus-medpod', hold,
      ['Les deux pouls', 'Two Pulses'],
      ['Battez le Neomorph ou survivez trente secondes par manche pour comparer les pulsations.', 'Beat the Neomorph or survive thirty seconds per round to compare the pulses.'],
      ['Les battements restent ensemble jusqu’au onzième temps.', 'The pulses stay together through beat eleven.']),
    bout('drive-v123-creature-resurrection-newborn-v2', 'hive', 'xt192-auriga-clone-laboratory', close,
      ['Deux vainqueurs', 'Two Winners'],
      ['Sans spéciaux, attendez que le Newborn commence son geste et ripostez de près.', 'With specials off, wait for the Newborn to commit and counter up close.'],
      ['Deux bras différents se lèvent au douzième temps.', 'Two different arms rise on beat twelve.'])
  ]);

const warden = file(15, 'warden-afe2', 'import-game-afe2-warden', imports, 'Warden · adaptation AFE2 V106',
  ['Warden AFE2 · Le convoi des témoins', 'AFE2 Warden · Witness Convoy'], ['Escorte', 'Escort'],
  ['Pour rejoindre Résonance, les huit témoins doivent emprunter le même quai que les cadres. Le Warden représente leur escorte dans le dernier pari sur le trajet.',
    'To reach Resonance the eight witnesses must use the same dock as the executives. The Warden represents their escort in the final wager on the crossing.'],
  ['Les dockers ont attendu malgré le faux retard. Les huit témoins descendent à Résonance avec leurs bobines dans les bras.', 'The dockers waited despite the false delay. The eight witnesses arrive at Resonance carrying their reels.'], [
    bout('stalker-arcade', 'pursuit', 'xt192-maginot-specimen-hold', duel,
      ['Salle d’attente', 'Waiting Room'],
      ['Le Stalker bondit vers la sortie. Recevez-le après son saut et reprenez la porte.', 'The Stalker leaps towards the exit. Meet it on landing and retake the door.'],
      ['Les huit témoins sont présents au départ.', 'All eight witnesses are present at departure.']),
    bout('synth-good-boy', 'rival-lab', 'xt193-tender-service-rack', fragile,
      ['Le billet unique', 'Single Ticket'],
      ['Un point de vie chacun. Sans spéciaux, évitez même un coup bloqué de Good Boy.', 'One hit point each. With specials disabled, avoid even a blocked hit from Good Boy.'],
      ['Le billet collectif donne droit à huit places.', 'The group ticket admits eight passengers.']),
    bout('user-antilope', 'pursuit', 'xt193-freight-flight-deck', silent,
      ['La navette retardée', 'Delayed Shuttle'],
      ['Sans spéciaux, battez l’Antilope ou tenez trente secondes par manche sur le pont.', 'With specials off, beat the Antelope or last thirty seconds per round on deck.'],
      ['Le quai annonce une minute de retard fictive.', 'The dock announces a fictitious one-minute delay.']),
    bout('import-engineer-wararmor', 'rival-lab', 'xt254-orsay', lock,
      ['Les dockers d’Orsay', 'Orsay Dockers'],
      ['Réduisez la distance avec l’Engineer avant le retour des spéciaux à vingt secondes.', 'Close on the Engineer before specials return at twenty seconds.'],
      ['Le quart de nuit ouvre une voie aux huit passagers.', 'The night crew opens a lane for all eight passengers.'])
  ]);

const red = file(16, 'warrior-red', 'user-warrior-red', roster, 'Warrior Red · référence utilisateur V95',
  ['Warrior Red · La séance publique', 'Warrior Red · Public Hearing'], ['Greffe', 'Clerk’s Office'],
  ['La station Résonance ouvre enfin le niveau −36 aux familles. Un cadre engage son dernier droit de parole contre le Warrior Red des huit témoins.',
    'Resonance station finally opens level −36 to the families. An executive wagers his last speaking turn against the eight witnesses’ Red Warrior.'],
  ['Les familles voient la douzième image en plein jour. Le greffe suspend les verdicts signés par la tablette et demande les seize mots conservés par les témoins.',
    'The families see the twelfth frame in daylight. The clerk suspends the tablet’s verdicts and asks for the sixteen words kept by the witnesses.'], [
    bout('drive-v123-afe-prowler', 'pursuit', 'xt192-earth-war-city', quick,
      ['La file des familles', 'Family Queue'],
      ['Sans spéciaux, interceptez le Prowler et gardez la voie libre trente secondes par manche.', 'Stop the Prowler without specials and keep the lane clear for thirty seconds each round.'],
      ['La première famille reçoit les deux relevés.', 'The first family receives both records.']),
    bout('import-game-afe2-harbinger', 'hive', 'xt179-colony-civic', duel,
      ['Les places du public', 'Public Seating'],
      ['Faites reculer le Harbinger avec la queue pour rouvrir la travée centrale.', 'Drive the Harbinger back with the tail to reopen the centre aisle.'],
      ['Tous les sièges font face au même écran.', 'Every seat faces the same screen.']),
    bout('combat-synth', 'rival-lab', 'xt190-evidence-stack', late,
      ['Les seize mots', 'Sixteen Words'],
      ['Battez le synthétique ou tenez trente secondes par manche. Les spéciaux reviennent après vingt secondes.', 'Beat the synthetic or hold for thirty seconds per round. Specials return after twenty seconds.'],
      ['Chaque dossier livre un mot. Le greffe les classe de 01 à 16.', 'Each file yields one word. The clerk orders them from 01 to 16.']),
    bout('warrior', 'hive', 'xt190-adjudication-vault', duel,
      ['Vote à main levée', 'Show of Hands'],
      ['Attendez que le Warrior s’engage puis reprenez le centre pour défendre la version des témoins.', 'Let the Warrior commit, then retake the centre to defend the witnesses’ account.'],
      ['Les deux verdicts passent devant les familles.', 'Both verdicts are shown to the families.'])
  ]);

export const XENO_TRIALS_NEW_CHARACTER_ROUTES_V256 = Object.freeze([
  joe, antelope, drone, jerri, armour, spiker, guardian, ceremony,
  mecha, second, harbinger, igniter, queen, hybrid, warden, red
]);
export const XENO_TRIALS_CHARACTER_ROUTES_V256 = Object.freeze([
  ...XENO_TRIALS_CHARACTER_ROUTES_V255, ...XENO_TRIALS_NEW_CHARACTER_ROUTES_V256
]);

export const XENO_TRIALS_CHARACTER_ROUTE_SERIES_V256 = indexRouteSeries({
  branch: XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V256, key: 'characterRoutesClearedV256',
  additions: XENO_TRIALS_NEW_CHARACTER_ROUTES_V256, previousView: getXenoTrialsCharacterRouteViewV255,
  previousChapter: resolveXenoTrialsCharacterRouteChapterV255
});
export const {
  clears: normalizeXenoTrialsCharacterRouteClearsV256,
  chapter: resolveXenoTrialsCharacterRouteChapterV256
} = XENO_TRIALS_CHARACTER_ROUTE_SERIES_V256;

export function getXenoTrialsCharacterRouteViewV256(id, modes) {
  const series = XENO_TRIALS_CHARACTER_ROUTE_SERIES_V256;
  const current = series.view(id, modes);
  if (!current?.completed || !series.owns(current.chapters[0].id)) return current;
  const files = normalizeXenoTrialsCharacterRouteClearsV256(modes?.characterRoutesClearedV256);
  const count = XENO_TRIALS_NEW_CHARACTER_ROUTES_V256.filter(route => files[route.id]?.length === route.chapters.length).length;
  const fr = count === 16 ? 'Appel des huit témoins — ' + message[0] : `Mots retrouvés dans les dossiers Cadence · ${count}/16`;
  const en = count === 16 ? 'Appeal of the Eight Witnesses — ' + message[1] : `Words recovered from the Cadence files · ${count}/16`;
  return { ...current, epilogue: current.epilogue + ' ' + fr, epilogueEn: current.epilogueEn + ' ' + en };
}
