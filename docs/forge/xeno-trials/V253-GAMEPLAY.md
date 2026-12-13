# Xeno Trials V253 — Douze places vides

La V253 prolonge la [V252](V252-GAMEPLAY.md) publiée au commit `be4ff01b`. La campagne de Tantalus et l’édition autonome utilisent les mêmes parcours et les mêmes règles de combat. L’histoire du Nérée et l’illustration de l’enregistreur sont des créations pour le projet.

## Retrouver la boîte noire

Dans **Parcours individuels**, dépliez **Arbiter / Boîte noire du Nérée**. Le remorqueur de secours est parti sans douze passagers. Leurs bracelets continuent de répondre au portique. MIRE a conservé huit simulations de combat liées au départ.

Chaque piste croise deux dossiers. **Suivre la piste** ouvre le dossier inachevé le plus avancé de la paire. Chaque simulation prête son combattant. La première victoire au quatrième chapitre accorde son autorisation permanente. Les huit dossiers en français et en anglais font intervenir 32 adversaires sur 32 arènes déjà présentes dans le jeu.

| Piste | Premier dossier | Second dossier |
| --- | --- | --- |
| Appel du quai | Commando WY · La file bleue | Jerri I · Présent |
| Fret médical | Newborn · Le poids du vide | Offspring · Le cachet rouge |
| Boucle d’attente | Space Jockey · Le tour mort | Predalien Primal Hunt · Qui dit mieux ? |
| Compte séquestre | Rogue King · Les jetons de cuivre | Pathogen Queen · Seconde signature |

Avec les deux autorisations et les huit chapitres validés d’une piste, alignez les enregistrements du quai et du bord. Les flèches décalent la seconde ligne d’un cran sur une boucle de douze positions. Comparez les chiffres ou la hauteur des barres. À douze correspondances, **Sceller** conserve la preuve et révèle le fragment de rapport. Il n’y a aucune limite de temps. Les autres réglages restent en place pendant le scellement. Seules les pistes scellées persistent après rechargement.

Quand les quatre pistes sont scellées, **Dernier départ** ouvre le combat pour la boîte noire. Choisissez un titulaire et une réserve pour l’équipage et pour la direction. Les seize compositions sont jouables face au CPU difficile ou à deux sur la même machine. Le relais se joue avec soutiens et chocs chronométrés, en deux manches gagnantes de 90 secondes. La pause permet de revenir au dossier avec la composition choisie. La reconstitution ne prélève aucune mise et ne rapporte aucune prime.

## Combat et entraînement

- **Hordes**. Dans les onze mini-jeux, la dernière vague déclenche une purge. Après le signal des dalles, les évents s’allument pendant deux secondes. Éloignez-vous de la grille ou sautez à la décharge pour éviter de perdre jusqu’à douze points d’endurance. Au centre d’une vanne, maintenez Bas sans attaquer pour vider l’endurance des escortes présentes. Le boss reste à pleine capacité. Les coups déjà engagés vont à leur terme. La recharge entre les vagues conserve sa commande de garde.
- **Duel libre difficile**. Après deux frappes légères ou basses reçues à cadence régulière, certains adversaires tentent une parade au troisième temps. Une garde brève annonce leur décision. Décaler la frappe peut les prendre en défaut. La tentative dépense les ressources habituelles et respecte le délai de réaction du combattant. Les parcours scénarisés conservent leurs réglages.
- **Rupture et reprise**. Le treizième atelier avancé se joue contre le miroir pédagogique ou avec un partenaire local. Sur sa garde, enchaînez légère, lourde, lourde, légère, lourde. Relâchez les commandes après la rupture, bloquez la réplique avec garde et accroupissement puis revenez au neutre. Seule la certification est enregistrée.
- **Lecture du combat**. Les 202 modèles disposent de noms courts distincts en français et en anglais. Les libellés complets restent dans les fiches et les infobulles. Sur les petits écrans, les points de vie occupent la ligne supérieure pour laisser toute la largeur au nom.

## Dessins de combat

Huit profils jusque-là sans planche peinte reçoivent chacun une préparation, un contact, une récupération et une garde. Les illustrations sont adaptées des références fournies par le projet dans le lot 270926.

| Attaque | Profils |
| --- | --- |
| Lourde | Engineer Behemot, Engineer Space Jockey Original Variant, Engineer War Armor, Joe Battle, Joe Hazmat |
| Légère | Engineer Woman, Joe Tactical, Eloise |

Au sol, quand un coup confirmé à deux combattants s’arrête avant le corps adverse ou le traverse, le dessin se décale dans la limite des appuis et de l’ombre au sol. Ce réglage conserve les collisions, les dégâts et les temps de frappe. Il exclut la horde, la coopération et les soutiens.

Les admissions vérifient les références, l’empreinte et la dimension de chaque PNG, les rectangles, les bords, les appuis et la transparence. Les petites inscriptions des tenues Joe restent interprétées. Trois ou quatre tubes dorsaux sont visibles sur Eloise selon la pose. La correspondance exacte image par image reste à valider.

## Sauvegarde et vérification

Les chapitres sont conservés dans `modesV119.characterRoutesClearedV253`. Le champ facultatif `recorderV253` contient les décalages validés. Les deux jeux revérifient les preuves à partir des chapitres terminés et des droits permanents. L’import autonome rejette les fichiers dont une piste ne pourrait être restaurée. Un échec d’écriture laisse la piste disponible pour une nouvelle tentative. Les anciens profils n’ont besoin d’aucun nouveau champ.

Lancer `npm run test:trials:v253` pour les contrôles ciblés. La suite des parcours joue les 32 chapitres contre le CPU et réimporte la progression. Celle du Nérée utilise aussi des profils synthétiques pour éprouver les migrations, les pertes de droits, les erreurs de stockage et les 16 compositions dans les deux modes. Les vérifications Chromium utilisent des commandes simulées et un profil cumulé issu des 32 victoires. Elles ne certifient pas le fonctionnement d’une manette physique.

Depuis un dépôt complet, lancer `npm run build:trials`, puis `npm run check:built` et `npm run check:trials:built`. Servir `dist-xeno-trials` en HTTP local ou en HTTPS. Une fois le cache activé, vérifier hors ligne les huit dossiers et le premier briefing **La marque au sol**. Les combats nécessitent les médias correspondants.

## Couverture

Les 58 parcours comptent 232 chapitres. Sur les 202 modèles du registre, 144 restent sans parcours dédié. Le nombre d’arènes reste de 131. Le registre peint passe à 612 dessins sur 154 planches. Sur le périmètre de la [matrice V250](V250-GAMEPLAY.md), les 24 phases d’attaque et les 8 gardes ajoutées laissent 8 108 emplacements principaux et 1 145 complémentaires. Ce décompte partiel ne couvre pas l’intégralité de la Bible.
