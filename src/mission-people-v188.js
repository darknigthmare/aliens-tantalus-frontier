// V188 — the people one talks to in the missions. « Parler à Asch », « S'agenouiller près de Viret »: the step had its
// post and its sentence, but nobody stood there. Each of them is now the modular body of the wardrobe (own clothes, own
// head), painted once to a small canvas when the place comes near, then drawn from it. No image is added, nothing
// collides, no rule changes. Clothes and faces are [PROPOSÉ], except the characters of the works, adapted from what the
// works show of them (Burke, Aliens, 1986; Axel and Kuhlman, Alien: Isolation, 2014).
import { normalizePlayerAppearanceV126, PLAYER_APPEARANCE_PRESETS_ALL_V165 } from './player-appearance-v126.js';
import { resolvePlayerBodyRigV125 } from './player-body-rig-v125.js';
import { resolvePlayerModularRigV126, drawPlayerModularRigV126 } from './player-modular-rig-v126.js';
import { resolvePlayerLocomotionRigV129 } from './player-locomotion-rig-v129.js';
import { PLAYER_COLONIAL_LEG_DEFINITIONS_V129 } from './player-colonial-art-v129.js';
import { PLAYER_COSTUME_LEG_DEFINITIONS_V165 } from './player-costume-parts-v165.js';
import { WeaponImageCacheV125, weaponImageReadyV125 } from './weapon-image-cache-v125.js';
import { resolveHeldWeaponProfileV125 } from './held-weapon-profiles-v125.js';
import { getHeldWeaponPoseV125, drawHeldWeaponV125 } from './held-weapon-renderer-v125.js';
import { personaHeadV188 } from './squad-crew-likeness-v188.js';

const F = Object.freeze;
const face = (skin, hair, hairStyle = 'short', more = {}) => F({ headgear: 'none', skin, hair, hairStyle, ...more });
/**
 * step: the step beside which the person stands; dx: pixels from its post; pose: stand, crouch or lie;
 * holds: a tool turned weapon, held down along the leg (pipe, wrench, axe) — bible §38.6, shapes [PROPOSÉ];
 * armed: the id of a weapon of the arsenal, shouldered as a marine holds it;
 * until: the last phase in which the person is still there (default: the phase of the step), shown from the first one.
 */
const one = (step, dx, outfit, look, more = {}) => F({ step, dx, outfit: `outfit-${outfit}`, look, pose: 'stand', ...more });
const WY = 'wy-expedition-v188', COLONY = 'hadley-colonist-v188', REFINERY = 'refinery-v188', TECH = 'station-technician-v188', OFFICE = 'company-office-v188', CARE = 'medical-tunic-v188', JOE = 'working-joe-uniform-v165';
const VIRET = face('#d6b196', '#8b8780', 'swept'), MOTHER = face('#b98560', '#1f1511', 'long'), PLASTIC = face('#cfc9bd', '#b9b3a6', 'shaved');
export const MISSION_PEOPLE_V188 = F({
  // — « Les Bâtisseurs » —
  'builders-1-1-camp': F([one('miner', 46, 'crucible-salvager-v188', face('#a9805f', '#3a2c22', 'short', { beard: '#4a3a2c' }))]),
  'builders-1-3-ampoules': F([one('renner', 44, 'crucible-salvager-v188', face('#c9b7a0', '#5c4630'), { pose: 'crouch', gone: 'renner' })]), // what comes out of him takes his place
  'builders-1-5-viret': F([one('viret', 62, WY, VIRET), one('viret', 96, TECH, face('#7d5b47', '#1d1713', 'bun')), one('viret', -40, TECH, face('#dcb497', '#7a4a2a'))]),
  'builders-a-viret2': F([one('viret', 52, WY, VIRET, { pose: 'lie', until: 'back' })]),
  // — « Fièvre noire » —
  'fever-1-1-pluie': F([one('door', 56, COLONY, face('#b98a68', '#2a2019', 'short', { beard: '#3a2c22' }), { holds: 'pipe' }), one('door', 98, REFINERY, face('#dcb497', '#6a4527', 'long'), { holds: 'axe' })]),
  'fever-a-foreuse': F([one('driller', 44, REFINERY, face('#b9a68f', '#6f6a62', 'shaved', { beard: '#77716a' }), { pose: 'crouch', until: 'back' })]),
  'fever-a-maternite': F([one('mother-found', 50, COLONY, MOTHER, { pose: 'crouch' }), one('mother', 26, COLONY, MOTHER)]),
  // — « Le banc d'essai » —
  'bench-3-4-asch': F([one('asch', 48, OFFICE, face('#dcbb9f', '#b9b4aa', 'slick'))]),
  'bench-3-5-halloran': F([one('halloran', 6, OFFICE, face('#e0bea4', '#6f665c', 'swept'))]),
  // — « Synthétiques » —
  'synth-1-4-sel-blanc': F([one('colons', 50, COLONY, face('#c79a7a', '#c9c5bb', 'short', { beard: '#cfcbc2' }), { holds: 'axe' }), one('colons', 136, REFINERY, face('#6e4a38', '#15100d', 'bun'), { holds: 'wrench' }), one('colons', 168, COLONY, face('#dcb497', '#8a5230'), { holds: 'pipe' })]),
  'synth-2-1-arrimage': F([one('desk', 44, JOE, PLASTIC, { until: 'back' })]),
  'synth-a-joe': F([one('three-found', 46, JOE, PLASTIC)]),
  'synth-a-bishop': F([one('bishop', 30, 'bishop-utility-v165', face('#e4e8ec', '#1b2230', 'slick'))]),
  // — Archives and world missions —
  'mire-fidele-acheron-3': F([one('burke', 50, OFFICE, face('#e0b99c', '#4a3022', 'curly'))]),
  'mire-fidele-sevastopol-1': F([one('axel', 50, 'fireteam-nostromo-jacket-v165', face('#d2a98b', '#2e241d', 'short', { beard: '#33271f' }))]),
  'mire-fidele-sevastopol-2': F([one('kuhlman', 52, CARE, face('#d8b296', '#6b655d', 'swept'))]),
  'active-gateway-1': F([one('lawyer', 48, OFFICE, face('#a87a5c', '#1c1512', 'bun'))])
});

