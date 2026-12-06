// V188 — the validated missions of bible §5.9-§5.10 beyond « Le quai nord »: pure rules (specs,
// locks, results, save, consequences). The runtime layer is src/added-missions-runtime-v188.js; the
// catalogue entries are in src/added-missions-catalog-v188.js (admitted after Fiorina, LC-3).
//
// Architecture of the colony / station level layers (lot C): one checkpoint per phase, insertion
// safe zone of 900 px and 4 s of grace for every spawn, held interactions paused by a hit, physical
// places on the template's continuous lower deck (logical access = the lock below; physical passage
// = the deck, doors opened, lifts parked at the floor; arrival = the spawn; round trip = extraction at
// the dropship or at the mission's end point; resume = the phase snapshot in `captureResumeState`).
//
// Additive save: `storyCampaignV188.addedMissionsV188[id]` holds the first success's small record
// (absent from older saves); consequences are applied once with it. All values are [PROPOSÉ].
// Fidelity (no « 1:1 »): sources per mission in `fidelity`; every scenery element is a named
// Canvas primitive (art to create).
import { addColonyPopulationV188 } from './colony-missions-v188.js';
import { addColonySuppliesV188 } from './colony-reconstruction-v188.js';

const t = (fr, en) => Object.freeze({ fr, en });
const L = language => language === 'en' ? 'en' : 'fr';
const done = save => Array.isArray(save?.galaxy?.completedCampaignIds) ? save.galaxy.completedCampaignIds : [];
const step = (kind, key, at, label, message, extra = {}) => Object.freeze({ kind, key, at, label, message, ...extra });
const phase = (id, label, steps, extra = {}) => Object.freeze({ id, label, steps: Object.freeze(steps), ...extra });

export const ADDED_MISSION_RULES_V188 = Object.freeze({
  safeZonePx: 900, graceSeconds: 4, reach: 80, damagePause: .9, walkSpeed: 95, followGap: 52, takeReach: 40, homeRadius: 160,
  gravity: Object.freeze({ standard: 1900, minimum: .3, speedAtMinimum: .7 }),
  observation: Object.freeze({ coneRange: 340, rise: 45, riseCrouched: 14, decay: 22, spottedAt: 100, fireDamagePerSecond: 4, fireRange: 720 }),
  defence: Object.freeze({ clawPerSecond: 6, integrity: 100 })
});

