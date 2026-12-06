import { XENO_TRIALS_CHARACTER_ROUTES_V234, XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V234,
  getXenoTrialsCharacterRouteViewV234 } from './xeno-trials-character-routes-v234.js';

export const XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V235 = XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V234;

const acts = [
  ['Chapitre 1 · Amorçage', 'Chapter 1 · Calibration'],
  ['Chapitre 2 · Rivalité', 'Chapter 2 · Rivalry'],
  ['Chapitre 3 · Revers', 'Chapter 3 · Setback'],
  ['Chapitre 4 · Finale', 'Chapter 4 · Finale']
];
function authorRoute(route, entries) {
  return Object.freeze({ ...route, sourceUrls: Object.freeze(route.sourceUrls),
    canonStatus: 'original-tantalus-simulation',
    chapters: Object.freeze(entries.map((chapter, index) => Object.freeze({ ...chapter,
      id: 'xt235-' + route.id + '-' + (index + 1), routeId: route.id,
      branch: XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V235, forcedPlayerId: route.fighterId,
      act: acts[index][0], actEn: acts[index][1], dossierId: chapter.opponentId,
      supervisor: route.supervisor, supervisorEn: route.supervisorEn,
      canonStatus: 'original-tantalus-simulation', rules: Object.freeze(chapter.rules),
      ...(index === 3 ? { unlockId: route.fighterId } : {})
    }))) });
}