/** Captain Tobiah Rask, in the return scenes of « La Saison des Reines ». */
export const RASK_V188 = one(null, 0, WY, face('#c99f80', '#4a4038', 'short', { beard: '#5b5046' }));

/** Grue's two salvagers and the three technicians the Tantalus sends, on Asphodèle station. */
export const STATION_PEOPLE_V188 = F({
  salvagers: F([one(null, 0, 'crucible-salvager-v188', face('#b98f6d', '#2c211a', 'short', { beard: '#3b2d23' })), one(null, 0, 'crucible-salvager-v188', face('#6b4735', '#17110e', 'bun'))]),
  armedSalvagers: F([one(null, 0, 'crucible-salvager-v188', face('#b98f6d', '#2c211a', 'short', { beard: '#3b2d23' }), { armed: 'weapon-007-m37a2-pump-shotgun' }), one(null, 0, 'crucible-salvager-v188', face('#6b4735', '#17110e', 'bun'), { armed: 'weapon-007-m37a2-pump-shotgun' })]), // the dock, once Grue has given her word
  technicians: F([one(null, 0, TECH, face('#dcb497', '#6a4527', 'swept')), one(null, 0, TECH, face('#84594a', '#1a1310', 'long')), one(null, 0, TECH, face('#c9a07f', '#55524c', 'shaved', { beard: '#6b665e' }))])
});

const PORT = 'port-rain-v188';
/** People who stand about in the levels, by trade: the miners and the foreman of Gorge-Seize, colonists of Port-Méridien. */
export const TOWNSPEOPLE_V188 = F({
  miners: F([one(null, 0, REFINERY, face('#b98a68', '#2a2019', 'short', { beard: '#3a2c22' })), one(null, 0, REFINERY, face('#7a5544', '#17110e', 'bun')), one(null, 0, 'crucible-salvager-v188', face('#d6ab8c', '#7a4c2c', 'swept'))]),
  foreman: F([one(null, 0, REFINERY, face('#a87c5e', '#8d8981', 'shaved', { beard: '#96928a' }))]),
  colonists: F([one(null, 0, PORT, face('#dcb497', '#6a4527', 'long')), one(null, 0, COLONY, face('#7d5846', '#19120e', 'short')), one(null, 0, PORT, face('#c39a7c', '#a5a19a', 'swept', { beard: '#aca8a0' })), one(null, 0, COLONY, face('#e0bea4', '#8f5a30', 'bun')), one(null, 0, PORT, face('#96694f', '#241a14', 'curly')), one(null, 0, COLONY, face('#cfa585', '#4b3a2c', 'slick'), { holds: 'wrench' })])
});
/** Stands or crouches one of them; false while the picture is not there (the caller keeps its former figure). */
export function drawTownspersonV188(ctx, group, index, { pose = 'stand', ...at } = {}) {
  const people = TOWNSPEOPLE_V188[group], person = people[Math.abs(Math.floor(Number(index) || 0)) % people.length];
  return drawMissionPersonV188(ctx, pose === 'stand' ? person : { ...person, pose }, at);
}