// —— The eleven specs (ids, givers, registers and steps from bible §5.9-§5.10) ——
export const ADDED_MISSION_SPECS_V188 = Object.freeze({
  'story-route-depot': Object.freeze({
    id: 'story-route-depot', nameEn: 'COCYTE · THE DEPOT ROAD', giver: 'Inez Harlow', register: 'tension', after: ['colony-c3'],
    lock: t('Ouvre après C3 : Inez Harlow veut savoir où mène la destination absente du bon.', 'Opens after C3: Inez Harlow wants to know where the blank destination of the slip leads.'),
    intro: t('Inez Harlow (radio) : « Le bon ne dit pas où allait le chariot. Les ornières, si. »', 'Inez Harlow (radio): "The slip does not say where the cart went. The ruts do."'),
    end: 'grille',
    phases: Object.freeze([
      phase('tracks', t('Suivre les traces de chariot', 'Follow the cart tracks'), [
        step('inspect', 'ruts', .12, t('E  RELEVER LES ORNIÈRES', 'E  READ THE RUTS'), t('Des ornières profondes, dans la boue, vers le nord.', 'Deep ruts in the mud, heading north.')),
        step('inspect', 'marker', .24, t('E  LIRE LA BORNE', 'E  READ THE MARKER'), t('Une borne de la compagnie, sans nom ni numéro.', 'A company marker, no name, no number.'))]),
      phase('fence', t('Franchir la clôture', 'Get past the fence'), [
        step('inspect', 'cut', .38, t('E  EXAMINER LA CLÔTURE', 'E  EXAMINE THE FENCE'), t('Clôture électrifiée, coupée de l’intérieur.', 'Electrified fence, cut from the inside.')),
        step('inspect', 'vents', .46, t('E  TOUCHER LA VENTILATION', 'E  TOUCH THE VENT'), t('L’air qui sort du sol est chaud. Quelque chose tourne en dessous.', 'The air coming out of the ground is warm. Something runs below.'))]),
      phase('patrol', t('Contourner la patrouille ou la nettoyer', 'Slip past the patrol or clear it'), [
        // Q-IF-4-d (owner decision 2026-12-06): no held crossing; the drain value comes only from the playable trench.
        step('choice', 'approach', .56, t('DESCENDRE DANS LE FOSSÉ DE DRAINAGE', 'GO DOWN INTO THE DRAINAGE DITCH'), t('Le fossé passe sous la patrouille.', 'The ditch runs under the patrol.'),
          { beyond: .62, exitAt: .8, patrol: 3, values: Object.freeze({ hold: 'drain', beyond: 'fence' }) })]),
      phase('grille', t('Atteindre la grille du dépôt', 'Reach the depot grille'), [
        step('hold', 'grille', .9, t('E (MAINTENIR)  ÉCOUTER À LA GRILLE', 'E (HOLD)  LISTEN AT THE GRILLE'), t('La caméra du casque grésille. Le signal se perd.', 'The helmet camera crackles. The signal is lost.'), { seconds: 4, degrade: true })])
    ]),
    result: pr => ({ approach: pr.values.approach === 'drain' ? 'drain' : 'fence' }),
    fields: Object.freeze({ approach: Object.freeze(['enum', Object.freeze(['drain', 'fence'])]) }),
    effect: t('Approche du dépôt enregistrée ({approach}).', 'Depot approach recorded ({approach}).'),
    fidelity: 'Documenté : installation de la compagnie hors des cartes (Aliens, 1986, Hadley’s Hope et le processeur). Adapté : route, clôture, fossé ; extérieur pluvieux et géométrie propre de la route (chaussée, épaves, pylônes, flaques, portail du dépôt, décision Q-IF-4-b du 2026-12-06, primitives Canvas en attente d’art). À définir : CIN-50.'
  }),
  'story-moyeu': Object.freeze({
    id: 'story-moyeu', nameEn: 'ASPHODÈLE · THE HUB', giver: 'Idris Kwan', register: 'horror', after: ['station-s3'],
    lock: t('Ouvre après S3 : Idris Kwan attend au rayon de service.', 'Opens after S3: Idris Kwan is waiting at the service spoke.'),
    intro: t('Idris Kwan (radio) : « Le moyeu est en gravité presque nulle. Bougez lentement. »', 'Idris Kwan (radio): "The hub is close to zero gravity. Move slowly."'),
    end: 'far',
    phases: Object.freeze([
      phase('ring', t('Ouvrir le rayon de service', 'Open the service spoke'), [
        step('inspect', 'hatch', .1, t('E  OUVRIR LA TRAPPE DU RAYON', 'E  OPEN THE SPOKE HATCH'), t('Les lumières s’éteignent section par section vers le centre.', 'The lights go out section by section towards the centre.'))]),
      phase('spoke', t('Monter le rayon (la gravité baisse à chaque palier)', 'Climb the spoke (gravity drops at each landing)'), [
        step('reach', 'landing', .66, t('PALIERS DU RAYON', 'SPOKE LANDINGS'), t('Dernier palier : presque plus de poids.', 'Last landing: almost weightless.'))],
        { spawn: Object.freeze({ every: 16, max: 1, first: 10 }) }),
      phase('hub', t('Lancer la remise en pression au cœur de CASSIUS', 'Start the repressurisation at CASSIUS’s core'), [
        step('hold', 'core', .84, t('E (MAINTENIR)  AMORCER LA REMISE EN PRESSION', 'E (HOLD)  PRIME THE REPRESSURISATION'), t('Remise en pression amorcée pour S4.', 'Repressurisation primed for S4.'), { seconds: 6 })],
        { spawn: Object.freeze({ every: 12, max: 2, first: 6 }), debris: true })
    ]),
    // Gravity by landing along the spoke and in the hub (fraction of the deck → factor) [PROPOSÉ].
    gravity: Object.freeze([[.2, .8], [.32, .65], [.44, .5], [.56, .4], [.68, .3]]),
    result: () => ({ pressurePrimed: true }),
    fields: Object.freeze({ pressurePrimed: Object.freeze(['bool']) }),
    effect: t('S4 commencera avec la remise en pression amorcée.', 'S4 will start with the repressurisation primed.'),
    fidelity: 'Documenté : station tournante, IA de gestion, détecteur qui ne distingue pas ce qu’il capte (Aliens, 1986). Adapté : gravité par palier, débris. À définir : rayon, échelle, moyeu, CIN-73.'
  }),
  'story-recuperation': Object.freeze({
    id: 'story-recuperation', nameEn: 'COCYTE · THE LANDING', giver: 'Mara Vega', register: 'tension',
    after: ['special-archive-relay', 'special-apc-convoy', 'special-c12-horde', 'special-black-cocoon'],
    lock: t('Ouvre au seuil de l’Acte V (Actes II, III et IV terminés) : Mara Vega veut voir l’équipe arriver.', 'Opens at the threshold of Act V (Acts II, III and IV done): Mara Vega wants to see the team arrive.'),
    intro: t('Mara Vega (radio) : « On regarde, on compte, on ne tire pas. »', 'Mara Vega (radio): "We watch, we count, we do not shoot."'),
    end: 'drop',
    phases: Object.freeze([
      phase('ridge', t('Prendre position sur la crête', 'Take position on the ridge'), [
        step('inspect', 'ridge', .3, t('E  PRENDRE POSITION', 'E  TAKE POSITION'), t('Le transport de la compagnie se pose. Les commandos débarquent en ordre.', 'The company transport lands. The commandos disembark in order.'))]),
      phase('observe', t('Observer sans être vu', 'Observe without being seen'), [
        step('observe', 'count', .42, t('E (MAINTENIR)  COMPTER LES EFFECTIFS', 'E (HOLD)  COUNT THE TROOPS'), t('Effectifs comptés.', 'Troops counted.'), { seconds: 4 }),
        step('observe', 'gear', .5, t('E (MAINTENIR)  IDENTIFIER LE MATÉRIEL', 'E (HOLD)  IDENTIFY THE GEAR'), t('Caisses de confinement et armes identifiées.', 'Containment crates and weapons identified.'), { seconds: 4 }),
        step('observe', 'order', .58, t('E (MAINTENIR)  PHOTOGRAPHIER L’ORDRE', 'E (HOLD)  PHOTOGRAPH THE ORDER'), t('L’ordre sur la tablette de l’officier est photographié.', 'The order on the officer’s tablet is photographed.'), { seconds: 5 })],
        { observation: Object.freeze({ commandos: Object.freeze([.64, .68, .72, .76, .8, .84]), sentries: Object.freeze([Object.freeze({ at: .62, span: .06 }), Object.freeze({ at: .7, span: .08 })]) }) }),
      phase('withdraw', t('Se replier au dropship', 'Fall back to the dropship'), [])
    ]),
    result: pr => ({ intel: ['count', 'gear', 'order'].filter(key => pr.done.includes(key)), spotted: Boolean(pr.spotted) }),
    fields: Object.freeze({ intel: Object.freeze(['list', Object.freeze(['count', 'gear', 'order'])]), spotted: Object.freeze(['bool']) }),
    effect: t('Renseignements pour le conseil de guerre : {intel}.', 'Intelligence for the war council: {intel}.'),
    fidelity: 'Documenté : équipe de récupération de la compagnie venue chercher l’« actif » (Alien 3, 1992, dernière scène). Adapté : crête, comptage, photographie. À définir : transport de la compagnie, commandos (primitives), CIN-59.'
  }),
  'colony-a-ecole': Object.freeze({
    id: 'colony-a-ecole', nameEn: 'PORT-MÉRIDIEN · THE CLASSROOM', giver: 'Adèle Sarrazin', register: 'tension', after: ['colony-c1'], colony: true,
    lock: t('Ouvre après C1 : Adèle Sarrazin veut rouvrir l’école.', 'Opens after C1: Adèle Sarrazin wants to reopen the school.'),
    intro: t('Adèle Sarrazin (radio) : « Un local sans conduit ouvert. Les enfants ne dorment plus. »', 'Adèle Sarrazin (radio): "A room with no open duct. The children no longer sleep."'),
    end: 'drop',
    phases: Object.freeze([
      phase('room', t('Trouver un local sûr', 'Find a safe room'), [
        step('inspect', 'storeroom', .2, t('E  INSPECTER LA RÉSERVE', 'E  INSPECT THE STOREROOM'), t('Un conduit ouvert au plafond : pas ici.', 'An open duct in the ceiling: not here.')),
        step('inspect', 'hall', .3, t('E  INSPECTER LA SALLE COMMUNE', 'E  INSPECT THE COMMON HALL'), t('Aucun conduit ouvert. La classe sera ici.', 'No open duct. The class will be here.'))]),
      phase('supplies', t('Ramener le matériel de l’école évacuée (alerte)', 'Bring back the evacuated school’s supplies (alert)'), [
        step('hold', 'tables', .55, t('E (MAINTENIR)  DÉMONTER LES TABLES', 'E (HOLD)  DISMANTLE THE TABLES'), t('Tables chargées.', 'Tables loaded.'), { seconds: 2 }),
        step('hold', 'board', .63, t('E (MAINTENIR)  DÉCROCHER LE TABLEAU', 'E (HOLD)  TAKE DOWN THE BOARD'), t('Tableau chargé.', 'Board loaded.'), { seconds: 2 }),
        step('hold', 'stores', .71, t('E (MAINTENIR)  PRENDRE LES RÉSERVES', 'E (HOLD)  TAKE THE STORES'), t('Réserves chargées. Retour au dropship.', 'Stores loaded. Back to the dropship.'), { seconds: 2 })],
        { spawn: Object.freeze({ every: 15, max: 2, first: 8 }) }),
      phase('return', t('Revenir au dropship', 'Return to the dropship'), [], { spawn: Object.freeze({ every: 20, max: 1, first: 12 }) })
    ]),
    result: () => ({ classroom: true }), fields: Object.freeze({ classroom: Object.freeze(['bool']) }), consequence: Object.freeze({ stability: 2 }),
    effect: t('Port-Méridien : l’école rouvre (stabilité +2).', 'Port-Méridien: the school reopens (stability +2).'),
    fidelity: 'Adapté du projet (§6). École et matériel : primitives à créer.'
  }),
  'colony-a-pluie': Object.freeze({
    id: 'colony-a-pluie', nameEn: 'PORT-MÉRIDIEN · THE CISTERNS', giver: 'Lucia Ferro', register: 'horror', after: ['colony-c2'], colony: true,
    lock: t('Ouvre après C2 : Lucia Ferro trouve à l’eau un goût d’acide.', 'Opens after C2: Lucia Ferro finds the water tastes of acid.'),
    intro: t('Lucia Ferro (radio) : « L’eau de pluie stockée a un goût de métal. Suivez les gouttières. »', 'Lucia Ferro (radio): "The stored rainwater tastes of metal. Follow the gutters."'),
    end: 'drop',
    phases: Object.freeze([
      phase('gutters', t('Suivre les gouttières', 'Follow the gutters'), [
        step('inspect', 'gutter-a', .2, t('E  EXAMINER LA GOUTTIÈRE', 'E  EXAMINE THE GUTTER'), t('Des traces brunes descendent le long du tuyau.', 'Brown streaks run down the pipe.')),
        step('inspect', 'gutter-b', .34, t('E  EXAMINER LA GOUTTIÈRE', 'E  EXAMINE THE GUTTER'), t('Les traces viennent du toit de la citerne.', 'The streaks come from the cistern roof.'))]),
      phase('cistern', t('Examiner la citerne', 'Examine the cistern'), [
        step('inspect', 'hole', .55, t('E  EXAMINER L’OUVERTURE', 'E  EXAMINE THE OPENING'), t('Une ouverture faite par le haut, de l’acide sur le bord.', 'An opening made from above, acid on the rim.'), { acid: true })]),
      phase('seal', t('Sceller la citerne', 'Seal the cistern'), [
        step('hold', 'seal', .6, t('E (MAINTENIR)  SCELLER LA CITERNE', 'E (HOLD)  SEAL THE CISTERN'), t('Citerne scellée. L’eau n’est pas la cause des malaises.', 'Cistern sealed. The water is not the cause of the illnesses.'), { seconds: 6, noisy: true })],
        { spawn: Object.freeze({ every: 9, max: 2, first: 4, whileHolding: true }) })
    ]),
    result: () => ({ sealed: true }), fields: Object.freeze({ sealed: Object.freeze(['bool']) }), consequence: Object.freeze({ supplies: 6 }),
    effect: t('Port-Méridien : eau saine (vivres +6) ; Lucia Ferro écarte l’eau comme cause des malaises.', 'Port-Méridien: clean water (supplies +6); Lucia Ferro rules out the water as the cause of the illnesses.'),
    fidelity: 'Documenté : sang acide (Alien, 1979). Adapté : citerne percée. À définir : toits et citernes.'
  }),
  'colony-a-registre': Object.freeze({
    id: 'colony-a-registre', nameEn: 'PORT-MÉRIDIEN · THE PORT REGISTER', giver: 'Tomas Wren', register: 'tension', after: ['special-archive-relay'], colony: true,
    lock: t('Ouvre après l’Acte II : Tomas Wren veut son registre des navettes.', 'Opens after Act II: Tomas Wren wants his shuttle register.'),
    intro: t('Tomas Wren (radio) : « La capitainerie prend l’eau. Le registre est sur l’étagère du fond. »', 'Tomas Wren (radio): "The harbour office is flooding. The register is on the back shelf."'),
    end: 'drop',
    phases: Object.freeze([
      phase('office', t('Entrer dans la capitainerie inondée', 'Enter the flooded harbour office'), [
        step('inspect', 'door', .4, t('E  FORCER LA PORTE', 'E  FORCE THE DOOR'), t('L’eau monte aux chevilles. Le courant est coupé.', 'The water is ankle-deep. The power is out.'))],
        { spawn: Object.freeze({ every: 22, max: 1, first: 14 }) }),
      phase('register', t('Récupérer le registre', 'Recover the register'), [
        step('hold', 'register', .52, t('E (MAINTENIR)  DÉGAGER LE REGISTRE', 'E (HOLD)  FREE THE REGISTER'), t('Le registre est trempé ; une page manque, arrachée.', 'The register is soaked; one page is missing, torn out.'), { seconds: 4 })]),
      phase('return', t('Ramener le registre', 'Bring the register back'), [], { spawn: Object.freeze({ every: 18, max: 2, first: 6 }) })
    ]),
    result: () => ({ pageMissing: true }), fields: Object.freeze({ pageMissing: Object.freeze(['bool']) }),
    effect: t('Témoignage de Wren : une page manque au registre (aucune nouvelle pièce).', 'Wren’s testimony: a page is missing from the register (no new piece).'),
    fidelity: 'Adapté du projet (§6.2). Capitainerie : primitives à créer.'
  }),
  'colony-a-ferme': Object.freeze({
    id: 'colony-a-ferme', nameEn: 'PORT-MÉRIDIEN · THE LAST FARM', giver: 'Leila Sørensen', register: 'tension', after: ['colony-a-balise'], colony: true,
    lock: t('Ouvre après « La balise du hameau » : une famille refuse de quitter ses serres.', 'Opens after "The hamlet beacon": a family refuses to leave its greenhouses.'),
    intro: t('Leila Sørensen (radio) : « Ils ne partiront pas sans leurs semences. »', 'Leila Sørensen (radio): "They will not leave without their seeds."'),
    end: 'drop',
    phases: Object.freeze([
      phase('farm', t('Rejoindre les serres', 'Reach the greenhouses'), [
        step('inspect', 'family', .7, t('E  PARLER À LA FAMILLE', 'E  TALK TO THE FAMILY'), t('Ils acceptent de partir, de nuit.', 'They agree to leave, at night.'))]),
      phase('seeds', t('Emporter les semences (facultatif)', 'Take the seeds (optional)'), [
        step('hold', 'seeds', .76, t('E (MAINTENIR)  EMBALLER LES SEMENCES', 'E (HOLD)  PACK THE SEEDS'), t('Semences emballées.', 'Seeds packed.'), { seconds: 3, optional: true })]),
      phase('escort', t('Escorter la famille au dropship, de nuit', 'Escort the family to the dropship, at night'), [
        step('escort', 'convoy', .7, t('ESCORTE', 'ESCORT'), t('Famille à bord.', 'Family aboard.'), { count: 3 })],
        { spawn: Object.freeze({ every: 14, max: 2, first: 6 }) })
    ]),
    result: pr => ({ family: Math.max(0, Math.min(3, pr.counts.convoy || 0)), seeds: pr.done.includes('seeds') }),
    fields: Object.freeze({ family: Object.freeze(['int', 3]), seeds: Object.freeze(['bool']) }),
    consequence: Object.freeze({ populationFrom: 'family', suppliesIf: Object.freeze({ seeds: 8 }) }),
    effect: t('Port-Méridien : +{family} personnes ; semences {seeds}.', 'Port-Méridien: +{family} people; seeds {seeds}.'),
    fidelity: 'Adapté du projet (§6.2). Serres, famille (3 PNJ en primitives) à créer.'
  }),
  'station-a-kessler': Object.freeze({
    id: 'station-a-kessler', nameEn: 'ASPHODÈLE · KESSLER’S LOCKER', giver: 'ECHO-A', register: 'calm', after: ['station-s3'], station: true,
    lock: t('Ouvre après S3 : le dropship d’Echo-8 est resté au sas.', 'Opens after S3: Echo-8’s dropship stayed at the airlock.'),
    intro: t('ECHO-A : « Le casier du sergent Kessler est dans la soute du dropship d’Echo-8. »', 'ECHO-A: "Sergeant Kessler’s locker is in the hold of Echo-8’s dropship."'),
    end: 'drop',
    phases: Object.freeze([
      phase('dropship', t('Monter à bord du dropship d’Echo-8', 'Board Echo-8’s dropship'), [
        step('inspect', 'ramp', .45, t('E  OUVRIR LA RAMPE', 'E  OPEN THE RAMP'), t('La soute est froide. Personne n’y est revenu.', 'The hold is cold. Nobody came back to it.'))]),
      phase('locker', t('Ouvrir le casier de Kessler', 'Open Kessler’s locker'), [
        step('hold', 'locker', .55, t('E (MAINTENIR)  FORCER LE CASIER', 'E (HOLD)  FORCE THE LOCKER'), t('Le casier s’ouvre.', 'The locker opens.'), { seconds: 4 }),
        step('inspect', 'photos', .56, t('E  PRENDRE LES PHOTOS', 'E  TAKE THE PHOTOS'), t('Des photos d’une équipe qui riait.', 'Photos of a squad that laughed.')),
        step('inspect', 'letter', .57, t('E  PRENDRE LA LETTRE', 'E  TAKE THE LETTER'), t('Une lettre jamais envoyée.', 'A letter never sent.')),
        step('inspect', 'orders', .58, t('E  PRENDRE L’ORDRE DE MISSION', 'E  TAKE THE MISSION ORDER'), t('L’ordre de mission d’Echo-8.', 'Echo-8’s mission order.'))]),
      phase('return', t('Ramener ses effets', 'Bring his belongings back'), [])
    ]),
    result: () => ({ effects: true }), fields: Object.freeze({ effects: Object.freeze(['bool']) }),
    effect: t('Le casier d’Echo-8 au Tantalus recevra les effets de Kessler. Tamsin Velez : « Il aurait voulu qu’on les ramène. »', 'Echo-8’s locker aboard the Tantalus will receive Kessler’s belongings. Tamsin Velez: "He would have wanted them brought back."'),
    fidelity: 'Adapté du projet (§7). Intérieur du dropship et effets : primitives à créer.'
  }),
  'station-a-ivarsson': Object.freeze({
    id: 'station-a-ivarsson', nameEn: 'ASPHODÈLE · THE ADMINISTRATOR', giver: 'Asha Mbaye', register: 'tension', after: ['station-a-journaux'], station: true,
    lock: t('Ouvre après « Les journaux de l’équipage ».', 'Opens after "The crew logs".'),
    intro: t('Asha Mbaye (radio) : « Son journal s’arrête avec les autres. Son bureau, non. »', 'Asha Mbaye (radio): "Her log stops with the others. Her office does not."'),
    end: 'drop',
    phases: Object.freeze([
      phase('office', t('Atteindre le bureau d’Ivarsson', 'Reach Ivarsson’s office'), [
        step('inspect', 'office', .6, t('E  ENTRER DANS LE BUREAU', 'E  ENTER THE OFFICE'), t('Bureau scellé de l’intérieur, terminal Seegson encore allumé.', 'Office sealed from inside, Seegson terminal still on.'))],
        { spawn: Object.freeze({ every: 20, max: 1, first: 12 }) }),
      phase('search', t('Fouiller le bureau', 'Search the office'), [
        step('inspect', 'signed', .62, t('E  LIRE LES AUTORISATIONS', 'E  READ THE AUTHORISATIONS'), t('Des autorisations qu’elle a signées.', 'Authorisations she signed.')),
        step('inspect', 'refused', .63, t('E  LIRE LES DEMANDES REFUSÉES', 'E  READ THE REFUSED REQUESTS'), t('Ses demandes de levée de quarantaine, refusées par la compagnie.', 'Her requests to lift the quarantine, refused by the company.'))]),
      phase('return', t('Revenir', 'Come back'), [])
    ]),
    result: () => ({ read: true }), fields: Object.freeze({ read: Object.freeze(['bool']) }),
    effect: t('Complète §7.4 : les autorisations signées et celles qu’on lui a imposées (aucune nouvelle pièce).', 'Completes §7.4: what she signed and what was imposed on her (no new piece).'),
    fidelity: 'Adapté du projet (§7.4). Bureau à créer ; terminaux Seegson présents.'
  }),
  'station-a-anneau': Object.freeze({
    id: 'station-a-anneau', nameEn: 'ASPHODÈLE · THE NIGHT OF THE RING', giver: 'Grue', register: 'action', after: ['station-a-grue'], station: true,
    lock: t('Ouvre si le pacte de l’anneau est conclu.', 'Opens if the ring pact is made.'),
    intro: t('Grue (radio) : « Coupure sur le marché. Tenez les étals jusqu’au retour du courant. »', 'Grue (radio): "Power cut on the market. Hold the stalls until the power is back."'),
    end: 'drop',
    phases: Object.freeze([
      phase('market', t('Rejoindre le marché de l’anneau', 'Reach the ring market'), [
        step('reach', 'market', .5, t('MARCHÉ', 'MARKET'), t('Le marché est dans le noir.', 'The market is dark.'))]),
      phase('defend', t('Défendre les étals jusqu’au retour du courant', 'Defend the stalls until the power is back'), [
        step('defend', 'stalls', .55, t('DÉFENDRE LES ÉTALS', 'DEFEND THE STALLS'), t('Le courant revient.', 'The power is back.'), { seconds: 75, stalls: Object.freeze([.5, .55, .6]) })],
        { spawn: Object.freeze({ every: 7, max: 3, first: 3 }) }),
      phase('return', t('Revenir', 'Come back'), [])
    ]),
    result: pr => ({ stalls: Math.max(0, Math.min(3, pr.counts.stalls || 0)) }), fields: Object.freeze({ stalls: Object.freeze(['int', 3]) }),
    effect: t('Commerce de Grue : {stalls}/3 étals tenus.', 'Grue’s trade: {stalls}/3 stalls held.'),
    fidelity: 'Adapté du projet (§42.2). Marché de l’anneau : primitives à créer.'
  }),
  'station-a-sas': Object.freeze({
    id: 'station-a-sas', nameEn: 'ASPHODÈLE · AIRLOCK 7', giver: 'Idris Kwan', register: 'horror', after: ['station-s1'], station: true,
    lock: t('Ouvre après S1 : un sas extérieur se cycle seul la nuit.', 'Opens after S1: an outer airlock cycles on its own at night.'),
    intro: t('Idris Kwan (radio) : « Le sas 7 s’est encore cyclé. Personne n’était devant. »', 'Idris Kwan (radio): "Airlock 7 cycled again. Nobody was in front of it."'),
    end: 'drop',
    phases: Object.freeze([
      phase('airlock', t('Observer le sas 7', 'Watch airlock 7'), [
        step('inspect', 'airlock', .4, t('E  EXAMINER LE SAS', 'E  EXAMINE THE AIRLOCK'), t('Le panneau du sas est ouvert.', 'The airlock panel is open.')),
        step('inspect', 'cable', .45, t('E  SUIVRE LE CÂBLE', 'E  FOLLOW THE CABLE'), t('Un câble rongé court-circuite la commande.', 'A gnawed cable shorts the control.'))]),
      phase('duct', t('Remonter la gaine technique jusqu’au nid', 'Follow the service duct to the nest'), [
        step('clear', 'nest', .8, t('NID DANS LA GAINE', 'NEST IN THE DUCT'), t('Le nid est purgé.', 'The nest is purged.'), { count: 3 })]),
      phase('return', t('Revenir', 'Come back'), [])
    ]),
    result: () => ({ purged: true }), fields: Object.freeze({ purged: Object.freeze(['bool']) }),
    effect: t('Sécurité de la station : le sas 7 ne se cycle plus.', 'Station security: airlock 7 no longer cycles.'),
    fidelity: 'Documenté : conduits et créature dans les gaines (Alien, 1979). Adapté : sas qui se cycle. À définir : sas extérieur, gaine technique.'
  })
});
export const ADDED_MISSION_IDS_V188 = Object.freeze(Object.keys(ADDED_MISSION_SPECS_V188));
export const isAddedMissionV188 = campaign => Object.hasOwn(ADDED_MISSION_SPECS_V188, typeof campaign === 'string' ? campaign : campaign?.id || '');
export const addedMissionSpecV188 = campaign => ADDED_MISSION_SPECS_V188[typeof campaign === 'string' ? campaign : campaign?.id] || null;
export const addedMissionPhaseIdsV188 = id => (addedMissionSpecV188(id)?.phases || []).map(entry => entry.id);

