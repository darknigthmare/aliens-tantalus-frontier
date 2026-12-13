import { XENO_TRIALS_CHARACTER_ROUTES_V245, XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V245,
  getXenoTrialsCharacterRouteViewV245 } from './xeno-trials-character-routes-v245.js';

// Eight independent exhibits from the same seized MIRE terminal. The edition
// labels refer to registered models. All wagers and encounters are original.
export const XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V251 = XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V245;
const acts = [
  ['Chapitre 1 · Empreinte', 'Chapter 1 · Imprint', 'easy', 120],
  ['Chapitre 2 · Opposition', 'Chapter 2 · Objection', 'normal', 160],
  ['Chapitre 3 · Sursis', 'Chapter 3 · Reprieve', 'normal', 200],
  ['Chapitre 4 · Sentence', 'Chapter 4 · Ruling', 'hard', 300]
];
function exhibit(route, chapters) {
  return Object.freeze({ ...route, canonStatus: 'original-tantalus-simulation',
    sourceUrls: Object.freeze(route.sourceUrls),
    chapters: Object.freeze(chapters.map((chapter, index) => {
      const [act, actEn, difficulty, reward] = acts[index];
      return Object.freeze({ ...chapter, rules: Object.freeze(chapter.rules),
        id: `xt251-${route.id}-${index + 1}`, routeId: route.id,
        branch: XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V251, forcedPlayerId: route.fighterId,
        act, actEn, difficulty, reward, dossierId: chapter.opponentId,
        supervisor: route.supervisor, supervisorEn: route.supervisorEn,
        canonStatus: 'original-tantalus-simulation',
        ...(index === chapters.length - 1 ? { unlockId: route.fighterId } : {}) });
    })) });
}

const siren = exhibit({
  id: 'siren-relay', fighterId: 'mire-v210-siren',
  label: 'Siren · Ne coupez pas', labelEn: 'Siren · Stay on the Line',
  sourceWork: 'MIRE · Siren, index AFE2', sourceUrls: ['src/xeno-trials-research-v210.js'],
  supervisor: 'MIRE / Écoutes du quart', supervisorEn: 'MIRE / Watch Recordings',
  prologue: 'Dans le casque du cadre, une voix répète « Ne coupez pas ». Sa tablette a converti un appel de détresse en mise pour la table neuf. MIRE vous prête Siren. Rejouez les quatre paris avant que le quart de nuit ne reprenne la ligne.',
  prologueEn: 'A voice in the executive’s headset keeps saying “Stay on the line.” His tablet turned a distress call into a stake at Table Nine. MIRE lends you Siren. Replay all four bets before the night shift takes the line back.',
  epilogue: 'La voix énumère les noms de six techniciens. Le dernier est celui du cadre qui portait la tablette. MIRE enregistre son appel parmi les demandes de secours et vous laisse Siren.',
  epilogueEn: 'The voice lists six technicians. The last name belongs to the executive who carried the tablet. MIRE files his call with the rescue requests and leaves Siren in your care.'
}, [
  {
    title: 'Porteuse muette', titleEn: 'Silent Carrier',
    opponentId: 'runner', factionId: 'pursuit', stageId: 'xt190-specimen-transfer', rules: { noSpecial: true, timeLimitSeconds: 60 },
    briefing: 'Le Runner franchit le sas à chaque silence de la bande. Coupez son approche au corps à corps. Les spéciaux sont coupés pour isoler la voix.',
    briefingEn: 'The Runner crosses the airlock during each gap in the tape. Catch it at close range. Specials are disabled to isolate the voice.',
    event: 'Une seconde voix ordonne de fermer le canal médical.', eventEn: 'A second voice orders the medical channel closed.'
  },
  {
    title: 'Canal de secours', titleEn: 'Emergency Channel',
    opponentId: 'synth-guard', factionId: 'rival-lab', stageId: 'xt179-medical', rules: { specialLockSeconds: 20, timeLimitSeconds: 75 },
    briefing: 'Le Synth Guard couvre le poste médical. Profitez des vingt secondes sans spéciaux pour entrer à portée avant son premier élan.',
    briefingEn: 'The Synth Guard covers the medical station. Use the twenty seconds without specials to get inside its reach before its first rush.',
    event: 'La fermeture porte le numéro d’un pari encore ouvert.', eventEn: 'The closure bears the number of a wager still in play.'
  },
  {
    title: 'Trente secondes de souffle', titleEn: 'Thirty Seconds of Breathing',
    opponentId: 'prowler', factionId: 'pursuit', stageId: 'xt179-life-support', rules: { goal: 'survive', timeLimitSeconds: 30 },
    briefing: 'Tenez trente secondes par manche ou battez le Prowler. Dans le bruit des pompes, MIRE cherche combien de personnes respirent encore.',
    briefingEn: 'Last thirty seconds each round or defeat the Prowler. MIRE is counting breaths beneath the noise of the pumps.',
    event: 'Six respirations. La table n’en avait déclaré aucune.', eventEn: 'Six people breathing. The table declared none.'
  },
  {
    title: 'Ligne directe', titleEn: 'Direct Line',
    opponentId: 'synth-trooper', factionId: 'rival-lab', stageId: 'xt179-sensors', rules: { timeLimitSeconds: 60 },
    briefing: 'Le Trooper garde l’enregistrement intégral. Restez mobile et fermez la distance pour arracher la ligne à la table neuf.',
    briefingEn: 'The Trooper guards the complete recording. Keep moving and close the gap to take the line back from Table Nine.',
    event: 'La bande repart depuis le premier nom. Personne ne raccroche.', eventEn: 'The tape plays again from the first name. Nobody hangs up.'
  }
]);

