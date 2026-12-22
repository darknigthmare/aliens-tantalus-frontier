// V188 spec 023 — lot D: 25 hand-held weapons of the franchise that the armoury did not have (ids 302–326).
// Same contract as lots B and C (weapon-catalog-franchise-v188.js), kept in its own module because those files belong to
// the Xeno Trials replay identity. Nothing here is certified identical to the works: every page read is SECONDARY (a fan
// site); no book, comic or game was opened. `documented` holds only what the page states; every other number is [PROPOSÉ].
// Left out: M402 mortar (crew-served), vehicle turrets and missiles, fan-game weapons, Predator weapons (owner's rule).
import { PROVISIONAL_PLAQUE_ADMISSION_V188 } from './weapon-provisional-plaque-v188.js';

const freeze = value => { if (value && typeof value === 'object' && !Object.isFrozen(value)) { Object.values(value).forEach(freeze); Object.freeze(value); } return value; };
const TM = 'https://www.avpcentral.com/aliens-colonial-marines-technical-manual', HISTORY = 'https://avpcentral.com/m41a-pulse-rifle-history-and-variants',
  AFE2 = 'https://www.avpcentral.com/aliens-fireteam-2-weapons', ARSENAL = 'https://avpcentral.com/colonial-marine-weapons-uscm-arsenal';
const MANUAL = 'Colonial Marines Technical Manual (1995)', FIRETEAM = 'Aliens: Fireteam Elite 2', NIGHTMARE = 'Aliens: Nightmare Asylum (comics)', BUG = 'Aliens: Bug Hunt (nouvelles)';
const FAN = 'fan-writeup-secondary', P = '[PROPOSÉ]';
const PLATE = ' Plaque provisoire dessinée.', PLATE_EN = ' Provisional drawn plaque.';
const row = (n, slug, name, work, url, [family, tags, cat, mech], feed, ammo, stats, fr, en, documented, toDefine, more = {}) => ({
  n, slug, name, work, url, family, tags, cat, mech, feed, ammo, stats, fr: fr + PLATE, en: en + PLATE_EN,
  documented: [].concat(documented).map(text => text + ' (page AVP Central)'), toDefine: [...[].concat(toDefine), 'plaque native'], source: 'USCM', ...more });
const RIFLE = ['ballistic', ['rifle', 'portable'], 'rifle', 'automatic-rifle'], SMG = ['ballistic', ['smg', 'portable'], 'smg', 'automatic-smg'];
const box = (capacity, source = null) => ['box', capacity, source, source ? 'count given by the page' : 'capacity not stated'];
const DEVICE = ['explosive', ['launcher', 'portable'], 'device', 'thrown-device-v188'];
const NO_FIGURE = 'capacité et cadence (aucun chiffre sur la page)';

