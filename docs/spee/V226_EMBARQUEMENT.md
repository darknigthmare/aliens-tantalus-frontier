# V226 · Embarquement à pied dans les patrouilles

## Parcours jouable

La tâche #99 couvre ici les 16 fiches de transport des séries UD-4L et UD-4S, les 18 fiches de blindés des bases 1 et 2 et la fiche de vaisseau `hull-ud4l` qui utilise la même patrouille que le Cheyenne. Le trajet de base reste disponible par E près de la trappe extérieure. Il conduit directement au poste de pilotage ou à une place libre si le pilote est déjà présent.

| Situation | Clavier | Manette | Écran |
| --- | --- | --- | --- |
| À côté de la trappe, mains libres | I | Croix haut | À pied |
| Depuis un siège arrêté ou sous conduite automatique admissible | X | LT + croix haut | Circuler, ou menu des postes |
| Utiliser le poste en face | E | Action d’interaction | Bouton d’action |
| Accès direct aux postes, équipements, éclairage, vérification et secours | Tab | Affichage | Commandes |

Ces combinaisons laissent les instruments du pilote sur I. L’accès extérieur à pied exige la proximité effective du bon véhicule, à moins de 3,05 m pour l’indication. L’inspection de l’arme reste disponible plus loin. La commande de déplacement interrompue rend la main dès que le joueur tourne ou fait un pas.

Dans l’UD-4L, marcher vers l’avant ou utiliser la commande de montée. À la cinquième marche, regarder droit devant pour le siège pilote ou légèrement à droite pour le poste arrière. À l’opposé, la rambarde du palier porte le marquage de soute. Regarder vers l’arrière au centre du palier, puis descendre par l’échelle. Une fois sur la plateforme, viser chaque pince de près et laisser finir le contrôle. Le levier réel se déplace sur sa course avant de revenir au repos. Le témoin local passe au vert. Un nouveau contrôle reste possible. L’échelle de retour est à l’avant. L’action guidée permet également de la rejoindre depuis le fond. La trappe de sortie est à droite en regardant le nez, la commande de rampe à gauche.

La commande de rampe agit sur le même trajet de roues, la même élévation et les mêmes verrous que K. Elle peut arrêter puis reprendre le mouvement. Les quatre contrôles manuels mesurent l’inspection de l’équipage et sont réinitialisés à la manœuvre suivante. Le verrouillage réel reste déterminé par le noyau V195, y compris les quatre appuis, les collisions, la fermeture de porte et le temps de verrouillage. Une inspection ne permet jamais de forcer le départ. Les transports sans noyau de chargement disposent d’un poste de réparation lié aux trousses du transport.

Dans le M577, passer sous la porte coulissante puis circuler dans l’allée. Le casier à droite vers l’avant donne accès au matériel. Le poste arrière de commandement, la tourelle en hauteur et le panneau de sortie réutilisent le conducteur, les réserves, les écrans et les caméras de la patrouille. Les commandes de changement de siège conservent les affectations et refusent de déloger un passager.

## Construction et références

Les points de départ sont la bible et le suivi #99, les fiches V188, les vérifications de rampe V195 et le cockpit V199. Les fichiers étudiés sont `tools/spee-assets/build_ud4l_interior.py`, les modèles du projet `ud4l`, `ud4l_hold`, `ud4l_cockpit` et `m577`, les bornes du hangar dans `aboard-plan.mjs`, la cinématique de `dropship-cargo.mjs`, `vehicle-interior.mjs` et le mobilier des postes. Les coordonnées sont locales en mètres, nez vers +Z. Les dimensions suivantes décrivent ces modèles.

