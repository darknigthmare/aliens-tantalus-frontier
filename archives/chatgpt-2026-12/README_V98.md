# MIRE Archive 004 — Alien Resurrection V98

V98 est une mise à niveau cumulative du DLC Alien Resurrection pour Aliens: Tantalus Frontier. Elle inclut intégralement V92 à V97 et ajoute le Replay MIRE, les modificateurs de replay, les rencontres élites optionnelles, les statistiques de run, les meilleurs scores par chapitre et huit déblocages post-campagne.

## Installation
Depuis la racine du projet :

```bash
node /chemin/vers/le/pack/scripts/install-alien-resurrection-v98.mjs --root=/chemin/vers/aliens-tantalus-frontier
node scripts/verify-alien-resurrection-v98.mjs
npm run check
```

L’installateur accepte le `main` propre ainsi que les packs V92, V93, V94, V95, V96 et V97. Il est idempotent.

## Retour arrière

```bash
node scripts/revert-alien-resurrection-v98.mjs --root=/chemin/vers/aliens-tantalus-frontier
```

Le rollback restaure exactement l’état qui précédait V98, y compris lorsqu’il s’agissait d’une version V92–V97.

## Nouveautés V98

- 20 contrats Replay MIRE, un par chapitre.
- 20 terminaux/contrats de replay.
- 6 modificateurs : Silence radar, Chargeur sec, Poumons de verre, Auriga hostile, Acide et verre, Aucun répit.
- 5 vagues élites optionnelles sur les chapitres 5, 11, 12, 15 et 19.
- replay strictement isolé : l’état canon V92–V97 est cloné puis restauré après victoire ou échec.
- meilleur temps, meilleur score, grade et modificateurs mémorisés par chapitre.
- score de replay tenant compte du temps, des kills, des dégâts et du multiplicateur de modificateurs.
- grades de replay S/A/B/C/D.
- statistiques globales : distance, tirs, kills, dégâts, temps critique, pic d’ennemis, usages tracker/triage.
- 8 déblocages post-campagne : console replay, tenues, galerie Auriga, dossier Newborn, Director's Cut, défi Clone parfait et épilogue Terre.
- HUD V98 ajouté sans remplacer les HUD V92–V97.
- migration automatique depuis une sauvegarde V97.

## Qualification

- V92 : 11/11
- V93 : 22/22
- V94 : 22/22
- V95 : 27/27
- V96 : 31/31
- V97 : 39/39
- V98 : 40/40
- Total : 192/192 tests gameplay
- Installateur V98 : main x2 + V92/V93/V94/V95/V96/V97 upgrade/revert PASS
- Syntaxe : 49 fichiers JS/MJS PASS
- Soak V98 : 24 000 ticks supplémentaires sur les 20 chapitres PASS

Aucun push GitHub/Vercel n’est réalisé par ce pack.
