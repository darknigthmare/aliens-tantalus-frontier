# Plan

`src/costume-locker-v188.js` : noms, paires FR/EN, portraits (`createPlayerAppearancePreviewV126`, un à la fois, à l'entrée dans l'écran, images libérées ensuite).
`src/costume-ui-v119.js` : `renderCostumeArchiveCardV119(..., { player: true })` ; sans l'option, la fiche développeur est inchangée.
Contrôle : `node --test scripts/verify-costume-locker-v188.mjs`.
