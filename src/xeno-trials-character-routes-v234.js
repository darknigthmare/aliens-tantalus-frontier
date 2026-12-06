import { XENO_TRIALS_CHARACTER_ROUTES_V233, XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V233,
  getXenoTrialsCharacterRouteViewV233 } from './xeno-trials-character-routes-v233.js';

export const XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V234 = XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V233;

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
      id: `xt234-${route.id}-${index + 1}`, routeId: route.id,
      branch: XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V234, forcedPlayerId: route.fighterId,
      act: acts[index][0], actEn: acts[index][1], dossierId: chapter.opponentId,
      supervisor: route.supervisor, supervisorEn: route.supervisorEn,
      canonStatus: 'original-tantalus-simulation', rules: Object.freeze(chapter.rules),
      ...(index === 3 ? { unlockId: route.fighterId } : {})
    }))) });
}

const warrior = authorRoute({
  id: 'warrior-aliens', fighterId: 'warrior', startsUnlocked: true,
  label: 'Warrior · Le territoire interrompu', labelEn: 'Warrior · The Interrupted Territory',
  sourceWork: 'Aliens (1986)',
  sourceUrls: ['https://www.20thcenturystudios.com/movies/aliens'],
  supervisor: 'MIRE / Pression territoriale', supervisorEn: 'MIRE / Territorial Pressure',
  prologue: 'Le Warrior de 1986 est déjà autorisé dans le registre. MIRE ouvre un dossier consacré à ses approches et à la reprise de distance dans des lieux reconstruits de LV-426. Grid, tiré d’une autre œuvre, sert de rival comparatif. La rupture de suivi et les duels sont inventés pour le laboratoire : ils ne forment pas une mission du film, un dialogue avec l’animal ou un exercice de dressage.',
  prologueEn: 'The 1986 Warrior is already authorized in the roster. MIRE opens a dossier about its approaches and recovery of space in reconstructed LV-426 locations. Grid, drawn from another work, serves as a comparison rival. The tracking break and bouts are laboratory inventions: they form neither a film mission, a conversation with the animal nor a training exercise.',
  epilogue: 'Le périmètre est recoupé : pression, interruption, puis reprise d’espace. Le dossier du Warrior de 1986 est validé. Son autorisation initiale reste acquise et aucune seconde acquisition n’est facturée ou accordée. Grid conserve son propre dossier ; aucune rencontre entre ces deux éditions n’est ajoutée aux films.',
  epilogueEn: 'The perimeter is cross-checked: pressure, interruption, then recovery of space. The 1986 Warrior dossier is validated. Its initial authorization remains owned, with no second purchase or grant. Grid retains its own dossier; no encounter between these editions is added to the films.'
}, [
  {
    title: 'Le couloir occupé', titleEn: 'The Occupied Corridor',
    briefing: 'Un Working Joe standard de comparaison ferme la coursive de service de Hadley’s Hope. MIRE désactive les spéciaux pour mesurer l’entrée du Warrior et ses frappes ordinaires. Le synthétique vient du registre Isolation ; sa présence sur LV-426 est un montage MIRE.',
    briefingEn: 'A comparison standard Working Joe blocks the Hadley’s Hope service corridor. MIRE disables specials to measure the Warrior’s entry and ordinary strikes. The synthetic comes from the Isolation roster; its LV-426 presence is a MIRE montage.',
    event: 'La première ligne est relevée. Une signature plus mobile apparaît dans la rue coloniale : MIRE lui attribue le modèle Grid.',
    eventEn: 'The first line is recorded. A more mobile signature appears in the colony street: MIRE assigns the Grid model to it.',
    opponentId: 'drive-v123-game-working-joe-standard', factionId: 'containment', stageId: 'xt198-hadleys-hope-service-corridor', difficulty: 'easy',
    rules: { noSpecial: true, timeLimitSeconds: 60 }, reward: 120
  },
  {
    title: 'Une autre crête', titleEn: 'Another Crest',
    briefing: 'Grid traverse le plateau de la rue de Hadley’s Hope avec une vitesse supérieure. Comparez l’interception du Warrior à ses changements de distance. Le rival reste le modèle issu d’AVP, sans devenir un habitant canonique de cette colonie.',
    briefingEn: 'Grid crosses the Hadley’s Hope street set at greater speed. Compare the Warrior’s interception against its spacing changes. The rival remains the AVP model, without becoming a canonical inhabitant of this colony.',
    event: 'Grid sort du champ des capteurs. Un modèle de tir prend la ligne des opérations et brise la continuité du périmètre.',
    eventEn: 'Grid leaves sensor range. A firing model takes the operations line and breaks the perimeter’s continuity.',
    opponentId: 'grid', factionId: 'hive', stageId: 'xt192-hadleys-hope-street', difficulty: 'normal',
    rules: { timeLimitSeconds: 75 }, reward: 160
  },
  {
    title: 'La ligne sous pression', titleEn: 'The Line Under Pressure',
    briefing: 'Un Synth Trooper comparatif met la salle des opérations sous pression à distance. Éliminez la cible ou préservez le Warrior jusqu’à la fin de chaque manche pendant le retour des capteurs. Cette interruption mesure l’exposition au tir ; elle ne reconstitue pas une attaque du film.',
    briefingEn: 'A comparison Synth Trooper applies ranged pressure in the operations room. Eliminate the target or preserve the Warrior until each round ends while the sensors recover. This interruption measures exposure to gunfire; it does not recreate a film attack.',
    event: 'La télémétrie retrouve Grid dans la ruche du processeur. Le prochain relevé vérifiera la reprise d’espace après l’interruption.',
    eventEn: 'Telemetry finds Grid in the processor hive. The next reading will verify recovery of space after the interruption.',
    opponentId: 'synth-trooper', factionId: 'rival-lab', stageId: 'xt196-hadleys-hope-operations', difficulty: 'normal',
    rules: { goal: 'survive', timeLimitSeconds: 30 }, reward: 200
  },
  {
    title: 'Le périmètre retrouvé', titleEn: 'The Recovered Perimeter',
    briefing: 'Grid revient dans la ruche du processeur avec une difficulté accrue et une fenêtre de mesure plus courte. Le dernier duel compare la pression du Warrior à la mobilité du rival. Les réactions sont mesurées, sans supposer un ordre adressé à la créature.',
    briefingEn: 'Grid returns in the processor hive at increased difficulty and with a shorter measurement window. The last bout compares the Warrior’s pressure against its rival’s mobility. Reactions are measured without assuming commands directed at the creature.',
    event: 'Le dossier territorial est validé. Le Warrior conserve son autorisation initiale, sans nouvel exemplaire ni second déblocage.',
    eventEn: 'The territorial dossier is validated. The Warrior retains its initial authorization, without a new copy or second unlock.',
    opponentId: 'grid', factionId: 'hive', stageId: 'xt192-lv426-atmosphere-hive', difficulty: 'hard',
    rules: { timeLimitSeconds: 60 }, reward: 300
  }
]);

