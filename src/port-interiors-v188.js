// V188 spec 026 (T2606) — the five interiors of Port-Méridien, side-on (bible §40 V1, §43.2). Pure rules: size of each
// section, what is solid, who is inside at this hour, what can be looked at. Nothing is saved.
// Scale of the quay: 51 px = 1 m. A section is as long as its building's front plus its depth (the cut turns the corner)
// and as high as the building; the shelter is underground. Sizes, posts and lines are [PROPOSÉ].
import { PORT_RESIDENTS_V188, getPortResidentV188, portPhaseV188, portVisitTextV188 } from './port-life-v188.js';
import { PORT_INTERIOR_POSTS_V188, getPortBuildingV188, portBuildingStateV188, portPlanViewV188 } from './port-plan-v188.js';

const t = (fr, en) => Object.freeze({ fr, en }), L = language => language === 'en' ? 'en' : 'fr';
export const PORT_INTERIOR_FLOOR_V188 = 624, PORT_INTERIOR_DOOR_V188 = 112; // 2.2 m
const prop = (kind, x, w, h, z, z0, z1, extra = {}) => Object.freeze({ id: `${kind}-${x}`, kind, x, w, h, z, footprint: Object.freeze({ id: `${kind}-${x}`, x0: x, x1: x + w, z0, z1 }), ...extra });
// A line is a list of [level it starts at, text].
const spot = (id, x, name, lines, extra = {}) => Object.freeze({ id, x, z: 0, y: PORT_INTERIOR_FLOOR_V188, name, lines: Object.freeze(lines), ...extra });
const place = (id, width, x0, x1, ceil, exit, sheet, spots, extra = {}) => Object.freeze({ id, width, x0, x1, ceil, exit, sheet, spots: Object.freeze(spots), props: [], ladders: [], catwalks: [], ...extra });

