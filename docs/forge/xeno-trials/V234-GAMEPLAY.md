# Xeno Trials V234 · Parcours, coopération et ateliers

Base : `cb2bbc7f8c5bb4cf5a55d580d4c6e2afe4d7b196` (V233). Ce document décrit le périmètre V234 intégré aux sources et les preuves ciblées connues avant le gel final. Il complète le [backlog exhaustif](backlog-v234.json), le [rapport de priorités](V234-PRIORITIES.md) et la [couverture des guides](combat-guide-coverage-v234.json). Les trois empreintes des textes de la Bible restent exactement celles de la [couverture V233](combat-guide-coverage-v233.json) ; leurs textes ne sont pas redistribués.

Le roster conserve ses **202 identifiants sélectionnables et 131 arènes**. Aucun personnage, PNG, phase peinte, voix ou certificat de fidélité 1:1 n’est ajouté par V234. Les 204 identités et 205 apparences du comptage V233 incluent le corpus de recherche et son chevauchement ; ce sont des unités différentes des 202 modèles sélectionnables. Les images et refus de génération historiques restent documentés dans [combat-art-v233.json](combat-art-v233.json).

| Ajout V234 | Périmètre concret | Limite conservée |
| --- | --- | --- |
| Parcours individuels | 3 parcours supplémentaires, 12 chapitres FR/EN ; total 10 parcours et 40 chapitres | 192 modèles restent sans parcours dédié ; illustrations et scènes narratives complètes restent ouvertes |
| Coopération locale | 2 joueurs alliés simultanés dans les 40 protocoles existants de horde à contacts faibles | Partie libre ; campagne, boss, mini-jeux, tag/soutien/Clash coopératifs et checkpoint persistant exclus |
| Ateliers avancés | Relais/retour, soutien lourd, impulsion de Clash et soutien projectile | Spécimens possédés et capacités natives uniquement ; aucun gain économique |
| Commandes clavier | 17 actions pour chacun des 2 joueurs, capture, validation et préférence séparée | Aucun remappage manette ni certification complète des périphériques et de l’accessibilité |
| Carte des archives | 12 nœuds, 4 secteurs, 14 liaisons, 12 fragments de notes MIRE | Terminal navigable ; aucun avatar, déplacement dans un Krypt ou nouvelle arène physique |

Les trois nouveaux dossiers emploient exclusivement des modèles déjà présents. Le Warrior de 1986 travaille la pression territoriale sur les plateaux de Hadley’s Hope et du processeur ; son rival comparatif est Grid. Le Runner d’Alien³ confronte sa mobilité au Panther et à un obstacle Defender sur les plateaux de Fiorina 161. Le Working Joe compare son approche lente et non armée aux éditions Classic et protection dans les reconstructions de Sevastopol. Les étrangers à l’œuvre d’un lieu sont annoncés comme modèles comparatifs MIRE. Aucun dialogue d’alien, dressage ou nouvel épisode canonique n’en découle.

| Parcours | Identité existante imposée | Autorisation |
| --- | --- | --- |
| `warrior-aliens` | `warrior` / `castes-film_warrior_aliens_1986` | Accès initial conservé ; aucun second grant ni nouvel exemplaire |
| `runner-alien3` | `runner` / `castes-film_runner_alien3_1992` | Accès initial conservé ; aucun second grant ni nouvel exemplaire |
| `working-joe-isolation` | `drive-v123-game-working-joe-standard` / `pose-v123-drive-game-working-joe-standard` | Prêt limité au chapitre et à son ticket ; finale permanente idempotente |

Le Joe est précisément l’édition **« unité standard — Altered » d’Alien: Isolation (2014)**. Il ne remplace pas `import-joe-classic`, qui reste une autre identité du registre. Les quatre chapitres de chaque parcours suivent amorçage, rivalité, revers et finale, avec prologue et épilogue bilingues. Les relevés futurs sont masqués jusqu’à leur ouverture. Les primes de chapitre ne sont versées qu’une fois ; l’achat préalable du Joe reste valable et sa finale ne le facture ni ne le débloque une seconde fois.

