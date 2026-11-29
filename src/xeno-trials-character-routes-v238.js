import { XENO_TRIALS_CHARACTER_ROUTES_V236, XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V236,
  getXenoTrialsCharacterRouteViewV236 } from './xeno-trials-character-routes-v236.js';

export const XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V238 = XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V236;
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
      id: 'xt238-' + route.id + '-' + (index + 1), routeId: route.id,
      branch: XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V238, forcedPlayerId: route.fighterId,
      act: acts[index][0], actEn: acts[index][1], dossierId: chapter.opponentId,
      supervisor: route.supervisor, supervisorEn: route.supervisorEn,
      canonStatus: 'original-tantalus-simulation', rules: Object.freeze(chapter.rules),
      ...(index === 3 ? { unlockId: route.fighterId } : {})
    }))) });
}

const scorched = authorRoute({
  id: 'scorched-romulus', fighterId: 'mire-v210-scorched',
  label: 'Scorched · La lecture de Renaissance', labelEn: 'Scorched · The Renaissance Reading',
  sourceWork: 'Alien: Romulus (2024)',
  sourceUrls: ['https://www.20thcenturystudios.com/movies/alien-romulus'],
  supervisor: 'MIRE / Relevés Renaissance', supervisorEn: 'MIRE / Renaissance Readings',
  prologue: 'Un lot de données Renaissance a rejoint les archives du dispositif. MIRE ouvre un prêt de son étude Scorched déjà admise, dans deux reconstructions de la station. Les cibles comparatives ne sont ni des survivants capturés ni des rencontres ajoutées au film. Le parcours mesure le kit actuel ; il ne certifie pas la silhouette canonique de cette étude.',
  prologueEn: 'A Renaissance data batch has reached the device archives. MIRE opens a loan of its existing Scorched study inside two station reconstructions. Comparison targets are neither captured survivors nor encounters added to the film. The route measures the current kit; it does not certify this study’s canonical silhouette.',
  epilogue: 'Le lot Renaissance est lisible sans confondre le modèle Scorched avec le Warrior de comparaison. Le dispositif conserve une autorisation permanente pour la même étude MIRE. Les données du film restent une référence distincte : aucune découverte, victoire ou transformation nouvelle ne leur est attribuée.',
  epilogueEn: 'The Renaissance batch is readable without confusing the Scorched model with its comparison Warrior. The device retains permanent authorization for the same MIRE study. Film data remains a separate reference: no new discovery, victory or transformation is attributed to it.'
}, [
  {
    title: 'Le signal dans le froid', titleEn: 'The Signal in the Cold',
    briefing: 'Un Working Joe Classic sert de référence de contact dans la chambre cryogénique reconstruite. Les spéciaux des deux modèles sont coupés : relevez les frappes et les appuis de Scorched. Le synthétique est chargé depuis son propre registre, sans présence historique sur Renaissance.',
    briefingEn: 'A Classic Working Joe supplies a contact reference in the reconstructed cryogenic chamber. Both models’ specials are disabled: record Scorched’s strikes and footwork. The synthetic is loaded from its own register, with no historical presence on Renaissance.',
    event: 'Le signal de contact est séparé des émissions. Un Warrior comparatif est chargé dans le laboratoire.',
    eventEn: 'The contact signal is separated from emissions. A comparison Warrior is loaded into the laboratory.',
    opponentId: 'import-joe-classic', factionId: 'containment', stageId: 'xt192-renaissance-cryo-chamber', difficulty: 'easy',
    rules: { noSpecial: true, timeLimitSeconds: 60 }, reward: 120
  },
  {
    title: 'Le relevé croisé', titleEn: 'The Cross-Reading',
    briefing: 'Comparez Scorched au Warrior du registre Aliens. Le verrou de vingt secondes sur les spéciaux impose une première lecture des seules frappes. Le laboratoire reconstruit n’implique aucune rencontre entre ces deux identités dans les œuvres sources.',
    briefingEn: 'Compare Scorched with the Aliens-register Warrior. A twenty-second special lock requires an initial reading of ordinary strikes alone. The reconstructed laboratory implies no encounter between these identities in their source works.',
    event: 'Les deux relevés sont distingués. Un contact mobile coupe provisoirement la lecture du laboratoire.',
    eventEn: 'The two readings are distinguished. A mobile contact temporarily interrupts the laboratory reading.',
    opponentId: 'warrior', factionId: 'hive', stageId: 'xt196-renaissance-laboratory', difficulty: 'normal',
    rules: { specialLockSeconds: 20, timeLimitSeconds: 75 }, reward: 160
  },
  {
    title: 'L’interférence basse', titleEn: 'The Low Interference',
    briefing: 'Un Runner d’Alien³ est chargé comme interférence de poursuite. Battez-le ou restez en vie jusqu’au chrono de chaque manche. Les coursives restent une reconstruction avec sol de combat ; aucune apesanteur ni capacité nouvelle n’est déduite du film.',
    briefingEn: 'An Alien³ Runner is loaded as pursuit interference. Defeat it or remain alive until each round’s clock expires. The corridors remain a reconstruction with a combat floor; neither weightlessness nor a new ability is inferred from the film.',
    event: 'L’interférence est isolée. Le Warrior revient pour recouper le relevé initial.',
    eventEn: 'The interference is isolated. The Warrior returns to cross-check the initial reading.',
    opponentId: 'runner', factionId: 'pursuit', stageId: 'xt192-renaissance-cryo-chamber', difficulty: 'normal',
    rules: { goal: 'survive', timeLimitSeconds: 30 }, reward: 200
  },
  {
    title: 'La lecture conservée', titleEn: 'The Retained Reading',
    briefing: 'Le Warrior revient à difficulté renforcée, sans verrou initial des spéciaux. Confirmez les distances et les reprises de Scorched dans la fenêtre réduite. La validation autorise ce modèle déjà présent, sans le substituer au spécimen du film.',
    briefingEn: 'The Warrior returns at increased difficulty, with no initial special lock. Confirm Scorched’s distances and recovery within the shorter window. Validation authorizes this existing model without substituting it for the film specimen.',
    event: 'Le relevé Renaissance est conservé. L’autorisation permanente de l’étude Scorched est confirmée une seule fois.',
    eventEn: 'The Renaissance reading is retained. Permanent authorization for the Scorched study is confirmed once.',
    opponentId: 'warrior', factionId: 'hive', stageId: 'xt196-renaissance-laboratory', difficulty: 'hard',
    rules: { timeLimitSeconds: 60 }, reward: 300
  }
]);

