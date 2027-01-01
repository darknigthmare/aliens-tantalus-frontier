# Voisinage stellaire · SPEE V226

Le module `src/spee/game/nearby-stars.mjs` propose 149 étoiles choisies entre 4,244 et 99,635 années-lumière. Cent hébergent au total 209 exoplanètes retenues dans cette sélection. Les objets ont 358 identifiants distincts. Le Soleil appartient à [Sol](V226_SOL_ET_CARTOGRAPHIE.md). Cette sélection couvre les points de repère de la bible et des systèmes proches utiles à l'exploration. Elle ne constitue pas un relevé exhaustif de cette sphère.

## Lecture du catalogue

- `NEARBY_STARS` est une liste immuable, classée par distance. `nearbyStar(id)` donne une entrée ou `null`.
- Chaque étoile inclut l'identifiant stable, les noms français, anglais et de catalogue, un type spectral, les températures en K, masse en kg et rayon en mètres, puis `planets`. Les coordonnées `x,y,z` sont des **années-lumière** héliocentriques. Une année-lumière vaut 9 460 730 472 580 800 m.
- `stellarCoordinates(ra,dec,distanceLy)` passe de l'ascension droite et de la déclinaison en radians à l'écliptique moyenne J2000 de Sol. Le nord écliptique correspond à +Y et l'équinoxe à +Z. L'obliquité retenue est 84 381,412 secondes d'arc.
- La distance provient de la parallaxe en millisecondes d'arc, avec d en parsecs égal à 1 000 / parallaxe. Les positions équatoriales du relevé HWO sont données pour J2000. Les directions TICv8 associées à Gaia DR2 ont été ramenées de 2015,5 à 2000 par le mouvement propre, en divisant la composante d'ascension droite par le cosinus de la déclinaison. Le catalogue des 10 pc utilise ses époques individuelles. La vitesse radiale, les corrections de perspective et les orbites stellaires n'interviennent pas. C'est un repère de navigation fixe, y compris en 2183.
- Les étoiles doubles conservent leurs identifiants même lorsqu'elles tombent dans la même cellule de la carte. Pour Alpha du Centaure A et B, la distance issue de la parallaxe commune est la même, les directions diffèrent. Les deux étoiles BL Ceti et UV Ceti emploient la moyenne des deux parallaxes du relevé des 10 pc. Leur distance mutuelle exacte reste incertaine.
- Une planète possède entre autres `parentId`, `radiusM`, `massKg`, `orbitM` pour le demi-grand axe, `periodS`, `eccentricity`, `gravity`, `massMethod`, `minimumMass` et `discoveryYear`. Les facteurs de conversion sont l'UA exacte, le jour de 86 400 s, le rayon solaire nominal de 695 700 km et le rayon terrestre équatorial nominal de 6 378,1 km. Les masses de référence utilisent les GM de Sol.

| Repère | Identifiant | Distance en al | Planètes retenues |
| --- | --- | ---: | ---: |
| Proxima du Centaure | `proxima-centauri` | 4,244 | 2 |
| Alpha du Centaure A et B | `alpha-centauri-a`, `alpha-centauri-b` | 4,344 | 0 |
| Étoile de Barnard | `barnard` | 5,958 | 4 |
| Sirius | `sirius` | 8,601 | 0 |
| Epsilon Eridani | `epsilon-eridani` | 10,502 | 1 |
| Tau Ceti | `tau-ceti` | 11,912 | 0 |
| Zeta¹ Reticuli | `zeta1-reticuli` | 39,285 | 0 |
| Zeta² Reticuli | `zeta2-reticuli` | 39,267 | 0 |
| TRAPPIST-1 | `trappist-1` | 40,541 | 7 |

Les références narratives des versions V148, V159, V165, V166 et V172 restent distinctes de ces observations. La direction de Zeta² Reticuli vaut environ (−1,199, −37,446, 11,760) al en axes de Sol. Les cellules historiques des missions restent valables comme clés de jeu. Aucun lieu de fiction n'est décompté parmi les 209 planètes. Une sélection vide peut signifier une absence d'observation retenue ou une confirmation contestée. C'est le cas de Tau Ceti.

## Choix et incertitudes

Les données numériques de `nearby-observations.mjs` sont dérivées des catalogues et publications ci-dessous, consultés le 1er janvier 2027. La recherche a retenu une partie des hôtes proches et des systèmes à plusieurs planètes autour du Soleil, des hôtes remarquables jusqu'à 100 al et des étoiles brillantes ou de proximité. Les correspondances HWO et TIC utilisent les coordonnées ramenées à la même époque et les identifiants de catalogue. Les coordonnées particulières de GJ 273 et Gl 725 B reprennent le catalogue des 10 pc. HIP 54035 a permis de réunir GJ 411 et Lalande 21185 malgré leur divergence de distance dans les tables.

