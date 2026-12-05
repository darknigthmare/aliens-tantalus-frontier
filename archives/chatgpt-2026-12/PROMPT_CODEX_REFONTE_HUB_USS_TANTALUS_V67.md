# PROMPT CODEX — REFONTE COHÉRENTE DU HUB USS TANTALUS V67

Tu travailles directement dans le dépôt actuel de **ALIENS: TANTALUS FRONTIER**.  
La build publique auditée charge un hub dont le contrat visuel principal est v66.  
Cette demande crée la directive V67. Ce n’est pas une maquette : inspecte, modifie, teste et livre.

Utilise comme sources de vérité jointes :

- `AUDIT_HUB_USS_TANTALUS_V66_DIRECTIVE_V67.md`
- `MANIFEST_OPENAI_IMAGES_HUB_TANTALUS_V67.json`

## 0. Règles non négociables

1. Ne réécris pas le projet dans un autre framework.
2. Préserve les sauvegardes, les identifiants de salles, les missions, crises, équipages, véhicules et interactions.
3. N’ajoute aucun fallback générique silencieux à la place d’un asset V67 requis.
4. Ne marque jamais un asset généré comme copie canonique exacte.
5. N’intègre aucun personnage, ennemi, texte, logo, sol ou décor dans un sprite de prop.
6. Le hub peut contenir un terminal d’accès BIOFORGE; aucun ennemi ou acteur BIOFORGE ne doit exister dans le hub de campagne.
7. Génère chaque frame séparément; assemble ensuite les atlas, calcule SHA-256 et enregistre la provenance.
8. Refuse un asset qui échoue aux tests alpha, pivot, perspective, échelle, crop ou duplication.

## 1. Audit initial obligatoire

Retrouve les versions réellement présentes de :

- `src/hub-game.js`
- `src/hub-profiles-*.js`
- `src/hub-art-runtime-*.js`
- `src/hub-v*-runtime.js`
- `hub-level.css`
- les registres de sprites, véhicules, portes, conduits, PNJ et crises
- le service worker, les préloads et les tests.

Confirme par test les faits suivants, puis adapte les nombres si la branche a évolué :

- canvas 1280×720;
- floor Y=624;
- quatre salles de 1280 par pont;
- joueur rendu autour de 128 px;
- table d’opérations 1024×512 rendue à environ 520×260;
- comptoir d’armurerie 1024×512 rendu à environ 580×290;
- éclairage de salle actuellement appliqué avant props/PNJ/joueur;
- sol générique dessiné sous les salles;
- scale-up du prop actif;
- portes monolithiques dessinées après le joueur.

Écris `docs/HUB_V67_BASELINE.md` avec les résultats réels.

## 2. Implémenter la bible caméra

Crée `src/hub-camera-bible-v67.js` avec :

```js
export const HUB_CAMERA_BIBLE_V67 = {
  logicalCanvas: { w: 1280, h: 720 },
  roomViewport: { w: 1280, h: 640 },
  sourceRoomPlate: { w: 1774, h: 887 },
  floorY: 624,
  playerVisualHeight: 128,
  projection: "ORTHOGRAPHIC_SIDE_2_5D",
  topPlaneVisualDegrees: 11,
  keyLight: { x: -0.55, y: -0.83 },
  maxAlphaMarginRatio: 0.12
};
```

La caméra latérale est prioritaire. Aucun prop ne peut utiliser une vue 3/4 ou isométrique.

## 3. Registre de props V67

Crée `src/hub-prop-registry-v67.js`. Chaque asset doit déclarer :

```js
{
  id,
  asset,
  sourceSize,
  opaqueBounds,
  pivot,
  renderSize,
  contactLineY,
  baseLayer,
  shadowAsset,
  emissiveAsset,
  stateAssets,
  lightGroup,
  collisionBounds,
  interactionBounds,
  promptId,
  provider,
  reviewStatus,
  sha256
}
```

Ne calcule plus la largeur uniquement depuis le ratio du canvas complet. Utilise `opaqueBounds` et une taille de monde explicite.

## 4. Corriger le pipeline de rendu

Ordre requis :

1. far;
2. overhead arrière;
3. mid;
4. sol du pont;
5. ombres de contact;
6. véhicules/props;
7. PNJ/joueur;
8. passe de lumière ambiante commune;
9. émissifs/VFX;
10. portes avant;
11. foreground;
12. UI.

Sépare les sas et ascenseurs en couches arrière/avant.  
Supprime toute mise à l’échelle du prop lors du focus; anime uniquement contour, émissif ou VFX.

## 5. Corriger immédiatement les deux props P0

