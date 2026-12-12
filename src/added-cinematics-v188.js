// V188 — the cinematics of the added missions (bible §5.9-§5.10, §10) and the aft-quay arrival of QZ-17
// (owner decision V-7d, question V-7d-b, bible §56.25):
//   CIN-21  « Le quai nord »         `story-quai-nord`, at the mission start (first launch, not on a resume);
//   CIN-73  « Le moyeu »             `story-moyeu`, at the mission start (first launch, not on a resume);
//   CIN-59  « L'atterrissage »       `story-recuperation`, when the squad takes position on the ridge (step 2);
//   CIN-50  « Les dernières images » existing sequence (story-cinematics-v188.js), now with the helmet-camera
//                                    degradation and a second trigger: the grille of `story-route-depot`
//                                    (« transition directe vers CIN-50 »); its first play stays full;
//   CIN-50 at Act IV                 owner decision 2026-12-05 (CIN-50, option C of CIN-B): the short reprise
//                                    `cin-50-court` is removed; when CIN-50 was already seen at the depot grille,
//                                    Act IV replays the full CIN-50 once (marker `cin-50-acte4`, not a cinematic);
//   CIN-10-ARRIÈRE                   variant of CIN-10 when QZ-17 is entered by the aft quay (landing site
//                                    `sas-arriere`): the board « Quatre accès. Aucun ne répond à distance. »,
//                                    the maintenance duct marked MANUEL, then Rook.
// CIN-A (owner decision 2026-12-05): the eight side missions added to the campaign open on a short intro
// (12 s) at their first launch: one establishing shot of the place (named slot `added-cin-annex-*`), then the
// giver's radio line, the same words as the mission's intro (added-missions-v188.js). Pictures and staging are
// [PROPOSÉ] project adaptations; they play after the dropship landing like every mission cinematic.
// They join `CINEMATICS_V188` and play through the same Canvas player: skippable (Escape), next shot (Space,
// Enter, click), played once per save and recorded in `storyCampaignV188.cinematicsSeen` (additive), replayable
// from Système → Cinématiques once seen, no reward. Reduced motion: still camera, frozen rain and noise.
// The eight CIN-A scenes and four mission sequences have their own paintings. The original Canvas scenes remain available while
// loading and offline. The aft-quay board reuses the in-level board drawing of QZ-17. Lines are [PROPOSÉ].
// No story-player import here (the player imports this file).
import { drawMissionArtPass10, missionSourcesPass10 } from './mission-art-pass10.js';
import { QZ17_BOARD_ACCESSES_V188, drawQz17AccessStatusV188 } from './qz17-end-access-v188.js';

const t = (fr, en) => Object.freeze({ fr, en });
const shot = (seconds, kind, data = {}) => Object.freeze({ seconds, kind, ...data });
const line = (speaker, crewId, fr, en) => Object.freeze({ speaker, crewId, text: t(fr, en) });
/** A CIN-A intro: 7 s on the place, then the giver's radio line over the same place (12 s in all). */
const annex = (id, title, scene, caption, radioLine) => Object.freeze({ id, title, music: null, shots: Object.freeze([
  shot(7, 'added-shot', { scene, caption }),
  shot(5, 'dialogue', { scene, radio: true, line: radioLine })
]) });
const ROOK = 'crew-06-rook', ASHA = 'crew-12-asha-mbaye', VEGA = 'crew-01-mara-vega', KWAN = 'crew-03-idris-kwan';

export const ADDED_CINEMATICS_V188 = Object.freeze({
  // Variant of CIN-10 (30 s, same length): the aft quay of QZ-17, the access board, Rook names the duct.
  'cin-10-arriere': Object.freeze({ id: 'cin-10-arriere', title: t('Les quais déserts · quai arrière', 'The empty docks · aft quay'), music: null, shots: Object.freeze([
    shot(10, 'added-shot', { scene: 'qz17-aft-quay', caption: t('COCYTE · QZ-17 · QUAI ARRIÈRE', 'COCYTE · QZ-17 · AFT QUAY') }),
    shot(8, 'added-shot', { scene: 'qz17-access-board', caption: t('QUATRE ACCÈS · AUCUN NE RÉPOND À DISTANCE', 'FOUR ACCESSES · NONE ANSWERING REMOTELY') }),
    shot(12, 'dialogue', { scene: 'qz17-aft-quay', radio: true, line: line('ROOK · RADIO', ROOK,
      'Quatre accès. Aucun ne répond à distance. Le conduit de maintenance, si : en manuel, à sa bouche arrière. Le détecteur est calme. Trop calme.',
      'Four accesses. None answering remotely. The maintenance duct does: by hand, at its aft mouth. The tracker is quiet. Too quiet.') })
  ]) }),
  // CIN-21 (25 s, bible §5.10): the north-quay slab, the empty shuttle berth, the stretcher left at the edge.
  'cin-21': Object.freeze({ id: 'cin-21', title: t('Le quai nord', 'The north quay'), music: null, shots: Object.freeze([
    shot(10, 'added-shot', { scene: 'north-quay-landing', caption: t('COCYTE · QZ-18 · QUAI NORD', 'COCYTE · QZ-18 · NORTH QUAY') }),
    shot(7, 'added-shot', { scene: 'north-quay-stretcher', caption: t('POSTE 2 · NAVETTE PARTIE À 18:54', 'BERTH 2 · SHUTTLE GONE AT 18:54') }),
    shot(8, 'dialogue', { scene: 'north-quay-stretcher', radio: true, line: line('ASHA MBAYE · RADIO', ASHA,
      'La navette est partie à 18:54. La civière est restée. Cherchez les noms du message.',
      'The shuttle left at 18:54. The stretcher stayed. Look for the names in the message.') })
  ]) }),
  // CIN-59 (20 s, bible §5.10): seen from the ridge, a company transport lands; commandos disembark in order.
  'cin-59': Object.freeze({ id: 'cin-59', title: t('L’atterrissage', 'The landing'), music: null, shots: Object.freeze([
    shot(9, 'added-shot', { scene: 'recovery-transport', caption: t('COCYTE · DÉPÔT · ÉQUIPE DE RÉCUPÉRATION', 'COCYTE · DEPOT · RECOVERY TEAM') }),
    shot(6, 'added-shot', { scene: 'recovery-commandos', caption: t('DÉBARQUEMENT EN ORDRE', 'DISEMBARKING IN ORDER') }),
    shot(5, 'dialogue', { scene: 'recovery-ridge', radio: true, line: line('LT. MARA VEGA · RADIO', VEGA,
      'Pas de marquage, pas de pavillon. Comptez, et ne bougez pas.',
      'No markings, no flag. Count them, and don’t move.') })
  ]) }),
  // CIN-73 (20 s, bible §5.10): the spokes seen from the ring; the lights go out section by section towards the hub.
  'cin-73': Object.freeze({ id: 'cin-73', title: t('Le moyeu', 'The hub'), music: null, shots: Object.freeze([
    shot(13, 'added-shot', { scene: 'hub-spokes', caption: t('ASPHODÈLE · ANNEAU · RAYONS VERS LE MOYEU', 'ASPHODÈLE · RING · SPOKES TO THE HUB') }),
    shot(7, 'dialogue', { scene: 'hub-spokes-dark', radio: true, line: line('IDRIS KWAN · RADIO', KWAN,
      'Les sections s’éteignent vers le centre, une par une. Ce n’est pas une panne. On nous montre le chemin.',
      'The sections go dark towards the centre, one by one. It isn’t a fault. Something is showing us the way.') })
  ]) }),
  // —— CIN-A: intros of the eight added side missions (owner decision 2026-12-05; 12 s each, lines from the specs) ——
  'cin-a-ecole': annex('cin-a-ecole', t('La salle de classe', 'The classroom'), 'annex-classroom', t('PORT-MÉRIDIEN · ÉCOLE · AILE EST', 'PORT-MÉRIDIEN · SCHOOL · EAST WING'),
    line('ADÈLE SARRAZIN', null, 'Un local sans conduit ouvert. Les enfants ne dorment plus.', 'A room with no open duct. The children no longer sleep.')),
  'cin-a-pluie': annex('cin-a-pluie', t('Les citernes', 'The cisterns'), 'annex-cisterns', t('PORT-MÉRIDIEN · GOUTTIÈRES ET CITERNES', 'PORT-MÉRIDIEN · GUTTERS AND CISTERNS'),
    line('LUCIA FERRO', null, 'L’eau de pluie stockée a un goût de métal. Suivez les gouttières.', 'The stored rainwater tastes of metal. Follow the gutters.')),
  'cin-a-registre': annex('cin-a-registre', t('Le registre du port', 'The port register'), 'annex-harbour-office', t('PORT-MÉRIDIEN · CAPITAINERIE INONDÉE', 'PORT-MÉRIDIEN · FLOODED HARBOUR OFFICE'),
    line('TOMAS WREN', null, 'La capitainerie prend l’eau. Le registre est sur l’étagère du fond.', 'The harbour office is flooding. The register is on the back shelf.')),
  'cin-a-ferme': annex('cin-a-ferme', t('La dernière ferme', 'The last farm'), 'annex-greenhouses', t('PORT-MÉRIDIEN · SERRES DU NORD', 'PORT-MÉRIDIEN · NORTH GREENHOUSES'),
    line('LEILA SØRENSEN · RADIO', 'crew-15-leila-s-rensen', 'Ils ne partiront pas sans leurs semences.', 'They will not leave without their seeds.')),
  'cin-a-kessler': annex('cin-a-kessler', t('Le casier de Kessler', 'Kessler’s locker'), 'annex-echo8-hold', t('ASPHODÈLE · SOUTE DU DROPSHIP D’ECHO-8', 'ASPHODÈLE · ECHO-8 DROPSHIP HOLD'),
    line('ECHO-A', 'crew-14-echo-a', 'Le casier du sergent Kessler est dans la soute du dropship d’Echo-8.', 'Sergeant Kessler’s locker is in the hold of Echo-8’s dropship.')),
  'cin-a-ivarsson': annex('cin-a-ivarsson', t('L’administratrice', 'The administrator'), 'annex-sealed-office', t('ASPHODÈLE · BUREAU DE L’ADMINISTRATION · SCELLÉ', 'ASPHODÈLE · ADMINISTRATION OFFICE · SEALED'),
    line('ASHA MBAYE · RADIO', ASHA, 'Son journal s’arrête avec les autres. Son bureau, non.', 'Her log stops with the others. Her office does not.')),
  'cin-a-anneau': annex('cin-a-anneau', t('La nuit de l’anneau', 'The night of the ring'), 'annex-ring-market', t('ASPHODÈLE · MARCHÉ DE L’ANNEAU · COUPURE', 'ASPHODÈLE · RING MARKET · POWER CUT'),
    line('GRUE · RADIO', null, 'Coupure sur le marché. Tenez les étals jusqu’au retour du courant.', 'Power cut on the market. Hold the stalls until the power is back.')),
  'cin-a-sas': annex('cin-a-sas', t('Le sas 7', 'Airlock 7'), 'annex-airlock-7', t('ASPHODÈLE · SAS 7 · CYCLE NON DEMANDÉ', 'ASPHODÈLE · AIRLOCK 7 · UNREQUESTED CYCLE'),
    line('IDRIS KWAN · RADIO', KWAN, 'Le sas 7 s’est encore cyclé. Personne n’était devant.', 'Airlock 7 cycled again. Nobody was in front of it.'))
});
export const ADDED_CINEMATIC_IDS_V188 = Object.freeze(Object.keys(ADDED_CINEMATICS_V188));

