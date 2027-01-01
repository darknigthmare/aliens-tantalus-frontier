# V226 · Escouade au sol et évacuation

Le [débarquement](V226_DEBARQUEMENT.md) utilise les Marines de la patrouille. Dans un nouvel exercice de vol libre, le jeu embarque quatre membres. Une ancienne partie sans manifeste fonctionne en solo. Les [sites et installations](V226_SITES.md), les gisements, les sas, le M577 et la réserve de trousses sont communs au joueur et à ses équipiers.

## Donner un ordre

Au sol, ouvrir **Pilotage → Escouade**. À pied, **X** ou la flèche haute de la croix directionnelle ouvre directement les ordres. Le bouton **Sélection** de la manette ouvre le panneau, **A** valide et **B** le ferme. Les mêmes boutons acceptent souris, manette et toucher. **Sélection** parcourt les quatre noms puis revient à **Tous**. Chaque ligne affiche le rôle, la santé et le siège, ou la distance et le cap. En milieu irrespirable, elle indique aussi les secondes d’air restantes. Un repère suit le Marine sélectionné. Les blessés à terre restent signalés après fermeture du panneau.

| Commande | Effet sur les Marines disponibles |
| --- | --- |
| Suivez-moi | Descente par le sas, puis formation derrière le joueur. La formation s’adapte à la marche, à l’arrêt au poste pilote ou à la conduite du M577. |
| Tenez la position | Le groupe s’arrête. Le Marine déjà dans le sas termine son passage pour libérer la porte. |
| Couvrez les abords | Les Marines se répartissent autour du point de commande. Ils s’accroupissent et surveillent les directions extérieures. |
| Reconnaissance | Ils avancent en éventail et signalent les affleurements visibles sur le registre commun. La reconnaissance laisse au joueur le prélèvement et le transport. |
| Montez en M577 | Une place libre est réservée à chacun avant le départ vers le blindé. Si la place manque, sélectionner un Marine ou libérer des sièges. |
| Dépanner le M577 | Le technicien rejoint le sas et consomme un kit du véhicule après 2,4 s d’intervention. |
| Retour vaisseau | Les Marines valides rejoignent le sas du vaisseau. Depuis le poste pilote, le rappel rapide hors sous-menu concerne tout le groupe, même si une sélection individuelle subsiste. |

Un Marine assis dans un M577 déjà arrimé est à bord. Déployer le véhicule pour faire sortir cet équipier. Les portes s’ouvrent au passage, une personne à la fois par sas. Le M577 attend la fin de la montée des passagers. Les deux véhicules peuvent effectuer des passages en même temps. Le poste pilote et les places des passagers sont protégés. Le conducteur peut utiliser la tourelle si son siège est libre.

## Blessure et retour

1. Un souffle d’explosion en vue directe, une perte importante de blindage ou une panne d’air peuvent immobiliser un Marine. Le modèle reste au sol. Un blessé incapable de marcher ne répond pas au rappel.
2. À pied, s’approcher à 2,24 m au plus. **E** sur un Marine à terre le soigne si une trousse et de l’air sont disponibles. Le bouton **Soigner** permet aussi de traiter un blessé encore debout. La trousse du joueur est décomptée à la fin de l’intervention. À moins de 4 m d’une médecin opérationnelle, le soin passe de 2,33 à 1,21 s et rend 58 points au lieu de 35. L’éloignement, le saut, le sprint, le tir ou le rechargement interrompent les soins.
3. Sans air ou sans trousse, **E** engage le harnais. **Porter le blessé** permet de choisir ce transport même avec une trousse. Le joueur marche plus lentement et garde les mains occupées. **E** repose le blessé sur le terrain ou l’installe à un siège libre à proximité d’un sas. L’évacuation préserve son état médical.
4. Si le M577 est immobilisé avec un blessé à bord, rejoindre sa porte à pied et choisir **Sortir du M577**. Cette extraction est également proposée par **E** en panne sèche ou en cas de panne moteur sans kit. Le siège reste occupé jusqu’à la fin du geste. L’abandon du véhicule exige l’évacuation des personnes, puis la confirmation depuis le vaisseau.
5. Pour décoller, chaque Marine doit avoir un siège dans le vaisseau ou dans le M577 arrimé. Attendre la fermeture du sas. Vérifier également l’arrimage, les tubes et la sonde PUPS.

## Données et choix de jouabilité

