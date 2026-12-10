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

## Cohérence de perspective : contrôle et corrections

La revue de la vraie composition a identifié deux mélanges : le mur arrière décoratif s’arrêtait à y566 alors que certaines portes reposent sur le rail à y624 ; le hangar autorisait un déplacement en profondeur jusqu’à y704 sur un habillage encore décrit comme frontal. Les nouvelles baies reprennent les matériaux de mur natifs, relient le plafond au support réel de chaque porte et préservent vitrage et signalétique. Les plateformes, les personnages et les feuilles mobiles passent devant elles. La face et l’ouverture natives restent inchangées ; les sanitaires sur palier conservent leur seuil à y376 et la coursive de maintenance sa projection oblique propre.

Le sol du hangar emploie la projection native des acteurs et objets : x inchangé, y projeté = y physique − depthZ, sans changement d’échelle des sprites. Il est peint avant les props et acteurs, de y625 à y704 ; les pieds, ombres, interactions et collisions conservent leurs données. Le fond de coque du pont ingénierie est prolongé à y712, sans biseau intérieur sur les coins inférieurs, pour ne pas couper les bottes et ombres d’un acteur en profondeur près du flanc.

Le tri de dessin des personnes est temporaire et indépendant de l’ordre de simulation. Le joueur est inséré entre les PNJ plus éloignés et plus proches au lieu d’être dessiné avant tout l’équipage dès qu’un seul PNJ se trouve devant lui. Le masque d’occlusion des props est également traité du fond vers l’avant. Les anciens rendus sans cette capacité gardent leur passage natif de secours.

La galerie de la composition complète a également révélé une surcharge de géométrie des PNJ qui remplaçait les deux sorties de maintenance par la face du trajet de Jun. La sortie atelier avait alors une interaction sur son palier, mais sa porte était dessinée à l’autre bout de la pièce et le calcul d’arrivée utilisait la mauvaise face. La surcharge est désormais limitée au parent et au pont réellement empruntés par cette route PNJ ; le second endpoint conserve sa propre géométrie. Une régression avec le vrai mixin de baux PNJ complète le contrôle des modèles purs.

Le signe de profondeur global est harmonisé avec la règle locale : arrière positif, avant négatif, coursive zéro. Le snapshot distingue le pont courant, le pont d’entrée primaire et les deux ponts possibles de la maintenance traversante.

## Raccordements

`src/app.js` compose `withTantalusHullV193` et `withTantalusVolumeV193` autour du hub existant, avant Asphodèle. Le premier enveloppe `drawBackdrop` et `drawWorld` ; le second enrichit les vraies faces `drawHubPassageDoorV142` et la transition annexe. Leurs modèles et dessinateurs restent séparés. Les règles natives d’admission, de réservation PNJ, d’arrivée et de persistance sont déléguées intégralement.

Les neuf modules sont ajoutés au shell hors ligne. Les tests, la recette navigateur et ce document sont admis explicitement en source et restent exclus de la distribution.

## Vérification

Commandes reproductibles :

```sh
npm run test:tantalus:cutaway
npm run test:tantalus
npm run test:ship
npm run qa:tantalus:cutaway
npm run qa:tantalus:perspective
npm run check
npm run build
npm run check:built
```

Les six suites nouvelles contrôlent l’imbrication des contours, les dégagements natifs, les faces de portes, les inverses du graphe, les endpoints de maintenance, les gardes de scène et la restauration du Canvas et de la caméra en cas d’exception. Elles utilisent des doublures Canvas/DOM déclarées dans les tests ; elles ne certifient pas un rendu visuel.

La recette navigateur importe explicitement des fixtures de sauvegarde par l’interface, puis utilise les commandes clavier et le bouton de sauvegarde natifs. Les captures d’extrémités sont des fixtures de pose ; la traversée de porte, le retour, le passage de cloison, l’ascenseur et la reprise sont des parcours distincts. Les résultats effectivement obtenus sont consignés dans la livraison et dans le rapport produit hors du checkout par le QA. Aucun résultat de campagne complète ni fidélité franchise 1:1 n’est revendiqué.


### Résultats de la recette source du 10 décembre 2026

La galerie finale exécute ses 21 captures, ses assertions et l’assemblage de sa planche avec succès : 14 empreintes de sources identiques avant/après, aucune erreur JavaScript ou réponse HTTP en échec. Les 16 salles et les retours cockpit/maintenance sont des fixtures de rendu déclarées ; les touches E de l’aller-retour maintenance est ↔ atelier et le déplacement autour du chariot jusqu’à z−80 sont natifs. Le retour atelier est observé sur le palier est à x2404/y334, pieds à y426. Une capture mobile finale utilise 15 empreintes stables, sans erreur JavaScript/HTTP ni débordement horizontal.

Les essais de pilote antérieurs restent distincts : navigation au titre mal ciblée, attente d’une position avant normalisation et rail mobile hors écran ont été corrigés dans le QA. Une attente d’ascenseur occupé a été conservée comme refus natif ; l’autre ascenseur a permis un vrai retour. Le blocage local de l’assemblage par navigation file:// a été résolu par un document en mémoire avec les PNG chargés depuis les fichiers autorisés. La galerie finale a été rejouée entièrement après correction de la vraie porte de maintenance.

La sauvegarde/reprise, le passage de cloison et les ascenseurs ont été contrôlés dans le parcours source séparé ; la galerie ne constitue pas un nouveau parcours de campagne. Les preuves sont conservées hors de la distribution. Les suites ciblées et les contrôles de build sont détaillés dans la PR, sans transférer un résultat d’un ancien commit au produit final.
