# v97.0.0 — Contextual Animation & Squad Choreography

Cette passe n'ajoute pas de nouveaux objectifs principaux : le total utile reste à 162. Elle transforme les 64 set-pieces v94 en 64 directives de blocking physique qui exploitent directement les acteurs, collisions et états d'animation du runtime existant.

## Ajouts

- 64 directives de chorégraphie, quatre par chapitre.
- 10 formations : column, stack, wedge, vehicle-column, protect, line, split, tight, crossfire et clear-zone.
- 12 postures contextuelles et 11 réactions d'entrée.
- Corrections de position douces et collisionnées, sans téléportation décorative.
- Orientation vers menace, station, compagnon, véhicule ou axe d'avance selon la scène.
- Les états natifs `ready`, `cover`, `role-support` et `hurt/flinch` servent réellement à l'animation.
- Sentry Corridor : ligne basse/cover ; Medlab : formation serrée et réactions close-contact ; Ceiling Fall : up-ready ; ruche : wedge/protect ; P-5000 et sas : clear-zone.
- Une interaction room-by-room v96 déclenche une chorégraphie de rôle v97 une seule fois.
- Sauvegarde/reprise : aucune réaction d'entrée ni carte de blocking n'est rejouée après reprise.

## Garde-fous

- Le joueur principal et le second joueur coop ne sont jamais déplacés par v97.
- Un ennemi à courte portée annule immédiatement la correction de mise en scène.
- Aucun déplacement n'est appliqué dans un véhicule, conduit, sur échelle, pendant une transition véhicule, à terre ou sous choc électrique.
- Les corrections sont limitées en vitesse et passent par les collisions du moteur.
- Un `flinch` de mise en scène n'inflige aucun dégât.
- Aucun nouvel objectif, récompense artificielle ou raccourci du sas/Reine/P-5000.