const arachnoid = authorRoute({
  id: 'arachnoid-capcom', fighterId: 'arachnoid', startsUnlocked: true,
  label: 'Arachnoid · La trace chromatique', labelEn: 'Arachnoid · The Chromatic Trace',
  sourceWork: 'Alien vs. Predator — Capcom (1994)',
  sourceUrls: ['https://www.arcade-museum.com/Videogame/alien-vs-predator'],
  supervisor: 'MIRE / Contrôle des lignées', supervisorEn: 'MIRE / Lineage Control',
  prologue: 'Un dossier MIRE mélange deux relevés chromatiques de l’Arachnoid Capcom. L’opérateur conserve son modèle Grey ou Purple déjà possédé et suit une comparaison de mobilité dans le laboratoire reconstruit de l’arcade. Les couleurs ne créent pas une seconde espèce. Les contrôles corporatistes et la rupture de télémétrie sont une fiction Tantalus, sans modifier le scénario du jeu de 1994 ni commander la créature.',
  prologueEn: 'A MIRE dossier mixes two colour readings of the Capcom Arachnoid. The operator retains the already owned Grey or Purple model and follows a mobility comparison in the reconstructed arcade laboratory. The colours do not create a second species. Corporate checks and the telemetry break are Tantalus fiction, without changing the 1994 game story or commanding the creature.',
  epilogue: 'La trace est dissociée des changements de palette. MIRE conserve le même identifiant Arachnoid et les variantes Grey et Purple déjà disponibles. Le dossier ne coûte ni n’accorde un second spécimen. Razor Claws reste un rival comparatif ; aucune nouvelle scène du jeu Capcom n’est revendiquée.',
  epilogueEn: 'The trace is separated from palette changes. MIRE retains the same Arachnoid identifier and the already available Grey and Purple variants. The dossier neither charges for nor grants a second specimen. Razor Claws remains a comparison rival; no new Capcom game scene is claimed.'
}, [
  {
    title: 'La couleur et la mesure', titleEn: 'Colour and Measurement',
    briefing: 'Un Working Joe Classic de comparaison occupe le laboratoire Capcom reconstruit. Sans spéciaux, relevez l’approche et les frappes ordinaires de l’Arachnoid. Le Joe est une cible de mesure importée d’Isolation, pas un personnage ajouté à l’arcade.',
    briefingEn: 'A comparison Classic Working Joe occupies the reconstructed Capcom laboratory. Without specials, record the Arachnoid’s approach and ordinary strikes. The Joe is an Isolation measurement target, not a character added to the arcade.',
    event: 'Les appuis sont mesurés sans dépendre de la palette. La trace suivante correspond au modèle Razor Claws.',
    eventEn: 'Footwork is measured independently of the palette. The next trace corresponds to the Razor Claws model.',
    opponentId: 'import-joe-classic', factionId: 'containment', stageId: 'xt198-arcade-containment-laboratory', difficulty: 'easy',
    rules: { noSpecial: true, timeLimitSeconds: 60 }, reward: 120
  },
  {
    title: 'Le retour des griffes', titleEn: 'The Claws Return',
    briefing: 'Razor Claws met les changements de distance à l’épreuve. Comparez sa vitesse à l’entrée courte de l’Arachnoid dans le même relevé de laboratoire. Les touches, la garde et les récupérations utilisent les capacités propres déjà admises des deux modèles.',
    briefingEn: 'Razor Claws tests changes of distance. Compare its speed against the Arachnoid’s short entry within the same laboratory record. Strikes, guard and recovery use the two models’ own existing admitted abilities.',
    event: 'Une incohérence d’index interrompt le suivi. MIRE charge un contact de contrôle pour éprouver la conservation de la trace.',
    eventEn: 'An index inconsistency interrupts tracking. MIRE loads a control contact to test retention of the trace.',
    opponentId: 'razor-claws', factionId: 'pursuit', stageId: 'xt198-arcade-containment-laboratory', difficulty: 'normal',
    rules: { timeLimitSeconds: 75 }, reward: 160
  },
  {
    title: 'Le relevé brouillé', titleEn: 'The Obscured Reading',
    briefing: 'Un Synth Guard comparatif maintient la pression pendant la réparation de l’index. Éliminez le contact ou survivez au chrono de chaque manche. Cette panne reconstruite ne change pas l’identité ou la couleur de l’Arachnoid sélectionné.',
    briefingEn: 'A comparison Synth Guard maintains pressure while the index is repaired. Eliminate the contact or survive each round’s clock. This reconstructed failure does not change the selected Arachnoid’s identity or colour.',
    event: 'L’index retrouve sa continuité. Razor Claws peut être chargé de nouveau avec une difficulté renforcée.',
    eventEn: 'The index regains continuity. Razor Claws can be loaded again at increased difficulty.',
    opponentId: 'synth-guard', factionId: 'containment', stageId: 'xt198-arcade-containment-laboratory', difficulty: 'normal',
    rules: { goal: 'survive', timeLimitSeconds: 30 }, reward: 200
  },
  {
    title: 'Une seule identité', titleEn: 'One Identity',
    briefing: 'Razor Claws revient dans une fenêtre plus courte. Confirmez l’interception après l’interruption et clôturez le relevé sans modifier les statistiques natives ni remplacer Grey par Purple. La palette reste le choix déjà autorisé de l’opérateur.',
    briefingEn: 'Razor Claws returns within a shorter window. Confirm interception after the interruption and close the reading without changing native statistics or replacing Grey with Purple. The palette remains the operator’s already authorized choice.',
    event: 'Le dossier Arachnoid est validé. Ses deux palettes conservent leur accès existant, sans second déblocage.',
    eventEn: 'The Arachnoid dossier is validated. Both palettes retain existing access, without a second unlock.',
    opponentId: 'razor-claws', factionId: 'pursuit', stageId: 'xt198-arcade-containment-laboratory', difficulty: 'hard',
    rules: { timeLimitSeconds: 60 }, reward: 300
  }
]);

