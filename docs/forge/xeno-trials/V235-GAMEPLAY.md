# Xeno Trials V235 · Défense, manettes, finales et enquêtes

Base examinée : `efac6ded7bbf50a5dac2ea4be8eb9de9e0402d82`, tête publique V234. Ce document décrit les raccordements V235 et les preuves ciblées rapportées avant le gel final. Il complète le [suivi des priorités](V235-PRIORITIES.md), le [catalogue des manquants](backlog-v235.json) et la [couverture des trois guides](combat-guide-coverage-v235.json). Les trois empreintes de la Bible restent celles de la [couverture V234](combat-guide-coverage-v234.json). Les textes externes ne sont pas redistribués.

Le registre conserve **202 modèles sélectionnables, 131 arènes, 204 identités et 205 apparences** selon la convention de chevauchement du corpus de recherche V233. Ces unités ne se confondent pas. V235 n’ajoute aucun personnage, PNG, dessin de combat, planche de présentation ni approbation de fidélité canonique 1:1. Les refus historiques de génération ne sont pas retentés ou comptés comme dessins livrés. Les récits restent des comparaisons MIRE originales.

| Priorité | Ajout concret V235 | Frontière conservée |
| --- | --- | --- |
| P0 · Commandes | Manettes reconfigurables : 17 actions pour chacun des deux joueurs, ports et zone neutre | Préférence locale distincte du profil ; Start garde la pause ; certification des appareils physiques ouverte |
| P0 · Apprentissage | Trois leçons de défense, soit sept ateliers avancés au total | Modèles possédés et capacités natives ; aucune jauge, statistique ou récompense injectée |
| P1 · Parcours | Quatre routes, seize chapitres FR/EN ; total 14 routes/56 chapitres | 188 modèles sans route dédiée ; images et scènes narratives complètes toujours ouvertes |
| P2 · Coopération | 40 finales V186 rejoignent les 40 hordes de base, soit 80 protocoles | Deux humains locaux ; boss à 140–310 PV et troupes à 15–35 PV ; partie libre sans prime de campagne |
| P3 · Découverte | Quatre enquêtes, huit indices et quatre acquisitions alternatives de modèles existants | Conditions ET/OU issues de preuves natives ; pas de nouveau personnage, de secret global du roster ou de service d’abonnement |

P0, P1 et P2 sont les priorités du guide général. **P3 désigne ici l’ordonnancement local demandé pour la découverte et les accès** ; ce niveau n’est pas attribué à la Bible. La livraison d’un sous-lot technique ne ferme pas les 66 chantiers ni les 8 616 prescriptions historiques indexées.

Le [profil de manettes](../../../src/xeno-trials-pad-bindings-v235.js) complète le clavier V234. Il stocke une commande principale par action, deux ports distincts de 0 à 3 et une zone neutre entre 0,15 et 0,60. Les boutons 0 à 16 sont disponibles, sauf le bouton 9 réservé à la pause ; les quatre axes sont disponibles dans les deux sens. Les conflits sont refusés. Interaction et Relais peuvent partager une commande parce que leurs contextes s’excluent ; un contexte contradictoire neutralise ces deux actions.

`getXenoTrialsDefaultPadBindingsV235`, `validateXenoTrialsPadBindingsV235`, `sampleXenoTrialsPadBindingsV235` et les fonctions de chargement, écriture et réinitialisation définissent cette préférence. Sa clé est `atf-xeno-trials-pad-bindings-v235`, limitée à 8 192 caractères. Aucun nom de périphérique, propriétaire de sauvegarde, combattant ou résultat n’y est conservé. Sans préférence, les alias historiques des adaptateurs restent disponibles. Un port choisi explicitement n’est pas remplacé silencieusement par un autre.

L’éditeur se trouve dans **Échap → Commandes**. Ses 34 sélecteurs d’action, deux ports, zone neutre, Appliquer et Réinitialiser utilisent les transactions du [helper d’interface](../../../src/xeno-trials-pad-bindings-ui-v235.js). Une préférence validée n’est appliquée au runtime qu’après une écriture réussie. Le changement, la pause, la perte de focus et la reconnexion relâchent les anciennes commandes et exigent un échantillon physique neutre avant réarmement. Les adaptateurs solo et local conservent leur propriétaire ; deux joueurs ne partagent pas un même port. Les manettes standard simulées des tests ne constituent pas une certification de matériel réel.

Le [catalogue d’apprentissage V235](../../../src/xeno-trials-advanced-training-v235.js) conserve les quatre objets V234 — relais/retour, soutien lourd, Clash et soutien projectile — et leur ajoute trois leçons. Le [tableau des ateliers](../../../src/xeno-trials-advanced-training-ui-v235.js) expose les conditions de capacité avant le lancement.

