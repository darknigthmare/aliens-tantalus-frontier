# Plan technique 016

| Rôle | Fichier |
| --- | --- |
| Sept mondes ajoutés (66 à 72) et liste complète | `src/annex-worlds-v188.js`, `src/worlds-v188.js` |
| Écriture des missions (données) | `src/annex-mission-kit-v188.js`, `src/annex-{fever,synth,builders,bench}-v188.js` |
| Registre et règles pures (triage, exposition, gravité, dossier) | `src/annex-missions-v188.js` |
| Moteur de mission (mixin de la chaîne de `game-production-runtime.js`) | `src/annex-missions-runtime-v188.js` |
| État des campagnes : ouverture, appel, ordre, choix, crises, fins | `src/annex-campaigns-v188.js` (champ `annexCampaignsV188`) |
| Table de briefing | `src/annex-campaigns-ui-v188.js` |
| Décors | `src/annex-art-v188.js` |
| Films et images de dialogue | `src/annex-cinematics-v188.js` |
| Quêtes d'équipage | `src/annex-crew-quests-v188.js` |

## Règles de mission

- Étapes : examiner, tenir un geste, atteindre, nettoyer, défendre, escorter, choisir, trier, affronter.
- **Exposition** (Fièvre noire, Bâtisseurs) : spores et ampoules cassées remplissent une jauge ; les sas la vident.
- **Triage** (1.2, école, patients de Szabo) : trois résultats de test, dont un incertain ; le joueur décide.
- **Commande d'arrêt** (Directive zéro) : dans le dos d'un synthétique, l'éteindre sans le détruire.
- **Gravité faible** (Tyndare), **froid** (Hiéron), **le Dormeur** : un poursuivant qu'aucune arme n'arrête.

## Sauvegarde

Champ additif `annexCampaignsV188`, absent d'une ancienne partie. Aucun identifiant existant n'est modifié.

## Contrôles

`node --test scripts/verify-annex-missions-v188.mjs` (chaque mission de l'arrivée à l'extraction, avec positions et contacts injectés), `node --test scripts/verify-annex-campaigns-v188.mjs` (ouvertures, choix, toutes les fins), `node --test scripts/verify-dev-tools-v188.mjs` (chaque entrée du lanceur passe par les vrais verrous).
