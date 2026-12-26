// V188 spec 026 — Port-Méridien on the ground plane (bible §40 V3, §43). The whole colony in metres, x to the east and
// y to the south; the camera looks north at 35°. Pure rules: districts, buildings and their work levels, footprints,
// eight-direction walking, paths of the inhabitants. Nothing is saved: the plan reads the colony and the ship's clock.
// Sizes, layout, posts and lines are [PROPOSÉ].
import { figureViewV188 } from './figure-turn-v188.js';
import { colonySnapshotV188 } from './colony-reconstruction-v188.js';
import { PORT_RESIDENTS_V188, portPhaseV188 } from './port-life-v188.js';

const t = (fr, en) => Object.freeze({ fr, en }), L = language => language === 'en' ? 'en' : 'fr';
export const PORT_PLAN_SIZE_V188 = Object.freeze({ w: 100, h: 74 });
export const PORT_PLAN_SCALE_V188 = 36; // pixels for one metre along x
export const PORT_PLAN_PITCH_V188 = Object.freeze({ ground: Math.sin(35 * Math.PI / 180), height: Math.cos(35 * Math.PI / 180) });
export const PORT_PLAN_SPEED_V188 = Object.freeze({ walk: 3.4, run: 5.6, resident: 1.15, radius: .34 });
export const PORT_PLAN_ENTRY_V188 = Object.freeze({ x: 49, y: 69.4 });

const district = (id, label, rect, site) => Object.freeze({ id, label, rect: Object.freeze(rect), site });
export const PORT_DISTRICTS_V188 = Object.freeze([
  district('defence', t('DÉFENSE', 'DEFENCE'), [0, 0, 100, 10], 'walls'),
  district('power', t('ÉNERGIE', 'POWER'), [0, 10, 30, 18], 'power'),
  district('comms', t('COMMUNICATIONS', 'COMMUNICATIONS'), [30, 10, 15, 18], 'comms'),
  district('greenhouses', t('SERRES', 'GREENHOUSES'), [52, 10, 21, 18], 'atmosphere'),
  district('air', t('AIR ET EAU', 'AIR AND WATER'), [73, 10, 27, 18], 'atmosphere'),
  district('housing', t('HABITAT', 'HOUSING'), [0, 28, 33, 30], 'habitat'),
  district('centre', t('CENTRE', 'CENTRE'), [33, 28, 34, 30], null),
  district('health', t('SANTÉ', 'HEALTH'), [67, 28, 33, 28], 'infirmary'),
  district('docks', t('QUAIS', 'DOCKS'), [0, 56, 100, 18], 'docks')
]);
export const portDistrictAtV188 = (x, y) => PORT_DISTRICTS_V188.find(({ rect: [rx, ry, w, h] }) => x >= rx && x < rx + w && y >= ry && y < ry + h) || PORT_DISTRICTS_V188[6];