| Nouvelle leçon | Événements réellement attendus |
| --- | --- |
| `parry-punish` | Parer une lourde native, relâcher la commande, puis toucher par une légère dans l’ouverture de parade de 42 ticks |
| `anti-air-intercept` | Deux sauts réels distincts du miroir, chacun intercepté au sol par un contact anti-air, avec relâchement entre les deux |
| `grab-escape` | Une prise au sol native, le maintien de Garde jusqu’au dégagement, puis le relâchement et le retour au neutre après récupération |

Le miroir est possédé et conserve la même édition et variante que le modèle engagé. Le constructeur refuse une paire dépourvue de prise réelle ou un modèle à marche spécialisée qui ne possède pas le saut demandé. Les leçons utilisent des exhibitions ordinaires : pas de prêt de campagne, de tag ou Clash ajouté aux leçons de défense, de PV abaissés ou de jauge préchargée. Le partenaire pédagogique émet des commandes ordinaires ; l’observateur ne modifie pas le combat pour valider un objectif. Les essais, relâchements, événements récents, pauses et reprises sont distingués.

La progression conserve les sept certifications dans le champ historique `advancedTrainingClearedV234`. Les anciens IDs et marqueurs ne sont pas réécrits ; les trois nouveaux marqueurs portent V235. `completeXenoTrialsAdvancedTrainingV234` garde son nom d’API et accepte le catalogue étendu. L’interface exige un témoin de complétion du runtime, le même propriétaire actif et l’autorité d’écriture. Une réussite n’accorde ni CR, ni XP, ni identité ; une écriture refusée reste récupérable. Le soutien projectile exige toujours un partenaire possédé parmi les 32 kits natifs admissibles.

Les [quatre routes V235](../../../src/xeno-trials-character-routes-v235.js) relient amorçage, rivalité, revers et finale. Chaque chapitre possède un titre, un objectif et un relevé FR/EN, un adversaire et un plateau existants, une règle native et une prime unique. Les lieux sont les plateaux déjà admis de l’œuvre indiquée ; les croisements d’adversaires sont annoncés comme comparaisons MIRE.

| Route | Identité exacte existante | Lieux et autorisation |
| --- | --- | --- |
| `arachnoid-capcom` | `arachnoid`, profil Capcom 1994 | Laboratoire Capcom ; accès initial Grey/Purple conservé, sans second exemplaire |
| `synth-trooper-afe` | `synth-trooper`, profil Fireteam Elite | Raffinerie de Katanga ; prêt au ticket, finale permanente propre |
| `combat-synthetic-avp2` | `drive-v123-game-combat-synthetic-avp2` | Complexe avancé et ruines de LV-1201 ; édition « unité désarmée — Altered », sans arme ajoutée |
| `engineer-prometheus-biosuit` | `drive-v123-creature-prometheus-engineer-biosuit` | Salle de navigation, chambre des urnes et module médical de LV-223 ; « combinaison biologique — Altered » distincte du modèle au respirateur |

Le récit Arachnoid distingue la palette d’une seconde identité. Le Trooper confronte une consigne sans spécial, un verrou réel de vingt secondes, une interruption de proximité et sa ligne de tir. Le Combat Synthetic reste désarmé lorsqu’il est comparé au modèle blindé. L’Engineer est observé sans traduction de langue ni intention inventée. Ces incidents appartiennent à Tantalus et ne deviennent pas des épisodes canoniques des œuvres.

`XENO_TRIALS_CHARACTER_ROUTES_V235` reprend les dix anciens objets par référence. Les chapitres ajoutés sont `xt235-{routeId}-1` à `xt235-{routeId}-4`. `normalizeXenoTrialsCharacterRouteClearsV235` garde seulement le préfixe contigu de chaque nouvelle route, dans `modesV119.characterRoutesClearedV235`. Les quatre espaces de progression V231–V234 restent séparés. `getXenoTrialsCharacterRouteViewV235` et `resolveXenoTrialsCharacterRouteChapterV235` délèguent les anciennes routes à leurs modules, puis résolvent les nouveaux chapitres ouverts. Le résolveur de modes et le helper d’interface utilisent ce catalogue.

Le prêt exige l’ID du chapitre ouvert et l’identité imposée de l’acteur ; une étiquette ou un champ arbitraire ne suffit pas. Les finales nonstarter autorisent le modèle une seule fois. Un achat préalable, une autre autorisation ou la répétition du chapitre n’entraîne pas un second déblocage ni une seconde prime de route. Le starter Arachnoid conserve ses variantes Grey et Purple et n’est jamais accordé une seconde fois.

