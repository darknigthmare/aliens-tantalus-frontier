# Plan 021

- `src/world-faithful-v188.js` : les chapitres, écrits avec les phases et étapes des missions annexes.
- `src/annex-missions-runtime-v188.js` : arme, costume et escouade de l'œuvre (`env.weapon`, `costume`, `squad`), départs (`leave`), phases sans arme (`unarmed`), chargeur (`env.loader`, `offLoader`), adversaire repoussé (`subdue`), chapitre fermé (`env.indoor`).
- `src/annex-art-v188.js` : décors et chargeur en Canvas.
- `src/level-architecture-v188.js`, `next-gen-render-v188.js`, `weather-play-v188.js` : un chapitre fermé a des murs, pas de ciel ni de météo.
- `src/mission-dropship-handover-v188.js` : pas de navette quand l'œuvre n'en a plus ; pas de pluie dans un hangar.
- `src/crew-runtime-v85.js`, `squad-motion-rig-v188.js` : les marines d'archive portent l'uniforme partagé et leur arme.
- `src/mission-classes-v188.js`, `world-missions-state-v188.js` : classe, chapitre n sur 6, récompense unique, lancement à la table.

Valeurs [PROPOSÉ] du chargeur : portée 190, un coup toutes les 0,7 s, 21 dégâts, dégâts reçus × 0,45, vitesse × 0,72. La Reine cède à 30 % de sa vie.

Vérification : `node --test scripts/verify-faithful-archives-v188.mjs` ; entrées de développement `world-mission-mire-fidele-acheron-1` à `-6`.
