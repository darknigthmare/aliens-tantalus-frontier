# SPEE V226 · Carte orbitale

## Lecture

La carte présente un seul système dans le repère du simulateur de vol. Elle couvre Sol, les systèmes d'Ophir, les [étoiles du voisinage](V226_VOISINAGE_SOLAIRE.md) et les systèmes générés par adresse. La date de calcul en haut à droite correspond aux secondes de simulation depuis J2000. Le petit écran réserve cet espace au changement d'échelle.

La projection orthographique est vue depuis le pôle nord écliptique. Le haut de la carte correspond à +X, la droite à +Z. Un plan perpendiculaire au regard est représenté à son échelle réelle. Un écart parallèle au regard disparaît dans la projection. Le cartouche inférieur donne une distance calculée dans les trois dimensions. Une conjonction à l'écran peut donc cacher une grande distance physique.

| Indication | Signification |
|---|---|
| Crochets vert menthe | Astre auprès duquel se trouve le vaisseau, uniquement dans le système actuel |
| Losange ambre | Destination choisie |
| Secteurs blancs | Objet visé au pointeur ou au clavier |
| Flèche au bord du cadre | Direction d'un repère actuel ou choisi qui a quitté la carte |
| Trait ambre interrompu | Segment géométrique entre les deux positions à cet instant |
| Orbite grise en pointillé | Planète naine ou astéroïde |
| Δ | Séparation instantanée entre les deux corps indiqués |
| r | Distance instantanée à l'étoile lorsqu'un seul corps est indiqué |
| Ø | Diamètre de l'astre dans un gros plan |
| Mm, Gm, Tm | Respectivement mille, un million et un milliard de kilomètres |

Le trait ambre représente une distance directe. La durée et le trajet de transfert dépendent de la manœuvre calculée par la passerelle. Les symboles ont une taille minimale pour rester sélectionnables. Leur centre reste à la position exacte projetée. En gros plan, les dimensions du disque et de la règle de diamètre suivent le rayon physique du jeu. Les couleurs, bandes, cratères et reflets sont des conventions graphiques originales. Les points du fond servent de décor.

Sur un écran large, une seconde vue résout les planètes intérieures ou la famille de satellites du corps visé. Quand la carte principale suit déjà un monde de près, la seconde vue redonne le système entier. Chaque cadre possède sa propre barre métrique. Sur un écran étroit, le bouton en haut à droite permet de parcourir ces échelles l'une après l'autre. Le cadrage d'une famille de satellites favorise ses membres proches. Un satellite lointain visé reste inclus, même si les autres se concentrent alors près de leur planète.

## Commandes

- Cliquer ou toucher un symbole, une étiquette ou une flèche périphérique sélectionne un astre. Une étoile ne fournit aucune destination. Le départ exige la commande de voyage de la passerelle.
- Double-cliquer ou toucher deux fois recentre la vue sur le corps visé. Sur une zone vide, le double geste accroît le grossissement. Cliquer sur l'en-tête ou sur une zone vide de la loupe agrandit celle-ci.
- Faire glisser déplace le cadre. La molette et le pincement changent d'échelle autour du geste. Avec une souris, faire défiler au-dessus de la loupe rapproche la zone dans la vue principale.
- Les flèches visent un voisin à l'écran. Les touches [ et ] parcourent tous les corps du système, y compris les petites lunes qui apparaissent dans le même pixel. Entrée ou Espace sélectionne le corps visé. Maj avec une flèche déplace le cadre.
- F suit le corps visé ou sélectionné. D agrandit la vue de détail. + et − changent l'échelle. Origine rétablit le système entier.

Les libellés complets restent dans les fiches de la passerelle. Les cartes des systèmes générés abrègent le préfixe commun. Le bandeau conserve le nom du système. La priorité d'affichage va à la visée clavier, à la destination et au corps actuel. Un nom secondaire peut disparaître quand aucun emplacement libre n'est disponible.

## Raccord

