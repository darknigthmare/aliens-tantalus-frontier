# SPEE USCM V225 — Bâtiments : hauteurs, façades, rues, maisons ouvertes

Suite de la V224. Les bâtiments ont une hauteur mieux connue, une façade propre à leur région, un toit à vraies pentes. Une partie de ceux qui entourent le joueur s'ouvre à la main.

## Fichiers

| Fichier | Rôle |
|---|---|
| `src/spee/earth/archive.mjs`, `measured.mjs` | lecture partielle des tuiles Overture : hauteurs, étages, usage, forme du toit |
| `src/spee/earth/heights.mjs`, `heights-fit.mjs` | estimation quand rien n'est mesuré |
| `src/spee/earth/house-plan.mjs` | façade, portes, pièces, escalier, meubles d'un bâtiment (sans rendu) |
| `src/spee/earth/houses.mjs` | maisons ouvertes autour du joueur : porte, code, lampes, murs |
| `src/spee/earth/roofs.mjs`, `street.mjs` | toits, mobilier de rue |
| `src/spee/rendering/earth-house.mjs`, `earth-interior.mjs`, `earth-street.mjs` | rendu des trois |
| `scripts/verify-spee-earth-house-v225.mjs` | essais sur une ville fabriquée, sans réseau |

## Relevé, estimé, inventé

- **Relevé** : contours (OpenStreetMap) ; hauteurs, étages, usage et forme du toit quand Overture Maps les donne (ODbL 1.0). La hauteur du plan passe toujours avant. Une hauteur lue par un modèle sur une photo aérienne n'est jamais dite connue.
- **Estimé** : les autres hauteurs, par l'emprise, la densité, l'usage, la région, puis par les voisins mesurés qui ressemblent. `known:false`.
- **Inventé** : façades, enseignes (signes sans marque), toits inconnus, mobilier de rue, intérieurs. Aucun intérieur réel n'est reproduit. Même adresse, même maison.

Erreur sur 13 villes absentes du réglage, avant puis maintenant :

| Cas | Médiane | Moyenne | À moins de 3 m |
|---|---|---|---|
| aucune hauteur connue | 5,98 → 5,38 m | 8,26 → 7,50 m | 24 → 34 % |
| une sur deux connue | 3,74 → 3,37 m | 6,16 → 5,63 m | 47 → 50 % |

Moins bon qu'avant quand rien n'est connu : Lima (6,0 → 10,2 m) et Hanoï (7,0 → 8,1 m).

## Maisons ouvertes

- Trois au plus en même temps, choisies à moins de 46 m, rendues au-delà de 72 m. Les lampes restent comme on les a laissées pendant la visite.
- Poignée, bouton ou clavier à code selon la maison. Une porte fermée arrête le joueur ; elle ne se referme pas sur lui.
- Les fenêtres des pièces sont celles de la façade. Le soleil n'entre que par elles.
- Une porte à code se reverrouille après 9 s. [PROPOSÉ]
- 55 % des bâtiments d'une taille habitable sont candidats ; un plan impossible laisse la maison fermée. [PROPOSÉ]
- Aucune maison ne s'ouvre sous une tour ajoutée (`zone.century`).

## Limites

- Un étage accessible au plus, et onze mètres de façade sur douze de profondeur au plus.
- Aucun objet à ramasser : rien dans la carrière ne s'y relie proprement.
- Le soleil n'éclaire pas une pièce à travers la porte d'une autre.
- Hauteurs absentes de la source dans certaines villes (Dakar : aucune ajoutée).
- Fluidité non mesurée sur un vrai téléphone ou une carte graphique.