// —— Locks (logical access) ——
export function addedMissionLockReasonV188(save, campaignId) {
  const spec = addedMissionSpecV188(campaignId);
  if (!spec) return null;
  return spec.after.every(id => done(save).includes(id)) ? null : 'after';
}
export const addedMissionLockTextV188 = (campaignId, language = 'fr') => addedMissionSpecV188(campaignId)?.lock[L(language)] || '';
export function filterAddedMissionsV188(save, campaigns) {
  const active = save?.strategy?.currentOperation?.campaignId;
  return campaigns.filter(campaign => campaign.id === active || !isAddedMissionV188(campaign) || addedMissionLockReasonV188(save, campaign.id) === null);
}

// —— Save record (additive) ——
function sanitize(spec, raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const out = {};
  for (const [key, [type, arg]] of Object.entries(spec.fields)) {
    const value = raw[key];
    if (type === 'bool') out[key] = value === true;
    else if (type === 'int') { const n = Math.floor(Number(value)); out[key] = Number.isFinite(n) ? Math.max(0, Math.min(arg, n)) : 0; }
    else if (type === 'enum') { if (!arg.includes(value)) return null; out[key] = value; }
    else if (type === 'list') out[key] = arg.filter(entry => Array.isArray(value) && value.includes(entry));
  }
  return out;
}
/** `storyCampaignV188.addedMissionsV188`: { [id]: record } of first successes; null when empty or absent. */
export function normalizeAddedMissionsV188(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const out = {};
  for (const id of ADDED_MISSION_IDS_V188) { const record = sanitize(ADDED_MISSION_SPECS_V188[id], raw[id]); if (record) out[id] = record; }
  return Object.keys(out).length ? out : null;
}
export const addedMissionRecordV188 = (save, id) => normalizeAddedMissionsV188(save?.storyCampaignV188?.addedMissionsV188)?.[id] || null;
/** The record a finished run produces (pure). */
export function addedMissionResultRecordV188(id, progress) {
  const spec = addedMissionSpecV188(id);
  if (!spec || !progress) return null;
  return sanitize(spec, spec.result({ done: progress.done || [], values: progress.values || {}, counts: progress.counts || {}, spotted: progress.spotted }));
}