const trooper = authorRoute({
  id: 'synth-trooper-afe', fighterId: 'synth-trooper',
  label: 'Synth Trooper · La ligne de commande', labelEn: 'Synth Trooper · The Command Line',
  sourceWork: 'Aliens: Fireteam Elite (2021)',
  sourceUrls: ['https://store.steampowered.com/app/1549970/Aliens_Fireteam_Elite/'],
  supervisor: 'MIRE / Doctrine de tir', supervisorEn: 'MIRE / Firing Doctrine',
  prologue: 'Le laboratoire prête le Synth Trooper du registre Fireteam Elite et charge la raffinerie de Katanga. Des consignes d’accès corporatistes incompatibles servent de fil au dossier : contact sans tir, reprise du système de projection, puis interruption biologique. Ce conflit interne est une fiction MIRE. Il n’ajoute ni bataille de Katanga ni équipement au modèle admis.',
  prologueEn: 'The laboratory loans the Fireteam Elite roster Synth Trooper and loads the Katanga refinery. Incompatible corporate access instructions connect the dossier: contact without gunfire, recovery of the projection system, then a biological interruption. This internal conflict is MIRE fiction. It adds neither a Katanga battle nor equipment to the admitted model.',
  epilogue: 'La ligne de commande est recoupée avec les mesures de contact et de tir. Le Synth Trooper reçoit son autorisation permanente propre ; Guard, Sniper et Heavy restent des modèles distincts. Aucun ordre clandestin de MIRE n’est attribué au récit de Fireteam Elite.',
  epilogueEn: 'The command line is cross-checked against contact and firing measurements. The Synth Trooper receives its own permanent authorization; Guard, Sniper and Heavy remain separate models. No clandestine MIRE instruction is attributed to the Fireteam Elite story.'
}, [
  {
    title: 'La consigne muette', titleEn: 'The Silent Instruction',
    briefing: 'Face au Synth Guard, MIRE désactive les spéciaux et mesure l’approche du Trooper sans son tir spécial. Engagez par les frappes natives et la garde ; aucune arme supplémentaire n’est accordée pour contourner cette restriction.',
    briefingEn: 'Against the Synth Guard, MIRE disables specials and measures the Trooper’s approach without its special shot. Engage with native strikes and guard; no additional weapon is granted to bypass the restriction.',
    event: 'Le contrôle de contact est conservé. Un Spitter comparatif est chargé pour vérifier le retour de la projection.',
    eventEn: 'The contact control is retained. A comparison Spitter is loaded to verify recovery of projection.',
    opponentId: 'synth-guard', factionId: 'containment', stageId: 'xt192-katanga-refinery', difficulty: 'easy',
    rules: { noSpecial: true, timeLimitSeconds: 60 }, reward: 120
  },
  {
    title: 'Vingt secondes de silence', titleEn: 'Twenty Seconds of Silence',
    briefing: 'Les spéciaux des deux modèles restent verrouillés pendant vingt secondes. Gérez l’approche du Spitter, puis retrouvez les émissions natives après l’ouverture effective du verrou. Le laboratoire compare deux projectiles distincts, sans transformer le Trooper en cracheur d’acide.',
    briefingEn: 'Both models’ specials remain locked for twenty seconds. Manage the Spitter’s approach, then recover native emissions when the lock actually opens. The laboratory compares two distinct projectiles without turning the Trooper into an acid spitter.',
    event: 'Le verrou de projection est mesuré. Une alerte de proximité interrompt la confrontation à distance.',
    eventEn: 'The projection lock is measured. A proximity alert interrupts the ranged comparison.',
    opponentId: 'spitter', factionId: 'rival-lab', stageId: 'xt192-katanga-refinery', difficulty: 'normal',
    rules: { specialLockSeconds: 20, timeLimitSeconds: 75 }, reward: 160
  },
  {
    title: 'Le contact rapproché', titleEn: 'Close Contact',
    briefing: 'Un Runner d’Alien³ est chargé comme contact biologique comparatif de proximité. Éliminez-le ou gardez le Trooper opérationnel jusqu’à la fin de chaque manche. Ce modèle de mesure n’est pas identifié comme une nouvelle rencontre canonique de Katanga.',
    briefingEn: 'An Alien³ Runner is loaded as a close biological comparison contact. Eliminate it or keep the Trooper operational until each round ends. This measurement model is not identified as a new canonical Katanga encounter.',
    event: 'La pression rapprochée est archivée. Le laboratoire rétablit le Spitter pour confirmer la doctrine de tir.',
    eventEn: 'Close pressure is archived. The laboratory restores the Spitter to confirm firing doctrine.',
    opponentId: 'runner', factionId: 'pursuit', stageId: 'xt192-katanga-refinery', difficulty: 'normal',
    rules: { goal: 'survive', timeLimitSeconds: 30 }, reward: 200
  },
  {
    title: 'La ligne rétablie', titleEn: 'The Restored Line',
    briefing: 'Le Spitter revient à difficulté renforcée. Sans verrou initial, confirmez la ligne de tir et les reprises de garde avec le kit propre du Synth Trooper. La validation clôt un conflit d’ordres simulé, sans attribuer de conscience ou de loyauté nouvelle au modèle.',
    briefingEn: 'The Spitter returns at increased difficulty. Without an initial lock, confirm the firing line and guard recovery with the Synth Trooper’s own kit. Validation closes a simulated instruction conflict, without assigning new consciousness or allegiance to the model.',
    event: 'Le relevé de doctrine est validé. Le Synth Trooper reçoit son autorisation permanente MIRE.',
    eventEn: 'The doctrine reading is validated. The Synth Trooper receives permanent MIRE authorization.',
    opponentId: 'spitter', factionId: 'rival-lab', stageId: 'xt192-katanga-refinery', difficulty: 'hard',
    rules: { timeLimitSeconds: 60 }, reward: 300
  }
]);

