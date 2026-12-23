// Developer tools (spec 012; shipped hidden, see scripts/build-dev-tools-v188.mjs): every entry of the hidden scene launcher.
// Entries are generated from the game's own registries (content.js campaigns, the hub
// decks, the Asphodèle rooms, the story cinematics, the dedicated levels' phases).
// An entry describes WHAT to open (`launch`) and the scene it must land on (`sceneId`);
// dev-fixtures-v188.js builds the save. An entry whose prerequisites cannot be produced
// without forging a runtime receipt is listed disabled with its reason (`blocked`).
import { CAMPAIGNS, WORLDS } from '../src/content.js';
import { HUB_DECKS } from '../src/hub-opening-v88.js';
import { ASPHODELE_ROOMS_V188 } from '../src/asphodele-hub-v188.js';
import { CINEMATICS_V188, CINEMATIC_IDS_V188 } from '../src/story-cinematics-v188.js';
import { ADDED_ANNEX_INTRO_CINEMATICS_V188 } from '../src/added-cinematics-v188.js';
import { COLONY_LEVEL_PHASES_V188 } from '../src/colony-mission-levels-v188.js';
import { STATION_LEVEL_PHASES_V188 } from '../src/station-mission-levels-v188.js';
import { ANNEX_CAMPAIGNS_V188, annexMissionSpecV188 } from '../src/annex-missions-v188.js';
import { MIRE_PROTOCOLS_V188 } from '../src/mire-protocols-v188.js';
import { WORLD_MISSIONS_V188, worldMissionSpecV188 } from '../src/world-missions-v188.js';
import { QUEENS_LEVEL_PHASES_V188 } from '../src/queens-mission-levels-v188.js';
import { ACT5_NAMES_EN_V188 } from '../src/story-act5-v188.js';
import { colonyCampaignNameV188 } from '../src/colony-missions-v188.js';
import { queensCampaignNameV188, QUEENS_ARC1_ORDER_V188, QUEENS_ARC2_ORDER_V188, QUEENS_ARC3_ORDER_V188, QUEENS_ARCS_V188, QUEENS_CHAPTER_IDS_V188,
  QUEENS_NAMES_EN_V188 } from '../src/side-campaign-queens-v188.js';
import { ASPHODELE_SIDE_NAMES_EN_V188, ASPHODELE_CONTRACT_NAMES_EN_V188 } from '../src/asphodele-missions-v188.js';
import { getArbiterMissionV190 } from '../src/xeno-arbiter-campaign-v190.js';
import { DEV_PROLOGUE_STEPS_V188 } from './dev-fixtures-v188.js';

export const DEV_CATEGORIES_V188 = Object.freeze([
  { id: 'start', fr: 'Démarrage', en: 'Start' },
  { id: 'prologue', fr: 'Prologue', en: 'Prologue' },
  { id: 'hub-tantalus', fr: 'Hub · Tantalus', en: 'Hub · Tantalus' },
  { id: 'hub-asphodele', fr: 'Hub · Asphodèle', en: 'Hub · Asphodèle' },
  { id: 'main', fr: 'Campagne principale', en: 'Main campaign' },
  { id: 'endings', fr: 'Fins et épilogue', en: 'Endings and epilogue' },
  { id: 'colony', fr: 'Colonie · Port-Méridien', en: 'Colony · Port-Méridien' },
  { id: 'station', fr: 'Station · Asphodèle', en: 'Station · Asphodèle' },
  { id: 'queens', fr: 'Saison des Reines', en: 'Season of Queens' },
  { id: 'annex', fr: 'Campagnes annexes 2 à 5', en: 'Side campaigns 2 to 5' },
  { id: 'world', fr: 'Missions hors campagne', en: 'Missions outside the campaigns' },
  { id: 'voyage', fr: 'Voyage interstellaire', en: 'Interstellar voyage' },
  { id: 'checkpoints', fr: 'Checkpoints de phase', en: 'Phase checkpoints' },
  { id: 'cinematics', fr: 'Cinématiques', en: 'Cinematics' },
  { id: 'special', fr: 'Opérations spéciales', en: 'Special operations' },
  { id: 'trials', fr: 'Xeno Trials et Bioforge', en: 'Xeno Trials and Bioforge' },
  { id: 'campaigns', fr: 'Toutes les campagnes', en: 'All campaigns' },
  { id: 'range', fr: 'Stand de tir', en: 'Shooting range' }
]);

const L = (fr, en = fr) => Object.freeze({ fr, en });
const campaignById = new Map(CAMPAIGNS.map(entry => [entry.id, entry]));
const worldName = id => WORLDS.find(world => world.id === id)?.name || id;
function campaignLabel(id) {
  const entry = campaignById.get(id), fr = entry?.name || id;
  const en = ACT5_NAMES_EN_V188[id] || ASPHODELE_SIDE_NAMES_EN_V188?.[id] || ASPHODELE_CONTRACT_NAMES_EN_V188?.[id]
    || (/^colony-/.test(id) ? colonyCampaignNameV188(id, 'en') : null) || (/^queens-/.test(id) ? queensCampaignNameV188(id, 'en') : null) || QUEENS_NAMES_EN_V188[id] || annexMissionSpecV188(id)?.nameEn || worldMissionSpecV188(id)?.nameEn || fr;
  return L(fr, en);
}
const entry = (id, category, label, launch, extra = {}) => Object.freeze({ id, category, label, launch: Object.freeze({ ...launch }),
  sceneId: extra.sceneId || sceneIdFor(launch), keywords: extra.keywords || '', blocked: extra.blocked || null });
function sceneIdFor(launch) {
  if (launch.kind === 'mission') return `mission:${launch.campaignId}${launch.phase ? `#${launch.phase.id}` : ''}`;
  if (launch.kind === 'hub') return launch.asphodele ? `asphodele:${launch.asphodele}` : `hub:${launch.hub?.roomId || 'saved'}`;
  if (launch.kind === 'view') return `view:${launch.view}`;
  if (launch.kind === 'cinematic') return `cinematic:${launch.cinematicId}`;
  return launch.kind;
}
const mission = (campaignId, recipe = {}) => ({ kind: 'mission', campaignId, ...recipe });

