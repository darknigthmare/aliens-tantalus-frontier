# MIRE Archive 004 — Alien Resurrection V96

V96 est une livraison cumulative du DLC **Alien Resurrection** pour **Aliens: Tantalus Frontier**. Elle contient V92, V93, V94, V95 et la nouvelle couche V96.

## Installation

Depuis ce dossier :

```bash
node scripts/install-alien-resurrection-v96.mjs --root=/chemin/vers/aliens-tantalus-frontier
```

Puis dans le projet cible :

```bash
node scripts/verify-alien-resurrection-v96.mjs
npm run check
```

L’installateur accepte directement un `main` propre ou un projet déjà équipé de V92, V93, V94 ou V95. Il est idempotent : une deuxième exécution ne doit pas dupliquer l’intégration.

## Retour arrière

Après installation, le script de rollback est copié dans le projet cible :

```bash
node scripts/revert-alien-resurrection-v96.mjs --root=/chemin/vers/aliens-tantalus-frontier
```

Le rollback restaure exactement l’état précédant V96. Sur une upgrade depuis V95, il revient donc à V95, pas au `main` nu.

## Ce qu’ajoute V96

V96 conserve les 20 chapitres physiques plein format et ajoute :

- 20 courtes cinématiques **in-engine**, une par chapitre ;
- 40 beats de dialogue originaux et contextuels ;
- caméra de reconstruction MIRE et scènes skippables ;
- état persistant de l’USM Auriga : coque, puissance, incendie, inondation, infestation ;
- blessures persistantes de 8 compagnons sans casser les morts historiques ;
- triage physique au medkit ;
- compagnons critiques temporairement incapables d’apporter leur soutien V95 ;
- quatre profils de difficulté propres au DLC : Archive, Standard, Vétéran et Cauchemar ;
- difficulté appliquée à l’oxygène, au compte à rebours de Purvis, à la pression du directeur, aux blessures des compagnons et au scoring temps ;
- un rapport chiffré et une note S/A/B/C/D après chaque chapitre ;
- migration automatique V95 → V96.

Les cinématiques ne sont pas des vidéos pré-rendues : elles utilisent le niveau courant, les personnages déjà présents, la caméra runtime et le HUD. Le combat est momentanément gelé pour éviter qu’un ennemi puisse tuer Ripley pendant une scène.

## Assets

Aucun nouvel asset V96 n’est obligatoire. Les 19 slots optionnels de V94 restent utilisables et les fallbacks runtime permettent au DLC de fonctionner sans nouveaux PNG/WebP/WAV.

Les dialogues V96 sont du texte original de la reconstruction et ne recopient pas les dialogues du film.

## QA

- V92 : 11/11
- V93 : 22/22
- V94 : 22/22
- V95 : 27/27
- V96 : 31/31
- cumul : **113/113 tests gameplay**
- 35 fichiers JS/MJS vérifiés par `node --check`
- clean install ×2 : PASS
- upgrade/revert V92 → V96 : PASS
- upgrade/revert V93 → V96 : PASS
- upgrade/revert V94 → V96 : PASS
- upgrade/revert V95 → V96 : PASS

La publication GitHub/Vercel n’est pas incluse dans cette archive et n’est pas annoncée comme effectuée.
