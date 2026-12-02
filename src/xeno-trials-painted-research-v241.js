// Four independent native tool PNGs. No raster edits or alternate-identity
// fallback. Attack keys describe existing MIRE controls, not franchise powers.
const freeze = Object.freeze;
const neutral = (path, sha256) => freeze({ path, sha256, width: 1536, height: 1024,
  rect: freeze([0, 0, 1536, 1024]), facing: 1 });
const references = entries => freeze(entries.map(([url, role, access]) => freeze({ url, role, access })));

export const XENO_TRIALS_PAINTED_RESEARCH_REFERENCES_V241 = freeze({
  'mire-v209-neomorph': references([
    ['https://avp.fandom.com/wiki/Neomorph', 'Adult identity and organic anatomy; film/toy distinction', 'search-index'],
    ['https://andrei_szasz.artstation.com/projects/nGnN4', 'MPC credited adult anatomy and proportion work', 'opened'],
    ['https://www.avpgalaxy.net/alien-movies/alien-life-cycle/neomorph/', 'Final film adult versus early toy/concept dorsal spikes', 'search-index']
  ]),
  prowler: references([
    ['https://avp.fandom.com/wiki/Prowler', 'Fireteam Elite red-black quadruped identity and head crest', 'search-index'],
    ['https://www.prime1studio.com/alf-prowler/CMALFE-01S.html', 'Licensed reference: segmented red carapace, animal stance and bladed tail', 'opened']
  ]),
  spitter: references([
    ['https://avp.fandom.com/wiki/Spitter_(Ranger)', 'Colonial Marines Ranger/Spitter broad head crest identity', 'search-index'],
    ['https://icon-ninja.artstation.com/projects/oOoGew', 'Kale Menges Spitter concept; not final-model certification', 'opened'],
    ['https://www.sideshow.com/collectibles/aliens-colonial-marines-alien-spitter-square-enix-902145', 'Licensed Square Enix Colonial Marines edition reference retained from V240', 'opened-v240']
  ]),
  'mire-v209-blight': references([
    ['https://www.aliensfireteamelite.com/en/community/pathogen-deep-dive-an-exhilarating-new-story/', 'Primary Cold Iron Pathogen 2022 Blight identity; no extra move admitted', 'opened'],
    ['https://www.aliensfireteamelite.com/en/community/afe-pathogen-announce/', 'Primary edition and expansion announcement', 'search-index']
  ])
});

const limitations = freeze([
  'generated-project-adaptation-not-certified-one-to-one',
  'project-neutral-is-style-and-identity-input-not-canon-proof',
  'static-key-drawings-not-complete-animation',
  'native-low-and-anti-air-attacks-not-new-franchise-abilities'
]);
function atlas(subject, frames) {
  return frames.map(([id, kind, action, phase, rect, bounds, rootX, rootY, supports]) => freeze({
    ...subject, id: `${subject.key}-${id}-v241`, variant: null, kind,
    ...(action ? { action, phase } : {}),
    sourceWidth: 1254, sourceHeight: 1254, sourceRect: freeze(rect), alphaBounds: freeze(bounds), rootX, rootY,
    supports: freeze(supports.map(point => freeze(point))), sourceFacing: 1, alphaThreshold: 32,
    referenceStature: subject.statureHeight, canonExact: false, visualRevision: 241,
    sourceStatus: 'native-generated-project-adaptation', visualAcceptance: 'pending-in-game-review',
    references: XENO_TRIALS_PAINTED_RESEARCH_REFERENCES_V241[subject.fighterId], limitations
  }));
}

