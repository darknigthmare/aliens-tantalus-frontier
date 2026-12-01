# MIRE Archive 004 — Alien Resurrection / Alien 4 — V92

DLC jouable pour **Aliens: Tantalus Frontier** sous forme d’archive MIRE isolée. Il reconstruit les grands événements d’**Alien: Resurrection** à bord de l’USM Auriga puis du Betty, sans modifier la chronologie principale de Tantalus en 2204 et sans recopier les dialogues du film.

## Intégration

- Campagne : `mire-archive-004-alien-resurrection`
- Opération : `mire-archive-004`
- Monde existant réutilisé : `world-14-usm-auriga`
- Mode : `MIRE`
- Template de base : `ship-interior-vertical`
- Runtime isolé : `mire-alien-resurrection-runtime-v92.js`
- Layout authoré : **20 secteurs / 60 salles / 59 transitions / 20 setpieces** (`mire-alien-resurrection-level-v92.js`)
- État persistant : `specialOperation.alienResurrectionV92`
- Schéma : `ALIEN_RESURRECTION_SCHEMA_V92 = 1`
- Registre après installation : **441 campagnes / 20 directives**

## Campagne — 20 chapitres

1. **Clone n°8** — réveil de Ripley 8, laboratoire génétique, extraction de la Reine.
2. **Le Betty** — arrivée de l’équipage mercenaire et accostage.
3. **Cargaison vivante** — transfert des hôtes cryogénisés.
4. **Confinement** — premiers adultes xénomorphes et tension du bloc xénobiologique.
5. **Sang acide** — brèche du confinement et corrosion structurelle.
6. **Effondrement de la sécurité** — coursives USM en perte de contrôle.
7. **Alliance forcée** — jonction avec le groupe du Betty.
8. **Les sept précédentes** — laboratoire des clones ratés et choix de miséricorde.
9. **Les hôtes** — salle d’incubation et récupération de Purvis.
10. **Cuisines inondées** — traversée sous l’eau avec oxygène et poursuivants nageurs.
11. **Le monte-charge** — section verticale et attaque durant la remontée.
12. **Trahison** — confrontation avec la sécurité / Wren.
13. **Call** — révélation synthétique et redirection de l’Auriga.
14. **Compte à rebours biologique** — séquence Purvis chronométrée.
15. **La ruche de l’Auriga** — combat au cœur du nid.
16. **Mutation de la Reine** — découverte du nouveau cycle reproductif.
17. **Le Newborn** — naissance et bascule du dernier acte.
18. **Course vers le Betty** — poursuite armée jusqu’au vaisseau.
19. **Passager clandestin** — Newborn à bord du Betty.
20. **Décompression** — final : le Newborn ne peut être neutralisé que par expulsion dans le vide.

## Systèmes spécifiques

### Ripley 8

- santé minimale renforcée pour le runtime MIRE ;
- résistance partielle à l’acide ;
- **Xeno-Sense** calculé en temps réel selon la proximité des menaces ;
- suivi du pic de perception pour un défi dédié ;
- état isolé du personnage : aucun changement permanent du Marine de la campagne principale.

### Cuisines inondées

- jauge d’oxygène dédiée ;
- consommation accrue en déplacement rapide ;
- dégâts de noyade à O₂ = 0 ;
- poursuivants xénomorphes adaptés à la séquence ;
- métrique de temps passé sous l’eau ;
- défi « Apnée parfaite ».

### Newborn

- entité Apex dédiée ;
- boss persistant entre les chapitres 19 et 20 ;
- plancher de santé à 18 % ;
- toute tentative de mise à mort conventionnelle est annulée ;
- le HUD avertit que les armes sont insuffisantes ;
- seule la décompression du chapitre final l’élimine et autorise la fin de l’archive.

### MIRE / fidélité

- score de synchronisation de 0 à 100 ;
- pénalités et bonus liés aux événements de l’archive ;
- 24 preuves physiques MIRE ;
- 12 défis ;
- épilogue d’archive étendue débloqué lorsque suffisamment de preuves sont récupérées ;
- sauvegarde/reprise liée à l’identité de déploiement ;
- reprise en plein combat reconstruite de façon déterministe pour éviter les softlocks dus aux IDs d’entités obsolètes.

## Preuves MIRE — 24

Dossiers de clonage, rapport d’extraction de la Reine, manifeste du Betty, transfert cryogénique, télémétrie des cellules, corrosion, rupture de confinement, ordre d’évacuation, armurerie, dossiers des clones 1/7, incinération, liste des hôtes, plan hydraulique, journal du monte-charge, balistique, interface de Call, trajectoire Auriga, incubation Purvis, carte de ruche, mutation de la Reine, signature du Newborn, intrusion dans le Betty et journal de décompression finale.

## Défis — 12

- Archiviste de l’Auriga
- Miséricorde n°7
- Apnée parfaite
- Instinct xénomorphe
- Jusqu’au bout
- Équipage réduit
- Pas une cible
- Vide spatial
- Clone résilient
- Réflexes augmentés
- Chasse inversée
- Archive étendue

## Installation

Depuis le dossier du pack :

```bash
node scripts/install-alien-resurrection-v92.mjs --root=/chemin/vers/aliens-tantalus-frontier
```

Puis dans le projet :

```bash
node scripts/verify-alien-resurrection-v92.mjs
npm run check
```

L’installateur :

1. crée une sauvegarde `.alien-resurrection-v92-backup` ;
2. copie les deux modules V92 ;
3. ajoute l’opération MIRE 004 au registre ;
4. passe le catalogue de 440 à 441 campagnes ;
5. passe le registre de 19 à 20 directives ;
6. branche le mixin V92 dans `GameEngine` ;
7. met à jour les compteurs visibles de l’interface ;
8. installe le test QA du DLC.

Il est **idempotent** : le lancer deux fois n’ajoute pas de doublons.

## Retour arrière

```bash
node scripts/revert-alien-resurrection-v92.mjs --root=/chemin/vers/aliens-tantalus-frontier
```

Le script restaure les quatre fichiers modifiés et supprime uniquement les nouveaux fichiers qui n’existaient pas avant l’installation.

## QA réalisée

`verify-alien-resurrection-v92.mjs` :

- contrat de contenu 20/16/24/12 ;
- contrat de niveau Auriga/Betty (60 salles, 59 transitions, 20 setpieces) ;
- topologie de campagne ;
- nettoyage/clamp de sauvegarde ;
- copie d’état non liée ;
- calcul des défis/récompenses ;
- prise de contrôle des portes/objectifs génériques ;
- reprise en plein combat sans softlock ;
- poursuite du chapitre 18 ;
- impossibilité de tuer le Newborn par dégâts classiques ;
- final par décompression.

Résultat courant : **11/11 tests OK**.

`verify-installer-v92.mjs` : installation x2, QA dans la copie installée, puis restauration bit-à-bit du fixture. Résultat : **OK**.

## Publication GitHub

La branche prévue est `codex/alien-resurrection-v92`. La connexion GitHub actuelle autorise la lecture du dépôt mais l’API refuse la création de référence avec HTTP 403 (`Resource not accessible by integration`). Le pack est donc fourni localement sans prétendre qu’un push ou un déploiement a eu lieu.
