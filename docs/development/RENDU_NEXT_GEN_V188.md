# Rendu des missions : ciel, météo, lumière, images en flux (V188)

Document source uniquement, exclu du build public. Demande du propriétaire du 2026-12-21. Tests : `npm run test:next-gen-render:v188`.

Le moteur reste en Canvas 2D (règle du dépôt) ; un dessin WebGL du ciel et des précipitations existe en option (plus bas). Ces couches **s'inspirent** des techniques citées, sans les reproduire : il n'y a ni Lumen, ni volumes 3D. Elles lisent la mission et dessinent ; elles n'écrivent ni acteur, ni détection, ni objectif, ni sauvegarde.

| Demande | Module | Ce qui est fait | Limite |
| --- | --- | --- | --- |
| Ciel | `src/atmosphere-v188.js`, `src/skyline-v188.js` | Dégradé selon l'heure et la météo du monde, soleil voilé, étoiles, brume de distance ; le ciel peint est remplacé au-dessus d'un profil de relief relevé sur les sept images extérieures (PNG inchangés) | Heure du jour **[PROPOSÉ]**, reprise de la cinématique d'insertion |
| Nuages volumétriques | `src/cloud-field-v188.js` | Tranche de nuages parcourue par rayons (10 pas, 2 pas vers le soleil, absorption et diffusion), calculée par lignes sur plusieurs images puis fondue | Basse résolution (224 × 96 en Haute), vue fixe |
| Météo | `src/atmosphere-v188.js`, `src/thunder-v188.js` | Orage, pluie, pluie acide, neige, poussière, brume : vent commun aux nuages et aux précipitations, éclairs puis tonnerre retardé par la distance, ponts mouillés, neige posée, éclaboussures. Même météo que la cinématique d'insertion | Intensités **[PROPOSÉ]** ; l'effet sur le jeu est un module séparé (plus bas) |
| Lumière | `src/scene-light-v188.js` | Grille de 16 px : lampes d'épaule, tirs, feux, arcs, portes, phares, éclairs ; ombres portées par ponts, murs et portes fermées ; rebonds accumulés image après image ; ciel arrêté par les ponts ; plancher de lisibilité | Une seule couche de profondeur ; les ombres restent douces |
| Images en flux | `src/mission-image-store-v188.js` | Décors de zone, véhicules, dangers et outils demandés à l'approche (1 500 px) ou au premier dessin ; zones lointaines rendues après 14 s | Les personnages et les objets communs restent chargés |
| Niveau de détail | `src/next-gen-render-v188.js` | Régulateur à quatre niveaux : si les images dépassent 25 ms pendant 2 s, la lumière et les nuages sont calculés moins souvent, puis coupés ; retour progressif | — |

`withNextGenRenderV188` se place juste au-dessus des effets visuels dans `src/game-production-runtime.js`. Les missions qui dessinent leur propre extérieur appellent `drawOpenSkyV188` : *La route du dépôt*, la course du convoi (Acte V) et le convoi du M577. Les deux premières sont écrites comme une nuit de pluie et l'imposent.

## Réglage QUALITÉ

- **Basse** : ciel et pluie simplifiés, pas de lumière dynamique.
- **Haute** (défaut) : tout, en 1280 × 720.
- **Ultra** : nuages plus fins et dessin aux pixels de l'écran, jusqu'à 2560 × 1440. Une valeur inconnue revient à Haute.

Mouvement réduit : pas d'éclair, pas de scintillement, particules presque immobiles. Contraste élevé : lumière dynamique à moitié.

## La météo agit sur la perception

Décision du propriétaire du 2026-12-22 (RN-3). Module `src/weather-play-v188.js`, tests `npm run test:weather-play:v188`. Il lit la zone et la météo du monde, jamais l'image dessinée : la qualité, WebGL ou un onglet caché ne changent pas les règles. Rien n'est enregistré.

| Météo | Portée du bruit | Portée de la vue | Mondes |
| --- | --- | --- | --- |
| Orage | −40 % | −14 % | 10 |
| Pluie | −29 % | −10 % | 6 |
| Pluie acide | −24 % | moins de 10 % | 9 |
| Poussière | −25 % | −34 % | 8 |
| Neige | −15 % | −20 % | 2 |
| Brume | — | −40 % | 11 |

- Toutes les valeurs sont **[PROPOSÉ]**. L'événement d'orage d'une mission les renforce d'un quart ; aucune portée ne descend sous 55 %.
- La vue raccourcie vaut dans les deux sens : ennemis et coéquipiers. Le contact proche n'est jamais masqué.
- Seulement dans les zones à ciel ouvert. Pas d'effet : intérieurs, mondes sans atmosphère, cartes Forge, course de l'Acte V, convoi du M577.
- Les ennemis dont le comportement spécialisé n'utilise pas cette vision (certaines unités fixes ou volantes) gardent leur règle ; seul le rayon de furtivité change pour eux.
- Une ligne en haut à droite l'annonce au joueur, en français et en anglais.

Relevé dans la mission `campaign-pair-001-frontier` (orage, ligne de vue dégagée, ennemi face au joueur, distances forcées par la sonde) : repérage à 610 px par temps clair, 520 à 530 px sous l'orage pour trois ennemis sur quatre (le quatrième ne repère dans aucun des deux cas) ; tir entendu à 780 px puis 468 px.

## RENDU DU CIEL : Canvas 2D ou WebGL

Décision du propriétaire du 2026-12-22 (RN-1) : WebGL en parallèle, sans remplacer. Module `src/gpu-atmosphere-v188.js`, réglage `renderer` (`canvas` par défaut, `webgl`).

- WebGL2 dessine les nuages (un rayon par pixel, 22 pas, 4 vers le soleil), la brume, la poussière et les précipitations ; le résultat est posé dans la même image Canvas 2D. Le reste du jeu, lumière comprise, est inchangé.
- Retour automatique au Canvas : pas de WebGL2, pas de carte graphique (émulation par le processeur), programme refusé, contexte perdu, ou images encore trop lentes au plus bas niveau de détail.
- **Aucun gain n'est annoncé.** Sans carte graphique, l'émulation demande 424 à 576 ms par image contre 50 à 72 ms en Canvas (scènes extérieures `001`, `002`, `003` et `030-frontier`) : elle est donc refusée. La vitesse sur une vraie carte graphique reste à mesurer.

## Mesures (2026-12-22)

Chromium sans carte graphique (rendu logiciel, conteneur) ; ce ne sont pas des chiffres de machine de joueur. Médiane de `update` + `draw`, même page, effets coupés puis actifs :

| Scène | Coupé | Basse | Haute | Régulateur au plus bas | Ultra (2448 × 1377) |
| --- | --- | --- | --- | --- | --- |
| Extérieur d'orage (`campaign-pair-030-frontier`) | 25 ms | 35 ms | 48 ms | 35 ms | 111 ms |
| Vaisseau (`campaign-pair-001-mire`) | 27 ms | 31 ms | 42 ms | 31 ms | non mesuré |

Le nouveau rendu **coûte** donc du temps d'image ; aucun gain de fluidité n'est annoncé. Mémoire des images décodées en début de mission : 643 → 382 Mo (`campaign-pair-001-frontier`), 619 → 375 Mo (`030`), 627 → 366 Mo (`001-mire`). Traversée entière de `001-frontier` à 360 px/s : au plus 432 Mo, aucune image de zone manquante aux instants relevés (serveur local).

À vérifier sur une vraie machine avec carte graphique, un téléphone et un réseau lent.
