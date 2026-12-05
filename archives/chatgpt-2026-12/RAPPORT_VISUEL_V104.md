# Rapport visuel — Alien Resurrection V104

## Statut

V104 transforme la profondeur V103 en espace navigable structuré : cinq lignes, portails de contournement, balises d’objectif, occultation adaptative, séparation des compagnons et feedback de couture.

Les images ci-dessous proviennent du **renderer QA instrumenté V104** alimenté par les données réelles V102/V103/V104 du pack. Elles documentent le build local ; elles ne prétendent pas représenter un déploiement Vercel public.

## 1 — Comparaison V103 → V104

![Comparaison V103/V104](screenshots/00_v103_v104_comparison.png)

V103 mettait surtout en place volumes et parallaxe. V104 ajoute la structure de navigation : lignes, portails et objectif diégétique.

## 2 — Dock du Betty

![Dock du Betty](screenshots/01_ch02_docking_lanegraph.png)

La salle montre cinq lignes de profondeur, six portails de contournement liés aux obstacles et une balise d’objectif.

## 3 — Gymnase / jonction avec le Betty

![Gymnase](screenshots/02_ch07_gym_routes.png)

Les compagnons utilisent des lignes distinctes et l’IA peut changer de bande autour des volumes solides.

## 4 — Ruche de l’Auriga

![Ruche](screenshots/03_ch15_hive_portals.png)

La lecture organique conserve le graphe de navigation sans transformer la ruche en grille artificielle.

## 5 — Chambre de la Reine

![Chambre de la Reine](screenshots/04_ch16_queen_objective.png)

La balise est placée sur une ligne accessible et reste lisible au milieu des volumes royaux.

## 6 — Course vers le Betty / couture

![Transition course Betty](screenshots/05_ch18_betty_transition.png)

La bascule de perspective est annoncée avant que haut/bas ne deviennent l’axe de profondeur.

## 7 — Occlusion adaptative

![Occlusion adaptative](screenshots/06_ch02_occlusion_fade.png)

Un premier plan situé devant Ripley est réduit en opacité afin de préserver la silhouette et la lecture de l’action.

## 8 — Final Newborn protégé en profil 2D

![Final Newborn](screenshots/07_ch20_final_profile.png)

La décompression finale reste volontairement en profil 2D : trois entailles, poignée et aspiration exigent une lecture latérale précise.

## 9 — Console MIRE / Codex V104

![Console V104](screenshots/08_console_v104_codex.png)

Le Codex expose les cinq lignes, les portails, les coutures et les douze nouvelles règles N01-N12.

## Qualification

- V104 : **50/50 PASS**.
- Cumul V92→V104 : **487/487 PASS**.
- Syntaxe JS/MJS du pack : **94/94 PASS**.
- Installateur : `main x2 + V92..V103 → V104 → rollback` : **PASS**.