const combatSynthetic = authorRoute({
  id: 'combat-synthetic-avp2', fighterId: 'drive-v123-game-combat-synthetic-avp2',
  label: 'Combat Synthetic AvP2 · Le seuil désarmé', labelEn: 'AvP2 Combat Synthetic · The Unarmed Threshold',
  sourceWork: 'Aliens versus Predator 2 (2001)',
  sourceUrls: ['https://en.wikipedia.org/wiki/Aliens_versus_Predator_2'],
  supervisor: 'MIRE / Admission des unités', supervisorEn: 'MIRE / Unit Admission',
  prologue: 'MIRE prête le Combat Synthetic « unité désarmée — Altered » déjà présent au registre. Les relevés emploient les reconstructions du complexe avancé et des ruines de LV-1201. L’absence d’arme appartient à cette adaptation admise : aucune arme du jeu n’est inventée ou remise automatiquement. Un modèle blindé distinct sert à contrôler les limites de l’unité.',
  prologueEn: 'MIRE loans the existing roster Combat Synthetic “unarmed unit — Altered”. Readings use reconstructions of LV-1201’s forward facility and ancient ruins. The missing weapon belongs to this admitted adaptation: no game weapon is invented or automatically restored. A separate armored model provides a control for the unit’s limits.',
  epilogue: 'Le seuil d’admission est établi pour l’unité désarmée. Son autorisation permanente ne remplace pas le synthétique de combat blindé du registre et ne restaure pas un arsenal absent. Les incidents restent des évaluations Tantalus, sans réécrire la campagne d’Aliens versus Predator 2.',
  epilogueEn: 'The admission threshold is established for the unarmed unit. Its permanent authorization neither replaces the roster’s armored combat synthetic nor restores a missing arsenal. The incidents remain Tantalus evaluations without rewriting the Aliens versus Predator 2 campaign.'
}, [
  {
    title: 'Le contrôle sans arme', titleEn: 'The Unarmed Control',
    briefing: 'Un Working Joe Classic sert de repère de contact dans le complexe reconstruit. Sans spéciaux, mesurez l’approche et les frappes de l’unité désarmée. Ce Joe comparatif ne devient pas une unité d’AvP2.',
    briefingEn: 'A Classic Working Joe provides a contact reference in the reconstructed facility. Without specials, measure the unarmed unit’s approach and strikes. This comparison Joe does not become an AvP2 unit.',
    event: 'Le contrôle confirme le contact non armé. Un synthétique blindé distinct prend le seuil suivant.',
    eventEn: 'The control confirms unarmed contact. A separate armored synthetic takes the next threshold.',
    opponentId: 'import-joe-classic', factionId: 'containment', stageId: 'xt192-lv1201-forward-facility', difficulty: 'easy',
    rules: { noSpecial: true, timeLimitSeconds: 60 }, reward: 120
  },
  {
    title: 'Deux admissions distinctes', titleEn: 'Two Separate Admissions',
    briefing: 'Le synthétique de combat blindé éprouve le modèle AvP2 dans les ruines reconstruites. Comparez les portées et récupérations déjà inscrites au registre ; la protection du rival n’est pas ajoutée au corps de l’unité désarmée.',
    briefingEn: 'The armored combat synthetic tests the AvP2 model in the reconstructed ruins. Compare existing roster reach and recovery; the rival’s protection is not added to the unarmed unit’s body.',
    event: 'L’écart de protection est enregistré. Une signature biologique coupe la continuité du seuil.',
    eventEn: 'The protection difference is recorded. A biological signature breaks the threshold’s continuity.',
    opponentId: 'combat-synth', factionId: 'rival-lab', stageId: 'xt192-lv1201-ancient-ruins', difficulty: 'normal',
    rules: { timeLimitSeconds: 75 }, reward: 160
  },
  {
    title: 'La ligne interrompue', titleEn: 'The Interrupted Line',
    briefing: 'Un Warrior de comparaison ferme le complexe avancé pendant le retour des capteurs. Éliminez le modèle ou survivez au chrono de chaque manche avec les seules capacités admises de l’unité. Aucun tir de secours n’est accordé.',
    briefingEn: 'A comparison Warrior blocks the forward facility while sensors recover. Eliminate the model or survive each round’s clock using only the unit’s admitted abilities. No emergency shot is granted.',
    event: 'La continuité des capteurs est restaurée. Le modèle blindé peut reprendre la dernière comparaison.',
    eventEn: 'Sensor continuity is restored. The armored model can resume the last comparison.',
    opponentId: 'warrior', factionId: 'hive', stageId: 'xt192-lv1201-forward-facility', difficulty: 'normal',
    rules: { goal: 'survive', timeLimitSeconds: 30 }, reward: 200
  },
  {
    title: 'Le seuil confirmé', titleEn: 'The Confirmed Threshold',
    briefing: 'Le rival blindé revient dans une fenêtre réduite, à difficulté renforcée. Confirmez les reprises de contact sans emprunter son identité ou son équipement. Le relevé mesure cette adaptation désarmée précise.',
    briefingEn: 'The armored rival returns within a shorter window at increased difficulty. Confirm contact recovery without borrowing its identity or equipment. The reading measures this precise unarmed adaptation.',
    event: 'L’admission est validée. Le Combat Synthetic AvP2 unité désarmée — Altered reçoit sa propre autorisation permanente.',
    eventEn: 'Admission is validated. The AvP2 Combat Synthetic unarmed unit — Altered receives its own permanent authorization.',
    opponentId: 'combat-synth', factionId: 'rival-lab', stageId: 'xt192-lv1201-ancient-ruins', difficulty: 'hard',
    rules: { timeLimitSeconds: 60 }, reward: 300
  }
]);

