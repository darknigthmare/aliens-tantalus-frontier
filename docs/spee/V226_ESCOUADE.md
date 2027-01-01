# V226 · Escouade en incursion 3D

Cette intégration relie les ordres et les réactions de la [Bible V176](SPEE_USCM_V176_COOPERATION_ESCOUADE_ORDRES_TACTIQUES.md) aux Marines déjà présents sur le terrain. La composition maximale reste un joueur et trois équipiers. Les sorties en solitaire gardent leur règle.

## Donner un ordre

Ouvrir **Ordre à l’escouade** avec **X**, la **croix directionnelle haut** ou **Ordre** sur écran tactile. La simulation s’arrête pendant le choix. L’affectation automatique privilégie un équipier disponible et joignable, sa distance et ses compétences. On peut sélectionner sa fiche, une porte, un civil ou une distance de pose avant de confirmer. Le clavier, la souris, la manette et le tactile utilisent les mêmes boutons.

| Touche après X | Action | Ce qui se passe sur le terrain |
| --- | --- | --- |
| 1 à 6 | Avec moi, tenez, avancez, regroupement, faites-le, repliez-vous | Conserve les six ordres usuels. Un nouvel ordre de groupe rappelle l’équipier en mission tactique. |
| 7 | Couvrir l’arrière | Le Marine suit à distance, éclaire le secteur arrière et surveille 180° au M314. Le détecteur rapporte des mouvements anonymes. Le tireur engage uniquement un hostile dans son secteur avec une ligne de tir libre. |
| 8 | Souder le sas | Il faut voir la porte à moins de 18 m. L’opérateur rejoint le côté accessible et attend la fermeture. Le reste de l’équipe le couvre. Une blessure interrompt le travail. La porte soudée ferme le passage dans la navigation. |
| 9 | Poser la UA 571-C | La tourelle garde l’orientation du joueur au moment de l’ordre. Le Marine monte le trépied puis vérifie la portée, le sol et le dégagement. La pose réussie retire une seule caisse et sa bande réelle du stock commun. |
| 0 | Escorter un civil | Le garde rejoint la personne et rassemble le groupe par contact. Il règle sa marche sur l’escorte jusqu’à la sortie. À moins de 2,35 m sans obstacle, il encaisse jusqu’à 65 % du coup destiné à un civil protégé. |
| L | Tenir la zone d’extraction | Disponible pendant la phase d’extraction sous pression d’un appel de détresse. Toute l’équipe rejoint le périmètre et se partage les secteurs de tir. Le compte à rebours commence à l’arrivée sur place. |

**Rappeler** libère une équipe engagée, sans récupérer du carburant déjà utilisé. Un second **X** sélectionne l’ordre de groupe suivant. **Échap** ou **B** ferme le panneau. Le réglage des commandes peut modifier la touche d’ouverture.

L’extraction défendue est facultative. Une fois l’ordre donné, l’équipe tient la zone pendant 16 secondes, tire par courtes rafales, ramène les blessés et attend l’ouverture de la rampe. Les Marines gagnent ensuite la sortie un par un, à au moins 1,35 s d’intervalle. Le pilote conserve le modèle et la livrée du Petrel-1 déjà présent sur l’aire. Le chef peut rappeler le groupe et utiliser la sortie ordinaire. Le seuil praticable du niveau sert de point d’embarquement.

## Effectifs, sécurité et ressources

