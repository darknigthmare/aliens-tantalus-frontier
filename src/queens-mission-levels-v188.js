// V188 — dedicated levels of « La Saison des Reines », arcs 2 (Echo Basin) and 3 (TR-0), for the six
// missions the campaign owns there (bible §14.5, §14.6, §30.2, §30.3; spec 011, T106):
// 2.1 `queens-2-1-relais`, 2.2 `queens-2-2-sol`, 2.4 `queens-2-4-aire`, 2.5 `queens-2-5-carte`,
// 3.1 `queens-3-1-peau`, 3.2 `queens-3-2-ombelle`. A layer on top of the generated templates the
// missions already use, built like the colony and station levels (colony-mission-levels-v188.js,
// station-mission-levels-v188.js). Ids, titles, campaign objectives, rewards, the `sideCampaignsV188`
// save field, the order of the arcs, the return scenes and the reused chapters (2.3, 3.3-3.4, 3.5) are
// not touched: the layer only replaces the generic encounter (template roster, generator loop, archive
// terminal, the player's M577) with authored phases, and answers the objective runtime itself.
//
// Set pieces, each a rule of play [PROPOSÉ]:
// - 2.1, the motion tracker fooled by the echoes of the canyon: before each of three attacks the tracker
//   shows the pack and its echo. A real contact returns on every sweep and comes closer; an echo skips
//   one sweep in two and keeps its distance. Lowering the storm shutter on the pack's side thins it;
// - 2.2, the ground that opens: the miners' hauler raises vibrations while it rolls on soft rock and
//   sheds them while halted on a reinforced slab; at the top of the gauge the rock opens under it. A
//   squad that lingers on soft rock is dug under as well. The burrowing lineage climbs out of the breach;
// - 2.4, the fight at altitude: the gliding lineage lands in dives on the ledges, gusts push whoever
//   stands upright towards the drop, three nests hang under the overhangs, and the Queen is fought on
//   her eyrie, a 2.5D depth section (`queens-2-4-eyrie`, depth-hold-sections-v188.js);
// - 3.1 and 3.2, the noise alert of TR-0: shots, upright movement, cutting resin and the membranes of
//   the crust raise a noise level that wakes the hive in three steps; crouched movement is silent, the
//   crust vents muffle, and the bone ridge avoids the membranes.
//
// Rules shared by the six levels [PROPOSÉ] (1 m ≈ 51 px, marine 44 × 92 px), the same as the colony and
// station levels: a hostile spawn appears behind a 900 px safe zone and waits 4 s (grace); each phase
// writes one checkpoint when it starts, and a resume or a retry lands there with the phase as it began
// (resume field `queensLevelV188`); a held interaction (E) advances while held in reach, a hit pauses it.
// One exception is the set piece of 2.2: a breach opens where the convoy or the squad stands, after a
// 2.5 s warning; what climbs out still waits its 4 s, and no breach opens within 900 px of the drop.
//
// Fidelity (no 1:1 claim; documented / adapted / to define):
// - documented: the motion tracker and its false readings (Aliens, 1986; Alien: Isolation, 2014);
//   creatures coming through floors and ceilings (Aliens, 1986); the organism taking traits from its
//   host and surroundings (Alien 3, 1992); a hive that reacts to disturbance, resin over a company
//   installation (Aliens, 1986); eggs carried between worlds for the company (Alien, 1979; Aliens, 1986);
// - adapted by the project: Echo Basin, Gorge-Seize, the burrowing and gliding lineages, the flying
//   Queen (the royal caste of the catalogue stands for her on the ground), TR-0, Ombelle Base, every
//   rule above (echo parity, vibration gauge, gusts, noise thresholds);
// - to define: final art of every placeholder slot (queens-level-art-v188.js), voices, the lineages'
//   own caste variants (the rosters use the existing castes of the catalogue).
import { queensLevelPlacesV188, queensRouteDeckV188, queensRouteOfV188 } from './queens-level-places-v188.js';
import { drawQueensLevelSlotV188 } from './queens-level-art-v188.js';
import { stepStationHoldV188, stationSpawnXV188 } from './station-mission-levels-v188.js';

export const QUEENS_LEVEL_IDS_V188 = Object.freeze(['queens-2-1-relais', 'queens-2-2-sol', 'queens-2-4-aire', 'queens-2-5-carte', 'queens-3-1-peau', 'queens-3-2-ombelle']);
export const isQueensLevelCampaignV188 = id => QUEENS_LEVEL_IDS_V188.includes(typeof id === 'string' ? id : id?.id);
export const QUEENS_EYRIE_DEPTH_ID_V188 = 'queens-2-4-eyrie';

/** [PROPOSÉ] timings, counts and distances of the dedicated levels. */
export const QUEENS_LEVEL_RULES_V188 = Object.freeze({
  pxPerMetre: 51, marine: Object.freeze({ w: 44, h: 92 }), safeZonePx: 900, graceSeconds: 4, reach: 76, damagePause: .9,
  holds: Object.freeze({ nest: 4, registry: 5, hatch: 5, resin: 5, power: 5, registers: 5 }),
  echo: Object.freeze({ alerts: 3, firstQuiet: 3, quietSeconds: 6, approachSeconds: 14, startDistance: 860, endDistance: 520, echoDistance: 640,
    fullWave: 4, thinnedWave: 2, digSeconds: 6, spawnEvery: 1.2 }),
  ground: Object.freeze({ speed: 60, escortRadius: 420, escortHeight: 150, fillSeconds: 10, drainSeconds: 4, warnSeconds: 2.5, integrity: 3, breachRadius: 90, damage: 18,
    squadSoftSeconds: 6, convoyBurrowers: 2, squadBurrowers: 1 }),
  eyrie: Object.freeze({ pulses: 2, gustEvery: 14, gustWarn: 2, gustSeconds: 3, gustPush: 150, fallDamage: 20, fallDrop: 90, diveSeconds: 1.6, diveHeight: 300, diveRun: 260 }),
  noise: Object.freeze({ max: 100, shot: 14, shotRadius: 780, runPerSecond: 7, runSpeed: 150, cutPerSecond: 6, membrane: 25, quietAfter: 1.5, decayPerSecond: 5,
    caveGain: .4, interiorGain: .7, stir: 40, wake: 70, alert: 100, rearm: 15, alertSeconds: 20, alertWaveEvery: 8, spawnEvery: 1.2,
    // Owner decision V-7e (2026-11-29): 3.1 by the exposed plateau — a noisy landing on the crust (above the stir threshold).
    plateauLanding: 45 })
});
const R = QUEENS_LEVEL_RULES_V188;
const SOURCES = Object.freeze({ drone: 'enemy-004-drone-big-chap', crusher: 'enemy-009-crusher', burster: 'enemy-016-burster', runner: 'enemy-006-runner',
  spitter: 'enemy-010-spitter', queen: 'enemy-008-queen', praetorian: 'enemy-007-praetorian' });
export const QUEENS_LEVEL_CASTE_IDS_V188 = SOURCES;
/** The castes each level spawns: all of them belong to the lineage roster the app hands to the engine (§14.3). */
export const QUEENS_LEVEL_CASTES_V188 = Object.freeze({
  'queens-2-1-relais': Object.freeze(['drone', 'runner', 'spitter']), 'queens-2-2-sol': Object.freeze(['drone', 'burster', 'crusher']),
  'queens-2-4-aire': Object.freeze(['runner', 'spitter', 'queen']), 'queens-2-5-carte': Object.freeze(['drone', 'runner', 'spitter', 'burster']),
  'queens-3-1-peau': Object.freeze(['drone', 'praetorian']), 'queens-3-2-ombelle': Object.freeze(['drone', 'praetorian'])
});
const t = (fr, en) => Object.freeze({ fr, en });
const fill = (text, ...values) => values.reduce((out, value, index) => out.replace(`{${index}}`, String(value)), text);

/** Phases of each level, in order (labels FR + EN; the HUD draws FR through the reviewed catalog). */
export const QUEENS_LEVEL_PHASES_V188 = Object.freeze({
  'queens-2-1-relais': Object.freeze([
    Object.freeze({ id: 'miners', label: t('Rejoindre les mineurs au relais', 'Reach the miners at the relay') }),
    Object.freeze({ id: 'alerts', label: t('Lire le détecteur et tenir le relais', 'Read the tracker and hold the relay') }),
    Object.freeze({ id: 'extract', label: t('Rejoindre le dropship d’Orlov', 'Reach Orlov’s dropship') })
  ]),
  'queens-2-2-sol': Object.freeze([
    Object.freeze({ id: 'depart', label: t('Rejoindre le convoi des mineurs', 'Join the miners’ convoy') }),
    Object.freeze({ id: 'crossing', label: t('Escorter le convoi de dalle en dalle', 'Escort the convoy from slab to slab') }),
    Object.freeze({ id: 'gorge', label: t('Mener le convoi à la ville troglodyte', 'Bring the convoy to the cave town') }),
    Object.freeze({ id: 'extract', label: t('Rejoindre le dropship d’Orlov', 'Reach Orlov’s dropship') })
  ]),
  'queens-2-4-aire': Object.freeze([
    Object.freeze({ id: 'trace', label: t('Relever la trace de la Reine au détecteur', 'Pick up the Queen’s trace on the tracker') }),
    Object.freeze({ id: 'ledges', label: t('Monter par les corniches et brûler les nids', 'Climb the ledges and burn the nests') }),
    Object.freeze({ id: 'eyrie', label: t('Abattre la Reine volante sur son aire', 'Bring down the flying Queen on her eyrie') }),
    Object.freeze({ id: 'extract', label: t('Redescendre et rejoindre le dropship', 'Climb down and reach the dropship') })
  ]),
  'queens-2-5-carte': Object.freeze([
    Object.freeze({ id: 'breakers', label: t('Réarmer les deux disjoncteurs de la tour', 'Reset the two breakers of the tower') }),
    Object.freeze({ id: 'registry', label: t('Copier le registre de vol', 'Copy the flight register') }),
    Object.freeze({ id: 'extract', label: t('Rejoindre le dropship d’Orlov', 'Reach Orlov’s dropship') })
  ]),
  'queens-3-1-peau': Object.freeze([
    Object.freeze({ id: 'crust', label: t('Traverser la croûte sans bruit', 'Cross the crust without a sound') }),
    Object.freeze({ id: 'hatch', label: t('Dégager l’écoutille de Base Ombelle', 'Clear the hatch of Ombelle Base') }),
    Object.freeze({ id: 'extract', label: t('Rejoindre le dropship', 'Reach the dropship') })
  ]),
  'queens-3-2-ombelle': Object.freeze([
    Object.freeze({ id: 'resin', label: t('Ouvrir un passage dans la résine', 'Cut a way through the resin') }),
    Object.freeze({ id: 'power', label: t('Rétablir l’alimentation de secours', 'Restore emergency power') }),
    Object.freeze({ id: 'journals', label: t('Lire les journaux de la base', 'Read the journals of the base') }),
    Object.freeze({ id: 'registers', label: t('Copier les registres d’expédition', 'Copy the shipping registers') }),
    Object.freeze({ id: 'extract', label: t('Rejoindre le dropship', 'Reach the dropship') })
  ])
});
export const queensLevelPhaseIdsV188 = campaignId => (QUEENS_LEVEL_PHASES_V188[campaignId] || []).map(entry => entry.id);

/** Names of the template zones on these worlds [PROPOSÉ] (door plates, zone line, local plan). Zone ids are unchanged. */
const CANYON = Object.freeze({ 'planet-approach': t('Fond du canyon', 'Canyon floor'), 'planet-surface': t('Route des dalles', 'Slab road'), 'planet-ridge': t('Corniches', 'Ledges'),
  'planet-caves': t('Galeries de roche tendre', 'Soft rock galleries'), 'planet-ruins': t('Mi-parcours', 'Halfway point'), 'planet-evac': t('Porte de la ville troglodyte', 'Cave town gate') });
const TOWER = Object.freeze({ 'ship-docking': t('Pied de la tour relais', 'Foot of the relay tower'), 'ship-cargo': t('Magasin du relais', 'Relay store'), 'ship-engineering': t('Groupe électrogène', 'Generator room'),
  'ship-habitation': t('Quartiers des mineurs', 'Miners’ quarters'), 'ship-command': t('Salle du registre', 'Register room'), 'ship-extraction': t('Plate-forme d’envol', 'Flight platform') });
export const QUEENS_ZONE_LABELS_V188 = Object.freeze({
  'queens-2-1-relais': Object.freeze({ 'colony-approach': t('Plate-forme du dropship', 'Dropship platform'), 'colony-habitat': t('Pont du relais', 'Relay deck'), 'colony-civic': t('Pont du relais · est', 'Relay deck · east'),
    'colony-utility': t('Galeries dans la roche', 'Galleries in the rock'), 'colony-security': t('Volet est', 'East shutter'), 'colony-landing': t('Plate-forme d’envol', 'Flight platform') }),
  'queens-2-2-sol': CANYON,
  'queens-2-4-aire': Object.freeze({ ...CANYON, 'planet-surface': t('Pied de l’aiguille', 'Foot of the needle'), 'planet-ruins': t('Éboulis', 'Scree'), 'planet-evac': t('Aire de la Reine', 'The Queen’s eyrie') }),
  'queens-2-5-carte': TOWER,
  'queens-3-1-peau': Object.freeze({ 'planet-approach': t('Croûte · point de pose', 'Crust · landing point'), 'planet-surface': t('La peau', 'The skin'), 'planet-ridge': t('Crête d’os', 'Bone ridge'),
    'planet-caves': t('Évents de la croûte', 'Crust vents'), 'planet-ruins': t('Balise de la compagnie', 'Company marker'), 'planet-evac': t('Écoutille de Base Ombelle', 'Ombelle Base hatch') }),
  'queens-3-2-ombelle': Object.freeze({ 'ship-docking': t('Sas de surface', 'Surface airlock'), 'ship-cargo': t('Quai des caissons', 'Casket dock'), 'ship-engineering': t('Alimentation de secours', 'Emergency power'),
    'ship-habitation': t('Laboratoires', 'Laboratories'), 'ship-command': t('Salle des registres', 'Register room'), 'ship-extraction': t('Sortie sous la résine', 'Exit under the resin') })
});
export const queensZoneLabelV188 = (campaignId, zoneId, language = 'fr') => QUEENS_ZONE_LABELS_V188[campaignId]?.[zoneId]?.[language === 'en' ? 'en' : 'fr'] || null;

