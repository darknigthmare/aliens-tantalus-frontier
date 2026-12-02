# Aliens: Tantalus Frontier — MIRE Archive 004: Alien Resurrection V100

V100 est une livraison cumulative du DLC Alien Resurrection. Elle inclut les couches V92 à V99 et ajoute une console MIRE complète destinée à rendre la campagne, le Replay et le Director's Cut utilisables sans passer par des commandes de développement.

## Installation

Depuis le dossier de ce pack :

```bash
node scripts/install-alien-resurrection-v100.mjs --root="CHEMIN_DU_PROJET_ALIENS_TANTALUS_FRONTIER"
```

Puis, depuis le projet installé :

```bash
node scripts/verify-alien-resurrection-v100.mjs
npm run check
```

L'installateur accepte :

- le `main` propre actuellement audité ;
- V92, V93, V94, V95, V96, V97, V98 ou V99 déjà installée ;
- une seconde exécution V100 sans duplication.

## Retour arrière

Après installation, le projet contient son propre script de restauration :

```bash
node scripts/revert-alien-resurrection-v100.mjs
```

Il restaure exactement l'état présent juste avant V100, y compris si cet état était V92 à V99.

## Console MIRE V100

Deux accès sont disponibles :

- `F2` pendant le DLC ;
- cinq terminaux physiques MIRE, un au début de chacun des cinq actes.

La console met automatiquement la simulation en pause et restaure l'état de pause antérieur à sa fermeture.

### Onglets

1. **Campagne** — chapitre actif, 3 objectifs principaux, rapport, état persistant de l'USM Auriga et mode HUD.
2. **Replay** — navigateur des 20 chapitres, records et 6 modificateurs combinables.
3. **Director** — sélection des 4 presets de New Game+/Director's Cut et lancement du run.
4. **Insights** — solde MIRE et achat des 6 méta-améliorations V99.
5. **Archives** — 24 preuves, 12 maîtrises, setpieces et 8 déblocages post-campagne.
6. **Statistiques** — records Replay, statistiques de run, Director et santé de sauvegarde.

### HUD

Trois variantes persistantes :

- **Tactique** — objectif + état Auriga + cartes de menace ;
- **Compact** — ligne de progression condensée ;
- **Minimal** — retire la surcouche V100 hors événements majeurs.

## Contenu cumulé majeur

- 20 chapitres plein format ;
- 60 salles ;
- 60 objectifs principaux physiques ;
- 20 objectifs secondaires ;
- 7 chapitres à routes alternatives ;
- 24 preuves MIRE ;
- 12 maîtrises ;
- 20 cinématiques in-engine ;
- 40 beats de dialogue ;
- casting persistant du Betty/Auriga ;
- Xénomorphes Auriga avec rôles de meute ;
- Facehuggers d'attaque ;
- poursuite sous-marine ;
- Purvis avec timer et stabilisation ;
- Call/FATHER en trois étapes ;
- Newborn persistant et final de décompression multi-étapes ;
- Replay MIRE des 20 chapitres ;
- 6 modificateurs Replay ;
- 5 vagues élites optionnelles ;
- Director's Cut/New Game+ 20 chapitres ;
- 4 presets, 5 actes, vies et ressources persistantes ;
- 6 méta-upgrades Insights ;
- audit et réparation de sauvegarde ;
- console MIRE V100 complète ;
- 5 terminaux physiques ;
- 8 cartes de menace/setpiece ;
- 3 modes de HUD.

## QA V100

- V100 : **54/54 PASS**
- cumul V92 → V100 : **298/298 tests gameplay PASS**
- installation propre ×2 : PASS
- upgrades V92/V93/V94/V95/V96/V97/V98/V99 → V100 : PASS
- rollback vers chaque version précédente : PASS
- **63 fichiers JS/MJS** vérifiés par `node --check`

Aucun push GitHub/Vercel n'est réalisé par ce pack. L'installation reste locale et réversible.
