# V225 — La Terre sans limite de 320 m : secteurs, détail, premier affichage

- **Marche et conduite.** La carte s'ouvre devant le joueur et se referme derrière lui. Les tuiles sont demandées à 2 150 m du joueur [PROPOSÉ], en comptant aussi l'endroit où il sera dans une vingtaine de secondes, et rendues au-delà de 3 300 m [PROPOSÉ]. L'origine ne bouge jamais.
- **Bord sans liaison.** Le pas raccourcit, l'engin freine, une phrase courte s'affiche ; demi-tour toujours possible. La marche reprend seule quand les tuiles reviennent.
- **Travail étalé.** `zone.jobs` dépense environ 3 ms par image. Tuiles, secteurs de 160 m, blocs lointains de 800 m, maisons, réseau de rues et places des habitants passent par petites étapes.
- **Regroupement.** Un seul matériau à couches pour façades et toits ; arbres, réverbères et mobilier en réserves fixes avec niveaux de détail et fondu ; horizon en grilles emboîtées.
- **Premier affichage.** Lieu lu, construit et compilé pendant la descente, avec le nombre de lampes exact du jeu, phares de l'engin compris. Restent une douzaine de matériaux de personnages compilés à la première image.
- **Retour.** Balise lumineuse sur l'appareil ; le tableau de bord de l'engin donne la distance.

**Appels ouverts aux autres modules** (détail en tête de fichier) : `zone.version`, `ready`, `covered`, `dress`, `moved` (`zone.mjs`) ; `solids.add / remove / restore` (`solids.mjs`) ; `jobs.add` (`jobs.mjs`) ; `stream.ahead`, `silent` (`stream.mjs`).

**Mesures** (qualité 0, 640×360, rendu logiciel, même contenu et même point de vue ; avant = ville vivante 6ea5f5eb) :

| Lieu | Objets | Triangles de la scène | Appels de dessin | Triangles dessinés |
| --- | --- | --- | --- | --- |
| Marseille | 1 014 → 680 | 3,61 M → 1,86 M | 663 → 436 | 3,09 M → 1,31 M |
| New York | 950 → 721 | 3,53 M → 1,74 M | 574 → 398 | 2,92 M → 1,17 M |
| Chamonix | 984 → 663 | 2,99 M → 1,41 M | 587 → 409 | 2,44 M → 0,97 M |

**Relevé** : tracés, reliefs et hauteurs publiés (OpenStreetMap, Terrarium, Overture). **Estimé** : ce que la carte ne dit pas, comme en V224.

**Limites.** Rien n'est mesuré sur une vraie carte graphique ni sur téléphone. Les murs de mer, passerelles couvertes et la ligne guidée ne sont ajoutés que sur la carte lue à la pose. Une eau déjà affichée garde son niveau si une tuile venue plus tard la relie à la mer.
