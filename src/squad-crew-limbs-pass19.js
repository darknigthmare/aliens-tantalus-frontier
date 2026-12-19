/** Q-M5. Independent painted parts for the sixteen named squad mates. Each
 * sheet is a PNG from four project walk cycles, used without pixel edits.
 * A row is one uniform, in the same order as the PASS18 portraits. */
const sheets = [
  ['arms-01', 'f9430181e2fa8201a12e72a837e0e9208d6f0b6552e7939066bf35539bec5c85', 1254, 1254],
  ['arms-02', '5b1f6da4e116a4e3805a40ef18826c1bb62bd0b64901d1739d3908fecbdad0a8', 1254, 1254],
  ['arms-03', '63433f8f669438eb0d527c714a9b40766a3688f7a780d1099f3de6590ce483ed', 1254, 1254],
  ['arms-04', '7334bf84b2978c5109bba6aed631770d0e6fe6896cc448410d40f867b6892437', 1254, 1254],
  ['legs-01', '2f456a16e750f446c82f8cd624f65c9de03f4d93f5ce51c5af3f060db3947bdf', 1086, 1448],
  ['legs-02', '3eff6a9ef0ec77f9cec5eada4501d3edc87d9d5ebc7e7ab8b8a407362e75a3f9', 1086, 1448],
  ['legs-03', '6ab6263fa0e950048adde29ec8fa549cd8ca309f92714174553c9d2dbff14ada', 1086, 1448],
  ['legs-04', '9c98f1aa5e949375f7337d1c651abea2879ece44ce7b2c0ac485b7055687a9d1', 1086, 1448]
];

// Native coordinates, right and bottom exclusive. A transparent gutter is
// included at draw time so filtering at the edge cannot clip the contour.
const rows = [
  ['mara-vega', [123, 34, 264, 304], [421, 45, 533, 297], [710, 92, 838, 265], [1012, 78, 1122, 296], [128, 40, 280, 343], [486, 42, 596, 332], [781, 170, 983, 305]],
  ['tamsin-velez', [120, 341, 265, 611], [418, 353, 529, 610], [710, 398, 841, 573], [1010, 386, 1129, 606], [127, 398, 282, 699], [484, 395, 597, 694], [786, 527, 989, 669]],
  ['idris-kwan', [119, 649, 261, 918], [421, 658, 533, 917], [709, 708, 842, 881], [1009, 688, 1131, 915], [121, 752, 279, 1055], [484, 759, 595, 1044], [777, 891, 987, 1028]],
  ['noor-okafor', [122, 956, 261, 1225], [417, 967, 530, 1225], [711, 1012, 843, 1184], [1008, 999, 1124, 1217], [123, 1111, 284, 1420], [477, 1114, 589, 1403], [780, 1263, 984, 1397]],
  ['bishop-9', [112, 34, 248, 298], [422, 46, 531, 294], [718, 100, 834, 248], [1026, 79, 1142, 279], [120, 37, 296, 344], [487, 36, 606, 339], [754, 164, 994, 317]],
  ['rook', [109, 345, 245, 609], [422, 356, 531, 605], [720, 410, 843, 564], [1024, 389, 1148, 594], [122, 390, 295, 703], [485, 388, 606, 699], [759, 504, 994, 683]],
  ['sanaa-doyle', [110, 651, 248, 917], [421, 665, 531, 916], [723, 713, 845, 875], [1028, 694, 1151, 907], [115, 751, 293, 1059], [486, 756, 604, 1054], [754, 861, 999, 1042]],
  ['maksim-orlov', [109, 961, 248, 1227], [421, 974, 532, 1225], [720, 1020, 842, 1187], [1027, 1006, 1151, 1215], [116, 1106, 296, 1421], [482, 1116, 604, 1418], [754, 1267, 994, 1412]],
  ['inez-harlow', [127, 36, 251, 304], [429, 40, 531, 296], [729, 98, 844, 259], [1014, 82, 1131, 288], [131, 40, 293, 338], [474, 39, 592, 333], [758, 144, 993, 288]],
  ['david-8r', [123, 343, 252, 611], [431, 346, 534, 608], [728, 403, 852, 572], [1014, 380, 1139, 603], [128, 403, 292, 702], [476, 403, 595, 696], [758, 512, 994, 651]],
  ['jun-park', [120, 653, 254, 918], [429, 657, 535, 914], [727, 715, 852, 885], [1014, 691, 1140, 909], [127, 758, 294, 1062], [475, 761, 598, 1057], [759, 870, 994, 1016]],
  ['asha-mbaye', [121, 959, 255, 1231], [430, 967, 532, 1232], [726, 1037, 847, 1188], [1023, 1012, 1137, 1211], [131, 1113, 294, 1419], [474, 1116, 599, 1413], [758, 1225, 994, 1372]],
  ['pablo-reyes', [113, 41, 280, 300], [427, 39, 551, 300], [696, 97, 836, 267], [987, 94, 1129, 297], [119, 27, 288, 339], [467, 32, 605, 334], [757, 157, 1006, 319]],
  ['echo-a', [115, 345, 276, 611], [428, 350, 548, 611], [699, 404, 836, 581], [991, 401, 1141, 613], [111, 387, 282, 700], [469, 392, 603, 696], [757, 520, 1015, 683]],
  ['leila-s-rensen', [112, 652, 279, 919], [428, 652, 548, 919], [699, 708, 834, 884], [990, 711, 1141, 920], [113, 751, 292, 1062], [466, 752, 604, 1058], [757, 882, 1006, 1048]],
  ['cal-mercer', [112, 954, 283, 1224], [428, 952, 551, 1223], [698, 1016, 835, 1196], [990, 1009, 1141, 1224], [113, 1110, 289, 1424], [465, 1113, 604, 1420], [757, 1247, 1007, 1411]]
];