const blight = authorRoute({
  id: 'blight-pathogen', fighterId: 'mire-v209-blight',
  label: 'Pathogen Blight · La marge de contamination', labelEn: 'Pathogen Blight · The Contamination Margin',
  sourceWork: 'Aliens: Fireteam Elite — Pathogen',
  sourceUrls: ['https://www.aliensfireteamelite.com/en/community/pathogen-deep-dive-an-exhilarating-new-story/',
    'https://store.steampowered.com/app/1549970/Aliens_Fireteam_Elite/'],
  supervisor: 'MIRE / Marges chimiques', supervisorEn: 'MIRE / Chemical Margins',
  prologue: 'Le dispositif rouvre le dossier Pathogen avec le Blight déjà enregistré. Les relevés de Katanga et des ruines de LV-895 sont des cadres de comparaison, pas une nouvelle mission de Fireteam Elite. Le prêt sépare la frappe ordinaire, l’émission acide et la reprise après intrusion. Il conserve les capacités admises du modèle, sans dissémination réelle sur Tantalus.',
  prologueEn: 'The device reopens the Pathogen dossier with the already registered Blight. Katanga and LV-895 ruin readings are comparison settings, not a new Fireteam Elite mission. The loan separates ordinary strikes, acid emission and recovery after intrusion. It retains the model’s admitted abilities, with no actual spread on Tantalus.',
  epilogue: 'Les limites de la marge chimique sont archivées. Le Blight obtient sa propre autorisation permanente ; il n’est fusionné ni avec un Spitter ni avec une autre forme Pathogen. La série reste une simulation MIRE et ne change pas les opérations de Fireteam Elite.',
  epilogueEn: 'The chemical margin’s limits are archived. The Blight receives its own permanent authorization; it is merged with neither a Spitter nor another Pathogen form. The series remains a MIRE simulation and does not alter Fireteam Elite operations.'
}, [
  {
    title: 'Le contact sec', titleEn: 'The Dry Contact',
    briefing: 'Le Synth Trooper sert d’étalon dans le relevé de Katanga. Les spéciaux des deux modèles sont réellement interdits : éprouvez les frappes du Blight sans émission acide ni tir adverse. Le terminal conserve la distinction entre l’organisme et le synthétique.',
    briefingEn: 'The Synth Trooper supplies a reference in the Katanga reading. Both models’ specials are genuinely disabled: test the Blight’s strikes without acid emission or opposing gunfire. The terminal retains the distinction between organism and synthetic.',
    event: 'Le contact sec est mesuré. Une cible mobile attend dans le relevé des ruines.',
    eventEn: 'Dry contact is measured. A mobile target waits in the ruin reading.',
    opponentId: 'synth-trooper', factionId: 'rival-lab', stageId: 'xt192-katanga-refinery', difficulty: 'easy',
    rules: { noSpecial: true, timeLimitSeconds: 60 }, reward: 120
  },
  {
    title: 'La marge mobile', titleEn: 'The Moving Margin',
    briefing: 'Un Prowler de comparaison réduit la distance. Après vingt secondes de verrou commun sur les spéciaux, l’émission native du Blight redevient disponible. Mesurez cette reprise ; aucun second projectile ni réserve supplémentaire n’est accordé.',
    briefingEn: 'A comparison Prowler closes the distance. After a shared twenty-second special lock, the Blight’s native emission becomes available again. Measure that recovery; no second projectile or additional reserve is granted.',
    event: 'L’émission et l’approche sont distinguées. Le relevé doit maintenant résister à une interruption synthétique.',
    eventEn: 'Emission and approach are distinguished. The reading must now withstand a synthetic interruption.',
    opponentId: 'prowler', factionId: 'pursuit', stageId: 'xt192-lv895-engineer-ruins', difficulty: 'normal',
    rules: { specialLockSeconds: 20, timeLimitSeconds: 75 }, reward: 160
  },
  {
    title: 'La reprise sous garde', titleEn: 'Recovery Under Guard',
    briefing: 'Un Synth Guard interrompt le relevé de Katanga. Battez-le ou survivez au chrono de chaque manche. La garde adverse reste celle du modèle existant ; une victoire ne transforme pas l’acide du Blight en capacité contre toutes les protections.',
    briefingEn: 'A Synth Guard interrupts the Katanga reading. Defeat it or survive each round’s clock. The opposing guard remains that of the existing model; a victory does not turn the Blight’s acid into a universal answer to protection.',
    event: 'La reprise est conservée. Le Prowler revient pour éprouver la marge chimique complète.',
    eventEn: 'Recovery is retained. The Prowler returns to test the full chemical margin.',
    opponentId: 'synth-guard', factionId: 'containment', stageId: 'xt192-katanga-refinery', difficulty: 'normal',
    rules: { goal: 'survive', timeLimitSeconds: 30 }, reward: 200
  },
  {
    title: 'La marge confirmée', titleEn: 'The Confirmed Margin',
    briefing: 'Le Prowler revient à difficulté renforcée sans verrou initial. Maintenez les distances et défendez les récupérations dans la fenêtre réduite. Seul le kit natif du Blight est chargé ; cette comparaison ne prolonge pas l’histoire de Pathogen.',
    briefingEn: 'The Prowler returns at increased difficulty with no initial lock. Maintain distances and defend recovery within the shorter window. Only the Blight’s native kit is loaded; this comparison does not extend Pathogen’s story.',
    event: 'La marge chimique est confirmée. L’autorisation permanente du Blight est accordée une seule fois.',
    eventEn: 'The chemical margin is confirmed. Permanent Blight authorization is granted once.',
    opponentId: 'prowler', factionId: 'pursuit', stageId: 'xt192-lv895-engineer-ruins', difficulty: 'hard',
    rules: { timeLimitSeconds: 60 }, reward: 300
  }
]);