// x, y: north-west corner of the footprint; w, d: footprint; h: height. door: metres east of x, on the south face.
const building = (id, site, name, x, y, w, d, h, kind, extra = {}) => Object.freeze({ id, site, name, x, y, w, d, h, kind, door: null, from: 0, lines: null, ...extra });
const say = (low, high) => Object.freeze({ low, high });
export const PORT_BUILDINGS_V188 = Object.freeze([
  building('gate', 'walls', t('SAS NORD', 'NORTH AIRLOCK'), 45, 3.4, 8, 2.6, 6, 'gate', { door: 4, lines: say(
    t('Les soudures sont neuves, les traces dessous ne le sont pas. Personne n’ouvre ce sas sans deux signatures.', 'The welds are new, the marks beneath them are not. Nobody opens this airlock without two signatures.'),
    t('Deux battants, deux signatures, deux tourelles. Ivo Santini tape encore sur chaque soudure en passant.', 'Two leaves, two signatures, two turrets. Ivo Santini still taps every weld on the way past.')) }),
  building('generator-a', 'power', t('GÉNÉRATEUR A', 'GENERATOR A'), 5, 12, 10, 7, 5, 'generator', { door: 3, lines: say(
    t('Un seul groupe tourne. Elias Brandt a écrit au feutre, sur la porte : « Si je cours, courez. »', 'Only one set is running. Elias Brandt wrote on the door in marker: "If I run, run."'),
    t('Les deux groupes se relaient toutes les six heures. Le feutre sur la porte est resté.', 'The two sets take turns every six hours. The marker on the door has stayed.')) }),
  building('generator-b', 'power', t('GÉNÉRATEUR B', 'GENERATOR B'), 18, 12, 8, 7, 5, 'generator', { from: 2 }),
  building('substation', 'power', t('SOUS-STATION', 'SUBSTATION'), 7, 22, 12, 3.4, 2.4, 'substation'),
  building('relay', 'comms', t('RELAIS INDÉPENDANT', 'INDEPENDENT RELAY'), 32.5, 12, 6, 5, 3.2, 'hut', { door: 3, lines: say(
    t('La balise ne porte que jusqu’à l’orbite. Le reste du réseau appartient encore à quelqu’un d’autre.', 'The beacon only reaches orbit. The rest of the network still belongs to somebody else.'),
    t('Une fréquence qui n’appartient à personne. Rook y laisse un test chaque matin : trois mots, jamais les mêmes.', 'A frequency that belongs to nobody. Rook leaves a test on it every morning: three words, never the same.')) }),
  building('mast', 'comms', t('MÂT RADIO', 'RADIO MAST'), 41, 14, 1.8, 1.8, 15, 'mast', { from: 1 }),
  building('greenhouse-a', 'atmosphere', t('SERRE A', 'GREENHOUSE A'), 54, 12, 8, 10, 3.6, 'greenhouse', { from: 2, door: 4, lines: say(
    t('Une dalle, des arceaux, pas encore d’air. Quelqu’un a planté trois graines quand même.', 'A slab, some hoops, no air yet. Somebody planted three seeds anyway.'),
    t('Fèves, laitues, pommes de terre. Il fait chaud. Les gens s’arrêtent devant la porte juste pour respirer.', 'Beans, lettuce, potatoes. It is warm. People stop at the door just to breathe.')) }),
  building('greenhouse-b', 'atmosphere', t('SERRE B', 'GREENHOUSE B'), 63.6, 12, 8, 10, 3.6, 'greenhouse', { from: 2 }),
  building('processor', 'atmosphere', t('PROCESSEUR ATMOSPHÉRIQUE', 'ATMOSPHERE PROCESSOR'), 76, 10, 15, 11, 15, 'processor', { door: 4, lines: say(
    t('Il tousse. Piotr Hale garde des masques accrochés à la rambarde, un par personne présente.', 'It coughs. Piotr Hale keeps masks hung on the railing, one for each person present.'),
    t('Un bourdonnement égal, jour et nuit. C’est le bruit que les enfants dessinent avec des vagues.', 'An even hum, day and night. It is the sound the children draw as waves.')) }),
  building('tank-a', 'atmosphere', t('RÉSERVOIR 1', 'TANK 1'), 85, 23, 4.4, 4, 5.6, 'tank'),
  building('tank-b', 'atmosphere', t('RÉSERVOIR 2', 'TANK 2'), 90.4, 23, 4.4, 4, 5.6, 'tank', { from: 1 }),
  building('dorm-a', 'habitat', t('DORTOIR A', 'DORMITORY A'), 5, 32, 12, 5.6, 4, 'dorm', { door: 6, lines: say(
    t('Seize lits, trente et une couvertures. On dort par tours.', 'Sixteen beds, thirty-one blankets. People sleep in shifts.'),
    t('Chacun a son lit. Sur les portes, les gens ont peint leur nom avant leur numéro.', 'Everyone has a bed. On the doors, people painted their name before their number.')) }),
  building('dorm-b', 'habitat', t('DORTOIR B', 'DORMITORY B'), 5, 42, 12, 5.6, 4, 'dorm', { from: 1 }),
  building('families', 'habitat', t('QUARTIERS FAMILIAUX', 'FAMILY QUARTERS'), 20, 32, 11, 5, 4, 'families', { from: 2, door: 2, lines: say(
    t('Trois alvéoles vides et un cordeau tendu au sol. Les familles attendent au dortoir.', 'Three empty shells and a string stretched on the ground. The families wait in the dormitory.'),
    t('Quatre logements, quatre lampes. Nell Hartigan passe devant à heure fixe.', 'Four homes, four lamps. Nell Hartigan walks past at fixed times.')) }),
  building('school', 'habitat', t('ÉCOLE', 'SCHOOL'), 20, 42, 10, 5.6, 3.6, 'school', { door: 5, lines: say(
    t('Des caisses pour s’asseoir, un tableau peint. Maren Holt compte les élèves deux fois, à l’entrée et à la sortie.', 'Crates to sit on, a painted board. Maren Holt counts the pupils twice, coming in and going out.'),
    t('Des tables, un tableau, une porte qui ferme. Maren Holt compte toujours deux fois.', 'Tables, a blackboard, a door that shuts. Maren Holt still counts twice.')) }),
  building('shelter', 'habitat', t('ABRI', 'SHELTER'), 5, 52, 8, 3.6, 1.9, 'shelter', { door: 4, lines: say(
    t('Une porte épaisse et des marches qui descendent. La liste d’appel est clouée au mur, à hauteur d’enfant.', 'A thick door and steps going down. The roll is nailed to the wall, at a child’s height.'),
    t('Des vivres pour neuf jours, deux sorties. La liste d’appel est toujours à hauteur d’enfant.', 'Food for nine days, two ways out. The roll is still at a child’s height.')) }),
  building('hall', null, t('SALLE COMMUNE', 'COMMON HALL'), 36.6, 33, 14.4, 7, 4.8, 'hall', { door: 7, lines: say(
    t('On y mange, on y vote, on y attend. Les assiettes sont dépareillées ; personne n’a la même deux fois.', 'People eat here, vote here, wait here. The plates don’t match; nobody gets the same one twice.'),
    t('On y mange, on y vote, on y attend. Les assiettes sont dépareillées ; personne n’a la même deux fois.', 'People eat here, vote here, wait here. The plates don’t match; nobody gets the same one twice.')) }),
  building('elder', null, t('BUREAU DE LA DOYENNE', 'ELDER’S OFFICE'), 56, 34, 7.6, 5.4, 3.8, 'hut', { door: 3.8, lines: say(
    t('Une table, deux chaises, une charte sous verre. La porte n’a pas de serrure : Adèle Sarrazin l’a démontée.', 'A table, two chairs, a charter under glass. The door has no lock: Adèle Sarrazin took it off.'),
    t('Une table, deux chaises, une charte sous verre. La porte n’a pas de serrure : Adèle Sarrazin l’a démontée.', 'A table, two chairs, a charter under glass. The door has no lock: Adèle Sarrazin took it off.')) }),
  building('board', null, t('PANNEAU DES CHANTIERS', 'SITE BOARD'), 47.6, 46.4, 2.8, .4, 2.2, 'board', { door: 1.4 }),
  building('infirmary', 'infirmary', t('INFIRMERIE', 'INFIRMARY'), 73, 32, 14, 7.6, 4.4, 'infirmary', { door: 5, lines: say(
    t('Une civière, une lampe, un rideau. Lucia Ferro lave le sol elle-même entre deux patients.', 'One stretcher, one lamp, one curtain. Lucia Ferro washes the floor personally between patients.'),
    t('Triage, bloc, isolement : trois portes, trois couleurs au sol. On ne passe jamais de l’une à l’autre sans attendre.', 'Triage, theatre, isolation: three doors, three colours on the floor. You never go from one to the next without waiting.')) }),
  building('triage', 'infirmary', t('POSTE DE TRIAGE', 'TRIAGE POST'), 76, 45, 7, 3.4, 2.7, 'tent'),
  building('warehouse', 'docks', t('ENTREPÔT DU QUAI', 'QUAY WAREHOUSE'), 18, 58, 16, 7, 5.8, 'warehouse', { door: 8, lines: say(
    t('Des caisses ouvertes, comptées, refermées. Tomas Wren exige de voir le fond de chacune.', 'Crates opened, counted, closed. Tomas Wren insists on seeing the bottom of each.'),
    t('Les allées ont des noms de personnes, plus des numéros. Tomas Wren exige toujours de voir le fond.', 'The aisles are named after people now, not numbered. Tomas Wren still insists on seeing the bottom.')) }),
  building('dropship', null, t('UD-4L', 'UD-4L'), 75.4, 59, 9.2, 8, 3.4, 'dropship')
]);
const buildingById = new Map(PORT_BUILDINGS_V188.map(entry => [entry.id, entry]));
export const getPortBuildingV188 = id => buildingById.get(id) || null;

