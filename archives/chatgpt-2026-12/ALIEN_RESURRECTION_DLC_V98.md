# Alien Resurrection — MIRE Archive 004 — V98

## Objectif de la passe

V98 transforme la campagne cumulative V92–V97 en contenu rejouable après la fin de l’histoire sans modifier rétroactivement la reconstruction MIRE principale. La priorité est l’isolation des replays : les choix du Clone n°7, l’état de Purvis, FATHER, les blessures, la dégradation de l’Auriga, les objectifs, les preuves et le final Newborn doivent ressortir exactement comme avant le lancement du replay.

## Replay MIRE

Les vingt chapitres possèdent un contrat de replay et un temps de référence. Un chapitre devient disponible lorsqu’il a été terminé ; la campagne entière les débloque tous. Le replay ne peut être lancé qu’après la fin de la campagne principale.

Au lancement, V98 clone les états V92, V93, V94, V95, V96 et V97. Le chapitre choisi est temporairement réarmé. Lorsque le replay se termine ou échoue, les six états sont restaurés depuis le snapshot canon. Seules les données V98 de replay persistent : tentative, meilleur score, meilleur temps, grade, modificateurs et récompenses.

## Six modificateurs

1. **Silence radar** — désactive le Motion Tracker.
2. **Chargeur sec** — divise la réserve initiale de munitions par deux.
3. **Poumons de verre** — accélère la consommation d’oxygène dans les cuisines noyées.
4. **Auriga hostile** — pousse le directeur dynamique vers une tension supérieure.
5. **Acide et verre** — rend les Xénomorphes moins résistants mais plus rapides et plus dangereux.
6. **Aucun répit** — désactive le triage des compagnons pendant le replay.

Chaque modificateur possède un multiplicateur de score supérieur à 1. Les multiplicateurs se composent lorsqu’on active plusieurs contraintes.

## Rencontres élites

Cinq chapitres de replay ont une vague élite optionnelle : rupture acide, shaft, trahison de Wren, ruche et Betty. Elles ne modifient pas la chronologie canon et ne sont utilisées que dans le contexte Replay V98.

## Score de replay

Le score combine :

- temps par rapport au par du chapitre ;
- éliminations ;
- dégâts reçus ;
- multiplicateur des modificateurs.

Le résultat produit un grade S/A/B/C/D et alimente le tableau des meilleurs runs par chapitre.

## Déblocages V98

Huit récompenses sont suivies : console de replay, tenue laboratoire de Ripley 8, tenue Betty, galerie Auriga, dossier Newborn, mode Director’s Cut, défi Clone parfait et épilogue Terre. Les règles dépendent de la progression, des secondaires, des preuves, du final et de la note MIRE.

## Statistiques persistantes

V98 mesure la distance parcourue, les tirs, les kills, les dégâts subis, le temps passé en santé critique, le maximum d’ennemis simultanés et les usages du tracker ou du triage. Ces métriques sont exposées dans l’état UI et le payload final.

## Compatibilité

V98 conserve tous les systèmes V92–V97 et ajoute un état séparé `alienResurrectionV98`. Une sauvegarde V97 sans bloc V98 est migrée en reconstruisant les replays déjà débloqués à partir des chapitres terminés.
