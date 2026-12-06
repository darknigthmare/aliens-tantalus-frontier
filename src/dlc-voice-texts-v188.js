// V188 — reviewed texts of the expedition voice layer (src/dlc-voice-v188.js), owner decisions of 2026-12-06.
//
// For each expedition:
//   - `voice`: production lines said in the universe's voice (version numbers, « adaptation non officielle »,
//     prototype or placeholder notes). `fr` replaces the French line; `en` the line once the game is in English.
//   - `credits`: the real fan-work notice, kept as one credits line (placed after `after`, or at the foot of the page).
//   - `en` / `enPatterns`: English for the expedition's title, menus, controls and HUD labels. Text not listed stays in
//     the expedition's own French (the remaining French-only text is listed in docs/development/AUDIT_CONTENU_V188.md).
//   - `englishTarget` / `frames` (language 'en'): the expedition's English copy (RM-5-b-3, dlc/expedition-english/,
//     scripts/build-expedition-english-v188.mjs), opened instead of the French page when the game is in English.
//   - `englishPage` (an expedition that is its own page, not framed): its French paths and its English copy.
// Titles of the franchise and its places are kept as published (Aliens, Hadley's Hope, Sevastopol, LV-178…).
const FAN = {
  avp: { fr: 'Crédits · œuvre de fan d’après Alien vs. Predator (2004), sans lien avec les ayants droit.', en: 'Credits · fan work after Alien vs. Predator (2004), not affiliated with the rights holders.' },
  isolation: { fr: 'Crédits · œuvre de fan d’après le jeu Alien: Isolation (2014), sans lien avec les ayants droit. Plans, graphismes et textes originaux ; ni voix ni musique du jeu.', en: 'Credits · fan work after the game Alien: Isolation (2014), not affiliated with the rights holders. Original maps, graphics and text; no voice or music from the game.' },
  aliens: { fr: 'Crédits · œuvre de fan d’après le film Aliens (1986), sans lien avec les ayants droit.', en: 'Credits · fan work after the film Aliens (1986), not affiliated with the rights holders.' },
  river: { fr: 'Crédits · œuvre de fan d’après le roman Aliens: Fleuve de la Douleur de Christopher Golden, sans lien avec les ayants droit.', en: 'Credits · fan work after the novel Aliens: River of Pain by Christopher Golden, not affiliated with the rights holders.' },
  covenant: { fr: 'Crédits · œuvre de fan d’après le film Alien: Covenant (2017), sans lien avec les ayants droit.', en: 'Credits · fan work after the film Alien: Covenant (2017), not affiliated with the rights holders.' },
  earth: { fr: 'Crédits · œuvre de fan d’après la saison 1 d’Alien: Earth, sans lien avec les ayants droit. Contient des révélations.', en: 'Credits · fan work after season 1 of Alien: Earth, not affiliated with the rights holders. Contains spoilers.' },
  hdo: { fr: 'Crédits · œuvre de fan d’après le roman Alien: Hors des ombres de Tim Lebbon, sans lien avec les ayants droit.', en: 'Credits · fan work after the novel Alien: Out of the Shadows by Tim Lebbon, not affiliated with the rights holders.' },
  mer: { fr: 'Crédits · œuvre de fan d’après le roman de James A. Moore, sans lien avec les ayants droit.', en: 'Credits · fan work after the novel by James A. Moore, not affiliated with the rights holders.' },
  blackout: { fr: 'Crédits · œuvre de fan d’après le jeu Alien: Blackout (2019), sans lien avec les ayants droit.', en: 'Credits · fan work after the game Alien: Blackout (2019), not affiliated with the rights holders.' }
};
const RETURN = { 'Retour au Tantalus': 'Back to the Tantalus', '← Retour au Tantalus': '← Back to the Tantalus', 'Plein écran': 'Full screen', 'Ouvrir le jeu seul': 'Open the game alone', 'Navigation du DLC': 'Expedition navigation' };

