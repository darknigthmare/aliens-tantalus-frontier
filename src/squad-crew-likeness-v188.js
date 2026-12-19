/** Named squad mates on the modular rig (V188, owner decision Q-M5 of
 * 2026-11-28): a head, torso, arms and legs in each character's own likeness,
 * attached to the solved rig geometry. PASS18 supplies the heads and jackets.
 * PASS19 supplies the sleeves, hands, trousers and boots. Canvas primitives
 * remain available per family while a sheet loads or is missing.
 *
 * Source of each likeness: the character's own project atlases
 * (assets/openai/sprites/normalized/npcs/<slug>-locomotion-sheet.png and
 * <slug>-mission-sheet.png, project originals, not franchise canon:
 * docs/development/Alien_Base_Import_Status.csv "project-original-not-franchise-canon")
 * and the crew table of docs/narrative/CAMPAGNE_PRINCIPALE.md (rank, role,
 * species). Colours were sampled by eye from those atlases; ranks and insignia
 * shapes are [PROPOSÉ]. Nothing here claims a franchise 1:1 likeness.
 *
 * Presentation only: AI, collision box (40 × 90), health, weapons and saves are
 * not read or written here.
 */
import { M56_HEAD_SIGHT_SLOT_V188, smartgunHeadSightGeometryV188, drawSmartgunHeadSightV188 } from './held-grip-styles-v188.js';
import { drawHumanAtlasV133 } from './human-visual-contract-v133.js';
import { SQUAD_CREW_PROFILES_PASS18, drawSquadProfileHeadPass18, drawSquadProfileTorsoPass18 } from './squad-crew-profiles-pass18.js';

import { SQUAD_CREW_LIMBS_PASS19, drawSquadSleevePass19, drawSquadTrousersPass19, squadSleevesReadyPass19 } from './squad-crew-limbs-pass19.js';

const finite = (value, fallback = 0) => Number.isFinite(value) ? value : fallback;
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
};

/** Contract each final-art slot must honour (same anchors as the V126 pieces,
 * so the art plugs into the same attachment and triangle transforms). */
export const SQUAD_CREW_SLOT_CONTRACT_V188 = freeze({
  head: { anchors: ['neck', 'ear', 'nose'], basis: 'PLAYER_MODULAR_RIG_PARTS_V126.head', note: 'profile facing +x, bare head and headgear in one piece' },
  torso: { anchors: ['near', 'far', 'waist'], basis: 'PLAYER_MODULAR_RIG_PARTS_V126.torso', note: 'jacket above the articulated belt, insignia included' },
  arms: { anchors: ['proximal', 'distal'], basis: 'PLAYER_ARM_PARTS_V125', note: 'upper, fore, grip and service hand per side' },
  legs: { anchors: ['hip', 'knee', 'ankle', 'heel', 'toe'], basis: 'PLAYER_COLONIAL_LEG_DEFINITIONS_V129', note: 'segmented thigh, shin and boot' }
});

