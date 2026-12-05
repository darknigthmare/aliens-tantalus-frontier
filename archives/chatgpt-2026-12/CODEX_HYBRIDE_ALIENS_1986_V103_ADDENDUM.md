# ALIENS 1986 — CODEX HYBRIDE V103 / ADDENDUM PHYSIQUE

Cet addendum complète `CODEX_HYBRIDE_ALIENS_1986_V102.md`. Toute nouvelle room hybride doit respecter ces invariants.

## 1. Caméra
- L'offset de profondeur est calculé depuis la caméra de base de la frame, jamais ajouté cumulativement.
- En retour SIDE/CLASSIC, l'offset hybride est retiré intégralement.
- Aucun `resumeState` ne restaure un offset caméra intermédiaire.

## 2. Projectiles
- Chaque projectile mémorise sa profondeur au moment exact du tir.
- Changer de lane après le tir ne déplace jamais le projectile déjà parti.
- Un ennemi hors tolérance de profondeur est absent de la résolution collision de ce projectile : il ne prend aucun dégât et ne consomme pas la balle.
- Les splashs n'atteignent que les cibles compatibles en profondeur.
- Les projectiles hostiles suivent la même règle ; une cible hors lane ne peut pas absorber le projectile.
- `power-loader-airlock` reste l'exception finale et n'est jamais bloqué par la profondeur.

## 3. Sentry et placeables
- Une sentry prend la profondeur de son poseur au déploiement.
- Elle ne cible et n'alerte que des ennemis compatibles avec sa profondeur.
- Sa munition n'est pas consommée sur une cible hors lane.
- Récupérer un placeable nécessite de rejoindre son plan.

## 4. Couvertures et hazards
- Une cover appartient à une profondeur déterministe de la room.
- `inCover` n'est valide que si acteur et cover sont compatibles en profondeur.
- Les hazards de sol ne touchent que leur lane.
- Le visuel des covers/hazards suit leur profondeur sans modifier leur collision 2D de référence.

## 5. Interactions et loot
- Stations v96, pickups, loot, vents et véhicules exigent une profondeur compatible lorsqu'ils sont localement à portée.
- Les portes structurantes et l'extraction restent transversales aux lanes pour éviter les soft-locks.
- Un drop conserve la profondeur de l'ennemi qui l'a généré.

## 6. Véhicules
- M577/P-5000 ne peuvent pas rammer un ennemi ou détruire une cover situés sur un autre plan.
- Entrer dans un véhicule nécessite d'être aligné en profondeur ; une fois à bord, l'acteur adopte la profondeur du véhicule.

## 7. Rendu
- Props, covers, hazards, placeables, pickups, loot et projectiles reçoivent translation Y + échelle déterminées par leur profondeur uniquement pendant le rendu.
- Les données physiques sources sont restaurées immédiatement après le draw.
- Le tri des acteurs reste fond → avant.

## 8. QA obligatoire
Chaque release hybride doit tester : dérive caméra, projectile hors lane, projectile ennemi après changement de lane, cover, hazard, sentry, ram véhicule, interaction station, loot, sauvegarde/reprise et final du sas.