/** Keep the same slot whether the illustration or its Canvas fallback is visible. */
export const ADDED_CINEMATIC_SLOTS_V188 = Object.freeze({
  'qz17-aft-quay': 'added-cin-qz17-aft-quay', 'qz17-access-board': 'added-cin-qz17-access-board',
  'north-quay-landing': 'added-cin-north-quay-landing', 'north-quay-stretcher': 'added-cin-north-quay-stretcher',
  'recovery-transport': 'added-cin-recovery-transport', 'recovery-commandos': 'added-cin-recovery-commandos', 'recovery-ridge': 'added-cin-recovery-ridge',
  'hub-spokes': 'added-cin-hub-spokes', 'hub-spokes-dark': 'added-cin-hub-spokes-dark', 'helmet-degrade': 'added-cin-helmet-degrade',
  'annex-classroom': 'added-cin-annex-classroom', 'annex-cisterns': 'added-cin-annex-cisterns', 'annex-harbour-office': 'added-cin-annex-harbour-office',
  'annex-greenhouses': 'added-cin-annex-greenhouses', 'annex-echo8-hold': 'added-cin-annex-echo8-hold', 'annex-sealed-office': 'added-cin-annex-sealed-office',
  'annex-ring-market': 'added-cin-annex-ring-market', 'annex-airlock-7': 'added-cin-annex-airlock-7'
});
/** CIN-A: the side mission each intro opens (first launch only, never on a mid-mission resume). */
export const ADDED_ANNEX_INTRO_CINEMATICS_V188 = Object.freeze({
  'colony-a-ecole': 'cin-a-ecole', 'colony-a-pluie': 'cin-a-pluie', 'colony-a-registre': 'cin-a-registre', 'colony-a-ferme': 'cin-a-ferme',
  'station-a-kessler': 'cin-a-kessler', 'station-a-ivarsson': 'cin-a-ivarsson', 'station-a-anneau': 'cin-a-anneau', 'station-a-sas': 'cin-a-sas'
});
/** Act IV replays the full CIN-50 once when the depot grille already showed it; this marker records the replay. */
export const ACT4_CIN50_REPLAY_MARKER_V188 = 'cin-50-acte4';

/** Where each cinematic plays (documentation for the dev launcher, the tests and the bible §10). */
export const ADDED_CINEMATIC_TRIGGERS_V188 = Object.freeze({
  'cin-10-arriere': Object.freeze({ campaignId: 'special-narrative-qz17', when: 'start', landingSite: 'sas-arriere' }),
  'cin-21': Object.freeze({ campaignId: 'story-quai-nord', when: 'start' }),
  'cin-73': Object.freeze({ campaignId: 'story-moyeu', when: 'start' }),
  'cin-59': Object.freeze({ campaignId: 'story-recuperation', when: 'step', step: 'ridge' }),
  'cin-50': Object.freeze({ campaignId: 'story-route-depot', when: 'step', step: 'grille' }),
  'cin-50-acte4': Object.freeze({ campaignId: 'special-black-cocoon', when: 'start', afterSeen: 'cin-50', plays: 'cin-50', replay: true }),
  ...Object.fromEntries(Object.entries(ADDED_ANNEX_INTRO_CINEMATICS_V188).map(([campaignId, id]) => [id, Object.freeze({ campaignId, when: 'start' })]))
});

/** Sources and status of each picture (never « 1:1 »). */
export const ADDED_CINEMATIC_FIDELITY_V188 = Object.freeze({
  'cin-10-arriere': 'Documenté : l’arrivée sous la pluie et le détecteur de mouvement « calme » (Aliens, 1986, Hadley’s Hope). Adapté du projet : quai arrière, tableau des quatre accès de QZ-17 (même liste que le niveau), conduit en forçage manuel (V-7d). Décor, navette et console PASS10. Réplique [PROPOSÉ].',
  'cin-21': 'Adapté du projet (bible §5.10, CIN-20) : dalle du quai nord, poste de navette vide, civière. Deux lieux et navette PASS10. Aucune référence de franchise directe. Répliques [PROPOSÉ].',
  'cin-50': 'Documenté : caméras de casque des marines et leur image dégradée (Aliens, 1986, scène du centre de commandement). Adapté : dégradation progressive (déchirures, blocs, chrominance), coupure. Silhouette au plafond : art existant.',
  'cin-59': 'Documenté : équipe de la compagnie venue récupérer l’« actif » (Alien 3, 1992, dernière partie). Adapté : transport sans marquage, commandos en deux colonnes, caisses de confinement. Site et transport PASS10, rampe ouverte et fermée. Équipe et chariots animés en Canvas. Réplique [PROPOSÉ].',
  'cin-73': 'Documenté : stations et vaisseaux tournants, IA de gestion (Alien: Isolation, Sevastopol, 2014, pour l’ambiance ; jamais reproduit). Adapté : six rayons sur la vue PASS10. Extinction vers le moyeu en cinq temps. Réplique [PROPOSÉ].',
  'cin-a-ecole': 'Adapté du projet (CIN-A, décision du 2026-12-05) : salle de classe de la colonie, pupitres, dessins d’enfants, grille de conduit condamnée. Illustration originale PASS9 avec repli Canvas. Réplique de l’introduction de la mission.',
  'cin-a-pluie': 'Adapté du projet (CIN-A, décision du 2026-12-05) : gouttières, citerne de pluie, eau qui goutte, lampes de l’escouade. Illustration originale PASS9 avec repli Canvas. Réplique de l’introduction de la mission.',
  'cin-a-registre': 'Adapté du projet (CIN-A, décision du 2026-12-05) : capitainerie inondée, étagères, registre au fond, niveau d’eau. Illustration originale PASS9 avec repli Canvas. Réplique de l’introduction de la mission.',
  'cin-a-ferme': 'Adapté du projet (CIN-A, décision du 2026-12-05) : serres en arceaux, bacs de semences, colons qui attendent. Illustration originale PASS9 avec repli Canvas. Réplique de l’introduction de la mission.',
  'cin-a-kessler': 'Adapté du projet (CIN-A, décision du 2026-12-05) : soute du dropship d’Echo-8, rangée de casiers, pochoir KESSLER. Illustration originale PASS9 avec repli Canvas. Réplique de l’introduction de la mission.',
  'cin-a-ivarsson': 'Adapté du projet (CIN-A, décision du 2026-12-05) : porte scellée, terminal de bureau (interface de station inspirée d’Alien: Isolation, 2014, pour l’ambiance ; jamais reproduite). Illustration originale PASS9 avec repli Canvas. Réplique de l’introduction de la mission.',
  'cin-a-anneau': 'Adapté du projet (CIN-A, décision du 2026-12-05) : étals du marché de l’anneau, éclairage qui tombe section par section, portrait radio de Grue issu de son modèle asph-grue et du buste CIN-A-1. Illustration originale PASS9 avec repli Canvas. Réplique de l’introduction de la mission.',
  'cin-a-sas': 'Adapté du projet (CIN-A, décision du 2026-12-05) : sas numéroté 7, voyant de cycle, personne devant. Illustration originale PASS9 avec repli Canvas. Réplique de l’introduction de la mission.'
});