* Le M577 mesure environ 3,19 m de large. La plateforme mesure 3,80 × 9,20 m. Les 30 cm libres en moyenne par côté sont insuffisants pour un Marine équipé. Le palier ne mène donc jamais entre le véhicule et la paroi. Les quatre pinces sont près de X ±1,74 m et de Z +1,84 m et −2,46 m. Leur position exacte provient des roues du modèle. La surface basse suit la pente entre 0,72 et 0,10 m. Le plateau monte à 2,10 m.
* Le balayage des boîtes des éléments du M577 donne un maximum voisin de 3,103 m au droit du passage avant. Le palier à 3,28 m garde un dégagement sous sa semelle. Il dessert une volée de cinq marches de 1,08 m de largeur, 32 cm de giron et 8 cm de hauteur. L’œil progresse en douceur pour éviter cinq secousses. Les positions des yeux des deux postes restent celles du cockpit mesuré. Les sièges de troupe et les casiers de fret sont répartis dans les épaules, hors du balayage central.
* La trappe coulissante du M577 se trouve près de X −1,55 m, Z −0,42 à +0,86 m et Y 0,40 à 1,56 m. Le regard descend vers 1,24 m pour le passage, puis remonte à 1,68 m dans la cabine. Le plancher est à 0,56 m et le plafond à 2,08 m. Les circulations tiennent compte de la table, du fauteuil, du siège de conduite, du casier et des banquettes. Le rayon horizontal de référence dans le passage étroit est de 20 cm.
* La cloison arrière fixe du cockpit est remplacée sur l’instance active par deux battants mobiles. Un test par lancer de rayon contrôle la fermeture puis le passage à travers le modèle réel, ainsi que l’intégrité d’une deuxième instance. La rampe, la doublure de soute et le M577 arrimé sont les objets extérieurs d’origine. Un guide de soute en primitives reste disponible avant le chargement du modèle.

Le palier, le passage rapporté sous le nez, l’élévateur de personnel, les places latérales, les dimensions des marches, l’essai des quatre pinces et la signalisation sont des choix de conception pour le projet. Leur fidélité historique est indéterminée. Les modèles et gestes sont provisoires. Les collisions de circulation sont analytiques et les changements de siège guidés. Le contrôle des volumes ne garantit pas l’absence de tout chevauchement d’un coude ou d’une sangle pendant les animations.

## Raccords

* `patrol-cabins.mjs` partage le plan, les hauteurs, les sièges et les passages. `patrol-boarding.mjs` ne détient que le chemin du Marine, sa progression et les résultats des contrôles. Le M577 conserve sa seule identité dans le noyau de fret. Les anciens points de reprise reçoivent une position valide au poste équivalent ou à l’entrée si l’ancienne position tombait dans une zone occupée.
* `createBoardingView(K,parent,{cab,cockpit,language,restraints})` construit l’aménagement dans le repère local du véhicule. `update({vehicle,local,cargo,boarding,transfer,time})` suit les positions sans posséder le temps de simulation. `attachBoardingSkin(K,hull)` laisse visibles les éléments mécaniques utiles. Restaurer les visibilités avant la mise à jour de la coque et appliquer la vue après le déplacement des modèles. `testRestraint(stores,boarding)` anime la pince correspondante après `stores.update`.
* Les nouvelles commandes emploient la sauvegarde de patrouille existante. Les états de la rampe et de l’échelle, la cible de contrôle et les places des passagers sont validés au chargement. Les modes de campagne, de mission et de vol planétaire ont chacun leur périmètre. Ce lot établit les accès en patrouille libre.

## Vérification

| Commande | Contrôles |
| --- | --- |
| `node --test scripts/verify-spee-boarding-v226.mjs` | 11 scénarios. Éditions, balayage physique aller-retour, montées et descentes, reprise de sauvegarde, refus de siège occupé, station de soute, contrôle des quatre pinces, trappe, surfaces et commandes clavier et manette injectées. |
| `node --test tools/spee-preview/verify-boarding-view.mjs` | 4 scénarios Three.js avec les modèles fournis. Découpe locale, marches, passage du regard, conservation du M577, masquage, alertes, actionneurs et commutation des marquages français et anglais. |
| `node tools/spee-preview/verify-boarding-browser.mjs <dossier>` | Chromium avec `BASE_URL`, `CHROMIUM` et `PLAYWRIGHT_MODULE`. Trajet depuis le parc motorisé, touches I, E et X, bouton extérieur du M577, accès au commandement, vues en français et anglais. Le temps et les déplacements intermédiaires sont accélérés par l’interface QA. |

Le banc navigateur utilise le rendu logiciel de Chromium. Les contrôles clavier et les boutons sont exercés sur le jeu. Les entrées de manette sont simulées, sans mesure sur matériel physique. Les formats étroits sont vérifiés par redimensionnement de la fenêtre.