// —— Recipes: what must be behind the player for each story mission (bible §3 chronology). ——
const STATION_BEFORE = { 'station-s1': [], 'station-s2': ['station-s1'], 'station-s3': ['station-s1', 'station-s2'], 'station-s4': ['station-s1', 'station-s2', 'station-s3'] };
const COLONY_RECIPE = {
  'colony-c1': { milestone: 'act1' }, 'colony-c2': { milestone: 'act3' }, 'colony-c3': { milestone: 'act4' },
  'colony-c4': { milestone: 'act4', before: ['colony-c3'] }
};
function sideColonyRecipe(id) {
  if (id === 'colony-a-quai') return { milestone: 'act1', before: ['colony-c1'] };
  if (id === 'colony-a-converti') return { milestone: 'act4', before: ['colony-c3'] };
  // V188 annexes of bible §5.9-§5.10 (src/added-missions-v188.js): each one's placement done.
  if (id === 'colony-a-ecole') return { milestone: 'act1', before: ['colony-c1'] };
  if (id === 'colony-a-pluie') return { milestone: 'act3', before: ['colony-c2'] };
  if (id === 'colony-a-registre') return { milestone: 'act1' };
  if (id === 'colony-a-ferme') return { milestone: 'act4', colonyTier: 'restored', before: ['colony-a-balise'] };
  return { milestone: 'act4', colonyTier: 'restored' };
}
const QUEENS_BASE = { milestone: 'complete', queens: 'arrived' };
// Arc 2 / Arc 3 (spec 011, second lot): the previous arcs finished, the Tantalus in the arc's orbit (dev-fixtures `queensArc`).
const QUEENS_ARC = arc => arc === 1 ? QUEENS_BASE : { ...QUEENS_BASE, queensArc: arc };
const QUEENS_DEBRIEFS = ['arc1-debrief', 'arc2-debrief'];
// What a side mission needs beyond its arc's first mission (§14.5): Rask let go with his case; Grue as an ally.
const QUEENS_SIDE_NEEDS = { 'queens-a-rask': { choices: { rask: 'release' } }, 'queens-a-grue': { before: ['station-a-grue'] } };

