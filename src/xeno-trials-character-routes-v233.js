import { XENO_TRIALS_CHARACTER_ROUTES_V232, XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V232,
  getXenoTrialsCharacterRouteViewV232 } from './xeno-trials-character-routes-v232.js';

export const XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V233 = XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V232;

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
      id: `xt233-${route.id}-${index + 1}`, routeId: route.id,
      branch: XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V233, forcedPlayerId: route.fighterId,
      act: acts[index][0], actEn: acts[index][1], dossierId: chapter.opponentId,
      supervisor: 'MIRE / Comparaison des modèles', supervisorEn: 'MIRE / Model Comparison',
      canonStatus: 'original-tantalus-simulation', rules: Object.freeze(chapter.rules),
      ...(index === 3 ? { unlockId: route.fighterId } : {})
    }))) });
}

const predalien = authorRoute({
  id: 'predalien-avpr', fighterId: 'mire-v210-predalien-avpr',
  label: 'Predalien AVPR · Le poids de l’écart', labelEn: 'Predalien AVPR · The Weight of Difference',
  sourceWork: 'Aliens vs. Predator: Requiem (2007)',
  sourceUrls: ['https://www.20thcenturystudios.com/movies/aliens-vs-predator-requiem'],
  prologue: 'MIRE charge son interprétation du Predalien de Requiem. Aucun relevé de Gunnison n’est disponible dans cette série : les essais emploient des plateaux comparatifs de Bouvetøya et de LV-426, issus d’autres films. Le rival est le Predalien de Primal Hunt déjà au registre, une autre édition. Les duels et le suivi sont une fiction du laboratoire, sans déplacer le spécimen du film ni lui attribuer un dressage.',
  prologueEn: 'MIRE loads its interpretation of the Predalien from Requiem. No Gunnison record is available in this series: the trials use comparison sets from Bouvetøya and LV-426, drawn from other films. The rival is the roster’s Primal Hunt Predalien, a different edition. The bouts and tracking are laboratory fiction, without relocating the film specimen or implying that it is trained.',
  epilogue: 'Les deux éditions sont distinguées. MIRE conserve séparément le Predalien de Primal Hunt et son modèle AVPR, désormais autorisé de façon permanente. Le poids et les fenêtres d’engagement mesurés appartiennent à l’adaptation de tournoi ; aucun trajet de Gunnison à Bouvetøya ou LV-426 n’est inscrit dans le récit des films.',
  epilogueEn: 'The two editions are distinguished. MIRE retains the Primal Hunt Predalien and its now permanently authorized AVPR model as separate records. The measured weight and engagement windows belong to the tournament adaptation; no journey from Gunnison to Bouvetøya or LV-426 is entered into the films’ story.'
}, [
  {
    title: 'Un plateau emprunté', titleEn: 'A Borrowed Set',
    briefing: 'Sur le plateau reconstruit de l’entrée de la pyramide de Bouvetøya, un Runner sert de repère mobile. MIRE coupe les spéciaux pour mesurer les appuis lourds du modèle AVPR. Ce lieu vient du film de 2004, pas de Requiem.',
    briefingEn: 'On the reconstructed Bouvetøya pyramid entrance set, a Runner provides a moving reference. MIRE disables specials to measure the AVPR model’s heavy footwork. This location comes from the 2004 film, not Requiem.',
    event: 'La base est mesurée. MIRE charge l’édition Primal Hunt pour éprouver les écarts entre les deux Predaliens.',
    eventEn: 'The baseline is measured. MIRE loads the Primal Hunt edition to test the differences between the two Predaliens.',
    opponentId: 'runner', factionId: 'pursuit', stageId: 'xt196-bouvet-pyramid-entrance', difficulty: 'easy',
    rules: { noSpecial: true, timeLimitSeconds: 60 }, reward: 120
  },
  {
    title: 'Deux éditions face à face', titleEn: 'Two Editions Face to Face',
    briefing: 'Le Predalien de Primal Hunt ferme la rue de Hadley’s Hope reconstruite. Le modèle AVPR doit gérer sa portée différente. La rivalité est un montage comparatif MIRE : ces deux éditions ne se rencontrent pas dans leurs œuvres.',
    briefingEn: 'The Primal Hunt Predalien blocks the reconstructed Hadley’s Hope street. The AVPR model must manage its different reach. This rivalry is a MIRE comparison montage: these two editions do not meet in their source works.',
    event: 'La mesure sature au contact. Le laboratoire suspend la rivalité et transfère le modèle dans le laboratoire médical de comparaison.',
    eventEn: 'The reading saturates on contact. The laboratory suspends the rivalry and transfers the model to the comparison medical lab.',
    opponentId: 'predalien', factionId: 'hive', stageId: 'xt192-hadleys-hope-street', difficulty: 'normal',
    rules: { timeLimitSeconds: 75 }, reward: 160
  },
  {
    title: 'Le relevé sous scellés', titleEn: 'The Sealed Reading',
    briefing: 'Un synthétique de confinement occupe le laboratoire médical de Hadley’s Hope pendant la restauration des capteurs. Éliminez la cible ou survivez au chrono de chaque manche. Cette panne d’essai est une fiction MIRE, sans épisode ajouté à Requiem.',
    briefingEn: 'A containment synthetic occupies the Hadley’s Hope medical lab while the sensors are restored. Eliminate the target or survive each round’s clock. This trial failure is MIRE fiction, adding no episode to Requiem.',
    event: 'Les capteurs retrouvent leur échelle. La comparaison avec Primal Hunt reprend au seuil de la pyramide empruntée.',
    eventEn: 'The sensors recover their scale. The Primal Hunt comparison resumes at the borrowed pyramid threshold.',
    opponentId: 'synth-containment', factionId: 'containment', stageId: 'xt194-hadleys-hope-medlab', difficulty: 'normal',
    rules: { goal: 'survive', timeLimitSeconds: 30 }, reward: 200
  },
  {
    title: 'L’écart reste visible', titleEn: 'The Difference Remains',
    briefing: 'Le rival Primal Hunt revient sur le plateau de Bouvetøya. MIRE augmente la difficulté et réduit le chrono pour confirmer la réponse du modèle AVPR. La finale compare deux adaptations sans confondre leurs identités.',
    briefingEn: 'The Primal Hunt rival returns on the Bouvetøya set. MIRE raises difficulty and shortens the clock to confirm the AVPR model’s response. The finale compares two adaptations while keeping their identities distinct.',
    event: 'Le dossier AVPR est validé et reçoit son autorisation permanente. Le Predalien de Primal Hunt conserve son identité distincte.',
    eventEn: 'The AVPR dossier is validated and receives permanent authorization. The Primal Hunt Predalien retains its separate identity.',
    opponentId: 'predalien', factionId: 'hive', stageId: 'xt196-bouvet-pyramid-entrance', difficulty: 'hard',
    rules: { timeLimitSeconds: 60 }, reward: 300
  }
]);