// The wall stands between the two edges of the map and the airlock; two breaches stay plugged with containers until level 2.
export const PORT_WALL_V188 = Object.freeze({ y: 4, d: 1.6, h: 4.6, spans: Object.freeze([[1, 45], [53, 99]]), breaches: Object.freeze([[17, 22], [69, 75]]), turrets: Object.freeze([10, 33, 60, 88]) });
const prop = (kind, x, y, w, d, h) => Object.freeze({ kind, x, y, w, d, h });
const crates = (x, y, ...list) => list.map(([dx, dy, s]) => prop('crate', x + dx, y + dy, s, s * .9, s * .85));
export const PORT_PROPS_V188 = Object.freeze([
  prop('container', 36, 60, 6, 2.4, 2.5), prop('container', 36, 63.4, 6, 2.4, 2.5), prop('container', 5, 60, 6, 2.4, 2.5), prop('container', 5.8, 63.6, 6, 2.4, 2.5), prop('container', 88, 60.4, 6, 2.4, 2.5),
  prop('container', 27.6, 24, 6, 2.4, 2.5), prop('loader', 14, 67, 1.6, 1.5, 2.9), prop('truck', 57.6, 61, 5.4, 2.4, 2.3), prop('truck', 34.4, 21, 5.4, 2.4, 2.3),
  ...crates(19, 67.4, [0, 0, 1.1], [1.4, .1, 1], [.5, 1.3, 1.1]), ...crates(65.6, 66.4, [0, 0, 1.1], [1.3, .2, 1.1], [2.6, 0, .9]), ...crates(58, 24.4, [0, 0, 1], [1.3, 0, 1.1]), ...crates(88.4, 41, [0, 0, 1], [0, 1.2, 1]),
  prop('barrel', 16.2, 14, .7, .7, 1), prop('barrel', 16.2, 15, .7, .7, 1), prop('barrel', 91.6, 47, .7, .7, 1), prop('barrel', 92.5, 47.3, .7, .7, 1), prop('barrel', 35.2, 34, .7, .7, 1), prop('barrel', 74, 17, .7, .7, 1),
  prop('bench', 40, 47.4, 2.2, .5, .5), prop('bench', 54.6, 47.4, 2.2, .5, .5), prop('bench', 26.6, 49.4, 2.2, .5, .5), prop('planter', 40, 43.6, 3, 1, .7), prop('planter', 54.4, 43.6, 3, 1, .7),
  prop('pipe', 72.6, 22.6, 12, .5, .6), prop('pipe', 19.6, 26.4, 7, .5, .6), prop('duct', 67, 34.6, 3.6, .9, 1), prop('sentrybox', 42, 7.8, 1.6, 1.5, 2.5), prop('sentrybox', 55, 7.8, 1.6, 1.5, 2.5)
]);
// Street lamps: they light from the first level of the power site; before, one in three runs on a battery.
export const PORT_LAMPS_V188 = Object.freeze([[12, 9.6], [30, 9.6], [66, 9.6], [88, 9.6], [30, 20], [44, 20], [52.6, 23.6], [74, 23.6], [18.4, 28.6], [34, 28.6], [44, 28.6], [53.4, 28.6], [70, 28.6], [88, 28.6],
  [18.4, 40], [18.4, 50.4], [33, 46], [43, 50.6], [54, 50.6], [66, 44], [71, 50.6], [88, 50.6], [16, 57], [35, 57], [44, 63.6], [54, 63.6], [71.6, 57.4], [87, 57.4], [71.6, 69.6], [87, 69.6]].map(Object.freeze));
