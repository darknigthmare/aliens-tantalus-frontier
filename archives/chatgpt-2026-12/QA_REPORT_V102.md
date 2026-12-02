# QA — Alien Resurrection V102 — Hybrid View

## Résultat

**V102 : 54/54 PASS**

Régression cumulative :

| Couche | Résultat |
|---|---:|
| V92 | 11/11 |
| V93 | 22/22 |
| V94 | 22/22 |
| V95 | 27/27 |
| V96 | 31/31 |
| V97 | 39/39 |
| V98 | 40/40 |
| V99 | 52/52 |
| V100 | 54/54 |
| V101 | 42/42 |
| V102 | 54/54 |
| **Total** | **394/394** |

## Validation de la matrice

- 20 chapitres ;
- 3 segments par chapitre ;
- 60 segments ;
- 21 profondeur 2.5D ;
- 39 profil 2D ;
- 17 changements de perspective ;
- 16 règles Codex ;
- final Newborn intégralement profil ;
- cuisines noyées intégralement profil ;
- shaft intégralement profil ;
- Betty chapitre 19 intégralement profil.

## Tests runtime V102

La suite vérifie notamment :

- création/sanitization de l’état V102 ;
- activation uniquement dans MIRE 004 ;
- sélection automatique du mode selon chapitre/salle ;
- reprojection du joueur dans la bande Y ;
- déplacement haut/bas ;
- esquive et cooldown ;
- impossibilité de répéter l’esquive en maintenant le bouton ;
- invulnérabilité uniquement combat ;
- noyade/environnement non bloqués ;
- poursuite Y des ennemis ;
- clamp de profondeur des ennemis ;
- transition conforme à la matrice ;
- transition différée pendant grapple ;
- transition interdite pendant décompression ;
- couture architecturale enregistrée ;
- retour profil et nettoyage profondeur ;
- onglet `VUE HYBRIDE` ;
- rendu du Codex in-game ;
- projection visuelle réversible ;
- sauvegarde/reprise profondeur ;
- rejet de schéma invalide ;
- payload final V102 ;
- cohérence des IDs de chapitres ;
- contrats source du contrôle profondeur, de l’esquive et des événements de transition.

## Régression V92→V101

Toutes les suites antérieures passent après ajout V102 : **340/340 PASS** avant les 54 tests V102.

## Installateur

`verify-installer-v102.mjs` valide :

- main propre → V102 ;
- installation V102 répétée ;
- V102 → main ;
- V92 → V102 → V92 ;
- V93 → V102 → V93 ;
- V94 → V102 → V94 ;
- V95 → V102 → V95 ;
- V96 → V102 → V96 ;
- V97 → V102 → V97 ;
- V98 → V102 → V98 ;
- V99 → V102 → V99 ;
- V100 → V102 → V100 ;
- V101 → V102 → V101.

## Syntaxe

**77 fichiers JS/MJS : `node --check` PASS.**

## Limite de validation

La logique, la géométrie authorée, les transitions, la sauvegarde et les contrats de rendu sont testés. Une passe visuelle sur le navigateur réel reste recommandée avant publication commerciale pour juger les amplitudes de parallaxe, la lisibilité des occlusions et l’échelle artistique des sprites définitifs.
