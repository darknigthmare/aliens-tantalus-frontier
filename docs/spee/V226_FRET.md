# V226 · Fret et secours en patrouille libre

Le suivi #99, points 8 et 9, demande que le fret et les occupants suivent le véhicule pendant le chargement, le vol et le retour. Le manifeste relie les sièges et capacités V188 au mécanisme de soute V195 déjà commun au pont C et aux incursions. Les caisses, sangles, glissières et repères utilisent des formes primitives. Leurs dimensions et les durées de manutention sont des réglages de jeu.

## Charger à la main

Depuis le pont C du VESTA-6, une caisse attend à gauche du UD-4L. Son couvercle indique la destination. À pied, approchez à moins de deux mètres et utilisez **E** ou la commande d’interaction à la manette. L’écran tactile propose le même geste.

- En marchant, le Marine porte à deux mains et ralentit. Il ne peut ni tirer, ni abandonner son arme, ni monter avec la caisse en main.
- **E** près de la porte glisse la caisse dans un rack libre et verrouille l’attache. À côté du repère vert de réception, cette commande livre la caisse. Ailleurs elle la pose devant le Marine, si l’espace est libre.
- **Tab → Manifeste** permet aussi de reprendre une caisse déjà chargée et de déplacer un colis entre véhicules. Un colis au sol bloque les roues et la rampe. Quand le treuil s’arrête devant un obstacle, dégagez le passage, puis reprenez la manœuvre.
- En surface, la reprise d’une arme, d’une flèche ou d’un chargeur conserve sa priorité quand les mains sont libres.

## Confier le transport à un équipier

Dans **Poste de bord → Services locaux**, gardez les commandes **Fret** et **Secourir / déposer** pour l’opération adaptée à l’escale. Le manifeste en dessous indique le trajet, le rack ou le siège et l’état de l’attache. **Tab**, le bouton des commandes ou le menu de la manette ouvrent le même panneau.

Le choix **Auto** utilise un Marine disponible. Sélectionnez son nom pour lui confier le chargement. Un Marine en couverture suspend sa tâche, porte la caisse et revient à son poste. Celui qui se trouve à bord sort par la porte et retrouve sa place. Le conducteur reste au volant. Sans porteur disponible ainsi qu’aux postes de quai spécialisés, un chariot prend la charge.

Le civil marche vers le véhicule à l’arrêt. Sa place lui est réservée pendant le trajet. On peut le voir assis et sanglé en cabine du M577 ou du UD-4L. Le manifeste permet de détacher et d’attacher la retenue, de débarquer sur le sol ou de transférer vers un autre véhicule à proximité. Le verrouillage est nécessaire pour rouler, arrimer l’APC ou décoller.

Pendant une opération, **Y** accélère la simulation. Le bandeau suit la phase et le pourcentage. **Suspendre** immobilise la manutention. **Reprendre** continue depuis cette position. **Ramener au départ** parcourt le trajet en sens inverse. La perte de liaison extérieure interrompt le porteur éloigné. Il reprend au retour du signal. Le manifeste, la masse transportée et le journal de réception changent à la remise effective.

## Parcours vérifiable

1. Prenez la caisse du pont C. Rangez-la dans le UD-4L et chargez le M577. Décollez vers le Havre.
2. Faites livrer la première caisse. Sortez le blindé de la soute. Faites charger celle pour la Carrière et utilisez **Transférer → M577**.
3. Rejoignez le M577 à pied, conduisez à la Carrière, livrez le colis et recueillez le civil. En cabine, sa place ne peut pas être prise pendant une relève du pilote.
4. Retournez à la ligne du transporteur. Sortez du M577, remontez dans le UD-4L, arrimez le blindé et rentrez au pont C.
5. Déchargez le M577. **Secourir / déposer** fait marcher le civil jusqu’à l’accueil du pont C. Le journal doit compter deux caisses et une personne.

La charge d’un M577 arrimé est prise en compte par le UD-4L. Au sol elle influe sur l’accélération et la vitesse. Les propulseurs en tiennent aussi compte pour la poussée et la consommation. Les coefficients sont relatifs aux capacités de chaque modèle. Les unités de fret du catalogue ne donnent pas une masse certifiée en kilogrammes.

## Reprise et incidents

Une sauvegarde en cours de trajet conserve le colis d’origine, les réservations, le porteur et son poste, le sens et l’avancement. La reprise reconstruit le parcours entre les mêmes points. Aucun modèle de rendu ne détient un second inventaire. Les anciennes sauvegardes reçoivent des emplacements libres pour les caisses déjà chargées.

En carrière, les colis et passagers restés dans un M577 abandonné sont retrouvés au vol de récupération, à la position du blindé. Un civil peut sortir d’une épave et rejoindre un UD-4L proche avant le départ à vide. Pendant un dépannage, les objets en main restent au sol. Un transfert interrompu avant remise reste sous la responsabilité de la source. Une réception déjà terminée attend la clôture normale pour le paiement. Le registre de carrière paie chaque reçu une seule fois par monde. Le simulateur d’exercice conserve un inventaire indépendant.

Les quais ferroviaires, maritimes et orbitaux utilisent des passerelles et le chariot plutôt qu’un déplacement libre du Marine hors de la zone de service. Les 357 fiches ont été exercées à quai. Les 347 modèles avec soute acceptent le fret et les 10 autres le refusent. Les 327 modèles offrant au moins une place disponible en plus du pilote acceptent un civil. Chaque poste garde les limites de ses propres sièges et de sa propre soute.

## Contrôles de développement

- `node --test scripts/verify-spee-freight-v226.mjs` couvre les prises, la trajectoire, les réservations, le choix du Marine, les pertes de signal, les sauvegardes, l’épave, la rampe obstruée, le second vol et la clôture unique.
- `node --test scripts/verify-spee-{patrol,apc-command,apc-driver,apc-turret,loader}-v226.mjs` contrôle les systèmes partagés. Les vérifications historiques attendent la fin de la manutention avant de lire les reçus.
- Une fois la version 3D servie localement, exécuter `BASE_URL=http://127.0.0.1:5187/ node tools/spee-preview/verify-freight-browser.mjs`. Le parcours en exercice utilise Chromium, les commandes réelles, un affichage portrait de 390 × 844 et les deux vues du portage. La simulation avance par pas contrôlés pour les trajets longs et la pause photographique. Le test vérifie les reçus, les erreurs, les débordements horizontaux et l’absence de création d’une carrière.

Voir aussi [la conduite du M577](V226_CONDUITE_APC.md) et [le poste de commandement](V226_COMMAND_APC.md).