/** Audio cues of the existing set (audio-cues-v188.js), at seconds from the start of a cinematic. */
export const ADDED_CINEMATIC_CUES_V188 = Object.freeze({
  'cin-10-arriere': Object.freeze([[0, 'ambience-rain'], [10.4, 'door-locked'], [16, 'tracker-pulse'], [24, 'tracker-pulse']]),
  'cin-21': Object.freeze([[0, 'ambience-rain'], [6.5, 'airlock-depressurize'], [10.4, 'ambience-rain-roof'], [21, 'tracker-far']]),
  'cin-50': Object.freeze([[0, 'ambience-ventilation'], [9, 'tracker-near'], [12.5, 'cry-drone'], [21.6, 'tracker-false-echo']]),
  'cin-59': Object.freeze([[0, 'ambience-rain'], [5, 'airlock-depressurize'], [9.5, 'step-concrete'], [11, 'step-concrete'], [12.5, 'step-concrete']]),
  'cin-73': Object.freeze([[0, 'ambience-ventilation'], [2.5, 'door-close'], [5, 'door-close'], [7.5, 'door-close'], [10, 'door-close'], [13.2, 'tracker-false-echo']]),
  'cin-a-ecole': Object.freeze([[0, 'ambience-rain-roof'], [5.5, 'tracker-far']]),
  'cin-a-pluie': Object.freeze([[0, 'ambience-rain'], [4.5, 'tracker-false-echo']]),
  'cin-a-registre': Object.freeze([[0, 'ambience-rain'], [5, 'door-locked']]),
  'cin-a-ferme': Object.freeze([[0, 'ambience-rain-roof'], [6, 'step-concrete']]),
  'cin-a-kessler': Object.freeze([[0, 'ambience-ventilation'], [4, 'door-close']]),
  'cin-a-ivarsson': Object.freeze([[0, 'ambience-ventilation'], [3.5, 'door-locked']]),
  'cin-a-anneau': Object.freeze([[0, 'ambience-ventilation'], [2, 'door-close'], [4.5, 'tracker-near']]),
  'cin-a-sas': Object.freeze([[0, 'ambience-ventilation'], [3, 'airlock-depressurize'], [6, 'tracker-false-echo']])
});
/** Pure: the cues whose time falls in (from, to]; a cue more than one second late is dropped (shot skipped). */
export function addedCinematicCuesDueV188(id, from, to) {
  return (ADDED_CINEMATIC_CUES_V188[id] || []).filter(([at]) => at > from && at <= to && to - at < 1).map(([, cue]) => cue);
}
/** The art of an existing cinematic that a variant reuses (none since the CIN-50 reprise was removed, 2026-12-05). */
export const addedCinematicArtIdV188 = id => id;

// —— Triggers (pure; the app plays the returned id through playStoryCinematicV188, which skips a seen one) ——
const seenList = seen => Array.isArray(seen) ? seen : [];
/** QZ-17's approach: the variant by the aft quay, CIN-10 otherwise. */
export const addedQz17ApproachCinematicV188 = landingSiteId => landingSiteId === 'sas-arriere' ? 'cin-10-arriere' : 'cin-10';
/** A mission start: CIN-21 / CIN-73 / the CIN-A intros on the first launch (never on a mid-mission resume). */
export function addedMissionStartCinematicV188(campaignId, { seen = [], resumed = false } = {}) {
  if (resumed) return null;
  const id = campaignId === 'story-quai-nord' ? 'cin-21' : campaignId === 'story-moyeu' ? 'cin-73' : ADDED_ANNEX_INTRO_CINEMATICS_V188[campaignId] || null;
  return id && !seenList(seen).includes(id) ? id : null;
}
/** A game event: the ridge of « L'atterrissage », the grille of « La route du dépôt » (Act IV: act4Cin50PlanV188). */
export function addedEventCinematicV188(event, { seen = [] } = {}) {
  const list = seenList(seen);
  let id = null;
  if (event?.type === 'added-mission-step-v188' && event.mission === 'story-recuperation' && event.step === 'ridge') id = 'cin-59';
  else if (event?.type === 'added-mission-step-v188' && event.mission === 'story-route-depot' && event.step === 'grille') id = 'cin-50';
  return id && !list.includes(id) ? id : null;
}
/**
 * Act IV start (owner decision 2026-12-05, CIN-B option C): CIN-50 plays in full. Not seen yet, it is the
 * ordinary once-only play; already seen at the depot grille, it is replayed once in full (`replay: true`) and
 * the marker is recorded. A save that saw the removed `cin-50-court` reprise already had its Act IV replay.
 */
export function act4Cin50PlanV188({ seen = [] } = {}) {
  const list = seenList(seen);
  if (!list.includes('cin-50')) return { id: 'cin-50', replay: false, marker: null };
  if (list.includes(ACT4_CIN50_REPLAY_MARKER_V188) || list.includes('cin-50-court')) return null;
  return { id: 'cin-50', replay: true, marker: ACT4_CIN50_REPLAY_MARKER_V188 };
}

// —— Drawing ——
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const ready = image => Boolean(image?.complete && image.naturalWidth > 0);
const DROPSHIP = '/assets/openai/mission/insertion/tantalus-dropship-approach-v62.png'; // existing painting (CIN-10)
function grad(ctx, top, bottom, a, b) {
  const g = ctx.createLinearGradient?.(0, top, 0, bottom);
  if (g) { g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; } else ctx.fillStyle = b;
}
function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient?.(x, y, 0, x, y, r); if (!g) return;
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function rain(ctx, time, still, W, H, color = 'rgba(160,190,200,.32)', count = 170) {
  ctx.strokeStyle = color; ctx.lineWidth = 1;
  for (let i = 0; i < count; i++) {
    const x = (i * 97) % W, y = ((i * 53) + (still ? 0 : time * (520 + (i % 7) * 40))) % (H + 40) - 40;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 26); ctx.stroke();
  }
}
function stripes(ctx, x, y, w, h) { // hazard frame of the duct mouth
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  for (let i = -h; i < w; i += 18) { ctx.fillStyle = (i / 18) % 2 ? '#d0a63f' : '#1a1a14'; ctx.beginPath(); ctx.moveTo(x + i, y + h); ctx.lineTo(x + i + 9, y + h); ctx.lineTo(x + i + 9 + h, y); ctx.lineTo(x + i + h, y); ctx.fill(); }
  ctx.restore();
}
/** A small marine/commando silhouette, feet on `floor`. */
function trooper(ctx, x, floor, h, color, { helmetLamp = false, rifle = true } = {}) {
  const head = h / 7.2; ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, floor - h + head / 2, head * .45, head * .5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - h * .13, floor - h + head, h * .26, h * .42); ctx.fillRect(x - h * .11, floor - h * .5, h * .09, h * .5); ctx.fillRect(x + h * .02, floor - h * .5, h * .09, h * .5);
  if (rifle) ctx.fillRect(x - h * .2, floor - h * .7, h * .42, h * .05);
  if (helmetLamp) { ctx.fillStyle = 'rgba(240,235,200,.9)'; ctx.fillRect(x + head * .2, floor - h + head * .35, 3, 3); }
}