Le catalogue [V234](../../../src/xeno-trials-character-routes-v234.js) réutilise les sept objets des catalogues V231–V233 par référence, sans réécrire leurs modules. `getXenoTrialsCharacterRouteViewV234(id, modes)` construit la vue et `resolveXenoTrialsCharacterRouteChapterV234(id, modes)` n’admet que les chapitres ouverts. Le résolveur des modes et le helper d’interface utilisent ce catalogue commun. Les nouveaux IDs sont `xt234-{routeId}-1` à `xt234-{routeId}-4`. Le progrès est un préfixe contigu propre à chaque parcours, dans `modesV119.characterRoutesClearedV234` ; les champs V231, V232 et V233 restent distincts.

La coopération utilise les mouvements, fenêtres d’attaque, collisions, projectiles, ressources et cerveaux CPU du moteur à pas fixe de 120 Hz. Les deux acteurs alliés ont le côté de combat `player`, mais des propriétaires de commande séparés et les instances `player` et `coop-p2`. Le nom historique `opponent` du deuxième flux désigne ici J2, tandis que les ennemis restent pilotés par leurs CPU et visent le joueur vivant le plus proche. Les modèles choisis dans l’interface doivent être possédés ; aucun prêt de parcours n’est transféré vers ce mode.

Les tirs traversent un allié sans le toucher ni être consommés par son corps. L’émetteur réel conserve les dégâts et statistiques de ses projectiles et résidus. Les détonations et explosions de Burster n’infligent pas de dégâts alliés ; une action auto-consommatrice peut éliminer son propre auteur. Un KO individuel laisse le partenaire poursuivre, avec ses PV restants. Les deux KO ou le délai épuisé donnent une défaite d’équipe ; la neutralisation des vagues donne un seul résultat partagé. Aucune guérison n’est ajoutée entre les vagues.

`normalizeXenoTrialsCoopV234`, `getXenoTrialsCoopActorsV234` et `getXenoTrialsCoopViewV234` définissent cette frontière dans [le module coopératif](../../../src/xeno-trials-coop-v234.js). Les prises au sol et captures adressées par côté restent refusées par les gardes de horde ; le mode ne reçoit ni tag, soutien ni Clash. La coopération n’ouvre et ne règle aucun ticket de progression. Quitter recommence le protocole ; la restauration d’un checkpoint coopératif persistant est explicitement refusée. L’enregistrement et la relecture bornés des deux flux passent par le système existant de replay et ses vérifications d’identité de sources ; une archive ne donne aucun gain ni droit de reprise de campagne.

Les [quatre ateliers avancés](../../../src/xeno-trials-advanced-training-v234.js) observent des exhibitions ordinaires. Leur observateur ne modifie ni PV, ni jauge, ni statistique, ni objectif dans le combat. Le partenaire pédagogique du Clash émet seulement des commandes de combat ordinaires. Les objectifs utilisent les événements natifs récents, leur instance et leur ordre ; une ancienne réception ou un appel sans pas de simulation ne suffit pas. Pause, échec, délai et relâchement des commandes disposent de leurs chemins de reprise.

| Atelier | Objectif effectivement observé |
| --- | --- |
| `tag-return` | Relais manuel, relâchement, récupération, puis retour au premier membre |
| `heavy-assist` | Gagner 35 unités par des touches réelles, payer le soutien lourd, puis toucher avec ce déploiement |
| `clash-timing` | Produire deux contacts lourds natifs et une impulsion acceptée au repère ; séparation automatique disponible |
| `projectile-assist` | Gagner 45 unités, déployer le projectile propre de la réserve et constater son impact |