const queen = authorRoute({
  id: 'queen-aliens', fighterId: 'queen',
  label: 'Reine · Les limites du périmètre', labelEn: 'Queen · The Perimeter Limits',
  sourceWork: 'Aliens (1986)',
  sourceUrls: ['https://www.20thcenturystudios.com/movies/aliens', 'https://catalog.afi.com/Film/68347-ALIENS'],
  prologue: 'MIRE charge la Reine mobile issue du dossier Aliens de 1986, déjà présente au registre. Ses quatre épreuves traversent des reconstructions de LV-426 et du Sulaco. Un exosquelette synthétique du registre joue le rival de portée : il ne représente pas Ripley. Cette suite mesure une adaptation de tournoi, sans ordonner à la Reine ni réécrire sa fuite du film.',
  prologueEn: 'MIRE loads the mobile Queen from the existing Aliens 1986 roster dossier. Its four trials cross reconstructions of LV-426 and the Sulaco. A roster synthetic exoskeleton serves as the reach rival: it does not portray Ripley. This sequence measures a tournament adaptation, without commanding the Queen or rewriting its escape in the film.',
  epilogue: 'Le périmètre de comparaison se referme. La Reine mobile de 1986 reçoit son autorisation permanente ; ni variante Ripper ni import altéré ne lui est substitué. L’exosquelette demeure une cible MIRE et les mesures ne créent aucune nouvelle issue au duel du Sulaco.',
  epilogueEn: 'The comparison perimeter closes. The mobile 1986 Queen receives permanent authorization; no Ripper variant or altered import replaces it. The exoskeleton remains a MIRE target, and the readings create no new outcome for the Sulaco confrontation.'
}, [
  {
    title: 'Une couronne dans le relevé', titleEn: 'A Crown in the Record',
    briefing: 'Dans la ruche du processeur reconstruite, MIRE place un Warrior comme repère de distance. Les spéciaux sont coupés : le relevé porte sur les pas et les frappes de la Reine mobile, sans simuler un ordre transmis à une ruche.',
    briefingEn: 'Inside the reconstructed processor hive, MIRE places a Warrior as a distance reference. Specials are disabled: the reading concerns the mobile Queen’s steps and strikes, without simulating orders sent to a hive.',
    event: 'La silhouette royale est cadrée. Un exosquelette automatisé est chargé dans la rue de Hadley’s Hope pour une comparaison de portée.',
    eventEn: 'The royal silhouette is framed. An automated exoskeleton is loaded into Hadley’s Hope street for a reach comparison.',
    opponentId: 'warrior', factionId: 'hive', stageId: 'xt192-lv426-atmosphere-hive', difficulty: 'easy',
    rules: { noSpecial: true, timeLimitSeconds: 60 }, reward: 120
  },
  {
    title: 'La portée du châssis', titleEn: 'The Chassis Reach',
    briefing: 'Le Powerloader automatisé du registre ferme le plateau de la rue coloniale. MIRE compare ses bras à l’espace occupé par la Reine. Aucun pilote ni personnage supplémentaire n’est introduit dans ce duel fictif.',
    briefingEn: 'The roster’s automated Powerloader blocks the colony street set. MIRE compares its arms against the Queen’s occupied space. No pilot or additional character is introduced into this fictional bout.',
    event: 'L’essai révèle un angle mort des capteurs. La comparaison avec le châssis s’interrompt pendant une observation courte dans la salle des opérations.',
    eventEn: 'The trial reveals a sensor blind spot. The chassis comparison pauses for a short observation in the operations room.',
    opponentId: 'synth-automated-powerloader', factionId: 'rival-lab', stageId: 'xt192-hadleys-hope-street', difficulty: 'normal',
    rules: { timeLimitSeconds: 75 }, reward: 160
  },
  {
    title: 'Périmètre interrompu', titleEn: 'Interrupted Perimeter',
    briefing: 'Un synthétique de confinement applique la pression dans la salle des opérations reconstruite. Éliminez le modèle ou restez en vie jusqu’au terme de chaque manche pour récupérer l’angle perdu. Cette interruption appartient au laboratoire.',
    briefingEn: 'A containment synthetic applies pressure in the reconstructed operations room. Eliminate the model or stay alive until each round ends to recover the missing angle. This interruption belongs to the laboratory.',
    event: 'L’angle est récupéré. Le Powerloader automatisé rejoint le plateau du hangar du Sulaco pour la dernière comparaison.',
    eventEn: 'The angle is recovered. The automated Powerloader moves to the Sulaco hangar set for the final comparison.',
    opponentId: 'synth-containment', factionId: 'containment', stageId: 'xt196-hadleys-hope-operations', difficulty: 'normal',
    rules: { goal: 'survive', timeLimitSeconds: 30 }, reward: 200
  },
  {
    title: 'Au bord du hangar', titleEn: 'At the Hangar Edge',
    briefing: 'Dans le hangar du Sulaco, le rival automatisé reprend sa place. MIRE augmente la difficulté et réduit le chrono pour vérifier le contrôle de distance de la Reine. Ce duel n’est pas une reconstitution du combat de Ripley.',
    briefingEn: 'Inside the Sulaco hangar, the automated rival takes its place again. MIRE raises difficulty and shortens the clock to verify the Queen’s spacing. This bout is not a recreation of Ripley’s fight.',
    event: 'Le périmètre est validé. L’autorisation permanente concerne la Reine mobile du dossier Aliens de 1986.',
    eventEn: 'The perimeter is validated. Permanent authorization applies to the mobile Queen from the Aliens 1986 dossier.',
    opponentId: 'synth-automated-powerloader', factionId: 'rival-lab', stageId: 'xt192-sulaco-hangar', difficulty: 'hard',
    rules: { timeLimitSeconds: 60 }, reward: 300
  }
]);

