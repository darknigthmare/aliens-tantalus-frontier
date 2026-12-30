# V204 — Bâtiments de colonie, lieux d'exploration, flotte

Créations originales de la Marche d'Ophir. Aucun lieu ni vaisseau de film n'est reproduit.

## 65 structures

Chaque structure du plan de colonie a son propre corps, lisible depuis la rue avant sa plaque : tour de commandement vitrée, immeuble à balcons, refuge sous terre, fonderie à quatre cheminées, hôpital à pad, observatoire, station de rail, mât orbital…
44 corps nouveaux dans `src/spee/rendering/structures.mjs` ; les 21 autres avaient déjà le leur dans `site-view.mjs`. L'identifiant, l'emprise et la hauteur ne changent pas : les colonies sauvegardées gardent leurs bâtiments.

## 24 lieux d'exploration

Chaque terrain a sa construction, qui montre ce que dit la note de relevé : la grue et sa cloche, les antennes tournées vers le sol, les traces qui commencent au milieu du sel, le phare sans lampe, le chevalement du puits neuf, les pierres debout, la source et son banc…
Plan et collisions : `src/spee/game/landmarks.mjs` ; dessin : `src/spee/rendering/landmarks-view.mjs`. Le sol est nivelé sous le lieu, et le lieu est posé loin du trajet.

## Flotte (V111)

- Quatre vaisseaux : Halde (cargo), Marguerite (ravitailleur), Falaise (escorteur), Courlis (hydrographe). Deux à mettre en chantier : Tadorne, Brisant.
- Ordre donné à la main, en passerelle : prendre la maquette au présentoir, la poser sur un système de la table des étoiles.
- La traversée prend des jours ; la maquette avance sur la table. À l'arrivée : fret, oxygène, crise dégagée ou recul, relevé payé. Le journal le dit.
- Usure à chaque étape ; bassin à Kaldor-B. Coque sous 25 % : retour au bassin seulement.
- Sauvegarde additive (`fleet`) ; une ancienne partie reçoit la flotte de départ.

Règles : `src/spee/game/fleet.mjs`. Noms, coûts, durées et dégâts : [PROPOSÉ].

## Limites

- Les vaisseaux de la flotte se voient en maquette, pas en vol à l'extérieur ; on ne monte pas à leur bord.
- Les 65 structures sont des extérieurs ; leurs intérieurs restent ceux du poste visité.