export const PORT_ROADS_V188 = Object.freeze([[45.4, 6, 7.2, 68], [3, 28.8, 94, 2.4], [14, 51.6, 82, 3.4], [32.6, 42, 33, 8.6], [16, 65.4, 30, 3.2], [52, 65.4, 22, 3.2], [79, 21, 3, 8], [23.4, 31, 1, 0]].filter(road => road[3]).map(Object.freeze));
export const PORT_PAD_V188 = Object.freeze({ x: 80, y: 63.6, r: 8.4 });

/** What the plan reads from the profile: the validated and paid level of each site, inhabitants, hour. */
export function portPlanViewV188(save) {
  const colony = colonySnapshotV188(save);
  return Object.freeze({ hour: Number(save?.clock?.hour) || 0, day: Number(save?.clock?.day) || 1, population: colony.population,
    levels: Object.freeze(Object.fromEntries(colony.sites.map(site => [site.id, site.validated]))), works: Object.freeze(colony.sites.filter(site => site.pending).map(site => site.id)) });
}
/** 'plot' (foundations), 'damaged', 1, 2 or 3; `works` while a paid level waits for its validation. */
export function portBuildingStateV188(entry, view) {
  const level = entry.site ? Number(view?.levels?.[entry.site]) || 0 : 3, works = Boolean(entry.site && view?.works?.includes(entry.site));
  return Object.freeze({ level, works, look: level < entry.from ? 'plot' : level === 0 ? 'damaged' : level });
}
const lowPlot = entry => entry.kind === 'mast' ? entry : { ...entry, h: .5 };
/** Everything solid, as footprints [x, y, w, d]. A plot is a slab: walked over. */
export function portPlanBlocksV188(view) {
  const wall = PORT_WALL_V188;
  return [...wall.spans.map(([a, b]) => [a, wall.y, b - a, wall.d]), ...PORT_BUILDINGS_V188.filter(entry => portBuildingStateV188(entry, view).look !== 'plot').map(entry => [entry.x, entry.y, entry.w, entry.d]),
    ...PORT_PROPS_V188.map(entry => [entry.x, entry.y, entry.w, entry.d]), ...PORT_LAMPS_V188.map(([x, y]) => [x - .12, y - .12, .24, .24])];
}
export { lowPlot as portPlotShapeV188 };
export function portPlanBlockedV188(x, y, blocks, radius = PORT_PLAN_SPEED_V188.radius) {
  if (x < 1 + radius || y < 6 + radius || x > PORT_PLAN_SIZE_V188.w - 1 - radius || y > PORT_PLAN_SIZE_V188.h - 2.4 - radius) return true;
  return blocks.some(([bx, by, w, d]) => { const dx = x - Math.max(bx, Math.min(x, bx + w)), dy = y - Math.max(by, Math.min(y, by + d)); return dx * dx + dy * dy < radius * radius; });
}
/** One step in eight directions; a wall is slid along, never crossed. Returns the new position and the distance walked. */
export function stepPortWalkerV188(actor, { dx = 0, dy = 0, run = false } = {}, dt, blocks) {
  const length = Math.hypot(dx, dy), time = Math.max(0, Math.min(.1, Number(dt) || 0)); if (!length || !time) return { x: actor.x, y: actor.y, walked: 0 };
  const reach = (run ? PORT_PLAN_SPEED_V188.run : PORT_PLAN_SPEED_V188.walk) * time, parts = Math.ceil(reach / .2); let { x, y } = actor;
  for (let i = 0; i < parts; i++) { const sx = dx / length * reach / parts, sy = dy / length * reach / parts;
    if (!portPlanBlockedV188(x + sx, y, blocks)) x += sx; if (!portPlanBlockedV188(x, y + sy, blocks)) y += sy; }
  return { x, y, walked: Math.hypot(x - actor.x, y - actor.y) };
}
/** The point in front of a building's door (south face). */
export const portDoorV188 = entry => entry && entry.door !== null ? { x: entry.x + entry.door, y: entry.y + entry.d + .7 } : null;

