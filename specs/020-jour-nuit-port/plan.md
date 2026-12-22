# Plan 020

- `src/port-life-v188.js` : heure, habitants, répliques, pas de routine, conditions et textes de la visite, panneau des chantiers. Pur, sans DOM.
- `src/hub-port-visit-v188.js` : couche la plus externe du hub. Elle rejoue le quai terminé, neutralise ses écritures et fournit le ciel, la cantine, la classe, les habitants et la lumière.
- `src/hub-port-meridien-v90.js` : points d'appel optionnels dans le dessin ; rien ne change hors visite.
- `src/worlds-v188.js` : correction de biome, hors de `content-core-v50.js` (couvert par l'identité de rejouement de Xeno Trials).
- `src/story-act5-v188.js`, `src/crew-ui-v85.js`, `src/app.js` : statut de Vega et d'Inez.
- Contrôles : `scripts/verify-port-life-v188.mjs` ; entrées de développement `port-visit-*` et `life-status-*`.