export const WEAPON_LOT_D_ROWS_V188 = freeze([
  row(302, 'm41ae2-heavy-pulse-rifle', 'M41AE2 Heavy Pulse Rifle', MANUAL, TM, RIFLE, box(300, TM), '10 × 24 mm sans étui', [24, 11, 2.8, 36],
    'Version d’appui du M41A selon le Technical Manual : sans lance-grenades, canon allongé de 8 cm, bipied et chargeur en L de 300 coups en option.',
    'Support version of the M41A according to the Technical Manual: no grenade launcher, a barrel 8 cm longer, a bipod and an optional 300-round L-feed clip.',
    ['chargeur en L de 300 coups en option', 'canon allongé de 8 cm, bipied, lance-grenades retiré'], ['cadence', 'effet du bipied']),
  row(303, 'm78-pig-plasma-rifle', 'M78 PIG', MANUAL, TM, ['energy', ['charged', 'heavy'], 'energy', 'phased-plasma-charge'], ['cell', 30, TM, 'feed of vaporised metal'], 'tellurure de cadmium vaporisé', [190, .33, 3.4, 90],
    'Fusil à plasma antichar de 15,2 kg du Technical Manual. Il se charge avant chaque tir : trois secondes selon la page, d’où une cadence très lente. Alimentation de 30 coups.',
    'Anti-armour plasma rifle of 15.2 kg from the Technical Manual. It charges before each shot: three seconds according to the page, hence a very slow rate of fire. 30-round feed.',
    ['15,2 kg', 'alimentation de 30 coups', 'charge de trois secondes, blindage percé à 1 000 m'], 'temps de charge à l’écran (0,55 s, puis attente entre deux tirs)'),
  row(304, 'm83a2-sadar', 'M83A2 SADAR', MANUAL, TM, ['explosive', ['launcher', 'heavy'], 'launcher', 'disposable-rocket-tube'], ['single', 1, TM, 'one-shot disposable tube'], 'roquette', [150, .7, 3, 80],
    'Tube lance-roquettes jetable à un coup, 3,1 kg, 64 cm replié et 90 cm déployé selon le Technical Manual.',
    'Disposable one-shot rocket tube, 3.1 kg, 64 cm closed and 90 cm extended according to the Technical Manual.',
    ['un seul coup, tube jetable', '3,1 kg ; 64 cm replié, 90 cm déployé', 'tir non guidé utile à moins de 200 m environ'], 'autodirecteur non simulé'),
  row(305, 'm38-smartgun', 'M38 Smartgun', MANUAL, TM, ['ballistic', ['heavy', 'smartgun'], 'heavy', 'belt-fed-smartgun'], ['belt', 200, null, 'capacity not stated; the M56 value is kept'], '10 mm [À DÉFINIR]', [27, 9, 3, 32],
    'Prédécesseur du M56, resté dans les armureries comme arme de secours selon le Technical Manual.',
    'Predecessor of the M56, kept in lockers as a backup according to the Technical Manual.',
    'ancien modèle conservé comme arme de secours', NO_FIGURE),
  row(306, 'ua-571-d-laser-sentry', 'UA 571-D Laser Sentry', MANUAL, TM, ['energy', ['laser', 'heavy', 'sentry'], 'energy', 'sentry-laser'], ['cell', 120, null, 'capacity not stated'], 'cellule d’énergie [À DÉFINIR]', [78, 6, 3.6, 45],
    'Version laser de la tourelle UA 571-C selon le Technical Manual. Ici elle se tire à la main, comme la 571-C de l’armurerie.',
    'Laser version of the UA 571-C sentry according to the Technical Manual. Here it is fired by hand, like the 571-C of the armoury.',
    'modèle laser de la famille UA 571', [NO_FIGURE, 'pose au sol']),
  row(307, 'ua-571-f-grenade-sentry', 'UA 571-F Grenade Sentry', MANUAL, TM, ['explosive', ['launcher', 'heavy', 'sentry'], 'launcher', 'sentry-grenade-launcher'], ['belt', 24, null, 'capacity not stated'], 'grenades de 40 mm', [52, 1.6, 3.6, 25],
    'Version lance-grenades de 40 mm de la tourelle UA 571-C selon le Technical Manual. Ici elle se tire à la main.',
    '40 mm grenade version of the UA 571-C sentry according to the Technical Manual. Here it is fired by hand.',
    'modèle à grenades de 40 mm de la famille UA 571', [NO_FIGURE, 'pose au sol']),
  row(308, 'harrington-automatic-rifle', 'Harrington Automatic Rifle', BUG, HISTORY, RIFLE, box(30), '6,8 mm perforante', [27, 8, 2.1, 38],
    'Fusil des Marines avant le M41, en 6,8 mm perforant, avec lance-grenades à pompe sous le canon.',
    'Marine rifle before the M41, firing 6.8 mm armour-piercing rounds, with a pump grenade launcher under the barrel.',
    ['munition de 6,8 mm perforante', 'lance-grenades à pompe superposé'], NO_FIGURE),
  row(309, 'weyland-storm-rifle', 'Weyland Storm Rifle', 'Prometheus (promotion)', HISTORY, RIFLE, box(40), '[À DÉFINIR]', [26, 8.5, 2, 34],
    'Fusil de Weyland Corp présenté dans la promotion de Prometheus comme capable de suivre des cibles à très longue distance.',
    'Weyland Corp rifle shown in the promotion of Prometheus as able to track targets at very long distance.',
    'suivi de cible annoncé à plus de 500 km (argument publicitaire)', [NO_FIGURE, 'suivi de cible non simulé'], { source: 'Weyland Corp' }),
  row(310, 'm41-darnall-prototype', 'M41 Darnall Prototype', BUG, HISTORY, RIFLE, box(60), '12 mm Darnall sans étui', [35, 7, 2.4, 40],
    'Prototype artisanal du M41, en 12 mm sans étui, à chargeur en U et lance-grenades à pompe.',
    'Home-built prototype of the M41, firing 12 mm caseless, with a U-bend magazine and a pump grenade launcher.',
    ['12 mm Darnall sans étui', 'chargeur en U', 'lance-grenades à pompe'], NO_FIGURE),
  row(311, 'm41a-mk2-pulse-rifle', 'M41A MK2 Pulse Rifle', 'Aliens: Colonial Marines', HISTORY, RIFLE, box(60), '10 × 24 mm sans étui', [22, 9.5, 1.9, 30],
    'Fusil d’assaut du jeu Aliens: Colonial Marines, en 10 × 24 mm sans étui.', 'Assault rifle from the game Aliens: Colonial Marines, firing 10 × 24 mm caseless.',
    'munition de 10 × 24 mm sans étui', NO_FIGURE),
  row(312, 'm41e-pulse-rifle', 'M41E Pulse Rifle', NIGHTMARE, HISTORY, RIFLE, box(60), '[À DÉFINIR]', [21, 9.5, 1.7, 28],
    'Version plus légère et plus compacte du M41A dans les récits de la guerre de la Terre. Portée d’environ 500 m, 100 m pour le lance-grenades.',
    'Lighter, more compact version of the M41A in the Earth War stories. Range of about 500 m, 100 m for the grenade launcher.',
    ['portée d’environ 500 m', 'lance-grenades limité à 100 m'], NO_FIGURE),
  row(313, 'ripley-pulse-rifle-mark-2', 'Ripley’s Pulse Rifle Mark 2', NIGHTMARE, HISTORY, RIFLE, box(95), '10 × 24 mm sans étui [À VÉRIFIER]', [23, 10, 2.3, 32],
    'M41A modifié à la fin de Nightmare Asylum : un lance-flammes et un lance-roquettes y sont ajoutés. Le lance-roquettes n’est pas jouable ici.',
    'M41A modified at the end of Nightmare Asylum: a flamethrower and a rocket launcher are added to it. The rocket launcher is not playable here.',
    'M41A assemblé avec un lance-flammes et un lance-roquettes', [NO_FIGURE, 'lance-roquettes non jouable']),
  row(314, 'f44a-pulse-rifle', 'F44A Pulse Rifle', FIRETEAM, AFE2, RIFLE, box(120), '[À DÉFINIR]', [20, 10.5, 2.2, 28],
    'Fusil automatique d’Aliens: Fireteam Elite 2, à grand chargeur et aide à la visée sommaire.', 'Automatic rifle from Aliens: Fireteam Elite 2, with a large magazine and a rudimentary aiming assist.',
    'grand chargeur, aide à la visée sommaire', NO_FIGURE),
  row(315, 'l36-halberd-mk2', 'L36 Halberd Mk.2', FIRETEAM, AFE2, RIFLE, box(45), '[À DÉFINIR]', [17, 13, 1.9, 25],
    'Fusil automatique de Weyland-Yutani, l’un des plus rapides en service courant selon la page.', 'Weyland-Yutani automatic rifle, one of the fastest in regular use according to the page.',
    'l’un des fusils les plus rapides en service courant', NO_FIGURE, { source: 'Weyland-Yutani' }),
  row(316, 'ev-87-zvezda-mk2', 'EV-87 Zvezda Plasma Rifle Mk.2', FIRETEAM, AFE2, ['energy', ['plasma', 'portable'], 'energy', 'plasma-heat-system'], ['cell', 40, null, 'heat system; capacity not stated'], 'plasma', [29, 6, 2.2, 30],
    'Fusil à plasma automatique à faible recul, pour la courte et la moyenne portée. La source parle d’un système de chaleur ; une cellule le remplace ici.', 'Automatic plasma rifle with low recoil, for short to medium range. The source describes a heat system; a cell stands in for it here.',
    ['automatique, faible recul', 'courte à moyenne portée, système de chaleur'], ['surchauffe non simulée', NO_FIGURE]),
  row(317, 'bd-14-gecho', 'BD-14 Gecho', FIRETEAM, AFE2, RIFLE, box(36), '[À DÉFINIR]', [25, 8, 2, 30],
    'Fusil automatique de grande taille du fabricant Pranali.', 'Full-size automatic rifle made by Pranali.', 'fusil de taille standard du fabricant Pranali', NO_FIGURE, { source: 'Pranali' }),
  row(318, 'type-102-directed-force-sniper', 'Type 102 Directed Force Sniper', FIRETEAM, AFE2, ['ballistic', ['sniper', 'precision'], 'sniper', 'electrically-charged-rounds'], box(6), 'balles chargées électriquement', [98, 1, 2.4, 68],
    'Fusil de précision tirant des balles chargées électriquement ; réservé à la classe Medic dans le jeu d’origine.', 'Sniper rifle firing electrically charged rounds; reserved for the Medic class in the source game.',
    'balles chargées électriquement', [NO_FIGURE, 'effet électrique non simulé']),
  row(319, 'm39a2-smg', 'M39A2 SMG', FIRETEAM, AFE2, SMG, box(48), '[À DÉFINIR]', [16, 13, 1.6, 18],
    'Pistolet-mitrailleur d’Aliens: Fireteam Elite 2, successeur du M39.', 'Submachine gun from Aliens: Fireteam Elite 2, successor of the M39.', 'pistolet-mitrailleur de combat rapproché', NO_FIGURE),
  row(320, 'bd-21-khokosh-smg', 'BD-21 Khokosh SMG', FIRETEAM, AFE2, SMG, box(40), '[À DÉFINIR]', [21, 8, 1.7, 22],
    'Pistolet-mitrailleur plus lent que la moyenne, à cadence variable dans le jeu d’origine. Seul le réglage lent est jouable.', 'Submachine gun slower than most, with a variable rate of fire in the source game. Only the slow setting is playable.',
    'cadence de base plus faible que la plupart des SMG, option de cadence variable', [NO_FIGURE, 'cadence variable non simulée']),
  row(321, 'x43a-barrage-flechette-smg', 'X43A Barrage Flechette SMG', FIRETEAM, AFE2, ['ballistic', ['smg', 'flechette', 'portable'], 'smg', 'flechette-smg'], box(42), 'fléchettes', [18, 10, 1.8, 40],
    'Pistolet-mitrailleur qui tire des fléchettes au lieu de balles.', 'Submachine gun that fires flechettes instead of bullets.', 'tire des fléchettes', NO_FIGURE),
  row(322, 'm4-service-pistol', 'M4 Service Pistol', FIRETEAM, AFE2, ['ballistic', ['sidearm', 'portable'], 'pistol', 'semi-automatic-pistol'], box(15), '9 mm', [27, 4.4, 1.5, 22],
    'Pistolet américain de 9 mm, différent du M4A3 d’Aliens selon la page.', 'American 9 mm pistol, a different gun from the M4A3 of Aliens according to the page.', ['9 mm, fabrication américaine', 'distinct du M4A3'], NO_FIGURE),
  row(323, 'p649-hel-mk2', 'P.649 Hel Mk.2', FIRETEAM, AFE2, ['energy', ['charged', 'heavy'], 'energy', 'variable-charge-laser'], ['cell', 12, null, 'capacity not stated'], 'cellule d’énergie [À DÉFINIR]', [115, .8, 2.8, 70],
    'Laser à haute énergie du projet 649, à charge variable. Une seule charge est jouable.', 'High-energy laser of Project 649, with a variable charge. A single charge level is playable.', 'arme à énergie à charge variable', [NO_FIGURE, 'charge variable non simulée']),
  row(324, 'skeeter-launcher', 'Skeeter Launcher', 'Aliens versus Predator Gold Edition', ARSENAL, ['explosive', ['launcher', 'heavy'], 'launcher', 'bouncing-missile-launcher'], box(5), 'missile Skeeter', [92, .9, 3, 55],
    'Lance-missiles antichar ajouté par l’édition Gold d’Aliens versus Predator. Le missile peut rebondir avant d’exploser dans le jeu d’origine ; pas ici.', 'Anti-armour missile launcher added by the Gold Edition of Aliens versus Predator. The missile can bounce before exploding in the source game; not here.',
    'missile antichar qui peut rebondir avant d’exploser', [NO_FIGURE, 'rebond non simulé']),
  row(325, 'mega-grenade', 'Mega Grenade', 'Aliens: Hive War (comics)', ARSENAL, DEVICE, ['carried', 2, null, 'carried count'], 'grenades portées', [105, .7, 1.4, 40],
    'Grosse grenade à main lancée par le sergent Apone dans Aliens: Hive War.', 'Large hand grenade thrown by Sergeant Apone in Aliens: Hive War.', 'explosif lancé à la main', 'puissance et retard', { device: { radius: 210, fuse: 1.5, status: null } }),
  row(326, 'pulse-bomb', 'Pulse Bomb', 'Aliens: 45 Seconds (comics)', ARSENAL, DEVICE, ['carried', 1, null, 'carried count'], 'charge portée', [160, .5, 1.6, 60],
    'Charge de démolition portative à minuterie de 45 secondes dans Aliens: 45 Seconds. Le retard est ramené à 4 secondes pour rester jouable.', 'Portable demolition charge with a 45-second timer in Aliens: 45 Seconds. The delay is cut to 4 seconds to stay playable.',
    'minuterie de quarante-cinq secondes', ['puissance et principe', 'minuterie de 45 s non reprise'], { device: { radius: 260, fuse: 4, status: null } })
]);
/** Research rows: every weapon is recorded with its page before the entry that cites it. */
export const WEAPON_LOT_D_RESEARCH_V188 = freeze(WEAPON_LOT_D_ROWS_V188.map(r => ({ id: 'proposed-v188-' + r.slug, name: r.name, work: r.work, sourceUrl: r.url,
  priority: 'P1', admission: 'RESEARCH_ONLY', canonExact: false, evidence: 'recorded-with-source-v188' })));
