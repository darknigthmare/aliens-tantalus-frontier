# Plan 018

| Fichier | Rôle |
| --- | --- |
| `src/ship-life-quests-v188.js` | Dix quêtes, ajoutées en fin de liste. Une étape peut attendre son moment (`when`, `waitText`) |
| `src/crew-quests-v188.js` | Étapes en attente, veille jusqu'à une heure, recrue embarquée, conclusion selon la réponse |
| `src/crew-enlist-v188.js` | Fiche d'une recrue ; partagé avec le recrutement payant de `src/save.js` |
| `src/ship-life-v188.js` | Récompenses, TR-0 effondré, temps passé, trois scènes dessinées ; état `shipLifeV188` |
| `src/campaign-rewards-runtime-v188.js` | Effets en mission (option `campaignRewardsV188` du lancement) |
| `src/new-game-plus-v188.js` | Ce qui passe d'une partie à l'autre ; état `newGamePlusV188` |

Valeurs [PROPOSÉ] : +25 % contre les reines, +8 s d'extraction, −10 % de dégâts au véhicule escorté, +1 recherche par opération avec Navarre, étanchéité complète du scaphandre dans les zones de vide.
