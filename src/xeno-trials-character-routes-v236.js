import { XENO_TRIALS_CHARACTER_ROUTES_V235, XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V235,
  getXenoTrialsCharacterRouteViewV235 } from './xeno-trials-character-routes-v235.js';

export const XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V236 = XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V235;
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
      id: 'xt236-' + route.id + '-' + (index + 1), routeId: route.id,
      branch: XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V236, forcedPlayerId: route.fighterId,
      act: acts[index][0], actEn: acts[index][1], dossierId: chapter.opponentId,
      supervisor: route.supervisor, supervisorEn: route.supervisorEn,
      canonStatus: 'original-tantalus-simulation', rules: Object.freeze(chapter.rules),
      ...(index === 3 ? { unlockId: route.fighterId } : {})
    }))) });
}

const spitter = authorRoute({
  id: 'spitter-acm', fighterId: 'spitter', investigationIdV235: 'xinv235-acid-spectrum',
  label: 'Spitter · La bande corrosive', labelEn: 'Spitter · The Corrosive Band',
  sourceWork: 'Aliens: Colonial Marines (2013)',
  sourceUrls: ['https://store.steampowered.com/app/49540/Aliens_Colonial_Marines_Collection/'],
  supervisor: 'MIRE / Analyse chimique', supervisorEn: 'MIRE / Chemical Analysis',
  prologue: 'Le spectre acide du registre Colonial Marines peut être étudié par enquête ou par ce prêt de laboratoire. Le banc de confinement et la chambre ARBITER sont des salles originales de Tantalus, sans localisation dans Colonial Marines. MIRE croise le contact, le verrou de projection et la reprise après une alerte. Le Spitter garde son acide et ses limites déjà admises ; aucun organisme réel n’est capturé.',
  prologueEn: 'The Colonial Marines register’s acid spectrum can be studied through an enquiry or this laboratory loan. The containment bench and ARBITER chamber are original Tantalus rooms with no location in Colonial Marines. MIRE compares contact, a projection lock and recovery after an alert. The Spitter retains its existing admitted acid and limits; no real organism is captured.',
  epilogue: 'La bande corrosive est recoupée avec le dossier du spectre acide. L’autorisation permanente concerne le Spitter de Colonial Marines déjà répertorié. Si l’enquête ou un achat l’a déjà accordée, le terminal conserve la même entrée sans second exemplaire. Les essais ARBITER ne deviennent pas des événements du jeu de 2013.',
  epilogueEn: 'The corrosive band is checked against the acid-spectrum dossier. Permanent authorization concerns the existing registered Colonial Marines Spitter. If the enquiry or a purchase already granted access, the terminal retains the same entry without a second copy. ARBITER evaluations do not become events from the 2013 game.'
}, [
  {
    title: 'L’étalon sans émission', titleEn: 'The Emission-Free Reference',
    briefing: 'Un Working Joe Classic comparatif occupe le banc MIRE. Sans spéciaux, relevez les frappes et la garde du Spitter avant toute émission d’acide. Le Joe est une cible importée du registre Isolation, pas un personnage de Colonial Marines.',
    briefingEn: 'A comparison Classic Working Joe occupies the MIRE bench. Without specials, record the Spitter’s strikes and guard before any acid emission. The Joe is a target imported from the Isolation register, not a Colonial Marines character.',
    event: 'Le contact est isolé de l’émission. Un Runner de comparaison va éprouver la bande d’approche.',
    eventEn: 'Contact is separated from emission. A comparison Runner will test the approach band.',
    opponentId: 'import-joe-classic', factionId: 'containment', stageId: 'containment-deck', difficulty: 'easy',
    rules: { noSpecial: true, timeLimitSeconds: 60 }, reward: 120
  },
  {
    title: 'La bande mobile', titleEn: 'The Moving Band',
    briefing: 'Le Runner d’Alien³ franchit rapidement les distances dans la chambre ARBITER. Les spéciaux restent réellement verrouillés pendant vingt secondes. Gérez les contacts, puis comparez l’émission native à l’ouverture du verrou sans lui attribuer de traversée des obstacles.',
    briefingEn: 'The Alien³ Runner rapidly crosses distances in the ARBITER chamber. Specials remain actually locked for twenty seconds. Manage contacts, then compare native emission when the lock opens without claiming it passes through obstacles.',
    event: 'La mobilité et la reprise d’émission sont archivées. Une rupture de capteur impose un relevé défensif.',
    eventEn: 'Mobility and emission recovery are archived. A sensor break requires a defensive reading.',
    opponentId: 'runner', factionId: 'pursuit', stageId: 'xt190-adjudication-vault', difficulty: 'normal',
    rules: { specialLockSeconds: 20, timeLimitSeconds: 75 }, reward: 160
  },
  {
    title: 'Le capteur saturé', titleEn: 'The Saturated Sensor',
    briefing: 'Le Synth Guard maintient la pression pendant le nettoyage du relevé chimique. Éliminez ce contact de contrôle ou survivez au chrono de chaque manche. L’acide reste celui du modèle existant ; le scénario ne lui accorde aucune immunité nouvelle.',
    briefingEn: 'The Synth Guard maintains pressure while the chemical reading is cleaned. Eliminate this control contact or survive each round’s clock. Acid remains that of the existing model; the scenario grants it no new immunity.',
    event: 'Le bruit du capteur est retiré. Le Runner est rétabli pour confirmer le relevé corrosif.',
    eventEn: 'Sensor noise is removed. The Runner is restored to confirm the corrosive reading.',
    opponentId: 'synth-guard', factionId: 'containment', stageId: 'containment-deck', difficulty: 'normal',
    rules: { goal: 'survive', timeLimitSeconds: 30 }, reward: 200
  },
  {
    title: 'Le spectre recoupé', titleEn: 'The Cross-Checked Spectrum',
    briefing: 'Le Runner revient à difficulté renforcée et sans verrou initial de projection. Confirmez le contact et la reprise de l’acide dans la fenêtre réduite. Cette série peut autoriser le même Spitter que l’enquête du spectre acide, sans modifier ses statistiques.',
    briefingEn: 'The Runner returns at increased difficulty with no initial projection lock. Confirm contact and acid recovery within the shorter window. This series can authorize the same Spitter as the acid-spectrum enquiry without changing its statistics.',
    event: 'Le spectre et la bande d’approche concordent. L’autorisation permanente du Spitter est confirmée une seule fois.',
    eventEn: 'The spectrum and approach band agree. The Spitter’s permanent authorization is confirmed once.',
    opponentId: 'runner', factionId: 'pursuit', stageId: 'xt190-adjudication-vault', difficulty: 'hard',
    rules: { timeLimitSeconds: 60 }, reward: 300
  }
]);