const RIFLE = 'weapon-001-m41a-pulse-rifle', PISTOL = 'weapon-003-m4a3-service-pistol', SMARTGUN = 'weapon-005-m56-smartgun';
// [crewId, slug, look]. Colours read from each atlas; weapon from the aiming
// cell of the mission atlas (pistol for Kwan, BISHOP-9 and Orlov). Sanaa Doyle
// holds the M56 smartgun on its harness since the owner decision Q-M7 of
// 2026-11-29 (held-grip-styles-v188.js); before it, an M41A stood in.
const LOOKS = [
  ['crew-01-mara-vega', 'mara-vega', { skin: '#b07a55', hair: '#2a1d17', hairStyle: 'bun', headgear: 'field-cap', gear: '#4f5a3a',
    headset: true, jacket: '#56603f', vest: 'armour', vestColor: '#26292b', trim: '#8e2f25', insignia: 'commander',
    trousers: '#5a5b3c', kneepads: true, boots: '#231f1c', gloves: '#2a2a2a', weapon: RIFLE }],
  ['crew-02-tamsin-velez', 'tamsin-velez', { skin: '#a87452', hair: '#5b2a22', hairStyle: 'bun', headgear: 'helmet', gear: '#4a4f3a',
    headset: true, jacket: '#4e5a3b', vest: 'armour', vestColor: '#2b2d2c', patch: '#7a2a2a', insignia: 'sergeant',
    trousers: '#58603f', kneepads: true, boots: '#211e1b', gloves: '#2a2a2a', weapon: RIFLE }],
  ['crew-03-idris-kwan', 'idris-kwan', { skin: '#6b4630', hair: '#1c1612', hairStyle: 'short', headgear: 'goggles', gear: '#c9cfd4',
    jacket: '#2f4060', vest: 'harness', vestColor: '#5d5a3c', patch: '#d07a2a', insignia: 'engineer',
    trousers: '#2f3f5c', kneepads: true, boots: '#4a3524', gloves: '#2b2b2b', weapon: PISTOL }],
  ['crew-04-noor-okafor', 'noor-okafor', { skin: '#5a3a28', hair: '#1d1512', hairStyle: 'braid', headgear: 'patrol-cap', gear: '#b9b39a',
    jacket: '#d8d2bf', vest: 'none', accent: '#5fd6e0', patch: '#4f7a4f', insignia: 'medic', back: 'back-field-pack-v126',
    trousers: '#c9c3ae', kneepads: true, boots: '#4b4636', gloves: '#3a3a34', weapon: RIFLE }],
  ['crew-05-bishop-9', 'bishop-9', { skin: '#e4e8ec', hair: '#1b2230', hairStyle: 'slick', headgear: 'none',
    jacket: '#1f2c52', vest: 'panel', vestColor: '#b9bec6', accent: '#5fe0ff', insignia: 'none', synthetic: 'seam-collar',
    trousers: '#1f2c52', boots: '#14161a', gloves: null, weapon: PISTOL }],
  ['crew-06-rook', 'rook', { skin: '#4f3526', hair: '#121212', hairStyle: 'short', headgear: 'patrol-cap', gear: '#202326',
    jacket: '#2e352c', vest: 'armour', vestColor: '#1c1f1d', accent: '#4fc8e8', insignia: 'recon', back: 'back-field-pack-v126',
    trousers: '#2a2e2a', kneepads: true, boots: '#171817', gloves: '#1e1e1e', weapon: RIFLE }],
  ['crew-07-sanaa-doyle', 'sanaa-doyle', { skin: '#4a2f22', hair: '#151010', hairStyle: 'curly', headgear: 'none', headset: true,
    jacket: '#5a6040', vest: 'armour', vestColor: '#2a2c2a', accent: '#f0a030', insignia: 'smartgunner', back: 'back-field-pack-v126',
    trousers: '#5a5d40', kneepads: true, boots: '#211e1b', gloves: '#262626', weapon: SMARTGUN }],
  ['crew-08-maksim-orlov', 'maksim-orlov', { skin: '#d3a07e', hair: '#4a3326', hairStyle: 'short', beard: '#5b3f2c', headgear: 'flight-helmet',
    gear: '#3a3d40', visor: '#e39a2a', headset: true, jacket: '#26365a', vest: 'harness', vestColor: '#2a2d31', trim: '#c4572a',
    insignia: 'pilot', trousers: '#26365a', boots: '#2a211c', gloves: '#2a2a2a', weapon: PISTOL }],
  ['crew-09-inez-harlow', 'inez-harlow', { skin: '#b98261', hair: '#1e1714', hairStyle: 'bun', headgear: 'none',
    jacket: '#e2ddd0', vest: 'panel', vestColor: '#3c6e72', collar: '#aab3b8', insignia: 'science',
    trousers: '#dcd6c6', kneepads: true, boots: '#2b2e2e', gloves: '#3c6e72', weapon: RIFLE }],
  ['crew-10-david-8r', 'david-8r', { skin: '#e6e1da', hair: '#a9946d', hairStyle: 'swept', headgear: 'none',
    jacket: '#2a2d33', vest: 'panel', vestColor: '#6e6c64', insignia: 'none', synthetic: 'seam-damaged',
    trousers: '#2b2e36', boots: '#141518', gloves: '#222428', weapon: RIFLE }],
  ['crew-11-jun-park', 'jun-park', { skin: '#d9b08b', hair: '#141414', hairStyle: 'short', headgear: 'goggles', gear: '#5fc04a',
    jacket: '#22393f', vest: 'none', trim: '#3e7b78', strap: '#3a3226', insignia: 'technician',
    trousers: '#223338', kneepads: true, boots: '#1b1d1d', gloves: '#2a2e2e', weapon: RIFLE }],
  ['crew-12-asha-mbaye', 'asha-mbaye', { skin: '#4a2e20', hair: '#16100c', hairStyle: 'braid-bun', headgear: 'none', earpiece: true,
    jacket: '#2b3a3e', vest: 'none', trim: '#b8762f', strap: '#5a3b22', insignia: 'liaison',
    trousers: '#4b5038', boots: '#2a231c', gloves: null, weapon: RIFLE }],
  ['crew-13-pablo-reyes', 'pablo-reyes', { skin: '#9a6a48', hair: '#161210', hairStyle: 'fade', moustache: '#1a1210', headgear: 'none',
    jacket: '#4b5236', vest: 'padded', vestColor: '#3f4530', collar: '#1c1c1c', accent: '#e0782a', insignia: 'demolition',
    trousers: '#4b5236', kneepads: true, boots: '#1f1d1a', gloves: '#262626', weapon: RIFLE }],
  ['crew-14-echo-a', 'echo-a', { skin: '#5a3d2e', hair: '#1a1412', hairStyle: 'shaved', headgear: 'none',
    jacket: '#1f2224', vest: 'armour', vestColor: '#2a2d2f', accent: '#4fd0f0', insignia: 'none', synthetic: 'temple-implant',
    trousers: '#1f2224', kneepads: true, boots: '#121314', gloves: '#1b1c1d', weapon: RIFLE }],
  ['crew-15-leila-s-rensen', 'leila-s-rensen', { skin: '#e8c4a6', hair: '#d8b56a', hairStyle: 'braid', headgear: 'hood', gear: '#5b6260',
    jacket: '#4d5650', vest: 'harness', vestColor: '#3a3f3c', accent: '#4fd0f0', insignia: 'pathfinder',
    trousers: '#3a414a', kneepads: true, boots: '#26231f', gloves: '#2a2c2c', weapon: RIFLE }],
  ['crew-16-cal-mercer', 'cal-mercer', { skin: '#c99272', hair: '#7a3b24', hairStyle: 'short', beard: '#6a3a26', headgear: 'goggles', gear: '#c58b2a',
    jacket: '#2c3035', vest: 'yoke', vestColor: '#a07a3a', insignia: 'vehicle', strap: '#4a3a28',
    trousers: '#2c3035', kneepads: true, boots: '#231d18', gloves: '#2a2a2a', weapon: RIFLE }]
];

