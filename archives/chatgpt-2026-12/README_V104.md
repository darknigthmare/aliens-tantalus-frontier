# ALIENS: TANTALUS FRONTIER — MIRE Archive 004: Alien Resurrection V104

V104 est une mise à niveau cumulative de V103 centrée sur la navigation réelle des salles 2.5D.

## Installation

Depuis la racine du projet Tantalus Frontier :

```bash
node /chemin/vers/le/pack/scripts/install-alien-resurrection-v104.mjs --root=/chemin/vers/le/projet
node scripts/verify-alien-resurrection-v104.mjs
npm run check
```

L’installateur accepte le `main` propre ou une installation V92 à V103 et crée `.alien-resurrection-v104-backup`.

## Retour arrière

```bash
node scripts/revert-alien-resurrection-v104.mjs --root=/chemin/vers/le/projet
```

Le rollback restaure exactement l’état précédant V104.

## V104 en bref

- 21 salles de profondeur 2.5D conservées.
- 5 lignes de profondeur authorées par salle : 105 ancres.
- 4 liaisons adjacentes par salle : 84 liens.
- 6 portails de contournement par salle : 126 portails.
- 21 balises d’objectif diégétiques.
- 42 portes de couture entrée/sortie.
- IA Xénomorphe à choix de ligne/portail.
- Occlusion de premier plan adaptative autour de Ripley et de l’objectif.
- Séparation de formation pour les compagnons.
- Orientation de déplacement avant/arrière/latérale en profondeur.
- Hystérésis de caméra par ligne.
- 12 règles supplémentaires du Codex hybride, 40 règles cumulées.
- Rapport illustré V104 inclus.

Les chapitres 10, 11, 19 et 20 conservent leurs séquences profil 2D protégées.

Aucun push GitHub ou déploiement Vercel n’est effectué par ce pack.
