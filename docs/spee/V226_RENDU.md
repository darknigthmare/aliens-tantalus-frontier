# V226 · Matériaux, lumière et budget par image

## Ce que voit le joueur

Dans **Options → Qualité d’image**, choisir Moyen ou Élevé puis ouvrir **Rendu avancé**. Les détails de surface, l’occlusion de contact, les volumes, leur stabilisation, les reflets de sol, les halos et l’anticrénelage se règlent séparément. La cible de 30 ou 60 images par seconde pilote le compromis de rendu. On peut aussi désactiver cette régulation. Une cadence cible ne garantit pas la cadence obtenue.

Les équipements, livrées, teintes, visages et repères du jeu restent en place. La matière ajoute une variation à petite échelle. Sous une lampe mobile, le reflet sur l’acier suit ses stries, le textile garde sa trame sur le bras animé et l’arête d’une coque peinte laisse apparaître du métal. Les écrans, la vitre du viseur et les diodes gardent leurs propres matériaux.

| Poste | Bas | Moyen | Élevé |
|---|---|---|---|
| Détail ajouté | Aucun | Pavés de 128² | Pavés de 256² et décalage selon la hauteur à moins de 2,8 m |
| Projection | Matériau d’origine | Face dominante | Mélange des trois axes aux transitions proches |
| Occultation indirecte | Cartes d’origine | Carte de cavités et 10 prises de profondeur | Carte de cavités et 16 prises |
| Lumière dans l’air | Éclairage de base | Jusqu’à 10 pas à demi-résolution | Jusqu’à 18 pas à demi-résolution |
| Reflet plan des sols éligibles | Coupé | Échelle 0,54, grand côté ≤ 640 px | Échelle 0,75, grand côté ≤ 1 024 px |
| Résolution plafond | 0,8 × CSS | 1,25 × CSS | 2 × CSS |
| Anticrénelage automatique | Contexte du navigateur | MSAA 2× si disponible, sinon filtre de contours | Jusqu’à 4× selon les deux formats |

Le mode calme enlève le grain, les franges colorées, l’animation de l’échantillonnage et la distorsion thermique. Les voies de secours fonctionnent sans module de calcul en arrière-plan, sans chronomètre GPU ou sans cible couleur flottante. Dans ce dernier cas, le dessin direct prend le relais. Les menus et les règles de simulation restent accessibles.

## Intégration dans le jeu

