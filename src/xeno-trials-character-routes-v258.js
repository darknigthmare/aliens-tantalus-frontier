import { routeReading as bout, createRouteAuthor, indexRouteSeries } from './xeno-trials-character-route-series.js';
import { XENO_TRIALS_CHARACTER_ROUTES_V257, XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V257,
  getXenoTrialsCharacterRouteViewV257, resolveXenoTrialsCharacterRouteChapterV257 } from './xeno-trials-character-routes-v257.js';

export const XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V258 = XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V257;
const record = createRouteAuthor({
  revision: 258, branch: XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V258, program: ['MANIFESTE', 'MANIFEST'],
  acts: [
    ['I · Contrôle', 'I · Check', 'easy', 120],
    ['II · Empreinte', 'II · Imprint', 'normal', 160],
    ['III · Litige', 'III · Dispute', 'normal', 200],
    ['IV · Arbitrage', 'IV · Ruling', 'hard', 300]
  ]
});

const roster = 'src/xeno-trials-data-v96.js', imports = 'src/enemy-user-imports-v106.js';
const drive = 'src/enemy-drive-imports-v123.js', afe = 'src/enemy-afe2-adaptations-v113.js';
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
const sudden = { ...close, initialHp: 1 };

// Each strand is independent. The written conclusions are derived strictly
// from completed prefixes, so a transfer needs no extra flags or unlocks.
function strand(id, [title, titleEn], [conclusion, conclusionEn], routes) {
  return Object.freeze({ id, title, titleEn, conclusion, conclusionEn,
    routeIds: Object.freeze(routes.map(route => route.id)) });
}

const joeBattle = record({
  id: 'joe-battle', fighterId: 'import-joe-battle', source: 'src/enemy-user-imports-v103.js', sourceWork: 'Working Joe — Battle — Altered',
  label: ['Joe de combat · Les huit lignes', 'Battle Joe · Eight Lines'], channel: ['Les huit paraphes · 01', 'Eight Initials · 01'],
  prologue: ['Après Écho, les deux sœurs montent sur la passerelle du Tantalus. Huit passagers attendent la navette. D’après le manifeste, ils auraient renoncé à leurs places. Le Joe de combat gardait le pupitre.',
    'After Echo the sisters reach the Tantalus bridge. Eight passengers await their shuttle but the manifest lists them as volunteers to stay. The Battle Joe guarded the lectern.'],
  epilogue: ['Le Joe a vu huit mains signer trois feuilles avant l’annonce du pilote. Personne ne pouvait encore connaître la destination.',
    'The Joe saw eight hands sign three sheets before the pilot announced the shuttle. Nobody could have known the destination yet.']
}, [
  bout('runner', 'pursuit', 'tantalus-bridge', close,
    ['Le pupitre', 'Lectern'],
    ['Interceptez le Runner sans spéciaux sur la passerelle.', 'Intercept the Runner on the bridge without specials.'],
    ['Huit lignes portent un nom.', 'Eight lines bear a name.']),
  bout('import-joe-tactical', 'rival-lab', 'xt179-briefing', lock,
    ['La première main', 'First Hand'],
    ['Parez le Joe tactique durant les vingt secondes sans charge.', 'Parry the Tactical Joe for twenty seconds without a ram.'],
    ['La première main signe à six heures.', 'The first hand signs at six.']),
  bout('synth-guard', 'containment', 'xt179-archives', hold,
    ['Le huitième nom', 'Eighth Name'],
    ['Battez le garde ou tenez trente secondes aux archives.', 'Beat the guard or hold the archives for thirty seconds.'],
    ['Le dernier nom arrive à six heures dix.', 'The last name arrives at ten past six.']),
  bout('import-synth-eloise', 'rival-lab', 'xt190-adjudication-vault', duel,
    ['La destination', 'Destination'],
    ['Attendez le recul d’Éloïse pour charger.', 'Ram as Eloise steps back.'],
    ['Le pilote annonce le trajet à sept heures.', 'The pilot announces the route at seven.'])
]);

