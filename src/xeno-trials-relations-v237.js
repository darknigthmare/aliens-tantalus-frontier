import { XENO_TRIALS_FIGHTERS_V96 } from './xeno-trials-data-v96.js';

// These are authored MIRE observations for ordered pairs of admitted models.
// The source works identify the editions, not canonical dialogue or a new
// meeting. No creature speaks, recognises another archive, or gains a memory.
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
const copy = value => JSON.parse(JSON.stringify(value));
const roster = new Map(XENO_TRIALS_FIGHTERS_V96.map(fighter => [fighter.id, fighter]));
const phrases = (intro, introEn, victory, victoryEn, defeat, defeatEn, draw, drawEn) => ({
  intro: { fr: intro, en: introEn }, victory: { fr: victory, en: victoryEn },
  defeat: { fr: defeat, en: defeatEn }, draw: { fr: draw, en: drawEn },
});
const contexts = freeze({
  warrior: { work: 'Aliens (1986)', profileId: 'castes-film_warrior_aliens_1986',
    urls: ['https://www.20thcenturystudios.com/movies/aliens'] },
  queen: { work: 'Aliens (1986)', profileId: 'castes-film_queen_aliens_1986',
    urls: ['https://www.20thcenturystudios.com/movies/aliens'] },
  arachnoid: { work: 'Alien vs. Predator · Capcom (1994)', profileId: 'castes-game_avp_capcom_arachnoid',
    urls: ['https://www.arcade-museum.com/Videogame/alien-vs-predator'] },
  'razor-claws': { work: 'Alien vs. Predator · Capcom (1994)', profileId: 'castes-game_avp_capcom_razor_claws',
    urls: ['https://www.arcade-museum.com/Videogame/alien-vs-predator'] },
  'synth-trooper': { work: 'Aliens: Fireteam Elite (2021)', profileId: 'pose-v94-afe-synth-trooper',
    urls: ['https://www.aliensfireteamelite.com/'] },
  'synth-sniper': { work: 'Aliens: Fireteam Elite (2021)', profileId: 'pose-v94-afe-synth-sniper',
    urls: ['https://www.aliensfireteamelite.com/'] },
  'mire-v209-bigchap': { work: 'Alien (1979) · adaptation du registre', profileId: 'v209-big-chap',
    urls: ['https://www.20thcenturystudios.com/movies/alien'] },
  'import-joe-classic': { work: 'Alien: Isolation (2014) · Classic Altered', profileId: 'pose-v103-import-synth-workingjoe-classic',
    urls: ['https://www.alienisolation.com/'] },
  'mire-v209-deacon': { work: 'Prometheus (2012) · adaptation du registre', profileId: 'castes-film_deacon_2012',
    urls: ['https://www.20thcenturystudios.com/movies/prometheus'] },
  'mire-v209-neomorph': { work: 'Alien: Covenant (2017) · adaptation adulte du registre', profileId: 'castes-film_neomorph_2017',
    urls: ['https://www.20thcenturystudios.com/movies/alien-covenant'] },
  predalien: { work: 'Aliens versus Predator 2: Primal Hunt (2002)', profileId: 'castes-game_predalien_avp2_primal_hunt',
    urls: ['https://www.mobygames.com/game/8449/aliens-versus-predator-2-primal-hunt/'] },
  'mire-v210-predalien-avpr': { work: 'Aliens vs. Predator: Requiem (2007) · modèle original MIRE', profileId: 'design-v210-predalien-avpr',
    urls: ['https://www.20thcenturystudios.com/movies/aliens-vs-predator-requiem'] },
  spitter: { work: 'Aliens: Colonial Marines (2013)', profileId: 'castes-game_acm_spitter',
    urls: ['https://store.steampowered.com/app/49540/Aliens_Colonial_Marines_Collection/'] },
  xenoborg: { work: 'Aliens versus Predator (1999)', profileId: 'castes-game_xenoborg_avp1999',
    urls: ['https://store.steampowered.com/app/3730/Aliens_versus_Predator_Classic_2000/'] },
  'mire-v210-praetorian-avp': { work: 'MIRE · index AvP Classic 2000, modèle original', profileId: 'design-v210-praetorian-avp',
    urls: ['https://store.steampowered.com/app/3730/Aliens_versus_Predator_Classic_2000/'] },
  'mire-v210-praetorian-afe': { work: 'MIRE · index Fireteam Elite, modèle original', profileId: 'design-v210-praetorian-afe',
    urls: ['https://www.aliensfireteamelite.com/'] },
});

