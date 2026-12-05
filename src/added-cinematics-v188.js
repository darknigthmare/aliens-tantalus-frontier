// V188 — the cinematics of the added missions (bible §5.9-§5.10, §10) and the aft-quay arrival of QZ-17
// (owner decision V-7d, question V-7d-b, bible §56.25):
//   CIN-21  « Le quai nord »         `story-quai-nord`, at the mission start (first launch, not on a resume);
//   CIN-73  « Le moyeu »             `story-moyeu`, at the mission start (first launch, not on a resume);
//   CIN-59  « L'atterrissage »       `story-recuperation`, when the squad takes position on the ridge (step 2);
//   CIN-50  « Les dernières images » existing sequence (story-cinematics-v188.js), now with the helmet-camera
//                                    degradation and a second trigger: the grille of `story-route-depot`
//                                    (« transition directe vers CIN-50 »); its first play stays full;
//   CIN-50-COURT                     the short reprise at the start of Act IV when CIN-50 was already seen;
//   CIN-10-ARRIÈRE                   variant of CIN-10 when QZ-17 is entered by the aft quay (landing site
//                                    `sas-arriere`): the board « Quatre accès. Aucun ne répond à distance. »,
//                                    the maintenance duct marked MANUEL, then Rook.
// The eight added side missions have no cinematic in the bible (§5.10 « Cinématiques ajoutées : CIN-21, CIN-59,
// CIN-73 », CIN-49 not needed): none is invented here.
// They join `CINEMATICS_V188` and play through the same Canvas player: skippable (Escape), next shot (Space,
// Enter, click), played once per save and recorded in `storyCampaignV188.cinematicsSeen` (additive), replayable
// from Système → Cinématiques once seen, no reward. Reduced motion: still camera, frozen rain and noise.
// PLACEHOLDERS: every picture is a Canvas primitive drawn behind a named slot (`added-cin-*`); no image was
// generated for this lot. The aft-quay board reuses the in-level board drawing of QZ-17. Lines are [PROPOSÉ].
// No story-player import here (the player imports this file).
import { QZ17_BOARD_ACCESSES_V188, drawQz17AccessStatusV188 } from './qz17-end-access-v188.js';

const t = (fr, en) => Object.freeze({ fr, en });
const shot = (seconds, kind, data = {}) => Object.freeze({ seconds, kind, ...data });
const line = (speaker, crewId, fr, en) => Object.freeze({ speaker, crewId, text: t(fr, en) });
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
  // CIN-50 short reprise (8 s): Act IV after « La route du dépôt » already played the full CIN-50.
  'cin-50-court': Object.freeze({ id: 'cin-50-court', title: t('Les dernières images (reprise)', 'The last images (reprise)'), music: null, shots: Object.freeze([
    shot(5, 'helmet-cam', { caption: t('CAMÉRA CASQUE · ECHO-9 · DERNIÈRES SECONDES', 'HELMET CAM · ECHO-9 · LAST SECONDS') }),
    shot(3, 'signal-lost', { caption: t('SIGNAL PERDU · AUCUN TÉMOIN EXPLOITABLE', 'SIGNAL LOST · NO USABLE WITNESS') })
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
  ]) })
});
export const ADDED_CINEMATIC_IDS_V188 = Object.freeze(Object.keys(ADDED_CINEMATICS_V188));

/** Named placeholder slots, one per scene (no file behind any of them yet). */
export const ADDED_CINEMATIC_SLOTS_V188 = Object.freeze({
  'qz17-aft-quay': 'added-cin-qz17-aft-quay', 'qz17-access-board': 'added-cin-qz17-access-board',
  'north-quay-landing': 'added-cin-north-quay-landing', 'north-quay-stretcher': 'added-cin-north-quay-stretcher',
  'recovery-transport': 'added-cin-recovery-transport', 'recovery-commandos': 'added-cin-recovery-commandos', 'recovery-ridge': 'added-cin-recovery-ridge',
  'hub-spokes': 'added-cin-hub-spokes', 'hub-spokes-dark': 'added-cin-hub-spokes-dark', 'helmet-degrade': 'added-cin-helmet-degrade'
});