const joeAlbino = record({
  id: 'joe-albino', fighterId: 'albino-joe', source: roster, sourceWork: 'Working Joe — variante albino',
  label: ['Joe albinos · Le carnet blanc', 'Albino Joe · White Notebook'], channel: ['Les huit paraphes · 02', 'Eight Initials · 02'],
  prologue: ['Dans la reconstitution d’un habitat déserté, un Joe albinos retrouve le carnet de la première passagère. Elle y notait ses heures de quart.',
    'In a deserted habitat simulation an Albino Joe finds the first passenger’s notebook. She kept her shift hours in it.'],
  epilogue: ['Les deux premières signatures validaient une nuit de travail. Une trace de café les relie au cahier de relève.',
    'The first two signatures confirmed a night of work. A coffee stain ties them to the shift book.']
}, [
  bout('user-chameleon', 'rival-lab', 'xt179-colony-habitat', sprint,
    ['Le dortoir', 'Dormitory'],
    ['Acculez le Chameleon en trente secondes.', 'Corner the Chameleon in thirty seconds.'],
    ['Le carnet attend sous une couchette.', 'The notebook lies under a bunk.']),
  bout('albino-runner', 'pursuit', 'xt179-quarters', quick,
    ['Le réveil blanc', 'White Alarm'],
    ['Sans charge, arrêtez le Runner avant la fin des trente secondes.', 'Stop the Runner without a ram within thirty seconds.'],
    ['Le réveil marque la relève.', 'The alarm marks shift change.']),
  bout('import-joe-classic', 'containment', 'xt179-mess', silent,
    ['Le café froid', 'Cold Coffee'],
    ['Sans spéciaux, battez le Joe classique ou tenez trente secondes.', 'Beat the Classic Joe without specials or last thirty seconds.'],
    ['Une auréole traverse les deux noms.', 'A coffee ring crosses both names.']),
  bout('albino-six', 'rival-lab', 'xt179-laboratory', long,
    ['La page blanche', 'White Page'],
    ['Ménagez votre endurance contre Six pendant cette longue manche.', 'Pace your stamina against Six during this long round.'],
    ['Le cahier de relève porte la même tache.', 'The shift book bears the same stain.'])
]);

const synthAlbino = record({
  id: 'synth-albino', fighterId: 'albino-combat-synth', source: roster, sourceWork: 'Synthétique de combat — albino',
  label: ['Synthétique albinos · La main gauche', 'Albino Synth · Left Hand'], channel: ['Les huit paraphes · 03', 'Eight Initials · 03'],
  prologue: ['À la colonie Zeta, le troisième passager écrit de la main gauche depuis un accident. Le synthétique albinos reproduit le geste devant le quatrième signataire.',
    'At Zeta Colony the third passenger has written left-handed since an accident. The Albino Synth reenacts the gesture for the fourth signer.'],
  epilogue: ['La plume a rayé la marge en revenant vers la gauche. Le quatrième passager reconnaît cette rayure sur son reçu de soins.',
    'The pen scratched the margin as it moved left. The fourth passenger recognises that scratch on his treatment receipt.']
}, [
  bout('user-antilope', 'pursuit', 'xt192-purdan-zeta-colony', duel,
    ['La plume', 'Pen Nib'],
    ['Laissez l’Antilope bondir avant votre charge.', 'Let the Antelope leap before your ram.'],
    ['La plume penche à gauche.', 'The pen tilts left.']),
  bout('albino-burster', 'hive', 'xt179-medical', fragile,
    ['Le trait fin', 'Hairline'],
    ['Un point de vie sans spéciaux. Frappez le Burster à la réception.', 'One hit point without specials. Catch the Burster on landing.'],
    ['Un trait traverse la marge.', 'A line crosses the margin.']),
  bout('albino-ravager', 'hive', 'xt179-colony-civic', late,
    ['Le voisin', 'Neighbour'],
    ['Battez le Ravager ou tenez trente secondes. Charge disponible après vingt secondes.', 'Beat the Ravager or last thirty seconds. Ram after twenty seconds.'],
    ['Le voisin reconnaît son reçu.', 'The neighbour recognises his receipt.']),
  bout('albino-crusher', 'containment', 'xt179-colony-security', lock,
    ['Le reçu de soins', 'Care Receipt'],
    ['Évitez le Crusher durant les vingt secondes sans spéciaux.', 'Avoid the Crusher during twenty seconds without specials.'],
    ['Les deux noms validaient des soins.', 'Both names authorised treatment.'])
]);

