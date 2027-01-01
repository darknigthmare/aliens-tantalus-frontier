# V226 · Poste de commandement du M577

Le **poste 3** du blindé en patrouille libre reçoit les flux vidéo des Marines au sol. Dans le simulateur du menu principal, l’équipe d’essai comprend Lindholm, Mensah, Marceau et Deshmukh. En carrière, seuls les membres sélectionnés et disponibles partent. Un poste non attribué reste vide.

## Prise en main

1. Ouvrir la patrouille libre. Choisir le M577 dans le parc ou charger le blindé dans le Cheyenne et le déployer au sol. Rejoindre sa porte latérale et prendre place.
2. À l’arrêt, choisir le poste 3 par la touche numérique, **T** ou **Tab → Postes et accès**. En vue extérieure, **B** fait défiler les vues. Le pupitre apparaît en cabine.
3. Choisir **Escouade** ou un nom. L’ordre **Reconnaître** fait sortir les destinataires par la porte du véhicule qui les transporte. Les caméras passent en direct au franchissement de la porte. Une seconde sélection du même canal agrandit le moniteur.
4. Sur **Carte**, marquer le terrain avant de donner **Reconnaître** ou **Couvrir**. La marque indique respectivement une destination ou une direction à surveiller. Les Marines à couvert conservent leur position.
5. Pour reprendre tout le groupe, sélectionner **Escouade → Embarquer**. Vérifier la radio et les sièges occupés avant de reprendre **Conduite**. Le menu Tab permet aussi de rappeler dans le Cheyenne s’il est disponible.

| Action | Clavier par défaut | Manette | Souris et tactile |
|---|---|---|---|
| Choisir le destinataire | ← ou → | Croix gauche ou droite | Nom, groupe ou écran de casque dans la cabine |
| Préparer puis transmettre | ↑ ou ↓ puis Entrée | Croix haute ou basse puis A | Bouton de l’ordre, transmission immédiate |
| Changer d’écran | C | Y | Vitaux, Carte, Blindé, Radio |
| Agrandir ou reculer | Z physique, W sur AZERTY | Clic du stick gauche | Zoom ou nouvelle sélection du même canal |
| Placer un repère | Touches de déplacement sur la carte | Stick gauche | Carte agrandie ou carte sur le moniteur du blindé |
| Effacer ou revenir | Retour arrière | B | Effacer ou × |
| Accès et services | Tab | Affichage | Tab ou commandes de la page Blindé |

Les touches sont données pour la configuration initiale. La ligne de commandes reprend le clavier configuré.

## Six ordres

| Ordre | Comportement |
|---|---|
| Suivre | Chaque Marine garde sa place en flanc du M577. Si le joueur sort, l’équipe suit son déplacement à pied. |
| Tenir | Le destinataire garde sa position ou reste dans son siège. |
| Reconnaître | L’équipe fait mouvement vers le secteur avant ou le point marqué. En exercice elle traite les drones à portée et en vue. |
| Couvrir | Les Marines à bord se déploient sur le côté. Les autres tiennent la position et surveillent le secteur désigné. Leur tir est limité à ce secteur. |
| Embarquer | Les Marines rejoignent la porte réelle puis une place libre. La dernière personne rappelée autorise la fermeture de la porte. |
| Évacuer | Les destinataires se replient au pas de course sur le flanc arrière et restent à l’extérieur. |

Une transmission collective laisse chaque Marine hors liaison sur sa consigne précédente. La station consigne les acceptations, les refus, les pertes et retours du signal, les contacts de tir et les arrivées. L’ordre emprunte un trajet calculé autour des bâtiments et des véhicules. Le contrôleur vérifie les places, les obstacles, la vitesse et l’ouverture du seuil. Un ordre invalide laisse l’équipe assise ou en place.

## Instruments et limites de la simulation

- Les quatre surfaces vidéo réutilisent les caméras V196. Chacune dispose de son propre tampon WebGL. La sélection recadre le regard du joueur vers l’écran physique et augmente la fréquence de capture de ce canal. Le moteur ne calcule qu’une vue de casque supplémentaire par passe de rafraîchissement. Les autres images alternent, avec une cadence réduite en qualité basse.
- À bord, l’interphone permet les ordres. Au sol, la distance, le relief bâti, la météo, la coque, les capteurs et le brouilleur de terrain affectent la réception. Le signal dégradé produit du bruit et des déformations. Une liaison audio peut rester utilisable après la perte de la vidéo. En coupure totale, les valeurs courantes disparaissent. Le point d’interrogation correspond à la dernière position reçue. Son heure figure dans le détail du canal.
- La carte est orientée selon l’axe du blindé. Le losange ambre indique l’objectif de navigation, la flèche verte le M577, les numéros les Marines, les petits carrés les plaques d’exercice et les cercles rouges les drones d’exercice. Elle ne reçoit que les contacts visibles par les capteurs ou par un Marine relié. Le repère d’ordre est limité à 70 m.
- Les points de vie, les positions, les tirs et les munitions sont ceux de la simulation. Les fréquences cardiaque et respiratoire sont des estimations de jeu calculées à partir des déplacements, des tirs et des blessures. Un synthétique a un état de fonctionnement. Les appareils médicaux réels ne sont pas modélisés.
- Les M41A des figurants d’exercice ont chacun un chargeur et deux réserves. Les tirs de reconnaissance et de couverture consomment ces munitions. Les pièces de décor et les véhicules masquent le tir. Le service d’une aire réarme les passagers assis dans le véhicule ravitaillé, une fois par aire. La dotation du joueur reste séparée.
- La page Blindé reprend la coque, les pneus, les capteurs, la vitre, la porte, le carburant, la tourelle, la chauffe, les pièces, le fret, les passagers, l’objectif et les conditions du secteur. Les mesures de vent et d’intempéries sont des indices du moteur de jeu.
- La sauvegarde de la patrouille conserve la sélection, la page, les ordres en cours, les itinéraires, le repère, les derniers rapports et les munitions. Une ancienne partie initialise la station à partir de son manifeste.

## Origine et vérification

Le besoin vient du point 7 du suivi #99, de la bible SPEE USCM et des intérieurs V188 et V196 du projet. Les personnes, le véhicule, les sièges et le chargement réutilisent les données du jeu. L’habillage, la disposition des commandes, les distances radio, les lectures biométriques et les règles d’exercice sont des adaptations originales de gameplay. Les écrans, leurs cadres, les poignées et les témoins restent en formes simples.

```sh
node --test scripts/verify-spee-apc-command-v226.mjs scripts/verify-spee-patrol-v226.mjs
node tools/spee-preview/verify-apc-command-browser.mjs
node tools/spee-preview/verify-patrol-browser.mjs
```

Pour les deux parcours navigateur, définir `BASE_URL` vers la racine de l’aperçu local. Ils utilisent une carrière d’essai et vérifient que les sauvegardes de carrière existantes restent intactes.