const striker = exhibit({
  id: 'striker-shift', fighterId: 'mire-v210-striker',
  label: 'Striker · Le quart fantôme', labelEn: 'Striker · The Phantom Shift',
  sourceWork: 'MIRE · Striker, index AFE2', sourceUrls: ['src/xeno-trials-research-v210.js'],
  supervisor: 'MIRE / Temps de service', supervisorEn: 'MIRE / Duty Hours',
  prologue: 'La tablette saisie paie des heures supplémentaires à un atelier démonté depuis huit mois. Chaque cycle alimente la cagnotte de la table neuf. Avec Striker en prêt, remontez la chaîne de montage dans la mémoire de MIRE.',
  prologueEn: 'The seized tablet pays overtime to a workshop dismantled eight months ago. Each cycle feeds the pot at Table Nine. Borrow Striker and trace the assembly line through MIRE’s memory.',
  epilogue: 'Au bout de la chaîne, un seul badge pointe pour toute une équipe. Le prélèvement cesse. La caisse rend au quart de nuit huit mois de salaire et MIRE vous affecte Striker.',
  epilogueEn: 'At the end of the line, a single badge clocks in for an entire crew. The deductions stop. Payroll restores eight months of night wages and MIRE assigns Striker to you.'
}, [
  {
    title: 'La pointeuse', titleEn: 'The Time Clock',
    opponentId: 'runner', factionId: 'pursuit', stageId: 'xt179-workshop', rules: { noSpecial: true, timeLimitSeconds: 60 },
    briefing: 'Un Runner revient à chaque coup de sirène. Sans spéciaux, attendez qu’il se présente dans l’arc de vos bras.',
    briefingEn: 'A Runner returns with every shift whistle. With specials disabled, wait for it to enter the arc of your arms.',
    event: 'Le même badge ouvre deux ateliers à une seconde d’intervalle.', eventEn: 'The same badge opens two workshops one second apart.'
  },
  {
    title: 'Coulée à vide', titleEn: 'Dry Pour',
    opponentId: 'synth-trooper', factionId: 'rival-lab', stageId: 'xt193-casting-floor', rules: { timeLimitSeconds: 60 },
    briefing: 'La fonderie verse des primes pour du métal qui n’arrive jamais. Passez la garde du Trooper avec une avancée bien placée.',
    briefingEn: 'The foundry pays bonuses for metal that never arrives. Time a forward rush to get past the Trooper’s guard.',
    event: 'Le registre imprime des heures à chaque cycle de la presse.', eventEn: 'The ledger prints work hours on every press cycle.'
  },
  {
    title: 'Arrêt de ligne', titleEn: 'Line Stop',
    opponentId: 'smasher', factionId: 'containment', stageId: 'xt193-salvage-cradle', rules: { goal: 'survive', noSpecial: true, timeLimitSeconds: 30 },
    briefing: 'Le démontage bloque tous les spéciaux. Survivez trente secondes par manche face au Smasher ou devancez la fermeture par un K.-O.',
    briefingEn: 'Dismantling shuts down all specials. Survive the Smasher for thirty seconds each round or beat the shutdown with a knockout.',
    event: 'Presse immobilisée. Une dernière machine continue de pointer.', eventEn: 'Press halted. One last machine is still clocking in.'
  },
  {
    title: 'Le badge du contremaître', titleEn: 'The Foreman’s Badge',
    opponentId: 'synth-guard', factionId: 'rival-lab', stageId: 'xt179-synthetic-bay', rules: { specialLockSeconds: 20, timeLimitSeconds: 75 },
    briefing: 'Le badge est rivé au poignet du Guard. Gardez de l’endurance pendant les vingt premières secondes pour le repousser quand ses spéciaux reviendront.',
    briefingEn: 'The badge is riveted to the Guard’s wrist. Save stamina for the first twenty seconds so you can push it back when its specials return.',
    event: 'La pointeuse s’arrête sur un matricule de la direction.', eventEn: 'The clock stops on a director’s employee number.'
  }
]);