export const SQUAD_CREW_LIKENESS_V188 = freeze(Object.fromEntries(LOOKS.map(([crewId, slug, look]) => [crewId, {
  crewId, slug, ...look,
  source: { atlas: `/assets/openai/sprites/normalized/npcs/${slug}-locomotion-sheet.png`,
    missionAtlas: `/assets/openai/sprites/normalized/npcs/${slug}-mission-sheet.png`, bible: 'docs/narrative/CAMPAGNE_PRINCIPALE.md' },
  fidelity: 'project-atlas-adaptation',
  // Preserve the four public IDs even when the rig falls back to Canvas.
  slots: { head: `crew.${slug}.head.v188`, torso: `crew.${slug}.torso.v188`, arms: `crew.${slug}.arms.v188`, legs: `crew.${slug}.legs.v188` },
  slotStatus: 'four-adapted-slots-pass19'
}])));

export const SQUAD_CREW_ART_SLOTS_V188 = freeze(Object.values(SQUAD_CREW_LIKENESS_V188).flatMap(entry =>
  Object.entries(entry.slots).map(([part, id]) => {
    const prior = SQUAD_CREW_PROFILES_PASS18[entry.slug][part]?.sheet;
    const sheet = prior || SQUAD_CREW_LIMBS_PASS19[entry.slug][part].sheet;
    return { id, crewId: entry.crewId, part, imageKey: sheet?.imageKey ?? null, path: sheet?.path ?? null,
      status: prior ? 'adapted-art-pass18' : 'adapted-art-pass19', contract: `SQUAD_CREW_SLOT_CONTRACT_V188.${part}` };
  })));

export function squadCrewLikenessV188(member) {
  const id = member?.crewId;
  return typeof id === 'string' && Object.hasOwn(SQUAD_CREW_LIKENESS_V188, id) ? SQUAD_CREW_LIKENESS_V188[id] : null;
}

// —— Small colour and path helpers ——
function shade(hex, amount) {
  const value = parseInt(String(hex).slice(1), 16);
  const channel = shift => Math.max(0, Math.min(255, Math.round(((value >> shift) & 255) * (1 + amount))));
  return `#${[16, 8, 0].map(channel).map(c => c.toString(16).padStart(2, '0')).join('')}`;
}
const OUTLINE = 'rgba(10,12,12,.9)';
function poly(ctx, points, fill, outline = OUTLINE, width = .7) {
  ctx.beginPath(); ctx.moveTo(points[0].x, points[0].y);
  for (const p of points.slice(1)) ctx.lineTo(p.x, p.y);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  if (outline) { ctx.strokeStyle = outline; ctx.lineWidth = width; ctx.stroke(); }
}
function disc(ctx, p, r, fill, outline = null, width = .6) {
  ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(.1, r), 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
  if (outline) { ctx.strokeStyle = outline; ctx.lineWidth = width; ctx.stroke(); }
}
function line(ctx, points, color, width, cap = 'round') {
  ctx.beginPath(); ctx.moveTo(points[0].x, points[0].y);
  for (const p of points.slice(1)) ctx.lineTo(p.x, p.y);
  ctx.strokeStyle = color; ctx.lineWidth = Math.max(.2, width); ctx.lineCap = cap; ctx.lineJoin = 'round'; ctx.stroke();
}
// Shade the existing articulated sleeve and trouser capsules in their own
// moving frame. Flat colour remains available on the lightweight recorder.
function limb(ctx, from, to, width, fill) {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  let cloth = fill;
  if (length > 0 && ctx.createLinearGradient) {
    const k = width / (2 * length), x = (to.y - from.y) * k, y = (from.x - to.x) * k;
    const ramp = ctx.createLinearGradient(from.x - x, from.y - y, from.x + x, from.y + y);
    if (ramp?.addColorStop) {
      ramp.addColorStop(0, shade(fill, -.36));
      ramp.addColorStop(.34, shade(fill, -.1));
      ramp.addColorStop(.39, shade(fill, .1));
      ramp.addColorStop(.74, fill);
      ramp.addColorStop(.92, shade(fill, .3));
      ramp.addColorStop(1, shade(fill, -.12));
      cloth = ramp;
    }
  }
  line(ctx, [from, to], OUTLINE, width + 1.2);
  line(ctx, [from, to], cloth, width);
}
/** Local frame: origin, unit forward (facing side), unit down; p(a, b) in units of `unit`. */
function frame(origin, forward, facing, unit) {
  const length = Math.hypot(forward.x, forward.y) || 1, u = { x: forward.x / length, y: forward.y / length };
  const v = { x: -u.y * facing, y: u.x * facing };
  return (a, b) => ({ x: origin.x + (u.x * a + v.x * b) * unit, y: origin.y + (u.y * a + v.y * b) * unit });
}
const map = (p, list) => list.map(([a, b]) => p(a, b));

