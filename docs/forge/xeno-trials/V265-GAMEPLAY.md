# Xeno Trials V265 · Synthétiques

## Se servir des lecteurs

Depuis une pause de combat ou de relecture, ouvrir **Commandes → Décomposer un coup → Comparer**. Sélectionner le modèle principal et les deux coups. Les deux fenêtres partent en même temps. Chaque ligne reprend les durées de préparation, de phase active et de récupération de son combattant. Les boutons des trois phases avancent le curseur au début de la phase du premier coup. Les deux lecteurs acceptent le ralenti, la lecture en boucle et le déplacement manuel.

« Actif en premier » compare les débuts des fenêtres actives. « Prêt en premier » compare les fins de récupération. Un combattant prêt conserve son dernier dessin avec l’indication « Prêt ». Le positionnement, les collisions, la garde, les projectiles et les interruptions peuvent modifier le résultat en combat. Les tailles sont ajustées à chaque fenêtre pour étudier le mouvement.

Dans le **Banc libre**, prendre le partenaire comme acteur principal pour choisir son coup comme riposte. Le second lecteur reste consultatif. Fermer la fiche arrête le lecteur et libère les deux canevas. Aucun réglage de cette fiche ne modifie une sauvegarde ou le temps de relecture.

## Registre de combat

Les 19 modèles de synthétiques sans trio en V264 obtiennent chacun quatre attaques et une garde. Chaque coup possède un dessin de préparation, de contact et de récupération. Les 228 dessins d’attaque et les 19 gardes portent les synthétiques à 41 séries sur 41. Les quatre coups de base sont illustrés pour 99 variantes sur 203 au total. Les 416 coups des 104 autres variantes conservent leur fiche de durées avec la pose de référence. Ce décompte ne couvre ni les autres techniques ni les séquences de présentation.

Les sources sont les sprites du projet V95, V97, V99, V106, V112, V113 et V116. Les identifiants, éditions, empreintes des modèles, découpes, appuis et hauteurs de référence sont enregistrés dans `src/xeno-trials-painted-atlas-v265.js`. Les nouvelles illustrations sont des adaptations des références fournies. La ressemblance exacte avec les œuvres d’origine reste à évaluer.

## Contrôles

- `npm run test:trials:v265` vérifie les fichiers et les découpes, les appuis, les deux orientations, les touches locales, les phases, le retour à la référence si la texture manque, les chronologies et le rapport. Les duels Node utilisent un canevas instrumenté, une horloge contrôlée et les dimensions des PNG du dépôt. La perte volontaire de la planche de coups lourds permet de comparer les trajectoires avec et sans dessin.
- `node scripts/xeno-trials-completion-v265.mjs --html` génère le suivi filtrable. Sans option, la commande écrit les mêmes données en JSON.
- Le jeu principal et la version autonome utilisent le même registre. Vérifier les deux distributions, le cache hors ligne et la réouverture d’un tournoi V264. Les commandes sont dans le menu de pause.
