import { XENO_REFERENCE_ASSETS_V251 } from './xeno-reference-assets-v251.js';

const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
const specimen = (series, name, stature, body, combat, trial, features, options = {}) => ({
  series, name, targetOpaqueHeight: stature, bodyWidth: body[0], bodyHeight: body[1],
  health: combat[0], damage: combat[1], speed: combat[2], armor: combat[3], cost: combat[4],
  trial: { role: trial[0], hp: trial[1], speed: trial[2], power: trial[3], reach: trial[4], special: trial[5] },
  biology: 'xenomorph', mechanical: false, stage: 'adult', caste: 'stalker', anatomy: 'biped',
  locomotion: 'ground', referenceFeatures: features, ...options
});
const robot = (name, stature, combat, trial, features, options = {}) => specimen(195, name, stature,
  [stature * .42, stature * .9], combat, trial, features, {
    biology: 'synthetic', mechanical: true, stage: 'manufactured-unit', caste: 'synthetic',
    anatomy: 'mechanical-biped', ...options
  });
const flyer = (name, stature, combat, trial, features, options = {}) => specimen(195, name, stature,
  [stature * .42, stature * .8], combat, trial, features,
  { locomotion: 'flying', anatomy: 'winged', ...options });
const creditJason = 'Jason Scarecrow Art — crédit visible sur la référence';
const lowerBody = 'Bas du corps hors champ sur le portrait, reconstruit pour la pose entière';

