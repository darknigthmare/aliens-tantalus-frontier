// V188 — catalogue entries of the missions added by bible §5.9-§5.10 (validated 2026-11-06),
// admitted after Fiorina by the reviewed link `scripts/audit-campaigns-after-fiorina-v188.mjs`
// (owner decision LC-3, 2026-11-28). Pure data, no imports: `src/content.js` appends
// ADDED_CAMPAIGNS_V188 after Fiorina; each mission's runtime layer imports its own entry.
// Order is reviewed (append only). Registers and givers come from bible §5.9; values [PROPOSÉ].
const entry = fields => Object.freeze({ pairId: null, mode: 'FRONTIER', source: 'Tantalus Frontier', year: 2204, canon: 'project-continuity', routes: 2,
  storyAddedV188: true, ...fields });

export const STORY_QUAI_NORD_CAMPAIGN_V188 = entry({
  id: 'story-quai-nord', name: 'QZ-18 · LE QUAI NORD', worldId: 'world-05-lethe',
  objective: 'restore atmospheric processing', templateId: 'colony-multiroute', registerV188: 'horror',
  summary: 'Retour au quai nord de QZ-18, d’où la navette est partie à 18:54 sans les blessés. Asha Mbaye a lu les noms du message libéré.',
  description: 'Chercher le personnel du message libéré sur la dalle du quai nord. Rétablir l’énergie du quai ouvre la chambre froide, mais le générateur fait du bruit.'
});

// —— The other missions of §5.9-§5.10 (runtime: src/added-missions-runtime-v188.js, specs: src/added-missions-v188.js) ——
// Cocyte and Asphodèle (which orbits it) share `world-05-lethe`, as the station missions do. Templates: the colony
// street (`colony-multiroute`) and the ship's lower deck (`ship-interior-vertical`), dressed with named primitives.
const colony = fields => entry({ worldId: 'world-05-lethe', templateId: 'colony-multiroute', ...fields });
const station = fields => entry({ worldId: 'world-05-lethe', templateId: 'ship-interior-vertical', ...fields });
export const ADDED_MISSION_CAMPAIGNS_V188 = Object.freeze([
  colony({ id: 'story-route-depot', name: 'COCYTE · LA ROUTE DU DÉPÔT', objective: 'navigate the vent network', registerV188: 'tension',
    summary: 'Suivre en surface la destination absente du bon de QZ-17 : ornières, bornes sans nom, clôture coupée de l’intérieur.',
    description: 'Inez Harlow veut savoir où mène le bon. Contourner la patrouille par le fossé de drainage ou la nettoyer dans le bruit, jusqu’à la grille du dépôt.' }),
  station({ id: 'story-moyeu', name: 'ASPHODÈLE · LE MOYEU', objective: 'restore atmospheric processing', registerV188: 'horror',
    summary: 'Monter un rayon de la station jusqu’au cœur de CASSIUS, en gravité de plus en plus faible, pour préparer la remise en pression.',
    description: 'Idris Kwan guide la montée. À chaque palier la gravité baisse ; au moyeu, les débris flottent et le détecteur repère tout ce qui bouge.' }),
  colony({ id: 'story-recuperation', name: 'COCYTE · L’ATTERRISSAGE', objective: 'recover black-box data', registerV188: 'tension',
    summary: 'Observer sans être vu l’atterrissage de l’équipe de récupération de la compagnie : effectifs, matériel, ordre écrit.',
    description: 'Mara Vega veut des faits pour le conseil de guerre. Aucun combat requis : être repéré met fin à l’observation.' }),
  colony({ id: 'colony-a-ecole', name: 'PORT-MÉRIDIEN · LA SALLE DE CLASSE', objective: 'rescue survivors', registerV188: 'tension',
    summary: 'Rouvrir l’école du port : trouver un local sans conduit ouvert, puis ramener le matériel d’un bâtiment évacué.',
    description: 'Adèle Sarrazin veut une classe sûre. Le matériel de l’école évacuée se ramène sous alerte.' }),
  colony({ id: 'colony-a-pluie', name: 'PORT-MÉRIDIEN · LES CITERNES', objective: 'seal the hive', registerV188: 'horror',
    summary: 'L’eau de pluie stockée a un goût d’acide : suivre les gouttières jusqu’à une citerne percée par le haut.',
    description: 'Lucia Ferro soupçonne l’eau. Suivre les gouttières, examiner la citerne, la sceller : le bruit attire ce qui l’a percée.' }),
  colony({ id: 'colony-a-registre', name: 'PORT-MÉRIDIEN · LE REGISTRE DU PORT', objective: 'recover black-box data', registerV188: 'tension',
    summary: 'Récupérer le registre des arrivées de navettes dans la capitainerie, ouverte aux intempéries.',
    description: 'Tomas Wren veut son registre. La capitainerie est inondée ; une page manque.' }),
  colony({ id: 'colony-a-ferme', name: 'PORT-MÉRIDIEN · LA DERNIÈRE FERME', objective: 'escort a colony convoy', registerV188: 'tension',
    summary: 'Ramener une famille qui refuse de quitter ses serres, et ses semences si possible, de nuit.',
    description: 'Leila Sørensen connaît la famille. La convaincre, emporter les semences, l’escorter jusqu’au dropship.' }),
  station({ id: 'station-a-kessler', name: 'ASPHODÈLE · LE CASIER DE KESSLER', objective: 'recover black-box data', registerV188: 'calm',
    summary: 'Retrouver les effets personnels du sergent Kessler dans le dropship d’Echo-8 resté au sas.',
    description: 'ECHO-A ouvre le sas. Photos, lettre non envoyée, ordre de mission : les ramener au Tantalus.' }),
  station({ id: 'station-a-ivarsson', name: 'ASPHODÈLE · L’ADMINISTRATRICE', objective: 'recover black-box data', registerV188: 'tension',
    summary: 'Fouiller le bureau de Solène Ivarsson : les autorisations qu’elle a signées et celles qu’on lui a imposées.',
    description: 'Asha Mbaye veut la fin du journal d’Ivarsson. Le bureau est scellé ; aucune nouvelle pièce du dossier.' }),
  station({ id: 'station-a-anneau', name: 'ASPHODÈLE · LA NUIT DE L’ANNEAU', objective: 'hold the extraction zone', registerV188: 'action',
    summary: 'Coupure d’énergie sur le marché de l’anneau : défendre les étals et les récupérateurs jusqu’au retour du courant.',
    description: 'Grue tient parole si le marché tient. Défendre les étals dans le noir.' }),
  station({ id: 'station-a-sas', name: 'ASPHODÈLE · LE SAS 7', objective: 'navigate the vent network', registerV188: 'horror',
    summary: 'Un sas extérieur se cycle seul la nuit : trouver ce qui l’actionne.',
    description: 'Idris Kwan a vu le sas 7 se cycler sans personne devant. Un câble rongé, puis la gaine technique.' })
]);

export const ADDED_CAMPAIGNS_V188 = Object.freeze([STORY_QUAI_NORD_CAMPAIGN_V188, ...ADDED_MISSION_CAMPAIGNS_V188]);