// —— Head (slot crew.<slug>.head.v188) ——
export function drawSquadCrewHeadV188(ctx, look, g, used = null) {
  const unit = Math.hypot(g.nose.x - g.ear.x, g.nose.y - g.ear.y);
  if (!(unit > 0)) return false;
  if (drawSquadProfileHeadPass18(ctx, look.slug, g)) {
    if (used) used.head = SQUAD_CREW_PROFILES_PASS18[look.slug].head.sheet.imageKey;
    return true;
  }
  const P = frame(g.ear, { x: g.nose.x - g.ear.x, y: g.nose.y - g.ear.y }, g.facing, unit);
  const skin = look.skin, skinDark = shade(skin, -.28), hair = look.hair;
  // Neck down into the collar.
  poly(ctx, map(P, [[-.2, .35], [.5, .5], [.55, 1.45], [-.3, 1.45]]), skinDark);
  if (look.hairStyle === 'bun' || look.hairStyle === 'braid-bun') disc(ctx, P(-.86, .02), .3 * unit, hair, OUTLINE);
  if (look.hairStyle === 'braid' && look.headgear !== 'hood') line(ctx, map(P, [[-.62, .1], [-.78, .7], [-.74, 1.35]]), hair, .26 * unit);
  // Skull and face profile.
  poly(ctx, map(P, [[-.72, -.25], [-.58, -.95], [.1, -1.16], [.78, -.78], [.92, -.36], [.9, -.2], [1.06, .06], [.9, .18],
    [.94, .3], [.86, .4], [.86, .62], [.55, .78], [.08, .58], [-.22, .42]]), skin);
  // Cheek shading and ear.
  poly(ctx, map(P, [[.1, .1], [.7, .45], [.55, .76], [.1, .58]]), shade(skin, -.12), null);
  disc(ctx, P(0, 0), .17 * unit, skinDark, OUTLINE, .5);
  // Hair.
  const cap = { bun: [[-.74, -.15], [-.62, -.98], [.1, -1.22], [.78, -.82], [.72, -.62], [.2, -.76], [-.05, -.35], [-.32, .22]],
    'braid-bun': [[-.74, -.15], [-.62, -.98], [.1, -1.22], [.8, -.8], [.72, -.6], [.2, -.74], [-.05, -.35], [-.32, .22]],
    braid: [[-.74, -.12], [-.62, -.98], [.1, -1.22], [.78, -.82], [.7, -.62], [.2, -.74], [-.06, -.35], [-.34, .25]],
    short: [[-.74, -.2], [-.6, -.98], [.1, -1.2], [.76, -.84], [.66, -.66], [.2, -.8], [-.1, -.4], [-.3, .05]],
    slick: [[-.76, -.1], [-.62, -1.0], [.12, -1.22], [.8, -.86], [.74, -.7], [.25, -.84], [-.12, -.42], [-.32, .1]],
    swept: [[-.76, -.12], [-.66, -1.02], [.0, -1.3], [.6, -1.3], [.86, -.92], [.74, -.7], [.25, -.84], [-.12, -.42], [-.32, .1]],
    curly: [[-.84, -.1], [-.82, -.82], [-.5, -1.22], [.05, -1.36], [.62, -1.16], [.88, -.78], [.72, -.6], [.2, -.76], [-.12, -.36], [-.36, .22]],
    fade: [[-.6, -.6], [-.5, -1.02], [.12, -1.2], [.74, -.86], [.66, -.7], [.2, -.84], [-.1, -.6]],
    shaved: [[-.66, -.5], [-.54, -.96], [.1, -1.15], [.7, -.84], [.6, -.76], [.12, -.98], [-.4, -.82]] }[look.hairStyle];
  if (cap) poly(ctx, map(P, cap), look.hairStyle === 'shaved' ? shade(skin, -.4) : hair, OUTLINE, .6);
  if (look.hairStyle === 'fade') poly(ctx, map(P, [[-.66, -.55], [-.1, -.6], [-.2, .05], [-.6, -.1]]), shade(skin, -.35), null);
  if (look.hairStyle === 'slick' || look.hairStyle === 'swept') line(ctx, map(P, [[-.4, -.9], [.3, -1.05]]), shade(hair, .6), .08 * unit);
  if (look.hairStyle === 'curly') for (const [a, b] of [[-.6, -1.05], [-.15, -1.28], [.35, -1.24], [.72, -.95]]) disc(ctx, P(a, b), .16 * unit, hair);
  // Eye, brow, mouth.
  disc(ctx, P(.7, -.3), .085 * unit, look.synthetic ? '#9fe8ff' : '#151515');
  line(ctx, map(P, [[.54, -.47], [.86, -.43]]), shade(look.hair, -.2), .09 * unit);
  line(ctx, map(P, [[.74, .3], [.9, .29]]), shade(skin, -.45), .06 * unit);
  // Facial hair.
  if (look.beard) poly(ctx, map(P, [[.12, .1], [.5, .2], [.92, .34], [.88, .64], [.55, .8], [.1, .6]]), look.beard, null);
  if (look.moustache) line(ctx, map(P, [[.7, .2], [.93, .22]]), look.moustache, .13 * unit);
  // Synthetic tells: cold skin is in the palette; add the seam or implant.
  if (look.synthetic === 'seam-collar' || look.synthetic === 'seam-damaged') line(ctx, map(P, [[.0, .62], [.5, .74]]), '#8fa3b8', .06 * unit);
  if (look.synthetic === 'seam-damaged') line(ctx, map(P, [[.36, -.62], [.52, -.38], [.44, -.2]]), '#7d8a99', .07 * unit);
  if (look.synthetic === 'temple-implant') { disc(ctx, P(.3, -.55), .22 * unit, 'rgba(79,208,240,.35)'); disc(ctx, P(.3, -.55), .1 * unit, look.accent); }
  // Headgear.
  const gear = look.gear || '#444', gearDark = shade(gear, -.3);
  if (look.headgear === 'field-cap' || look.headgear === 'patrol-cap') {
    const tall = look.headgear === 'patrol-cap' ? -.12 : 0;
    poly(ctx, map(P, [[-.72, -.48], [-.66, -1.12 + tall], [.66, -1.24 + tall], [.8, -.66]]), gear);
    poly(ctx, map(P, [[.55, -.72], [1.36, -.66], [1.32, -.52], [.62, -.56]]), gearDark);
    line(ctx, map(P, [[-.7, -.56], [.78, -.7]]), gearDark, .08 * unit);
    if (look.accent && look.headgear === 'patrol-cap' && look.insignia === 'medic') disc(ctx, P(.55, -.95), .08 * unit, look.accent);
  } else if (look.headgear === 'helmet') {
    poly(ctx, map(P, [[-.92, -.1], [-.86, -.95], [-.2, -1.42], [.6, -1.3], [.98, -.78], [.92, -.58], [.25, -.6], [-.2, -.2], [-.5, .1]]), gear);
    line(ctx, map(P, [[-.6, -1.12], [.5, -1.16]]), shade(gear, .25), .1 * unit);
  } else if (look.headgear === 'flight-helmet') {
    poly(ctx, map(P, [[-.95, .05], [-.9, -1.0], [-.15, -1.45], [.66, -1.32], [.95, -.86], [.8, -.6], [.2, -.66], [-.18, -.22], [-.45, .25]]), gear);
    poly(ctx, map(P, [[.0, -1.36], [.72, -1.3], [1.06, -.96], [.9, -.86], [.45, -1.06], [.02, -1.14]]), look.visor, OUTLINE, .5);
  } else if (look.headgear === 'goggles') {
    line(ctx, map(P, [[-.72, -.72], [.5, -.92]]), '#262626', .14 * unit);
    poly(ctx, map(P, [[.38, -1.12], [.82, -1.06], [.84, -.82], [.4, -.82]]), '#2b2b2b');
    disc(ctx, P(.64, -.96), .13 * unit, gear);
  } else if (look.headgear === 'hood') {
    poly(ctx, map(P, [[-1.0, .55], [-1.02, -.6], [-.6, -1.25], [.2, -1.38], [.82, -1.0], [.9, -.62], [.62, -.72], [.4, -.42],
      [.2, .2], [.3, .7], [-.4, .9]]), gear);
    line(ctx, map(P, [[.62, -.74], [.4, -.42], [.22, .2]]), gearDark, .1 * unit);
    line(ctx, map(P, [[.5, -.55], [.62, .3]]), look.hair, .18 * unit);
  }
  if (look.headset) {
    disc(ctx, P(0, -.02), .27 * unit, '#1c1d1e', OUTLINE, .5);
    line(ctx, map(P, [[.12, .14], [.55, .48], [.86, .44]]), '#1c1d1e', .07 * unit);
  }
  if (look.earpiece) disc(ctx, P(.04, .04), .11 * unit, '#e6e6e0');
  return true;
}