const praetorianAvp = authorRoute({
  id: 'praetorian-avp-classic', fighterId: 'mire-v210-praetorian-avp',
  label: 'Praetorian AVP · Le registre Rebellion', labelEn: 'AVP Praetorian · The Rebellion Register',
  sourceWork: 'Aliens versus Predator: Classic 2000 (Rebellion)',
  sourceUrls: ['https://store.steampowered.com/app/3730/Aliens_versus_Predator_Classic_2000/'],
  supervisor: 'MIRE / Registres de garde', supervisorEn: 'MIRE / Guard Registers',
  prologue: 'Le registre Rebellion est chargé séparément des dossiers AFE et AFE2. Le dispositif prête son étude Praetorian AVP existante dans les salles originales MIRE et ARBITER. Les comparaisons mesurent appuis, engagement et récupération ; elles ne prétendent reconstituer ni un lieu du jeu ni une rencontre entre éditions. Le modèle historique de comparaison reste une autre entrée.',
  prologueEn: 'The Rebellion register is loaded separately from AFE and AFE2 dossiers. The device loans its existing AVP Praetorian study in original MIRE and ARBITER rooms. Comparisons measure footwork, commitment and recovery; they claim to recreate neither a game location nor an encounter between editions. The historical comparison model remains another entry.',
  epilogue: 'La trace Rebellion est conservée sous sa propre identité. L’autorisation permanente concerne uniquement le Praetorian AVP déjà admis. Elle n’accorde ni l’édition AFE, ni AFE2, ni le modèle historique de comparaison, et ne certifie pas un nouveau dessin canonique.',
  epilogueEn: 'The Rebellion trace is retained under its own identity. Permanent authorization concerns only the already admitted AVP Praetorian. It grants neither the AFE nor AFE2 edition nor the historical comparison model, and certifies no new canonical drawing.'
}, [
  {
    title: 'Les appuis de garde', titleEn: 'Guard Footwork',
    briefing: 'Un Working Joe Classic sert d’étalon vertical au banc MIRE. Sans spéciaux, mesurez les frappes et les reprises du Praetorian AVP. Le décor est original : le terminal n’attribue pas ce synthétique ni cette salle au jeu Rebellion.',
    briefingEn: 'A Classic Working Joe supplies a vertical reference at the MIRE bench. Without specials, measure the AVP Praetorian’s strikes and recovery. The setting is original: the terminal assigns neither this synthetic nor this room to the Rebellion game.',
    event: 'Les appuis sont enregistrés. Une édition AFE est chargée dans une cellule distincte de comparaison.',
    eventEn: 'Footwork is recorded. An AFE edition is loaded into a separate comparison cell.',
    opponentId: 'import-joe-classic', factionId: 'containment', stageId: 'containment-deck', difficulty: 'easy',
    rules: { noSpecial: true, timeLimitSeconds: 60 }, reward: 120
  },
  {
    title: 'Deux registres, deux corps', titleEn: 'Two Registers, Two Bodies',
    briefing: 'Le Praetorian AFE conserve ses propres dimensions et son propre kit. Les spéciaux restent verrouillés vingt secondes avant la reprise de chaque édition. La comparaison ne fusionne pas les identités et ne les place dans aucune rencontre canonique.',
    briefingEn: 'The AFE Praetorian retains its own dimensions and kit. Specials remain locked for twenty seconds before each edition resumes. The comparison neither merges the identities nor places them in a canonical encounter.',
    event: 'Les registres AVP et AFE sont séparés. Un contact bas interrompt le contrôle des gardes.',
    eventEn: 'AVP and AFE registers are separated. A low contact interrupts the guard control.',
    opponentId: 'mire-v210-praetorian-afe', factionId: 'containment', stageId: 'xt190-adjudication-vault', difficulty: 'normal',
    rules: { specialLockSeconds: 20, timeLimitSeconds: 75 }, reward: 160
  },
  {
    title: 'Le passage bas', titleEn: 'The Low Passage',
    briefing: 'Le Runner d’Alien³ impose une lecture à faible hauteur. Battez cette cible comparative ou survivez au chrono de chaque manche avec la géométrie native du Praetorian AVP. Le banc ne lui accorde aucun verrou automatique sur le corps adverse.',
    briefingEn: 'The Alien³ Runner requires a low-height reading. Defeat this comparison target or survive each round’s clock with the AVP Praetorian’s native geometry. The bench grants no automatic lock on the opposing body.',
    event: 'La reprise contre cible basse est conservée. L’édition AFE est chargée pour le dernier recoupement.',
    eventEn: 'Recovery against a low target is retained. The AFE edition is loaded for the final cross-check.',
    opponentId: 'runner', factionId: 'pursuit', stageId: 'containment-deck', difficulty: 'normal',
    rules: { goal: 'survive', timeLimitSeconds: 30 }, reward: 200
  },
  {
    title: 'La trace Rebellion', titleEn: 'The Rebellion Trace',
    briefing: 'L’édition AFE revient à difficulté renforcée, sans verrou initial. Confirmez les engagements et reprises du modèle AVP dans le chrono réduit. La validation porte sur son identité exacte, pas sur l’ensemble des Praetorians.',
    briefingEn: 'The AFE edition returns at increased difficulty with no initial lock. Confirm the AVP model’s commitments and recovery within the shorter clock. Validation concerns its exact identity, not all Praetorians.',
    event: 'La trace Rebellion est validée. Seule l’autorisation permanente du Praetorian AVP est confirmée.',
    eventEn: 'The Rebellion trace is validated. Only the AVP Praetorian’s permanent authorization is confirmed.',
    opponentId: 'mire-v210-praetorian-afe', factionId: 'containment', stageId: 'xt190-adjudication-vault', difficulty: 'hard',
    rules: { timeLimitSeconds: 60 }, reward: 300
  }
]);