// —— Paths: A* on a one-metre grid, eight directions, no corner cut ——
export function createPortGridV188(blocks) {
  const { w, h } = PORT_PLAN_SIZE_V188, solid = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (portPlanBlockedV188(x + .5, y + .5, blocks, .4)) solid[y * w + x] = 1;
  return { w, h, solid };
}
const freeCell = (grid, x, y) => { const cx = Math.floor(x), cy = Math.floor(y); for (let r = 0; r < 5; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const nx = cx + i, ny = cy + j; if (nx >= 0 && ny >= 0 && nx < grid.w && ny < grid.h && !grid.solid[ny * grid.w + nx]) return ny * grid.w + nx; } return -1; };
export function findPortPathV188(grid, from, to) {
  const { w, solid } = grid, start = freeCell(grid, from.x, from.y), goal = freeCell(grid, to.x, to.y); if (start < 0 || goal < 0) return null;
  const gx = goal % w, gy = Math.floor(goal / w), cost = new Map([[start, 0]]), parent = new Map(), closed = new Set(), open = [[0, start]];
  const guess = cell => { const dx = Math.abs(cell % w - gx), dy = Math.abs(Math.floor(cell / w) - gy); return Math.max(dx, dy) + .414 * Math.min(dx, dy); };
  while (open.length) {
    let best = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[best][0]) best = i;
    const [, cell] = open[best]; open[best] = open[open.length - 1]; open.pop(); if (closed.has(cell)) continue; closed.add(cell);
    if (cell === goal) { const path = []; for (let at = goal; at !== undefined; at = parent.get(at)) path.push({ x: at % w + .5, y: Math.floor(at / w) + .5 }); return path.reverse(); }
    const cx = cell % w, cy = Math.floor(cell / w);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (!i && !j) continue; const nx = cx + i, ny = cy + j, next = ny * w + nx; if (nx < 0 || ny < 0 || nx >= w || ny >= grid.h || solid[next] || closed.has(next)) continue;
      if (i && j && (solid[cy * w + nx] || solid[ny * w + cx])) continue; const sum = cost.get(cell) + (i && j ? 1.414 : 1); if (sum >= (cost.get(next) ?? Infinity)) continue; cost.set(next, sum); parent.set(next, cell); open.push([sum + guess(next), next]); }
  }
  return null;
}

