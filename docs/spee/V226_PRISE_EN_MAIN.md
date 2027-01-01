# V226 · Prise en main, munitions et M314

Le poste Armurerie est accessible au titre en essai isolé et au pont C en carrière. Les deux utilisent les mêmes règles de tir. Les armes d’essai, leurs prêts de chargeurs et leurs dégâts restent dans le simulateur. Les archives avec un inventaire imposé conservent leurs restrictions.

## Parcours court

1. Au titre, ouvrir l’armurerie d’exercice et choisir le M56. Monter le viseur de casque avec le bouton prévu. Passer au pas de tir.
2. Appuyer sur **Alt gauche** pour rapprocher l’arme. Marcher vers un mur, reculer, puis maintenir la visée pour déployer le bras. Tirer, relâcher et vérifier le retour à la posture choisie. **J** commande séparément le suivi automatique quand le viseur est opérationnel.
3. Revenir au râtelier, essayer un M41A. Tirer une fois, lire le compteur avec **U**, inspecter le flanc avec **I**, puis utiliser **N**. Récupérer le chargeur au sol avec **E**. La somme du réservoir de l’arme, de la réserve et des munitions au sol ne monte pas.
4. Appuyer sur **Retour arrière**. Le Marine lâche le fusil et dégaine son arme de secours si elle est disponible. Sortir le M314 avec **M**, tirer au pistolet, appuyer sur **R**. Le Marine range le détecteur avant de saisir le nouveau chargeur. Revenir vers le fusil, le regarder et appuyer sur **E**.
5. Dans une mission équipée d’un tableau à quatre interrupteurs, allumer l’éclairage. Regarder la prise sous le tableau et maintenir **E** jusqu’à la fin du transfert. La lampe et le M314 retrouvent leur charge. Le carburant, les munitions et le gaz de soudage restent inchangés.

## Six exercices au simulateur C-02

Activer « C-02 · Épreuves » dans l’armurerie d’exercice, ou « Essais libres » au pont C. L’arme affichée et ses accessoires partent avec le Marine. Le bouton « Ouvrir le pas de tir » conserve son accès direct au réglage libre. L’essai utilise le même moteur de dégâts et les mêmes commandes que les incursions.

| Exercices | Objectif | Temps |
|---|---|---|
| Réglage libre | Comparer les groupements sur six silhouettes, puis rejoindre la sortie | Libre |
| Tir sélectif | Abattre les six cibles en épargnant deux plaques bleues à croix blanche. Vérifier ce qui se trouve derrière chaque silhouette avant un tir perforant | 48 s |
| Au contact | Arrêter cinq mannequins mobiles avant qu’ils n’atteignent le Marine | 70 s |
| Perte secteur | Combattre quatre synthétiques lorsque l’éclairage principal tombe | 115 s |
| En dérive | Utiliser la poussée verticale et agir en impesanteur face à six supports flottants | 85 s |
| Secours industriel | Découper la première soudure, débloquer la seconde porte, isoler la fuite, condamner la porte du fond et ramener un captif vivant au repère de départ | 210 s |

Pour le secours, cinq outils sont prêtés. Le numéro affiché à chaque étape indique l’emplacement réel dans la sangle. S’approcher, centrer l’outil sur la soudure, le mécanisme, la flaque ou les liens. Maintenir le tir pendant le travail. En relâchant trop tôt, on annule l’opération sans consommer sa charge.

Chaque trou est attaché à la cible en mouvement. Le simulateur montre les 16 derniers impacts de chaque plaque et en superpose jusqu’à 90 dans le bilan. Les impacts de balles sont comptés individuellement, y compris les plombs et les projectiles qui traversent plusieurs plaques. Un jet enflammé peut coucher une cible sans percer un trou ponctuel. Une plaque protégée touchée coûte 125 points, une seule fois, et la tentative ne peut plus battre le record. Le bonus de temps est réservé aux exercices terminés.

« Rejouer » rétablit le prêt initial. Le meilleur score et le temps sont comparés par exercice et par arme durant la session d’armurerie. Le mode d’essai n’écrit pas de partie dans les emplacements de carrière. Le test `scripts/verify-spee-courses-v226.mjs` vérifie les reprises techniques, les refus et un parcours à pied. Le test `tools/spee-preview/verify-course-browser.mjs` vérifie la sélection dans l’interface et le bilan avec des pas de temps et une visée reproductibles.

Les parcours, barèmes, silhouettes, durées et prêts sont des réglages de jeu proposés pour les essais.

