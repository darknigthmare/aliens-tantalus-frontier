# V226 · Solstice, prendre son quart dans les bâtiments

Le poste de colonie du Vesta et la visite de Solstice utilisent la même carrière. Les bâtiments terminés ouvrent leurs accès et donnent une action de service par instance et par jour. Il y a 65 actions et trois habillages de construction. Les 58 bâtiments prévus pour la visite ont un intérieur. Les sept autres gardent une commande extérieure.

## Mode d’emploi

1. Rejoindre la colonie fondée dans la carrière. Le jalon, le râtelier, les colis de chantier, les outils et le système de paliers restent ceux de V220. Le dernier colis boulonné ou l’écoulement du délai de chantier ouvre le poste.
2. Repérer le panneau lumineux au-dessus de la porte. L’ouvrir en s’approchant. Dans un sas, entrer complètement, attendre la fermeture et les 1,5 s de pompage avant de franchir l’autre porte. Les portes restent utilisables en cas de panne.
3. Suivre les flèches du couloir jusqu’au pupitre. Regarder l’écran à moins de 2,55 m, lire l’effet et les éventuels frais, maintenir la touche d’interaction, le bouton d’action de la manette ou la commande tactile habituelle. Le levier suit le geste. Il faut une ligne de vue libre vers la commande.
4. Le voyant vert indique que l’action est disponible. Bleu, le quart est déjà fait. Rouge, vérifier les réseaux, le coffret ou les dégâts. Ambre, lire la condition sur l’écran. Les commandes indiquent les causes de refus en français et en anglais.
5. Pour relancer une serre en déficit d’eau, laver les membranes au poste SUP-04. Le budget gagne 10 unités pour ce jour. Avec un bilan d’eau positif ou nul, revenir à AGR-01 et récolter six unités de vivres si le dépôt a la place. Couper un coffret retire aussitôt la contribution du poste. Le réarmer rétablit le bénéfice du quart déjà effectué.
6. La cloche du conseil avance de six heures. Au changement de jour, le calcul de la colonie applique le dernier quart, puis les pupitres se libèrent. Le voyage et l’attente partagent ce décompte.

## Couverture

Les identifiants ci-dessous s’écrivent avec le préfixe `CB-` dans la sauvegarde. Les quantités, tarifs et flux de base sont ceux de [citybuilder-catalog](../../src/spee/core/citybuilder-catalog.mjs). L’ensemble des actions, coûts supplémentaires, rendements, bénéfices de quart et familles de mobilier est consultable dans [facility-catalog](../../src/spee/game/facility-catalog.mjs).

| Série | Nombre | Exploitation |
| --- | ---: | --- |
| ADM 01–06 | 6 | Arbitrages du conseil, garde, archives, relais et manifestes |
| HAB 01–06 | 6 | Couchettes, répartition des quarts, repas, énergie, galeries chauffées et refuge |
| SUP 01–08 | 8 | Turbines, batteries, filtres à air, membranes, chaudière, processeur, sas et secours |
| AGR 01–06 | 6 | Bacs, algues, serre, mess, froid et conditionnement |
| IND 01–09 | 9 | Extraction, concassage, coulée, fabrication, drone et dépannage de bâtiment |
| SCI 01–07 | 7 | Dispensaire, soin d’un blessé de l’équipage, isolement, études, cryostase et révision synthétique |
| DEF 01–08 | 8 | Renforts, sas blindé, tourelle, périmètre, garde, dotation, confinement et détection |
| SOC 01–05 | 5 | Formation, accueil, foyer, veillée et marché |
| SPA 01–05 | 5 | Piste, fret, réparation du véhicule sélectionné, navettes et préfabrication |
| LOG 01–05 | 5 | Soute, carburant du véhicule sélectionné, réseau, pompage et recyclage |

Les sept ouvrages de plein air sont la batterie SUP-02, le forage IND-01, le mur DEF-01, la tourelle DEF-03, la piste SPA-01, le carburant LOG-02 et le nœud LOG-03. Les 21 versions conservent une emprise pleine et une console en façade. Les 174 versions accessibles aux piétons gardent leur silhouette de toiture et reçoivent une coque, une allée, un pupitre et du mobilier en primitives propres au métier.

## Conséquences et sauvegarde