function pair(id, playerId, opponentId, title, titleEn, relationship, continuity, text, variants = {}) {
  const player = roster.get(playerId), opponent = roster.get(opponentId);
  if (!player || !opponent || player.profileId !== contexts[playerId]?.profileId
    || opponent.profileId !== contexts[opponentId]?.profileId) throw new Error(`Relation requires its exact admitted edition: ${id}`);
  return { id: `xrel237-${id}`, playerId, opponentId, title, titleEn, relationship, continuity,
    playerVariant: variants.player ?? null, opponentVariant: variants.opponent ?? null,
    playerProfileId: player.profileId, opponentProfileId: opponent.profileId,
    sourceWorks: [contexts[playerId].work, contexts[opponentId].work],
    sourceUrls: [...new Set([...contexts[playerId].urls, ...contexts[opponentId].urls])], text,
    speaker: 'MIRE / Supervision comparative', speakerEn: 'MIRE / Comparative Supervision',
    mutualKnowledge: 'none-inferred', motivation: 'original-mire-comparison',
    canonStatus: 'original-tantalus-simulation', canonExact: false, characterDialogue: false,
    sourceScope: 'identity-and-edition-context-not-authored-reactions',
  };
}

export const XENO_TRIALS_RELATIONS_V237 = freeze([
  pair('warrior-queen', 'warrior', 'queen', 'L’échelon et la couronne', 'Rank and Crown', 'hive-hierarchy-comparison', 'same-source-comparison', phrases(
    "Archive LV-426. Le Warrior est chargé face au gabarit royal ; la cellule mesure son accès à la zone de contact.",
    "LV-426 archive. The Warrior is loaded against the royal frame; the cell measures its access to the contact zone.",
    "Avantage Warrior confirmé. La cellule conserve la lecture de sa ligne face au gabarit royal.",
    "Warrior advantage confirmed. The cell retains its line reading against the royal frame.",
    "Le gabarit royal prend l’avantage. Le dossier Warrior conserve les limites relevées pendant cette confrontation.",
    "The royal frame takes the advantage. The Warrior file retains the limits recorded during this encounter.",
    "Les deux lignes LV-426 restent en équilibre. Le rang de ruche et le résultat du comparateur sont conservés séparément.",
    "Both LV-426 lines remain balanced. Hive rank and comparator result are retained separately.")),
  pair('queen-warrior', 'queen', 'warrior', 'Le poids du centre', 'The Weight of the Centre', 'hive-hierarchy-comparison', 'same-source-comparison', phrases(
    "Archive LV-426. La Reine entre au comparateur ; le Warrior fournit un second relevé de la même ruche.",
    "LV-426 archive. The Queen enters the comparator; the Warrior supplies a second reading from the same hive.",
    "Avantage royal confirmé. La cellule clôt la comparaison avec le Warrior et conserve la pression du gabarit lourd.",
    "Royal advantage confirmed. The cell closes the Warrior comparison and retains the heavy-frame pressure reading.",
    "Le Warrior prend l’avantage sur le relevé royal. La cellule isole cet écart pour la prochaine évaluation.",
    "The Warrior takes the advantage over the royal reading. The cell isolates that difference for the next evaluation.",
    "Les deux gabarits LV-426 terminent sans avantage final. La comparaison du rang et du poids reste ouverte.",
    "Both LV-426 frames finish without a final advantage. The comparison of rank and weight remains open.")),
  pair('arachnoid-razor', 'arachnoid', 'razor-claws', 'La trace et les griffes', 'Trace and Claws', 'original-bench-rivalry', 'same-source-comparison', phrases(
    "Cellule C-94. L’Arachnoid conserve sa couleur face à Razor Claws ; la supervision ouvre le relevé des trajectoires.",
    "Cell C-94. Arachnoid keeps its chosen colour against Razor Claws; supervision opens the path reading.",
    "Avantage Arachnoid confirmé face aux griffes. La trace reste associée à la couleur engagée.",
    "Arachnoid advantage confirmed against the claws. The trace remains linked to its chosen colour.",
    "Razor Claws prend l’avantage sur la trace Arachnoid. La cellule conserve la marge entre les deux trajectoires.",
    "Razor Claws takes the advantage over the Arachnoid trace. The cell retains the margin between their paths.",
    "Trace et griffes restent sans départage. La couleur engagée reste attachée à l’Arachnoid.",
    "Trace and claws remain undecided. The chosen colour remains attached to Arachnoid.")),
  pair('razor-arachnoid', 'razor-claws', 'arachnoid', 'La limite des griffes', 'The Claw Boundary', 'original-bench-rivalry', 'same-source-comparison', phrases(
    "Cellule C-94. Razor Claws ouvre sa ligne face à l’Arachnoid ; la supervision suit le bord de sa couverture.",
    "Cell C-94. Razor Claws opens its line against Arachnoid; supervision tracks its coverage boundary.",
    "Avantage Razor Claws confirmé. La cellule clôt ce relevé sur la ligne des griffes.",
    "Razor Claws advantage confirmed. The cell closes this reading on the claw line.",
    "L’Arachnoid prend l’avantage sur les griffes. La supervision conserve le relevé de couverture de Razor Claws.",
    "Arachnoid takes the advantage over the claws. Supervision retains the Razor Claws coverage reading.",
    "La ligne des griffes et la trajectoire Arachnoid restent en équilibre. Le comparateur conserve les deux signatures.",
    "The claw line and Arachnoid path remain balanced. The comparator retains both signatures.")),
  pair('trooper-sniper', 'synth-trooper', 'synth-sniper', 'La ligne et le viseur', 'Line and Sight', 'original-doctrine-comparison', 'same-source-comparison', phrases(
    "Cellule de doctrine synthétique. Le Trooper fait face au Sniper ; la supervision compare ligne d’approche et contrôle de visée.",
    "Synthetic doctrine cell. The Trooper faces the Sniper; supervision compares approach line and sight control.",
    "Avantage Trooper confirmé. Le dossier conserve la mesure de pression face au viseur adverse.",
    "Trooper advantage confirmed. The file retains the pressure reading against the opposing sight.",
    "Le Sniper prend l’avantage sur la ligne du Trooper. La cellule archive la marge d’approche restante.",
    "The Sniper takes the advantage over the Trooper line. The cell archives the remaining approach margin.",
    "Ligne d’approche et viseur restent sans avantage final. Les deux doctrines demeurent disponibles pour comparaison.",
    "Approach line and sight remain without a final advantage. Both doctrines remain available for comparison.")),
  pair('sniper-trooper', 'synth-sniper', 'synth-trooper', 'La marge du viseur', 'The Sight Margin', 'original-doctrine-comparison', 'same-source-comparison', phrases(
    "Cellule de doctrine synthétique. Le Sniper reçoit la pression du Trooper ; le comparateur ouvre le relevé des marges de tir.",
    "Synthetic doctrine cell. The Sniper receives Trooper pressure; the comparator opens the firing-margin reading.",
    "Avantage Sniper confirmé face au Trooper. La cellule conserve son relevé de contrôle de ligne.",
    "Sniper advantage confirmed against the Trooper. The cell retains its line-control reading.",
    "Le Trooper prend l’avantage sur le Sniper. La supervision conserve le relevé de pression à l’approche.",
    "The Trooper takes the advantage over the Sniper. Supervision retains the approach-pressure reading.",
    "Le viseur et la pression de ligne terminent à égalité. Le dossier de doctrine conserve les deux mesures.",
    "Sight and line pressure finish level. The doctrine file retains both readings.")),
  pair('bigchap-joe', 'mire-v209-bigchap', 'import-joe-classic', 'Deux archives fermées', 'Two Closed Archives', 'original-cross-archive-comparison', 'cross-source-comparison', phrases(
    "Archives Nostromo et Sevastopol. Big Chap fait face au Working Joe Classic dans une comparaison croisée MIRE.",
    "Nostromo and Sevastopol archives. Big Chap faces the Classic Working Joe in a MIRE cross-archive comparison.",
    "Avantage Big Chap confirmé. Le résultat croisé est classé à côté des deux archives d’origine.",
    "Big Chap advantage confirmed. The cross-archive result is filed beside the two source archives.",
    "Le Joe Classic prend l’avantage sur ce relevé Nostromo. La cellule conserve sa réponse synthétique.",
    "The Classic Joe takes the advantage over this Nostromo reading. The cell retains its synthetic response.",
    "Les deux archives restent sans avantage mesuré. La confrontation croisée se ferme sur deux relevés distincts.",
    "The two archives finish without a measured advantage. The cross-archive encounter closes with two separate readings.")),
  pair('joe-bigchap', 'import-joe-classic', 'mire-v209-bigchap', 'Le protocole face au silence', 'Protocol Facing Silence', 'original-cross-archive-comparison', 'cross-source-comparison', phrases(
    "Le Working Joe Classic reçoit un contact de l’archive Nostromo. MIRE ouvre le relevé de sa réponse au modèle Big Chap.",
    "The Classic Working Joe receives a contact from the Nostromo archive. MIRE opens its response reading against the Big Chap model.",
    "Avantage Joe Classic confirmé. La supervision conserve le contrôle du contact Nostromo dans ce banc de comparaison.",
    "Classic Joe advantage confirmed. Supervision retains control of the Nostromo contact in this comparison bench.",
    "Big Chap prend l’avantage sur le protocole du Joe. La supervision conserve le point de rupture de cette comparaison.",
    "Big Chap takes the advantage over the Joe protocol. Supervision retains this comparison’s breaking point.",
    "Protocole synthétique et contact Nostromo restent à égalité. La cellule clôt la lecture croisée.",
    "Synthetic protocol and Nostromo contact remain level. The cell closes the cross-archive reading.")),
  pair('deacon-neomorph', 'mire-v209-deacon', 'mire-v209-neomorph', 'La mesure sans ascendance', 'A Reading Without Ancestry', 'original-morphology-comparison', 'cross-source-comparison', phrases(
    "Archives LV-223 et Planète 4. Le Deacon entre au comparateur avec le Neomorph adulte ; deux formes, deux dossiers d’origine.",
    "LV-223 and Planet 4 archives. The Deacon enters the comparator with the adult Neomorph; two forms, two source files.",
    "Avantage Deacon confirmé. La cellule conserve sa mesure de contact face au modèle de la Planète 4.",
    "Deacon advantage confirmed. The cell retains its contact reading against the Planet 4 model.",
    "Le Neomorph prend l’avantage sur le relevé Deacon. Le dossier LV-223 conserve cette limite de comparaison.",
    "The Neomorph takes the advantage over the Deacon reading. The LV-223 file retains this comparison limit.",
    "Les deux formes terminent en équilibre. La cellule conserve leurs origines dans des dossiers séparés.",
    "Both forms finish balanced. The cell retains their origins in separate files.")),
  pair('neomorph-deacon', 'mire-v209-neomorph', 'mire-v209-deacon', 'La trace pâle', 'The Pale Trace', 'original-morphology-comparison', 'cross-source-comparison', phrases(
    "La trace pâle de la Planète 4 fait face au Deacon. MIRE compare les deux trajectoires dans une cellule commune.",
    "The pale trace from Planet 4 faces the Deacon. MIRE compares both paths in a shared cell.",
    "Avantage Neomorph confirmé. La cellule classe sa trace face au contact de l’archive LV-223.",
    "Neomorph advantage confirmed. The cell files its trace against the LV-223 archive contact.",
    "Le Deacon prend l’avantage sur la trace pâle. La cellule conserve le relevé du Neomorph adulte pour une autre lecture.",
    "The Deacon takes the advantage over the pale trace. The cell retains the adult Neomorph reading for another pass.",
    "La trace pâle et le contact Deacon restent sans départage. Les deux provenances sont conservées.",
    "The pale trace and Deacon contact remain undecided. Both provenances are retained.")),
  pair('primal-avpr', 'predalien', 'mire-v210-predalien-avpr', 'Deux hybrides, deux relevés', 'Two Hybrids, Two Records', 'original-edition-comparison', 'cross-source-comparison', phrases(
    "Le Predalien de l’index Primal Hunt entre face à l’étude Gunnison de MIRE. Le comparateur ouvre deux dossiers hybrides distincts.",
    "The Primal Hunt index’s Predalien faces MIRE’s Gunnison study. The comparator opens two distinct hybrid files.",
    "Avantage à l’index Primal Hunt. La cellule classe sa mesure face à l’étude Gunnison.",
    "Advantage to the Primal Hunt index. The cell files its reading against the Gunnison study.",
    "L’étude Gunnison prend l’avantage sur l’index Primal Hunt. Les deux relevés hybrides sont conservés séparément.",
    "The Gunnison study takes the advantage over the Primal Hunt index. Both hybrid readings are retained separately.",
    "Les deux relevés hybrides restent sans départage. La cellule conserve leurs éditions et leurs provenances.",
    "Both hybrid readings remain undecided. The cell retains their editions and provenances.")),
  pair('avpr-primal', 'mire-v210-predalien-avpr', 'predalien', 'Le poids de l’édition', 'The Weight of the Edition', 'original-edition-comparison', 'cross-source-comparison', phrases(
    "L’étude Gunnison occupe la cellule face au Predalien Primal Hunt. La supervision ouvre une comparaison croisée des deux éditions.",
    "The Gunnison study occupies the cell against the Primal Hunt Predalien. Supervision opens a cross-archive comparison of both editions.",
    "Avantage à l’étude Gunnison. Le résultat est classé dans le dossier de cette comparaison croisée.",
    "Advantage to the Gunnison study. The result is filed in this cross-archive comparison’s record.",
    "L’index Primal Hunt prend l’avantage sur l’étude Gunnison. MIRE conserve le relevé de poids et d’engagement.",
    "The Primal Hunt index takes the advantage over the Gunnison study. MIRE retains the weight and engagement reading.",
    "Le banc termine sans départage des hybrides. Deux éditions et deux provenances restent au registre.",
    "The hybrid bench finishes undecided. Two editions and two provenances remain in the register.")),
  pair('spitter-xenoborg', 'spitter', 'xenoborg', 'Émission et augmentation', 'Emission and Augmentation', 'original-capability-comparison', 'cross-source-comparison', phrases(
    "Le Spitter passe face au Xenoborg. La cellule met l’émission corrosive de Colonial Marines en regard de l’augmentation du registre 1999.",
    "The Spitter faces the Xenoborg. The cell compares the Colonial Marines corrosive emission with augmentation from the 1999 register.",
    "Avantage Spitter confirmé. La bande corrosive clôt ce passage face au gabarit augmenté.",
    "Spitter advantage confirmed. The corrosive band closes this pass against the augmented frame.",
    "Le Xenoborg prend l’avantage sur la bande du Spitter. La cellule conserve la mesure de pression face à l’émission acide.",
    "The Xenoborg takes the advantage over the Spitter band. The cell retains the pressure reading against acid emission.",
    "Émission et augmentation restent sans avantage final. Les deux dossiers biologiques sont conservés.",
    "Emission and augmentation finish without a final advantage. Both biological files are retained.")),
  pair('xenoborg-spitter', 'xenoborg', 'spitter', 'Le signal composite', 'The Composite Signal', 'original-capability-comparison', 'cross-source-comparison', phrases(
    "Le signal composite Xenoborg fait face au Spitter. MIRE ouvre le relevé des deux systèmes d’émission, avec leurs composants propres.",
    "The Xenoborg composite signal faces the Spitter. MIRE opens both emission-system readings, with their own components.",
    "Avantage Xenoborg confirmé. Le signal composite clôt le relevé face à l’émission corrosive.",
    "Xenoborg advantage confirmed. The composite signal closes the reading against corrosive emission.",
    "Le Spitter prend l’avantage sur le signal composite. La cellule conserve la limite relevée sur ce passage du Xenoborg.",
    "The Spitter takes the advantage over the composite signal. The cell retains the limit recorded during this Xenoborg pass.",
    "Le signal composite et l’émission acide restent en équilibre. La cellule conserve les deux signatures.",
    "Composite signal and acid emission remain balanced. The cell retains both signatures.")),
  pair('praetorian-avp-afe', 'mire-v210-praetorian-avp', 'mire-v210-praetorian-afe', 'Les crêtes séparées', 'Separate Crests', 'original-register-edition-comparison', 'original-model-edition-comparison', phrases(
    "Index de crête AvP face à l’index Fireteam Elite. MIRE ouvre deux gabarits de comparaison issus de dossiers distincts.",
    "AvP crest index faces the Fireteam Elite index. MIRE opens two comparison frames from separate files.",
    "Avantage à l’index AvP. La cellule conserve sa mesure face au second gabarit de crête.",
    "Advantage to the AvP index. The cell retains its reading against the second crest frame.",
    "L’index Fireteam Elite prend l’avantage. Le dossier AvP conserve cette limite dans sa propre série de mesures.",
    "The Fireteam Elite index takes the advantage. The AvP file retains this limit in its own reading series.",
    "Les index AvP et Fireteam Elite terminent sans départage. Les deux interprétations MIRE restent au registre.",
    "AvP and Fireteam Elite indices finish undecided. Both MIRE interpretations remain in the register.")),
  pair('praetorian-afe-avp', 'mire-v210-praetorian-afe', 'mire-v210-praetorian-avp', 'Le second index', 'The Second Index', 'original-register-edition-comparison', 'original-model-edition-comparison', phrases(
    "L’index Fireteam Elite entre au banc face à l’index AvP. La cellule mesure le second gabarit de crête dans le rôle d’entrée.",
    "The Fireteam Elite index enters the bench against the AvP index. The cell measures the second crest frame in the entry role.",
    "Avantage au second index. Le relevé Fireteam Elite est classé avec les autres mesures de ce gabarit MIRE.",
    "Advantage to the second index. The Fireteam Elite reading is filed with the other readings of this MIRE frame.",
    "L’index AvP prend l’avantage sur le second gabarit. La cellule conserve les deux profils de crête et leurs mesures.",
    "The AvP index takes the advantage over the second frame. The cell retains both crest profiles and their readings.",
    "Le second index et celui d’AvP restent en équilibre. La cellule clôt la comparaison des crêtes.",
    "The second index and AvP index remain balanced. The cell closes the crest comparison.")),
  pair('arachnoid-grey-purple', 'arachnoid', 'arachnoid', 'Deux couleurs, une identité', 'Two Colours, One Identity', 'original-palette-mirror', 'same-model-variant-comparison', phrases(
    "Arachnoid Grey face à Purple. Le comparateur ouvre un miroir chromatique sur une seule identité de registre.",
    "Grey Arachnoid faces Purple. The comparator opens a colour mirror on one register identity.",
    "Grey remporte ce miroir face à Purple. La cellule conserve l’ordre des couleurs et le résultat du combat.",
    "Grey wins this mirror against Purple. The cell retains the colour order and the bout result.",
    "Purple prend l’avantage sur le miroir Grey. Le relevé conserve les deux couleurs de la même identité.",
    "Purple takes the advantage over the Grey mirror. The reading retains both colours of the same identity.",
    "Grey et Purple terminent à égalité. Une identité Arachnoid, deux couleurs conservées.",
    "Grey and Purple finish level. One Arachnoid identity, two colours retained."), { player: 'grey', opponent: 'purple' }),
  pair('arachnoid-purple-grey', 'arachnoid', 'arachnoid', 'Le miroir inversé', 'The Reversed Mirror', 'original-palette-mirror', 'same-model-variant-comparison', phrases(
    "Arachnoid Purple face à Grey. La cellule inverse le rôle d’entrée et conserve les deux couleurs du même modèle.",
    "Purple Arachnoid faces Grey. The cell reverses the entry role and retains both colours of the same model.",
    "Purple remporte le miroir inversé. La supervision classe ce passage sous sa couleur d’entrée.",
    "Purple wins the reversed mirror. Supervision files this pass under its entry colour.",
    "Grey prend l’avantage sur le miroir Purple. La cellule conserve le résultat et les couleurs engagées.",
    "Grey takes the advantage over the Purple mirror. The cell retains the result and the chosen colours.",
    "Le miroir inversé reste sans avantage. Les couleurs retournent au registre de la même identité.",
    "The reversed mirror ends without an advantage. Both colours return to the same identity’s register."), { player: 'purple', opponent: 'grey' }),
]);

