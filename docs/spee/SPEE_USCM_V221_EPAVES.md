# V221 — Épaves à plusieurs ponts

- **Trois ponts.** Les cargos abordés ont maintenant des soutes, une passerelle et des machines, tirés d'une graine : le plan change d'une épave à l'autre et reste le même quand on y revient. Le travail mène d'un pont à l'autre.
- **Puits.** Une cage ronde du sol au plafond, un volant, une écoutille qui s'ouvre, une échelle. On tient le volant, puis on grimpe pour de vrai dans le conduit, sans écran noir.
- **Tout le monde y passe.** L'escouade suit, les ennemis aussi. Une écoutille qui s'ouvre s'entend et sa lampe change : on sait qu'on n'est plus seul sur le pont.
- **Repère.** La marque d'objectif montre l'écoutille à prendre quand le but est sur un autre pont.
- **M314 entre ponts.** Le détecteur replace désormais les acteurs dans un repère physique commun avant de calculer leur direction horizontale et leur distance en trois dimensions. Un déplacement à portée sur le pont voisin produit un retour anonyme, sans identification du pont, de la caste ni de l'affiliation. Les cibles immobiles et les transferts discontinus restent exclus.
- **Où.** Cargo sans feux et cargo éventré en orbite, contrats sur épave, mission de l'Alcor, cargo disparu. Navires originaux.

Le repère du capteur est déclaré par `site.deckFrames` et appliqué par `physicalPoint` dans `src/spee/game/wells.mjs`, puis consommé par `tracker()` dans `src/spee/game/field-sim.mjs`. Il retire les décalages horizontaux de ±100 m utilisés pour séparer les plans, aligne les puits et conserve leurs axes parallèles. Les planchers des soutes, de la passerelle et des machines correspondent respectivement à 0, +6,8 et −6,8 m. Cet **espacement de 6,8 m est une adaptation du projet**, cohérente avec les deux demi-grimpes de 3,4 m de l'animation existante ; il ne constitue pas une cote mesurée d'un vaisseau de la franchise.

Les quatre nouveaux contrôles M314 de `scripts/verify-spee-wells-v221.mjs` vérifient l'alignement des puits et les distances locales, la continuité physique des deux moitiés de la grimpe, les retours de déplacements réels de l'escouade sur un même pont ou entre deux ponts avec leur limite de portée, et l'exclusion d'un transfert avant le retour d'un mouvement normal. La reprise repart sans ancien échantillon de déplacement. La suite complète compte dix tests réussis ; les positions de départ des acteurs sont des fixtures déclarées, puis la simulation fournit leur déplacement.

Règles et image des puits : `src/spee/game/wells.mjs` et `src/spee/rendering/wells-view.mjs`. Les collisions, la navigation et le rendu continuent d'utiliser les ponts séparés dans le plan : on ne peut toujours pas se tirer dessus entre ponts à travers une écoutille ouverte. Le passage des PNJ et des créatures reste un transfert après l'attente au puits, pas une trajectoire verticale continue. La conversion du M314 ne modifie pas ces limites. Non contrôlés ici : vrai téléphone, manette physique, carte graphique dédiée, écoute des sons.

Valeurs : adaptations du projet, sans certification de fidélité 1:1.