export const WEAPON_CATALOG_LOT_D_V188 = freeze(WEAPON_LOT_D_ROWS_V188.map(r => ({
  provenance: 'licensed-reference-project-adaptation', mark: 'Standard', rarity: 'rare', canonExact: false,
  statsPolicy: 'v188-proposed-project-tuning-not-source-statistics', visualStatus: 'canvas-placeholder-native-plaque-required',
  referenceStatus: 'SOURCE_IDENTITY_NO_PLAQUE', plaqueStatus: 'provisional-drawn', admissionV188: PROVISIONAL_PLAQUE_ADMISSION_V188,
  id: 'weapon-' + r.n + '-' + r.slug, name: r.name, canonicalName: `${r.name} (${r.work})`, family: r.family, source: r.source,
  damage: r.stats[0], fireRate: r.stats[1], magazine: r.feed[1], reload: r.stats[2], penetration: r.stats[3], tags: r.tags,
  placeholderCategoryV188: r.cat, sourceWork: r.work, appearances: [r.work], researchId: 'proposed-v188-' + r.slug, sourceUrl: r.url, sourceRefs: [],
  identityEvidence: FAN, identityVerified: false, sourceMechanism: r.mech, ammunitionV188: r.ammo,
  feedV188: { kind: r.feed[0], capacity: r.feed[1], capacitySource: r.feed[2], capacityDocumented: Boolean(r.feed[2]), note: r.feed[3] },
  lotV188: 'D', ...(r.device ? { thrownDeviceV188: { ...r.device } } : {}), description: r.fr })));
export const WEAPON_LOT_D_IDS_V188 = Object.freeze(WEAPON_CATALOG_LOT_D_V188.map(weapon => weapon.id));
/** Three separated statuses, as for lots B and C. */
export const WEAPON_LOT_D_LEDGER_V188 = freeze(WEAPON_LOT_D_ROWS_V188.map((r, i) => ({ weaponId: WEAPON_LOT_D_IDS_V188[i], name: r.name, work: r.work, lot: 'D', sourceUrl: r.url, evidence: FAN,
  documented: r.documented, toDefine: r.toDefine, canonExact: false, plaque: 'provisional-drawn',
  adapted: [`dégâts ${r.stats[0]}`, `cadence ${r.stats[1]}/s`, `rechargement ${r.stats[2]} s`, `pénétration ${r.stats[3]}`, ...(r.feed[2] ? [] : [`capacité ${r.feed[1]}`]),
    ...(r.device ? [`rayon ${r.device.radius} px`, `délai ${r.device.fuse} s`] : [])].map(text => `${text} ${P}`) })));
/** [French, English] descriptions, registered by app.js. */
export const WEAPON_LOT_D_PAIRS_V188 = freeze(WEAPON_LOT_D_ROWS_V188.map(r => [r.fr, r.en]));
