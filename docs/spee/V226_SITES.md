# V226 · Sites de surface et installations

Le module étend le [débarquement](V226_DEBARQUEMENT.md) dans l’esprit du pack planétaire V59, des forts V196 et des relevés V201 et V204. Les modèles supplémentaires sont des formes provisoires en mètres. Les 24 monuments historiques d’Ophir réemploient leurs modèles, leurs constats bilingues et leurs volumes d’obstacle existants.

## Sur place

1. Choisir un lieu sur la carte. La position publiée désigne le lieu. Le calcul du poser recherche une aire distincte à partir de 54 m et oriente le nez du vaisseau vers le repère.
2. Descendre à pied ou prendre le M577. Le cap indiqué au panneau se mesure depuis le nord géographique, 090° vers l’est. « Lieu suivant » alterne entre les objectifs de proximité. À l’entrée des forts, passer entre les deux barricades.
3. Aux bornes de relevé, avancer à moins de 2,38 m, avec vue directe et les pieds au sol. Utiliser l’action contextuelle du panneau ou la touche E. L’archivage prend 1,42 s. Les constatations d’Ophir s’affichent dans la langue du jeu.
4. Dans un poste fermé, rétablir le disjoncteur extérieur durant 1,75 s, rejoindre la commande latérale, puis ouvrir le sas. Les deux vantaux parcourent leurs glissières en 0,96 s. Un obstacle au seuil empêche la fermeture ou rétablit l’ouverture. Le calcul tient compte du Marine, des balises, des instruments et des armes déposées.
5. Pour une station d’observation ou un relais, aligner la parabole au terminal intérieur. Les commandes avancent ou reculent par pas de 45° en 0,62 s. Le panneau donne le cap actuel et le cap demandé. L’action contextuelle avance jusqu’à l’alignement puis permet l’enregistrement.
6. Quitter la zone de travail, tirer, recharger, sprinter, sauter ou utiliser « Annuler » interrompt le travail en cours. Les portes, l’alimentation et les relevés terminés restent en place. Le contrôle de mission peut relire le résultat à une visite ultérieure du même site.

## Repères et provenance

| Région | Lieux | Origine et choix de conception |
| --- | ---: | --- |
| Ophir | 35 | 6 implantations de service, 5 forts issus d’`OUTPOSTS` et les 24 destinations de `GROUNDS` sur OR‑12, OR‑17, OR‑22, OR‑29, OR‑36 et OR‑41. Les positions régionales sont des choix de conception. L’antenne de Borealis est une nouvelle liaison au sol, la station reste orbitale. |
| Terre | 620 | Géographie locale `CITIES` issue de Natural Earth. Le modèle de ville représente un bureau de liaison et deux annexes. Il ne restitue pas la ville entière. |
| Lune | 6 | Apollo 11, 12, 14, 15, 16 et 17. Centres de référence des cartes [LROC de l’Arizona State University](https://www.lroc.asu.edu/featured_sites/apollo-11/simple-traverse). Les longitudes sont converties en radians Est signés. |
| Mars | 10 | Coordonnées d’arrivée approximatives de Viking 1 et 2, Pathfinder, Spirit, Opportunity, Phoenix, Curiosity, InSight, Perseverance et Tianwen‑1, relevées dans la [liste publique des objets sur Mars](https://en.wikipedia.org/wiki/List_of_artificial_objects_on_Mars). Les rovers ont pu se déplacer ultérieurement. |
| Mondes générés | Variable | Un tirage déterministe de 3,2 % par monde solide de rayon supérieur ou égal à 160 km peut placer un relais, une station de mesure ou une épave. Les étoiles, géantes gazeuses et corps sans sol praticable en sont exclus. |

Avec le masque terrestre mondial V223 à 2 048 × 1 024, le contrôle dans Chromium trouve 607 accès secs, dont 10 relais côtiers. Pour ces 10 villes, le repère garde les coordonnées de la ville et le panneau distingue le relais côtier du point géographique. Sur 13 îles ou deltas, aucun accès sûr n’apparaît à moins de 5,15 km dans ce jeu de données. Le repère reste consultable. La prochaine demande d’aire de poser refait les calculs après l’activation d’un modèle numérique de terrain plus fin. Il n’y a pas de plancher artificiel sur ces étendues d’eau.

## Intégration et état

- `outposts(body)` dans `game/planet-outposts.mjs` renvoie une liste immuable de repères avec `id`, `lat`, `lon`, `yaw`, `fr`, `en`, `kind`, `source`, `major` et les références éventuelles de fort, mission ou monument. Chaque angle géographique est en radians. La carte ne doit lire le champ calculé `landing` qu’à la sélection. Après une mise à jour des cartes, relire ce champ sur le même objet. Il vaut `null` lorsqu’aucun poser sûr n’est connu.
- `evaluateLanding` dans `game/planet-site.mjs` protège un rayon de 28 m autour des installations. Le motif `facility` permet d’indiquer l’aire de repli. Les murs, toits, passerelles, sas et éléments de mobilier principaux partagent leurs limites physiques entre la marche, les tirs et le blindé.
- `siteActions` ajoute selon le contexte `siteNext`, `sitePower`, `siteHatch`, `siteChannel`, `siteBack` et `siteLog`. `site.command('use')` fournit l’action principale et `siteReadout` affiche cap, distance, alimentation et temps restant.
- Un premier relevé produit dans `site.drain()` un événement `key='landmark'` avec `action='recorded'`, identifiant, coordonnées et lien éventuel `missionId` ou `fortId`. La relecture produit `reviewed`. Ce journal local ne crée ni crédit, ni XP, ni élément d’inventaire et ne valide aucune quête de carrière à lui seul.
- Une sauvegarde de terrain conserve la progression du travail et des glissières. Le journal de départ conserve les réglages et constats du lieu. La géométrie détaillée se charge à moins de 155 m, se libère au-delà de 225 m et laisse place à une silhouette simplifiée jusqu’à 1 750 m.

## Vérification

- `node --test scripts/verify-spee-planet-outposts-v226.mjs` parcourt physiquement les 51 lieux d’Ophir, de la Lune et de Mars, une épave lointaine et une ville sous relief de test. Il couvre les collisions du M577, les balles, l’alignement, le passage du sas, le retour, le refus des états incohérents et l’activation d’un relief local.
- `tools/spee-preview/verify-planet-outposts-browser.mjs` s’exécute sous Node, avec `BASE_URL` vers la racine du serveur Vite et le répertoire de résultats en premier argument. Le banc produit seize vues WebGL, recharge le disjoncteur et la porte à mi-course, vérifie les événements d’archivage et contrôle l’accès terrestre sur les 620 villes avec les images réelles du jeu.
