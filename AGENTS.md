# Développement d’Aliens: Tantalus Frontier

## Point de départ

Lire [le guide gamedev du projet](docs/development/GAMEDEV_GUIDANCE.md), puis seulement la section utile au chantier. Ce guide adapte une sélection d’awesome-gamedev-agent-skills au moteur existant. Les demandes explicites du propriétaire priment sur ces conventions.

- Identifier la branche, le commit et les changements en cours avant une modification.
- Conserver le moteur navigateur JavaScript en modules ES et son rendu Canvas 2D. Les exemples d’autres moteurs servent à comprendre un concept ; les API doivent venir du code du projet.
- Partir de `src/app.js` : les missions importent `GameEngine` depuis `src/game-production-runtime.js`. Suivre la chaîne et ses mixins jusqu’au comportement concerné. Préserver leurs gardes, leur cycle de vie et leur ordre de composition.
- Un suffixe `v126`, `v143` ou `v165` identifie un module, pas nécessairement la version publique ni son obsolescence. Vérifier les imports et les métadonnées de release.

## Choisir les guides utiles

Le guide local contient des liens vers une révision précise du catalogue. Charger le minimum pertinent :

| Travail | Référence principale |
| --- | --- |
| Sprites, costumes, pièces du corps, animation | `create-game-assets` |
| Décisions et déplacements ennemis | `game-ai` |
| Salles, portes, parcours, Frontier Forge | `level-design` |
| Tir, impacts, recul, retours visuels et sonores | `game-feel` |
| Persistance, reprise, migrations | `save-systems` |
| Fluidité, mémoire, scènes chargées | `performance-optimization` |

Lire les références approfondies uniquement si la tâche en a besoin. Si une source externe est inaccessible, utiliser le cadre local et les interfaces vérifiées du projet ; signaler l’incertitude précise.

## Level Design Master

Pour toute conception, refonte ou revue de niveau, de rencontre ou de placement, compléter `level-design` avec [Level Design Master](https://github.com/darknigthmare/Skills-LevelDesignMaster/blob/main/.agents/skills/level-design-master/SKILL.md). Au début de la tâche, relever le SHA de `main` du dépôt central, lire le guide et les ressources utiles à cette même révision et indiquer le SHA utilisé. Respecter les consignes locales, inspecter les outils avant exécution et garder les données du jeu dans le projet.

Vérifier le trajet direct et la découverte, les passages avec et sans capacités, les quantités d’objets et d’ennemis par secteur, les replis et les reprises. Si la révision est inaccessible, le signaler et utiliser le guide local. Séparer observations en jeu et estimations.

## Règles d’intégration

- Relier les ajouts aux systèmes existants de contenu, chargement, jeu, interface et persistance. Un prototype autonome reste un prototype tant que ces raccordements ne sont pas faits.
- Préserver les identifiants de contenu et les sauvegardes existantes. Distinguer campagne, reprise de mission, espace de travail Forge et checkpoints de playtest.
- Pour le personnage, vérifier mission et hub, attaches des pièces, ligne des pieds, proportions, transparence et transitions animées.
- Pour un ennemi, vérifier son admissibilité et son comportement spécialisé avant d’appliquer une logique commune. Documenter les capacités et références propres à sa caste.
- Pour un niveau, vérifier accès logique, passage physique, points d’arrivée, aller-retour et reprise. Une porte doit correspondre à l’architecture visible et à une interaction accessible.
- Référencer les sources franchise utilisées. Distinguer apparence documentée, adaptation du projet et élément à définir ; une génération d’image ne certifie pas une fidélité « 1:1 ».
- Maintenir les informations techniques dans la documentation et les outils de développement. Les écrans du joueur doivent garder une présentation cohérente avec l’univers.
- Pour les performances, comparer la même scène et la même configuration avant/après ; ne pas annoncer un gain sans mesure.

## Validation et livraison

- Utiliser les scripts réellement déclarés dans `package.json` ; Node 22 ou supérieur est requis par le projet.
- Commencer par les tests du système touché et un parcours représentatif. Élargir aux suites partagées et aux contrôles de distribution lorsque le risque ou la CI l’exige.
- `npm run test:all` regroupe les suites Node déclarées. Les QA navigateur, `check`, `build` et `check:built` restent des contrôles distincts.
- Déclarer les fixtures et les injections utilisées. Une capture de rendu ne remplace pas un parcours ; une commande disponible ne signifie pas qu’elle a réussi.
- Pour les changements purement documentaires, vérifier les chemins, les commandes et l’admission des fichiers. Ne pas ajouter une batterie de tests gameplay sans risque correspondant.
- Les documents de développement restent des fichiers source. Toute nouvelle admission doit être précise et préserver leur exclusion du build public.
- Dans la PR, expliquer le problème, le comportement obtenu, les vérifications réellement exécutées et les limites restantes. Mettre à jour le suivi existant concerné sans déclarer terminé un contenu seulement listé ou généré.

<!-- BEGIN:shared-ai-tooling -->
## Outils de développement du jeu (spec 012)

- Lanceur de scènes caché. En développement : `npm run dev`, puis `/devtools/` (ou `/dev`). Dans le build public (décision du propriétaire du 2026-11-23) : `/<chemin>/`, où `<chemin>` vaut `dev-pages` par défaut et se change au build par la variable `ATF_DEV_TOOLS_PATH` (un segment de 8 à 64 caractères `a-z`, `0-9`, `-`), par exemple dans les variables d'environnement de l'hébergeur, sans la consigner dans le dépôt. L'adresse s'écrit en minuscules : `/dev-pages/`. `/Dev-Pages/` n'est pas servi (dossier publié en minuscules, hébergement statique sensible à la casse ; aucune redirection n'est déclarée).
- « Caché » veut dire discret, pas protégé : aucun contrôle d'accès. Aucun écran joueur n'y mène, la page est en `noindex`, le nom du dossier n'apparaît dans aucun fichier publié hors de ce dossier (ni `index.html`, ni `sw.js`, ni `build-info.json`), mais toute personne qui connaît ou devine l'adresse l'ouvre. Ne rien y mettre de secret.
- Chaque entrée construit une sauvegarde cohérente (`devtools/dev-fixtures-v188.js` : règles du jeu, `migrateSave`, `inspectSaveSlotV78`, injections déclarées) et ouvre `/?atf-dev=v188`. L'isolation est côté client : le premier script de `index.html` (ajouté par le build et par le serveur de développement, `scripts/build-dev-tools-v188.mjs`) teste la requête exacte et, seulement dans ce cas, remplace `localStorage` par un stockage de l'onglet et retire `indexedDB` avant tout script du jeu ; le profil réel n'est ni lu ni écrit. Sans la requête, le jeu ne fait qu'un test d'expression régulière. Le panneau DEV (options, surcouches, pause, image par image, sortie) se replie en une barre ; sur téléphone il démarre replié.
- Stand de tir : entrée « Stand de tir » ; mission réelle relancée par `engine.start` avec l'arme, l'équipement et les cibles choisis ; mesures et réglages exportés en diff JSON pour revue (`__ATF_DEV_V188__.range`).
- Distribution : les fichiers de `devtools/` sont des chemins de distribution approuvés, copiés sous le dossier caché et hors du précache du service worker ; `scripts/`, `specs/` et `docs/` restent en source seulement (`scripts/verify-public-release-v86.mjs`, `check:built`). Ne jamais relier le lanceur à un écran joueur. Contrôles : `node --test scripts/verify-dev-tools-v188.mjs` ; après `npm run build`, `npm run qa:dev-tools:built:v188 -- <sortie>` (Chromium sur le build servi en statique, profil sentinelle). Détails : `specs/012-outils-dev/plan.md`.

