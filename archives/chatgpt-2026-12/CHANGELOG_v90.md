# Changelog — Aliens 1986 DLC v90 « Hadley’s Hope Complete Pass »

## Level design

- 16 level passes dédiés, un par chapitre.
- 112 props scénographiques procéduraux intégrés au rendu du jeu : Gateway, cryo/armurerie Sulaco, processeur atmosphérique, Hadley’s Hope, Operations, crash du dropship, lignes sentry, Medlab, conduits, plate-forme distante, ruche, nurserie et hangar Sulaco.
- 23 dangers supplémentaires contextualisés : vapeur, électricité, feu et acide.
- Parallaxes et silhouettes spécifiques à Gateway/Sulaco, LV-426, colonie, processeur/ruche et hangar.
- 7 points de décor dédiés par chapitre pour réduire la répétition visuelle des trois templates génériques du moteur.

## Gameplay

- 32 objectifs secondaires (2 par chapitre) : temps, archives, dégâts, usage tracker/vents, coque véhicule, kills par impact, kills sentry, survie des sentry guns, Facehuggers, M240, marge d’évacuation et dégâts P-5000.
- Les objectifs secondaires ajoutent jusqu’à +4 points de synchronisation et deviennent des médailles persistantes v89.
- Checkpoints MIRE posés après les grandes étapes scénarisées.
- Props fonctionnels : caisses de munitions, armurerie, medbay, power bank et terminaux révélant temporairement les archives.
- HUD v90 dédié aux deux objectifs secondaires actifs.

## Reine / finale

- Chapitre 14 corrigé : la Reine n’est plus tuée dans la nurserie. Sa santé est bridée, elle est repoussée puis conservée pour la continuité du final.
- Chapitre 16 corrigé : la Reine ne peut plus mourir avant la séquence du sas.
- Sous 14 % de santé, le contrôle du sas devient actif.
- Le joueur doit maintenir le P-5000, rejoindre le contrôle, déclencher une dépressurisation de 2,6 s puis expulser la Reine.
- Le P-5000 conserve le système de combo v89, la protection de vie de la Reine et la télémétrie des dégâts.

## Interface

- Tableau Opérations passé en « Director v90 ».
- Affichage global des 32 objectifs secondaires et du total accompli.
- Chaque carte de chapitre affiche le nombre d’objectifs secondaires déjà maîtrisés.
- Récapitulatif : 16 level passes, 112 props, 32 objectifs secondaires, finale sas/P-5000.

## Installation / QA

- Installateur cumulatif compatible 86.0.0, 88.0.0 et 89.0.0.
- Chaîne 86→88→89→90 testée.
- Les installateurs v88/v89 embarqués ont reçu des fallback de marqueurs pour les variantes de fixture sans relâcher les marqueurs stricts de la vraie base complète.
- Rollback v90 vérifié : retour à la version précédente et suppression des nouveaux modules en cas d’échec.