Le soutien projectile exige un partenaire possédé parmi les **32 kits réellement admissibles**. Aucune arme, jauge ou identité n’est prêtée pour contourner cette condition. La sélection et le lancement passent par `getXenoTrialsAdvancedTrainingSelectionV234` et `getXenoTrialsAdvancedTrainingConfigV234` ; `createXenoTrialsAdvancedTrainingObserverV234` produit une validation locale. Le profil conserve uniquement les IDs terminés dans `advancedTrainingClearedV234`, sans CR, XP ni autorisation de combattant. Les nouvelles leçons ne constituent pas un curriculum complet pour chaque modèle.

Le [profil clavier](../../../src/xeno-trials-bindings-v234.js) couvre gauche, droite, saut, garde, légère, lourde, spécial, super, posture basse, esquive, anti-air, parade, signatures 2/3, interaction, relais et soutien. `validateXenoTrialsBindingsV234` refuse les codes inconnus, doublons et raccourcis réservés ; l’écriture valide aussi l’absence de touche partagée entre J1 et J2. Échap, P, F, T, Tab et Entrée restent réservés. Sans préférence, les alias historiques restent disponibles en solo et les flèches appartiennent à J2 en local.

La capture et le changement du profil relâchent et réarment les commandes selon leur propriétaire. Un refus du stockage ne devient pas une réussite affichée. `loadXenoTrialsBindingsV234`, `saveXenoTrialsBindingsV234` et `resetXenoTrialsBindingsV234` utilisent `atf-xeno-trials-bindings-v234`, limité à 4 096 caractères. Ce stockage ne contient ni profil de campagne, ni propriétaire de replay, ni affectation de manette. Les contrôles Node emploient des périphériques standard simulés ; ils ne certifient pas une manette physique.

La [carte des archives](../../../src/xeno-trials-archive-map-v234.js) est un écran de terminal : sélection d’un nœud adjacent, indice accessible, vérification de la preuve puis collecte d’un fragment. Ses quatre secteurs sont Accréditation, Confinement, Xénobiologie et Archives isolées. Les conditions croisent les exercices natifs, des préfixes de campagne, les parcours Predalien/Reine/David V233, des hordes et des opérations déjà présents. La carte ne lance pas à leur place un contenu scellé et ne crée aucun droit sur les archives ARBITER.

Les fragments sont des notes MIRE originales, sans CR, XP, costume, combattant, arène ou droit d’abonnement. Les textes non collectés restent absents du lecteur. Une collecte exige le nœud sélectionné, ses parents, la preuve actuelle et l’absence de ticket en cours. `selectXenoTrialsArchiveNodeV234` et `claimXenoTrialsArchiveFragmentV234` travaillent sur un état reconstruit ; `loadXenoTrialsArchiveMapV234` et `saveXenoTrialsArchiveMapV234` vérifient son propriétaire courant. Le stockage `atf:xeno-trials:archive-map:v234` est borné à huit propriétaires, 65 536 octets au total et 4 096 par état. Une écriture échouée ou périmée est refusée. Ces contrôles locaux ne sont pas un service d’authentification contre un client qui contrôle son propre stockage.

Les frontières de persistance sont donc explicites : progression et anciens checkpoints restent au profil natif ; les parcours V234 ont leur propre mapping ; les ateliers n’ajoutent que leurs marqueurs de complétion ; la carte a son stockage de collection par propriétaire ; les raccourcis ont une préférence indépendante ; coopération et replays restent libres et sans récompense. Aucun backend réseau, rollback, abonnement ou service de droits n’est ajouté.

Les résultats ciblés suivants sont ceux rapportés avant la recette finale. Les suites se recouvrent : leurs comptes ne doivent pas être additionnés pour annoncer une passe globale.