### Table d’opérations

- largeur finale 480–510 px;
- hauteur physique 125–145 px;
- faible top plane à 10–12°;
- pieds sur Y=624;
- base, émissif, hologrammes, off/damaged et ombre séparés;
- collider limité aux parties solides;
- interactionBounds indépendant.

### Armurerie

- réduire et recaler le comptoir;
- séparer racks et comptoir;
- rendre les racks modulaires selon les armes réellement débloquées;
- pas d’arme peinte dans le décor de base;
- même lumière et même perspective que la salle.

## 6. Sol, lumière, portes, ascenseur et conduits

Implémente les 45 assets globaux du manifeste.  
Le sol ne doit plus être une bande uniforme universelle.  
Les masques normal/alert/blackout doivent toucher décors, props et acteurs.  
Le conduit conserve ses règles de batterie/air/menace mais reçoit des couches compatibles V67.

## 7. Paquet de huit assets pour chacune des seize salles

Implémente exactement les entrées `ROOM_PROP_OR_STATE` du manifeste.  
Ne regroupe pas deux chemins en un fallback partagé.  
Les systèmes particuliers doivent être spatialement visibles :

- Bridge: CCTV/Ghost overview;
- Briefing: opérations et Palimpsest;
- CIC: Synthetic Command et relais Durandal;
- Lab: MIRE et interface psionique;
- Quarantine: terminal BIOFORGE isolé;
- Workshop: Repair Bay et Echo Shroud;
- Sensors: Signal Analyzer et Ghost Mode;
- Reactor/Life Support: Power Runs, stale air et crises.

## 8. Progression visuelle

Branche les quarante overlays `MODULE_UPGRADE_OVERLAY` sur les niveaux 1–4.  
Les overlays sont cumulatifs et ne changent pas les collisions sauf métadonnée explicite.  
Un niveau supérieur doit être reconnaissable sans ouvrir l’UI.

## 9. Annexes

Implémente d’abord cinq annexes P2 prioritaires :

1. Archives/Palimpsest;
2. Security/CCTV;
3. Synthetic Maintenance;
4. Durandal Core;
5. BIOFORGE Decon Access.

Ajoute ensuite les cinq autres.  
Elles restent courtes, branchées au réseau principal et enregistrées dans le plan interne.  
Aucun trajet critique ne doit dépasser inutilement le temps actuel.

## 10. PNJ et hub vivant

Remplace le placement arbitraire d’un PNJ par salle par :

- postes préférés;
- horaires;
- besoins de crise;
- zones interdites;
- dialogue lié à l’état;
- contact shadow;
- light group de la salle.

Cryo, quarantaine et réacteur ne doivent pas être occupés en permanence sans raison.

## 11. Génération OpenAI Image

Lis le manifeste et génère une file exhaustive. Pour chaque entrée :

1. produire une frame unique;
2. nettoyer le matte;
3. mesurer alpha/opaqueBounds;
4. normaliser pivot et échelle;
5. vérifier la grille perspective;
6. comparer la silhouette avec le guide;
7. assembler les atlas;
8. exporter WebP RGBA;
9. calculer SHA-256;
10. enregistrer prompt, modèle, date, référence et validation.

## 12. Outils et tests

Ajoute :

- `tools/validate_hub_v67_assets.mjs`
- `tools/measure_alpha_bounds.mjs`
- `tools/build_hub_v67_atlases.mjs`
- `tests/hub-v67-perspective.test.mjs`
- `tests/hub-v67-layer-order.test.mjs`
- `tests/hub-v67-collision-visual.test.mjs`
- `tests/hub-v67-crisis-state.test.mjs`
- `tests/hub-v67-save-migration.test.mjs`
- `tests/hub-v67-mobile-readability.test.mjs`.

Debug `F8` :

- ligne Y=624;
- pivot;
- opaqueBounds;
- collider;
- interactionBounds;
- light group;
- nom de l’asset et SHA.

## 13. Critères de livraison

La tâche n’est terminée que si :

- table et comptoir sont cohérents avec la vue latérale;
- props et personnages reçoivent la lumière de la salle;
- aucune double ligne de sol;
- sas correctement masqués devant/derrière le joueur;
- 16/16 salles ont leur paquet V67 sans fallback;
- crises et niveaux de modules sont visibles;
- 64 plaques existantes ont un résultat PASS/REGENERATED documenté;
- reprise de sauvegarde v66 sans perte;
- clavier, manette, tactile et mouvement réduit validés;
- aucune régression dans missions, conduits, véhicules ou BIOFORGE;
- le rapport de test et les captures 1280×720 de chaque salle sont joints.