## Commandes de terrain

| Geste | Clavier et souris par défaut | Manette |
|---|---|---|
| Tir et visée | Clic gauche et clic droit | RT et LT |
| Alterner les deux optiques d’un montage double | Clic du milieu | LT et croix vers le bas |
| Rapprocher ou tendre le Smartgun | Alt gauche | L3 et R3 |
| Examiner les deux flancs et les pièces montées | I | LT et LB |
| Contrôler l’alimentation | U | LT et Y |
| Ranger ou reprendre | L | L3 et LB |
| Recharger en conservant le contenant | R | Y |
| Laisser le contenant éjecté au sol | N | L3 et Y hors commande HMS |
| Déposer l’arme | Retour arrière ou Ctrl et G | L3 et RB |
| Ramasser l’arme ou le contenant | E | X |
| Sortir le M314 | M | LT et croix vers la droite |
| Reconnaissance | Tab | LT et croix vers le haut |

Le menu des manipulations et les commandes tactiles donnent accès aux gestes. Une commande d’arme ne double pas une action de véhicule. Les boutons affichés suivent les réaffectations clavier.

## Ce qui est simulé

**M56 et harnais** · Deux butées indépendantes du mode AUTO. Pendant une transition, les avant-bras suivent les poignées et les deux segments du support gardent leurs longueurs. Le bras se rétracte contre une cloison. Il faut regagner un peu de jeu pour l’étendre. La pression sur la détente pendant le mouvement demande le déploiement. La relâcher avant la butée annule le tir. Le réglage choisi survit à la reprise. La visée automatique requiert le matériel de tête, un viseur fonctionnel et une acquisition continue. Une atteinte peut dégrader le signal, le couper, ou imposer une réparation au râtelier. Une arme sans liaison conserve son tir manuel.

**Munitions et contenu au sol** · Le registre distingue les cartouches de la chambre, le contenu de chaque chargeur, la réserve et les contenants abandonnés. Chaque transfert se fait à un instant du geste. Un chargeur sorti avant une interruption ne peut pas être retiré deux fois. L’extension de capacité conserve les munitions et rend l’excédent à la réserve quand on la retire. Le compteur gauche du M41A de dotation affiche deux chiffres. Au-delà de 99 coups avec une boîte étendue, il passe à trois. Le M240 montre le réservoir engagé ou absent. Le jet et les effets de contact partagent le même point d’arrêt physique.

**Abandon et retour** · Une arme déposée garde son identité, ses pièces, son stock, sa finition et son usure. La sangle et les étuis cessent de la montrer. Une autre arme disponible est dégainée. Si tout a été déposé, le Marine marche mains libres. La position et le contenu du dépôt font partie du point de contrôle. À la clôture d’une opération, les armes laissées sur place rejoignent le râtelier. La dernière arme de dotation reste disponible si tout a été abandonné. C’est une règle de progression du projet. Les chargeurs jetés et laissés sur place sont perdus.

**Optique et éclairage** · Le champ et la sensibilité suivent le grossissement. Le réticule déporté et la lunette d’un montage double ont deux lignes de visée. L’infrarouge respecte les occultations. Le télémètre, la lampe frontale et l’éclairage sur rail tirent sur la batterie de la lampe. Le M314 utilise sa propre cellule. Une cellule faible peut faire vaciller la lumière. Une tempête, une munition à effet électromagnétique ou un brouilleur peuvent affecter les appareils. L’option de réduction du mouvement fige la neige du moniteur.

**Échos** · Le M314 balaie le demi-espace avant. Le seuil est strictement supérieur à 0,15 m/s. La portée de base est de 30 m. Un obstacle intérieur opaque ramène cette portée aux deux tiers. Les relais équipés la modifient. Une cible immobile, morte, hors scène ou transférée entre deux repères de pont ne déclenche aucun retour. Les pales en rotation, les portes mobiles, les fuites, les gouttes et des débris en apesanteur partagent le même symbole que les personnes. Un écho audible peut alerter à proximité. Dans le vide, le porteur entend son combiné. L’interférence masque la mesure chiffrée, puis le signal. Une indication gauche, devant ou droite reste lisible sans son tant que le signal existe. Une option recopie l’écran en vue subjective. Le radar à pied est coupé quand l’appareil est rangé.

