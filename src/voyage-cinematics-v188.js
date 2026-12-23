// V188 spec 015 — the jump sequence (owner decision of 2026-11-23): the walk to the pods, hypersleep, the
// departure, the crossing and the wake. Full the first time (or always, setting « séquence de saut complète »),
// short afterwards, always skippable. The sequences join `CINEMATICS_V188` and play through the same Canvas
// player as every other cinematic. The ship reuses its project PNG and the lower
// pod chassis has V190 art; all native motion, overlays and primitive fallbacks remain.
// Cryo shots reuse the existing hub room picture. Captions read the trip from
// the player's context (`context.voyage`). Lines [PROPOSÉ] (bible §13.8). No story-player import here.
import { drawCinemaSleeperV188, drawCinemaSpaceV188, drawCinemaTantalusV188 } from './cinema-plates-v188.js';
import { drawBodyV188, drawTantalusGlyphV188 } from './star-map-view-v188.js';
import { voyageArtImageV190, drawVoyageShipV190, drawVoyagePodBaseV190 } from './voyage-art-v190.js';
import { voyageCanopyImageV191, drawVoyageCanopyRimV191 } from './voyage-canopy-art-v191.js';
export { resetVoyageArtFailuresV190 } from './voyage-art-v190.js';

const t = (fr, en) => Object.freeze({ fr, en });
const shot = (seconds, scene, caption, detail) => Object.freeze({ seconds, kind: 'voyage-shot', scene, caption, detail });
const CRYO_ROOM = '/assets/openai/hub/rooms/command-cryo.png';

// Each shot has a fixed caption and a trip line (`detail`) filled from the context when the jump plays.
const CAPTIONS = Object.freeze({
  walk: t('TANTALUS · BAIE CRYOGÉNIQUE', 'TANTALUS · CRYO BAY'), sleep: t('HYPERSOMMEIL · ARGOS PREND LA VEILLE', 'HYPERSLEEP · ARGOS TAKES THE WATCH'),
  departure: t('DÉPART', 'DEPARTURE'), crossing: t('TRAVERSÉE', 'CROSSING'), wake: t('ARRIVÉE', 'ARRIVAL'), alarm: t('RÉVEIL EN COURS DE ROUTE', 'MID-ROUTE WAKE')
});
const DETAILS = Object.freeze({
  walk: t('ORBITE DE {origin}', 'ORBIT OF {origin}'), departure: t('{origin} · JOUR {depart}', '{origin} · DAY {depart}'),
  crossing: t('{ly} ANNÉES-LUMIÈRE · {days} JOURS', '{ly} LIGHT-YEARS · {days} DAYS'), wake: t('{destination} · JOUR {arrive}', '{destination} · DAY {arrive}'),
  alarm: t('JOUR {spent} DU TRAJET', 'DAY {spent} OF THE TRIP')
});
export const VOYAGE_CINEMATICS_V188 = Object.freeze({
  // Full sequence (≈ 34 s).
  'cin-voyage-full': Object.freeze({ id: 'cin-voyage-full', title: t('Le saut', 'The jump'), music: null, shots: Object.freeze([
    shot(7, 'pods-walk', CAPTIONS.walk, DETAILS.walk), shot(6, 'hypersleep', CAPTIONS.sleep), shot(7, 'departure', CAPTIONS.departure, DETAILS.departure),
    shot(8, 'crossing', CAPTIONS.crossing, DETAILS.crossing), shot(6, 'wake', CAPTIONS.wake, DETAILS.wake)]) }),
  // Short sequence (≈ 8 s).
  'cin-voyage-short': Object.freeze({ id: 'cin-voyage-short', title: t('Le saut (court)', 'The jump (short)'), music: null, shots: Object.freeze([
    shot(4, 'crossing', CAPTIONS.crossing, DETAILS.crossing), shot(4, 'wake', CAPTIONS.wake, DETAILS.wake)]) }),
  // The first half of a trip cut by a mid-route wake (≈ 10 s).
  'cin-voyage-wake': Object.freeze({ id: 'cin-voyage-wake', title: t('Réveil en cours de route', 'Mid-route wake'), music: null, shots: Object.freeze([
    shot(3, 'hypersleep', CAPTIONS.sleep), shot(3, 'crossing', CAPTIONS.crossing, DETAILS.crossing), shot(4, 'alarm-wake', CAPTIONS.alarm, DETAILS.alarm)]) })
});
export const VOYAGE_CINEMATIC_IDS_V188 = Object.freeze(Object.keys(VOYAGE_CINEMATICS_V188));
/** Stable native shot IDs; V190 supplies presentation for the ship and lower pod body. */
export const VOYAGE_CINEMATIC_SLOTS_V188 = Object.freeze({
  'pods-walk': 'voyage-cin-pods-walk', hypersleep: 'voyage-cin-hypersleep', departure: 'voyage-cin-departure', crossing: 'voyage-cin-crossing',
  wake: 'voyage-cin-wake', 'alarm-wake': 'voyage-cin-alarm-wake'
});
/** Eager sources remain the historical cryo room only. V190 art is requested by
 * the exact phase when drawn. Null means « not a voyage cinematic ». */