const praetorianAfe = authorRoute({
  id: 'praetorian-afe', fighterId: 'mire-v210-praetorian-afe',
  label: 'Praetorian AFE · La ligne de brèche', labelEn: 'AFE Praetorian · The Breach Line',
  sourceWork: 'Aliens: Fireteam Elite (2021)',
  sourceUrls: ['https://store.steampowered.com/app/1549970/Aliens_Fireteam_Elite/',
    'https://www.aliensfireteamelite.com/en/releasenotes/'],
  supervisor: 'MIRE / Lignes de brèche', supervisorEn: 'MIRE / Breach Lines',
  prologue: 'Les relevés de LV-895 ouvrent un prêt de l’étude Praetorian AFE existante. MIRE compare ce modèle à un Synth Guard, à l’édition AVP et à une intrusion mobile dans les cadres reconstruits de Fireteam Elite. Ces comparaisons restent distinctes de la campagne source et de tout dossier AFE2. Aucun nouveau membre de ruche ni nouveau pouvoir n’est créé.',
  prologueEn: 'LV-895 readings open a loan of the existing AFE Praetorian study. MIRE compares this model with a Synth Guard, the AVP edition and a mobile intrusion in reconstructed Fireteam Elite settings. These comparisons remain separate from the source campaign and every AFE2 dossier. No new hive member or ability is created.',
  epilogue: 'La ligne de brèche est conservée dans le dossier AFE. Son autorisation permanente garde le modèle séparé des éditions AVP et AFE2 ainsi que du Praetorian historique. Les ruines reconstruites restent un cadre de simulation ; aucune opération supplémentaire n’est ajoutée à Fireteam Elite.',
  epilogueEn: 'The breach line is retained in the AFE dossier. Its permanent authorization keeps the model separate from the AVP and AFE2 editions and the historical Praetorian. The reconstructed ruins remain a simulation setting; no additional operation is added to Fireteam Elite.'
}, [
  {
    title: 'Le contact avant la brèche', titleEn: 'Contact Before the Breach',
    briefing: 'Le Synth Guard contrôle le relevé de Katanga. Sans spéciaux, relevez les frappes et la reprise de garde du Praetorian AFE. Le verrou est partagé par les deux corps et ne remplace aucune capacité par une charge gratuite.',
    briefingEn: 'The Synth Guard controls the Katanga reading. Without specials, record the AFE Praetorian’s strikes and guard recovery. The lock is shared by both bodies and replaces no ability with a free charge.',
    event: 'Le contact initial est mesuré. Le registre AVP est chargé comme référence d’édition distincte.',
    eventEn: 'Initial contact is measured. The AVP register is loaded as a separate edition reference.',
    opponentId: 'synth-guard', factionId: 'containment', stageId: 'xt192-katanga-refinery', difficulty: 'easy',
    rules: { noSpecial: true, timeLimitSeconds: 60 }, reward: 120
  },
  {
    title: 'L’engagement comparé', titleEn: 'The Compared Commitment',
    briefing: 'Le Praetorian AVP garde sa propre masse et son propre spécial. Un verrou commun de vingt secondes sépare d’abord les frappes ordinaires, puis les engagements natifs. La rencontre est une comparaison du dispositif, sans lien historique entre les éditions.',
    briefingEn: 'The AVP Praetorian retains its own mass and special. A shared twenty-second lock first separates ordinary strikes, then native commitments. The encounter is a device comparison with no historical link between editions.',
    event: 'Les engagements sont distingués. Une cible mobile interrompt la ligne des ruines.',
    eventEn: 'Commitments are distinguished. A mobile target interrupts the ruin line.',
    opponentId: 'mire-v210-praetorian-avp', factionId: 'containment', stageId: 'xt192-lv895-engineer-ruins', difficulty: 'normal',
    rules: { specialLockSeconds: 20, timeLimitSeconds: 75 }, reward: 160
  },
  {
    title: 'La ligne interrompue', titleEn: 'The Interrupted Line',
    briefing: 'Un Prowler comparatif réduit la distance dans le relevé de Katanga. Battez-le ou survivez au chrono de chaque manche. La taille et les reprises du modèle AFE restent celles du registre, sans contact garanti ni repositionnement automatique.',
    briefingEn: 'A comparison Prowler closes the distance in the Katanga reading. Defeat it or survive each round’s clock. The AFE model retains its registered size and recovery, with neither guaranteed contact nor automatic repositioning.',
    event: 'La reprise de ligne est conservée. Le registre AVP revient pour clôturer le contrôle.',
    eventEn: 'Line recovery is retained. The AVP register returns to close the control.',
    opponentId: 'prowler', factionId: 'pursuit', stageId: 'xt192-katanga-refinery', difficulty: 'normal',
    rules: { goal: 'survive', timeLimitSeconds: 30 }, reward: 200
  },
  {
    title: 'La brèche identifiée', titleEn: 'The Identified Breach',
    briefing: 'Le Praetorian AVP revient à difficulté renforcée, sans verrou initial. Confirmez les approches et reprises du modèle AFE dans la fenêtre réduite. Seule son autorisation précise est engagée ; les autres éditions gardent leurs dossiers séparés.',
    briefingEn: 'The AVP Praetorian returns at increased difficulty with no initial lock. Confirm the AFE model’s approaches and recovery within the shorter window. Only its precise authorization is at stake; other editions retain separate dossiers.',
    event: 'La ligne de brèche est identifiée. Seule l’autorisation permanente du Praetorian AFE est confirmée.',
    eventEn: 'The breach line is identified. Only the AFE Praetorian’s permanent authorization is confirmed.',
    opponentId: 'mire-v210-praetorian-avp', factionId: 'containment', stageId: 'xt192-lv895-engineer-ruins', difficulty: 'hard',
    rules: { timeLimitSeconds: 60 }, reward: 300
  }
]);