// —— Torso (slot crew.<slug>.torso.v188) ——
// Frame: b runs along the spine from the belt (0) to the base of the neck (1);
// a runs forward (facing side) in units of the chest depth T.
export function drawSquadCrewTorsoV188(ctx, look, g, used = null) {
  const bottom = g.belt || g.waist, neck = g.neck, spine = { x: neck.x - bottom.x, y: neck.y - bottom.y };
  const height = Math.hypot(spine.x, spine.y);
  if (!(height > 0)) return false;
  if (drawSquadProfileTorsoPass18(ctx, look.slug, g)) {
    if (used) used.torso = SQUAD_CREW_PROFILES_PASS18[look.slug].torso.sheet.imageKey;
    return true;
  }
  const T = 46 * finite(g.scale, .5), f = g.facing < 0 ? -1 : 1;
  const forward = { x: -spine.y / height * f, y: spine.x / height * f };
  const P = (a, b) => ({ x: bottom.x + forward.x * a * T + spine.x * b, y: bottom.y + forward.y * a * T + spine.y * b });
  const jacket = look.jacket, dark = shade(jacket, -.25), light = shade(jacket, .18);
  // Jacket: back, shoulder line, chest, belly down to the belt.
  poly(ctx, map(P, [[-.46, -.04], [-.52, .45], [-.5, .78], [-.34, .98], [-.1, 1.06], [.16, 1.04], [.36, .92], [.5, .7], [.5, .42], [.42, -.04]]), jacket);
  poly(ctx, map(P, [[-.46, -.04], [-.52, .45], [-.5, .78], [-.34, .98], [-.26, .6], [-.24, -.04]]), dark, null);
  line(ctx, map(P, [[.0, .96], [.34, .86]]), light, .06 * T);
  // Vest family.
  const vest = look.vestColor || dark;
  if (look.vest === 'armour') {
    poly(ctx, map(P, [[-.5, .14], [-.52, .5], [-.46, .86], [.38, .86], [.54, .62], [.5, .14]]), vest);
    for (const b of [.34, .58]) line(ctx, map(P, [[-.04, b], [.44, b]]), shade(vest, .5), .05 * T);
    if (look.trim) line(ctx, map(P, [[.38, .86], [.54, .62], [.5, .14]]), look.trim, .07 * T);
  } else if (look.vest === 'harness') {
    line(ctx, map(P, [[.06, 1.0], [.36, .5], [.4, .04]]), vest, .14 * T);
    line(ctx, map(P, [[-.34, .98], [-.4, .04]]), vest, .14 * T);
    poly(ctx, map(P, [[.12, .5], [.48, .5], [.46, .22], [.14, .22]]), vest);
    if (look.trim) line(ctx, map(P, [[-.44, .9], [.42, .86]]), look.trim, .07 * T);
  } else if (look.vest === 'panel') {
    poly(ctx, map(P, [[.0, 1.02], [.34, .9], [.5, .62], [.46, .06], [.04, .06]]), vest);
    line(ctx, map(P, [[.04, 1.0], [.06, .06]]), shade(vest, -.3), .05 * T);
  } else if (look.vest === 'padded') {
    poly(ctx, map(P, [[-.54, .06], [-.56, .5], [-.5, .9], [.42, .92], [.56, .6], [.52, .06]]), vest);
    for (const b of [.3, .55, .78]) line(ctx, map(P, [[-.5, b], [.52, b]]), shade(vest, -.3), .05 * T);
  } else if (look.vest === 'yoke') {
    poly(ctx, map(P, [[-.5, .62], [-.5, .78], [-.34, .98], [-.1, 1.06], [.16, 1.04], [.36, .92], [.5, .7], [.5, .6]]), vest);
  }
  if (look.trim && look.vest !== 'armour' && look.vest !== 'harness') line(ctx, map(P, [[.48, .7], [.44, .06]]), look.trim, .07 * T);
  // Straps and accessories.
  if (look.strap) line(ctx, map(P, [[-.36, .98], [.44, .1]]), look.strap, .1 * T);
  if (look.vest === 'padded' && look.accent) line(ctx, map(P, [[-.4, .95], [.1, .5], [.5, .22]]), look.accent, .08 * T); // det cord
  if (look.accent && (look.insignia === 'recon' || look.synthetic === 'temple-implant' || look.insignia === 'pathfinder'))
    disc(ctx, P(.36, .66), .07 * T, look.accent);
  if (look.insignia === 'smartgunner') for (const b of [.72, .48, .24]) disc(ctx, P(.46, b), .055 * T, look.accent);
  // Collar.
  poly(ctx, map(P, [[-.24, .94], [-.16, 1.14], [.22, 1.12], [.28, .94]]), look.collar || dark);
  if (look.synthetic === 'seam-collar') disc(ctx, P(.24, 1.02), .07 * T, look.accent);
  // Rank and trade marks on the chest [PROPOSÉ shapes].
  if (look.insignia === 'commander') for (const b of [.86, .78]) line(ctx, [P(.16, b), P(.32, b)], '#d6b356', .06 * T, 'butt');
  else if (look.insignia === 'medic') { const c = P(.26, .7); disc(ctx, c, .13 * T, look.patch);
    line(ctx, [P(.26, .62), P(.26, .78)], '#f0f0e8', .05 * T, 'butt'); line(ctx, [P(.18, .7), P(.34, .7)], '#f0f0e8', .05 * T, 'butt'); }
  else if (look.insignia === 'science') disc(ctx, P(.28, .76), .07 * T, '#8fd0c8');
  else if (look.insignia === 'pilot') line(ctx, [P(.08, .74), P(.44, .74)], look.trim, .06 * T);
  // Belt.
  poly(ctx, map(P, [[-.47, .1], [.44, .1], [.43, -.08], [-.46, -.08]]), '#1f1d1a', OUTLINE, .5);
  disc(ctx, P(.32, .01), .05 * T, '#8b8b80');
  return drawSleeveCap(ctx, look, g);
}