const runner = authorRoute({
  id: 'runner-alien3', fighterId: 'runner', startsUnlocked: true,
  label: 'Runner · La courbe du repli', labelEn: 'Runner · The Retreat Curve',
  sourceWork: 'Alien³ (1992)',
  sourceUrls: ['https://www.20thcenturystudios.com/movies/alien-3'],
  supervisor: 'MIRE / Trajectoires rapides', supervisorEn: 'MIRE / Fast Trajectories',
  prologue: 'Déjà autorisé, le Runner du dossier Alien³ est observé dans trois espaces reconstruits de Fiorina 161. MIRE examine ses déplacements bas, ses retours et ses engagements brefs. Un Panther du registre Kenner offre un rival de mobilité ; un Defender interrompt ensuite le suivi. Ces contacts sont des hypothèses de comparaison, sans transformer le Runner en équipier obéissant ni ajouter des créatures à la prison du film.',
  prologueEn: 'Already authorized, the Runner from the Alien³ dossier is observed across three reconstructed Fiorina 161 spaces. MIRE examines its low movement, returns and brief engagements. A roster Kenner Panther offers a mobility rival; a Defender later interrupts tracking. These contacts are comparison hypotheses, without making the Runner an obedient teammate or adding creatures to the film’s prison.',
  epilogue: 'La courbe se referme dans les tunnels. MIRE distingue les appuis du Runner des bonds du Panther, puis archive l’épreuve de pression du Defender. Le dossier est validé et l’autorisation de départ reste acquise. Aucun résultat n’altère le sort du Runner dans Alien³ ni ne révèle un autre prédateur de Fiorina 161.',
  epilogueEn: 'The curve closes in the tunnels. MIRE distinguishes the Runner’s footwork from the Panther’s leaps, then archives the Defender pressure trial. The dossier is validated and the initial authorization remains owned. No result alters the Runner’s fate in Alien³ or reveals another predator on Fiorina 161.'
}, [
  {
    title: 'L’angle du tunnel', titleEn: 'The Tunnel Angle',
    briefing: 'Un Synth Guard comparatif ferme le plateau des tunnels. Sans spéciaux, mesurez l’approche basse du Runner, la frappe courte et le retour à distance. La cible ajoutée par MIRE sert de repère fixe, pas de gardien retrouvé dans le film.',
    briefingEn: 'A comparison Synth Guard blocks the tunnel set. Without specials, measure the Runner’s low approach, short strike and return to distance. MIRE’s added target is a fixed reference, not a rediscovered guard from the film.',
    event: 'La trajectoire basse est isolée. Un modèle Panther est chargé dans la fonderie pour confronter deux mobilités différentes.',
    eventEn: 'The low trajectory is isolated. A Panther model is loaded into the leadworks to compare two different forms of mobility.',
    opponentId: 'synth-guard', factionId: 'containment', stageId: 'xt194-fiorina-tunnels', difficulty: 'easy',
    rules: { noSpecial: true, timeLimitSeconds: 60 }, reward: 120
  },
  {
    title: 'Le bond et la course', titleEn: 'The Leap and the Run',
    briefing: 'Le Panther de comparaison occupe la fonderie reconstruite. Ses bonds et ses griffes éprouvent les retours rapides du Runner. Le rival vient du registre Kenner ; cette rencontre n’est pas un événement d’Alien³.',
    briefingEn: 'The comparison Panther occupies the reconstructed leadworks. Its leaps and claws test the Runner’s quick returns. The rival comes from the Kenner roster; this encounter is not an Alien³ event.',
    event: 'La piste du Panther est perdue dans une rupture de capteurs. Le laboratoire déplace l’observation sur le plateau du rivage et y charge un obstacle lent.',
    eventEn: 'A sensor break loses the Panther trail. The laboratory moves observation to the shore set and loads a slow obstacle there.',
    opponentId: 'panther', factionId: 'pursuit', stageId: 'xt192-fury161-leadworks', difficulty: 'normal',
    rules: { timeLimitSeconds: 75 }, reward: 160
  },
  {
    title: 'Le détour forcé', titleEn: 'The Forced Detour',
    briefing: 'Un Defender du registre bloque le plateau du rivage. MIRE mesure les reprises de distance face à ce gabarit lent : éliminez le modèle ou survivez au chrono de chaque manche. Le déplacement vers ce lieu est un raccord du laboratoire, sans nouvelle fuite canonique.',
    briefingEn: 'A roster Defender blocks the shore set. MIRE measures recovery of distance against this slow body: eliminate the model or survive each round’s clock. Moving to this location is a laboratory edit, without a new canonical escape.',
    event: 'Le passage comparatif est relevé. La signature du Panther est rétablie dans les tunnels, au point de départ du dossier.',
    eventEn: 'The comparison passage is recorded. The Panther signature is restored in the tunnels, where the dossier began.',
    opponentId: 'defender', factionId: 'containment', stageId: 'xt196-fiorina-evac-shore', difficulty: 'normal',
    rules: { goal: 'survive', timeLimitSeconds: 30 }, reward: 200
  },
  {
    title: 'La courbe complète', titleEn: 'The Complete Curve',
    briefing: 'Le Panther revient dans les tunnels avec sa difficulté renforcée. Le chrono raccourci exige de confirmer les engagements brefs du Runner après le détour. Cette dernière mesure clôt une comparaison de déplacements, pas une chasse commandée par MIRE.',
    briefingEn: 'The Panther returns in the tunnels at increased difficulty. The shorter clock requires confirmation of the Runner’s brief engagements after the detour. This final reading closes a movement comparison, not a hunt commanded by MIRE.',
    event: 'Les trajectoires sont distinguées. Le dossier Runner est validé et son accès initial est conservé sans second déblocage.',
    eventEn: 'The trajectories are distinguished. The Runner dossier is validated, and its initial access is retained without a second unlock.',
    opponentId: 'panther', factionId: 'pursuit', stageId: 'xt194-fiorina-tunnels', difficulty: 'hard',
    rules: { timeLimitSeconds: 60 }, reward: 300
  }
]);