export const PORT_INTERIORS_V188 = Object.freeze({
  infirmary: place('infirmary', 1280, 90, 1190, 400, 122, 206, [
    spot('stretcher', 326, t('LA CIVIÈRE', 'THE STRETCHER'), [
      [0, t('Un seul matelas, retourné deux fois par jour. Le blessé du quai nord y dort encore ; on marche plus doucement en passant.', 'One mattress, turned twice a day. The wounded resident from the north quay still sleeps there; people step more softly going past.')],
      [2, t('Elle est libre. Lucia Ferro la laisse dépliée : une civière pliée, c’est une minute perdue.', 'It is free. Lucia Ferro leaves it unfolded: a folded stretcher is a minute lost.')]]),
    spot('register', 446, t('LE REGISTRE', 'THE REGISTER'), [[0, t('Nom, température, gorge, heure. La colonne « malaise » a été barrée à la règle, sur toutes les pages.', 'Name, temperature, throat, time. The "dizzy spell" column has been ruled out, on every page.')]]),
    spot('theatre', 690, t('LE BLOC', 'THE THEATRE'), [
      [0, t('Derrière le rideau : une table, une lampe de mécano, des outils bouillis. C’est le bloc.', 'Behind the curtain: a table, a mechanic’s lamp, boiled tools. This is the theatre.')],
      [2, t('Une table, une vraie lampe, un portique de contrôle biologique. Chaque équipe y passe d’abord elle-même.', 'A table, a real lamp, a biological screening arch. Every shift goes through it first.')]]),
    spot('isolation', 1010, t('L’ISOLEMENT', 'ISOLATION'), [
      [0, t('Un carré de ruban adhésif au sol. Personne ne le franchit.', 'A square of tape on the floor. Nobody crosses it.')],
      [1, t('Du plastique sur deux épaisseurs, scellé au ruban. Une chaise de chaque côté.', 'Plastic sheeting, two layers, sealed with tape. A chair on each side.')],
      [3, t('Double vitre, pression négative, une chaise de chaque côté. Lucia Ferro a exigé les deux chaises.', 'Double glass, negative pressure, a chair on each side. Lucia Ferro insisted on both chairs.')]])
  ], { props: [prop('bench', 232, 84, 24, -56, -64, -48), prop('trolley', 836, 46, 46, -52, -62, -42)] }),

  hall: place('hall', 1280, 94, 1186, 379, 126, 212, [
    spot('ballot', 288, t('L’URNE', 'THE BALLOT BOX'), [[0, t('Une caisse de munitions, une fente découpée au chalumeau. Le dernier vote portait sur l’heure de la soupe. Il a fallu deux tours.', 'An ammunition crate with a slot cut by torch. The last vote was on what time to serve the soup. It took two rounds.')]]),
    spot('drawings', 600, t('LES DESSINS', 'THE DRAWINGS'), [[0, t('Le port, vu par les élèves de Maren Holt. Les vagues, c’est le bruit du processeur. La lumière à la porte y est toujours.', 'The port, as Maren Holt’s pupils see it. The waves are the sound of the processor. The light at the door is always there.')]]),
    spot('plates', 1096, t('LES ASSIETTES', 'THE PLATES'), [
      [0, t('Plus de cuillères que d’assiettes. On mange en deux services et on lave entre les deux.', 'More spoons than plates. People eat in two sittings and wash up in between.')],
      [2, t('Une assiette par personne, enfin. Dalia Moreau en garde une de plus, toujours propre, sans dire pour qui.', 'One plate each, at last. Dalia Moreau keeps one more, always clean, and doesn’t say who for.')]])
  ], { props: [prop('table', 330, 244, 38, -30, -54, -22), prop('table', 634, 244, 38, -30, -54, -22)] }),

  processor: place('processor', 1480, 77, 1403, -40, 110, 196, [
    spot('masks', 330, t('LES MASQUES', 'THE MASKS'), [
      [0, t('Un masque par personne présente, le nom au feutre. Piotr Hale recompte à chaque relève. Il en reste un sans nom.', 'One mask for each person present, named in marker. Piotr Hale counts them again every shift. One has no name.')],
      [2, t('Les masques n’ont pas servi depuis les travaux. Piotr Hale les dépoussière quand même, un par un.', 'The masks haven’t been used since the work. Piotr Hale still dusts them, one by one.')]]),
    spot('core', 690, t('LE HUBLOT', 'THE PORTHOLE'), [
      [0, t('L’air de Cocyte entre brun et ressort gris. Entre les deux, il tousse.', 'The air of Cocyte goes in brown and comes out grey. In between, it coughs.')],
      [1, t('L’air entre brun et ressort clair. La vitre est trop chaude pour y laisser la main.', 'The air goes in brown and comes out clear. The glass is too hot to keep a hand on.')],
      [3, t('Il respire pour le port et pour les hameaux. La lueur ne tremble plus.', 'It breathes for the port and for the hamlets. The glow no longer flickers.')]]),
    spot('console', 1150, t('LE PUPITRE', 'THE CONSOLE'), [
      [0, t('Six voyants, quatre rouges. Quelqu’un a collé un ruban sur l’alarme, puis l’a retiré.', 'Six lights, four red. Somebody stuck tape over the alarm, then took it off.')],
      [1, t('Six voyants, un rouge. On sait lequel, on sait pourquoi, on sait quand.', 'Six lights, one red. They know which, they know why, they know when.')],
      [2, t('Six voyants verts. Le ruban de l’alarme est resté collé au bord du pupitre, en souvenir.', 'Six green lights. The tape from the alarm is still stuck to the edge of the console, as a keepsake.')]]),
    spot('failures', 1270, t('LA LISTE DE JUN PARK', 'JUN PARK’S LIST'), [[0, t('Quatre pages de pannes possibles, attachées à la rambarde. En face de la dernière, un seul mot : « Courez. »', 'Four pages of possible failures, tied to the railing. Beside the last one, a single word: "Run."')]], { y: 432 })
  ], { catwalks: [Object.freeze({ x: 930, y: 432, w: 440, h: 24 })], ladders: [Object.freeze({ x: 960, w: 44, y: 432, top: 432, bottom: 624, h: 192, rungSpacing: 24, firstRung: 8 })],
    props: [prop('filters', 470, 84, 46, -50, -60, -40), prop('drums', 1210, 96, 52, -50, -60, -40)] }),

  warehouse: place('warehouse', 1280, 53, 1227, 328, 86, 170, [
    spot('ledger', 292, t('LE LIVRE DES ENTRÉES', 'THE ENTRY BOOK'), [
      [0, t('Trois colonnes : ce qui est déclaré, ce qui est trouvé, qui a ouvert. La deuxième est la plus longue.', 'Three columns: what was declared, what was found, who opened it. The second is the longest.')],
      [2, t('Trois colonnes : déclaré, trouvé, ouvert par. Depuis que le dépôt tourne, les deux premières disent la même chose.', 'Three columns: declared, found, opened by. Since the depot has been running, the first two say the same thing.')]]),
    spot('crate', 545, t('LA CAISSE OUVERTE', 'THE OPEN CRATE'), [[0, t('Le fond a été sondé à la barre, planche par planche. Rien. Tomas Wren a signé quand même : « Vue vide. »', 'The bottom was sounded with a bar, plank by plank. Nothing. Tomas Wren signed anyway: "Seen empty."')]], { z: -22 }),
    spot('aisles', 760, t('LES ALLÉES', 'THE AISLES'), [
      [0, t('Des numéros à la craie, à moitié effacés. On retrouve les choses quand celui qui les a rangées est là.', 'Chalk numbers, half rubbed out. Things are found when whoever put them away is around.')],
      [1, t('Allée Moreau, allée Santini, allée Holt. Un nom s’oublie moins vite qu’un numéro.', 'Moreau aisle, Santini aisle, Holt aisle. A name is harder to forget than a number.')]]),
    spot('mark', 1085, t('LE RECTANGLE JAUNE', 'THE YELLOW RECTANGLE'), [[0, t('Un emplacement peint au sol, vide. Personne n’y pose rien. Tomas Wren n’a pas eu à le demander.', 'A bay painted on the floor, empty. Nobody puts anything there. Tomas Wren never had to ask.')]], { z: -10 })
  ], { props: [prop('opencrate', 514, 62, 50, -36, -46, -28), prop('jack', 850, 84, 40, -58, -66, -50)] }),

  shelter: place('shelter', 1280, 130, 1150, 484, 206, 330, [
    spot('roll', 452, t('LA LISTE D’APPEL', 'THE ROLL'), [[0, t('Clouée à hauteur d’enfant. Le premier nom est celui de Milo Hartigan ; il a demandé à commencer.', 'Nailed at a child’s height. The first name is Milo Hartigan’s; he asked to go first.')]]),
    spot('crank', 610, t('LA MANIVELLE', 'THE CRANK'), [[0, t('Un ventilateur à bras. Dix minutes chacun, du plus petit au plus grand, pour que personne ne se sente inutile.', 'A hand-driven fan. Ten minutes each, smallest to tallest, so that nobody feels useless.')]]),
    spot('stores', 830, t('LES VIVRES', 'THE STORES'), [
      [0, t('De l’eau, peu de rations. Le compte est écrit à la craie, pour pouvoir le corriger vite.', 'Water, not many rations. The count is in chalk, so it can be corrected quickly.')],
      [1, t('Neuf jours, comptés pour tout le monde. Quelqu’un a ajouté une boîte de craies à l’inventaire.', 'Nine days, counted for everyone. Somebody has added a box of chalk to the inventory.')]]),
    spot('tunnel', 1060, t('LA SECONDE SORTIE', 'THE SECOND WAY OUT'), [
      [0, t('Le tunnel s’arrête au bout de trois mètres. Les pelles sont restées en place.', 'The tunnel stops after three metres. The shovels have been left where they were.')],
      [1, t('Un tunnel étayé, une trappe côté dortoirs. Elle s’ouvre de l’intérieur, et seulement de l’intérieur.', 'A shored tunnel, a hatch on the dormitory side. It opens from the inside, and only from the inside.')]])
  ], { ground: 420, props: [prop('bench', 500, 100, 24, -56, -64, -48), prop('bench', 700, 100, 24, -56, -64, -48)] })
});
export const PORT_INTERIOR_IDS_V188 = Object.freeze(Object.keys(PORT_INTERIORS_V188));

