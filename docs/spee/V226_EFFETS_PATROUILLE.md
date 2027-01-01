# Patrouille libre — effets et bruitages V226

Le lot traite le rendu et le son des points 2, 4, 5, 6 et 9 de la [tâche #99](https://github.com/darknigthmare/aliens-tantalus-frontier/issues/99). Il s’appuie sur les mouvements, les contacts et les pannes de la simulation. Les instruments, les commandes, les dommages et les décisions du pilote restent du ressort des modules de jeu.

## Ce que l’on voit et entend

- En UD-4L, embarquer le M577, passer aux commandes puis engager le trajet. Surveiller les tuyères orientables, les moteurs de croisière, les verrouillages du train, la rentrée et le soulèvement au sol. La traversée nuageuse produit des filaments aux extrémités, des remous et des gouttes sur la verrière. En orbite la composante de vent disparaît. Chaque bord du moteur suit son propre état.
- Après déchargement, les roues du M577 et les chenilles impriment leurs motifs sur les pentes. La poussière cède la place à de la boue puis à des gerbes, des ronds d’eau et un sillage dans les flaques. La boue suit la rotation de la roue et se nettoie progressivement. Le dérapage, le freinage, le phare, les feux arrière et les avaries restent lisibles en mouvement.
- Les aéronefs, navettes et grandes coques émettent depuis leurs sorties respectives. Les aéronefs à sustentation rabattent le souffle. Les bateaux déplacent une vague d’étrave et deux sillages. En plongée des bulles remontent au-dessus du propulseur. Sur rails, le frottement, les joints et le freinage suivent le véhicule. Les tirs de l’équipage et des affûts donnent des départs et impacts. Sur le M577, chaque tube de toit et de nez produit son éclair, une trace courte et une réponse du [mélangeur d’armes](V226_SONS_ARMES.md). Les bouches alternent seulement au tir accepté.
- Les bruitages proviennent du contexte Web Audio du jeu. Quinze réglages distinguent régimes, turbines, hélices, pompes, leviers et trains roulants. Le mix suit la puissance, la distance, le bord endommagé, l’isolation de l’habitacle et le milieu. Les effets mécaniques et l’environnement passent par les deux réglages existants. Un M577 arrimé cesse de produire sa propre motorisation. Une pause libère les niveaux après 255 ms et la sortie débranche les sources.

## Technique et limites

`patrol-signals.mjs` traduit les données de patrouille en paramètres instantanés. `patrol-wake.mjs`, `patrol-ribbons.mjs` et `patrol-atmosphere.mjs` animent les sorties, la météo et les contacts. `patrol-sound.mjs` utilise huit composantes continues et au plus dix transitoires par engin actif. Le sol, la conduite et les effets partagent `treadAt` de `apc-ground.mjs`. Les empreintes épousent les triangles réellement affichés. Leur durée est limitée et la sauvegarde ne stocke aucune particule.

| Qualité | Particules | Segments et jets | Cellules de nuages |
| --- | ---: | ---: | ---: |
| Basse | 162 | 196 | 56 |
| Moyenne | 260 | 320 | 80 |
| Haute | 388 | 480 | 112 |

Le rendu regroupe les effets en quatre appels au plus par passe, dont deux conditionnels pour les bancs de nuages et la verrière. La surface humide réutilise le matériau du sol. Les nuages sont des couches procédurales. La lumière dynamique supplémentaire disparaît en qualité basse. Le réglage de confort atténue les éclats et projections et empêche le tremblement ajouté, également débrayable séparément.

## Contrôles

- `node --test tools/spee-preview/verify-patrol-{view,fx}.mjs` vérifie les 357 présentations du parc et du chantier, les modèles chargés et leurs pivots, le trajet aller-retour, les contacts, les matériaux, les budgets, les quinze motorisations et la libération des ressources.
- Avec le jeu servi localement, lancer `BASE_URL=http://127.0.0.1:5173/ node tools/spee-preview/verify-patrol-fx-browser.mjs`. Les variables `PLAYWRIGHT_MODULE` et `CHROMIUM` permettent de spécifier les chemins locaux. Le dernier argument facultatif indique le dossier des captures et de `patrol-fx.json`.
- Le contrôle Chromium enregistre 24 vues, dont les deux postes de tir du M577. Il utilise les commandes du parc et les entrées de patrouille. Il accélère les intervalles entre prises, isole une panne bâbord en modifiant cet état, compare les pixels avec et sans chaque couche, mesure le niveau sonore avant et après pause et vérifie les changements de véhicule. La mesure des appels de rendu ne constitue pas un relevé de cadence sur matériel cible.
