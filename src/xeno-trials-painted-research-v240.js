// Native image-generation PNG, retained without raster edits. Local frame
// geometry separates the four painted poses; no other identity can borrow them.
const freeze = value => Object.freeze(value);
export const XENO_TRIALS_PAINTED_RESEARCH_REFERENCES_V240 = freeze([
  freeze({ fighterId: 'mire-v209-neomorph', url: 'https://avp.fandom.com/wiki/Neomorph', work: 'Alien: Covenant (2017)',
    role: 'adult identity, organic tail and absence of a separate extendable inner mouth', access: 'search-index-only' }),
  freeze({ fighterId: 'mire-v209-neomorph', url: 'https://andrei_szasz.artstation.com/projects/nGnN4', work: 'Alien: Covenant (2017) · MPC',
    role: 'credited adult model anatomy and proportion work', access: 'page-opened' }),
  freeze({ fighterId: 'mire-v209-neomorph', url: 'https://damz.artstation.com/projects/6043x', work: 'Alien: Covenant (2017) · MPC',
    role: 'adult sculpt and production model reference', access: 'page-opened' }),
  freeze({ fighterId: 'mire-v209-neomorph', url: 'https://www.avpgalaxy.net/alien-movies/alien-life-cycle/neomorph/', work: 'Alien: Covenant (2017)',
    role: 'film adult versus toy/concept dorsal-spine distinction', access: 'search-index-only' }),
  freeze({ fighterId: 'prowler', url: 'https://avp.fandom.com/wiki/Prowler', work: 'Aliens: Fireteam Elite (2021)',
    role: 'red-black quadruped identity and small head crest', access: 'search-index-only' }),
  freeze({ fighterId: 'prowler', url: 'https://www.prime1studio.com/alf-prowler/CMALFE-01S.html', work: 'Aliens: Fireteam Elite (2021)',
    role: 'licensed reference, segmented red carapace, animal stance and blade tail', access: 'page-opened' }),
  freeze({ fighterId: 'prowler', url: 'https://store.necaonline.com/products/aliens-fireteam-elite-7-scale-action-figure-prowler-alien',
    work: 'Aliens: Fireteam Elite (2021)', role: 'licensed edition-specific figure reference', access: 'page-opened' }),
  freeze({ fighterId: 'spitter', url: 'https://avp.fandom.com/wiki/Spitter_(Ranger)', work: 'Aliens: Colonial Marines (2013)',
    role: 'Ranger/Spitter edition identity and broad head crest', access: 'search-index-only' }),
  freeze({ fighterId: 'spitter', url: 'https://icon-ninja.artstation.com/projects/oOoGew', work: 'Aliens: Colonial Marines (2013)',
    role: 'Kale Menges credited Spitter concept; concept is not final-model certification', access: 'page-opened' }),
  freeze({ fighterId: 'spitter', url: 'https://www.sideshow.com/collectibles/aliens-colonial-marines-alien-spitter-square-enix-902145',
    work: 'Aliens: Colonial Marines (2013)', role: 'licensed Square Enix edition reference', access: 'page-opened' })
]);

