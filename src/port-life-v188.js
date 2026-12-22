// V188 spec 020 — Port-Méridien lives by the clock (bible §43.3): day and night on the quay, twelve named
// inhabitants and their routines, and the visit by dropship once the arrival of Echo-9 is over.
// The hour is the ship's clock (save.clock.hour); a visit saves nothing and costs nothing.
// Names beyond Adèle Sarrazin, Tomas Wren and Lucia Ferro, hours, posts and lines are [PROPOSÉ].
import { colonySnapshotV188, colonyReconstructionOpenV188, normalizeColonyV188, COLONY_TIERS_V188, COLONY_WORLD_ID_V188 } from './colony-reconstruction-v188.js';
import { addedClassroomOpenV188 } from './added-mission-outcomes-v188.js';

const t = (fr, en) => Object.freeze({ fr, en });
const L = language => language === 'en' ? 'en' : 'fr';

// —— The day of the port ——
export const PORT_PHASES_V188 = Object.freeze({
  morning: Object.freeze({ from: 6, light: 'day', label: t('MATIN', 'MORNING') }),
  noon: Object.freeze({ from: 12, light: 'day', label: t('REPAS DE MIDI', 'MIDDAY MEAL') }),
  afternoon: Object.freeze({ from: 14, light: 'day', label: t('APRÈS-MIDI', 'AFTERNOON') }),
  evening: Object.freeze({ from: 19, light: 'dusk', label: t('SOIR', 'EVENING') }),
  night: Object.freeze({ from: 22, light: 'night', label: t('NUIT · RONDES', 'NIGHT · ROUNDS') })
});
export function portPhaseV188(hour) {
  const value = Number.isFinite(Number(hour)) ? ((Number(hour) % 24) + 24) % 24 : 12;
  return value < 6 || value >= 22 ? 'night' : value < 12 ? 'morning' : value < 14 ? 'noon' : value < 19 ? 'afternoon' : 'evening';
}
export const portNightV188 = hour => portPhaseV188(hour) === 'night';
export function portClockTextV188(hour) {
  const minutes = Math.floor((((Number(hour) || 0) % 24) + 24) % 24 * 60 + 1e-6);
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

// —— The twelve inhabitants ——
// art: a project sheet already shipped (three walking workers of Asphodèle, standing figures of the prologue).
// posts: [x, z] for each phase of the day, or [x, z, x2] for a beat walked back and forth; no entry = indoors.
const resident = (id, name, art, h, role, posts, lines) => Object.freeze({ id, name, art, h, role, posts: Object.freeze(posts), lines: Object.freeze(lines) });
export const PORT_RESIDENTS_V188 = Object.freeze([
  resident('adele-sarrazin', 'Adèle Sarrazin', 'adele-sarrazin-standing', 84, t('Doyenne élue', 'Elected elder'),
    { morning: [2160, -30], noon: [1306, -30], afternoon: [2160, -30], evening: [1306, -30] },
    { day: t('« Chaque chantier a une ligne. Chaque ligne a un nom en face. Je relis les noms avant les chiffres. »', '"Every site has a line. Every line has a name beside it. I read the names before the figures."'),
      meal: t('« Je mange ici, avec eux. Un bureau, ça finit par faire croire qu’on décide seul. »', '"I eat here, with them. An office ends up making you think you decide alone."') }),
  resident('tomas-wren', 'Tomas Wren', 'tomas-wren-standing', 91, t('Chef de quai', 'Quay master'),
    { morning: [330, -4], noon: [1262, -46], afternoon: [330, -4], evening: [640, -30] },
    { day: t('« Je fais ouvrir tout ce qui descend. Tout. Même vos rations. Ne le prenez pas mal. »', '"I have everything that comes down opened. Everything. Even your rations. Don’t take it badly."'),
      meal: t('« Avant, je mangeais sur le quai, dos aux conteneurs. Maintenant je m’assieds en face. »', '"I used to eat on the quay, my back to the containers. Now I sit facing them."') }),
  resident('lucia-ferro', 'Lucia Ferro', 'lucia-ferro-standing', 86, t('Médecin de la colonie', 'Colony doctor'),
    { morning: [690, -2], noon: [690, -2], afternoon: [690, -2], evening: [1352, -34], night: [690, -2] },
    { day: t('« Mal de gorge, toux, fatigue : je contrôle. Plus personne ne rentre chez soi avec un simple “malaise”. »', '"Sore throat, cough, tiredness: I check. Nobody goes home with just a \'dizzy spell\' any more."'),
      meal: t('« Vingt minutes assise. C’est ma meilleure ordonnance de la journée. »', '"Twenty minutes sitting down. It’s my best prescription of the day."'),
      night: t('« La nuit, je laisse la lampe allumée. Les gens viennent plus facilement quand ils voient de la lumière. »', '"At night I leave the lamp on. People come more easily when they see a light."') }),
  resident('radek-novotny', 'Radek Novotny', 'asph-npc-docker', 89, t('Docker, cariste', 'Docker, loader driver'),
    { morning: [540, -52, 960], noon: [1398, -32], afternoon: [540, -52, 960], evening: [1398, -32] },
    { day: t('« Une caisse, ça se porte à deux ou ça se laisse par terre. Le reste, c’est de l’orgueil et un dos cassé. »', '"A crate is carried by two or left on the ground. The rest is pride and a broken back."'),
      meal: t('« Dalia compte les louches. Moi je compte les caisses. On s’entend bien. »', '"Dalia counts ladles. I count crates. We get along."') }),
  resident('ivo-santini', 'Ivo Santini', 'asph-npc-docker', 89, t('Soudeur du mur nord', 'North wall welder'),
    { morning: [1752, -8], noon: [1484, -36], afternoon: [1752, -8], evening: [1484, -36] },
    { day: t('« Je repasse chaque soudure du sas. Une soudure, ça ne ment pas : si elle chante quand on tape, elle est creuse. »', '"I go over every weld on the airlock. A weld doesn’t lie: if it sings when you tap it, it’s hollow."'),
      meal: t('« Le mur tient. La soupe aussi. »', '"The wall holds. So does the soup."') }),
  resident('maren-holt', 'Maren Holt', 'asph-npc-merchant', 87, t('Institutrice', 'Schoolteacher'),
    { morning: [1664, -34], noon: [1440, -44], afternoon: [1980, -56, 2140], evening: [1440, -44] },
    { day: t('« Il me faut une salle sans conduit ouvert. En attendant, les élèves apprennent à compter sur les caisses du quai. »', '"I need a room with no open duct. Until then, the pupils learn to count on the crates of the quay."'),
      classroom: t('« La salle a une porte qui ferme et un tableau. La première leçon, ce matin : comment dire qu’on a peur. »', '"The room has a door that shuts and a blackboard. This morning’s first lesson: how to say you’re afraid."'),
      meal: t('« Ils ont dessiné le port. Sur tous les dessins, il y a une lumière à la porte. »', '"They drew the port. In every drawing there’s a light at the door."') }),
  resident('dalia-moreau', 'Dalia Moreau', 'asph-npc-merchant', 87, t('Cantinière', 'Canteen cook'),
    { morning: [1330, -10], noon: [1370, -8], afternoon: [1330, -10], evening: [1370, -8] },
    { day: t('« Protéines, riz, et une épice qui n’a pas de nom. Ne me demandez pas laquelle, je n’en ai plus qu’un pot. »', '"Protein, rice, and a spice with no name. Don’t ask which, I’m down to one jar."'),
      meal: t('« Asseyez-vous. Ici on ne sert pas les uniformes, on sert les gens assis. »', '"Sit down. We don’t serve uniforms here, we serve people who sit."') }),
  resident('piotr-hale', 'Piotr Hale', 'asph-npc-technician', 90, t('Technicien du processeur', 'Processor technician'),
    { morning: [1090, -20, 1180], noon: [1530, -24], afternoon: [2030, -34, 2120], evening: [1530, -24] },
    { day: t('« Le processeur a un bruit normal. Le jour où vous ne l’entendez plus, courez vers les masques, pas vers la sortie. »', '"The processor has a normal sound. The day you stop hearing it, run for the masks, not for the exit."'),
      processor: t('« Il tourne rond depuis les travaux. Je dors même quand il pleut. »', '"It’s been running smoothly since the work. I even sleep when it rains."'),
      meal: t('« Jun Park m’a laissé une liste de pannes possibles. Quatre pages. Je la lis comme un roman. »', '"Jun Park left me a list of possible failures. Four pages. I read it like a novel."') }),
  resident('elias-brandt', 'Elias Brandt', 'asph-npc-technician', 90, t('Mécanicien des générateurs', 'Generator mechanic'),
    { morning: [2360, -56], noon: [1564, -34], afternoon: [1400, -58, 1490], evening: [2360, -56] },
    { day: t('« Si les lampes baissent deux fois, c’est moi. Si elles baissent trois fois, ce n’est pas moi. »', '"If the lamps dip twice, it’s me. If they dip three times, it isn’t."'),
      meal: t('« Je garde une main sur la radio. L’autre suffit pour la cuillère. »', '"I keep one hand on the radio. The other is enough for the spoon."') }),
  resident('samuel-crane', 'Samuel Crane', 'asph-npc-technician', 90, t('Garde de nuit', 'Night watch'),
    { evening: [1950, -30], night: [240, -44, 960] },
    { meal: t('« Je dors le jour. Le soir, je prends mon café debout et je compte les portes. »', '"I sleep by day. In the evening I drink my coffee standing and count the doors."'),
      night: t('« Je marche côté rampe. Si ma lampe s’arrête plus d’une minute, vous sonnez. Vous ne venez pas voir : vous sonnez. »', '"I walk the ramp side. If my lamp stops for more than a minute, you ring. You don’t come and look: you ring."') }),
  resident('nell-hartigan', 'Nell Hartigan', 'asph-npc-merchant', 87, t('Garde de nuit, mère de Milo', 'Night watch, Milo’s mother'),
    { evening: [2230, -46], night: [1960, -44, 2360] },
    { meal: t('« Je couche Milo, puis je prends la lampe. Il croit que je travaille à la cantine. »', '"I put Milo to bed, then I take the lamp. He thinks I work at the canteen."'),
      night: t('« Côté habitat, rien. Les gens dorment mieux quand ils entendent des pas réguliers. Alors je marche régulier. »', '"Nothing on the housing side. People sleep better when they hear steady steps. So I walk steady."') }),
  resident('milo-hartigan', 'Milo Hartigan', 'resident-child-standing', 66, t('Dix ans', 'Ten years old'),
    { morning: [1698, -44], noon: [1464, -14], afternoon: [860, -20], evening: [2196, -54] },
    { day: t('« Vous avez vu l’espace ? Le vrai ? Maren dit que c’est surtout du vide. Moi je dis qu’elle n’a pas regardé longtemps. »', '"Have you seen space? The real one? Maren says it’s mostly empty. I say she didn’t look for long."'),
      meal: t('« Ma mère travaille à la cantine la nuit. Elle rentre avec une lampe. Je fais semblant de ne pas savoir. »', '"My mother works at the canteen at night. She comes home with a lamp. I pretend not to know."') })
]);
const byId = new Map(PORT_RESIDENTS_V188.map(entry => [entry.id, entry]));
export const getPortResidentV188 = id => byId.get(id) || null;

const siteLevel = (save, id) => Number(normalizeColonyV188(save?.colonyV188).sites[id]?.validated) || 0;
// After the night of the walls, five of them say something else first (§5.9).
const AFTER = Object.freeze({
  'adele-sarrazin': Object.freeze({
    'relay-speaks': t('« Ils ont lu nos noms à voix haute, sur une fréquence qui n’appartient à personne. On continue. »', '"They read our names aloud, on a frequency that belongs to nobody. We carry on."'),
    'freight-first': t('« Un administrateur signe à ma place. Les gens viennent quand même me voir. Il ne comprend pas pourquoi. »', '"An administrator signs in my place. People still come to see me. He doesn’t understand why."'),
    'living-without-proof': t('« Personne ne croira cette nuit. Nous, on y était. Ça fait un port entier de témoins. »', '"Nobody will believe that night. We were there. That makes a whole port of witnesses."') }),
  'tomas-wren': t('« Mes carnets sont en trois exemplaires, chez trois personnes. J’ai fini de me taire. »', '"My notebooks exist in three copies, with three people. I’m done keeping quiet."'),
  'ivo-santini': t('« Le mur nord a gardé les marques. J’ai soudé autour. Pas dessus. »', '"The north wall kept the marks. I welded around them. Not over them."'),
  'nell-hartigan': t('« Milo sait, pour la lampe. Il m’a demandé si je pouvais marcher un peu plus près de la fenêtre. »', '"Milo knows about the lamp. He asked if I could walk a little closer to the window."'),
  'lucia-ferro': t('« Tous contrôlés. Tous négatifs. Je recommence quand même chaque semaine. »', '"All checked. All negative. I start again every week anyway."')
});
/** What an inhabitant says, from the hour and from what the save records. Null when they are indoors. */
export function portResidentLineV188(save, id, hour = save?.clock?.hour, language = 'fr') {
  const entry = byId.get(id), phase = portPhaseV188(hour), lang = L(language);
  if (!entry || !entry.posts[phase]) return null;
  const act5 = save?.storyCampaignV188?.act5, after = act5?.phase === 'complete' && AFTER[id];
  const later = after ? after[act5.decision?.ending] || (after.fr ? after : null) : null;
  const lines = entry.lines;
  const now = phase === 'night' ? lines.night : ['noon', 'evening'].includes(phase) ? lines.meal || lines.day
    : (lines.classroom && addedClassroomOpenV188(save) && lines.classroom) || (lines.processor && siteLevel(save, 'atmosphere') >= 2 && lines.processor) || lines.day;
  return [later, now].filter(Boolean).map(line => line[lang]).join(' ');
}
export function portResidentCardV188(save, id, hour, language = 'fr') {
  const entry = byId.get(id), text = portResidentLineV188(save, id, hour, language);
  return text ? Object.freeze({ id, title: `${entry.name.toUpperCase()} · ${entry.role[L(language)]}`, text }) : null;
}

// —— Routine on the quay (runtime only) ——
export const PORT_RESIDENT_REACH_V188 = 58, PORT_RESIDENT_SPEED_V188 = 46;
export function createPortCrowdV188(hour) {
  const phase = portPhaseV188(hour), meal = phase === 'noon' || phase === 'evening'; // at the table, people face each other
  return PORT_RESIDENTS_V188.filter(entry => entry.posts[phase]).map((entry, index) => {
    const [x, z, x2 = null] = entry.posts[phase];
    return { id: entry.id, art: entry.art, h: entry.h, x, z, from: x, to: x2, facing: x2 !== null ? 1 : meal ? (x < 1400 ? 1 : -1) : index % 2 ? 1 : -1, moving: false, phase: 0, wait: 1.5 + index * .7,
      lamp: phase === 'night' && x2 !== null };
  });
}
/** One step: a beat is walked back and forth with a halt at each end; whoever the marine speaks to stops and turns. */
export function stepPortCrowdV188(crowd, delta, marine = null) {
  const dt = Math.max(0, Math.min(.1, Number(delta) || 0));
  for (const actor of crowd) {
    const near = marine && Math.abs(marine.x - actor.x) <= PORT_RESIDENT_REACH_V188 && Math.abs(marine.z - actor.z) <= 26;
    actor.moving = false;
    if (near) { actor.facing = marine.x < actor.x ? -1 : 1; continue; }
    if (actor.to === null) continue;
    if (actor.wait > 0) { actor.wait -= dt; continue; }
    const target = actor.facing > 0 ? Math.max(actor.from, actor.to) : Math.min(actor.from, actor.to), step = PORT_RESIDENT_SPEED_V188 * dt;
    if (Math.abs(target - actor.x) <= step) { actor.x = target; actor.facing *= -1; actor.wait = 3.5; continue; }
    const way = Math.sign(target - actor.x); actor.facing = way; actor.x += way * step; actor.moving = true; actor.phase += dt * 5.2;
  }
  return crowd;
}
export function nearestPortResidentV188(crowd, marine) {
  return (crowd || []).filter(actor => Math.abs(actor.x - marine.x) <= PORT_RESIDENT_REACH_V188 && Math.abs(actor.z - marine.z) <= 26)
    .sort((a, b) => Math.hypot(a.x - marine.x, a.z - marine.z) - Math.hypot(b.x - marine.x, b.z - marine.z))[0] || null;
}

// —— The visit ——
/** 'hub-closed' while the arrival has not been played; else why the dropship cannot leave, or 'ready'. */
export function portVisitStatusV188(save) {
  const quay = save?.portMeridienV90;
  // Older profiles never had the quay: the port opens to them with its rebuilding.
  if (quay ? quay.phase !== 'complete' || save.openingV88?.phase === 'ready' : !save || !colonyReconstructionOpenV188(save)) return 'hub-closed';
  if (save.galaxy?.jumpV116?.phase === 'charging') return 'jumping';
  if ((save.galaxy?.shipWorldIdV116 ?? save.worldId) !== COLONY_WORLD_ID_V188) return 'away';
  if (save.strategy?.currentOperation) return 'operation';
  // From the war council to the epilogue the port is under siege: no walk on the quay.
  const act5 = save.storyCampaignV188?.act5?.phase;
  if (act5 && act5 !== 'complete') return 'siege';
  return 'ready';
}
export const PORT_VISIT_TEXT_V188 = Object.freeze({
  shuttle: t('DESCENDRE À PORT-MÉRIDIEN', 'GO DOWN TO PORT-MÉRIDIEN'),
  away: t('Le Tantalus n’est pas au-dessus de Port-Méridien.', 'The Tantalus is not above Port-Méridien.'),
  jumping: t('Saut en préparation.', 'Jump in preparation.'),
  operation: t('Une opération est en cours.', 'An operation is under way.'),
  siege: t('Le port est en alerte : aucune visite avant la fin de la nuit des murs.', 'The port is on alert: no visit until the night of the walls is over.'),
  arrived: t('Port-Méridien. Aucune opération : vous êtes en visite.', 'Port-Méridien. No operation: you are visiting.'),
  returned: t('Retour à bord du Tantalus.', 'Back aboard the Tantalus.'),
  back: t('REMONTER À BORD DU TANTALUS', 'GO BACK ABOARD THE TANTALUS'), talk: t('PARLER À', 'TALK TO'),
  board: t('LIRE LE PANNEAU DES CHANTIERS', 'READ THE SITE BOARD'), boardTitle: t('PANNEAU DES CHANTIERS', 'SITE BOARD'),
  idle: t('A/D marcher · W/S avancer / reculer · E parler, utiliser', 'A/D walk · W/S step forward/back · E talk, use'),
  title: t('PORT-MÉRIDIEN // LE QUAI', 'PORT-MÉRIDIEN // THE QUAY'), close: t('FERMER', 'CLOSE'), room: t('Le quai', 'The quay'), ground: t('PORT-MÉRIDIEN · SOL', 'PORT-MÉRIDIEN · GROUND')
});
export const portVisitTextV188 = (key, language = 'fr') => PORT_VISIT_TEXT_V188[key]?.[L(language)] || '';
/** The notice board by the airlock: tier, inhabitants and the level of each site. */
export function portBoardV188(save, language = 'fr') {
  const lang = L(language), colony = colonySnapshotV188(save, lang);
  const sites = colony.sites.map(site => `${site.criterion} ${site.validated}/3${site.current ? ` (${site.current})` : ''}`).join(' · ');
  return Object.freeze({ title: portVisitTextV188('boardTitle', lang),
    text: `${COLONY_TIERS_V188.find(tier => tier.id === colony.tier)?.label?.[lang] || colony.tier} · ${colony.population} ${lang === 'en' ? 'inhabitants counted by Echo-9' : 'habitants comptés par Echo-9'}. ${sites}` });
}
