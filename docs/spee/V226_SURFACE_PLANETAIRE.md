# V226 — Éclairage des sites et littoraux

Dans **Vol libre · planètes et étoiles**, les mêmes tuiles servent à l’approche et à la marche. Cette extension couvre les côtes, les ombres et l’éclairage du [parcours de vol](V226_RELIEF_VOL.md). Elle poursuit les objectifs GPU-05 à GPU-07 du [volume V58](SPEE_USCM_V58_PACK_03_RENDER_AAA.md) et utilise le champ de [météo planétaire](V226_METEO_PLANETAIRE.md).

## Ce que voit l’équipage

- En longeant une côte, la couleur de l’eau passe du plateau peu profond au large. L’angle de vue fait apparaître le ciel et le reflet du soleil. Les vagues et les fronts d’écume évoluent avec l’heure de vol. Le mode calme fige leur animation.
- À l’approche, la silhouette du vaisseau se dessine sur le sol en fonction de sa hauteur, du soleil et de la couverture nuageuse. Le train, le M577 déployé, les Marines et les autres acteurs proches gardent une ombre de contact sur le relief. Celle des équipiers s’adapte à leur posture.
- **F** ou la commande **Phares** pilote le véhicule occupé. En vol, l’inclinaison des projecteurs suit celle de l’appareil avec une correction vers la zone d’atterrissage. Leurs axes restent solidaires du châssis quand le pilote regarde ailleurs. Au sol, le M577 arrimé ne projette aucun faisceau extérieur. Après le déploiement, les deux véhicules peuvent éclairer simultanément la scène.
- Sans air, les surfaces reçoivent toujours la lumière des phares. La brume lumineuse exige une atmosphère locale. L’option **Couches du ciel et météo planétaire** masque les faisceaux dans l’air et les ombres des nuages. Le modèle d’air et le vent continuent à évoluer lors de la simulation.

## Origine et limites de l’eau

`planet-surface.mjs` réemploie le premier des deux octets visuels de chaque sommet. Les valeurs 0 à 127 indiquent un sol sec, 128 à 255 une surface d’eau. Le signe vient du même échantillon que le contact. La distance optique côtière est calculée en double précision près de la rive terrestre, depuis la pente du masque bilinéaire. Elle tient compte du rétrécissement des parallèles. Une correction locale de relief conserve la priorité pour décider si le lieu est sec. À distance, la version filtrée de la carte reprend le relais. Une correction de teinte locale évite que le bleu d’un pixel satellite grossier repeigne la rive sèche.

La Terre équipée de son atlas utilise une estimation de profondeur sur les premiers 64 m de rivage, avec un pas nominal de 50 cm dans le canal. La précision géographique reste celle des [sources chargées](V226_SOL_ET_CARTOGRAPHIE.md). Cette estimation ne constitue pas un relevé des fonds marins. Les océans procéduraux utilisent la profondeur déjà issue du relief, avant la mise à niveau de la surface. Le canal stocke jusqu’à environ 16 m de profondeur à un pas nominal de 12,5 cm. La valeur de hauteur remise au simulateur reste inchangée. Les sorties auxiliaires de terrain `waterDepthM`, `moisture` et `impactM` sont lues seulement quand la simulation demande les informations de surface. Une valeur inconnue sur la carte terrestre vaut `null`.

`planet-water.mjs` applique une absorption différente par canal, une réflexion de Fresnel et des pentes de vagues dans le repère du corps. Les phases suivent la date J2000 et la gravité. Les périodes spatiales sont compatibles avec les changements d’origine flottante de 1 024 m. Les détails disparaissent avant que leur fréquence dépasse la taille projetée des pixels. Le ciel réfléchi est analytique. Le reflet détaillé de la coque et des personnages, la propagation FFT, la poussée d’Archimède, les éclaboussures individuelles et les mouvements de submersion restent hors de ce rendu. Les géantes, les terrains secs et les surfaces de glace sans eau liquide ne compilent pas les calculs de mer.

