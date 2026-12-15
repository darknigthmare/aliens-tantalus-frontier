# Xeno Trials V263 · Étudier un échange

## Retrouver un coup

Depuis **Tournois**, ouvrez le rapport d’un duel terminé, choisissez **Revoir le duel** puis faites pause. Le terminal repère les temps forts pendant la vérification du combat. Pour une relecture ouverte directement depuis les archives, choisissez **Repérer les temps forts** dans le menu de pause. Cette analyse est annulable.

Chaque manche propose son début, son verdict et, s’ils se produisent, le premier coup, le plus gros dégât direct, la première garde brisée, la première parade, le premier choc résolu, la première relève et le premier changement de zone. Un coup déjà signalé comme premier impact ou première garde brisée ne crée pas une deuxième entrée pour son record de dégâts. Le chiffre sous la liste est le dégât infligé par le camp indiqué.

- **Arrêt sur image** place le lecteur sur l’opération qui contient l’événement.
- **Revoir l’échange** rejoue environ 1,25 seconde avant le coup et 0,5 seconde après. Le début de manche donne deux secondes de lecture. La séquence reste dans sa manche et s’arrête automatiquement à la borne, même à vitesse ×4.
- **Pas précédent** recule d’une opération de l’archive. Une opération peut contenir plusieurs pas de simulation ou une transition sans durée.

Le lecteur repart de la configuration et des entrées enregistrées. L’index utilise le temps simulé et les événements du moteur, sans enregistrer de nouveaux champs. Le joueur peut interrompre une recherche sans déplacer le curseur. Une recherche terminée après avoir quitté la relecture ne remplace pas le combat courant. La consultation ne verse aucune récompense et ne modifie ni le tableau ni les archives.

## Lire les fenêtres des coups

Dans **Échap → Commandes**, chaque combattant affiche la préparation, la durée active et la récupération en millisecondes, puis le coût en endurance. Les lignes décrivent les quatre attaques de base du modèle actif. Les valeurs proviennent des définitions du moteur. Les modificateurs temporaires et le temps d’arrêt sur impact ne font pas partie de cette fiche.

## Avancement des illustrations

Les 10 variantes à trois coups sur quatre et les 17 à deux coups ont désormais leurs quatre coups. Les 33 nouvelles planches apportent 44 mouvements de trois dessins et trois gardes, soit 135 poses. Les gardes concernent Arachnoid gris, Predalien Primal Hunt et Working Joe blindé. L’édition violette d’Arachnoid conserve ses propres images. Pour Grid, la préparation et le contact légers utilisent une seule image à la fois. Le dessin historique prend le relais si la planche récente manque.

| Coups aux trois phases illustrées, registres réunis | V262 | V263 | Ajout |
|---|---:|---:|---:|
| Léger | 48 | 60 | 12 |
| Lourd | 54 | 66 | 12 |
| Bas | 49 | 53 | 4 |
| Anti-aérien | 35 | 51 | 16 |
| Total | 186 / 812 | 230 / 812 | 44 |
| Variantes à quatre coups | 23 / 203 | 50 / 203 | 27 |

Les 202 combattants donnent 203 variantes jouables. Pour chacune, un coup exige une préparation, un contact et une récupération. Les phases qui existent dans les deux registres V209 et V240+ ne comptent qu’une fois. Sur les 80 variantes ayant au moins un coup complet, 50 sont à quatre coups et 30 à un coup. Il manque 90 mouvements à ces 30, puis 492 aux 123 autres. Les coups restent jouables avec les poses de repli.

Le registre récent V240–V263 couvre 80 des 202 modèles, avec 837 dessins sur 219 planches. Ces 80 modèles ont chacun une garde. Ses 192 coups commencés ont leurs 576 phases. Ce périmètre exclut les planches historiques V209. Les présentations restent à 39 ensembles de trois poses sur 203. Les images sont des adaptations des références du projet. Les appuis sont mesurés dans les cellules et la stature est estimée quand la pose le nécessite, notamment pour le cultiste. La conformité visuelle exacte aux œuvres d’origine reste à évaluer.

## Vérifier

- `npm run test:trials:v263` contrôle les dessins, le rendu, les temps forts et les indicateurs.
- `node scripts/xeno-trials-completion-v263.mjs --html` génère le tableau filtrable. Sans option, la commande fournit le détail JSON. Les vérifications locales des exigences XT-P2-TOURNAMENT et XT-P2-REPLAYS rejouent le tournoi de graine 260, dont trois victoires enregistrées et quatre duels entre modèles. Elles sont présentées séparément de l’état historique de la bible.
- `npm run build`, `npm run check:built`, `npm run build:trials` et `npm run check:trials:built` contrôlent les deux éditions à partir des mêmes sources.
