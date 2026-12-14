# Xeno Trials V260 — Podium

## Tournoi local à huit

Dans les programmes MIRE, ouvrez **Tableau à huit**, puis **Nouveau tournoi**. Choisissez un modèle acquis, une référence de tirage, la difficulté et une à trois arènes. Avec deux arènes, la finale revient dans la première. Les manches gagnantes et la durée valent pour les sept duels. Une défaite élimine l’opérateur. Le tableau reste consultable et désigne le champion et le finaliste.

La V233 faisait jouer le quart, la demie et la finale de l’opérateur, puis projetait les autres qualifications par tirage. Ces anciens tableaux restent lisibles et gardent leur règle. Sur un nouveau tableau, les deux contrôleurs de chaque duel entre modèles observent le même instant du moteur avant son pas de simulation. Les trois autres quarts sont résolus au premier tour. La seconde demie attend le résultat du quart de l’opérateur. Après une élimination, revenez au tableau pour terminer les duels restants.

Chaque rapport affiche les manches gagnées, le motif du verdict, les touches, les dégâts, les parades et la référence du duel. Le losange marque le qualifié. Quand deux modèles font match nul, les dégâts les départagent, puis les touches et enfin un tirage dérivé de la référence du duel. Le score natif reste affiché. Un nul de l’opérateur impose une nouvelle tentative.

## Reprise et propriété

Chaque duel entre modèles est sauvegardé séparément sur le terminal. Quitter le tableau interrompt le calcul en cours. La reprise repart du premier duel manquant. Un combat de l’opérateur interrompu repart avec les mêmes participants, l’arène et la graine initiales. Une nouvelle tentative reçoit son propre identifiant. Le tableau refuse un reçu déjà consommé, les résultats hors ordre, les changements de profil et le remplacement par une ancienne progression. Une empreinte locale détecte les incohérences accidentelles. Elle ne certifie pas un classement en ligne.

Les quatre places de sauvegarde sont partagées par les anciens et nouveaux tableaux. Le tournoi ne distribue aucun crédit, visa, recrutement ou gain de campagne. Les replays optionnels concernent les duels de l’opérateur. Ce mode est local et individuel.

## Dessins et couverture

Les références du Pack 270926 et du dossier utilisateur V123 ont servi à deux nouvelles planches. La tenue APE dispose des poses de sélection, entrée et victoire, suivies d’un salut. Le Newborn dispose des trois poses et d’une garde. L’angle du sprite, les appuis et le cadrage sont définis par cellule. La fidélité exacte au pixel près reste à évaluer.

| Registre de dessins à partir de la V240 | V259 | V260 |
| --- | ---: | ---: |
| Humains avec les trois poses | 3/4 | 4/4 |
| Hybrides avec un dessin ou plus | 1/2 | 2/2 |
| Hybrides avec les trois poses | 0/2 | 1/2 |
| Modèles avec un dessin ou plus | 76/202 | 77/202 |
| Modèles avec les trois poses | 30/202 | 32/202 |
| Dessins distincts | 652 | 660 |
| Planches | 164 | 166 |

Les autres registres et les animations articulées restent hors de ce décompte. Les 808 chapitres et les 132 arènes déjà accessibles au premier chapitre sont inchangés.

## Vérifications

- `npm run test:trials:v260` vérifie les contrôleurs, le tournoi, les poses et les compteurs. Pour XT-P2-TOURNAMENT, le test fait gagner au joueur trois duels natifs, contrôle son avancement unique, sa graine de reprise, le propriétaire et l’absence de gain de campagne. Il couvre aussi le tournoi après élimination et un double K.-O.
- `node scripts/xeno-trials-completion-v260.mjs --html` produit le rapport par modèle, arène et exigence. Sans option, la sortie est en JSON. Les statuts de référence de la bible V250 restent historiques.
- En vérification manuelle, fermez le tableau entre deux scores, puis ouvrez-le avec le même profil. Après la finale, ouvrez le rapport du dernier duel et comparez le qualifié au champion annoncé. Basculez entre le français et l’anglais après rechargement pour vérifier les libellés.