const david = authorRoute({
  id: 'david-covenant', fighterId: 'import-wy-covenant-david',
  label: 'David · La signature du leurre', labelEn: 'David · The Decoy Signature',
  sourceWork: 'Alien: Covenant (2017)',
  sourceUrls: ['https://www.20thcenturystudios.com/movies/alien-covenant'],
  prologue: 'Le terminal charge l’adaptation existante de David pour Alien: Covenant, pas une nouvelle édition Prometheus ni un autre synthétique. MIRE confronte ce modèle à des contacts dans les plateaux de la Planète 4 et du Covenant. Un Neomorph de comparaison porte la signature rivale. La piste, les pannes et les duels sont une fiction MIRE ; ils ne présentent pas David comme le maître d’une créature dressée.',
  prologueEn: 'The terminal loads the existing David adaptation for Alien: Covenant, rather than a new Prometheus edition or another synthetic. MIRE tests this model against contacts on Planet 4 and Covenant sets. A comparison Neomorph carries the rival signature. The trail, failures and bouts are MIRE fiction; they do not portray David as the master of a trained creature.',
  epilogue: 'La signature du leurre est isolée et l’adaptation David de Covenant reçoit son autorisation permanente. MIRE archive séparément les réactions du Neomorph. Le résultat clôt un protocole de comparaison, sans ajouter une rencontre au film ni certifier une relation d’obéissance entre le synthétique et la créature.',
  epilogueEn: 'The decoy signature is isolated, and the Covenant David adaptation receives permanent authorization. MIRE archives the Neomorph’s reactions separately. The result closes a comparison protocol, without adding an encounter to the film or certifying obedience between the synthetic and the creature.'
}, [
  {
    title: 'Identifier le leurre', titleEn: 'Identify the Decoy',
    briefing: 'Un synthétique de garde occupe l’atelier du Covenant reconstruit. MIRE neutralise les spéciaux pour isoler les déplacements du modèle David avant de charger la signature rivale. L’adversaire est un repère du laboratoire.',
    briefingEn: 'A guard synthetic occupies the reconstructed Covenant workshop. MIRE disables specials to isolate the David model’s movement before loading the rival signature. The opponent is a laboratory reference.',
    event: 'La signature de David est fixée. Un Neomorph de comparaison est injecté dans le relevé du champ de blé.',
    eventEn: 'David’s signature is fixed. A comparison Neomorph is inserted into the wheat field record.',
    opponentId: 'synth-guard', factionId: 'containment', stageId: 'xt198-covenant-maintenance-workshop', difficulty: 'easy',
    rules: { noSpecial: true, timeLimitSeconds: 60 }, reward: 120
  },
  {
    title: 'La piste pâle', titleEn: 'The Pale Trail',
    briefing: 'Dans le champ de blé, le Neomorph comparatif coupe la distance. MIRE mesure les contres du modèle David face à cette mobilité. Aucun dialogue ni ordre adressé à la créature n’accompagne l’essai.',
    briefingEn: 'In the wheat field, the comparison Neomorph closes distance. MIRE measures the David model’s counters against this mobility. No dialogue or commands directed at the creature accompany the trial.',
    event: 'Deux signatures de David se superposent. Le relevé du champ est suspendu et une cible de confinement prend place dans l’atelier.',
    eventEn: 'Two David signatures overlap. The field record is suspended, and a containment target takes position in the workshop.',
    opponentId: 'mire-v209-neomorph', factionId: 'pursuit', stageId: 'xt192-planet4-wheat-field', difficulty: 'normal',
    rules: { timeLimitSeconds: 75 }, reward: 160
  },
  {
    title: 'Un doublon dans l’atelier', titleEn: 'A Workshop Duplicate',
    briefing: 'Le synthétique de confinement maintient le contact pendant que MIRE sépare les signatures. Éliminez cette cible ou survivez au chrono de chaque manche. La perte de suivi est une panne de comparaison inventée pour ce parcours.',
    briefingEn: 'The containment synthetic maintains contact while MIRE separates the signatures. Eliminate this target or survive each round’s clock. The tracking loss is a comparison failure invented for this route.',
    event: 'Le doublon est écarté. La piste du Neomorph est reprise sous les arches de la nécropole pour le dernier relevé.',
    eventEn: 'The duplicate is removed. The Neomorph trail resumes beneath the necropolis arches for the final reading.',
    opponentId: 'synth-containment', factionId: 'containment', stageId: 'xt198-covenant-maintenance-workshop', difficulty: 'normal',
    rules: { goal: 'survive', timeLimitSeconds: 30 }, reward: 200
  },
  {
    title: 'Sous les arches', titleEn: 'Beneath the Arches',
    briefing: 'Le modèle Neomorph revient dans la nécropole avec une difficulté accrue et un chrono réduit. MIRE compare les réactions de David à la première mesure. La finale reste un duel de modèles et n’attribue aucun contrôle du Neomorph au synthétique.',
    briefingEn: 'The Neomorph model returns in the necropolis with increased difficulty and a shorter clock. MIRE compares David’s reactions with the first reading. The finale remains a model bout and grants the synthetic no control over the Neomorph.',
    event: 'La dernière signature est validée. L’adaptation David de Covenant rejoint le registre permanent.',
    eventEn: 'The final signature is validated. The Covenant David adaptation joins the permanent roster.',
    opponentId: 'mire-v209-neomorph', factionId: 'pursuit', stageId: 'xt192-planet4-necropolis', difficulty: 'hard',
    rules: { timeLimitSeconds: 60 }, reward: 300
  }
]);

