# QA — Alien Resurrection V98

## Résultat

**PASS**

### Régression cumulative

- V92 : 11/11
- V93 : 22/22
- V94 : 22/22
- V95 : 27/27
- V96 : 31/31
- V97 : 39/39
- V98 : 40/40
- **Total : 192/192**

### Couverture V98

Les tests V98 couvrent les registres de contenu, 20 contrats replay, 20 terminaux, 6 modificateurs, 5 vagues élites, score/grade, verrou avant fin de campagne, snapshot canon, restauration après succès/échec, tracker désactivé, munitions rares, oxygène, directeur renforcé, triage bloqué, statistiques de run, meilleurs scores, déblocages, sauvegarde/reprise, migration V97, payload, UI et soak 20 chapitres.

### Stress

Un soak additionnel de **24 000 ticks** traverse les vingt chapitres et vérifie que les valeurs principales V98 restent finies et stables.

### Installateur

PASS sur :

- main → V98 → main ;
- installation V98 répétée ;
- V92 → V98 → V92 ;
- V93 → V98 → V93 ;
- V94 → V98 → V94 ;
- V95 → V98 → V95 ;
- V96 → V98 → V96 ;
- V97 → V98 → V97.

### Syntaxe

49 fichiers JS/MJS du pack passent `node --check`.