La [coopération V235](../../../src/xeno-trials-coop-v235.js) reprend les quarante protocoles V180 et leurs quarante finales V186, sans copier ou retuner leurs vagues. La [préparation coopérative](../../../src/xeno-trials-coop-ui-v235.js) n’offre que des modèles possédés et distingue les deux catégories. Les 80 configurations conservent leur durée native ; certaines finales vont jusqu’à 600 secondes.

Les escortes et vagues ordinaires restent à **15–35 PV**. Le véritable contact majeur conserve son budget V186 de **140–310 PV**, son gabarit, son kit et son échelle de dégâts ; il n’est pas transformé en troupe faible. Les états d’attente, arrivée, activité et défaite et les télégraphes viennent du système V186. Ils ne représentent pas quatre transformations ou nouvelles IA ajoutées au boss.

Les deux acteurs amicaux occupent les instances et propriétaires de commandes V234. Chaque ennemi vise le joueur vivant le plus proche ; la télémétrie cherche le véritable ennemi marqué boss, jamais l’acteur amical J2. Les contacts, projectiles, dégâts et statistiques appartiennent à leur instance. Le KO individuel laisse le survivant poursuivre ; le KO des deux met fin au protocole. Aucune récupération n’est accordée entre vagues. Les limites antérieures des prises adressées seulement par côté restent en place.

Une finale coopérative est une simulation libre. Elle ne débute ni ne règle un ticket de progression, n’accorde pas les primes annoncées par les versions campagne des protocoles et ne crée pas de checkpoint coopératif persistant. Les résultats et replays conservent le boss natif, les deux flux, pauses et réarmements ; une lecture ne devient pas un droit de reprise ou un déblocage. Le réseau, la coopération de campagne et les mini-jeux coopératifs restent ouverts.

Les [enquêtes V235](../../../src/xeno-trials-investigations-v235.js) sont des pistes de dossiers MIRE. Leur [interface](../../../src/xeno-trials-investigations-ui-v235.js) sépare la preuve, la collecte d’un indice et la conclusion. Le roster public existant ne devient pas globalement secret. Chaque enquête possède deux indices ordonnés ; chacun exige sa preuve native actuelle. La conclusion exige **les deux indices et leurs preuves**, avec des alternatives **OU** à l’intérieur de certaines conditions.

| Enquête et acquisition existante | Premier indice | Second indice : alternative admise |
| --- | --- | --- |
| Spectre acide → `spitter` | Exercice Distance | Garde **OU** Anti-air |
| Signal composite → `xenoborg` | Atelier Soutien lourd | Horde `xth180-incoming-1` **OU** défi 1 PV |
| Ligne de tir → `synth-sniper` | Exercice Garde | Opération `xto188-escort-1` **OU** trois chapitres initiaux contigus de campagne |
| Trajectoire basse → `panther` | Évasion **OU** Anti-air | Défi miroir Runner **OU** route Runner complète |

Les huit indices sont `xic235-*` et les quatre dossiers `xinv235-*`. Leurs textes restent masqués avant collecte ; la conclusion ne se fonde ni sur un compteur fourni par l’appelant ni sur un drapeau de découverte arbitraire. `normalizeXenoTrialsInvestigationsProgressV235` revalide l’ordre, les IDs et les preuves. Un drapeau de conclusion ne recrée pas une identité absente des possessions. Les transactions `collectXenoTrialsInvestigationClueV235` et `claimXenoTrialsInvestigationV235` conservent le progrès dans `investigationsV235`, sans toucher au numéro de série, à un ticket, au ledger, aux CR ou à l’XP. L’acquisition ne facture pas un modèle déjà acheté et n’en ajoute pas un second exemplaire.

Ces contrôles suivent le propriétaire natif du profil et ses refus d’écriture ; ils ne sont pas un service d’authentification contre un client qui contrôle son stockage. La collection V234 de douze fragments garde son propre stockage par propriétaire. Préférence clavier, préférence de manette, certifications d’exercice, préfixes de route, enquête, ticket de combat et archive de replay ne sont pas interchangeables. Aucun service de droits temporaire ou d’abonnement n’est ajouté.

Les preuves ciblées connues avant le gel sont les suivantes. **Les comptes combinés comprennent les cas nouveaux** : ils ne doivent pas être additionnés pour annoncer une passe globale.