/** V231/V232 objects and their save fields remain owned by their original modules. */
export const XENO_TRIALS_NEW_CHARACTER_ROUTES_V233 = Object.freeze([predalien, queen, david]);
export const XENO_TRIALS_CHARACTER_ROUTES_V233 = Object.freeze([
  ...XENO_TRIALS_CHARACTER_ROUTES_V232, ...XENO_TRIALS_NEW_CHARACTER_ROUTES_V233
]);

/** Each V233 route stores only its own contiguous prefix, independently of older routes. */
export function normalizeXenoTrialsCharacterRouteClearsV233(value) {
  const result = {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) return result;
  for (const route of XENO_TRIALS_NEW_CHARACTER_ROUTES_V233) {
    if (!Object.hasOwn(value, route.id) || !Array.isArray(value[route.id])) continue;
    const claimed = new Set(value[route.id]);
    const gap = route.chapters.findIndex(chapter => !claimed.has(chapter.id));
    const clears = route.chapters.slice(0, gap === -1 ? route.chapters.length : gap).map(chapter => chapter.id);
    if (clears.length) result[route.id] = clears;
  }
  return result;
}

export function getXenoTrialsCharacterRouteViewV233(id, modes) {
  if (XENO_TRIALS_CHARACTER_ROUTES_V232.some(route => route.id === id))
    return getXenoTrialsCharacterRouteViewV232(id, modes);
  const route = XENO_TRIALS_NEW_CHARACTER_ROUTES_V233.find(entry => entry.id === id);
  if (!route) return null;
  const clears = normalizeXenoTrialsCharacterRouteClearsV233(modes?.characterRoutesClearedV233)[id] || [];
  return { ...route, clearedCount: clears.length, completed: clears.length === route.chapters.length,
    nextChapterId: route.chapters[clears.length]?.id ?? null,
    chapters: route.chapters.map((chapter, index) => ({ ...chapter, open: index <= clears.length, cleared: index < clears.length })) };
}

export function resolveXenoTrialsCharacterRouteChapterV233(id, modes) {
  const route = XENO_TRIALS_CHARACTER_ROUTES_V233.find(entry => entry.chapters.some(chapter => chapter.id === id));
  return route ? getXenoTrialsCharacterRouteViewV233(route.id, modes).chapters.find(chapter => chapter.id === id && chapter.open) ?? null : null;
}
