# LV-426 — reprise visuelle des opérations, du terminal et du pilote

Cette continuation part de la PR 97, tête `d9e482691be241f772c1c93e9c89f2ee64cfe2bc`. Les branches et PR ouvertes ont été comparées avant modification ; les anciennes PR 91/92 restent distinctes, et leurs changements ne sont pas importés en bloc. Le lanceur conserve **USCM : THE PERPETUAL CONQUEST**, le jeu Canvas 2D et les choix Films / RPG.

## Références et méthode

Fidelity Followers `961450460e078d30fe437e630c90e63ebbb3cc3a` et Level Design Master `b718e307d3a49cca4ebeea78d57d8be5f8a1f791` ont été consultés à leurs révisions centrales. Les scripts privés de contrôle restent hors du dépôt. Les révisions déjà numérotées dans `.fidelity` sont conservées ; les nouvelles observations sont ajoutées dans une révision suivante.

Les photogrammes examinés sont les opérations de Hadley, la défense menée par Hicks, le terminal portable des sentinelles et le Space Jockey du film de 1979. Les images de référence sont conservées dans le dossier de revue local, avec leur empreinte dans les fiches de sujet. Un concept de Giger ne remplace pas le photogramme pour la variante Films. Les mesures d'un modèle de collection ne deviennent pas des cotes du décor.

La comparaison indépendante porte sur les traits visibles et les mêmes artefacts, identifiés par SHA-256. Une vue de jeu à caméra constante permet de comparer deux implémentations ; elle ne constitue pas une caméra calibrée sur le film. Les dimensions cachées, les matériaux sans calibration et les surfaces absentes des références ne sont pas certifiés.

## Opérations de Hadley, variante Films

Les helpers `hadley-ops-architecture.mjs` et `hadley-ops-view.mjs` remplacent la structure générique dans cette salle : baies, montants, parements et plafond. Les fenêtres donnent sur le vrai volume voisin. Le verre laisse passer la vision des acteurs ; le corps, les balles et les attaques physiques restent bloqués. Le vitrage non destructible est une adaptation de jeu.

Le parcours Films conserve ses cellules, portes, objectifs, coordonnées de reprise et hauteur de jeu de 3,4 m. Le faux plafond n'autorise pas un étage accessible inventé. La variante RPG conserve le plan officiel Free League et sa maille de 5 m ; ses volumes et ses sauvegardes ne sont pas remplacés par ceux du film.

## Terminal portable UA-571-C

Un modèle monoécran dédié remplace le meuble générique à deux écrans au seul poste des sentinelles. L'écran suit les vraies unités et leur état de surveillance/veille. Les commandes E, T, tactiles et manette ouvrent le panneau natif ; portée, orientation, obstacle, disponibilité des mains et sauvegarde des ordres continuent de s'appliquer.

Les mentions de profils, IFF et TEST observées dans le film ne créent pas des commandes ou des capteurs supplémentaires. Les dimensions absolues du boîtier et son support dans le jeu restent des adaptations. Le modèle générique continue de servir aux autres postes.

## Pilote du Derelict

La reconstruction vise la silhouette et les volumes visibles du photogramme : coque du siège, corps fossilisé, instrument et supports. La fonction du générateur et le GLB du pilote changent ; les générateurs de coque, d'arche et de paroi sont conservés. Les salles, ancres d'observation et cheminements Films / RPG restent les mêmes.

L'échelle utilise les salles existantes et ne revendique pas une cote mesurée du plateau. Les surfaces cachées et la totalité de l'anatomie ne sont pas documentées par cette seule vue.

Les triangles décodés sous 2 m ont été comparés à la boîte physique existante. Deux petites lèvres latérales débordent de 5 cm : leurs proxies restent limités à ces parties basses, avec une marge inférieure à 3 mm. Les rayons et le déplacement réel du moteur contrôlent ce raccord dans les deux variantes ; l’espace au-dessus des lèvres et l’ancre d’observation restent libres. La boîte principale conserve son rôle d’approximation de jeu.

## Raccords du jeu 2D et contrôles historiques

Le lien de retour au choix du jeu rejoint le flux du menu titre et de l'en-tête. Il ne recouvre plus le bouton de sortie Trials et rejoint la navigation clavier/manette. Le rendu des actions stratégiques conserve ses boutons tant que leur contenu est identique, ce qui préserve focus et gestes de clic.