**Deux mains** · Un pistolet léger de 1,2 kg ou moins peut rester en main droite pendant la consultation du M314. Les pistolets de poignet jumelés et les revolvers plus lourds ne permettent pas cette prise. Les 36 profils admissibles conservent le tir à une main, avec une dispersion accrue et sans visée de précision. Recharger requiert les deux mains. Les armes longues doivent revenir en position avant qu’un tir soit accepté.

## Lire l’arme en main

**I** fait pivoter l’arme pour examiner les deux faces. **U** sert à lire la quantité disponible. Le contrôle laisse les munitions dans leur contenant. Un sprint, une nouvelle visée ou un tir met fin à l’examen. Après quelques secondes de repos, le Marine change légèrement de prise et baisse le canon. Un tir proche ou une détonation le ramène en alerte. Ces mouvements restent visuels.

| Alimentation | Ce que montre le contrôle |
| --- | --- |
| M41A | Compteur côté gauche, avec le nombre de coups utilisables |
| Chargeur à boîte | Fenêtre graduée par quarts après dégagement partiel |
| Réservoir, tambour et bande | Aiguille solidaire du contenant. Le tambour du Smartgun reste verrouillé |
| Cellule | Quatre témoins de charge |
| Barillet | Rotation et ouverture du barillet, une amorce visible par cartouche restante |
| Tube, projectile unique | Contrôle du mécanisme. Pendant le rechargement, la main accompagne la munition vers son logement |

Les armes utilisent 21 familles de gestes modulées par la masse en service, la longueur, les prises et le matériel installé. Deux finitions du même modèle avec les mêmes pièces partagent leurs gestes. Une recharge unitaire du barillet peut être interrompue entre deux cartouches. Le chargeur rapide transfère en une étape ce que la réserve permet.

### Refaire les mesures

Avec les dépendances de `tools/spee-preview` en place, lancer à la racine du dépôt

```sh
SPEE_DRILL_REPORT=/tmp/spee-drills.json node --test tools/spee-preview/verify-arm-drills.mjs
```

Le rapport enregistre pour chaque arme et gabarit les gestes échantillonnés et l’écart maximal en millimètres entre chaque poignée active et son point de prise. La passe V226 couvre 342 × 2 entrées et 20 024 poses, évaluées en première et troisième personne. L’épreuve de visibilité distincte lance des rayons vers les graduations de 17 modèles, puis vers les munitions en cours de chargement sur cinq modèles. Le contrôle du compteur M41A figure dans `verify-carry-view.mjs`. La passe en navigateur se trouve dans `verify-arm-drills-browser.mjs`. Elle utilise de vrais chargements du pas de tir et avance la simulation par étapes pour photographier les gestes.

Ces distances mesurent les ancrages. Un doigt peut encore traverser localement une forme provisoire. Les jauges ajoutées sont des repères de jeu et leur géométrie reste à comparer au matériel de chaque œuvre.

## Origine et limites

Les consignes viennent des sections 10 à 17 de la demande de suivi 99, des points sur les armes et le casque de la demande 100, et de [V170](SPEE_USCM_V170_AUDIO_TRACKER_LUMIERE_UI_DIEGETIQUE.md). Les mesures et poses antérieures se trouvent dans [V195](SPEE_USCM_V195_MODELES_REFERENCES.md). Les butées de 0,32 et 0,385 seconde, l’hystérésis d’obstacle, les 20 m de portée derrière une cloison, les charges et les coûts sont des réglages de gameplay originaux. Les dimensions sont celles des maquettes du projet. Les armes sans modèle dédié utilisent des volumes temporaires. Des familles partagent des clips procéduraux, ajustés au calibre visuel, à la masse, aux points de prise, à l’état du contenant et à la posture.

Les nouveaux gestes ont des contrôles automatisés via `scripts/verify-spee-{stores,support,ground-arms,optics,cell-dock,sweep}-v226.mjs`. Les scripts Three.js `tools/spee-preview/verify-{carry,support,ground-arms,optics,sweep}-view.mjs` emploient les maillages du dépôt. Les parcours Chromium correspondants utilisent le jeu construit avec `?qa`. Le pas de simulation fixe, les blessures, les positions de départ et les états de tableau imposés y sont signalés. Les contrôles de contact mesurent la position de la paume et les bords des gants. Ils ne certifient pas chaque triangle de chaque geste.

Voir [le fonctionnement des armes et outils](V226_ARMES_OUTILS.md), [les finitions et accessoires](V226_LIVREES.md) et [les effets de tir](V226_EFFETS_ARMES.md).
