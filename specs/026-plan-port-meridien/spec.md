# Spec 026 — Port-Méridien vu à 35° (bible §40 V3, §43)

**But.** Depuis le quai (spec 020), monter dans la colonie et la parcourir à pied : neuf quartiers, bâtiments dont l'état suit les chantiers, habitants à leur poste selon l'heure du Tantalus.

- **Monde** : 100 × 74 m, x vers l'est, y vers le sud, 36 px par mètre. Caméra vers le nord, inclinée à 35° : une profondeur est réduite par sin 35°, une hauteur par cos 35°. On voit donc la face sud et le toit.
- **Marche** : huit directions, 3,4 m/s (5,6 en courant), collision d'un disque de 34 cm contre les empreintes, glissement le long des murs. Un bâtiment devient transparent quand le joueur passe derrière.
- **États** : dalle, abîmé, niveaux 1 à 3, échafaudage et soudure quand un niveau payé attend sa validation. Mur nord : deux brèches bouchées par des conteneurs avant le niveau 2, tourelles au niveau 3.
- **Habitants** : les douze de la spec 020 et des passants selon la population ; chemins A* sur une grille d'un mètre, sans couper les angles.
- **Lumière** : jour, soir, nuit ; réverbères sur batterie (un sur trois) avant le premier niveau d'énergie. Pluie deux jours sur trois.
- **Sauvegarde** : rien n'est écrit. Le plan lit la colonie et l'horloge.

- **Intérieurs (T2606)** : infirmerie, salle commune, processeur, entrepôt, abri. `E` à la porte entre, la sortie ramène devant cette porte. Coupe latérale à l'échelle du quai (51 px par mètre) ; longueur = façade + profondeur du bâtiment (la coupe tourne l'angle), hauteur = celle du bâtiment ; l'abri est sous terre. Déplacement du quai (marche, profondeur, saut, échelle). Fiche du bâtiment au panneau d'entrée, trois ou quatre choses à regarder par lieu.
- **Qui est dedans** : `PORT_INTERIOR_POSTS_V188`, aux mêmes heures que les postes du plan ; une personne à l'intérieur n'est plus devant la porte.
- **État vu dedans** : celui du chantier lié (abîmé, 1 à 3, travaux). La salle commune n'a pas de chantier : elle suit la moyenne des sept.

Dimensions, disposition, postes, vitesses, décors et textes sont [PROPOSÉ].

**Limites.** Personnages dessinés de profil (les planches existantes) : il n'y a pas de vue de dos ni de face. Les rues V2 restent à faire. Les autres bâtiments se regardent de l'extérieur. Le hub n'a pas de lecture de manette : clavier et tactile seulement, comme au quai.
