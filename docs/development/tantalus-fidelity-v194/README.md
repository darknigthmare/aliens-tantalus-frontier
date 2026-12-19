# Décors du Tantalus — V194

Le chantier couvre les 16 salles et les 19 annexes réellement accessibles. Il conserve le moteur Canvas 2D et les passages natifs. La coupe de coque, l’espace extérieur et les volumes avant/arrière de V193 restent raccordés à cette présentation.

Dix PNG originaux générés forment les kits de parois, sols, circulation, passages et mobilier. Les boîtiers, équipements, conduites, identités de salle et matériaux des gaines consomment ces mêmes fichiers à leurs étapes de rendu natives. Aucun remplacement global de `drawImage` n’est installé.

## Références et limites

Les sources principales sont les modèles Torrens de [Liam Tart](https://pogop.artstation.com/projects/Ze1zN), les [environnements](https://tunde_glover.artstation.com/projects/obooow) et le [scrapbook de production](https://tunde_glover.artstation.com/projects/n0qqPo) de Tunde Glover, les concepts de [Creative Assembly](https://creativeassembly.artstation.com/projects/lmoak) et les photographies du Nostromo publiées par [American Cinematographer](https://theasc.com/article/behind-the-scenes-of-alien/).

Ces sources établissent des apparences visibles. Elles ne fournissent ni tous les modèles, ni leurs dimensions, ni les faces cachées, ni le plan canonique du Tantalus. Les sprites générés, leur projection frontale, leur assemblage dans les salles et les mécanismes ouverts reconstruits restent des adaptations. Tous les descripteurs portent `exact:false`. Aucun espace n’est certifié fidèle à 1:1.

Les fichiers JSON de ce dossier conservent les prompts effectivement employés, références, dimensions, empreintes et crops mesurés. Les PNG de production sont des copies inchangées des originaux générés. Les références externes elles-mêmes ne sont pas distribuées avec le jeu.

## Intégration

- Les parois sont échantillonnées uniformément, en modules de 190 pixels face au marine natif de 92 pixels. Les enveloppes d’observation, le stand et les ouvertures personnalisées du refuge gardent leur architecture dédiée.
- Sols, passerelles, garde-corps et échelles suivent les supports, les ouvertures et les barreaux natifs. Seule la maintenance conserve sa projection oblique existante. Le hangar garde sa profondeur jouable de −80 à 0.
- Les iris suivent leur rapport source et leur véritable seuil. Les portes appariées gardent leurs ouvertures, progression, destinations et arrivées. Le mouvement reconstruit du vantail n’est pas présenté comme un mécanisme canonique vérifié.
- Les meubles ne sont remplacés que si leurs pieds et leurs surfaces utilisables restent compatibles. Six stations principales reçoivent les nouvelles pièces. Le pupitre des capteurs et les stations spécialisées incompatibles gardent leur art natif.
- Les couchettes fermées 01, 02 et 04 sont présentées au sol réel, derrière les acteurs. Leur ancien dessin dans la tranche du pont est supprimé lorsque les nouveaux sprites sont prêts. La capsule ouverte 03 reçoit le même dessin de couchette. Son ancien appui, situé sur la grosse coque bleue, est corrigé : le collider correspond au matelas à y610,768 plutôt qu’à l’ancienne verrière à y535,522. Les pieds restent à y624, la longueur intérieure à 110 pixels, l’axe d’accès à x4720 et le poste de réveil reste accessible. La verrière relevée est un composant non physique ; son angle reste reconstruit.
- Les corps d’équipement reçoivent leurs matériaux avant les cadrans, symboles, affichages, voyants et indications du jeu. Les accessoires, animaux, acteurs, écrans actifs et personnalisations gardent leurs fonctions.
- La logistique garde son approvisionnement natif ; l’enseigne de station et son vendeur conceptuel dupliqué sont remplacés par la signalétique du Tantalus et son équipage réel.

Les objets spécialisés déjà compatibles sont conservés après revue de leur rôle et de leur projection. Cela inclut les véhicules militaires, les objets cliniques, les équipements de survie et plusieurs atlas d’accessoires. Leur conservation ne constitue pas une certification de leur identité franchise.

Les peintres optionnels conservent leur rendu natif si leurs images sont absentes ou de dimensions incorrectes. La nouvelle géométrie de la capsule 03 vient de sa source admise par la fabrique native ; elle ne dépend pas du chargement d’une image. Aucun identifiant de salle, connexion, collision, état d’équipage ou schéma de sauvegarde n’est ajouté par les décors.

## Contrôles

`npm run test:tantalus:decor` vérifie les originaux, les appuis, les crops, le maintien des ouvertures, les réservations, les projections et les replis. `npm run qa:tantalus:decor` produit la galerie des 35 espaces avec traces de consommation et comparaison de la géométrie native. Les fixtures de rendu sont distinguées des parcours réellement effectués au clavier.

Le relevé initial reste dans `coverage.json` et `coverage.md` ; son bloc d’intégration décrit séparément les consommateurs observés après raccordement. Les preuves de QA et captures restent hors de la distribution. Ce dossier et les scripts de vérification sont réservés aux sources.

Validation de la version finale : 54 cas dédiés réussis ; contrôles historiques d’admission et de continuation réussis. Parcours source au clavier : réveil réel avec E, saut sur le matelas, reprise d’une ancienne hauteur de sauvegarde, maintenance par ses deux extrémités, trappe par C + marche + E et profondeur du hangar. La galerie complète et le build sont consignés dans le bloc d’intégration de la couverture et dans la PR.
