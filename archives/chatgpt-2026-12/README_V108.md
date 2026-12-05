# Alien Resurrection DLC - V108

V108 est une livraison cumulative pour Aliens: Tantalus Frontier. Elle conserve V92-V107 et ajoute une couche d'integrite structurelle aux 21 arenes hybrides 2.5D.

## Installation

Depuis la racine du projet cible :

```bash
node scripts/install-alien-resurrection-v108.mjs --root=/chemin/vers/le/projet
node scripts/verify-alien-resurrection-v108.mjs
npm run check
```

## Rollback

```bash
node scripts/revert-alien-resurrection-v108.mjs --root=/chemin/vers/le/projet
```

L'installateur est idempotent et peut mettre a niveau V92...V107. Le rollback restaure exactement l'etat precedent a V108.

## Points majeurs V108

- 42 obstacles structurels a integrite persistante.
- 63 volets d'urgence soft-seal.
- 105 noeuds de reponse de ligne.
- 126 fractures/brisures liees a l'etat reel.
- Effondrement d'obstacle ouvrant un raccourci de profondeur.
- Protection anti-softlock : l'objectif et les coutures obligatoires ne peuvent pas etre condamnes.
- Evitement acide/corps/alerte par les compagnons.
- Sauvegarde/reprise de l'integrite structurelle.
- Codex hybride porte a 88 regles.
- Rapport visuel V108 fourni en PDF et Markdown.
