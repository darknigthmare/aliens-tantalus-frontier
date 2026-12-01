# Codex visuel hybride V103 — Alien Resurrection

Ce document complète le Codex hybride V102. V102 définit **quand** utiliser le profil 2D ou la profondeur 2.5D ; V103 définit **comment construire** chaque salle de profondeur pour qu’elle reste lisible, jouable et cohérente avec Alien Resurrection.

## Contrat minimal d’une salle 2.5D V103

Chaque segment profondeur doit fournir :

- trois plans de parallaxe distincts ;
- cinq lignes de profondeur minimum ;
- trois obstacles solides et lisibles ;
- deux occultations de premier plan ;
- au moins deux routes de contournement praticables ;
- une couture architecturale claire aux limites de perspective ;
- une formation des compagnons évitant la superposition ;
- un steering ennemi évitant les obstacles sans téléportation ;
- une correction caméra verticale amortie ;
- une palette cohérente avec le secteur de l’Auriga / de la ruche / du Betty.

## Les 12 règles V103

**V01** — Toute salle 2.5D possède au minimum trois plans lisibles : silhouette lointaine, architecture médiane et occultation de premier plan.

**V02** — Les avant-plans peuvent masquer brièvement les jambes ou le bas du corps, jamais le réticule, le visage du personnage ou un danger instantané.

**V03** — Les obstacles de profondeur sont de vrais volumes de déplacement. Aucun prop décoratif ne doit suggérer un passage qu’une collision invisible interdit.

**V04** — Au moins deux lignes de contournement restent ouvertes dans chaque salle de profondeur, même pendant un renfort du directeur.

**V05** — Les compagnons du Betty utilisent des offsets de profondeur distincts et ne doivent pas former une pile derrière Ripley.

**V06** — Les éléments de parallaxe de l’Auriga restent industriels et militaires ; la résine organique n’apparaît qu’à partir des secteurs contaminés.

**V07** — La ruche remplace progressivement les lignes droites par des masses asymétriques, sans cacher les limites jouables de la salle.

**V08** — Le Betty utilise des occlusions basses, tuyauteries et montants plus proches caméra que l’Auriga, avec une palette rouille plus chaude.

**V09** — Les coutures de perspective sont matérialisées par un bulkhead, un montant de porte, un lift ou un changement d’architecture visible avant la bascule.

**V10** — La caméra accompagne la profondeur avec une correction verticale légère ; elle ne recentre jamais brutalement l’écran sur l’axe Y.

**V11** — Un ennemi qui contourne un obstacle doit annoncer son déplacement par sa silhouette ou son mouvement latéral ; pas de téléportation de lane.

**V12** — Chaque capture QA de zone 2.5D doit montrer au moins un premier plan, deux profondeurs de jeu et un repère de couture ou d’objectif.

## Thèmes authorés

- **dock** : hangars, passerelles, palans, cargaisons ;
- **cargo** : cryo-racks, palettes et chariots ;
- **emergency** : fumée, bulkheads cassés, câbles et vapeur ;
- **gym** : casiers, bancs, structures d’entraînement ;
- **medical** : baies de soin, brancards, bio-canisters ;
- **father** : data-plinths, trunks câblés et consoles ;
- **hive** : résine, ribs, nœuds et masses organiques ;
- **royal** : chambre royale, œufs et spines ;
- **chase** : débris, panneaux en feu et passerelles effondrées ;
- **auriga** : base industrielle générique lorsque le secteur n’exige pas un thème plus spécifique.

## Zones non convertibles

Le Codex continue d’interdire la conversion en profondeur de :

- cuisines noyées ;
- shaft/monte-charge ;
- chasse du Newborn dans les couloirs étroits du Betty ;
- final hublot/poignée/décompression.

Ces exceptions sont des contraintes de gameplay, pas des manques de contenu.
