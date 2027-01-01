# V226 · Pages de texture du terrain terrestre

## Usage

En vol libre autour de la Terre ou pendant une patrouille autorisée, la qualité moyenne ou haute et l’option **Matériaux** activent le cache sur un écran à pointeur fin compatible. Le changement de ce réglage reprend immédiatement le même maillage. Le niveau bas, les périphériques à pointeur grossier, un contexte insuffisant et la désactivation de l’option reprennent le matériau antérieur. L’adaptation de la qualité emprunte la régulation de temps d’image existante.

La surface et les contacts restent sous l’autorité du [terrain](V226_TERRAIN.md), de l’[atlas V223](V226_SOL_ET_CARTOGRAPHIE.md) et du [relief V224](V226_RELIEF_VOL.md). Le rendu conserve les masques de nuit et de terre et les canaux du littoral, les nuages, les ombres, les phares et les découpes de fouille. Les astres procéduraux conservent leurs couleurs et leur bruit compact. Seule la Terre possède dans cette version un atlas diurne de plusieurs mégapixels. Les échantillons proviennent du dépôt. Aucune nouvelle requête de données, dépendance ou clé de sauvegarde.

## Fonctionnement

- Le niveau 2 et les suivants restent présents en permanence. Une moyenne linéaire de 4 × 4 pixels de couleur sRGB constitue ce fond une fois par atlas. Les deux niveaux plus fins utilisent des pages de 128 × 128 texels avec un texel supplémentaire sur chaque bord. Le filtre bilinéaire traverse les frontières internes et l’antiméridien. Les lignes aux pôles se prolongent par leur dernière valeur.
- Les sommets, coins et milieux des tuiles effectivement retenues par les frustums de la caméra et des écrans secondaires donnent une estimation de la couverture. Le diamètre apparent, l’altitude, la courbure et la latitude déterminent la priorité des deux niveaux. Le retour de couverture se calcule sur CPU. Cela évite de relire une image du GPU à chaque tour.
- Le cap, la vitesse et les deux dernières positions en latitude et longitude permettent d’anticiper les prochaines pages. La longitude suit le trajet court. Un saut, une pause ou l’inversion du temps écartent la vitesse déduite. Les demandes visibles priment sur les anticipations. Une marge de priorité de 11 % favorise les pages déjà présentes. L’éviction choisit la plus ancienne des pages non retenues.
- En qualité haute, 88 emplacements partagés entre les deux niveaux et quatre nouveaux couples couleur / pente au maximum par mise à jour. En moyenne, 40 emplacements et deux couples. Dès 2,25 ms de préparation, le lot s’arrête après la page courante. Une seule page peut dépasser ce temps. Les deux tableaux GPU sont écrits par tranches, avant publication des adresses. Une confiance filtrée monte sur huit mises à jour. À côté d’une page manquante, l’échantillon rejoint le niveau plus grossier.
- Les pentes est et nord sont dérivées des mêmes altitudes positives et du même masque côtier que les contacts. Une page de normales comporte 64 × 64 points et une bordure. Le détail local facultatif utilise les 129 × 129 hauteurs de la grille de vol, son centre et ses espacements. La projection tangente respecte le repère mobile. La normale visuelle est interpolée avec celle du maillage afin d’éviter de compter deux fois la pente. La géométrie, le seuil de poser et les collisions ne changent pas.
- À la perte de contexte, les envois s’arrêtent. Au retour, la table repart vide, le fond reste utilisable et les pages reviennent dans le quota courant. Les anciennes cartes sont libérées à la sortie, à la révision du relief et au changement de niveau. Les trois images du globe restent la propriété du globe. Les matériaux généraux libèrent aussi leurs anciennes liaisons WebGL pour la texture neutre remplacée et les profils hors champ. Ce nettoyage conserve les données CPU des modèles.

## Vérifications

Dans le dépôt à partir de la révision `04fef333`, Three.js r180, Vite 7.2.2, WebGL2 Chromium sous ANGLE / SwiftShader. Les scripts de détection NextGen ont été lancés à la racine et sur le manifeste du lecteur. Le détecteur statique ignore les modules .mjs. La présence du code est contrôlée par les tests de scène et les appels WebGL observés.

```sh
node --test tools/spee-preview/verify-{planet-pages,material-layers,context-bindings}.mjs
node --test scripts/verify-spee-{planet-maps,terrain}-v226.mjs tools/spee-preview/verify-planet-{tiles,relay-views,weather,optics}.mjs
SPEE_PAGES=0 node tools/spee-preview/verify-planet-pages-browser.mjs /tmp/terrain-direct
SPEE_PAGES=1 node tools/spee-preview/verify-planet-pages-browser.mjs /tmp/terrain-pages
SPEE_CAPTURE_ONLY=1 node tools/spee-preview/verify-planet-pages-browser.mjs /tmp/terrain-photos
node tools/spee-preview/verify-planet-pages-game.mjs /tmp/terrain-vol
```

