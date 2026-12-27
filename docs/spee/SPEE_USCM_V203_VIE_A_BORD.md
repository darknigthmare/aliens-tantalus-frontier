# V203 — Vie à bord et écrans de bord

Demande du propriétaire : remplacer les fenêtres restantes par de vrais gestes, donner aux menus un style d'écran de bord.

## Ce qui se fait à la main

| Lieu | Objet | Geste |
| --- | --- | --- |
| Armurerie (pont C) | deux râteliers, 13 armes accrochées | viser, maintenir : prendre, raccrocher, percevoir (coût et grade sur la plaque) |
| Armurerie | caisse de munitions, valise de tourelle | maintenir |
| Hangar | tableau d'escouade | retourner la plaque d'un équipier |
| Hangar | panneau de briefing | se lit ; affiche le compte rendu après une mission |
| Hangar | levier de départ, levier de descente au poste | maintenir |
| Passerelle (pont A) | table des étoiles, 11 systèmes | viser l'étoile (trajet, jours, carburant), maintenir pour mettre le cap |
| Infirmerie (pont B) | module médical | s'allonger, le capot se ferme, soins |
| Cryogénie (pont B) | deux pupitres | un jour ou cinq jours de sommeil |
| Machines (pont D) | cinq disjoncteurs, un par système | réparer |
| Machines, quarantaine | vanne de carburant, vanne de décontamination | maintenir |

Règles pures : `src/spee/game/aboard.mjs` ; plan des meubles : `src/spee/game/aboard-plan.mjs` ; dessin : `src/spee/rendering/aboard-view.mjs`.
Le bilan de mission n'est plus une fenêtre : il passe une fois à l'écran et reste sur le panneau du hangar.

## Menus

Boîtier usiné, verre, touches qui s'enfoncent, onglets soulignés, barres segmentées. Ambre : ce qui se fait. Vert : ce qui tient. Les animations respectent la réduction de mouvement du système.

## Limites

- La carte de campagne reste un écran : on y lit et on y accepte une mission. Le cap se met à la table.
- La réponse à une rencontre en vol reste un choix écrit (contact radio).
- L'atelier de Mensah ouvre directement les finitions d'armes.
- Durées de geste et places des meubles : [PROPOSÉ].