const LEGS = F({ ...PLAYER_COLONIAL_LEG_DEFINITIONS_V129, ...PLAYER_COSTUME_LEG_DEFINITIONS_V165 });
const W = 44, H = 92, ROOM = F({ w: 150, h: 128, foot: 118, density: 2 });
const outfits = new Map(PLAYER_APPEARANCE_PRESETS_ALL_V165.map(preset => [preset.id, preset]));
export const missionPersonOutfitV188 = person => outfits.get(person.outfit) || null;
const painted = new Map(); // one entry per person and side: { canvas } once painted, { images, cache } while loading
const WALK = F({ speed: 95, stride: 55.5, frames: 8 }) /* pixels covered by one full walk cycle at this height */;
const keyOf = (person, facing, step) => `${person.outfit}|${person.look.skin}|${person.look.hair}|${person.look.hairStyle}|${person.look.beard || ''}|${person.pose === 'crouch' ? 'crouch' : 'stand'}|${facing}|${step ?? ""}|${person.density || ""}|${person.armed || ""}`;

/** The painted person, or null while the pieces load. The pieces are released as soon as the canvas holds them. */
export function missionPersonPictureV188(person, facing = 1, step = null) { // step: one of the eight pictures of a walk, null standing
  const key = keyOf(person, facing, step); let entry = painted.get(key);
  if (entry?.canvas) return entry.canvas;
  if (entry?.failed || typeof document === 'undefined') return null;
  if (!entry) { const images = new Map(); painted.set(key, entry = { images, cache: new WeaponImageCacheV125({ imageStore: images, maxImages: 24 }) }); }
  try {
    const appearance = normalizePlayerAppearanceV126({ schema: 126, slots: missionPersonOutfitV188(person)?.slots }), { images, cache } = entry;
    const actor = { x: -W / 2, y: -H, w: W, h: H, vx: step === null ? 0 : WALK.speed * facing, vy: 0, facing, grounded: true, crouching: person.pose === 'crouch', alive: true, health: 100, maxHealth: 100, ...(step === null ? {} : { weaponRigMotionV125: { distance: (step / WALK.frames + 2) * WALK.stride } }) };
    const base = resolvePlayerBodyRigV125({ actor, surface: 'mission', images, timeSeconds: 0, reducedMotion: true });
    const rig = resolvePlayerLocomotionRigV129({ actor, bodyRig: base, appearance, images, legDefinitions: LEGS });
    const modular = resolvePlayerModularRigV126({ bodyRig: rig.bodyRig, appearance, images });
    let waiting = false;
    for (const asset of [...(rig.bodyRig?.requiredAssets || []), ...(rig.requiredAssets || []), ...(modular.requiredAssets || [])])
      if (!weaponImageReadyV125(images.get(asset.imageKey), asset)) { cache.ensure(asset); waiting = true; }
    const profile = person.armed ? resolveHeldWeaponProfileV125({ id: person.armed }) : null, gun = profile && images.get(profile.imageKey);
    if (profile && !weaponImageReadyV125(gun, profile)) { cache.ensure(profile); waiting = true; }
    if (waiting) return null;
    const weaponPose = profile ? getHeldWeaponPoseV125({ actor, descriptor: { id: person.armed }, bodyRig: rig.bodyRig, surface: 'mission', timeSeconds: 0, reducedMotion: true }) : null;
    const canvas = document.createElement('canvas'), k = person.density || ROOM.density; canvas.width = ROOM.w * k; canvas.height = ROOM.h * k;
    const c = canvas.getContext('2d'); c.scale(k, k); c.translate(ROOM.w / 2, ROOM.foot);
    const render = drawPlayerModularRigV126(c, { bodyRig: rig.bodyRig, appearance, images, identityV188: personaHeadV188(person.look), ...(weaponPose ? { weaponPose, drawWeapon: () => drawHeldWeaponV125(c, gun, weaponPose) } : {}) });
    painted.set(key, render.drawn ? { canvas } : { failed: render.reason || true }); images.clear();
    return render.drawn ? canvas : null;
  } catch (error) { painted.set(key, { failed: String(error?.message || error) }); return null; }
}
export const missionPeopleStatusV188 = () => [...painted].map(([key, entry]) => ({ key, ready: Boolean(entry.canvas), failed: entry.failed || null }));

