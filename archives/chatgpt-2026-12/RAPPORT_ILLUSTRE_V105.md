# Rapport illustré v105 — Room-by-Room Hybrid Level Design

Ces captures sont des **captures QA produites par le renderer Canvas v104/v105**, avec les vrais profils hybrides, layouts, lanes, barriers, gates et covers du pack. Le harness utilise le fallback graphique local lorsque les PNG complets du dépôt ne sont pas montés.

## Hadley’s Hope — Colony Street

![Hadley street](report-captures/v105-hadley-street-runtime-qa.png)

Vérifie : lanes distinctes, habitat masses, passage de profondeur, covers intégrées à la rue et secret secondaire.

## Sentry Corridor — Killbox

![Sentry killbox](report-captures/v105-sentry-killbox-runtime-qa.png)

Vérifie : cinq lanes du profil DEPTH, barrières de killbox, axes de sentry, passages de repli et covers v105.

## Queen Nursery — Basin

![Nursery basin](report-captures/v105-nursery-basin-runtime-qa.png)

Vérifie : egg field structuré, royal ribs, corridors de profondeur, grande zone lisible pour la Reine et secret royal non obligatoire.

## Sulaco — Airlock Finale

![Airlock finale](report-captures/v105-airlock-finale-runtime-qa.png)

Vérifie : centre de duel dégagé, passages vers le sas, zones latérales de cover, aucune obstruction devant l’axe P-5000/Reine/airlock.

## Lecture QA

Les rectangles pleins représentent les masses structurelles/cover. Les cadres pointillés représentent les passages inter-lanes. Les lignes horizontales représentent les lanes physiques. Le but n’est pas de remplacer les assets finaux mais de prouver la géométrie room-by-room calculée par v105.
