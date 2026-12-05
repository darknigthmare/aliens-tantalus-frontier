# MIRE 004 — Assets hybrides V102

Le runtime V102 fonctionne sans nouveau média : la profondeur est simulée à partir des sprites et décors actuels. Ces emplacements sont des contrats optionnels pour une passe graphique ultérieure.

## Parallaxe par salle 2.5D

Pour chaque salle de profondeur, les couches recommandées sont :

- `far` : coque externe, architecture lointaine, profondeur du hangar/ruche ;
- `mid` : machines, cloisons, passerelles et silhouettes structurelles ;
- `playfield` : sol réellement jouable ;
- `foreground` : rails, câbles, brancards, tuyaux ou résine en occlusion légère ;
- `fx` : fumée, vapeur, alarmes, étincelles, pluie d’extinction, particules de résine.

Ne jamais fusionner `foreground` avec le joueur ou les ennemis.

## Personnages

Les sprites actuels restent valides. Pour une future passe directionnelle complète :

1. profil gauche ;
2. profil droite ;
3. 3/4 avant gauche/droite ;
4. 3/4 arrière gauche/droite ;
5. face/avant et dos si la feuille le permet ;
6. ombre séparée ;
7. armes/outils séparés quand leur angle doit rester indépendant.

## Règle de fallback

Aucun PNG/WAV/OGG/MP3 de ce document n’est obligatoire. L’absence d’un asset n’empêche jamais le lancement ou la progression du DLC.