const joeAcid = record({
  id: 'joe-acid', fighterId: 'acid-joe', source: roster, sourceWork: 'Working Joe — variante acide',
  label: ['Joe acide · Le registre des puits', 'Acid Joe · Well Ledger'], channel: ['Les huit paraphes · 04', 'Eight Initials · 04'],
  prologue: ['Quatre ouvriers de Ryushi réclament leur fiche de rationnement. Un Joe acide descend jusqu’aux pompes pour retrouver le double sous verre.',
    'Four Ryushi workers claim their ration sheet. An Acid Joe goes down to the pumps to retrieve the copy under glass.'],
  epilogue: ['Les quatre derniers noms donnaient droit à quatre bidons d’eau. Le greffe rapproche les trois feuilles du manifeste de la navette.',
    'The last four names entitled their owners to four water cans. The clerk compares all three sheets with the shuttle manifest.']
}, [
  bout('acid-runner', 'pursuit', 'xt192-ryushi-prosperity-wells', close,
    ['Le premier puits', 'First Well'],
    ['Sans spéciaux, parez le Runner à découvert.', 'Parry the Runner in the open without specials.'],
    ['Quatre bidons restent sur place.', 'Four cans remain on site.']),
  bout('acid-lurker', 'hive', 'xt179-planet-caves', sprint,
    ['La craie', 'Chalk'],
    ['Devancez le Lurker en trente secondes.', 'Outpace the Lurker within thirty seconds.'],
    ['Quatre traits comptent les rations.', 'Four marks count the rations.']),
  bout('acid-ravager', 'hive', 'xt193-abyssal-pumps', lockedHold,
    ['La vitre', 'Glass Cover'],
    ['Battez le Ravager ou survivez une minute. Charge après vingt secondes.', 'Beat the Ravager or survive a minute. Ram after twenty seconds.'],
    ['Une vitre protège les noms.', 'A glass cover protects the names.']),
  bout('acid-combat-synth', 'rival-lab', 'xt179-logistics', duel,
    ['Les quatre rations', 'Four Rations'],
    ['Chargez entre deux impulsions du synthétique.', 'Ram between the synthetic’s pulses.'],
    ['La fiche complète les huit signatures.', 'The sheet accounts for all eight signatures.'])
]);

const synthAcid = record({
  id: 'synth-acid', fighterId: 'acid-combat-synth', source: roster, sourceWork: 'Synthétique de combat — variante acide',
  label: ['Synthétique acide · Le moule des sièges', 'Acid Synth · Seat Mould'], channel: ['Le pont des passagers · 01', 'Passenger Deck · 01'],
  prologue: ['Le chef de cabine a fait mouler huit sièges sur mesure. Il en reprend les empreintes dans une ruche simulée avec son synthétique acide.',
    'The purser ordered eight custom seats. He checks their impressions in a simulated hive with his Acid Synth.'],
  epilogue: ['Les empreintes sont intactes. Chaque appuie-tête porte deux étiquettes de réservation superposées.',
    'The impressions are intact. Each headrest has two reservation labels pasted one over the other.']
}, [
  bout('burster', 'hive', 'hive-vault', duel,
    ['La paroi souple', 'Soft Wall'],
    ['Gardez le Burster à portée de votre impulsion.', 'Keep the Burster within pulse range.'],
    ['La résine garde huit creux.', 'Resin holds eight impressions.']),
  bout('prowler', 'pursuit', 'xt192-lv426-atmosphere-hive', quick,
    ['La couture', 'Seam'],
    ['Sans spéciaux, interceptez le Prowler en trente secondes.', 'Intercept the Prowler within thirty seconds without specials.'],
    ['Un fil dépasse du premier appuie-tête.', 'A thread sticks out of the first headrest.']),
  bout('acid-boiler', 'rival-lab', 'xt192-cold-forge-containment', silent,
    ['La colle', 'Adhesive'],
    ['Sans impulsion, battez le Boiler ou tenez trente secondes.', 'Beat the Boiler without pulses or last thirty seconds.'],
    ['La colle retient deux papiers.', 'The glue holds two slips.']),
  bout('acid-queen', 'hive', 'xt179-bioforge', lock,
    ['La double étiquette', 'Double Label'],
    ['Contenez la Reine avant le retour des impulsions à vingt secondes.', 'Hold the Queen off until pulses return at twenty seconds.'],
    ['Deux noms se partagent chaque place.', 'Two names share every seat.'])
]);