/** Where each cinematic plays (documentation for the dev launcher, the tests and the bible §10). */
export const ADDED_CINEMATIC_TRIGGERS_V188 = Object.freeze({
  'cin-10-arriere': Object.freeze({ campaignId: 'special-narrative-qz17', when: 'start', landingSite: 'sas-arriere' }),
  'cin-21': Object.freeze({ campaignId: 'story-quai-nord', when: 'start' }),
  'cin-73': Object.freeze({ campaignId: 'story-moyeu', when: 'start' }),
  'cin-59': Object.freeze({ campaignId: 'story-recuperation', when: 'step', step: 'ridge' }),
  'cin-50': Object.freeze({ campaignId: 'story-route-depot', when: 'step', step: 'grille' }),
  'cin-50-court': Object.freeze({ campaignId: 'special-black-cocoon', when: 'start', afterSeen: 'cin-50' })
});

/** Sources and status of each picture (never « 1:1 »). */
export const ADDED_CINEMATIC_FIDELITY_V188 = Object.freeze({
  'cin-10-arriere': 'Documenté : l’arrivée sous la pluie et le détecteur de mouvement « calme » (Aliens, 1986, Hadley’s Hope). Adapté du projet : quai arrière, tableau des quatre accès de QZ-17 (même liste que le niveau), conduit en forçage manuel (V-7d). Réplique [PROPOSÉ].',
  'cin-21': 'Adapté du projet (bible §5.10, CIN-20) : dalle du quai nord, poste de navette vide, civière. Aucune référence de franchise directe. Répliques [PROPOSÉ].',
  'cin-50': 'Documenté : caméras de casque des marines et leur image dégradée (Aliens, 1986, scène du centre de commandement). Adapté : dégradation progressive (déchirures, blocs, chrominance), coupure. Silhouette au plafond : art existant.',
  'cin-59': 'Documenté : équipe de la compagnie venue récupérer l’« actif » (Alien 3, 1992, dernière partie). Adapté : transport sans marquage, commandos en deux colonnes, caisses de confinement. Le transport et les commandos sont des primitives à créer. Réplique [PROPOSÉ].',
  'cin-73': 'Documenté : stations et vaisseaux tournants, IA de gestion (Alien: Isolation, Sevastopol, 2014, pour l’ambiance ; jamais reproduit). Adapté : rayons, sections éteintes vers le moyeu. Réplique [PROPOSÉ].'
});

/** Audio cues of the existing set (audio-cues-v188.js), at seconds from the start of a cinematic. */
export const ADDED_CINEMATIC_CUES_V188 = Object.freeze({
  'cin-10-arriere': Object.freeze([[0, 'ambience-rain'], [10.4, 'door-locked'], [16, 'tracker-pulse'], [24, 'tracker-pulse']]),
  'cin-21': Object.freeze([[0, 'ambience-rain'], [6.5, 'airlock-depressurize'], [10.4, 'ambience-rain-roof'], [21, 'tracker-far']]),
  'cin-50': Object.freeze([[0, 'ambience-ventilation'], [9, 'tracker-near'], [12.5, 'cry-drone'], [21.6, 'tracker-false-echo']]),
  'cin-50-court': Object.freeze([[0, 'tracker-near'], [3, 'cry-drone']]),
  'cin-59': Object.freeze([[0, 'ambience-rain'], [5, 'airlock-depressurize'], [9.5, 'step-concrete'], [11, 'step-concrete'], [12.5, 'step-concrete']]),
  'cin-73': Object.freeze([[0, 'ambience-ventilation'], [2.5, 'door-close'], [5, 'door-close'], [7.5, 'door-close'], [10, 'door-close'], [13.2, 'tracker-false-echo']])
});
/** Pure: the cues whose time falls in (from, to]; a cue more than one second late is dropped (shot skipped). */
export function addedCinematicCuesDueV188(id, from, to) {
  return (ADDED_CINEMATIC_CUES_V188[id] || []).filter(([at]) => at > from && at <= to && to - at < 1).map(([, cue]) => cue);
}
/** The art of an existing cinematic that a variant reuses (CIN-50-COURT draws CIN-50's corridor). */
export const addedCinematicArtIdV188 = id => id === 'cin-50-court' ? 'cin-50' : id;

