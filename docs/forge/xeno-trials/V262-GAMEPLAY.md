# Xeno Trials V262 · Signal

## Revoir un duel du tableau

Dans **Tournois**, dépliez le rapport d’un duel terminé et choisissez **Revoir le duel**. Le terminal vérifie le combat avant de lancer sa lecture. Vous pouvez annuler cette vérification.

- Pour les deux modèles pilotés par le terminal, le jeu reconstitue les commandes à partir de la configuration du duel et des deux générateurs déterministes. Il ne consomme aucun emplacement de sauvegarde.
- Pour un duel joué, activez l’enregistrement à la création du tournoi. L’archive locale conserve au maximum quatre relectures. Une partie non enregistrée, supprimée ou remplacée garde son rapport de résultat.
- La relecture concerne les tableaux natifs V260 du profil en cours. Les tableaux historiques simulés restent consultables sous leur forme d’origine.

Ouvrez la pause pour lire à ¼, ½, 1, 2 ou 4 fois la vitesse normale. Le curseur parcourt les opérations de l’archive. **Pas suivant** applique une opération en pause. Il peut s’agir d’un pas de simulation, d’une transition entre manches ou d’un changement des entrées. Le pourcentage indique la position dans cet enregistrement. **Retour au tableau** rouvre le rapport du même duel.

Le lecteur vérifie les empreintes intermédiaires et le verdict complet des deux camps. Une interruption, un changement de profil, un résultat différent ou un tableau modifié empêchent le lancement. Le spectateur ne peut ni remplacer un participant ni faire progresser le tableau. La lecture ne verse aucune récompense. L’empreinte du moteur V261 est conservée.

## Gardes et attaques

Quinze planches adaptées des références du projet ajoutent 35 poses à 20 modèles. Les 14 gardes manquantes sont dessinées. Le Newborn reçoit les trois phases de son attaque basse. Neuf autres attaques conservent leur contact existant et reçoivent chacune une préparation et une récupération.

| Attaque | Modèles dont le mouvement a été complété | Trios V261 | Trios V262 |
|---|---|---:|---:|
| Légère | Grid, Predalien AVPR | 28 / 30 | 30 / 30 |
| Lourde | Scorched | 33 / 34 | 34 / 34 |
| Basse | Blight, Newborn | 47 / 48 | 49 / 49 |
| Anti-aérienne | Warrior, Spitter, Prowler, Commando, Predalien AVPR | 30 / 35 | 35 / 35 |

Le moteur choisit le dessin suivant les durées réelles de préparation, de contact et de récupération. Il garde ses données de coups, ses collisions et ses règles de réduction des mouvements. La caméra réserve l’enveloppe des nouveaux dessins. Les appuis et les limites de transparence sont mesurés dans chaque cellule. Pour les silhouettes accroupies du Newborn et de Blight, la stature de référence est estimée pour préserver leur échelle. Ces adaptations ne certifient aucune correspondance exacte avec les œuvres d’origine.

| Périmètre mesuré | V261 | V262 |
|---|---:|---:|
| Dessins de l’atlas | 667 | 702 |
| Gardes parmi les modèles illustrés | 63 / 77 | 77 / 77 |
| Au moins une attaque parmi ces modèles | 76 / 77 | 77 / 77 |
| Attaques commencées avec leurs trois phases | 138 / 147 | 148 / 148 |
| Phases de ces attaques | 423 / 441 | 444 / 444 |
| Garde et attaque sur l’ensemble des modèles | 62 / 202 | 77 / 202 |
| Sélection, entrée et victoire par variante | 117 / 609 | 117 / 609 |

Les trois phases couvrent les attaques déjà illustrées. Les 125 modèles encore absents de l’atlas et les autres mouvements de chaque modèle restent à traiter. Les statuts historiques de la bible V250 sont conservés.

## Vérification

Depuis un dépôt complet, lancez `npm run test:trials:v262`. Les contrôles couvrent les pixels et les références, les deux orientations du sélecteur natif, les sept duels d’un tournoi, le changement de vitesse, l’annulation et les archives invalides. Lancez `node scripts/xeno-trials-completion-v262.mjs --html` pour produire le tableau de bord, ou omettez `--html` pour obtenir le détail JSON.