function aftQuay(ctx, images, { local, progress, reducedMotion, W, H }) {
  grad(ctx, 0, H, '#101a20', '#05080a'); ctx.fillRect(0, 0, W, H);
  const ship = images?.[DROPSHIP]; // the UD-4L painting of CIN-10, small and far, hovering off the aft quay
  if (ready(ship)) { const w = 420, h = w * ship.naturalHeight / ship.naturalWidth; ctx.globalAlpha = .45; ctx.drawImage(ship, 760 - (reducedMotion ? 0 : progress * 30), 110, w, h); ctx.globalAlpha = 1; }
  else { ctx.fillStyle = '#1a2328'; ctx.beginPath(); ctx.moveTo(780, 190); ctx.lineTo(1080, 170); ctx.lineTo(1120, 205); ctx.lineTo(820, 230); ctx.closePath(); ctx.fill(); }
  glow(ctx, 960, 236, 90, 'rgba(240,200,120,.18)');
  // The QZ17 hull: the aft bulkhead, the quay deck, bollards, the duct mouth with its hazard frame and amber MANUEL plate.
  ctx.fillStyle = '#141c21'; ctx.fillRect(0, 250, 620, 380); ctx.fillStyle = '#1c262c'; for (let x = 20; x < 600; x += 120) ctx.fillRect(x, 262, 90, 220);
  ctx.fillStyle = '#0d1417'; ctx.fillRect(0, 520, W, 110); ctx.fillStyle = 'rgba(160,200,210,.08)'; for (let x = 0; x < W; x += 64) ctx.fillRect(x, 520, 2, 110);
  for (const x of [700, 900, 1100]) { ctx.fillStyle = '#2a3238'; ctx.fillRect(x, 496, 26, 26); }
  stripes(ctx, 380, 396, 170, 112); ctx.fillStyle = '#05080a'; ctx.fillRect(394, 410, 142, 84);
  const blink = reducedMotion ? 1 : (Math.floor(local * 1.6) % 2 ? 1 : .45);
  ctx.fillStyle = `rgba(208,166,63,${blink})`; ctx.fillRect(420, 372, 92, 18); ctx.fillStyle = '#1a1406'; ctx.font = '700 13px monospace'; ctx.textAlign = 'center'; ctx.fillText('MANUEL', 466, 386); ctx.textAlign = 'left';
  // The squad on the deck, torches towards the duct.
  for (const [i, x] of [640, 700, 760].entries()) { trooper(ctx, x, 520, 92, '#030605', { helmetLamp: true }); ctx.fillStyle = 'rgba(230,240,210,.05)'; ctx.beginPath(); ctx.moveTo(x - 10, 450); ctx.lineTo(540, 410 + i * 8); ctx.lineTo(540, 500 + i * 6); ctx.closePath(); ctx.fill(); }
  rain(ctx, local, reducedMotion, W, H);
}
function accessBoard(ctx, { lang, progress, local, reducedMotion, W, H }) {
  ctx.fillStyle = '#060a09'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#121a17'; ctx.fillRect(250, 120, 780, 480);
  // The same board as in the level (qz17-end-access-v188.js), scaled ×3.4: four accesses, the duct « MANUEL ».
  ctx.save(); ctx.translate(300, 150); ctx.scale(3.4, 3.4);
  drawQz17AccessStatusV188(ctx, { x: 0, y: 0, w: 200, h: 118 }, lang === 'en', null); ctx.restore();
  const rows = Math.min(QZ17_BOARD_ACCESSES_V188.length, Math.floor((reducedMotion ? 1 : progress) * 6));
  ctx.strokeStyle = 'rgba(208,166,63,.8)'; ctx.lineWidth = 3; // the eye lands on the duct last
  if (rows >= QZ17_BOARD_ACCESSES_V188.length) ctx.strokeRect(318, 150 + (30 + 3 * 14 - 10) * 3.4, 640, 13 * 3.4);
  if (!reducedMotion && Math.floor(local * 8) % 9 === 0) { ctx.fillStyle = 'rgba(200,230,210,.05)'; ctx.fillRect(250, 120, 780, 480); }
}
function northQuayLanding(ctx, { local, progress, reducedMotion, W, H }) {
  grad(ctx, 0, H, '#0e171c', '#04070a'); ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#0a1013'; ctx.fillRect(0, 230, W, 80); ctx.fillStyle = 'rgba(255,214,150,.35)'; for (let i = 0; i < 14; i++) ctx.fillRect(60 + i * 88, 262 + (i % 3) * 9, 5, 4); // QZ-18 relay buildings
  // The slab: two berths; berth 2 is empty, its clamps open, its painted outline intact.
  ctx.fillStyle = '#161e22'; ctx.beginPath(); ctx.moveTo(0, 470); ctx.lineTo(W, 470); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
  ctx.strokeStyle = 'rgba(233,208,122,.55)'; ctx.lineWidth = 3;
  ctx.strokeRect(150, 500, 360, 90); ctx.strokeRect(770, 500, 360, 90);
  ctx.fillStyle = 'rgba(233,208,122,.8)'; ctx.font = '700 16px monospace'; ctx.fillText('1', 320, 560); ctx.fillText('2', 940, 560);
  for (const x of [790, 1100]) { ctx.fillStyle = '#3a3426'; ctx.fillRect(x, 520, 14, 40); ctx.fillRect(x - 10, 520, 34, 8); }
  // Orlov's dropship settling on berth 1: thrust glow and spray, descending with the shot.
  const k = reducedMotion ? .7 : clamp(progress * 1.25, 0, 1), y = 180 + k * 250;
  glow(ctx, 330, y + 70, 150 * (1.2 - k * .4), 'rgba(255,190,120,.22)');
  ctx.fillStyle = '#0b1114'; ctx.beginPath(); ctx.moveTo(180, y + 20); ctx.lineTo(470, y + 8); ctx.lineTo(500, y + 40); ctx.lineTo(440, y + 70); ctx.lineTo(210, y + 72); ctx.closePath(); ctx.fill(); // hull
  ctx.fillRect(250, y + 72, 12, 16 * k); ctx.fillRect(410, y + 70, 12, 16 * k); // skids lowering
  ctx.fillStyle = '#e15b4f'; if (reducedMotion || Math.floor(local * 2) % 2) ctx.fillRect(472, y + 14, 6, 6);
  ctx.fillStyle = 'rgba(190,210,220,.08)'; for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.ellipse(330 + (i - 5) * 40 * (1 + k), 590, 60, 12, 0, 0, Math.PI * 2); ctx.fill(); }
  rain(ctx, local, reducedMotion, W, H, 'rgba(160,190,200,.3)', 200);
}
function northQuayStretcher(ctx, { local, progress, reducedMotion, W, H }) {
  grad(ctx, 0, H, '#0d1418', '#05080a'); ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#141b1f'; ctx.fillRect(0, 420, W, 210); ctx.fillStyle = '#0a0f12'; ctx.fillRect(0, 590, W, 40); // the quay edge, the drop beyond
  ctx.fillStyle = 'rgba(233,208,122,.6)'; for (let x = 0; x < W; x += 80) ctx.fillRect(x, 584, 46, 6); // painted edge line
  // The wheeled stretcher (2 m at this scale: 260 px), a blanket half off, rain puddles.
  const x = 520 - (reducedMotion ? 0 : progress * 20);
  ctx.fillStyle = '#3a4448'; ctx.fillRect(x, 470, 260, 16); ctx.fillRect(x + 14, 486, 10, 70); ctx.fillRect(x + 236, 486, 10, 70); ctx.fillRect(x + 14, 548, 232, 6);
  for (const wx of [x + 19, x + 241]) { ctx.beginPath(); ctx.arc(wx, 566, 9, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#5b5446'; ctx.beginPath(); ctx.moveTo(x + 30, 470); ctx.lineTo(x + 200, 466); ctx.lineTo(x + 230, 520); ctx.lineTo(x + 180, 540); ctx.lineTo(x + 150, 486); ctx.closePath(); ctx.fill(); // blanket
  ctx.fillStyle = 'rgba(120,150,160,.18)'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(200 + i * 220, 600 - (i % 2) * 22, 70, 7, 0, 0, Math.PI * 2); ctx.fill(); }
  // The empty berth behind: the clamps open on nothing.
  ctx.strokeStyle = 'rgba(233,208,122,.35)'; ctx.lineWidth = 2; ctx.strokeRect(860, 360, 300, 60); ctx.fillStyle = '#3a3426'; ctx.fillRect(870, 372, 12, 36); ctx.fillRect(1138, 372, 12, 36);
  rain(ctx, local, reducedMotion, W, H, 'rgba(160,190,200,.28)', 190);
}
function ridgeView(ctx, { local, progress, reducedMotion, W, H, commandos = false, still = false }) {
  grad(ctx, 0, H, '#0f171b', '#06090b'); ctx.fillRect(0, 0, W, H);
  // The depot below: fence line, vents breathing, the pad with its landing lights.
  ctx.fillStyle = '#0b1114'; ctx.fillRect(0, 380, W, 250);
  ctx.strokeStyle = 'rgba(150,160,150,.3)'; ctx.lineWidth = 1; for (let x = 0; x < W; x += 30) { ctx.beginPath(); ctx.moveTo(x, 360); ctx.lineTo(x, 392); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, 364); ctx.lineTo(W, 364); ctx.stroke();
  ctx.fillStyle = 'rgba(180,190,200,.1)'; for (let i = 0; i < 4; i++) { const rise = reducedMotion ? 0 : (local * 14 + i * 20) % 70; ctx.beginPath(); ctx.arc(160 + i * 300, 400 - rise, 22, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = 'rgba(140,220,200,.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(640, 520, 260, 44, 0, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, on = reducedMotion || (Math.floor(local * 3) + i) % 2 === 0; ctx.fillStyle = on ? '#f0e6b0' : '#4a4530'; ctx.fillRect(640 + Math.cos(a) * 260 - 3, 520 + Math.sin(a) * 44 - 3, 6, 6); }
  // The company transport: no markings, a blunt hull, four thrust glows; it settles during the first shot.
  const k = commandos || still ? 1 : reducedMotion ? .8 : clamp(progress * 1.15, 0, 1), y = 160 + k * 300;
  glow(ctx, 640, y + 60, 220 * (1.3 - k * .5), 'rgba(200,220,255,.16)');
  ctx.fillStyle = '#1a1f24'; ctx.beginPath(); ctx.moveTo(430, y); ctx.lineTo(850, y); ctx.lineTo(900, y + 40); ctx.lineTo(860, y + 66); ctx.lineTo(420, y + 66); ctx.lineTo(390, y + 36); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#262c32'; ctx.fillRect(470, y + 12, 330, 8);
  for (const x of [460, 560, 720, 820]) glow(ctx, x, y + 70, 26, 'rgba(210,230,255,.5)');
  if (commandos) { // the ramp is down; two columns walk out in step, two carts of containment crates between them
    ctx.fillStyle = '#2a3036'; ctx.beginPath(); ctx.moveTo(580, y + 66); ctx.lineTo(700, y + 66); ctx.lineTo(730, 560); ctx.lineTo(550, 560); ctx.closePath(); ctx.fill();
    const walk = reducedMotion ? .6 : clamp(progress * 1.2, 0, 1);
    for (let i = 0; i < 6; i++) { const d = clamp(walk * 1.6 - i * .18, 0, 1); if (d <= 0) continue;
      for (const side of [-1, 1]) trooper(ctx, 640 + side * (36 + d * 140) , 548 + d * 20, 46, '#0a0d10'); }
    for (const side of [-1, 1]) { const d = clamp(walk * 1.4 - .3, 0, 1); ctx.fillStyle = '#c8c09a'; ctx.fillRect(640 + side * 20 - 24 + side * d * 60, 538 + d * 16, 48, 26); ctx.fillStyle = '#1a1a14'; ctx.fillRect(640 + side * 20 - 18 + side * d * 60, 546 + d * 16, 36, 4); }
  }
  rain(ctx, local, reducedMotion, W, H, 'rgba(160,190,200,.22)', 140);
  binoculars(ctx, W, H);
}
function binoculars(ctx, W, H) {
  // The observer's binocular frame (two overlapping circles), the ridge rock in the foreground.
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(470, 380, 300, 0, Math.PI * 2, true); ctx.clip?.(); // outside the left lens…
  ctx.fillStyle = 'rgba(0,0,0,.72)'; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(810, 380, 300, 0, Math.PI * 2, true); ctx.fill(); ctx.restore(); // …and the right one
  ctx.fillStyle = '#030505'; ctx.beginPath(); ctx.moveTo(0, 630); ctx.lineTo(0, 560); ctx.lineTo(220, 600); ctx.lineTo(420, 590); ctx.lineTo(560, 630); ctx.fill();
}
function hubSpokes(ctx, { local, progress, reducedMotion, W, H, dark = false }) {
  ctx.fillStyle = '#020306'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(220,230,255,.5)'; for (let i = 0; i < 90; i++) ctx.fillRect((i * 7919) % W, 92 + (i * 6271) % 536, 1.5, 1.5);
  // From the ring, the spokes converge on the hub; each spoke has five light sections, outer first.
  const cx = 640, cy = 300, spokes = 6, sections = 5;
  const out = dark ? sections : Math.floor((reducedMotion ? .7 : clamp(progress * 1.2, 0, 1)) * (sections + .99)); // sections already dark
  for (let s = 0; s < spokes; s++) {
    const bx = 110 + s * 212, by = 600; // where each spoke leaves the ring, below the camera
    for (let k = 0; k < sections; k++) {
      const f0 = k / sections, f1 = (k + 1) / sections;
      const x0 = bx + (cx - bx) * f0, y0 = by + (cy - by) * f0, x1 = bx + (cx - bx) * f1, y1 = by + (cy - by) * f1;
      ctx.strokeStyle = '#151b22'; ctx.lineWidth = 30 * (1 - f0 * .7); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      if (k >= out) { ctx.strokeStyle = 'rgba(240,220,160,.75)'; ctx.lineWidth = 3.5 * (1 - f0 * .6); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); } // the outer sections go out first
    }
  }
  ctx.fillStyle = '#1a2128'; ctx.beginPath(); ctx.arc(cx, cy, 64, 0, Math.PI * 2); ctx.fill(); // the hub
  const pulse = reducedMotion ? .6 : .5 + .5 * Math.sin(local * 3);
  if (!dark || pulse > .4) glow(ctx, cx, cy, 70, `rgba(233,90,70,${dark ? .25 : .12 + pulse * .1})`); // CASSIUS's core light, last one on
  ctx.fillStyle = '#0c1116'; ctx.fillRect(0, 560, W, 70); ctx.fillStyle = 'rgba(160,200,210,.12)'; for (let x = 0; x < W; x += 90) ctx.fillRect(x, 560, 60, 3); // the ring floor
}
// —— CIN-A places (the complete Canvas fallbacks for `added-cin-annex-*`) ——
function room(ctx, W, H, wall, floor) { ctx.fillStyle = wall; ctx.fillRect(0, 0, W, H); ctx.fillStyle = floor; ctx.fillRect(0, 520, W, H - 520); }
function torch(ctx, x, y, tx, ty, spread = 60, alpha = .07) { ctx.fillStyle = `rgba(230,240,210,${alpha})`; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty - spread); ctx.lineTo(tx, ty + spread); ctx.closePath(); ctx.fill(); }
function squad(ctx, local, progress, reducedMotion, from = 120) {
  const step = reducedMotion ? 0 : progress * 90;
  for (const [i, x] of [from, from + 64, from + 128].entries()) { trooper(ctx, x + step, 520, 92, '#030605', { helmetLamp: true }); torch(ctx, x + step + 10, 450 + i * 4, x + step + 420, 430 + i * 10); }
}
function classroom(ctx, { local, progress, reducedMotion, W, H }) {
  room(ctx, W, H, '#151a1a', '#0d1110');
  ctx.fillStyle = '#0c1214'; ctx.fillRect(820, 110, 300, 200); // the window, rain outside
  ctx.save(); ctx.beginPath(); ctx.rect(820, 110, 300, 200); ctx.clip(); ctx.translate(820, 110); rain(ctx, local, reducedMotion, 300, 200, 'rgba(160,190,200,.3)', 40); ctx.restore();
  ctx.strokeStyle = '#2c3534'; ctx.lineWidth = 6; ctx.strokeRect(820, 110, 300, 200); ctx.beginPath(); ctx.moveTo(970, 110); ctx.lineTo(970, 310); ctx.stroke();
  const colours = ['#7a5a3a', '#3a6a7a', '#7a3a4a', '#5a7a3a'];
  for (let i = 0; i < 6; i++) { ctx.fillStyle = colours[i % 4]; ctx.fillRect(120 + i * 95, 150 + (i % 2) * 18, 70, 56); ctx.fillStyle = 'rgba(240,230,200,.5)'; ctx.fillRect(132 + i * 95, 170 + (i % 2) * 18, 30, 4); } // children's drawings
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const x = 300 + c * 190 + r * 40, y = 440 + r * 50; ctx.fillStyle = '#3b3328'; ctx.fillRect(x, y, 110, 12); ctx.fillRect(x + 8, y + 12, 8, 40); ctx.fillRect(x + 94, y + 12, 8, 40); } // small desks
  stripes(ctx, 1150, 380, 90, 60); ctx.fillStyle = '#05080a'; ctx.fillRect(1158, 388, 74, 44); // the duct grille, taped shut
  ctx.strokeStyle = 'rgba(208,166,63,.85)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(1150, 380); ctx.lineTo(1240, 440); ctx.moveTo(1240, 380); ctx.lineTo(1150, 440); ctx.stroke();
  squad(ctx, local, progress, reducedMotion, 40);
}
function cisterns(ctx, { local, progress, reducedMotion, W, H }) {
  grad(ctx, 0, H, '#0e161a', '#05080a'); ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#121b1f'; ctx.fillRect(0, 140, W, 40); // the roof edge and its gutter
  ctx.fillStyle = '#2a3438'; ctx.fillRect(0, 176, W, 14); for (const x of [260, 700, 1100]) ctx.fillRect(x, 190, 16, 260); // downpipes
  for (const [i, x] of [170, 560, 960].entries()) { ctx.fillStyle = '#1a2428'; ctx.fillRect(x, 330 + i * 10, 220, 190 - i * 10); ctx.fillStyle = '#28343a'; ctx.fillRect(x - 6, 322 + i * 10, 232, 12); ctx.fillStyle = 'rgba(208,166,63,.7)'; ctx.font = '700 14px monospace'; ctx.fillText(`CITERNE ${i + 1}`, x + 50, 380 + i * 10); }
  ctx.fillStyle = 'rgba(150,170,140,.5)'; for (let i = 0; i < 9; i++) { const y = 200 + ((reducedMotion ? 40 : local * 220) + i * 60) % 240; ctx.fillRect(268 + (i % 3) * 440, y, 3, 8); } // drips from the pipes
  ctx.fillStyle = '#0b1013'; ctx.fillRect(0, 520, W, H - 520); ctx.fillStyle = 'rgba(120,150,140,.16)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(120 + i * 210, 560 + (i % 2) * 20, 80, 8, 0, 0, Math.PI * 2); ctx.fill(); }
  squad(ctx, local, progress, reducedMotion, 60); rain(ctx, local, reducedMotion, W, H);
}
function harbourOffice(ctx, { local, progress, reducedMotion, W, H }) {
  room(ctx, W, H, '#141a1c', '#0b1012');
  for (let i = 0; i < 4; i++) { ctx.fillStyle = '#2a2a24'; ctx.fillRect(760, 160 + i * 80, 420, 10); for (let b = 0; b < 12; b++) { ctx.fillStyle = ['#4a3a2a', '#2e3e46', '#4a2a2a'][(b + i) % 3]; ctx.fillRect(770 + b * 33, 120 + i * 80, 22, 40); } } // back shelves, ledgers
  ctx.strokeStyle = 'rgba(233,208,122,.8)'; ctx.lineWidth = 3; ctx.strokeRect(1066, 276, 30, 46); // the register, back shelf
  ctx.fillStyle = '#1e2628'; ctx.fillRect(220, 380, 360, 24); ctx.fillRect(240, 404, 16, 110); ctx.fillRect(544, 404, 16, 110); // the counter
  const level = 470 - (reducedMotion ? 30 : progress * 40); // the water rises during the shot
  ctx.fillStyle = 'rgba(40,70,80,.55)'; ctx.fillRect(0, level, W, H - level);
  ctx.strokeStyle = 'rgba(170,210,220,.25)'; ctx.lineWidth = 2; for (let i = 0; i < 8; i++) { const x = (i * 170 + (reducedMotion ? 0 : local * 40)) % W; ctx.beginPath(); ctx.moveTo(x, level + 4); ctx.lineTo(x + 70, level + 4); ctx.stroke(); }
  squad(ctx, local, progress, reducedMotion, 40);
}
function greenhouses(ctx, { local, progress, reducedMotion, W, H }) {
  grad(ctx, 0, H, '#0f171a', '#06090b'); ctx.fillRect(0, 0, W, H);
  for (const [i, x] of [80, 480, 880].entries()) { // greenhouse arches, glass panes catching the floodlight
    ctx.strokeStyle = '#2c3a36'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x + 160, 520, 160, Math.PI, 0); ctx.stroke();
    for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x + k * 80, 520); ctx.lineTo(x + k * 80, 520 - Math.sqrt(Math.max(0, 160 * 160 - (k * 80 - 160) ** 2))); ctx.stroke(); }
    ctx.fillStyle = 'rgba(140,200,170,.06)'; ctx.beginPath(); ctx.arc(x + 160, 520, 156, Math.PI, 0); ctx.fill();
    for (let t = 0; t < 4; t++) { ctx.fillStyle = '#2a2418'; ctx.fillRect(x + 30 + t * 70, 470, 54, 18); ctx.fillStyle = '#3f6a3a'; for (let s = 0; s < 4; s++) ctx.fillRect(x + 34 + t * 70 + s * 12, 462 - (i + s) % 3 * 3, 6, 8); } // seed trays
  }
  ctx.fillStyle = '#0b1013'; ctx.fillRect(0, 520, W, H - 520);
  for (const x of [380, 420, 460]) { ctx.fillStyle = '#1c1a16'; ctx.fillRect(x, 452, 26, 68); ctx.beginPath(); ctx.arc(x + 13, 442, 12, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#4a3a22'; ctx.fillRect(x - 4, 480, 34, 22); } // colonists with seed crates
  squad(ctx, local, progress, reducedMotion, 900); rain(ctx, local, reducedMotion, W, H, 'rgba(160,190,200,.24)', 140);
}
function echo8Hold(ctx, { local, progress, reducedMotion, W, H }) {
  room(ctx, W, H, '#11161a', '#0b0f12');
  ctx.fillStyle = '#1a2126'; for (let x = 0; x < W; x += 160) ctx.fillRect(x, 80, 18, 440); // hold ribs
  ctx.fillStyle = 'rgba(200,60,50,.12)'; ctx.fillRect(0, 80, W, 440); // red hold lighting
  for (let i = 0; i < 7; i++) { const x = 420 + i * 100; ctx.fillStyle = i === 3 ? '#3a4247' : '#262e33'; ctx.fillRect(x, 250, 86, 270); ctx.fillStyle = '#11161a'; ctx.fillRect(x + 8, 270, 70, 6); ctx.fillRect(x + 8, 290, 70, 6); ctx.fillRect(x + 66, 380, 8, 30); } // lockers
  ctx.fillStyle = 'rgba(233,208,122,.85)'; ctx.font = '700 15px monospace'; ctx.fillText('KESSLER', 724, 340);
  ctx.fillStyle = 'rgba(233,208,122,.5)'; ctx.font = '700 22px monospace'; ctx.fillText('ECHO-8', 60, 140);
  const blink = reducedMotion ? 1 : (Math.floor(local * 2) % 2 ? 1 : .3); glow(ctx, 760, 230, 50, `rgba(255,90,70,${.15 * blink})`);
  squad(ctx, local, progress, reducedMotion, 60);
}
function sealedOffice(ctx, { local, progress, reducedMotion, W, H }) {
  room(ctx, W, H, '#12171b', '#0a0e11');
  ctx.fillStyle = '#20282e'; ctx.fillRect(460, 150, 360, 370); ctx.fillStyle = '#161c21'; ctx.fillRect(480, 170, 320, 350); // the office door
  stripes(ctx, 470, 300, 340, 26); ctx.fillStyle = 'rgba(233,208,122,.9)'; ctx.font = '700 15px monospace'; ctx.fillText('SCELLÉ · ADMINISTRATION', 528, 290);
  ctx.fillStyle = '#0c1410'; ctx.fillRect(880, 280, 180, 130); ctx.strokeStyle = '#2c3a33'; ctx.lineWidth = 6; ctx.strokeRect(880, 280, 180, 130); // wall terminal
  const lines = Math.max(1, Math.floor((reducedMotion ? 1 : progress) * 5)); ctx.fillStyle = 'rgba(120,230,150,.85)'; ctx.font = '700 12px monospace';
  for (let i = 0; i < lines; i++) ctx.fillText(['ADM. IVARSSON', 'JOURNAL : FIN', 'BUREAU : ACTIF', 'DERNIÈRE SAISIE', '▮'][i], 896, 306 + i * 20);
  squad(ctx, local, progress, reducedMotion, 60);
}
function ringMarket(ctx, { local, progress, reducedMotion, W, H }) {
  ctx.fillStyle = '#07090c'; ctx.fillRect(0, 0, W, H);
  const out = Math.floor((reducedMotion ? .6 : clamp(progress * 1.3, 0, 1)) * 6); // lights fall stall by stall
  for (let i = 0; i < 6; i++) {
    const x = 40 + i * 205, lit = i >= out;
    if (lit) glow(ctx, x + 90, 300, 120, 'rgba(240,200,130,.14)');
    ctx.fillStyle = lit ? '#3a2e22' : '#151313'; ctx.fillRect(x, 280, 180, 24); // awning
    ctx.fillStyle = lit ? '#2a2620' : '#101010'; ctx.fillRect(x + 10, 304, 160, 120); ctx.fillStyle = lit ? '#4a3a2a' : '#141414'; for (let k = 0; k < 4; k++) ctx.fillRect(x + 20 + k * 38, 330, 26, 20);
    ctx.fillStyle = lit ? 'rgba(255,220,150,.9)' : '#222'; ctx.fillRect(x + 84, 270, 12, 8);
  }
  ctx.fillStyle = '#0c1116'; ctx.fillRect(0, 520, W, H - 520); ctx.fillStyle = 'rgba(160,200,210,.12)'; for (let x = 0; x < W; x += 90) ctx.fillRect(x, 520, 60, 3); // ring floor curving away
  squad(ctx, local, progress, reducedMotion, 80);
}
function airlock7(ctx, { local, progress, reducedMotion, W, H }) {
  room(ctx, W, H, '#10151a', '#0a0d10');
  ctx.fillStyle = '#1c242a'; ctx.fillRect(500, 120, 340, 400); ctx.fillStyle = '#0d1216'; ctx.fillRect(530, 150, 280, 370); // the airlock frame
  const open = reducedMotion ? 0 : Math.max(0, Math.sin(clamp(progress, 0, 1) * Math.PI)) * 60; // the doors part and close with nobody there
  ctx.fillStyle = '#2a333a'; ctx.fillRect(530, 150, 140 - open, 370); ctx.fillRect(670 + open, 150, 140 - open, 370);
  stripes(ctx, 500, 120, 340, 24);
  ctx.fillStyle = 'rgba(233,208,122,.9)'; ctx.font = '700 64px monospace'; ctx.fillText('7', 880, 260);
  const blink = reducedMotion ? 1 : (Math.floor(local * 3) % 2 ? 1 : .25); glow(ctx, 670, 100, 40, `rgba(255,170,60,${.35 * blink})`); ctx.fillStyle = `rgba(255,170,60,${blink})`; ctx.fillRect(660, 92, 20, 12);
  ctx.fillStyle = 'rgba(200,220,230,.07)'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(670, 500 - i * 40 - (reducedMotion ? 0 : local * 20) % 40, 120 - i * 10, 14, 0, 0, Math.PI * 2); ctx.fill(); } // venting mist
  squad(ctx, local, progress, reducedMotion, 60);
}
const ANNEX_SCENES_V188 = Object.freeze({ 'annex-classroom': classroom, 'annex-cisterns': cisterns, 'annex-harbour-office': harbourOffice, 'annex-greenhouses': greenhouses,
  'annex-echo8-hold': echo8Hold, 'annex-sealed-office': sealedOffice, 'annex-ring-market': ringMarket, 'annex-airlock-7': airlock7 });