export const voyageCinematicSourcesV188 = id => VOYAGE_CINEMATICS_V188[id] ? [CRYO_ROOM] : null;
/** The values the captions need, from the trip. */
export function voyageCinematicContextV188({ originName = '', destinationName = '', ly = 0, days = 0, departDay = 1, arriveDay = 1, spentDays = 0, origin = null, destination = null } = {}) {
  return { voyage: { origin: originName, destination: destinationName, ly, days, depart: departDay, arrive: arriveDay, spent: spentDays, originWorld: origin, destinationWorld: destination } };
}

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const fill = (text, values) => String(text).replace(/\{(\w+)\}/g, (_, key) => String(values?.[key] ?? '—'));
const ready = image => image?.complete && image.naturalWidth > 0;
function cryoBay(ctx, images, W, H, dim = .45) {
  const image = images?.[CRYO_ROOM];
  if (ready(image)) { const scale = Math.max(W / image.naturalWidth, H / image.naturalHeight), w = image.naturalWidth * scale, h = image.naturalHeight * scale; ctx.drawImage(image, (W - w) / 2, (H - h) * .8, w, h); }
  else { ctx.fillStyle = '#0a1418'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#132228'; ctx.fillRect(0, H * .72, W, H * .28);
    ctx.strokeStyle = '#27414a'; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) ctx.strokeRect(120 + i * 180, H * .34, 130, H * .36); }
  ctx.fillStyle = `rgba(2,8,10,${dim})`; ctx.fillRect(0, 0, W, H);
}
function pod(ctx, x, y, w, h, lid, glow, base, canopy, images) { // a pod seen from the side: bed, canopy hinged at the head
  ctx.save(); ctx.translate(x, y);
  if (!drawVoyagePodBaseV190(ctx, base, 0, 0, w, h)) { ctx.fillStyle = '#1c2c32'; ctx.fillRect(0, h * .55, w, h * .45); }
  ctx.fillStyle = glow; ctx.fillRect(w * .04, h * .5, w * .92, h * .08);
  if (!drawCinemaSleeperV188(ctx, images, w * .1, h * .56, w * .8)) { ctx.fillStyle = '#c9d2cc'; ctx.beginPath(); ctx.ellipse(w * .2, h * .46, h * .12, h * .1, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(w * .28, h * .4, w * .5, h * .12); } // sleeper
  ctx.translate(w * .02, h * .5); ctx.rotate(-lid * 1.1);
  ctx.strokeStyle = 'rgba(190,230,240,.8)'; ctx.fillStyle = 'rgba(150,210,225,.18)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(w * .1, -h * .5, w * .5, -h * .5); ctx.quadraticCurveTo(w * .9, -h * .5, w * .96, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  drawVoyageCanopyRimV191(ctx, canopy, w);
  ctx.restore();
}
function streaks(ctx, W, H, time, speed) {
  for (let i = 0; i < 160; i++) {
    const a = (i * 2.39996) % (Math.PI * 2), base = ((i * 53) % 400) / 400, r = ((base + time * speed * (0.4 + (i % 7) / 10)) % 1) * Math.max(W, H) * .75;
    const x = W / 2 + Math.cos(a) * r, y = H / 2 + Math.sin(a) * r, len = 6 + r * .12 * speed;
    ctx.strokeStyle = `rgba(210,230,255,${clamp(r / 300, .1, .8)})`; ctx.lineWidth = 1 + (i % 3 === 0 ? 1 : 0);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); ctx.stroke();
  }
}

