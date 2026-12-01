# MIRE ARCHIVE 004 — ALIEN RESURRECTION V94

## Statut

V94 est une extension cumulative de V92/V93 pour **Aliens: Tantalus Frontier**. Elle conserve les 20 chapitres, 60 salles physiques, 24 preuves MIRE et la sauvegarde isolée, puis ajoute la couche qui manquait encore le plus à la reconstitution : **casting physique persistant, IA spécifique à l’Auriga, setpieces historiques suivis, maîtrise et final Newborn multi-étapes**.

La release globale du projet reste volontairement `86.0.0`. Le pack ajoute le DLC sans prétendre rebaptiser tout le jeu.

## Contenu physique cumulé

- 20 chapitres plein format.
- 60 salles runtime.
- 85 plateformes.
- 34 échelles.
- 2 plateformes mobiles.
- 40 portes / sas.
- 6 couvertures.
- 9 hazards authorés.
- 19 nœuds d’interaction scénarisés.
- 71 ancrages de rencontres.
- 24 preuves MIRE.
- 12 défis / maîtrises.
- 133 ancrages de personnages de scène V94.
- 10 setpieces historiques V94.
- 19 slots d’assets optionnels avec fallback vectoriel/runtime.

## Casting physique V94

Le joueur reste Ripley 8. V94 matérialise maintenant les personnages pertinents dans les secteurs où ils doivent se trouver : Perez, Gediman, Elgyn, Hillard, Christie, Call, Johner, Vriess, Wren, Distephano, Purvis, clone n°7 et Reine. Le Newborn reste un véritable ennemi persistant et non un figurant de scène.

Les personnages de groupe suivent Ripley dans les chapitres où cela reste cohérent. Purvis est d’abord immobilisé dans la salle des hôtes puis rejoint réellement le déplacement après sa libération. Les morts / disparitions historiques retirent les acteurs physiques de la scène et leur état est sauvegardé.

Les setpieces suivis en V94 sont : rupture acide du confinement, perte de Perez, perte d’Elgyn, mort de Hillard, sacrifice de Christie, révélation du sang blanc de Call, capture de Ripley par la ruche, mort de la Reine, mort de Gediman et mort de Distephano dans le Betty.

## IA Auriga V94

Les Xénomorphes adultes ne sont plus tous identiques : les rencontres utilisent des rôles `pressure`, `flanker` et `stalker`. Les flankers cherchent un côté de Ripley, les stalkers resserrent la distance depuis l’ombre et la télémétrie de la partie distingue ces comportements.

Les Facehuggers du monte-charge disposent d’une vraie attaque de saut courte portée avec grappin temporaire. Les nageurs des cuisines poursuivent désormais Ripley sur l’axe horizontal **et vertical** au lieu de rester collés au sol sous l’eau.

Le Newborn possède sa propre logique : charge à moyenne distance, ralentissement / hésitation maternelle hors final, poursuite persistante dans le Betty, impossibilité de mort conventionnelle et interaction finale obligatoire avec la baie d’observation.

## Ripley 8 V94

Le Motion Tracker devient aussi un **Xeno-Instinct** propre à Ripley 8 pendant le DLC. Une activation réussie déclenche une fenêtre de quatre secondes de perception maximale et révèle les signatures hostiles.

Les blessures au corps-à-corps peuvent provoquer une petite riposte d’acide sur un ennemi suffisamment proche. Sous un seuil critique de santé, Ripley déclenche une courte surcharge d’instinct et rompt un éventuel grappin.

Le final utilise désormais explicitement le sang acide : le hublot nécessite trois actions successives. Les deux premières entailles coûtent 4 PV chacune ; la troisième ouvre la brèche et démarre la décompression.

## Chapitres renforcés

### 05 — Sang acide
Après la neutralisation de la menace, la corrosion du plancher progresse pendant environ 3,2 secondes. Le sol passe par plusieurs états visuels, puis un pool acide devient physiquement actif et le setpiece de rupture est enregistré.

### 09 — Les hôtes
Purvis est un acteur physique. Il ne suit pas Ripley avant d’avoir été libéré.

### 10 — Cuisines inondées
La consommation d’oxygène V93 est conservée. Les Xénomorphes nageurs suivent désormais verticalement Ripley. Les personnages du groupe traversent avec elle ; Hillard est retirée au moment historique prévu.

### 11 — Monte-charge
Quatre Facehuggers conservent leur spawn V93 mais ont maintenant leur propre lunge/grapple. Christie disparaît du groupe au setpiece de sacrifice.

### 12–13 — Wren / Call / FATHER
La trahison de Wren reste scriptée. V94 conserve le statut de Call après révélation de son fluide blanc, puis la reprogrammation FATHER en trois étapes de V93.

