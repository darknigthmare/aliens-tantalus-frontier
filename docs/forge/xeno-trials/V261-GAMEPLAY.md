# Xeno Trials V261 · Encore

## Une horde, deux opérateurs

Depuis les programmes libres, ouvrez les hordes coopératives. Sélectionnez les deux modèles, puis le protocole. Les filtres parcourent les vagues classiques, les finales, les mini-jeux, Cadence et Écho. La fiche montre le décor, les effectifs et les consignes. Les 80 protocoles existants conservent leur ordre et leurs paramètres.

Les deux commandes locales ciblent le même camp. Les alliés ne se frappent pas. Les vagues gardent les PV, les entrées, la durée et les effectifs du mode individuel. Le second opérateur ne prend aucune place dans la horde. Quand l’un des deux tombe, le survivant peut finir seul. Le terminal fait entendre un signal descendant et marque le KO. La fin de partie a priorité sur cette alerte.

| Périmètre jouable en duo | V260 | V261 |
|---|---:|---:|
| Protocoles du tableau solo | 80 / 97 | 97 / 97 |
| Dont mini-jeux | 0 / 17 | 17 / 17 |
| Vagues programmées | 360 | 413 |
| Adversaires programmés, boss inclus | 3 672 | 4 009 |
| Finales avec boss | 40 | 41 |

### Sur le pont

- **Relais.** Entre deux vagues, gardez les pieds sur une dalle en maintenant la garde. À l’ouverture, chaque opérateur bien placé récupère son endurance et sa technique spéciale. Si chacun occupe une dalle différente, un accord ascendant confirme la liaison. Les deux jauges de Super gagnent 12 points, dans la limite de 100.
- **Formation.** Éliminez le porteur du marqueur en premier pour interrompre les autres contacts légers. Le partenaire et les boss restent libres.
- **Souffle.** Gardez debout pour repousser ou en position basse pour attirer. Si les deux joueurs gardent, celui qui est le plus proche du sas renforcé commande le flux. À distance égale, J1 a la priorité. Le courant n’entraîne personne au travers de son partenaire.
- **Purge.** En dernière vague, un seul opérateur accroupi sur une vanne inverse la décharge et protège les deux. Sinon, chacun dans la zone au sol perd jusqu’à 12 points d’endurance. Sauter ou quitter la grille évite la perte.

### Les trois Cadence et les trois Écho

Une paire de KO dans le temps indiqué rend jusqu’à 20 points d’endurance à chaque survivant. Les KO de J1 et J2 se cumulent, même simultanés. Le dernier temps est inclus.

La balise Écho part du milieu des opérateurs encore en jeu. Suivez-la au sol. Un opérateur suffit pour la charger. Un ennemi dans la bande réduit le débit de moitié. Deux opérateurs valides rétablissent le plein débit sans accélérer le chronomètre. Un opérateur étourdi ou en esquive ne charge pas. Une bande pleine intercepte les tirs ennemis et rend jusqu’à 24 points d’endurance à chaque survivant au retour. En cas d’échec, seuls les opérateurs au sol dans la bande perdent jusqu’à 12 points.

### Reprise

Dans la pause, choisissez **Conserver la liaison**. Revenez aux hordes puis choisissez **Reprendre à deux** sur le même profil. La simulation reste en pause pendant le chargement. Le bouton de reprise devient disponible dès que les ressources sont prêtes. Relâchez les commandes avant de repartir.

Les reprises en duo et les relectures sont liées à l’empreinte du moteur. Une reprise V260 se termine dans la version qui l’a créée. Ce changement ne migre pas les anciennes relectures. Une nouvelle partie libre ne verse aucune récompense de campagne et ne consomme aucun contrat.

## Présentations

Cinq planches adaptées des références du dépôt ajoutent sept poses. Runner reçoit son entrée et sa victoire. Le Praetorian AVP reçoit sa sélection et sa victoire. Chrysalis, Smasher et Burster reçoivent chacun une victoire.

| Illustrations accessibles au moteur | V260 | V261 |
|---|---:|---:|
| Séries complètes parmi les 39 déjà commencées | 34 | 39 |
| Sélections sur 203 variantes | 38 | 39 |
| Entrées sur 203 variantes | 38 | 39 |
| Victoires sur 203 variantes | 34 | 39 |
| Emplacements illustrés sur 609 | 110 | 117 |
| Cellules uniques du registre V240 et suivants | 660 | 667 |
| Planches du même registre | 166 | 171 |

Le décompte des présentations intègre aussi les anciennes collections V230 et V231. Les 202 modèles proposent 203 choix avec les variantes. Il reste 164 choix sans trio illustré, soit 492 emplacements. Ces dessins sont des poses fixes. Le décompte ne mesure ni les images intermédiaires du combat ni la ressemblance exacte aux références.

## Reproduire les contrôles

- `npm run test:trials:v261` contrôle le catalogue, les objectifs, les deux sources de commandes, la reprise, les relectures, les dessins et les compteurs.
- `node scripts/xeno-trials-completion-v261.mjs` produit les comptes JSON. Ajoutez `--html` pour le tableau filtrable.
- Les 97 protocoles représentent la couverture du catalogue coopératif. Le taux de victoire dépend du duo, des commandes et de la graine. Le tableau d’avancement distingue ces périmètres du reste de la bible.