// CIN-A / CIN-A-1. Original Port-Méridien and Asphodèle art. Source coordinates
// also anchor the animated masks, so a different resolution uses the fallback.
const plate = (name, width = 1942, height = 809) =>
  Object.freeze({ path: '/assets/story/annex-pass9/' + name + '.png', width, height });
export const ANNEX_ART_PASS9 = Object.freeze({
  'annex-classroom': plate('classroom'),
  'annex-cisterns': plate('cisterns'),
  'annex-harbour-office': plate('harbour-office'),
  'annex-greenhouses': plate('greenhouses'),
  'annex-echo8-hold': plate('echo8-hold'),
  'annex-sealed-office': plate('sealed-office', 1923, 817),
  'annex-ring-market': plate('ring-market'),
  'annex-airlock-7': plate('airlock-7'),
  grue: plate('grue', 1254, 1254)
});

function annexImage(images, art) {
  const image = images?.[art.path];
  if (!image?.complete || image.naturalWidth !== art.width || image.naturalHeight !== art.height) return null;
  const source = image.currentSrc || image.src;
  const origin = globalThis.location?.origin;
  return source === art.path || (origin && origin !== 'null' && source === origin + art.path) ? image : null;
}

export function drawGrueRadioPortraitPass9(ctx, images, x, y, size) {
  const art = ANNEX_ART_PASS9.grue, image = annexImage(images, art);
  if (!image || !ctx?.drawImage || ![x, y, size].every(Number.isFinite) || size <= 0) return false;
  ctx.save();
  try {
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(image, 0, 0, art.width, art.height, x, y, size, size);
    return true;
  } catch { return false; }
  finally { ctx.restore(); }
}

