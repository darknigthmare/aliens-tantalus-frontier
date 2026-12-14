# Xeno Trials V259 — Relais

Dans **Parcours individuels → Arbiter / Relais**, ouvrez **Le standard → Runner albinos → La sonnerie de cabine** pour commencer. Le terminal vous place sur le chapitre. Vous pouvez lire le briefing, puis confirmer les combattants et l’arène. Les quatre lignes se jouent dans l’ordre de votre choix, même sans avoir terminé [Manifeste](V258-GAMEPLAY.md).

## Huit voix en litige

La navette a quitté le Tantalus. Huit passagers continuent pourtant à voter à bord de la station. Chaque ligne de l’enquête regroupe 19 dépositions, à reconstituer en quatre combats chacune.

| Ligne | Piste | Pièce recherchée |
| --- | --- | --- |
| A | Le standard | Les appels des passagers avant leur départ |
| B | La chambre froide | L’origine des pulsations relevées dans les capsules vides |
| C | Les scellés | Les noms associés aux caisses de service |
| D | La contre-signature | Les mandats employés lors du vote |

La première victoire dans chaque chapitre rapporte un bonus de 120, 160, 200 puis 300 crédits. Les chapitres prêtent leur modèle. Gagner la finale autorise le combattant dans les autres sélections. Un combat rejoué ne redonne pas le bonus de première victoire. Les 19 dossiers terminés d’une ligne révèlent sa conclusion. Les quatre lignes complètes dévoilent le sort des huit suffrages.

Les lieux et les adversaires sont des simulations MIRE. Cette enquête est originale. Elle utilise les modèles et les décors déjà présents dans les deux éditions. Les variantes conservent leurs identifiants propres et les références de leurs fiches.

## Trois objectifs de jeu

| Objectif | V258 | V259 |
| --- | ---: | ---: |
| Arènes accessibles au premier chapitre | 69/132 | 132/132 |
| Modèles xénomorphes avec parcours | 54/130 | 130/130 |
| Modèles avec parcours dans les six familles | 126/202 | 202/202 |
| Chapitres disponibles | 504 | 808 |

**Les visas.** Chaque arène remportée vaut un visa, quel que soit le dossier. « Prochain visa manquant » dirige vers la première mission d’un lieu encore vierge. Le raccourci tient compte des victoires des anciennes versions. À partir de zéro, 132 premiers chapitres suffisent pour visiter les 132 lieux. Le registre de Manifeste permet toujours de choisir un lieu précis.

**Les chapitres de Relais.** La recherche porte sur les combattants et les titres et lieux des chapitres accessibles. Changez de ligne ou sélectionnez « Tous les parcours » pour inclure les éditions précédentes. Les filtres distinguent les dossiers vierges, en cours, en attente de finale ou terminés. Entrée dans le champ de recherche place le focus sur le premier résultat. Une fiche indique le chapitre à suivre. Aucun de ces raccourcis ne lance un duel à votre place.

**L’archive signée.** Les 304 victoires de Relais et les 504 chapitres antérieurs sont nécessaires pour la dernière inscription de MIRE. Les 132 visas seuls ne suffisent pas. La clôture est narrative et indépendante du catalogue des illustrations.

## Vérifications

La série conserve les acquis jusqu’à la V258 au commit `0f388e7f`. Seules les victoires consécutives du début de chaque nouveau dossier sont retenues dans `modesV119.characterRoutesClearedV259`. Le jeu recalcule les visas et les conclusions depuis ces données et les dossiers antérieurs. Une sauvegarde en cours conserve la priorité sur les raccourcis du menu.

Les tests de configuration utilisent des reçus préparés pour vérifier chaque prérequis et la limite de 807 à 808 chapitres. Les essais de combat séparés ont remporté les 304 nouveaux chapitres contre le CPU sur un profil neuf, puis vérifié les 504 précédents sur un profil par dossier. Les contrôles utilisent des commandes automatiques, avec export, import et reprise du combat. Les écrans français et anglais présentent les mêmes règles. Les filtres ne modifient pas la sauvegarde.

```sh
npm run test:trials:v259
node scripts/xeno-trials-completion-v259.mjs --html > /tmp/Xeno-Trials-V259-Avancement.html
```

Le rapport suit séparément les dessins dédiés, les trois poses par modèle et les exigences de la bible. Le passage à 100 % concerne la présence des parcours et l’accès initial aux arènes. Le registre des dessins V240–V254 reste à 76 modèles sur 202.
