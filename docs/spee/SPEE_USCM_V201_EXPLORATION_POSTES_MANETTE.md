# V201 — Exploration libre, postes visitables, menus à la manette

Contenu original de la Marche d'Ophir : aucun lieu, nom ou modèle de la franchise n'est ajouté.

- **Exploration** (`src/spee/game/survey.mjs`) : 24 terrains, quatre sur chacun des six mondes solides (OR-12, 17, 22, 29, 36, 41), ouverts après le chapitre 2. Chaque terrain donne une découverte écrite au journal, une solde unique et compte dans les relevés. Six terrains sont occupés par des pilleurs ou des mercenaires.
- **Postes tenus** (`createPostSite`) : un avant-poste pris se visite à pied quand le vaisseau est sur place et qu'aucune attaque n'est en cours. La garnison et les ouvriers parlent.
- **Manette** (`src/spee/game/menu-pad.mjs`) : croix ou stick gauche pour choisir, A pour valider, B pour revenir, gauche et droite pour régler, stick droit pour défiler.
- **Sauvegarde** : aucun nouveau champ. Les terrains explorés rejoignent la liste `done`.

## Limites

- Noms et découvertes **[PROPOSÉ]**, à valider par le propriétaire.
- Les 24 terrains partagent le même générateur de relief ; ils n'ont pas de bâtiment propre à leur histoire.
- Manette simulée seulement, aucune manette réelle essayée. L'anglais n'a pas été relu par une personne anglophone.