const xenoborg = authorRoute({
  id: 'xenoborg-avp1999', fighterId: 'xenoborg', investigationIdV235: 'xinv235-composite-signal',
  label: 'Xenoborg · Le retour composite', labelEn: 'Xenoborg · The Composite Return',
  sourceWork: 'Aliens versus Predator (1999)',
  sourceUrls: ['https://store.steampowered.com/app/3730/Aliens_versus_Predator_Classic_2000/'],
  supervisor: 'MIRE / Signaux composites', supervisorEn: 'MIRE / Composite Signals',
  prologue: 'Le registre AvP 1999 fournit le modèle Xenoborg déjà admis. Le dossier de signal composite est prolongé par quatre contrôles dans les salles originales MIRE et ARBITER. Le prêt autorise une simulation temporaire ; il ne révèle ni usine sur Tantalus ni implantation nouvelle sur une créature. Les composants, tirs et contraintes restent ceux du kit existant.',
  prologueEn: 'The AvP 1999 register supplies the already admitted Xenoborg model. The composite-signal dossier continues through four controls in original MIRE and ARBITER rooms. The loan permits a temporary simulation; it reveals neither a Tantalus factory nor a new implant on a creature. Components, shots and constraints remain those of the existing kit.',
  epilogue: 'Le retour composite est séparé des signaux du rival synthétique. Le Xenoborg AvP 1999 reçoit sa propre autorisation permanente, partagée avec l’accès obtenu par enquête ou achat. Aucune origine, alliance ou fabrication nouvelle n’est ajoutée à l’œuvre source.',
  epilogueEn: 'The composite return is separated from the synthetic rival’s signals. The AvP 1999 Xenoborg receives its own permanent authorization, shared with access earned through enquiry or purchase. No new origin, alliance or manufacturing process is added to the source work.'
}, [
  {
    title: 'La masse sans tir', titleEn: 'Mass Without Gunfire',
    briefing: 'Le Working Joe Classic fournit un étalon de contact sans spéciaux. Relevez l’approche du Xenoborg avec ses frappes ordinaires. Le contrôle ne retire pas ses composants et ne lui prête aucune arme supplémentaire.',
    briefingEn: 'The Classic Working Joe provides a contact reference without specials. Record the Xenoborg’s approach using ordinary strikes. The control neither removes its components nor loans it an additional weapon.',
    event: 'Le contact est mesuré. Un synthétique blindé distinct devient la référence de signal suivante.',
    eventEn: 'Contact is measured. A separate armored synthetic becomes the next signal reference.',
    opponentId: 'import-joe-classic', factionId: 'containment', stageId: 'containment-deck', difficulty: 'easy',
    rules: { noSpecial: true, timeLimitSeconds: 60 }, reward: 120
  },
  {
    title: 'Deux signaux armés', titleEn: 'Two Armed Signals',
    briefing: 'Le Combat Synth de comparaison engage le Xenoborg dans la chambre d’arbitrage. Séparez les émetteurs en conservant leurs kits propres. La scène compare deux modèles déjà présents ; elle n’affirme aucune rencontre dans AvP 1999.',
    briefingEn: 'The comparison Combat Synth engages the Xenoborg in the adjudication chamber. Separate the emitters while retaining their own kits. The scene compares two existing models; it asserts no encounter in AvP 1999.',
    event: 'Les émetteurs sont distingués. Une alerte biologique masque provisoirement le signal du rival.',
    eventEn: 'The emitters are distinguished. A biological alert temporarily masks the rival’s signal.',
    opponentId: 'combat-synth', factionId: 'rival-lab', stageId: 'xt190-adjudication-vault', difficulty: 'normal',
    rules: { timeLimitSeconds: 75 }, reward: 160
  },
  {
    title: 'La composante vivante', titleEn: 'The Living Component',
    briefing: 'Un Warrior comparatif interrompt la lecture. Éliminez-le ou survivez au chrono de chaque manche. Cette épreuve sous pression ne fabrique pas de nouveau Xenoborg et ne change ni sa résistance ni ses armes natives.',
    briefingEn: 'A comparison Warrior interrupts the reading. Eliminate it or survive each round’s clock. This pressure test creates no new Xenoborg and changes neither its durability nor its native weapons.',
    event: 'La pression biologique est isolée. Le synthétique blindé est de nouveau chargé.',
    eventEn: 'Biological pressure is isolated. The armored synthetic is loaded again.',
    opponentId: 'warrior', factionId: 'hive', stageId: 'containment-deck', difficulty: 'normal',
    rules: { goal: 'survive', timeLimitSeconds: 30 }, reward: 200
  },
  {
    title: 'Le retour isolé', titleEn: 'The Isolated Return',
    briefing: 'Le Combat Synth revient à difficulté renforcée. Confirmez la continuité du signal composite dans le chrono réduit avec les seules capacités du Xenoborg. L’autorisation porte sur ce modèle précis et ne remplace pas celle du rival synthétique.',
    briefingEn: 'The Combat Synth returns at increased difficulty. Confirm composite-signal continuity within the shorter clock using only the Xenoborg’s abilities. Authorization concerns this precise model and does not replace the synthetic rival’s access.',
    event: 'Le relevé composite est validé. L’autorisation permanente du Xenoborg est confirmée une seule fois.',
    eventEn: 'The composite reading is validated. The Xenoborg’s permanent authorization is confirmed once.',
    opponentId: 'combat-synth', factionId: 'rival-lab', stageId: 'xt190-adjudication-vault', difficulty: 'hard',
    rules: { timeLimitSeconds: 60 }, reward: 300
  }
]);

