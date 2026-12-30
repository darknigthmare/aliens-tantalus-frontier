# V205 — Fin de campagne à pied, appels en route, écrans de téléphone

Création originale de la Marche d'Ophir.

## Fin de campagne

- Après le chapitre 12 et le texte de fin, le joueur marche dans Solstice, six mois plus tard, dans la ville qu'il a construite.
- Huit personnes y attendent. Chacune parle du choix qui l'a touchée : l'abri d'OR-12, le feu sur Silene, la charte des ouvriers, la charte d'Ophir, la ligne 4 d'ALDEN-3, les plaques de Lindholm, l'appareil de Zielinski.
- On repart quand on veut par l'aire de départ. La marche reste due tant qu'elle n'a pas été faite, même après une sauvegarde ; ensuite la carrière continue.

Règles et textes : `src/spee/game/epilogue.mjs`. Dans la sauvegarde : `flags.epilogue`, absent des anciennes parties.
Une campagne déjà finie avant V205 ne déclenche pas la marche.

## Appels en route

La réponse à une rencontre (cargo, pilleurs, détresse, éruption) ne passe plus par une fenêtre. Un pupitre de passerelle montre l'appel ; chaque réponse est un levier à tirer. Le repère de but y conduit.

## Téléphone

En paysage bas (moins de 440 px de haut), en-tête réduit, onglets sur une ligne qui défile, vestiaire à côté du personnage.

## Limites

- Les fiches de mission s'acceptent toujours sur la carte.
- Vérifié en navigateur simulé, pas sur un vrai téléphone.