const comparison = exhibit({
  id: 'praetorian-comparison', fighterId: 'mire-v209-praetorian',
  label: 'Praetorian MIRE · Le témoin zéro', labelEn: 'MIRE Praetorian · Control Zero',
  sourceWork: 'MIRE · modèle de comparaison historique', sourceUrls: ['src/xeno-trials-research-v209.js'],
  supervisor: 'MIRE / Cabinet des étalons', supervisorEn: 'MIRE / Standards Office',
  prologue: 'Un arbitre a visé trois paris du même sceau « Praetorian ». La table neuf change de spécimen entre la pesée et le duel. MIRE vous confie son étalon historique pour comparer les trois dossiers, puis confronter l’arbitre.',
  prologueEn: 'An arbiter stamped three wagers with one Praetorian seal. Table Nine swaps specimens between weigh-in and duel. MIRE issues its historical control model to compare the three files and confront the arbiter.',
  epilogue: 'Les quatre empreintes demeurent distinctes au registre. Le prête-nom perd son siège à la table. Votre autorisation couvre uniquement le modèle de comparaison.',
  epilogueEn: 'The register keeps four distinct imprints. The proxy loses his seat at the table. Your authorization covers the control model alone.'
}, [
  {
    title: 'L’épaule du premier témoin', titleEn: 'The First Witness’s Shoulder',
    opponentId: 'mire-v210-praetorian-avp', factionId: 'containment', stageId: 'xt179-ship-docking', rules: { noSpecial: true, timeLimitSeconds: 75 },
    briefing: 'Le dossier AVP place son gardien à l’amarrage. Comparez vos appuis dans un duel sans spéciaux. Ne cédez pas le bord de la plateforme.',
    briefingEn: 'The AVP file places its guard at the dock. Compare your footing in a duel without specials. Hold the platform edge.',
    event: 'Le premier sceau vient des docks. Le second porte de la poussière de roche.', eventEn: 'The first seal came from the docks. Rock dust coats the second.'
  },
  {
    title: 'La marche de brèche', titleEn: 'The Breach Approach',
    opponentId: 'mire-v210-praetorian-afe', factionId: 'containment', stageId: 'xt192-lv895-engineer-ruins', rules: { timeLimitSeconds: 75 },
    briefing: 'Dans les ruines de LV-895, le modèle AFE couvre rapidement le terrain. Laissez son avancée se terminer avant de répondre de l’épaule.',
    briefingEn: 'In the LV-895 ruins the AFE model closes ground quickly. Let its advance finish before answering with a shoulder check.',
    event: 'La pesée AFE a servi pour deux grilles de paris.', eventEn: 'Two betting slips share the AFE weigh-in.'
  },
  {
    title: 'Le troisième sceau', titleEn: 'The Third Seal',
    opponentId: 'mire-v210-praetorian-afe2', factionId: 'containment', stageId: 'xt190-specimen-transfer', rules: { goal: 'survive', timeLimitSeconds: 30 },
    briefing: 'MIRE charge le profil AFE2. Ne poursuivez pas chaque repli. Survivez trente secondes par manche ou battez le dernier témoin.',
    briefingEn: 'MIRE loads the AFE2 profile. Resist chasing every retreat. Last thirty seconds each round or defeat the last witness.',
    event: 'Le sceau est authentique. La substitution vient du bureau des arbitres.', eventEn: 'The seal is genuine. The substitution came from the arbiters’ office.'
  },
  {
    title: 'Le prix de la pesée', titleEn: 'The Price of the Weigh-In',
    opponentId: 'synth-enforcer', factionId: 'rival-lab', stageId: 'xt190-adjudication-vault', rules: { specialLockSeconds: 20, timeLimitSeconds: 75 },
    briefing: 'L’Enforcer réclame vos trois relevés. Les spéciaux reviennent après vingt secondes. Renvoyez le mandataire à la table les mains vides.',
    briefingEn: 'The Enforcer demands all three readings. Specials return after twenty seconds. Send the proxy back to the table empty-handed.',
    event: 'Le registre refuse désormais un sceau commun aux quatre empreintes.', eventEn: 'The register now rejects a shared seal for the four imprints.'
  }
]);

