# v104 — Parallax / Graphic Families / Level-Design Codex Pass

## Level design visuel

- Nouveau **Codex Level Design & Parallax Aliens 1986 v104** obligatoire pour les 16 chapitres.
- 10 plans de parallaxe normalisés : horizon, macro, far, weather, mid, gameplay, near, foreground, light/VFX, grade.
- 11 familles graphiques dédiées : Gateway, Sulaco Clean, Acheron Storm, Hadley Ruin, Operations Defense, Processor Industrial, Landing Zone, Medlab Clinical, Hive Resin, Nursery Royal, Sulaco Emergency.
- 16 profils visuels chapitre par chapitre.
- Grammaire d'états `CLEAN → USED → DAMAGED → BREACHED → BURNING → DESTROYED` adaptée aux lieux.
- Règles chiffrées d'occlusion, parallaxe, densité, signage, LOD, VFX et continuité des coutures.
- Doctrine FAR/MID/NEAR/GAMEPLAY/FOREGROUND/VFX issue des meilleurs principes du DLC Alien mais réécrite pour Aliens.

## Runtime

- Nouveau `aliens-1986-visual-codex-v104.js`.
- Nouveau `aliens-1986-runtime-v104.js`, couche externe de v103.
- Chargement automatique de slots FAR/MID/FOREGROUND déjà présents dans Tantalus lorsque disponibles.
- Fallback procédural lorsque l'asset dédié manque.
- Parallaxe et color grade spécifiques au chapitre.
- Foregrounds/occluders soumis au budget du Codex.
- États DOM/CSS synchronisés avec la famille graphique et le niveau de dégâts.

## CSS production

- Nouveau `aliens-1986-v104.css` d'environ 20 Ko.
- Refonte scoped du shell mission, toolbar, frame, log, touch controls, selector Hybrid/Classic, panneau DLC, chapter cards et états damaged/critical.
- Variables par famille graphique.
- Support responsive, `prefers-reduced-motion` et `prefers-contrast: more`.
- Aucun fichier de police embarqué.

## Compatibilité

- v103 Hybrid Gameplay Physics conservé.
- 2D classique conservée.
- 162 objectifs/conditions inchangés.
- stratégie MIRE, Newt, Reine/P-5000/sas, destruction locale, audio/VFX Gold inchangés.
