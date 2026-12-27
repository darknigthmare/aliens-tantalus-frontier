# SPEE USCM V225 — Ponts, rives et ville de 2180

Suite de la V224. Ce lot traite les ponts à plusieurs niveaux, les pontons, les petits cours d'eau, les rives et ce qu'un siècle a ajouté à la ville.

## Fichiers

| Fichier | Rôle |
|---|---|
| `src/spee/earth/decks.mjs` | hauteur des ponts, rampes, pontons, ruisseaux, sol sous les pieds |
| `src/spee/earth/shore.mjs` | niveau des eaux reliées à la mer, hauteur des quais |
| `src/spee/earth/century.mjs` | tours, passerelles couvertes, ligne guidée, murs contre la mer |
| `src/spee/rendering/earth-decks.mjs`, `earth-century.mjs` | rendu des deux |
| `scripts/verify-spee-earth-spans-v225.mjs` | essais sur un terrain fabriqué, sans réseau |

## Ce qui est relevé, ce qui est estimé

- **Relevé (OpenStreetMap)** : tracé des ponts, ordre des niveaux, pontons, ruisseaux, contours de l'eau et des bâtiments.
- **Estimé** : la hauteur des ponts. La carte ne la donne pas. Elle vient de ce qui passe dessous (rue, voie ferrée, autre pont) et de la largeur du fleuve, avec une pente limitée. Les rues d'accès sont coupées pour former les rampes.
- **Estimé** : la hauteur des quais. Le relief ouvert compte les toits et les arbres ; un port plat s'y trouve plusieurs mètres trop haut. Les eaux reliées à la mer prennent son niveau et la rive descend à 1,70 m au-dessus. Une vraie falaise garde sa hauteur.
- **Inventé** : la ville ajoutée. Chaque tour se dresse sur un grand bâtiment réel, à plus de 200 m de l'appareil, et reste la même à chaque visite. Cinq formes originales, une par groupe. Les passerelles relient deux façades qui se font face. La ligne guidée suit une vraie avenue. Rien de tout cela ne reprend un décor de film ou de série.

## Raccords

- `raiseSpans(ways,{land,wetAt})` modifie les ponts et renvoie les rampes à ajouter aux rues. L'appeler une fois par lot de rues.
- `zone.version` doit augmenter quand des rues, voies ou pontons s'ajoutent : `createDecks` refait alors son index.
- `zone.century` est calculé en dernier ; ses piles et ses murs rejoignent `zone.parked`, donc les collisions.

## Limites

- Aucun quai de la ligne guidée n'est accessible ; les rames circulent en décor.
- Le vrai niveau des marées et les écluses ne sont pas représentés.
- Fluidité non mesurée sur un vrai téléphone ou une carte graphique.