// —— The day of the twelve, on the ground plane: [x, y] stands there, [x, y, x2, y2] walks between the two ——
export const PORT_PLAN_POSTS_V188 = Object.freeze({
  'adele-sarrazin': { morning: [60.8, 40.4], noon: [45.2, 41.4], afternoon: [50.8, 47.6], evening: [45.2, 41.4] },
  'tomas-wren': { morning: [28, 66], noon: [41.4, 41.2], afternoon: [28, 66], evening: [38, 67] },
  'lucia-ferro': { morning: [79.4, 40.6], noon: [79.4, 40.6], afternoon: [79.4, 49.4], evening: [47.4, 41.2], night: [79.4, 40.6] },
  'radek-novotny': { morning: [27, 66.6, 66, 63.4], noon: [40, 41.6], afternoon: [27, 66.6, 66, 63.4], evening: [40, 41.6] },
  'ivo-santini': { morning: [30, 6.8], noon: [42.4, 42], afternoon: [72, 6.8], evening: [42.4, 42] },
  'maren-holt': { morning: [24.4, 48.8], noon: [48.6, 41.8], afternoon: [24.4, 49, 45, 44.6], evening: [48.6, 41.8] },
  'dalia-moreau': { morning: [44, 40.8], noon: [44, 40.8], afternoon: [44, 40.8], evening: [44, 40.8] },
  'piotr-hale': { morning: [80.6, 22, 87, 28], noon: [49.8, 41], afternoon: [81, 22], evening: [49.8, 41] },
  'elias-brandt': { morning: [8.6, 19.8], noon: [38.6, 41], afternoon: [9, 20.2, 22, 27.6], evening: [8.6, 19.8] },
  'samuel-crane': { evening: [36, 52.6], night: [8, 7.6, 92, 7.6] },
  'nell-hartigan': { evening: [22.4, 38.4], night: [18.8, 38.6, 46, 53] },
  'milo-hartigan': { morning: [26.6, 48.6], noon: [46.4, 42.6], afternoon: [43.6, 46], evening: [24, 38.8] }
});
/** Same hours, for those who work or eat inside one of the five interiors: [place, x, z] or [place, x, z, x2] in the side
 * section (51 px = 1 m). Whoever is inside is not in front of the door as well. */
