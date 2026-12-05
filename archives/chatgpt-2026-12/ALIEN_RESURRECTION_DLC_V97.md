# Alien Resurrection — MIRE Archive 004 V97

## Objet de la passe

V97 est une passe de **continuité de progression et de robustesse**. Les versions précédentes disposaient déjà de vingt secteurs complets, des scènes historiques, du casting persistant, des objectifs secondaires, des routes, des cinématiques in-engine, de la difficulté et du scoring. V97 ajoute une couche explicite entre ces systèmes : trois objectifs principaux physiques par chapitre, chacun capable d’écrire un checkpoint cohérent avec l’état réel de la reconstruction.

## 1. Soixante objectifs principaux

Chaque chapitre possède exactement trois étapes authorées. Une étape peut être une simple traversée physique ou dépendre d’un état du scénario déjà produit par une mécanique antérieure.

Les dépendances sensibles comprennent notamment :

- observation de la rupture au sang acide ;
- choix du sort du Clone n°7 ;
- libération de Purvis ;
- déclenchement de la trahison de Wren ;
- achèvement des trois étapes FATHER ;
- confrontation Purvis/Wren ;
- entrée dans la ruche ;
- mutation de la Reine ;
- naissance du Newborn ;
- armement de la fuite avant impact ;
- rupture du hublot final ;
- prise de la poignée de maintien.

Le HUD présente l’étape active. Lorsqu’elle est validée, la reconstruction joue un bark contextuel original, comptabilise l’étape et crée le nouveau checkpoint.

## 2. Checkpoints de survie

Un checkpoint V97 ne conserve pas uniquement une coordonnée. Il mémorise aussi :

- santé de Ripley ;
- réserve de munitions ;
- medkits ;
- oxygène ;
- temps restant avant l’incubation de Purvis.

Au redémarrage, le runtime restaure le checkpoint tout en appliquant des planchers de sécurité. Il évite ainsi un cas classique de softlock où une sauvegarde valide replacerait le joueur avec trop peu d’oxygène ou un compte à rebours déjà impossible à tenir.

Dans les cuisines noyées, une reprise V97 garantit une réserve respiratoire exploitable. Dans le chapitre de Purvis, la reprise garantit un minimum de temps lorsque la confrontation n’a pas encore été résolue.

## 3. Événements réactifs de l’Auriga

Chaque chapitre contient trois volumes réactifs, soit 60 zones au total :

1. `power-flicker` — panne ou vacillement de puissance ;
2. `steam-burst` — vapeur, incendie ou conséquence d’inondation ;
3. `hull-tremor` — secousse structurelle de la coque.

Ils sont one-shot par sauvegarde et s’appuient sur l’état persistant de l’Auriga introduit en V96. Un vaisseau encore sain ne force donc pas artificiellement les mêmes incidents qu’une Auriga déjà ravagée.

Ces événements complètent le directeur V95 : ils produisent de la mise en scène environnementale et du dialogue sans ajouter un nouveau combat obligatoire ni modifier la liste des ennemis nécessaires à la fin du chapitre.

## 4. Compatibilité avec les couches précédentes

V97 reste additive :

- V92 conserve la campagne MIRE, les preuves et le contrat Newborn ;
- V93 conserve les niveaux plein format, l’oxygène, Purvis, FATHER et la décompression ;
- V94 conserve le casting, l’IA spécifique et Ripley 8 ;
- V95 conserve les secondaires, routes, directeur et soutien du Betty ;
- V96 conserve les cinématiques, dégradation Auriga, blessures/triage, difficulté et debriefs ;
- V97 raccorde ces systèmes à une progression principale matérialisée et à une reprise robuste.

Une sauvegarde V96 est migrée automatiquement. Les chapitres déjà terminés sont rétro-validés pour ne pas imposer une nouvelle partie.

## 5. Stress longue durée

La qualification V97 ajoute un profil de 900 ticks par chapitre à 60 Hz :

- 20 chapitres ;
- 18 000 ticks ;
- 300 secondes simulées cumulées.

Le sweep vérifie que l’état reste valide pendant les mises à jour prolongées et que les vingt scènes conservent leurs objectifs et zones réactives.

## 6. Intégration projet

L’installateur :

- ajoute la campagne `mire-archive-004-alien-resurrection` si elle n’existe pas ;
- met à niveau une installation V92 à V96 existante ;
- remplace uniquement le wrapper Alien Resurrection dans la chaîne du runtime ;
- porte les compteurs projet de 440 à 441 campagnes et de 19 à 20 directives ;
- copie les scripts QA et le script de rollback V97 ;
- laisse la version globale du projet à 86.0.0.

L’installation est réversible à l’état exact trouvé avant V97.

## 7. État de production

V97 est un pack local installable et qualifié. Il ne constitue pas une affirmation de publication sur GitHub ou Vercel. Les assets dédiés restent facultatifs grâce aux fallbacks existants.