/** Player text of the levels (FR drawn, EN through the reviewed catalog). `{0}`, `{1}` are numbers filled by the level. */
export const QUEENS_LEVEL_TEXT_V188 = Object.freeze({
  // 2.1
  relayStart: t('Les mineurs de Gorge-Seize attendent au relais, entre les deux volets.', 'The Gorge-Seize miners wait at the relay, between the two shutters.'),
  echoRule: t('Contremaître : « Ici l’écho ment. Un vrai contact revient à chaque balayage et se rapproche. Un écho saute un balayage sur deux et ne bouge pas. Baissez le volet du bon côté. »',
    'Foreman: "The echo lies here. A real contact returns on every sweep and comes closer. An echo skips one sweep in two and does not move. Lower the shutter on the right side."'),
  echoAlert: t('Bruits dans la roche. Détecteur (Q) : de quel côté vient la meute ?', 'Noises in the rock. Tracker (Q): which side is the pack coming from?'),
  shutterWest: t('Volet ouest baissé.', 'West shutter lowered.'), shutterEast: t('Volet est baissé.', 'East shutter lowered.'),
  readRight: t('Bonne lecture : la meute bute sur le volet. Seuls les premiers passent.', 'Good reading: the pack runs into the shutter. Only the first get through.'),
  readWrong: t('C’était l’écho. La meute arrive par l’autre côté, au complet.', 'That was the echo. The pack comes in from the other side, all of it.'),
  readNone: t('Aucun volet baissé : la meute arrive au complet.', 'No shutter lowered: the pack comes in, all of it.'),
  shutterGives: t('Le volet cède.', 'The shutter gives way.'),
  relayHeld: t('Le relais tient. Les mineurs se préparent pour la ville troglodyte.', 'The relay holds. The miners get ready for the cave town.'),
  // 2.2
  groundStart: t('Le convoi des mineurs attend sur la première dalle.', 'The miners’ convoy waits on the first slab.'),
  groundRule: t('Contremaître : « La roche tendre porte les vibrations. On roule, la jauge monte ; on s’arrête sur une dalle renforcée, elle retombe. À fond, le sol s’ouvre. »',
    'Foreman: "Soft rock carries vibrations. We roll, the gauge climbs; we stop on a reinforced slab, it drops. At the top, the ground opens."'),
  convoyGo: t('Le convoi avance.', 'The convoy moves on.'), convoyHalt: t('Le convoi s’arrête.', 'The convoy halts.'),
  tremorConvoy: t('Vibrations sous le convoi ! Gagner une dalle !', 'Vibrations under the convoy! Get to a slab!'),
  tremorSquad: t('Le sol vibre sous vos pieds ! Bouger !', 'The ground shakes under your feet! Move!'),
  slabHolds: t('La dalle renforcée tient. Les fouisseurs renoncent.', 'The reinforced slab holds. The burrowers give up.'),
  breachConvoy: t('Le sol s’ouvre sous le convoi. La lignée fouisseuse sort de la roche.', 'The ground opens under the convoy. The burrowing lineage climbs out of the rock.'),
  breachSquad: t('Le sol s’ouvre. Un fouisseur sort de la roche.', 'The ground opens. A burrower climbs out of the rock.'),
  midway: t('Mi-parcours. La gorge se resserre avant la ville troglodyte.', 'Halfway. The gorge narrows before the cave town.'),
  convoySafe: t('Le convoi passe la porte de la ville troglodyte.', 'The convoy goes through the gate of the cave town.'),
  convoyLost: t('Le convoi est perdu.', 'The convoy is lost.'),
  // 2.4
  eyrieStart: t('Détecteur (Q) : deux relevés pour situer l’aire de la Reine.', 'Tracker (Q): two readings to place the Queen’s eyrie.'),
  traceDone: t('Trace relevée : l’aire est au sommet de l’aiguille. Monter par les corniches.', 'Trace found: the eyrie is at the top of the needle. Climb the ledges.'),
  nestBurnt: t('Nid brûlé.', 'Nest burnt.'), nestsDone: t('Les trois nids sont brûlés. L’aire est au bout de la corniche.', 'The three nests are burnt. The eyrie is at the end of the ledge.'),
  gustWarn: t('Rafale ! S’accroupir pour tenir.', 'Gust! Crouch to hold on.'),
  fall: t('Chute de la corniche.', 'Fell from the ledge.'),
  queenComes: t('La Reine volante s’abat sur l’aire.', 'The flying Queen swoops down on the eyrie.'),
  queenDown: t('La Reine volante est abattue. Une ligne de descente est déployée depuis l’aire.', 'The flying Queen is down. A descent line is deployed from the eyrie.'),
  descentClosed: t('À-pic sans prise. Monter par les corniches.', 'Sheer drop, no hold. Climb the ledges.'),
  // 2.5
  towerStart: t('La tour relais est sans courant. Deux disjoncteurs : galerie et antenne.', 'The relay tower has no power. Two breakers: gallery and antenna.'),
  breakerOne: t('Un disjoncteur réarmé. Il en reste un.', 'One breaker reset. One left.'),
  breakersDone: t('Tour sous tension. Le registre de vol est dans la salle du haut.', 'Tower powered. The flight register is in the upper room.'),
  registryDone: t('Registre copié : des cargos de la compagnie sont passés ici six mois plus tôt, venant d’un monde absent des cartes civiles. TR-0.',
    'Register copied: company freighters came through here six months ago, from a world absent from civilian charts. TR-0.'),
  // 3.1 / 3.2
  skinStart: t('La croûte respire. Tout bruit réveille la ruche : avancer accroupi, ne pas tirer.', 'The crust breathes. Any noise wakes the hive: move crouched, do not fire.'),
  membrane: t('Une membrane résonne sous vos pas.', 'A membrane rings under your steps.'),
  plateauLanding: t('Le dropship s’est posé sur le plateau : la croûte a résonné sous les patins.', 'The dropship set down on the plateau: the crust rang under the skids.'),
  noiseStir: t('La croûte frémit.', 'The crust stirs.'), noiseWake: t('La ruche s’éveille.', 'The hive is waking.'),
  noiseAlert: t('ALERTE PLANÉTAIRE. La ruche converge.', 'PLANETARY ALERT. The hive converges.'), noiseCalm: t('La ruche se rendort.', 'The hive goes back to sleep.'),
  markerDone: t('Balise de relevé de la compagnie : « BASE OMBELLE · 1,4 KM ». L’écoutille est plus loin, sous la résine.', 'Company survey marker: "OMBELLE BASE · 1.4 KM". The hatch is further on, under the resin.'),
  hatchDone: t('Écoutille dégagée. Base Ombelle est dessous.', 'Hatch cleared. Ombelle Base is underneath.'),
  ombelleStart: t('La résine a recouvert le sas. La découper fait du bruit.', 'Resin has grown over the airlock. Cutting it makes noise.'),
  resinDone: t('Passage ouvert. La base est éteinte.', 'Way open. The base is dark.'),
  powerDone: t('Alimentation de secours rétablie. Les terminaux se rallument.', 'Emergency power restored. The terminals come back on.'),
  journalLab: t('Journal du laboratoire : « Lignée Red Hive stable. Les œufs supportent le transit. »', 'Laboratory journal: "Red Hive lineage stable. The eggs survive transit."'),
  journalManifest: t('Bordereau : caissons QZ17 chargés à destination des mondes du Reach.', 'Manifest: QZ17 caskets loaded for the worlds of the Reach.'),
  journalColdroom: t('Note : « Chambre froide verrouillée de l’intérieur. Quelqu’un y vit encore. »', 'Note: "Cold room locked from inside. Someone is still alive in there."'),
  journalsDone: t('Les journaux sont lus. Les registres d’expédition sont dans la salle du haut.', 'The journals are read. The shipping registers are in the upper room.'),
  barrierInfo: t('Fermé de ce côté. Le chemin passe par le niveau bas.', 'Closed on this side. The way goes through the lower level.'),
  ductInfo: t('Le conduit est obstrué.', 'The duct is blocked.'),
  registersDone: t('Registres copiés : Base Ombelle expédiait des œufs vers les mondes du Reach.', 'Registers copied: Ombelle Base shipped eggs to the worlds of the Reach.')
});
const TX = key => QUEENS_LEVEL_TEXT_V188[key].fr;

/** Prompts, door locks, missing requirements and HUD lines (FR drawn, EN through the reviewed catalog). */
export const QUEENS_LEVEL_UI_V188 = Object.freeze({
  // Prompts
  talkForeman: t('E  PARLER AU CONTREMAÎTRE', 'E  TALK TO THE FOREMAN'), lowerWest: t('E  BAISSER LE VOLET OUEST', 'E  LOWER THE WEST SHUTTER'), lowerEast: t('E  BAISSER LE VOLET EST', 'E  LOWER THE EAST SHUTTER'),
  talkLead: t('E  PARLER AU CHEF DE CONVOI', 'E  TALK TO THE CONVOY LEAD'), haltConvoy: t('E  ARRÊTER LE CONVOI', 'E  HALT THE CONVOY'), goConvoy: t('E  FAIRE AVANCER LE CONVOI', 'E  MOVE THE CONVOY ON'),
  burnNest: t('E (MAINTENIR)  BRÛLER LE NID', 'E (HOLD)  BURN THE NEST'), resetBreaker: t('E  RÉARMER LE DISJONCTEUR', 'E  RESET THE BREAKER'),
  copyRegistry: t('E (MAINTENIR)  COPIER LE REGISTRE DE VOL', 'E (HOLD)  COPY THE FLIGHT REGISTER'), readMarker: t('E  EXAMINER LA BALISE DE RELEVÉ', 'E  EXAMINE THE SURVEY MARKER'),
  cutHatch: t('E (MAINTENIR)  DÉGAGER L’ÉCOUTILLE', 'E (HOLD)  CLEAR THE HATCH'), cutResin: t('E (MAINTENIR)  DÉCOUPER LA RÉSINE', 'E (HOLD)  CUT THE RESIN'),
  restorePower: t('E (MAINTENIR)  RÉTABLIR L’ALIMENTATION DE SECOURS', 'E (HOLD)  RESTORE EMERGENCY POWER'), readJournal: t('E  LIRE LE JOURNAL', 'E  READ THE JOURNAL'),
  copyRegisters: t('E (MAINTENIR)  COPIER LES REGISTRES D’EXPÉDITION', 'E (HOLD)  COPY THE SHIPPING REGISTERS'),
  // Door locks
  lockShutter: t('VOLET BAISSÉ PAR LE RELAIS', 'SHUTTER LOWERED BY THE RELAY'), lockTower: t('TOUR SANS COURANT · DISJONCTEURS', 'TOWER WITHOUT POWER · BREAKERS'),
  lockRegistry: t('REGISTRE DE VOL NON COPIÉ', 'FLIGHT REGISTER NOT COPIED'), lockResin: t('SAS SOUS LA RÉSINE · DÉCOUPER', 'AIRLOCK UNDER RESIN · CUT'),
  lockPower: t('BASE SANS COURANT · ALIMENTATION DE SECOURS', 'BASE WITHOUT POWER · EMERGENCY POWER'), lockRegisters: t('REGISTRES D’EXPÉDITION NON COPIÉS', 'SHIPPING REGISTERS NOT COPIED'),
  barrierTower: t('PASSAGE EFFONDRÉ · PASSER PAR LE NIVEAU BAS', 'PASSAGE COLLAPSED · GO THROUGH THE LOWER LEVEL'), barrierOmbelle: t('RÉSINE DURCIE · PASSER PAR LE NIVEAU BAS', 'HARDENED RESIN · GO THROUGH THE LOWER LEVEL'),
  ductBlocked: t('CONDUIT OBSTRUÉ', 'DUCT BLOCKED'),
  // Missing requirements
  missMiners: t('MINEURS NON REJOINTS', 'MINERS NOT REACHED'), missAlerts: t('RELAIS NON TENU', 'RELAY NOT HELD'), missDepart: t('CONVOI NON REJOINT', 'CONVOY NOT JOINED'),
  missConvoy: t('CONVOI HORS DE LA VILLE TROGLODYTE', 'CONVOY OUTSIDE THE CAVE TOWN'), missTrace: t('TRACE DE LA REINE NON RELEVÉE', 'QUEEN’S TRACE NOT FOUND'), missNests: t('NIDS DES CORNICHES ENCORE ACTIFS', 'LEDGE NESTS STILL ACTIVE'),
  missQueen: t('REINE VOLANTE ENCORE EN VIE', 'FLYING QUEEN STILL ALIVE'), missBreakers: t('TOUR SANS COURANT', 'TOWER WITHOUT POWER'), missMarker: t('BASE OMBELLE NON LOCALISÉE', 'OMBELLE BASE NOT LOCATED'),
  missHatch: t('ÉCOUTILLE NON DÉGAGÉE', 'HATCH NOT CLEARED'), missJournals: t('JOURNAUX NON LUS', 'JOURNALS NOT READ'), extraction: t('EXTRACTION DISPONIBLE', 'EXTRACTION AVAILABLE'),
  // HUD (patterns)
  hudAlert: t('ALERTE {0}/3 · LECTURES JUSTES {1}', 'ALERT {0}/3 · CORRECT READINGS {1}'), hudApproach: t('MEUTE EN APPROCHE {0} s', 'PACK APPROACHING {0} s'),
  hudEchoRule: t('ÉCHO : UN BALAYAGE SUR DEUX, DISTANCE FIXE', 'ECHO: ONE SWEEP IN TWO, FIXED DISTANCE'),
  hudConvoy: t('CONVOI {0}/3 · VIBRATIONS {1} %', 'CONVOY {0}/3 · VIBRATIONS {1} %'), hudSlab: t('SUR DALLE RENFORCÉE', 'ON A REINFORCED SLAB'), hudSoft: t('ROCHE TENDRE', 'SOFT ROCK'),
  hudEscort: t('CONVOI À L’ARRÊT : TROP LOIN DE L’ESCORTE', 'CONVOY STOPPED: TOO FAR FROM ITS ESCORT'),
  hudTrace: t('RELEVÉS {0}/2', 'READINGS {0}/2'), hudNests: t('NIDS BRÛLÉS {0}/3', 'NESTS BURNT {0}/3'), hudGust: t('RAFALE DANS {0} s', 'GUST IN {0} s'), hudGustNow: t('RAFALE', 'GUST'),
  hudBreakers: t('DISJONCTEURS {0}/2', 'BREAKERS {0}/2'), hudNoise: t('BRUIT {0} %', 'NOISE {0} %'), hudNoiseAlert: t('ALERTE PLANÉTAIRE {0} s', 'PLANETARY ALERT {0} s'),
  hudQuiet: t('ÉVENTS : BRUIT ÉTOUFFÉ', 'VENTS: NOISE MUFFLED'), hudJournals: t('JOURNAUX {0}/3', 'JOURNALS {0}/3'),
  hudPaused: t('INTERROMPU · {0} %', 'INTERRUPTED · {0} %')
});
const UI = key => QUEENS_LEVEL_UI_V188[key].fr;

