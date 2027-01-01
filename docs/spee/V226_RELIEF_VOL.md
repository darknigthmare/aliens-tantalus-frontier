# SPEE V226 · Relief terrestre à la demande

## Fonctionnement

Lorsqu'un pilote choisit un lieu sur Terre, le mode de vol peut demander sa grille d'altitude détaillée. Le chargement prépare une nouvelle surface et laisse la précédente en service. Il faut publier la grille depuis la navigation, à une altitude sûre, puis réévaluer le point de posé. La pente, le dégagement du train et l'eau sont alors recalculés. La première cible peut se révéler impraticable. Le choix d'une autre zone reste une action distincte.

L'altimètre, le maillage, la carte, le posé, les roues du M577 et la marche utilisent le même relief actif. Le cadre en pointillé de la [carte](V226_CARTE_PLANETAIRE.md) indique l'emprise de la grille, raccord compris. La mention MNT indique un modèle numérique de terrain. En anglais, DEM désigne le même modèle.

Le contrôleur de vol gère une seule grille détaillée. La remplacer, annuler un téléchargement et revenir à l'atlas sont trois opérations distinctes. Une erreur de lecture ou un téléchargement incomplet ne change pas le terrain. L'arrêt de la vue rétablit les éventuelles zones historiques V224 en mémoire. Les visites du mode historique restent à l'écart pendant le vol pour préserver le niveau exact du sol lors d'une reprise sur une autre machine.

## Sources et échelle