function identity(id, variant) {
  const definition = roster.get(id);
  if (!definition || !contexts[id]) return null;
  if (definition.variants.length) {
    if (!definition.variants.includes(variant)) return null;
  } else if (variant !== null && variant !== undefined && variant !== '') return null;
  return { id, variant: definition.variants.length ? variant : null,
    profileId: definition.profileId, label: definition.label, sourceWork: contexts[id].work };
}
const denied = value => !value || typeof value !== 'object' || Array.isArray(value)
  || value.hordeV180 || value.operationV188 || value.coopV234 || value.tagV232 || value.practiceV207
  || value.practiceV208 || value.replayV232 || value.replayTakeoverV237 || value.takeoverV237 || value.advancedTrainingV234
  || value.exhibitionV232 && value.exhibitionV232.mode !== 'duel'
  || ['horde', 'operations', 'practice'].includes(value.activityV119?.branch);

/** Ordered exact-edition lookup. The palette pair has priority over an
 * unrestricted identity pair. Unknown pairs intentionally have no fallback. */
export function getXenoTrialsRelationV237(playerId, opponentId, playerVariant = null, opponentVariant = null) {
  const player = identity(playerId, playerVariant), opponent = identity(opponentId, opponentVariant);
  if (!player || !opponent) return null;
  return XENO_TRIALS_RELATIONS_V237.find(row => row.playerId === playerId && row.opponentId === opponentId
    && row.playerVariant === player.variant && row.opponentVariant === opponent.variant)
    || XENO_TRIALS_RELATIONS_V237.find(row => row.playerId === playerId && row.opponentId === opponentId
      && row.playerVariant === null && row.opponentVariant === null) || null;
}

