# V226 · Du pont C au sol et aux étoiles

## Deux départs

Dans le menu principal, choisir **Vol libre · planètes et étoiles**. Le Vesta se trouve en orbite terrestre, une navette et son blindé sont prêts. Cette partie dispose de sa propre sauvegarde locale `uscm.spee.free-flight.v1`. À la prochaine ouverture, **Reprendre** restaure le vol, **Nouveau vol** demande confirmation avant de remplacer cette partie. Le jeu reste en pause pendant la consultation des cartes.

En carrière, aller au **pont C**, choisir l’UD-4L, embarquer le M577 avec **K**, attendre la fin de l’arrimage et rejoindre le siège pilote. **N** ou le bouton **Vol planétaire** de la console transfère le commandement en orbite du monde courant. Un départ à vide exige de détacher explicitement le blindé. Le simulateur de patrouille accepte aussi ce transfert.

En service, la passerelle conserve la responsabilité des sauts interstellaires et de leurs coûts. L’exploration depuis l’UD-4L reste dans le système de la carrière. Le mode libre donne accès au réseau complet. Ces choix préservent les chapitres, les restrictions de convoi vers Sol et les règles de retour.

## Premier vol

1. **Tab → Surface** ouvre le relevé de l’astre actuel. Choisir un lieu dans la liste, cliquer sur la carte ou entrer latitude, longitude et cap. Les longitudes est et latitudes nord sont positives. Consulter séparément l’autorisation d’atterrir et la place nécessaire pour sortir le M577. Un terrain refusé reste sélectionné jusqu’à une nouvelle demande. **Autre site proche** recherche une alternative.
2. **O** lance la trajectoire guidée. Le train, les moteurs, le carburant, la température, la poussée et l’altitude évoluent pendant le trajet. **B** change de vue. En approche ou en montée, **P** rend les commandes au pilote. **R** demande la remontée et le rendez-vous. La Terre a cinq couches d’air, d’autres mondes ont un profil différent ou aucun air.
3. Une fois posé, **K** sort le blindé, **E** quitte le siège. Le Marine garde armes, chargeurs, santé, protections et équipement. **Retour arrière** ou **Ctrl + G** dépose l’arme. À portée, **E** la récupère. **X** ouvre les ordres. Au sol, **M** analyse, **P** commande la sonde, **V** sert aux balises. Déposer les tubes à l’écoutille et récupérer la sonde avant le départ.
4. Rappeler les Marines, ramener le blindé, rejoindre le pilote et arrimer avec **K**. **R** ramène au Vesta. En cas de perte du M577, le signaler explicitement. Les réserves, l’état des roues et des systèmes, les blessures, les munitions des équipiers et les places occupées suivent le trajet. Un blindé perdu impose le remorquage et la remise en état en carrière.
5. Pour changer d’astre, à quai, ouvrir **Tab → Système**, sélectionner la Lune puis **Rejoindre**. Pour revenir au pont C, rejoindre d’abord l’orbite de départ, utiliser **N**, puis quitter la patrouille. La durée du vol est prise en compte à son règlement. La sauvegarde en cours de trajectoire conserve l’instant, le plan, son avancement, les vitesses, la soute et l’équipage.

## Manuel, cartes et journal

Les noms de touches ci-dessous suivent les positions physiques du clavier QWERTY. Le jeu affiche la disposition active. Le panneau permet aussi la sélection au pointeur, au toucher et à la manette.

| Commande | Effet |
|---|---|
| J / P | Libérer la navette, s’amarrer ou décoller à la main selon le contexte / alterner assistance et pilotage manuel |
| W A S D / souris | Poussée avant ou arrière, dérive latérale et orientation |
| Espace / Ctrl gauche / Q et Z | Poussée verticale et roulis |
| Maj / bouton droit | Surpoussée et freinage, avec réduction de la vitesse relative près du sas |
| G / F / H | Train, phares du véhicule occupé et intervention d’entretien |
| Alt droit / X / molette | Regard libre en pilotage, recentrage et focale |
| B / Y / F2 | Caméra, accélération temporelle et masquage de l’affichage |
| T / C / M en vol | Fiche de l’objet du réticule, étoiles proches et surface |
| Tab en vol | Commandes, paramètres de navigation, cartes, journal et aide |
| I au poste pilote | Regarder ou quitter le [tableau de bord orbital](V226_POSTE_ORBITAL.md) |

Sur la carte d’un système, **F** centre la sélection, **D** ouvre le détail et **Origine** reprend l’ensemble. La carte des étoiles se tourne par glissement. La molette ou le pincement change d’échelle. Une recherche accepte un nom, une adresse sur 48 bits telle que `C0DE-2A7B-104F`, ou un préfixe de galaxie tel que `M31/8000-8000-8000`. La fiche permet de visiter le système avant de fixer une destination. La visée 3D rejette les objets occultés par un disque plus proche.

Le journal conserve les huit dernières escales, 64 événements, 256 identifiants stellaires repérés et 32 états de site. Une entrée peut servir à retrouver un lieu. Les échantillons, les balises et l’état des installations font partie des données du site. Les effets et textures sont reconstruits au chargement. Les cartes au sol permettent en plus un [relevé terrestre local](V226_RELIEF_VOL.md) sur demande.