// —— Triggers (pure; the app plays the returned id through playStoryCinematicV188, which skips a seen one) ——
const seenList = seen => Array.isArray(seen) ? seen : [];
/** QZ-17's approach: the variant by the aft quay, CIN-10 otherwise. */
export const addedQz17ApproachCinematicV188 = landingSiteId => landingSiteId === 'sas-arriere' ? 'cin-10-arriere' : 'cin-10';
/** A mission start: CIN-21 / CIN-73 on the first launch (never on a mid-mission resume), CIN-50-COURT at Act IV. */
export function addedMissionStartCinematicV188(campaignId, { seen = [], resumed = false } = {}) {
  if (resumed) return null;
  const id = campaignId === 'story-quai-nord' ? 'cin-21' : campaignId === 'story-moyeu' ? 'cin-73' : null;
  return id && !seenList(seen).includes(id) ? id : null;
}
/** A game event: the ridge of « L'atterrissage », the grille of « La route du dépôt », the start of Act IV. */
export function addedEventCinematicV188(event, { seen = [] } = {}) {
  const list = seenList(seen);
  let id = null;
  if (event?.type === 'added-mission-step-v188' && event.mission === 'story-recuperation' && event.step === 'ridge') id = 'cin-59';
  else if (event?.type === 'added-mission-step-v188' && event.mission === 'story-route-depot' && event.step === 'grille') id = 'cin-50';
  // Act IV opens on CIN-50 (story-cinematics' own trigger); when it was already seen at the depot grille, a short reprise.
  else if (event?.type === 'special-operation-started' && event.campaignId === 'special-black-cocoon' && list.includes('cin-50')) id = 'cin-50-court';
  return id && !list.includes(id) ? id : null;
}

// —— Drawing (primitives only) ——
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

/** Draws one `added-shot`; returns false for any other kind (the caller keeps its own path). */
export function drawAddedCinematicShotV188(ctx, current, { images = {}, local = 0, progress = 0, lang = 'fr', reducedMotion = false, caption = () => {}, W = 1280, H = 720 } = {}) {
  if (current?.kind !== 'added-shot' || !ADDED_CINEMATIC_SLOTS_V188[current.scene]) return false;
  const options = { images, local, progress, lang, reducedMotion, W, H };
  switch (current.scene) {
    case 'qz17-aft-quay': aftQuay(ctx, images, options); break;
    case 'qz17-access-board': accessBoard(ctx, options); break;
    case 'north-quay-landing': northQuayLanding(ctx, options); break;
    case 'north-quay-stretcher': northQuayStretcher(ctx, options); break;
    case 'recovery-transport': ridgeView(ctx, options); break;
    case 'recovery-commandos': ridgeView(ctx, { ...options, commandos: true }); break;
    case 'hub-spokes': hubSpokes(ctx, options); break;
    default: return false;
  }
  caption(current.caption?.[lang]); return true;
}
/** Background of a dialogue shot staged in one of these scenes (the subtitle is drawn by the player). */
export function drawAddedCinematicBackgroundV188(ctx, images, cinematicId, scene, { time = 0, reducedMotion = false, W = 1280, H = 720 } = {}) {
  if (!ADDED_CINEMATICS_V188[cinematicId] || !ADDED_CINEMATIC_SLOTS_V188[scene]) return false;
  const options = { images, local: time, progress: .85, lang: 'fr', reducedMotion, W, H };
  if (scene === 'qz17-aft-quay') aftQuay(ctx, images, options);
  else if (scene === 'north-quay-stretcher') northQuayStretcher(ctx, options);
  else if (scene === 'recovery-ridge') ridgeView(ctx, { ...options, commandos: true, still: true });
  else if (scene === 'hub-spokes-dark') hubSpokes(ctx, { ...options, dark: true });
  else return false;
  return true;
}
/** Images these cinematics read (the UD-4L painting of CIN-10 only); null means « not one of these ». */
export const addedCinematicSourcesV188 = id => id === 'cin-10-arriere' ? [DROPSHIP] : ADDED_CINEMATICS_V188[id] && id !== 'cin-50-court' ? [] : null;
