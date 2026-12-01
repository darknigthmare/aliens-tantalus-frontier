# MIRE Archive 004 — Alien Resurrection V97

V97 est la livraison cumulative du DLC **Alien Resurrection** pour **Aliens: Tantalus Frontier**. Elle contient toutes les couches V92 à V96 et ajoute une passe de robustesse de progression : objectifs principaux physiques, checkpoints de survie et événements réactifs de l’USM Auriga.

## Installation

Depuis ce dossier :

```bash
node scripts/install-alien-resurrection-v97.mjs --root=/chemin/vers/aliens-tantalus-frontier
```

Puis dans le projet cible :

```bash
node scripts/verify-alien-resurrection-v97.mjs
npm run check
```

L’installateur accepte directement un `main` propre ou une installation V92, V93, V94, V95 ou V96. Il est idempotent : une deuxième exécution ne duplique pas la campagne, le runtime ni les compteurs.

## Retour arrière

Après installation, le script de rollback V97 est copié dans le projet cible :

```bash
node scripts/revert-alien-resurrection-v97.mjs --root=/chemin/vers/aliens-tantalus-frontier
```

Le rollback restaure exactement l’état précédant l’installation V97. Une upgrade depuis V96 revient donc à V96, une upgrade depuis V95 revient à V95, etc.

## Ce qu’ajoute V97

V97 conserve tout le contenu V92–V96 et ajoute :

- **60 objectifs principaux physiques**, trois par chapitre ;
- objectif courant affiché dans le HUD et dans le libellé de phase ;
- conditions scénaristiques réelles pour les étapes sensibles : corrosion acide, Clone n°7, Purvis, Wren, FATHER, ruche, Reine, Newborn et baie de décompression ;
- **checkpoint automatique à chaque objectif validé** ;
- sauvegarde au checkpoint de la santé, des munitions, medkits, oxygène et temps restant de Purvis ;
- reprise protégée contre les états perdus d’avance : minimum de santé, réserve respiratoire en chapitre 10 et temps viable pour Purvis en chapitre 14 ;
- **60 zones réactives**, trois par chapitre ;
- trois familles d’incidents : panne de lumière, vapeur/pression et tremblement de coque ;
- incidents conditionnés par la dégradation persistante de l’Auriga V96 ;
- réactions/dialogues contextuels lors des objectifs et incidents ;
- verrouillage uniquement des sorties qui dépendent réellement d’un objectif scénaristique conditionnel ;
- migration automatique des sauvegardes V96 : les anciens chapitres sont rétro-validés, sans forcer le joueur à recommencer la campagne ;
- profil de stress longue durée de **18 000 ticks**, soit 300 secondes simulées réparties sur les 20 chapitres.

Les objectifs V97 ne remplacent pas les mécaniques précédentes. Ils les matérialisent et les raccordent : le choix du Clone n°7 reste celui de V93, FATHER reste en trois étapes, Purvis garde son timer, et le final Newborn reste celui des couches V93/V94.

## Assets

Aucun nouvel asset V97 n’est obligatoire. Les slots graphiques optionnels introduits précédemment continuent d’utiliser les fallbacks du runtime si aucune image dédiée n’est présente.

Les barks V97 sont des textes originaux de reconstruction MIRE et ne recopient pas les dialogues du film.

## QA

- V92 : 11/11
- V93 : 22/22
- V94 : 22/22
- V95 : 27/27
- V96 : 31/31
- V97 : 39/39
- cumul : **152/152 tests gameplay**
- stress longue durée : **18 000 ticks PASS**
- 42 fichiers JS/MJS vérifiés par `node --check`
- clean install ×2 : PASS
- upgrade/revert V92 → V97 : PASS
- upgrade/revert V93 → V97 : PASS
- upgrade/revert V94 → V97 : PASS
- upgrade/revert V95 → V97 : PASS
- upgrade/revert V96 → V97 : PASS

La publication GitHub/Vercel n’est pas incluse et n’est pas annoncée comme effectuée.
