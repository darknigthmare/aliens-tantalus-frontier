# V226 · Itinéraires de l’escouade

## Diagnostic

Le plan RPG de Hadley compte 706 056 cellules de 50 cm, 2 753 obstacles et 24 entrées de puits dans la révision mesurée. Des consignes identiques reçues par plusieurs Marines pouvaient alterner entre deux points éloignés. À chaque changement, une carte complète était recalculée, y compris les secteurs qu’aucun équipier ne demandait. Lors de la première mesure, les fonctions de construction des cartes occupaient plus de 80 % des échantillons processeur du scénario.

## Résolution

`distance-field.mjs` explore les cellules par distance croissante depuis le but. Une première découverte à distance *d* garantit que toutes les solutions à une distance plus courte ont été trouvées. La simulation peut donc choisir le même voisin descendant ou le même premier puits qu’avec la carte complète. Un puits conserve son coût d’un pas. Un mouvement diagonal exige deux voisins latéraux libres. Les deux couronnes de la recherche et les pages de 256 distances ne sont créées qu’en fonction du besoin. Les distances restent sur 32 bits.

`createNav` conserve les quatre dernières cellules demandées. Chaque ordre garde son propre délai de réévaluation. Un changement de soudure, un déplacement du chargeur mécanique ou la disparition d’un obstacle de navigation invalide le calcul. La sonde de retour, les trajectoires des Marines et créatures, les détours de sentinelles et les indications du casque utilisent cette recherche. Les tests de conduit limitent leur portée à la distance requise. L’éditeur et les contrôles de connexité gardent une carte complète et indépendante.

Le test de vue élimine les volumes éloignés de la projection horizontale du segment. Il garde les mêmes trois intervalles d’intersection, sans créer de petits tableaux pour chaque obstacle. Les vantaux animés et les volumes mobiles restent évalués au moment de la requête.

## Mesure reproductible

Lancer `node tools/spee-preview/measure-route-cost.mjs homage-hadley-rpg 850`. Le pilote utilise la graine 2179, trois équipiers et une reprise, à 30 pas par seconde. La santé du joueur reste entretenue pour exercer les déplacements. La durée simulée est de 28,33 s. Le temps processeur englobe aussi la construction de la trace de comparaison.

| Sur 850 pas | Avant, 24e8609f | Avec recherche progressive |
|---|---:|---:|
| Processeur utilisateur et système | 40,808 s | 3,407 s |
| Durée médiane d’un pas | 126,123 ms | 2,296 ms |
| Durée au 95e centile | 402,337 ms | 30,551 ms |
| Durée au 99e centile | 600,561 ms | 77,910 ms |
| Pic | 1 038,939 ms | 315,243 ms |
| Requêtes de route servies par le cache | — | 971 sur 1 424 |
| Tirs du personnage | 10 | 10 |

Les deux parties produisent la même empreinte pour les objectifs et les positions, rotations, états de vie, mouvements, tirs et cibles observés des personnages à chaque pas.

`7bf5e7394e239e9330ae29f656a53205ca2d19cb03915a50aa9dbadf9f4a84d8`

Mesure unique sur Node 24.19.0, serveur Linux partagé, sans rendu. Plusieurs vérifications Chromium utilisaient le serveur. Les durées murales comprennent l’attente du processeur. Il subsiste des pics lors d’une requête lointaine ou inaccessible. Aucun débit d’images sur matériel grand public ne peut en être déduit.

## Contrôles de précision

`node --test scripts/verify-spee-route-fields-v226.mjs scripts/verify-spee-hadley-rpg.mjs` compare le champ progressif à un graphe indépendant, vérifie les puits et les seuils soudés, le coup d’arrêt à 19 mètres, une carte en couloir de 70 000 cellules et 8 000 segments de visibilité. Le test du casque suit les commandes natives jusqu’à la sortie de l’étage isolé. Le fichier de mesure sert aussi à comparer de futures révisions, à équipement, géométrie et adversaires constants.
