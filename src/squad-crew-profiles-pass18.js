/** Mission uniforms for the named crew. Each sheet is used as delivered, with
 * four independent crops registered against the moving V188 skeleton. The
 * existing Canvas pieces remain available while a sheet loads or is offline. */
const sheets = [
  ['crew-01', '38db67aa9982f7dab9811eae944e7704448e8e1da3c95fe915ad709b2abd070c'],
  ['crew-02', '5b78ae206ab33d3642a13b99051304583c4f83b09748ae592d6ec8481260a218'],
  ['crew-03', 'e9cd46bfd02e3cdeb002a49cd2b85b3a42838c369d8792c4fe6d3034f969981f'],
  ['crew-04', 'ea92ab794a80547ead7114b96296764c26bbd6ca8e5dc54657e9412fb91c9838'],
  ['jackets-01', '145baa884d55d33f590eb4c05ab01c36e7e1a83057c7edad873321e19cf726bf'],
  ['jackets-02', '2530ed41ecdae5eff84f4a93b893ee005bd95d5e553f2a8e8739cfb5d9bc1349'],
  ['jackets-03', '39bc086fb1a0b0afbbfc919bfdef8e906bdd6a12381fa14deec4ff2cf061f7dd'],
  ['jackets-04', 'bc1c39d10f30468c497ca06c3ccd5852975a0d4de6db774a02af68da729553d2']
];

// Rows are in reading order. Coordinates are native pixels, right/bottom
// exclusive. The head adds the ear pivot and tip of the nose. The jacket adds
// the centre of the raised collar and of the belt.
const frames = [
  ['mara-vega', [110, 103, 537, 501, 256, 332, 478, 363], [206, 118, 451, 520, 338, 179, 337, 495]],
  ['tamsin-velez', [707, 103, 1134, 501, 887, 331, 1108, 368], [799, 116, 1048, 520, 933, 177, 926, 495]],
  ['idris-kwan', [151, 731, 503, 1124, 255, 936, 492, 972], [197, 743, 447, 1146, 336, 802, 330, 1118]],
  ['noor-okafor', [707, 738, 1157, 1124, 895, 962, 1119, 989], [801, 744, 1039, 1146, 939, 803, 926, 1120]],
  ['bishop-9', [134, 92, 513, 513, 267, 329, 511, 363], [209, 97, 446, 525, 341, 162, 337, 494]],
  ['rook', [725, 99, 1171, 513, 856, 332, 1102, 363], [804, 100, 1051, 525, 942, 164, 934, 494]],
  ['sanaa-doyle', [114, 706, 515, 1134, 275, 964, 512, 987], [202, 720, 453, 1155, 338, 783, 333, 1127]],
  ['maksim-orlov', [709, 711, 1125, 1131, 834, 965, 1095, 986], [806, 720, 1059, 1154, 944, 783, 938, 1126]],
  ['inez-harlow', [94, 105, 543, 521, 322, 346, 539, 378], [219, 105, 443, 528, 324, 173, 334, 503]],
  ['david-8r', [737, 105, 1114, 521, 870, 342, 1111, 372], [813, 106, 1038, 527, 931, 173, 934, 503]],
  ['jun-park', [128, 715, 533, 1122, 292, 963, 510, 989], [213, 719, 436, 1147, 328, 781, 336, 1125]],
  ['asha-mbaye', [702, 723, 1138, 1123, 914, 954, 1136, 978], [815, 717, 1042, 1147, 926, 781, 936, 1125]],
  ['pablo-reyes', [163, 132, 528, 534, 286, 360, 524, 386], [202, 106, 452, 546, 344, 172, 327, 517]],
  ['echo-a', [739, 136, 1110, 534, 864, 361, 1107, 381], [814, 112, 1057, 543, 936, 173, 933, 518]],
  ['leila-s-rensen', [132, 737, 540, 1132, 319, 964, 522, 986], [204, 714, 453, 1160, 334, 781, 324, 1136]],
  ['cal-mercer', [720, 721, 1106, 1132, 857, 947, 1101, 983], [812, 711, 1061, 1162, 958, 782, 945, 1131]]
];

