# MIRE Archive 004 — Alien Resurrection V99

V99 est une mise à niveau cumulative du DLC Alien Resurrection pour **Aliens: Tantalus Frontier**. Elle inclut intégralement V92 à V98 et ajoute un vrai endgame **Director's Cut / New Game+** à l'échelle des 20 chapitres, une progression méta par Insights MIRE et un audit/réparateur de sauvegardes.

## Installation
Depuis la racine du projet :

```bash
node /chemin/vers/le/pack/scripts/install-alien-resurrection-v99.mjs --root=/chemin/vers/aliens-tantalus-frontier
node scripts/verify-alien-resurrection-v99.mjs
npm run check
```

L'installateur accepte le `main` propre ainsi que les packs V92, V93, V94, V95, V96, V97 et V98. Il est idempotent.

## Retour arrière

```bash
node scripts/revert-alien-resurrection-v99.mjs --root=/chemin/vers/aliens-tantalus-frontier
```

Le rollback restaure exactement l'état qui précédait V99, y compris lorsqu'il s'agissait d'une version V92–V98.

## Nouveautés V99

- New Game+ Director's Cut complet sur les 20 chapitres, séparé de la campagne canon terminée.
- 4 presets : Archive+, Auriga Collapse, Perfect Organism, Last Breath.
- 5 actes : Genesis, Breakout, Abyss, Hive, Resurrection.
- Ressources réellement persistantes entre chapitres : santé, munitions, medkits.
- Nombre de vies limité et pénalité de score à chaque mort.
- Score Director's Cut par chapitre + bonus de fin d'acte + note finale S/A/B/C/D.
- 6 améliorations méta achetables avec des Insights MIRE.
- Insights gagnés par les runs Director's Cut et par le premier replay A/S de chaque chapitre.
- Progression de presets : Archive+ → Auriga Collapse → Perfect Organism → Last Breath.
- Renforcement physique des rencontres selon le preset et l'acte en cours.
- Last Breath désactive le triage et réduit fortement les réserves.
- Méta "Poumons hybrides", "Cache du Betty", "Résilience du clone", "Routage FATHER", "Mémoire Xéno" et "Focus MIRE".
- 8 règles d'intégrité de sauvegarde.
- Quarantaine automatique d'un replay ou d'un Director's Cut orphelin sans snapshot canon.
- Réparation des index de chapitre, checkpoints, oxygène, timer Purvis et contradictions de fin de campagne.
- Sauvegarde/reprise supportée au milieu d'un run Director's Cut.
- Restauration exacte de la campagne V92–V98 après victoire ou échec du NG+.

## Qualification

- V92 : 11/11
- V93 : 22/22
- V94 : 22/22
- V95 : 27/27
- V96 : 31/31
- V97 : 39/39
- V98 : 40/40
- V99 : 52/52
- **Total : 244/244 tests gameplay**
- Installateur V99 : main x2 + V92/V93/V94/V95/V96/V97/V98 upgrade/revert PASS
- Syntaxe : **56 fichiers JS/MJS PASS**
- Soak V99 : **30 000 ticks** sur les 20 chapitres PASS

Le pack ne pousse rien sur GitHub/Vercel. Il prépare une installation locale, testée et réversible.
