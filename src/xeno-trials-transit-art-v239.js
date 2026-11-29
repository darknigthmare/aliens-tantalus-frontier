/** Original MIRE transit architecture for the existing Tantalus simulations.
 * Generated with image_gen from the project's containment-deck material/style
 * reference. This is an original adaptation, not a documented franchise set or
 * a claim of 1:1 fidelity. Native V239 stage links alone own passage admission,
 * positions, timing and state; this module only paints their accepted view.
 */
export const XENO_TRIALS_TRANSIT_ART_V239 = Object.freeze({
  path: '/assets/openai/xeno-trials-v239/architecture/mire-transit-frame.png',
  sha256: '8873f24856d1011fda262286cb1dc0f585fa38e8e341c73036c6f5b75f0aa8bf',
  sourceWidth: 1536, sourceHeight: 1024,
  // Crop trims only near-transparent framing; the source PNG is unedited.
  frame: Object.freeze({ x: 65, y: 72, width: 1406, height: 886 }),
  // Measured clear core: no pixel exceeds alpha 2/255 in these source bounds.
  aperture: Object.freeze({ x: 210, y: 240, width: 1115, height: 689 }),
  // Top contact edge of the horizontal sill, not its decorative lower lip.
  // Its first solid central pixel is alpha157 here, then alpha248 at y936.
  thresholdSourceY: 934,
  width: 800, height: 800 * 886 / 1406,
  sourceKind: 'generated-original-mire', canonExact: false,
  styleReference: '/assets/openai/xeno-trials-v205/stages/containment-deck.png'
});
export const XENO_TRIALS_TRANSIT_ASSETS_V239 = Object.freeze([XENO_TRIALS_TRANSIT_ART_V239.path]);

const states = Object.freeze({
  closed: Object.freeze({ color: '#dfb15b', label: 'ACCÈS EN ATTENTE' }),
  ready: Object.freeze({ color: '#83d9b4', label: 'SAS DISPONIBLE' }),
  armed: Object.freeze({ color: '#e9d691', label: 'TRANSIT AUTORISÉ' }),
  transit: Object.freeze({ color: '#a8e9e4', label: 'TRANSFERT' }),
  cooldown: Object.freeze({ color: '#aabac1', label: 'PRESSURISATION' })
});
const imageReady = image => Number.isFinite(image?.naturalWidth) && image.naturalWidth > 0
  && Number.isFinite(image?.naturalHeight) && image.naturalHeight > 0;

/** One optional request per runtime, with stop-safe asynchronous completion.
 * A failed image leaves the existing procedural door available to the caller.
 */
export function createXenoTrialsTransitImagesV239(images, loadImage, alive, onReady = () => {}) {
  let requested = false;
  return () => {
    if (!alive()) return null;
    const image = images.get(XENO_TRIALS_TRANSIT_ART_V239.path);
    if (imageReady(image)) return image;
    if (!requested) {
      requested = true;
      Promise.resolve().then(() => alive() ? loadImage(XENO_TRIALS_TRANSIT_ART_V239.path) : null)
        .then(value => {
          if (!alive() || !imageReady(value)) return;
          images.set(XENO_TRIALS_TRANSIT_ART_V239.path, value); onReady();
        }).catch(() => { /* Optional architecture never blocks native gameplay. */ });
    }
    return null;
  };
}

/** Draw behind the fighters under the ordinary world camera. Width and height
 * bound an aspect-preserving fit, with the sill's top locked to groundY. Its
 * decorative lower lip is embedded below the native floor, behind the actors.
 * There is deliberately no closed panel, full-screen flash or aperture fill.
 * Labels remain on the metal header; reduced motion suppresses lamp pulsing.
 * No arguments are mutated. A bad decoded size is refused instead of applying
 * stale atlas coordinates to an unrelated asset.
 */
export function drawXenoTrialsTransitArtV239(ctx, {
  image, x, groundY, width = XENO_TRIALS_TRANSIT_ART_V239.width,
  height = width * XENO_TRIALS_TRANSIT_ART_V239.frame.height / XENO_TRIALS_TRANSIT_ART_V239.frame.width,
  facing = 1, state = 'closed', label = 'MIRE · TRANSIT', timeMs = 0, reducedMotion = false
} = {}) {
  if (!ctx || !imageReady(image) || image.naturalWidth !== XENO_TRIALS_TRANSIT_ART_V239.sourceWidth
    || image.naturalHeight !== XENO_TRIALS_TRANSIT_ART_V239.sourceHeight
    || ![x, groundY, width, height].every(Number.isFinite) || width <= 0 || height <= 0) return null;
  const frame = XENO_TRIALS_TRANSIT_ART_V239.frame, aperture = XENO_TRIALS_TRANSIT_ART_V239.aperture;
  const fit = Math.min(width / frame.width, height / frame.height);
  const drawnWidth = frame.width * fit, drawnHeight = frame.height * fit;
  const left = -drawnWidth / 2, top = (frame.y - XENO_TRIALS_TRANSIT_ART_V239.thresholdSourceY) * fit;
  const approved = Object.hasOwn(states, state) ? state : 'closed', style = states[approved];
  const light = reducedMotion || approved !== 'armed' ? 1
    : .78 + .22 * Math.sin((Number.isFinite(timeMs) ? timeMs : 0) / 320);
  ctx.save();
  ctx.translate(x, groundY);
  // Mirroring only the hardware never reverses diegetic display lettering.
  ctx.save(); ctx.scale(facing < 0 ? -1 : 1, 1);
  ctx.drawImage(image, frame.x, frame.y, frame.width, frame.height,
    left, top, drawnWidth, drawnHeight);
  ctx.restore();
  // The inset display is measured on the opaque horizontal header.
  const headerX = left + drawnWidth * .40, headerY = top + drawnHeight * .064;
  const headerWidth = drawnWidth * .20, headerHeight = drawnHeight * .063;
  ctx.fillStyle = '#101b1f'; ctx.fillRect(headerX, headerY, headerWidth, headerHeight);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = style.color; ctx.font = `bold ${Math.max(1, drawnWidth * .012)}px monospace`;
  const name = typeof label === 'string' && label.trim() ? label.trim().slice(0, 26) : 'MIRE · TRANSIT';
  ctx.fillText(name, 0, headerY + headerHeight * .33, headerWidth * .94);
  ctx.font = `${Math.max(1, drawnWidth * .0085)}px monospace`;
  ctx.fillText(style.label, 0, headerY + headerHeight * .76, headerWidth * .94);
  ctx.globalAlpha *= light; ctx.fillStyle = style.color;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * drawnWidth * .46, top + drawnHeight * .453,
      Math.max(1, drawnWidth * .006), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  return {
    path: XENO_TRIALS_TRANSIT_ART_V239.path, state: approved,
    left: x + left, top: groundY + top, bottom: groundY + top + drawnHeight,
    width: drawnWidth, height: drawnHeight, groundY,
    thresholdSourceY: XENO_TRIALS_TRANSIT_ART_V239.thresholdSourceY,
    // A conservative transparent rectangle, not a collision or passage volume.
    clearArtBounds: { left: x + left + (aperture.x - frame.x) * fit,
      right: x + left + (aperture.x + aperture.width - frame.x) * fit,
      top: groundY + top + (aperture.y - frame.y) * fit,
      bottom: groundY + top + (aperture.y + aperture.height - frame.y) * fit }
  };
}
