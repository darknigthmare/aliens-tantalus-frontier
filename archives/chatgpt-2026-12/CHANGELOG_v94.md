# ALIENS 1986 DLC — v94 Cinematic Transitions & Specialized Encounters

## Pourquoi cette passe
La v93 a verrouillé la continuité et l’isolation stratégique MIRE. La v94 n’ajoute donc pas de nouveaux compteurs artificiels : elle différencie davantage les 16 chapitres pendant le jeu.

## 16 profils de réalisation / 64 set-pieces
Chaque chapitre possède désormais quatre phases dédiées avec :
- un nom de set-piece ;
- une tonalité ;
- une tactique d’ennemi ;
- une présentation contextuelle ;
- une éventuelle vague spécialisée ;
- une télémétrie de phase sauvegardable.

Exemples :
- Gateway : investigation sans combat ;
- Hadley’s Hope : exploration, faux contacts, embuscade et escorte ;
- processeur : traque, rupture de ruche et poursuite ;
- M577 : percée et pression en tenaille ;
- sentry guns : siège en deux lignes puis faux calme ;
- Medlab : piège Facehugger ;
- chute d’Operations : attaque multi-axes ;
- retour ruche : hunter/pursuit/hive pressure ;
- nurserie : Queen guard puis Queen rage ;
- chapitre 16 : retour de la Reine, duel P-5000, sas.

## Encounters spécialisés
Les ennemis existants sont retunés par phase au lieu d’introduire un deuxième moteur de combat. Les tactiques incluent notamment : stalk, ambush, rush, pursuit, pincer, sentry-siege, facehugger-trap, ceiling-rush, hunter, hive-pressure, queen-guard, queen-rage et loader-duel.

Les phases de traque neutralisent explicitement l’auto-alert trop large du runtime de base quand un ennemi reste distant et non révélé par le tracker.

## Transitions jouables
Une carte de chapitre intégrée au canvas apparaît au lancement avec codename, lieu et contexte, sans mettre le jeu dans une cinématique bloquante. Chaque changement de set-piece affiche ensuite une carte courte de phase.

`reducedMotion` conserve l’information sans animation de fondu dépendante du mouvement.

## Sauvegarde / reprise
La v94 persiste :
- l’index du set-piece courant ;
- les set-pieces déjà visités ;
- les statistiques d’encounter ;
- le point d’entrée de la phase.

Une vague liée à un set-piece déjà visité n’est jamais relancée à la reprise d’une sauvegarde.

## Ce qui reste inchangé
- 16 chapitres ;
- 66 objectifs principaux ;
- 32 objectifs secondaires v90 ;
- 32 défis v91 ;
- 32 maîtrises v92 ;
- 162 objectifs/conditions de gameplay ;
- 48 archives ;
- 112 props ;
- 23 dangers ;
- continuité et run Acheron v93 ;
- isolation stratégique MIRE v93 ;
- Reine, P-5000 et sas final v90/v91/v92.

## Installation
L’installateur cumulatif accepte 86.0.0, 88.0.0, 89.0.0, 90.0.0, 91.0.0, 92.0.0, 93.0.0 et 94.0.0.
