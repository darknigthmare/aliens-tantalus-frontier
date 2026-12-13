import { routeReading as bout, createRouteAuthor, indexRouteSeries } from './xeno-trials-character-route-series.js';
import { XENO_TRIALS_CHARACTER_ROUTES_V253, XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V253,
  getXenoTrialsCharacterRouteViewV253, resolveXenoTrialsCharacterRouteChapterV253 } from './xeno-trials-character-routes-v253.js';

// ORSAY pits two operators against one another at each handover. They reach
// the same place from opposite directions and the last bout reverses sides.
export const XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V254 = XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V253;
const shift = createRouteAuthor({
  revision: 254, branch: XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V254, program: ['ORSAY', 'ORSAY'],
  acts: [
    ['I · Prise de poste', 'I · Clock In', 'easy', 120],
    ['II · Contrôle', 'II · Inspection', 'normal', 160],
    ['III · Contre-épreuve', 'III · Second Check', 'normal', 200],
    ['IV · Relève', 'IV · Handover', 'hard', 300]
  ]
});

const arena = 'src/xeno-trials-data-v96.js', imports = 'src/enemy-user-imports-v106.js';
const duel = { timeLimitSeconds: 60 };
const sprint = { timeLimitSeconds: 30 };
const delay = { timeLimitSeconds: 75, specialLockSeconds: 20 };
const close = { timeLimitSeconds: 60, noSpecial: true };
const hold = { timeLimitSeconds: 30, goal: 'survive' };
const late = { ...hold, specialLockSeconds: 20 };
const silent = { ...hold, noSpecial: true };
const sudden = { ...sprint, noSpecial: true, initialHp: 1 };

const gate = ['22 h · Portique', '22:00 · Gate'];
const stalker = shift({
  id: 'stalker-arcade', fighterId: 'stalker-arcade', source: arena,
  sourceWork: 'Alien vs. Predator · Stalker, modèle arcade',
  channel: gate, label: ['Stalker Arcade · Le premier badge', 'Arcade Stalker · The First Badge'],
  prologue: ['Chaque nuit à ORSAY, la première heure de déchargement disparaît des fiches de paie. Une dockeuse a glissé son badge dans le lecteur de la tablette des cadres. Prenez sa place dans le relais avec le Stalker.',
    'Every night at ORSAY the first hour of unloading vanishes from the payslips. A dockworker slipped her badge into the reader on the executives’ tablet. Take her place in the relay with the Stalker.'],
  epilogue: ['Le badge est encore chaud. À côté du nom de la dockeuse, le lecteur imprime les numéros de toute l’équipe entrée dans son sillage. La relève emporte le rouleau de papier vers la pesée.',
    'The badge is still warm. Beside the dockworker’s name, the reader prints the numbers of the entire crew who followed her in. The next shift takes the paper roll to the scales.']
}, [
  bout('runner', 'pursuit', 'xt179-colony-approach', sprint,
    ['Dernière navette', 'Last Shuttle'],
    ['La navette arrive juste avant la sirène. Dépassez le Runner au premier échange et gardez l’avantage trente secondes par manche.',
      'The shuttle arrives just before the siren. Get ahead of the Runner in the first exchange and keep the lead for thirty seconds each round.'],
    ['Le billet de navette indique une arrivée à 21 h 57.', 'The shuttle ticket records arrival at 21:57.']),
  bout('synth-guard', 'containment', 'xt179-arrival', silent,
    ['Dépôt des sacs', 'Bag Drop'],
    ['Le Guard bloque le vestiaire. Sans spéciaux, tenez trente secondes par manche ou battez-le pour récupérer le badge.',
      'The Guard blocks the lockers. With specials off, hold for thirty seconds each round or beat it to recover the badge.'],
    ['Une encoche au bord du badge marque la première entrée du quart.', 'A notch on the edge of the badge marks the first arrival of the shift.']),
  bout('razor-claws', 'pursuit', 'xt198-arcade-containment-laboratory', delay,
    ['La dent du lecteur', 'Reader Tooth'],
    ['MIRE agrandit le mécanisme dans son laboratoire. Laissez Razor Claws frapper à vide pendant les vingt secondes sans spéciaux, puis bondissez.',
      'MIRE enlarges the mechanism in its lab. Let Razor Claws swing wide during the twenty seconds without specials, then pounce.'],
    ['Le lecteur a bien perforé le badge à 22 h.', 'The reader punched the badge at 22:00.']),
  bout('import-game-dd-synthetic', 'containment', 'xt179-colony-security', duel,
    ['Une heure de travail', 'An Hour’s Work'],
    ['Le Synthetic occupe le portique. Profitez de votre vitesse pour le faire se retourner avant de reprendre la ligne du quai.',
      'The Synthetic holds the gate. Use your speed to make it turn before reclaiming the line to the dock.'],
    ['Le premier badge remet la pointeuse à l’heure du quai.', 'The first badge sets the time clock back to dock time.'])
]);