/**
 * Interiors (2.5, 3.2): two closed frames continue the bulkheads on the upper decks, as in the station levels, so
 * that each bulkhead of the low deck is the one way through its section. Edge ids of the ship template graph.
 */
export const QUEENS_BARRIERS_V188 = Object.freeze([
  Object.freeze({ id: 'queens-upper-frame-v188', edgeId: 'ship-e16', deck: 'top' }),
  Object.freeze({ id: 'queens-shaft-frame-v188', edgeId: 'ship-e13', deck: 'mid' })
]);
const INTERIORS = Object.freeze(['queens-2-5-carte', 'queens-3-2-ombelle']);
/** Missions whose service ducts are blocked (the shutters of 2.1 and the bulkheads of the interiors are the way through). */
const DUCTS_BLOCKED = Object.freeze(['queens-2-1-relais', ...INTERIORS]);

// —— Pure rules ——
/** 2.1: the side each of the three packs really comes from, from the mission seed; both sides always occur. */
export function queensEchoSidesV188(seed = 1) {
  const base = Math.abs(Math.floor(Number(seed) || 1));
  const sides = Array.from({ length: R.echo.alerts }, (_, index) => ((base * 31 + index * 17 + 7) % 5) % 2 ? 'east' : 'west');
  if (sides.every(side => side === sides[0])) sides[1] = sides[0] === 'east' ? 'west' : 'east';
  return Object.freeze(sides);
}
/**
 * 2.1: what the tracker shows of an approaching pack, around the relay. The pack returns on every sweep and
 * comes closer; its echo, on the other side, shows on even sweeps only and keeps its distance.
 */
export function queensEchoContactsV188({ side = 'east', elapsed = 0, sweepCycle = 0, relayX = 0, floorY = 0 } = {}) {
  const dir = side === 'west' ? -1 : 1, share = Math.max(0, Math.min(1, elapsed / R.echo.approachSeconds));
  const out = [Object.freeze({ kind: 'pack', x: Math.round(relayX + dir * (R.echo.startDistance - (R.echo.startDistance - R.echo.endDistance) * share)), y: floorY })];
  if (Math.floor(sweepCycle) % 2 === 0) out.push(Object.freeze({ kind: 'echo', x: Math.round(relayX - dir * R.echo.echoDistance), y: floorY }));
  return Object.freeze(out);
}
/** 2.2: one step of the vibration gauge of the convoy (rises while rolling on soft rock, drops while halted on a slab). */
export function stepQueensVibrationV188(value, { rolling = false, onSlab = false, dt = 0 } = {}) {
  const now = Math.max(0, Math.min(1, Number(value) || 0)), step = Math.max(0, dt);
  if (rolling && !onSlab) return Math.min(1, now + step / R.ground.fillSeconds);
  if (!rolling && onSlab) return Math.max(0, now - step / R.ground.drainSeconds);
  return now;
}
/** 3.x: noise added by one shot or blast heard at `radius`, with the gain of the place. */
export const queensShotNoiseV188 = (radius = R.noise.shotRadius, gain = 1) => R.noise.shot * Math.max(.1, Math.min(2, (Number(radius) || 0) / R.noise.shotRadius)) * gain;
/** 3.x: one step of the noise level: what was added this step, then the decay once it has been quiet long enough. */
export function stepQueensNoiseV188(state, { added = 0, dt = 0 } = {}) {
  const next = { level: Number(state?.level) || 0, quiet: Number(state?.quiet) || 0 };
  if (added > 0) { next.level = Math.min(R.noise.max, next.level + added); next.quiet = 0; }
  else { next.quiet += Math.max(0, dt); if (next.quiet >= R.noise.quietAfter) next.level = Math.max(0, next.level - R.noise.decayPerSecond * Math.max(0, dt)); }
  return next;
}
/** 3.x: the thresholds crossed upwards between two levels, among those still armed. */
export function queensNoiseCrossingsV188(before, after, armed = {}) {
  return ['stir', 'wake', 'alert'].filter(key => armed[key] !== false && before < R.noise[key] && after >= R.noise[key]);
}

const clone = value => JSON.parse(JSON.stringify(value));
const centre = actor => actor.x + (actor.w || 0) / 2;
const feet = actor => actor.y + (actor.h || 0);

/** Logical access: which template nodes the marine reaches from the drop (the level's locked doors and barred edges removed; ducts excluded). */
export function queensAccessV188(engine) {
  const graph = engine?.missionLevelRuntime?.graph, level = engine?.queensLevelV188;
  if (!graph) return null;
  const closed = new Set((engine.doors || []).filter(door => door.queensLockV188).map(door => door.edgeId));
  const barred = new Set(level?.barredEdges || []);
  const links = new Map(graph.nodes.map(node => [node.id, []]));
  for (const edge of graph.edges) if (!closed.has(edge.id) && !barred.has(edge.id) && edge.kind !== 'vent') { links.get(edge.from)?.push(edge.to); links.get(edge.to)?.push(edge.from); }
  const start = graph.nodes.find(node => node.anchor === 'spawn')?.id;
  const seen = new Set(start ? [start] : []), queue = [...seen];
  while (queue.length) for (const next of links.get(queue.shift()) || []) if (!seen.has(next)) { seen.add(next); queue.push(next); }
  return Object.freeze({ reached: Object.freeze([...seen]), extraction: [...seen].some(id => id.endsWith('-extraction')) });
}

function initialProgress(campaignId, places, seed) {
  switch (campaignId) {
    case 'queens-2-1-relais': return { briefed: false, sides: [...queensEchoSidesV188(seed)], alert: { index: 0, stage: 'quiet', clock: 0, choice: null, spawned: 0 }, reads: [] };
    case 'queens-2-2-sol': return { briefed: false, convoy: { x: places.convoyStart, moving: false, integrity: R.ground.integrity }, vibration: 0, breaches: [], slabSaves: 0 };
    case 'queens-2-4-aire': return { pulses: 0, nests: { 'nest-1': 0, 'nest-2': 0, 'nest-3': 0 }, queen: null, falls: 0 };
    case 'queens-2-5-carte': return { breakers: { gallery: false, antenna: false }, registry: 0 };
    case 'queens-3-1-peau': return { marker: false, hatch: 0, noisePeak: 0, alerts: 0 };
    default: return { resin: 0, power: 0, journals: { lab: false, manifest: false, coldroom: false }, registers: 0, noisePeak: 0, alerts: 0 };
  }
}
const NOISE_LEVELS = Object.freeze(['queens-3-1-peau', 'queens-3-2-ombelle']);
const FIRST_LINE = Object.freeze({ 'queens-2-1-relais': 'relayStart', 'queens-2-2-sol': 'groundStart', 'queens-2-4-aire': 'eyrieStart', 'queens-2-5-carte': 'towerStart', 'queens-3-1-peau': 'skinStart', 'queens-3-2-ombelle': 'ombelleStart' });