## Échelles, hypothèses et limites

- La référence de conception est le mode d’exploration de *Yautja – The Long Hunt*, document SPEE du 23 décembre 2026 et PR 484. La réalisation utilise les objets propres à USCM, les identifiants historiques V24, les contrats V59 et le carnet et les véhicules du projet.
- Les distances, temps, vitesses et champs de gravité utilisent les unités SI. La position et la vitesse du mobile sont exprimées par rapport à l’astre courant. Le moteur différencie une référence inertielle, une base liée au sol et un repère de rendu recentré. Le cockpit a sa propre plage de profondeur. Le zoom des cartes et les symboles exagérés ne changent aucune distance physique.
- Sol comprend 62 corps, Soleil compris. Les données orbitales et la cartographie ont une précision finie. Le [voisinage](V226_VOISINAGE_SOLAIRE.md) ajoute une sélection de 149 étoiles et de 209 exoplanètes. Une valeur estimée, une extrapolation d’orbite, une atmosphère ou un relief généré ne constituent pas une observation. Les onze identifiants d’Ophir gardent leurs positions relatives de campagne. La distance Sol–OR-11 de 8,4 al est un choix de jeu déduit du trajet de douze jours à 0,7 al/j. Masse, rayon et orbite des mondes fictifs restent des estimations.
- Chaque bloc local représente huit années-lumière de côté, sur trois axes de 16 bits. Le secteur et l’adresse locale sont conservés séparément. Neuf repères galactiques ont des directions et distances arrondies. Les autres secteurs sont procéduraux. Le rayon de 46,5 milliards d’années-lumière est une borne d’adressage inspirée du rayon comobile observable. La distribution au-delà des catalogues, le nombre d’étoiles par cellule et les relais sont des conventions de simulation. Le moteur ne calcule ni expansion cosmologique, ni temps de propagation de la lumière.
- En orbite libre, la gravité du corps courant, la traînée, les vents et les poussées sont intégrés. Les transferts programmés emploient des trajectoires propulsées entre deux orbites mobiles. Le transit interstellaire emploie la vitesse conventionnelle de la campagne à courte distance, puis un relais fictif au-delà de 35 al. Cette vitesse dépasse celle de la lumière. La lecture de transit utilise le référentiel du corps commun ou la distance parcourue dans le saut. Elle exclut la rotation du sol.
- Le ciel s’enrichit progressivement à partir de blocs déterministes. Seuls huit systèmes complets sont conservés dans le cache d’atlas. Le relief filtre par horizon et champ de vision, affine les tuiles proches, garde le parent lorsque nécessaire et restitue les ressources inutilisées. La géométrie des sites éloignés et le détail des satellites sont souvent procéduraux. La mission au sol reste centrée autour de l’aire de débarquement. Un autre vol permet de changer de région.

## Sources et modules

| Domaine | Documents |
|---|---|
| Catalogues et positions | [Sol](V226_SOL_ET_CARTOGRAPHIE.md) · [Étoiles proches](V226_VOISINAGE_SOLAIRE.md) |
| Vol | [Transits](V226_TRANSIT_STELLAIRE.md) · [Postes et commandes](V226_PILOTAGE.md) · [Ciel](V226_CIEL_SYSTEME.md) · [Atmosphères](V226_ATMOSPHERES.md) · [Météo](V226_METEO_PLANETAIRE.md) |
| Cartographie | [Orbites](V226_CARTE_ORBITALE.md) · [Surface](V226_CARTE_PLANETAIRE.md) · [Tuiles](V226_TERRAIN.md) · [Lumière au sol](V226_SURFACE_PLANETAIRE.md) |
| Terrain | [Débarquement](V226_DEBARQUEMENT.md) · [Équipe](V226_EQUIPE_PLANETAIRE.md) · [Sites](V226_SITES.md) |

## Reproduire les essais

Depuis la racine, avec les dépendances installées. Pour le navigateur, régler `BASE_URL` vers la racine du jeu servi, par exemple `http://127.0.0.1:5173/` sur le serveur de développement SPEE. Les scénarios utilisent de vrais clics et touches. Entre les interactions, ils accélèrent le simulateur par pas de 0,1 s. La carrière d’essai utilise le troisième emplacement dans un contexte Chromium vierge. Ces essais ne mesurent pas la cadence d’un GPU physique.

```sh
node --test scripts/verify-spee-{space,navigation}-v226.mjs tools/spee-preview/verify-transit.mjs
node tools/spee-preview/verify-space-browser.mjs
node tools/spee-preview/verify-space-career.mjs
```

Le parcours libre couvre les cartes de bureau et d’écran étroit, le débarquement avec quatre Marines, deux façons de déposer l’arme, la reprise avec l’arme au sol, le réarrimage, la Lune, un secteur généré et Andromède, la consignation d’une note et le retour. Le parcours de carrière vérifie le verrou de campagne, une sauvegarde au milieu de l’approche d’OR-11, la reprise du poste, le retour de la soute et le bilan de patrouille.