export const PORT_INTERIOR_POSTS_V188 = Object.freeze({
  'adele-sarrazin': { noon: ['hall', 360, -8], evening: ['hall', 360, -8] },
  'tomas-wren': { morning: ['warehouse', 360, -12], noon: ['hall', 420, -8] },
  'lucia-ferro': { morning: ['infirmary', 510, -14], noon: ['infirmary', 760, -12], evening: ['hall', 420, -8], night: ['infirmary', 390, -14] },
  'radek-novotny': { noon: ['hall', 480, -8], afternoon: ['warehouse', 420, -14], evening: ['hall', 480, -8] },
  'ivo-santini': { noon: ['hall', 780, -8], evening: ['hall', 780, -8] },
  'maren-holt': { noon: ['hall', 720, -8], evening: ['hall', 720, -8] },
  'dalia-moreau': { morning: ['hall', 1010, -10], noon: ['hall', 1010, -10], afternoon: ['hall', 1010, -10], evening: ['hall', 1010, -10] },
  'piotr-hale': { morning: ['processor', 420, -14, 540], noon: ['hall', 540, -8], afternoon: ['processor', 1090, -14], evening: ['hall', 540, -8] },
  'elias-brandt': { noon: ['hall', 840, -8] },
  'samuel-crane': { evening: ['shelter', 700, -14] },
  'milo-hartigan': { noon: ['hall', 660, -8] }
});
export const portHasInteriorV188 = id => ['infirmary', 'hall', 'processor', 'warehouse', 'shelter'].includes(id);
const EXTRA_WALKS = Object.freeze([[11, 38.6, 43, 50.8], [80, 50.4, 58, 41], [36, 30, 82, 30], [24, 55.6, 57, 53], [48, 26, 48, 60], [90, 53, 66, 53.4], [6, 49.6, 30, 53]]);
const EXTRA_ART = ['asph-npc-docker', 'asph-npc-merchant', 'asph-npc-technician'];
/** The people outside at this hour: the named ones at their posts, then passers-by as the port fills up. */
export function createPortPlanCrowdV188(view, grid) {
  const phase = portPhaseV188(view?.hour), crowd = [];
  const add = (entry, id, art, h, lamp = false) => { const [x, y, x2, y2] = entry, path = x2 === undefined ? null : findPortPathV188(grid, { x, y }, { x: x2, y: y2 });
    crowd.push({ id, art, h, x: path ? path[0].x : x, y: path ? path[0].y : y, path, at: 0, way: 1, wait: 1 + crowd.length * .6, facing: crowd.length % 2 ? 1 : -1, moving: false, phase: 0, view: crowd.length % 3 === 1 ? 'front-3q' : 'front', lamp }); };
  for (const entry of PORT_RESIDENTS_V188) { const post = !PORT_INTERIOR_POSTS_V188[entry.id]?.[phase] && PORT_PLAN_POSTS_V188[entry.id]?.[phase]; if (post) add(post, entry.id, entry.art, entry.h, phase === 'night' && post.length === 4); }
  const passers = phase === 'night' ? 0 : Math.min(EXTRA_WALKS.length, Math.floor((Number(view?.population) || 0) / (phase === 'evening' ? 8 : 4)));
  for (let i = 0; i < passers; i++) add(EXTRA_WALKS[i], null, EXTRA_ART[i % 3], [89, 87, 90][i % 3]);
  return crowd;
}
// The way somebody looks, among eight directions (figure-turn-v188.js).
export function stepPortPlanCrowdV188(crowd, delta, marine = null) {
  const dt = Math.max(0, Math.min(.1, Number(delta) || 0));
  for (const actor of crowd) {
    actor.moving = false; if (marine && Math.hypot(marine.x - actor.x, marine.y - actor.y) < 1.7) { if (Math.abs(marine.x - actor.x) > .15) actor.facing = marine.x < actor.x ? -1 : 1; actor.view = figureViewV188(marine.x - actor.x, marine.y - actor.y, actor.view); continue; }
    if (!actor.path || actor.path.length < 2) continue; if (actor.wait > 0) { actor.wait -= dt; continue; }
    const next = actor.path[actor.at + actor.way]; if (!next) { actor.way *= -1; actor.wait = 5; continue; }
    const dx = next.x - actor.x, dy = next.y - actor.y, far = Math.hypot(dx, dy), step = PORT_PLAN_SPEED_V188.resident * dt; if (far > .05) actor.view = figureViewV188(dx, dy, actor.view);
    if (Math.abs(dx) > .1) actor.facing = Math.sign(dx); if (far <= step) { actor.x = next.x; actor.y = next.y; actor.at += actor.way; } else { actor.x += dx / far * step; actor.y += dy / far * step; } actor.moving = true; actor.phase += dt * 5.2;
  }
  return crowd;
}