const sniper = authorRoute({
  id: 'synth-sniper-afe', fighterId: 'synth-sniper', investigationIdV235: 'xinv235-line-of-fire',
  label: 'Synth Sniper · Le couloir de mesure', labelEn: 'Synth Sniper · The Measurement Corridor',
  sourceWork: 'Aliens: Fireteam Elite (2021)',
  sourceUrls: ['https://store.steampowered.com/app/1549970/Aliens_Fireteam_Elite/'],
  supervisor: 'MIRE / Contrôle des lignes', supervisorEn: 'MIRE / Line Control',
  prologue: 'Le dossier de ligne de tir se poursuit avec le Synth Sniper de Fireteam Elite déjà répertorié. Les reconstructions de Katanga et de l’Endeavor accueillent des cibles comparatives ; elles ne reconstituent pas une bataille historique. Le prêt temporaire mesure les frappes sans tir, la projection, puis la reprise après une intrusion rapprochée. Aucun nouvel équipement de précision n’est ajouté.',
  prologueEn: 'The firing-line dossier continues with the existing registered Fireteam Elite Synth Sniper. Katanga and Endeavor reconstructions host comparison targets; they do not recreate a historical battle. The temporary loan measures strikes without gunfire, projection and recovery after a close intrusion. No new precision equipment is added.',
  epilogue: 'Le couloir est dégagé dans les données MIRE. Le Synth Sniper reçoit son autorisation permanente distincte de celle du Trooper, du Guard et du Heavy. Si son enquête ou un achat a déjà accordé l’accès, la finale garde la même identité. Aucune opération MIRE n’est attribuée à la campagne de Fireteam Elite.',
  epilogueEn: 'The corridor is cleared in MIRE data. The Synth Sniper receives permanent authorization separate from the Trooper, Guard and Heavy. If its enquiry or a purchase already granted access, the finale retains the same identity. No MIRE operation is attributed to the Fireteam Elite campaign.'
}, [
  {
    title: 'Le contrôle sans visée', titleEn: 'The Unaided Control',
    briefing: 'Le Synth Guard occupe le relevé de la raffinerie. Sans spéciaux, mesurez le contact et la garde du Sniper. La restriction est réelle ; elle n’est pas contournée par un tir gratuit ou une arme empruntée.',
    briefingEn: 'The Synth Guard occupies the refinery reading. Without specials, measure the Sniper’s contact and guard. The restriction is real; it is not bypassed by a free shot or a borrowed weapon.',
    event: 'Le contrôle rapproché est conservé. Le Spitter comparatif mettra les émissions à l’épreuve.',
    eventEn: 'The close control is retained. The comparison Spitter will test emissions.',
    opponentId: 'synth-guard', factionId: 'containment', stageId: 'xt192-katanga-refinery', difficulty: 'easy',
    rules: { noSpecial: true, timeLimitSeconds: 60 }, reward: 120
  },
  {
    title: 'La marge chimique', titleEn: 'The Chemical Margin',
    briefing: 'Face au Spitter de Colonial Marines, comparez les portées après un verrou effectif de vingt secondes sur les spéciaux des deux modèles. Le dispositif conserve la distinction entre l’acide du rival et le tir natif du Sniper.',
    briefingEn: 'Against the Colonial Marines Spitter, compare ranges after an effective twenty-second lock on both models’ specials. The device retains the distinction between the rival’s acid and the Sniper’s native shot.',
    event: 'Les deux émissions sont distinguées. Une intrusion mobile impose une lecture de proximité.',
    eventEn: 'The two emissions are distinguished. A mobile intrusion requires a proximity reading.',
    opponentId: 'spitter', factionId: 'rival-lab', stageId: 'xt192-katanga-refinery', difficulty: 'normal',
    rules: { specialLockSeconds: 20, timeLimitSeconds: 75 }, reward: 160
  },
  {
    title: 'L’intrusion dans le couloir', titleEn: 'The Corridor Intrusion',
    briefing: 'Un Runner d’Alien³ est chargé comme cible de mesure dans le hangar de l’Endeavor reconstruit. Éliminez ce contact ou survivez au chrono de chaque manche. Cette présence simulée n’est pas ajoutée au récit de Fireteam Elite.',
    briefingEn: 'An Alien³ Runner is loaded as a measurement target in the reconstructed Endeavor hangar. Eliminate this contact or survive each round’s clock. This simulated presence is not added to the Fireteam Elite story.',
    event: 'La reprise après intrusion est archivée. Le Spitter retourne dans la ligne de mesure.',
    eventEn: 'Recovery after intrusion is archived. The Spitter returns to the measurement line.',
    opponentId: 'runner', factionId: 'pursuit', stageId: 'xt192-endeavor-hangar', difficulty: 'normal',
    rules: { goal: 'survive', timeLimitSeconds: 30 }, reward: 200
  },
  {
    title: 'La ligne vérifiée', titleEn: 'The Verified Line',
    briefing: 'Le Spitter revient à difficulté renforcée sans verrou initial. Confirmez la ligne de tir et la reprise de garde dans la fenêtre réduite. Le kit existant du Synth Sniper reste l’unique arsenal de cette comparaison.',
    briefingEn: 'The Spitter returns at increased difficulty with no initial lock. Confirm the firing line and guard recovery within the shorter window. The Synth Sniper’s existing kit remains the comparison’s only arsenal.',
    event: 'La ligne de tir est validée. L’autorisation permanente du Synth Sniper est confirmée une seule fois.',
    eventEn: 'The firing line is validated. The Synth Sniper’s permanent authorization is confirmed once.',
    opponentId: 'spitter', factionId: 'rival-lab', stageId: 'xt192-katanga-refinery', difficulty: 'hard',
    rules: { timeLimitSeconds: 60 }, reward: 300
  }
]);