function cycleAirlock(ctx, image, amount, time) {
  // Two rigid leaves slide behind the bevel of the fixed frame. No movement
  // beyond the first shot and no repeated opening during the radio line.
  const shift = Math.round(Math.sin(amount * Math.PI) * 112);
  if (shift > 0) {
    ctx.save();
    try {
      ctx.beginPath(); ctx.moveTo(662, 243); ctx.lineTo(710, 196); ctx.lineTo(1232, 196);
      ctx.lineTo(1280, 243); ctx.lineTo(1280, 666); ctx.lineTo(662, 666); ctx.closePath(); ctx.clip();
      grad(ctx, 196, 666, '#03070b', '#1b2b35');
      ctx.fillRect(662, 196, 618, 470);
      ctx.drawImage(image, 662, 196, 309, 470, 662 - shift, 196, 309, 470);
      ctx.drawImage(image, 971, 196, 309, 470, 971 + shift, 196, 309, 470);
      glow(ctx, 971, 652, 170, 'rgba(177,211,219,.26)');
    } finally { ctx.restore(); }
  }
  glow(ctx, 971, 128, 104, `rgba(255,154,38,${.3 + .24 * Math.sin(time * 6)})`);
}

function annexEffects(ctx, scene, image, art, { local, progress, reducedMotion, lang }) {
  const time = reducedMotion ? 0 : local, phase = reducedMotion ? .6 : progress;
  switch (scene) {
    case 'annex-classroom':
      ctx.save(); ctx.beginPath(); ctx.rect(1378, 151, 196, 227); ctx.rect(1614, 118, 276, 267);
      ctx.clip(); ctx.translate(1378, 118); rain(ctx, time, reducedMotion, 512, 291, 'rgba(193,219,229,.36)', 56); ctx.restore();
      break;
    case 'annex-cisterns':
    case 'annex-greenhouses':
      rain(ctx, time, reducedMotion, art.width, art.height, 'rgba(178,212,228,.25)', 310);
      break;
    case 'annex-harbour-office': {
      const level = 556 - phase * 39;
      grad(ctx, level, level + 190, 'rgba(74,114,124,.28)', 'rgba(25,63,79,.02)');
      ctx.fillRect(0, level, art.width, 190);
      ctx.fillStyle = 'rgba(189,228,231,.24)';
      for (let i = 0; i < 30; i++) ctx.fillRect((i * 331 + time * 38) % art.width,
        level + i * 6 + Math.sin(time * 4 + i) * 3, 36 + (i % 5) * 10, 1.6);
      break;
    }
    case 'annex-echo8-hold':
      for (const x of [300, 1686]) glow(ctx, x, 111, 200, `rgba(252,64,32,${.18 + .14 * Math.sin(time * 4)})`);
      break;
    case 'annex-sealed-office': {
      const lines = lang === 'en' ? ['ADM. IVARSSON', 'LOG ENDS', 'OFFICE ACTIVE', 'LAST ENTRY'] :
        ['ADM. IVARSSON', 'JOURNAL : FIN', 'BUREAU ACTIF', 'DERNIÈRE SAISIE'];
      const count = reducedMotion ? lines.length : Math.min(lines.length, 1 + Math.floor(phase * 5));
      ctx.fillStyle = '#b1ffb7'; ctx.font = '700 13px monospace';
      for (let i = 0; i < count; i++) ctx.fillText(lines[i], 1388, 328 + i * 17);
      glow(ctx, 1447, 345, 113, `rgba(77,244,125,${.1 + .03 * Math.sin(time * 7)})`);
      break;
    }
    case 'annex-ring-market': {
      // Start and stop at the actual gaps between the six awnings.
      const outages = Math.floor((reducedMotion ? .6 : clamp(phase * 1.3, 0, 1)) * 6);
      if (!outages) break;
      const edge = [0, 361, 675, 982, 1286, 1605, 2020][outages];
      const shade = ctx.createLinearGradient(edge - 80, 0, edge + 48, 0);
      shade.addColorStop(0, 'rgba(3,10,19,.78)'); shade.addColorStop(1, 'rgba(3,10,19,0)');
      ctx.fillStyle = shade; ctx.fillRect(0, 0, art.width, art.height);
      break;
    }
    case 'annex-airlock-7':
      cycleAirlock(ctx, image, reducedMotion ? 0 : phase, time);
      break;
  }
  // View from the squad. Only their moving searchlights reach into the frame.
  for (let i = 0; i < 3; i++) {
    const tx = 345 + i * 345 + phase * 337, ty = 414 + Math.sin(time * 1.3 + i) * 74;
    torch(ctx, -150, 605 + i * 29, tx, ty, 86, .038);
    glow(ctx, tx, ty, 138, 'rgba(215,232,224,.13)');
  }
}