// Source rectangles use atlas coordinates. Bounds and support pivots use local
// rectangle coordinates. Stature is deliberately constant within each atlas:
// the upright victory pose must not be resized to match a crouched guard/low.
const atlas = (subject, frames) => frames.map(([kind, sourceRect, alphaBounds, rootX, rootY]) => freeze({
  ...subject, kind, variant: null, sourceWidth: 1254, sourceHeight: 1254,
  sourceRect: freeze(sourceRect), alphaBounds: freeze(alphaBounds), rootX, rootY,
  sourceFacing: 1, referenceStature: subject.statureHeight,
  alphaThreshold: 32, visualRevision: 240, canonExact: false,
  sourceStatus: 'generated-project-adaptation', visualAcceptance: 'pending-in-game-review'
}));
export const XENO_TRIALS_PAINTED_RESEARCH_V240 = freeze([
  ...atlas({ fighterId: 'mire-v209-neomorph', profileId: 'castes-film_neomorph_2017',
    path: '/assets/openai/xeno-trials-v240/research/neomorph-presentation-atlas-v240.png',
    sha256: 'ac040a692c81182c55b7cdbc3b0f9903b6c3ce088e4c17c2ee961a1d69a6b280',
    statureHeight: 526, sourceWork: 'Alien: Covenant (2017) · adult Neomorph, project adaptation',
    sourceStylePath: '/assets/user/castes-v87/film_neomorph_2017.png',
    sourceStyleSha256: '0b1670263a48fb16f17e83adc3a3608eacba9f1f146818466e99f9cf1d4c1f84' }, [
  ['select', [0, 0, 585, 570], [17, 25, 515, 551], 335, 550],
  ['intro', [585, 70, 669, 500], [19, 58, 656, 480], 320, 479],
  ['victory', [0, 570, 600, 684], [17, 16, 597, 655], 350, 654],
  ['guard', [600, 680, 654, 574], [7, 44, 620, 545], 350, 544]
  ]),
  ...atlas({ fighterId: 'prowler', profileId: 'castes-game_afe_prowler',
    path: '/assets/openai/xeno-trials-v240/research/prowler-presentation-atlas-v240.png',
    sha256: '74602166e619f55233e7d641b8cf7f7bfa938fb1b4cb68c7f47ad79aa9df4258',
    statureHeight: 501, sourceWork: 'Aliens: Fireteam Elite (2021) · Prowler, project adaptation',
    sourceStylePath: '/assets/user/castes-v87/game_afe_prowler.png',
    sourceStyleSha256: '48edd1af2710048a065433b9e2c8dc20a03b05bc0a46a47394704f3a0c8bd544' }, [
    ['select', [0, 0, 627, 627], [15, 64, 607, 565], 400, 564],
    ['intro', [627, 0, 627, 627], [15, 110, 612, 558], 420, 557],
    ['victory', [0, 627, 627, 627], [34, 74, 602, 560], 400, 559],
    ['low', [627, 627, 627, 627], [19, 149, 603, 535], 400, 534]
  ]),
  ...atlas({ fighterId: 'spitter', profileId: 'castes-game_acm_spitter',
    path: '/assets/openai/xeno-trials-v240/research/spitter-presentation-atlas-v240.png',
    sha256: 'f635c6de54e353174dd6c946a4529a6c146984ae6fe417d162421231d8566592',
    statureHeight: 571, sourceWork: 'Aliens: Colonial Marines (2013) · Spitter/Ranger, project adaptation',
    sourceStylePath: '/assets/user/castes-v87/game_acm_spitter.png',
    sourceStyleSha256: 'c281ad7c020999e2796af1c904be45c028bd8643e45bfc45b93edaf5ba4642c7' }, [
    ['select', [0, 0, 627, 627], [31, 12, 552, 583], 365, 582],
    ['intro', [627, 0, 627, 627], [36, 49, 607, 582], 390, 581],
    ['victory', [0, 627, 627, 627], [35, 17, 582, 601], 350, 600],
    ['low', [627, 627, 627, 627], [12, 161, 611, 600], 395, 599]
  ])
]);

export function getXenoTrialsPaintedResearchPlateV240(kind, fighterId, variant = null) {
  return XENO_TRIALS_PAINTED_RESEARCH_V240.find(plate => plate.kind === kind
    && plate.fighterId === fighterId && plate.variant === variant) || null;
}

export function getXenoTrialsPaintedResearchAssetsV240(fighterId = null, variant = null) {
  const plates = fighterId == null ? XENO_TRIALS_PAINTED_RESEARCH_V240
    : XENO_TRIALS_PAINTED_RESEARCH_V240.filter(plate => plate.fighterId === fighterId && plate.variant === variant);
  return [...new Set(plates.map(plate => plate.path))];
}

export function getXenoTrialsPaintedResearchEnvelopeV240(plate, height, facing = 1) {
  if (!XENO_TRIALS_PAINTED_RESEARCH_V240.includes(plate) || !(Number.isFinite(height) && height > 0)
    || ![-1, 1].includes(facing)) return null;
  const scale = height / plate.statureHeight, flip = facing === plate.sourceFacing ? 1 : -1;
  const [left, top, right, bottom] = plate.alphaBounds;
  const a = (left - plate.rootX) * scale * flip, b = (right - plate.rootX) * scale * flip;
  return { scale, flip, left: Math.min(a, b), right: Math.max(a, b),
    top: (plate.rootY - top) * scale, bottom: (bottom - plate.rootY) * scale,
    rootX: plate.rootX, rootY: plate.rootY, sourceRect: plate.sourceRect,
    sourceWidth: plate.sourceWidth, sourceHeight: plate.sourceHeight };
}

/** All source rectangles are explicit: drawing a plate never includes its
 * neighbours. The caller owns state admission, world height and floor origin. */
export function drawXenoTrialsPaintedResearchV240(context, image, plate,
  { x, y, height, facing = 1, alpha = 1 } = {}) {
  const layout = getXenoTrialsPaintedResearchEnvelopeV240(plate, height, facing);
  if (!layout || !context || !image || image.complete === false
    || image.naturalWidth !== plate.sourceWidth || image.naturalHeight !== plate.sourceHeight
    || ![x, y, alpha].every(Number.isFinite) || alpha < 0 || alpha > 1) return false;
  const [sx, sy, width, sourceHeight] = plate.sourceRect;
  context.save();
  try {
    context.translate(x, y);
    context.scale(layout.flip, 1);
    context.globalAlpha = (Number.isFinite(context.globalAlpha) ? context.globalAlpha : 1) * alpha;
    context.drawImage(image, sx, sy, width, sourceHeight,
      -plate.rootX * layout.scale, -plate.rootY * layout.scale, width * layout.scale, sourceHeight * layout.scale);
  } finally { context.restore(); }
  return true;
}
