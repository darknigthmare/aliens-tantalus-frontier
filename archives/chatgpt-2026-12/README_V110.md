# Alien Resurrection DLC - V110

V110 est une reconstruction cumulative du DLC Alien Resurrection pour Aliens: Tantalus Frontier. Elle conserve les systemes V92-V109, mais retire **V109 comme reference canonique de level design**. Le placement film-authored V110 remplace le dressing procedural canonique V109 par 20 plans de chapitre / 60 salles explicitement authorees et auditees cinq fois.

## Pourquoi V110 existe

V109 augmentait fortement la densite, mais sa logique restait trop generique pour servir de reference canonique. V110 repart des fonctions de sets et sequences documentees, puis n emploie les jeux du genre que pour la mise en scene du gameplay. Aucun prop canonique V110 n est place avec Math.random, seeded, hash ou recette pseudo-aleatoire.

## Hierarchie de sources

1. Film Alien Resurrection (1997) - sequence et identite visuelle primaire.
2. Production design / screenplay - fonctions de salles, accessoires, circulation, elements coupes mais documentes.
3. Jeu officiel Alien Resurrection - source secondaire uniquement pour les zones du vaisseau non montrees / coupees quand elles sont rattachees aux dessins de production.
4. Jeux du genre - Aliens: Infestation pour lisibilite 2D; Alien vs. Predator Arcade pour staging 2.5D uniquement.
5. Invention Tantalus - dernier recours, signalee comme telle et soumise au Codex.

## Installation

Depuis la racine du projet cible :

```bash
node scripts/install-alien-resurrection-v110.mjs --root=/chemin/vers/le/projet
node scripts/verify-alien-resurrection-v110.mjs
npm run check
```

## Rollback

```bash
node scripts/revert-alien-resurrection-v110.mjs --root=/chemin/vers/le/projet
```

L installateur est idempotent. Il sait mettre a niveau V92...V109 et le rollback restaure exactement l etat precedent.

## Contenu V110

- 20 chapitres / 60 salles authorees explicitement.
- 100 passes d audit (5 par chapitre), toutes approuvees apres correction.
- 501 instances de props canoniques authorees.
- 80 regles V110 FA01-FA80.
- 240 regles hybrides cumulees.
- reutilisation spatiale deliberee du dock (chapitres 2/18) et de la chambre royale (16/17).
- conference hall corrige selon le screenplay: basket improvise, tables/chaises, pas de gym generique.
- FATHER corrige: chapelle + port manuel + relais navigation, pas de data cathedral arbitraire.
- host chamber corrige: cryotubes + systeme d oeufs au plafond.
- Level 1 / console 45V integres a la route Purvis-Wren.
- cuisines, shaft, Betty 19-20 et final Newborn proteges en profil 2D quand leur lecture precise l exige.

## Cinq audits obligatoires

A1 - Film / references
A2 - Architecture / circulation
A3 - Gameplay 2D / 2.5D
A4 - Props / dressing / causalite
A5 - QA visuelle

L audit A5 a refuse la premiere iteration V110 apres avoir detecte un bug de coordonnees des clusters de props. Ce bug a ete corrige dans le materialiseur runtime et le renderer QA, puis les 60 salles ont ete rerendues avant approbation.

## Rapport visuel

Le PDF V110 fait 26 pages: comparaison V109/V110, 20 planches chapitre, contact sheet global, dashboard audit et sources. Les captures proviennent du renderer QA instrumente alimente directement par les donnees V110. Elles ne sont pas presentees comme des captures d un Vercel public.


## Qualification finale

- V110: 42/42 PASS.
- Regression cumulative V92-V110: 860/860 PASS.
- JS/MJS: 143/143 PASS.
- JSON avant manifest V110: 29/29 PASS.
- Installateur clean x2 + upgrades/rollbacks V92...V109: PASS.
- Rapport visuel: 26 pages, rendu final verifie.