function drawSleeveCap(ctx, look, g) {
  const jacket = look.jacket;
  // Near shoulder: the sleeve cap over the near arm, with the shoulder mark.
  const capR = 4.4 * finite(g.scale, .5) / .5;
  disc(ctx, g.near, capR, shade(jacket, -.05), OUTLINE, .6);
  if (look.insignia === 'sergeant') for (const k of [0, 1.4]) line(ctx, [{ x: g.near.x - capR * .6, y: g.near.y - .6 + k },
    { x: g.near.x, y: g.near.y + .6 + k }, { x: g.near.x + capR * .6, y: g.near.y - .6 + k }], '#d9c27a', .7, 'butt');
  else if (look.patch && look.insignia !== 'medic') disc(ctx, { x: g.near.x, y: g.near.y + capR * .2 }, capR * .45, look.patch);
  else if (look.insignia === 'medic') disc(ctx, { x: g.near.x, y: g.near.y + capR * .2 }, capR * .45, look.patch);
  if (look.trim && look.insignia === 'pilot') line(ctx, [{ x: g.near.x - capR * .7, y: g.near.y - capR * .2 }, { x: g.near.x + capR * .7, y: g.near.y - capR * .2 }], look.trim, .8, 'butt');
  return true;
}

// —— Arms (slot crew.<slug>.arms.v188) ——
export function drawSquadCrewArmV188(ctx, look, a, used = null) {
  if (drawSquadSleevePass19(ctx, look.slug, a)) {
    if (used) used.arms = SQUAD_CREW_LIMBS_PASS19[look.slug].arms.sheet.imageKey;
    return true;
  }
  const far = a.side === 'far', cloth = shade(look.jacket, far ? -.26 : -.08);
  if (a.kind === 'hand') {
    const hand = look.gloves ? shade(look.gloves, far ? -.15 : 0) : shade(look.skin, far ? -.15 : 0);
    limb(ctx, a.from, a.to, a.width * .75, hand);
    disc(ctx, a.to, a.width * .45, hand, OUTLINE, .5);
    return true;
  }
  limb(ctx, a.from, a.to, a.width * 1.12, cloth);
  if (a.kind === 'fore') {
    const dx = a.to.x - a.from.x, dy = a.to.y - a.from.y;
    const k = .52 * a.width / Math.max(1, Math.hypot(dx, dy));
    const cuff = t => [-1, 1].map(sign => ({ x: a.from.x + dx * t + sign * k * dy, y: a.from.y + dy * t - sign * k * dx }));
    line(ctx, cuff(.76), shade(cloth, -.62), .23 * a.width, 'butt');
    line(ctx, cuff(.66), shade(cloth, .27), .07 * a.width, 'butt');
  }
  if (a.kind === 'fore' && look.vest === 'panel' && look.jacket === '#e2ddd0') disc(ctx, a.to, a.width * .45, look.vestColor);
  return true;
}