const joeCryo = record({
  id: 'joe-cryo', fighterId: 'cryo-joe', source: roster, sourceWork: 'Working Joe — variante cryo',
  label: ['Joe cryo · Le réveil anticipé', 'Cryo Joe · Early Wake Call'], channel: ['Le pont des passagers · 02', 'Passenger Deck · 02'],
  prologue: ['En orbite autour de Sphacteria, huit voyageurs sortent de stase pour un vol déjà complet. Le Joe cryo reprend sa ronde autour des caissons.',
    'In orbit over Sphacteria eight travellers wake for an already full flight. The Cryo Joe retraces his rounds past the pods.'],
  epilogue: ['Le réveil collectif vient du bureau des ventes. Huit acheteurs ont payé avant même de sortir de stase.',
    'The group wake call came from the sales desk. Eight buyers paid before they even left stasis.']
}, [
  bout('cryo-runner', 'pursuit', 'xt192-sphacteria-dead-orbit', rush,
    ['L’orbite muette', 'Silent Orbit'],
    ['Parez le Runner avant les dix dernières secondes avec charge.', 'Parry the Runner until the final ten seconds with ram enabled.'],
    ['Un ordre de réveil arrive du quai.', 'A wake order arrives from the dock.']),
  bout('cryo-monica', 'pursuit', 'xt193-hibernation-ring', duel,
    ['Le voyant bleu', 'Blue Lamp'],
    ['Chargez Monica après son premier assaut.', 'Ram Monica after her opening attack.'],
    ['Huit voyants virent au bleu.', 'Eight lamps turn blue.']),
  bout('cryo-crusher', 'containment', 'xt192-renaissance-cryo-chamber', hold,
    ['Le givre', 'Frost'],
    ['Battez le Crusher ou tenez trente secondes entre les caissons.', 'Beat the Crusher or hold between pods for thirty seconds.'],
    ['Les reçus précèdent le dégel.', 'The receipts predate the thaw.']),
  bout('cryo-combat-synth', 'rival-lab', 'xt179-cryo', close,
    ['Le bon de réveil', 'Wake Order'],
    ['Sans charge, approchez le synthétique entre ses frappes.', 'Close on the synthetic between strikes without a ram.'],
    ['Le bureau des ventes signe l’ordre.', 'The sales desk signed the order.'])
]);

const synthCryo = record({
  id: 'synth-cryo', fighterId: 'cryo-combat-synth', source: roster, sourceWork: 'Synthétique de combat — variante cryo',
  label: ['Synthétique cryo · Les numéros bis', 'Cryo Synth · Duplicate Numbers'], channel: ['Le pont des passagers · 03', 'Passenger Deck · 03'],
  prologue: ['La passerelle du Maginot a reçu deux listes d’embarquement. Un synthétique cryo protège la copie qui devait disparaître au dégel.',
    'The Maginot bridge received two boarding lists. A Cryo Synth guards the copy due to disappear at thaw.'],
  epilogue: ['Les numéros des deux listes se recouvrent exactement. La seconde porte le cachet d’un salon réservé aux cadres.',
    'Seat numbers match exactly across both lists. The second bears the stamp of an executive lounge.']
}, [
  bout('import-game-afe2-warden', 'hive', 'xt192-maginot-bridge', duel,
    ['Le premier tirage', 'First Print'],
    ['Repoussez le Warden avec une impulsion à mi-distance.', 'Push the Warden back with a mid-range pulse.'],
    ['Le premier tirage compte huit places.', 'The first print lists eight seats.']),
  bout('cryo-ripper-queen', 'hive', 'xt192-maginot-specimen-hold', close,
    ['La soute froide', 'Cold Hold'],
    ['Sans spéciaux, restez hors de portée de la Reine.', 'Stay outside the Queen’s reach without specials.'],
    ['Une copie attend dans la soute.', 'A copy waits in the hold.']),
  bout('cryo-pale-hunter', 'hive', 'xt193-polar-operations', late,
    ['La superposition', 'Overlay'],
    ['Battez le chasseur ou tenez trente secondes. Impulsion après vingt secondes.', 'Beat the hunter or last thirty seconds. Pulse after twenty seconds.'],
    ['Les huit numéros coïncident.', 'All eight numbers line up.']),
  bout('import-game-afe-synth-warden', 'rival-lab', 'xt193-orbital-concourse', sudden,
    ['Le salon privé', 'Private Lounge'],
    ['Un point de vie chacun, sans spéciaux. Faites manquer le Warden puis ripostez.', 'One hit point each, no specials. Bait the Warden into a miss, then counter.'],
    ['Un cachet réserve les places aux cadres.', 'A stamp reserves the seats for executives.'])
]);

