// V188 — the named people of the bible who had no face (§38.3): recruits, specialists taken aboard, the voices of the
// films. Each one is a body of the wardrobe with their own clothes and head, used three ways: a bust beside their lines, a
// standing or walking figure where the story leads them, a figure in the films. No picture is added. Clothes, skin and
// hair are [PROPOSÉ]; Halloran keeps the screen picture she already has.
import { ASPHODELE_ACTOR_IMAGE_LAYOUTS_V188 } from './asphodele-hub-slots-v188.js';
import { dressResidentV188 } from './port-resident-looks-v188.js';
import { missionPersonPictureV188, drawMissionPersonV188, drawWalkingPersonV188, MISSION_PEOPLE_V188, RASK_V188 } from './mission-people-v188.js';

const F = Object.freeze, face = (skin, hair, hairStyle = 'short', more = {}) => F({ headgear: 'none', skin, hair, hairStyle, ...more });
const wear = (outfit, look) => F({ step: null, dx: 0, outfit: `outfit-${outfit}`, look, pose: 'stand' });
const at = (mission, step) => MISSION_PEOPLE_V188[mission].find(person => person.step === step);
const WY = 'wy-expedition-v188', TECH = 'station-technician-v188', CARE = 'medical-tunic-v188', OFFICE = 'company-office-v188';
export const STORY_PEOPLE_V188 = F({
  // — Recruits (§8.3) —
  'mara-voss': wear('refinery-v188', face('#c79676', '#7b3f2a', 'bun')), // orbital yard, « RIVET »
  'nadia-bensaid': wear(CARE, face('#a87553', '#1a1310', 'curly')),
  'jonas-reed': wear('betty-crew-v182', face('#5f4030', '#14100d', 'fade', { beard: '#1a1410' })),
  'jun-seo': wear('fireteam-flightsuit-v165', face('#ddb48f', '#17130f', 'swept')),
  // — Specialists and leaders of the side campaigns —
  'ilse-navarre': wear(WY, face('#e2bfa3', '#a9a39a', 'bun')),
  'marta-oyelaran': wear(TECH, face('#543627', '#15100d', 'braid-bun')),
  'hana-szabo': wear(CARE, face('#e6c5aa', '#5b4636', 'bun')),
  'aurele-moreau': wear(OFFICE, face('#c69a7c', '#3b3029', 'slick', { moustache: '#40342c' })),
  'anselme-viret': at('builders-1-5-viret', 'viret'),
  'asch': at('bench-3-4-asch', 'asch'),
  'halloran': at('bench-3-5-halloran', 'halloran'),
  'rask': RASK_V188,
  'pallas-doctor': wear('medical-isolation-v188', face('#8a5e47', '#1b1411', 'short')),
  'ilan-varga': wear('hadley-colonist-v188', face('#b08a68', '#3b2a1e', 'curly')), // the stowaway, once on the manifest (voyage)
  // — Station Asphodèle, on record —
  'dario-kessler': wear('dark-descent-marine-v186', face('#b98a69', '#2b211b', 'shaved', { beard: '#372a22' })),
  // — Éloïse, a Hyperdyne synthetic joined to a hive: no colour left in the skin or the hair —
  'eloise': wear(CARE, face('#dcdcd2', '#c9c7ba', 'long'))
});
const NAMES = [[/MARA VOSS/, 'mara-voss'], [/BENSAID/, 'nadia-bensaid'], [/JONAS REED/, 'jonas-reed'], [/JUN SEO/, 'jun-seo'], [/NAVARRE/, 'ilse-navarre'], [/OYELARAN/, 'marta-oyelaran'], [/SZABO/, 'hana-szabo'], [/MOREAU/, 'aurele-moreau'], [/VIRET/, 'anselme-viret'], [/^(DR |DOCTEUR )?ASCH$/, 'asch'], [/HALLORAN/, 'halloran'], [/RASK/, 'rask'], [/MEDECIN DE PALLAS|PALLAS RIFT/, 'pallas-doctor'], [/KESSLER/, 'dario-kessler'], [/^ELOISE$/, 'eloise']];
/** The person a speaker's or a giver's name points to, whatever the case, accents or « · RADIO »; null for anybody else. */
export function storyPersonIdV188(name) {
  const clean = String(name || '').split(' · ')[0].normalize('NFD').replace(/\p{M}/gu, '').replace(/«.*$/, '').trim().toUpperCase();
  return clean && NAMES.find(([pattern]) => pattern.test(clean))?.[1] || null;
}
export const getStoryPersonV188 = id => Object.hasOwn(STORY_PEOPLE_V188, id || '') ? STORY_PEOPLE_V188[id] : null;

