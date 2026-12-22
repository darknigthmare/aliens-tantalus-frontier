# Plan technique 017

| Rôle | Fichier |
| --- | --- |
| Écriture des missions (données) | `src/world-mission-kit-v188.js`, `src/world-{after,legacy,sites,archive}-v188.js` |
| Registre, variantes, textes | `src/world-missions-v188.js` |
| Conditions, verrous, récompenses, retours | `src/world-missions-state-v188.js` (champ `worldMissionsV188`) |
| Protocoles MIRE | `src/mire-protocols-v188.js` |
| Moteur de mission | `src/annex-missions-runtime-v188.js` (le même que les campagnes annexes) |
| Décors et lieux de film | `src/annex-art-v188.js`, `src/annex-cinematics-v188.js` |
| Table de briefing | `src/annex-campaigns-ui-v188.js` |

## Choix

- Le moteur des campagnes annexes sert tel quel. Ajouts : étape conditionnelle, chasseur passif ou invisible, personnage sans arme, fidélité du modèle.
- **Chaîne du froid** : la bible dit « délai +15 s ». Traduit en jeu par 15 secondes de moins à attendre pendant une capture.
- **Vide** : le tirage des niveaux plaçait parfois une brèche vers l'espace, et son givre, sur une planète habitable. Elle reste réservée aux vaisseaux, aux stations et aux lieux sans air, pour toutes les missions du jeu.

## Contrôles

`node --test scripts/verify-world-missions-v188.mjs` joue chaque mission et chaque variante de l'arrivée à l'extraction, avec positions et contacts injectés. `ATF_ANNEX_SHARD=n/4` la découpe. Le lanceur de développement a une entrée par mission.