// —— Legs (slot crew.<slug>.legs.v188) ——
export function drawSquadCrewLegsV188(ctx, look, geometry, used = null) {
  if (drawSquadTrousersPass19(ctx, look.slug, geometry)) {
    if (used) used.legs = SQUAD_CREW_LIMBS_PASS19[look.slug].legs.sheet.imageKey;
    return true;
  }
  const { legs, scale = .5 } = geometry;
  const k = finite(scale, .5) / .5;
  for (const side of ['far', 'near']) {
    const leg = legs?.[side];
    if (!leg?.hip || !leg.knee || !leg.ankle) continue;
    const farSide = side === 'far', cloth = shade(look.trousers, farSide ? -.22 : 0), boot = shade(look.boots, farSide ? -.15 : 0);
    limb(ctx, leg.hip, leg.knee, 9.5 * k, cloth);
    limb(ctx, leg.knee, leg.ankle, 7.6 * k, cloth);
    if (!farSide) {
      // Cargo pocket on the near thigh.
      const m = { x: (leg.hip.x + leg.knee.x) / 2, y: (leg.hip.y + leg.knee.y) / 2 };
      poly(ctx, [{ x: m.x - 2.4 * k, y: m.y - 2.6 * k }, { x: m.x + 2.4 * k, y: m.y - 2.6 * k }, { x: m.x + 2.2 * k, y: m.y + 3 * k }, { x: m.x - 2.2 * k, y: m.y + 3 * k }], shade(look.trousers, -.18), OUTLINE, .4);
    }
    if (look.kneepads) disc(ctx, { x: leg.knee.x + (leg.toe && leg.heel ? Math.sign(leg.toe.x - leg.heel.x) : 1) * 1.6 * k, y: leg.knee.y }, 3 * k, shade('#26282a', farSide ? -.2 : 0), OUTLINE, .5);
    // Boot: from just above the ankle to heel and toe on the contact line.
    const heel = leg.heel || { x: leg.ankle.x - 4 * k, y: leg.ankle.y + 5 * k }, toe = leg.toe || { x: leg.ankle.x + 7 * k, y: leg.ankle.y + 5 * k };
    const dir = Math.sign(toe.x - heel.x) || 1, shin = { x: leg.ankle.x - (leg.ankle.x - leg.knee.x) * .3, y: leg.ankle.y - (leg.ankle.y - leg.knee.y) * .3 };
    poly(ctx, [{ x: shin.x - dir * 3.6 * k, y: shin.y }, { x: shin.x + dir * 3.6 * k, y: shin.y }, { x: toe.x - dir * 1.5 * k, y: toe.y - 3.2 * k },
      toe, heel, { x: heel.x, y: heel.y - 2.5 * k }], boot);
    line(ctx, [{ x: heel.x, y: heel.y - .6 * k }, { x: toe.x, y: toe.y - .6 * k }], '#0d0d0d', 1.1 * k, 'butt');
  }
  return true;
}

/** The painter handed to drawPlayerModularRigV126 (`identityV188`). Owner decision Q-M9 (2026-11-29): with
 * `headSight` (the mate holds the M56 on its harness: Sanaa Doyle) the smartgun sight is drawn over the painted head,
 * lowered in front of the eye (missions). Q-M9-b (2026-12-05): `headSightRaised` swings it up above the brow, as the
 * player's aboard — for a hub drawn on the rig. Without `headSight` the painter is the one of before. */