const assets = sheets.map(([name, sha256, width, height]) => Object.freeze({
  imageKey: 'squad-pass19:' + name, path: '/assets/story/ensembles-pass19/' + name + '.png',
  width, height, sha256
}));
export const SQUAD_CREW_SHEETS_PASS19 = Object.freeze(assets);
const definitions = Object.create(null);
function piece([x, y, right, bottom], top, base) {
  const w = right - x, h = bottom - y;
  return Object.freeze({ x: x - 2, y: y - 2, width: w + 4, height: h + 4, w, h,
    originX: w / 2, originY: top * h, endY: base * h });
}
for (const [index, [slug, upper, fore, grip, service, thigh, shin, boot]] of rows.entries()) {
  const group = Math.floor(index / 4);
  const arms = Object.freeze({ sheet: assets[group], upper: piece(upper, .19, .86), fore: piece(fore, .13, .96),
    grip: piece(grip, .13, .67), service: piece(service, .11, .64) });
  const legs = Object.freeze({ sheet: assets[group + 4], thigh: piece(thigh, .15, .84),
    shin: piece(shin, .14, .94), boot: piece(boot, 0, 1) });
  definitions[slug] = Object.freeze({ arms, legs });
}
export const SQUAD_CREW_LIMBS_PASS19 = Object.freeze(definitions);

// Only a named mate currently drawn on the articulated rig requests art.
// One sheet per family and formation, with per-family Canvas fallback.
const requests = new Map();
function ready(sheet) {
  if (!sheet || typeof globalThis.Image !== 'function') return null;
  if (!requests.has(sheet)) {
    const image = new globalThis.Image();
    requests.set(sheet, image);
    image.decoding = 'async';
    image.src = sheet.path;
  }
  const image = requests.get(sheet);
  return image.complete && image.naturalWidth === sheet.width && image.naturalHeight === sheet.height ? image : null;
}
export function squadSleevesReadyPass19(slug) {
  return Boolean(ready(definitions[slug]?.arms.sheet));
}

function stamp(ctx, image, part, anchor, a, b, c, d, pivotX, pivotY) {
  ctx.save();
  try {
    ctx.transform(a, b, c, d, anchor.x, anchor.y);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(image, part.x, part.y, part.width, part.height,
      -pivotX - 2, -pivotY - 2, part.width, part.height);
  } finally {
    ctx.restore();
  }
}

// The same garment serves the two depth layers. Its pivot line follows
// the solved bones; transverse width stays independent of foreshortening.
function segment(ctx, image, part, from, to, width, facing) {
  const x = to.x - from.x, y = to.y - from.y;
  const length = Math.hypot(x, y);
  if (!(length > 1e-6 && width > 0)) return false;
  const across = (facing < 0 ? -1 : 1) * width / (part.w * length);
  const along = 1 / (part.endY - part.originY);
  stamp(ctx, image, part, from, y * across, -x * across, x * along, y * along, part.originX, part.originY);
  return true;
}

export function drawSquadSleevePass19(ctx, slug, arm) {
  const parts = definitions[slug]?.arms;
  const image = ready(parts?.sheet);
  if (!image) return false;
  const hand = arm.kind === 'hand';
  const type = hand ? arm.type === 'grip' ? 'grip' : 'service' : arm.kind;
  const part = parts[type];
  if (!part) return false;
  const width = arm.width * (arm.side === 'far' ? .94 : 1) * (hand ? 1.02 : 1.24);
  return segment(ctx, image, part, arm.from, arm.to, width, arm.facing);
}

// V129 specifies the ankle 10 source units ahead of the heel and 11
// units above a 33-unit sole. The boot rotates and reflects with the contact
// line, without allowing the shin angle to drag the toe off its support.
function shoe(ctx, image, part, leg) {
  const { heel, toe, ankle } = leg;
  const a = (toe.x - heel.x) / part.w, b = (toe.y - heel.y) / part.w;
  const px = part.w * (10 / 33), rise = .48 * part.h;
  const c = (heel.x + px * a - ankle.x) / rise, d = (heel.y + px * b - ankle.y) / rise;
  stamp(ctx, image, part, ankle, a, b, c, d, px, part.h - rise);
}

export function drawSquadTrousersPass19(ctx, slug, { legs, scale = .5, facing = 1 }) {
  const parts = definitions[slug]?.legs;
  const image = ready(parts?.sheet);
  if (!image || !(scale > 0)) return false;
  // Check both legs before painting the first. Partial data keeps the
  // previous single-layer fallback, never a duplicate half-silhouette.
  for (const leg of [legs?.far, legs?.near]) {
    if (!leg || ![leg.hip, leg.knee, leg.ankle, leg.heel, leg.toe].every(p => Number.isFinite(p?.x) && Number.isFinite(p?.y))) return false;
    if (!(Math.hypot(leg.hip.x - leg.knee.x, leg.hip.y - leg.knee.y) > 1e-6
      && Math.hypot(leg.ankle.x - leg.knee.x, leg.ankle.y - leg.knee.y) > 1e-6
      && Math.hypot(leg.toe.x - leg.heel.x, leg.toe.y - leg.heel.y) > 1e-6)) return false;
  }
  for (const side of ['far', 'near']) {
    const leg = legs[side], s = scale * (side === 'far' ? .94 : 1);
    segment(ctx, image, parts.shin, leg.knee, leg.ankle, 17 * s, facing);
    segment(ctx, image, parts.thigh, leg.hip, leg.knee, 22 * s, facing);
    shoe(ctx, image, parts.boot, leg);
  }
  return true;
}