export const XENO_TRIALS_PAINTED_RESEARCH_FRAMES_V241 = freeze([
  ...atlas({ key: 'neomorph', fighterId: 'mire-v209-neomorph', profileId: 'castes-film_neomorph_2017',
    path: '/assets/openai/xeno-trials-v241/research/neomorph-combat-atlas-v241.png',
    sha256: '0a9b59bdd9f8fc2e0f575757491755c20e96c9085e50c9919b58e5f7b62477e7',
    statureHeight: 526, sourceWork: 'Alien: Covenant (2017) · adult Neomorph',
    referenceSource: neutral('/assets/user/castes-v87/film_neomorph_2017.png',
      '0b1670263a48fb16f17e83adc3a3608eacba9f1f146818466e99f9cf1d4c1f84'),
    continuityPath: '/assets/openai/xeno-trials-v240/research/neomorph-presentation-atlas-v240.png' }, [
    ['low-windup', 'pose', 'low', 'windup', [0, 0, 590, 600], [27, 170, 547, 526], 340, 525, [[227, 525]]],
    ['low-contact', 'pose', 'low', 'contact', [600, 0, 654, 600], [23, 188, 640, 526], 345, 525, [[180, 524]]],
    ['low-recovery', 'pose', 'low', 'recovery', [0, 600, 590, 654], [33, 195, 526, 577], 330, 576, [[211, 576]]],
    ['anti-air-contact', 'pose', 'anti-air', 'contact', [600, 600, 654, 654], [16, 57, 626, 583], 330, 582, [[136, 581], [211, 581]]]
  ]),
  ...atlas({ key: 'prowler', fighterId: 'prowler', profileId: 'castes-game_afe_prowler',
    path: '/assets/openai/xeno-trials-v241/research/prowler-combat-atlas-v241.png',
    sha256: '34bff067a52256bd2212010beb79c477c41b981c4f52c1a082af02e238f8d1d8',
    statureHeight: 501, sourceWork: 'Aliens: Fireteam Elite (2021) · Prowler',
    referenceSource: neutral('/assets/user/castes-v87/game_afe_prowler.png',
      '48edd1af2710048a065433b9e2c8dc20a03b05bc0a46a47394704f3a0c8bd544'),
    continuityPath: '/assets/openai/xeno-trials-v240/research/prowler-presentation-atlas-v240.png' }, [
    ['low-windup', 'pose', 'low', 'windup', [0, 0, 627, 627], [19, 123, 605, 541], 400, 540, [[124, 539]]],
    ['low-contact', 'pose', 'low', 'contact', [627, 0, 627, 627], [9, 139, 611, 546], 405, 545, [[340, 544], [573, 544]]],
    ['low-recovery', 'pose', 'low', 'recovery', [0, 627, 627, 627], [32, 92, 598, 524], 400, 523, [[110, 523]]],
    ['anti-air-contact', 'pose', 'anti-air', 'contact', [627, 627, 627, 627], [4, 62, 614, 527], 400, 526, [[393, 526]]]
  ]),
  ...atlas({ key: 'spitter', fighterId: 'spitter', profileId: 'castes-game_acm_spitter',
    path: '/assets/openai/xeno-trials-v241/research/spitter-combat-atlas-v241.png',
    sha256: 'd2e93aed89a9457d5351ac0fadf7c5b6c60ddcd94a613f826173f8301d504923',
    statureHeight: 571, sourceWork: 'Aliens: Colonial Marines (2013) · Spitter/Ranger',
    referenceSource: neutral('/assets/user/castes-v87/game_acm_spitter.png',
      'c281ad7c020999e2796af1c904be45c028bd8643e45bfc45b93edaf5ba4642c7'),
    continuityPath: '/assets/openai/xeno-trials-v240/research/spitter-presentation-atlas-v240.png' }, [
    ['low-windup', 'pose', 'low', 'windup', [0, 0, 627, 627], [13, 106, 582, 550], 365, 549, [[132, 548], [164, 548]]],
    ['low-contact', 'pose', 'low', 'contact', [627, 0, 627, 627], [7, 101, 612, 550], 375, 549, [[131, 548], [163, 548]]],
    ['low-recovery', 'pose', 'low', 'recovery', [0, 627, 627, 627], [17, 92, 570, 574], 365, 573, [[199, 573]]],
    ['anti-air-contact', 'pose', 'anti-air', 'contact', [627, 627, 627, 627], [4, 44, 618, 574], 365, 573, [[131, 572], [163, 572]]]
  ]),
  ...atlas({ key: 'blight', fighterId: 'mire-v209-blight', profileId: 'castes-game_pathogen_blight',
    path: '/assets/openai/xeno-trials-v241/research/blight-combat-atlas-v241.png',
    sha256: 'a2d240ffe21fbc19d971babbedc3f1ac4847170d1d651d5ee1f24fe5c8bee0f3',
    statureHeight: 514, sourceWork: 'Aliens: Fireteam Elite — Pathogen (2022) · Blight',
    referenceSource: neutral('/assets/user/castes-v87/game_pathogen_blight.png',
      '0a8080a14a63f942bea16b811e0d3050e37c2b71fc89a9d57e75955da66d9a3f') }, [
    ['select', 'select', null, null, [0, 0, 620, 580], [25, 38, 587, 552], 310, 551, [[224, 550], [229, 550]]],
    ['intro', 'intro', null, null, [630, 0, 624, 580], [8, 120, 609, 547], 310, 546, [[335, 545]]],
    ['victory', 'victory', null, null, [0, 600, 660, 654], [21, 24, 645, 594], 330, 593, [[22, 592], [332, 592]]],
    ['guard', 'guard', null, null, [660, 600, 594, 654], [11, 93, 534, 590], 300, 589, [[309, 589]]]
  ])
]);
