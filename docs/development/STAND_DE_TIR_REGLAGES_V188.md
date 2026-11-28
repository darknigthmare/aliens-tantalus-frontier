# Stand de tir — passe de réglage du 23 novembre 2026

Passe de mesure et de réglage faite avec le stand de tir caché (spec 012). Toutes les valeurs changées sont **[PROPOSÉ]** : ce sont des réglages de jeu, jamais des caractéristiques de la franchise, et rien ici ne certifie une fidélité « 1:1 ». Aucune valeur n'a été changée sans mesure avant et après.

- Mesures complètes, diff au format d'export du stand et relevé de l'escouade : [`stand-de-tir-reglages-v188.json`](stand-de-tir-reglages-v188.json).
- Script de mesure : `scripts/qa-range-measure-v188.mjs` (pas un contrôle réussite/échec ; il écrit ce que fait le moteur).
- Tests : `scripts/verify-dev-tools-v188.mjs` (table de réglage, stand) et `scripts/verify-weapon-actions-v131.mjs` (plombs et blindage).

## Méthode

| Point | Valeur |
| --- | --- |
| Scène | Session de développement « Stand de tir » : mission réelle `pair-005-frontier`, moteur réel |
| Cible | `enemy-005-warrior` créé par `createEnemy` du moteur : 137 PV, blindage 26 à l'exécution |
| Fenêtre de dégâts | 6 s de détente tenue sur un mannequin de la cible (5000 PV) ; seuls les dégâts du marine comptent |
| Temps pour tuer (TTK) | Chargeur neuf, détente tenue jusqu'à la mort du guerrier (20 s au plus) ; du premier impact à la mort |
| Distance | 5 m centre à centre ; 1 m pour la mêlée ; dans la portée d'une action plus courte (jet de flamme : 2 m ; outil de contact : 1 m) |
| Escouade | Cessez-le-feu pendant la passe des armes (`range.squadFire(false)`), sinon elle tue la cible à la place du marine |
| Rechargement | Durée observée d'un rechargement (automatique à chargeur vide, sinon commandé) |
| Dispersion, recul | Écart-type et maximum de l'angle des tirs ; crête du recul de la pose de l'arme tenue |
| Injections déclarées | API du stand seulement (`setWeapon`, `spawn`, `autoFire`, `reload`, `squad`, `squadFire`, `measures`) ; marche du marine par vraies touches |

Couverture : les 219 armes du catalogue (113 modèles de base et 106 finitions). Les temps sont en secondes du moteur : une machine chargée ne les fausse pas.

## Panne intermittente du QA `range-arsenal` (SADAR, M5 RPG : « fired 0 »)

Cause : **outil de mesure, pas logique de jeu**. `autoFire(0)` devait couper le tir automatique avant de changer d'arme, mais l'échéance est une heure absolue de l'horloge du moteur et cette horloge repart de 0 à la relance du niveau. L'échéance de l'arme précédente (≈ 4,5 s) maintenait donc la détente pendant les premières secondes du nouveau niveau. Trace relevée sur le M83 SADAR : la roquette unique du tube part vers t ≈ 0,02 s, avant la remise à zéro des mesures (0,4 s) ; le rechargement (2,2 s, 2,9 s pour le M5) se termine vers 2,6 à 3,7 s ; le tir compté n'arrive que si le moteur atteint ce moment pendant l'attente de 4,1 s d'horloge réelle. Sur une machine chargée, le moteur avance moins vite que l'horloge réelle et le relevé tombe avant le tir. Les deux lanceurs aux rechargements les plus longs sont exactement ceux qui échouaient.

Corrections : `restart()` du stand annule le tir automatique (`devtools/dev-range-v188.js`) ; le QA attend sur l'horloge du moteur et vérifie qu'aucun tir n'a eu lieu avant la fenêtre mesurée (`scripts/qa-dev-tools-v188.mjs`). Après correction : 83/83 contrôles `range-arsenal`.

## Relevé de départ par classe (modèles de base)

Médiane des 113 modèles de base : TTK 1,41 s sur le guerrier (quartiles 0,93 et 2,6 s), 60,5 de DPS soutenu. Référence relue : M41A, 84,6 de DPS soutenu, TTK 1,49 s.

