# Spec 020 — Jour, nuit et habitants de Port-Méridien

Demande du propriétaire (2026-12-22) : « Continue à fond tout ce que tu propose. » Bible §43.3, §5.9, §14.5, §22.17.

## Comportement

1. **Visite du quai.** Depuis le pilote du hangar, « Descendre à Port-Méridien » ouvre le quai déjà joué au prologue. Conditions : débarquement terminé, Tantalus au-dessus de Cocyte, aucune opération ni saut en cours, pas de siège (Acte V entre le conseil de guerre et la fin). La visite ne coûte rien et n'écrit rien : un rechargement réveille Echo-9 à bord.
2. **Heure du port.** C'est l'horloge du Tantalus (`save.clock.hour`), figée pendant la visite. Matin 6 h, repas de midi 12 h, après-midi 14 h, soir 19 h, nuit 22 h [PROPOSÉ]. Le soir et la nuit changent le ciel et la lumière ; les lampes du quai et celles des rondes éclairent.
3. **Douze habitants nommés.** Adèle Sarrazin, Tomas Wren, Lucia Ferro et neuf noms [PROPOSÉ] : Radek Novotny, Ivo Santini, Maren Holt, Dalia Moreau, Piotr Hale, Elias Brandt, Samuel Crane, Nell Hartigan, Milo Hartigan. Chacun a ses places selon l'heure (chantiers, classe, cantine, rondes) et ses répliques ; certaines changent avec la classe rouverte, le processeur au niveau 2 ou la fin de l'Acte V.
4. **Nuit et intrusions.** Si un appel de la colonie arrive la nuit et que l'intrusion est possible, elle passe avant les autres (§43.3).
5. **Vega et Inez en partie libre.** Après « Les vivants, sans preuve », Vega est relevée et reste conseillère d'Echo-9 ; après « Le fret d'abord », Inez a démissionné et reste hors contrat. Fiche, réplique au hub et épilogue le disent ; quêtes et affectations ne changent pas.
6. **Echo Basin** (`world-27`, `world-59`) passe de `cryogenic` / `reactor` à `badlands` / `caverns`. Identifiants, danger, atmosphère et graines inchangés.

## Limites

- Les habitants réutilisent des planches existantes (docker, marchande, technicien d'Asphodèle, figures du prologue) : plusieurs partagent un visage. Pas de portrait ni de voix propres.
- Le plan à 35° de toute la colonie et ses neuf quartiers (§43.1) restent à faire.
- `world-59-echo-basin-basin` passe d'une atmosphère « vide » à « mince » : la bible y place un lac (accord du propriétaire, 2026-12-22).