const engineer = authorRoute({
  id: 'engineer-prometheus-biosuit', fighterId: 'drive-v123-creature-prometheus-engineer-biosuit',
  label: 'Engineer biologique · Le signal sans traduction', labelEn: 'Biosuit Engineer · The Untranslated Signal',
  sourceWork: 'Prometheus (2012)',
  sourceUrls: ['https://www.20thcenturystudios.com/movies/prometheus'],
  supervisor: 'MIRE / Comparaison des gabarits', supervisorEn: 'MIRE / Body Comparison',
  prologue: 'Les reconstructions de LV-223 servent à mesurer l’Engineer « combinaison biologique — Altered » déjà admis. Un modèle avec respirateur permet de séparer deux présentations du registre. MIRE traite les traces comme des données de mouvement, sans traduire une langue, ordonner un rituel ou connaître les intentions du personnage. Le signal et l’incident de capteurs sont inventés pour cette série Tantalus.',
  prologueEn: 'LV-223 reconstructions measure the existing admitted Engineer “biosuit — Altered”. A respirator model separates two roster presentations. MIRE treats traces as movement data without translating a language, ordering a ritual or knowing the character’s intentions. The signal and sensor incident are inventions for this Tantalus series.',
  epilogue: 'Le signal reste sans traduction. Les gabarits et temps de reprise sont archivés séparément ; l’Engineer combinaison biologique — Altered reçoit son autorisation permanente propre. Le modèle au respirateur garde son autre identifiant. Aucune intention, rencontre ou scène nouvelle n’est ajoutée à Prometheus.',
  epilogueEn: 'The signal remains untranslated. Bodies and recovery times are archived separately; the Engineer biosuit — Altered receives its own permanent authorization. The respirator model retains its separate identifier. No intention, encounter or new scene is added to Prometheus.'
}, [
  {
    title: 'Le gabarit de contrôle', titleEn: 'The Control Body',
    briefing: 'Un Working Joe standard de comparaison fournit un repère dans la salle de navigation. Sans spéciaux, mesurez les appuis et frappes de l’Engineer biologique. La cible vient d’Isolation et n’est pas présentée comme un occupant de LV-223.',
    briefingEn: 'A comparison standard Working Joe provides a reference in the navigation room. Without specials, measure the biosuit Engineer’s footwork and strikes. The target comes from Isolation and is not presented as an LV-223 occupant.',
    event: 'L’échelle corporelle est relevée. Le laboratoire charge le modèle Engineer au respirateur dans la chambre des urnes.',
    eventEn: 'Body scale is recorded. The laboratory loads the respirator Engineer model in the ampule chamber.',
    opponentId: 'drive-v123-game-working-joe-standard', factionId: 'containment', stageId: 'xt192-lv223-orrery', difficulty: 'easy',
    rules: { noSpecial: true, timeLimitSeconds: 60 }, reward: 120
  },
  {
    title: 'Le masque de comparaison', titleEn: 'The Comparison Mask',
    briefing: 'Le modèle au respirateur sert de rival de gabarit. Comparez ses reprises avec celles de la combinaison biologique, sans supposer que les deux images représentent un individu canonique différent ou une nouvelle fonction de cette tenue.',
    briefingEn: 'The respirator model provides a body-comparison rival. Compare its recovery with that of the biosuit without assuming the images represent separate canonical individuals or a new function of the suit.',
    event: 'Les deux présentations sont séparées. Une alerte de contact interrompt l’analyse du signal.',
    eventEn: 'The two presentations are separated. A contact alert interrupts signal analysis.',
    opponentId: 'import-engineer-respirator', factionId: 'containment', stageId: 'xt192-lv223-ampule-chamber', difficulty: 'normal',
    rules: { timeLimitSeconds: 75 }, reward: 160
  },
  {
    title: 'L’alerte sous le signal', titleEn: 'The Alert Beneath the Signal',
    briefing: 'Un Runner d’Alien³ est ajouté comme cible mobile dans le relevé du module médical. Éliminez ce contact comparatif ou survivez au chrono de chaque manche. Ce montage n’identifie pas le Runner comme une créature du film Prometheus.',
    briefingEn: 'An Alien³ Runner is added as a moving target in the medical-module reading. Eliminate this comparison contact or survive each round’s clock. This montage does not identify the Runner as a creature from Prometheus.',
    event: 'L’alerte est isolée des données du signal. Le modèle au respirateur est rétabli dans la salle de navigation.',
    eventEn: 'The alert is separated from signal data. The respirator model is restored in the navigation room.',
    opponentId: 'runner', factionId: 'pursuit', stageId: 'xt194-prometheus-medpod', difficulty: 'normal',
    rules: { goal: 'survive', timeLimitSeconds: 30 }, reward: 200
  },
  {
    title: 'Une mesure, aucune traduction', titleEn: 'Measurement Without Translation',
    briefing: 'Le modèle au respirateur reprend la comparaison à difficulté renforcée. Confirmez l’engagement et la récupération de la combinaison biologique dans le chrono réduit. La validation porte sur le combat simulé ; le sens du signal reste inconnu.',
    briefingEn: 'The respirator model resumes comparison at increased difficulty. Confirm the biosuit’s engagement and recovery within the shorter clock. Validation concerns simulated combat; the signal’s meaning remains unknown.',
    event: 'Le relevé corporel est validé. L’Engineer combinaison biologique — Altered reçoit son autorisation permanente, sans traduction ajoutée.',
    eventEn: 'The body reading is validated. The Engineer biosuit — Altered receives permanent authorization without an added translation.',
    opponentId: 'import-engineer-respirator', factionId: 'containment', stageId: 'xt192-lv223-orrery', difficulty: 'hard',
    rules: { timeLimitSeconds: 60 }, reward: 300
  }
]);