- Les fiches indiquent santé, stress, état de liaison, munitions et ressources du kit. Le HUD rappelle le travail en cours, les détections arrière, le temps de défense et les embarquements.
- Un Marine reçoit son M41A avec un chargeur et deux réserves. Les coups réels débitent le chargeur. Le rechargement prend du temps et prélève la réserve. Le tireur retient son feu si le joueur, un autre Marine ou un civil est dans l’axe.
- Sélectionner une fiche à moins de 2,8 m pour donner au Marine au plus un chargeur depuis la réserve M41A du joueur. Les deux soldes changent ensemble. Le ravitaillement unique de la sortie recharge les équipiers proches du point de départ.
- Chaque lampe, M314 et chalumeau consomme le kit de son utilisateur. Le soudeur de l’objectif de Hadley garde donc sa propre réserve. Les portes réservées à une étape à venir et les accès sous pression restent protégés.
- Les soins automatiques du médecin consomment un pansement. Le joueur conserve ses gestes de secours et de traction. Une blessure à zéro point de vie reste une blessure au chargement.
- Après plusieurs observations d’une sentinelle en état, le Traqueur adaptatif peut chercher un conduit physique ou un flanc. Il doit rejoindre la grille avant de disparaître. Il privilégie une sortie hors du secteur battu.

## Stress et transmissions

Le noyau V176 suit chaque équipier de 0 à 100. Sous 40 le Marine est calme. À partir de 40, sa visée, son rechargement et son travail ralentissent. À partir de 75, il peut refuser un ordre isolé et tirer des rafales plus longues. La sécurité de tir reste active.

Le gain tient compte du danger proche, d’un secteur sombre sans lumière, du brouillage, des blessures de l’équipe et de la pression d’extraction. Lindholm calme, présent et joignable réduit le gain à 65 %. Marceau accélère la récupération à proximité. L’ordre de regroupement apaise les équipiers proches avec un délai de récupération. ALDEN-3 reste à zéro, même après une perte ou une reprise, et peut être blessé.

Les transmissions sont sous-titrées en français et en anglais. Le brouillage du M314, l’entrée dans une gaine, un sas scellé, le contournement de tourelle et une fenêtre d’extraction alimentent une courte file temporisée. L’émetteur doit être présent. Une liaison coupée impose de rapprocher le groupe à portée de voix avec vue directe.

## Reprise et relais

Le point de reprise mémorise l’ordre, sa cible et son avancement, les positions de l’équipe, le stress, les blessures, les soins, les chargeurs et les outils. Les civils d’objectif reprennent leur trajet. Les hôtes libérés, les portes et les tourelles conservent leurs registres existants. Une opération avec un ordre tactique actif mémorise aussi la position du chef à pied. Le bilan applique le stress et l’expérience aux participants réels, y compris les équipiers imposés par une mission. Les archives et exercices gardent leur isolement.

Le contrat local `op.fireteam.take(id, place)`, `drive(place, entrée)`, `release(place)` permet de céder un équipier à une autorité de contrôle, aux places 2 à 4. Le même acteur garde ses munitions, ses blessures et sa mission. Les commandes expirent si elles cessent d’arriver. Les places de contrôle sont rendues à l’IA lors du chargement. Ce contrat sert aux intégrations locales. Le transport réseau et la synchronisation entre machines restent hors du périmètre V176.

Les distances, les durées, la quantité de pansements et les pourcentages de protection sont des réglages de jouabilité. Les cinq ordres, les seuils de stress et le coefficient du chef reprennent le noyau du projet.

## Vérification

```sh
node --test scripts/verify-spee-fireteam-v226.mjs scripts/verify-spee-squad-v37.mjs scripts/verify-spee-squad-tactics-v176.mjs
```

Le test parcourt les escortes du catalogue, le plan de collision S1 à S6 avec Traqueur, les relèves, les blessures, la remise des munitions, la défense du pad et les reprises pendant les opérations. Les essais de trajet retirent les ennemis pour isoler la navigation. Un essai distinct mesure la protection pendant une attaque réelle.

`tools/spee-preview/verify-fireteam-browser.mjs` utilise Playwright sur la page du jeu avec le paramètre QA. Les variables `BASE_URL`, `CHROMIUM` et `PLAYWRIGHT_MODULE` permettent de sélectionner le build et le navigateur de contrôle. Le premier argument choisit le dossier des captures. Les essais utilisent une carrière de test sans emplacement de sauvegarde.