- Les nouvelles commandes emploient le stock existant de minerai, de métal, de panneaux et de nourriture. Une action refusée ne débite rien. La réception depuis la soute reste liée à OR-41. Le conseil conserve son délai de trois jours. Entretien du parc, synthétiques, drones et réparations passent par leurs méthodes de carrière existantes.
- Les effets immédiats changent le stock, le moral, la progression du sol, les soins, l’état de l’équipement ou le conseil. Les autres s’ajoutent au budget utilisable jusqu’au prochain jour. Les revenus, logements, vivres, soins et la défense agissent sur la même simulation de population et de crise. Le soutien thermique et réseau réduit le risque quotidien de nouvelle panne de 1,5 % et 2,5 % par point supplémentaire, dans la limite de 50 % au total. La courbe de panne d’une ville sans intervention est inchangée.
- `city.yard.shifts` associe chaque instance à son profil. Les anciennes sauvegardes reçoivent un registre vide. Les gains sont recalculés d’après les profils actifs. Une suppression, une coupure, des dégâts ou une rupture d’alimentation empêchent d’encaisser un gain de fonctionnement sans poste actif. Les quantités déjà livrées restent au dépôt. L’épilogue, les traitements et déploiements ne donnent pas accès aux nouvelles opérations de poste.
- Les six résidents nommés suivent leur activité dans les bâtiments alimentés. Les auxiliaires synthétiques engagés prennent leur service dans les mêmes locaux. Les enfants restent dans un lieu de vie, de soins ou d’accueil. Si ces locaux ferment tous, ils rejoignent le point de rassemblement du conseil. Les postes de travail laissent le passage au joueur.

## Intégration et limites

[La bible SPEE](BIBLE_SPEE_USCM.md), les packs V62 [construction](SPEE_USCM_V62_PACK_17_CONSTRUCTION.md) et [économie](SPEE_USCM_V62_PACK_18_ECONOMIE.md), [V102](SPEE_USCM_V102_CITYBUILDER.md), [V133](SPEE_USCM_V133_AUDIT_CITYBUILDER.md), [V167](SPEE_USCM_V167_CITYBUILDER_65_BATIMENTS_1TO1.md), [V174](SPEE_USCM_V174_NOYAU_CITYBUILDER_5M_65_STRUCTURES.md) et [V220](SPEE_USCM_V220_COLONIE.md) guident cette passe. En cas de divergence, le noyau V174 utilisé par les parties fait foi. Ainsi SUP-06 désigne le processeur atmosphérique et SUP-07 le sas. Les valeurs des quarts et le détail des meubles sont des propositions d’équilibrage SPEE.

Le plan partagé produit les collisions, les passages de 2,2 m, les baies de mobilier et les points d’usage. Une pièce habitable de V220 accolée à la grille de 5 m crée un raccord traversable sur le bord commun. Les murs, merlons et mâts restent solides. Le coffret extérieur est déplacé si le raccord occupe sa façade. Le cheminement conserve le volume de l’allée et la vue du pupitre. La visite exploite le rez-de-chaussée. Les étages hauts, gaines et monte-charges restent des volumes de décor. Les bénéfices des défenses se traduisent dans la simulation des crises. La population garde les routines V186 et les acteurs de scénario conservent leurs rôles.

## Contrôles reproductibles

```sh
node --test scripts/verify-spee-facilities-v226.mjs scripts/verify-spee-colony-v220.mjs
node --test tools/spee-preview/verify-facilities-view.mjs
BASE_URL=http://127.0.0.1:5173/ node tools/spee-preview/verify-facilities-browser.mjs
```

Le test navigateur attend un serveur SPEE, Playwright et Chromium. `CHROMIUM` et `PLAYWRIGHT_MODULE` permettent de spécifier les chemins locaux. Le mode facultatif `SPEE_CAPTURE_ONLY=1` conserve la simulation et les entrées en temps réel et appelle le rendu WebGL lors des captures sur les machines sans accélération graphique.

Les contrôles Node exercent les 65 actions avec leurs conditions et la reprise de partie, les 195 variantes, les 688 positions unitaires de raccordement sur les 58 bâtiments accessibles, les sas, le chantier, la dépose, la panne et le retour des habitants. Les tests Three inspectent les géométries, les passages, les toits, les voyants et la libération des ressources. Le test Chromium installe une sauvegarde témoin de douze installations et repositionne la caméra entre les parcelles. Le franchissement du premier accès utilise la marche du joueur. Les commandes au clavier et à la manette simulée passent par le jeu.

Essai réalisé sous Chromium et SwiftShader avec dessin des captures à la demande. L’entrée du générateur s’ouvre en marchant. Synchronisation de la turbine au clavier, énergie de 0 à 12. La serre refuse la récolte à −3 d’eau. Le rinçage au purificateur porte l’eau à 7, puis six vivres sont récoltés à la manette simulée. La commande de forage en vue à la troisième personne et en anglais, fenêtre 844 × 390, ajoute quatre minerais. Les quatre quarts et les stocks sont identiques après relecture de la sauvegarde locale. Le poste du générateur refuse un second usage. Le parcours ne constitue pas un essai sur appareil mobile ou manette physique.