const transit = exhibit({
  id: 'praetorian-afe2', fighterId: 'mire-v210-praetorian-afe2',
  label: 'Praetorian AFE2 · Le dernier berceau', labelEn: 'AFE2 Praetorian · The Last Cradle',
  sourceWork: 'MIRE · Praetorian, index AFE2', sourceUrls: ['src/xeno-trials-research-v210.js'],
  supervisor: 'MIRE / Convois privés', supervisorEn: 'MIRE / Private Convoys',
  prologue: 'La table neuf attribue au vainqueur le dernier berceau d’une navette de secours. Une équipe médicale y a pourtant déjà placé un blessé. Prenez le Praetorian AFE2 en prêt pour conserver la place jusqu’au décollage simulé.',
  prologueEn: 'Table Nine offers the last cradle on a rescue shuttle to the winner. Medics have already strapped a casualty into it. Borrow the AFE2 Praetorian to hold the berth until simulated takeoff.',
  epilogue: 'La navette décolle avec son patient. La tablette révèle le nom du perdant, le directeur qui avait signé la réquisition. Le Praetorian AFE2 reste affecté à votre terminal.',
  epilogueEn: 'The shuttle leaves with its patient. The tablet names the loser, the director who signed the requisition. The AFE2 Praetorian remains assigned to your terminal.'
}, [
  {
    title: 'Brancard prioritaire', titleEn: 'Priority Stretcher',
    opponentId: 'synth-containment', factionId: 'containment', stageId: 'xt193-triage-pavilion', rules: { noSpecial: true, timeLimitSeconds: 60 },
    briefing: 'La première escorte tente de dérouter le brancard. Les spéciaux sont suspendus au triage. Prenez la ligne avec vos frappes ordinaires.',
    briefingEn: 'The first escort tries to divert the stretcher. Specials are suspended in triage. Claim the lane with ordinary strikes.',
    event: 'Le brancard passe. La Compagnie classe le patient comme fret.', eventEn: 'The stretcher gets through. The Company reclassifies the patient as cargo.'
  },
  {
    title: 'Soute réservée', titleEn: 'Reserved Hold',
    opponentId: 'import-game-afe2-warden', factionId: 'rival-lab', stageId: 'xt190-specimen-transfer', rules: { specialLockSeconds: 20, timeLimitSeconds: 75 },
    briefing: 'Le Warden barre le transit. Laissez passer les vingt secondes de verrou avant de risquer un échange prolongé contre sa masse.',
    briefingEn: 'The Warden blocks transit. Wait out the twenty-second lock before risking a long exchange against its bulk.',
    event: 'Le poids du patient disparaît du manifeste. Son siège reste payé.', eventEn: 'The patient’s weight vanishes from the manifest. The berth is still paid for.'
  },
  {
    title: 'Amarres tendues', titleEn: 'Taut Moorings',
    opponentId: 'runner', factionId: 'pursuit', stageId: 'xt193-tender-service-rack', rules: { goal: 'survive', specialLockSeconds: 20, timeLimitSeconds: 30 },
    briefing: 'Repoussez le Runner ou tenez trente secondes par manche. Les spéciaux ne reviennent que pour les dix dernières secondes de chaque manche.',
    briefingEn: 'Beat the Runner or hold for thirty seconds each round. Specials return only for the final ten seconds of each round.',
    event: 'Le pilote attend la levée du dernier ordre de rappel.', eventEn: 'The pilot waits for the last recall order to be lifted.'
  },
  {
    title: 'Bon de départ', titleEn: 'Departure Slip',
    opponentId: 'synth-heavy', factionId: 'rival-lab', stageId: 'xt179-ship-extraction', rules: { timeLimitSeconds: 60 },
    briefing: 'Le Heavy a pris position au sas. Frappez en repli pour garder la distance et faire valider le départ du dernier berceau.',
    briefingEn: 'The Heavy has taken the airlock. Strike on the retreat to keep your distance and clear the last cradle for departure.',
    event: 'La mention « passager » est rétablie avant le largage.', eventEn: 'The passenger designation is restored before release.'
  }
]);

