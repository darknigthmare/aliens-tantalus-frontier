# Alien Resurrection V104 — Navigation de profondeur

## Objectif de la passe

V103 donnait aux salles 2.5D un décor multi-plan, de vrais obstacles et une composition plus lisible. V104 transforme cette profondeur en espace navigable structuré plutôt qu’en simple bande libre.

## Graphe de lignes

Chaque segment 2.5D reçoit cinq lignes de profondeur stables. Les lignes sont reliées uniquement à leurs voisines immédiates et ne modifient pas les hitboxes du moteur. Elles servent à la lecture du joueur, à la formation des compagnons, au choix de contournement des Xénomorphes et à l’hystérésis caméra.

Total authoré : 105 ancres de ligne et 84 liaisons adjacentes.

## Portails de contournement

Chacun des trois volumes solides V103 reçoit deux solutions de contournement. L’IA cherche un portail compatible avec la ligne de la cible avant de revenir vers elle. Cela évite le glissement vertical artificiel ou le passage au travers d’un prop.

Total authoré : 126 portails.

## Occlusion adaptative

Les éléments de premier plan conservent leur opacité normale tant qu’ils ne gênent pas la lecture. Lorsqu’un occluder masque Ripley ou la balise d’objectif, son alpha peut tomber jusqu’à 18 %, puis remonte progressivement.

## Objectif et couture

Les 21 salles 2.5D reçoivent une balise d’objectif placée sur une ligne accessible. Chaque segment possède une porte de couture d’entrée et de sortie. Lors d’une bascule de perspective, un feedback temporaire annonce les nouveaux contrôles avant de disparaître.

## Compagnons et direction

Call, Johner et les autres membres physiquement présents sont séparés si leurs footprints se chevauchent. Ripley possède également un état de déplacement `front`, `back` ou `side` destiné aux futures animations directionnelles.

## Séquences protégées

V104 ne convertit pas les séquences qui dépendent d’une lecture latérale précise : cuisines noyées, shaft/monte-charge, chasse confinée du Newborn dans le Betty et décompression finale.