const panther = authorRoute({
  id: 'panther-kenner', fighterId: 'panther', investigationIdV235: 'xinv235-low-trajectory',
  label: 'Panther Alien · La trace au ras du sol', labelEn: 'Panther Alien · The Ground-Level Trace',
  sourceWork: 'Aliens · Kenner, Panther Alien',
  sourceUrls: ['https://www.avpcentral.com/kenner-aliens'],
  supervisor: 'MIRE / Trajectoires basses', supervisorEn: 'MIRE / Low Trajectories',
  prologue: 'Le relevé de trajectoire basse ouvre un prêt du Panther Alien déjà présent au registre Kenner. Les bancs MIRE et la chambre ARBITER sont des décors originaux, sans lieu canonique attribué à la figurine. Le terminal compare mobilité, verrou d’engagement et reprise après un obstacle actif. Il ne déduit aucun camouflage, pouvoir ou comportement inédit de la silhouette.',
  prologueEn: 'The low-trajectory reading opens a loan of the existing Kenner-register Panther Alien. MIRE benches and the ARBITER chamber are original settings with no canonical location assigned to the figure. The terminal compares mobility, an engagement lock and recovery after an active obstacle. It infers no new camouflage, power or behavior from the silhouette.',
  epilogue: 'La trace basse est recoupée avec l’enquête de poursuite. Le Panther Alien conserve son identité Kenner, ses proportions et son kit admis. Son autorisation permanente rejoint l’accès accordé par enquête ou achat sans double acquisition. Aucun film ni nouvel épisode Kenner n’est réécrit.',
  epilogueEn: 'The low trace is checked against the pursuit enquiry. The Panther Alien retains its Kenner identity, proportions and admitted kit. Its permanent authorization joins access granted through enquiry or purchase without duplicate acquisition. No film or new Kenner episode is rewritten.'
}, [
  {
    title: 'La hauteur mesurée', titleEn: 'The Measured Height',
    briefing: 'Un Working Joe Classic fournit un étalon vertical au banc de confinement. Sans spéciaux, relevez les appuis et le contact du Panther Alien. La hauteur native reste celle du modèle déjà présent au registre.',
    briefingEn: 'A Classic Working Joe provides a vertical reference at the containment bench. Without specials, record the Panther Alien’s footwork and contact. Native height remains that of the existing registered model.',
    event: 'La hauteur et les appuis sont mesurés. Un Runner de comparaison est chargé pour la poursuite.',
    eventEn: 'Height and footwork are measured. A comparison Runner is loaded for pursuit.',
    opponentId: 'import-joe-classic', factionId: 'containment', stageId: 'containment-deck', difficulty: 'easy',
    rules: { noSpecial: true, timeLimitSeconds: 60 }, reward: 120
  },
  {
    title: 'Deux trajectoires basses', titleEn: 'Two Low Trajectories',
    briefing: 'Le Runner d’Alien³ éprouve le déplacement du Panther Alien. Les spéciaux restent verrouillés pendant vingt secondes ; les deux identités gardent leurs propres dimensions et reprises. Il s’agit d’une comparaison MIRE entre deux registres distincts.',
    briefingEn: 'The Alien³ Runner tests the Panther Alien’s movement. Specials remain locked for twenty seconds; both identities retain their own dimensions and recovery. This is a MIRE comparison between two separate registers.',
    event: 'Les trajectoires sont distinguées. Un contrôle synthétique interrompt la poursuite.',
    eventEn: 'The trajectories are distinguished. A synthetic control interrupts pursuit.',
    opponentId: 'runner', factionId: 'pursuit', stageId: 'xt190-adjudication-vault', difficulty: 'normal',
    rules: { specialLockSeconds: 20, timeLimitSeconds: 75 }, reward: 160
  },
  {
    title: 'L’obstacle actif', titleEn: 'The Active Obstacle',
    briefing: 'Le Synth Guard est un adversaire de contrôle, pas une cloison à traverser. Éliminez-le ou survivez au chrono de chaque manche. La scène n’accorde au Panther Alien aucun passage à travers les corps ni pouvoir de dissimulation.',
    briefingEn: 'The Synth Guard is a control opponent, not a wall to pass through. Eliminate it or survive each round’s clock. The scene grants the Panther Alien neither passage through bodies nor a concealment power.',
    event: 'La reprise après contact est conservée. Le Runner revient pour clôturer la poursuite.',
    eventEn: 'Recovery after contact is retained. The Runner returns to close pursuit.',
    opponentId: 'synth-guard', factionId: 'containment', stageId: 'containment-deck', difficulty: 'normal',
    rules: { goal: 'survive', timeLimitSeconds: 30 }, reward: 200
  },
  {
    title: 'La trace retrouvée', titleEn: 'The Recovered Trace',
    briefing: 'Le Runner revient à difficulté renforcée sans verrou initial. Confirmez les reprises de poursuite et le contact dans le chrono réduit avec le kit existant du Panther Alien. La finale rejoint le dossier de trajectoire basse sans créer une autre créature.',
    briefingEn: 'The Runner returns at increased difficulty with no initial lock. Confirm pursuit recovery and contact within the shorter clock using the Panther Alien’s existing kit. The finale joins the low-trajectory dossier without creating another creature.',
    event: 'Le relevé de poursuite est validé. L’autorisation permanente du Panther Alien est confirmée une seule fois.',
    eventEn: 'The pursuit reading is validated. The Panther Alien’s permanent authorization is confirmed once.',
    opponentId: 'runner', factionId: 'pursuit', stageId: 'xt190-adjudication-vault', difficulty: 'hard',
    rules: { timeLimitSeconds: 60 }, reward: 300
  }
]);