/** State of the works seen inside. The common hall has no site of its own: it follows the seven together. */
export function portInteriorStateV188(id, view) {
  const entry = getPortBuildingV188(id), levels = Object.values(view?.levels || {});
  if (entry.site) { const { level, works } = portBuildingStateV188(entry, view); return Object.freeze({ level, works }); }
  return Object.freeze({ level: levels.length ? Math.min(3, Math.floor(levels.reduce((sum, value) => sum + (Number(value) || 0), 0) / levels.length)) : 0, works: false });
}
/** Section handed to the hub's own locomotion: floor, two walls, ceiling, catwalk and ladder. */
export function portInteriorGeometryV188(id) {
  const { width, x0, x1, ceil, catwalks, ladders } = PORT_INTERIORS_V188[id];
  return { id: `port-interior-${id}`, name: getPortBuildingV188(id).name.fr, parentRoomId: 'briefing', entranceLocalX: PORT_INTERIORS_V188[id].exit, entranceSide: 'west', entrance: { w: 90 },
    world: { width, height: 720, floorY: PORT_INTERIOR_FLOOR_V188 }, platforms: [{ x: 0, y: PORT_INTERIOR_FLOOR_V188, w: width, h: 96 }, ...catwalks.map(entry => ({ ...entry }))], ladders: ladders.map(entry => ({ ...entry })),
    colliders: [{ x: x0 - 40, y: -400, w: 40, h: 1024 }, { x: x1, y: -400, w: 40, h: 1024 }, { x: x0, y: ceil - 40, w: x1 - x0, h: 40 }] };
}
const depthRooms = new Map(PORT_INTERIOR_IDS_V188.map(id => { const { x0, x1, props } = PORT_INTERIORS_V188[id];
  return [id, Object.freeze({ roomId: `port-interior-${id}`, deck: null, x0, x1, zMin: -76, zMax: 0, doorBand: 80, interactBand: 24, speed: 150, dropship: null, props, npcLane: Object.freeze({ x0: 0, x1: 0, z: 0 }), npcDepths: Object.freeze({}) })]; }));
