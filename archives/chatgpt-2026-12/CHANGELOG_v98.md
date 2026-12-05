# ALIENS 1986 — v98 Environmental Reaction & Damage Pass

## Portée
Cette passe ne rajoute aucun objectif : le DLC reste à 162 objectifs/conditions de gameplay. Elle synchronise les 64 set-pieces v94 avec 64 états environnementaux physiques et visuels.

## Nouveautés
- 16 plans environnementaux, 4 réactions par chapitre = 64 réactions.
- 45 modes d’éclairage, 12 familles d’atmosphère et 54 mouvements/impulsions visuelles.
- Dégradation visuelle progressive d’Hadley’s Hope et du processeur : fissures, suie, débris, fumée, arcs, vibrations.
- Sulaco : environnement propre au début, puis urgence, impacts de Reine, duel loader et décompression.
- Ruche/nurserie : pulsations de résine, cocons, œufs et ovipositeur rendus sans nouvelle collision ni hitbox.
- Portes : réaction visuelle/shudder uniquement ; l’état `open/locked` n’est jamais modifié par v98.
- Hazards : pulse visuel uniquement ; `active`, dégâts et logique restent ceux du niveau authored.
- Décompression : réaction visuelle Reine + lignes de vide ; aucun dégât v98, le kill reste exclusivement `power-loader-airlock` v90.
- Stations v96 : petit pulse visuel après leur effet existant, sans deuxième récompense.
- Sauvegarde/reprise : une réaction déjà jouée ne rejoue pas son burst d’entrée.

## Garde-fous
- aucune mutation de topologie ;
- aucun dommage caché ;
- aucun hazard activé par v98 ;
- aucune recharge sentry ;
- aucune validation d’objectif ;
- aucune modification du plancher de vie de la Reine ;
- aucun remplacement du final P-5000/sas v90.