/** Earlier route objects and their existing save namespaces remain unchanged. */
export const XENO_TRIALS_NEW_CHARACTER_ROUTES_V236 = Object.freeze([spitter, xenoborg, sniper, panther]);
export const XENO_TRIALS_CHARACTER_ROUTES_V236 = Object.freeze([
  ...XENO_TRIALS_CHARACTER_ROUTES_V235, ...XENO_TRIALS_NEW_CHARACTER_ROUTES_V236
]);

export function normalizeXenoTrialsCharacterRouteClearsV236(value) {
  const result = {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) return result;
  for (const route of XENO_TRIALS_NEW_CHARACTER_ROUTES_V236) {
    if (!Object.hasOwn(value, route.id) || !Array.isArray(value[route.id])) continue;
    const claimed = new Set(value[route.id]);
    const gap = route.chapters.findIndex(chapter => !claimed.has(chapter.id));
    const clears = route.chapters.slice(0, gap === -1 ? route.chapters.length : gap).map(chapter => chapter.id);
    if (clears.length) result[route.id] = clears;
  }
  return result;
}

export function getXenoTrialsCharacterRouteViewV236(id, modes) {
  if (XENO_TRIALS_CHARACTER_ROUTES_V235.some(route => route.id === id))
    return getXenoTrialsCharacterRouteViewV235(id, modes);
  const route = XENO_TRIALS_NEW_CHARACTER_ROUTES_V236.find(entry => entry.id === id);
  if (!route) return null;
  const clears = normalizeXenoTrialsCharacterRouteClearsV236(modes?.characterRoutesClearedV236)[id] || [];
  return { ...route, clearedCount: clears.length, completed: clears.length === route.chapters.length,
    nextChapterId: route.chapters[clears.length]?.id ?? null,
    chapters: route.chapters.map((chapter, index) => ({ ...chapter, open: index <= clears.length, cleared: index < clears.length })) };
}

export function resolveXenoTrialsCharacterRouteChapterV236(id, modes) {
  const route = XENO_TRIALS_CHARACTER_ROUTES_V236.find(entry => entry.chapters.some(chapter => chapter.id === id));
  return route ? getXenoTrialsCharacterRouteViewV236(route.id, modes).chapters.find(chapter => chapter.id === id && chapter.open) ?? null : null;
}