/** Mutates the candidate save on the first success only (a replay records nothing). Returns { record, text } or null. */
export function applyAddedMissionResultV188(save, { success = false, campaignId = null, result = null, language = 'fr' } = {}) {
  const spec = addedMissionSpecV188(campaignId);
  if (!success || !spec || result?.campaignId !== campaignId || result.replay === true || !save) return null;
  const story = save.storyCampaignV188 && typeof save.storyCampaignV188 === 'object' ? save.storyCampaignV188 : null;
  if (!story || addedMissionRecordV188(save, campaignId)) return null;
  const record = sanitize(spec, result.record);
  if (!record) return null;
  story.addedMissionsV188 = { ...(normalizeAddedMissionsV188(story.addedMissionsV188) || {}), [campaignId]: record };
  const c = spec.consequence || {};
  if (c.stability && save.galaxy?.worldState?.['world-05-lethe']) {
    const world = save.galaxy.worldState['world-05-lethe'];
    world.stability = Math.max(0, Math.min(100, (Number(world.stability) || 0) + c.stability));
  }
  if (c.supplies) addColonySuppliesV188(save, c.supplies);
  if (c.populationFrom && record[c.populationFrom] > 0) addColonyPopulationV188(save, record[c.populationFrom]);
  for (const [key, amount] of Object.entries(c.suppliesIf || {})) if (record[key]) addColonySuppliesV188(save, amount);
  return Object.freeze({ campaignId, record: Object.freeze({ ...record }), text: addedMissionEffectTextV188(campaignId, record, language) });
}
const WORDS = Object.freeze({ drain: t('par le fossé', 'through the ditch'), fence: t('par la clôture', 'through the fence'),
  count: t('effectifs', 'troop count'), gear: t('matériel', 'gear'), order: t('ordre écrit', 'written order'), none: t('aucun', 'none'),
  yes: t('emportées', 'taken'), no: t('laissées', 'left behind') });
