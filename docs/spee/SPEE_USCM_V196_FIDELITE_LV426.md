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

Sur ce gel, `npm run test:spee` passe **717/717** et `npm --prefix tools/spee-preview run test:film-pose` passe **87/87**. Ces suites se recouvrent et leurs nombres ne sont pas additionnés. Le contrôle source antérieur à la correction physique admettait 15 151 fichiers et ne détectait aucun document privé ; le contrôle final et le build restent à effectuer.