const bombardierAfe2 = record({
  id: 'bombardier-afe2', fighterId: 'afe2-bombardier', source: afe, sourceWork: 'Bombardier — interprétation',
  label: ['Bombardier AFE2 · La balise du quai', 'AFE2 Bombardier · Dock Beacon'], channel: ['Le pont des passagers · 04', 'Passenger Deck · 04'],
  prologue: ['Le Bombardier du service au sol doit relayer l’appel aux passagers. Deux files se forment sur la même fréquence.',
    'The ground crew’s Bombardier must relay the boarding call. Two queues form on the same frequency.'],
  epilogue: ['Seize personnes répondent aux huit appels. Les deux sœurs demandent au chef de cabine de réunir les files devant la passerelle.',
    'Sixteen people answer eight calls. The sisters ask the purser to bring both queues to the ramp.']
}, [
  bout('drive-v123-afe-runner', 'pursuit', 'planet-surface', sprint,
    ['La plaine', 'Open Plain'],
    ['Coupez l’élan du Runner dans les trente secondes.', 'Break the Runner’s momentum within thirty seconds.'],
    ['Un premier groupe rejoint la balise.', 'One group reaches the beacon.']),
  bout('import-game-afe2-harbinger', 'hive', 'xt192-katanga-refinery', lock,
    ['Le second appel', 'Second Call'],
    ['Gardez le Harbinger loin de vous pendant les vingt secondes sans impulsion.', 'Hold the Harbinger off for twenty seconds without pulses.'],
    ['La raffinerie relaie le même appel.', 'The refinery relays the same call.']),
  bout('import-game-afe2-bulwark', 'containment', 'xt192-endeavor-hangar', silent,
    ['Les deux files', 'Two Queues'],
    ['Sans spéciaux, battez le Bulwark ou tenez trente secondes.', 'Beat the Bulwark without specials or last thirty seconds.'],
    ['Une seconde file sort du hangar.', 'A second queue leaves the hangar.']),
  bout('import-game-afe2-exploder', 'hive', 'xt179-planet-evac', duel,
    ['Le compte exact', 'Headcount'],
    ['Écartez l’Exploder avec une impulsion avant sa charge.', 'Push the Exploder back with a pulse before its charge.'],
    ['Seize voyageurs présentent huit numéros.', 'Sixteen travellers present eight numbers.'])
]);

