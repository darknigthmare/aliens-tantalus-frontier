# Codex Résilience d’arène & Propagation V107

Cette extension du Codex hybride ajoute les règles C01-C12 et porte le corpus cumulé à **76 règles**.

## C01 - Corrosion de route sans softlock
L’acide post-combat peut pénaliser temporairement les portails de contournement V104. Il ne supprime jamais la totalité des options : si tous les portails autour d’un obstacle sont contaminés, le moteur conserve un passage de secours.

## C02 - Coutures et objectifs protégés
Aucun effet de corrosion ne doit condamner une sortie, une couture architecturale, une balise d’objectif, la poignée finale ou une transition obligatoire.

## C03 - Corps comme obstacles souples
Les corps V106 influencent les trajectoires des ennemis et compagnons par une répulsion légère. Ripley n’est jamais poussée par cette logique.

## C04 - Repères temporels cohérents
Le volume de navigation d’un corps disparaît exactement avec sa représentation V106. Aucun obstacle fantôme ne reste après nettoyage.

## C05 - Propagation d’alerte par lignes
L’alerte naît sur la ligne occupée par la menace, atteint les lignes adjacentes avec atténuation puis une seconde couronne plus faible.

## C06 - Contournement préservé
Une alerte sur une ligne lointaine ne réveille pas instantanément toute l’arène. Les routes de contournement restent possibles tant qu’un relais n’a pas propagé le contact.

## C07 - Blessures compagnons visibles
Le rendu lit directement les états persistants V96 : stable, blessé, critique ou mort. Aucune copie parallèle de santé n’est créée.

## C08 - Chronologie prioritaire
Un compagnon critique perd de la présence visuelle et du support, mais V107 n’invente jamais une mort hors chronologie MIRE.

## C09 - Urgence synchronisée avec l’Auriga
L’éclairage d’urgence combine l’alerte locale V106 avec l’état persistant V96 : coque, puissance, incendies et infestation.

## C10 - Blackout lisible
Même en blackout, portes, objectifs, télégraphes et silhouettes restent lisibles. L’obscurité est un état de tension, pas un écran noir.

## C11 - Parité Campagne / Replay / Director
Les règles V107 sont identiques dans tous les modes. Replay et Director n’utilisent aucune version simplifiée du routage ou de l’alerte.

## C12 - Rapport visuel obligatoire
Chaque build V107 doit fournir au minimum une capture de reroutage corrosif, une propagation d’alerte, un compagnon blessé et une salle synchronisée avec la dégradation de l’Auriga.