export function buildDevCatalogV188() {
  const list = [];
  const add = (...args) => list.push(entry(...args));
  // Start
  add('start-title', 'start', L('Écran titre (nouvelle partie)', 'Title screen (new game)'), { kind: 'title', base: 'default' }, { sceneId: 'title' });
  add('start-intro', 'start', L('Générique d’ouverture puis titre', 'Opening credit then title'), { kind: 'intro', base: 'default' }, { sceneId: 'intro' });
  add('start-creator', 'start', L('Création du personnage (CIN-00 puis dossier)', 'Player creation (CIN-00 then file)'), { kind: 'creator', base: 'default' }, { sceneId: 'creator' });
  // Prologue
  for (const step of DEV_PROLOGUE_STEPS_V188) add(`prologue-${step.id}`, 'prologue', L(step.fr, step.en), { kind: 'hub', base: 'prologue', step: step.id, ...(step.landRoom ? { landRoom: step.landRoom } : {}) },
    { sceneId: `prologue:${step.id}`, keywords: step.step });
  // Hub rooms (Tantalus)
  for (const [deck, definition] of HUB_DECKS.entries()) for (const room of definition.rooms) {
    add(`hub-${room.id}`, 'hub-tantalus', L(`Pont ${deck} · ${room.name}`, `Deck ${deck} · ${room.name}`),
      { kind: 'hub', milestone: 'act2', hub: { deck, roomId: room.id, positionX: Math.round(room.x), facing: 1 } }, { keywords: `${definition.id} ${room.id}` });
  }
  // Hub rooms (Asphodèle), with the record that opens each module.
  const ASPHODELE_OPEN = { 'asph-relay': { relay: true }, 'asph-memorial': { before: ['station-a-journaux'] }, 'asph-greenhouse': { before: ['station-a-hydro'] },
    'asph-market': { before: ['station-a-grue'] }, 'asph-repair': { before: ['station-c-pression'] }, 'asph-quarters': { milestone: 'colony', colonyTier: 'autonomous' } };
  for (const room of Object.values(ASPHODELE_ROOMS_V188)) {
    add(`asphodele-${room.id}`, 'hub-asphodele', L(`Asphodèle · ${room.name?.fr || room.name || room.id}`, `Asphodèle · ${room.name?.en || room.name || room.id}`),
      { kind: 'hub', milestone: 'stations', asphodele: room.id, ...(ASPHODELE_OPEN[room.id] || {}) }, { keywords: room.id });
  }
  // Main campaign (bible §5)
  const main = (id, label, launch, extra) => add(id, 'main', label, launch, extra);
  main('main-act2-qz18', L('Acte II · Le dernier relais (QZ-18)', 'Act II · The last relay (QZ-18)'), mission('special-archive-relay'));
  main('main-act1-qz17', L('Acte I · La cargaison fantôme (QZ-17)', 'Act I · The ghost cargo (QZ-17)'), mission('special-narrative-qz17', { milestone: 'act2' }));
  main('main-act3-convoy', L('Acte III · Corridor de feu (M577, manifeste à signer)', 'Act III · Corridor of fire (M577, manifest to sign)'), mission('special-apc-convoy', { milestone: 'act1' }));
  main('main-act3-c12', L('Acte III · La horde C-12', 'Act III · The C-12 horde'), mission('special-c12-horde', { milestone: 'act1', before: ['special-apc-convoy'] }));
  // IF-03 (review INTERLUDE-FIN, 2026-12-05): the marine starts in the workshop, at the power junction, two
  // bulkheads away from the creature of the quarantine (no longer in its reach on arrival).
  main('main-interlude-alert', L('Interlude · Quarantaine à bord (alerte)', 'Interlude · Quarantine aboard (alert)'),
    { kind: 'hub', milestone: 'act3', interlude: 'alert', hub: { deck: 2, roomId: 'workshop', positionX: 2860, facing: -1 } }, { sceneId: 'interlude:alert' });
  main('main-interlude-choice', L('Interlude · Choix : détruire ou capturer', 'Interlude · Choice: destroy or capture'),
    { kind: 'hub', milestone: 'act3', interlude: 'choice', hub: { deck: 2, roomId: 'quarantine', positionX: 760, facing: 1 } }, { sceneId: 'interlude:choice' });
  main('main-act4', L('Acte IV · Cocon noir', 'Act IV · Black cocoon'), mission('special-black-cocoon', { milestone: 'interlude' }));
  // V188: the added main missions of bible §5.9-§5.10, at their placement (admitted after Fiorina, LC-3).
  main('main-story-quai-nord', L('Après l’Acte II · Le quai nord', 'After Act II · The north quay'), mission('story-quai-nord', { milestone: 'act2' }));
  main('main-story-route-depot', L('Avant l’Acte IV · La route du dépôt', 'Before Act IV · The depot road'), mission('story-route-depot', { milestone: 'act4', before: ['colony-c3'] }));
  main('main-story-moyeu', L('Entre S3 et S4 · Le moyeu (gravité réduite)', 'Between S3 and S4 · The hub (low gravity)'), mission('story-moyeu', { milestone: 'stations' }));
  main('main-story-recuperation', L('Début de l’Acte V · L’atterrissage (observation)', 'Start of Act V · The landing (observation)'), mission('story-recuperation', { milestone: 'council' }));
  main('main-council', L('Acte V · Conseil de guerre (table tactique)', 'Act V · War council (tactical table)'), { kind: 'view', view: 'command', milestone: 'council' }, { sceneId: 'act5:council' });
  // Owner decision MD-1 (2026-11-29): the later effects of the added missions, where they apply.
  main('main-aftermath-command', L('Suites des missions ajoutées (Commandement)', 'Added missions aftermath (Command)'),
    { kind: 'view', view: 'command', milestone: 'council', before: ['story-quai-nord', 'colony-c3', 'story-route-depot', 'story-moyeu', 'story-recuperation', 'colony-a-ecole', 'colony-a-pluie', 'colony-a-registre', 'station-a-sas', 'station-a-kessler', 'station-a-journaux', 'station-a-ivarsson'] },
    { sceneId: 'aftermath:command', keywords: 'suites aftermath md-1 conseil council' });
  main('main-aftermath-act4', L('Acte IV après « La route du dépôt » (sortie repérée)', 'Act IV after "The depot road" (scouted exit)'),
    mission('special-black-cocoon', { milestone: 'interlude', before: ['station-s2', 'colony-c2', 'colony-c3', 'story-route-depot'], choices: { added: { 'story-route-depot': { approach: 'fence' } } } }), { sceneId: 'mission:special-black-cocoon#aftermath', keywords: 'suites aftermath md-1' });
  // Owner decision MD-4 (2026-11-29): the surface arrival moves with the approach (drain → the ditch; fence above → the ladder).
  main('main-aftermath-act4-drain', L('Acte IV après « La route du dépôt » par le fossé (arrivée par le fossé)', 'Act IV after "The depot road" through the ditch (arrival by the ditch)'),
    mission('special-black-cocoon', { milestone: 'interlude', before: ['station-s2', 'colony-c2', 'colony-c3', 'story-route-depot'], choices: { added: { 'story-route-depot': { approach: 'drain' } } } }), { sceneId: 'mission:special-black-cocoon#aftermath-drain', keywords: 'suites aftermath md-4 fossé ditch' });
  // Owner decision Q-M9 (2026-11-29): the smartgun sight, the M56 equipped (hub: raised; mission: lowered).
  main('main-smartgun-hub', L('Tantalus · M56 Smartgun équipé (viseur de tête)', 'Tantalus · M56 Smartgun equipped (head sight)'),
    { kind: 'hub', milestone: 'act2', weaponId: 'weapon-005-m56-smartgun', hub: { deck: 0, roomId: 'cryo-bay', positionX: 3900, facing: 1 } }, { sceneId: 'smartgun:hub', keywords: 'q-m9 smartgun viseur sight' });
  // Owner decision Q-M9-b (2026-12-05): Sanaa Doyle aboard, her smartgun sight raised (lowered in missions).
  main('main-sanaa-hub', L('Tantalus · Armurerie, Sanaa Doyle (viseur relevé à bord)', 'Tantalus · Armoury, Sanaa Doyle (sight raised aboard)'),
    { kind: 'hub', milestone: 'act2', hub: { deck: 2, roomId: 'armory', positionX: 1560, facing: 1 } }, { sceneId: 'smartgun:hub-sanaa', keywords: 'q-m9-b sanaa smartgun viseur sight armurerie armory' });
  main('main-smartgun-mission', L('Acte II · QZ-18 avec le M56 Smartgun (viseur de tête)', 'Act II · QZ-18 with the M56 Smartgun (head sight)'),
    mission('special-archive-relay', { weaponId: 'weapon-005-m56-smartgun' }), { sceneId: 'mission:special-archive-relay#smartgun', keywords: 'q-m9 smartgun viseur sight' });
  // Owner decision R1-a (2026-11-29): the Echo-9 strip counts the reserve as « disponibles ».
  main('main-echo9-reserve', L('Echo-9 · effectifs (affectés et réserve)', 'Echo-9 · personnel (assigned and reserve)'), { kind: 'view', view: 'crew', milestone: 'act2' }, { sceneId: 'view:crew#reserve', keywords: 'r1-a echo-9 réserve reserve' });
  main('main-aftermath-s4', L('S4 après « Le moyeu » (remise en pression amorcée)', 'S4 after "The hub" (repressurisation primed)'),
    mission('station-s4', { milestone: 'act2', before: ['station-s1', 'station-s2', 'station-s3', 'story-moyeu'] }), { sceneId: 'mission:station-s4#aftermath', keywords: 'suites aftermath md-1' });
  main('main-aftermath-locker', L('Casier ECHO-8 après « Le casier de Kessler »', 'ECHO-8 locker after "Kessler’s locker"'),
    { kind: 'hub', milestone: 'act2', before: ['station-s1', 'station-s2', 'station-s3', 'station-a-kessler'], hub: { deck: 0, roomId: 'cryo-bay', positionX: 3900, facing: 1 } }, { sceneId: 'aftermath:locker', keywords: 'suites aftermath md-1 kessler' });
  main('main-act5-last-run', L('Acte V · Course du convoi · Dernier départ', 'Act V · Convoy race · Last departure'), mission('act5-last-run', { milestone: 'act5-final' }));
  main('main-act5-depot-queen', L('Acte V · La Reine du dépôt', 'Act V · The Depot Queen'), mission('act5-depot-queen', { milestone: 'act5-final', before: ['act5-last-run'] }));
  main('main-act5-port-walls', L('Acte V · Les portes du port (C5 · La nuit des murs)', 'Act V · The port gates (C5 · Night of the walls)'), mission('act5-port-walls', { milestone: 'act5-final', before: ['act5-last-run', 'act5-depot-queen'] }));
  main('main-act5-evacuation', L('Acte V · L’évacuation (ligne « Céder »)', 'Act V · The evacuation ("Cede" line)'), mission('act5-evacuation', { milestone: 'act5-final', choices: { line: 'cede' }, before: ['act5-last-run', 'act5-depot-queen'] }));
  main('main-halloran-hearing', L('Acte V · Face-à-face Halloran au quai', 'Act V · Halloran hearing at the quay'), { kind: 'view', view: 'command', milestone: 'act5-done', act5Phase: 'audience' }, { sceneId: 'confrontation:act5-halloran-quay' });
  // Endings: one per final line (§5.7.1). « Transmettre » needs the Asphodèle relay online and five dossier pieces.
  const ENDING_LINES = [['relay-speaks', 'transmit', L('Fin · Le relais parle (Transmettre)', 'Ending · The relay speaks (Transmit)')],
    ['living-without-proof', 'hold', L('Fin · Les vivants, sans preuve (Tenir)', 'Ending · The living, without proof (Hold)')],
    ['freight-first', 'cede', L('Fin · Le fret d’abord (Céder)', 'Ending · Freight first (Cede)')]];
  for (const [ending, line, label] of ENDING_LINES) add(`ending-${ending}`, 'endings', label,
    { kind: 'view', view: 'command', milestone: 'act5-done', act5Phase: 'ending', choices: { line, relay: line === 'transmit' } }, { sceneId: `ending:${ending}` });
  add('ending-epilogue', 'endings', L('Épilogue à bord (après la fin)', 'Epilogue aboard (after the ending)'), { kind: 'hub', milestone: 'act5-done', act5Phase: 'epilogue', hub: { deck: 0, roomId: 'bridge', positionX: 900, facing: 1 } }, { sceneId: 'act5:epilogue' });
  add('ending-credits', 'endings', L('Générique de fin', 'End credits'), { kind: 'view', view: 'command', milestone: 'act5-done', act5Phase: 'credits' }, { sceneId: 'act5:credits' });
  add('ending-free-play', 'endings', L('Après le générique · jeu libre', 'After the credits · free play'), { kind: 'view', view: 'command', milestone: 'complete' }, { sceneId: 'act5:complete' });
  // Colony (§6)
  for (const id of ['colony-c1', 'colony-c2', 'colony-c3', 'colony-c4']) add(`colony-${id.slice(7)}`, 'colony', campaignLabel(id), mission(id, COLONY_RECIPE[id]));
  add('colony-c5', 'colony', L('C5 · La nuit des murs (Acte V · Les portes du port)', 'C5 · Night of the walls (Act V · The port gates)'), mission('act5-port-walls', { milestone: 'act5-final', before: ['act5-last-run', 'act5-depot-queen'] }), { sceneId: 'mission:act5-port-walls' });
  // V188 campaign combat lot C: the siege with the captured creature (« Tenir » line): the recovery attempt aboard the Tantalus.
  add('colony-c5-recovery', 'colony', L('C5 · La nuit des murs · créature capturée (récupération à bord)', 'C5 · Night of the walls · captured creature (recovery aboard)'),
    mission('act5-port-walls', { milestone: 'act5-final', choices: { interlude: 'captured', line: 'hold' }, before: ['act5-last-run', 'act5-depot-queen'] }), { sceneId: 'mission:act5-port-walls#recovery' });
  add('colony-c4-decision', 'colony', L('C4 · Décision sur les convertis', 'C4 · Decision on the converts'), { kind: 'view', view: 'command', milestone: 'act4', before: ['colony-c3', 'colony-c4'], choices: { c4: false } }, { sceneId: 'colony:c4-decision' });
  for (const id of CAMPAIGNS.filter(c => /^colony-a-/.test(c.id)).map(c => c.id)) add(`colony-side-${id}`, 'colony', campaignLabel(id), mission(id, sideColonyRecipe(id)));
  for (const id of CAMPAIGNS.filter(c => /^colony-l-/.test(c.id)).map(c => c.id)) add(`colony-contract-${id}`, 'colony', campaignLabel(id), mission(id, { milestone: 'act4', colonyTier: 'restored' }));
  // Station (§7)
  add('station-intro', 'station', L('Station · Six heures de silence (intro, salle de briefing)', 'Station · Six hours of silence (intro, briefing room)'),
    { kind: 'hub', milestone: 'act2', choices: { stationIntro: false }, hub: { deck: 0, roomId: 'briefing', positionX: 1780, facing: 1 } }, { sceneId: 'station:intro' });
  for (const id of ['station-s1', 'station-s2', 'station-s3', 'station-s4']) add(`station-${id.slice(8)}`, 'station', campaignLabel(id), mission(id, { milestone: 'act2', before: STATION_BEFORE[id] }));
  add('station-cassius-choice', 'station', L('S2 · Décision CASSIUS', 'S2 · CASSIUS decision'), { kind: 'view', view: 'command', milestone: 'act2', before: ['station-s1', 'station-s2'], choices: { cassius: false } }, { sceneId: 'station:cassius-choice' });
  // V188 annexes of bible §5.9-§5.10: Ivarsson after the crew logs, the ring night after the ring pact.
  const STATION_SIDE_BEFORE = { 'station-a-ivarsson': ['station-a-journaux'], 'station-a-anneau': ['station-a-grue'] };
  for (const id of CAMPAIGNS.filter(c => /^station-a-/.test(c.id)).map(c => c.id)) add(`station-side-${id}`, 'station', campaignLabel(id), mission(id, { milestone: 'stations', ...(STATION_SIDE_BEFORE[id] ? { before: STATION_SIDE_BEFORE[id] } : {}) }));
  for (const id of CAMPAIGNS.filter(c => /^station-c-/.test(c.id)).map(c => c.id)) add(`station-contract-${id}`, 'station', campaignLabel(id), mission(id, { milestone: 'stations' }));
  // Saison des Reines (spec 011)
  add('queens-call', 'queens', L('Appel de Nacre-7 (à la table)', 'Nacre-7 call (at the table)'), { kind: 'view', view: 'command', milestone: 'complete', queens: 'call' }, { sceneId: 'queens:call' });
  add('queens-accepted', 'queens', L('Appel accepté · carte galactique', 'Call accepted · galaxy map'), { kind: 'view', view: 'galaxy', milestone: 'complete', queens: 'accepted' }, { sceneId: 'queens:accepted' });
  add('queens-travel', 'queens', L('Saut vers Nacre-7 en préparation', 'Jump to Nacre-7 charging'), { kind: 'view', view: 'galaxy', milestone: 'complete', queens: 'travel' }, { sceneId: 'queens:travel' });
  add('queens-arrival', 'queens', L('Arrivée en orbite de Nacre-7', 'Arrival in Nacre-7 orbit'), { kind: 'view', view: 'command', ...QUEENS_BASE }, { sceneId: 'queens:arrived' });
  for (const arc of QUEENS_ARCS_V188) {
    const recipe = QUEENS_ARC(arc.arc), world = worldName(arc.worldId);
    if (arc.arc > 1) add(`queens-arc${arc.arc}-arrival`, 'queens', L(`Arc ${arc.arc} · Arrivée en orbite de ${world}`, `Arc ${arc.arc} · Arrival in ${world} orbit`),
      { kind: 'view', view: 'command', ...recipe }, { sceneId: `queens:arc${arc.arc}-arrived` });
    // Story line in order (the reused chapters in their place), then the side missions and local contracts of the arc.
    for (const [index, id] of arc.order.entries()) add(`queens-arc${arc.arc}-${id}`, 'queens', campaignLabel(id), mission(id, { ...recipe, queensBefore: arc.order.slice(0, index) }));
    for (const item of [...arc.sides, ...arc.contracts]) add(`queens-side-${item.id}`, 'queens', campaignLabel(item.id),
      mission(item.id, { ...recipe, queensBefore: [arc.order[0]], ...(QUEENS_SIDE_NEEDS[item.id] || {}) }));
    if (arc.arc === 1) {
      add('queens-rask-choice', 'queens', L('1.5 · Choix de l’œuf de Rask', '1.5 · Rask egg choice'), { kind: 'view', view: 'command', ...QUEENS_BASE, queensBefore: [...QUEENS_ARC1_ORDER_V188], choices: { rask: false } }, { sceneId: 'queens:rask-choice' });
      add('queens-arc1-debrief', 'queens', L('Arc 1 · Compte rendu (route d’Echo Basin ouverte)', 'Arc 1 · Debrief (route to Echo Basin open)'), { kind: 'view', view: 'command', ...QUEENS_BASE, queensBefore: [...QUEENS_ARC1_ORDER_V188] }, { sceneId: 'queens:arc1-debrief' });
    }
  }
  add('queens-arc2-debrief', 'queens', L('Arc 2 · Compte rendu (TR-0 révélé)', 'Arc 2 · Debrief (TR-0 revealed)'),
    { kind: 'view', view: 'command', ...QUEENS_ARC(2), queensBefore: [...QUEENS_ARC2_ORDER_V188], queensSeen: ['arc1-debrief'] }, { sceneId: 'queens:arc2-debrief' });
  add('queens-tr0-map', 'queens', L('Arc 2 terminé · TR-0 sur la carte galactique', 'Arc 2 over · TR-0 on the galaxy map'),
    { kind: 'view', view: 'galaxy', ...QUEENS_ARC(2), queensBefore: [...QUEENS_ARC2_ORDER_V188], queensSeen: QUEENS_DEBRIEFS }, { sceneId: 'queens:tr0-revealed' });
  add('queens-crew-quests', 'queens', L('Quêtes du Tantalus liées (Doyle, Orlov, Harlow) · après l’arc 2', 'Linked Tantalus quests (Doyle, Orlov, Harlow) · after Arc 2'),
    { kind: 'view', view: 'command', ...QUEENS_ARC(2), queensBefore: [...QUEENS_ARC2_ORDER_V188], queensSeen: QUEENS_DEBRIEFS }, { sceneId: 'queens:crew-quests', keywords: 'ship-q-doyle ship-q-orlov ship-q-harlow' });
  add('queens-egg-crisis', 'queens', L('Arc 3 · Œuf saisi : crise à bord (pont de quarantaine)', 'Arc 3 · Seized egg: crisis aboard (quarantine deck)'),
    { kind: 'hub', ...QUEENS_ARC(3), choices: { rask: 'seize' }, queensEgg: 'alert', hub: { deck: 2, roomId: 'quarantine', positionX: 760, facing: 1 } }, { sceneId: 'queens:egg-crisis' });
  add('queens-egg-after', 'queens', L('Arc 3 · Œuf saisi : après la crise (table)', 'Arc 3 · Seized egg: after the crisis (table)'),
    { kind: 'view', view: 'command', ...QUEENS_ARC(3), choices: { rask: 'seize' }, queensSeen: [...QUEENS_DEBRIEFS, 'tr0-arrival', 'egg-crisis-alert'] }, { sceneId: 'queens:egg-after' });
  add('queens-specimen-choice', 'queens', L('Arc 3 · Choix du Praetorian vivant (Inez ou BISHOP-9)', 'Arc 3 · Live Praetorian choice (Inez or BISHOP-9)'),
    { kind: 'view', view: 'command', ...QUEENS_ARC(3), queensBefore: ['queens-3-1-peau', 'queens-a-echantillon'], choices: { specimen: false }, queensSeen: QUEENS_DEBRIEFS }, { sceneId: 'queens:specimen-choice' });
  for (const [choice, label] of [['inez', L('Fin de campagne · Praetorian confié à Inez', 'Campaign ending · Praetorian given to Inez')], ['bishop', L('Fin de campagne · Praetorian confié à BISHOP-9', 'Campaign ending · Praetorian given to BISHOP-9')]])
    add(`queens-ending-${choice}`, 'queens', label, { kind: 'view', view: 'command', ...QUEENS_ARC(3), queensBefore: ['queens-3-1-peau', 'queens-a-echantillon', ...QUEENS_ARC3_ORDER_V188.slice(1)],
      choices: { specimen: choice }, queensSeen: QUEENS_DEBRIEFS }, { sceneId: `queens:ending-${choice}` });
  add('queens-ending-egg', 'queens', L('Fin de campagne · œuf saisi, équipe évacuée pendant la crise', 'Campaign ending · seized egg, team extracted during the crisis'),
    { kind: 'view', view: 'command', ...QUEENS_ARC(3), choices: { rask: 'seize' }, queensEgg: 'extracted', queensBefore: [...QUEENS_ARC3_ORDER_V188], queensSeen: QUEENS_DEBRIEFS }, { sceneId: 'queens:ending-egg' });
  // Annex campaigns 2-5 (spec 016): the call, each arc's orbit, every mission, every decision, each ending.
  const ANNEX_BASE = { ...QUEENS_ARC(3), queensBefore: [...QUEENS_ARC3_ORDER_V188], queensSeen: [...QUEENS_DEBRIEFS, 'campaign-debrief'] };
  const annexWorldName = id => worldName(id);
  for (const def of ANNEX_CAMPAIGNS_V188) {
    const at = (until, choices) => ({ ...ANNEX_BASE, annex: { id: def.id, until }, ...(choices ? { choices } : {}) }), name = def.title;
    const table = (key, fr, en, until, choices) => add(`annex-${def.id}-${key}`, 'annex', L(`« ${name.fr} » · ${fr}`, `“${name.en}” · ${en}`), { kind: 'view', view: 'command', ...at(until, choices) }, { sceneId: `annex:${def.id}-${key}` });
    table('call', 'appel (à la table)', 'call (at the table)', 'call');
    table('arrival', `arrivée en orbite de ${annexWorldName(def.arcs[0].worldId)}`, `arrival in ${annexWorldName(def.arcs[0].worldId)} orbit`, 'arrival');
    for (const item of def.missions) add(`annex-mission-${item.id}`, 'annex', campaignLabel(item.id), mission(item.id, at(item.id, item.id === 'synth-a-echoa' ? { annex: { isolation: 'partial', echoa: 'convince' } }
      : item.id === 'builders-a-viret2' ? { annexRecords: { 'builders-1-5-viret': { viret: 'escort' } } } : null)));
    for (const choice of def.choices) table(`choice-${choice.id}`, `décision · ${choice.title.fr}`, `decision · ${choice.title.en}`, choice.id, choice.id === 'echoa' ? { annex: { isolation: 'partial' } } : null);
    if (!def.ending.fromResult) table('decision', 'décision finale', 'final decision', 'ending');
  }
  // Missions outside the campaigns (spec 017): each one ready to launch, and once more after the ending that changes it.
  const WORLD_ENDINGS = { 'builders:ending': 'knowledge', 'fever:ending': 'living', 'bench:ending': 'flames' };
  const outside = (id, extra = {}, hiveEnding = 'severance') => ({ ...ANNEX_BASE, colonyTier: 'restored', worldMission: id, choices: { hiveEnding, annex: { ...WORLD_ENDINGS, ...extra }, annexRecords: { 'synth-a-cuves': { vats: 'keep' }, 'bench-3-5-halloran': { halloran: 'arrest' } } } });
  const OTHER = { synthAccord: [{}, 'coexistence'], buildersBarren: [{ 'builders:ending': 'barren' }], feverFire: [{ 'fever:ending': 'fire' }], benchFile: [{ 'bench:ending': 'file' }] };
  add('world-table', 'world', L('Table de briefing · missions du lieu et protocole MIRE', 'Briefing table · missions of the place and MIRE protocol'),
    { kind: 'view', view: 'command', ...outside('orig-cocyte-1'), worldDone: MIRE_PROTOCOLS_V188.map(entry => entry.mission) }, { sceneId: 'world:table' });
  for (const item of WORLD_MISSIONS_V188) {
    const label = campaignLabel(item.id), keywords = `${item.group} ${item.worldId}`;
    add(`world-mission-${item.id}`, 'world', label, mission(item.id, outside(item.id, ...(item.cond === 'benchFile' ? OTHER.benchFile : []))), { keywords });
    if (item.alt) add(`world-mission-${item.id}-alt`, 'world', L(`${label.fr} (autre fin)`, `${label.en} (other ending)`), mission(item.id, outside(item.id, ...OTHER[item.alt.when])), { keywords, sceneId: `mission:${item.id}#alt` });
  }
  // Life aboard (spec 018): the threads of the ship, the rewards of the second campaign, the new game +.
  const aboard = { milestone: 'act4', voyageDays: 140, colonyTier: 'restored', before: ['station-s1'] };
  add('life-mess', 'world', L('Vie à bord · repas de relève prêt (Asha Mbaye)', 'Life aboard · relief meal ready (Asha Mbaye)'), { kind: 'hub', ...aboard, messGuests: 4, hub: { deck: 0, roomId: 'briefing', positionX: 1780, facing: 1 } }, { sceneId: 'life:mess', keywords: 'mbaye mess quete quest recrue recruit' });
  add('life-listening', 'world', L('Vie à bord · écoute de nuit à 13 h (Rook)', 'Life aboard · night listening at 13:00 (Rook)'), { kind: 'hub', ...aboard, clockHour: 13, hub: { deck: 0, roomId: 'bridge', positionX: 900, facing: 1 } }, { sceneId: 'life:listening', keywords: 'rook sensor capteurs' });
  add('life-rewards', 'world', L('Acquis de « La Saison des Reines » · scaphandre HADAL, munitions, TR-0', 'Rewards of “The Season of Queens” · HADAL suit, rounds, TR-0'), { kind: 'view', view: 'command', ...ANNEX_BASE, queensElsewhere: ['queens-a-navarre'], queensBefore: ['queens-3-1-peau', 'queens-a-echantillon', ...QUEENS_ARC3_ORDER_V188.slice(1)], choices: { specimen: 'inez' } }, { sceneId: 'life:rewards', keywords: 'hadal navarre reward' });
  add('life-port-call', 'world', L('Vie du port · appel d’Adèle Sarrazin, dossier caviardé', 'Life in the port · Adèle Sarrazin’s call, redacted file'), { kind: 'view', view: 'command', ...aboard, portCall: 'refugees' }, { sceneId: 'life:port-call', keywords: 'colonie colony evenement event origin-20' });
  // Spec 020: the quay by the ship's clock, and the two crew members who change status after the campaign.
  for (const [key, hour, fr, en] of [['morning', 9, 'matin, école et chantiers', 'morning, school and sites'], ['noon', 12.5, 'repas de midi', 'midday meal'], ['evening', 20, 'soir, cantine', 'evening, canteen'], ['night', 23.5, 'nuit, rondes', 'night, rounds']])
    add(`port-visit-${key}`, 'world', L(`Port-Méridien · visite du quai, ${fr}`, `Port-Méridien · visit to the quay, ${en}`), { kind: 'hub', ...aboard, clockHour: hour, portVisit: true, hub: { deck: 3, roomId: 'dropship-hangar', positionX: 470, facing: 1 } }, { sceneId: `life:port-${key}`, keywords: 'quai habitants jour nuit day night colonie colony' });
  // Spec 026: the colony on the ground plane, from the first level of its sites to the free port.
  for (const [key, hour, colonyTier, fr, en] of [['survival', 10, 'survival', 'matin, palier Survie', 'morning, Survival tier'], ['restored', 15, 'restored', 'après-midi, palier Rétablie', 'afternoon, Restored tier'], ['autonomous', 12.5, 'autonomous', 'repas de midi, palier Autonome', 'midday meal, Autonomous tier'], ['night', 23.5, 'autonomous', 'nuit, rondes', 'night, rounds']])
    add(`port-plan-${key}`, 'world', L(`Port-Méridien · la colonie, ${fr}`, `Port-Méridien · the colony, ${en}`), { kind: 'hub', ...aboard, colonyTier, clockHour: hour, portVisit: true, portPlan: true, hub: { deck: 3, roomId: 'dropship-hangar', positionX: 470, facing: 1 } }, { sceneId: `life:port-plan-${key}`, keywords: 'colonie quartiers plan 35 colony districts ground plane' });
  // Spec 026 (T2606): the five interiors, before the works by day, then rebuilt at another hour.
  for (const [place, fr, en, hours] of [['infirmary', 'infirmerie', 'infirmary', [10, 23.5]], ['hall', 'salle commune', 'common hall', [12.5, 20]], ['processor', 'processeur atmosphérique', 'atmosphere processor', [10, 23.5]], ['warehouse', 'entrepôt du quai', 'quay warehouse', [9, 20]], ['shelter', 'abri', 'shelter', [15, 20]]])
    for (const [i, colonyTier, tierFr, tierEn] of [[0, 'survival', 'palier Survie', 'Survival tier'], [1, 'autonomous', 'palier Autonome', 'Autonomous tier']])
      add(`port-interior-${place}-${colonyTier}`, 'world', L(`Port-Méridien · ${fr}, ${tierFr}, ${Math.floor(hours[i])} h`, `Port-Méridien · ${en}, ${tierEn}, ${Math.floor(hours[i])}:00`), { kind: 'hub', ...aboard, colonyTier, clockHour: hours[i], portVisit: true, portPlan: true, portInterior: place, hub: { deck: 3, roomId: 'dropship-hangar', positionX: 470, facing: 1 } }, { sceneId: `life:port-interior-${place}-${colonyTier}`, keywords: 'interieur coupe interior section colonie colony' });
  for (const [key, endedWith, fr, en] of [['vega', { option: 'hold', ending: 'living-without-proof' }, 'Vega relevée, toujours à bord', 'Vega relieved, still aboard'], ['inez', { option: 'cede', ending: 'freight-first' }, 'Inez démissionnaire, toujours à bord', 'Inez resigned, still aboard']])
    add(`life-status-${key}`, 'world', L(`Partie libre · ${fr}`, `Free play · ${en}`), { kind: 'view', view: 'crew', milestone: 'complete', endedWith }, { sceneId: `life:status-${key}`, keywords: 'epilogue statut status' });
  add('life-free-convoy', 'world', L('Palier Libre · premier convoi civil, choix du passé retrouvé', 'Free tier · first civilian convoy, choice of the recovered past'), { kind: 'view', view: 'command', milestone: 'complete', ending: 'relay-speaks', freeColony: true }, { sceneId: 'life:free-convoy', keywords: 'libre free origin-20' });
  add('life-new-game-plus', 'world', L('Nouvelle partie + (panneau de l’Acte V)', 'New game + (Act V panel)'), { kind: 'view', view: 'command', ...QUEENS_BASE }, { sceneId: 'life:new-game-plus', keywords: 'ng+' });
  // Phase checkpoints of the dedicated levels (one checkpoint per phase)
  // « La Saison des Reines », arcs 2 and 3 (spec 011, T106): the arc's orbit, the missions before it in its order done.
  const queensLevelRecipe = id => { const arc = QUEENS_ARCS_V188.find(entry => entry.order.includes(id)); return { ...QUEENS_ARC(arc.arc), queensBefore: arc.order.slice(0, arc.order.indexOf(id)) }; };
  for (const [table, recipeFor] of [[COLONY_LEVEL_PHASES_V188, id => COLONY_RECIPE[id]], [STATION_LEVEL_PHASES_V188, id => ({ milestone: 'act2', before: STATION_BEFORE[id] })],
    [QUEENS_LEVEL_PHASES_V188, queensLevelRecipe]]) {
    for (const [campaignId, phases] of Object.entries(table)) for (const [index, phase] of phases.entries()) {
      const system = campaignId.startsWith('colony-') ? 'colony' : campaignId.startsWith('queens-') ? 'queens' : 'station';
      add(`checkpoint-${campaignId}-${phase.id}`, 'checkpoints', L(`${campaignLabel(campaignId).fr} · ${phase.label.fr}`, `${campaignLabel(campaignId).en} · ${phase.label.en}`),
        mission(campaignId, { ...recipeFor(campaignId), phase: { system, index, id: phase.id } }));
    }
  }
  // Cinematics by id (CIN-xx, CQ-xx), replayed without recording them as seen.
  for (const id of CINEMATIC_IDS_V188) {
    const late = /^cin-(?:6\d|7\d|9\d)/.test(id), queens = /^cin-c[qsbfe]-/.test(id);
    add(`cinematic-${id}`, 'cinematics', L(`${id.toUpperCase()} · ${CINEMATICS_V188[id].title?.fr || CINEMATICS_V188[id].titleFr || ''}`.trim(), `${id.toUpperCase()} · ${CINEMATICS_V188[id].title?.en || ''}`.trim()),
      { kind: 'cinematic', cinematicId: id, ...(late || queens ? { milestone: 'act5-done' } : { milestone: 'act2' }) }, { keywords: id });
  }
  // V188 added cinematics (src/added-cinematics-v188.js): each one at its real trigger, not yet seen (it plays once).
  // CIN-21 / CIN-73 at the mission start; CIN-59 on the ridge and CIN-50 at the depot grille (walk there, E);
  // Act IV start with CIN-50 already seen: the full CIN-50 replayed once (owner decision 2026-12-05, no reprise);
  // CIN-10's variant when QZ-17 is entered by the aft quay; the CIN-A intros of the eight side missions (2026-12-05).
  for (const [id, fr, en, launch] of [
    ['cin-21', 'départ du « Quai nord »', 'start of “The north quay”', mission('story-quai-nord', { milestone: 'act2' })],
    ['cin-73', 'départ du « Moyeu »', 'start of “The hub”', mission('story-moyeu', { milestone: 'stations' })],
    ['cin-59', 'crête de « L’atterrissage » (E sur la crête)', 'ridge of “The landing” (E on the ridge)', mission('story-recuperation', { milestone: 'council' })],
    ['cin-50', 'grille de « La route du dépôt » (E maintenu)', 'grille of “The depot road” (hold E)', mission('story-route-depot', { milestone: 'act4', before: ['colony-c3'] })],
    ['cin-50-acte4', 'départ de l’Acte IV, CIN-50 déjà vue : rejouée en entier', 'Act IV start, CIN-50 already seen: replayed in full', mission('special-black-cocoon', { milestone: 'interlude', cinematicsSeen: ['cin-50'] })],
    ['cin-10-arriere', 'QZ-17 par le quai arrière', 'QZ-17 by the aft quay', mission('special-narrative-qz17', { milestone: 'act2', landingSite: 'sas-arriere' })],
    ...Object.entries(ADDED_ANNEX_INTRO_CINEMATICS_V188).map(([campaignId, id]) => [id, `départ de « ${campaignLabel(campaignId).fr} »`, `start of “${campaignLabel(campaignId).en}”`,
      mission(campaignId, /^colony-/.test(campaignId) ? sideColonyRecipe(campaignId) : { milestone: 'stations', ...(STATION_SIDE_BEFORE[campaignId] ? { before: STATION_SIDE_BEFORE[campaignId] } : {}) })])])
    add(`cinematic-trigger-${id}`, 'cinematics', L(`Déclencheur ${id.toUpperCase()} · ${fr}`, `Trigger ${id.toUpperCase()} · ${en}`), launch,
      { sceneId: `mission:${launch.campaignId}#${id}`, keywords: `déclencheur trigger ${id}` });
  // Special operations (V131 and earlier), outside the chapters already listed.
  const listed = new Set(['special-archive-relay', 'special-narrative-qz17', 'special-apc-convoy', 'special-c12-horde', 'special-black-cocoon', ...QUEENS_CHAPTER_IDS_V188]);
  for (const item of CAMPAIGNS.filter(c => /^special-/.test(c.id) && !listed.has(c.id))) {
    const arbiter = getArbiterMissionV190(item.id), first = item.id === 'special-arbiter-01-freight';
    add(`special-${item.id}`, 'special', campaignLabel(item.id), mission(item.id, { worldId: item.worldId }),
      { blocked: arbiter && !first ? 'ARBITER : le retour précédent doit être archivé par le runtime (reçu non falsifiable)' : null });
  }
  // Xeno Trials, Bioforge
  add('trials-xeno', 'trials', L('Xeno Trials (salle des épreuves)', 'Xeno Trials (trials hall)'), { kind: 'view', view: 'xenotrials', milestone: 'act2' });
  add('trials-bioforge', 'trials', L('Bioforge', 'Bioforge'), { kind: 'view', view: 'bioforge', milestone: 'act2' });
  // Every other campaign of content.js (search / filter by mode and world).
  const story = /^(?:special-|station-|colony-|queens-|act5-)/, inAnnex = new Set(ANNEX_CAMPAIGNS_V188.flatMap(def => def.missions.map(entry => entry.id)));
  for (const item of CAMPAIGNS.filter(c => !story.test(c.id) && !inAnnex.has(c.id) && !c.worldMissionV188)) add(`campaign-${item.id}`, 'campaigns', L(`${item.name} · ${worldName(item.worldId)}`),
    mission(item.id, { worldId: item.worldId, ...(/^orig-asphodele-/.test(item.id) ? { milestone: 'stations' } : {}) }), { keywords: `${item.mode} ${item.worldId} ${item.objective || ''}` });
  // Interstellar voyage (spec 015): the chart, the system view, the pod, each mid-route wake, the arrival and the orbit view.
  // The three jump sequences (cin-voyage-full, -short, -wake) are listed with the cinematics.
  const voyage = (id, label, launch, sceneId) => add(`voyage-${id}`, 'voyage', label, { milestone: 'act2', ...launch }, { sceneId: `voyage:${sceneId || id}`, keywords: 'voyage saut jump carte chart hypersommeil hypersleep' });
  const CRYO = { deck: 0, roomId: 'cryo-bay', positionX: 4700, facing: 1 }, BRIDGE = { deck: 0, roomId: 'bridge', positionX: 470, facing: 1 };
  voyage('map', L('Carte du ciel (secteurs, couloirs, zones fermées)', 'Star chart (sectors, lanes, closed zones)'), { kind: 'view', view: 'galaxy', voyage: { step: 'orbit' } });
  voyage('system', L('Vue rapprochée d’un système (Zeta II Reticuli)', 'Close system view (Zeta II Reticuli)'), { kind: 'view', view: 'galaxy', voyage: { step: 'orbit', select: 'world-01-acheron-lv-426' } });
  voyage('landmark', L('Fiche d’archive d’un repère (LV-426)', 'Landmark archive card (LV-426)'), { kind: 'view', view: 'galaxy', voyage: { step: 'orbit', open: 'landmark:lv-426' } });
  voyage('table', L('Table de navigation (passerelle)', 'Navigation table (bridge)'), { kind: 'hub', hub: BRIDGE, voyage: { step: 'orbit' } });
  voyage('pod', L('Saut confirmé · rejoindre le caisson', 'Jump confirmed · go to the pod'), { kind: 'hub', hub: { ...CRYO, positionX: 4400 }, voyage: { step: 'pending' } });
  for (const [id, fr, en, hub] of [['breakdown', 'Panne du circuit de refroidissement', 'Cooling loop failure', CRYO], ['distress', 'Signal de détresse', 'Distress signal', CRYO],
    ['pod-fault', 'Défaillance d’un caisson', 'Pod malfunction', CRYO], ['hull-breach', 'Impact sur la coque', 'Hull impact', CRYO],
    ['stowaway', 'Passager clandestin (à trouver en baie véhicules)', 'Stowaway (to find in the vehicle bay)', { deck: 2, roomId: 'vehicle-bay', positionX: 4200, facing: -1 }],
    ['intruder', 'Alerte de pont (crise à bord)', 'Deck alert (crisis aboard)', CRYO]])
    voyage(`wake-${id}`, L(`Réveil en route · ${fr}`, `Mid-route wake · ${en}`), { kind: 'hub', hub, voyage: { step: `wake:${id}`, ...(['stowaway', 'intruder'].includes(id) ? {} : { open: 'wake-card' }) } });
  voyage('arrival', L('Arrivée · réveil et rapport de veille de ARGOS', 'Arrival · wake and ARGOS’s watch report'), { kind: 'hub', hub: CRYO, voyage: { step: 'arrived', open: 'report' } });
  voyage('orbit', L('Vue orbitale à l’arrivée', 'Orbit view on arrival'), { kind: 'hub', hub: CRYO, voyage: { step: 'arrived', open: 'orbit' } });
  // Owner decisions of 2026-11-28: the stowaway's fate (V-5), the landing sites (V-7), the phone chart (same entry 'voyage-map').
  voyage('stowaway-aboard', L('Passager clandestin inscrit au manifeste · sa quête (baie véhicules)', 'Stowaway entered on the manifest · his quest (vehicle bay)'),
    { kind: 'hub', hub: { deck: 2, roomId: 'vehicle-bay', positionX: 3960, facing: 1 }, voyage: { step: 'stowaway:enlist' } });
  voyage('stowaway-ashore', L('Passager clandestin débarqué · son message au trajet suivant', 'Stowaway put ashore · his message on the next trip'),
    { kind: 'view', view: 'command', voyage: { step: 'stowaway:ashore' } });
  for (const [id, campaignId, site, fr, en] of [['contract', 'colony-l-murs', 'aire', 'Contrat de Port-Méridien · aire d’évacuation', 'Port-Méridien contract · evacuation pad'],
    ['planet', 'colony-a-balise', 'plateau', 'Mission annexe · plateau exposé', 'Side mission · exposed plateau'],
    ['ship', 'station-c-conduits', 'sas-arriere', 'Contrat d’Asphodèle · sas extérieur arrière', 'Asphodèle contract · aft outer airlock'],
    ['c1', 'colony-c1', 'aire', 'C1 « Tenir le port » · plate-forme d’évacuation', 'C1 “Hold the port” · evacuation platform'],
    // Owner decision V-7b (2026-11-29): the second, purpose-built entries of S4 and 2.1.
    ['s4', 'station-s4', 'sas-arriere', 'S4 « Le hub Asphodèle » · sas de service arrière', 'S4 “The Asphodèle hub” · aft service airlock'],
    ['relais', 'queens-2-1-relais', 'aire', '2.1 « Relais Gorge-Seize » · plate-forme d’envol', '2.1 “Gorge-Seize relay” · flight platform'],
    // Owner decisions V-7d and V-7e (2026-11-29): QZ-17 by the aft quay (the maintenance duct), 3.1 by the plateau, S2 by the aft airlock.
    ['qz17', 'special-narrative-qz17', 'sas-arriere', 'QZ-17 « La cargaison fantôme » · quai arrière, conduit de maintenance', 'QZ-17 “The ghost cargo” · aft quay, maintenance duct'],
    ['peau', 'queens-3-1-peau', 'plateau', '3.1 « Atterrissage sur la peau » · plateau exposé', '3.1 “Landing on the skin” · exposed plateau'],
    ['s2', 'station-s2', 'sas-arriere', 'S2 « La voix de CASSIUS » · sas extérieur arrière', 'S2 “The voice of CASSIUS” · aft outer airlock']])
    add(`voyage-landing-${id}`, 'voyage', L(`Site d’atterrissage · ${fr}`, `Landing site · ${en}`),
      { ...mission(campaignId, id === 'c1' ? COLONY_RECIPE['colony-c1'] : id === 'contract' ? { milestone: 'act4', colonyTier: 'restored' } : id === 'planet' ? sideColonyRecipe(campaignId)
        : id === 's4' ? { milestone: 'act2', before: STATION_BEFORE['station-s4'] } : id === 'relais' ? { ...QUEENS_ARC(2), queensBefore: [] }
          : id === 's2' ? { milestone: 'act2', before: STATION_BEFORE['station-s2'] } : id === 'qz17' ? { milestone: 'act2' } : id === 'peau' ? queensLevelRecipe('queens-3-1-peau') : { milestone: 'stations' }), landingSite: site },
      { sceneId: `mission:${campaignId}#site-${site}`, keywords: 'voyage atterrissage landing site orbite orbit' });
  // Shooting range
  add('range', 'range', L('Stand de tir (armes, équipement, escouade, cibles)', 'Shooting range (weapons, equipment, squad, targets)'),
    { kind: 'range', milestone: 'act2', campaignId: DEV_RANGE_CAMPAIGN_V188 }, { sceneId: 'range' });
  return Object.freeze(list);
}