`tools/spee-preview/orbit-chart.mjs` expose `createOrbitChart(canvas,{onSelect,fr})`. Le canevas reçoit sa taille par CSS. L'instance met à l'échelle les pixels, gère les changements de taille et accepte un premier rendu demandé avant l'insertion du canevas dans la page.

| Méthode | Effet |
|---|---|
| `update({system,stamp,bodyId,targetId,quality})` | Met à jour le système retourné par `createStellarAtlas().get(id)`, la date J2000, l'astre actuel éventuel, la sélection et la qualité 0 à 2. Un changement de système annule le geste en cours. |
| `center(bodyId)` | Cadre un corps et, pour une planète, ses satellites proches. Une lune peut être centrée directement. `null` ou l'identifiant de l'étoile rétablit le plan du système. |
| `zoom(factor)` | Multiplie le grossissement autour du centre. Le minimum est la vue d'ensemble du système. |
| `status()` | Renvoie l'état de rendu, le zoom, les mètres par pixel CSS, les deux fenêtres, la distance entre les corps, les repères projetés, les noms et les flèches. |
| `dispose()` | Arrête les événements, les captures, le suivi de taille et le rendu différé. Restaure les attributs du canevas. |

Le rappel `onSelect(bodyId)` transmet un identifiant existant et non stellaire. Le module ne modifie aucun registre de carrière, devis de transfert, plan de voyage ni fichier de sauvegarde.

## Orbites et limites

`orbit-plane.mjs` lit les positions physiques par `system.pos(body,stamp)`. Les courbes des systèmes hors Sol reprennent leur ellipse, inclinaison et nœud de référence dans le jeu. Pour les exoplanètes observées, les paramètres manquants de la planète et sa phase restent les hypothèses du simulateur.

Pour [Sol](V226_SOL_ET_CARTOGRAPHIE.md), chaque ellipse osculatrice est déduite du vecteur position et du vecteur vitesse relatifs à la même date. Le paramètre de gravitation compatible avec la période de référence vaut 4π²a³/P². Les petites lunes extérieures de Pluton suivent le barycentre Pluton–Charon. Les axes apparents de la courbe sont déduits de la projection des deux axes physiques. La courbe donne la forme instantanée approchée de l'orbite. Les perturbations à venir et les échanges de trajectoires ne sont pas prédits par cette courbe. À la prochaine mise à jour, les positions proviennent à nouveau des éphémérides du jeu.

La fenêtre reste métrique, sans compression logarithmique des distances. Une étoile et plusieurs planètes peuvent occuper les mêmes pixels à l'échelle d'un système entier. La loupe, la recherche de la passerelle et le parcours au clavier permettent de les atteindre séparément.

## Vérification

Depuis la racine du dépôt avec Vite et Playwright disponibles, lancer les deux contrôles suivants.

```sh
node --test scripts/verify-spee-orbit-chart-v226.mjs
BASE_URL=http://127.0.0.1:5187/ node tools/spee-preview/verify-orbit-chart.mjs
```

Le navigateur accepte en option `CHROMIUM`, `PLAYWRIGHT_MODULE` et un chemin de sortie en premier argument. Le contrôle utilise une instance de l'atlas du jeu et n'effectue aucune lecture astronomique distante.

- Cinq scénarios Node couvrent 211 systèmes et 4 191 positions à trois dates. Ils contrôlent les axes, l'échelle, les séparations tridimensionnelles, les coniques projetées, les cadrages, les satellites et les zones cliquables.
- Chromium a contrôlé 446 dispositions, en français et en anglais, à 320 et 650 pixels de large. Il a vérifié l'absence de noms qui se recouvrent et la présence de la cible. Onze captures examinent Sol, ses planètes, ses lunes, Ophir, un système généré et TRAPPIST-1.
- Le parcours vérifie aussi le zoom autour du point exact de la molette, le glissement, le tactile à deux doigts, le clavier, un changement de système sous capture, le refus d'une étoile, le redimensionnement après masquage et la désactivation du canevas. Il porte sur le composant de navigation. La validation du transfert et les écrans complets relèvent du banc de vol.
