# Xeno Trials V255 — Résonance

Depuis [le quart de nuit d’Orsay](V254-GAMEPLAY.md), huit dossiers ont rejoint les parcours individuels. La station d’écoute Résonance, son personnel et les manipulations des registres sont une histoire originale du projet.

## Découvrir le dossier

Dans **Parcours individuels**, choisir **Chameleon · L’autre côté de la vitre** puis **Le battant**. Au niveau −36, la voix d’une opératrice provient à la fois de sa cabine et du couloir des visiteurs. Les deux voix sont-elles vraiment les siennes ? Chaque dossier apporte une pièce différente. Tous les indices nécessaires sont écrits dans le journal, en français ou en anglais.

Le lot couvre Chameleon, Carrier, Joe Hazmat, Engineer Woman, Good Boy, Peacekeeper, Pathogen Stalker et le cultiste de Darwin. Les 32 chapitres proposent 32 adversaires sur 32 arènes existantes. Les contraintes et le critère de victoire de chaque manche figurent dans son briefing. Une habilitation provisoire permet d’essayer un modèle dans son dossier avant la victoire finale. Les chapitres validés sont conservés dans `modesV119.characterRoutesClearedV255`. Le dossier d’Orsay garde ses quatre restitutions.

## Combat

| Situation | Lecture | Réponse possible |
| --- | --- | --- |
| Duel libre Standard et Avancé | Certains adversaires se couvrent après avoir observé deux fois l’approche en saut. Ils engagent alors une interception si la trajectoire les met à portée. | Relâcher la direction pendant le saut pour raccourcir l’approche. Si le contre manque, frapper pendant la récupération. |
| Horde, après le dernier renfort | Le sas annonce le flanc le plus puissant une seconde avant le souffle. | Pendant 1,2 seconde, maintenir une garde haute pour écarter les troupes ou une garde basse pour les regrouper. Le changement de garde reste possible pendant le flux. |
| **Ateliers avancés → Lire la sortie** | Le miroir tente de tenir debout ou de franchir la distance en saut. Un partenaire local peut aussi choisir l’ordre. | Passer sous la garde avec une légère accroupie, intercepter le saut, se replacer entre les échanges, bloquer la réplique basse, puis se relever. |

Les cinq profils tactiques de l’interception sont déclinés sur 43 modèles admissibles en Standard et 42 en Avancé. Les réactions dépendent de la situation, du délai d’observation et de l’endurance. L’IA ne relit pas les futurs boutons du joueur. La difficulté Initiation conserve ses réponses antérieures.

Le souffle est prévu sur les 35 vagues des 11 mini-jeux. Une vague déjà nettoyée peut se terminer avant son déclenchement. Il épargne les boss, les ennemis déjà en attaque ou étourdis, les combattants en l’air et les projectiles. La pression modifie les positions, sans toucher aux PV. La prise de contrôle repose sur la garde maintenue après les protections de reprise. Un coup reçu peut l’interrompre.

Le nouvel atelier admet 198 modèles capables de sauter, soit 199 choix avec la couleur supplémentaire. Le HUD des ateliers affiche les objectifs réussis. Une réussite enregistre la certification seule, sans crédits ni XP.

## Son et image

- **Échap → Écoute** alterne entre le mixage complet et la priorité aux alertes. Ce choix dure le temps de la session. La priorité coupe les ambiances et les pas, et ramène les sons ordinaires à 42 % de leur amplitude. Les alertes et les parades gardent leur niveau. Le volume des effets, la coupure locale et la musique restent indépendants.
- Le moteur Web Audio synthétise les sons sans échantillon externe. Le contact utilise la famille du défenseur, la force du coup et la position avant recul. Le bruit d’approche, le blocage, la parade, la rupture et la sortie de prise ont des enveloppes différentes. L’observation des appuis tient compte du déplacement réel. Les sons de horde indiquent notamment le côté du sas, le mode à l’ouverture et la rupture de formation.
- Les 132 arènes se partagent sept ambiances. Sur le quai d’Orsay, les deux signaux, les dix paires de roues et la détente de vapeur suivent le cycle de 18 secondes. Le panoramique s’inverse au passage suivant. La réduction des mouvements coupe ces ponctuations lorsque la rame est immobile.
- Le contrôleur conserve les plafonds de huit voix, trois signaux par observation et dix signaux par fenêtre de 120 ticks. Le cache d’ondes est limité à 48 entrées par contexte. Le repli par oscillateurs reste disponible. Une coupure, une perte de focus et une pause libèrent les voix du combat. Les événements passés ne se rejouent pas au retour.
- Les effets Canvas partagent le contact du moteur avec le son. Les facettes bleues distinguent un blocage, les arcs turquoise une parade. La rupture disperse des éclats. Une frappe basse et une interception partent de hauteurs différentes. Le plafond est de trois contacts visibles en duel et un en horde. La réduction des mouvements retire étincelles et halo et atténue la forme centrale. Les effets se figent en pause et sont retirés à la fin du combat.

## Vérifications et limites

Le format de sauvegarde reste inchangé. Les coordonnées d’impact transitoires sont associées en mémoire aux événements. Elles sont recalculées en relecture et ne restaurent pas d’anciens éclats lors d’une reprise JSON. L’évolution du moteur change l’empreinte des 154 modules de simulation. Les relectures V254 restent conservées sous leur ancienne empreinte et nécessitent la V254 pour être lues.

- Les six suites de `npm run test:trials:v255` couvrent l’IA, les parcours, l’atelier, le souffle, les effets et la synthèse. Les tests du son substituent la sortie et l’horloge, génèrent les échantillons réels et contrôlent les contacts avec le moteur. Les tests d’admissibilité de l’atelier ouvrent le registre dans une fixture. Les droits des parcours sont obtenus séparément contre le CPU.
- Les essais Chromium emploient des entrées clavier pilotées. Les essais d’effets isolent les situations de combat, dont une horde et des contacts simultanés. Le parcours autonome de Résonance utilise Web Audio. Les contrôles de l’atelier partent d’un nouveau profil en français et en anglais. Ils ne mesurent pas la latence d’une manette ou d’un casque physique.
- Les deux éditions utilisent les mêmes modules. Vérifier depuis une copie complète avec `npm run check`, `npm run build:trials`, `npm run check:built` et `npm run check:trials:built`. Servir la racine de la version autonome en HTTP local ou HTTPS. L’installation initiale prépare les programmes hors ligne. Les médias propres à un affrontement peuvent encore demander une première connexion.

Le suivi des sections G18 et G21 de la Bible reste ouvert. Les timbres sont partagés par famille. Les voix individuelles, la musique propre à chaque scène, les autres réponses de l’IA et les phases dessinées restent à approfondir. Le registre compte 202 modèles, 74 parcours, 296 chapitres et 128 modèles sans dossier individuel. La V255 ne modifie pas les 652 dessins et 164 planches de la V254.
