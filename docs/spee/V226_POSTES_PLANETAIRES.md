# V226 · De la surface au poste de pilotage

La tâche #99 se poursuit dans le vol planétaire SPEE. Une fois le Cheyenne posé, le joueur peut marcher dans la cabine, descendre en soute lorsque la plateforme est vide, déployer le M577, passer aux sièges du blindé et reprendre le même transport. Les repères mesurés sur les modèles du projet, le contexte de la bible et les fiches V188, V195 et V199 sont détaillés dans [Embarquement à pied](V226_EMBARQUEMENT.md).

## Essayer le trajet

Depuis le Vesta, rejoindre une aire praticable et laisser finir le poser. En cabine, E utilise le poste devant soi. Les touches de marche restent celles du mode à pied. Tab ouvre le panneau des postes et des actions accessibles dans le contexte actuel. La carte et les instruments sont bilingues.

| Commande | Effet au sol | Manette |
| --- | --- | --- |
| Y près d’une trappe à moins de 2,50 m | Monter dans la cabine à pied. E conserve l’accès rapide du mode planétaire. | LB + croix bas |
| X | Quitter le siège vers l’allée, puis sortir si la voie est libre | LB + croix bas |
| E ou Entrée | Utiliser le poste, le bouton sélectionné ou transmettre l’ordre affiché | Croix haut |
| P, C, L | Pilote ou conducteur, poste arrière ou commandement, banquette libre | LB + gauche, LT + bas, LB + droite |
| T | Tourelle du M577 | Y hors commandement, ou menu |
| K | Déployer, charger, arrêter ou reprendre le treuil depuis un poste autorisé | Menu |
| G, F | Contact au tableau de bord, phares | RB, LT + droite |
| I ou B au volant | Alterner la conduite intérieure et la vue de poursuite. Depuis la vue extérieure du M577, I revient aux instruments. | Appui sur le stick droit |
| Flèches gauche et droite au volant | Sélectionner l’un des dix interrupteurs | Croix gauche ou droite |
| U, V, gauche, droite au commandement | Changer de Marine, agrandir le retour casque, changer de page, choisir l’ordre | Croix bas, Y, gauche, droite |
| Clic ou toucher | Actionner un bouton du tableau de bord ou choisir directement un écran | Gâchette droite sur le réticule |

Pour revenir, rappeler les Marines, vérifier l’alignement des roues et laisser la trajectoire du treuil libre. Regagner le Cheyenne par sa trappe, arrimer le M577 depuis le palier ou le poste pilote et reprendre le pilotage. Le retour au Vesta reste soumis aux contrôles de porte, d’équipage, de blessés, d’échantillons et de fret. Un appareil perdu relève de la procédure de secours et de déclaration de perte existante.

## Systèmes partagés

* `planet-cabin.mjs` utilise les sièges et le cheminement de patrouille. La soute, le treuil et leurs capteurs conservent le noyau de fret du site. La position du joueur, l’avancement du changement de place, la montée des cinq marches, le mouvement de l’échelle et les essais des quatre pinces sont enregistrés avec le site. Les anciens points de reprise reçoivent les réglages de base au premier accès. Le contrôle des places inclut les réservations et les blessés.
* Le M577 est le même objet dans la baie, au contact du sol et pendant le trajet. Quatorze volumes de collision se recouvrent en deux rangées autour de l’axe du véhicule. Ils protègent le centre de la coque et laissent les 38 cm de rayon du Marine libres devant la trappe même dans un cap diagonal. L’accès, la soute et la manœuvre du treuil s’excluent quand les volumes se croisent. L’accès rapide et l’accès à pied partagent les mêmes verrouillages et le même moteur.
* `planet-cabin-stations.mjs` relie le conducteur et le commandement de patrouille au terrain planétaire. Entrer à pied permet de mettre le contact soi-même. Le frein de parc, les rapports courts, l’antipatinage, les phares, le lave-glace, la vue arrière, la porte, les instruments et le choix de la soute ou des balises utilisent le poste de conduite partagé. Les deux autres boutons desservent le commandement et la cabine. La relève automatique reste réservée à la patrouille.
* Les quatre images de casque et la caméra arrière sont calculées dans la scène active. Les commandes de reconnaissance, couverture, maintien, suivi, retour au M577 et réparation sollicitent l’escouade planétaire existante. Les canaux lisent ses armes et ses cartouches. La radio vérifie la portée, les écrans, les capteurs, le brouillage et les pertes de liaison. Sur la carte tactique, un obstacle, une colline ou une coque peut cacher un contact. Les Marines à pied doivent le voir dans leur champ de vision pour le signaler. Le journal conserve les 24 derniers échanges.
* `planet-cabin-view.mjs` suit les matrices des véhicules dans le repère tangent local. Les écrans, les caméras, les supports, les marches, les places et les pinces se mettent à jour à partir de ces mêmes poses. La transition et le regard suivent l’œil local. Le cockpit orbital reprend la main en vue pilote à la fin du transfert. Les fonctions de vol, d’entretien et d’avitaillement nécessitant le poste pilote restent verrouillées durant le passage.

## Limites

Les aménagements restent provisoires. Les collisions de déplacement et les trajets de siège sont analytiques. Une poignée, une sangle ou une extrémité de vêtement peut encore chevaucher un volume. Les mesures de vent et d’intempéries locales de la page systèmes emploient l’estimation de patrouille modulée par la pression de référence. Le retour des casques utilise un budget de rafraîchissement partagé. Seuls les canaux connectés, déployés et en vue vidéo produisent une image. L’accès à pied aux cabines est limité à la phase de surface de l’UD-4L et de son M577.

## Vérification

| Commande | Périmètre |
| --- | --- |
| `node --test scripts/verify-spee-planet-cabin-v226.mjs` | 12 scénarios, dont 720 orientations du M577, trajet lunaire aller-retour, interruptions, reprises, brouillage, perte d’appareil, contrôle des sièges, occultation, clavier et manette injectée |
| `node --test tools/spee-preview/verify-boarding-view.mjs tools/spee-preview/verify-planet-cabin-view.mjs` | Sept scénarios Three.js avec modèles locaux, fermeture des cloisons, accès physique, contrôles de transfert, transformation des caméras et intégrité des instances |
| `node tools/spee-preview/verify-planet-cabin-browser.mjs <dossier>` | Chromium avec `BASE_URL`, `CHROMIUM` et `PLAYWRIGHT_MODULE`. Trajet Terre, rechargement du jeu pendant le transfert, touches du clavier, boutons tactiles, quatre flux vidéo, écran étroit en anglais et retour au Vesta |

Le banc navigateur emploie le rendu logiciel de Chromium. Les déplacements intermédiaires et la durée simulée sont pilotés via l’interface QA. La fenêtre étroite et la manette injectée ne mesurent pas les performances sur un téléphone ou une manette physiques.

La série combinée du lot de cabines a validé 138 essais avec `node --test --test-concurrency=1 scripts/verify-spee-{planet-cabin,planet-site,planet-team,planet-operations,apc-command,apc-driver,apc-turret,space,orbital-console}-v226.mjs tools/spee-preview/verify-{boarding,planet-cabin}-view.mjs`. Le parcours Chromium a produit 18 vues, sans erreur JavaScript ou WebGL. Ce parcours précède l’ajout de l’occultation des contacts sur la carte contrôlée dans le douzième scénario et la substitution des deux symboles de sélection du tableau de bord.