const synthetic = shift({
  id: 'synthetic-dd', fighterId: 'import-game-dd-synthetic', source: imports,
  sourceWork: 'Aliens: Dark Descent · Synthetic, adaptation V106',
  channel: gate, label: ['Synthetic DD · L’heure du bureau', 'DD Synthetic · Office Time'],
  prologue: ['Le chef du personnel d’ORSAY prête son Synthetic à la direction. Le pari tient sur un coin de nappe. Si son modèle garde le portique, les salaires de nuit commenceront à courir à 23 h. Rejouez son quart depuis le bureau.',
    'ORSAY’s personnel chief lends his Synthetic to management. The wager fits on a napkin. If his model holds the gate, night pay starts at 23:00. Replay his shift from the office.'],
  epilogue: ['Sur le cadran du bureau, la première heure a sauté. Le Synthetic date pourtant son rapport avec sa propre horloge. Le chef du personnel avait oublié de régler celle-là.',
    'The office dial has skipped the first hour. The Synthetic dates its report using its own clock. The personnel chief forgot to reset that one.']
}, [
  bout('import-joe-classic', 'containment', 'xt179-quarters', close,
    ['Le réveil du chef', 'The Chief’s Alarm'],
    ['Le Joe remonte le réveil avant chaque quart. Interrompez son geste à courte portée, sans spéciaux.',
      'The Joe winds the alarm before every shift. Interrupt the movement at close range with specials disabled.'],
    ['Le réveil est réglé une heure après le début du quart.', 'The alarm is set for one hour after the shift begins.']),
  bout('import-game-dd-guardian', 'rival-lab', 'xt192-lethe-pioneer-station', duel,
    ['Heure de référence', 'Reference Time'],
    ['Le Guardian garde la seconde horloge de la station simulée. Avancez après son impulsion et répondez avec la charge du Synthetic.',
      'The Guardian watches the second clock in the simulated station. Move in after its pulse and counter with the Synthetic’s charge.'],
    ['Les deux horloges étaient d’accord avant la prise de poste.', 'Both clocks agreed before the shift started.']),
  bout('synth-trooper', 'rival-lab', 'xt179-cic', late,
    ['Ordre de correction', 'Correction Order'],
    ['Survivez trente secondes par manche ou battez le Trooper. Les spéciaux reviennent après vingt secondes pendant la copie de l’ordre.',
      'Survive thirty seconds each round or beat the Trooper. Specials return after twenty seconds as the order copies.'],
    ['L’ordre du chef ne concerne que la pointeuse des ouvriers.', 'The chief’s order applies only to the workers’ time clock.']),
  bout('stalker-arcade', 'pursuit', 'xt179-colony-security', duel,
    ['En retard sur le papier', 'Late on Paper'],
    ['Le Stalker revient avec le premier badge. Attendez la fin de son bond avant d’avancer pour défendre l’heure du bureau.',
      'The Stalker returns with the first badge. Wait for the pounce to end before moving forward to defend office time.'],
    ['Le portique accepte 23 h. Le journal interne affiche toujours 22 h.', 'The gate accepts 23:00. The internal log still reads 22:00.'])
]);

