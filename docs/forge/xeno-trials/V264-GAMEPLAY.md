# Xeno Trials V264 · Motion

## Étudier un coup

En combat ou en relecture, ouvrez **Échap → Commandes → Décomposer un coup**. Choisissez un combattant puis une attaque légère, lourde, basse ou anti-aérienne. Les trois boutons placent le curseur au début de la préparation, de la phase active ou de la récupération. La barre colorée représente leurs durées relatives. Le coût correspond à l’endurance nécessaire pour lancer le coup.

La lecture démarre à la demande. Elle peut être ralentie à ½ ou ¼ de la vitesse normale. Le curseur parcourt le mouvement à la milliseconde et laisse le dernier dessin de récupération visible à la fin. La phase active indique à quel moment le coup peut toucher. La portée, la position de la cible et sa garde déterminent le résultat en combat.

Les images conservent la même ligne de sol et la même échelle durant les trois phases. Pour un coup sans série complète disponible, le lecteur signale la pose de référence. Ce repère donne les durées et ne compte pas comme une illustration de l’attaque. Le lecteur utilise les images du duel déjà en mémoire. Son horloge ne fait avancer ni le combat ni l’archive.

## S’exercer contre une riposte

1. Ouvrez **Ateliers de simulation → Banc libre** et lancez un duel.
2. Dans **Échap → Commandes → Décomposer un coup**, sélectionnez le mannequin, choisissez son attaque puis **Choisir comme riposte**. Le délai actuel du laboratoire est conservé.
3. Dans **Échap → Réglages du laboratoire → Test de pression**, réglez le délai à 0, 6, 12, 24 ou 36 pas de simulation. À 120 pas par seconde, cela donne 0, 50, 100, 200 ou 300 ms.
4. Reprenez le combat, touchez le mannequin au sol et essayez d’enchaîner. Dès que le mannequin est libre et que le délai est atteint, il tente une riposte unique. Les cinq derniers essais restent consultables dans le laboratoire.

| Riposte | Exercice |
|---|---|
| Légère | Repérer la première ouverture après le coup initial. |
| Lourde | Interrompre la préparation ou garder et comparer les dégâts. |
| Basse | Comparer la garde debout et la garde basse. |
| Anti-air | Refaire le même essai au sol puis en sautant. |

Le mannequin utilise les commandes normales. L’endurance, la distance, les interruptions, les parades et les contraintes de cible s’appliquent. Le test de pression et la lecture des séquences du mannequin restent mutuellement exclusifs. L’analyse d’une relecture n’autorise aucune commande de riposte.

## Couverture graphique

La V264 ajoute 30 planches de neuf dessins adaptées des références du dépôt. Les 30 variantes qui avaient un coup illustré sur quatre reçoivent leurs trois séries manquantes. Les trois phases de chaque coup sont distinctes. Les planches, leurs références et chaque cellule possèdent une empreinte SHA-256. La position des appuis est mesurée sur les pixels opaques. Les proportions de référence relèvent des estimations du projet. La similitude exacte avec les œuvres d’origine reste à évaluer.

| Coups complets sur 203 variantes | V263 | V264 | Ajout |
|---|---:|---:|---:|
| Léger | 60 | 80 | 20 |
| Lourd | 66 | 80 | 14 |
| Bas | 53 | 80 | 27 |
| Anti-aérien | 51 | 80 | 29 |
| Ensemble | 230 / 812 | 320 / 812 | 90 |

Les deux registres réunis couvrent 80 variantes sur 203, soit 39,4 %. Les 80 séries commencées sont complètes. Il reste 492 attaques à illustrer sur les 123 autres variantes. Les 19 synthétiques restants représentent 76 attaques. Les 202 combattants correspondent à 203 variantes car les deux couleurs d’Arachnoid sont suivies séparément.

Le seul registre V240–V264 contient 1 107 dessins sur 249 planches, dont 282 attaques complètes et 80 gardes. Les 38 autres attaques complètes proviennent du registre historique. Les phases communes aux deux registres ne sont comptées qu’une fois. Les présentations restent à 39 ensembles complets sur 203.

## Validation

- `npm run test:trials:v264` vérifie les dessins, l’horloge, les entrées physiques, les ripostes et les statistiques.
- `node scripts/xeno-trials-completion-v264.mjs --html` produit le tableau filtrable. Sans option, la commande restitue les relevés en JSON.
- `npm run build:trials`, `npm run check:built` et `npm run check:trials:built` reconstruisent et contrôlent les deux éditions depuis la même source.