const joeHazard = record({
  id: 'joe-hazard', fighterId: 'drive-v123-game-working-joe-hazard', source: drive, sourceWork: 'Working Joe — combinaison de protection — Altered',
  label: ['Joe de protection · La quarantaine levée', 'Hazard Joe · Quarantine Lifted'], channel: ['Le dernier départ · 01', 'Final Departure · 01'],
  prologue: ['La direction invoque la quarantaine d’Epsilon pour interdire un second départ. Le Joe de protection reprend le circuit de contrôle du sas.',
    'Management cites the Epsilon quarantine to forbid a second departure. The Hazard Joe retraces the airlock inspection.'],
  epilogue: ['La quarantaine a pris fin la veille. Le médecin du quai autorise une seconde rotation dès le retour du pilote.',
    'Quarantine ended yesterday. The dock medic clears another flight as soon as the pilot returns.']
}, [
  bout('synth-containment', 'containment', 'xt192-epsilon-station', close,
    ['Le sas jaune', 'Yellow Airlock'],
    ['Sans charge, reprenez le sas au synthétique de confinement.', 'Take back the airlock from the containment synthetic without a ram.'],
    ['Le sas porte un visa vert.', 'The airlock bears a green stamp.']),
  bout('import-game-dd-synthetic', 'containment', 'xt179-quarantine', duel,
    ['Le médecin', 'Dock Medic'],
    ['Parez le synthétique avant de charger à courte portée.', 'Parry the synthetic before ramming up close.'],
    ['Le médecin confirme la date.', 'The medic confirms the date.']),
  bout('armored-joe', 'containment', 'xt179-synthetic-bay', hold,
    ['La relève des Joe', 'Joe Shift Change'],
    ['Battez le Joe blindé ou tenez trente secondes.', 'Beat the Armoured Joe or hold for thirty seconds.'],
    ['Le quart précédent a rouvert le sas.', 'The previous shift reopened the airlock.']),
  bout('import-joe-hazmat', 'containment', 'xt192-sevastopol-reactor-nest', long,
    ['Le certificat', 'Certificate'],
    ['Économisez votre endurance contre le Joe Hazmat pendant la longue manche.', 'Conserve stamina against the Hazmat Joe during the long round.'],
    ['Un second vol reçoit son visa.', 'Another flight receives clearance.'])
]);

const engineerBattle = record({
  id: 'engineer-battle', fighterId: 'import-engineer-battlesuit', source: imports, sourceWork: 'Engineer — Armure de bataille — adaptation',
  label: ['Engineer de bataille · Le contrat gravé', 'Battle Suit Engineer · Etched Contract'], channel: ['Le dernier départ · 02', 'Final Departure · 02'],
  prologue: ['Les deux sœurs engagent un Engineer de bataille pour défendre le droit de consulter la plaque du contrat. Un cadre en masque la dernière ligne.',
    'The sisters enter a Battle Suit Engineer for the right to inspect the contract plate. An executive covers its final line.'],
  epilogue: ['Une gravure prévoit le retour à vide de la navette. La dernière ligne oblige le prestataire à reprendre les passagers en attente.',
    'An inscription schedules the shuttle’s empty return. The last line obliges the carrier to collect waiting passengers.']
}, [
  bout('import-engineer-respirator', 'containment', 'xt192-lv223-ampule-chamber', lock,
    ['La plaque', 'Contract Plate'],
    ['Contenez le porteur du respirateur pendant les vingt secondes sans charge.', 'Hold off the respirator wearer for twenty seconds without a ram.'],
    ['Un sceau protège le contrat.', 'A seal protects the contract.']),
  bout('import-engineer-behemotsuit', 'containment', 'xt192-lv895-engineer-ruins', duel,
    ['Le poids du sceau', 'Weight of the Seal'],
    ['Laissez le Behemot s’engager avant votre riposte.', 'Wait for the Behemot to commit before countering.'],
    ['Le sceau libère la plaque.', 'The seal releases the plate.']),
  bout('import-engineer-woman', 'containment', 'xt192-lv223-orrery', silent,
    ['La trajectoire', 'Flight Path'],
    ['Sans spéciaux, battez l’Ingénieure ou restez en vie trente secondes.', 'Beat the Engineer without specials or survive thirty seconds.'],
    ['Le retour est déjà payé.', 'The return is already paid for.']),
  bout('import-engineer-wararmor', 'rival-lab', 'xt192-planet4-necropolis', sprint,
    ['La dernière ligne', 'Last Line'],
    ['Débordez l’armure de guerre en trente secondes.', 'Outflank the war armour within thirty seconds.'],
    ['Le contrat garantit la reprise des passagers.', 'The contract guarantees another pickup.'])
]);