const weighbridge = ['Minuit · Pesée', '00:00 · Weighbridge'];
const porter = shift({
  id: 'ape-porter', fighterId: 'import-wy-apesuit', source: imports,
  sourceWork: 'Porteur de combinaison APE · adaptation V106',
  channel: weighbridge, label: ['Porteur APE · À pleines mains', 'APE Carrier · Hands Full'],
  prologue: ['À minuit, les manutentionnaires d’ORSAY touchent une prime pour chaque caisse à risque passée sur la balance. Cette nuit, le compteur affiche zéro. L’équipe engage son porteur en combinaison APE pour refaire la pesée.',
    'At midnight the ORSAY handlers earn a premium for each hazardous crate that crosses the scale. Tonight the counter reads zero. The crew enters its APE suit carrier to repeat the weighing.'],
  epilogue: ['Les feuillets de pesée se remplissent un à un. Le porteur reconnaît sur le dernier la trace carrée de son gant. Il la laisse en guise de signature pour la relève du convoyeur.',
    'The weight slips fill up one by one. On the last one the carrier recognises the square print of his glove. He leaves it as his signature for the conveyor crew.']
}, [
  bout('prowler', 'pursuit', 'xt179-hangar', duel,
    ['La première palette', 'First Pallet'],
    ['Le Prowler bondit entre les palettes. Gardez votre place au sol et répondez à son arrivée par une charge courte.',
      'The Prowler leaps between pallets. Stand your ground and answer its landing with a short charge.'],
    ['Chaque palette porte un carré orange réservé au fret à risque.', 'Each pallet bears an orange square reserved for hazardous freight.']),
  bout('synth-automated-powerloader', 'rival-lab', 'xt179-vehicle-bay', late,
    ['Sous la fourche', 'Under the Fork'],
    ['Battez le chargeur ou tenez trente secondes par manche pendant la dépose. Sans spéciaux les vingt premières secondes, évitez sa traversée au sol.',
      'Beat the loader or last thirty seconds per round during unloading. Evade its ground dash while specials are off for the first twenty seconds.'],
    ['L’aiguille de la balance monte avant que le chargeur ne reparte.', 'The needle rises before the loader backs away.']),
  bout('import-joe-hazmat', 'containment', 'xt179-quarantine', close,
    ['Le carré orange', 'Orange Square'],
    ['Le Joe retire les étiquettes à la sortie du sas. Sans spéciaux, rapprochez-vous après sa frappe pour compenser votre faible allonge.',
      'The Joe strips the labels at the airlock exit. With specials disabled, step in after its strike to compensate for your short reach.'],
    ['Sous le carré orange figure le numéro de la caisse.', 'The crate number lies under the orange square.']),
  bout('drive-v123-neca-snake-series13-v14', 'hive', 'xt179-logistics', delay,
    ['Un gant sur la balance', 'A Glove on the Scale'],
    ['Le Snake Alien longe la balance. Pendant les vingt secondes de verrou, fermez la distance avant le retour de son coup de queue spécial.',
      'The Snake Alien skirts the scale. Close the gap during the twenty-second lock before its special tail strike returns.'],
    ['Le premier bordereau complet rétablit la prime de risque.', 'The first complete slip restores the hazard premium.'])
]);