/** The range runs on a normal FRONTIER mission so the squad doctrine (V132) and every mixin are live. */
export const DEV_RANGE_CAMPAIGN_V188 = (CAMPAIGNS.find(c => c.mode === 'FRONTIER' && c.worldId === 'world-05-lethe' && !/^(?:special-|station-|colony-|queens-|act5-|orig-)/.test(c.id) && !c.annexCampaignV188 && !c.worldMissionV188)
  || CAMPAIGNS.find(c => c.mode === 'FRONTIER' && !/^(?:special-|station-|colony-|queens-|act5-)/.test(c.id) && !c.annexCampaignV188 && !c.worldMissionV188)).id;

/** The scene the dev session reports once landed (`__ATF_DEV_V188__.landed`) for a launch and its built save.
 * Story states (decisions, endings, hearings) land on the view or room that opens them. */
export function expectedLandedV188(launch, save = null) {
  if (launch.kind === 'mission') return `mission:${launch.campaignId}${launch.phase ? `#${launch.phase.id}` : ''}`;
  if (launch.kind === 'hub') return launch.asphodele ? `asphodele:${launch.asphodele}` : `hub:${launch.landRoom || launch.hub?.roomId || save?.hub?.roomId || 'unknown'}`;
  if (launch.kind === 'view') return `view:${launch.view}`;
  if (launch.kind === 'cinematic') return `cinematic:${launch.cinematicId}`;
  return launch.kind; // title, intro, creator, range
}

/** Search over label (FR/EN), id and keywords; `category` filters. */
export function filterDevCatalogV188(entries, { query = '', category = '' } = {}) {
  const words = String(query).toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').split(/\s+/).filter(Boolean);
  return entries.filter(item => (!category || item.category === category) && words.every(word =>
    `${item.id} ${item.label.fr} ${item.label.en} ${item.keywords}`.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').includes(word)));
}