/** The same person walking: the picture of the moment, or the standing one while it loads. Returns false without any. */
export function drawWalkingPersonV188(ctx, person, { x, feetY, facing = 1, walked = 0, reduced = false }) {
  const step = reduced ? null : Math.floor(((walked / WALK.stride) % 1 + 1) % 1 * WALK.frames), picture = missionPersonPictureV188(person, facing, step) || missionPersonPictureV188(person, facing); if (!picture) return false;
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.beginPath(); ctx.ellipse(x, feetY - 1, 20, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.drawImage(picture, x - ROOM.w / 2, feetY - ROOM.foot, ROOM.w, ROOM.h); ctx.restore(); return true;
}
const TOOL_HAND = F({ x: -4.2, y: -32.5 });
/** The tool in the near hand (picture units, facing right): shaft behind the closed fingers, head low and forward. */
function drawHeldToolV188(ctx, holds, facing) {
  const long = holds === 'wrench' ? 19 : 27, bar = (w, tone) => { ctx.strokeStyle = tone; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(0, long); ctx.stroke(); };
  ctx.save(); ctx.scale(facing < 0 ? -1 : 1, 1); ctx.translate(TOOL_HAND.x, TOOL_HAND.y); ctx.rotate(-.42); ctx.lineCap = 'round';
  bar(3.6, '#14171a'); bar(2.3, holds === 'axe' ? '#6d4b2c' : '#6f787c'); ctx.globalAlpha = .6; ctx.translate(-.6, 0); bar(.7, holds === 'axe' ? '#a87b4d' : '#b9c2c4'); ctx.translate(.6, 0); ctx.globalAlpha = 1;
  ctx.fillStyle = holds === 'axe' ? '#8d2f28' : '#6f787c'; ctx.strokeStyle = '#14171a'; ctx.lineWidth = .8; ctx.beginPath();
  if (holds === 'axe') { ctx.moveTo(-3, long - 7); ctx.lineTo(9, long - 10); ctx.quadraticCurveTo(12, long - 4, 9, long + 2); ctx.lineTo(-3, long - 1); } else if (holds === 'wrench') { ctx.moveTo(-3, long - 3); ctx.lineTo(3, long - 3); ctx.lineTo(5, long + 5); ctx.lineTo(1.6, long + 6); ctx.lineTo(1.2, long + 1); ctx.lineTo(-1.2, long + 1); ctx.lineTo(-1.6, long + 6); ctx.lineTo(-5, long + 5); } else { ctx.rect(-2.6, long - 3, 5.2, 5); }
  ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
}
/** One person on the ground at x: soft shadow, slow breath above the belt. Returns false while the picture is not there. */
export function drawMissionPersonV188(ctx, person, { x, feetY, facing = 1, time = 0, reduced = false, scale = 1 } = {}) {
  const picture = missionPersonPictureV188(person, facing); if (!picture) return false;
  const k = person.density || ROOM.density, breath = reduced ? 0 : Math.sin(time * 1.5 + x) * .45, waist = 64, lying = person.pose === 'lie';
  ctx.save();
  try {
    ctx.translate(x, feetY); ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.beginPath(); ctx.ellipse(0, -1, lying ? 46 : 20, lying ? 5 : 4, 0, 0, Math.PI * 2); ctx.fill();
    if (lying) { ctx.translate(facing * 44, -13); ctx.rotate(-facing * Math.PI / 2); ctx.drawImage(picture, -ROOM.w / 2, -ROOM.foot, ROOM.w, ROOM.h); return true; }
    ctx.drawImage(picture, 0, waist * k, ROOM.w * k, (ROOM.h - waist) * k, -ROOM.w / 2, waist - ROOM.foot, ROOM.w, ROOM.h - waist);
    ctx.drawImage(picture, 0, 0, ROOM.w * k, waist * k, -ROOM.w / 2, -ROOM.foot + breath, ROOM.w, waist + .6 - breath);
    if (person.holds && person.pose === 'stand') {
      drawHeldToolV188(ctx, person.holds, facing); const hx = facing * TOOL_HAND.x, hy = TOOL_HAND.y; // then the fingers again, over the shaft
      ctx.beginPath(); ctx.ellipse(hx, hy - .4, 2.9, 2.7, 0, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(picture, -ROOM.w / 2, -ROOM.foot, ROOM.w, ROOM.h);
    }
    return true;
  } finally { ctx.restore(); }
}

/** Who stands where, now: pure, from the mission's own steps and progress. `place(at)` gives the x of a deck fraction. */
export function missionPeopleNowV188(spec, { phaseIndex = 0, done = [], place, playerX = 0 } = {}) {
  const people = Object.hasOwn(MISSION_PEOPLE_V188, spec?.id || '') ? MISSION_PEOPLE_V188[spec.id] : [], now = [];
  for (const person of people) {
    const home = spec.phases.findIndex(phase => phase.steps.some(step => step.key === person.step)); if (home < 0) continue;
    const last = person.until ? spec.phases.findIndex(phase => phase.id === person.until) : home;
    const twice = people.some(other => other !== person && other.look === person.look && other.step !== person.step); // the same person seen at two steps
    if (phaseIndex > last || person.gone && done.includes(person.gone) || twice && phaseIndex !== home) continue;
    const step = spec.phases[home].steps.find(entry => entry.key === person.step), x = place(step.at) + person.dx;
    now.push({ person, x, facing: playerX < x ? -1 : 1 });
  }
  return now;
}