const snake = shift({
  id: 'snake-kenner', fighterId: 'drive-v123-neca-snake-series13-v14', source: 'src/enemy-drive-imports-v123.js',
  sourceWork: 'Snake Alien · NECA Series 13, Altered V123',
  channel: weighbridge, label: ['Snake Alien · Retour à vide', 'Snake Alien · Empty Return'],
  prologue: ['Le chef du fret d’ORSAY enregistre chaque caisse chargée comme un retour à vide. Il mise sur le Snake Alien pour passer sous la balance sans déclencher le compteur. Suivez sa partie depuis le quai des retours.',
    'The ORSAY freight chief records every loaded crate as an empty return. He backs the Snake Alien to slip underneath the scale without tripping the counter. Follow his bout from the returns dock.'],
  epilogue: ['Le chef obtient son relevé à zéro et signe la feuille. En dessous, le papier carbone a pris la marque du poids réel. MIRE range les deux exemplaires dans la même enveloppe de paie.',
    'The chief gets his zero reading and signs the sheet. Below it the carbon paper has picked up the actual weight. MIRE puts both copies in the same pay envelope.']
}, [
  bout('arachnoid', 'rival-lab', 'xt179-ship-docking', close,
    ['Au ras des rails', 'Low on the Rails'],
    ['Le Snake Alien franchit les obstacles au sol. Sans spéciaux, utilisez cette traversée pour couper la course de l’Arachnoid.',
      'The Snake Alien travels along the ground. With specials off, use its ground dash to intercept the Arachnoid.'],
    ['Une voie de retour passe sous le plateau de pesée.', 'A return track runs beneath the weighing platform.']),
  bout('defender', 'containment', 'xt179-workshop', sudden,
    ['Le contacteur', 'Trip Switch'],
    ['Le Defender garde le contacteur. Un point de vie chacun, sans spéciaux. Même un coup bloqué peut finir la manche.',
      'The Defender guards the switch. One hit point each, no specials. Even a blocked strike can end the round.'],
    ['Le voyant de la voie de retour passe au vert.', 'The return track indicator turns green.']),
  bout('synth-incinerator', 'rival-lab', 'xt193-casting-floor', hold,
    ['Le papier carbone', 'Carbon Paper'],
    ['L’Incinerator surveille les doubles. Tenez trente secondes par manche ou battez-le pour laisser refroidir le papier.',
      'The Incinerator watches the duplicate slips. Last thirty seconds per round or defeat it while the paper cools.'],
    ['Un chiffre apparaît sur le double resté sous la feuille.', 'A digit appears on the copy beneath the sheet.']),
  bout('import-wy-apesuit', 'containment', 'xt179-logistics', delay,
    ['La case vide', 'The Empty Box'],
    ['Le porteur APE vient contester la pesée. Maintenez-le au bout de votre allonge pendant les vingt secondes sans spéciaux.',
      'The APE carrier is here to contest the weighing. Keep him at the limit of your reach during the twenty seconds without specials.'],
    ['Le chef coche « retour à vide » devant le porteur.', 'The chief ticks “empty return” in front of the carrier.'])
]);

const conveyor = ['02 h · Convoyeur', '02:00 · Conveyor'];
const ultramorph = shift({
  id: 'ultramorph', fighterId: 'ultramorph', source: arena,
  sourceWork: 'Ultramorph · modèle utilisateur V95',
  channel: conveyor, label: ['Ultramorph · Le dernier lot', 'Ultramorph · Last Batch'],
  prologue: ['À deux heures, le convoyeur d’ORSAY ralentit à quelques mètres du dernier lecteur. La prime de rendement revient au quart qui livre le lot entier. L’équipe de nuit envoie l’Ultramorph suivre les caisses jusqu’au bout.',
    'At two in the morning the ORSAY conveyor slows just short of the last reader. The shift that delivers the whole batch gets the output bonus. The night crew sends the Ultramorph to follow the crates to the end.'],
  epilogue: ['Le dernier numéro apparaît sous celui du premier lot de nuit. À l’autre bout du tapis, un manutentionnaire lève le pouce. Son collègue de jour lui répond en montrant sa propre fiche de paie encore vierge.',
    'The last number appears beneath the first night batch. At the far end a handler gives a thumbs up. His day shift colleague responds by holding up a payslip of his own, still blank.']
}, [
  bout('mantis', 'pursuit', 'xt192-katanga-refinery', delay,
    ['Le poste de départ', 'Loading Point'],
    ['Le Mantis Alien reste près du premier lecteur. Pendant les vingt secondes sans spéciaux, jouez sur l’allonge de l’Ultramorph.',
      'The Mantis Alien stays near the first reader. Use the Ultramorph’s reach during the twenty seconds without specials.'],
    ['Le premier lecteur attribue le lot entier à la nuit.', 'The first reader assigns the whole batch to the night crew.']),
  bout('crusher-acm', 'containment', 'xt179-ship-engineering', hold,
    ['Les galets', 'Rollers'],
    ['Battez le Crusher ou tenez trente secondes par manche pendant le décompte des galets. Laissez sa course se terminer avant de revenir.',
      'Beat the Crusher or last thirty seconds per round while the rollers are counted. Let its run finish before moving back in.'],
    ['Tous les galets ralentissent en même temps.', 'Every roller slows at the same instant.']),
  bout('synth-enforcer', 'rival-lab', 'xt193-tender-service-rack', sprint,
    ['Un coup de craie', 'Chalk Mark'],
    ['La marque de craie approche du lecteur. Prenez l’avantage sur l’Enforcer avant la fin des trente secondes de chaque manche.',
      'The chalk mark is nearing the reader. Take the lead over the Enforcer before each thirty-second round ends.'],
    ['Le trait blanc de la dernière caisse se prolonge sur la bande.', 'The white line on the last crate continues onto the belt.']),
  bout('mechanoid', 'rival-lab', 'xt193-salvage-cradle', late,
    ['Le bout du tapis', 'End of the Belt'],
    ['Battez le Mechanoid ou survivez trente secondes par manche. Les spéciaux reviennent après vingt secondes, gardez de quoi esquiver son impulsion.',
      'Beat the Mechanoid or survive thirty seconds each round. Specials return after twenty seconds, so save enough stamina to evade its pulse.'],
    ['Le dernier lecteur confirme l’arrivée du lot avant la relève.', 'The final reader confirms the batch arrived before the handover.'])
]);