- Le repérage atteint 14 m pour le chef et l’éclaireur, 9 m pour les autres. Le registre par gisement évite tout doublon. Le technicien, la médecin et le synthétique appliquent leurs aptitudes avec les stocks disponibles. Les rôles proviennent du manifeste ou du dossier de l’équipier. Les Marines de ces sites n’engagent aucune cible fictive durant la couverture.
- En milieu irrespirable, un scaphandre tient huit minutes au repos. La course consomme davantage. L’alerte de réserve se déclenche à 90 s. Le synthétique est exempt de consommation. Le M577 puise dans sa réserve commune de 720 s, le vaisseau recharge les occupants. Un Marine sans air perd 11 points de vie par seconde. Ces réglages ainsi que les durées de geste sont provisoires.
- La navigation reprend le moteur des patrouilles dans une fenêtre glissante de 52 m. Le sol, l’eau, les obstacles, les installations, les véhicules et les balises sont testés en position réelle. Une progression bloquée est signalée. Il est possible de rapprocher le point de ralliement pour contourner l’obstacle.

## Contrat de reprise

- `createPlanetSite({crew,crewSeats,...})` importe jusqu’à quatre membres avec leur identité, leurs points de vie et le cas échéant leur siège `mount: {unit, index}`. Les unités sont `main` et `apc`. Une fiche simple reçoit une place libre dans le vaisseau. Les réservations `crewSeats` des autres passagers sont traitées avant les affectations. L’indice zéro est celui du pilote ou du conducteur. Les indices du panneau commencent à 1.
- `site.command(id)` accepte `crewMenu`, `crewNext`, `crewFollow`, `crewHold`, `crewCover`, `crewSweep`, `crewRecall`, `crewAPC`, `crewRepair`, `crewAid`, `crewCarry`, `crewLower`, `crewStow` et `crewExtract`. `site.nearby().team` alimente les libellés bilingues de `siteActions` et `siteReadout`. Les événements `surfaceCrew` et `survey` transitent par `site.drain()`.
- Le point de reprise complet contient les places, les ordres, l’avancement des franchissements de porte et des gestes de secours, les réserves, les blessés et la sélection. Une incohérence d’identité, une place double ou une transition invalide refusent la reprise. Le journal de destination ne conserve aucune seconde équipe.
- `site.canDepart()` renvoie `returnCrew` si une personne attend encore au sol ou en transit, puis `crewTransfer` le temps de la fermeture du sas. `site.departure().crew` rend au vol une copie des sièges, des identités et des états médicaux. La patrouille retrouve les mêmes personnes par identifiant et applique la position du véhicule d’accueil dans son propre repère.

## Vérifications

- `node --test scripts/verify-spee-planet-team-v226.mjs` couvre 19 cas. Le parcours du Vesta à la Lune reprend en plein passage simultané aux deux sas, vérifie le refus de décoller, embarque les quatre membres dans le M577 et rejoint l’orbite. L’option `SPEE_FULL_SITES=1` étend le parcours de groupe des huit premiers postes aux 51 lieux d’Ophir, de la Lune et de Mars. Les autres cas comprennent les réservations, la pénurie de places, l’interruption de soins, le transport sans trousse, le transfert d’un blessé hors du blindé en panne et le rappel à longue distance.
- `tools/spee-preview/verify-planet-team-browser.mjs` utilise le serveur Vite et le banc `planet-lab.mjs`. Les neuf vues WebGL couvrent les deux sorties simultanées, la formation, les panneaux de noms, la reconnaissance, l’embarquement, le retour, le blessé dès la reprise et le harnais en vue subjective. Le script contrôle également l’absence de double représentation, les sièges protégés et les erreurs Chromium.
- `tools/spee-preview/verify-planet-team-ui.mjs` rejoue le vol d’essai dans `game.html`, depuis le Vesta jusqu’au lancement suivant la reconnaissance terrestre. L’ouverture du menu, la sélection individuelle, le refus de lancement, le rappel, le débarquement, l’embarquement et le lancement sont pilotés par des événements du clavier, du navigateur tactile et d’une manette standard simulée. Seule l’attente entre les actions est accélérée par des pas de simulation. Les captures vérifient les mises en page 1190 × 732 et 390 × 844.

Les deux scripts Chromium acceptent `BASE_URL` vers la racine du serveur et un dossier de résultats en premier argument. Le premier requiert le serveur Vite du projet. Le second accepte aussi la version compilée. Chacun écrit ses captures et le bilan `status.json`.