export const portInteriorDepthRoomV188 = id => depthRooms.get(id);

// Nameless inhabitants: [phases, x, z, x2, art, height, population needed, seated].
const EXTRAS = Object.freeze({
  infirmary: [[['morning', 'afternoon'], 252, -14, null, 'asph-npc-docker', 89, 12]],
  hall: [[['evening'], 660, -8, null, 'asph-npc-docker', 89, 10, true], [['evening'], 840, -8, null, 'asph-npc-technician', 90, 14, true], [['afternoon'], 540, -8, null, 'asph-npc-docker', 89, 18, true]],
  processor: [[['night'], 1130, -12, 1190, 'asph-npc-technician', 90, 10]],
  warehouse: [[['morning', 'afternoon'], 640, -14, 930, 'asph-npc-docker', 89, 12], [['evening'], 930, -14, null, 'asph-npc-merchant', 87, 12]],
  shelter: [[['morning', 'afternoon'], 800, -12, 890, 'asph-npc-technician', 90, 12]]
});
/** Who is inside at this hour: the named ones by their post, then a few hands as the port fills up. */
export function createPortInteriorCrowdV188(id, view) {
  const phase = portPhaseV188(view?.hour), crowd = [];
  const add = (who, art, h, x, z, x2, seated) => crowd.push({ id: who, art, h, x, z, from: x, to: x2 ?? null, seated: Boolean(seated), facing: x2 != null ? 1 : seated ? (Math.round((x - 330) / 60) % 2 ? -1 : 1) : crowd.length % 2 ? 1 : -1, moving: false, phase: 0, wait: 1.5 + crowd.length * .7, lamp: false });
  for (const entry of PORT_RESIDENTS_V188) { const post = PORT_INTERIOR_POSTS_V188[entry.id]?.[phase]; if (post?.[0] === id) add(entry.id, entry.art, entry.h, post[1], post[2], post[3], id === 'hall' && entry.id !== 'dalia-moreau'); }
  for (const [phases, x, z, x2, art, h, need, seated] of EXTRAS[id]) if (phases.includes(phase) && (Number(view?.population) || 0) >= need) add(null, art, h, x, z, x2, seated);
  return crowd;
}
export const PORT_INTERIOR_TEXT_V188 = Object.freeze({
  leave: t('SORTIR', 'GO OUT'), climb: t('REMONTER À LA SURFACE', 'GO BACK UP'), look: t('REGARDER', 'LOOK AT'), sheet: t('LIRE LA FICHE DU BÂTIMENT', 'READ THE BUILDING SHEET')
});
/** The nearest thing within reach: an inhabitant, something to look at, the sheet by the door, the way out. */
export function portInteriorContactV188(id, marine, crowd, language = 'fr') {
  const here = PORT_INTERIORS_V188[id], lang = L(language), found = []; if (!here || !marine) return null; const feet = marine.y ?? PORT_INTERIOR_FLOOR_V188;
  const add = (contact, x, z, y, reach, depth, handicap = 0) => { const dx = Math.abs(marine.x - x), dz = Math.abs(marine.z - z); if (dx <= reach && dz <= depth && Math.abs(feet - y) < 6) found.push([dx + dz * .4 + handicap, contact]); };
  for (const actor of crowd) if (actor.id) add({ action: `port-visit:talk:${actor.id}`, description: `${portVisitTextV188('talk', lang)} ${getPortResidentV188(actor.id).name.toUpperCase()}` }, actor.x, actor.z, PORT_INTERIOR_FLOOR_V188, 46, actor.seated ? 60 : 30);
  for (const entry of here.spots) add({ action: `port-visit:look:${id}/${entry.id}`, description: `${PORT_INTERIOR_TEXT_V188.look[lang]} · ${entry.name[lang]}` }, entry.x, entry.z, entry.y, 44, 30, 6);
  add({ action: `port-visit:building:${id}`, description: PORT_INTERIOR_TEXT_V188.sheet[lang] }, here.sheet, 0, PORT_INTERIOR_FLOOR_V188, 36, 30, 4);
  add({ action: 'port-visit:outside', description: PORT_INTERIOR_TEXT_V188[here.ground ? 'climb' : 'leave'][lang] }, here.exit, marine.z, PORT_INTERIOR_FLOOR_V188, 46, 1);
  return found.sort((a, b) => a[0] - b[0])[0]?.[1] || null;
}
/** What is seen there, from `place/thing` and the state of the works. */
export function portInteriorLookCardV188(save, key, language = 'fr') {
  const [id, thing] = String(key).split('/'), entry = PORT_INTERIORS_V188[id]?.spots.find(item => item.id === thing), lang = L(language); if (!entry) return null;
  const { level } = portInteriorStateV188(id, portPlanViewV188(save));
  return Object.freeze({ id: key, title: entry.name[lang], text: entry.lines.filter(([from]) => level >= from).at(-1)[1][lang] });
}