const grid = exhibit({
  id: 'grid-bouvet', fighterId: 'grid',
  label: 'Grid · Les neuf cases', labelEn: 'Grid · Nine Squares',
  sourceWork: 'Alien vs. Predator (2004)', sourceUrls: ['https://www.20thcenturystudios.com/movies/alien-vs-predator'],
  supervisor: 'MIRE / Prospection polaire', supervisorEn: 'MIRE / Polar Survey',
  prologue: 'Sur la tablette du cadre, une concession polaire est découpée en neuf cases. Chaque victoire à la table neuf déplace une borne. MIRE vous prête Grid pour retrouver les limites d’origine dans la simulation de Bouvetøya.',
  prologueEn: 'On the executive’s tablet a polar concession is split into nine squares. Each victory at Table Nine moves a marker. Borrow Grid to trace the original boundary in MIRE’s Bouvetøya simulation.',
  epilogue: 'Les neuf cases se superposent. Le vainqueur faisait payer neuf concessions pour un seul couloir. Le cadastre gèle les ventes et MIRE vous conserve Grid.',
  epilogueEn: 'All nine squares overlap. The winner was charging for nine concessions on a single corridor. The registry freezes sales and MIRE lets you retain Grid.'
}, [
  {
    title: 'La borne noire', titleEn: 'Black Marker',
    opponentId: 'arachnoid', factionId: 'pursuit', stageId: 'xt196-bouvet-pyramid-entrance', rules: { timeLimitSeconds: 60 },
    briefing: 'L’Arachnoid défend le premier jalon. Profitez de la détente de Grid pour changer de côté quand le terrain se referme.',
    briefingEn: 'The Arachnoid guards the first marker. Use Grid’s jump to switch sides when space runs out.',
    event: 'Sous la glace, deux numéros désignent la même pierre.', eventEn: 'Under the ice, two numbers identify the same stone.'
  },
  {
    title: 'Le relevé du géomètre', titleEn: 'The Surveyor’s Reading',
    opponentId: 'synth-sniper', factionId: 'rival-lab', stageId: 'xt193-polar-operations', rules: { noSpecial: true, timeLimitSeconds: 60 },
    briefing: 'Aucun spécial dans la salle des cartes. Réduisez l’écart avec le Sniper avant qu’il ne puisse vous repousser vers le mur.',
    briefingEn: 'No specials in the chart room. Close on the Sniper before it can drive you back against the wall.',
    event: 'La carte papier ne porte qu’une seule limite.', eventEn: 'The paper chart shows only one boundary.'
  },
  {
    title: 'Dérive des coordonnées', titleEn: 'Coordinate Drift',
    opponentId: 'defender', factionId: 'containment', stageId: 'xt193-basalt-survey-vault', rules: { goal: 'survive', timeLimitSeconds: 30 },
    briefing: 'MIRE recale le plan sur la roche. Battez le Defender ou esquivez ses assauts pendant trente secondes par manche.',
    briefingEn: 'MIRE aligns the survey with the bedrock. Defeat the Defender or evade its attacks for thirty seconds per round.',
    event: 'Huit bornes migrent au même instant vers l’entrée de la pyramide.', eventEn: 'Eight markers move to the pyramid entrance at the same instant.'
  },
  {
    title: 'Une seule entrée', titleEn: 'One Way In',
    opponentId: 'warrior', factionId: 'hive', stageId: 'xt196-bouvet-pyramid-entrance', rules: { timeLimitSeconds: 75 },
    briefing: 'Le Warrior occupe le point de jonction. Gardez vos distances avec la queue de Grid, puis reprenez l’entrée dès que sa garde s’ouvre.',
    briefingEn: 'The Warrior holds the junction. Keep it at bay with Grid’s tail and reclaim the entrance as soon as its guard opens.',
    event: 'La neuvième parcelle porte les huit anciens numéros.', eventEn: 'The ninth plot bears all eight previous numbers.'
  }
]);

