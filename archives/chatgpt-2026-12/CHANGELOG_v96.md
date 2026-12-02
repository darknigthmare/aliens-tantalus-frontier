# ALIENS 1986 v96 — Room-by-Room & Contextual Action Pass

Cette passe conserve les 162 objectifs/conditions existants et ajoute une couche de mise en scène physique sans inflation de checklist.

## Contenu
- 16 plans room-by-room, un par chapitre.
- 64 stations physiques, exactement une par set-piece v94.
- 13 familles d'effets contextuels : ammo, archive, command, companion, defer-airlock, inspect, medical, power, scan, secure, sentry-survey, technical, vehicle.
- Chaque station est ancrée à un prop v90 existant : console, medbay, rack, balise, terminal, sentry mark, antenne, cocon, airlock, etc.
- Interaction à portée, usage unique, feedback visuel, caption et télémétrie.
- Animation contextualisée de l'opérateur et du rôle MIRE projeté v95.
- Sauvegarde/reprise des stations utilisées et de la télémétrie v96.
- Médaille `v96-room-by-room-complete` si les quatre stations du chapitre ont été utilisées.

## Garde-fous
- aucune station ne valide directement un objectif principal ;
- aucune sentry n'est rechargée automatiquement ;
- les réparations véhicule sont légères (+8 coque maximum par station véhicule) ;
- soins limités à +15 santé / +5 armure ;
- munitions limitées à +30 réserve ;
- scans/relevés révèlent temporairement mais ne détruisent ni n'éliminent de menace ;
- le sas du chapitre 16 reste entièrement piloté par le runtime v90 : v96 affiche un rappel avant disponibilité puis délègue l'interaction réelle.

## Compatibilité / QA
- installation directe 95.0.0 → 96.0.0 : PASS ;
- installation cumulative 94.0.0 → 95.0.0 → 96.0.0 : PASS ;
- `npm run check` : PASS sur les fixtures positives ;
- mode déjà installé 96.0.0 : idempotent ;
- rollback direct après QA DLC puis échec volontaire de `npm run check` : retour exact 95.0.0, hashes restaurés, aucun fichier v96 résiduel ;
- rollback cumulatif depuis une fixture 94.0.0 volontairement cassée : retour exact 94.0.0, hashes restaurés.
