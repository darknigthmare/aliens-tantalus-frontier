# Aliens (1986) — Défaites jouables V127

Deux PNG natifs représentent Hicks et Hudson vaincus au sol, sans blessure graphique. Ils complètent un état du jeu déjà réel : après la perte d’un équipier, l’opération échoue et se met en pause. Le catalogue passe de **170 à 172 images**. **Ces postures sont des adaptations du jeu, pas des morts filmées ni une modification du canon.** Le costume utilise les références locales examinées ; sa fidélité film 1:1 n’est pas certifiée.

## Admission et présentation

Le corps exige l’objet exact de l’équipe et du monde courant, un Marine Hicks ou Hudson recruté, `hp:0`, `alive:false`, `phase:dead`, une opération en échec et en pause dans ses salles admises. Aucun vivant, blessé en couverture, autre identité ou chapitre d’inspection ne passe cette garde. Les armes et les ordres restent dans leur registre natif. Aucun fusil, objet lâché ou effet de blessure n’est ajouté au corps.

La référence debout doit aussi être effectivement décodée. Elle fournit l’échelle naturelle : le corps horizontal conserve une longueur proche de la hauteur debout, plutôt qu’une hauteur artificielle de 101 pixels. Le miroir horizontal suit la direction native. Les pieds et le point de contact utilisent les bornes alpha mesurées ; le dessin ne déplace ni les acteurs ni leur collision. L’ordre de profondeur reste celui du renderer historique.

Le panneau d’échec natif cachait tout le jeu. Le hook dérivé maintient désormais `#play` visible seulement pour ces deux défaites admises, avec les mêmes actions dans un panneau compact. Les autres échecs conservent leur panneau précédent. Menu, reprise et chargement nettoient la classe de présentation. Aucun état de jeu, score ou progression n’est ajouté. Un chargement d’image terminé après la pause redessine le dernier contexte de défaite admissible sans avancer le temps.

Un PNG absent, défaillant ou de dimensions incorrectes garde le rendu de secours historique. L’indisponibilité de la référence debout fait aussi refuser le nouveau corps. Les sources V114, les images précédentes et les gardes V124–V126 restent inchangées.

## Vérification et limites

Les six tests V127 et les dix-huit tests antérieurs V124–V126 passent (24/24). Les 350 contrôles de présentation et la comparaison exacte de l’application dérivée passent aussi. La QA complète valide 45 rendus préparés et quatre parcours natifs ; la galerie comparative charge ses quatre PNG sur grand écran et téléphone sans débordement. L’alias global Aliens reste explicitement **non couvert avant le gel de la table de sources PASS4 par le propriétaire du contrôle partagé** ; son essai préparatoire est conservé séparément.

[verification.json](verification.json) sépare les tests Node, les rendus préparés et les parcours du vrai HTML dérivé, y compris le téléphone. Les positions et HP14 initiaux sont déclarés ; la frappe Warrior produit ensuite les HP0, la phase morte, l’échec et la pause par les fonctions natives. Les parcours utilisent l’import de fichier, le checkpoint, les boutons et les RAF de l’application. Ce protocole ne constitue pas un parcours complet de campagne.

Les deux images restent des poses statiques. Les cycles de chute, les transitions, les autres personnages sans sprite de défaite, les scènes historiques, les décors et la campagne restent ouverts. Le miroir ne certifie pas les détails asymétriques des accessoires.

[Galerie comparative](index.html) · [Bible complète](bible.json) · [Bible lisible](bible.md) · [Manifeste](manifest.json) · [Références](references.md) · [Raccords](binding-ledger.json) · [Prompts](prompts.json).