const crusher = exhibit({
  id: 'crusher-acm', fighterId: 'crusher-acm',
  label: 'Crusher ACM · Le poids des absents', labelEn: 'ACM Crusher · Dead Weight',
  sourceWork: 'Aliens: Colonial Marines (2013)', sourceUrls: ['https://store.steampowered.com/app/49540/Aliens_Colonial_Marines_Collection/'],
  supervisor: 'MIRE / Sinistres coloniaux', supervisorEn: 'MIRE / Colonial Claims',
  prologue: 'Le chargement d’un transport colonial pèse plus lourd au retour qu’au départ. La table neuf parie sur le nombre d’absents. MIRE vous prête le Crusher ACM pour refaire la pesée sans le correctif de la Compagnie.',
  prologueEn: 'A colonial transport returns heavier than it left. Table Nine is betting on the missing crew count. MIRE lends you the ACM Crusher to repeat the weigh-in without the Company correction.',
  epilogue: 'Le supplément de masse vient de caisses de fret ajoutées après le départ. Les disparus restent sur les listes de recherche. Le Crusher ACM passe sous votre autorisation.',
  epilogueEn: 'The extra weight came from freight loaded after departure. The missing crew stay on the search lists. MIRE grants you permanent access to the ACM Crusher.'
}, [
  {
    title: 'Mise à zéro', titleEn: 'Zero the Scale',
    opponentId: 'boiler', factionId: 'hive', stageId: 'xt192-hadleys-hope-street', rules: { noSpecial: true, timeLimitSeconds: 60 },
    briefing: 'Le Boiler bloque le pont-bascule. Sans charge spéciale, avancez à couvert de votre garde et frappez au contact.',
    briefingEn: 'The Boiler blocks the weighbridge. With your special charge disabled, cover your advance and hit at close range.',
    event: 'Le pont-bascule garde la trace d’un second chargement.', eventEn: 'The weighbridge retains a trace of a second loading.'
  },
  {
    title: 'Le bordereau blanc', titleEn: 'The Blank Docket',
    opponentId: 'spitter', factionId: 'pursuit', stageId: 'xt196-hadleys-hope-operations', rules: { specialLockSeconds: 20, timeLimitSeconds: 60 },
    briefing: 'Fermez la distance avec le Spitter pendant les vingt secondes de verrou. La copie du bordereau attend derrière lui.',
    briefingEn: 'Close on the Spitter during the twenty-second lock. A copy of the docket is waiting behind it.',
    event: 'La copie indique une destination militaire et un poids nul.', eventEn: 'The copy lists a military destination and zero weight.'
  },
  {
    title: 'Contrepoids', titleEn: 'Counterweight',
    opponentId: 'synth-heavy', factionId: 'rival-lab', stageId: 'xt192-sulaco-hangar', rules: { goal: 'survive', timeLimitSeconds: 30 },
    briefing: 'Le Heavy tente de clore l’inventaire. Tenez trente secondes par manche ou battez-le avant la fin de la pesée.',
    briefingEn: 'The Heavy tries to close the inventory. Hold for thirty seconds each round or beat it before the weigh-in ends.',
    event: 'Une seconde soute apparaît entre deux relevés du même vol.', eventEn: 'A second hold appears between readings from the same flight.'
  },
  {
    title: 'Le fret des morts', titleEn: 'Freight of the Dead',
    opponentId: 'ravager', factionId: 'hive', stageId: 'xt193-freight-flight-deck', rules: { timeLimitSeconds: 75 },
    briefing: 'Le Ravager couvre la dernière signature du manifeste. Laissez-lui engager sa frappe, puis imposez le poids du Crusher dans l’ouverture.',
    briefingEn: 'The Ravager guards the last signature on the manifest. Wait for it to commit to a strike, then drive the Crusher through the opening.',
    event: 'La liste du fret et celle des disparus sont enfin séparées.', eventEn: 'The freight list and the missing persons list are finally separate.'
  }
]);