const jockeyOriginal = record({
  id: 'jockey-original', fighterId: 'import-engineer-original-space-jokey-variant', source: imports, sourceWork: 'Engineer — Space Jockey Original Variant — adaptation',
  label: ['Space Jockey originel · Le fauteuil témoin', 'Original Space Jockey · Witness Chair'], channel: ['Le dernier départ · 03', 'Final Departure · 03'],
  prologue: ['Le pilote affirme que son siège ne supportera pas deux rotations. MIRE rappelle le modèle originel du fauteuil pour comparer les temps de repos.',
    'The pilot claims his chair cannot handle two trips. MIRE recalls the original chair model to compare rest periods.'],
  epilogue: ['Le repos requis tient dans l’intervalle de chargement. Le pilote reconnaît son propre paraphe au bas de la fiche d’essai.',
    'The required rest fits within the loading interval. The pilot recognises his initials at the foot of the test sheet.']
}, [
  bout('import-engineer-spacejokey', 'containment', 'xt192-lv426-derelict-pilot', close,
    ['Le premier siège', 'First Seat'],
    ['Sans spéciaux, forcez le pilote rival à reculer.', 'Force the rival pilot back without specials.'],
    ['Le fauteuil enregistre un premier trajet.', 'The chair logs one trip.']),
  bout('import-xeno-spacejokeygiant', 'hive', 'xt193-basalt-survey-vault', quick,
    ['Le sablier', 'Hourglass'],
    ['Sans charge, prenez l’avantage sur le géant en trente secondes.', 'Gain a lead over the giant without a ram in thirty seconds.'],
    ['Le sablier mesure le repos.', 'The hourglass measures the rest.']),
  bout('import-engineer-ceremonialsuit', 'containment', 'xt192-bg386-pyramid', lockedHold,
    ['Le temps de chargement', 'Loading Time'],
    ['Battez le modèle cérémoniel ou tenez une minute. Charge après vingt secondes.', 'Beat the ceremonial model or last a minute. Ram after twenty seconds.'],
    ['Le repos finit avant le chargement.', 'Rest ends before loading finishes.']),
  bout('drive-v123-creature-prometheus-engineer-biosuit', 'containment', 'xt196-bouvet-pyramid-entrance', duel,
    ['La fiche d’essai', 'Test Sheet'],
    ['Interceptez la combinaison biologique avec une charge courte.', 'Intercept the biosuit with a short ram.'],
    ['Le pilote reconnaît son paraphe.', 'The pilot recognises his initials.'])
]);

const engineerChair = record({
  id: 'engineer-chair', fighterId: 'drive-v123-prometheus-engineer-chair-suit-v16', source: drive, sourceWork: 'Engineer — Combinaison de pilotage — Altered',
  label: ['Engineer de pilotage · Le retour à Orsay', 'Pilot Engineer · Return to Orsay'], channel: ['Le dernier départ · 04', 'Final Departure · 04'],
  prologue: ['Le quai propose deux rotations au lieu de départager les passagers par un dernier pari. L’Engineer de pilotage doit faire valider les deux trajets dans ARBITER.',
    'The dock proposes two flights in place of one last wager over the seats. The Pilot Engineer must get ARBITER to approve both journeys.'],
  epilogue: ['Les deux sœurs attendent le retour à Orsay. La porte s’ouvre devant les huit voyageurs restants et le pilote compte chaque personne à voix haute.',
    'The sisters await the return to Orsay. The door opens for the eight remaining travellers and the pilot counts each person aloud.']
}, [
  bout('import-engineer-suit-open', 'containment', 'xt194-prometheus-medpod', duel,
    ['La première liste', 'First List'],
    ['Parez l’Engineer à visage découvert avant de charger.', 'Parry the Open Suit Engineer before ramming.'],
    ['Les huit premiers voyageurs embarquent.', 'The first eight travellers board.']),
  bout('import-engineer-mala-kak', 'containment', 'xt192-ataegina-mountain-hold', lock,
    ['La route haute', 'High Route'],
    ['Restez hors de portée du Mala’kak durant les vingt secondes sans spéciaux.', 'Stay beyond the Mala’kak’s reach during twenty seconds without specials.'],
    ['La navette atteint sa destination.', 'The shuttle reaches its destination.']),
  bout('import-engineer-armorsuit', 'containment', 'xt193-freight-flight-deck', late,
    ['Le retour à vide', 'Empty Return'],
    ['Battez le modèle en armure ou tenez trente secondes. Charge après vingt secondes.', 'Beat the armoured model or last thirty seconds. Ram after twenty seconds.'],
    ['Le pilote revient à vide.', 'The pilot returns empty.']),
  bout('import-joe-battle', 'containment', 'xt254-orsay', long,
    ['La porte d’Orsay', 'Orsay Gate'],
    ['Gardez de l’endurance pour le dernier échange contre le Joe de combat.', 'Save stamina for the final exchange with the Battle Joe.'],
    ['Le second groupe franchit la porte.', 'The second group crosses the gate.'])
]);

