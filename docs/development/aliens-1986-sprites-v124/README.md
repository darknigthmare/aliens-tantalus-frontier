# Aliens (1986) — Trois états visuels V124

Le catalogue passe de 166 à 169 images : Facehugger en bond d’attaque, Facehugger vaincu et Hicks blessé au repos. Chaque PNG est une nouvelle génération native depuis le sprite correspondant déjà présent. Les pixels et l’alpha de sortie restent inchangés.

Les deux poses du Facehugger utilisent les priorités existantes V116 : mort avant attaque, puis marche et repos. Le supplément Hicks affiche la pose blessée pour Hicks vivant, au repos, avec 1 à 35 PV ; les déplacements, les acteurs sains, les autres personnages et les images indisponibles gardent leur rendu précédent. Aucun événement de blessure film, drapeau de campagne, dégât, collision, arme, route ou sauvegarde n’est ajouté. Le sprite blessé ne reçoit pas une arme flottante.

La pose de repos est refusée pendant une couverture, une visée, un tir ou sa récupération, un geste ciblant Hicks, un déplacement vers un poste, une réaction aux dégâts et un rechargement. Ces états conservent le rendu armé existant ; un Hicks blessé peut donc continuer à tirer avec son arme visible.

**Trois poses fixes ne constituent pas trois cycles animés. La fidélité exacte 1:1 au film reste non certifiée.** La pose Hicks conserve le costume du sprite local ; son pansement et son attitude sont une adaptation du projet, pas une reconstitution attestée du maquillage de tournage. Les sprites du Facehugger gardent les matières et l’anatomie du modèle local ; la pose de saut et la chute restent interprétées.

Les huit manifestes historiques, leurs166images, le chargeur et le renderer V116 restent inchangés. Le supplément a une liste fermée de trois fichiers, un module de présentation séparé et ses propres contrôles. Les PNG ont un maximum d’alpha 254 et de faibles franges translucides natives, conservées sans correction par script.

Les 20 PNG historiques perdus, 53 documents et 19 anciennes sources de poses restent ouverts : une génération ne restitue pas leurs octets. Les familles de terrain et les parcours absents restent ouverts. Les bibles antérieures ne sont pas réécrites.

[Galerie](index.html) · [Bible complète](bible.json) · [Manifeste](manifest.json) · [Références](references.md) · [Générations](generation-ledger.json) · [Vérifications](verification.json).

Validation initiale : 5 tests ciblés, 3 tests d’intégration du supplément, 350 contrôles de présentation et 18 états/comparaisons Chromium réussissent. Le correctif de sélection ajoute un sixième test ciblé : couverture et tir natifs de Hicks à 30 PV, puis retour au repos après levée de l’ordre et fin de récupération. Une opération du HTML dérivé démarre sans erreur JavaScript. Voir verification.json. Les fixtures et les échecs de chargement sont déclarés dans ce reçu ; aucune campagne complète ou recette humaine n’est déduite des contrôles de rendu.

Après revue indépendante du garde Hicks, les six tests ciblés réussissent. Une nouvelle recette Chromium contrôle 12 états normaux et 12 replis : préparation de couverture, récupération du tir et réaction aux dégâts conservent exactement les pixels du rendu armé existant et son M41A. Les poses blessées de repos utilisent explicitement un ordre de maintien, sans visée, temporisation de tir ni réaction active. Les preuves et empreintes de la recette initiale restent conservées séparément dans `verification.json`.