Le banc du terrain attend le serveur de développement Vite à l’adresse `BASE_URL` (par défaut http://127.0.0.1:5187/). Le dernier test fonctionne aussi avec le résultat compilé. Les variables `CHROMIUM` et `PLAYWRIGHT_MODULE` permettent de choisir l’exécutable et le module locaux. `SPEE_SOFTWARE=1` réduit la taille du dessin du dernier test.

### Mesures

Les 41 vérifications du terrain, cartes, optiques et météo ainsi que les 12 vérifications des matériaux, pages et liaisons de contexte ont réussi. Les tests incluent les bordures des deux niveaux, la prélecture, les évictions, la grille locale, les masques de terrain et les vues du rétroviseur et des casques. La référence a été capturée avant les branchements. L’essai couvre trois descentes et remontées à travers la ligne de date, soit 54 images synchronisées par lecture d’un pixel à 384 × 216. Douze cadrages fixes couvrent jour, nuit, entrée, océan, Alpes, pôle et les deux écritures de 180°. La différence absolue moyenne RGB par vue reste inférieure à 0,17 sur 255. Le 99e centile maximal est de 3 sur 255. Le plus grand écart local observé est de 8 sur 255 au pôle. La vue de l’océan et les deux images de l’antiméridien correspondent exactement à la référence.

| Allocation de textures du sol, mipmaps compris | Octets |
| --- | ---: |
| Référence haute | 50 419 030 |
| Cache haute, grille locale absente | 15 224 214 |
| Cache haute, grille locale active | 15 257 496 |
| Cache moyenne avec le même atlas source haute | 11 561 238 |
| Cache haute avec grille locale et trois textures du globe chargées ensemble | 115 920 796 |

Ces valeurs donnent les octets logiques des formats téléversés. Elles excluent alignement du pilote, compression interne éventuelle, maillages, éclairage, cibles intermédiaires et images décodées par le navigateur. Les trois textures du globe totalisent à elles seules 100 663 300 octets, en supposant quatre octets par pixel. Le banc force leur présence simultanée par initialisation et vérifie que le compteur Three augmente de trois. En mémoire CPU, l’atlas de terrain haute résolution occupe toujours 41 943 040 octets. S’y ajoutent le fond réduit de 2 097 152 octets et les tableaux du cache de 6 748 224 octets, plus 33 282 octets avec grille locale. Ces tableaux ont une taille bornée.

Durées médiane, 95e et 99e centiles en millisecondes sur ce banc logiciel chargé en parallèle.

| Mesure | Médiane | P95 | P99 |
| --- | ---: | ---: | ---: |
| Image synchronisée, référence | 307,7 | 932,6 | 1 106,4 |
| Image synchronisée avec pages | 155,3 | 331,7 | 574,3 |
| Préparation de la pagination avec envois | 0,2 | 3,1 | 3,8 |

La charge des autres processus varie fortement entre les deux captures. Ces observations ne démontrent aucun gain de fréquence sur une carte graphique dédiée. La construction initiale du fond a pris 100 ms sur le premier passage à froid et la première page 23 ms. Le cache réutilise le fond sur les visites suivantes du même atlas. Le plafond de transfert par mise à jour est de 338 016 octets hors texture de fond, masques permanents et grille locale. Les allocations réservées par le pilote, les temps GPU matériels et le comportement thermique sur téléphone physique restent inconnus.

### Reprise du contexte en vol

Une session Chromium du jeu compilé a quitté le Vesta et rejoint le sol terrestre. Le test a provoqué la perte puis la restauration du contexte WebGL, désactivé les matériaux, choisi le niveau bas, puis repris le niveau haut. Les photographies au sol avant la perte et après rétablissement ont le même contenu binaire. Les états de la simulation sérialisés ont également conservé leur contenu. Les 136 envois observés dans les deux tableaux de textures portent chacun sur une seule tranche. La sauvegarde en fin d’essai et les vérifications d’erreur WebGL ont réussi.

### Sources et limites

L’API [DataArrayTexture de Three.js](https://threejs.org/docs/pages/DataArrayTexture.html) et l’implémentation r180 installée sous licence MIT permettent les mises à jour de couches. Le transfert s’appuie sur [texSubImage3D](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext/texSubImage3D), les limites [WebGL2](https://registry.khronos.org/webgl/specs/latest/2.0/) et [WEBGL_lose_context](https://developer.mozilla.org/en-US/docs/Web/API/WEBGL_lose_context) pour le test de reprise. Aucun code externe n’a été importé. La sélection analytique peut manquer temporairement une page excentrée. Le fond permanent reste alors visible. L’atlas de couleur conserve sa résolution mesurée, y compris au-dessus du relief fin. Les données de hauteurs n’ajoutent aucune photographie à basse altitude.
