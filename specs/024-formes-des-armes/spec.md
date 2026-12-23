# Spec 024 : une forme par arme

Demande du propriétaire (2026-12-23, « continue ») : suite de la fidélité, après les chiffres (specs 022 et 023).

## Problème
130 armes du catalogue n'ont pas de planche. À l'armurerie, elles partageaient onze dessins de classe : un F90, un AUG et un fusil à pompe repliable se ressemblaient.

## Résultat attendu
- Chaque arme a son schéma, dessiné en Canvas (`src/weapon-shapes-v188.js`), sans image générée.
- Chaque forme indique sur quoi elle repose : `R` arme réelle, `F` famille connue, `S` fait lu dans une source puis complété, `P` proposition. Le registre est dans le code, jamais à l'écran du joueur.
- En mission, l'arme est tenue avec sa propre forme ; la prise, la bouche et la taille viennent de l'arme proche (spec 022). Les deux tourelles gardent l'image de l'arme proche. Les chiffres des armes, les prix et les sauvegardes ne changent pas.
- Boss : le blindage n'arrête jamais plus de 60 % d'un coup **[PROPOSÉ]**. Avec la Reine à 400 (660 comme boss), une arme légère demandait plus de trois minutes de tir.

## Limites
- Un schéma n'est pas la planche exacte : il suit la silhouette, pas le détail de l'accessoire de tournage.
- Sources lues : pages « Fireteam Elite 2 Weapons » et « Technical Manual » d'AVP Central ; extraits de recherche (Alien Anthology Wiki, IMFDB). IMFDB et le wiki AVP refusent la lecture automatique : non relus.
- Les silhouettes des armes réelles sont dessinées d'après leur architecture connue, sans plan coté.
