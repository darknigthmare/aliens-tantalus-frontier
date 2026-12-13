# Xeno Trials V252 — Le huitième siège

La V252 prolonge la [V251](V251-GAMEPLAY.md) au commit `6e3896cd`. Le jeu de base et l’édition autonome partagent les mêmes parcours, les mêmes règles de combat et le même registre de dessins.

## Retrouver les votes du conseil

Dans **Parcours individuels**, déplier **Arbiter / Huis clos**. La tablette AB40-LT-074 contient quatre votes contestés. Les cadres ont joué les droits de passage, les vivres et les indemnités du convoi Atlas. L’enquête et l’illustration de la salle du conseil ont été créées pour Tantalus. Les dossiers et leurs procès-verbaux sont disponibles en français et en anglais.

| Vote | Premier dossier | Second dossier |
| --- | --- | --- |
| 01 | Defender · La porte des familles | Prowler · Le message en retard |
| 02 | Gorilla Alien · L’eau des cales | Engineer Respirateur · La part du souffle |
| 03 | Eloise · La mémoire du greffe | Synth Warden AFE · La cabine vide |
| 04 | Power Loader · Le lot indivisible | Pathogen Brute · Le pavillon jaune |

**Suivre la piste** ouvre le parcours inachevé le plus avancé de la paire. Un premier chapitre validé révèle un indice. Au terme des quatre chapitres d’un dossier, le combattant prêté devient disponible. Après huit chapitres, le procès-verbal est lisible. Avec les deux autorisations permanentes, le joueur peut reconstituer le duel en une manche de 60 secondes.

Une fois les quatre votes retrouvés et les huit droits obtenus, **Audience finale** ouvre un relais à deux contre deux avec soutiens en difficulté élevée, en deux manches gagnantes de 99 secondes. Rejouer les duels est facultatif. Les reconstitutions ne dépensent et ne versent aucun crédit. Le menu de pause permet de revenir au conseil. Toute rencontre en attente ou série de défis en cours garde la priorité.

Les preuves proviennent des chapitres validés dans `modesV119.characterRoutesClearedV252`. Le conseil vérifie aussi les autorisations au lancement. Le transfert de profil contrôle désormais les ateliers, les entraînements, les indices, les récompenses d’enquête et les contrats déjà perçus. Un import qui ferait disparaître l’une de ces acquisitions est refusé avant écriture.

## À essayer en combat

- Dans les 11 mini-jeux de horde, approchez une dalle dès le signal de fin de vague. Au sol, maintenez la garde sur la dalle au moment où le sas s’ouvre. L’endurance remonte et le délai du spécial est annulé. Le coût du spécial, les PV et les gains restent inchangés. Les 24 transitions peuvent toutes être jouées sans recharge.
- Dans le douzième atelier avancé, **Contre à distance**, faites manquer la lourde du partenaire par une esquive arrière. Revenez en courant, placez une légère pendant sa récupération et retrouvez une position neutre. Un partenaire piloté par le jeu ou un deuxième joueur local peut donner la réplique. La certification est enregistrée sans mise ni gain.
- En duel libre difficile, un adversaire mobile peut sauter le front menaçant d’une double onde au sol après l’avoir observé. Sa réaction dépend du délai de décision, de sa mobilité et du temps disponible pour franchir la crête. Les scénarios imposés restent indépendants de ce comportement.

## Dessins et appuis

Les huit planches utilisent les références de tenues fournies dans le lot 270926. Chaque attaque a trois dessins, de la préparation à la récupération en passant par le contact.

| Tenue | Attaque | Quatrième dessin |
| --- | --- | --- |
| Suit Open | Lourde | Garde |
| Spacejokey | Lourde | Garde |
| Ceremonial Suit | Légère | Garde |
| Mala-Kak | Légère | Garde |
| Armorsuit | Basse | Esquive |
| BattleSuit | Basse | Esquive |
| Respirator | Légère | Esquive |
| Chair Suit, variante Drive | Légère | Maintien bas |

Pour les deux fentes basses au contact rapproché, le dessin recule dans la limite des appuis mesurés afin que la main s’arrête au centre de la cible. Cette correction visuelle s’applique aux touches confirmées en duel contre une cible au sol. Les collisions, la portée et les dégâts restent ceux du moteur.

Les 32 nouvelles poses portent le registre à **580 dessins sur 146 planches**. Les 8 PNG respectent la limite de 0,2 % de masse alpha faible. Le contrôle de distribution compare les empreintes et la présence de chaque planche dans les deux caches hors ligne. Ce sont des adaptations des références fournies. L’identité image par image n’est pas certifiée.

## Portée et vérification

Le registre compte 202 modèles et 131 arènes. Les 50 parcours comportent 200 chapitres. Il reste 152 modèles sans parcours individuel. Dans la [matrice V250](V250-GAMEPLAY.md), les 24 phases d’attaque et les 4 gardes remplissent 28 emplacements principaux. Les 3 esquives et le maintien bas remplissent 7 emplacements complémentaires, chaque esquive servant deux phases. Il reste donc 8 140 emplacements principaux et 1 145 complémentaires. Cette matrice couvre une partie des animations de la Bible.

Lancer `npm run test:trials:v252` pour les contrôles ciblés, dont les 32 combats contre le CPU avec export et reprise. Lancer `npm run build:trials`, puis `npm run check:built` et `npm run check:trials:built` pour vérifier les deux distributions. Servir le dossier `dist-xeno-trials` en HTTP local ou en HTTPS pour tester le lanceur. Après activation du cache, vérifier hors ligne le conseil et le briefing **Un ticket par tête**. La disponibilité des autres médias dépend des ressources déjà téléchargées.
