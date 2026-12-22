import { WEAPONS } from './weapons-v188.js';

/** Spec 022: a weapon without a plate of its own is held with the plate of its closest relative, so the hands close on ONE
 * weapon instead of the figure's built-in rifle under a drawn silhouette. Presentation only: name, figures, sounds and the
 * armoury's schematic stay those of the weapon itself. Relatives are chosen by class and shape [PROPOSÉ]; they are not the
 * exact prop, which remains to be drawn. */
const CLASS = { shotgun: 7, flame: 6, flamethrower: 6, melee: 33, prod: 33, pistol: 3, rifle: 153, launcher: 13, smg: 8, energy: 160, sniper: 9, heavy: 16, device: 14 };
const NAMED = {
  206: 157, 209: 165, 219: 156, 226: 156, 243: 148, 254: 165, 275: 156, 276: 148, // shotguns
  257: 152, 265: 39, 199: 158, 204: 170, 208: 21, 225: 4, 246: 164, 247: 177, 248: 21, 249: 167, 284: 4, // flame, sidearms
  227: 2, 236: 1, 262: 1, 266: 1, 280: 1, 278: 17, 281: 17, 201: 168, 211: 172, 217: 172, 220: 174, 241: 159, 279: 19, 287: 24, 292: 174, // rifles
  258: 34, 268: 12, 295: 11, 301: 24, 221: 155, 222: 8, 242: 151, 294: 164, // launchers, SMGs
  223: 168, 259: 168, 277: 39, 297: 40, 298: 34, 239: 163, 240: 163, 271: 162, // energy, scoped rifles
  228: 5, 263: 5, 267: 5, 283: 5, 235: 150, 269: 18, 305: 5, 306: 39, 307: 11, // spec 023, lot D: smartgun, sentries
  302: 16, 303: 25, 304: 11, 308: 2, 309: 153, 310: 1, 311: 1, 312: 1, 313: 1, 314: 17, 316: 168, 319: 8, 321: 164, 323: 166, 324: 11 // smartguns, rotary and heavy rifles
};
const numberOf = id => Number(/^weapon-(\d{3})/.exec(id || '')?.[1]) || 0;
const byNumber = new Map(WEAPONS.map(weapon => [numberOf(weapon.id), weapon]));
const STANDINS = new Map(WEAPONS.filter(weapon => weapon.placeholderCategoryV188)
  .map(weapon => [weapon.id, byNumber.get(NAMED[numberOf(weapon.id)] || CLASS[weapon.placeholderCategoryV188]) || null]));

/** The weapon whose plate is held in place of this one, or null when the weapon has its own. */
export const heldWeaponStandinV188 = weapon => STANDINS.get(weapon?.id) || null;
