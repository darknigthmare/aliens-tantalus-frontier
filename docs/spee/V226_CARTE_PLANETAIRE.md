# SPEE V226 · Carte de surface

## Utilisation

Le nord géographique est en haut. La longitude croît vers l'est, à droite. En pilotage, le lacet positif tourne vers l'ouest. Une flèche menthe représente l'orientation de l'appareil. Le trait bleu continu montre les 512 derniers points du trajet fourni. Le trait jaune interrompu montre le plus court chemin sur la sphère jusqu'au point demandé. Il passe à l'orange si ce point est refusé. Ce trait donne un cap de navigation. Un vol avec correction d'altitude ou évitement peut suivre une trajectoire différente.

Le losange doré repère le point retenu. Un losange orange barré indique une évaluation défavorable renvoyée par le pilote. Le viseur blanc montre le point survolé. Le cartouche au bas de la carte reprend le symbole du viseur, de l'objectif ou de l'appareil, puis les coordonnées et la hauteur du terrain en mètres. Pour une étendue d'eau, il indique EAU ou WATER. Les géantes et les étoiles n'ont aucune indication de sol. L'échelle horizontale en bas à droite vaut à la latitude du centre.

- Cliquer ou toucher brièvement positionne le point. Une sélection reste soumise au calcul de pente et aux sondes du train d'atterrissage.
- Faire glisser déplace la carte. La molette ou le pincement à deux doigts change l'échelle autour du geste. L'arrêt brutal d'un geste ne sélectionne aucun point.
- Les flèches déplacent le viseur sur la carte active. Maj affine le déplacement au pixel. Entrée ou Espace confirme le point. Les touches + et − changent l'échelle. Origine ramène le viseur sur l'appareil.
- Le Soleil indique son point sous-solaire. La moitié nocturne reste lisible et les lumières de la Terre utilisent l'image nocturne V223.

Les carrés représentent les villes. Les fanions désignent les sites historiques de la Lune et de Mars. Des pictogrammes distincts indiquent les implantations, forts, relais, observatoires, points de recherche et épaves. La carte partage le catalogue `outposts(body)` et ses noms français et anglais. Les points majeurs passent en premier. Les étiquettes qui se chevaucheraient disparaissent jusqu'au prochain rapprochement. L'affichage d'un nom ne lance aucune recherche d'aire praticable autour du site.

## Interface

`tools/spee-preview/surface-chart.mjs` expose `createSurfaceChart(canvas,{onSelect,fr})`. Son conteneur pilote la largeur CSS et fixe le rapport 2:1. L'instance fournit les méthodes suivantes.

| Méthode | Effet |
|---|---|
| `update({body,lat,lon,yaw,target,history,sun,quality})` | Met à jour l'observateur. Les angles sont en radians. Les points utilisent `{lat,lon}`. Le refus arrive par `target.ok === false`. Le Soleil et la cible peuvent être absents. |
| `center(lat,lon)` | Centre le cadre et conserve une ancre pour le prochain zoom. Les pôles délimitent le cadre vertical. |
| `zoom(factor)` | Ajuste le grossissement en respectant les bornes du corps. |
| `status()` | Donne le centre, le grossissement, la taille CSS et les indicateurs `measured`, `ready` et `closed`. |
| `dispose()` | Annule la préparation en cours, libère les captures tactiles, les événements, les couches temporaires et restaure les attributs du canevas. |

Le rappel `onSelect({lat,lon})` reçoit le point sous le curseur sans arrondi d'affichage. Le jeu garde l'autorité sur les destinations et sur le déclenchement de l'approche.

## Rendu et limites

- La projection équirectangulaire déroule le méridien de changement de date sans relier artificiellement les côtés opposés du planisphère. Le dessin est déformé aux hautes latitudes, comme le reste de cette projection.
- `surface-raster.mjs` emploie les mêmes échantillons de relief, couleurs et masque côtier que le terrain. Sur Terre, les sources sont les atlas V223 et le relief local actif décrits dans [Sol et cartographie](V226_SOL_ET_CARTOGRAPHIE.md). Hors atlas, les altitudes et les couleurs proviennent du générateur du jeu. La position historique d'un véhicule martien n'implique donc aucune mesure réelle du sol de Mars.
- Le relief ombré est une aide à la lecture. La lumière simulée module la luminosité de la carte mais le modelé du terrain utilise un éclairage graphique constant. Le zoom maximal dépend du rayon. L'agrandissement au-delà du pas des données ne fournit aucun détail mesuré supplémentaire.
- Un premier aperçu de 96 × 48 échantillons précède les bandes de calcul progressives. Le budget visé est de 4 ms de préparation par image, avec fin de la rangée déjà démarrée. Le fond précédent se reprojette pendant un déplacement. Le changement de corps ou de révision du terrain l'invalide. En qualité 2, le plafond est de 1 024 × 512 pour un atlas et de 640 × 320 pour un terrain procédural. Les symboles restent tracés à la résolution de l'écran.
- L'instance ne demande aucune tuile réseau. La sélection du [relief fin](V226_RELIEF_VOL.md) passe par la commande du vol. Un cadre menthe en tirets apparaît lorsque la grille est assez grande à l'écran. Dans ce cadre, le cartouche ajoute MNT en français ou DEM en anglais. Le cadre comprend les bords de raccord progressif à l'atlas.

## Contrôles effectués

Avec Vite à la racine de `tools/spee-preview`, Chromium et Playwright disponibles, lancer `node tools/spee-preview/verify-surface-chart.mjs <dossier-de-captures>`. Les variables facultatives sont `BASE_URL`, `CHROMIUM` et `PLAYWRIGHT_MODULE`.

Le banc Chromium a validé huit captures à 650 et 320 pixels de largeur. Il charge les vraies images V223 et contrôle les quatre caps par les pixels de la pointe de la flèche. Il vérifie une sélection en mer et la croix orange, le passage du méridien, le zoom centré sur le pointeur, les flèches du clavier, l'annulation d'un geste, le changement de planète sous capture, le toucher, le pincement, la traduction et la désactivation du canevas. La grille de test locale près de Paris est synthétique afin de vérifier l'invalidation à ×18 000 sans dépendre d'un serveur. Les captures Terre, Mars et Jupiter utilisent les données normales du jeu. Le banc contrôle le composant seul, indépendamment de la mise en page de la passerelle.