/** Preserve every earlier object, chapter ID and save mapping. */
export const XENO_TRIALS_NEW_CHARACTER_ROUTES_V235 = Object.freeze([arachnoid, trooper, combatSynthetic, engineer]);
export const XENO_TRIALS_CHARACTER_ROUTES_V235 = Object.freeze([
  ...XENO_TRIALS_CHARACTER_ROUTES_V234, ...XENO_TRIALS_NEW_CHARACTER_ROUTES_V235
]);

export function normalizeXenoTrialsCharacterRouteClearsV235(value) {
  const result = {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) return result;
  for (const route of XENO_TRIALS_NEW_CHARACTER_ROUTES_V235) {
    if (!Object.hasOwn(value, route.id) || !Array.isArray(value[route.id])) continue;
    const claimed = new Set(value[route.id]);
    const gap = route.chapters.findIndex(chapter => !claimed.has(chapter.id));
    const clears = route.chapters.slice(0, gap === -1 ? route.chapters.length : gap).map(chapter => chapter.id);
    if (clears.length) result[route.id] = clears;
  }
  return result;
}

export function getXenoTrialsCharacterRouteViewV235(id, modes) {
  if (XENO_TRIALS_CHARACTER_ROUTES_V234.some(route => route.id === id))
    return getXenoTrialsCharacterRouteViewV234(id, modes);
  const route = XENO_TRIALS_NEW_CHARACTER_ROUTES_V235.find(entry => entry.id === id);
  if (!route) return null;
  const clears = normalizeXenoTrialsCharacterRouteClearsV235(modes?.characterRoutesClearedV235)[id] || [];
  return { ...route, clearedCount: clears.length, completed: clears.length === route.chapters.length,
    nextChapterId: route.chapters[clears.length]?.id ?? null,
    chapters: route.chapters.map((chapter, index) => ({ ...chapter, open: index <= clears.length, cleared: index < clears.length })) };
}

export function resolveXenoTrialsCharacterRouteChapterV235(id, modes) {
  const route = XENO_TRIALS_CHARACTER_ROUTES_V235.find(entry => entry.chapters.some(chapter => chapter.id === id));
  return route ? getXenoTrialsCharacterRouteViewV235(route.id, modes).chapters.find(chapter => chapter.id === id && chapter.open) ?? null : null;
}