export function squadCrewIdentityPainterV188(look, { headSight = false, headSightRaised = false } = {}) {
  if (!look) return null;
  const images = {};
  return { crewId: look.crewId, slots: look.slots, images, ...(headSight ? { headSightV188: M56_HEAD_SIGHT_SLOT_V188 } : {}),
    drawHead: (ctx, geometry) => {
      const drawn = drawSquadCrewHeadV188(ctx, look, geometry, images);
      if (drawn && headSight) drawSmartgunHeadSightV188(ctx, smartgunHeadSightGeometryV188({ ear: geometry.ear, nose: geometry.nose, facing: geometry.facing }, headSightRaised ? { raised: true } : undefined));
      return drawn;
    },
    drawTorso: (ctx, geometry) => drawSquadCrewTorsoV188(ctx, look, geometry, images),
    sleeveInFront: () => squadSleevesReadyPass19(look.slug),
    drawArm: (ctx, arm) => drawSquadCrewArmV188(ctx, look, arm, images),
    drawLegs: (ctx, legs) => drawSquadCrewLegsV188(ctx, look, legs, images) };
}

/**
 * Owner decision Q-M9-b (2026-12-05) [PROPOSÉ]: aboard the Tantalus, Sanaa Doyle wears her smartgun sight swung up above
 * the brow (raised, as the player's in the hub); in missions it stays lowered in front of the eye (the squad rig above).
 * In the hub she is still drawn from her locomotion atlas (no hub rig yet): the sight is placed from ear and nose points
 * read once from the alpha of that sheet (source pixels, rightward source; ear = nose − 22 px, the headset cup). Frames of
 * another sheet (mission sheet) get no sight. Same switch as the squad rig (`squadRigV188`): off, nothing is drawn and no
 * field is written. Slot `weapon.m56-smartgun.head-sight.v188`, Canvas primitives, no image.
 */
export const HUB_CREW_SMARTGUN_SIGHT_V188 = freeze({ schema: 188, status: 'PROPOSÉ', raised: true,
  crew: { 'crew-07-sanaa-doyle': { atlasId: 'npc.sanaa-doyle.locomotion', cell: 256, earBack: 22, earLift: 1,
    // Nose tip per frame (row-major, 4 × 4), measured on the alpha of sanaa-doyle-locomotion-sheet.png.
    noses: [[134, 45], [136, 45], [136, 46], [135, 45], [151, 50], [159, 43], [154, 51], [152, 50],
      [150, 42], [150, 46], [156, 42], [134, 46], [162, 48], [133, 40], [154, 55], [135, 47]] } } });
/** Q-M9-b: ear, nose and facing of a hub crew member's drawn atlas head (`humanVisualV133` geometry), or null. */
export function hubCrewSmartgunHeadV188(npc, geometry) {
  const entry = HUB_CREW_SMARTGUN_SIGHT_V188.crew[npc?.crewId];
  if (!entry || geometry?.id !== entry.atlasId || !geometry.sprite || !geometry.source || !(geometry.scale > 0)) return null;
  const column = Math.round(geometry.source.x / entry.cell), row = Math.round(geometry.source.y / entry.cell), nose = entry.noses[row * 4 + column];
  if (!nose) return null;
  const k = geometry.scale, flip = Boolean(geometry.flip);
  const at = (x, y) => ({ x: geometry.sprite.x + (flip ? entry.cell - x : x) * k, y: geometry.sprite.y + y * k });
  return { ear: at(nose[0] - entry.earBack, nose[1] - entry.earLift), nose: at(nose[0], nose[1]), facing: flip ? -1 : 1 };
}
/** Q-M9-b: draws Sanaa's raised sight over her drawn hub atlas head; records `npc.headSightV188`. Returns true when drawn. */
export function drawHubCrewSmartgunSightV188(ctx, npc, geometry, { enabled = true } = {}) {
  if (!enabled || !HUB_CREW_SMARTGUN_SIGHT_V188.crew[npc?.crewId]) return false;
  const sight = smartgunHeadSightGeometryV188(hubCrewSmartgunHeadV188(npc, geometry), { raised: true });
  const drawn = Boolean(sight) && drawSmartgunHeadSightV188(ctx, sight);
  npc.headSightV188 = drawn ? { slot: M56_HEAD_SIGHT_SLOT_V188, raised: true, atlasId: geometry.id, eyepiece: { ...sight.eyepiece } } : null;
  return drawn;
}
/**
 * Q-M9-b: the hub's `drawNpcLifeV136` step (deck pass and annex pass) for a crew member who wears the sight. The inherited
 * step runs first (crossfades, door and relay clips draw there and keep no sight); when it draws nothing, the plain atlas
 * cell is drawn here, exactly as the caller's fallback would, then the raised sight over it, and true is returned so the
 * caller does not draw the cell twice. Anyone else, or the squad-rig switch off (`settings.squadRigV188 === false` in the
 * hub's routine context, the save it was started with): the inherited result, untouched.
 */
export function drawHubCrewNpcWithSightV188(hub, ctx, image, npc, geometry, inherited) {
  const drawn = inherited();
  if (drawn || !HUB_CREW_SMARTGUN_SIGHT_V188.crew[npc?.crewId] || hub?.npcRoutineContextV62?.save?.settings?.squadRigV188 === false) return drawn;
  if (!drawHumanAtlasV133(ctx, image, geometry)) return drawn;
  drawHubCrewSmartgunSightV188(ctx, npc, geometry);
  return true;
}