export const XENO_TRIALS_NEW_CHARACTER_ROUTES_V258 = Object.freeze([
  joeBattle, joeAlbino, synthAlbino, joeAcid,
  synthAcid, joeCryo, synthCryo, bombardierAfe2,
  joeHazard, engineerBattle, jockeyOriginal, engineerChair
]);
export const XENO_TRIALS_CHARACTER_ROUTES_V258 = Object.freeze([
  ...XENO_TRIALS_CHARACTER_ROUTES_V257, ...XENO_TRIALS_NEW_CHARACTER_ROUTES_V258
]);
export const XENO_TRIALS_MANIFEST_GROUPS_V258 = Object.freeze([
  strand('signatures', ['Les huit paraphes', 'Eight Initials'],
    ['Huit personnes ont signé pour le travail, les soins ou l’eau. ARBITER a copié leurs signatures au bas d’une renonciation à leurs places.',
      'Eight people signed for work, care or water. ARBITER copied their signatures onto a waiver surrendering their seats.'],
    XENO_TRIALS_NEW_CHARACTER_ROUTES_V258.slice(0, 4)),
  strand('boarding', ['Le pont des passagers', 'Passenger Deck'],
    ['Les huit sièges ont été vendus une seconde fois. Le chef de cabine convoque les nouveaux titulaires devant les huit premiers passagers.',
      'All eight seats were sold twice. The purser calls the new holders before the first eight passengers.'],
    XENO_TRIALS_NEW_CHARACTER_ROUTES_V258.slice(4, 8)),
  strand('departure', ['Le dernier départ', 'Final Departure'],
    ['Une seconde rotation figure au contrat. Les deux groupes embarquent à tour de rôle. Les deux sœurs gardent une copie du manifeste à terre.',
      'The contract provides for a second trip. Both groups board in turn. The sisters keep a copy of the manifest on the ground.'],
    XENO_TRIALS_NEW_CHARACTER_ROUTES_V258.slice(8, 12))
]);

export const XENO_TRIALS_CHARACTER_ROUTE_SERIES_V258 = indexRouteSeries({
  branch: XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V258, key: 'characterRoutesClearedV258',
  additions: XENO_TRIALS_NEW_CHARACTER_ROUTES_V258, previousView: getXenoTrialsCharacterRouteViewV257,
  previousChapter: resolveXenoTrialsCharacterRouteChapterV257
});
export const {
  clears: normalizeXenoTrialsCharacterRouteClearsV258,
  chapter: resolveXenoTrialsCharacterRouteChapterV258
} = XENO_TRIALS_CHARACTER_ROUTE_SERIES_V258;
export function getXenoTrialsCharacterRouteViewV258(id, modes) {
  const current = XENO_TRIALS_CHARACTER_ROUTE_SERIES_V258.view(id, modes);
  if (!current?.completed) return current;
  const group = XENO_TRIALS_MANIFEST_GROUPS_V258.find(item => item.routeIds.includes(id));
  if (!group) return current;
  const files = normalizeXenoTrialsCharacterRouteClearsV258(modes?.characterRoutesClearedV258);
  const count = group.routeIds.filter(routeId => files[routeId]?.length === current.chapters.length).length;
  const complete = count === group.routeIds.length;
  const indicator = `${count}/${group.routeIds.length}`;
  return { ...current,
    epilogue: current.epilogue + ' ' + (complete ? group.conclusion : group.title + ' · ' + indicator),
    epilogueEn: current.epilogueEn + ' ' + (complete ? group.conclusionEn : group.titleEn + ' · ' + indicator)
  };
}
