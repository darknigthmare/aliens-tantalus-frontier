# v103 — Hybrid Gameplay Physics Pass

- Corrige la dérive verticale cumulative de la caméra hybride.
- Verrouille la profondeur des projectiles au moment du tir.
- Empêche un ennemi hors lane d'absorber une balle destinée à une autre profondeur.
- Projectiles hostiles filtrés par profondeur même si la cible change de lane après le tir.
- Covers, hazards, loot, pickups, stations v96 et placeables deviennent depth-aware.
- Sentry guns : profondeur de déploiement, ciblage/alerte/munitions filtrés par lane.
- M577/P-5000 : ram et destruction de covers filtrés par profondeur.
- Props/covers/hazards/placeables/pickups/projectiles rendus avec translation/scale de profondeur.
- Ciblage des Xénos amélioré : coût de profondeur intégré au choix de cible.
- Mode 2D classique inchangé ; final airlock conserve son bypass d'autorité.