const guard = exhibit({
  id: 'synth-guard-afe', fighterId: 'synth-guard',
  label: 'Synth Guard · La neuvième chaise', labelEn: 'Synth Guard · The Ninth Chair',
  sourceWork: 'Aliens: Fireteam Elite (2021)', sourceUrls: ['https://store.steampowered.com/app/1549970/Aliens_Fireteam_Elite/'],
  supervisor: 'MIRE / Protocole de séance', supervisorEn: 'MIRE / Session Protocol',
  prologue: 'Huit cadres votent à l’unanimité. Le procès-verbal compte neuf signatures. Le Synth Guard de service a vu entrer le dernier mandataire. MIRE vous prête sa mémoire de garde pour retrouver la neuvième chaise.',
  prologueEn: 'Eight executives vote unanimously. The minutes carry nine signatures. The Synth Guard on duty saw the last proxy arrive. MIRE lends you its watch memory to find the ninth chair.',
  epilogue: 'Sous la chaise, un câble relie le terminal du président à huit autres tablettes. Chaque joueur a reçu le même vote avec une seconde de retard. Le Guard est relevé de son poste et rejoint votre registre.',
  epilogueEn: 'Under the chair a cable runs from the chairman’s terminal to eight other tablets. Every player received the same vote a second late. The Guard comes off duty and joins your register.'
}, [
  {
    title: 'Contrôle des badges', titleEn: 'Badge Check',
    opponentId: 'synth-trooper', factionId: 'rival-lab', stageId: 'xt192-endeavor-hangar', rules: { noSpecial: true, timeLimitSeconds: 60 },
    briefing: 'Le Trooper se présente avec deux badges. Interceptez-le à l’entrée du hangar. Le protocole d’accueil interdit les spéciaux.',
    briefingEn: 'The Trooper arrives with two badges. Intercept it at the hangar entrance. Reception protocol forbids specials.',
    event: 'Les deux badges ouvrent la même cabine.', eventEn: 'Both badges open the same cabin.'
  },
  {
    title: 'Séance privée', titleEn: 'Closed Session',
    opponentId: 'synth-enforcer', factionId: 'rival-lab', stageId: 'xt179-briefing', rules: { specialLockSeconds: 20, timeLimitSeconds: 75 },
    briefing: 'L’Enforcer vous dispute l’accès à la cabine. Préparez votre charge pendant les vingt secondes de suspension des spéciaux.',
    briefingEn: 'The Enforcer contests your access to the cabin. Set up your rush during the twenty-second suspension of specials.',
    event: 'La cabine contient huit écrans et un fauteuil vide.', eventEn: 'Inside the cabin are eight screens and one empty chair.'
  },
  {
    title: 'Le compte des voix', titleEn: 'Counting the Votes',
    opponentId: 'synth-sniper', factionId: 'rival-lab', stageId: 'xt190-executive-gallery', rules: { goal: 'survive', timeLimitSeconds: 30 },
    briefing: 'Le Sniper protège le dépouillement. Battez-le ou survivez trente secondes à chaque manche pendant la lecture des votes.',
    briefingEn: 'The Sniper protects the count. Defeat it or last thirty seconds each round while the votes are read.',
    event: 'Les neuf voix hésitent sur le même mot.', eventEn: 'All nine voices stumble over the same word.'
  },
  {
    title: 'Fauteuil de présidence', titleEn: 'The Chairman’s Seat',
    opponentId: 'import-game-afe-synth-warden', factionId: 'rival-lab', stageId: 'xt190-adjudication-vault', rules: { timeLimitSeconds: 75 },
    briefing: 'Le Warden de la présidence verrouille la chambre. Tenez votre garde jusqu’au premier faux pas et disputez-lui la neuvième chaise.',
    briefingEn: 'The chairman’s Warden seals the chamber. Keep your guard up until its first misstep, then take the ninth chair.',
    event: 'Le procès-verbal porte désormais une seule signature.', eventEn: 'The minutes now bear a single signature.'
  }
]);