| Classe | Armes | DPS soutenu min / médian / max | TTK guerrier min / médian / max | Non tué en 20 s | Rechargement observé médian | Dispersion σ médiane |
| --- | --- | --- | --- | --- | --- | --- |
| acid | 2 | 11.41 / 63.33 / 115.25 | 0.9 / 6.75 / 12.6 s | 0 | 1.86 s | 0° |
| ballistic | 65 | 5 / 54.48 / 529.83 | 0.17 / 1.48 / 18.28 s | 11 | 2.23 s | 0° |
| chemical | 1 | 147.15 / 147.15 / 147.15 | 0.87 / 0.87 / 0.87 s | 0 | 2.9 s | 0° |
| cryo | 1 | 358.98 / 358.98 / 358.98 | 0.33 / 0.33 / 0.33 s | 0 | 2.21 s | 0° |
| electric | 4 | 38.05 / 80.99 / 148.5 | 0.47 / 1.32 / 2.58 s | 0 | 2.41 s | 0° |
| energy | 7 | 21.5 / 40.62 / 96.71 | 0.44 / 1.51 / 6.61 s | 0 | 2.73 s | 0° |
| explosive | 11 | 10.61 / 45.5 / 94.25 | 0.84 / 1.71 / 13.88 s | 0 | 2.96 s | 0° |
| flame | 10 | 7.5 / 72.16 / 170.5 | 0.24 / 0.69 / 1.75 s | 1 | 2.56 s | 0° |
| melee | 7 | 13.35 / 69.12 / 149.28 | 0.52 / 2.01 / 9.97 s | 0 | — s | 0° |
| sentry | 1 | 248.43 / 248.43 / 248.43 | 0.4 / 0.4 / 0.4 s | 0 | — s | 0° |
| silent | 1 | 54.41 / 54.41 / 54.41 | 2.32 / 2.32 / 2.32 s | 0 | — s | —° |
| smart | 1 | 268.48 / 268.48 / 268.48 | 0.47 / 0.47 / 0.47 s | 0 | 0.8 s | 0° |
| sonic | 1 | 244.6 / 244.6 / 244.6 | 0.54 / 0.54 / 0.54 s | 0 | 1.52 s | 0° |
| tool | 1 | 53.17 / 53.17 / 53.17 | 2.69 / 2.69 / 2.69 s | 0 | 0.8 s | —° |

