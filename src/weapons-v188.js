// V188 spec 022 — the armoury with the figures of the franchise. The core catalogue (content-core-v50.js) gave weapons
// 002 to 040 statistics computed from their rank in the list: 18 rounds for an M41A2, 41 for a sentry gun. It stays
// untouched (the Xeno Trials replay identity covers it); this layer corrects the models for which a figure is published.
// Every source is SECONDARY (summaries of the Colonial Marines Technical Manual of 1995, game guides): no film, manual or
// game was opened, so nothing here claims to be exact. Models without a published figure keep theirs.
// Owner decision RN-9 (2026-12-23): the VP70 takes 18 rounds and the bolt gun one bolt at a time (they were 52 and 61).
// Second decision of the same day: the bow, the harpoon gun and the sonic harpoon also load one projectile at a time;
// what a Marine carries is capped in weapon-arsenal-v188.js (`ARSENAL_CARRY_V188`);
// launchers hold one rocket and the revolver six rounds through the arsenal rules (A2-A4), the surplus going to the reserve.
//   magazine: the published figure; where sources disagree, the one kept is named.
//   fireRate, reload, damage: [PROPOSÉ] (the M39 cadence is the published 500 a minute). Damage is set so that the
//   sustained damage on an armoured warrior stays close to what it was: more rounds, lighter hits. Prices are unchanged
//   (`priceBasisV188`).
import { WEAPONS as CORE_WEAPONS, WEAPON_FINISH_BONUS_V188 } from './content-core-v50.js';
import { WEAPON_CATALOG_LOT_D_V188 } from './weapon-catalog-lot-d-v188.js';

const TM = 'https://www.avpcentral.com/aliens-colonial-marines-technical-manual', HISTORY = 'https://avpcentral.com/m41a-pulse-rifle-history-and-variants';
const fix = (magazine, fireRate, reload, damage, note, url) => Object.freeze({ magazine, fireRate, reload, damage, note, url });
export const WEAPON_DOCUMENTED_FIGURES_V188 = Object.freeze({
  'weapon-002-m41a2-pulse-rifle': fix(69, 7.7, 1.5, 21, '69 (Aliens: Fireteam Elite) ; d’autres guides donnent 50 ou 60', HISTORY),
  'weapon-003-m4a3-service-pistol': fix(12, 4.6, 1.5, 41, '12', TM),
  'weapon-004-vp70-combat-pistol': fix(18, 5.9, 1.5, 39, '18, le pistolet réel', 'https://en.wikipedia.org/wiki/Heckler_%26_Koch_VP70'),
  'weapon-005-m56-smartgun': fix(200, 10, 2.2, 36, 'sources en désaccord : 150, 200 ou 500 ; 200 gardé, comme l’entrée M56A2', 'https://alienanthology.fandom.com/wiki/Smartgun'),
  'weapon-006-m240-incinerator-unit': fix(200, 10, 2.4, 56, 'environ 20 secondes de feu', TM),
  'weapon-008-m39-submachine-gun': fix(48, 8.3, 1.8, 23, '48 et 500 coups par minute (Aliens: Colonial Marines)', 'https://weyland.fandom.com/wiki/M39_Submachine_Gun'),
  'weapon-009-m42a-scope-rifle': fix(15, 2, 1.6, 68, '15', TM),
  'weapon-015-ua-571-c-sentry-gun': fix(500, 12, 4, 32, '500', TM),
  'weapon-022-bolt-gun': fix(1, 1.4, 1.2, 150, 'un boulon à la fois (Alien: Isolation)', 'https://www.gosunoob.com/alien-isolation/weapons-guide/'),
  'weapon-023-compound-bow': fix(1, 2.5, .8, 95, 'une flèche à la fois [PROPOSÉ]', null),
  'weapon-024-harpoon-gun': fix(1, 1.4, 1.4, 170, 'un harpon à la fois [PROPOSÉ]', null),
  'weapon-034-sonic-harpoon': fix(1, 1.4, 1.2, 165, 'un harpon à la fois [PROPOSÉ]', null),
  'weapon-017-f44aa-pulse-rifle': fix(400, 11.8, 1.8, 29, 'sources en désaccord : 400 ou 450', 'https://www.hookandbarrel.com/shooting/m41a-pulse-rifle-alien-romulus')
});
const correct = (weapon, index) => {
  const base = index < 146 && CORE_WEAPONS[index % 40], figures = base && WEAPON_DOCUMENTED_FIGURES_V188[base.id];
  if (!figures) return weapon;
  const { magazine, fireRate, reload, damage, note, url } = figures;
  return Object.freeze({ ...weapon, magazine, fireRate, reload, damage: Math.round(damage * (1 + (index < 40 ? 0 : WEAPON_FINISH_BONUS_V188[weapon.mark] || 0))),
    statsPolicy: 'documented-magazine-v188', documentedV188: Object.freeze({ magazine: note, url }),
    priceBasisV188: Object.freeze({ damage: weapon.damage, magazine: weapon.magazine, penetration: weapon.penetration }) });
};
export const WEAPONS = Object.freeze([...CORE_WEAPONS.map(correct), ...WEAPON_CATALOG_LOT_D_V188]); // spec 023: + 25 missing weapons