const joe = authorRoute({
  id: 'working-joe-isolation', fighterId: 'drive-v123-game-working-joe-standard',
  label: 'Working Joe standard · Priorité de service', labelEn: 'Standard Working Joe · Service Priority',
  sourceWork: 'Alien: Isolation (2014)',
  sourceUrls: ['https://store.steampowered.com/app/214490/Alien_Isolation/'],
  supervisor: 'MIRE / Doctrine de maintenance', supervisorEn: 'MIRE / Maintenance Doctrine',
  prologue: 'MIRE prête le Working Joe « unité standard — Altered » déjà admis depuis le dossier Isolation. Son protocole de service est confronté à un ancien modèle Classic, à une unité en combinaison de protection, puis à un contact biologique comparatif. Les lieux sont des reconstructions de Sevastopol. La priorité de service et les incidents sont une fiction MIRE ; aucun dialogue du jeu ni comportement historique exact n’est prétendu reproduit.',
  prologueEn: 'MIRE loans the existing admitted Isolation Working Joe “standard unit — Altered”. Its service protocol is compared against an earlier Classic model, a protective-suit unit, then a biological comparison contact. The locations are Sevastopol reconstructions. The service priority and incidents are MIRE fiction; no game dialogue or exact historical behavior is claimed to be reproduced.',
  epilogue: 'Les priorités de service sont séparées des alertes parasites. Le Working Joe standard — Altered reçoit son autorisation permanente, indépendamment des éditions Classic et protection. MIRE archive une doctrine d’approche lente et de contact non armé ; aucun tir, immunité de combinaison ou nouvel incident de Sevastopol n’est déduit de cette validation.',
  epilogueEn: 'Service priorities are separated from false alerts. The standard Working Joe — Altered receives permanent authorization independently of the Classic and protective-suit editions. MIRE archives slow approach and unarmed contact doctrine; no gunfire, suit immunity or new Sevastopol incident is inferred from this validation.'
}, [
  {
    title: 'Le contrôle de série', titleEn: 'The Series Check',
    briefing: 'Dans la chaîne de synthétiques reconstruite, le modèle Classic sert de contrôle de série. Sans spéciaux, comparez l’approche lente et les frappes non armées de l’unité standard. Les deux identifiants existants restent distincts et ne représentent pas deux nouveaux personnages.',
    briefingEn: 'Inside the reconstructed synthetic line, the Classic model provides a series control. Without specials, compare the standard unit’s slow approach and unarmed strikes. The two existing identifiers remain separate and do not represent two new characters.',
    event: 'Le contrôle de série est terminé. Un profil en combinaison de protection réclame la même priorité dans le relevé Lorenz Systech.',
    eventEn: 'The series check is complete. A protective-suit profile claims the same priority in the Lorenz Systech record.',
    opponentId: 'import-joe-classic', factionId: 'containment', stageId: 'xt198-sevastopol-synthetic-line', difficulty: 'easy',
    rules: { noSpecial: true, timeLimitSeconds: 60 }, reward: 120
  },
  {
    title: 'Deux priorités incompatibles', titleEn: 'Two Incompatible Priorities',
    briefing: 'L’unité en combinaison de protection occupe Lorenz Systech. MIRE compare deux doctrines de contact et leurs temps de récupération. La combinaison n’accorde aucune immunité ajoutée : seules les valeurs déjà admises du registre s’appliquent.',
    briefingEn: 'The protective-suit unit occupies Lorenz Systech. MIRE compares two contact doctrines and their recovery times. The suit grants no added immunity: only existing admitted roster values apply.',
    event: 'Une alerte biologique interrompt l’arbitrage. Le protocole de service est suspendu et le modèle standard est chargé dans le relevé du nid du réacteur.',
    eventEn: 'A biological alert interrupts arbitration. The service protocol pauses, and the standard model is loaded into the reactor nest record.',
    opponentId: 'drive-v123-game-working-joe-hazard', factionId: 'containment', stageId: 'xt192-sevastopol-lorenz-systech', difficulty: 'normal',
    rules: { timeLimitSeconds: 75 }, reward: 160
  },
  {
    title: 'L’alerte hors procédure', titleEn: 'The Out-of-Procedure Alert',
    briefing: 'Un Warrior du registre sert de contact biologique dans le nid du réacteur reconstruit. Éliminez ce modèle ou maintenez l’unité standard en état jusqu’à la fin de chaque manche. Le Warrior de 1986 est une cible MIRE, sans nouvelle identité attribuée à l’alien d’Isolation.',
    briefingEn: 'A roster Warrior provides a biological contact in the reconstructed reactor nest. Eliminate this model or keep the standard unit operational until each round ends. The 1986 Warrior is a MIRE target, without assigning a new identity to Isolation’s alien.',
    event: 'L’alerte comparative est isolée. Le conflit de priorité avec l’unité en protection peut reprendre dans le relevé de San Cristobal.',
    eventEn: 'The comparison alert is isolated. The priority conflict with the protective-suit unit can resume in the San Cristobal record.',
    opponentId: 'warrior', factionId: 'hive', stageId: 'xt192-sevastopol-reactor-nest', difficulty: 'normal',
    rules: { goal: 'survive', timeLimitSeconds: 30 }, reward: 200
  },
  {
    title: 'La priorité vérifiée', titleEn: 'The Verified Priority',
    briefing: 'L’unité en combinaison de protection reprend le contact à San Cristobal. Le chrono est réduit et la difficulté accrue. Confirmez l’approche rationnelle et les reprises de garde du modèle standard avant la fermeture du protocole comparatif.',
    briefingEn: 'The protective-suit unit resumes contact at San Cristobal. The clock is shorter and difficulty higher. Confirm the standard model’s deliberate approach and guard recovery before the comparison protocol closes.',
    event: 'La priorité de service est validée. Le Working Joe unité standard — Altered reçoit son autorisation permanente propre.',
    eventEn: 'The service priority is validated. The standard-unit Working Joe — Altered receives its own permanent authorization.',
    opponentId: 'drive-v123-game-working-joe-hazard', factionId: 'containment', stageId: 'xt192-sevastopol-san-cristobal', difficulty: 'hard',
    rules: { timeLimitSeconds: 60 }, reward: 300
  }
]);

