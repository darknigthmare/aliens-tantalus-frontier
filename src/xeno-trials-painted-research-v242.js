// Four unchanged native PNGs for already recruited identities. Attack names
// project existing MIRE controls; they do not grant new franchise abilities.
const freeze = Object.freeze;
const neutral = (path, sha256, width = 1536, height = 1024, facing = 1) => freeze({
  path, sha256, width, height, rect: freeze([0, 0, width, height]), facing
});
const refs = entries => freeze(entries.map(([url, role, access]) => freeze({ url, role, access })));

export const XENO_TRIALS_PAINTED_RESEARCH_REFERENCES_V242 = freeze({
  'stalker-arcade': refs([
    ['https://scrollboss.illmosis.net/sprites.php?game=avp', 'Capcom 1994 Stalker sprite identity; registry purple/gold palette remains a project interpretation', 'opened-image-download-blocked'],
    ['https://www.spriters-resource.com/arcade/alienvspredator/', 'Edition-specific Stalker sprite catalogue, separate from other arcade castes', 'search-index']
  ]),
  'mire-v209-blight': refs([
    ['https://www.aliensfireteamelite.com/en/community/pathogen-deep-dive-an-exhilarating-new-story/', 'Primary Cold Iron Pathogen 2022 identity and official gameplay anatomy', 'opened-official-image-viewed'],
    ['https://www.aliensfireteamelite.com/images/uploads/2667899f22dfb1fad4d7924488543e91.jpg', 'Official pale flesh and orange open crest photograph used as an image input', 'downloaded-viewed']
  ]),
  gorilla: refs([
    ['https://necaonline.com/2016/12/closer-look-aliens-series-10-kenner-tribute-action-figures/', 'NECA Series 10 Kenner Tribute edition already pinned by the neutral registry', 'access-blocked'],
    ['https://www.actionfigureinsider.com/closer-look-at-necas-aliens-series-10-kenner-tribute-action-figures/', 'Manufacturer announcement reproduced with Series 10 sculpt and edition context', 'opened']
  ]),
  rhino: refs([
    ['https://necaonline.com/2019/10/aliens-7-scale-action-figure-rhino-alien-kenner-tribute/', 'First orange/black NECA Kenner Tribute Rhino edition pinned by the neutral registry', 'access-blocked'],
    ['https://www.actionfigureinsider.com/neca_toys-7-scale-action-figure-rhino-alien-kenner-tribute/', 'Manufacturer 2019 announcement reproduced; distinct from the later alternate palette', 'opened']
  ])
});

const limitations = freeze([
  'reference-guided-project-adaptation-not-certified-one-to-one',
  'neutral-source-pins-project-identity-not-canonical-accuracy',
  'four-static-key-drawings-not-a-complete-animation',
  'existing-native-controls-only-no-new-power-or-hitbox'
]);
function atlas(subject, frames) {
  return frames.map(([key, kind, action, phase, rect, bounds, rootX, rootY, supports]) => freeze({
    ...subject, id: `${subject.key}-${key}-v242`, variant: null, kind,
    ...(action ? { action, phase } : {}),
    sourceWidth: 1254, sourceHeight: 1254, sourceRect: freeze(rect), alphaBounds: freeze(bounds), rootX, rootY,
    supports: freeze(supports.map(point => freeze(point))), alphaThreshold: 32,
    referenceStature: subject.statureHeight, canonExact: false, visualRevision: 242,
    sourceStatus: 'native-generated-project-adaptation', visualAcceptance: 'pending-in-game-review',
    references: XENO_TRIALS_PAINTED_RESEARCH_REFERENCES_V242[subject.fighterId], limitations
  }));
}

