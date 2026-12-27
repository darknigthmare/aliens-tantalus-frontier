# V223 — La Terre, ses cinq zones, la station Hautes-Routes

- **Le voyage.** La Terre est une étoile à part sur la table de la passerelle. Un convoi de ligne remorque le VESTA-6 : douze jours, sans carburant. La Marche garde sa place et reprend au retour. Il faut d'abord finir l'ordre en cours. La Terre ne devient pas une planète de campagne.
- **La vraie Terre.** Couleurs et lumières de nuit mesurées par satellite, relief réel, mers et nuages. Elle se voit depuis l'orbite, pendant la descente et par la baie de la station.
- **Le globe.** Au-dessus de la table : relief accentué, frontières des cinq zones. On regarde un point, on tient, et c'est là qu'on descend. 620 grandes villes et capitales portent leur nom.
- **Hautes-Routes.** Une station en grand arc ouvert, tours habitées tournées vers l'intérieur, mât central, deux colliers d'arrimage. On s'y amarre, on y fait le plein, on y commerce. C'est un dessin original : elle tient le rôle de la grande station vue dans la version longue d'*Aliens*, elle n'en copie pas la forme.

## Les zones

Les cinq noms viennent de la série *Alien: Earth*. Le partage suit des articles publiés sur sa carte ; l'image elle-même n'a pas pu être consultée. Les limites suivent les pays actuels, ce que la série ne fait pas forcément.

| Zone | Territoire retenu | Accord des sources |
| --- | --- | --- |
| Weyland-Yutani | Les Amériques | Bon |
| Prodigy | Asie du Sud et de l'Est, Océanie, Afrique australe, Groenland, Islande, Japon, îles Britanniques | Bon pour l'Asie ; les îles Britanniques sont données à Threshold par une source, et la part d'Afrique varie |
| Threshold | Europe continentale et Scandinavie | Bon |
| Lynch | Russie et Asie centrale | Bon pour la Russie ; l'Asie centrale est déduite |
| Dynamic | Afrique, Moyen-Orient | Moyen : l'étendue en Afrique varie |

L'Antarctique n'est à personne. Les teintes sont les nôtres.

Articles : [AvP Central](https://www.avpcentral.com/alien-earth-five-companies), [Rolling Stone Brasil](https://rollingstone.com.br/entretenimento/quais-sao-as-5-mega-corporacoes-presentes-em-alien-earth/), [Hipertextual](https://hipertextual.com/cine-television/todo-lo-que-debes-saber-de-las-grandes-corporaciones-en-alien-planeta-tierra/), [The Astromech](https://www.theastromech.com/2025/08/the-companies-of-alien-earth-explained.html).

## Données

- NASA, *Blue Marble* et *Black Marble*, par le service GIBS. Libres, source à citer.
- Natural Earth 1:50 000 000, pays et villes. Domaine public.
- Relief Terrarium (Mapzen, AWS Open Data) : SRTM, GMTED, ETOPO1 et relevés nationaux.

`tools/spee-assets/build_earth.py` fabrique les trois images et `src/spee/game/earth-data.mjs`. Une image de la Terre couvre 40 075 km sur 4 096 points, soit environ 10 km par point à l'équateur ; le détail des rues est l'affaire du sol (V224).

Règles : `src/spee/game/sol.mjs`. Image : `src/spee/rendering/globe-view.mjs`, `orbit-view.mjs`. Contrôles : `scripts/verify-spee-sol-v223.mjs`, images en rendu logiciel. Non contrôlés : vrai téléphone, manette, carte graphique, écoute des sons.

Valeurs : [PROPOSÉ].