// Stable content identities from the two reference batches; all balance and
// physical dimensions below belong to the simulation, not canonical measures.
export const ENEMY_REFERENCE_TUNING_V251 = freeze({
  'xeno-serpentine': specimen(194, 'Xéno serpentine', 180, [74, 156], [235, 19, .75, 14, 4], ['balanced', 235, 195, 1, 1.12, 'tail'],
    ['Dôme noir lisse allongé', 'Torse costal et conduits dorsaux', 'Corps serpentiforme annelé sans jambes', 'Longue queue repliée en boucles'], { anatomy: 'serpentine' }),
  'xeno-albino-serpentine': specimen(194, 'Xéno albino serpentine', 198, [84, 174], [260, 20, .7, 16, 4], ['balanced', 250, 185, 1.02, 1.15, 'tail'],
    ['Carapace ivoire nacrée aux joints rosés', 'Crête recourbée nervurée', 'Buste costal et doigts griffus', 'Corps serpentin cuirassé en larges boucles'], { anatomy: 'serpentine' }),
  'xeno-elephant': specimen(194, 'Xéno éléphant', 205, [146, 168], [340, 25, .45, 26, 6], ['tank', 310, 135, .94, 1.08, 'ram'],
    ['Quadrupède massif à quatre pieds larges', 'Dôme crânien noir bombé', 'Longue trompe annelée à extrémité buccale', 'Deux défenses ivoire et queue segmentée'], { anatomy: 'quadruped', caste: 'guardian' }),
  'queen-xeno-serpentine': specimen(194, 'Queen xéno serpentine', 258, [104, 218], [480, 30, .4, 28, 8], ['tank', 365, 125, .88, 1.16, 'tail'],
    ['Large crête plate en éventail gris argenté', 'Dôme noir sous la couronne', 'Bras griffus et conduits dorsaux', 'Long corps serpentin bouclé et pointe caudale en lame'], { anatomy: 'serpentine', stage: 'Queen', caste: 'royal' }),
  'mother-xeno': specimen(194, 'Mother xéno', 218, [62, 198], [310, 23, .65, 18, 5], ['balanced', 280, 185, .93, 1.08, 'slash'],
    ['Couronne symétrique à cornes recourbées', 'Visage étroit osseux', 'Silhouette féminine biomécanique à deux jambes', 'Longue queue annelée en crochet'], { caste: 'guardian' }),
  'hatsune-born-xeno': specimen(194, 'Hatsuné Born xéno', 184, [58, 166], [210, 18, .9, 10, 3], ['balanced', 215, 225, .98, 1, 'slash'],
    ['Carapace noire aux reflets turquoise', 'Deux très longs appendices crâniens latéraux', 'Yeux rouges et mâchoire claire', 'Griffes turquoise et queue dentelée'], { sourceCredit: 'Rafael Flores — signature visible sur la référence' }),
  'xeno-praetorian-serpentine': specimen(194, 'Xéno prétorien serpentine', 228, [94, 192], [330, 25, .55, 24, 6], ['tank', 305, 150, 1, 1.14, 'tail'],
    ['Haute crête noire nervurée balayée en arrière', 'Carapace noire brillante et cage thoracique apparente', 'Bras fins griffus et tubes dorsaux', 'Puissant corps serpentin enroulé et dard en lame'], { anatomy: 'serpentine', stage: 'Praetorian', caste: 'guardian' }),
  'dinho-variant': specimen(194, 'Dinho — variante xéno', 195, [128, 151], [320, 24, .5, 20, 5], ['tank', 295, 145, 1.08, 1.2, 'ram'],
    ['Quadrupède au long cou arqué vers l’avant', 'Crâne xénomorphe étiré', 'Cage thoracique osseuse et longues épines dorsales', 'Quatre membres griffus et queue dentelée'], { anatomy: 'quadruped', caste: 'guardian' }),
  'xeno-hri': specimen(194, 'Xéno HRI', 190, [64, 176], [245, 20, .75, 14, 4], ['balanced', 240, 205, 1.02, 1.08, 'tail'],
    ['Carapace gris ivoire', 'Crâne humain jaunâtre sous le dôme translucide', 'Crête élargie et appendices dorsaux ramifiés', 'Silhouette bipède élancée et queue à lame']),
  'robot-xeno-obsidian': robot('Robot xéno — Obsidienne', 168, [260, 20, .7, 24, 4], ['balanced', 250, 185, 1.02, 1.05, 'slash'],
    ['Armure noire mate perforée', 'Voyant vert sur le côté gauche de la tête', 'Posture ramassée et griffes mécaniques']),
  'robot-xeno-ivory': robot('Robot xéno — Ivoire', 164, [270, 21, .65, 26, 4], ['balanced', 255, 185, .97, 1.05, 'slash'],
    ['Armure blanche ivoire usée', 'Corps mécanique quadrupède', 'Trois longues dérives dorsales aérodynamiques'],
    { sourceCredit: creditJason, anatomy: 'mechanical-quadruped', bodyWidth: 140, bodyHeight: 128 }),
  'robot-xeno-crown': robot('Robot xéno — Couronne', 245, [315, 24, .5, 30, 5], ['tank', 290, 150, .99, 1.10, 'tail'],
    ['Armure noire et violette', 'Crête à deux grandes lames en V fourchu', 'Longue queue dessinant une arche'],
    { sourceCredit: 'Jason Scarecrow Art — attribution de série fondée sur le logo, sans signature écrite visible' }),
  'robot-xeno-tactical': robot('Robot xéno — Tactique', 182, [285, 21, .65, 28, 5], ['balanced', 265, 180, .94, 1.06, 'slash'],
    ['Armure gris métal et petits voyants rouges', 'Genoux largement cuirassés', 'Quatre antennes dorsales'], { sourceCredit: creditJason }),
  'robot-xeno-revenant': robot('Robot xéno — Revenant', 182, [280, 22, .65, 25, 4], ['balanced', 260, 190, .96, 1.06, 'slash'],
    ['Armure noire de pièces disparates', 'Cape beige déchirée', 'Orbites rouges et quatre tubes dorsaux'], { reconstruction: lowerBody }),
  'robot-xeno-amethyst': robot('Robot xéno — Améthyste', 182, [255, 19, .8, 22, 4], ['balanced', 245, 205, 1, 1.04, 'tail'],
    ['Dôme violet translucide', 'Voyants lumineux violets', 'Carapace mécanique articulée'], { reconstruction: lowerBody }),
  'robot-xeno-crimson': robot('Robot xéno — Cramoisi', 182, [290, 23, .65, 26, 5], ['balanced', 270, 190, .94, 1.06, 'slash'],
    ['Exosquelette féminin fin noir et rouge', 'Casque et épaulières rouges', 'Trois conduits dorsaux'], { reconstruction: lowerBody }),
  'robot-xeno-sakura': robot('Robot xéno — Sakura', 182, [250, 19, .8, 22, 4], ['balanced', 240, 210, 1, 1.04, 'tail'],
    ['Armure rose et blanche et articulations noires', 'Très long dôme crânien et mâchoire serpentiforme', 'Lueurs roses'], { sourceCredit: creditJason, reconstruction: lowerBody }),
  'xeno-flying-azure': flyer('Xéno volant — Azure', 180, [225, 18, .95, 12, 4], ['agile', 220, 240, .87, 1.02, 'slash'],
    ['Dôme et armure bleu turquoise', 'Membranes alaires rouges', 'Corps xénomorphe suspendu sans appui au sol']),
  'xeno-flying-crown': flyer('Xéno volant — Couronne', 208, [290, 23, .75, 20, 5], ['balanced', 270, 200, .85, 1.06, 'tail'],
    ['Couronne crânienne étendue', 'Ailes membraneuses rouges', 'Silhouette xénomorphe en vol'], { caste: 'guardian' }),
  'red-devil-xeno': specimen(195, 'Red Devil — xéno', 205, [86, 184], [315, 25, .65, 24, 5], ['tank', 295, 165, 1.01, 1.12, 'slash'],
    ['Carapace rouge et posture ramassée', 'Deux cornes et quatre mandibules jugales ivoire', 'Crâne accessoire comme élément visuel'], { caste: 'guardian' }),
  'king-red-xeno': specimen(195, 'King Red — xéno', 238, [100, 214], [400, 29, .45, 28, 7], ['tank', 340, 135, .99, 1.16, 'tail'],
    ['Immense couronne rouge et or à quatre lobes en papillon', 'Large collerette crânienne', 'Silhouette royale rouge'],
    { stage: 'King', caste: 'guardian', reconstruction: 'Corps hors champ ; membres et queue reconstruits pour la pose entière' }),
  'queen-four-wings-flying': flyer('Queen volante — quatre ailes', 246, [445, 29, .5, 28, 8], ['tank', 355, 140, .82, 1.12, 'tail'],
    ['Haute crête noire verticale en bouclier', 'Quatre ailes rouges veinées de noir', 'Corps bronze et noir, grands bras et petits bras secondaires'], {
      stage: 'Queen', caste: 'royal', sourceCredit: 'Vinz-el-Tabanas — attribution du pin',
      reconstruction: 'Extrémités des ailes et partie de la queue hors champ reconstruites',
      sourceReferenceSha256: '8e0a3020bea960637a29a6b966dee9a128082c5f14f02f8ff5c469ef36421a9a',
      referenceUrls: ['https://fr.pinterest.com/pin/571746115185485800/', 'https://i.pinimg.com/originals/c2/97/87/c29787e6c05b637b434e947032e9bbb4.jpg']
    })
});