| Portée Node | Résultat ciblé connu | Conditions et limite |
| --- | --- | --- |
| Parcours V231–V234, helper et anciennes recrues | 49/49 | 12 victoires CPU natives et 12 reprises de checkpoints V234 ; quatre sauvegardes V231 et leurs 90 pas natifs restent identiques |
| Bindings et contrôleur local | 26/26 | Remappage des 17 actions J2, commandes natives, réarmement, focus, reconnect et refus de stockage |
| Coopération et revue indépendante | 18/18 | Contacts natifs, propriété P1/P2, tirs traversant un allié, acide, détonation, Burster, KO partagé et relâchement ; fixtures déclarées |
| Ateliers de module et interface pure | 12/12 | Dix cas natifs sans injection PV/jauge/statistique ; deux cas de sélection/interface pure |
| Runtime V234 | 10/10 | Quatre ateliers terminés par commandes et contacts, remappage des deux joueurs, déconnexion J2, coop et archive de replay ; hôtes doublés |
| Carte des archives | 13/13 | Deux fragments obtenus par exercices natifs ; autres gates avec sauvegardes historiques déclarées ; refus owner/tamper/doublon/écriture |
| Interface V234 | 12/12 | Capture des touches, reprise d’écriture des archives, propriétaire courant et marqueurs d’ateliers idempotents ; hôtes Node |
| Replay V232 et coop V234 | 13/13 | 10 cas de replay V232 et 3 cas coopératifs : identité des sources, deux flux, pause/releases et refus de progression |

Les commandes reproductibles sont exécutées depuis la racine du dépôt sous Node 22 ou supérieur :

```sh
node --test --test-isolation=none --test-reporter=spec scripts/verify-xeno-trials-character-routes-v231.mjs scripts/verify-xeno-trials-character-routes-v232.mjs scripts/verify-xeno-trials-character-routes-v233.mjs scripts/verify-xeno-trials-character-routes-v234.mjs scripts/verify-xeno-trials-character-route-ui-v231.mjs scripts/verify-xeno-trials-recruit-compatibility-v231.mjs
node --test --test-isolation=none --test-reporter=spec scripts/verify-xeno-trials-bindings-v234.mjs scripts/verify-xeno-trials-local-input-v232.mjs
node --test --test-isolation=none --test-reporter=spec scripts/verify-xeno-trials-coop-v234.mjs scripts/verify-xeno-trials-coop-integration-v234.mjs
node --test --test-isolation=none --test-reporter=spec scripts/verify-xeno-trials-advanced-training-v234.mjs
node --test --test-isolation=none --test-reporter=spec scripts/verify-xeno-trials-runtime-v234.mjs
node --test --test-isolation=none --test-reporter=spec scripts/verify-xeno-trials-archive-map-v234.mjs
node --test --test-isolation=none --test-reporter=spec scripts/verify-xeno-trials-ui-v234.mjs
node --test --test-isolation=none --test-reporter=spec scripts/verify-xeno-trials-replay-v232.mjs scripts/verify-xeno-trials-replay-coop-v234.mjs
```

Les fixtures spatiales, délais d’apparition et préconditions de faible PV/endurance sont indiqués dans les tests coopératifs. Les cas de carte qui utilisent un historique préparé le déclarent. Les tests du runtime doublent DOM, RAF, Canvas, décodage d’images et manettes ; les attaques, jauges, objectifs et résultats de leurs parcours ne sont pas injectés. Une capture ou une doublure de périphérique ne remplace pas un parcours final dans le navigateur.

Le gel définitif des empreintes de sources et du replay, la suite Node complète, les contrôles source/build et des distributions construites, puis les preuves des parcours navigateur sur les octets finalement construits des deux éditions restent à attacher à la livraison finale. Ce document ne revendique leur réussite ni une certification globale des périphériques, des images ou de l’accessibilité. La Bible reste ouverte : les 192 autres parcours, les nombreuses prescriptions artistiques et de combat, les groupes supplémentaires de Clash, les transitions physiques entre arènes, un espace d’exploration marchable, le réseau et les services de droits gardent leurs limites dans le backlog. Ces documents demeurent réservés aux sources.
