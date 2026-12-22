# Plan 022

`src/weapons-v188.js` pose les chiffres publiés par-dessus `WEAPONS` de `src/content-core-v50.js`, qui reste intact : l'identité des reprises de Xeno Trials le couvre. `src/content.js` et les modules d'armes importent la couche. `priceBasisV188` garde l'ancien calcul de prix (`src/save.js`).

Contrôle : `scripts/verify-weapons-v188.mjs`. Mesure : `scripts/qa-range-measure-v188.mjs`, résultats dans `docs/development/STAND_DE_TIR_REGLAGES_V188.md`.