| Portée Node rapportée | Résultat | Conditions principales |
| --- | --- | --- |
| Routes V235 | 16/16 ; 65/65 combinés | 16 victoires CPU et 16 checkpoints/reprises ; quatre autres victoires CPU Purple ; quatre vraies sauvegardes V231 et leurs 90 pas inchangés |
| Préférence et adaptateurs de manette | 13/13 ; 56/56 combinés | Ports explicites, deux contacts natifs J1/J2, relais, neutralité, reconnect, collisions et refus de stockage ; pads et hôtes simulés |
| Leçons de défense | 13/13 ; 25/25 avec V234 | Parade puis punition, deux sauts/interceptions, prise puis dégagement ; aucun état de combat injecté pour produire les réussites |
| Coopération et boss | 54/54 ; 121/121 combinés | 40 contrats d’arrivée, télégraphes/instances, quatre victoires complètes par commandes légales ; fixtures spatiales et d’arrivée déclarées séparément |
| Enquêtes | 14/14 ; 47/47 combinés | Distance/Garde réellement gagnés ; les huit branches OU utilisent leurs sauvegardes historiques déclarées ; achat, doublon, tamper et stockage refusé |
| Runtime V235 | 10/10 ; 42/42 combinés | Commandes de deux ports, perte/réarmement, trois leçons terminées, pause pédagogique et configuration de boss à 600 secondes |
| Interface V235 | 11/11 | Transactions, autorité de sauvegarde, erreurs de stockage et raccord des nouvelles vues ; hôtes doublés |
| Replay coop V235 | 4/4 | 80 configurations et durées ; finale complète, deux flux, télégraphes, pause/release, relecture native et refus de progression |

Les quarante contrats d’arrivée des tests boss retirent les troupes dans une fixture explicitement annoncée pour atteindre l’événement natif. Les cas de portée et proximité peuvent employer les positions/spawn-grace déclarées. Les quatre victoires intégrales et le replay de finale utilisent leurs commandes ordinaires ; le test replay déclare seulement la possession de deux Queen déjà présentes au registre. Les reprises de route ne modifient ni HP, stamina, position, attaque, CPU, jauge, événement ou résultat. Leurs autres cas de paiement/répétition utilisent un rival direct neutre annoncé. Les tests de runtime doublent DOM/focus/RAF, manettes standard, Canvas et décodage/dimensions d’image ; une réussite de ces hôtes ne certifie pas un appareil physique.

Les parcours Chromium source d’enquêtes passent **49 contrôles par hôte, 98 au total**, avec 24 captures et aucune erreur. Un profil frais joue Distance et Garde, collecte deux indices puis acquiert Spitter. Après rechargement, les quatre modèles possédés rendent disponible le soutien projectile ; six touches natives infligent 84 PV et gagnent 50,4 unités, le soutien paie 45 unités et son projectile touche pour 32 PV. La certification reste après un autre rechargement, sans CR, XP, ledger ou ticket accordé. Les trois autres acquisitions ne sont pas annoncées comme terminées dans le navigateur.

Les parcours source finaux des nouvelles défenses passent **40 contrôles par hôte, soit 80**, avec 32 captures et aucune erreur. Ils observent les corrections de réarmement du partenaire pédagogique et d’affichage des objectifs et boutons. Les manettes et la coopération source passent **54 contrôles par hôte, soit 108**, avec 18 captures et aucune erreur ; leurs octets CSS précèdent le dernier ajustement limité au HUD avancé. Les rapports conservent leurs SHA reçus et leurs fixtures de périphériques simulés. Ces recettes ciblées ne sont pas additionnées en une certification globale et ne se transfèrent pas à des sources ou artefacts non observés.

Commandes reproductibles déclarées dans le dépôt, depuis sa racine sous Node 22 ou supérieur :

```sh
npm run test:trials:v235
node --test --test-isolation=none --test-reporter=spec scripts/verify-xeno-trials-character-routes-v231.mjs scripts/verify-xeno-trials-character-routes-v232.mjs scripts/verify-xeno-trials-character-routes-v233.mjs scripts/verify-xeno-trials-character-routes-v234.mjs scripts/verify-xeno-trials-character-routes-v235.mjs scripts/verify-xeno-trials-character-route-ui-v231.mjs scripts/verify-xeno-trials-recruit-compatibility-v231.mjs
npm run check
npm run build:trials
npm run check:built
npm run check:trials:built
```

Ces commandes sont des instructions de reproduction, pas l’affirmation qu’elles ont toutes déjà réussi sur la dernière tête. Le gel de sources et de l’identité de replay, la suite Node complète, les deux distributions, leurs octets, les parcours navigateur finaux et les redémarrages réellement hors connexion restent à attacher à la livraison après stabilisation. Ce document n’en revendique pas la réussite préalable.

La Bible reste partielle : 188 modèles sans route dédiée, nombreuses phases peintes et réactions, matrice anatomique des prises/finitions, illustrations, scènes et relations, transitions physiques entre arènes, autres groupes de Clash, supers/finitions de duo, espace d’exploration marchable, réseau/rollback/classement et services de droits. Le [catalogue des manquants](backlog-v235.json) garde les critères et limites correspondants. Ces documents et outils restent réservés aux sources.
