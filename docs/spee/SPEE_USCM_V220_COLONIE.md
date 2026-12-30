# V220 — Solstice à pied : bâtir, relier, réparer

- **Un seul état.** La colonie garde un registre `city.yard` (ajouté à l'ouverture d'une ancienne sauvegarde). La table du VESTA-6 et le terrain lisent le même : pièces, relief, roches, lignes en panne et chantiers se voient des deux côtés, avec les mêmes refus de terrain.
- **Poser.** Un jalon se décroche du râtelier. Il montre l'emprise au sol sous les yeux, verte ou rouge, et son écran dit le modèle, le prix et la raison d'un refus : place prise, roche, pente, entrée à garder libre, sas sans issue, joueur sur l'emprise, crédits ou stock. La dameuse aplanit une case, la cisaille démonte.
- **Chantier.** Un bâtiment ouvre un chantier. On porte les colis du dépôt, on les pose, on les boulonne : chaque colis boulonné avance le chantier et la construction monte. Sans aide, le calendrier d'avant s'applique.
- **Pièces.** Couloir, sas, chambrée, serre, réserve, atelier, merlon, mât de garde. Les pièces voisines s'ouvrent l'une sur l'autre et se raccordent aux bâtiments. Les deux portes d'un sas ne s'ouvrent jamais ensemble. Lits, serre, réserve et atelier ne comptent que si l'ensemble a un sas et touche un bâtiment en marche.
- **Lignes.** Électricité, eau et air suivent un tracé visible, avec une vanne ou un disjoncteur par tronçon. Fermer ou perdre un tronçon arrête ce qui est au bout. Réparer : fermer, colmater, rouvrir. Chaque bâtiment a aussi son coffret (arrêt, remise en marche, remise en état).
- **Filière.** Mine, fonderie et presse se passent le minerai, le métal et les panneaux par `produce` du noyau : rien ne sort sans entrée, le dépôt a une limite. Presse à bras et déchargement de la soute à la main. Les repas manquants sortent du stock.
- **Aides.** Drones de service (fuites) et manœuvres synthétiques (chantier, presse). Ils s'usent, s'arrêtent, et se révisent à leur poste.
- **Sol vivant.** Très lent, plafonné, visible en plaques de lichen.
- **Conseil.** La fenêtre du poste a disparu : trois leviers pour le conseil, une cloche pour attendre six heures, deux écrans pour l'état et les habitants.

Pièces, outils, drones et mâts sont des dessins originaux, sans modèle tiré d'un film.

Sources du pack : BLD-02 à 05, 07 et 08, ECO-01, 02, 06 et 07.

Contrôles : `scripts/verify-spee-colony-v220.mjs` ; parcours clavier dans le navigateur en rendu logiciel, dessin coupé : jalon, sas et couloir posés, traversée du sas à pied, chantier ouvert puis livré et boulonné, fuite réparée, presse, drone, conseil, cloche, démontage. Il est joué en trois parties sur des parties neuves (pose ; chantier, réparation et poste ; démontage), le joueur est placé devant chaque objet et la fuite est injectée. Images fixes relues en rendu logiciel : terrain, pièces, sas, jalon, colis, lignes et fuite, aides, lichen, table.

Limites : on n'entre pas dans les bâtiments du catalogue, seulement dans les pièces posées. Les pièces ne se posent qu'à pied, pas depuis la table. Les habitants ne traversent pas les pièces. Le mât compte dans la défense et balaie, mais aucun combat ne se joue dans la colonie. Les lignes n'ont ni débit ni pression : un tronçon est ouvert, fermé ou rompu. Une ligne laissée en panne est réparée par l'équipe au bout de quelques jours. Non contrôlés : partie longue d'un seul tenant, vrai téléphone, manette, carte graphique, écoute des sons, fluidité d'une très grande colonie.

Valeurs (coûts, pentes, usure, pannes, rendements) : [PROPOSÉ].
