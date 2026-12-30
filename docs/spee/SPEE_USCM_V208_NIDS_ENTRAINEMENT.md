# V208 — Nids vivants, entraînement sans fenêtre

## Nids

- Chaque colonie infestée a son nid (`src/spee/game/nests.mjs`), branché sur le noyau `bio-lifecycle` : un pas tous les deux jours, une personne de plus disparaît tous les quatre jours, population plafonnée.
- Plus on tarde, plus la mission change : composition des ennemis, texte de l'appel et prime suivent trois stades. Le journal de bord prévient à chaque stade.
- Une sortie ratée n'est pas perdue : une partie des adultes abattus reste morte et la ponte ralentit.
- L'infestation résolue (à pied ou par la flotte) supprime le nid.
- Sauvegarde : `nests`, absent des anciennes parties.

Limite : le nid règle ce qui attend dans la mission. Il n'ajoute ni œufs ni salles au niveau.

## Entraînement

- Le poste du chargeur et le sas lancent l'exercice directement, sans fenêtre de confirmation.
- L'ordre de mission en cours est rendu à la fin de l'exercice ou si on le quitte (`shelved`). Avant, il était perdu.

Valeurs : [PROPOSÉ].
