# Xeno Trials V241 — nouvelles images des états natifs

Base publiée : `b046c318df0173c312e071d8c6ebcd4d3c53eea2`. Le [backlog](backlog-v241.json) et la [couverture](combat-guide-coverage-v241.json) conservent trois sources, 66 exigences, 68 sections, 640 unités de revue et 8 616 ancres historiques. Le roster reste à 202 modèles, avec 131 arènes et 22 routes/88 chapitres ; 180 modèles n’ont pas de route dédiée. La Bible reste partielle.

## Lot intégré

Les **48 dessins sont produits, mesurés, admis et intégrés dans 12 PNG pour 12 identités existantes** : 24 présentations, 19 phases d’attaque et cinq gardes. Les registres et les tests natifs ciblés valident le raccordement aux états du moteur ; l’observation finale sur les distributions construites reste à obtenir. Ces états de production et de recette sont suivis séparément.

| Identité et édition | Quatre dessins absents après V240 |
| --- | --- |
| Razor Claws · Capcom | sélection ; introduction ; victoire ; garde |
| Runner · Alien 3 | attaque basse : préparation ; attaque basse : contact ; attaque basse : récupération ; anti-air : contact |
| Royal Guard · Capcom | sélection ; introduction ; victoire ; garde |
| Ravager · Extinction | sélection ; introduction ; victoire ; attaque basse : contact |
| Synthétique de combat blindé · projet | sélection ; introduction ; victoire ; garde |
| Synth Guard · AFE | sélection ; introduction ; victoire ; attaque basse : préparation |
| Synth Trooper · AFE | sélection ; introduction ; victoire ; attaque basse : préparation |
| Synth Heavy · AFE | sélection ; introduction ; victoire ; garde |
| Neomorph adulte · Covenant | attaque basse : préparation ; attaque basse : contact ; attaque basse : récupération ; anti-air : contact |
| Prowler · AFE | attaque basse : préparation ; attaque basse : contact ; attaque basse : récupération ; anti-air : contact |
| Spitter · ACM | attaque basse : préparation ; attaque basse : contact ; attaque basse : récupération ; anti-air : contact |
| Pathogen Blight · AFE Pathogen | sélection ; introduction ; victoire ; garde |

Les attaques basses utilisent les phases natives de `low`, distinctes de la posture accroupie. Le contact anti-air utilise `anti-air` ; les gardes et présentations suivent aussi leurs véritables états du moteur. Les nouveaux dessins n’accordent aucune capacité et ne remplacent pas les autres éditions du personnage. Le contrat conserve le PNG complet, sa cellule source, les limites alpha locales, les appuis et une stature commune au personnage. Deux cellules du Runner ont une pointe de queue située 9 à 11 pixels source sous les orteils, soit environ trois à quatre pixels dans la scène : leurs pivots restent sur les pieds. Le registre admet cette extension mesurée de queue pour ces seules cellules, avec une limite de 12 pixels source ; il ne descend pas artificiellement les appuis et ne modifie aucun pixel du PNG.

## Références et refus

Chaque registre doit associer le dessin à son identifiant, sa variante, son PNG source et l’édition franchise concernée. Les PNG existants du projet servent de références de continuité ; ils ne certifient pas la fidélité de tous leurs détails à l’œuvre. Les images restent `canonExact:false` tant qu’une comparaison documentée ne justifie pas autre chose.

Les refus Big Chap, Scorched, Deacon, Predalien AVPR, Queen, Grid et Specimen Six/lignée restent définitifs pour cette continuation. Un nouvel appel Warrior V241 a été refusé sans produire de PNG ; il ne sera pas retenté. Ses images V240 réussies restent en place. Razor Claws est un remplacement indépendant déjà présent au roster. Le modèle olive du Praetorian de MIRE n’appartient pas au lot et reste documenté comme une adaptation du projet.

## Comptage et recette

L’inventaire après V240 mesure 8 628 cases principales sans dessin, sur la même matrice explicite d’identités, variantes et phases : 8 023 côté roster historique et 605 côté recherche, avec le chevauchement dédupliqué. Les 48 clés ajoutées étaient réellement absentes dans cette matrice ; leur admission porte le total à 8 580 (7 983 côté roster et 597 côté recherche). Le compteur historique 7 733 ne désigne pas des fichiers PNG. Un rig qui transforme l’image du neutre est un secours animé, pas un nouveau dessin.

La recette V241 utilisera des fixtures initiales déclarées issues des fabriques de sauvegarde officielles, avec les identités du lot et les modèles de départ, puis un import par les commandes de fichier du jeu. Elles ne sont ni une progression gagnée ni des exports natifs ; aucune nouvelle validation de l’acquisition économique n’en découle. Les combats conserveront leurs véritables PV, positions, ressources, événements et résultats.

Un probe exploratoire autonome en source observe 12 dessins du lot sur Runner, Synth Guard et Blight, aux trois formats : 155 contrôles, 40 captures et trois coutures distinctes entre préparation V241 et contact V240 sur la même attaque native. Les silhouettes, appuis et commandes passent les contrôles de clipping et de hit-test ; aucun contact anti-air réussi n’est revendiqué par ce probe. Cette observation ne remplace pas la recette complète des distributions. Elle précède un retrait de métadonnée technique : les 48 définitions de cellules et tous les PNG restent strictement identiques ; les versions de source et cette limite sont consignées séparément.

Les cinq nouveaux fichiers de tests passent 60/60 cas ciblés en source ; le groupe natif de 233 fichiers attend donc 3 671 cas, sans ajouter les réexécutions ciblées. Le gel et les résultats sur commit propre restent distincts : l’audit de continuation, les deux distributions, leurs octets et les parcours campagne/autonome aux formats 1440×1050, 390×844 et 844×390 devront fournir des preuves fraîches sur un commit propre nommé. Les anciens résultats V240 restent historiques. Les 59 contrôles de digest attendus font partie des 250 historiques attendus ; ils ne s’additionnent pas une seconde fois. Aucun résultat final V241 n’est encore annoncé.

Les contrôles devront lire les silhouettes entières, les pieds, les proportions, la caméra, les bonnes identités et les commandes à travers tous les ancêtres de clipping. Les introductions et victoires seront observées avant le vrai clic **Passer**. Les autres animations, prises, finitions, variantes, routes, exploration et services de la Bible restent ouverts. Ces documents et leurs outils restent exclus des distributions du jeu.