/** Earlier catalog objects, authored bytes and save fields remain owned by their original modules. */
export const XENO_TRIALS_NEW_CHARACTER_ROUTES_V234 = Object.freeze([warrior, runner, joe]);
export const XENO_TRIALS_CHARACTER_ROUTES_V234 = Object.freeze([
  ...XENO_TRIALS_CHARACTER_ROUTES_V233, ...XENO_TRIALS_NEW_CHARACTER_ROUTES_V234
]);

export function normalizeXenoTrialsCharacterRouteClearsV234(value) {
  const result = {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) return result;
  for (const route of XENO_TRIALS_NEW_CHARACTER_ROUTES_V234) {
    if (!Object.hasOwn(value, route.id) || !Array.isArray(value[route.id])) continue;
    const claimed = new Set(value[route.id]);
    const gap = route.chapters.findIndex(chapter => !claimed.has(chapter.id));
    const clears = route.chapters.slice(0, gap === -1 ? route.chapters.length : gap).map(chapter => chapter.id);
    if (clears.length) result[route.id] = clears;
  }
  return result;
}

export function getXenoTrialsCharacterRouteViewV234(id, modes) {
  if (XENO_TRIALS_CHARACTER_ROUTES_V233.some(route => route.id === id))
    return getXenoTrialsCharacterRouteViewV233(id, modes);
  const route = XENO_TRIALS_NEW_CHARACTER_ROUTES_V234.find(entry => entry.id === id);
  if (!route) return null;
  const clears = normalizeXenoTrialsCharacterRouteClearsV234(modes?.characterRoutesClearedV234)[id] || [];
  return { ...route, clearedCount: clears.length, completed: clears.length === route.chapters.length,
    nextChapterId: route.chapters[clears.length]?.id ?? null,
    chapters: route.chapters.map((chapter, index) => ({ ...chapter, open: index <= clears.length, cleared: index < clears.length })) };
}

export function resolveXenoTrialsCharacterRouteChapterV234(id, modes) {
  const route = XENO_TRIALS_CHARACTER_ROUTES_V234.find(entry => entry.chapters.some(chapter => chapter.id === id));
  return route ? getXenoTrialsCharacterRouteViewV234(route.id, modes).chapters.find(chapter => chapter.id === id && chapter.open) ?? null : null;
}
