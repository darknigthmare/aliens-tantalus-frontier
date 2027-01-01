# V226 · Archives en vol libre

## Partir et revenir

1. Au titre, ouvrir **Vol libre · planètes et étoiles** puis les **Archives** avec Tab. Une recherche par nom, lieu ou année filtre les 17 visites.
2. Choisir **Commencer depuis la Terre**. La visite a sa propre date et sa propre sauvegarde. Confirmer le remplacement seulement pour recommencer ou changer de visite. Il reste possible de reprendre sa navigation personnelle.
3. Rouvrir les Archives à chaque étape. Le bouton principal utilise les commandes normales du Vesta, de la navette et du poste visité. Le journal de vol, la carte du système et la carte du site restent consultables.
4. En orbite, rejoindre le bon bâtiment, s’identifier, s’amarrer, entrer et signer le registre. Au sol, débarquer, suivre le repère jusqu’au poste, raccorder l’alimentation, ouvrir le sas et atteindre la table. Les observatoires demandent aussi de régler la fréquence. Pour le puits six, il faut passer à bord du Katanga, signer puis repartir vers Pala.
5. Le contrôle du terminal donne accès à **Entrer dans la mission**. Les déplacements de la visite se font dans le monde du vol libre. Le terminal ouvre le plan de mission indépendant du moteur SPEE. Une transition masque le chargement du plan.
6. La pause permet de rejoindre le terminal avec la dernière sauvegarde de terrain. Après une victoire, le registre conserve la fin de la visite et libère la reprise de terrain. Repartir du début conserve le vol jusqu’au terminal.

La clé locale `uscm.spee.flight-records.v1` conserve un parcours à la fois. Elle ne modifie ni les soldes, ni les points, ni le matériel des Marines de carrière. Le simulateur refuse un trajet vers une autre planète, une année expirée et une reprise d’une autre mission. Le temps du trajet est simulé. Le calendrier de chaque visite commence le 2 janvier de l’année choisie.

## Postes et dotations de mission

Les noms du catalogue permettent de retrouver les armes et les tenues. Le préfixe interne `franchise-` a été retiré de la colonne des tenues. Les dotations et quantités de réserve sont des choix de jouabilité. La tenue, les pièces, les protections et l’accès au viseur dépendent de ce prêt. La fonderie se parcourt sans arme. La liste concerne ce simulateur de vol.

| Année | Mission | Registre à rejoindre | Tenue | Armes et outils prêtés |
|---|---|---|---|---|
| 2093 | LV-223, la pyramide | Station des dômes | prometheus-expedition | ES-4 Electroshock Pistol, Prometheus Flamethrower, ES-7 Supernova Shockgun |
| 2104 | Planète 4, la clairière | Clairière | covenant-expedition | RMC Bullpup Rifle, Beretta 92FS Brigadier, Fire Axe |
| 2122 | USCSS Nostromo, 2122 | USCSS Nostromo | nostromo-crew | Nostromo Flamethrower, Nostromo Electric Prod |
| 2137 | Sevastopol, San Cristobal | Sevastopol | sevastopol-security | Maintenance Jack, Cutting Torch, .357 Magnum Revolver, Stun Baton, Sevastopol Flamethrower |
| 2142 | Renaissance, modules Remus et Romulus | Renaissance | romulus-hazmat | F44AA Pulse Rifle |
| 2179 | Hadley's Hope | Colonie | m3_standard | M41A Pulse Rifle, VP70 Combat Pistol, M240 Incinerator Unit |
| 2179 | Hadley’s Hope, tunnels de service | Colonie | m3_standard | M41A Pulse Rifle, VP70 Combat Pistol, M240 Incinerator Unit |
| 2179 | LV-426, le Derelict | Poste de l’épave | m3_standard | M41A Pulse Rifle, VP70 Combat Pistol, M240 Incinerator Unit |
| 2179 | Hadley’s Hope · RPG | Colonie | m3_standard | M41A Pulse Rifle, VP70 Combat Pistol, M240 Incinerator Unit |
| 2179 | Hadley’s Hope, défense · RPG | Colonie | m3_standard | M41A Pulse Rifle, VP70 Combat Pistol, M240 Incinerator Unit |
| 2179 | LV-426, le Derelict · RPG | Poste de l’épave | m3_standard | M41A Pulse Rifle, VP70 Combat Pistol, M240 Incinerator Unit |
| 2179 | Fiorina 161, la fonderie | Fonderie | fury-inmate | Sans arme |
| 2179 | USS Sulaco, 2179 | USS Sulaco | fatigues | M41A Pulse Rifle, M56 Smartgun |
| 2198 | Lethe, l'épave de l'Otago | Zone de chute | dark-descent-technician | M41A Pulse Rifle, M4A3 Service Pistol, M37A2 Pump Shotgun |
| 2198 | USS Otago, 2198 | Dead Hills | dark-descent-marine | M41A Pulse Rifle |
| 2202 | Katanga · Le puits six | Katanga puis puits six | fireteam-specialist | M41A2 Pulse Rifle, M37A2 Pump Shotgun, M4A3 Service Pistol |
| 2381 | USM Auriga, laboratoires | USM Auriga | betty-crew | Lacrima 99 Shockrifle, Vriess Collapsible Shotgun, USM Standard Sidearm |