## Outils de développement IA

Ce dépôt peut utiliser [Spec Kit](https://github.com/github/spec-kit),
[Superpowers](https://github.com/obra/superpowers) et, avec Claude Code,
[Claude Code Game Studios](https://github.com/Donchitos/Claude-Code-Game-Studios).

Lire le [guide d'intégration](.ai-tools/README.md) et les
[révisions de référence](.ai-tools/sources.json) avant leur première utilisation.

- **Spec Kit** : cadrer une fonctionnalité ou une évolution importante en
  spécification, plan et tâches ; réutiliser les documents et le suivi existants.
- **Superpowers** : choisir les pratiques pertinentes pour l'implémentation,
  le diagnostic, la revue et la vérification. Garder un seul plan de travail.
- **Claude Code Game Studios** : utiliser les agents spécialisés dans les
  sessions Claude Code pour les tâches de jeu concernées. Pour un autre type de
  projet, conserver cette possibilité sans imposer une organisation de studio.
- Adapter ces outils à la demande en cours et aux contrats du projet. Préserver
  l'architecture, les conventions, les consignes et les autorisations existantes.
- Vérifier leur disponibilité réelle avant d'annoncer une commande ou un plugin
  comme installé. Le guide fournit les étapes d'activation et un diagnostic local.

Ces consignes ajoutent des outils au projet ; leurs références externes ne
constituent pas une autorisation de modifier les permissions ou de publier.
<!-- END:shared-ai-tooling -->

<!-- BEGIN:codegraph-integration -->
## CodeGraph (complément des autres skills)

Pour explorer des symboles, dépendances, chemins d'appel ou l'impact d'un changement,
consulter d'abord [le skill CodeGraph](.agents/skills/codegraph/SKILL.md)
si le CLI/MCP CodeGraph est **réellement disponible** et que le projet est indexé.
Utiliser ensuite Spec Kit, Superpowers, les skills 3D et les autres outils du
dépôt selon le besoin. Ne pas remplacer les tests et les validations par un
résultat de graphe. En l'absence de CodeGraph, employer les outils classiques.

CodeGraph fonctionne **localement** : sa présence dans ce dépôt ne signifie
pas que le CLI ou le serveur MCP est installé sur la machine de l'agent.
<!-- END:codegraph-integration -->

<!-- BEGIN:assistant-skills -->
## Compétences de projet

- Appliquer [Ponytail](.agents/skills/ponytail/SKILL.md) aux tâches de code et de revue. Chercher la solution complète la plus simple et la vérifier.
- Suivre [Caveman](.agents/skills/caveman/SKILL.md) pour des réponses de travail concises dans la langue demandée. Préserver la précision, les explications demandées et le style des livrables.
- Pour retrouver une décision antérieure, consulter [Claude-Mem](.agents/skills/claude-mem/SKILL.md) dans le projet courant si le service est disponible. Sinon, utiliser la documentation et l’historique Git.

Respecter les préférences explicites de la session et les consignes du projet. Voir les [sources et conditions d’activation locale](.ai-tools/assistant-skills/README.md).
<!-- END:assistant-skills -->
