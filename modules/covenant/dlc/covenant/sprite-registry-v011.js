/* Covenant visual releases through 0.26. Runtime images do not change simulation data.
 * Only manifest-admitted, successfully decoded states replace Canvas artwork.
 */
(function (root) {
  'use strict';
  const ASSET_ROOT = '/assets/openai/sprites/alien-covenant-v011/';
  const ASSET_ROOT_V012 = '/assets/openai/sprites/alien-covenant-v012/';
  const ASSET_ROOT_V013 = '/assets/openai/sprites/alien-covenant-v013/';
  const ASSET_ROOT_V014 = '/assets/openai/sprites/alien-covenant-v014/';
  const ASSET_ROOT_V015 = '/assets/openai/sprites/alien-covenant-v015/';
  const ASSET_ROOT_V016 = '/assets/openai/sprites/alien-covenant-v016/';
  const ASSET_ROOT_V017 = '/assets/openai/sprites/alien-covenant-v017/';
  const ASSET_ROOT_V021 = '/assets/openai/sprites/alien-covenant-v021/';
  const ASSET_ROOT_V022 = '/assets/openai/sprites/alien-covenant-v022/';
  const ASSET_ROOT_V023 = '/assets/openai/sprites/alien-covenant-v023/';
  const ASSET_ROOT_V024 = '/assets/openai/sprites/alien-covenant-v024/';
  const ASSET_ROOT_V025 = '/assets/openai/sprites/alien-covenant-v025/';
  const ASSET_ROOT_V026 = '/assets/openai/sprites/alien-covenant-v026/';
  // Minimum runtime version per source pack. V015/V016 are catalogue packs
  // whose first reviewed promotions entered in V019 and V017 respectively.
  const PACKS = [
    [11, ASSET_ROOT], [12, ASSET_ROOT_V012], [13, ASSET_ROOT_V013], [14, ASSET_ROOT_V014],
    [19, ASSET_ROOT_V015], [17, ASSET_ROOT_V016], [17, ASSET_ROOT_V017],
    [21, ASSET_ROOT_V021], [22, ASSET_ROOT_V022], [23, ASSET_ROOT_V023],
    [24, ASSET_ROOT_V024], [25, ASSET_ROOT_V025], [26, ASSET_ROOT_V026]
  ];
  // One entry per native instance. The room paired to an instance matters,
  // even when a single source image occurs in several rooms.
  const SURFACE_PROPS_V026 = new Map([
    ['prop-landing-fieldradio', { kind: 'fieldradio', instances: ['landing-f10-fieldradio'] }],
    ['prop-landing-cargo-crate', { kind: 'cargoCrate', instances: ['landing-detail-2'] }],
    ['world-planet4-fern-crown', { kind: 'fern', instances: ['landing-detail-3', 'forest-detail-2', 'garden-detail-2', 'aqueduct-v7-p14', 'windfall-v8-p6', 'sporehollow-v8-p7'] }],
    ['world-planet4-fern-spread', { kind: 'fern', instances: ['forest-detail-4', 'aqueduct-v7-p15', 'windfall-v8-p7', 'sporehollow-v8-p6'] }],
    ['world-planet4-driftwood', { kind: 'log', instances: ['landing-detail-4', 'forest-detail-3', 'reeds-detail-5', 'windfall-v8-p12', 'sporehollow-v8-p12'] }],
  ]);
  // Additional V017 workbook rows verified against native room geometry.
  // The V026 source manifest and the checks on its original keys stay intact.
  // Each extra placement is indexed only after validating its source sprite.
  const SURFACE_PLACEMENTS_PASS12 = new Map([
    ['prop-landing-cargo-crate', ['burning-detail-3', 'plaza-detail-4', 'lifter-detail-2',
      'cargo-detail-1', 'cargo-detail-2']],
    ['world-planet4-fern-crown', ['ravine-detail-3', 'surveyblind-v8-p12',
      'windfall-v8-p8', 'sporehollow-v8-p9']],
    ['world-planet4-fern-spread', ['garden-detail-3', 'windfall-v8-p9', 'sporehollow-v8-p8']],
    ['world-planet4-driftwood', ['wheat-detail-5', 'burning-detail-4', 'surveyblind-v8-p10']]
  ]);
  // These are the actual player costume scopes; the three ducts require crawling.
  // The independent activation tableau never borrows a campaign costume or cycle.
  const WALK_ROOMS = Object.freeze({
    'daniels-work': Object.freeze(['cryo', 'service', 'cabin', 'funeralairlock', 'evaprep', 'bridge', 'comms']),
    daniels: Object.freeze(['landing', 'wheat', 'ravine', 'forest', 'juggernaut', 'pilot', 'medlander',
      'burning', 'reeds', 'necropolis', 'court', 'workshop', 'gallery', 'garden', 'crypt', 'shaw',
      'catacomb', 'nave', 'plaza', 'infirmary', 'corridor', 'returncryo', 'embryos', 'coolantwalk',
      'evaclocker', 'cistern', 'undercroft', 'stores', 'relay', 'aqueduct', 'sluiceworks', 'effigybasin',
      'reliquary', 'windfall', 'sporehollow', 'surveyblind', 'landerhold', 'landercockpit', 'landermed',
      'davidquarters', 'musicroom', 'washroom', 'colonistvault']),
    'daniels-eva': Object.freeze(['lifter', 'cargo', 'sailaccess']),
    'david-young': Object.freeze(['whiteroom'])
  });
  const NPC_WALK_SCOPES = Object.freeze({
    walter: Object.freeze({ rooms: Object.freeze(['cryo']), actors: Object.freeze(['walter-cryo']), sourceRoot: ASSET_ROOT_V014 }),
    upworth: Object.freeze({ rooms: Object.freeze(['comms']), actors: Object.freeze(['upworth-comms']), sourceRoot: ASSET_ROOT_V017 }),
    ricks: Object.freeze({ rooms: Object.freeze(['bridge']), actors: Object.freeze(['ricks-bridge']), sourceRoot: ASSET_ROOT_V015 }),
    oram: Object.freeze({ rooms: Object.freeze(['bridge']), actors: Object.freeze(['oram-bridge']), sourceRoot: ASSET_ROOT_V015 }),
    faris: Object.freeze({ rooms: Object.freeze(['landercockpit']), actors: Object.freeze(['faris-cockpit']), sourceRoot: ASSET_ROOT_V021 }),
    karine: Object.freeze({ rooms: Object.freeze(['landerhold']), actors: Object.freeze(['karine-hold']), sourceRoot: ASSET_ROOT_V022 }),
    'tennessee-eva': Object.freeze({ rooms: Object.freeze(['sailaccess']), actors: Object.freeze(['tennessee-eva']), sourceRoot: ASSET_ROOT_V023 }),
    weyland: Object.freeze({ rooms: Object.freeze(['whiteroom']), actors: Object.freeze(['weyland-opening']), sourceRoot: ASSET_ROOT_V024 }),
    'walter-injured-right': Object.freeze({ rooms: Object.freeze(['nave', 'returncryo']), actors: Object.freeze(['walter-nave', 'synthetic-return']), sourceRoot: ASSET_ROOT_V025, sourceFacing: 1, pairedKey: 'walter-injured-left', actorRooms: Object.freeze({ 'walter-nave': 'nave', 'synthetic-return': 'returncryo' }) }),
    'walter-injured-left': Object.freeze({ rooms: Object.freeze(['nave', 'returncryo']), actors: Object.freeze(['walter-nave', 'synthetic-return']), sourceRoot: ASSET_ROOT_V025, sourceFacing: -1, pairedKey: 'walter-injured-right', actorRooms: Object.freeze({ 'walter-nave': 'nave', 'synthetic-return': 'returncryo' }) })
  });
  // A sheet is decoded atomically. Its rectangles share a scale and use the
  // centre of the hips as lateral origin, even when a stride is asymmetric.
  function motionSheet(id, width, height, bytes, sha256, fps, bodyHeight, boxes) {
    const consumer = id === 'david-walk' ? 'npc' : id.endsWith('-run') ? 'player' : 'archive';
    const frames = boxes.map(([l, t, r, b, x], i) => Object.freeze({
      id: id + '-0' + (i + 1), alphaBounds: Object.freeze([l, t, r, b]),
      anchor: Object.freeze([x, b]), sourceFacing: 1,
      logicalHeight: (b - t) * bodyHeight / Math.max(...boxes.map(box => box[3] - box[1]))
    }));
    return Object.freeze({ id, width, height, bytes, sha256, fps, frames: Object.freeze(frames),
      path: '/assets/story/covenant-pass13/' + id + '.png', consumer });
  }
  const MOTION_SHEETS = Object.freeze({
    'ankor': motionSheet('ankor-walk', 1536, 1024, 1907048,
      '019c626d3af706e41889158d85eaa23b571bf37b3b9800e7d6b62671c8504089', 8, 122, [
      [46, 7, 370, 485, 182], [460, 10, 691, 489, 576], [882, 10, 1050, 492, 965], [1228, 10, 1447, 488, 1340],
      [47, 520, 381, 999, 180], [461, 522, 666, 997, 574], [882, 522, 1048, 997, 968], [1197, 522, 1462, 998, 1336]
    ]),
    'cole': motionSheet('cole-walk', 1536, 1024, 1984966,
      '883e3404f9e6bd44c713b0893118ca265e1fe2330c78b3e49327fed01dd0fbcb', 8, 122, [
      [49, 9, 373, 485, 192], [474, 10, 688, 486, 595], [911, 10, 1041, 486, 978], [1247, 11, 1453, 489, 1359],
      [49, 523, 383, 999, 191], [481, 523, 686, 996, 592], [888, 523, 1047, 997, 978], [1216, 523, 1511, 1000, 1347]
    ]),
    'daniels-eva': motionSheet('daniels-eva-run', 1536, 1024, 2126868,
      '4bb907be364308c94391d2b7c530794c44c70d5452a94e58b3ee9c28311d2daa', 14, 139, [
      [39, 5, 371, 490, 189], [502, 5, 700, 493, 580], [902, 5, 1053, 492, 959], [1210, 6, 1450, 490, 1345],
      [24, 518, 399, 999, 193], [519, 518, 681, 1003, 576], [899, 517, 1051, 999, 959], [1188, 517, 1456, 993, 1340]
    ]),
    'daniels': motionSheet('daniels-run', 1536, 1024, 2114987,
      '345e38371eff637d459ecdb90b4ca9949f213e606de68c42c916cddc023201ab', 14, 122, [
      [19, 13, 391, 491, 201], [472, 14, 701, 490, 581], [866, 14, 1068, 490, 955], [1184, 13, 1456, 488, 1329],
      [15, 526, 403, 1004, 186], [485, 527, 693, 1005, 569], [860, 527, 1076, 1005, 960], [1208, 527, 1459, 1003, 1327]
    ]),
    'daniels-work': motionSheet('daniels-work-run', 1536, 1024, 1994059,
      '8bc4fb4e7f3dc1597f4337142af81fffc896569d44b2fa4cbc34e4c072cdefe3', 14, 122, [
      [23, 9, 364, 492, 185], [466, 9, 672, 489, 574], [885, 9, 1035, 491, 947], [1193, 10, 1445, 488, 1340],
      [11, 523, 379, 1007, 187], [492, 524, 674, 1004, 566], [864, 522, 1045, 1006, 956], [1191, 523, 1446, 1005, 1350]
    ]),
    'david': motionSheet('david-walk', 1536, 1024, 2096235,
      '9ad90a43af33fe0655607250d961f78f3b9f4e8f3dd48ad74fd54ac14077b108', 8, 122, [
      [31, 11, 355, 496, 177], [445, 11, 687, 496, 580], [860, 11, 1050, 497, 959], [1220, 11, 1449, 495, 1352],
      [30, 525, 372, 1011, 196], [462, 525, 681, 1011, 586], [859, 525, 1061, 1012, 957], [1212, 525, 1504, 1007, 1341]
    ]),
    'david-young': motionSheet('david-young-run', 1536, 1024, 1834417,
      '7bf0970485c0c8dae702cf3ba458af21555bea515532f668e345bfe6cbef99dd', 14, 122, [
      [29, 13, 371, 476, 190], [486, 15, 676, 477, 571], [887, 13, 1049, 477, 958], [1203, 13, 1453, 477, 1357],
      [19, 526, 376, 989, 186], [488, 527, 673, 990, 566], [872, 526, 1056, 989, 962], [1209, 526, 1457, 989, 1363]
    ]),
    'hallett': motionSheet('hallett-walk', 1536, 1024, 1999091,
      '2affef17ea64f8c202eee3d65aa2d12aa36badcedf18b04281d61e4e36fa6c62', 8, 122, [
      [32, 9, 372, 496, 174], [445, 9, 679, 497, 569], [869, 9, 1037, 497, 959], [1185, 9, 1453, 494, 1338],
      [36, 522, 382, 1011, 174], [447, 522, 680, 1009, 566], [865, 522, 1040, 1008, 954], [1187, 522, 1452, 1007, 1321]
    ]),
    'ledward': motionSheet('ledward-walk', 1536, 1024, 1976859,
      'd4e103a73ef19fa70aca7c3495eb7b176f8558fb4474bce35bf14fb5dc28ba0f', 8, 122, [
      [51, 10, 389, 478, 196], [479, 9, 691, 479, 600], [893, 8, 1046, 479, 985], [1236, 9, 1519, 477, 1355],
      [51, 522, 390, 991, 188], [492, 523, 665, 991, 593], [893, 523, 1064, 991, 984], [1217, 523, 1486, 990, 1358]
    ]),
    'lope': motionSheet('lope-walk', 1536, 1024, 2040901,
      '67d4f6ded22a928da966875402f09f61077d489320bb36435d4e5416fb48f2c9', 8, 122, [
      [58, 7, 389, 487, 199], [488, 7, 694, 489, 591], [892, 7, 1037, 490, 968], [1220, 7, 1484, 489, 1334],
      [51, 518, 401, 1005, 193], [479, 519, 690, 1005, 588], [904, 518, 1056, 1002, 972], [1211, 519, 1455, 1003, 1324]
    ]),
    'rosenthal': motionSheet('rosenthal-walk', 1536, 1024, 2075566,
      '2688251eb568439cbeefd8f06fc1810b2ee34ef3399fc0adca50541bc16c752c', 8, 122, [
      [58, 9, 362, 493, 171], [462, 10, 688, 494, 561], [883, 10, 1052, 495, 964], [1259, 10, 1426, 495, 1358],
      [58, 523, 371, 1006, 180], [462, 524, 661, 1006, 573], [885, 524, 1037, 1006, 962], [1239, 524, 1443, 1008, 1344]
    ])
  });
  const DAVID_ROOMS = Object.freeze({ 'david-necropolis': 'necropolis', 'david-court': 'court' });
  // Art only. Every room/identity pair corresponds to a placement in content.js
  // or to a non-duct location reached by the one mobile ship intruder.
  const FAUNA = Object.freeze({
    'neo-site': ['neomorph', 'burning'],
    'neo-reeds': ['neomorph', 'reeds'],
    'neo-basin': ['neomorph', 'effigybasin'],
    'hugger-crypt': ['facehugger', 'crypt'],
    'hugger-stairs': ['facehugger', 'catacomb'],
    'xeno-lifter': ['xenomorph', 'lifter'],
    'xeno-cargo': ['xenomorph', 'cargo', 'corridor', 'stores', 'relay']
  });
  for (const row of Object.values(FAUNA)) Object.freeze(row);
  function plate(id, width, height, bytes, sha256) {
    return { id, width, height, bytes, sha256, path: '/assets/story/covenant-pass14/' + id + '.png' };
  }
  function creatureSheet(id, width, height, bytes, sha256, bodyHeight, boxes) {
    const scale = bodyHeight / Math.max(...boxes.map(b => b[3] - b[1]));
    const frames = boxes.map(([l, t, r, b, x], i) => Object.freeze({
      id: id + '-0' + (i + 1), alphaBounds: Object.freeze([l, t, r, b]),
      anchor: Object.freeze([x, b]), sourceFacing: 1, logicalHeight: (b - t) * scale
    }));
    return Object.freeze({ ...plate(id, width, height, bytes, sha256), frames: Object.freeze(frames) });
  }
  const FAUNA_SHEETS = Object.freeze({
    'protomorph-idle': creatureSheet('protomorph-idle', 1254, 1254, 1189675,
      'ce2bcdab8a1286bdda54a6254e21d6b43c32f468b599496150eecdae6155b406', 169, [
        [65, 80, 486, 582, 355], [694, 31, 1097, 581, 967],
        [95, 699, 560, 1192, 340], [692, 716, 1152, 1191, 965]
      ]),
    'protomorph-move': creatureSheet('protomorph-move', 1254, 1254, 871535,
      'c74223a09fdcf80daffb2a221003c65ad19f55c3f3f6669f17681e0b32af4573', 169, [
        [46, 153, 603, 494, 386], [678, 173, 1173, 491, 986],
        [34, 778, 604, 1097, 390], [701, 756, 1212, 1138, 968]
      ]),
    'facehugger-idle': creatureSheet('facehugger-idle', 1536, 1024, 1438678,
      'c9c88ee93168b16e166b629c30381a85bab1714dc7279b66a2dc34e0d473f63c', 42, [
        [32, 240, 756, 370, 439], [793, 215, 1526, 370, 1212],
        [31, 695, 758, 854, 441], [793, 719, 1526, 854, 1213]
      ]),
    'neomorph-idle': creatureSheet('neomorph-idle', 1254, 1254, 887338,
      '67d9412696b1038c6d02a1fd5ef24c8d02cf9181669d7431b85c74e805d1bdc9', 176, [
        [14, 126, 600, 550, 382], [634, 87, 1224, 550, 1010],
        [14, 770, 612, 1168, 359], [642, 763, 1205, 1168, 994]
      ]),
    'neomorph-move': creatureSheet('neomorph-move', 1254, 1254, 772565,
      'ce25180d25b9ff220c0f37467567ad91f40965c05e054a7345f8b1262e7a805f', 176, [
        [9, 145, 617, 490, 371], [659, 162, 1205, 487, 1022],
        [15, 775, 622, 1111, 343], [646, 767, 1231, 1128, 989]
      ]),
    'facehugger-move': creatureSheet('facehugger-move', 1536, 1024, 1573409,
      'd77fc21f2dc912d06a7f32775c9670f49aa45e9d925e920df27c9a6974927ced', 42, [
        [16, 212, 760, 367, 433], [787, 213, 1483, 368, 1208],
        [17, 695, 760, 841, 423], [785, 695, 1523, 839, 1207]
      ])
  });
  const IRIS_PLATES = Object.freeze([
    Object.freeze(plate('iris-0', 1254, 1254, 1611970,
      '91dc697d31b553cf3174cd7d65056a943c39f7a475de68e16bccdf4c5f2100c3')),
    Object.freeze(plate('iris-25', 1254, 1254, 1561366,
      'd53319ce99d2c82be976ee6084ec03437338f00dd8b06953d4073dcdc5016fe3')),
    Object.freeze(plate('iris-50', 1254, 1254, 1436974,
      '0482111599cb554cc76d7dc3b9d76e781dd8c0d3d77ffe7e4f6af19210a52634')),
    Object.freeze(plate('iris-75', 1254, 1254, 1411183,
      'd6a02cec128eddb46fb65c8ca4f3243cf9c4bb14103da9d0024f408f97b4753b')),
    Object.freeze(plate('iris-100', 1254, 1254, 1176193,
      '3a7bd9417ea3a95fd334f73fa9a17ddfdc016a4d14efd1304dd9a044db8be465'))
  ]);
  // The first panel on the bridge reads the transmission. The table at the
  // second panel displays the selected landing point. Keep both action anchors.
  function station(room, kind, x, z, w, h, image, action) {
    return Object.freeze({ room, kind, x, z, w, h, image, action });
  }
  const STATIONS = Object.freeze({
    'bridge-p0': station('bridge', 'console', 740, .28, 140, 100, 'bridge-station', 'bridge-a1'),
    'bridge-p2': station('bridge', 'console', 1490, .62, 150, 105, 'descent-table', 'bridge-a2'),
    'landercockpit-f10-1': station('landercockpit', 'console', 1090, .08, 230, 105, 'pilot-console', 'landercockpit-a1'),
    'cryo-p4': station('cryo', 'medical', 1180, .1, 180, 65, 'care-bed', 'cryo-a2'),
    'medlander-p0': station('medlander', 'medical', 440, .1, 210, 90, 'care-bed', 'medlander-a1'),
    'infirmary-p0': station('infirmary', 'medical', 530, .1, 210, 90, 'care-bed', 'infirmary-a1'),
    'infirmary-p1': station('infirmary', 'medical', 910, .1, 210, 90, 'care-bed', 'infirmary-a1'),
    'landermed-f10-0': station('landermed', 'medical', 910, .13, 260, 80, 'care-bed', 'landermed-a1')
  });
  const STATION_ART = Object.freeze({
    'bridge-station-base': Object.freeze({
      id: 'prop-console-covenant-bridge', path: '/assets/openai/sprites/alien-covenant-v015/prop-console-covenant-bridge.png',
      width: 1536, height: 1024, bytes: 2331264,
      sha256: '2658b50c49273fc947eb6886feb6876d76f935bf262952daa10a807d1c15e84d',
      alphaBounds: Object.freeze([12, 92, 1524, 963]), anchor: Object.freeze([768.0, 963])
    }),
    'bridge-station': Object.freeze({
      id: 'bridge-station', path: '/assets/story/covenant-pass15/bridge-station.png',
      width: 1536, height: 1024, bytes: 2566862,
      sha256: '652be9ff1817a9d9b725bfff2e18af8b55e6ab269adbcd8550428050661d7ed5',
      alphaBounds: Object.freeze([12, 74, 1521, 960]), anchor: Object.freeze([766.5, 960])
    }),
    'descent-table-base': Object.freeze({
      id: 'prop-holotable-covenant-bridge', path: '/assets/openai/sprites/alien-covenant-v015/prop-holotable-covenant-bridge.png',
      width: 1536, height: 1024, bytes: 2460007,
      sha256: 'e5dee7cebc33fe1418f7bc045d48b98b3e1dd4ae65f0d1cc50912ccf6d81dd71',
      alphaBounds: Object.freeze([33, 86, 1485, 965]), anchor: Object.freeze([759.0, 965])
    }),
    'descent-table': Object.freeze({
      id: 'descent-table', path: '/assets/story/covenant-pass15/descent-table.png',
      width: 1536, height: 1024, bytes: 2684653,
      sha256: '02f1dbba7e563a5bebbdec10d0d92d25022e09b0da07f3183e83bbe9ef32f921',
      alphaBounds: Object.freeze([37, 85, 1487, 966]), anchor: Object.freeze([762.0, 966])
    }),
    'pilot-console-base': Object.freeze({
      id: 'prop-console-lander-main', path: '/assets/openai/sprites/alien-covenant-v015/prop-console-lander-main.png',
      width: 1536, height: 1024, bytes: 2228274,
      sha256: 'febd03250f501a6e8875f5b585c8408ffc9a4c6f4ab883b9f0592530582e955d',
      alphaBounds: Object.freeze([16, 117, 1529, 927]), anchor: Object.freeze([772.5, 927])
    }),
    'pilot-console': Object.freeze({
      id: 'pilot-console', path: '/assets/story/covenant-pass15/pilot-console.png',
      width: 1536, height: 1024, bytes: 2400888,
      sha256: 'c90296e88c4ecbdceadfc581c75a4a56458cfa5f9236c47b1c558033df47c497',
      alphaBounds: Object.freeze([12, 110, 1529, 928]), anchor: Object.freeze([770.5, 928])
    }),
    'care-bed-base': Object.freeze({
      id: 'prop-medbay-table', path: '/assets/openai/sprites/alien-covenant-v015/prop-medbay-table.png',
      width: 1536, height: 1024, bytes: 1619178,
      sha256: 'af4940ea7ee371ffcbf22d0d48e9ae2600ad18254b9015e1429d78053b47cfd0',
      alphaBounds: Object.freeze([71, 41, 1455, 993]), anchor: Object.freeze([763.0, 993])
    }),
    'care-bed': Object.freeze({
      id: 'care-bed', path: '/assets/story/covenant-pass15/care-bed.png',
      width: 1536, height: 1024, bytes: 1687043,
      sha256: '34d1285b579af07b761844ff67934f5bf15c5db83790020e05521080a586876a',
      alphaBounds: Object.freeze([69, 43, 1435, 991]), anchor: Object.freeze([752.0, 991])
    }),
  });
  const CREW_PORTRAITS = Object.freeze({
    'ankor-expedition': Object.freeze({
      id: 'ankor', path: '/assets/story/covenant-pass15/ankor.png',
      width: 1254, height: 1254, bytes: 2473466,
      sha256: '15625baf9f690b94e96e8b441a3286d4bd95cfdc9e28d7f4ef5c134422486dee'
    }),
    'cole-expedition': Object.freeze({
      id: 'cole', path: '/assets/story/covenant-pass15/cole.png',
      width: 1254, height: 1254, bytes: 2726627,
      sha256: '1735a0f97736ac4b7587fa5c45cf9c0040c36f35aaceb03c9b2ff7779be2e51f'
    }),
    'hallett-expedition': Object.freeze({
      id: 'hallett', path: '/assets/story/covenant-pass15/hallett.png',
      width: 1254, height: 1254, bytes: 2629190,
      sha256: '68733fa1cbd3d7d77f2fe4a327f681f2dcefe58fe992d0d470deca29f38ea858'
    }),
    'ledward-expedition': Object.freeze({
      id: 'ledward', path: '/assets/story/covenant-pass15/ledward.png',
      width: 1254, height: 1254, bytes: 2493748,
      sha256: 'e0d5eff20bc9dcfd2a084b49504be860d7ce1667131834c9952ecd43180816a2'
    }),
    'lope-landing': Object.freeze({
      id: 'lope', path: '/assets/story/covenant-pass15/lope.png',
      width: 1254, height: 1254, bytes: 2535888,
      sha256: '21e9c13e3212872d297e3e862da7c17c338133cea2d8e6880da0777ce7bd0d7b'
    }),
    'rosenthal-expedition': Object.freeze({
      id: 'rosenthal', path: '/assets/story/covenant-pass15/rosenthal.png',
      width: 1254, height: 1254, bytes: 2478404,
      sha256: '63bf26deba5d588c41f6821fbffdeaa527bfbeac9b2061f0a14718ce905fbd44'
    }),
  });
  const MANIFEST_URL = '/dlc/covenant/sprites-v011.json';
  const KINDS = new Set(['human', 'creature', 'weapon', 'prop', 'background']);
  const STATES = new Set(['idle', 'attack', 'walk', 'run', 'crawl', 'dead', 'armed']);
  const finite = n => typeof n === 'number' && Number.isFinite(n);
  const pair = (v, label) => {
    if (!Array.isArray(v) || v.length !== 2 || !v.every(finite)) throw new Error('Invalid ' + label);
    return Object.freeze(v.slice());
  };
  function compileManifest(raw) {
    if (!raw || raw.schemaVersion !== 1 || ![11, 12, 13, 14, 17, 19, 20, 21, 22, 23, 24, 25, 26].some(v => raw.release === '0.' + v + '.0') || !Array.isArray(raw.assets)) {
      throw new Error('Invalid Covenant sprite manifest');
    }
    const version = Number(raw.release.split('.')[1]);
    const definitions = raw.cycles === undefined ? [] : raw.cycles;
    if (!Array.isArray(definitions) || definitions.length && version < 12) {
      throw new Error('Invalid Covenant sprite cycles');
    }
    const frameOwners = new Map(), cycleIds = new Set();
    for (const cycle of definitions) {
      const npc = Object.hasOwn(NPC_WALK_SCOPES, cycle?.key || '');
      if (!/^[a-z][a-zA-Z0-9-]{0,79}$/.test(cycle?.id || '') || cycleIds.has(cycle.id)
        || cycle.kind !== 'human' || !npc && !Object.hasOwn(WALK_ROOMS, cycle.key) || cycle.state !== 'walk'
        || raw.release === '0.12.0' && cycle.key !== 'daniels-work'
        || cycle.id !== cycle.key + '-walk'
        || (npc ? version < 14
          || cycle.key === 'upworth' && version < 17
          || ['ricks', 'oram'].includes(cycle.key) && version < 19
          || cycle.key === 'faris' && version < 21
          || cycle.key === 'karine' && version < 22
          || cycle.key === 'tennessee-eva' && version < 23
          || cycle.key === 'weyland' && version < 24
          || ['walter-injured-right', 'walter-injured-left'].includes(cycle.key) && version < 25 || cycle.consumer !== 'npc'
          || JSON.stringify(cycle.actors) !== JSON.stringify(NPC_WALK_SCOPES[cycle.key].actors)
          || !finite(cycle.angularFrequency) || cycle.angularFrequency <= 0 || cycle.angularFrequency > 11
          : cycle.angularFrequency !== 11 || cycle.consumer !== undefined || cycle.actors !== undefined)
        || !Array.isArray(cycle.frames) || cycle.frames.length !== 8
        || cycle.frames.some((id, index) => id !== cycle.id + '-' + String(index + 1).padStart(2, '0'))) {
        throw new Error('Invalid Covenant walk cycle');
      }
      cycleIds.add(cycle.id);
      for (const id of cycle.frames) {
        if (typeof id !== 'string' || frameOwners.has(id)) throw new Error('Duplicate cycle frame: ' + id);
        frameOwners.set(id, cycle.id);
      }
    }
    const byId = new Map(), byState = new Map(), byCycle = new Map();
    const roots = PACKS.filter(([minimum]) => version >= minimum).map(([, base]) => base);
    for (const input of raw.assets) {
      const { id, kind, key, state, path, width, height, bytes, sha256 } = input;
      if (!/^[a-z][a-zA-Z0-9-]{0,79}$/.test(id || '') || !KINDS.has(kind)
        || !/^[a-z][a-zA-Z0-9-]{0,79}$/.test(key || '') || !STATES.has(state)
        || !roots.some(base => path === base + id + '.png') || byId.has(id)
        || !Number.isInteger(width) || width < 1 || width > 8192
        || !Number.isInteger(height) || height < 1 || height > 8192
        || !Number.isSafeInteger(bytes) || bytes < 1 || !/^[a-f0-9]{64}$/.test(sha256 || '')) {
        throw new Error('Invalid Covenant sprite identity: ' + id);
      }
      if (kind === 'human' && state === 'walk'
        && [ASSET_ROOT_V012, ASSET_ROOT_V013, ASSET_ROOT_V014, ASSET_ROOT_V015, ASSET_ROOT_V017, ASSET_ROOT_V021, ASSET_ROOT_V022, ASSET_ROOT_V023, ASSET_ROOT_V024, ASSET_ROOT_V025].some(base => path.startsWith(base)) && !frameOwners.has(id)) {
        throw new Error('Walk frame is not part of a complete declared cycle: ' + id);
      }
      const b = input.alphaBounds;
      if (!Array.isArray(b) || b.length !== 4 || !b.every(Number.isInteger)
        || b[0] < 0 || b[1] < 0 || b[2] > width || b[3] > height || b[0] >= b[2] || b[1] >= b[3]) {
        throw new Error('Invalid alpha bounds: ' + id);
      }
      const anchor = pair(input.anchor, 'sprite anchor');
      if (anchor[0] < b[0] || anchor[0] > b[2] || anchor[1] < b[1] || anchor[1] > b[3]
        || !finite(input.logicalHeight) || input.logicalHeight <= 0 || input.logicalHeight > 2000
        || input.sourceFacing !== 1 && input.sourceFacing !== -1
        || input.verified1to1 !== false) throw new Error('Invalid sprite geometry/status: ' + id);
      const token = kind + ':' + key + ':' + state;
      if (!frameOwners.has(id) && byState.has(token)) throw new Error('Duplicate visual state: ' + token);
      const rooms = input.rooms === undefined ? null : input.rooms;
      if (rooms !== null && (!Array.isArray(rooms) || !rooms.every(v => /^[a-z][a-z0-9-]*$/.test(v)))) {
        throw new Error('Invalid room restriction: ' + id);
      }
      const actors = input.actors;
      const npcScope = NPC_WALK_SCOPES[key];
      if (actors !== undefined && (kind !== 'human' || !npcScope || state !== 'walk'
        || !path.startsWith(npcScope.sourceRoot)
        || JSON.stringify(actors) !== JSON.stringify(npcScope.actors))) {
        throw new Error('Invalid NPC actor restriction: ' + id);
      }
      // Catalogue roots are never admitted wholesale. The only V016 promotion
      // is the reviewed non-solid rock at this exact native shore occurrence.
      if (path.startsWith(ASSET_ROOT_V016) && (id !== 'world-planet4-shore-rock'
        || kind !== 'prop' || key !== 'landing-light2' || state !== 'idle'
        || JSON.stringify(rooms) !== JSON.stringify(['landing']) || actors !== undefined)) {
        throw new Error('Invalid V016 shore occurrence admission: ' + id);
      }
      if (path.startsWith(ASSET_ROOT_V017) && (kind !== 'human' || key !== 'upworth'
        || state !== 'walk' || !frameOwners.has(id)
        || JSON.stringify(rooms) !== JSON.stringify(NPC_WALK_SCOPES.upworth.rooms)
        || JSON.stringify(actors) !== JSON.stringify(NPC_WALK_SCOPES.upworth.actors))) {
        throw new Error('Invalid V017 NPC admission: ' + id);
      }
      if (path.startsWith(ASSET_ROOT_V021) && (version < 21 || kind !== 'human'
        || key !== 'faris' || state !== 'walk' || !frameOwners.has(id)
        || JSON.stringify(rooms) !== JSON.stringify(NPC_WALK_SCOPES.faris.rooms)
        || JSON.stringify(actors) !== JSON.stringify(NPC_WALK_SCOPES.faris.actors))) {
        throw new Error('Invalid V021 Faris admission: ' + id);
      }
      if (path.startsWith(ASSET_ROOT_V022) && (version < 22 || kind !== 'human'
        || key !== 'karine' || state !== 'walk' || !frameOwners.has(id)
        || JSON.stringify(rooms) !== JSON.stringify(NPC_WALK_SCOPES.karine.rooms)
        || JSON.stringify(actors) !== JSON.stringify(NPC_WALK_SCOPES.karine.actors))) {
        throw new Error('Invalid V022 Karine admission: ' + id);
      }
      if (path.startsWith(ASSET_ROOT_V023) && (version < 23 || kind !== 'human'
        || key !== 'tennessee-eva' || state !== 'walk' || !frameOwners.has(id)
        || JSON.stringify(rooms) !== JSON.stringify(NPC_WALK_SCOPES['tennessee-eva'].rooms)
        || JSON.stringify(actors) !== JSON.stringify(NPC_WALK_SCOPES['tennessee-eva'].actors))) {
        throw new Error('Invalid V023 Tennessee EVA admission: ' + id);
      }
      if (path.startsWith(ASSET_ROOT_V024) && (version < 24 || kind !== 'human'
        || key !== 'weyland' || state !== 'walk' || !frameOwners.has(id)
        || JSON.stringify(rooms) !== JSON.stringify(NPC_WALK_SCOPES.weyland.rooms)
        || JSON.stringify(actors) !== JSON.stringify(NPC_WALK_SCOPES.weyland.actors))) {
        throw new Error('Invalid V024 Weyland admission: ' + id);
      }
      if (path.startsWith(ASSET_ROOT_V025) && (version < 25 || kind !== 'human'
        || !['walter-injured-right', 'walter-injured-left'].includes(key) || state !== 'walk' || !frameOwners.has(id)
        || JSON.stringify(rooms) !== JSON.stringify(NPC_WALK_SCOPES[key].rooms)
        || JSON.stringify(actors) !== JSON.stringify(NPC_WALK_SCOPES[key].actors)
        || input.sourceFacing !== NPC_WALK_SCOPES[key].sourceFacing)) {
        throw new Error('Invalid V025 directional Walter admission: ' + id);
      }
      const surface = SURFACE_PROPS_V026.get(id);
      // Block substitution of an unreviewed sprite or source pack, and
      // generic family keys which could affect solid or active scenery.
      if ((surface || path.startsWith(ASSET_ROOT_V026)) && (!surface || version < 26
        || kind !== 'prop' || state !== 'idle' || path !== ASSET_ROOT_V026 + id + '.png'
        || key !== surface.instances[0] || actors !== undefined || input.sourceFacing !== 1
        || input.alphaThreshold !== 32 || anchor[1] !== b[3] || anchor[0] !== (b[0] + b[2]) / 2
        || JSON.stringify(input.instances) !== JSON.stringify(surface.instances)
        || JSON.stringify(rooms) !== JSON.stringify(surface.instances.map(instance => instance.split('-')[0])))) {
        throw new Error('Invalid V026 surface occurrence admission: ' + id);
      }
      const seatScopes = {
        'prop-seat-covenant-bridge': { key: 'bridge-detail-1', rooms: ['bridge'], instances: ['bridge-detail-1', 'bridge-detail-2', 'bridge-detail-3'] },
        'prop-seat-lander': { key: 'landercockpit-f10-0', rooms: ['landercockpit'], instances: ['landercockpit-f10-0'] }
      };
      const seat = seatScopes[id];
      if (!surface && input.instances !== undefined && (version < 20 || !seat || kind !== 'prop'
        || key !== seat.key || state !== 'idle' || path !== ASSET_ROOT_V015 + id + '.png'
        || JSON.stringify(rooms) !== JSON.stringify(seat.rooms)
        || JSON.stringify(input.instances) !== JSON.stringify(seat.instances) || actors !== undefined)) {
        throw new Error('Invalid V020 seat occurrence admission: ' + id);
      }
      const reviewedSeat = version >= 20 && seat && input.instances !== undefined;
      if (path.startsWith(ASSET_ROOT_V015) && !reviewedSeat && (kind !== 'human' || !['ricks', 'oram'].includes(key)
        || state !== 'walk' || !frameOwners.has(id)
        || JSON.stringify(rooms) !== JSON.stringify(NPC_WALK_SCOPES[key].rooms)
        || JSON.stringify(actors) !== JSON.stringify(NPC_WALK_SCOPES[key].actors))) {
        throw new Error('Invalid V015 NPC admission: ' + id);
      }
      const background = kind === 'background';
      if (background ? id !== 'background-planet4-lake' || key !== 'landing' || state !== 'idle'
        || path !== ASSET_ROOT_V014 + 'background-planet4-lake.png'
        || input.imagePolicy !== 'opaque-background' || input.renderLayer !== 'sky'
        || input.backgroundFit !== 'cover-bottom' || input.logicalHeight !== 555 || input.sourceFacing !== 1
        || input.alphaThreshold !== 0 || JSON.stringify(b) !== JSON.stringify([0, 0, width, height])
        || JSON.stringify(anchor) !== JSON.stringify([width / 2, height])
        || JSON.stringify(rooms) !== JSON.stringify(['landing']) || actors !== undefined
        : input.imagePolicy !== undefined && input.imagePolicy !== 'transparent-sprite'
          || input.renderLayer !== undefined || input.backgroundFit !== undefined) {
        throw new Error('Invalid opaque background admission: ' + id);
      }
      const extra = SURFACE_PLACEMENTS_PASS12.get(id) || [];
      const entry = Object.freeze({ id, kind, key, state, path, width, height, bytes, sha256,
        alphaBounds: Object.freeze(b.slice()), anchor, logicalHeight: input.logicalHeight,
        sourceFacing: input.sourceFacing, verified1to1: false,
        rooms: rooms && Object.freeze(rooms.concat(extra.map(instance => instance.split('-')[0]))),
        ...(surface ? { surfaceKind: surface.kind } : {}),
        ...(surface || reviewedSeat ? { instances: Object.freeze(input.instances.concat(extra)) } : {}),
        ...(actors ? { actors: Object.freeze(actors.slice()) } : {}),
        ...(input.imagePolicy ? { imagePolicy: input.imagePolicy } : {}),
        ...(background ? { renderLayer: input.renderLayer, backgroundFit: input.backgroundFit } : {}),
        grip: input.grip ? pair(input.grip, 'weapon grip') : null,
        muzzle: input.muzzle ? pair(input.muzzle, 'weapon muzzle') : null,
        heldGrip: input.heldGrip ? pair(input.heldGrip, 'human held grip') : null,
        heldAngle: finite(input.heldAngle) ? input.heldAngle : 0,
        note: typeof input.note === 'string' ? input.note : '' });
      byId.set(id, entry);
      if (!frameOwners.has(id)) {
        for (const instance of entry.instances || [key]) {
          const alias = kind + ':' + instance + ':' + state;
          if (byState.has(alias)) throw new Error('Duplicate visual instance: ' + instance);
          byState.set(alias, entry);
        }
      }
    }
    for (const definition of definitions) {
      const token = definition.kind + ':' + definition.key + ':' + definition.state;
      const frames = definition.frames.map(id => byId.get(id));
      const npcScope = NPC_WALK_SCOPES[definition.key];
      const rooms = npcScope?.rooms || WALK_ROOMS[definition.key];
      const sourceRoot = npcScope ? npcScope.sourceRoot : definition.key === 'daniels-work' ? ASSET_ROOT_V012 : ASSET_ROOT_V013;
      if (byState.has(token) || byCycle.has(token) || frames.some(frame => !frame)
        || frames.some(frame => frame.kind !== definition.kind || frame.key !== definition.key
          || frame.state !== definition.state || !frame.path.startsWith(sourceRoot)
          || frame.heldGrip || frame.sourceFacing !== (npcScope?.sourceFacing || 1) || !frame.rooms?.length
          || new Set(frame.rooms).size !== frame.rooms.length
          || frame.rooms.some(room => !rooms.includes(room))
          || (npcScope ? JSON.stringify(frame.actors) !== JSON.stringify(npcScope.actors)
            || JSON.stringify(frame.rooms) !== JSON.stringify(npcScope.rooms) : frame.actors !== undefined))
        || frames.some(frame => JSON.stringify(frame.rooms) !== JSON.stringify(frames[0].rooms))) {
        throw new Error('Incomplete or incompatible Covenant walk cycle: ' + definition.id);
      }
      const cycle = Object.freeze({ id: definition.id, kind: definition.kind, key: definition.key,
        state: definition.state, angularFrequency: definition.angularFrequency,
        ...(npcScope ? { consumer: 'npc', actors: npcScope.actors } : {}),
        ...(npcScope?.sourceFacing ? { sourceFacing: npcScope.sourceFacing } : {}),
        frames: Object.freeze(frames), rooms: frames[0].rooms });
      byCycle.set(token, cycle);
    }
    // Walter's asymmetric left-hand state requires both independently drawn
    // views. A one-sided production can never claim a complete admission.
    const injured = ['walter-injured-right', 'walter-injured-left'].map(key => byCycle.get('human:' + key + ':walk'));
    if (injured.some(Boolean) && !injured.every(Boolean)) throw new Error('V025 requires both Walter directions');
    const allowed = (entry, room, actorId) => entry && (!entry.rooms || entry.rooms.includes(room))
      && (!entry.actors || entry.actors.includes(actorId))
      && (!NPC_WALK_SCOPES[entry.key]?.actorRooms || NPC_WALK_SCOPES[entry.key].actorRooms[actorId] === room);
    const cycleFor = (kind, key, state = 'idle', room = null, actorId = null) => {
      const cycle = byCycle.get(kind + ':' + key + ':' + state);
      return allowed(cycle, room, actorId) ? cycle : null;
    };
    return Object.freeze({ entries: Object.freeze([...byId.values()]),
      cycles: Object.freeze([...byCycle.values()]),
      get: id => byId.get(id) || null, cycle: cycleFor,
      resolve: (kind, key, state = 'idle', room = null, time = 0, actorId = null) => {
        const entry = byState.get(kind + ':' + key + ':' + state);
        if (entry?.surfaceKind && entry.rooms[entry.instances.indexOf(key)] !== room) return null;
        if (entry) return allowed(entry, room, actorId) ? entry : null;
        const cycle = cycleFor(kind, key, state, room, actorId);
        if (!cycle || !finite(time)) return null;
        const turn = time * cycle.angularFrequency / (2 * Math.PI);
        const phase = ((turn % 1) + 1) % 1;
        return cycle.frames[Math.floor(phase * cycle.frames.length)];
      } });
  }

  // These paintings use the active room and its theme, independently of
  // the immutable V011 manifest. Keep only the last two landscapes decoded.
  function landscape(room, theme, width, height, bytes, sha256) {
    return Object.freeze({ id: 'landscape-' + room, room, theme, width, height, bytes, sha256,
      path: '/assets/story/covenant-pass17/' + room + '.png' });
  }
  const LANDSCAPES = Object.freeze({
    wheat: landscape('wheat', 'planet', 1942, 809, 2813796,
      '6176c0341f7182a134dc68ab20d0eca4eb38e07d4f50ff525bcea11ce0ef4fbd'),
    ravine: landscape('ravine', 'planet', 1942, 809, 2826044,
      '0e88ef05e76bc599f30720d333bc57745cf157a28a38aba336894e17a2927612'),
    forest: landscape('forest', 'forest', 1942, 809, 2903595,
      '1708a9cc2ee4de5a622210ba0526a96a42202ae3c11676ef2eea2ea8af952cd1'),
    juggernaut: landscape('juggernaut', 'juggernaut', 1942, 809, 2792496,
      'f2f782d36b75785c1fe113ff89dcaae6586d7d3e72a743e738d297323a4f6f22'),
    pilot: landscape('pilot', 'juggernaut', 1942, 809, 2525841,
      '66854fadc92845f4fce4e8901ce5dba7624b182eff01fe427142d29e3979c86a'),
    burning: landscape('burning', 'burning', 1942, 809, 2141669,
      'f0199ac039d353751ef6baac2e0e44d726db8f157fb5129f8ed04006a59d470f'),
    reeds: landscape('reeds', 'night', 1942, 809, 2305224,
      '17aa73c8e519e4c8b512b50aeecda6a7da65edae29a13b5a866665cebe8e9834'),
    necropolis: landscape('necropolis', 'necropolis', 1942, 809, 2474746,
      'e503835ee7c4850bb47644d1e71c2981b476aec6c61805f31a6b66f6906e9598'),
    garden: landscape('garden', 'garden', 1942, 809, 2909716,
      '220f6edc0ca99b434dde155d7e85405bec83000543abae92475e4680a439d388'),
    plaza: landscape('plaza', 'necropolis', 1942, 809, 2501334,
      '8d94d7ee0e9e2331ff8f1bc282b74c7ef439e1a7d38219b399b19b5fd861b59b'),
    lifter: landscape('lifter', 'lifter', 1942, 809, 2305808,
      '3250352359a0989c29589a54a2576c8dacfa566d5a4a93c666d8d83d8639f20a'),
    aqueduct: landscape('aqueduct', 'planet', 1942, 809, 2669396,
      '27c76f1cc80c670abfea5fad50708055bc203c1a1977a7cbf6df8f6cf50afdc9'),
    windfall: landscape('windfall', 'planet', 1942, 809, 2938411,
      '4af3f347400a3131cfaaced44b732b8be6dd0173f9ba375d28610613ba5a52e6'),
    sporehollow: landscape('sporehollow', 'planet', 1942, 809, 2843541,
      'bdfe2583df57969104f4f2787cd19b0069d3c45f5ad683b1435f06abede75ff2'),
    surveyblind: landscape('surveyblind', 'planet', 1942, 809, 2645129,
      '59774e13260db1643ed068c139c1fff8b03f20a99b306a00b44a21d9003425d8')
  });

  function interior(room, theme, architecture, width, height, bytes, sha256) {
    return Object.freeze({ id: 'interior-' + room, room, theme, architecture, width, height, bytes, sha256,
      path: '/assets/story/covenant-pass18/' + room + '.png' });
  }
  const INTERIORS = Object.freeze({
    cryo: interior('cryo', 'cryo', 'cryovault', 1942, 810, 2560061,
      'b1a274b3b37f66db14bee9229d84a7b8c1f5eef0c8b75b76ad58e175e08bd7a5'),
    service: interior('service', 'ship', 'cooling', 1942, 809, 2545767,
      'a8885f99b9e152cb34391040df52be565003bf6bca4600dd9928ee5a0b2b6c48'),
    cabin: interior('cabin', 'ship', 'quarters', 1942, 809, 2144892,
      'de036d614fb79544a955a4e9a9832d59e127d962fd904694b93ba706dcbaca47'),
    bridge: interior('bridge', 'bridge', 'observation', 1942, 809, 2313249,
      'd8ea06667ddf637a3f0be893b974636789f131cc2d9d4a1ba267219f7ef5dab6'),
    comms: interior('comms', 'ship', 'communications', 1942, 809, 2337605,
      'cc960aec90fc15fbd69dcd6e98f4ec81b3d2cac60fe56d9fe009ce62c6f00d21'),
    medlander: interior('medlander', 'lander', 'quarantine', 1942, 809, 2705130,
      '9cf3576fff34fcd20f1504825c75a5ec5bf59cfbfd4dbb89d6db84dd137c81e5'),
    court: interior('court', 'temple', 'courtyard', 1942, 809, 3214413,
      'c8365c2b1fac6877cbb51919aad24583465a81469ab6080f8f6410e5777613c5'),
    workshop: interior('workshop', 'workshop', 'laboratory', 1942, 809, 2940042,
      '21e1d6185c063bee3d3d5ff10c53cdf6feb0cc8719fbcad777e6ab1c50251e78'),
    gallery: interior('gallery', 'temple', 'effigies', 1942, 809, 2810862,
      '5c69ca94f2a82e031f6d9efbe0a87ebd37705d463ffed59739560d87d8b7ce8c'),
    crypt: interior('crypt', 'crypt', 'eggvault', 1942, 809, 2949784,
      '567b1fbe42ead148adf39ba97ebf4e468995768361431262d989f5e8b30f5837'),
    shaw: interior('shaw', 'workshop', 'sealed', 1942, 809, 2800522,
      'aa161f846341a114c66ec06ae3fd5b0655a2399292794874728916c7e13ff547'),
    catacomb: interior('catacomb', 'crypt', 'collapsed', 1942, 809, 2880687,
      '0c07a1547a668da5f75c49b4627d6ac159e394aa1fa79918d9fe895e949ab8b3'),
    nave: interior('nave', 'temple', 'cathedral', 1942, 809, 2769998,
      '4f50d9f1cd20417995bb6e47f15474cf327450f01fe44fdd531134340d5a9e9e'),
    infirmary: interior('infirmary', 'ship', 'surgery', 1942, 809, 2225234,
      '8a242c2093ea40e6093b14cbbbe843543be449320e28de98a63774db76be71cb'),
    corridor: interior('corridor', 'ship', 'containment', 1942, 809, 2348138,
      '2e10bb00eaafecf8c9c8fd7a103d185d0df0d40e363405c50d0fc5a2ac6fc926'),
    cargo: interior('cargo', 'cargo', 'terraforming', 1942, 809, 2719070,
      '1e4a451c1e4fba5f9314125b991865763c100d980063cc1d3b9f9a94423f4b08'),
    returncryo: interior('returncryo', 'cryo', 'sleep', 1942, 809, 2250790,
      '62c08c80e22f469c4eaf0e2c80b8e6c58d80bdf9c5a0daa1a8d3ee0f30547660'),
    embryos: interior('embryos', 'cryo', 'embryobank', 1942, 809, 2348499,
      'ba052aa4d30cbcf91d0f28d876ec65333804995a37b811384903cab0078056e1'),
    coolantwalk: interior('coolantwalk', 'ship', 'catwalk', 1942, 809, 2736042,
      '3cf6780e014a563f51ba85e0e934d314affaacbaa819f02d8e7acacdecc39a44'),
    evaclocker: interior('evaclocker', 'ship', 'response', 1935, 812, 2598457,
      '0ee02120b771e01c5b1475598180e59264d9ce59b44bbcf16d29b30bfe76f2e0'),
    cistern: interior('cistern', 'crypt', 'cistern', 1942, 809, 2955068,
      '860a6ec0ff10f9d9df12518583c053e6fb3812c537f31332f53fefb98ccb7a6d'),
    undercroft: interior('undercroft', 'crypt', 'undercroft', 1942, 809, 3007443,
      '9d671c8a6a6042511d360c3fec3154f839ce51cc61e1759d742afcba90197c3e'),
    stores: interior('stores', 'cargo', 'stores', 1942, 809, 2523420,
      'd2827786984ba353c6d2c9f9f8b3722c6e25c68c81efd2f8f5a5b72c3606ffcc'),
    relay: interior('relay', 'ship', 'relay', 1942, 809, 2425499,
      '6b778f142604b44c5f8ba789925a61cc164be32aabf75fc5a45c99ad3a21f9cf'),
    coolantduct: interior('coolantduct', 'ship', 'maintenance-coolant', 1942, 809, 2513666,
      'bae5076f9fe4c833e3b2f8f7e147445351fdc5c1619cca2f17e86b2fa6c16aa8'),
    filterduct: interior('filterduct', 'ship', 'maintenance-filter', 1942, 809, 2487934,
      'cdc8178ea189eeb52a8e0ab44f0b19d81ebef7f23bc0ad679ab69fbfa924aff5'),
    freightduct: interior('freightduct', 'ship', 'maintenance-freight', 1942, 809, 2367600,
      '5e05ea0dc2b38902dd40990c4fa90dca1dc371f97051a934bbe3184643f7a806'),
    sluiceworks: interior('sluiceworks', 'temple', 'sluiceworks', 1942, 809, 3020354,
      'dd767002d9ed0a59304b0cac98e5001ef0234b997e92d63f332f691bca39e52f'),
    effigybasin: interior('effigybasin', 'crypt', 'effigybasin', 1942, 809, 3086705,
      '6703a37733be3a252602a2a82669f3d35d7b5e50b6147756c351218734b1814a'),
    reliquary: interior('reliquary', 'temple', 'reliquary', 1942, 809, 3313462,
      '4eba7319a4f38a241d9582c13b527c6e32b05c0e7e13b1b1851a4ac0fd0268c4'),
    funeralairlock: interior('funeralairlock', 'ship', 'funeral', 1942, 809, 2596386,
      'bbb5ed0398e5c2cb637f49f9c9550f9d168bc29bffac7f3ad8554912c97b91f9'),
    evaprep: interior('evaprep', 'ship', 'evaprep', 1942, 809, 2547582,
      '091a9d15603aef73acee9012f17128d196de2397d7fea01f1145387cba647359'),
    sailaccess: interior('sailaccess', 'ship', 'sailaccess', 1942, 809, 2482754,
      '309a707a6190a8c9b31c1b26e9c71fdeaa2f0002d3290bd4edc128c5ed3a2107'),
    landerhold: interior('landerhold', 'ship', 'landerhold', 1942, 809, 2619172,
      'b96728c521ccbd7f2894531dc41bf588b2649df010c6534b2178181fd178ec69'),
    landercockpit: interior('landercockpit', 'ship', 'landercockpit', 1942, 809, 2394270,
      '72ae0b2bfd13be50d52471818cabffa9a50f7400a019236ffe22f4dd5faec37e'),
    landermed: interior('landermed', 'ship', 'landermed', 1942, 809, 2021479,
      '661cc7ba9a1ff006777fa7ac2c45e224709d1eb3882a8b727202b8ec1e61900d'),
    davidquarters: interior('davidquarters', 'temple', 'davidquarters', 1942, 809, 2980830,
      'c1d04c7050868e6fb96542aa1449c1fa1c0c6ec31229dd1210511ba4a938a6f1'),
    musicroom: interior('musicroom', 'temple', 'musicroom', 1942, 809, 2780436,
      'a7da241385690e085e69e22d254ba563d5764027b389dd3dcab1cc34eaae6fc4'),
    washroom: interior('washroom', 'ship', 'washroom', 1942, 809, 1949929,
      'd1f2983bbe50681534ef049550588f89a675f32535aea753c327439bf077fc27'),
    colonistvault: interior('colonistvault', 'ship', 'colonistvault', 1942, 809, 2498915,
      '6911c99063fb4ecce9d0f1f9cb1769b73f136a6a04d99c0280b417c28b8b1745'),
    whiteroom: interior('whiteroom', 'ship', 'whiteroom', 1942, 809, 2056295,
      '42a7afd5715d8680d9b39f30e0166f5275736b53dc2faa858294912871e9c815')
  });

  function createRegistry({ ImageClass = root.Image, fetcher = root.fetch?.bind(root), manifest = null } = {}) {
    let compiled = compileManifest({ schemaVersion: 1, release: '0.11.0', assets: [] });
    let status = 'empty', error = null, pending = null;
    const images = new Map(), recentSkies = new Set();
    function useManifest(raw) {
      const next = compileManifest(raw); // Rejection never partially replaces the admitted set.
      compiled = next; images.clear(); recentSkies.clear(); status = 'ready'; error = null;
      return compiled.entries.length;
    }
    if (manifest) useManifest(manifest);
    function load() {
      if (status === 'ready') return Promise.resolve(compiled.entries.length);
      if (pending) return pending;
      if (!fetcher) return Promise.resolve(0);
      status = 'loading';
      pending = fetcher(MANIFEST_URL, { credentials: 'same-origin' })
        .then(response => { if (!response.ok) throw new Error('Sprite manifest unavailable'); return response.json(); })
        .then(useManifest).catch(reason => { status = 'unavailable'; error = String(reason.message || reason); return 0; });
      return pending;
    }
    function imageFor(entry) {
      if (!entry || !ImageClass) return null;
      let item = images.get(entry.id);
      if (!item) {
        const image = new ImageClass();
        item = { image, status: 'loading' }; images.set(entry.id, item);
        image.onload = () => { item.status = image.naturalWidth === entry.width && image.naturalHeight === entry.height ? 'ready' : 'invalid-size'; };
        image.onerror = () => { item.status = 'unavailable'; };
        image.decoding = 'async';
        image.src = entry.path;
      }
      return item.status === 'ready' ? item.image : null;
    }
    // The outdoor and indoor layers share a single two-room working set.
    function backdrop(entry) {
      if (!recentSkies.has(entry.id) && recentSkies.size >= 2) {
        const oldest = recentSkies.values().next().value;
        recentSkies.delete(oldest);
        images.delete(oldest);
      }
      recentSkies.delete(entry.id);
      recentSkies.add(entry.id);
      const image = imageFor(entry);
      return image ? { entry, image } : null;
    }
    function cycleFrames(cycle) {
      const peerKey = NPC_WALK_SCOPES[cycle.key]?.pairedKey;
      if (!peerKey) return cycle.frames;
      const peer = compiled.cycles.find(row => row.kind === cycle.kind && row.key === peerKey && row.state === cycle.state);
      return [...cycle.frames, ...peer.frames];
    }
    return Object.freeze({ load, useManifest,
      entries: () => compiled.entries,
      entry: (kind, key, state = 'idle', room = null, time = 0, actorId = null) => compiled.resolve(kind, key, state, room, time, actorId),
      landscape: (room, theme) => {
        if (status !== 'ready' || typeof room !== 'string' || !Object.hasOwn(LANDSCAPES, room)) return null;
        const entry = LANDSCAPES[room];
        if (theme !== entry.theme) return null;
        return backdrop(entry);
      },
      interior: (room, theme, architecture) => {
        if (status !== 'ready' || typeof room !== 'string' || !Object.hasOwn(INTERIORS, room)) return null;
        const entry = INTERIORS[room];
        if (theme !== entry.theme || architecture !== entry.architecture) return null;
        return backdrop(entry);
      },
      station: (room, prop, active) => {
        const site = STATIONS[prop?.id];
        if (status !== 'ready' || !site || site.room !== room || prop.solid !== false ||
            prop.kind !== site.kind || prop.x !== site.x || prop.z !== site.z ||
            prop.w !== site.w || prop.h !== site.h) return null;
        // On an unavailable image retain the native drawing, never the other
        // state. This also avoids stale indicators on chapter replay.
        const entry = STATION_ART[site.image + (active ? '' : '-base')];
        const image = imageFor(entry);
        return image ? { entry, image } : null;
      },
      fauna: (actorId, kind, room, moving, phase) => {
        const allowed = FAUNA[actorId];
        if (status !== 'ready' || !Array.isArray(allowed) || kind !== allowed[0]
            || allowed.indexOf(room, 1) === -1 || !Number.isFinite(phase) || phase < 0) return null;
        const key = kind === 'xenomorph' ? 'protomorph' : kind;
        const sheet = FAUNA_SHEETS[key + (moving ? '-move' : '-idle')];
        const image = imageFor(sheet);
        if (!image) return null;
        const entry = sheet.frames[Math.floor(phase * sheet.frames.length) % sheet.frames.length];
        return { image, entry, cycle: sheet.id };
      },
      motionSheet: (key, state, room, time, actorId = null) => {
        if (status !== 'ready' || !Number.isFinite(time) || time < 0) return null;
        const sheet = MOTION_SHEETS[key];
        if (!sheet?.frames || sheet.consumer === 'archive') return null;
        if (sheet.consumer === 'npc') {
          if (state !== 'walk' || !room || DAVID_ROOMS[actorId] !== room ||
              !compiled.resolve('human', key, 'idle', room)) return null;
        } else if (state !== 'run' || actorId !== null || !compiled.cycle('human', key, 'walk', room)) {
          return null;
        }
        const image = imageFor(sheet);
        if (!image) return null;
        const entry = sheet.frames[Math.floor(time * sheet.fps) % sheet.frames.length];
        return { image, entry, cycle: sheet.id, consumer: sheet.consumer, sheet: true };
      },
      sprite: (kind, key, state = 'idle', room = null, time = 0, actorId = null) => {
        const cycle = compiled.cycle(kind, key, state, room, actorId);
        // A partial load must never produce alternating PNG/procedural phases.
        if (cycle && cycleFrames(cycle).map(imageFor).some(image => !image)) return null;
        const entry = compiled.resolve(kind, key, state, room, time, actorId), image = imageFor(entry);
        return image ? { entry, image, ...(cycle ? { cycle: cycle.id, consumer: cycle.consumer || 'player' } : {}) } : null;
      },
      inspect: () => ({ status, error, admitted: compiled.entries.length,
        cycles: compiled.cycles.map(cycle => ({ id: cycle.id, key: cycle.key, rooms: cycle.rooms,
          consumer: cycle.consumer || 'player', actors: cycle.actors || [], angularFrequency: cycle.angularFrequency,
          frames: cycle.frames.map(frame => frame.id),
          ...(cycle.sourceFacing ? { sourceFacing: cycle.sourceFacing } : {}),
          ready: cycleFrames(cycle).every(frame => images.get(frame.id)?.status === 'ready') })),
        images: [...images].map(([id, value]) => ({ id, status: value.status })) }) });
  }
  const api = Object.freeze({ ASSET_ROOT, ASSET_ROOT_V012, ASSET_ROOT_V013, ASSET_ROOT_V014, ASSET_ROOT_V015, ASSET_ROOT_V016, ASSET_ROOT_V017, WALK_ROOMS, NPC_WALK_SCOPES,
    LANDSCAPES, INTERIORS, STATIONS, STATION_ART, CREW_PORTRAITS, FAUNA_SHEETS, IRIS_PLATES, MOTION_SHEETS, MANIFEST_URL, compileManifest, createRegistry });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else {
    root.CovenantSpriteRegistryV011 = api;
    root.CovenantSpritesV011 = createRegistry({ manifest: root.CovenantSpriteManifestV011 || null });
    root.CovenantSpritesV011.load();
  }
})(globalThis);
