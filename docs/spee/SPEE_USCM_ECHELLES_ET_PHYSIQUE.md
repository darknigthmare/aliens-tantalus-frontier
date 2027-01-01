# Échelles, contacts et reprise des éléments existants

Le moteur 3D utilise les mètres de ses modèles et de ses niveaux. Une taille mesurée dans un GLB est une donnée du jeu ; elle ne devient pas une cote de tournage. Les variantes Films et RPG de LV-426 restent distinctes. Hadley RPG suit le plan Free League et son échelle imprimée ; le Derelict RPG conserve l’extrapolation cohérente demandée à partir du film.

## Armement

Les treize armes du râtelier du pont C sont rangées verticalement à leur échelle native. Le smartgun n’est plus réduit à 84 cm pour rentrer dans une case horizontale. Les berceaux suivent les dimensions de chaque arme ; leurs zones d’action et le passage du Marine restent accessibles.

Les événements de tir acceptés émettent leurs effets au canon visible en FPS et TPS. M41AE2, M42A, NSG23 et M4RA rejoignent les deux mains et la poche d’épaule par déplacement rigide du fusil, avec les longueurs des bras et de l’arme conservées. Les points de prise et de crosse sont contrôlés sur les surfaces réellement construites. Les poses de repos, marche, visée, tir et recharge sont distinctes des animations détaillées de changement de chargeur, qui restent limitées pour certaines armes procédurales.

Les formes de secours des sept armes disposant d’un GLB reprennent son gabarit et ses coordonnées de prise/canon. Leur forme reste approximative. Le M41AE2 de secours conserve le gabarit de l’hybride normal, sans réduction à 0,9×. Les géométries propres aux instances sont libérées à leur sortie ; les matériaux et primitives partagés restent réutilisables.

Le Pont C réapprovisionnait déjà les treize armes par la carrière. Le correctif concerne les caisses de terrain acceptées : les neuf armes omises, lorsqu’elles sont portées, reçoivent un chargeur plein et au moins un chargeur de réserve, sans réduire une réserve supérieure. Les prix, les règles de réquisition et les déclarations de l’arsenal restent ceux du jeu. La caisse reconnaît aussi un chargeur incomplet, une réserve inférieure à son réapprovisionnement natif ou le manque de grenades M41A, pour les armes portées. Elle conserve ses conditions de santé et de réserve M41A, sa portée et son stock. Une arme vide laissée au râtelier ne déclenche pas la caisse. La dotation supérieure en pansements de l’infirmier est conservée.

La batterie et la tête orientée des UA-571-C sont contenues par deux enveloppes physiques conservatrices. Munitions, commandes, service et identification ami/ennemi conservent leurs systèmes existants. Ces enveloppes ne sont pas une collision continue avec tous les triangles de la tourelle.

Le HMS M56 reprend la pièce de visée sombre à droite et la radio à gauche, avec une perche de micro distincte du câble de col. Le casque M10 conserve son propre micro ; l’assemblage évite le doublon. Le cadre et les prises restent à échelle native sur les deux morphologies. Les cotes physiques, profondeurs masquées et plusieurs propriétés visuelles demeurent inconnues. [Vue neutre du montage M10](reviews-lv426-visual/hms-v2.png).

## Ruche

La bouche d’une arche conserve sa taille quand la hauteur de la pièce varie : seule sa partie supérieure suit le plafond. Les tirs et la vision rencontrent le modèle décodé ; les corps utilisent des bandes physiques conservatrices. Ces requêtes se composent avec celles des arches du Derelict.

Les salles de reine des rencontres de ruche ont au moins 5,7 m de hauteur de jeu pour accueillir son gabarit debout de 4,4 m et le relief du plafond. La reine ne traverse plus une ouverture basse comme un adulte de 1,1 m. Ces nombres sont des contrats de jouabilité, sans certification de hauteur de plateau.

Le champ facultatif `hiveLife` du checkpoint de mission conserve œufs, cocons, hôtes libérés, descendants nés, reine, minuterie et prise du parasite. La reprise passe par le stockage et la carrière existants. Une sauvegarde antérieure sans ce champ conserve son chemin de reprise historique ; un passé biologique non enregistré n’est pas inventé. Le schéma global reste 52.

Les impacts sur les œufs sont traités par leur cible ; leur boîte stationnaire ne masque plus leur propre surface au tir. La libération d’un hôte exige aussi une ligne de vue, au lieu de fonctionner à travers une paroi.

Les œufs libres vivants reprennent le volume de jeu des œufs placés : 0,8 × 0,9 × 0,8 m. Ils bloquent la marche et la navigation, puis libèrent leur nouveau volume après un tir létal. Leurs poses sauvegardées sont restaurées avant la création des contacts.

