# Alien: Covenant — continuation V020 : sièges du pont et du lander

**Deux PNG originaux V015** habillent désormais **quatre occurrences décoratives existantes** : trois sièges du pont et le siège jaune du lander. Aucun PNG nouveau, aucune retouche et aucun objet de simulation supplémentaire. La production conserve **155 images uniques : 99 admises au rendu et 56 au catalogue**, avec **8 cycles et 64 phases** inchangés.

Cette annexe hérite de la [bible V019](BIBLE_COVENANT_V019.md). Les bibles V017, V018 et V019 gardent leurs octets. [Inventaire JSON](BIBLE_COVENANT_V020.json) · [Lecture visuelle](BIBLE_COVENANT_V020.html).

| Original unique | Occurrences natives | Salle |
| --- | --- | --- |
| `prop-seat-covenant-bridge` | `bridge-detail-1`, `bridge-detail-2`, `bridge-detail-3` | `bridge` |
| `prop-seat-lander` | `landercockpit-f10-0` | `landercockpit` |

Les [admissions V020](PROP_ADMISSIONS_V020.json) épinglent la géométrie, le type et le caractère non solide de chaque support. Le registre accepte uniquement ces deux identités et ces quatre occurrences. Les trois sièges du pont partagent une seule image décodée. Le dessin conserve le ratio des originaux, tient dans la largeur et la hauteur natives et rejoint leur point de support `propPoint`. Le premier siège du pont reçoit un décalage de présentation x+60 (580→640), uniquement dans le renderer, afin de dégager l’enveloppe visible du seuil avec une marge de 16 unités. Une ombre de contact est dessinée au point de sol partagé par le PNG et le repli procédural pour les quatre occurrences. Aucun piédestal n’est inventé ; les coordonnées de simulation et le tri en profondeur restent inchangés. La revue indépendante accepte le dégagement et les ombres comme adaptation partielle. L’architecture, le support mécanique exact du lander et les fixations cachées restent ouverts.

Les consoles et l’affichage de navigation restent dessinés par leurs consommateurs actifs. Leurs commandes, les quatre autres meubles V015, les états occupés, les collisions, les 67 liaisons, les 134 seuils, les 630 props et les sauvegardes ne sont pas modifiés.

## Références et limites

Référence primaire : [Jeremy Love / Alien: Covenant production design](https://www.artstation.com/artwork/9gmNQ), planche des sièges Covenant/Lander, image 6053496. Le manifeste V015 conserve l’URL exacte et l’empreinte de la planche téléchargée historiquement. Son CDN renvoie HTTP403 pendant cette passe : aucune nouvelle comparaison pixel par pixel avec cette planche n’est revendiquée. Les deux originaux générés sont inspectés et mesurés directement. Une proposition de production ne certifie pas la variante du décor final. **La fidélité 1:1, les fixations mécaniques et les états occupés restent non vérifiés.**

## Vérification

- **61/61 tests sprites Node**, dont quatre nouveaux : conservation des 97 admissions V019 et des 8 cycles, refus d’occurrences arbitraires, quatre supports exacts, contrôles actifs, image partagée et repli natif après échec.
- **18/18 contrôles Chromium**, quatre scènes préparées : les deux salles avec leurs PNG, puis les mêmes avec les deux requêtes interrompues. Deux originaux décodés, quatre occurrences observées, empreintes avant/après identiques et zéro erreur de page. La tolérance de contact est de 0,01pixel ; l’écart mesuré est inférieur à 0,00001pixel.
- [Reçu navigateur](qa/v020/browser.json). Les entrées de salle et la position du joueur sont préparées ; la simulation est en pause. Ce contrôle de rendu ne constitue pas un parcours de campagne.
- Le pack historique V017 utilise son contexte isolé 81 images/6 cycles ; le catalogue conserve ses 154 originaux et 112 contrôles réussis. Les trois formats des bibles V017/V018/V019 se reproduisent contre leur snapshot déclaré ; le runtime 99 courant reste intact.

```sh
python3 -B scripts/sync-covenant-sprites-v011.py
node --test modules/covenant/qa/sprite-v011.test.cjs
python3 -B scripts/qa-covenant-props-v020.py --output /tmp/covenant-props-v020-nouvelle-recette
python3 -B scripts/build-covenant-bible-v019.py --package-history v017 --output /tmp/covenant-v017-pack
python3 -B scripts/build-covenant-bible-v019.py --verify-history v019
python3 -B scripts/build-covenant-bible-v020.py
```

## Manques conservés

- Les quatre sièges ont un habillage immobile ; états occupés, ancrages cachés, variante finale du décor et fidélité au film restent non vérifiés.
- Les quatre autres meubles V015 (deux consoles, table du pont et table médicale) restent au catalogue. Les écrans actifs et les actions natives ne sont pas remplacés.
- Douze profils PNJ mobiles restent sans cycle de marche publié et intégré ; les trois profils sans consommateur mobile restent distincts.
- Les cinq poses de David ne forment pas un cycle complet et ne sont pas promues.
- Les quatre profils joueurs restent sans cycle de course PNG.
- Reprendre les proportions et la distribution du graphisme rouge de la grande porte ; le candidat reste hors production.
- Documenter séparément tout état fermé du sas latéral ou ouvert de la grande porte avant de produire un autre état.
- Valider un consommateur existant, la projection, le passage, les collisions et les interactions avant une admission dans le rendu.
- Les trois états intermédiaires de l’iris du Juggernaut restent manquants ; les deux vues historiques sont conservées.