Le site de Pala est un nouveau parcours de 19 salles. Il faut relancer l’installation, chercher les géologues, les ramener et repartir. Les seize autres missions reprennent les plans et objectifs existants, y compris les variantes RPG du projet. Les registres de Dead Hills et du lieu de chute de l’Otago sont deux destinations distinctes.

## Échelle et choix de représentation

- Les cellules de `createExtendedFranchiseHomageAtlas` et les missions datées du projet fournissent les noms et la chronologie. `recorded-sites.mjs` relie les sept dossiers à des coordonnées stellaires et à des marqueurs de terrain ou d’orbite. `record-flight.mjs` contrôle les conditions d’entrée. `record-issue.mjs` relie le matériel à l’armurerie.
- Les deux étoiles de Zeta Reticuli proviennent du voisinage mesuré. Les corps de Calpamos et ses satellites sont associés à Zeta². La position de KG-348 autour de Zeta¹ est une hypothèse. Les quatre nouveaux systèmes fictifs utilisent les décalages de la grille du jeu en années-lumière depuis le Soleil. Les corps fictionnels ont des dimensions, des orbites et des paramètres atmosphériques de simulation. Ils n’ont pas de valeur d’éphémérides scientifiques.
- Les entrées V148 sur Lethe et LV-895 divergent du graphe utilisé par le jeu. Le graphe jouable a priorité ici. Lethe est une lune et LV-895 une planète. Cerberus, la géante qui sert de repère à Lethe, est un ajout de cette simulation.
- À la date des opérations, le poste de Hadley se trouve dans la colonie. Après 2179, le terrain autour de l’ancien site porte un cratère. La balise est déplacée de 2,45 km vers le nord. La perturbation du relief cesse à 2,18 km du centre. Le registre de l’ancienne fonderie ferme et les vestiges orbitaux prennent la place de certaines stations. L’état historique change selon l’année, indépendamment du profil de carrière.
- Les sites, les itinéraires d’accès, les valeurs des systèmes et les volumes de décor sont des interprétations jouables. Les dates, titre et provenance ne constituent pas une certification de fidélité visuelle ou de reproduction des versions d’origine.

## Contrôles

`node --test scripts/verify-spee-recorded-sites-v226.mjs` vérifie les 17 accès, l’inventaire prêté, le contrôle des adresses et des reprises, le relief et la séparation des sauvegardes. Une passe de parcours à 30 Hz a atteint la fin des 17 missions après une reprise. La santé du joueur a été entretenue par le pilote de test pour contrôler les objectifs et les sorties. Ce contrôle ne mesure pas la difficulté ni le taux de survie.

`tools/spee-preview/verify-records-browser.mjs` exerce le chargement à la demande dans le jeu compilé. Il conserve une note en vol libre, visite Sevastopol avec reprise après rechargement, rejoint la fonderie à pied puis contrôle la note et le retour près de la Terre. Le test utilise l’interface et avance l’horloge de la simulation pour les longues manœuvres. Les gabarits contrôlés sont 1 056 × 624, 390 × 844 et 844 × 390.