La traduction anglaise Aliens 1986 est reconstruite à partir du dérivé français V132. Le tableau de livraison historique reste inchangé ; une vue actuelle ne remplace que l'entrée exacte du fichier anglais revu. Les recettes audio distinguent les scènes réellement jouées des vérifications HTTP des autres fichiers existants. Aucun asset audio n'est ajouté.

Les lecteurs des audits historiques reçoivent des adaptations d'entrée fermées. Un SHA courant précis reconstruit les octets historiques déjà publiés. Les constructeurs, tableaux de reçus et attentes historiques ne sont pas réécrits. Les tests de fidélité actuels restent séparés de cette reconstruction d'archives.

## Périmètre restant

Ce lot ne certifie pas tous les niveaux et modèles en 1:1. L'ensemble du plateau de Hadley, les dimensions intérieures du Derelict, les matériaux et les parties cachées demandent encore des références comparables. Les silhouettes complètes des autres armes, véhicules, vaisseaux et créatures restent dans le suivi [des modèles](SPEE_USCM_V195_MODELES_REFERENCES.md). Les deux variantes et leurs limites sont détaillées dans [Films / RPG](SPEE_USCM_VARIANTES_FILMS_RPG.md).

## Rendu des PNJ et parcours natifs 2D

Le dernier atlas de secours des PNJ entièrement hors du Canvas et de sa marge ne prépare plus ses corrections alpha. Le rendu hérité, les samples, les ombres et les interactions restent exécutés. Le cache conserve son budget ; le garde reste limité au hub principal en translation unitaire. Annexes, éditeur et transformations non prises en charge gardent le chemin antérieur.

Sur le même checkpoint, deux retours se terminent en 10,161 et 10,167 secondes, tandis que les deux essais d’origine dépassent 30 secondes sans terminer. La recette NPC originale passe 19/19. Les 240 comparaisons Canvas déclarées sur ECHO-A, Jun et Sanaa ne montrent aucun pixel différent ; elles ne certifient pas les pixels du hub complet, tous les rigs, le GPU physique ou le téléphone.

Les trois recettes Trials passent 17, 72 et 108 contrôles dans leurs profils déclarés. La garde utilise son vrai bouton. Les présentations courantes suivent leurs vrais propriétaires de rendu et distinguent défaite et sortie du vainqueur. Les anciens profils et leurs attentes restent disponibles, sans transfert de leur preuve aux nouvelles présentations.

## Menu titre et retour au choix du jeu

Les six actions du menu incluent le lien de retour au choix des deux jeux. La QA titre conserve le parcours des cinq actions existantes et vérifie aussi le lien, End/Enter, le retour depuis Options et la langue courante. Une correction du bootstrap synchronise le libellé et la destination après un changement de langue. La matrice native compte 18 cas, 254 contrôles et 54 captures ; les deux parcours complémentaires FR et EN passent 13 contrôles chacun avec comparaison du profil complet.

## Corrections physiques associées

Les éléments au-dessus des portes d’Operations gardent leurs volumes et identifiants, mais portent le rôle plafond au lieu de meuble. Le contrôle de passage distingue ainsi le plafond du mobilier au sol. Le contrôle physique des attaques contre le M577 embarqué ignore uniquement la boîte de ce même véhicule ; un autre mur ou un vitrage continue de bloquer. Le test de destruction et d’éjection est conservé et les deux obstacles sont vérifiés séparément.

La contre-revue du candidat pilote v7 reconnaît les volumes nouveaux, mais rejette encore plusieurs raccords et contours : articulation fossile, terminaisons des supports, nervures de dossier, moulures et base. Le reçu 002 conserve ces échecs visibles ; il ne les remplace pas par des inconnues. Ce candidat améliore la sculpture existante sans terminer sa reconstruction 1:1.

Le terminal conserve son modèle relu. Son couvercle dépassait toutefois la boîte CRT de 1,5 m : seize bandes physiques d’un centimètre suivent désormais sa partie haute jusqu’à 1,657 m. Le tir debout s’arrête au couvercle dans les quatre missions Hadley, les commandes ignorent seulement les colliders propres du poste et un vitrage externe les refuse. La boîte basse conserve son rôle d’approximation. Le canon du M577 cargo ignore également ses seuls solides propres ; trois directions de tir et les obstacles mur/vitrage sont vérifiés par le pas natif.

