import { routeReading as bout } from './xeno-trials-character-route-series.js';

const imports = 'src/enemy-user-imports-v106.js', drive = 'src/enemy-drive-imports-v123.js';
const operator = (id, source, sourceWork) => ({ id, fighterId: id, source, sourceWork });
const duel = { timeLimitSeconds: 60 }, sprint = { timeLimitSeconds: 30 }, long = { timeLimitSeconds: 99 };
const close = { ...duel, noSpecial: true }, quick = { ...sprint, noSpecial: true };
const lock = { timeLimitSeconds: 75, specialLockSeconds: 20 }, rush = { ...sprint, specialLockSeconds: 20 };
const hold = { ...sprint, goal: 'survive' }, silent = { ...hold, noSpecial: true };
const late = { ...hold, specialLockSeconds: 20 }, watch = { ...duel, goal: 'survive' };
const fragile = { ...quick, initialHp: 1 }, sudden = { ...close, initialHp: 1 };

// The eight passengers gave the pilot a single mandate. Each simulation tests
// a different piece of evidence about the extra line on the company copy.
export function relayD(record) {
  return [
    record({
      ...operator('user-flesh-experiment', 'src/xeno-trials-user-admissions-v105.js', 'Expérience Flesh · 59'),
      label: ['Flesh · La main gauche', 'Flesh · Left Hand'], channel: ['Soins de quai', 'Dock clinic'],
      prologue: ['À bord du Tantalus, Inès ouvre sa copie du Manifeste. Elle reconnaît sa signature à droite. Ce matin-là, elle avait pourtant le bras droit en écharpe.',
        'Aboard Tantalus, Inès opens her copy of the Manifest. Her signature sits on the right. That morning her right arm was in a sling.'],
      epilogue: ['Inès signe de la gauche devant la greffière. Le tracé correspond au choix de la navette. Celui qui cède ses droits vient de sa fiche médicale.',
        'Inès signs left-handed in front of the clerk. It matches her shuttle vote. The mark assigning her rights came from her medical chart.']
    }, [
      bout('runner', 'pursuit', 'xt196-nostromo-infirmary', quick,
        ['Le poignet bandé', 'Bound Wrist'],
        ['Coupez la course du Runner avec un coup léger. Les charges sont coupées.', 'Stop the Runner with a light strike. Rams are offline.'],
        ['Le registre des soins place Inès au dispensaire avant le vote.', 'The treatment log puts Inès in the clinic before the vote.']),
      bout('synth-guard', 'containment', 'xt179-medical', lock,
        ['Stylet de prêt', 'Borrowed Stylus'],
        ['Gardez vos distances vingt secondes avant de charger le garde.', 'Keep your distance for twenty seconds before ramming the guard.'],
        ['Le stylet du lit six portait une dragonne à gauche.', 'Bed six had a stylus with a left wrist loop.']),
      bout('boiler', 'hive', 'xt194-prometheus-medpod', hold,
        ['Sous le verre', 'Under Glass'],
        ['Évitez les flaques du Boiler pendant trente secondes.', 'Stay clear of Boiler pools for thirty seconds.'],
        ['Sous la vitre du lecteur, un deuxième capteur copiait les gestes.', 'A second sensor beneath the reader glass copied hand movements.']),
      bout('import-synth-eloise', 'rival-lab', 'xt193-triage-pavilion', duel,
        ['La courbe du S', 'Curve of the S'],
        ['Approchez Éloïse après sa salve et frappez à portée courte.', 'Move in after Eloise fires and hit at close range.'],
        ['Le S de la cession a la même hésitation que celui du dossier de soins.', 'The S on the transfer pauses exactly where it does on the medical chart.'])
    ]),
    record({
      ...operator('import-alien-king-from-alien-extemrination', imports, 'Alien King · Extermination'),
      label: ['King · Courant de secours', 'King · Backup Power'], channel: ['Circuit des isoloirs', 'Polling circuit'],
      prologue: ['Le témoin du scrutin se rappelle un noir complet. Sur la bande remise par les cadres, les huit voyants restent allumés. MIRE peut dater la panne.',
        'A poll witness remembers a blackout. On the executives’ recording all eight lamps stay lit. MIRE can date the outage.'],
      epilogue: ['Le groupe de secours alimentait la cabine du pilote. Pendant la coupure, seul son pupitre pouvait encore écrire dans le procès-verbal.',
        'The backup generator fed the pilot’s cabin. During the outage only that console could still write to the minutes.']
    }, [
      bout('synth-trooper', 'rival-lab', 'reactor-ring', lock,
        ['Le relais chaud', 'Hot Relay'],
        ['Passez la première rafale en garde. La charge revient au bout de vingt secondes.', 'Block the first volley. Your ram comes back after twenty seconds.'],
        ['Le disjoncteur du pont a sauté au septième bulletin.', 'The deck breaker tripped on ballot seven.']),
      bout('acid-lurker', 'hive', 'xt179-ship-engineering', close,
        ['Deux départs', 'Twin Feeds'],
        ['Sans spécial, exploitez votre allonge contre le rôdeur acide.', 'Use your reach against the acid lurker while specials are off.'],
        ['Deux départs distincts alimentent les lampes et les lecteurs.', 'Separate feeds serve the lights and the readers.']),
      bout('armored-runner', 'pursuit', 'xt179-life-support', silent,
        ['La roue libre', 'Coasting Fan'],
        ['Tenez trente secondes au contact du Runner blindé sans charger.', 'Hold out for thirty seconds against the armored Runner without ramming.'],
        ['La ventilation ralentit sur la bande sonore pendant onze secondes.', 'Fan noise drops for eleven seconds on the recording.']),
      bout('import-joe-battle', 'containment', 'xt196-nostromo-bridge', long,
        ['Le seul clavier', 'One Live Keyboard'],
        ['Attirez le Joe dans le vide puis punissez sa récupération.', 'Make the Joe miss and punish his recovery.'],
        ['La cession porte une heure comprise dans ces onze secondes.', 'The transfer falls inside those eleven seconds.'])
    ]),
    record({
      ...operator('import-green-alien-king', imports, 'Alien King · Green'),
      label: ['King vert · Le cachet', 'Green King · The Seal'], channel: ['Bureau des visas', 'Seal office'],
      prologue: ['La présidente dépose deux feuilles sur la table. Un même cachet vert valide le vote et le transfert. Le service des visas jure avoir détruit cette matrice.',
        'The chair lays out two sheets. The same green seal validates both vote and transfer. The seal office swears it destroyed that die.'],
      epilogue: ['Le cachet du vote laisse un relief. Celui de la cession est une photographie. La greffière fait circuler les deux feuilles sous une lampe rasante.',
        'The voting seal leaves an impression. The transfer bears a photograph. The clerk passes both sheets around under a low light.']
    }, [
      bout('mire-v209-neomorph', 'pursuit', 'xt196-renaissance-laboratory', duel,
        ['Pigment de contrôle', 'Control Pigment'],
        ['Balayez le Néomorphe quand il entre à portée de queue.', 'Sweep the Neomorph as it enters tail range.'],
        ['Le vert du scrutin contient des grains de cuivre.', 'The voting ink contains copper flecks.']),
      bout('import-joe-classic', 'containment', 'xt179-workshop', fragile,
        ['Dent manquante', 'Missing Tooth'],
        ['Un seul PV chacun. Interceptez le premier pas du Joe sans spécial.', 'One HP each. Catch the Joe’s first step without specials.'],
        ['Une dent cassée marque la matrice du vaisseau.', 'A broken tooth marks the edge of the ship’s die.']),
      bout('cryo-boiler', 'rival-lab', 'xt193-casting-floor', late,
        ['Sous la presse', 'Under the Press'],
        ['Survivez trente secondes. Réservez le balayage aux dix dernières.', 'Survive thirty seconds. Save the sweep for the final ten.'],
        ['Le défaut revient deux fois sur la feuille du conseil.', 'The flaw appears twice on the council sheet.']),
      bout('grid', 'hive', 'xt190-evidence-stack', sprint,
        ['Ombre portée', 'Cast Shadow'],
        ['En trente secondes, forcez Grid à reculer puis fermez la distance.', 'Drive Grid back and close the gap within thirty seconds.'],
        ['Sur la copie verte, même le papier porte une ombre imprimée.', 'Even the paper casts a printed shadow on the green copy.'])
    ]),
    record({
      ...operator('import-xeno-gorillaxeno', imports, 'Gorilla Xeno'),
      label: ['Gorilla · La pesée', 'Gorilla · Weigh-In'], channel: ['Balance du fret', 'Freight scale'],
      prologue: ['Le coffre des bulletins arrive au quai de nuit avec un kilo de trop. Le manutentionnaire propose une expérience. « Rejouez ma tournée, arrêt par arrêt. »',
        'The ballot chest reaches the night dock a kilo overweight. The handler suggests an experiment. “Run my shift again, stop by stop.”'],
      epilogue: ['Une plaque de délégation a voyagé sous le double fond. Le manutentionnaire la remet au juge avec le ticket de pesée signé au départ.',
        'A proxy plate travelled beneath a false floor. The handler gives it to the judge with the weight slip signed at departure.']
    }, [
      bout('albino-joe', 'containment', 'xt254-orsay', sprint,
        ['Le zéro du quai', 'Dockside Zero'],
        ['Poussez le Joe albinos hors du centre avant la fin des trente secondes.', 'Drive the albino Joe out of the center within thirty seconds.'],
        ['Le plateau vide affiche bien zéro.', 'The empty scale reads zero.']),
      bout('armored-ripper', 'pursuit', 'xt179-vehicle-bay', rush,
        ['Chariot onze', 'Trolley Eleven'],
        ['Parez les griffes du Ripper avant le retour des charges à vingt secondes.', 'Parry the Ripper’s claws until rams return at twenty seconds.'],
        ['La roue onze grince entre la cabine et le monte-charge.', 'Wheel eleven squeaks between the booth and the freight lift.']),
      bout('user-green-dome', 'hive', 'tantalus-cargo', watch,
        ['Une minute de manutention', 'One Minute of Handling'],
        ['Gardez le centre une minute ou battez le dôme vert plus tôt.', 'Hold the center for a minute or defeat the green dome early.'],
        ['Un arrêt de service suffit à dévisser le socle.', 'One service stop is long enough to unscrew the base.']),
      bout('synth-enforcer', 'rival-lab', 'xt193-freight-flight-deck', close,
        ['La tare réelle', 'True Tare'],
        ['Restez au corps à corps avec le synthétique. Aucun spécial.', 'Stay close to the enforcer. No specials.'],
        ['Le poids de la plaque explique exactement le kilo supplémentaire.', 'The plate accounts for the extra kilo exactly.'])
    ]),
    record({
      ...operator('import-xeno-kingrogue', imports, 'Rogue · King'),
      label: ['Rogue · Le mandataire', 'Rogue · The Proxy'], channel: ['Recours de quart', 'Shift appeal'],
      prologue: ['Le pilote avait promis de lire les huit noms à la radio. Un cadre lui attribue maintenant huit procurations. Rogue affronte les gardiens du canal public.',
        'The pilot promised to read eight names over the radio. An executive now credits him with eight proxies. Rogue faces the keepers of the public channel.'],
      epilogue: ['« Je pouvais parler pour eux jusqu’au décollage. » Le pilote pose son casque. Le formulaire vendu par le conseil promettait ses services à vie.',
        '“I could speak for them until takeoff.” The pilot sets down his headset. The form sold by the council pledged his services for life.']
    }, [
      bout('warrior', 'hive', 'xt196-hadleys-hope-operations', close,
        ['La consigne radio', 'Radio Orders'],
        ['Bloquez le Warrior et répondez au poing, queue désactivée.', 'Block the Warrior and answer with a punch while tail specials are off.'],
        ['La radio donne au pilote la parole pour un seul appel.', 'The radio grants the pilot the floor for one roll call.']),
      bout('import-engineer-ceremonialsuit', 'containment', 'xt179-briefing', hold,
        ['Un tour de parole', 'A Turn to Speak'],
        ['Tenez trente secondes face à la tenue de cérémonie.', 'Last thirty seconds against the ceremonial suit.'],
        ['La présidente précise que chaque passager peut corriger son nom.', 'The chair says each passenger can correct their name.']),
      bout('synth-sniper', 'rival-lab', 'xt179-sensors', lock,
        ['À portée du micro', 'Within Mic Range'],
        ['Avancez derrière la garde durant le verrouillage de vingt secondes.', 'Advance behind your guard during the twenty-second lockout.'],
        ['Le micro du pilote se coupe aussitôt le huitième nom prononcé.', 'The pilot’s mic cuts out immediately after the eighth name.']),
      bout('mire-v209-six', 'pursuit', 'xt190-adjudication-vault', duel,
        ['Clause perpétuelle', 'In Perpetuity'],
        ['Repoussez Six de la queue quand elle tente de vous dépasser.', 'Push Six back with your tail as she tries to cross over.'],
        ['La durée illimitée vient des conditions de vente du conseil.', 'The unlimited term came from the council’s sales agreement.'])
    ]),
    record({
      ...operator('import-xeno-spacejokeygiant', imports, 'Xeno Space Jockey · Giant'),
      label: ['Géant · L’ordre des choix', 'Giant · Ballot Order'], channel: ['Cartes de cabine', 'Cabin cards'],
      prologue: ['À la huitième place, Lio lit le bulletin en braille. Sa carte place le retour en tête. L’écran du personnel place la cession au même endroit.',
        'In seat eight, Lio reads a braille ballot. His card lists return first. The staff screen puts the transfer in that position.'],
      epilogue: ['Lio aligne les cartes sur leur encoche. Le repère tactile est intact. Sur le terminal du conseil, un cadre avait changé la légende du premier choix.',
        'Lio aligns the notches on the cards. The tactile guide is intact. An executive had relabelled the first option on the council terminal.']
    }, [
      bout('user-skeletal-quadruped', 'pursuit', 'xt196-fiorina-evac-shore', long,
        ['Le bord chanfreiné', 'Bevelled Edge'],
        ['Prenez le temps de lire la course du quadrupède avant de balayer.', 'Read the quadruped’s run before sweeping. There is time.'],
        ['Le coin biseauté désigne le haut du bulletin.', 'The bevelled corner marks the top of the ballot.']),
      bout('user-chameleon', 'rival-lab', 'xt192-lv426-derelict-pilot', quick,
        ['Le relief', 'Raised Dots'],
        ['Visez bas contre le Caméléon. Trente secondes sans spécial.', 'Aim low against Chameleon. Thirty seconds without specials.'],
        ['Le premier mot en relief signifie « retour ».', 'The first raised word means “return”.']),
      bout('user-raised-crest', 'hive', 'xt192-lv223-orrery', silent,
        ['Lecture croisée', 'Cross Reading'],
        ['Survivez trente secondes aux assauts de la crête sans balayage spécial.', 'Survive the crest’s attacks for thirty seconds without a special sweep.'],
        ['Deux lecteurs indépendants annoncent le même mot.', 'Two independent readers announce the same word.']),
      bout('import-engineer-mala-kak', 'containment', 'xt179-colony-civic', lock,
        ['La légende mobile', 'Shifting Legend'],
        ['Laissez le Mala’kak attaquer le premier. Les spéciaux reviennent après vingt secondes.', 'Let the Mala’kak strike first. Specials return after twenty seconds.'],
        ['L’écran a changé de légende au passage en mode direction.', 'The labels changed when the screen entered executive mode.'])
    ]),
    record({
      ...operator('import-game-afe2-exploder', imports, 'Exploder · AFE2'),
      label: ['Exploder · Les cendres', 'Exploder · Ashes'], channel: ['Rebut confidentiel', 'Secure disposal'],
      prologue: ['Les archives ont brûlé après le débarquement. Une employée des déchets présente trois sacs de cendres et demande pourquoi le quatrième manque à l’appel.',
        'The archives burned after landing. A waste clerk presents three bags of ash and asks what happened to the fourth.'],
      epilogue: ['Le quatrième sac contenait la liste des refus. Une opératrice l’avait sorti du circuit pour conserver les preuves. Elle accepte de témoigner sous son nom.',
        'The fourth bag held the list of refusals. An operator diverted it to save the evidence. She agrees to testify under her own name.']
    }, [
      bout('import-game-dd-synthetic', 'containment', 'xt192-fury161-leadworks', duel,
        ['Coton ignifugé', 'Fireproof Cotton'],
        ['Écartez le synthétique avec une frappe lourde avant de revenir au contact.', 'Knock the synthetic away with a heavy blow before closing again.'],
        ['Un fil du sac quatre subsiste sur le convoyeur.', 'A thread from bag four remains on the conveyor.']),
      bout('cryo-runner', 'pursuit', 'xt179-colony-utility', sprint,
        ['Le chariot froid', 'Cold Cart'],
        ['Interceptez le Runner cryo avant sa seconde accélération. Chrono de trente secondes.', 'Intercept the cryo Runner before its next rush. Thirty seconds on the clock.'],
        ['Une roue mouillée laisse une trace jusqu’au local réfrigéré.', 'A wet wheel leaves a trail to cold storage.']),
      bout('acid-boiler', 'rival-lab', 'xt193-salvage-cradle', hold,
        ['Le crochet libre', 'Empty Hook'],
        ['Tenez trente secondes en changeant de côté après chaque jet acide.', 'Survive thirty seconds by switching sides after each acid spray.'],
        ['Le crochet du quatrième sac est revenu propre.', 'The fourth bag’s hook came back clean.']),
      bout('user-blue-violet-biped', 'hive', 'xt179-archives', close,
        ['Les refus intacts', 'Refusals Intact'],
        ['Parez la frappe du bipède puis répondez sans utiliser de spécial.', 'Parry the biped and answer without using a special.'],
        ['Huit cases « Je conserve mes droits » sont cochées.', 'Eight boxes marked “I retain my rights” are checked.'])
    ]),
    record({
      ...operator('import-xeno-titan-queen-nolegs', 'src/enemy-user-reconstructions-v113.js', 'Titan Queen NoLegs'),
      label: ['Titan · Le fauteuil', 'Titan · The Chair'], channel: ['Assistance au départ', 'Departure assistance'],
      prologue: ['Sacha voyage en fauteuil. Le préposé qui a poussé son siège jusqu’au lecteur figure à sa place parmi les votants. La reine Titan tient la position de Sacha dans MIRE.',
        'Sacha travels by wheelchair. The attendant who pushed the chair to the reader appears on the roll in Sacha’s place. Titan Queen holds Sacha’s position in MIRE.'],
      epilogue: ['Le préposé a signé la remise du fauteuil. Sacha, seul, a validé la destination avec son contacteur. Le registre rétablit les deux gestes séparément.',
        'The attendant signed for the chair. Only Sacha confirmed the destination with the switch. The register restores both actions separately.']
    }, [
      bout('albino-runner', 'pursuit', 'xt179-planet-evac', close,
        ['La rampe étroite', 'Narrow Ramp'],
        ['Laissez venir le Runner albinos. Votre allonge compense la lenteur sans spéciaux.', 'Let the albino Runner approach. Use reach to offset slow movement without specials.'],
        ['La rampe exigeait la présence d’un accompagnateur.', 'An attendant was required on the ramp.']),
      bout('mire-v210-siren', 'hive', 'xt179-ship-habitation', lock,
        ['Le contacteur de Sacha', 'Sacha’s Switch'],
        ['Bloquez Siren durant les vingt premières secondes, puis lacérez à portée.', 'Block Siren for the first twenty seconds, then slash within reach.'],
        ['Un câble court reliait le siège au lecteur de vote.', 'A short cable connected the chair to the ballot reader.']),
      bout('mire-v210-striker', 'containment', 'xt193-orbital-concourse', watch,
        ['À hauteur de main', 'Within Reach'],
        ['Faites manquer Striker. Tenez une minute ou remportez le duel.', 'Make Striker miss. Last one minute or win the duel.'],
        ['Le voyant de choix se déclenche après le départ du préposé.', 'The choice light comes on after the attendant leaves.']),
      bout('dd-darwin-era-cultist', 'rival-lab', 'xt179-ship-docking', long,
        ['Le reçu de transport', 'Transit Receipt'],
        ['Gardez de la réserve pour frapper quand le cultiste baisse sa garde.', 'Keep stamina in reserve to strike when the cultist drops guard.'],
        ['La signature du préposé appartient au bon de transport du siège.', 'The attendant’s signature belongs on the chair’s transit slip.'])
    ]),
    record({
      ...operator('drive-v123-acm-boiler', drive, 'Boiler · ACM'),
      label: ['Boiler · L’encre', 'Boiler · The Ink'], channel: ['Datation des pièces', 'Document dating'],
      prologue: ['Un chimiste demande une heure avec les bulletins. La page des cessions sent encore le solvant.', 'A chemist requests an hour with the ballots. The transfer sheet still smells of solvent.'],
      epilogue: ['La feuille a été imprimée après le dépouillement. Le chimiste la conserve dans un flacon avec un échantillon du lot neuf.', 'The sheet was printed after the count. The chemist seals it in a jar with a sample from the new batch.']
    }, [
      bout('burster', 'hive', 'xt179-laboratory', sprint,
        ['Un dépôt bleu', 'Blue Sediment'],
        ['Crachez à distance du Burster. Vous avez trente secondes.', 'Spit from outside the Burster’s reach. You have thirty seconds.'],
        ['Le dépôt bleu provient du lot sept.', 'The blue sediment comes from batch seven.']),
      bout('acid-runner', 'pursuit', 'xt179-quarantine', quick,
        ['La date du lot', 'Batch Date'],
        ['Stoppez le Runner acide sans crachat spécial.', 'Stop the acid Runner without a special spit.'],
        ['Le magasin a épuisé ce lot hier.', 'Stores used up that batch yesterday.']),
      bout('import-joe-hazmat', 'containment', 'xt192-cold-forge-containment', late,
        ['Temps de séchage', 'Drying Time'],
        ['Tenez trente secondes. L’acide revient après vingt.', 'Hold for thirty seconds. Acid returns after twenty.'],
        ['La seconde feuille sèche encore dans le coffre.', 'The second sheet is still drying in the safe.']),
      bout('afe2-huntsman', 'rival-lab', 'xt192-neverland-laboratory', duel,
        ['Lot de nuit', 'Night Batch'],
        ['Reculez avant le bond du Huntsman et visez sa réception.', 'Back away from the Huntsman’s leap and punish the landing.'],
        ['Le solvant neuf est arrivé deux heures après le scrutin.', 'The new solvent arrived two hours after the poll.'])
    ]),
    record({
      ...operator('drive-v123-acm-crusher', drive, 'Crusher · ACM'),
      label: ['Crusher · La soute', 'Crusher · The Hold'], channel: ['Déclaration douanière', 'Customs declaration'],
      prologue: ['La douane facture huit places en soute. Sur le pont, huit voyageurs montrent pourtant leurs cartes de cabine.', 'Customs charges for eight spaces in the hold. On deck, eight passengers produce cabin passes.'],
      epilogue: ['Le fret déclaré sous leurs noms correspond aux droits de retour. Le douanier bloque le chargement avant la vente.', 'The cargo under their names consists of return rights. Customs stops the shipment before the sale.']
    }, [
      bout('import-wy-apesuit', 'containment', 'xt179-logistics', close,
        ['Palette vide', 'Empty Pallet'],
        ['Contournez la garde de la combinaison APE par un coup bas sans spécial.', 'Bypass the APE suit’s guard with a low strike. No specials.'],
        ['La palette réservée aux huit places est vide.', 'The pallet reserved for eight spaces is empty.']),
      bout('user-antilope', 'pursuit', 'xt192-lethe-berkleys-docks', lock,
        ['Transit sans poids', 'Weightless Freight'],
        ['Suivez Antilope vingt secondes avant la première charge.', 'Track Antilope for twenty seconds before your first ram.'],
        ['La douane taxe le lot à la valeur déclarée.', 'Customs taxes the lot by declared value.']),
      bout('albino-six', 'rival-lab', 'xt192-maginot-specimen-hold', hold,
        ['La cale scellée', 'Sealed Hold'],
        ['Survivez trente secondes sans laisser Six vous coincer.', 'Survive thirty seconds without letting Six corner you.'],
        ['Le numéro de lot reprend les huit billets.', 'The lot number combines all eight tickets.']),
      bout('user-carrier', 'hive', 'xt179-ship-extraction', long,
        ['Marchandise humaine', 'Human Cargo'],
        ['Attendez le recul du Carrier pour lancer votre charge.', 'Wait for the Carrier to retreat before ramming.'],
        ['Le connaissement décrit huit droits cessibles.', 'The bill of lading lists eight transferable rights.'])
    ]),
    record({
      ...operator('drive-v123-afe-burster', drive, 'Burster · AFE'),
      label: ['Burster · Le pli', 'Burster · The Envelope'], channel: ['Courrier intérieur', 'Internal mail'],
      prologue: ['Le courrier du Tantalus a remis une enveloppe à chaque siège. Sept sont blanches. La huitième porte deux bandes de colle.', 'Tantalus mail delivered one envelope to each seat. Seven are white. The eighth has two strips of glue.'],
      epilogue: ['La poste retrouve le feuillet retiré du pli. Il donnait à chaque passager le droit de retirer son vote avant le départ.', 'The mailroom finds the missing insert. It gave every passenger the right to withdraw their vote before departure.']
    }, [
      bout('user-black-fin', 'pursuit', 'xt179-quarters', duel,
        ['Pli numéro huit', 'Envelope Eight'],
        ['Débordez Nageoire noire après sa première feinte.', 'Get past Black Fin after the first feint.'],
        ['Le bord de l’enveloppe a été recoupé.', 'The envelope edge was trimmed.']),
      bout('user-pale-spined', 'hive', 'xt179-mess', rush,
        ['La colle chaude', 'Hot Glue'],
        ['Économisez votre endurance vingt secondes puis projetez l’acide.', 'Conserve stamina for twenty seconds, then spray acid.'],
        ['La seconde colle vient de la cuisine.', 'The second adhesive came from the galley.']),
      bout('synth-detonator', 'pursuit', 'xt192-nostromo-galley', silent,
        ['Au dos du four', 'Behind the Oven'],
        ['Sans spéciaux, gardez vos distances trente secondes pour éviter un double K.-O.', 'Keep your distance for thirty seconds without specials to avoid a double K.O.'],
        ['Un coin de papier dépasse derrière le four.', 'A paper corner protrudes behind the oven.']),
      bout('afe2-spider', 'rival-lab', 'xt179-arrival', sprint,
        ['Le délai de retrait', 'Withdrawal Period'],
        ['Touchez la petite cible au ras du sol avant la fin du chrono.', 'Catch the small target low before time expires.'],
        ['Le papier indique où déposer une rétractation.', 'The paper names the desk for withdrawals.'])
    ]),
    record({
      ...operator('drive-v123-afe-prowler', drive, 'Prowler · AFE'),
      label: ['Prowler · La relève', 'Prowler · Shift Change'], channel: ['Ronde des courriers', 'Courier patrol'],
      prologue: ['Deux coursiers racontent avoir remis le même original au pilote. MIRE compare leurs trajets à la relève.', 'Two couriers claim to have delivered the same original to the pilot. MIRE compares their routes at shift change.'],
      epilogue: ['L’un des coursiers a trouvé un pilote en uniforme dans une cabine vide. Son destinataire était la doublure du conseil.', 'One courier found a uniformed pilot in an empty cabin. The recipient was the council’s stand-in.']
    }, [
      bout('user-green-vesicles', 'containment', 'xt179-colony-security', sprint,
        ['Badge du matin', 'Morning Badge'],
        ['Bondissez dès que la cible verte termine sa frappe.', 'Pounce as soon as the green target finishes striking.'],
        ['Le premier badge ouvre le sas à six heures.', 'The first badge opens the lock at six.']),
      bout('user-tiger-biped', 'pursuit', 'xt198-hadleys-hope-service-corridor', quick,
        ['La porte jumelle', 'Twin Door'],
        ['Frappez le bipède tigré entre deux courses sans bond spécial.', 'Hit the striped biped between runs without a special pounce.'],
        ['Deux portes identiques portent le même numéro.', 'Two identical doors share a number.']),
      bout('user-orange-biped', 'hive', 'xt198-nostromo-maintenance', hold,
        ['Par le conduit', 'Through the Duct'],
        ['Tenez trente secondes en esquivant les attaques du bipède orange.', 'Last thirty seconds by evading the orange biped.'],
        ['Un conduit relie les deux cabines.', 'A duct connects the cabins.']),
      bout('cryo-burster', 'rival-lab', 'xt194-narcissus-cabin', close,
        ['La vareuse', 'Uniform Jacket'],
        ['Interrompez les approches du Burster cryo au corps à corps, sans spécial.', 'Interrupt the cryo Burster up close without specials.'],
        ['La vareuse abandonnée porte le matricule d’un assistant du conseil.', 'The discarded jacket bears a council aide’s number.'])
    ]),
    record({
      ...operator('drive-v123-afe-runner', drive, 'Runner · AFE'),
      label: ['Runner · Le retard', 'Runner · The Delay'], channel: ['Horloges du réseau', 'Network clocks'],
      prologue: ['Un délai de six secondes sépare le vote de son annonce. Le chronométreur demande qui a parlé pendant ce silence.', 'Six seconds separate the vote from its announcement. The timekeeper wants to know who spoke during the silence.'],
      epilogue: ['Le serveur a répété une annonce ancienne. La voix qui consentait au transfert appartenait à la répétition de la veille.', 'The server repeated an old announcement. The voice consenting to the transfer came from yesterday’s rehearsal.']
    }, [
      bout('user-black-dome', 'pursuit', 'xt179-planet-ridge', quick,
        ['Top départ', 'Starting Signal'],
        ['Dépassez le dôme noir sans bond spécial puis revenez frapper.', 'Pass the black dome without pouncing and turn to strike.'],
        ['Le signal horaire quitte la crête à la seconde près.', 'The time signal leaves the ridge on the second.']),
      bout('user-open-crest', 'hive', 'xt192-sevastopol-lorenz-systech', duel,
        ['Mémoire tampon', 'The Buffer'],
        ['Attendez que la crête ouverte attaque avant de bondir.', 'Wait for the open crest to strike before pouncing.'],
        ['Le tampon garde six secondes de parole.', 'The buffer holds six seconds of speech.']),
      bout('drive-v123-game-working-joe-standard', 'containment', 'xt198-sevastopol-synthetic-line', late,
        ['Le mot répété', 'Repeated Word'],
        ['Survivez au Joe trente secondes. Bond possible dans les dix dernières.', 'Survive the Joe for thirty seconds. Pounce in the final ten.'],
        ['Une toux identique précède deux annonces.', 'An identical cough precedes two announcements.']),
      bout('acid-burster', 'rival-lab', 'xt192-maginot-bridge', sprint,
        ['Essai de la veille', 'Yesterday’s Test'],
        ['Faites reculer le Burster acide dès le début des trente secondes.', 'Push the acid Burster back as the thirty seconds begin.'],
        ['Le fichier de répétition contient la toux et la phrase entière.', 'The rehearsal file holds the cough and the entire sentence.'])
    ]),
    record({
      ...operator('drive-v123-afe-spitter', drive, 'Spitter · AFE'),
      label: ['Spitter · Le carbone', 'Spitter · Carbon Copy'], channel: ['Duplicata du greffe', 'Clerk’s duplicate'],
      prologue: ['Le greffier montre son pouce noirci. Il a placé un carbone entre les pages du scrutin pour en conserver une copie personnelle.', 'The clerk shows his blackened thumb. He slipped carbon paper between the voting sheets to keep a personal copy.'],
      epilogue: ['Sur le carbone, la ligne réservée au cessionnaire est vierge. La compagnie a ajouté son nom une fois les feuillets séparés.', 'The carbon leaves the recipient line blank. The company added its name after the sheets were separated.']
    }, [
      bout('albino-burster', 'hive', 'xt192-purdan-zeta-colony', lock,
        ['Le pouce noir', 'Black Thumb'],
        ['Gardez le Burster albinos loin de vous avant le retour des jets à vingt secondes.', 'Keep the albino Burster away until sprays return after twenty seconds.'],
        ['Le pouce a laissé son empreinte sur la copie basse.', 'The thumb left a print on the bottom copy.']),
      bout('albino-ripper', 'pursuit', 'xt193-tender-service-rack', close,
        ['La pince du haut', 'Top Clip'],
        ['Parez le Ripper albinos à la main, sans acide spécial.', 'Parry the albino Ripper by hand with acid disabled.'],
        ['La pince a maintenu les deux feuilles ensemble.', 'The clip held both sheets together.']),
      bout('import-engineer-woman', 'containment', 'xt192-lv895-engineer-ruins', hold,
        ['Écriture inversée', 'Reverse Script'],
        ['Tenez trente secondes en visant les appuis de l’Ingénieure.', 'Survive thirty seconds by attacking the Engineer’s footing.'],
        ['Le verso restitue huit noms en miroir.', 'The back reveals eight mirrored names.']),
      bout('mire-v209-blight', 'rival-lab', 'xt193-basalt-survey-vault', duel,
        ['La case blanche', 'The Blank Field'],
        ['Visez Blight à la sortie de sa garde et reculez.', 'Catch Blight coming out of guard and back away.'],
        ['Aucune pression de stylet sous le nom de la compagnie.', 'There is no stylus pressure beneath the company name.'])
    ]),
    record({
      ...operator('drive-v123-creature-aliens-queen-mobile', drive, 'Aliens · Mobile Queen'),
      label: ['Reine mobile · Le veto', 'Mobile Queen · Veto'], channel: ['Règlement de séance', 'Standing orders'],
      prologue: ['La compagnie invoque une décision unanime. La présidente se souvient d’un brassard rouge levé au dernier rang.', 'The company claims a unanimous decision. The chair remembers a red armband raised in the back row.'],
      epilogue: ['La passagère au brassard avait réclamé un vote séparé sur les droits. Le règlement l’autorisait à suspendre la séance.', 'The passenger with the armband requested a separate vote on rights. The rules entitled her to suspend the session.']
    }, [
      bout('import-joe-tactical', 'rival-lab', 'xt190-executive-gallery', long,
        ['Dernier rang', 'Back Row'],
        ['Maintenez le Joe tactique au bout de la queue royale.', 'Keep the tactical Joe at the tip of the royal tail.'],
        ['Le plan de salle place Mira au dernier rang.', 'The seating chart puts Mira in the back row.']),
      bout('cryo-joe', 'containment', 'xt193-robotics-theater', sudden,
        ['Le bras de Mira', 'Mira’s Raised Arm'],
        ['À un PV sans spéciaux, frappez le Joe cryo dès son entrée à portée.', 'At one HP without specials, hit the cryo Joe as he enters reach.'],
        ['Le compteur optique a vu un bras se lever.', 'The optical counter recorded a raised arm.']),
      bout('mire-v209-deacon', 'pursuit', 'xt192-planet4-wheat-field', silent,
        ['Rouge dans la foule', 'Red in the Crowd'],
        ['Résistez au Deacon trente secondes sans utiliser la queue spéciale.', 'Resist the Deacon for thirty seconds without a special tail strike.'],
        ['La caméra latérale distingue le rouge du brassard.', 'The side camera picks up the red armband.']),
      bout('predalien', 'hive', 'xt192-bg386-pyramid', duel,
        ['Motion de scission', 'Motion to Divide'],
        ['Punissez la fin du combo du Predalien avec une frappe lourde.', 'Punish the end of the Predalien combo with a heavy strike.'],
        ['Mira demande deux questions distinctes sur la bande de séance.', 'Mira asks for two separate questions on the session tape.'])
    ]),
    record({
      ...operator('drive-v123-kenner-gorilla', drive, 'Gorilla Alien · Kenner'),
      label: ['Gorilla · Les coups', 'Gorilla · The Knocks'], channel: ['Paroi du sas', 'Airlock wall'],
      prologue: ['Un mécanicien enfermé dans le sas a compté neuf coups pendant le scrutin. Huit passagers seulement avaient le droit de voter.', 'A mechanic trapped in the airlock counted nine knocks during the poll. Only eight passengers could vote.'],
      epilogue: ['Le neuvième coup venait du tampon de la direction. Il a frappé avant que le mécanicien entende la lecture du résultat.', 'The ninth knock came from the executive stamp. It fell before the mechanic heard the result read aloud.']
    }, [
      bout('armored-joe', 'containment', 'xt192-nostromo-chain-room', sprint,
        ['Sous les chaînes', 'Under the Chains'],
        ['Brisez le rythme du Joe blindé avec une charge précoce.', 'Break the armored Joe’s rhythm with an early ram.'],
        ['Les chaînes vibrent à chaque fermeture du lecteur.', 'The chains vibrate each time the reader shuts.']),
      bout('cryo-ripper', 'pursuit', 'xt179-reactor', lock,
        ['Le bruit des pompes', 'Pump Noise'],
        ['Reculez devant le Ripper cryo durant les vingt secondes sans spéciaux.', 'Back off from the cryo Ripper for twenty seconds without specials.'],
        ['Le ronflement des pompes couvre le début du comptage.', 'The pumps drown out the start of the count.']),
      bout('arachnoid', 'rival-lab', 'xt193-abyssal-pumps', watch,
        ['À travers la tôle', 'Through the Hull'],
        ['Survivez une minute ou coupez court au duel avec Arachnoïde.', 'Survive a minute or finish the Arachnoid duel early.'],
        ['Les huit premiers coups ont la même résonance.', 'The first eight knocks have the same resonance.']),
      bout('armored-red', 'hive', 'xt179-cic', close,
        ['Le neuvième choc', 'Ninth Impact'],
        ['Frappez bas sous la garde rouge, sans charge spéciale.', 'Strike below the red guard without a special ram.'],
        ['Le dernier choc reproduit le claquement du tampon automatique.', 'The final impact matches the automatic stamp.'])
    ]),
    record({
      ...operator('drive-v123-neca-panther-kenner-tribute-v14', drive, 'Panther Alien · Kenner Tribute'),
      label: ['Panther · L’angle mort', 'Panther · Blind Spot'], channel: ['Caméra du plafond', 'Ceiling camera'],
      prologue: ['Le conseil affirme avoir surveillé le vote sans interruption. Une passagère montre le reflet d’une main sur le plafond du terminal.', 'The council claims uninterrupted oversight. A passenger points out a hand reflected in the terminal ceiling.'],
      epilogue: ['Dans le reflet, la main retire un feuillet pendant que les voyageurs regardent le tableau de départ. La caméra officielle filmait les sièges.', 'In the reflection a hand removes a sheet while passengers watch the departure board. The official camera faced the seats.']
    }, [
      bout('user-violet-lobes', 'pursuit', 'xt179-colony-habitat', sprint,
        ['La vitre bombée', 'Curved Glass'],
        ['Bondissez après la première passe des lobes violets.', 'Pounce after the violet lobes make their first pass.'],
        ['La vitre renvoie le haut du pupitre.', 'The glass reflects the top of the console.']),
      bout('cryo-lurker', 'hive', 'xt194-renaissance-zero-g', quick,
        ['Un reflet pâle', 'Pale Reflection'],
        ['Pressez le rôdeur cryo de coups légers sans spécial.', 'Pressure the cryo lurker with light blows and no specials.'],
        ['Une manche blanche passe devant la lampe.', 'A white sleeve crosses the lamp.']),
      bout('import-game-dd-wy-commando', 'rival-lab', 'xt179-colony-landing', late,
        ['Le tableau des départs', 'Departure Board'],
        ['Esquivez le commando trente secondes. Retrouvez le bond après vingt.', 'Evade the commando for thirty seconds. Pounce returns after twenty.'],
        ['Les huit passagers lèvent les yeux ensemble.', 'All eight passengers look up together.']),
      bout('drive-v123-game-combat-synthetic-avp2', 'containment', 'xt193-cloud-harvester', duel,
        ['La main au plafond', 'Hand on the Ceiling'],
        ['Contournez le synthétique de combat et frappez à la retombée.', 'Cross over the combat synthetic and hit on descent.'],
        ['Dans le reflet, la pile perd sa première page.', 'In the reflection the stack loses its top sheet.'])
    ]),
    record({
      ...operator('drive-v123-neca-rhino-kenner-orange-v14', drive, 'Rhino Alien · Kenner Orange'),
      label: ['Rhino orange · La réserve', 'Orange Rhino · Reservation'], channel: ['Copie orange', 'Orange copy'],
      prologue: ['Sur le billet orange, la formule « sous réserve » déborde du cadre. Le scanner du pont a coupé la fin de la ligne.', 'On the orange ticket the words “subject to” run beyond the box. The bridge scanner cropped the end of the line.'],
      epilogue: ['La phrase exige une seconde signature de chaque voyageur avant toute cession. La greffière demande les huit originaux bleus.', 'The sentence requires a second signature from each traveller before any transfer. The clerk requests all eight blue originals.']
    }, [
      bout('acid-joe', 'containment', 'xt192-tobler-nine-factory', close,
        ['Bord perdu', 'Trimmed Edge'],
        ['Évitez la riposte du Joe acide après votre coup léger. Pas de charge.', 'Avoid the acid Joe’s reply after a light strike. Rams are off.'],
        ['Le billet dépasse le cadre de quatre millimètres.', 'The ticket extends four millimeters beyond the frame.']),
      bout('user-phantera-black', 'pursuit', 'xt192-neverland-jungle', duel,
        ['La marge orange', 'Orange Margin'],
        ['Laissez Phantera bondir puis chargez à sa réception.', 'Let Phantera leap and ram on landing.'],
        ['Une ligne minuscule longe la marge orange.', 'Tiny print runs down the orange margin.']),
      bout('acid-combat-synth', 'rival-lab', 'xt192-charybdis-industrial', silent,
        ['Sans agrandissement', 'Actual Size'],
        ['Gardez le synthétique acide à portée de poing trente secondes sans spécial.', 'Keep the acid synthetic within punching distance for thirty seconds without specials.'],
        ['Un tirage grandeur nature révèle le mot « seconde ».', 'A full-size print reveals the word “second”.']),
      bout('user-warrior-red', 'hive', 'xt179-hangar', long,
        ['La condition', 'The Condition'],
        ['Prenez le temps de provoquer une ouverture chez le guerrier rouge.', 'Take your time drawing an opening from the red warrior.'],
        ['Le renvoi désigne les signatures sur papier bleu.', 'The reference points to signatures on blue paper.'])
    ]),
    record({
      ...operator('drive-v123-neca-rhino-kenner-version2-blue-v14', drive, 'Rhino Alien · Kenner Blue II'),
      label: ['Rhino bleu · Le registre', 'Blue Rhino · Register'], channel: ['Copie bleue', 'Blue copy'],
      prologue: ['Huit feuilles bleues arrivent dans la salle du greffe. Le conseil affirme que les passagers ont contresigné au moment de monter à bord.', 'Eight blue sheets reach the clerk’s office. The council claims the passengers countersigned as they boarded.'],
      epilogue: ['La greffière retourne les huit feuilles. Les cases de cession sont vides. Elle cite chaque passager à comparaître avec son billet de retour.', 'The clerk turns over the eight sheets. The transfer boxes are blank. She summons each passenger to appear with their return ticket.']
    }, [
      bout('user-red-horned', 'hive', 'xt179-escape-pods', duel,
        ['Les huit plis bleus', 'Eight Blue Folds'],
        ['Déviez la corne rouge par une parade puis chargez.', 'Parry the red horn and follow with a ram.'],
        ['Chaque voyageur a plié sa feuille à sa façon.', 'Each traveller folded the sheet differently.']),
      bout('mire-v210-praetorian-afe', 'containment', 'xt190-specimen-transfer', lock,
        ['Le guichet fermé', 'Closed Counter'],
        ['Épuisez la garde du Prétorien avant la levée du verrou à vingt secondes.', 'Wear down the Praetorian’s guard before the lock lifts at twenty seconds.'],
        ['Le guichet des cessions était fermé lors de l’embarquement.', 'The transfer counter was closed during boarding.']),
      bout('user-black-bone-raptor', 'pursuit', 'xt192-otago-flight-deck', hold,
        ['Dernière vérification', 'Final Inspection'],
        ['Survivez trente secondes en coupant la course du raptor noir.', 'Survive thirty seconds by cutting off the black raptor.'],
        ['Les huit talons de retour sont encore attachés.', 'All eight return stubs are still attached.']),
      bout('combat-synth', 'rival-lab', 'tantalus-bridge', close,
        ['Le verso du vote', 'Reverse of the Ballot'],
        ['Parez le synthétique puis concluez au corps à corps sans spécial.', 'Parry the synthetic and finish at close range without specials.'],
        ['La greffière inscrit huit demandes de vérification au procès-verbal.', 'The clerk enters eight verification requests in the minutes.'])
    ])
  ];
}
