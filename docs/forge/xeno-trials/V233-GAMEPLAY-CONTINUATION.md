# Xeno Trials V233 — Tournoi, confrontation et profils de soutien

Baseline : `9ce0c411f459b325e38d781f35febb9603e4ee83`. Le checkout et sa branche distante étaient identiques au début du lot. La branche principale présente des changements DLC sur une histoire divergente, sans nouveau module Xeno Trials ; ce lot continue la branche Xeno V232 et ne prétend pas fusionner ces DLC.

## Tournoi MIRE

Le programme ajoute un tableau local à huit entrées : un modèle acquis piloté par l’opérateur et sept modèles CPU déjà présents au roster. Le tirage conserve une référence déterministe et choisit les adversaires parmi les identités de puissance proche, selon la difficulté. Aucun PV, coup ou paramètre canonique d’identité n’est modifié par le tirage. La mesure de puissance reste une estimation de gameplay, pas une garantie d’équilibre.

Les quarts, la demi-finale et la finale de l’opérateur utilisent le moteur de combat natif. Les autres branches sont des projections déterministes explicitement affichées ; elles ne sont pas des parties enregistrées ni des résultats de combats réellement joués. La progression du tableau vient d’un résultat terminal correspondant exactement au tour engagé, consommé une seule fois. Le scellement local des objets de réception n’est ni un service d’authentification ni une preuve cryptographique de partie honnête.

Le tableau utilise son propre stockage borné à quatre sessions et son propriétaire courant. Lors de la première création sur un profil de campagne encore vide, le terminal enregistre ce profil pour conserver son identifiant après rechargement ; cette écriture ne donne aucun crédit, XP ou déblocage. Une fermeture relance le même tour depuis son état initial, avec les mêmes seed, stage et adversaire ; un identifiant de tentative distinct empêche de remettre un ancien résultat. Un nul exige un nouveau combat. Le formulaire, le tableau, le lancement, le retour, l’abandon, l’effacement et la reprise sont reliés au terminal. Un échec de sauvegarde garde le résultat en mémoire et propose un nouvel essai. Les crédits, l’XP, les déblocages et le ticket de campagne restent hors de ce programme.

## Règles de confrontation et aides

Le Clash est une règle optionnelle de l’appareil MIRE. Deux coups lourds au sol ayant réellement des contacts simultanés peuvent ouvrir une courte confrontation : annonce 36 pas, réponse 120 pas, conclusion 24 pas, à 120 Hz. L’opérateur peut fournir une seule impulsion rapide au repère. La réponse CPU suit sa propre horloge fixe. Une entrée prématurée est consommée ; le martelage ne procure aucun avantage. Le mode automatique sépare les deux modèles sans avantage de timing.

Le résultat transmet au moteur le seul impact natif gagnant, sans dégâts supplémentaires. Une égalité ou l’absence de réponse sépare les acteurs. Le chrono, les deadlines de défense/relais et les autres actions sont suspendus pendant la séquence. Tout projectile, résidu acide ou soutien déjà présent interdit son ouverture ; les autres groupes de Clash restent ouverts. Les règles de campagne, de horde et d’entraînement ne reçoivent pas ce protocole.

Les équipes peuvent choisir un soutien léger, lourd ou à projectile lorsque ce dernier existe réellement dans le kit de leur réserve. Les coûts sont respectivement 25, 35 et 45 unités ; les récupérations 480, 600 et 720 pas. Trente-deux identités possèdent un spécial projectile éligible. Le soutien utilise les mêmes attaques, dégâts, gardes, interruptions et effets du moteur ; aucune arme n’est prêtée à une autre caste. Chaque effet appartient au membre et à son déploiement. Le retrait ou l’annulation nettoie les seuls effets de cette aide. La riposte contre une aide parée reste ouverte.

Les zones tactiles des équipes remplacent une région spéciale dupliquée par le relais et la région d’interaction inutilisée par le soutien. Le plan correspondant reste dans les commandes du menu Échap. Les replays admettent les nouveaux protocoles et rejouent leurs entrées et transitions dans le moteur ; les archives dont les sources sont incompatibles restent refusées.

## Parcours et images

Trois parcours de quatre chapitres ajoutent le Prédalien AVPR, la Reine d’Aliens et David de Covenant. Ils complètent les quatre parcours précédents. Le prêt de modèle est limité au ticket du parcours et la dernière validation ouvre son autorisation permanente. Les primes restent uniques même après un achat préalable. Les confrontations croisées sont des compositions de laboratoire : elles ne déplacent pas rétrospectivement les créatures dans les films et ne constituent pas un dressage.

Deux atlas originaux du Neomorph ajoutent six phases rapide/lourde. Les demandes Prédalien AVPR et Reine ont été refusées par le générateur ; elles n’ont pas été retentées et aucune nouvelle image de ces deux personnages n’est comptée. Les découpes natives, les ancres de pieds, l’échelle, les références et les limites sont dans `combat-art-v233.json`. Aucun changement de hitbox ni certificat de fidélité 1:1 n’en résulte.

## Suivi et validation

`combat-guide-coverage-v233.json` corrige les numéros de sections de l’extension 01 dans le suivi précédent : équipes 33–38, Clash 39, entités 40–41, bonus/Krypt 42–43, production/interface/validation 44–49. Les documents historiques restent inchangés.

Les tests natifs de profils, Clash, tournoi, parcours, interface, runtime et images sont distincts des parcours Chromium et des vérifications de distribution. Les deux éditions importent les mêmes systèmes. Les journaux de cette livraison restent hors des paquets jouables.

La Bible n’est pas déclarée entièrement terminée. Restent notamment le réseau/rollback, la coopération, d’autres groupes de Clash, les équipes dans les hordes, les parcours des autres identités, de nombreuses poses et scènes, les transitions entre arènes, le Krypt et un éventuel service réel de droits d’abonnement.