const mechanoid = shift({
  id: 'mechanoid', fighterId: 'mechanoid', source: arena,
  sourceWork: 'Xeno Mechanoid · modèle utilisateur V95',
  channel: conveyor, label: ['Xeno Mechanoid · Compteur de jour', 'Xeno Mechanoid · Day Counter'],
  prologue: ['La direction d’ORSAY a branché un second compteur sur le convoyeur. Dès deux heures, les primes partent sur le registre du matin. Suivez le Mechanoid du contremaître le long de cette dérivation.',
    'ORSAY management has fitted a second counter to the conveyor. From two in the morning the bonuses go straight to the day ledger. Follow the foreman’s Mechanoid along that detour.'],
  epilogue: ['Le compteur de jour inscrit la prime puis la déduit au titre des frais de transfert. Le contremaître se contente de détacher le premier feuillet. Sur le suivant, le numéro du guichet de paie est encore lisible.',
    'The day counter posts the bonus and then deducts it as a transfer fee. The foreman tears off the top sheet. The next one still shows the number of the pay window.']
}, [
  bout('mecha', 'rival-lab', 'xt193-robotics-theater', duel,
    ['Montage en parallèle', 'Parallel Circuit'],
    ['Le Xeno Mecha garde le compteur de jour. Attendez son impulsion et profitez de sa récupération pour envoyer la vôtre.',
      'The Xeno Mecha guards the day counter. Wait for its pulse and send yours while it recovers.'],
    ['Le second compteur prend le relais à deux heures précises.', 'The second counter takes over at precisely 02:00.']),
  bout('smasher', 'containment', 'xt179-colony-utility', silent,
    ['La dérivation', 'Detour'],
    ['Sans spéciaux, survivez trente secondes par manche face au Smasher ou battez-le pendant le transfert des chiffres.',
      'With specials off, survive thirty seconds each round against the Smasher or beat it while the numbers transfer.'],
    ['Le total du matin augmente à chaque caisse de nuit.', 'The morning total rises with each night crate.']),
  bout('import-joe-tactical', 'rival-lab', 'xt179-archives', close,
    ['Le registre du matin', 'Morning Ledger'],
    ['Le Joe classe les primes dans le registre de jour. Sans spéciaux, arrêtez son avancée par des frappes brèves à la limite de votre portée.',
      'The Joe files the bonuses in the day ledger. With specials disabled, halt its advance with short strikes at the edge of your reach.'],
    ['La ligne des frais reprend exactement le montant de la prime.', 'The fee line matches the bonus to the last credit.']),
  bout('ultramorph', 'hive', 'xt193-salvage-cradle', late,
    ['Dernier transfert', 'Last Transfer'],
    ['Survivez trente secondes par manche ou battez l’Ultramorph. Évitez sa longue portée jusqu’au retour des spéciaux après vingt secondes.',
      'Survive thirty seconds per round or beat the Ultramorph. Stay clear of its long reach until specials return after twenty seconds.'],
    ['Le convoyeur s’arrête. Les frais arrivent au guichet de paie.', 'The belt stops. The transfer fees reach the pay window.'])
]);