function drawAnnex(ctx, scene, options) {
  if (!Object.hasOwn(ANNEX_SCENES_V188, scene)) return false;
  const art = ANNEX_ART_PASS9[scene], image = annexImage(options.images, art);
  const { W, H } = options;
  if (image && ctx.drawImage) {
    // Cover the 2.39:1 aperture, preserving the painting's native aspect ratio.
    const aperture = H - 2 * Math.round((H - W / 2.39) / 2);
    const scale = Math.max(W / art.width, aperture / art.height);
    ctx.save();
    try {
      ctx.translate((W - art.width * scale) / 2, (H - art.height * scale) / 2);
      ctx.scale(scale, scale); ctx.imageSmoothingEnabled = true;
      ctx.drawImage(image, 0, 0, art.width, art.height);
      annexEffects(ctx, scene, image, art, options);
      return true;
    } catch { /* a failed draw keeps the complete original scene available */ }
    finally { ctx.restore(); }
  }
  ANNEX_SCENES_V188[scene](ctx, options);
  return true;
}
// —— CIN-50 helmet-camera degradation (shared with the grille of « La route du dépôt ») ——
/** Draws the degradation over the helmet feed; `strength` 0..1 (more tears, blocks and dropouts as it grows). */
export function drawHelmetDegradeV188(ctx, { strength = .5, local = 0, reducedMotion = false, W = 1280, H = 720 } = {}) {
  const s = clamp(strength, 0, 1), seed = reducedMotion ? 5 : Math.floor(local * 15);
  const rnd = n => ((n * 9301 + seed * 49297) % 233280) / 233280;
  // Horizontal tears: bands shifted sideways (the feed loses sync).
  const tears = Math.round(2 + s * (reducedMotion ? 3 : 9));
  for (let i = 0; i < tears; i++) {
    const y = 92 + rnd(i * 3 + 1) * 536, h = 4 + rnd(i * 3 + 2) * 22 * s, shift = (rnd(i * 3 + 3) - .5) * 80 * s;
    ctx.fillStyle = `rgba(${i % 2 ? '120,255,170' : '255,90,120'},${.05 + .1 * s})`; ctx.fillRect(shift, y, W, h);
    ctx.fillStyle = `rgba(0,0,0,${.25 + .35 * s})`; ctx.fillRect(0, y + h, W, 2);
  }
  // Macroblocks: frozen squares of the last good frame.
  const blocks = Math.round(s * (reducedMotion ? 8 : 26));
  for (let i = 0; i < blocks; i++) { const size = 16 + Math.floor(rnd(i + 40) * 3) * 16; ctx.fillStyle = `rgba(${40 + Math.floor(rnd(i + 70) * 60)},${70 + Math.floor(rnd(i + 90) * 80)},${60},${.35 + .3 * s})`;
    ctx.fillRect(Math.floor(rnd(i + 11) * W / 16) * 16, 92 + Math.floor(rnd(i + 23) * 536 / 16) * 16, size, size); }
  // A dropped frame now and then (not with reduced motion), and the decoder's own warning.
  if (!reducedMotion && s > .55 && rnd(7) > .82) { ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(0, 92, W, 536); }
  if (s > .35) { ctx.fillStyle = `rgba(233,208,122,${reducedMotion ? .8 : (seed % 4 ? .85 : .3)})`; ctx.font = '700 14px monospace'; ctx.fillText(`TRAMES PERDUES ${Math.round(s * 100)} % · LOST FRAMES`, W - 380, 124); }
}

