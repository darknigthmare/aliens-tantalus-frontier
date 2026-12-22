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

## Niveaux qui tiennent debout, eau et modèles

Demande du propriétaire du 2026-12-22 : meilleure eau, meilleurs modèles sans image payante, et des niveaux où plus rien ne vole. Test : `npm run test:level-water-models:v188`. Tout est dessiné par le code ; aucun fichier image n'est ajouté ni modifié. Les formes sont **[PROPOSÉ]**.

**Niveaux** — `src/level-architecture-v188.js` lit les plateformes, échelles et ascenseurs déjà présents et construit le lieu autour ; positions, collisions, parcours et sauvegardes sont inchangés, sauf deux points signalés plus bas.
- Planètes : relief continu, grottes creusées, crête posée sur des piliers de roche érodée. Colonies : rue, immeubles sous les toits praticables, pylônes, galeries techniques en sous-sol. Vaisseaux : pièces fermées avec planchers, poutres, cloisons, plafonniers, hublots aux quais.
- Ombre de contact sous chaque personnage. Les câbles et tuyaux de premier plan qui portaient un damier incrusté ne sont plus dessinés en mission, et les cadres peints en premier plan restent discrets.
- Règle ajoutée : le joueur est arrêté par la paroi au bout d'un niveau ou d'une galerie ; il ne marche plus dans le vide. Règle ajustée : sur les planètes, les bouches d'aération sont posées sur une plateforme réelle (certaines étaient hors d'atteinte).
- Gardent leur propre décor : course de l'Acte V, convoi du M577, dépôt Route, Fiorina 161, Abysse, intérieur du Cocon noir, relais d'archives, cartes Forge. Option de mission `levelArchitectureV188: false`.

**Eau** — `src/water-v188.js` : surface à ressorts (vagues, remous des pas, des chutes et des tirs), réfraction, reflet, caustiques, écume, gouttes ; bassins tenus par la roche, fuites avec leur tuyau percé. Dégâts et ralentissement inchangés. Option `waterV188: false`.

**Modèles** — `src/model-paint-v188.js`, `src/machine-paint-v188.js` et `src/crawler-paint-v188.js` : M577, Crawler, robots de combat (4 configurations, jambes articulées), boss de siège, Sauria (7 castes, hôtes sains, nids, colosse), cloche de plongée, consoles, portiques, caisses et panneaux destructibles, trappes, preuves, relais électriques, bornes d'ascenseur, fougères. Mêmes boîtes et mêmes ancrages qu'avant.

Coût, médiane de `draw` sur trois passages, Chromium sans carte graphique, même page :

| Scène | Sans décor ni eau | Avec |
| --- | --- | --- |
| `campaign-pair-001-mire` (1300) | 30,1 à 30,9 ms | 33,4 à 35,4 ms |
| `campaign-pair-030-frontier` (2000) | 32,2 à 32,6 ms | 33,8 à 34,1 ms |
| `special-special-pangaea-v131` (2500) | 38,6 à 41,2 ms | 44,4 à 46,8 ms |

C'est un surcoût, pas un gain. Non vérifié : vraie carte graphique, téléphone, partie complète jouée à la main.

## Mesures (2026-12-22)

Chromium sans carte graphique (rendu logiciel, conteneur) ; ce ne sont pas des chiffres de machine de joueur. Médiane de `update` + `draw`, même page, effets coupés puis actifs :

| Scène | Coupé | Basse | Haute | Régulateur au plus bas | Ultra (2448 × 1377) |
| --- | --- | --- | --- | --- | --- |
| Extérieur d'orage (`campaign-pair-030-frontier`) | 25 ms | 35 ms | 48 ms | 35 ms | 111 ms |
| Vaisseau (`campaign-pair-001-mire`) | 27 ms | 31 ms | 42 ms | 31 ms | non mesuré |

Le nouveau rendu **coûte** donc du temps d'image ; aucun gain de fluidité n'est annoncé. Mémoire des images décodées en début de mission : 643 → 382 Mo (`campaign-pair-001-frontier`), 619 → 375 Mo (`030`), 627 → 366 Mo (`001-mire`). Traversée entière de `001-frontier` à 360 px/s : au plus 432 Mo, aucune image de zone manquante aux instants relevés (serveur local).

À vérifier sur une vraie machine avec carte graphique, un téléphone et un réseau lent.

### Sauria et téléphone en paysage (retour du propriétaire, 2026-12-22)

**Sauria** — `src/sauria-paint-v188.js`. Demande : « plus de la fusion de dino et de xénomorphe ». Chaque caste a le corps de son hôte, l'organisme par-dessus (dôme sans yeux, dents d'argent, mâchoire interne à l'attaque, côtes, tubes dorsaux, queue à lame) ; l'hôte sain est le même animal, vivant. Espèces [PROPOSÉ] : Traqueur = droméosaure, Bélier = tricératops, Cracheur = spinosaure (glandes d'acide), Bondisseur = ptérosaure, Fouisseur = ankylosaure, Nageur = mosasaure, Sentinelle = stégosaure, Porte-Ruche Colosse = tyrannosaure à crête royale portant sa ruche. Dans TR-0, le Noyau planétaire est un organe et les gardes sont des xénomorphes simples : ils étaient dessinés en dinosaures. Boîtes, vitesses, dégâts et avertissements d'attaque inchangés. Coût par créature (rendu processeur, médiane, avant → après) : 0,78–1,09 → 0,86–1,12 ms ; colosse 1,38 → 2,29 ms.

**Téléphone en paysage** — fin de `styles-v50.css` (hauteur ≤ 520 px). L'image occupe le centre, les commandes une colonne sous chaque pouce, l'aide clavier est masquée. Image mesurée à 844 × 390 (Pangaea) : 133 × 75 → 615 × 346 px ; contrôlé aussi à 667 × 375, 568 × 320 (bouton photo masqué) et 932 × 430 : aucune commande sur l'image, cibles d'au moins 44 px. Émulation Chromium seulement, pas de vrai téléphone.