const payroll = ['04 h · Guichet de paie', '04:00 · Pay Window'];
const engineer = shift({
  id: 'engineer-wararmor', fighterId: 'import-engineer-wararmor', source: imports,
  sourceWork: 'Engineer · Armure de guerre, adaptation V106',
  channel: payroll, label: ['Engineer Armure de guerre · Le compte juste', 'War Armour Engineer · The Right Total'],
  prologue: ['Au guichet d’ORSAY, la déléguée de nuit tient trois bouts de papier. Une heure de salaire, une prime de risque, une prime de rendement. Elle confie leur addition à la tablette et choisit l’Engineer pour défendre le total.',
    'At the ORSAY pay window the night delegate holds three scraps of paper. An hour of pay, a hazard premium and an output bonus. She asks the tablet to add them up and chooses the Engineer to defend the total.'],
  epilogue: ['La déléguée recopie le montant dû sur la vitre du guichet. De chaque côté, les deux quarts se mettent à compter ensemble. Il manque encore la clef de la caisse où la direction garde leurs crédits.',
    'The delegate writes the amount owed on the pay window. On either side of the glass the two shifts start counting together. They still need the key to the box where management keeps their credits.']
}, [
  bout('import-engineer-respirator', 'containment', 'xt192-lv223-orrery', close,
    ['La première colonne', 'First Column'],
    ['MIRE projette les heures sur la carte. Face à l’Engineer en respirateur, laissez passer le premier coup et reprenez le centre sans spéciaux.',
      'MIRE projects the hours onto the map. Let the respirator Engineer’s first blow pass, then retake the centre without specials.'],
    ['Chaque ligne de paie a perdu la même heure.', 'Every pay entry is short by the same hour.']),
  bout('boiler', 'hive', 'xt193-abyssal-pumps', delay,
    ['Le prix du risque', 'Cost of Risk'],
    ['Le Boiler avance sur les bordereaux. Utilisez les vingt secondes de verrou pour ménager une distance de riposte.',
      'The Boiler advances on the weight slips. Use the twenty-second lock to leave enough room to counter.'],
    ['La prime de risque a disparu sur tous les retours à vide.', 'Every empty return is missing the hazard premium.']),
  bout('synth-heavy', 'rival-lab', 'xt190-evidence-stack', silent,
    ['Les frais fantômes', 'Phantom Fees'],
    ['Le Heavy tient les deux registres. Sans spéciaux, battez-le ou tenez trente secondes par manche pour comparer les montants.',
      'The Heavy holds both ledgers. With specials off, beat it or last thirty seconds per round to compare the amounts.'],
    ['Les frais du matin correspondent aux primes de nuit.', 'The morning fees match the night bonuses.']),
  bout('synth-tecsek', 'rival-lab', 'xt254-orsay', duel,
    ['Devant les deux quarts', 'Both Shifts Watching'],
    ['Le TecSek garde le guichet sur le quai de nuit. Sortez de sa portée puis utilisez l’impulsion de l’Engineer pour lui reprendre la vitre.',
      'The TecSek guards the pay window on the night dock. Move out of its reach and use the Engineer’s pulse to reclaim the window.'],
    ['Les deux quarts lisent enfin la même somme sur la vitre.', 'Both shifts can finally read the same total on the glass.'])
]);

