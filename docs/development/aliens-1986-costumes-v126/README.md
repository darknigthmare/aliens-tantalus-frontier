# Aliens (1986) — Costumes au repos V126

Deux consommateurs réels sont raccordés : la variante humide de Newt déjà conservée en V115, dans le drain, et une nouvelle pose de Ripley tenant le M41A dans trois salles d’inspection du retour à la ruche. Le catalogue passe de **169 à 170 PNG**. Les images historiques restent inchangées.

Newt doit être l’escorte exacte du registre natif, recrutée, vivante, indemne et au repos dans `v114-colony-drain`. Déplacement, route, action, transition de salle, blessure et autres profils gardent le rendu précédent. Le PNG ne représente ni la chute ni la capture historique de Newt.

Ripley doit être le vrai joueur d’une inspection de `v114-processor-gallery`, `v114-hive-cocoons` ou `v114-queen-nursery`, avec `pulse` effectivement sélectionné, sans déplacement, visée, tir, recharge, blessure ou geste. La nouvelle image contient son M41A : `heldWeapon:true` évite un doublon. Une autre arme conserve intégralement sa présentation existante. La variante source `ripley-hive-rescue`, mains basses, reste au catalogue et n’est pas faussement présentée comme une pose armée.

Le hook remplace seulement le choix d’image du corps dans la copie dérivée du rendu V116. Le fichier historique V116, la simulation V114, les gardes Hicks V124, le soudeur et la balise V125 restent inchangés. Un PNG absent, en cours de chargement, en erreur ou de dimensions incorrectes retourne au même dessin que le dérivé sans V126.

## Vérification

Les six tests Node passent ; les seize fixtures passent dans quatre contextes Chromium, soit 64 contrôles : normal, Newt indisponible, Ripley indisponible et dimensions volontairement invalides. Les régressions V124 et V125 passent leurs six tests Node chacune ; les QA antérieures V125 et V123 passent respectivement 21 et 33 contrôles. Le reçu final consigne les résultats réellement obtenus, les sources et les limites dans [verification.json](verification.json). Les 64 contrôles V126 précèdent la correction finale des deux balises d’identité HTML (extension/assets : 125/124 → 126/126). Ils ne sont pas présentés comme une nouvelle exécution après cette correction. La remise littérale de ces deux balises reproduit le SHA du HTML antérieur, registre embarqué et corps de rendu compris. Les 33 contrôles de directions ont été réellement relancés sur le dériveur final `3351ee5752fb9ace47f43649a7b8e0ca0cd836c7735bb63b514939cc91163c3f` et passent.

La fixture Newt ouvre le vrai sas et effectue le transfert infirmerie → drain, un suivi puis l’ordre de garde ; une autre effectue le retour. Les positions initiales de l’équipe et des parasites sont préparées. Les HP bas de Newt et Hicks sont des états initiaux déclarés. La récupération et la sélection du M240 utilisent les commandes natives ; son changement de salle d’inspection est préparé explicitement. Les captures n’attestent pas un parcours complet de campagne.

**Aucun cycle complet ni fidélité film 1:1 n’est certifié.** Les scènes de sauvetage et de duel au loader restent à construire. Bishop endommagé, Gorman blessé et Ripley loader restent exclus du raccord automatique en l’absence de consommateur chronologique correspondant.

[Galerie](index.html) · [Bible complète](bible.json) · [Manifeste](manifest.json) · [Références](references.md) · [Raccords](binding-ledger.json) · [Prompt](prompts.json).
