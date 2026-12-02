# Alien Resurrection — MIRE Archive 004 — V96

## Objectif de la passe

V96 transforme la campagne V95 en reconstruction plus cinématographique et plus cohérente d’un chapitre au suivant, sans remplacer le gameplay par des vidéos. Le principe reste celui de Tantalus Frontier : une mission 2D physique, sauvegardable et rejouable.

## Cinématiques in-engine

Chaque chapitre possède désormais une scène courte déclenchée par une position physique. Les vingt scènes totalisent quarante beats de dialogue. Pendant une scène :

- les entrées de déplacement du joueur sont gelées ;
- les attaques ennemies sont gelées ;
- les compagnons cessent temporairement leur suivi ;
- la caméra se recentre sur le personnage ou le point d’intérêt ;
- une barre de reconstruction MIRE apparaît ;
- la scène devient skippable après une courte période de sécurité ;
- une scène vue ou passée reste enregistrée dans la sauvegarde.

Les textes sont originaux et servent uniquement à lier les beats déjà jouables : arrivée du Betty, expérience des cellules, clones ratés, Purvis, Call/FATHER, ruche, Newborn et décompression.

## Continuité de l’Auriga

Le vaisseau possède cinq variables persistantes :

- coque ;
- puissance ;
- incendie ;
- inondation ;
- infestation.

Chaque chapitre possède une cible d’état. Le runtime interpole progressivement vers cette cible ; les valeurs ne changent donc pas brutalement à chaque transition. La dégradation alimente aussi la tension du directeur V95 et les couches visuelles du niveau.

Exemples : les cuisines portent un pic d’inondation, la ruche un pic d’infestation, et les derniers chapitres cumulent faible puissance, incendies importants et coque très dégradée.

## Compagnons, blessures et triage

Huit personnages disposent d’un état de santé V96 : Elgyn, Hillard, Christie, Call, Johner, Vriess, Distephano et Purvis.

Les ennemis alertés proches peuvent les blesser. Cette couche respecte toutefois strictement la chronologie MIRE :

- une blessure V96 ne peut pas tuer un personnage avant son beat historique ;
- à zéro théorique, le personnage reste à 1 PV et passe `critical` ;
- un personnage critique n’apporte plus son soutien V95 ;
- une mort historique V94 force immédiatement son état V96 à `dead` ;
- un medkit peut être consommé physiquement à proximité pour effectuer un triage.

Cette approche ajoute de la pression tactique sans ouvrir de divergences qui casseraient le film.

## Difficulté propre au DLC

Quatre profils sont normalisés à partir de la difficulté du projet :

- **Archive** : oxygène plus généreux, Purvis plus lent, blessures d’alliés réduites ;
- **Standard** : valeurs de référence ;
- **Vétéran** : pression accrue ;
- **Cauchemar** : oxygène et compte à rebours plus sévères, directeur plus agressif et triage moins puissant.

La difficulté ne modifie pas les événements historiques obligatoires ni la méthode de destruction du Newborn.

## Debrief après chaque chapitre

Chaque chapitre produit désormais un rapport indépendant noté S/A/B/C/D. Les 100 points possibles proviennent de :

- temps par rapport au par du chapitre ;
- dégâts subis ;
- preuves du chapitre ;
- objectif secondaire V95 ;
- niveau de synchronisation MIRE.

Les vingt rapports sont persistants et un résumé est ajouté au payload final V96. Le grade global V95 reste séparé : V95 mesure la reconstruction globale alors que V96 mesure la qualité de chaque segment.

## Compatibilité

La sauvegarde V96 est stockée sous `specialOperation.alienResurrectionV96`. Les payloads V92, V93, V94 et V95 restent inchangés. Une sauvegarde V95 dépourvue de bloc V96 est migrée automatiquement ; les variables de continuité sont alors alignées sur le chapitre restauré.

## QA

La suite V96 contient 31 tests. Les suites antérieures sont rejouées sans modification :

- V92 11/11
- V93 22/22
- V94 22/22
- V95 27/27
- V96 31/31

Total : **113/113**.

La QA installateur couvre l’installation propre répétée ainsi que les quatre chaînes d’upgrade/rollback V92, V93, V94 et V95 vers V96.