const tecsek = shift({
  id: 'tecsek', fighterId: 'synth-tecsek', source: 'src/enemy-automaton-adaptations-v116.js',
  sourceWork: 'TecSek · registre MIRE V116',
  channel: payroll, label: ['TecSek · La caisse du vendredi', 'TecSek · Friday’s Cashbox'],
  prologue: ['Le vendredi, les cadres d’ORSAY se passent la clef d’une caisse en fer. Le TecSek du trésorier en protège le contenu jusqu’à la fin du quart. Prenez sa garde pour retrouver la destination des salaires disparus.',
    'On Fridays the ORSAY executives pass around the key to an iron cashbox. The treasurer’s TecSek guards it until the shift ends. Take its watch to trace the missing wages.'],
  epilogue: ['Le TecSek rapporte la caisse au trésorier. Sous le couvercle, un tableau donne la cote des huit modèles du relais. Les mises sont libellées en heures et en primes. La clef reste sur le quai pour la prochaine relève.',
    'The TecSek returns the cashbox to the treasurer. Inside the lid a board lists the odds for all eight relay models. The stakes are in hours and bonuses. The key stays on the dock for the next handover.']
}, [
  bout('import-synth-eloise', 'rival-lab', 'xt179-briefing', duel,
    ['Les consignes du trésorier', 'Treasurer’s Orders'],
    ['Eloise demande à voir le contenu de la caisse. Tenez-la au bout de votre allonge et avancez après son premier assaut.',
      'Eloise wants to see inside the box. Keep her at full reach and move in after her first attack.'],
    ['Le trésorier interdit de compter les crédits avant quatre heures.', 'The treasurer forbids counting the credits before four.']),
  bout('panther', 'pursuit', 'xt193-freight-flight-deck', sudden,
    ['La clef glisse', 'The Key Slips'],
    ['La clef tombe devant le Panther Alien. Un point de vie chacun et aucun spécial. Esquivez son premier bond avant de riposter.',
      'The key falls in front of the Panther Alien. One hit point each and no specials. Evade its first leap before you counter.'],
    ['La clef porte les initiales des quatre chefs de zone.', 'The key bears the initials of all four zone chiefs.']),
  bout('import-game-afe-synth-warden', 'rival-lab', 'xt190-adjudication-vault', hold,
    ['La cote du quart', 'Night Odds'],
    ['Battez le Warden ou survivez trente secondes par manche pendant la fermeture des paris. Rapprochez-vous entre ses impulsions.',
      'Beat the Warden or survive thirty seconds each round while betting closes. Move in between its pulses.'],
    ['Le montant des mises égale les retenues de la semaine.', 'The stakes add up to the week’s deductions.']),
  bout('import-engineer-wararmor', 'rival-lab', 'xt254-orsay', duel,
    ['Fermeture du guichet', 'Window Closed'],
    ['L’Engineer défend le total des deux équipes. Rapprochez-vous après son impulsion pour reprendre le contrôle du quai de nuit.',
      'The Engineer defends both crews’ total. Close in after its pulse to regain control of the night dock.'],
    ['Le trésorier récupère la caisse. La clef est restée du côté des ouvriers.', 'The treasurer takes the cashbox. The key remains on the workers’ side.'])
]);

export const XENO_TRIALS_NEW_CHARACTER_ROUTES_V254 = Object.freeze([
  stalker, synthetic, porter, snake, ultramorph, mechanoid, engineer, tecsek
]);
export const XENO_TRIALS_CHARACTER_ROUTES_V254 = Object.freeze([
  ...XENO_TRIALS_CHARACTER_ROUTES_V253, ...XENO_TRIALS_NEW_CHARACTER_ROUTES_V254
]);

export const XENO_TRIALS_CHARACTER_ROUTE_SERIES_V254 = indexRouteSeries({
  branch: XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V254, key: 'characterRoutesClearedV254',
  additions: XENO_TRIALS_NEW_CHARACTER_ROUTES_V254, previousView: getXenoTrialsCharacterRouteViewV253,
  previousChapter: resolveXenoTrialsCharacterRouteChapterV253
});
export const {
  clears: normalizeXenoTrialsCharacterRouteClearsV254,
  view: getXenoTrialsCharacterRouteViewV254,
  chapter: resolveXenoTrialsCharacterRouteChapterV254
} = XENO_TRIALS_CHARACTER_ROUTE_SERIES_V254;
