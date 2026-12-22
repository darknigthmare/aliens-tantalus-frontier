// V188 spec 023 — the vehicles with figures that follow the works. The core catalogue drew hull, speed, load and armour from the
// rank in the list: an M577 had no armour and 90 points of hull, a P-5000 loader outran a tank. It stays untouched; this
// layer replaces the four figures. Seats, families, identifiers and PRICES are unchanged (`priceBasisV188`).
//   speed is read as km/h for ground vehicles (the runtime turns it into 150 + 1.85 × speed, between 170 and 620 px/s) and as an index for the others.
//   Published, from SECONDARY pages (`documentedV188`): M577 150 km/h; Cheyenne 16 t of load; P-5000 lifts 4 t. The pages do not name
//   the book each figure comes from. Everything else is [PROPOSÉ] and only keeps the order: loader < bike < rover < carrier < tank.
import { VEHICLES as CORE_VEHICLES } from './content-core-v50.js';

const APC = 'https://www.avpcentral.com/m577-apc', DROP = 'https://www.avpcentral.com/ud-4-cheyenne-aliens-dropship-overview', LOADER = 'https://alienanthology.fandom.com/wiki/Power_Loader';
const doc = (note, url) => Object.freeze({ note, url });
/** chassis number (001–036) → [hull, speed, load in tonnes, armour, published figure]; [PROPOSÉ] unless stated. */
export const VEHICLE_BASE_FIGURES_V188 = Object.freeze([
  [340, 150, 2, 60, doc('150 km/h sur route', APC)], [340, 150, 2, 60, doc('150 km/h sur route (châssis M577)', APC)], [300, 130, 2, 50],
  [520, 75, 1, 85], [680, 60, 1, 95], [360, 55, 4, 45],
  [160, 10, 4, 15, doc('charge soulevée : 4 000 kg', LOADER)], [260, 12, 4, 45],
  [420, 245, 16, 40, doc('charge utile : 16 000 kg', DROP)], [400, 240, 16, 40], [320, 254, 6, 30],
  [90, 40, 1, 20], [300, 200, 2, 25], [420, 180, 12, 35], [240, 90, 3, 25], [110, 110, 1, 10],
  [320, 60, 8, 30], [220, 50, 5, 25], [120, 20, 1, 20], [220, 80, 3, 25], [240, 170, 3, 25], [70, 160, 0, 5],
  [420, 35, 30, 45], [300, 70, 10, 45], [360, 250, 4, 40], [280, 150, 2, 20], [320, 120, 25, 20], [300, 200, 3, 25],
  [380, 230, 8, 45], [260, 80, 8, 35], [480, 15, 20, 60], [500, 20, 40, 40], [300, 200, 6, 25],
  [420, 20, 10, 55], [200, 110, 3, 20], [280, 12, 4, 55]
].map(Object.freeze));
/** Fit → [hull ×, speed ×, load ×, armour +]; [PROPOSÉ]. */
export const VEHICLE_FIT_FACTORS_V188 = Object.freeze({
  Standard: [1, 1, 1, 0], Recon: [.9, 1.1, .75, -5], Assault: [1.1, .95, .75, 8], Rescue: [1, 1, 1.25, 0], Colonial: [.95, .95, 1.25, -5],
  Frontier: [1.05, 1, 1, 0], Prototype: [1.05, 1.05, 1, 3], Apex: [1.2, 1.05, 1, 5]
});
const correct = (vehicle, index) => {
  const [hull, speed, cargo, armor, documented] = VEHICLE_BASE_FIGURES_V188[index % VEHICLE_BASE_FIGURES_V188.length], [h, s, c, a] = VEHICLE_FIT_FACTORS_V188[vehicle.fit];
  return Object.freeze({ ...vehicle, hull: Math.round(hull * h), speed: Math.round(speed * s), cargo: Math.round(cargo * c), armor: Math.min(100, Math.max(0, armor + a)),
    stowageV188: 30 + Math.min(20, cargo), // [PROPOSÉ] ammunition, fuel and salvage index of a mission (the old load drove it: 0 to 59, mean 29)
    ...(documented ? { documentedV188: documented } : {}),
    priceBasisV188: Object.freeze({ hull: vehicle.hull, speed: vehicle.speed, armor: vehicle.armor }) });
};
export const VEHICLES = Object.freeze(CORE_VEHICLES.map(correct));
