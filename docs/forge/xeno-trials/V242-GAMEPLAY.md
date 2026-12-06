# Xeno Trials V242 — états dessinés et références d’édition

Base publiée : `2807d436fab5daf3eb256d8ca799ad36b9be933c`. Le [backlog](backlog-v242.json) et la [couverture](combat-guide-coverage-v242.json) conservent trois sources, 66 exigences, 68 sections, 640 unités de revue et 8 616 ancres historiques. Le roster reste à 202 modèles, 131 arènes et 22 routes/88 chapitres ; 180 modèles restent sans route dédiée. La Bible reste partielle.

## Les seize atlas

**64 nouveaux dessins dans 16 PNG sont produits et admis par les registres source**, pour 16 identités existantes : 25 phases d’attaque, 31 présentations et huit gardes. Huit acteurs reçoivent un triplet d’attaque native et une pose supplémentaire ; huit autres reçoivent sélection, introduction, victoire et garde. L’intégration aux fonctions de rendu est distincte des tests natifs et de la recette finale des distributions.

| Identité existante | Quatre dessins absents après V241 |
| --- | --- |
| Smasher | attaque basse : préparation ; attaque basse : contact ; attaque basse : récupération ; sélection |
| Chrysalis | attaque basse : préparation ; attaque basse : contact ; attaque basse : récupération ; sélection |
| Burster | attaque basse : préparation ; attaque basse : contact ; attaque basse : récupération ; sélection |
| Boiler | sélection ; introduction ; victoire ; garde |
| Stalker — arcade | légère : préparation ; légère : contact ; légère : récupération ; sélection |
| Pathogen Blight | légère : préparation ; légère : contact ; légère : récupération ; anti-air : contact |
| Gorilla Alien | attaque basse : préparation ; attaque basse : contact ; attaque basse : récupération ; sélection |
| Rhino Alien | attaque basse : préparation ; attaque basse : contact ; attaque basse : récupération ; sélection |
| Synth Incinerator | sélection ; introduction ; victoire ; garde |
| Synth Detonator | sélection ; introduction ; victoire ; garde |
| Synth Containment | sélection ; introduction ; victoire ; garde |
| Working Joe — unité standard — Altered | sélection ; introduction ; victoire ; garde |
| Engineer — Combinaison biologique — Altered | légère : préparation ; légère : contact ; légère : récupération ; sélection |
| Weyland-Yutani Commando — Altered — adaptation | sélection ; introduction ; victoire ; garde |
| Guardian — Darwin Era — adaptation | sélection ; introduction ; victoire ; garde |
| Cultiste Darwin Era | sélection ; introduction ; victoire ; garde |

Les gestes utilisent les actions natives `light`, `low` ou `anti-air`, leurs âges de préparation/contact/récupération et les véritables états de garde et de présentation. Aucun nouveau pouvoir, modèle, équipement jouable ou règle de dégâts n’est ajouté. Les atlas conservent leurs octets ; les cellules source, limites alpha locales, pivots sur les appuis et stature commune sont mesurés, sans supposer une grille égale.

## Références et limites

Smasher et Chrysalis utilisent les neutres corrigés V92/V93 de Capcom ; Gorilla et Rhino gardent leurs éditions NECA hommage Kenner et leur sens source. Les synthétiques distinguent AFE 2021 du Working Joe standard d’Isolation 2014. Les humanoïdes relient le biosuit de Prometheus 2012 aux références de production, et les trois figures Dark Descent 2023 aux planches primaires de Raymond Sébastien. Le Cultiste correspond à la figure en haut à droite de la planche Fanatics02 ; Guardian reste une adaptation existante plus musclée et détaillée que le concept final. Les identités et ces écarts restent documentés ; aucune génération ne certifie une fidélité globale 1:1, et `canonExact:false` reste exigé.

Le Sniper V94 au pistolet, la reconstruction terrestre de chair-suit et les modèles utilisateur open-suit/APE ne sont pas étendus sous une fausse étiquette canonique. Les refus Big Chap, Scorched, Deacon, Predalien AVPR, Queen, Grid, Specimen Six/lignée et Warrior ne sont jamais retentés. Crusher ACM a reçu un refus V242 sans PNG ni nouvel essai ; Smasher est une identité indépendante existante. Les anciens dessins réussis restent actifs.

## Comptage et recette

La même matrice principale passe de 8 580 à **8 516 cases sans dessin** après admission des 64 nouvelles clés : 7 923 côté roster historique et 593 côté recherche, avec le chevauchement dédupliqué. Aucune de ces 64 clés ne remplace un dessin déjà présent. Ce compteur décrit des phases logiques ; il ne compte ni les fichiers PNG ni des animations complètes. Un rig qui transforme les pixels du neutre reste un secours animé.

Les six nouveaux fichiers de tests passent **75/75 cas ciblés** ; sept suites existantes passent séparément 86/86 régressions ciblées, déjà incluses dans le périmètre ancien. Le groupe natif contient 239 fichiers et attend **3 746 cas** (3 671 + 75), sans addition des réexécutions ; les 61 contrôles de digest attendus sont inclus dans les 252 historiques attendus. Les réexécutions ciblées ne s’additionnent pas. Aucun résultat Node, navigateur, construction ou hors connexion de V241 n’accepte V242.

Un probe exploratoire autonome en source passe **155 contrôles**, avec 43 captures : 12 dessins de Rhino, Blight et Guardian sont observés dans chaque format. Rhino conserve le vrai miroir de sa source tournée à gauche ; les sélections sont entièrement visibles après défilement natif et leurs Canvas sont capturés. Ce probe ne revendique aucun contact anti-air réussi et ne remplace pas les six configurations finales des distributions. Le contrôle d’admission source doit être positif avant le gel et le signal READY. La recette finale demandera un commit propre nommé, deux distributions fraîchement construites, les six configurations campagne/autonome à 1440×1050, 390×844 et 844×390, puis une reprise hors connexion fraîche. Les sélections devront réellement montrer leur Canvas dans le viewport, après défilement natif si nécessaire ; les commandes seront vérifiées à travers tous les ancêtres de clipping.

Les fixtures initiales de propriété seront construites par les fabriques officielles et importées par les commandes de sauvegarde du jeu. Elles gardent les compteurs économiques neutres ; ce ne sont ni une progression gagnée, ni des exports natifs, ni une preuve d’acquisition économique. Les combats conservent leurs véritables PV, positions, jauges, événements et résultats. Les autres animations, variantes, prises, finitions, relations, routes, exploration et services de la Bible restent ouverts. Les documents et outils de suivi restent exclus des distributions.