const parts = Object.create(null);
const assets = sheets.map(([name, sha256]) => Object.freeze({
  imageKey: 'squad-pass18:' + name, path: '/assets/story/ensembles-pass18/' + name + '.png',
  width: 1254, height: 1254, sha256
}));
export const SQUAD_CREW_SHEETS_PASS18 = Object.freeze(assets);

function piece(sheet, [x0, y0, x1, y1, ax, ay, bx, by]) {
  return Object.freeze({
    sheet, x: x0 - 4, y: y0 - 4, width: x1 - x0 + 8, height: y1 - y0 + 8,
    origin: Object.freeze({ x: ax, y: ay }), end: Object.freeze({ x: bx, y: by })
  });
}
for (const [index, [slug, head, torso]] of frames.entries()) {
  const sheet = Math.floor(index / 4);
  parts[slug] = Object.freeze({ head: piece(assets[sheet], head), torso: piece(assets[sheet + 4], torso) });
}
export const SQUAD_CREW_PROFILES_PASS18 = Object.freeze(parts);

// Eight sheets at most, shared between missions. Recruits, atlas mode, Node
// and menus that only read metadata never request a profile.
const images = new Map();
function request(sheet) {
  if (typeof globalThis.Image !== 'function') return null;
  if (!images.has(sheet)) {
    const image = new globalThis.Image();
    image.decoding = 'async';
    images.set(sheet, image);
    image.src = sheet.path;
  }
  const image = images.get(sheet);
  return image.complete && image.naturalWidth === sheet.width && image.naturalHeight === sheet.height ? image : null;
}

function paint(ctx, image, part, origin, a, b, c, d) {
  ctx.save();
  try {
    ctx.transform(a, b, c, d, origin.x, origin.y);
    // The native sheets are much larger than the game. Use the browser's
    // filtered sampling within this layer only, even in nearest-neighbour rooms.
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(image, part.x, part.y, part.width, part.height,
      part.x - part.origin.x, part.y - part.origin.y, part.width, part.height);
    return true;
  } finally {
    ctx.restore();
  }
}

/** The ear is the rotation pivot. Transfer the measured ear-to-nose vector to
 * the same two world anchors used by the existing head layer. Uniform scale
 * and reflection keep hair, hats and the profile rigid throughout a turn. */
export function drawSquadProfileHeadPass18(ctx, slug, geometry) {
  const part = parts[slug]?.head;
  const image = part && request(part.sheet);
  if (!image) return false;
  const {ear, nose, facing} = geometry;
  const sign = facing < 0 ? -1 : 1;
  const sx = part.end.x - part.origin.x, sy = part.end.y - part.origin.y;
  const dx = nose.x - ear.x, dy = nose.y - ear.y;
  const r = sx * sx + sy * sy;
  const a = (dx * sx + sign * dy * sy) / r;
  const b = (dy * sx - sign * dx * sy) / r;
  if (!(a * a + b * b > 0)) return false;
  return paint(ctx, image, part, ear, a, b, -sign * b, sign * a);
}

/** The jacket spans the actual neck-to-belt segment. Chest depth is
 * independent of spine length, following the existing dressed V188 width.
 * The two shoulder joints stay on the body and continue to drive the sleeves. */
export function drawSquadProfileTorsoPass18(ctx, slug, geometry) {
  const part = parts[slug]?.torso;
  const image = part && request(part.sheet);
  if (!image) return false;
  const { neck, waist, belt, facing, scale } = geometry;
  const bottom = belt || waist;
  const x = bottom.x - neck.x, y = bottom.y - neck.y;
  const length = Math.hypot(x, y);
  if (!(length > 0)) return false;
  const k = (facing < 0 ? -1 : 1) * 48 * scale / ((part.width - 8) * length);
  const a = y * k, b = -x * k;
  const sx = part.end.x - part.origin.x, sy = part.end.y - part.origin.y;
  return paint(ctx, image, part, neck, a, b, (x - sx * a) / sy, (y - sx * b) / sy);
}