/** Draws one `voyage-shot`; returns false for any other kind (the caller keeps its own path). */
export function drawVoyageShotV188(ctx, current, { images = {}, ImageCtor = globalThis.Image, local = 0, progress = 0, lang = 'fr', reducedMotion = false, caption = () => {}, context = {}, W = 1280, H = 720 } = {}) {
  if (current?.kind !== 'voyage-shot') return false;
  const p = reducedMotion ? .5 : clamp(progress, 0, 1), time = reducedMotion ? 0 : local, trip = context?.voyage || {};
  const art = voyageArtImageV190(images, current.scene, ImageCtor);
  const canopy = voyageCanopyImageV191(images, current.scene, ImageCtor);
  switch (current.scene) {
    case 'pods-walk': { // the crew walks to the pods
      cryoBay(ctx, images, W, H, .35);
      for (let i = 0; i < 4; i++) { const x = -80 + p * (W * .55) - i * 120, bob = Math.sin(time * 6 + i) * 4; ctx.fillStyle = '#05090b';
        ctx.beginPath(); ctx.ellipse(x, H * .5 + bob, 16, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(x - 20, H * .53 + bob, 40, 96); ctx.fillRect(x - 18, H * .66 + bob, 14, 76); ctx.fillRect(x + 4, H * .66 + bob, 14, 76); }
      break;
    }
    case 'hypersleep': { // the canopy closes, frost spreads
      cryoBay(ctx, images, W, H, .6);
      pod(ctx, W * .2, H * .32, W * .6, H * .46, 1 - p, 'rgba(120,220,240,.55)', art, canopy, images);
      ctx.fillStyle = `rgba(220,240,250,${.25 * p})`; for (let i = 0; i < 90; i++) ctx.fillRect(W * .22 + (i * 97) % (W * .56), H * .34 + (i * 61) % (H * .22), 3, 3);
      break;
    }
    case 'departure': { // the Tantalus leaves the orbit of its world
      if (!drawCinemaSpaceV188(ctx, images)) { ctx.fillStyle = '#02060a'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(230,240,255,.7)'; for (let i = 0; i < 180; i++) ctx.fillRect((i * 7919) % W, (i * 6271) % H, 1, 1); }
      if (trip.originWorld) drawBodyV188(ctx, trip.originWorld, W * .22 - p * 120, H * .95 + p * 80, H * .62);
      const x = W * .3 + p * p * W * .6, y = H * .42 - p * 60;
      if (drawCinemaTantalusV188(ctx, images, x, y, 420 - p * 90, .35 + p * .6)) break;
      ctx.fillStyle = `rgba(141,240,176,${.25 + p * .5})`; ctx.fillRect(x - 150 - p * 220, y - 5, 110 + p * 220, 10); // drive plume
      if (!drawVoyageShipV190(ctx, art, x, y, 3.2)) drawTantalusGlyphV188(ctx, x, y, 3.2);
      break;
    }
    case 'crossing': { // days pass between two stars
      ctx.fillStyle = '#010308'; ctx.fillRect(0, 0, W, H); streaks(ctx, W, H, time, reducedMotion ? 0 : 1);
      if (!drawCinemaTantalusV188(ctx, images, W / 2, H / 2, 380, .8) && !drawVoyageShipV190(ctx, art, W / 2, H / 2, 2.2)) drawTantalusGlyphV188(ctx, W / 2, H / 2, 2.2);
      const days = Math.max(0, Number(trip.days) || 0), counted = Math.round(days * p);
      ctx.fillStyle = '#8df0b0'; ctx.font = '600 30px monospace'; ctx.textAlign = 'center';
      ctx.fillText(lang === 'en' ? `DAY ${counted} / ${days}` : `JOUR ${counted} / ${days}`, W / 2, H * .72); ctx.textAlign = 'left';
      break;
    }
    case 'wake': case 'alarm-wake': { // the canopy opens; warm light, or amber alarm
      const alarm = current.scene === 'alarm-wake';
      cryoBay(ctx, images, W, H, alarm ? .5 : .5 - p * .3);
      if (!alarm && trip.destinationWorld) { ctx.save(); ctx.globalAlpha = .35 + p * .4; drawBodyV188(ctx, trip.destinationWorld, W * .84, H * .2, H * .14); ctx.restore(); }
      pod(ctx, W * .2, H * .32, W * .6, H * .46, p, alarm ? 'rgba(227,198,111,.7)' : 'rgba(255,214,160,.6)', art, canopy, images);
      if (alarm && (reducedMotion || Math.floor(time * 2) % 2 === 0)) { ctx.fillStyle = 'rgba(227,160,60,.16)'; ctx.fillRect(0, 0, W, H); }
      break;
    }
    default: return false;
  }
  const language = lang === 'en' ? 'en' : 'fr';
  if (current.caption) caption(current.caption[language], 656);
  if (current.detail && context?.voyage) caption(fill(current.detail[language], trip), 60); // the trip line, in the upper band
  return true;
}