const mantis = exhibit({
  id: 'mantis-kenner', fighterId: 'mantis',
  label: 'Mantis Alien · La verrière', labelEn: 'Mantis Alien · The Glasshouse',
  sourceWork: 'Aliens · NECA Kenner Tribute, Series 10',
  sourceUrls: ['https://store.necaonline.com/blogs/news/shipping-this-week-aliens-series-10-freddy-s-revenge-1-4-scale-freddy-and-foam-space-jockey'],
  supervisor: 'MIRE / Cultures sous verre', supervisorEn: 'MIRE / Glasshouse Cultures',
  prologue: 'Une serre est passée de main en main à la table neuf. Le dernier propriétaire a mis en jeu l’air du quartier. La tablette conserve le reflet vert du Mantis Alien derrière la vitre. Empruntez ce modèle et rejouez la vente.',
  prologueEn: 'A glasshouse has changed hands repeatedly at Table Nine. Its last owner wagered the district’s air supply. The tablet preserves the green reflection of the Mantis Alien behind the glass. Borrow that model and replay the sale.',
  epilogue: 'Le lot vendu ne comprenait que les vitres. La colonie récupère son réseau d’air. Une feuille séchée reste collée à la tablette quand MIRE libère le Mantis Alien.',
  epilogueEn: 'Only the panes of glass were included in the sale. The colony gets its air supply back. A dried leaf clings to the tablet as MIRE releases the Mantis Alien.'
}, [
  {
    title: 'Ombre sur le verre', titleEn: 'Shadow on the Glass',
    opponentId: 'panther', factionId: 'pursuit', stageId: 'xt179-bioforge', rules: { timeLimitSeconds: 60 },
    briefing: 'Panther longe les cuves de la serre. Gardez-le au bout de vos avant-bras et coupez sa course avant le contact.',
    briefingEn: 'Panther circles the glasshouse tanks. Keep it at the tips of your forearms and interrupt its run before contact.',
    event: 'Le premier contrat mentionne seulement la verrière.', eventEn: 'The first contract mentions only the glass roof.'
  },
  {
    title: 'L’air à crédit', titleEn: 'Air on Credit',
    opponentId: 'gorilla', factionId: 'hive', stageId: 'xt193-cloud-harvester', rules: { noSpecial: true, timeLimitSeconds: 75 },
    briefing: 'Le collecteur reste aux mains de Gorilla. Sans spéciaux, ménagez une sortie après chaque frappe pour éviter de rester coincé.',
    briefingEn: 'Gorilla still holds the collector. Without specials, leave room to escape after every strike so you can avoid being pinned.',
    event: 'Le relevé des vannes figure dans une annexe ajoutée après la vente.', eventEn: 'Valve readings appear in a rider added after the sale.'
  },
  {
    title: 'Le dernier cycle', titleEn: 'The Last Cycle',
    opponentId: 'rhino', factionId: 'containment', stageId: 'xt179-colony-utility', rules: { goal: 'survive', timeLimitSeconds: 30 },
    briefing: 'Rhino occupe les conduits. Laissez passer sa charge et survivez trente secondes par manche, ou mettez-le hors combat.',
    briefingEn: 'Rhino occupies the ducts. Evade its charge and survive thirty seconds each round, or knock it out.',
    event: 'Les conduits alimentent aussi l’habitat. L’annexe aurait vendu l’air de tous.', eventEn: 'The ducts also feed the habitat. The rider would have sold everyone’s air.'
  },
  {
    title: 'Prix de réserve', titleEn: 'Reserve Price',
    opponentId: 'razor-claws', factionId: 'pursuit', stageId: 'xt179-colony-civic', rules: { timeLimitSeconds: 60 },
    briefing: 'Razor Claws porte le dernier pli de l’acheteur. Battez-le au centre de la colonie pour rouvrir la vente aux habitants.',
    briefingEn: 'Razor Claws carries the buyer’s last sealed bid. Defeat it in the colony centre to reopen the sale to residents.',
    event: 'Le conseil annule l’annexe et remet les vannes en service.', eventEn: 'The council voids the rider and brings the valves back online.'
  }
]);

export const XENO_TRIALS_NEW_CHARACTER_ROUTES_V251 = Object.freeze([
  siren, striker, comparison, transit, grid, crusher, guard, mantis
]);
export const XENO_TRIALS_CHARACTER_ROUTES_V251 = Object.freeze([
  ...XENO_TRIALS_CHARACTER_ROUTES_V245, ...XENO_TRIALS_NEW_CHARACTER_ROUTES_V251
]);

function clearedPrefix(route, saved) {
  if (!saved || !Object.hasOwn(saved, route.id) || !Array.isArray(saved[route.id])) return [];
  const prefix = [];
  for (const chapter of route.chapters) {
    if (saved[route.id][prefix.length] !== chapter.id) break;
    prefix.push(chapter.id);
  }
  return prefix;
}

export function normalizeXenoTrialsCharacterRouteClearsV251(saved) {
  const cleared = {};
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return cleared;
  for (const route of XENO_TRIALS_NEW_CHARACTER_ROUTES_V251) {
    const prefix = clearedPrefix(route, saved);
    if (prefix.length) cleared[route.id] = prefix;
  }
  return cleared;
}

export function getXenoTrialsCharacterRouteViewV251(id, modes) {
  const route = XENO_TRIALS_NEW_CHARACTER_ROUTES_V251.find(entry => entry.id === id);
  if (!route) return getXenoTrialsCharacterRouteViewV245(id, modes);
  const count = clearedPrefix(route, modes?.characterRoutesClearedV251).length;
  return { ...route, clearedCount: count, completed: count === route.chapters.length,
    nextChapterId: route.chapters[count]?.id ?? null,
    chapters: route.chapters.map((chapter, index) => ({ ...chapter, open: index <= count, cleared: index < count })) };
}

export function resolveXenoTrialsCharacterRouteChapterV251(id, modes) {
  const route = XENO_TRIALS_CHARACTER_ROUTES_V251.find(entry => entry.chapters.some(chapter => chapter.id === id));
  return route ? getXenoTrialsCharacterRouteViewV251(route.id, modes).chapters.find(chapter => chapter.id === id && chapter.open) || null : null;
}
