# V211 — Vol libre autour de chaque monde

Créations originales : coques du VESTA-6, du port d'anneau, du cargo, du relais, de la navette et des vedettes. Le cockpit et les planètes sont ceux déjà présents dans le jeu.

- **Départ** : un levier au hangar (pont C), après le premier chapitre. Refusé pendant une opération ou une éruption stellaire, avec la raison sur la plaque.
- **Pilotage** : poussée, translation, montée, descente, accélération. Assistance débrayable : sans elle, l'appareil garde sa vitesse. Le réservoir baisse avec la poussée ; vide, le VESTA-6 vient chercher l'appareil.
- **Contacts** : les mêmes à chaque visite d'un monde. Un écho se lit d'abord, puis se travaille : port (plein et coque), relais à réaligner, lune à cartographier, conteneurs à remorquer jusqu'au hangar, cargo à aborder. Les bâtiments de la flotte stationnés là sont visibles.
- **Une seule entité** : le cargo du radar est celui qu'on visite. Ce qui est réparé, ramené ou vidé le reste (`orbits`, absent des anciennes parties).
- **Appels en route** : pilleurs à abattre, naufragés à ramener, cargo sans feux à aborder. Les leviers de la passerelle restent possibles.
- **Coque** : chocs et tirs l'usent ; à zéro, le pilote est repêché et le VESTA-6 s'abîme un peu.

Règles : `src/spee/game/orbit.mjs`. Images : `src/spee/rendering/orbit-view.mjs`. Limites : un seul type d'appareil, pas de sortie en scaphandre depuis l'appareil, pas d'atterrissage direct depuis ce vol.

Valeurs : [PROPOSÉ].