## Lumière et charge graphique

Le champ de nuages `cloud-domain.mjs` est commun au ciel et au relief. La texture 3D de 48³ cellules est créée et libérée par le ciel. Le sol la lit sans la dupliquer. Le rayon vers le soleil coupe le banc à sa hauteur locale sur la sphère, puis quatre lectures du volume filtré fournissent l’atténuation de la lumière. Ces lectures se font au sommet des tuiles. La transmission est interpolée entre sommets. Les filaments fins, la pénombre exacte de chaque obstacle et l’ombre de chaque relief lointain restent approximatifs.

| Qualité | Houle, plafond de composantes | Atténuation par nuages | Phares |
|---|---:|---|---|
| Basse | 2 | Éclairage moyen du site | Éclairage direct sans volume |
| Moyenne | 3 | Projection sur les tuiles en plus de la lumière ambiante | Éclairage direct et diffusion locale |
| Haute | 4 | Même projection avec les tuiles plus fines du niveau haut | Éclairage direct et diffusion locale |

`planet-illumination.mjs` utilise au plus deux projecteurs locaux. Le budget de huit sources locales réserve sa place aux actions proches, en plus de la torche distincte. Si sept points lumineux sont déjà sollicités, le second projecteur se limite à une projection sur le terrain. Si les huit sont occupés, le véhicule prioritaire conserve cette projection. Les moteurs éloignés, détruits ou masqués, les astres sans surface et les longs transferts coupent les sources concernées. Le départ libère la scène et la cible de chaque projecteur.

`planet-beams.mjs` dessine jusqu’à quatre cônes effilés en une passe instanciée. Chaque rayon de vue traverse un volume fermé dont la densité est échantillonnée quatre fois. L’occultation utilise la profondeur de la face avant du cône. Une surface qui coupe le volume en son milieu ne tronque donc pas exactement sa diffusion. L’ombre de coque est une approximation des volumes de fuselage et de voilure, sans seconde caméra ni carte d’ombre supplémentaire. Le déplacement de l’ombre suit la tangente locale du terrain.

## Contrôles reproductibles

Depuis la racine, `node --test tools/spee-preview/verify-planet-optics.mjs` contrôle les signes du masque, les pôles, le passage de date, la précision des paquets, la profondeur des océans procéduraux, le partage du volume de nuages, les positions de phares, les ombres, la pression sur le budget lumineux et les libérations. Le trajet sur la Lune déploie réellement le M577 et change de siège.

Lancer le serveur de développement du jeu dans `tools/spee-preview`, puis `BASE_URL=http://127.0.0.1:5187/ node tools/spee-preview/verify-planet-optics-browser.mjs /tmp/planet-optics`. Les variables `CHROMIUM` et `PLAYWRIGHT_MODULE` permettent de choisir les installations locales. Les variables `SHOTS=orbit,day,dusk,front,night` et `LEVELS=0,1,2` sélectionnent les parcours et les qualités. Le raccourci `SHOTS=flight` capture uniquement une approche de nuit, feux éteints puis allumés.

Le banc `flight-browser.mjs` partagé avec la météo démarre le vol libre depuis `game.html?qa&lang=fr`. Chaque essai place la VESTA dans une nouvelle partie datée, sélectionne la cible avec la commande de navigation, suit le couloir guidé et attend le chargement effectif des tuiles. La simulation accepte une zone sèche en Corse à 0,7417649321 rad de latitude nord et 0,1510802430 rad de longitude est. L’appareil est tourné vers l’ouest. Les dates initiales J2000 de jour, crépuscule, front nuageux et nuit sont 5 788 027 800, 5 788 041 300, 5 788 173 120 et 5 788 060 200 s.

