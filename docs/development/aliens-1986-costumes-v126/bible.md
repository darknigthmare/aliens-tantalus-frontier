# Bible Aliens (1986) — supplément V126

La [bible complète JSON](bible.json) reprend le suivi V125 : personnages, lieux, armes, objets, véhicules, vaisseaux, terrains et planètes. Ce supplément ajoute une pose de repos armée de Ripley et raccorde la référence humide de Newt. Il ne clôt aucune scène, campagne ou famille d’animation.

| Image | Consommateur observé | Limite |
| --- | --- | --- |
| `newt-drain` V115 inchangée | Escorte recrutée, indemne et immobile, salle du drain | Aucun cycle de marche, capture ou chute |
| `ripley-hive-pulse-idle-right` V126 | Joueur d’inspection, trois salles ruche, M41A sélectionné, repos | M41A seul ; autre arme, mouvement, blessure, visée, tir et geste gardent leur rendu existant |

Le choix utilise les objets exacts de l’équipe et du monde courant. Le miroir horizontal existant est utilisé pour le côté gauche ; aucune image gauche distincte ni détail asymétrique filmé n’est revendiqué. La taille utile reste 66 pixels pour Newt et 101 pour Ripley. L’image de Ripley utilise un pivot sous les chaussures, distinct du centre de la boîte qui inclut son fusil.

Les autres variantes non sélectionnées restent indiquées : Bishop endommagé, Gorman blessé, Ripley au loader et l’ancienne référence Ripley ruche mains basses. La simple existence d’une référence ne fournit ni état de jeu ni chronologie.

Les états de référence et les essais de pannes sont détaillés dans [verification.json](verification.json). Le cadre, les sources de génération et le prompt sont séparés dans [references.md](references.md) et [prompts.json](prompts.json). Une génération et son intégration ne constituent pas une validation de fidélité 1:1.

Les 64 contrôles de costumes restent le reçu antérieur aux deux corrections finales des balises HTML. L’identité de tout le HTML hors ces deux valeurs est vérifiée par inversion exacte et comparaison SHA-256. Les 33 contrôles de directions ont ensuite été relancés avec les balises finales 126/126 ; [verification.json](verification.json) lie ce reçu au SHA du dériveur final.
