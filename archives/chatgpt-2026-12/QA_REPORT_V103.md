# QA Report — Alien Resurrection DLC V103

## Résultat

**PASS — V103 qualifiée localement.**

### Régression gameplay cumulative

- V92 : 11/11
- V93 : 22/22
- V94 : 22/22
- V95 : 27/27
- V96 : 31/31
- V97 : 39/39
- V98 : 40/40
- V99 : 52/52
- V100 : 54/54
- V101 : 42/42
- V102 : 54/54
- V103 : 43/43

**Total : 437/437 tests gameplay PASS.**

### QA installateur

`verify-installer-v103.mjs` : **PASS**

- installation depuis `main` propre ;
- deuxième installation V103 sans duplication ;
- rollback exact vers `main` ;
- V92 → V103 → V92 ;
- V93 → V103 → V93 ;
- V94 → V103 → V94 ;
- V95 → V103 → V95 ;
- V96 → V103 → V96 ;
- V97 → V103 → V97 ;
- V98 → V103 → V98 ;
- V99 → V103 → V99 ;
- V100 → V103 → V100 ;
- V101 → V103 → V101 ;
- V102 → V103 → V102.

### Syntaxe

**85/85 fichiers JS/MJS vérifiés par `node --check`.**

### Couverture V103

- 21/21 segments 2.5D ont un décor V103.
- 63/63 couches de parallaxe déclarées.
- 63/63 obstacles de profondeur solides déclarés.
- 42/42 occluders de premier plan déclarés.
- 12/12 règles visuelles V103 présentes.
- 28 règles hybrides V102+V103 au total.
- sauvegarde/reprise V103 testée ;
- collision joueur contre obstacles testée ;
- steering ennemi autour des obstacles testé ;
- formation des compagnons testée ;
- suivi caméra borné testé ;
- Console MIRE / Codex V103 testée ;
- final Newborn, cuisines noyées et autres séquences protégées restent profil 2D.

### QA visuelle

Le dossier `docs/screenshots/` contient 9 captures :

1. référence V102 ;
2. dock Betty 2.5D ;
3. gymnase 2.5D ;
4. ruche 2.5D ;
5. chambre royale 2.5D ;
6. course vers Betty + couture ;
7. cuisines noyées profil ;
8. final Newborn profil ;
9. Console MIRE / Codex V103.

Le PDF `docs/RAPPORT_VISUEL_V103.pdf` a été rendu en 10 pages puis vérifié visuellement. Aucune coupure majeure, texte superposé ou image absente n’a été observé.

### Limitation explicitement conservée

Ces captures sont issues du **renderer QA instrumenté du build V103**, utilisant les données réelles de niveau/décor V103. Elles ne sont pas présentées comme des captures du site Vercel public, car V103 n’y a pas été déployée dans cette passe.