export function addedMissionEffectTextV188(id, record, language = 'fr') {
  const spec = addedMissionSpecV188(id), lang = L(language);
  if (!spec || !record) return '';
  return spec.effect[lang].replace(/\{(\w+)\}/g, (_, key) => {
    const value = record[key];
    if (Array.isArray(value)) return value.length ? value.map(entry => WORDS[entry][lang]).join(', ') : WORDS.none[lang];
    if (typeof value === 'boolean') return (value ? WORDS.yes : WORDS.no)[lang];
    return WORDS[value]?.[lang] ?? String(value);
  });
}
/** War-council advantages brought by « L'atterrissage » (bible §5.10): known troops, known gear, written order. */
export const addedRecoveryIntelV188 = save => addedMissionRecordV188(save, 'story-recuperation')?.intel || [];
export const addedDepotApproachV188 = save => addedMissionRecordV188(save, 'story-route-depot')?.approach || null;
export const addedPressurePrimedV188 = save => addedMissionRecordV188(save, 'story-moyeu')?.pressurePrimed === true;

/** Gravity factor at a deck fraction for a spec with landings (1 elsewhere). */
export function addedGravityAtV188(spec, fraction) {
  let g = 1;
  for (const [from, factor] of spec?.gravity || []) if (fraction >= from) g = factor;
  return Math.max(ADDED_MISSION_RULES_V188.gravity.minimum, g);
}
/** One step of the observation detection meter (pure). */
export function stepDetectionV188(value, { inCone = false, crouched = false, dt = 0 } = {}) {
  const O = ADDED_MISSION_RULES_V188.observation;
  const next = inCone ? value + (crouched ? O.riseCrouched : O.rise) * dt : value - O.decay * dt;
  const clamped = Math.max(0, Math.min(O.spottedAt, next));
  return { value: clamped, spotted: clamped >= O.spottedAt };
}