export const EXPEDITION_VOICE_TEXTS_V188 = Object.freeze({
  'avp-2004': {
    frameTitle: { fr: 'AVP — Sous la glace · Tantalus Frontier', en: 'AVP — Under the ice · Tantalus Frontier' },
    // RM-5-b-3: the English copy; `host=tantalus` keeps the hosted behaviour (return button) off its reviewed path.
    englishTarget: '/dlc/expedition-english/avp-2004/index.html?host=tantalus',
    voice: [
      { from: 'v0.11 · LES LIEUX ET LEURS TRACES', fr: 'CARNET DE BOUVETØYA · LES LIEUX ET LEURS TRACES', en: 'BOUVETØYA LOGBOOK · PLACES AND THEIR TRACES' },
      { from: 'ADAPTATION NON OFFICIELLE · AVP (2004)', fr: FAN.avp.fr, en: FAN.avp.en }
    ],
    en: { ...RETURN, 'Sous la glace': 'Under the ice', 'Le temple n’attendait pas des explorateurs.': 'The temple was not waiting for explorers.',
      'Bouvetøya, 2004. Une équipe descend sous la glace.': 'Bouvetøya, 2004. A team goes down under the ice.', 'Les armes sont déjà là. Les chasseurs arrivent.': 'The weapons are already there. The hunters are coming.',
      'Expédition': 'Expedition', 'Carnet 01': 'Logbook 01', 'Carnet 02': 'Logbook 02', 'Carnet 03': 'Logbook 03', 'Difficulté': 'Difficulty', 'Survie': 'Survival',
      'Commencer l’expédition': 'Start the expedition', 'Reprendre le carnet': 'Resume the logbook', 'Réglages et commandes': 'Settings and controls',
      'Aucune progression dans ce carnet.': 'No progress in this logbook.', 'DISCRÈTE': 'QUIET', 'LAMPE ALLUMÉE · L': 'LAMP ON · L', 'Retour à l’expédition': 'Back to the expedition' }
  },
  'alien-isolation': {
    // RM-5-b-3: in English the wrapper opens the English copy of the served game page (same code, same save).
    frames: [{ selector: '#isolation-game', language: 'en', src: '/dlc/expedition-english/alien-isolation/game.html' },
      { selector: 'a[href="./game.html"]', language: 'en', attribute: 'href', href: '/dlc/expedition-english/alien-isolation/game.html' }],
    frameTitle: { fr: 'Alien: Isolation — Tantalus Frontier', en: 'Alien: Isolation — Tantalus Frontier' },
    voice: [
      { from: 'PROTOTYPE 0.8.0 · UNE STATION, DES CHEMINS', fr: 'SEVASTOPOL · UNE STATION, DES CHEMINS', en: 'SEVASTOPOL · ONE STATION, MANY PATHS' },
      { from: /^Adaptation condensée non officielle du jeu de 2014\.[\s\S]*$/, fr: `Survivants à escorter, refuges locaux, alarmes et traque des humains. Oxygène, sas et lancers conservés. Sauvegarde locale séparée : la campagne du Tantalus n’est pas touchée. ${FAN.isolation.fr}`,
        en: `Survivors to escort, local refuges, alarms and hunting humans. Oxygen, airlocks and throws kept. A separate local save: the Tantalus campaign is not touched. ${FAN.isolation.en}` },
      { from: 'ALIENS: TANTALUS FRONTIER / EXTENSION AUTONOME', fr: 'ALIENS: TANTALUS FRONTIER / SEVASTOPOL', en: 'ALIENS: TANTALUS FRONTIER / SEVASTOPOL' },
      { from: /^(Le sas s’est ouvert\. La station n’est plus qu’un éclat derrière Amanda\. Une lumière traverse son champ de vision) — cette adaptation s’arrête sans transformer cet instant en retour assuré\.$/, fr: '$1 — et rien ne promet encore le retour.',
        en: 'The airlock has opened. The station is only a glint behind Amanda. A light crosses her field of vision — and nothing yet promises a way home.' }
    ],
    en: { ...RETURN, 'Sevastopol · Dernière transmission': 'Sevastopol · Last transmission', 'Alien: Isolation · Sevastopol — Dernière transmission': 'Alien: Isolation · Sevastopol — Last transmission',
      'Retrouver une trace de sa mère. Traverser une station qui se referme. Amanda n’est pas là pour combattre une armée : chaque porte ouverte doit lui laisser un moyen de repartir.': 'Find a trace of her mother. Cross a station that is closing in. Amanda is not there to fight an army: every door she opens must leave her a way out.',
      'COMMENCER LA TRAVERSÉE': 'BEGIN THE CROSSING', 'REPRENDRE': 'RESUME', 'COMMANDES': 'CONTROLS', 'Difficulté': 'Difficulty', 'Récit': 'Story', 'Survie': 'Survival', 'Cauchemar': 'Nightmare',
      'Son synthétisé': 'Synthesised sound', 'FERMER · ÉCHAP': 'CLOSE · ESC', 'CARTE · M': 'MAP · M', 'ÉQUIPEMENT · I': 'GEAR · I', 'CODEX · O': 'CODEX · O', 'LIAISONS · J': 'LINKS · J',
      'ZQSD / WASD / FLÈCHES : MARCHER · C : ACCROUPI · MAJ : COURIR · E : INTERAGIR · R : DÉTECTEUR · K : SON · Y : PILE · TAB : ROUE · I : FABRICATION': 'ZQSD / WASD / ARROWS: WALK · C: CROUCH · SHIFT: RUN · E: INTERACT · R: TRACKER · K: SOUND · Y: BATTERY · TAB: WHEEL · I: CRAFTING',
      'SYNTONISEUR DE SÉCURITÉ': 'SECURITY TUNER', 'REPRODUIRE LA SÉQUENCE · LE TEMPS CONTINUE': 'REPEAT THE SEQUENCE · TIME KEEPS RUNNING', 'ANNULER': 'CANCEL', 'SIGNAL PERDU': 'SIGNAL LOST',
      'VOUS N’ÊTES': 'YOU ARE', 'PAS SEULE.': 'NOT ALONE.', 'Évitez la course près des conduits. Un casier n’est sûr que si personne ne vous a vue entrer. Le détecteur indique une présence, pas une route sans danger.': 'Do not run near the ducts. A locker is only safe if no one saw you go in. The tracker shows a presence, not a safe route.',
      'REPRENDRE À LA SAUVEGARDE': 'RESUME FROM THE SAVE', 'MENU PRINCIPAL': 'MAIN MENU', 'DERNIÈRE TRANSMISSION': 'LAST TRANSMISSION', 'UNE LUMIÈRE': 'A LIGHT', 'DANS LE VIDE.': 'IN THE VOID.',
      'OUVRIR LE CODEX': 'OPEN THE CODEX', 'RETOURNER AU MENU': 'BACK TO THE MENU',
      // Values the English copy keeps because the game compares them (sound captions, a panel key) and the visual pack adapter.
      'À GAUCHE': 'LEFT', 'À DROITE': 'RIGHT', 'PAS LOURDS': 'HEAVY FOOTSTEPS', 'PAS MÉCANIQUES': 'MECHANICAL FOOTSTEPS', 'PAS RAPIDES': 'QUICK FOOTSTEPS', 'SAS / PRESSION': 'AIRLOCK / PRESSURE', 'SOUVENIR': 'MEMORY',
      'Détecteur de mouvements': 'Motion tracker', 'Lampe torche': 'Torch', 'Syntoniseur de sécurité': 'Security tuner', 'Lance-flammes': 'Flamethrower', 'Équipement acquis': 'Equipment acquired' }
  },
  'aliens-1986': {
    // RM-5-b-3: in English the wrapper opens the English copy of the served page (same code, same save).
    frames: [{ selector: '#aliens1986-game', language: 'en', src: '/dlc/expedition-english/aliens-1986/game.html' },
      { selector: 'a[href="./game.html"]', language: 'en', attribute: 'href', href: '/dlc/expedition-english/aliens-1986/game.html' }],
    voice: [
      { from: 'V114 · BRANCHE AUTONOME', fr: 'HADLEY’S HOPE · OPÉRATION DE SAUVETAGE', en: 'HADLEY’S HOPE · RESCUE OPERATION' },
      { from: 'ADAPTATION NON OFFICIELLE', fr: FAN.aliens.fr, en: FAN.aliens.en },
      { from: 'Aliens — Lieux et identités / V114', fr: 'Aliens — Lieux et identités', en: 'Aliens — Places and identities' },
      { from: 'Garder la fidélité mesurable, sans masquer les manques.', fr: 'Tenir la colonie, pièce par pièce, sans laisser personne derrière.', en: 'Hold the colony, room by room, and leave no one behind.' },
      { from: /^(X désigne un poste visible[\s\S]*?)Adaptation de validation : ni campagne filmique complète, ni assets définitifs, ni raccord au jeu natif\.$/, fr: '$1', en: '$1' },
      { from: 'GÉNIE / V110', fr: 'GÉNIE', en: 'ENGINEERING' }
    ],
    en: { ...RETURN, 'LIEUX ET IDENTITÉS': 'PLACES AND IDENTITIES', 'Reconnaître les lieux et les personnages.': 'Recognise the places and the people.', 'Relier les portes à leur architecture.': 'Tie every door to its architecture.',
      'OPÉRATION LOCALE · PARCOURS ORDONNÉ': 'LOCAL OPERATION · ORDERED ROUTE', 'ENGAGER LE PARCOURS →': 'BEGIN THE ROUTE →', 'Reprendre un point enregistré': 'Resume a saved point', 'Lire les commandes': 'Read the controls',
      'Progression indépendante · Aucun score de campagne attribué.': 'Independent progress · No campaign score awarded.', 'VIE': 'HEALTH', 'MUNITIONS': 'AMMO', 'Carte · M': 'Map · M', 'Archives': 'Archives', 'Fidélité': 'References', 'Pause': 'Pause',
      'CALME LOCAL': 'LOCAL CALM', 'Aucune mesure récente': 'No recent reading', 'LAMPES NOMINALES': 'LAMPS NOMINAL', 'Détecter · T': 'Track · T', 'Normal · V': 'Normal · V', 'Sas liaison · R': 'Link airlock · R', 'Torche ON · L': 'Torch ON · L',
      'Éclairage · K': 'Lighting · K', 'RÉSERVES DE TERRAIN': 'FIELD STORES', 'Ravitailler · B': 'Resupply · B', 'Soigner · I': 'Heal · I', 'Sentinelle · Y': 'Sentry · Y', 'Armes · F2': 'Weapons · F2', 'Génie →': 'Engineering →',
      'Ressources finies ; F2 retourne aux réserves.': 'Finite resources; F2 goes back to the stores.', '← Réserves': '← Stores', 'Reconnaître la maintenance': 'Survey the maintenance', 'Renforcer · O': 'Reinforce · O', 'Découper · U': 'Cut · U', 'Réparer': 'Repair' },
    enPatterns: [[/^Balise (\d+) · P$/, 'Beacon $1 · P'], [/^(\d+) lots · (\d+) soins · (\d+) cartouches$/, '$1 lots · $2 med · $3 rounds'], [/^(\d+) plaque\(s\)$/, '$1 plate(s)']]
  },
  'fleuve-de-la-douleur': {
    // RM-5-b-3: in English the wrapper opens the English copy of the served game page (same code, same save).
    frames: [{ selector: '#river-of-pain-game', language: 'en', src: '/dlc/expedition-english/fleuve-de-la-douleur/JOUER.html' },
      { selector: 'a[href="/dlc/fleuve-de-la-douleur/visual-v1/JOUER.html"]', language: 'en', attribute: 'href', href: '/dlc/expedition-english/fleuve-de-la-douleur/JOUER.html' }],
    voice: [
      { from: 'VERSION JOUABLE 0.9', fr: 'ARCHIVES MIRE', en: 'MIRE ARCHIVES' },
      // The return label sits in a flex control, where a plain trailing space collapses (« REVENIR ÀTANTALUS »): a no-break space keeps the words apart.
      { from: 'REVENIR À', fr: 'REVENIR AU\u00a0', en: 'BACK TO THE\u00a0' },
      { from: 'PROJET DE FAN NON OFFICIEL', fr: FAN.river.fr, en: FAN.river.en },
      { from: 'À PROPOS DE CETTE RECONSTITUTION', fr: 'À PROPOS DE CES ARCHIVES', en: 'ABOUT THESE ARCHIVES' },
      { from: 'Version d’origine', fr: 'Colonie seule', en: 'Colony alone' },
      { from: 'Ouvrir la version d’origine dans le jeu', fr: 'Ouvrir la colonie seule dans le cadre du jeu', en: 'Open the colony alone in the game frame' }
    ],
    en: { ...RETURN, 'Retour au menu principal de Tantalus': 'Back to the Tantalus main menu', 'Aller au jeu': 'Go to the game', 'Chargement de la colonie…': 'Loading the colony…', 'Ouvrir le jeu directement': 'Open the game directly',
      'F6 ramène le clavier au bouton de retour. Échap ouvre la pause du jeu. Cette campagne conserve sa propre sauvegarde.': 'F6 brings the keyboard back to the return button. Escape opens the game pause. This campaign keeps its own save.',
      'Fleuve de la Douleur': 'River of Pain', 'FLEUVE': 'RIVER', 'DE LA DOULEUR': 'OF PAIN', 'Avant le silence, il y avait une ville.': 'Before the silence, there was a town.',
      'Hadley’s Hope. Quatre regards sur les dernières lumières d’une colonie. Explorez les blocs habités, gardez les voies de repli ouvertes et trouvez refuge dans les conduits.': 'Hadley’s Hope. Four views of a colony’s last lights. Explore the living blocks, keep the ways back open and find refuge in the ducts.',
      'VUE': 'VIEW', '2D avec profondeur': '2D with depth', '2D latérale': 'Side-on 2D', 'DIFFICULTÉ': 'DIFFICULTY', 'Récit': 'Story', 'Survie': 'Survival', 'Cauchemar': 'Nightmare', 'REPRENDRE': 'RESUME',
      'ENTRER DANS HADLEY’S HOPE': 'ENTER HADLEY’S HOPE', 'CHARGER UN FICHIER': 'LOAD A FILE', 'PLAN': 'MAP', 'SEUILS': 'THRESHOLDS', 'ÉQUIPEMENT': 'GEAR', 'DÉTOURS': 'DETOURS', 'COLONIE': 'COLONY', 'CARNET': 'LOGBOOK',
      'SOINS': 'MED', 'FUSÉE': 'FLARE', 'RECHARGER': 'RELOAD', 'MOUVEMENT': 'MOTION', 'PIÈCE COURANTE': 'CURRENT ROOM', 'T · METTRE EN VEILLE': 'T · STANDBY', 'DISCRET': 'QUIET', 'BAS': 'DOWN', 'TIR': 'FIRE', 'UTILISER': 'USE',
      'Q D / ← → Marcher': 'Q D / ← → Walk', 'Z S / ↑ ↓ Profondeur': 'Z S / ↑ ↓ Depth', 'C Se baisser': 'C Crouch', 'MAJ Courir': 'SHIFT Run', 'F Tirer · ESPACE + directions Viser': 'F Fire · SPACE + directions Aim', 'E Utiliser': 'E Use',
      'B Souder': 'B Weld', 'I Équipement': 'I Gear', 'L Lampe': 'L Lamp', 'G Cachette': 'G Hiding place', 'ENTRÉE Dispositifs locaux · 4 Gaines · 5 Tracteur': 'ENTER Local devices · 4 Ducts · 5 Tractor', 'N · ÉCOUTER': 'N · LISTEN',
      'Ce jeu nécessite JavaScript.': 'This game needs JavaScript.' }
  },
  covenant: {
    englishTarget: '/dlc/expedition-english/covenant/index.html?from=tantalus',
    frameTitle: { fr: 'Alien: Covenant — Le paradis perdu', en: 'Alien: Covenant — Paradise lost' },
    voice: [
      { from: 'Campagne de fan non officielle · version 0.14.0 · Les lieux et les visages', fr: FAN.covenant.fr, en: FAN.covenant.en },
      { from: 'Registre de fidélité · 315 références', fr: 'Registre de bord · 315 références', en: 'Ship’s register · 315 references' }
    ],
    en: { ...RETURN, 'Alien: Covenant — Le paradis perdu': 'Alien: Covenant — Paradise lost', 'Chambre d’hypersommeil': 'Hypersleep chamber', 'Références': 'References', 'Quitter le souvenir': 'Leave the memory', 'Carte': 'Map', 'Dossiers': 'Files',
      'ARCHIVES MIRE': 'MIRE ARCHIVES', 'Le paradis': 'Paradise', 'perdu.': 'lost.', 'Une voix humaine. Un monde silencieux.': 'A human voice. A silent world.', 'Et un hôte qui attendait depuis longtemps.': 'And a host that had waited a long time.',
      'Commencer l’expédition': 'Start the expedition', 'Reprendre l’archive': 'Resume the archive', 'Importer une archive': 'Import an archive', 'Souvenir d’activation · pièce blanche': 'Activation memory · white room',
      'EXPÉDITION': 'EXPEDITION', 'Exploration': 'Exploration', 'Survie': 'Survival', 'Équipage vulnérable': 'Vulnerable crew', '12 chapitres · 56 lieux reliés + 1 souvenir séparé': '12 chapters · 56 linked places + 1 separate memory',
      'EN ROUTE VERS ORIGAE-6': 'BOUND FOR ORIGAE-6', 'Écouter, observer, garder ses distances.': 'Listen, watch, keep your distance.', 'Souris : visée libre · F : tir': 'Mouse: free aim · F: fire', 'Parler': 'Talk', 'Relever': 'Survey',
      'Écarter': 'Push aside', 'Réseau': 'Network', 'Manutention': 'Handling', 'Détecteur': 'Tracker', 'Carnet': 'Logbook', 'ATMOSPHÈRE · LE JEU CONTINUE': 'ATMOSPHERE · THE GAME GOES ON', 'Ranger': 'Put away', 'ÉTAT': 'CONDITION',
      'SOUFFLE': 'BREATH', 'Arme': 'Weapon', 'ÉQUIPEMENT': 'GEAR', 'Non armée': 'Unarmed', 'RISQUE BIOLOGIQUE': 'BIOHAZARD', 'SOINS': 'MED', 'LEURRES': 'LURES', 'LAMPE': 'LAMP', 'PORTE': 'DOOR', 'ABRI': 'COVER',
      'Pas feutrés': 'Soft steps', 'Approchez-vous d’un repère.': 'Move close to a marker.', 'Flèches / ZQSD · E agir · Espace franchir · Maj courir · Ctrl discret · F tirer · R recharger': 'Arrows / ZQSD · E act · Space vault · Shift run · Ctrl quiet · F fire · R reload',
      'Film cinéma': 'Theatrical film', 'non couvert': 'not covered' }
  },
  'alien-earth': {
    englishPage: { from: ['/dlc/alien-earth/v12/', '/dlc/alien-earth/v12/index.html'], to: '/dlc/expedition-english/alien-earth/index.html' },
    voice: [
      { from: 'Adaptation non officielle de la saison 1 · contient des révélations.', fr: FAN.earth.fr, en: FAN.earth.en },
      { from: 'Dialogues et plans originaux. Version 12.0.0 · Les enfants de Neverland.', fr: 'Dialogues et plans originaux · Les enfants de Neverland.', en: 'Original dialogue and maps · The children of Neverland.' },
      { from: 'Alien: Earth — Les enfants de Neverland · V12', fr: 'Alien: Earth — Les enfants de Neverland', en: 'Alien: Earth — The children of Neverland' },
      { from: 'TANTALUS FRONTIER · CAMPAGNE ADDITIONNELLE', fr: 'TANTALUS FRONTIER · ARCHIVES PRODIGY', en: 'TANTALUS FRONTIER · PRODIGY ARCHIVES' }
    ],
    en: { ...RETURN, 'Les enfants de Neverland': 'The children of Neverland', 'Un nouveau corps. Une île qui se croit à l’abri.': 'A new body. An island that thinks it is safe.', 'Et quelque chose qui n’aurait jamais dû arriver jusqu’ici.': 'And something that should never have come this far.',
      'Continuer la campagne': 'Continue the campaign', 'Commencer': 'Begin', 'Les huit chapitres': 'The eight chapters', 'Dossiers de Neverland': 'Neverland files', 'Lieux, silhouettes & références': 'Places, silhouettes & references', 'Options & commandes': 'Options & controls',
      'Nouvelle campagne': 'New campaign', 'Importer une sauvegarde': 'Import a save', 'Clavier et commandes tactiles.': 'Keyboard and touch controls.', 'Carte': 'Map', 'Référence': 'Reference', 'Dossiers': 'Files', 'Sac': 'Bag', 'Sondes': 'Probes', 'Journal': 'Journal',
      'Une seconde naissance': 'A second birth', 'SAISON 1': 'SEASON 1', 'Q/D · Z/S · E interagir': 'Q/D · Z/S · E interact', 'Ouvrir le menu': 'Open the menu', 'Intégrité': 'Integrity', 'Énergie': 'Energy', 'Gauche': 'Left', 'Droite': 'Right', 'Arrière': 'Back', 'Avant': 'Forward',
      'Interagir': 'Interact', 'Repousser': 'Push back', 'Tirer': 'Fire', 'Balise sonore': 'Sound beacon', 'Rassurer': 'Reassure', 'Ce jeu nécessite JavaScript.': 'This game needs JavaScript.' }
  },
  'hors-des-ombres': {
    // RM-5-b-3: in English the frame opens the English copy of the page and its modules (same code, same save).
    englishTarget: '/dlc/expedition-english/hors-des-ombres/index.html',
    frameTitle: { fr: 'Alien — Hors des ombres', en: 'Alien — Out of the Shadows' },
    voice: [
      { from: 'V0.10 · LE MARION, PIÈCE PAR PIÈCE', fr: 'LE MARION, PIÈCE PAR PIÈCE', en: 'THE MARION, ROOM BY ROOM' },
      { from: 'UNE ADAPTATION NON OFFICIELLE DE L’ŒUVRE DE TIM LEBBON', fr: FAN.hdo.fr, en: FAN.hdo.en },
      { from: 'Alien — Hors des ombres · Le Marion, pièce par pièce', fr: 'Alien — Hors des ombres', en: 'Alien — Out of the Shadows' }
    ],
    // RM-7-c: the title's own exit action (it saves the chronicle, then returns to the Tantalus).
    titleReturn: { container: '.oth-title-actions', fr: 'Retour au Tantalus', en: 'Back to the Tantalus', attributes: { 'data-action': 'exit', class: 'title-return-tantalus' } },
    en: { ...RETURN, 'Menu de la chronique': 'Chronicle menu', 'CHRONIQUE DU MARION · LV-178': 'CHRONICLE OF THE MARION · LV-178', 'HORS': 'OUT OF', 'DES OMBRES': 'THE SHADOWS', 'LA SORTIE DES PROFONDEURS': 'OUT OF THE DEPTHS',
      'Le secours est arrivé.': 'Help has arrived.', 'Ce n’est pas forcément une bonne nouvelle.': 'That is not necessarily good news.', 'Reprendre la chronique': 'Resume the chronicle', 'Entrer dans le Marion': 'Enter the Marion',
      'Chapitres & séquences': 'Chapters & sequences', 'Revenir à la campagne': 'Back to the campaign', 'Commandes & réglages': 'Controls & settings', 'Nouvelle chronique': 'New chronicle', 'Reprendre la répétition': 'Resume the rehearsal',
      'ORBITE DE LV-178': 'LV-178 ORBIT', 'RELAIS LOCAL SEULEMENT': 'LOCAL RELAY ONLY', 'TANTALUS FRONTIER / ARCHIVES': 'TANTALUS FRONTIER / ARCHIVES' }
  },
  'mer-des-chagrins': {
    // RM-5-b-3: in English the hub's three entries open the English copies of the served pages (same code, same save);
    // the field copy download stays the French file.
    frames: [{ selector: 'a[href="sea-of-sorrows-visual/"]', language: 'en', attribute: 'href', href: '/dlc/expedition-english/mer-des-chagrins/index.html' },
      { selector: 'a[href="sea-of-sorrows-visual/galerie.html"]', language: 'en', attribute: 'href', href: '/dlc/expedition-english/mer-des-chagrins/galerie.html' },
      { selector: 'a[href="sea-of-sorrows/"]', language: 'en', attribute: 'href', href: '/dlc/expedition-english/mer-des-chagrins/premier-releve.html' }],
    voice: [
      { from: 'Adaptation non officielle du roman de James A. Moore.', fr: FAN.mer.fr, en: FAN.mer.en },
      { from: 'Version de travail 0.10.0 · Sauvegarde indépendante.', fr: 'Sauvegarde propre à la traversée.', en: 'This crossing keeps its own save.' },
      { from: 'Édition visuelle 0.10.5 · Campagne 0.10.0.', fr: 'Relevés visuels de New Galveston.', en: 'Visual survey of New Galveston.' },
      { from: 'ALIEN — La Mer des Chagrins · Édition visuelle', fr: 'ALIEN — La Mer des Chagrins', en: 'ALIEN — Sea of Sorrows' },
      { from: /^(.*)fidélité 1:1 non certifiée(.*)$/, fr: '$1relevés d’après les sources citées$2', en: '$1survey after the cited sources$2' }
    ],
    en: { ...RETURN, 'ALIEN — La Mer des Chagrins': 'ALIEN — Sea of Sorrows', 'LA MER': 'SEA', 'DES CHAGRINS': 'OF SORROWS', 'UNE EXPÉDITION SOUS LES SABLES DE NEW GALVESTON': 'AN EXPEDITION UNDER THE SANDS OF NEW GALVESTON',
      'Vous percevez leur présence.': 'You sense their presence.', 'Elles reconnaissent la vôtre.': 'They recognise yours.', 'Reprendre': 'Resume', 'Points de repli': 'Fallback points', 'Nouvelle traversée': 'New crossing', 'Réglages de terrain': 'Field settings',
      'Fidélité et sources': 'References and sources', 'Commandes et mission': 'Controls and mission', 'Expérience': 'Experience', 'Exploration': 'Exploration', 'Survie': 'Survival', 'Oppression': 'Oppression', 'Présentation': 'Presentation', 'Hybride': 'Hybrid', 'Latérale': 'Side-on',
      'Ambiance sonore': 'Ambient sound', 'Mouvements réduits': 'Reduced motion', 'Contraste renforcé': 'Higher contrast', 'Éclairage': 'Lighting', 'CLAVIER / SOURIS': 'KEYBOARD / MOUSE', 'Manette': 'Gamepad', 'RAPPORT D’INSPECTION // LV–178': 'INSPECTION REPORT // LV–178',
      'Le sous-sol n’est pas vide.': 'The ground below is not empty.', 'LE SOUS-SOL N’EST PAS VIDE.': 'THE GROUND BELOW IS NOT EMPTY.', 'LES SEUILS DE LA MÉMOIRE': 'THE THRESHOLDS OF MEMORY', 'EXPÉDITION': 'EXPEDITION', 'Carte': 'Map', 'PAUSE TACTIQUE': 'TACTICAL PAUSE', 'Les bons gestes.': 'The right moves.', 'Équipe': 'Team', 'Matériel': 'Equipment',
      'Lecture': 'Reading', 'COMPTE RENDU': 'REPORT', 'Continuer': 'Continue', 'Poste de contrôle': 'Control post', 'État': 'Condition', 'Filtre': 'Filter', 'Souffle': 'Breath', 'Pression': 'Pressure', 'Tactique': 'Tactics', 'Équipement': 'Equipment', 'Dossiers': 'Files',
      'La mer noire': 'The black sea', 'Le carottier': 'The core drill', 'Relever le carottier': 'Raise the core drill', 'Flèches / ZQSD : avancer · E : interagir': 'Arrows / ZQSD: move · E: interact', 'DÉTECTEUR ABSENT': 'NO TRACKER', 'LAMPE ON': 'LAMP ON', 'Équipement civil': 'Civilian equipment',
      'LAMPE / RADIO': 'LAMP / RADIO', 'Espace : se concentrer': 'Space: focus', 'SAUVEGARDE LOCALE': 'LOCAL SAVE', 'Interagir': 'Interact', 'Tirer': 'Fire', 'Cloison': 'Bulkhead', 'Empathie': 'Empathy', 'Sauvegarde indépendante ·': 'Independent save ·', 'Expéditions': 'Expeditions',
      'Flèches / stick : choisir · Entrée / Croix / A : valider': 'Arrows / stick: choose · Enter / Cross / A: confirm', 'R1 / RB : onglet · O / Échap / Rond / B : fermer': 'R1 / RB: tab · O / Escape / Circle / B: close' }
  },
  'alien-blackout': {
    frameTitle: { fr: 'Alien: Blackout — Tantalus Frontier', en: 'Alien: Blackout — Tantalus Frontier' },
    // RM-7-b: in English the wrapper opens the translated page (built from the reviewed one, same save key).
    frames: [{ selector: '#alien-blackout-game', language: 'en', src: '/dlc/expedition-voice/alien-blackout-en.html' }],
    voice: [
      { from: 'ADAPTATION NON OFFICIELLE · v0.7.0 · ART VECTORIEL PROVISOIRE', fr: FAN.blackout.fr, en: FAN.blackout.en },
      { from: /^(Sept réseaux distincts, 56 pièces et 21 interventions annexes \(dont sept maintenances\)\. Les circuits marqués \+ sur la carte offrent une recharge ou une isolation temporaire des gaines\.) Plans, objectifs et dialogues originaux : ce prototype autonome n’est pas un portage 1:1 du jeu mobile, ni une fusion au moteur Tantalus\.( Les pertes persistent entre secteurs ; recommencer restaure les effectifs et les ressources d’entrée du secteur\.)$/, fr: '$1$2' },
      { from: 'F9 ouvre une inspection de développement explicitement marquée, hors progression. Aucun test ne démontre une adaptation graphique officielle ou l’intégration native à Tantalus.', fr: 'F9 ouvre une vue d’inspection explicitement marquée, hors progression.' },
      { from: 'Fan work, not affiliated with the rights holders. The expedition is presented in French; its save is its own.', fr: 'Fan work, not affiliated with the rights holders. The expedition’s save is its own.', en: 'Fan work, not affiliated with the rights holders. The expedition’s save is its own.' }
    ],
    en: { 'Navigation de l’expédition': 'Expedition navigation' }
  }
});