Sur ce gel, `npm run test:spee` passe **717/717** et `npm --prefix tools/spee-preview run test:film-pose` passe **87/87**. Ces suites se recouvrent et leurs nombres ne sont pas additionnés. Le contrôle source et le build du même gel sont détaillés ci-dessous.

## Build compilé contrôlé

Le commit `1e6e426f5842d448f4f3849c26a7e5f93d735272` a produit le build `143.0.0+1e6e426f5842`. `check:built` vérifie 4 430 fichiers, 1 448 entrées shell et le schéma 52. Le pilote et le terminal compilés sont byte-exact identiques aux GLB contrôlés. Le contrôle source final admet 15 155 fichiers et aucun document privé.

La QA LV-426 sur ce build rend six lieux et passe les commandes natives J/T/veille/R/K/T/O, le changement de mode sur manette logicielle et la recharge M56 en FPS/TPS, sans erreur JavaScript ou console. Positions initiales, équipement et acteurs neutralisés sont des fixtures déclarées ; la recette ne termine pas une campagne et ne mesure pas les FPS. Le [rapport de revue](reviews-lv426-visual/report.json) conserve les observations et les échecs visuels encore ouverts.

[Operations](reviews-lv426-visual/operations.jpg) · [Détail du parement](reviews-lv426-visual/operations-detail.jpg) · [Terminal](reviews-lv426-visual/terminal.jpg) · [Pilote, géométrie candidate](reviews-lv426-visual/pilot.png) · [Pilote dans le jeu compilé](reviews-lv426-visual/pilot-game.jpg).

Le portail compilé passe **49 assertions en FR et EN** : aucun moteur avant le choix natif, titre USCM exact, six actions clavier, vrais retours entre les deux jeux, sauvegardes 2D conservées byte-exact et même identité rechargée. Le premier essai a échoué sur la seule stabilité d’une capture optionnelle ; cet essai est conservé séparément, et le deuxième ne change aucune assertion fonctionnelle, temporisation ou qualité. Aucune erreur navigateur, HTTP ou requête inattendue.

Les variantes compilées passent aussi **18 transitions de menu FR/EN**, **7 captures GPU** et **26 puits** : centres ouverts, quatre bords solides et dalles opposées conservées. Les carrières et le stockage ne sont pas modifiés par le choix Films/RPG. Le rapport déclare les caméras, le chapitre préparé et les acteurs neutralisés ; ces observations ne deviennent pas un parcours complet de campagne.

La QA de réception V158 passe **33 contrôles et 16 captures** sur le runtime compilé. Elle conservait auparavant la première sortie, y compris celle d’une ancienne prise expirée. Le collecteur retient maintenant l’événement `escaped` de la prise dont il a réellement observé la réception ; l’assertion contrôle le même identifiant et l’incrément natif du compteur après la garde. Aucun profil, délai, réglage ou compteur du jeu n’est modifié. La fixture d’observation distincte qui échoue à 60 secondes reste conservée et exclue du PASS.

Les quatre contrôles Node de workflows historiques passent via une entrée courante fermée : les deux flags explicites des présentations courantes reconstituent exactement l’entrée originale du constructeur Pass5. Le constructeur, son tableau et ses attentes publiées restent byte-exact. Les lecteurs actuels sont raccordés à cette entrée ; les mutations et fichiers inconnus gardent leur rejet.


## Reprise du mobilier et du motif Derelict

La table lumineuse d’Operations Films possède désormais des UV propres et un dessin architectural sur son écran réel. Le poste UA-571-C et les autres CRT conservent leur projection. Le relevé du dessin reste partiel : les raccords du centre et du bord avant sont encore interrompus face au photogramme. Les zones masquées ne sont pas complétées avec un autre plan. [Vue du candidat](reviews-lv426-visual/table-v4.jpg).

La [travée du Derelict](reviews-lv426-visual/wall-v6.png) remplace les petites grilles en V par de longues côtes courbes et des montants annelés. Le [pilote v9](reviews-lv426-visual/pilot-v9.png) reprend les racines thoraciques, le carter et le dossier. Les anciennes enveloppes de passage et de collision restent vérifiées sur les vrais GLB. Les trois matières de sculptures ne reçoivent plus la texture macroscopique de mur qui peignait de fausses nervures sur leur relief ; les murs de fond gardent leur matériau. Cette correction ne prétend pas retrouver les matières du film.

