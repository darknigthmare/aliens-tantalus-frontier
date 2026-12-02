# Alien Resurrection DLC V103 — Hybrid Visual Level Design

V103 prolonge V102 sans modifier les règles de perspective déjà validées. La priorité est désormais le **level design réel des 21 segments en profondeur** : rendre la profondeur utile, lisible et cohérente avec l’Auriga, la ruche et le Betty.

## Ajouts techniques

- `mire-alien-resurrection-v103.js` : état V103, 12 règles de Codex visuel supplémentaires, validation et résumé de résolution.
- `mire-alien-resurrection-level-v103.js` : 21 définitions de décor profondeur, thèmes, parallax, obstacles, occluders et caméra.
- `mire-alien-resurrection-runtime-v103.js` : collisions de profondeur, steering ennemi, formation des compagnons, parallax/foreground, seam frames, HUD et sauvegarde V103.

## Contenu V103

- 21 décorations 2.5D dédiées.
- 63 couches de parallaxe.
- 63 props de profondeur avec collision.
- 42 occlusions de premier plan.
- 5 lignes de profondeur minimum par salle 2.5D.
- 12 nouvelles règles du Codex, pour un total de 28 règles hybrides.
- Thèmes : dock, cargo, emergency, gym, medical, father, hive, royal, chase et Auriga générique.

## Principes protégés

Les séquences suivantes restent profil 2D : cuisines noyées, shaft/monte-charge, chasse étroite du Betty et baie finale du Newborn. Ces exclusions sont volontaires et testées.

## Rapport visuel

Voir `docs/RAPPORT_VISUEL_V103.md` et `docs/RAPPORT_VISUEL_V103.pdf`.