Les coques placées détruites suivent le même âge natif pour leur tassement visible et leur hauteur physique. La reconstruction conserve la pose ; le joueur peut sauter dessus puis y poser les pieds sans traverser la coque ni monter automatiquement depuis le sol. La hauteur physique tend vers 0,378 m ; l’empreinte horizontale reste conservatrice, avec les racines décoratives hors du proxy. [Contrôle neutre du volume](reviews-lv426-visual/egg-husk.png).

## Vaisseaux et stations

VESTA-6 et le port annulaire sont des conceptions originales SPEE. La baie extérieure de VESTA suit le vrai pont C chargé :40× 40× 10 m avec la voie cargo. L’ancienne description de 30 m de large ne correspondait plus à l’extension. Le volume est ouvert, possède ses parois et rejoint la pose du dropship garé par un décalage explicite du repère intérieur. Le dropship complet, sa soute, son cockpit et le M577 restent à échelle 1.

Les contacts du port suivent son anneau de rayon 46 m, son axe, ses rayons, colliers et panneaux. Le vide central ne devient plus un assemblage de sphères bloquantes. La rotation visible et les contacts partagent l’horloge de simulation.

Lorsque le GLB UD4 facultatif manque, le repère du cockpit de secours et ses six accessoires avant suivent leur montage réel. Le parcours natif d’entrée et de recul dans VESTA conserve temps, carburant et coque, avec le nez dégagé du panneau arrière. La soute facultative manque encore à cette forme de secours et plusieurs écarts fins de gabarit restent ouverts ; ce suivi ne force aucune cote de film non vérifiée.

Un balayage borné contre les surfaces de VESTA et du port annulaire évite de traverser une paroi ou un panneau à grande vitesse entre deux pas. Il conserve le temps, le carburant et la règle d’impact ; les parois ne sont pas épaissies. Le corps orbital reste la sphère native de rayon 3,2 m. Le gabarit complet du dropship est vérifié sur les trajets et poses déclarés ; cela ne constitue pas un contact orienté exact de toute sa carlingue dans toutes les orientations.

Hautes-Routes utilise désormais les triangles de ses 18 radiateurs, 48 pièces de mât, 205 pièces de tours, trois tubes courbes et huit solides du cœur pour les contacts et les balayages. Les ouvertures des tubes et des anneaux restent ouvertes. Les volumes de navigation conservateurs restent distincts des surfaces physiques. Le rendu de cette station originale est inchangé ; les [révisions de contacts](../../.fidelity/subjects/spee-orbital-stations/README.md) consignent les contrôles natifs et les limites de chaque étape.

Les 36 balises lumineuses du cœur possèdent leurs surfaces physiques. Le cas d’arrivée qui laissait une distance de 2,9717 m pour un rayon de corps de 3,2 m est corrigé ; les contrôles d’arrivée prennent tout le rendu en compte. Un départ déjà pénétrant entre deux balises ambre, admis par la physique précédente, reste mal dégagé par les 16 projections. Couronne, antennes paraboliques, supports et rayons restent à reprendre ; les projectiles orbitaux n’utilisent pas encore les maillages de station pour leur occultation.

## Périmètre visuel

Les modèles, matières et plans imprimés sont confrontés aux références disponibles. Les écarts visibles restent consignés comme écarts, et les caméras, cotes cachées ou matières non documentées restent inconnues. Le parement du Derelict reçoit des côtes courbes et ramifiées, ainsi qu’une occlusion locale des creux. La cadence des rubans et le cœur central restent simplifiés face au photogramme.

Le lanceur conserve le jeu Canvas 2D et l’entrée **USCM : THE PERPETUAL CONQUEST**. Les identifiants des missions et les sauvegardes existantes restent les points d’intégration.

Le lot fonctionnel `4b487588` passe 861 cas SPEE. Le suivi de disponibilité des caisses passe les 876 cas SPEE, sans échec ni cas ignoré. Ces exécutions ne qualifient pas les reprises visuelles ultérieures ni leur futur build publié.

La révision `c31d4122` des contacts de Hautes-Routes, des œufs libres et des reliefs passe localement 921 cas SPEE et 87 contrôles de poses/rendu Three, sans échec ni cas ignoré. Son contrôle des sources compte 15 241 fichiers, 2 691 ressources et aucun document privé. Ces contrôles natifs restent distincts des suivis ultérieurs, des parcours compilés et des avis de fidélité visuelle, dont les écarts demeurent consignés.
