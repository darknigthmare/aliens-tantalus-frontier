# ALIENS 1986 DLC — v95 Historical Cast & Scene Direction

## Objectif de cette passe
La v94 avait différencié le rythme et les encounters des 16 chapitres. La v95 utilise enfin l’IA d’escouade déjà présente dans Tantalus pour donner aux personnages historiques une fonction jouable cohérente, sans prétendre remplacer les sprites Tantalus par des likeness exacts des acteurs du film.

## Projections MIRE des personnages historiques
Les opérateurs physiques existants deviennent des **porteurs de rôle MIRE** pendant la reconstitution. Le moteur conserve donc leurs collisions, équipements, animations, navigation, véhicules, vents et reprise de sauvegarde, mais leur comportement est dirigé par le rôle historique du chapitre.

Les 16 profils couverts sont : Ripley, Hicks, Newt, Bishop, Hudson, Vasquez, Gorman, Burke, Apone, Drake, Dietrich, Ferro, Spunkmeyer, Frost, Crowe et Wierzbowski.

Newt et Burke sont traités comme rôles virtuels/non-combattants lorsque la scène le demande ; Newt reste gérée par son vrai système d’escorte v91.

## IA contextualisée
Exemples de différences désormais actives :
- Ripley : protecteur, priorité Newt et réduction de la pression sur l’escorte ;
- Hicks / Apone : commandement et mitigation locale des dégâts de l’escouade ;
- Vasquez / Drake : cadence et dégâts de tir renforcés, position de pointe ;
- Hudson : scan tactique et tracker ;
- Dietrich : soins contextuels ;
- Bishop : soutien technique / réparation ;
- Ferro / Spunkmeyer : soutien véhicule ;
- Frost : transfert de munitions ;
- rôles prudents/défensifs : discipline de tir à longue distance hors phase tactique.

Les cooldowns de soutien sont décrémentés dans le runtime et peuvent donc se réactiver plus tard dans une même mission.

## Direction de scène
Les 64 set-pieces v94 reçoivent maintenant 64 directives de rôle : formation, cue d’animation et leader de scène. Les formations comprennent notamment colonne, stack, wedge, protect, line, crossfire, split, tight, vehicle-column et clear-zone.

Les cues utilisent les animations déjà sûres du moteur (`ready`, `fire`, `role-support`, `work`, locomotion) et ne falsifient pas une identité visuelle. La posture de couverture n’est plus détournée vers une animation de support générique.

## Coop
Lorsque le coop local est actif, le second joueur peut recevoir une projection MIRE avant les acteurs IA restants. Les rôles sont recalculés à la reprise pour éviter de sauvegarder une association vers un acteur qui n’existe plus dans la session suivante.

## Sauvegarde / reprise
La v95 persiste uniquement la télémétrie et l’état de direction nécessaires : phase courante, durée des tags de rôle et statistiques. Les associations acteur ↔ personnage historique sont recomputées depuis le plan du chapitre à la reprise, ce qui évite les références mortes.

## Correctifs de cette passe
- cooldowns de soutien v95 réellement décrémentés ;
- projection coop incluse ;
- mitigation du rôle historique appliquée aussi au personnage contrôlé ;
- aura de commandement exclut sa propre cible pour éviter une auto-mitigation artificielle ;
- animation `cover` ne déclenche plus le clip générique `support`.

## Ce qui reste inchangé
- 16 chapitres ;
- 162 objectifs/conditions de gameplay ;
- 48 archives MIRE ;
- 112 props / 23 dangers ;
- 64 set-pieces v94 ;
- continuité et isolation stratégique v93 ;
- doctrines/cohésion v92 ;
- escorte Newt et Tension Director v91 ;
- Reine, P-5000 et sas final.

Aucun dialogue du film n’est retranscrit : les messages restent des formulations MIRE originales/paraphrasées.