- [Terrarium de Mapzen via AWS Open Data](https://registry.opendata.aws/terrain-tiles/), avec les [mentions propres à chaque levé](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Le banc en ligne à Paris a reçu le levé `eudem/eudem_dem_5deg_n45e000.tif`, identifié par l'en-tête de provenance des tuiles. Aucun fichier de ce levé n'est ajouté au dépôt.
- La lecture réemploie le fournisseur, les tuiles de zoom 14, la couverture, le décodage PNG et l'interpolation du mode terrestre V224. Le chargeur demande uniquement les altitudes. L'adresse HTTPS contient les indices de tuile de la zone choisie dans le jeu. Le fournisseur reçoit ces indices. La requête omet les cookies et le référent. Aucune géolocalisation de l'appareil n'intervient.
- Le cache IndexedDB `uscm.spee.earth` est commun aux deux modes. Chaque clé `relief/14/x/y` correspond aux mêmes octets. Les entrées négatives ou illisibles sont ignorées et une nouvelle lecture est tentée. Si le stockage local est bloqué, le téléchargement explicite peut encore aboutir. La disponibilité des tuiles dépend du réseau et du fournisseur.
- La moitié du côté de la grille vaut le minimum de 1 024 m et 3 000 m multipliés par le cosinus de la latitude, arrondi à l'entier inférieur. Cette adaptation limite la lecture à seize tuiles, même aux hautes latitudes, jusqu'à 84° nord et sud. Au-delà, le jeu conserve l'atlas. Deux à quatre tuiles sont lues en parallèle selon la qualité.
- La projection locale reprend la courbure WGS84 de V224. La grille comporte 129 × 129 hauteurs, espacées au maximum de 16 m. Il s'agit du pas d'échantillonnage. La précision effective dépend du levé d'origine et de son rééchantillonnage en Terrarium. Le dernier quart de chaque demi-côté raccorde progressivement le détail au fond mondial. La forme de cette bordure est synthétique. La couleur de surface garde la résolution de l'atlas V223.
- Les hauteurs non positives restent soumises aux règles du [terrain du jeu](V226_SOL_ET_CARTOGRAPHIE.md). À l'intérieur de la grille, une hauteur positive peut révéler une terre lissée par le masque global. Les dépressions en dessous du niveau de la mer, les ponts, les toits et les cours d'eau à haute altitude ne sont pas distingués par ce seul modèle. La carte ne convient pas à la navigation réelle.

## Intégration de la passerelle

`src/spee/earth/flight-relief.mjs` expose `createFlightRelief({quality,onStep,cache,fetch,timeout})`. Tous les paramètres sont facultatifs. `onStep` reçoit une progression entre 0 et 1. Les coordonnées sont toujours en radians, est positif.

| Méthode | Résultat et garanties |
|---|---|
| `request(point,{signal})` | Prépare une grille, annule la sélection précédente et résout une promesse. Le succès expose `ok`, `lat`, `lon`, `radiusM` et `source`. La source vaut `network`, `cache`, `mixed` ou `save`. |
| `cancel()` | Annule la requête ou la grille préparée sans toucher au sol courant. Le signal externe peut aussi annuler une publication encore en attente. |
| `apply()` | Renvoie vrai si la grille prête a pu être activée. La révision change en une seule fois. La passerelle doit autoriser cette action avant la descente et hors d'un site occupé. |
| `used(point)` | Indique si le point est à l'intérieur de la grille active, bordure de transition comprise. |
| `clear()` | Revient à l'atlas seul et annule le travail en cours. Les mêmes précautions d'altitude que pour `apply()` sont requises. |
| `checkpoint()` | Produit le champ JSON `relief` de la sauvegarde, ou `null` pour l'atlas seul. Une grille en attente reste exclue de la sauvegarde. |
| `restore(data)` | Applique les mêmes hauteurs avant de recréer la simulation. Une absence de données conserve la compatibilité des anciens vols. Une grille invalide est refusée et la sauvegarde d'origine doit rester intacte. |
| `status()` | Expose `pending`, `progress`, `ready`, `active`, `reason` et `closed`. Seul le descripteur du relief actif est public. |
| `dispose()` | Libère la grille, le chargement et son contrôle sur le terrain. La fermeture tardive d'une ancienne vue ne peut effacer le terrain de la nouvelle. |

La commande de vol prépare les atlas par `prepareEarthMaps` avant `restore(saved.relief)`, puis recrée le vol avec `createSpaceFlight`. Après tout changement explicite de terrain, elle doit refaire `flight.command('target',point)` pour recalculer la sécurité du posé. La sélection seule n'entraîne aucun décollage.

Les motifs d'échec sont `coordinates` pour des coordonnées invalides, `polar` hors couverture, `atlas` pour un fond terrestre indisponible, `missing` pour une tuile absente, `offline` pour une indisponibilité du réseau, `invalid` pour une grille ou une tuile illisible et `cancelled` pour une demande interrompue.

## Fidélité de reprise

Une seule grille tient dans moins de 45 000 caractères ASCII JSON, soit moins de 90 000 octets en UTF-16. Chaque échantillon utilise deux octets. L'échelle suit les hauteurs minimale et maximale locales. Si la grille traverse le niveau de la mer, le codage réserve un zéro exact et préserve le signe des autres échantillons. Le décodeur produit les valeurs Float32 utilisées dès le premier affichage. Un rechargement JSON reconstruit donc les mêmes valeurs, y compris si le réseau s'interrompt ou si la source change. Un contrôle Adler-32 détecte les altérations accidentelles de la grille et de ses coordonnées.

La sauvegarde contient ce relief actif et le point de contrôle du jeu. Elle ne contient aucune tuile PNG. Les images du fond mondial fournies avec USCM restent nécessaires pour le raccord. Les cartes historiques et les autres destinations ne s'ajoutent pas à la taille de cette grille.

## Validation

- Neuf scénarios Node vérifient le cache brut partagé, l'absence de requête à l'ouverture, les erreurs, le retour à l'atlas, les réponses tardives, le changement de propriétaire, les hautes latitudes, le méridien de changement de date, la précision, les sauvegardes altérées, les limites de taille et les reprises en approche puis à pied.
- La suite élargie a validé 131 tests avec la Terre V223–225, les cartes, l'astronomie, les tuiles, le vol et les sites planétaires.
- Le banc Chromium utilise deux profils. Le second reçoit uniquement le JSON de sauvegarde. Le premier vérifie le cache IndexedDB après rechargement de la page. Ni l'un ni l'autre n'a tenté de demande distante pendant la phase hors connexion. Les captures détaillées avant et après reprise sont identiques.
- À 48,8867° N et 2,3432° E, le banc public a chargé neuf tuiles, obtenu 129,80 m contre 56,58 m avec l'atlas et calculé un écart de 0,38 m sur la zone du train. La grille sérialisée occupe 89 056 octets en UTF-16. La descente, le déploiement du M577, la sortie à pied et la reprise ont conservé exactement les positions des trois acteurs. Le certificat du proxy local étant refusé par Chromium, le banc en ligne a transmis les octets via Node avec vérification TLS. Le jeu utilise directement le fournisseur V224.
- La validation navigateur porte sur le composant, la simulation et les données de sauvegarde. La navigation dans les écrans de la passerelle relève de son banc d'intégration.

Depuis la racine du dépôt, avec Vite, Chromium et Playwright disponibles, le banc navigateur utilise par défaut des tuiles de test synthétiques et ne contacte aucun service distant.

```sh
node --test scripts/verify-spee-flight-relief-v226.mjs
BASE_URL=http://127.0.0.1:5187/ node tools/spee-preview/verify-flight-relief-browser.mjs
SPEE_LIVE_DEM=1 BASE_URL=http://127.0.0.1:5187/ node tools/spee-preview/verify-flight-relief-browser.mjs
```

Le banc en ligne peut utiliser `SPEE_RELAY_DEM=1` et `node --use-env-proxy` sur les installations qui délèguent l'accès HTTPS au proxy de Node. Les paramètres `CHROMIUM` et `PLAYWRIGHT_MODULE` permettent de préciser les chemins des outils.
