// V188 spec 023 — equipment filed by what it does. The core catalogue drew `utility` and `mass` from the rank in the list, and
// the mission reads `utility`: a cutting torch filed « medical » handed out four medkits, a pathogen scanner eight, a drone
// controller six; a medkit filed « defense » thickened the armour. This layer files each object by its use and gives
// it a plausible mass [PROPOSÉ]. `defense` is worn protection only (it adds armour);
// sentries, mines and traps control the ground. Charges, identifiers and prices are unchanged (`priceBasisV188`).
import { EQUIPMENT as CORE_EQUIPMENT } from './content-core-v50.js';

/** Object → [use, mass in kg]. */
export const EQUIPMENT_USES_V188 = Object.freeze({
  'Motion Tracker': ['recon', 2.5], 'Access Tuner': ['engineering', 1.2], 'Maintenance Jack': ['engineering', 4], 'Cutting Torch': ['engineering', 3.5],
  Flashlight: ['recon', .4], Medkit: ['medical', 1.5], 'Trauma Kit': ['medical', 4], Rebreather: ['survival', 3],
  'M3 Personnel Armor': ['defense', 8], 'APE Suit': ['defense', 14], 'Pressure Suit': ['survival', 18], 'Hazmat Suit': ['survival', 6],
  'Welding Kit': ['engineering', 6], 'Portable Battery': ['engineering', 5], 'Seismic Surveyor': ['recon', 7], 'Pathogen Scanner': ['recon', 1.8],
  'Neuro-Link Helmet': ['control', 2.2], 'ATARAX Control Rig': ['control', 7], 'Ripper Xenoarmor': ['defense', 16], 'Portable Sentry': ['control', 15],
  'Ammo Satchel': ['survival', 6], 'Drone Controller': ['recon', 1.5], 'Signal Jammer': ['control', 3], 'Cryo Mine': ['control', 2.5],
  'Incinerator Fuel Pack': ['survival', 8], 'Electroshock Trap': ['control', 3], 'Catch Pole': ['control', 2], 'Portable Quarantine': ['control', 12],
  'Synthetic Repair Kit': ['engineering', 3.5], 'Colony Beacon': ['recon', 4]
});
export const EQUIPMENT = Object.freeze(CORE_EQUIPMENT.map(item => {
  const [utility, mass] = EQUIPMENT_USES_V188[item.name.split(' — ')[0]];
  return Object.freeze({ ...item, utility, mass, priceBasisV188: Object.freeze({ charges: item.charges, mass: item.mass }) });
}));