À 896 × 512 pixels, le contrôle du front nuageux répète le dessin d’une même image, d’abord telle que vue par le joueur, puis en retirant seulement la projection locale sur le relief. Le nombre de pixels dont l’écart cumulé sur les canaux rouge, vert et bleu dépasse dix niveaux est de 0 en basse qualité, 259 928 au niveau moyen et 260 846 au niveau haut. Le niveau bas conserve donc son éclairage diffus sans le calcul local. Une première série de nuit a révélé que le châssis n’était plus éclairé quand le conducteur activait son propre projecteur. Le contrôle final exige les deux sources, leur extinction lors du décollage et la suppression de leurs objets de scène au retour au menu.

## Coût mesuré

Les paquets de tuiles restent à 50 octets par sommet en mémoire CPU, avec les mêmes tampons de transfert. Le test CPU alterne la construction de 96 tuiles côtières de niveaux 17 à 21 depuis le masque terrestre de 2 048 × 1 024. La médiane de dix séries après quatre échauffements, en microsecondes CPU par tuile hors rendu, évolue de 30,3 à 37,4 pour 8 subdivisions, de 30,0 à 49,6 pour 10 et de 45,8 à 58,9 pour 12. Il s’agit du coût de production d’une tuile chargée, que le cache conserve tant qu’elle reste utile.

La comparaison de rendu alterne l’ancien et le nouveau matériau dans la même scène de développement, avec et sans la contribution des nouveaux phares. La caméra, le terrain, l’atlas, les objets, la graine et la date restent identiques à chaque paire. Les cinq étapes sont l’orbite, une passe à 6 km, l’approche de profil à 44 m, la plage et le M577 de nuit devant le vaisseau. Deux paires d’échauffement précèdent quatre paires mesurées à chaque étape, en inversant l’ordre d’une paire à l’autre. Chaque ensemble contient vingt temps d’image à 384 × 216 avec synchronisation finale par lecture d’un pixel WebGL. En basse qualité le nombre d’appels de rendu est inchangé. Aux deux autres niveaux, la diffusion des phares ajoute un seul appel lorsque les conditions l’exigent.

| Qualité | Médiane avant et après (ms) | p95 avant et après (ms) | p99 avant et après (ms) |
|---|---:|---:|---:|
| Basse | 1 117,6 → 850,4 | 2 033,1 → 2 446,8 | 2 602,6 → 4 155,5 |
| Moyenne | 435,4 → 521,0 | 1 686,5 → 1 500,3 | 2 079,4 → 1 550,2 |
| Haute | 1 626,1 → 1 634,7 | 3 039,5 → 4 236,8 | 4 460,3 → 4 987,6 |

La nouvelle médiane est proche de la référence en qualité haute, mais le p95 y augmente de 39 %. Les résultats s’inversent en qualité moyenne. Le banc ne permet donc pas de conclure à un gain global. Le profil de repli évite l’échantillonnage nuageux des sommets et les faisceaux volumiques.

Le banc utilise Three.js r180, WebGL 2, Chromium et ANGLE SwiftShader sur un processeur partagé. La compilation et les scènes des autres tests ont fait varier les temps de manière importante. Le p99 correspond au maximum de vingt observations. Les mesures ne séparent pas CPU et GPU et ne renseignent pas la mémoire réelle d’une carte graphique dédiée. Elles ne prédisent aucune cadence matérielle.

Pour classer les solutions, le rapport bénéfice × confiance / (effort + risque) retient des notes de 1 à 5 et une confiance de 0 à 1. Le réemploi du canal côtier obtient 5 × 0,95 / (3 + 1), la projection du champ nuageux partagé 4 × 0,9 / (2 + 2), les projecteurs bornés 5 × 0,9 / (3 + 2). Une simulation FFT avec déplacement des tuiles obtient 2 × 0,4 / (5 + 5), compte tenu des exigences de précision d’atterrissage et de raccord des tuiles. Aucune dépendance ou source d’image supplémentaire n’est requise.
