# Tantalus : coupe de coque et circulation en volume

Base : `main`, commit `982c2ded572e8d64decf3190c9b6442ec5317fb1`, vérifié sur le dépôt distant le 10 décembre 2026. Aucune PR ouverte au relevé. Branche de travail : `codex/tantalus-hull-cutaway-20261210`.

## Intention et référence

Le propriétaire fournit une coupe longitudinale de l’USS Sulaco, créditée sur l’image à Alexander Richardson, 2009, puis précise que la vue 2D doit représenter un vaisseau pensé en volume : longitudinal, ponts et profondeur. La référence guide la lecture de la coque et des secteurs ; elle ne constitue pas un plan canonique du Tantalus. L’image n’est pas recopiée dans les assets.

## Organisation et comportement

- Les quatre ponts et leurs 16 compartiments gardent leurs coordonnées, identifiants, ascenseurs, supports, portes et sauvegardes. La passerelle est à l’ouest dans le plan existant ; cette orientation est celle de cette adaptation.
- Le modèle volumétrique dérive les 35 espaces et 38 liaisons du vrai graphe du hub. `x` décrit la longueur, `deckIndex` le pont et `z` la section en profondeur. Ce dernier est un indice topologique, pas une distance mesurée ni le `depthZ` local des acteurs.
- Les portes de paroi existantes relient la coursive principale aux compartiments du fond. Leur face de retour ramène vers la section principale, donc vers l’avant de la coupe. Le cadrage local existant de chaque pièce est conservé. Aucune nouvelle porte ou salle de premier plan n’est inventée.
- Les plaques « VERS LE FOND » et « RETOUR COURSIVE » ainsi qu’un petit schéma pendant le franchissement explicitent cette orientation. Le choix du véritable endpoint reste autoritaire : la coursive de maintenance garde ses deux sorties, capteurs/ingénierie et atelier/industriel.
- Le rendu principal est découpé par une enveloppe intérieure, puis entouré de structure, réseaux techniques, blindage et liseré clair. L’espace étoilé apparaît au-delà de la peau extérieure lorsque le joueur approche d’une extrémité.
- Une marge de cadrage continue révèle l’extérieur sans modifier la caméra native persistée, les collisions ou les coordonnées d’interaction. Le même cadrage est fourni à tous les dessinateurs du passage ; le snapshot expose la caméra effectivement utilisée.
- Les contours laissent passer le saut natif et le sprite complet depuis les supports hauts, les capsules de cryosommeil jusqu’à y700 et la profondeur du hangar jusqu’à y704. Les coupes des annexes intérieures et des conduits, Forge, Port-Méridien et Asphodèle gardent leurs compositions propres.
- Les étoiles ne scintillent pas et leur parallaxe est désactivée avec les mouvements réduits. Le schéma de passage suit la transition native et son réglage d’accessibilité.

Ce changement réorganise la représentation architecturale et la lecture des passages. Il ne permute pas physiquement les anciennes salles et ne prétend pas mesurer leurs volumes transversaux. Une telle permutation demanderait un remappage commun des PNJ, du prologue, des portes et des reprises.

## Raccordements

`src/app.js` compose `withTantalusHullV193` et `withTantalusVolumeV193` autour du hub existant, avant Asphodèle. Le premier enveloppe `drawBackdrop` et `drawWorld` ; le second enrichit les vraies faces `drawHubPassageDoorV142` et la transition annexe. Leurs modèles et dessinateurs restent séparés. Les règles natives d’admission, de réservation PNJ, d’arrivée et de persistance sont déléguées intégralement.

Les six modules sont ajoutés au shell hors ligne. Les tests, la recette navigateur et ce document sont admis explicitement en source et restent exclus de la distribution.

## Vérification

Commandes reproductibles :

```sh
npm run test:tantalus:cutaway
npm run test:tantalus
npm run test:ship
npm run qa:tantalus:cutaway
npm run check
npm run build
npm run check:built
```

Les quatre suites nouvelles contrôlent l’imbrication des contours, les dégagements natifs, les faces de portes, les inverses du graphe, les endpoints de maintenance, les gardes de scène et la restauration du Canvas et de la caméra en cas d’exception. Elles utilisent des doublures Canvas/DOM déclarées dans les tests ; elles ne certifient pas un rendu visuel.

La recette navigateur importe explicitement des fixtures de sauvegarde par l’interface, puis utilise les commandes clavier et le bouton de sauvegarde natifs. Les captures d’extrémités sont des fixtures de pose ; la traversée de porte, le retour, le passage de cloison, l’ascenseur et la reprise sont des parcours distincts. Les résultats effectivement obtenus sont consignés dans la livraison et dans le rapport produit hors du checkout par le QA. Aucun résultat de campagne complète ni fidélité franchise 1:1 n’est revendiqué.