Les entrées `pl_controv_flag` et les valeurs indiquant une borne du rayon, de la masse, de la période ou du demi-grand axe ont été écartées. Les objets sans ces paramètres et ceux dépassant 4 110 masses terrestres sont également écartés. Les effets de l'inclinaison, de la phase orbitale, de l'atmosphère ou du terrain d'un monde généré restent des choix de simulation.

- Sur 209 planètes, 124 masses sont des minima de vitesse radiale, 80 des masses de catalogue, quatre des corrections par l'inclinaison et une une inférence masse–rayon. Le champ `minimumMass` distingue les premières. Les gravités héritent de l'incertitude sur la masse et le rayon.
- L'archive calcule 158 rayons. Les 25 excentricités sans valeur exploitable sont remplacées par zéro. `estimates` liste les champs concernés. Le catalogue composite peut combiner les solutions de plusieurs équipes, d'où les écarts entre demi-grand axe, période et masse stellaire. Le test vérifie que le rapport à la troisième loi de Kepler reste compris entre 0,80 et 1,23 dans la sélection.
- Les masses et rayons stellaires HWO sont identifiés comme estimations. Pour GJ 667 C le rayon découle de log₁₀(L/L☉) = −1,863 et de la température par Stefan-Boltzmann. Pour Procyon, le rayon est déduit du diamètre angulaire de 5,404 mas. Pour Véga et Altaïr, un rayon sphérique de même volume est dérivé des rayons polaire et équatorial. La température d'Altaïr est une moyenne indicative des températures polaire et équatoriale.
- `sourceRef` désigne la table et l'objet, `sourceRefs` les publications par grandeur. Les identifiants bibliographiques ADS sont consultables sur [NASA ADS](https://ui.adsabs.harvard.edu/). Les références internes `derived` désignent une valeur calculée. Le code `PM13` renvoie à un étalon de type spectral. Les tableaux embarqués ne contiennent ni code de catalogue ni illustration externe.

## Sources et crédits

| Repère | Publication ou service |
| --- | --- |
| NEA13 | [NASA Exoplanet Archive, Planetary Systems Composite Parameters](https://doi.org/10.26133/NEA13), table `pscomppars` interrogée par [TAP](https://exoplanetarchive.ipac.caltech.edu/docs/TAP/usingTAP.html), [méthode de calcul](https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html). |
| NEA39 | [NASA Exoplanet Archive, HWO ExEP Precursor Science Stars](https://doi.org/10.26133/NEA39), table `DI_STARS_EXEP`. |
| 10PC | Reylé et al., 2021, A&A 650, A201, [The 10 pc sample, révision 2](https://gucds.inaf.it/GCNS/The10pcSample/v2/). Les parallaxes et mouvements propres citent notamment Hipparcos et Gaia. [Crédits Gaia ESA/DPAC](https://www.cosmos.esa.int/web/gaia-users/credits). |
| PM13 | [Pecaut et Mamajek, 2013, échelle des naines mise à jour par E. Mamajek](https://www.pas.rochester.edu/~emamajek/EEM_dwarf_UBVIJHK_colors_Teff.txt) pour les ordres de grandeur de Wolf 359, Ross 154, Ross 248, et les températures de BL et UV Ceti. |
| Étoiles proches et brillantes | [Sirius](https://doi.org/10.3847/1538-4357/aa6af8), [Procyon](https://doi.org/10.1088/0004-637X/813/2/106) et [son diamètre](https://doi.org/10.1086/452622), [Véga](https://doi.org/10.1088/2041-8205/761/1/L3), [Altaïr](https://doi.org/10.1126/science.1143205), [Fomalhaut](https://arxiv.org/abs/1206.6353) et [GJ 65 AB](https://doi.org/10.1093/mnras/stx1482). |

Référence générale de l'archive, [Christiansen et al., 2025](https://doi.org/10.3847/PSJ/ade3c2). Mention demandée par [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu/docs/acknowledge.html).

> This research has made use of the NASA Exoplanet Archive, which is operated by the California Institute of Technology, under contract with the National Aeronautics and Space Administration under the Exoplanet Exploration Program.

## Vérification

`node scripts/verify-spee-nearby-stars-v226.mjs` couvre les 358 identifiants et références, les 149 distances et parallaxes, la coïncidence du pôle avec celui de Sol, les directions indépendantes de neuf étoiles, les paires proches, les 209 orbites, les minima et les valeurs estimées. Les quatre groupes de tests passent sans réseau.