export function withQueensMissionLevelsV188(Base) {
  if (Base.queensMissionLevelsV188) return Base;
  return class QueensMissionLevelsV188 extends Base {
    static queensMissionLevelsV188 = true;

    start(options = {}) {
      this.queensLevelV188 = null;
      const result = super.start(options);
      const campaignId = options.campaign?.id || null;
      if (!isQueensLevelCampaignV188(campaignId) || !this.missionLevelRuntime || this.editorMode) return result;
      const places = queensLevelPlacesV188(this, campaignId);
      if (!places) return result;
      const progress = initialProgress(campaignId, places, options.seed);
      this.queensLevelV188 = { schema: 188, campaignId, places, phase: 0, progress, snapshot: null, checkpointId: null, runtime: this.queensFreshRuntimeV188(),
        noise: NOISE_LEVELS.includes(campaignId) ? this.queensFreshNoiseV188() : null, message: null, queued: [], lastHitAt: -Infinity, barredEdges: [], heldLadders: [], barriers: [] };
      this.prepareQueensLevelV188(campaignId, places);
      const saved = this.lastResumeResult?.applied ? options.resumeState?.queensLevelV188 : null;
      if (saved && saved.campaignId === campaignId && saved.schema === 188 && Number.isInteger(saved.phase) && saved.progress) {
        this.restoreQueensPhaseV188(saved, { reposition: true });
      } else {
        this.queensLevelV188.snapshot = { phase: 0, progress: clone(progress) };
        this.syncQueensDoorsV188();
        this.queensMessageV188(TX(FIRST_LINE[campaignId]), 6);
        // V-7e: landed on the exposed plateau (planet-surface-b), the squad skips the first membrane of the valley route
        // but the landing itself rings the crust: the noise starts over the stir threshold (one drone climbs out, behind
        // the 900 px safe zone, held by the 4 s grace). Not on a resume (the saved noise is not replayed).
        if (campaignId === 'queens-3-1-peau' && this.landingSiteV188?.siteId === 'plateau' && this.queensLevelV188.noise) {
          this.addQueensNoiseV188(R.noise.plateauLanding, 'landing');
          this.queensLevelV188.plateauLandingV188 = true;
          this.queensMessageV188(TX('plateauLanding'), 5, { after: true });
          this.onEvent?.({ type: 'queens-plateau-landing-v188', noise: R.noise.plateauLanding });
        }
      }
      this.onEvent?.({ type: 'queens-level-ready-v188', campaignId, phase: this.queensPhaseIdV188() });
      return result;
    }

    queensFreshRuntimeV188() { return { spawnKey: null, spawned: 0, nextSpawnAt: 0, phaseElapsed: 0, holding: null, serial: 0, tremors: [], softClock: 0, gust: null, gustClock: 0, gustCount: 0, pulseBase: (Number(this.tracker?.pulses) || 0) - (Number(this.queensLevelV188?.progress?.pulses) || 0), pending: [], nextPendingAt: 0, membranes: {}, ridgeAt: null }; }
    queensFreshNoiseV188() { return { level: 0, quiet: 0, armed: { stir: true, wake: true, alert: true }, alertClock: 0, nextWaveAt: 0, added: 0 }; }
    queensPhaseIdV188() { const level = this.queensLevelV188; return level ? queensLevelPhaseIdsV188(level.campaignId)[level.phase] || null : null; }

    /** The template's generic encounter gives way to the authored phases (geometry, supplies and art stay). */
    prepareQueensLevelV188(campaignId, places) {
      const level = this.queensLevelV188;
      this.enemies = [];
      if (this.mission?.objectives) this.mission.objectives.boss = true;
      for (const event of this.missionLevelEvents?.values?.() || []) event.triggered = true;
      for (const spawn of this.missionLevelSpawns?.values?.() || []) spawn.active = true;
      for (const node of this.objectiveNodes || []) { node.active = true; node.hiddenV188 = true; }
      // Every door of the template drops its own lock: the level says why a door is closed.
      for (const door of this.doors || []) { door.queensTemplateLockV188 = door.lockedBy || null; door.lockedBy = null; }
      if (places.template === 'colony-multiroute') {
        // A continuous relay deck: the lift cabins rest at deck level (ladders remain), the two shutters stand open.
        for (const lift of this.lifts || []) { lift.y = places.floorY; lift.controlledV130 = false; lift.stateV130 = 'idle'; lift.dwellV130 = 0; }
        for (const door of Object.values(places.doors)) if (door) Object.assign(door, { open: true, progress: 1, levelLocked: false });
      }
      if (this.vehicle?.active) {
        // The squad is on foot: a dropship set down on a relay tower, a miners' road, a needle, a crust that breathes.
        Object.assign(this.vehicle, { active: false, occupied: false, driver: null, passengers: [], deploymentStatus: 'queens-level-v188' });
        for (const actor of [this.player, this.coop]) if (actor) actor.inVehicle = false;
      }
      if (campaignId === 'queens-2-4-aire') this.barQueensDescentV188(true);
      if (INTERIORS.includes(campaignId)) { level.barriers = this.buildQueensBarriersV188(places); level.barredEdges = level.barriers.map(entry => entry.edgeId); }
      this.applyQueensZoneLabelsV188(campaignId);
    }
    /** The two closed frames of the upper decks, as walls (they block marines, creatures and shots). */
    buildQueensBarriersV188(places) {
      const out = [], { decks, x, ladders } = places;
      for (const spec of QUEENS_BARRIERS_V188) {
        const bx = spec.deck === 'top' ? x.cargoDoor - 20 : ladders.junction - 75, floorY = spec.deck === 'top' ? decks.top : decks.mid;
        const top = spec.deck === 'top' ? floorY - 200 : decks.top + 24;
        const wall = { id: spec.id, x: bx, y: top, w: 40, h: floorY - top, queensBarrierV188: spec.id, edgeId: spec.edgeId };
        this.walls = [...(this.walls || []).filter(entry => entry.id !== spec.id), wall];
        out.push(Object.freeze({ ...spec, x: bx, y: top, w: 40, h: floorY - top, floorY }));
      }
      return Object.freeze(out);
    }
    /** Door plates, zone line and local plan read the place: a copy of the plan with its names (ids, art and saves unchanged). */
    applyQueensZoneLabelsV188(campaignId) {
      const plan = this.missionLevelRuntime;
      if (!plan || !Array.isArray(plan.biomeZones)) return false;
      const biomeZones = Object.freeze(plan.biomeZones.map(zone => { const label = queensZoneLabelV188(campaignId, zone.id); return label ? Object.freeze({ ...zone, label }) : zone; }));
      this.missionLevelRuntime = Object.freeze({ ...plan, biomeZones });
      return true;
    }
    /** 2.4: the east face of the needle has no hold until the Queen is down, then a descent line hangs there (the template ladder). */
    barQueensDescentV188(barred) {
      const level = this.queensLevelV188, id = level.places.descent.id;
      if (barred) {
        const held = (this.ladders || []).filter(entry => entry.id === id);
        if (held.length) { level.heldLadders = held; this.ladders = this.ladders.filter(entry => entry.id !== id); }
        level.barredEdges = [level.places.descent.edgeId];
      } else {
        if (level.heldLadders.length) this.ladders = [...(this.ladders || []).filter(entry => entry.id !== id), ...level.heldLadders];
        level.heldLadders = []; level.barredEdges = [];
      }
    }

    /** Doors closed by the level, from its progress (the lock is the reason shown at the door). */
    queensDoorLocksV188() {
      const level = this.queensLevelV188, pr = level.progress, id = level.campaignId, phase = level.phase, ids = queensLevelPhaseIdsV188(id);
      const after = name => phase > ids.indexOf(name);
      if (id === 'queens-2-1-relais') { const lowered = this.queensPhaseIdV188() === 'alerts' && pr.alert.stage !== 'wave' && pr.alert.stage !== 'quiet' ? pr.alert.choice : null;
        return { west: lowered === 'west' ? UI('lockShutter') : null, east: lowered === 'east' ? UI('lockShutter') : null }; }
      if (id === 'queens-2-5-carte') return { cargo: after('breakers') ? null : UI('lockTower'), aft: after('registry') ? null : UI('lockRegistry') };
      if (id === 'queens-3-2-ombelle') return { dock: after('resin') ? null : UI('lockResin'), cargo: after('power') ? null : UI('lockPower'), aft: after('registers') ? null : UI('lockRegisters') };
      return {};
    }
    syncQueensDoorsV188() {
      const level = this.queensLevelV188, locks = this.queensDoorLocksV188(), relay = level.campaignId === 'queens-2-1-relais';
      for (const [key, door] of Object.entries(level.places.doors || {})) {
        if (!door) continue;
        const lock = locks[key] || null;
        if (lock) Object.assign(door, { open: false, progress: 0, levelLocked: true, queensLockV188: lock });
        else if (door.queensLockV188) { Object.assign(door, { levelLocked: false, queensLockV188: null }); if (relay) Object.assign(door, { open: true, progress: 1 }); }
      }
    }
    openQueensDoorV188(key) {
      const door = this.queensLevelV188?.places.doors?.[key];
      this.syncQueensDoorsV188();
      if (door && !door.queensLockV188) { Object.assign(door, { open: true, progress: 1 }); this.onEvent?.({ type: 'queens-door-opened-v188', doorId: door.id }); }
    }

    // —— Phases, checkpoints, resume ——
    queensCheckpointPlaceV188(phaseId) {
      const level = this.queensLevelV188, p = level.places, n = p.nodes, surface = x => [x, queensRouteDeckV188(this, 'surface')?.floorAt(x, 22) ?? p.dropY];
      switch (`${level.campaignId}:${phaseId}`) {
        case 'queens-2-1-relais:alerts': case 'queens-2-1-relais:extract': return [p.relay.x - 60, p.floorY];
        case 'queens-2-2-sol:crossing': return surface(p.lead.x);
        case 'queens-2-2-sol:gorge': return surface(p.midway - 60);
        case 'queens-2-2-sol:extract': return surface(p.town - 60);
        case 'queens-2-4-aire:ledges': return surface(n.valley.x - 60);
        case 'queens-2-4-aire:eyrie': return [p.nests[2].x + 60, queensRouteDeckV188(this, 'ridge')?.floorAt(p.nests[2].x + 60, 22) ?? n.ridgeC.y];
        case 'queens-2-4-aire:extract': return [p.arena.x0 + 200, p.arena.y];
        case 'queens-2-5-carte:registry': return [p.x.cargoDoor + 90, p.decks.low];
        case 'queens-2-5-carte:extract': return [p.registry.x - 70, p.decks.top];
        case 'queens-3-1-peau:hatch': return surface(p.marker.x);
        case 'queens-3-1-peau:extract': return surface(p.hatch.x - 30);
        case 'queens-3-2-ombelle:power': return [p.x.dockDoor + 80, p.decks.low];
        case 'queens-3-2-ombelle:journals': return [p.power.x - 90, p.decks.low];
        case 'queens-3-2-ombelle:registers': return [p.journals[2].x - 60, p.decks.mid];
        case 'queens-3-2-ombelle:extract': return [p.registers.x - 70, p.decks.top];
        default: return null;
      }
    }
    advanceQueensPhaseV188() {
      const level = this.queensLevelV188, ids = queensLevelPhaseIdsV188(level.campaignId);
      if (level.phase >= ids.length - 1) return false;
      level.phase += 1; level.runtime = this.queensFreshRuntimeV188();
      const phaseId = ids[level.phase];
      this.enterQueensPhaseV188(phaseId, true);
      // The snapshot is taken before the checkpoint event: the save written for it holds the phase as it starts.
      level.snapshot = { phase: level.phase, progress: clone(level.progress) };
      const place = this.queensCheckpointPlaceV188(phaseId);
      if (place) {
        level.checkpointId = `${level.campaignId}-${phaseId}`;
        this.setCheckpoint(level.checkpointId, place[0] - (this.player?.w || 42) / 2, place[1] - (this.player?.h || 92));
      }
      this.onEvent?.({ type: 'queens-level-phase-v188', campaignId: level.campaignId, phase: phaseId, checkpoint: level.checkpointId });
      return true;
    }
    /** Side effects owned by a phase start (objective runtime, doors, the progress a phase implies when reached directly). */
    enterQueensPhaseV188(phaseId, live = false) {
      const level = this.queensLevelV188, id = level.campaignId, pr = level.progress, ids = queensLevelPhaseIdsV188(id), index = ids.indexOf(phaseId);
      const objectives = this.mission?.objectives;
      if (id === 'queens-2-1-relais' && index >= 1) pr.briefed = true;
      if (id === 'queens-2-2-sol') {
        if (index >= 1) pr.briefed = true;
        if (index === 2) pr.convoy.x = Math.max(pr.convoy.x, level.places.midway);
        if (index === 3) pr.convoy.x = level.places.town;
        if (index >= 1 && !live) pr.convoy.moving = false;
      }
      if (id === 'queens-2-4-aire') {
        if (index >= 1) pr.pulses = R.eyrie.pulses;
        if (index >= 2) for (const key of Object.keys(pr.nests)) pr.nests[key] = 1;
        if (index >= 3) pr.queen = 'dead'; else if (!live) pr.queen = null;
        this.barQueensDescentV188(index < 3);
      }
      if (id === 'queens-2-5-carte') {
        if (index >= 1) { pr.breakers = { gallery: true, antenna: true }; if (this.powerNode) this.powerNode.active = true; if (objectives) objectives.power = true; }
        if (index >= 2) { pr.registry = 1; if (this.archiveTerminal) this.archiveTerminal.recovered = true; if (objectives) objectives.archive = true; }
      }
      if (id === 'queens-3-1-peau') { if (index >= 1) pr.marker = true; if (index >= 2) pr.hatch = 1; }
      if (id === 'queens-3-2-ombelle') {
        if (index >= 1) pr.resin = 1;
        if (index >= 2) { pr.power = 1; if (this.powerNode) this.powerNode.active = true; if (objectives) objectives.power = true; }
        if (index >= 3) pr.journals = { lab: true, manifest: true, coldroom: true };
        if (index >= 4) { pr.registers = 1; if (this.archiveTerminal) this.archiveTerminal.recovered = true; if (objectives) objectives.archive = true; }
      }
      if (phaseId === 'extract') {
        // The level answers the objective runtime: its last phase is the objective fulfilled (defend, escort, track, recover, navigate).
        if (objectives) Object.assign(objectives, { route: true, power: true, boss: true });
        if (this.objectiveState) Object.assign(this.objectiveState, { started: true, holdRemaining: 0 });
        this.markObjectiveAction?.(`queens-level-${id.slice(7)}`, { campaignId: id });
      } else if (this.objectiveState && !live) this.objectiveState.complete = false;
      this.syncQueensDoorsV188();
    }
    restoreQueensPhaseV188(saved, { reposition = false } = {}) {
      const level = this.queensLevelV188, ids = queensLevelPhaseIdsV188(level.campaignId);
      level.phase = Math.max(0, Math.min(ids.length - 1, saved.phase));
      level.progress = { ...initialProgress(level.campaignId, level.places, 1), ...clone(saved.progress) };
      level.snapshot = { phase: level.phase, progress: clone(level.progress) };
      level.runtime = this.queensFreshRuntimeV188();
      if (level.noise) level.noise = this.queensFreshNoiseV188();
      this.enemies = (this.enemies || []).filter(enemy => !enemy.queensLevelSpawnV188);
      const place = this.queensCheckpointPlaceV188(ids[level.phase]);
      if (place) {
        level.checkpointId = `${level.campaignId}-${ids[level.phase]}`;
        this.checkpoint = { id: level.checkpointId, x: place[0] - (this.player?.w || 42) / 2, y: place[1] - (this.player?.h || 92) };
        if (reposition) for (const [index, actor] of [this.player, this.coop].entries()) if (actor) {
          actor.x = this.checkpoint.x - index * 52; actor.y = this.checkpoint.y; actor.vx = 0; actor.vy = 0; actor.depthZ = 0;
        }
      }
      this.enterQueensPhaseV188(ids[level.phase]);
      return true;
    }
    /** One checkpoint per phase: the checkpoints of the template (walkways, generator, extraction walkway) give way to the level's. */
    setCheckpoint(id, x, y) {
      const level = this.queensLevelV188;
      if (level && !String(id).startsWith(`${level.campaignId}-`)) { this.onEvent?.({ type: 'queens-template-checkpoint-ignored-v188', checkpoint: id }); return; }
      return super.setCheckpoint(id, x, y);
    }
    captureResumeState() {
      const state = super.captureResumeState(), level = this.queensLevelV188;
      if (!level?.snapshot) return state;
      return { ...state, queensLevelV188: { schema: 188, campaignId: level.campaignId, phase: level.snapshot.phase, progress: clone(level.snapshot.progress), checkpoint: level.checkpointId } };
    }
    restartFromCheckpoint() {
      const restarted = super.restartFromCheckpoint();
      const level = this.queensLevelV188;
      if (restarted && level?.snapshot) this.restoreQueensPhaseV188(level.snapshot);
      return restarted;
    }

    // —— Spawns ——
    queensEnemySourceV188(kind) {
      const catalog = this.v52EnemyCatalog?.length ? this.v52EnemyCatalog : this.objectiveEnemyCatalog || [];
      const royal = kind === 'queen';
      return catalog.find(entry => entry.id === SOURCES[kind]) || catalog.find(entry => (entry.caste === 'royal') === royal && entry.biology === 'xenomorph')
        || catalog.find(entry => entry.caste !== 'royal' && entry.biology === 'xenomorph') || { id: SOURCES[kind], name: 'Drone', biology: 'xenomorph', health: 80, damage: 12, speed: 1.2 };
    }
    spawnQueensEnemyV188(kind, x, floorY, { boss = false, dive = false, maxRight = null } = {}) {
      const level = this.queensLevelV188, serial = (level.runtime.serial = (level.runtime.serial || 0) + 1);
      const enemy = this.createEnemy(this.queensEnemySourceV188(kind), 1150 + level.phase * 40 + serial, x, floorY, { boss, keyCarrier: false });
      Object.assign(enemy, { alert: true, depthZ: 0, queensGraceV188: R.graceSeconds, queensLevelSpawnV188: this.queensPhaseIdV188(), queensKindV188: kind });
      if (Number.isFinite(maxRight)) enemy.x = Math.min(enemy.x, maxRight - (enemy.w || 0)); // a wide body stays on its floor
      if (dive) {
        // A glider lands in a dive: it comes down from above the ledge, then gathers itself for the rest of the grace.
        // Heights are kept at the feet: the creature scale may still resize the body.
        const side = centre(enemy) >= centre(this.player) ? 1 : -1, landX = enemy.x, landFeet = feet(enemy);
        enemy.queensDiveV188 = { clock: 0, fromX: landX + side * R.eyrie.diveRun, fromFeet: landFeet - R.eyrie.diveHeight, landX, landFeet };
        enemy.x = enemy.queensDiveV188.fromX; enemy.y = enemy.queensDiveV188.fromFeet - (enemy.h || 0);
      }
      this.initializeEnemyMissionNavigation?.(enemy);
      this.enemies.push(enemy);
      this.onEvent?.({ type: 'queens-level-spawn-v188', kind, enemyId: enemy.id, x: Math.round(x), y: Math.round(floorY), phase: this.queensPhaseIdV188(), dive, boss });
      return enemy;
    }
    queensMarinesV188() { return [this.player, this.coopEnabled ? this.coop : null].filter(actor => actor?.alive && !actor.downed); }
    /** A flat deck of the colony or ship template (the same reading as the station levels). */
    queensFlatDeckV188(floorY) {
      const surfaces = (this.platforms || []).filter(entry => Math.abs(entry.y - floorY) < 2 && entry.w > 0 && entry.kind !== 'lift');
      if (!surfaces.length) return null;
      const between = (a, b, item) => item.x + item.w / 2 > Math.min(a, b) && item.x + item.w / 2 < Math.max(a, b);
      const closed = door => !door.open && door.y < floorY && door.y + door.h >= floorY - 4;
      return { x0: Math.min(...surfaces.map(entry => entry.x)) + 40, x1: Math.max(...surfaces.map(entry => entry.x + entry.w)) - 40, floorAt: () => floorY,
        supported: x => surfaces.some(entry => x >= entry.x + 24 && x <= entry.x + entry.w - 24),
        blocked: (x, marines) => (this.doors || []).some(door => closed(door) && (x > door.x - 40 && x < door.x + door.w + 40 || marines.some(entry => between(x, entry.x, door))))
          || (this.walls || []).some(wall => wall.queensBarrierV188 && wall.y < floorY && wall.y + wall.h >= floorY - 4 && marines.some(entry => between(x, entry.x, wall))) };
    }
    /** One spawn of a plan: behind the safe zone of the marines who stand on the plan's deck, on its preferred side first. */
    updateQueensSpawnsV188(plan) {
      const level = this.queensLevelV188, runtime = level.runtime;
      if (!plan) return;
      if (runtime.spawnKey !== plan.key) { runtime.spawnKey = plan.key; runtime.spawned = 0; runtime.nextSpawnAt = runtime.phaseElapsed + (plan.first ?? 3); }
      const alive = (this.enemies || []).filter(enemy => enemy.alive && enemy.queensLevelSpawnV188 === this.queensPhaseIdV188() && !enemy.queensQueenV188).length;
      if (runtime.spawned >= plan.total || alive >= plan.maxAlive || runtime.phaseElapsed < runtime.nextSpawnAt) return;
      const x = this.queensSpawnXV188(plan.deck, plan.side, (runtime.spawned % 3) * 60);
      if (!Number.isFinite(x)) { runtime.nextSpawnAt = runtime.phaseElapsed + 1; return; }
      const pool = Array.isArray(plan.pool) ? plan.pool[runtime.spawned % plan.pool.length] : plan.pool || 'drone';
      this.spawnQueensEnemyV188(pool, x, plan.deck.floorAt(x), { dive: Boolean(plan.dive) });
      runtime.spawned += 1; runtime.nextSpawnAt = runtime.phaseElapsed + plan.interval;
    }
    queensSpawnXV188(deck, side = 'east', offset = 0) {
      const marines = this.queensMarinesV188();
      if (!deck || !marines.length) return null;
      const same = marines.filter(actor => { const floor = deck.floorAt(centre(actor)); return floor !== null && Math.abs(feet(actor) - floor) < 40; }).map(actor => ({ x: centre(actor) }));
      const reference = same.length ? same : marines.map(actor => ({ x: centre(actor) }));
      const blocked = candidate => !deck.supported(candidate) || Boolean(deck.blocked?.(candidate, reference));
      const x = stationSpawnXV188({ marines: reference, side, deck, offset, blocked });
      return Number.isFinite(x) || !offset ? x : stationSpawnXV188({ marines: reference, side, deck, offset: 0, blocked });
    }
    /** [PROPOSÉ] encounter of each phase outside the set pieces (which spawn by their own rules). */
    queensSpawnPlanV188() {
      const level = this.queensLevelV188, phase = this.queensPhaseIdV188(), id = level.campaignId, p = level.places, pr = level.progress;
      const ridge = () => queensRouteDeckV188(this, 'ridge'), surface = () => queensRouteDeckV188(this, 'surface');
      if (id === 'queens-2-1-relais' && phase === 'extract') return { key: 'relay-leave', total: 2, maxAlive: 2, interval: 8, first: 6, side: 'west', deck: this.queensFlatDeckV188(p.floorY), pool: ['drone', 'runner'] };
      if (id === 'queens-2-2-sol' && phase === 'extract') return { key: 'town-leave', total: 2, maxAlive: 2, interval: 8, first: 6, side: 'west', deck: surface(), pool: ['drone', 'burster'] };
      if (id === 'queens-2-4-aire') {
        if (phase === 'ledges') return { key: 'ledges', total: 5, maxAlive: 2, interval: 9, first: 6, side: 'east', deck: ridge(), pool: ['runner', 'spitter'], dive: true };
        if (phase === 'eyrie' && pr.queen === 'spawned') return { key: 'eyrie', total: 4, maxAlive: 2, interval: 10, first: 8, side: 'west', deck: ridge(), pool: ['runner', 'spitter'], dive: true };
      }
      if (id === 'queens-2-5-carte') {
        // Copying the register wakes the miners' quarters below the register room (the next deck down, east side).
        if (phase === 'registry' && pr.registry > 0) return { key: 'register-wake', total: 3, maxAlive: 2, interval: 4, first: 1, side: 'east', deck: this.queensFlatDeckV188(p.decks.mid), pool: ['drone', 'runner', 'spitter'] };
        if (phase === 'extract') return { key: 'tower-leave', total: 3, maxAlive: 2, interval: 8, first: 5, side: 'west', deck: this.queensFlatDeckV188(p.decks.low), pool: ['drone', 'burster', 'runner'] };
      }
      return null;
    }

    // —— Update ——
    update(delta) {
      const level = this.queensLevelV188;
      if (!level) return super.update(delta);
      const result = super.update(delta);
      if (this.mission?.state !== 'active') return result;
      const dt = Math.min(.1, Math.max(0, Number(delta) || 0));
      level.runtime.phaseElapsed += dt;
      if (level.message && (level.message.until -= dt) <= 0) level.message = level.queued.shift() || null;
      switch (level.campaignId) {
        case 'queens-2-1-relais': this.updateQueensRelayV188(dt); break;
        case 'queens-2-2-sol': this.updateQueensGroundV188(dt); break;
        case 'queens-2-4-aire': this.updateQueensEyrieV188(dt); break;
        case 'queens-2-5-carte': this.updateQueensTowerV188(dt); break;
        case 'queens-3-1-peau': this.updateQueensSkinV188(dt); break;
        default: this.updateQueensOmbelleV188(dt);
      }
      if (level.noise && this.mission?.state === 'active') this.updateQueensNoiseV188(dt);
      if (this.mission?.state === 'active') this.updateQueensSpawnsV188(this.queensSpawnPlanV188());
      return result;
    }
    updateEnemy(enemy, delta) {
      const dt = Math.max(0, Number(delta) || 0);
      if (enemy?.queensDiveV188) {
        const dive = enemy.queensDiveV188, share = Math.min(1, (dive.clock += dt) / R.eyrie.diveSeconds);
        enemy.x = dive.fromX + (dive.landX - dive.fromX) * share; enemy.y = dive.fromFeet + (dive.landFeet - dive.fromFeet) * share - (enemy.h || 0); enemy.vx = 0; enemy.vy = 0;
        if (share >= 1) { enemy.queensDiveV188 = null; this.onEvent?.({ type: 'queens-dive-landed-v188', enemyId: enemy.id }); }
        enemy.queensGraceV188 = Math.max(0, (enemy.queensGraceV188 || 0) - dt);
        return;
      }
      if (enemy?.queensGraceV188 > 0) { enemy.queensGraceV188 = Math.max(0, enemy.queensGraceV188 - dt); enemy.vx = 0; return; }
      return super.updateEnemy(enemy, delta);
    }
    damagePlayer(actor, amount, options = {}) {
      const before = actor ? (Number(actor.health) || 0) + (Number(actor.armor) || 0) : 0;
      const result = super.damagePlayer(actor, amount, options);
      if (this.queensLevelV188 && actor && (Number(actor.health) || 0) + (Number(actor.armor) || 0) < before) this.queensLevelV188.lastHitAt = this.mission?.elapsed || 0;
      return result;
    }
    /** TR-0: every shot, blast or tracker ping the tactics layer hears also feeds the noise level of the level. */
    emitEnemyNoiseV130(actor, radius, kind) {
      const event = super.emitEnemyNoiseV130?.(actor, radius, kind) ?? null;
      const level = this.queensLevelV188;
      if (level?.noise && this.mission?.state === 'active') this.addQueensNoiseV188(queensShotNoiseV188(event?.radius ?? radius ?? R.noise.shotRadius, this.queensNoiseGainV188(actor)), kind || 'gunshot');
      return event;
    }
    updateHoldObjective(delta) { if (this.queensLevelV188) return undefined; return super.updateHoldObjective(delta); }
    objectiveInteractionV188(actor = this.player) { if (this.queensLevelV188) return null; return super.objectiveInteractionV188(actor); }
    queensHeldV188(actor = this.player) { return Boolean(this.keys?.has(actor?.coop ? 'KeyY' : 'KeyE')); }
    queensInReachV188(actor, x, y, reach = R.reach) {
      // In a depth section the wall stands on the rail: nothing on it is worked from the front lanes.
      const section = this.missionDepthSectionV188;
      if (section && actor && Math.abs(feet(actor) - section.floorY) < 40 && centre(actor) >= section.x0 && centre(actor) <= section.x1
        && Math.abs(Number(actor.depthZ) || 0) > section.interactBand) return false;
      return Boolean(actor?.alive && !actor.downed && !actor.ventTransit && Math.abs(centre(actor) - x) <= reach && Math.abs(feet(actor) - y) < 40);
    }
    /** Advances the held interaction `key` (a progress path) 0 → 1; returns true the frame it completes. */
    stepQueensHoldV188(key, x, y, seconds, dt) {
      const level = this.queensLevelV188, holding = level.runtime.holding;
      const get = () => key.split('.').reduce((value, part) => value?.[part], level.progress) || 0;
      const set = value => { const parts = key.split('.'), last = parts.pop(); parts.reduce((value, part) => value[part], level.progress)[last] = value; };
      if (!holding || holding.key !== key || get() >= 1) return false;
      const actor = holding.actor, inReach = this.queensInReachV188(actor, x, y, R.reach + 10);
      const step = stepStationHoldV188(get(), { held: this.queensHeldV188(actor), inReach, sinceHit: (this.mission?.elapsed || 0) - level.lastHitAt, dt, seconds });
      set(step.progress); holding.paused = step.paused; holding.value = step.progress;
      if (!step.paused && holding.noisy && level.noise) this.addQueensNoiseV188(R.noise.cutPerSecond * dt * this.queensNoiseGainV188(actor), 'cutting');
      if (!inReach && !this.queensHeldV188(actor)) level.runtime.holding = null;
      if (step.progress >= 1) { level.runtime.holding = null; return true; }
      return false;
    }
    /** A line of the level; `after` queues it behind the line on screen instead of replacing it. */
    queensMessageV188(text, seconds = 4, { after = false } = {}) {
      const level = this.queensLevelV188;
      if (level && after && level.message) level.queued.push({ text, until: seconds }); else if (level) { level.message = { text, until: seconds }; level.queued = []; }
      this.pushCaption?.('mission', text);
    }
    queensFloorAtV188(x, route = 'surface') { return queensRouteDeckV188(this, route)?.floorAt(x) ?? this.queensLevelV188?.places.dropY ?? 480; }

    // —— 2.1 « Relais Gorge-Seize »: the echoes ——
    updateQueensRelayV188(dt) {
      const level = this.queensLevelV188, pr = level.progress, p = level.places, alert = pr.alert, rules = R.echo;
      // The level's own readable echoes replace the random false echoes of the tension director here.
      this.nextFalseEchoAtV188 = Infinity; this.falseEchoV188 = null;
      if (this.queensPhaseIdV188() !== 'alerts') return;
      alert.clock += dt;
      const side = pr.sides[alert.index];
      if (alert.stage === 'quiet' && alert.clock >= (alert.index ? rules.quietSeconds : rules.firstQuiet)) {
        Object.assign(alert, { stage: 'approach', clock: 0, choice: null, spawned: 0 });
        this.queensMessageV188(TX('echoAlert'), 6); this.onEvent?.({ type: 'queens-echo-alert-v188', index: alert.index });
      } else if (alert.stage === 'approach' && alert.clock >= rules.approachSeconds) {
        const right = alert.choice === side;
        pr.reads.push(right);
        Object.assign(alert, { stage: right ? 'dig' : 'wave', clock: 0, total: right ? rules.thinnedWave : rules.fullWave });
        this.queensMessageV188(TX(right ? 'readRight' : alert.choice ? 'readWrong' : 'readNone'), 5);
        this.onEvent?.({ type: 'queens-echo-read-v188', index: alert.index, side, choice: alert.choice, right });
      } else if (alert.stage === 'dig' && alert.clock >= rules.digSeconds) {
        Object.assign(alert, { stage: 'wave', clock: 0 }); this.queensMessageV188(TX('shutterGives'), 3);
      } else if (alert.stage === 'wave') {
        const alive = (this.enemies || []).some(enemy => enemy.alive && enemy.queensLevelSpawnV188 === 'alerts');
        if (alert.spawned < alert.total && alert.clock >= alert.spawned * rules.spawnEvery) {
          const marines = this.queensMarinesV188().map(centre), west = side === 'west';
          const base = p.packs[side], far = west ? Math.min(base, Math.min(...marines, Infinity) - R.safeZonePx - 40) : Math.max(base, Math.max(...marines, -Infinity) + R.safeZonePx + 40);
          const x = Math.max(p.deck.x0, Math.min(p.deck.x1, far - (west ? 1 : -1) * alert.spawned * 50));
          this.spawnQueensEnemyV188(['drone', 'runner', 'drone', 'spitter'][alert.spawned % 4], x, p.floorY);
          alert.spawned += 1;
        } else if (alert.spawned >= alert.total && !alive) {
          alert.index += 1; Object.assign(alert, { stage: 'quiet', clock: 0, choice: null, spawned: 0 });
          if (alert.index >= rules.alerts) { this.queensMessageV188(TX('relayHeld'), 6); this.advanceQueensPhaseV188(); return; }
        }
      }
      this.syncQueensDoorsV188();
    }
    /** The tracker's model with the level's contacts added (2.1): the approaching pack and its echo. */
    motionTrackerSnapshotV160() {
      const model = super.motionTrackerSnapshotV160(), level = this.queensLevelV188;
      if (!model?.active || level?.campaignId !== 'queens-2-1-relais' || this.queensPhaseIdV188() !== 'alerts' || level.progress.alert.stage !== 'approach' || !this.player) return model;
      const alert = level.progress.alert, p = level.places, ox = centre(this.player), oy = feet(this.player);
      const extra = queensEchoContactsV188({ side: level.progress.sides[alert.index], elapsed: alert.clock, sweepCycle: this.motionTrackerStateV160?.sweepCycle || 0, relayX: p.relay.x, floorY: p.floorY })
        .map(entry => { const dx = (entry.x - ox) * model.heading, dy = entry.y - oy, distance = Math.hypot(dx, dy);
          return { id: `queens-${entry.kind}-v188`, serial: 0, distance, dx, dy, depth: 0, bearing: Math.atan2(dy, dx), sector: dx < 0 ? 'rear' : 'front', age: 0, x: entry.x, y: entry.y, alpha: 1,
            currentMotion: true, concealed: false, sampledAt: model.time, queensEchoV188: entry.kind }; }).filter(entry => entry.distance <= model.range);
      if (!extra.length) return model;
      const contacts = [...model.contacts, ...extra].sort((a, b) => a.distance - b.distance);
      return { ...model, contacts, nearestDistance: contacts[0].distance, currentMovement: true };
    }

    // —— 2.2 « Le sol qui s’ouvre »: slabs, vibrations, breaches ——
    queensOnSlabV188(x) { return (this.queensLevelV188?.places.slabs || []).some(slab => x >= slab.x0 && x <= slab.x1); }
    updateQueensGroundV188(dt) {
      const level = this.queensLevelV188, pr = level.progress, p = level.places, phase = this.queensPhaseIdV188(), rules = R.ground, runtime = level.runtime, convoy = pr.convoy;
      if (phase !== 'crossing' && phase !== 'gorge') return;
      const marines = this.queensMarinesV188(), target = phase === 'crossing' ? p.midway : p.town;
      // The escort walks the road with the hauler: within reach of it, and on the canyon floor (not on the ledges above it).
      const road = this.queensFloorAtV188(convoy.x);
      const escorted = marines.some(actor => Math.abs(centre(actor) - convoy.x) <= rules.escortRadius && Math.abs(feet(actor) - road) <= rules.escortHeight);
      const rolling = convoy.moving && escorted && convoy.x < target;
      runtime.escorted = escorted;
      if (rolling) convoy.x = Math.min(target, convoy.x + rules.speed * dt);
      const tremorOn = kind => runtime.tremors.some(entry => entry.target === kind);
      if (!tremorOn('convoy')) pr.vibration = stepQueensVibrationV188(pr.vibration, { rolling: rolling && convoy.x >= p.safeUntil, onSlab: this.queensOnSlabV188(convoy.x), dt });
      if (pr.vibration >= 1 && !tremorOn('convoy')) { runtime.tremors.push({ target: 'convoy', x: convoy.x, clock: rules.warnSeconds }); this.queensMessageV188(TX('tremorConvoy'), 3); this.onEvent?.({ type: 'queens-tremor-v188', target: 'convoy' }); }
      // The squad: lingering on soft rock, beyond the insertion zone, calls the burrowers under the marine.
      const lead = this.player, onSoft = lead?.alive && queensRouteOfV188(this, lead) === 'surface' && centre(lead) >= p.safeUntil && !this.queensOnSlabV188(centre(lead));
      if (!tremorOn('squad')) runtime.softClock = onSoft ? runtime.softClock + dt : Math.max(0, runtime.softClock - dt * 2);
      if (runtime.softClock >= rules.squadSoftSeconds && !tremorOn('squad')) {
        runtime.softClock = 0; runtime.tremors.push({ target: 'squad', x: centre(lead), clock: rules.warnSeconds });
        this.queensMessageV188(TX('tremorSquad'), 3); this.onEvent?.({ type: 'queens-tremor-v188', target: 'squad' });
      }
      for (const tremor of [...runtime.tremors]) {
        if (tremor.target === 'convoy') tremor.x = convoy.x; // the breach opens where the hauler is when the rock gives
        if ((tremor.clock -= dt) > 0) continue;
        runtime.tremors = runtime.tremors.filter(entry => entry !== tremor);
        this.openQueensBreachV188(tremor);
        if (this.mission?.state !== 'active') return;
      }
      if (convoy.x >= target) {
        if (phase === 'crossing') { this.queensMessageV188(TX('midway'), 5); this.advanceQueensPhaseV188(); }
        else { convoy.moving = false; this.queensMessageV188(TX('convoySafe'), 6); this.onEvent?.({ type: 'queens-convoy-safe-v188', integrity: convoy.integrity }); this.advanceQueensPhaseV188(); }
      }
    }
    openQueensBreachV188(tremor) {
      const level = this.queensLevelV188, pr = level.progress, rules = R.ground, x = Math.round(tremor.x), floorY = this.queensFloorAtV188(x);
      const pool = ['drone', 'burster', 'drone', 'crusher'];
      const emerge = count => { for (let i = 0; i < count; i++) this.spawnQueensEnemyV188(pool[(pr.breaches.length + i) % pool.length], x + (i ? 60 : -20), floorY); };
      if (tremor.target === 'convoy') {
        pr.vibration = 0;
        if (this.queensOnSlabV188(x)) { pr.slabSaves += 1; this.queensMessageV188(TX('slabHolds'), 4); this.onEvent?.({ type: 'queens-slab-held-v188', x }); return; }
        pr.convoy.integrity -= 1; pr.convoy.moving = false; pr.breaches.push({ x, target: 'convoy' });
        this.onEvent?.({ type: 'queens-breach-v188', target: 'convoy', x, integrity: pr.convoy.integrity });
        if (pr.convoy.integrity <= 0) { this.queensMessageV188(TX('convoyLost'), 5); this.failMission('queens-convoy-lost'); return; }
        this.queensMessageV188(TX('breachConvoy'), 5); emerge(rules.convoyBurrowers); return;
      }
      pr.breaches.push({ x, target: 'squad' });
      for (const actor of this.queensMarinesV188()) if (Math.abs(centre(actor) - x) <= rules.breachRadius && Math.abs(feet(actor) - floorY) < 40) this.damagePlayer(actor, rules.damage, { kind: 'breach', source: 'queens-breach-v188' });
      this.queensMessageV188(TX('breachSquad'), 4); this.onEvent?.({ type: 'queens-breach-v188', target: 'squad', x });
      emerge(rules.squadBurrowers);
    }

    // —— 2.4 « La Reine volante »: ledges, gusts, nests, the eyrie ——
    updateQueensEyrieV188(dt) {
      const level = this.queensLevelV188, pr = level.progress, p = level.places, phase = this.queensPhaseIdV188(), runtime = level.runtime, rules = R.eyrie;
      if (phase === 'trace') {
        const pulses = Number(this.tracker?.pulses) || 0;
        pr.pulses = Math.min(rules.pulses, Math.max(pr.pulses, pulses - runtime.pulseBase));
        if (pr.pulses >= rules.pulses) { this.queensMessageV188(TX('traceDone'), 6); this.advanceQueensPhaseV188(); }
        return;
      }
      if (phase === 'ledges') {
        for (const nest of p.nests) if (this.stepQueensHoldV188(`nests.${nest.id}`, nest.x, this.queensFloorAtV188(nest.x, 'ridge'), R.holds.nest, dt)) {
          this.onEvent?.({ type: 'queens-nest-burnt-v188', nest: nest.id });
          if (Object.values(pr.nests).every(value => value >= 1)) { this.queensMessageV188(TX('nestsDone'), 5); this.advanceQueensPhaseV188(); return; }
          this.queensMessageV188(TX('nestBurnt'), 2);
        }
      }
      if (phase === 'eyrie') {
        if (!pr.queen && this.queensMarinesV188().some(actor => queensRouteOfV188(this, actor) === 'ridge' && centre(actor) >= p.eyrieGate)) {
          const queen = this.spawnQueensEnemyV188('queen', p.queenAt, p.arena.y, { boss: true, dive: true, maxRight: p.arena.x1 - 40 });
          queen.queensQueenV188 = true; pr.queen = 'spawned'; this.queensMessageV188(TX('queenComes'), 5);
        } else if (pr.queen === 'spawned' && !(this.enemies || []).some(enemy => enemy.queensQueenV188 && enemy.alive)) {
          pr.queen = 'dead'; this.queensMessageV188(TX('queenDown'), 7); this.onEvent?.({ type: 'queens-flying-queen-down-v188' }); this.advanceQueensPhaseV188(); return;
        }
      }
      if (phase !== 'ledges' && phase !== 'eyrie') return;
      // Gusts: a warning, then a push along the ledge for whoever stands upright on it.
      runtime.gustClock += dt;
      if (!runtime.gust && runtime.gustClock >= rules.gustEvery - rules.gustWarn) {
        runtime.gust = { direction: runtime.gustCount % 2 ? 1 : -1, warn: rules.gustWarn, left: rules.gustSeconds }; runtime.gustCount += 1;
        this.queensMessageV188(TX('gustWarn'), 2); this.onEvent?.({ type: 'queens-gust-v188', direction: runtime.gust.direction });
      } else if (runtime.gust) {
        if (runtime.gust.warn > 0) runtime.gust.warn -= dt;
        else {
          for (const actor of this.queensMarinesV188()) if (!actor.crouching && !actor.climbing && queensRouteOfV188(this, actor) === 'ridge') actor.x += runtime.gust.direction * rules.gustPush * dt;
          if ((runtime.gust.left -= dt) <= 0) { runtime.gust = null; runtime.gustClock = 0; }
        }
      }
      // Falls: a marine who leaves the ledge without a ladder lands lower and pays for it.
      const actor = this.player, route = queensRouteOfV188(this, actor);
      if (actor?.climbing) runtime.ridgeAt = null;
      else if (route === 'ridge') runtime.ridgeAt = feet(actor);
      else if (route && runtime.ridgeAt !== null && actor.grounded !== false && feet(actor) - runtime.ridgeAt >= rules.fallDrop) {
        runtime.ridgeAt = null; pr.falls += 1; this.damagePlayer(actor, rules.fallDamage, { kind: 'fall', source: 'queens-fall-v188' });
        this.queensMessageV188(TX('fall'), 3); this.onEvent?.({ type: 'queens-fall-v188', falls: pr.falls });
      }
    }

    // —— 2.5 « La carte des lignées » ——
    updateQueensTowerV188(dt) {
      const level = this.queensLevelV188, p = level.places;
      if (this.queensPhaseIdV188() === 'registry' && this.stepQueensHoldV188('registry', p.registry.x, p.registry.y, R.holds.registry, dt)) {
        this.onEvent?.({ type: 'queens-flight-register-copied-v188' }); this.queensMessageV188(TX('registryDone'), 8); this.advanceQueensPhaseV188();
      }
    }

    // —— 3.1 « Atterrissage sur la peau » and 3.2 « Base Ombelle »: the noise alert ——
    queensNoiseGainV188(actor = this.player) {
      const level = this.queensLevelV188;
      if (level?.campaignId === 'queens-3-2-ombelle') return R.noise.interiorGain;
      return queensRouteOfV188(this, actor) === 'cave' ? R.noise.caveGain : 1;
    }
    addQueensNoiseV188(amount, kind = 'noise') {
      const noise = this.queensLevelV188?.noise;
      if (!noise || !(amount > 0)) return 0;
      noise.added += amount; noise.lastKind = kind;
      return amount;
    }
    updateQueensNoiseV188(dt) {
      const level = this.queensLevelV188, noise = level.noise, rules = R.noise, pr = level.progress, runtime = level.runtime;
      for (const actor of this.queensMarinesV188()) if (!actor.crouching && !actor.climbing && Math.abs(Number(actor.vx) || 0) > rules.runSpeed) {
        this.addQueensNoiseV188(rules.runPerSecond * dt * this.queensNoiseGainV188(actor), 'steps');
      }
      const before = noise.level, next = stepQueensNoiseV188(noise, { added: noise.added, dt });
      noise.level = next.level; noise.quiet = next.quiet; noise.added = 0;
      pr.noisePeak = Math.max(pr.noisePeak || 0, Math.round(noise.level));
      for (const key of ['stir', 'wake', 'alert']) if (!noise.armed[key] && noise.level < rules[key] - rules.rearm) noise.armed[key] = true;
      for (const key of queensNoiseCrossingsV188(before, noise.level, noise.armed)) {
        noise.armed[key] = false;
        if (key === 'stir') { runtime.pending.push('drone'); this.queensMessageV188(TX('noiseStir'), 3); }
        if (key === 'wake') { runtime.pending.push('drone', 'drone', 'drone'); this.queensMessageV188(TX('noiseWake'), 4); }
        if (key === 'alert') { noise.alertClock = rules.alertSeconds; noise.nextWaveAt = 0; pr.alerts = (pr.alerts || 0) + 1; runtime.pending.unshift('praetorian'); this.queensMessageV188(TX('noiseAlert'), 5); }
        this.onEvent?.({ type: 'queens-noise-threshold-v188', threshold: key, level: Math.round(noise.level) });
      }
      if (noise.alertClock > 0) {
        // The alert holds while the noise stays up, and for its own time after that.
        if (noise.level < rules.stir) noise.alertClock = Math.max(0, noise.alertClock - dt);
        if ((noise.nextWaveAt -= dt) <= 0) { noise.nextWaveAt = rules.alertWaveEvery; runtime.pending.push('drone', 'drone'); }
        if (noise.alertClock <= 0) { this.queensMessageV188(TX('noiseCalm'), 4); this.onEvent?.({ type: 'queens-noise-calm-v188' }); }
      }
      // What the noise woke climbs out one at a time, behind the safe zone of the marines' own route or deck.
      if (runtime.pending.length && runtime.phaseElapsed >= runtime.nextPendingAt) {
        // The marine's own route or deck first, then the nearest other one where the safe zone leaves room.
        const lead = this.player, route = queensRouteOfV188(this, lead), decksOf = level.places.decks;
        const decks = level.places.template === 'planet-exterior' ? [...new Set([route || 'surface', 'surface', 'ridge', 'cave'])].map(name => queensRouteDeckV188(this, name))
          : [decksOf.low, decksOf.mid, decksOf.top].sort((a, b) => Math.abs(a - feet(lead)) - Math.abs(b - feet(lead))).map(y => this.queensFlatDeckV188(y));
        let spawnedAt = null;
        for (const deck of decks.filter(Boolean)) {
          const x = this.queensSpawnXV188(deck, runtime.serial % 2 ? 'west' : 'east', 0);
          if (Number.isFinite(x)) { this.spawnQueensEnemyV188(runtime.pending.shift(), x, deck.floorAt(x)); spawnedAt = x; break; }
        }
        runtime.nextPendingAt = runtime.phaseElapsed + (spawnedAt === null ? 1 : rules.spawnEvery);
      }
    }
    updateQueensSkinV188(dt) {
      const level = this.queensLevelV188, p = level.places, runtime = level.runtime, phase = this.queensPhaseIdV188();
      for (const membrane of p.membranes) {
        const state = runtime.membranes[membrane.id] ||= { inside: false, ring: 0 };
        const inside = this.queensMarinesV188().some(actor => queensRouteOfV188(this, actor) === 'surface' && centre(actor) >= membrane.x0 && centre(actor) <= membrane.x1);
        if (inside && !state.inside) { state.ring = 1; this.addQueensNoiseV188(R.noise.membrane, 'membrane'); this.queensMessageV188(TX('membrane'), 3); this.onEvent?.({ type: 'queens-membrane-v188', membrane: membrane.id }); }
        state.inside = inside; state.ring = Math.max(0, state.ring - dt);
      }
      if (phase === 'hatch' && this.stepQueensHoldV188('hatch', p.hatch.x, this.queensFloorAtV188(p.hatch.x), R.holds.hatch, dt)) {
        this.onEvent?.({ type: 'queens-ombelle-hatch-v188' }); this.queensMessageV188(TX('hatchDone'), 6); this.advanceQueensPhaseV188();
      }
    }
    updateQueensOmbelleV188(dt) {
      const level = this.queensLevelV188, p = level.places, phase = this.queensPhaseIdV188();
      if (phase === 'resin' && this.stepQueensHoldV188('resin', p.resin.x, p.resin.y, R.holds.resin, dt)) { this.queensMessageV188(TX('resinDone'), 5); this.advanceQueensPhaseV188(); this.openQueensDoorV188('dock'); }
      if (phase === 'power' && this.stepQueensHoldV188('power', p.power.x, p.power.y, R.holds.power, dt)) { this.onEvent?.({ type: 'power-restored' }); this.queensMessageV188(TX('powerDone'), 5); this.advanceQueensPhaseV188(); }
      if (phase === 'registers' && this.stepQueensHoldV188('registers', p.registers.x, p.registers.y, R.holds.registers, dt)) {
        this.onEvent?.({ type: 'queens-shipping-registers-copied-v188' }); this.queensMessageV188(TX('registersDone'), 8); this.advanceQueensPhaseV188();
      }
    }

    // —— Interactions ——
    queensCandidatesV188(actor) {
      const level = this.queensLevelV188;
      if (!level || !actor?.alive || actor.downed || actor.ventTransit) return [];
      const pr = level.progress, p = level.places, phase = this.queensPhaseIdV188(), id = level.campaignId, list = [];
      const add = (key, x, y, prompt, extra = {}) => {
        if (!this.queensInReachV188(actor, x, y, extra.reach)) return;
        list.push({ kind: 'queens-level-v188', category: 'action', key, target: { x: x - 20, y: y - 60, w: 40, h: 60 }, distance: Math.abs(centre(actor) - x), prompt, ...extra });
      };
      const hold = (key, x, y, prompt, extra = {}) => add(key, x, y, prompt, { hold: true, ...extra });
      if (id === 'queens-2-1-relais') {
        if (phase === 'miners') add('foreman', p.foreman.x, p.foreman.y, UI('talkForeman'), { reach: 80 });
        if (phase === 'alerts' && pr.alert.stage === 'approach') {
          if (pr.alert.choice !== 'west') add('shutter:west', p.relay.x - 30, p.relay.y, UI('lowerWest'), { reach: 28 });
          if (pr.alert.choice !== 'east') add('shutter:east', p.relay.x + 30, p.relay.y, UI('lowerEast'), { reach: 28 });
        }
      }
      if (id === 'queens-2-2-sol') {
        const y = this.queensFloorAtV188(pr.convoy.x);
        if (phase === 'depart') add('lead', p.lead.x, this.queensFloorAtV188(p.lead.x), UI('talkLead'), { reach: 90 });
        if (phase === 'crossing' || phase === 'gorge') add('convoy', pr.convoy.x, y, UI(pr.convoy.moving ? 'haltConvoy' : 'goConvoy'), { reach: 130 });
      }
      if (id === 'queens-2-4-aire' && phase === 'ledges') for (const nest of p.nests) if (pr.nests[nest.id] < 1) hold(`nests.${nest.id}`, nest.x, this.queensFloorAtV188(nest.x, 'ridge'), UI('burnNest'), { reach: 70 });
      if (id === 'queens-2-5-carte') {
        if (phase === 'breakers') for (const breaker of p.breakers) if (!pr.breakers[breaker.id]) add(`breaker:${breaker.id}`, breaker.x, breaker.y, UI('resetBreaker'), { reach: 55 });
        if (phase === 'registry') hold('registry', p.registry.x, p.registry.y, UI('copyRegistry'), { reach: 100 });
      }
      if (id === 'queens-3-1-peau') {
        if (phase === 'crust') add('marker', p.marker.x, this.queensFloorAtV188(p.marker.x), UI('readMarker'), { reach: 70 });
        if (phase === 'hatch') hold('hatch', p.hatch.x, this.queensFloorAtV188(p.hatch.x), UI('cutHatch'), { reach: 80, noisy: true });
      }
      if (id === 'queens-3-2-ombelle') {
        if (phase === 'resin') hold('resin', p.resin.x, p.resin.y, UI('cutResin'), { noisy: true });
        if (phase === 'power') hold('power', p.power.x, p.power.y, UI('restorePower'));
        if (phase === 'journals') for (const journal of p.journals) if (!pr.journals[journal.id]) add(`journal:${journal.id}`, journal.x, journal.y, UI('readJournal'), { reach: 55 });
        if (phase === 'registers') hold('registers', p.registers.x, p.registers.y, UI('copyRegisters'), { reach: 100 });
      }
      // Information only: why the walk ends here, and where to go.
      for (const barrier of level.barriers || []) add(`barrier:${barrier.id}`, barrier.x + barrier.w / 2, barrier.floorY, UI(id === 'queens-2-5-carte' ? 'barrierTower' : 'barrierOmbelle'), { reach: 90 });
      return list;
    }
    interactionCandidatesV188(actor = this.player) {
      const list = super.interactionCandidatesV188(actor);
      if (!this.queensLevelV188) return list;
      const mine = this.queensCandidatesV188(actor).sort((a, b) => a.distance - b.distance);
      return [...mine.filter(entry => !entry.key.startsWith('barrier:')), ...list.filter(entry => !(entry.kind === 'power' || entry.kind === 'archive')), ...mine.filter(entry => entry.key.startsWith('barrier:'))];
    }
    /** 2.1, 2.5, 3.2: the service ducts are blocked; an entrance shows why, nobody enters (marines, allies, creatures). */
    queensDuctsBlockedV188() { return DUCTS_BLOCKED.includes(this.queensLevelV188?.campaignId); }
    missionVentCandidateV188(actor = this.player) {
      const entry = super.missionVentCandidateV188?.(actor) || null;
      if (!entry || !this.queensDuctsBlockedV188()) return entry;
      return { ...entry, kind: 'queens-level-v188', key: 'duct-blocked', prompt: UI('ductBlocked') };
    }
    beginMissionVentTraversalV62(actor, options = {}) {
      if (this.queensDuctsBlockedV188()) return null;
      return super.beginMissionVentTraversalV62(actor, options);
    }
    interact(actor = this.player) {
      const choice = this.queensLevelV188 && this.mission?.state === 'active' ? this.selectInteractionTargetV188?.(actor) : null;
      if (choice?.kind === 'queens-level-v188') return this.performQueensInteractionV188(actor, choice);
      return super.interact(actor);
    }
    getInteractionPrompt(actor = this.player) {
      const choice = this.queensLevelV188 && actor?.alive ? this.selectInteractionTargetV188?.(actor) : null;
      if (choice?.kind === 'queens-level-v188') return choice.prompt;
      return super.getInteractionPrompt(actor);
    }
    performQueensInteractionV188(actor, choice) {
      const level = this.queensLevelV188, pr = level.progress, key = choice.key;
      const done = (message, seconds = 3) => { if (message) this.queensMessageV188(message, seconds); this.setInteractionAnimation?.(actor, 'control-use', .6); this.audio?.ui?.(); return true; };
      if (choice.hold) { level.runtime.holding = { key, actor, paused: false, value: 0, noisy: Boolean(choice.noisy) }; this.setInteractionAnimation?.(actor, 'control-use', .6); return true; }
      if (key === 'duct-blocked') return done(TX('ductInfo'), 2);
      if (key.startsWith('barrier:')) return done(TX('barrierInfo'), 3);
      if (key === 'foreman') { pr.briefed = true; done(TX('echoRule'), 10); this.advanceQueensPhaseV188(); return true; }
      if (key.startsWith('shutter:')) {
        const side = key.split(':')[1]; pr.alert.choice = side; this.syncQueensDoorsV188();
        this.onEvent?.({ type: 'queens-shutter-v188', side, index: pr.alert.index });
        return done(TX(side === 'west' ? 'shutterWest' : 'shutterEast'), 3);
      }
      if (key === 'lead') { pr.briefed = true; pr.convoy.moving = true; done(TX('groundRule'), 10); this.advanceQueensPhaseV188(); return true; }
      if (key === 'convoy') { pr.convoy.moving = !pr.convoy.moving; this.onEvent?.({ type: 'queens-convoy-order-v188', moving: pr.convoy.moving }); return done(TX(pr.convoy.moving ? 'convoyGo' : 'convoyHalt'), 2); }
      if (key.startsWith('breaker:')) {
        pr.breakers[key.split(':')[1]] = true;
        const count = Object.values(pr.breakers).filter(Boolean).length;
        done(TX(count >= 2 ? 'breakersDone' : 'breakerOne'), 5);
        if (count >= 2) { this.onEvent?.({ type: 'power-restored' }); this.advanceQueensPhaseV188(); }
        return true;
      }
      if (key === 'marker') { pr.marker = true; if (this.inventory) this.inventory.intel = (Number(this.inventory.intel) || 0) + 1; done(TX('markerDone'), 7); this.advanceQueensPhaseV188(); return true; }
      if (key.startsWith('journal:')) {
        const id = key.split(':')[1]; pr.journals[id] = true;
        if (this.inventory) this.inventory.intel = (Number(this.inventory.intel) || 0) + 1;
        done(TX({ lab: 'journalLab', manifest: 'journalManifest', coldroom: 'journalColdroom' }[id]), 7);
        if (Object.values(pr.journals).every(Boolean)) { this.queensMessageV188(TX('journalsDone'), 6, { after: true }); this.advanceQueensPhaseV188(); }
        return true;
      }
      return false;
    }

    // —— Objectives and extraction ——
    queensMissingV188() {
      const level = this.queensLevelV188;
      if (!level) return '';
      const key = { 'queens-2-1-relais': { miners: 'missMiners', alerts: 'missAlerts' }, 'queens-2-2-sol': { depart: 'missDepart', crossing: 'missConvoy', gorge: 'missConvoy' },
        'queens-2-4-aire': { trace: 'missTrace', ledges: 'missNests', eyrie: 'missQueen' }, 'queens-2-5-carte': { breakers: 'missBreakers', registry: 'lockRegistry' },
        'queens-3-1-peau': { crust: 'missMarker', hatch: 'missHatch' },
        'queens-3-2-ombelle': { resin: 'lockResin', power: 'lockPower', journals: 'missJournals', registers: 'lockRegisters' } }[level.campaignId]?.[this.queensPhaseIdV188()];
      return key ? UI(key) : '';
    }
    // The authored phases are the whole requirement of these six missions: their last phase fulfils the objective
    // runtime (enterQueensPhaseV188), including the parts a generic level asks of the M577 or of a template terminal.
    missingObjectiveRequirement(options) { return this.queensLevelV188 ? this.queensMissingV188() : super.missingObjectiveRequirement(options); }
    missingExtractionRequirement() { return this.queensLevelV188 ? this.queensMissingV188() : super.missingExtractionRequirement(); }
    doorRequirement(door) { return door?.queensLockV188 || super.doorRequirement(door); }
    admitNativeTerminalInteractionV156(actor, target) {
      if (this.queensLevelV188 && target && (target === this.powerNode || target === this.archiveTerminal)) return false;
      return super.admitNativeTerminalInteractionV156 ? super.admitNativeTerminalInteractionV156(actor, target) : true;
    }
    admitMissionLevelHazardChangeV188(hazard, kind) {
      if (this.queensLevelV188) return false;
      return super.admitMissionLevelHazardChangeV188 ? super.admitMissionLevelHazardChangeV188(hazard, kind) : true;
    }
    phaseLabel() {
      const level = this.queensLevelV188;
      if (!level) return super.phaseLabel();
      return QUEENS_LEVEL_PHASES_V188[level.campaignId][level.phase].label.fr.toUpperCase();
    }
    objectivePanelContentV188(language) {
      const level = this.queensLevelV188;
      if (!level) return super.objectivePanelContentV188?.(language) || null;
      const lang = language === 'en' ? 'en' : 'fr';
      return { steps: QUEENS_LEVEL_PHASES_V188[level.campaignId].map((entry, index) => ({ key: entry.id, label: entry.label[lang],
        done: index < level.phase || (entry.id === 'extract' && Boolean(this.mission?.objectives?.extract)) })) };
    }
    /** Read-only summary of what the level recorded (nothing is written to the save from it). */
    queensLevelResultV188() {
      const level = this.queensLevelV188;
      if (!level) return null;
      const pr = level.progress;
      return Object.freeze({ campaignId: level.campaignId, phase: this.queensPhaseIdV188(), reads: pr.reads ? [...pr.reads] : null, convoyIntegrity: pr.convoy?.integrity ?? null,
        breaches: pr.breaches ? pr.breaches.length : null, slabSaves: pr.slabSaves ?? null, falls: pr.falls ?? null, noisePeak: pr.noisePeak ?? null, alerts: pr.alerts ?? null });
    }
    getSnapshot() {
      const snapshot = super.getSnapshot(), level = this.queensLevelV188;
      if (!level) return snapshot;
      return { ...snapshot, queensLevelV188: { campaignId: level.campaignId, phase: this.queensPhaseIdV188(), checkpoint: level.checkpointId, progress: clone(level.progress),
        missing: this.queensMissingV188(), depth: this.missionDepthSectionV188?.id || null, vehicleStowed: !this.vehicle?.active,
        noise: level.noise ? { level: Math.round(level.noise.level), alert: level.noise.alertClock > 0, gain: this.queensNoiseGainV188() } : null,
        gust: level.runtime.gust ? { direction: level.runtime.gust.direction, warning: level.runtime.gust.warn > 0 } : null,
        tremors: level.runtime.tremors.map(entry => ({ target: entry.target, x: Math.round(entry.x), clock: entry.clock })), barredEdges: [...level.barredEdges], barriers: (level.barriers || []).map(entry => ({ id: entry.id, x: entry.x, y: entry.y, w: entry.w, h: entry.h })),
        locks: Object.fromEntries(Object.entries(level.places.doors || {}).filter(([, door]) => door).map(([key, door]) => [key, door.queensLockV188 || null])), result: this.queensLevelResultV188() } };
    }

    // —— Drawing ——
    drawWorld(ctx) {
      const level = this.queensLevelV188;
      if (level && ctx) { ctx.save(); try { this.drawQueensWallArtV188(ctx); } finally { ctx.restore(); } }
      return super.drawWorld(ctx);
    }
    /** Back-wall and floor art, before platforms, doors and actors. */
    drawQueensWallArtV188(ctx) {
      const level = this.queensLevelV188, p = level.places, pr = level.progress, id = level.campaignId, time = this.mission?.elapsed || 0, runtime = level.runtime;
      const slot = (name, x, bottom, options) => drawQueensLevelSlotV188(ctx, name, x, bottom, options);
      const ground = x => this.queensFloorAtV188(x), ledge = x => this.queensFloorAtV188(x, 'ridge');
      if (id === 'queens-2-1-relais') {
        slot('queens-relay-dish', p.relay.x + 90, p.floorY - 40, { live: true });
        slot('queens-relay-console', p.relay.x - 46, p.floorY - 20, { closed: pr.alert.choice, alert: pr.alert.stage === 'approach' });
        for (const door of Object.values(p.doors)) if (door?.queensLockV188) slot('queens-storm-shutter', door.x - 10, p.floorY);
      }
      if (id === 'queens-2-2-sol') {
        for (const slab of p.slabs) slot('queens-reinforced-slab', slab.x0, ground((slab.x0 + slab.x1) / 2) + 10, { w: slab.x1 - slab.x0 });
        slot('queens-cave-town-gate', p.town + 40, ground(p.town));
        for (const breach of pr.breaches) slot('queens-breach', breach.x - 90, ground(breach.x) + 8);
        for (const tremor of runtime.tremors) slot('queens-tremor', tremor.x - 90, ground(tremor.x) + 6, { time });
      }
      if (id === 'queens-2-4-aire') {
        for (const nest of p.nests) slot('queens-cliff-nest', nest.x - 51, ledge(nest.x) - 96, { burnt: pr.nests[nest.id] >= 1, progress: pr.nests[nest.id] });
        slot('queens-eyrie-nest', p.arena.x1 - 330, p.arena.y);
        if (pr.queen === 'dead') slot('queens-descent-line', p.descent.x - 10, p.arena.y + 200);
        for (const enemy of this.enemies || []) if (enemy.queensDiveV188) slot('queens-dive-shadow', enemy.queensDiveV188.landX + (enemy.w || 0) / 2 - 45, enemy.queensDiveV188.landFeet + 6);
      }
      if (id === 'queens-2-5-carte') {
        for (const breaker of p.breakers) slot('queens-tower-breaker', breaker.x - 15, breaker.y - 40, { done: pr.breakers[breaker.id] });
        slot('queens-flight-register', p.registry.x - 61, p.registry.y - 20, { progress: pr.registry, done: pr.registry >= 1 });
      }
      if (id === 'queens-3-1-peau') {
        for (const membrane of p.membranes) slot('queens-resin-membrane', membrane.x0, ground((membrane.x0 + membrane.x1) / 2) + 12, { ring: runtime.membranes[membrane.id]?.ring || 0 });
        for (const x of p.pores) slot('queens-crust-pore', x - 38, ground(x) + 14, { open: level.noise.alertClock > 0 });
        slot('queens-ombelle-marker', p.marker.x - 15, ground(p.marker.x), { done: pr.marker });
        slot('queens-ombelle-hatch', p.hatch.x - 61, ground(p.hatch.x), { progress: pr.hatch, done: pr.hatch >= 1 });
      }
      if (id === 'queens-3-2-ombelle') {
        if (pr.resin < 1 && p.doors.dock) slot('queens-resin-seal', p.doors.dock.x - 10, p.decks.low, { progress: pr.resin });
        slot('queens-emergency-power', p.power.x - 38, p.decks.low - 10, { progress: pr.power, done: pr.power >= 1 });
        for (const journal of p.journals) slot('queens-ombelle-journal', journal.x - 20, journal.y - 50, { done: pr.journals[journal.id] });
        slot('queens-shipping-registers', p.registers.x - 61, p.registers.y - 20, { progress: pr.registers, done: pr.registers >= 1 });
      }
      for (const barrier of level.barriers || []) slot(id === 'queens-2-5-carte' ? 'queens-rockfall' : 'queens-resin-wall', barrier.x - 12, barrier.floorY, { w: barrier.w + 24, h: barrier.h });
    }
    /** People and floor objects, after doors and before the marines (the native authored-people hook). */
    drawForgeNpcsV158(ctx) {
      super.drawForgeNpcsV158?.(ctx);
      const level = this.queensLevelV188;
      if (!level || !ctx) return;
      const p = level.places, pr = level.progress, id = level.campaignId;
      ctx.save();
      try {
        if (id === 'queens-2-1-relais') {
          drawQueensLevelSlotV188(ctx, 'queens-foreman', p.foreman.x - 23, p.floorY);
          for (let i = 0; i < 3; i++) drawQueensLevelSlotV188(ctx, 'queens-miner', p.foreman.x - 80 - i * 46, p.floorY, { index: i });
        }
        if (id === 'queens-2-2-sol' && this.queensPhaseIdV188() !== 'extract') {
          const y = this.queensFloorAtV188(pr.convoy.x);
          drawQueensLevelSlotV188(ctx, 'queens-miner-hauler', pr.convoy.x - 102, y, { integrity: pr.convoy.integrity, moving: pr.convoy.moving });
          if (!pr.briefed) drawQueensLevelSlotV188(ctx, 'queens-foreman', p.lead.x - 23, this.queensFloorAtV188(p.lead.x));
        }
      } finally { ctx.restore(); }
    }
    drawForeground(ctx) {
      super.drawForeground(ctx);
      const gust = this.queensLevelV188?.runtime.gust;
      if (gust && ctx) drawQueensLevelSlotV188(ctx, 'queens-gust', 0, 720, { direction: gust.direction, warning: gust.warn > 0, time: this.mission?.elapsed || 0 });
    }
    /** HUD lines of the level: the first one is the objective box's progress line. */
    queensHudLinesV188() {
      const level = this.queensLevelV188, pr = level.progress, id = level.campaignId, phase = this.queensPhaseIdV188(), runtime = level.runtime, lines = [];
      if (id === 'queens-2-1-relais' && phase === 'alerts') {
        lines.push(fill(UI('hudAlert'), Math.min(R.echo.alerts, pr.alert.index + 1), pr.reads.filter(Boolean).length));
        if (pr.alert.stage === 'approach') lines.push(fill(UI('hudApproach'), Math.ceil(R.echo.approachSeconds - pr.alert.clock)), UI('hudEchoRule'));
      }
      if (id === 'queens-2-2-sol' && (phase === 'crossing' || phase === 'gorge')) {
        lines.push(fill(UI('hudConvoy'), pr.convoy.integrity, Math.round(pr.vibration * 100)), UI(this.queensOnSlabV188(pr.convoy.x) ? 'hudSlab' : 'hudSoft'));
        if (pr.convoy.moving && runtime.escorted === false) lines.push(UI('hudEscort'));
      }
      if (id === 'queens-2-4-aire') {
        if (phase === 'trace') lines.push(fill(UI('hudTrace'), pr.pulses));
        if (phase === 'ledges') lines.push(fill(UI('hudNests'), Object.values(pr.nests).filter(value => value >= 1).length));
        if (runtime.gust) lines.push(runtime.gust.warn > 0 ? fill(UI('hudGust'), Math.ceil(runtime.gust.warn)) : UI('hudGustNow'));
      }
      if (id === 'queens-2-5-carte' && phase === 'breakers') lines.push(fill(UI('hudBreakers'), Object.values(pr.breakers).filter(Boolean).length));
      if (id === 'queens-3-2-ombelle' && phase === 'journals') lines.push(fill(UI('hudJournals'), Object.values(pr.journals).filter(Boolean).length));
      if (level.noise) {
        lines.push(level.noise.alertClock > 0 ? fill(UI('hudNoiseAlert'), Math.ceil(level.noise.alertClock)) : fill(UI('hudNoise'), Math.round(level.noise.level)));
        if (id === 'queens-3-1-peau' && this.queensNoiseGainV188() < 1) lines.push(UI('hudQuiet'));
      }
      if (!lines.length) lines.push(this.queensMissingV188() || UI('extraction'));
      return lines;
    }
    objectiveProgressText() { return this.queensLevelV188 ? this.queensHudLinesV188()[0] : super.objectiveProgressText(); }
    drawHud(ctx) {
      super.drawHud(ctx);
      const level = this.queensLevelV188;
      if (!level || !ctx || this.mission?.state !== 'active') return;
      ctx.save();
      try {
        ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        const bar = (y, value, color) => { ctx.fillStyle = 'rgba(4,12,9,.85)'; ctx.fillRect(490, y, 300, 10); ctx.fillStyle = color; ctx.fillRect(490, y, 300 * Math.max(0, Math.min(1, value)), 10); };
        const holding = level.runtime.holding;
        if (holding) {
          const value = Number(holding.value) || 0;
          bar(560, value, holding.paused ? '#e15b4f' : '#e0a33a');
          ctx.font = '700 11px monospace'; ctx.fillStyle = '#d8e6d8';
          ctx.fillText(holding.paused ? fill(UI('hudPaused'), Math.round(value * 100)) : `${Math.round(value * 100)} %`, 640, 554);
        }
        // Gauges of the set pieces: noise (thresholds marked), vibrations.
        if (level.noise) {
          const share = level.noise.level / R.noise.max; bar(250, share, share >= .7 ? '#e15b4f' : share >= .4 ? '#e0a33a' : '#7dff9a');
          ctx.fillStyle = '#d8e6d8'; for (const key of ['stir', 'wake']) ctx.fillRect(490 + 300 * R.noise[key] / R.noise.max, 247, 2, 16);
        }
        if (level.campaignId === 'queens-2-2-sol' && ['crossing', 'gorge'].includes(this.queensPhaseIdV188())) bar(250, level.progress.vibration, level.progress.vibration >= .7 ? '#e15b4f' : '#e0a33a');
        ctx.font = '700 12px monospace';
        this.queensHudLinesV188().slice(1).forEach((line, index) => { ctx.fillStyle = '#e2d6a8'; ctx.fillText(line, 640, 282 + index * 16); });
        if (level.message) {
          ctx.font = '14px sans-serif'; const width = Math.min(1180, (ctx.measureText?.(level.message.text)?.width || level.message.text.length * 7) + 40);
          ctx.fillStyle = 'rgba(4,12,9,.82)'; ctx.fillRect(640 - width / 2, 600, width, 28);
          ctx.fillStyle = '#d8e6d8'; ctx.fillText(level.message.text, 640, 619);
        }
      } finally { ctx.restore(); }
    }
  };
}