- `microstructure.mjs` synthétise treize familles de pavés raccordables. Les deux textures RGBA8 linéaires portent les normales XY, la hauteur, le coefficient de réflexion spéculaire, l’occlusion, la rugosité, le métal exposé et la modulation d’albédo. Une file fait cuire une paire à la fois, annule au changement de niveau et libère les cartes du niveau précédent. Pour les treize familles avec mips, compter environ 2,17 Mio en moyen et 8,67 Mio en élevé, hors copies et frais du pilote.
- `material-layers.mjs` et `micro-shader.mjs` complètent la chaîne de compilation Three existante, y compris les matériaux sans UV, instanciés ou animés. La projection part de la pose de repos et utilise les dérivées de la surface déformée. Le facteur spéculaire module F0 sur la part diélectrique. L’occlusion précalculée agit sur les composantes indirectes. Une carte déjà fournie réduit le poids du canal supplémentaire correspondant. Le détail s’éteint jusqu’à 9 mètres.
- `post.mjs` et `atmospheric-light.mjs` partagent une profondeur de guidage pour les contours de l’occlusion et de la brume. La lampe, le soleil et huit sources locales peuvent contribuer. L’historique reprojeté de la brume est borné et contrôlé à la profondeur courante. Une coupure, un changement de scène, une translation brusque, une source de chaleur ou un redimensionnement le rejette. Voir aussi [Éclairage proche](V226_ECLAIRAGE_PROCHE.md).
- `frame-budget.mjs` mesure les soumissions côté processeur et sonde le temps GL toutes les douze images si possible. Deux fenêtres lentes de 32 images déclenchent un palier. Six fenêtres avec marge sont nécessaires pour remonter. Les seuils de 33,33 et 16,67 ms restent indépendants des pas de physique. Le filtre de contours intervient en l’absence de multisampling compatible. Un plafond sur le contraste limite l’accentuation quand la résolution baisse.
- `site-view.mjs` borne la taille du reflet par la surface de jeu. Le rendu peut être réutilisé pendant 34 ms, ou 84 ms sous charge, sauf mouvement suffisant, variation d’optique, flash ou changement de taille. Le jeu abandonne les anciennes cibles lors de la perte du contexte avant de rétablir les passes.
- La bibliothèque s’appuie sur [Three.js r180](https://github.com/mrdoob/three.js/tree/r180/src/renderers), sous licence MIT, les fragments de `MeshStandardMaterial`, `WebGLRenderTarget`, `DepthTexture`, [les capacités WebGL 2](https://registry.khronos.org/webgl/specs/latest/2.0/) et [EXT_disjoint_timer_query_webgl2](https://registry.khronos.org/webgl/extensions/EXT_disjoint_timer_query_webgl2/). Version locale verrouillée à 0.180.0. Les ajouts sont du code du projet. Les options nécessitant des vecteurs de mouvement complets ou un autre moteur sont qualifiées dans [l’audit](V226_RENDU.json).

## Vérification

Sur les huit éprouvettes sans UV, avec la même lumière et la même caméra, la variation isolée du spéculaire affecte 68 799 pixels au niveau élevé. Les normales en affectent 130 286, l’occlusion 111 086, la rugosité et le métal 41 876, la hauteur 19 396. Deux dessins identiques sont stables. La désactivation de tous les ajouts rétablit les pixels d’origine et le nombre initial de textures, 2 au lieu de 18. Le faisceau de contrôle change 8 856 pixels, aucun sur le témoin opaque au seuil testé. La mire diagonale change 582 pixels et la perte forcée du contexte restaure un dessin non vide, sans erreur GL.

### Mesure comparative

Trois essais de dix images par niveau et par scène après trois images d’échauffement. Même scène et trace de caméra, graine 2183, fenêtre 672 × 384, production Vite, Chromium 154, WebGL 2 sous SwiftShader sur processeur partagé. Le banc force la lecture d’un pixel par image. La régulation est arrêtée. La seconde capture correspond aux matériaux et à la nouvelle lumière, avant le filtre de contours optionnel. Le tableau donne les médianes de temps complet, avec attente, et d’appels de dessin. Les p95, p99, chronomètres GL, temps de soumission et de création, mémoire JS indicative et nombres de textures figurent dans [le relevé structuré](V226_RENDU.json).

| Scène | Niveau | Avant en ms | Après en ms | Appels avant | Appels après |
|---|---|---:|---:|---:|---:|
| Stand | Moyen | 1 119 | 1 420 | 414 | 303 |
| Pont C | Moyen | 2 690 | 1 625 | 1 757 | 1 354 |
| Colonie | Moyen | 6 953 | 2 369 | 1 850 | 1 343 |
| Surface | Moyen | 3 135 | 1 974 | 577 | 577 |
| Stand | Élevé | 2 561 | 1 487 | 414 | 303 |
| Pont C | Élevé | 9 682 | 4 583 | 1 757 | 1 354 |
| Colonie | Élevé | 6 207 | 5 471 | 1 850 | 1 343 |
| Surface | Élevé | 3 585 | 6 075 | 577 | 577 |

L’extérieur en élevé et le stand en moyen ont coûté davantage sur ces passages. Même à géométrie et appels constants en bas, les temps fluctuent beaucoup avec les autres charges du processeur. Il serait imprudent d’attribuer tous les écarts aux effets. Les performances GPU physique, la consommation de VRAM du pilote et les budgets sur téléphone restent à mesurer. La comparaison emploie `compare_benchmarks.py` de NextGen Contextual Tech 1.9.0. Chaque paire a la même configuration et trente échantillons.

### Reproduire

Depuis la racine, avec les dépendances de `tools/spee-preview` installées et un serveur qui sert la sortie de production sur le port 5173. Ajuster `BASE_URL`, `PLAYWRIGHT_MODULE` et `CHROMIUM` selon le poste.

```sh
node --test scripts/verify-spee-light-v200.mjs tools/spee-preview/verify-{material-layers,frame-pacing,nearby-air}.mjs
node tools/spee-preview/verify-material-browser.mjs
node tools/spee-preview/verify-lighting-browser.mjs
node tools/spee-preview/verify-recovery-browser.mjs
node tools/spee-preview/verify-nearby-air-browser.mjs
TRIALS=3 SAMPLES=10 WARMUP=3 node tools/spee-preview/verify-frame-browser.mjs
```

### Changements de qualité en cours de jeu

Le test de matériaux répète maintenant deux fois Moyen → Élevé → Bas sur les mêmes objets. À la deuxième montée en qualité, la version initiale gardait des programmes graphiques avec des textures périmées. Sur la mire, la différence avec le niveau bas tombait alors à zéro. Sur un site enneigé, le M41A et le treuil pouvaient disparaître.

À chaque modification d’un matériau, le moteur rend désormais au pilote ses programmes de rendu périmés et conserve les données sources du modèle. La désactivation restaure aussi les matériaux partagés hors champ. Après correction, à chacun des deux passages, 158 630 pixels de la mire changent en moyen et 158 626 en élevé. Le retour en bas donne un écart nul. Les 54 vues du parcours météo, sept contrôles d’affichage et huit changements de niveau sur site passent dans Chromium sans erreur WebGL.

En vol, les cartes restent interactives au-dessus d’une image 3D arrêtée. Un redimensionnement, une restauration du contexte ou la sortie du menu rétablit le dessin. Les filaments du relais de transit occupent un seul appel instancié, de 112 à 640 éléments selon le niveau. En mode calme, le défilement s’arrête. Ces effets sont indépendants du catalogue d’étoiles et du calcul des distances.