function drawMission(ctx, scene, options) {
  if (!drawMissionArtPass10(ctx, scene, options)) return false;
  const { local, reducedMotion, W, H } = options;
  if (scene.startsWith('recovery-')) {
    rain(ctx, local, reducedMotion, W, H, 'rgba(170,197,208,.19)', 135);
    binoculars(ctx, W, H);
  } else if (['qz17-aft-quay', 'north-quay-landing', 'north-quay-stretcher'].includes(scene)) {
    rain(ctx, local, reducedMotion, W, H, 'rgba(181,203,213,.21)', 162);
  }
  return true;
}

/** Draws one `added-shot`; returns false for any other kind (the caller keeps its own path). */
export function drawAddedCinematicShotV188(ctx, current, { images = {}, local = 0, progress = 0, lang = 'fr', reducedMotion = false, caption = () => {}, W = 1280, H = 720 } = {}) {
  if (current?.kind !== 'added-shot' || !ADDED_CINEMATIC_SLOTS_V188[current.scene]) return false;
  const options = { images, local, progress, lang, reducedMotion, W, H };
  if (!drawMission(ctx, current.scene, options)) switch (current.scene) {
    case 'qz17-aft-quay': aftQuay(ctx, images, options); break;
    case 'qz17-access-board': accessBoard(ctx, options); break;
    case 'north-quay-landing': northQuayLanding(ctx, options); break;
    case 'north-quay-stretcher': northQuayStretcher(ctx, options); break;
    case 'recovery-transport': ridgeView(ctx, options); break;
    case 'recovery-commandos': ridgeView(ctx, { ...options, commandos: true }); break;
    case 'hub-spokes': hubSpokes(ctx, options); break;
    default: if (!drawAnnex(ctx, current.scene, options)) return false;
  }
  caption(current.caption?.[lang]); return true;
}
/** Background of a dialogue shot staged in one of these scenes (the subtitle is drawn by the player). */
export function drawAddedCinematicBackgroundV188(ctx, images, cinematicId, scene, { time = 0, reducedMotion = false, lang = 'fr', W = 1280, H = 720 } = {}) {
  if (!ADDED_CINEMATICS_V188[cinematicId] || !ADDED_CINEMATIC_SLOTS_V188[scene]) return false;
  const options = { images, local: time, progress: .85, lang, reducedMotion, W, H };
  if (ADDED_CINEMATICS_V188[cinematicId].shots.at(-1)?.scene === scene && drawMission(ctx, scene, options)) return true;
  if (scene === 'qz17-aft-quay') aftQuay(ctx, images, options);
  else if (scene === 'north-quay-stretcher') northQuayStretcher(ctx, options);
  else if (scene === 'recovery-ridge') ridgeView(ctx, { ...options, commandos: true, still: true });
  else if (scene === 'hub-spokes-dark') hubSpokes(ctx, { ...options, dark: true });
  else if (ADDED_CINEMATICS_V188[cinematicId].shots[1]?.scene === scene)
    return drawAnnex(ctx, scene, { ...options, local: 7 + time, progress: 1 });
  else return false;
  return true;
}
/** Mission plates and sprites or one place per annex, plus the radio bust at the market. Other speakers are loaded by the player. */
export function addedCinematicSourcesV188(id) {
  const sources = missionSourcesPass10(id);
  if (sources) return id === 'cin-10-arriere' ? [DROPSHIP, ...sources] : sources;
  if (!Object.hasOwn(ADDED_CINEMATICS_V188, id)) return null;
  const plate = ANNEX_ART_PASS9[ADDED_CINEMATICS_V188[id].shots[0].scene];
  if (!plate) return [];
  return id === 'cin-a-anneau' ? [plate.path, ANNEX_ART_PASS9.grue.path] : [plate.path];
}