export function createEnemyReferenceVariantV251(asset) {
  const tuning = ENEMY_REFERENCE_TUNING_V251[asset?.slug], bounds = asset?.alphaBounds, pivot = asset?.pivot;
  const flying = tuning?.locomotion === 'flying';
  if (!tuning || asset.series !== tuning.series
    || asset.path !== `/assets/openai/sprites/reference-variants-v251/${asset.slug}.png`
    || !/^[a-f0-9]{64}$/.test(asset.sha256 || '')
    || ![asset.sourceWidth, asset.sourceHeight].every(n => Number.isInteger(n) && n > 0)
    || !Array.isArray(bounds) || bounds.length !== 4 || !bounds.every(Number.isInteger)
    || !(bounds[0] >= 0 && bounds[1] >= 0 && bounds[2] > bounds[0] && bounds[3] > bounds[1]
      && bounds[2] <= asset.sourceWidth && bounds[3] <= asset.sourceHeight)
    || !pivot || ![pivot.x, pivot.y].every(n => Number.isFinite(n) && n >= 0 && n <= 1)
    || (!flying && Math.abs(pivot.y * asset.sourceHeight - bounds[3]) > .001)
    || (flying && !(pivot.y * asset.sourceHeight > bounds[1] && pivot.y * asset.sourceHeight < bounds[3]))
    || ![-1, 1].includes(asset.sourceFacing)) throw new Error(`Invalid V251 reference asset: ${asset?.slug || 'unknown'}`);
  const scale = tuning.targetOpaqueHeight / (bounds[3] - bounds[1]);
  const halfWidth = Math.min(pivot.x * asset.sourceWidth - bounds[0], bounds[2] - pivot.x * asset.sourceWidth) * scale;
  const halfHeight = Math.min(pivot.y * asset.sourceHeight - bounds[1], bounds[3] - pivot.y * asset.sourceHeight) * scale;
  const bodyWidth = Math.min(tuning.bodyWidth, (bounds[2] - bounds[0]) * scale * (flying ? .24 : .78), halfWidth * 2);
  const bodyHeight = Math.min(tuning.bodyHeight, flying ? halfHeight * 2 : tuning.targetOpaqueHeight);
  if (!(bodyWidth > 0 && bodyHeight > 0)) throw new Error(`Invalid V251 contact envelope: ${asset.slug}`);
  const id = `pose-v${tuning.series}-${asset.slug}`;
  return freeze({ slug: asset.slug, path: asset.path, sha256: asset.sha256,
    sourceWidth: asset.sourceWidth, sourceHeight: asset.sourceHeight,
    alphaBounds: [...bounds], pivot: { ...pivot }, sourceFacing: asset.sourceFacing,
    id, profileId: id, basename: asset.slug, filename: `${asset.slug}.png`,
    imageKey: `reference-variant-v251:${asset.slug}`, name: tuning.name, sourceSeries: tuning.series,
    family: 'enemy', group: tuning.mechanical ? 'Automatons' : 'Xenomorphes', biology: tuning.biology,
    mechanical: tuning.mechanical, faction: tuning.mechanical ? 'Unassigned' : 'Hive',
    lineage: tuning.mechanical ? `Combat automaton — ${tuning.name}` : tuning.name,
    stage: tuning.stage, kind: 'organism', caste: tuning.caste, anatomy: tuning.anatomy,
    work: 'Variantes xéno — références utilisateur', sourceWork: 'Variantes xéno — références utilisateur',
    sourceReferenceId: `visible-reference-v${tuning.series}-${asset.slug}`, sourceSha256: null, originalPath: null,
    sourceFile: null, sourceCredit: tuning.sourceCredit || null, sourceReferenceSha256: tuning.sourceReferenceSha256 || null,
    reconstruction: tuning.reconstruction || null, alteredOf: null, legacyCounterpartId: null,
    relationship: 'distinct-visible-reference-reconstruction', referenceFeatures: [...tuning.referenceFeatures],
    health: tuning.health, damage: tuning.damage, speed: tuning.speed, armor: tuning.armor, cost: tuning.cost,
    renderWidth: asset.sourceWidth * scale, renderHeight: asset.sourceHeight * scale,
    targetOpaqueHeight: tuning.targetOpaqueHeight, bodyWidth, bodyHeight,
    combatRole: 'melee', rangedBehavior: 'melee', combatWeapon: null, acid: 0,
    locomotion: tuning.locomotion, groundContact: !flying, arenaEligible: true, bioforgeEligible: true,
    automaticEncounter: false, encounterGroup: null, encounterWorldIds: [], states: [], referenceUrls: [...(tuning.referenceUrls || [])],
    reviewStatus: 'reconstructed-static-adaptation', visualRevision: 251, visualMode: 'static-pose', animationStatus: 'four-pose-adaptation', frames: 1,
    animationRevision: 252, animationFrames: 4,
    identityStatus: 'visible-user-reference-reconstruction', identityVerified: false, canonExact: false,
    referenceStatus: 'visible-user-reference-reconstruction', physicalSize: null, provenance: 'reference-guided-generated-cutout',
    sourceProvenance: 'visible-user-reference-reconstruction', geometryStatus: 'generated-alpha-measured-project-tuning',
    assetVerificationStatus: 'generated-file-sha256-dimensions-alpha-measured',
    specializedBehaviorStatus: flying ? 'authored-contained-flight-contact-adaptation' : 'authored-ground-melee-adaptation',
    sizeBasis: 'project-display-and-collision-tuning-not-physical-measurement',
    referenceNote: `Reconstruction générée d’après les références visibles. ${tuning.reconstruction || ''}${tuning.sourceCredit ? ` Crédit : ${tuning.sourceCredit}.` : ''} Source fixe conservée ; quatre poses adaptées pour le déplacement en jeu, avec repli sur la source si l’atlas est indisponible. Collisions et statistiques de simulation. ${flying ? 'Déplacement aérien dans un volume borné ; quatre poses alaires.' : 'Déplacement terrestre de contact.'} Animation complète et fidélité 1:1 non certifiées. Empreinte du dérivé généré ; aucun octet d’original joint revendiqué. Rencontres automatiques de campagne désactivées.`
  });
}
const assets = new Map(XENO_REFERENCE_ASSETS_V251.map(asset => [asset.slug, asset]));
if (assets.size !== 22 || XENO_REFERENCE_ASSETS_V251.length !== 22
  || Object.keys(ENEMY_REFERENCE_TUNING_V251).some(slug => !assets.has(slug))) throw new Error('V251 requires exactly 22 reference sprites');
export const ENEMY_REFERENCE_VARIANTS_V251 = freeze(Object.keys(ENEMY_REFERENCE_TUNING_V251).map(slug => createEnemyReferenceVariantV251(assets.get(slug))));
export const XENO_TRIALS_REFERENCE_VARIANTS_V251 = freeze(ENEMY_REFERENCE_VARIANTS_V251.map(pose => ({
  id: `reference-v${pose.sourceSeries}-${pose.basename}`, profileId: pose.id, label: pose.name,
  ...ENEMY_REFERENCE_TUNING_V251[pose.basename].trial, factionId: pose.mechanical ? 'rival-lab' : 'hive',
  family: pose.biology, mechanical: pose.mechanical, lineage: pose.lineage, locomotion: pose.locomotion,
  importRevision: 251, sourceSeries: pose.sourceSeries, sourceReferenceId: pose.sourceReferenceId, canonExact: false,
  ...(pose.locomotion === 'flying' ? { flightV251: true } : {})
})));