### 15 — Ruche
La séparation de Ripley devient un court état physique de capture. Pendant 1,6 seconde elle est retenue par la résine avant de reprendre le contrôle, ce qui matérialise la transition vers la chambre royale sans transformer la séquence en cinématique bloquante longue.

### 17 — Newborn
La Reine et Gediman disposent maintenant de leur résolution historique suivie. Le Newborn garde ensuite son entité persistante pour les chapitres 18–20.

### 19 — Betty
Distephano est physiquement présent puis retiré lorsque le Newborn atteint le setpiece prévu.

### 20 — Décompression
Le final V93 est conservé et approfondi :

1. attirer le Newborn dans la baie ;
2. première entaille au sang acide — intégrité 70 % ;
3. seconde entaille — intégrité 32 % ;
4. rupture du hublot ;
5. rejoindre la poignée ;
6. tenir pendant six secondes ;
7. pression 100 → 0 % ;
8. expulsion du Newborn ;
9. résolution MIRE et récompenses.

Le Newborn conserve son plancher de vie et ne peut pas être neutralisé par une simple rafale.

## Maîtrise

V94 branche les 12 défis déjà définis sur les données réelles de la partie : 24 preuves, miséricorde du clone n°7, apnée, pic Xeno-Sense, Purvis/Wren, synchronisation au Betty, tentative conventionnelle contre le Newborn, décompression, zéro mort, dégâts faibles, nombre de kills et épilogue Special Edition.

Les déblocages sont persistants dans l’état V94 et sont aussi recalculés au moment de la résolution finale afin qu’un succès obtenu sur la dernière seconde ne soit pas perdu.

## Sauvegarde / migration

V94 ajoute `specialOperation.alienResurrectionV94` sans supprimer les états V92/V93.

- Sauvegarde V94 → restauration exacte du casting, IA, setpieces, maîtrise et état du hublot.
- Sauvegarde V93 sans payload V94 → migration automatique ; les morts historiques des chapitres déjà dépassés sont reconstruites.
- Les protections V92 contre les IDs d’ennemis périmés en plein combat restent actives.

## Assets

`mire-alien-resurrection-v94.js` expose 19 slots d’assets pour Ripley 8, Call, Johner, Vriess, Christie, Hillard, Elgyn, Distephano, Wren, Gediman, Perez, Purvis, clone n°7, Reine, Newborn, Facehugger, Warrior Auriga, Betty et Auriga.

Ces fichiers sont **optionnels**. V94 n’échoue pas s’ils n’existent pas : le runtime conserve son rendu fallback. Le registre centralise les chemins et identités afin que la future passe d’assets puisse brancher les atlas sans modifier les contrats de gameplay ; les métadonnées d’animation des sprites restent volontairement à fournir avec les images finales.

## Installation

À la racine d’une copie du projet :

```bash
node scripts/install-alien-resurrection-v94.mjs --root=/chemin/vers/aliens-tantalus-frontier
node scripts/verify-alien-resurrection-v94.mjs
npm run check
```

L’installateur accepte :

- `main` propre : 440 campagnes / 19 directives ;
- V92 déjà installée ;
- V93 déjà installée ;
- V94 déjà installée (deuxième exécution idempotente).

Il monte le registre à **441 campagnes / 20 directives**, remplace uniquement le wrapper Alien Resurrection dans la chaîne runtime et dépose aussi `scripts/revert-alien-resurrection-v94.mjs` dans le projet cible afin que le rollback reste disponible même si le dossier du pack est ensuite déplacé.

## Retour arrière

```bash
node scripts/revert-alien-resurrection-v94.mjs --root=/chemin/vers/aliens-tantalus-frontier
```

Le retour restaure exactement l’état antérieur à V94 : main, V92 ou V93 selon le point de départ.

## Références de continuité vérifiées

La reconstruction suit le film pour les beats essentiels : équipage du Betty, rupture par sacrifice acide, clones ratés, Purvis, cuisines noyées, piège du monte-charge, trahison de Wren, révélation de Call, redirection de l’Auriga, ruche, naissance du Newborn, mort de Distephano et décompression finale. Le montage spécial de 2003 est conservé uniquement comme archive bonus conditionnelle (souvenir de Newt / épilogue Terre-Paris) et ne remplace pas la route cinéma standard.

Aucun dialogue du film n’est recopié mot pour mot dans le pack.

## Publication

Le pack est local et installable. Aucun push GitHub ni déploiement Vercel n’est annoncé : lors de la tentative précédente, l’intégration GitHub a refusé la création de branche avec HTTP 403.
