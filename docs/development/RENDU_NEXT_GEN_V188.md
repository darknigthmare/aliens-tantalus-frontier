# Rendu des missions : ciel, météo, lumière, images en flux (V188)

Document source uniquement, exclu du build public. Demande du propriétaire du 2026-12-21. Tests : `npm run test:next-gen-render:v188`.

Le moteur reste en Canvas 2D (règle du dépôt). Ces couches **s'inspirent** des techniques citées, sans les reproduire : il n'y a ni Lumen, ni volumes 3D, ni WebGL. Elles lisent la mission et dessinent ; elles n'écrivent ni acteur, ni détection, ni objectif, ni sauvegarde.

| Demande | Module | Ce qui est fait | Limite |
| --- | --- | --- | --- |
| Ciel | `src/atmosphere-v188.js`, `src/skyline-v188.js` | Dégradé selon l'heure et la météo du monde, soleil voilé, étoiles, brume de distance ; le ciel peint est remplacé au-dessus d'un profil de relief relevé sur les sept images extérieures (PNG inchangés) | Heure du jour **[PROPOSÉ]**, reprise de la cinématique d'insertion |
| Nuages volumétriques | `src/cloud-field-v188.js` | Tranche de nuages parcourue par rayons (10 pas, 2 pas vers le soleil, absorption et diffusion), calculée par lignes sur plusieurs images puis fondue | Basse résolution (224 × 96 en Haute), vue fixe |
| Météo | `src/atmosphere-v188.js`, `src/thunder-v188.js` | Orage, pluie, pluie acide, neige, poussière, brume : vent commun aux nuages et aux précipitations, éclairs puis tonnerre retardé par la distance, ponts mouillés, neige posée, éclaboussures. Même météo que la cinématique d'insertion | Intensités **[PROPOSÉ]** ; aucun effet sur le jeu |
| Lumière | `src/scene-light-v188.js` | Grille de 16 px : lampes d'épaule, tirs, feux, arcs, portes, phares, éclairs ; ombres portées par ponts, murs et portes fermées ; rebonds accumulés image après image ; ciel arrêté par les ponts ; plancher de lisibilité | Une seule couche de profondeur ; les ombres restent douces |
| Images en flux | `src/mission-image-store-v188.js` | Décors de zone, véhicules, dangers et outils demandés à l'approche (1 500 px) ou au premier dessin ; zones lointaines rendues après 14 s | Les personnages et les objets communs restent chargés |
| Niveau de détail | `src/next-gen-render-v188.js` | Régulateur à quatre niveaux : si les images dépassent 25 ms pendant 2 s, la lumière et les nuages sont calculés moins souvent, puis coupés ; retour progressif | — |

`withNextGenRenderV188` se place juste au-dessus des effets visuels dans `src/game-production-runtime.js`. Les missions qui dessinent leur propre extérieur appellent `drawOpenSkyV188` : *La route du dépôt*, la course du convoi (Acte V) et le convoi du M577. Les deux premières sont écrites comme une nuit de pluie et l'imposent.

## Réglage QUALITÉ

- **Basse** : ciel et pluie simplifiés, pas de lumière dynamique.
- **Haute** (défaut) : tout, en 1280 × 720.
- **Ultra** : nuages plus fins et dessin aux pixels de l'écran, jusqu'à 2560 × 1440. Une valeur inconnue revient à Haute.

Mouvement réduit : pas d'éclair, pas de scintillement, particules presque immobiles. Contraste élevé : lumière dynamique à moitié.

## Mesures (2026-12-22)

Chromium sans carte graphique (rendu logiciel, conteneur) ; ce ne sont pas des chiffres de machine de joueur. Médiane de `update` + `draw`, même page, effets coupés puis actifs :

| Scène | Coupé | Basse | Haute | Régulateur au plus bas | Ultra (2448 × 1377) |
| --- | --- | --- | --- | --- | --- |
| Extérieur d'orage (`campaign-pair-030-frontier`) | 25 ms | 35 ms | 48 ms | 35 ms | 111 ms |
| Vaisseau (`campaign-pair-001-mire`) | 27 ms | 31 ms | 42 ms | 31 ms | non mesuré |

Le nouveau rendu **coûte** donc du temps d'image ; aucun gain de fluidité n'est annoncé. Mémoire des images décodées en début de mission : 643 → 382 Mo (`campaign-pair-001-frontier`), 619 → 375 Mo (`030`), 627 → 366 Mo (`001-mire`). Traversée entière de `001-frontier` à 360 px/s : au plus 432 Mo, aucune image de zone manquante aux instants relevés (serveur local).

À vérifier sur une vraie machine avec carte graphique, un téléphone et un réseau lent.