/** Earlier route objects and all existing save namespaces remain unchanged. */
export const XENO_TRIALS_NEW_CHARACTER_ROUTES_V238 = Object.freeze([scorched, blight, praetorianAvp, praetorianAfe]);
export const XENO_TRIALS_CHARACTER_ROUTES_V238 = Object.freeze([
  ...XENO_TRIALS_CHARACTER_ROUTES_V236, ...XENO_TRIALS_NEW_CHARACTER_ROUTES_V238
]);

export function normalizeXenoTrialsCharacterRouteClearsV238(value) {
  const result = {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) return result;
  for (const route of XENO_TRIALS_NEW_CHARACTER_ROUTES_V238) {
    if (!Object.hasOwn(value, route.id) || !Array.isArray(value[route.id])) continue;
    const claimed = new Set(value[route.id]);
    const gap = route.chapters.findIndex(chapter => !claimed.has(chapter.id));
    const clears = route.chapters.slice(0, gap === -1 ? route.chapters.length : gap).map(chapter => chapter.id);
    if (clears.length) result[route.id] = clears;
  }
  return result;
}

export function getXenoTrialsCharacterRouteViewV238(id, modes) {
  if (XENO_TRIALS_CHARACTER_ROUTES_V236.some(route => route.id === id))
    return getXenoTrialsCharacterRouteViewV236(id, modes);
  const route = XENO_TRIALS_NEW_CHARACTER_ROUTES_V238.find(entry => entry.id === id);
  if (!route) return null;
  const clears = normalizeXenoTrialsCharacterRouteClearsV238(modes?.characterRoutesClearedV238)[id] || [];
  return { ...route, clearedCount: clears.length, completed: clears.length === route.chapters.length,
    nextChapterId: route.chapters[clears.length]?.id ?? null,
    chapters: route.chapters.map((chapter, index) => ({ ...chapter, open: index <= clears.length, cleared: index < clears.length })) };
}

export function resolveXenoTrialsCharacterRouteChapterV238(id, modes) {
  const route = XENO_TRIALS_CHARACTER_ROUTES_V238.find(entry => entry.chapters.some(chapter => chapter.id === id));
  return route ? getXenoTrialsCharacterRouteViewV238(route.id, modes).chapters.find(chapter => chapter.id === id && chapter.open) ?? null : null;
}
