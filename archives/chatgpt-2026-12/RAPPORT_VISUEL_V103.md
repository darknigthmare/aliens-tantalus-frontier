# ALIENS: Tantalus Frontier — MIRE Archive 004: Alien Resurrection
## Rapport visuel V103 — Passe Level Design Hybride

**Build : V103.0.0**  
**Base : V102 cumulative**  
**Portée : 21 segments profondeur 2.5D / 39 segments profil 2D protégés**

> Les captures de ce rapport sont des captures réelles du **build QA instrumenté V103**. Elles utilisent les données de niveaux et de décor V103 afin de contrôler le rendu, les volumes de profondeur, les coutures et la lisibilité. Elles ne prétendent pas provenir d’un déploiement Vercel, qui n’a pas été publié.

## 1. Référence V102

![Référence V102](screenshots/00_v102_reference_depth.png)

La V102 posait déjà la logique de profondeur, l’esquive et les 17 transitions authorées. La passe V103 ajoute maintenant une vraie composition de salle : parallax, volumes solides, occlusions, formations et caméra profondeur.

## 2. Dock du Betty — profondeur 2.5D

![Dock Betty V103](screenshots/01_ch02_docking_depth.png)

- Trois plans de parallaxe.
- Trois obstacles solides de profondeur.
- Cinq lignes de déplacement lisibles.
- Call et Johner répartis sur des profondeurs différentes.
- Les Xénomorphes occupent plusieurs lignes d’approche.

## 3. Gymnase — combat d’équipe

![Gymnase V103](screenshots/02_ch07_gym_depth.png)

Le gymnase reste l’un des espaces les plus ouverts du DLC. La V103 y met l’accent sur le contournement, les formations de groupe et les props bas servant de séparation de lanes.

## 4. Ruche ouverte — profondeur organique

![Ruche V103](screenshots/03_ch15_hive_depth.png)

La ruche adopte un langage visuel distinct : palette verdâtre, masses plus lourdes, occlusions organiques et lignes moins industrielles, tout en gardant les limites de jeu lisibles.

## 5. Chambre royale — profondeur contrôlée

![Chambre royale V103](screenshots/04_ch16_queen_depth.png)

La profondeur sert ici à répartir les menaces et la foule autour de la Reine, mais la sortie du secteur revient au profil 2D afin de conserver la précision des événements narratifs.

## 6. Course vers le Betty — couture architecturale

![Transition V103](screenshots/05_ch18_betty_chase_transition.png)

La transition de perspective est matérialisée à l’écran par une couture architecturale. Elle n’arrive pas au milieu d’un grapple, d’une cinématique ou d’une décompression.

## 7. Cuisines noyées — profil 2D protégé

![Cuisines noyées V103](screenshots/06_ch10_flooded_profile.png)

La V103 confirme que cette séquence **ne doit pas être convertie en 2.5D**. La nage verticale, l’oxygène et les poursuivants aquatiques ont besoin de la lecture profil héritée de V93.

## 8. Final Newborn — profil 2D protégé

![Final Newborn V103](screenshots/07_ch20_airlock_final_profile.png)

Le final reste intégralement en profil 2D : trois entailles au sang acide, poignée de maintien, hublot et six secondes de décompression. Le mode hybride ne doit jamais dégrader cette précision.

## 9. Console MIRE — Codex hybride V103

![Console hybride V103](screenshots/08_console_hybrid_v103.png)

La console affiche désormais la matrice des trois salles du chapitre, le thème de profondeur, le nombre de plans de parallaxe, les obstacles et les règles V103. Les douze règles visuelles s’ajoutent aux seize règles hybrides de V102, soit **28 règles de production**.

## Résultat de la passe V103

- **21/21 segments de profondeur** reçoivent une définition visuelle dédiée.
- **63 plans de parallaxe** authorés (3 par segment profondeur).
- **63 obstacles solides** (3 par segment profondeur).
- **42 occluders premier plan** (2 par segment profondeur).
- **5 lignes de profondeur minimum** par arène 2.5D.
- Formations compagnons distinctes.
- IA profondeur avec évitement d’obstacles.
- Suivi caméra vertical amorti.
- Frames de couture architecturale.
- Cuisines, shaft, Betty étroit et final Newborn restent protégés en 2D.