Les contre-revues conservent des `fail` visibles sur le dessin de table, la densité de relief des côtes, l’anatomie, le carter et le dossier du pilote. Caméras, métrique de plateau et matières restent inconnues. Le pilote représente 589 274 triangles et 4 227 668 octets ; la travée 29 398 triangles et 1 038 540 octets. L’ensemble des GLB atteint 59 107 856 octets, sous la limite existante de 64 Mo. Aucun de ces candidats n’est promu comme référence globale 1:1.

Le Mainframe figuré en E2 sur la page 2 du PDF RPG possède désormais son ancre et un caisson serveur accessible dans les deux missions RPG. La position est une lecture raster avec l’incertitude existante ; la forme du caisson, sa hauteur et une règle d’exploitation ne sont pas documentées par cette icône. Le modèle existant est une adaptation déclarée. Les missions Films restent distinctes. Les treize scénarios RPG existants, dont la reprise de sauvegarde et l’extraction, ainsi que les trois contrôles physiques et d’accès du Mainframe passent.

Le job de régression complète a atteint sa limite de 45 minutes sur la tête 51debc5f, sans assertion Node en échec avant annulation. Les lanes Node et navigateur utilisent maintenant deux runners distincts, avec les mêmes commandes, versions et délais. Le contrôle final `release` exige leur double succès ; il ne valide ni échec, ni annulation. Les dix-sept tests locaux du contrôleur passent, y compris les groupes de processus, les refus d’identité et les deux workflows historiques. Les doubles de drivers sont déclarés ; seule la nouvelle exécution GitHub pourra confirmer le temps des runners isolés.

## Arches physiques et contours repris

Les tirs et lignes de vision des deux Derelict rencontrent désormais les 3 148 triangles du GLB existant, au lieu de traverser l’arche jusqu’au mur situé 1,53 m plus loin dans le cas de contrôle. Les corps utilisent 44 bandes AABB par instance, conservatrices, séparées des rayons. Cette approximation est explicite : elle ne devient pas une collision continue exacte du corps. Le pas de navigation du seul atlas RPG passe de 1 m à 0,25 m pour garder les zigzags latéraux ; les parcours, pieds d’échelles et reprises restent vérifiés. Le modèle d’arche n’est pas modifié.

Les contours visibles de la table sont maintenant continus ; leur finesse, certains petits vides et jonctions restent imparfaits. Les plis secondaires du mur et les niches du carter du pilote ont aussi été repris. Les nouvelles contre-revues conservent leurs écarts visibles, sans certification globale 1:1. [Table](reviews-lv426-visual/table-v6.jpg), [paroi](reviews-lv426-visual/wall-v7.png), [pilote](reviews-lv426-visual/pilot-v10.png).

Le pilote v10 contient 554 946 triangles et 3 930 872 octets ; la travée v7 contient 29 850 triangles et 1 150 612 octets. L’ensemble des GLB atteint 58 923 132 octets, sous 64 Mo. Les 21 familles du pilote hors carter restent géométriquement identiques après décodage. La correspondance avec les modèles SPEE ne transforme pas les cotes de plateau ou matières inconnues en données vérifiées.

## Échelles et gameplay des éléments existants

La [suite ruche, armement, vaisseaux et stations](SPEE_USCM_ECHELLES_ET_PHYSIQUE.md) détaille les dimensions de jeu, contacts et reprises, ainsi que les limites de fidélité encore ouvertes.

Le parement suivant reprend les branches et les courbures ; ses écarts de rythme et de cœur restent ouverts. [Paroi en jeu](reviews-lv426-visual/wall-v9.jpg).

Le tracé suivant de table réduit empâtements et mouchetis ; les doubles contours et plusieurs raccords restent à reprendre. [Table en jeu](reviews-lv426-visual/table-v7.png).

La sculpture suivante reprend mâchoire, thorax, bord du siège et carter. Le rythme des côtes et le champ dorsal restent différents de la source. [Pilote, vue de comparaison](reviews-lv426-visual/pilot-v11.png).

La correction locale suivante prolonge des limites parallèles et retire quelques raccords douteux ; l’ensemble du plan reste imparfait. [Table, contrôle FIELD](reviews-lv426-visual/table-v9.png).
