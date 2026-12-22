# Plan 023

- `src/enemies-v188.js`, `src/vehicles-v188.js`, `src/equipment-v188.js` : une couche par domaine au-dessus de `content-core-v50.js`, exportée par `src/content.js`. Le fichier de base appartient à l'identité des reprises Xeno Trials et ne change pas.
- `src/ship-neuro-figures-v188.js` : usage des modules du vaisseau, difficulté du contrôle neural par caste.
- `src/weapon-catalog-lot-d-v188.js` : numéros 302 à 326, ajoutés à la fin de `src/weapons-v188.js`. Tir secondaire pour les armes dont la page cite un second canon (308, 310, 312, 313).
- `priceBasisV188` conserve les prix des véhicules et de l'équipement.
- `stowageV188` : réserve de munitions, de carburant et de récupération d'un véhicule en mission. L'ancienne « charge » servait à cela ; elle est maintenant une charge en tonnes.
- Course du convoi (Acte V) : la Reine garde les chiffres sur lesquels la course a été réglée.
- Contrôle : `node --test scripts/verify-franchise-figures-v188.mjs`.
