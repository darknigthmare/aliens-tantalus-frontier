# QA Report v105 — Room-by-Room Hybrid Level Design

## Résumé

- 64/64 layouts valides.
- 17 archétypes spatiaux.
- 294 covers authorées.
- 196 passages inter-lanes.
- 116 barrières structurelles.
- 63 secrets facultatifs.
- 16/16 chapitres = 4 rooms.
- CSS v105 : 9 714 octets.
- Codex v105 : 17 616 octets.
- Installation directe v104→v105 : PASS.
- `npm run check` après installation : PASS.
- Idempotence v105 déjà installée : PASS.
- QA runtime `qa/verify-dlc-v105.mjs` : PASS.

## Cas gameplay vérifiés

- changement de lane bloqué dans une barrière ;
- même changement autorisé dans le passage associé ;
- squad, ennemis et véhicule réutilisent la contrainte de profondeur ;
- cover reconnue seulement sur la bonne lane ;
- secret détecté seulement sur sa lane ;
- canvas expose l’archétype de room actif au shell CSS ;
- resumeState v105 sérialise secrets et télémétrie ;
- 2D classique inchangée ;
- progression Gold / 162 objectifs non modifiée.

## Release / rollback

Test forcé : v104 propre → installation v105 → QA DLC réussie → `npm run check` volontairement cassé.

Résultat :
- installation échoue comme prévu ;
- retour exact à `104.0.0` ;
- hashes de tous les fichiers touchés identiques au snapshot avant installation ;
- `src/aliens-1986-room-layout-v105.js` absent après rollback ;
- `src/aliens-1986-runtime-v105.js` absent après rollback ;
- `aliens-1986-v105.css` absent après rollback.

## Rapport illustré

Les quatre captures du dossier `report-captures/` sont générées par Skia Canvas à partir des vrais profils v104/v105 : Hadley street, Sentry killbox, Queen nursery et Airlock finale. Elles servent à vérifier lanes, barrières, gates, covers et foreground, pas à remplacer les assets finaux du dépôt complet.