/** Returns detached presentation only. A verdict line requires an actual
 * matching terminal match/result, never a selected configuration or replay.
 * No callback, storage, reward, pose, input, clock or gameplay field is written. */
export function getXenoTrialsRelationViewV237(value, { phase = 'intro', language = 'fr' } = {}) {
  if (denied(value) || !['intro', 'victory', 'defeat', 'draw'].includes(phase)) return null;
  const match = Object.hasOwn(value, 'config') ? value : null;
  const config = match ? match.config : value;
  if (denied(config) || config.activityV119?.branch === 'practice') return null;
  const player = identity(config.playerId, config.playerVariant), opponent = identity(config.opponentId, config.opponentVariant);
  if (!player || !opponent) return null;
  if (match) {
    if (!Array.isArray(match.fighters) || match.fighters.length !== 2) return null;
    for (const [side, selected] of [['player', player], ['opponent', opponent]]) {
      const actual = match.fighters.find(fighter => fighter.side === side);
      if (!actual || actual.id !== selected.id || (actual.variant ?? null) !== selected.variant) return null;
    }
  }
  if (phase !== 'intro') {
    const result = match?.result;
    if (match?.phase !== 'match-over' || result?.completed !== true || result.version !== 96
      || result.matchId !== config.matchId || result.durationTicks !== match.tick
      || result.playerId !== player.id || result.opponentId !== opponent.id
      || (result.playerVariant ?? null) !== player.variant || (result.opponentVariant ?? null) !== opponent.variant
      || result.winner !== ({ victory: 'player', defeat: 'opponent', draw: 'draw' })[phase]) return null;
  } else if (match?.result || match && !['intro', 'active'].includes(match.phase)) return null;
  const relation = getXenoTrialsRelationV237(player.id, opponent.id, player.variant, opponent.variant);
  if (!relation) return null;
  const lang = language === 'en' ? 'en' : 'fr';
  return copy({ version: 237, id: relation.id, phase, language: lang,
    title: lang === 'en' ? relation.titleEn : relation.title,
    speaker: lang === 'en' ? relation.speakerEn : relation.speaker,
    text: relation.text[phase][lang], player, opponent,
    relationship: relation.relationship, continuity: relation.continuity,
    mutualKnowledge: relation.mutualKnowledge, sourceUrls: relation.sourceUrls,
    sourceScope: relation.sourceScope, canonStatus: relation.canonStatus,
    canonExact: false, characterDialogue: false,
    notice: lang === 'en' ? 'Original MIRE comparison.' : 'Comparaison originale MIRE.' });
}