export const XENO_TRIALS_PAINTED_RESEARCH_FRAMES_V242 = freeze([
  ...atlas({ key: 'stalker', fighterId: 'stalker-arcade', profileId: 'castes-game_avp_capcom_stalker',
    path: '/assets/openai/xeno-trials-v242/research/stalker-light-atlas-v242.png',
    sha256: 'ecc10d854b1a8df31ea0078326f76864cb2d58743d17400e2c4ef88e30517c89',
    sourceFacing: 1, statureHeight: 482, sourceWork: 'Alien vs. Predator — Capcom (1994), Stalker · project palette',
    referenceSource: neutral('/assets/user/castes-v87/game_avp_capcom_stalker.png',
      'e1e4fd52067a1d69b170935855f21ed6f38686fed8804c890bb961c67d6e5ad7') }, [
    ['light-windup', 'pose', 'light', 'windup', [0, 0, 620, 600], [62, 97, 517, 526], 345, 524, [[281, 524], [420, 524]]],
    ['light-contact', 'pose', 'light', 'contact', [620, 0, 634, 600], [31, 94, 594, 526], 325, 524, [[256, 524], [398, 524]]],
    ['light-recovery', 'pose', 'light', 'recovery', [0, 600, 620, 654], [54, 124, 514, 573], 350, 571, [[285, 571], [427, 571]]],
    ['select', 'select', null, null, [620, 600, 634, 654], [24, 92, 518, 574], 325, 572, [[261, 572]]]
  ]),
  ...atlas({ key: 'blight', fighterId: 'mire-v209-blight', profileId: 'castes-game_pathogen_blight',
    path: '/assets/openai/xeno-trials-v242/research/blight-light-atlas-v242.png',
    sha256: '4a085ad7682c6de0697e297fb1f5031a0756ea6a26b0a5ad3f820a153792b8c8',
    sourceFacing: 1, statureHeight: 463, sourceWork: 'Aliens: Fireteam Elite — Pathogen (2022), Blight',
    referenceSource: neutral('/assets/user/castes-v87/game_pathogen_blight.png',
      '0a8080a14a63f942bea16b811e0d3050e37c2b71fc89a9d57e75955da66d9a3f'),
    continuityPath: '/assets/openai/xeno-trials-v241/research/blight-combat-atlas-v241.png' }, [
    ['light-windup', 'pose', 'light', 'windup', [0, 0, 600, 600], [39, 90, 561, 495], 300, 494, [[44, 494]]],
    ['light-contact', 'pose', 'light', 'contact', [600, 0, 654, 600], [33, 133, 625, 493], 300, 491, [[37, 491], [316, 491]]],
    ['light-recovery', 'pose', 'light', 'recovery', [0, 600, 600, 654], [46, 102, 557, 517], 300, 516, [[50, 516]]],
    ['anti-air-contact', 'pose', 'anti-air', 'contact', [600, 600, 654, 654], [28, 53, 627, 516], 300, 514, [[32, 514], [361, 514]]]
  ]),
  ...atlas({ key: 'gorilla', fighterId: 'gorilla', profileId: 'pose-v94-kenner-gorilla',
    path: '/assets/openai/xeno-trials-v242/research/gorilla-low-atlas-v242.png',
    sha256: 'f3ee6b0234cbb74cd0ecb52ac46c076b9d7efa48388f75d0bfd35b702416ace8',
    sourceFacing: 1, statureHeight: 521, sourceWork: 'NECA Aliens Series 10 · Kenner Tribute Gorilla Alien (2016)',
    referenceSource: neutral('/assets/openai/sprites/static-enemy-v94/kenner-gorilla-neca.png',
      'c91b539cebeb76fd69ac39ef5c9966166584a45f8a51a064c09a7306d54f4685', 1254, 1254) }, [
    ['low-windup', 'pose', 'low', 'windup', [0, 0, 610, 620], [25, 51, 564, 567], 315, 565, [[469, 565]]],
    ['low-contact', 'pose', 'low', 'contact', [610, 0, 644, 620], [28, 149, 613, 553], 300, 551, [[97, 551], [122, 551]]],
    ['low-recovery', 'pose', 'low', 'recovery', [0, 620, 610, 634], [30, 78, 555, 556], 300, 554, [[124, 554]]],
    ['select', 'select', null, null, [610, 620, 644, 634], [36, 41, 597, 562], 315, 560, [[160, 560], [182, 560]]]
  ]),
  ...atlas({ key: 'rhino', fighterId: 'rhino', profileId: 'pose-v94-kenner-rhino',
    path: '/assets/openai/xeno-trials-v242/research/rhino-low-atlas-v242.png',
    sha256: '1d0ba6ae1ff1013786b59d0190cb3a8aca9fb7387f84c1ccf4f6242632fe55d6',
    sourceFacing: -1, statureHeight: 427, sourceWork: 'NECA Aliens · Kenner Tribute Rhino Alien, first orange/black edition (2019 announcement)',
    referenceSource: neutral('/assets/openai/sprites/static-enemy-v94/kenner-rhino-neca.png',
      '056cff7c33e15760ea867185dba4228542eabc291328034d40246589180e7ce8', 1310, 1201, -1) }, [
    ['low-windup', 'pose', 'low', 'windup', [0, 0, 615, 620], [30, 170, 605, 533], 330, 531, [[316, 531]]],
    ['low-contact', 'pose', 'low', 'contact', [615, 0, 639, 620], [9, 243, 623, 534], 330, 532, [[155, 532], [390, 532]]],
    ['low-recovery', 'pose', 'low', 'recovery', [0, 620, 630, 634], [25, 182, 608, 537], 330, 536, [[329, 536]]],
    ['select', 'select', null, null, [630, 620, 624, 634], [29, 111, 608, 538], 330, 536, [[303, 536]]]
  ])
]);