Lecture : la crête de recul vaut 1 (pose pleine) pour les armes qui ont une pose tenue ; elle est absente pour les armes 194 à 235 (silhouette provisoire sans pose d'arme tenue) : c'est une dette d'art, pas un réglage. La dispersion est quasi nulle hors armes à plombs et jets.

## Comportements cassés corrigés

1. **Plombs contre le blindage.** `applyEnemyDamage` retire une part fixe du blindage à chaque impact. Chaque plomb d'une cartouche la payait : 46 dégâts en 6 plombs faisaient 1 dégât par plomb sur un guerrier, soit 6 par cartouche. Onze fusils à pompe de base ne tuaient pas un guerrier en 20 s. Correction (`src/weapon-actions-v131.js`) : les plombs d'une cartouche partagent une seule déduction. Les tests existants utilisaient une cible sans blindage.
2. **Tir automatique du stand** (ci-dessus).
3. **TTK faussé par l'escouade** : sans cessez-le-feu, l'escouade tuait la cible (l'Ithaca 37 « tuait » en 3,95 s alors que le marine seul ne tuait pas). Option « Cessez-le-feu de l'escouade » ajoutée au stand.

Fusils à plombs : avant, après le correctif seul, puis après le réglage des dégâts.

| Arme | Dégâts | TTK avant | après correctif | après réglage | DPS soutenu avant | après correctif | après réglage |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `weapon-194-hicks-ithaca-37-shotgun` | 46 → 56 | non tué en 20 s | 5.36 s | 2.04 s | 5 | 24.06 | 30.72 |
| `weapon-195-sevastopol-pump-shotgun` | 42 → 54 | non tué en 20 s | 6.77 s | 2.37 s | 5 | 21.39 | 29.38 |
| `weapon-206-vriess-collapsible-shotgun` | 40 → 54 | non tué en 20 s | 6.05 s | 2.2 s | 5 | 20.02 | 29.38 |
| `weapon-214-covenant-remington-870-short` | 44 → 55 | non tué en 20 s | 6.22 s | 2.21 s | 5 | 22.73 | 30.05 |
| `weapon-148-type-76-auto-shotgun` | 28 → 40 | 14.1 s | 6.24 s | 2.05 s | 9 | 22.67 | 37.57 |
| `weapon-167-dkt-59-misha` | 36 → 44 | non tué en 20 s | 6.23 s | 3.03 s | 6 | 20.69 | 27.08 |
| `weapon-007-m37a2-pump-shotgun` | 57 | non tué en 20 s | 1.37 s | 1.36 s | 8 | 51.96 | 51.92 |
| `weapon-047-m37a2-pump-shotgun-field` | 49 | non tué en 20 s | 4.08 s | 4.07 s | 8 | 43.15 | 43.15 |
| `weapon-087-m37a2-pump-shotgun-veteran` | 22 | non tué en 20 s | 12.64 s | 12.66 s | 8 | 13.46 | 13.46 |
| `weapon-127-m37a2-pump-shotgun-prototype` | 51 | non tué en 20 s | 4.12 s | 4.05 s | 8 | 45.35 | 45.34 |
| `weapon-156-type-21-tactical-shotgun` | 34 | 18.28 s | 3.47 s | 3.43 s | 8 | 26.74 | 26.73 |
| `weapon-157-kramer-short-barrel` | 38 | non tué en 20 s | 3.23 s | 3.21 s | 6 | 23.18 | 23.18 |
| `weapon-165-m51-breaching-scattergun` | 42 | non tué en 20 s | 3.66 s | 3.6 s | 6 | 26.35 | 26.34 |
| `weapon-219-morrow-kel-tec-ksg` | 42 | non tué en 20 s | 3.42 s | 3.38 s | 7 | 29.94 | 29.91 |
| `weapon-226-zx-76-shotgun` | 46 | non tué en 20 s | 3.16 s | 3.17 s | 6 | 28.84 | 28.85 |
| `weapon-176-6a-jaipur-smg` | 17 | 3.47 s | 2.22 s | 2.25 s | 29.33 | 45.37 | 45.41 |

## Valeurs réglées

Règle appliquée : une arme est hors norme si elle ne tue pas le guerrier en 20 s, si elle met plus de 5 s (plus de trois fois la médiane), ou si elle dépasse le M56 Smartgun (268 de DPS soutenu, 290 en rafale), gardé comme plafond d'une arme tenue. Table dans le code : `WEAPON_RANGE_TUNING_V188` (`src/content-core-v50.js`) ; identifiants, noms et autres champs inchangés ; rien n'est écrit dans une sauvegarde.

| Arme | Champ | Avant → après | TTK guerrier avant | après | DPS soutenu avant | après |
| --- | --- | --- | --- | --- | --- | --- |
| `weapon-010-m6b-rocket-launcher` | damage | 31 → 150 | 12.48 s | 0 s | 10.61 | 68.83 |
| `weapon-050-m6b-rocket-launcher-field` | damage | 43 → 150 | 8.36 s | 0 s | 16.48 | 68.83 |
| `weapon-090-m6b-rocket-launcher-veteran` | damage | 70 → 150 | 4.11 s | 0 s | 29.69 | 68.83 |
| `weapon-130-m6b-rocket-launcher-prototype` | damage | 49 → 150 | 6.2 s | 0 s | 19.42 | 68.83 |
| `weapon-011-m83-sadar` | damage | 37 → 165 | 13.88 s | 0 s | 13.55 | 76.16 |
| `weapon-051-m83-sadar-field` | damage | 25 → 165 | non tué en 20 s | 0 s | 7.68 | 76.16 |
| `weapon-091-m83-sadar-veteran` | damage | 28 → 165 | 19.4 s | 0 s | 9.15 | 76.16 |
| `weapon-131-m83-sadar-prototype` | damage | 27 → 165 | 19.49 s | 0 s | 8.66 | 76.16 |
| `weapon-012-m5-rpg` | damage | 54 → 180 | 10.36 s | 0 s | 14.58 | 55.67 |
| `weapon-052-m5-rpg-field` | damage | 22 → 180 | non tué en 20 s | 0 s | 4.14 | 55.67 |
| `weapon-092-m5-rpg-veteran` | damage | 37 → 180 | 17.43 s | 0 s | 9.03 | 55.67 |
| `weapon-132-m5-rpg-prototype` | damage | 52 → 180 | 10.38 s | 0 s | 13.92 | 55.67 |
| `weapon-152-type-99-incinerator` | damage | 8 → 28 | non tué en 20 s | 0.82 s | 7.5 | 67.17 |
| `weapon-150-l59-minigun` | damage | 12 → 22 | 6.64 s | 0.89 s | 19.05 | 69.05 |
| `weapon-235-m-90-minigun` | damage | 9 → 20 | non tué en 20 s | 1.04 s | 5 | 59.05 |
| `weapon-036-ripper-acid-projector` | damage | 15 → 60 | 12.6 s | 3.51 s | 11.41 | 41.41 |
| `weapon-031-fire-axe` | damage | 20 → 46 | 5.92 s | 1.5 s | 23.62 | 79.95 |
| `weapon-194-hicks-ithaca-37-shotgun` | damage | 46 → 56 | non tué en 20 s | 2.04 s | 5 | 30.72 |
| `weapon-195-sevastopol-pump-shotgun` | damage | 42 → 54 | non tué en 20 s | 2.37 s | 5 | 29.38 |
| `weapon-206-vriess-collapsible-shotgun` | damage | 40 → 54 | non tué en 20 s | 2.2 s | 5 | 29.38 |
| `weapon-214-covenant-remington-870-short` | damage | 44 → 55 | non tué en 20 s | 2.21 s | 5 | 30.05 |
| `weapon-148-type-76-auto-shotgun` | damage | 28 → 40 | 14.1 s | 2.05 s | 9 | 37.57 |
| `weapon-167-dkt-59-misha` | damage | 36 → 44 | non tué en 20 s | 3.03 s | 6 | 27.08 |
| `weapon-008-m39-submachine-gun` | damage | 62 → 30 | 0.22 s | 0.61 s | 269.05 | 109.05 |
| `weapon-009-m42a-scope-rifle` | fireRate | 12.4 → 2 | 0.17 s | 1.04 s | 529.83 | 109.62 |
| `weapon-017-f44aa-pulse-rifle` | damage | 42 → 30 | 0.44 s | 0.6 s | 332.46 | 214.46 |
| `weapon-039-cryo-lance` | fireRate | 7.4 → 4 | 0.33 s | 0.54 s | 358.98 | 235.9 |

Notes :
- **Lanceurs** : depuis la décision A2 (une roquette par tube), leurs dégâts générés pour un chargeur de 55 à 89 coups ne valaient plus rien. Une roquette tue maintenant un guerrier ; le TTK « 0 s » signifie un seul impact. Les finitions prennent les dégâts de leur modèle de base (comme leur capacité, décision A4).
- **Ripper** : deux charges par rechargement ; les dégâts montent, la capacité ne change pas (elle porte l'alimentation « réservoir »).
- **M42A** : la cadence d'un fusil à lunette passe de 12,4 à 2 tirs par seconde ; les dégâts ne changent pas.
- Le prix d'armurerie suit les caractéristiques : il change pour ces armes.

Contrôles non modifiés, mesurés avant et après : M41A 84,64 → 86,61 de DPS soutenu, TTK 1,49 → 1,52 s ; Smartgun 268,48 → 268,48, TTK 0,47 → 0,47 s. L'écart de répétition est donc de l'ordre de 2 %.

## Hors norme laissés en l'état

| Arme ou groupe | Mesure | Pourquoi |
| --- | --- | --- |
| Aiguillon électrique du Nostromo (198), zip gun de Call (204), pistolet laser du Nostromo (199), pistolet de cow-boy (208) | TTK 9,97 / 7,82 / 6,61 / 5,27 s | Armes improvisées ou de dissuasion : faiblesse peut-être voulue. Question Q-RT-2 |
| OCAP-91 Volcan (147) | 318 de DPS en rafale, 102 soutenu | Vide son réservoir de 9 unités en 0,9 s (jet à 10 impacts/s malgré une cadence de 1) : conception à confirmer |
| UA 571-C Sentry Gun (015) et ses finitions | 248 soutenu | Tourelle posée, pas une arme tenue |
| 20 finitions au-dessus du Smartgun, 4 finitions lentes | Jusqu'à 458 de DPS soutenu (Type 88 — Field) ; M41A — Field à 389 pour 85 au modèle de base | Valeurs générées jamais relues : question Q-RT-1 |
| Fusils à plombs entre 3,2 et 4,1 s | 156, 157, 165, 219, 226, finitions 047 et 127 | Sous le seuil de 5 s après le correctif |
| M37A2 — Veteran (087) | 12,66 s | Finition à 22 dégâts : même question Q-RT-1 |

Écarts de cadence relevés (cadence du catalogue non atteinte parce que l'action a son propre intervalle) : M37A2 9,8 → 2,2 ; grenades M94 6,6 → 3,2 et M40 7,9 → 1,3 ; Bolt Gun, Harpoon Gun, Sonic Harpoon et Foundry Nailgun plafonnés à 3,75 ; les cadences au-dessus de 10/s sont arrondies à l'image (≈ 9,9/s). Non modifié. Rechargement : conforme au catalogue à 0,15 s près, sauf le M51 au relevé de départ (1,29 s pour 2,7 ; 2,7 s aux deux relevés suivants : écart non expliqué).

## Ordres d'escouade

Fusil de référence, trois équipiers (deux Alpha, un Bravo), mannequin à 5 m. Écart en pixels par rapport au marine (négatif : derrière lui ; 51 px = 1 m).

| Étape | Appliqué | Écart des équipiers au marine (px) | DPS de l’escouade |
| --- | --- | --- | --- |
| select-team all | oui | -84 / -41 / -153 | 24.52 |
| order follow (dummy at 5 m) | oui | -84 / -41 / -153 | 26.76 |
| doctrine discreet | oui | -84 / -41 / -153 | 28.89 |
| doctrine defensive | oui | -84 / -41 / -153 | 26.76 |
| doctrine support | oui | -84 / -41 / -153 | 26.24 |
| formation column | oui | -71 / -119 / -185 | 29.48 |
| formation spread | oui | -116 / -242 / -369 | 24.45 |
| formation pairs | oui | -78 / -45 / -153 | 26.42 |
| order hold, then the marine walks 1 s | oui | -148 / -115 / -223 | 76.54 |
| order follow (catch up) | oui | -60 / -58 / -155 | 26.42 |
| order move (no marker) | non (marker) | -61 / -65 / -155 | 38.77 |
| marker 3 m ahead | oui | -57 / -67 / -155 | 24.52 |
| order move | oui | 2 / 2 / 2 | 26.72 |
| order rally | oui | -62 / -62 / -62 | 28.16 |
| select-team alpha | oui | -59 / -59 / -59 | 31.76 |
| alpha hold, then the marine walks 1 s back | oui | 192 / 192 / 189 | 66.91 |
| select-team all | oui | 189 / 189 / 193 | 45.76 |
| order follow (catch up) | oui | 189 / 189 / 198 | 26.42 |

Constats :
- Suivre, tenir, avancer au repère et se regrouper s'appliquent ; « avancer » sans repère est refusé avec sa raison. Tenir garde les équipiers sur place quand le marine avance ; suivre les ramène en 4 s.
- Les trois formations donnent des écarts distincts (colonne −71 / −119 / −185 ; étalée −116 / −242 / −369 ; binômes −78 / −45 / −153).
- Les trois doctrines ne changent pas le DPS de l'escouade sur une cible fixe (26 à 29) : leur effet porte sur le secours et le repli, non mesurés ici.
- Non corrigé, à revoir : après « se regrouper », les trois équipiers sont exactement au même point (−62) ; un repère posé derrière une cloison est accepté (les équipiers s'arrêtent à la cloison) ; après un recul du marine avec une cible en vue, l'ordre « suivre » n'a pas ramené les équipiers en 4 s. Ces trois points ne sont observés que dans ce scénario : aucun changement sans reproduction plus large.

## Limites

- Une seule cible de référence (guerrier, 137 PV, blindage 26), fixe, à une seule distance par arme. Pas de mesure sur cible mobile, en groupe, ni sur les autres castes.
- Une mesure par arme ; répétition contrôlée sur deux armes seulement.
- Tir secondaire et armes ajoutées par le lot parallèle : non mesurés.
- Les ordres d'escouade sont mesurés dans le premier couloir du niveau, limité par une cloison à une dizaine de mètres du départ.

## Questions

- **Q-RT-1 [PRODUCTION].** Finitions (Field, Veteran, Prototype) : leurs caractéristiques sont tirées au hasard et dépassent souvent le modèle de base (M41A — Field : 60 dégâts pour 20). Les dériver du modèle de base (par exemple ±10 à 20 % selon la finition) ?
- **Q-RT-2 [PRODUCTION].** Armes faibles par nature (aiguillon, zip gun, pistolet laser, pistolet de cow-boy) : les laisser sous la norme ou les relever ?
- **Q-RT-3 [PLUS TARD].** Plafond : garder le M56 Smartgun comme arme tenue la plus puissante ?