/** Head and shoulders in a square, on a dim backdrop. False while the pieces load: the caller keeps what it had. */
export function drawStoryBustV188(ctx, id, { x = 0, y = 0, size = 88, facing = 1 } = {}) {
  const own = closeUp(id); if (own === undefined) return false;
  const person = getStoryPersonV188(id), picture = person && !own && missionPersonPictureV188(person, facing); if (!ctx?.drawImage || !picture && !own) return false;
  const k = person.density || 2, crop = 46, left = 75 - crop / 2 + facing * 3, top = 23; // the head stands at y 26 to 41 of the 150 × 128 room
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, size, size); ctx.clip();
  const g = ctx.createLinearGradient?.(0, y, 0, y + size); if (g) { g.addColorStop(0, '#2a363a'); g.addColorStop(1, '#0d1315'); ctx.fillStyle = g; ctx.fillRect(x, y, size, size); }
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; if (own) { const w = own.height * .24; ctx.drawImage(own, own.width * .5 - w * .45, 0, w, w, x, y + size * .06, size, size); ctx.restore(); return true; }
  ctx.drawImage(picture, left * k, top * k, crop * k, crop * k, x, y, size, size); ctx.restore(); return true;
}
/** A small canvas with the bust of the person whose name opens a dialogue title, to set beside the text; null for the crew or the port. */
export function storySpeakerCanvasV188(document, title) {
  const id = storyPersonIdV188(title), canvas = id && document?.createElement?.('canvas'), ctx = canvas?.getContext?.('2d'); if (!ctx) return null;
  canvas.width = canvas.height = 192; canvas.dataset.storyBustV188 = id; canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, { width: '96px', height: '96px', float: 'left', margin: '4px 14px 8px 0', border: '1px solid rgba(131,213,161,.6)', borderRadius: '3px' });
  let tries = 0; const paint = () => { if (!drawStoryBustV188(ctx, id, { size: 192 }) && (tries += 1) < 40) setTimeout(paint, 150); }; paint(); return canvas;
}
// — Close to the lens (films, dialogues): a painted inhabitant of the project in this person's own colours —
const dye = (base, hair, skin, top, legs) => F({ base, hair, skin, top, legs, cap: false });
const PAINTED = F({
  'mara-voss': dye('merchant', '#8a4a30', '#c79676', '#8a4a22', '#4a3f38'), 'nadia-bensaid': dye('merchant', '#1f1713', '#a87553', '#a9bab8', '#5f8a84'),
  'jonas-reed': dye('technician', '#1a1512', '#5f4030', '#6e4434', '#5e5138'), 'jun-seo': dye('technician', '#1c1713', '#ddb48f', '#3b3e44', '#34363c'),
  'ilse-navarre': dye('merchant', '#a9a39a', '#e2bfa3', '#454d55', '#363b41'), 'marta-oyelaran': dye('merchant', '#1a1411', '#543627', '#2f6a68', '#2c5654'),
  'hana-szabo': dye('merchant', '#5b4636', '#e6c5aa', '#a9bab8', '#5f8a84'), 'aurele-moreau': dye('technician', '#3b3029', '#c69a7c', '#4d566a', '#2c3142'),
  'anselme-viret': dye('technician', '#8b8780', '#d6b196', '#3a4148', '#2f3338'), asch: dye('technician', '#b9b4aa', '#dcbb9f', '#4d566a', '#2c3142'),
  rask: dye('technician', '#4a4038', '#c99f80', '#454d55', '#363b41'), eloise: dye('merchant', '#c9c7ba', '#dcdcd2', '#a9aca4', '#7d827d')
});
const painted = new Map(), sheets = new Map();
/** drawImage arguments of the dyed figure for one source rectangle, or null (the figure is then drawn as painted). */
export function storyPaintedV188(id, image, rect) {
  const entry = Object.hasOwn(PAINTED, id || '') ? PAINTED[id] : null; if (!entry || typeof document === 'undefined') return null;
  if (!painted.has(id)) { let canvas = null;
    try { canvas = document.createElement('canvas'); [canvas.width, canvas.height] = [rect[2], rect[3]]; const c = canvas.getContext('2d', { willReadFrequently: true }); c.drawImage(image, ...rect, 0, 0, rect[2], rect[3]);
      const px = c.getImageData(0, 0, canvas.width, canvas.height); dressResidentV188(px.data, canvas.width, canvas.height, entry); c.putImageData(px, 0, 0); } catch { canvas = null; }
    painted.set(id, canvas); }
  const canvas = painted.get(id); return canvas ? [canvas, 0, 0, canvas.width, canvas.height] : null;
}
/** The dyed figure for a bust; loads its sheet once. undefined: still loading; null: nobody painted. */
function closeUp(id) {
  if (!Object.hasOwn(PAINTED, id || '') || typeof Image === 'undefined') return null; if (painted.has(id)) return painted.get(id);
  const slot = `asph-npc-${PAINTED[id].base}`; let image = sheets.get(slot); if (!image) { image = new Image(); image.src = `/assets/asphodele/v188/${slot}.png`; sheets.set(slot, image); }
  if (!image.complete) return undefined; if (!image.naturalWidth) return null;
  storyPaintedV188(id, image, ASPHODELE_ACTOR_IMAGE_LAYOUTS_V188[slot].frames[0].rect); return painted.get(id);
}
// — In the missions: who is led has their own figure, whatever the mission calls their step —
const LED = F({ 'synth-2-4-oyelaran:marta': 'marta-oyelaran', 'fever-1-5-moreau:moreau': 'aurele-moreau', 'fever-1-5-moreau:moreau2': 'aurele-moreau', 'fever-2-3-szabo:szabo': 'hana-szabo' });
const pace = new WeakMap();
/** One led person: walks by the distance covered, stands otherwise. False when it is an ordinary civilian or still loading. */
export function drawLedStoryPersonV188(ctx, missionId, follower, { feetY, time = 0, reduced = false }) {
  const id = LED[`${missionId}:${follower.step}`]; if (!id) return false;
  const last = pace.get(follower) || { x: follower.x, walked: 0 }; last.walked += Math.min(20, Math.abs(follower.x - last.x)); last.x = follower.x; pace.set(follower, last);
  const options = { x: follower.x, feetY, facing: follower.facing || 1, reduced };
  return follower.moving ? drawWalkingPersonV188(ctx, STORY_PEOPLE_V188[id], { ...options, walked: last.walked }) : drawMissionPersonV188(ctx, STORY_PEOPLE_V188[id], { ...options, time });
}
export const drawStoryPersonV188 = (ctx, id, options) => { const person = getStoryPersonV188(id); return Boolean(person) && drawMissionPersonV188(ctx, person, options); };