// —— What the marine can do here ——
export const PORT_PLAN_TEXT_V188 = Object.freeze({
  title: t('PORT-MÉRIDIEN // LA COLONIE', 'PORT-MÉRIDIEN // THE COLONY'), room: t('La colonie', 'The colony'), enter: t('ENTRER DANS LA COLONIE', 'ENTER THE COLONY'), leave: t('REDESCENDRE AU QUAI', 'GO BACK DOWN TO THE QUAY'), look: t('REGARDER', 'LOOK AT'), inside: t('ENTRER', 'ENTER'),
  idle: t('A/D W/S marcher · MAJ courir · E parler, regarder', 'A/D W/S walk · SHIFT run · E talk, look'), works: t('Chantier en cours', 'Work in progress'), level: t('Chantier', 'Site'), damaged: t('à rétablir', 'to be restored')
});
export const portPlanTextV188 = (key, language = 'fr') => PORT_PLAN_TEXT_V188[key]?.[L(language)] || '';
export function portPlanContactV188(marine, crowd, view, language = 'fr') {
  if (!marine) return null; const lang = L(language), near = (point, reach) => Math.hypot(point.x - marine.x, point.y - marine.y) <= reach;
  const person = crowd.filter(actor => actor.id && near(actor, 1.8)).sort((a, b) => Math.hypot(a.x - marine.x, a.y - marine.y) - Math.hypot(b.x - marine.x, b.y - marine.y))[0];
  if (person) return { action: `port-visit:talk:${person.id}`, person: person.id };
  if (Math.abs(marine.x - PORT_PLAN_ENTRY_V188.x) < 3.6 && marine.y > PORT_PLAN_ENTRY_V188.y - .6) return { action: 'port-visit:quay', description: portPlanTextV188('leave', lang) };
  const door = PORT_BUILDINGS_V188.map(entry => ({ entry, at: portDoorV188(entry) })).filter(({ at }) => at && near(at, 1.5)).sort((a, b) => Math.hypot(a.at.x - marine.x, a.at.y - marine.y) - Math.hypot(b.at.x - marine.x, b.at.y - marine.y))[0];
  if (!door) return null;
  if (portHasInteriorV188(door.entry.id)) return { action: `port-visit:inside:${door.entry.id}`, description: `${portPlanTextV188('inside', lang)} · ${door.entry.name[lang]}` };
  return door.entry.id === 'board' ? { action: 'port-visit:board', description: lang === 'en' ? 'READ THE SITE BOARD' : 'LIRE LE PANNEAU DES CHANTIERS' } : { action: `port-visit:building:${door.entry.id}`, description: `${portPlanTextV188('look', lang)} · ${door.entry.name[lang]}` };
}
/** The card of a building: what is seen there, then the state of its site. */
export function portBuildingCardV188(save, id, language = 'fr') {
  const entry = buildingById.get(id), lang = L(language); if (!entry?.lines) return null;
  const site = colonySnapshotV188(save, lang).sites.find(row => row.id === entry.site), state = portBuildingStateV188(entry, portPlanViewV188(save));
  const progress = site ? ` ${portPlanTextV188('level', lang)} · ${site.criterion} ${site.validated}/3 · ${site.current || portPlanTextV188('damaged', lang)}${site.pendingLabel ? ` · ${portPlanTextV188('works', lang)} : ${site.pendingLabel}` : ''}.` : '';
  return Object.freeze({ id, title: entry.name[lang], text: `${entry.lines[state.look === 'plot' || state.level < Math.max(1, entry.from) ? 'low' : 'high'][lang]}${lang === 'en' ? progress.replace(' : ', ': ') : progress}` });
}
