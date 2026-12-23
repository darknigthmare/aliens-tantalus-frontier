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

- **Q-RT-1 [PRODUCTION].** Finitions (Field, Veteran, Prototype) : leurs caractéristiques sont tirées au hasard et dépassent souvent le modèle de base (M41A — Field : 60 dégâts pour 20). Les dériver du modèle de base (par exemple ±10 à 20 % selon la finition) ? **Décidé le 2026-11-28 : dérivées, +5 / +10 / +15 % (section suivante).**
- **Q-RT-2 [PRODUCTION].** Armes faibles par nature (aiguillon, zip gun, pistolet laser, pistolet de cow-boy) : les laisser sous la norme ou les relever ?
- **Q-RT-3 [PLUS TARD].** Plafond : garder le M56 Smartgun comme arme tenue la plus puissante ? **Décidé le 2026-11-28 : oui ; seules les armes lourdes, les lanceurs et les lance-flammes peuvent le dépasser.**

## Finitions dérivées du modèle de base — passe du 28 novembre 2026

Décision du propriétaire du 2026-11-28 (réponse à Q-RT-1 et Q-RT-3). Valeurs **[PROPOSÉ]** ; mesures complètes et ligne par arme : `finishesV188` dans [`stand-de-tir-reglages-v188.json`](stand-de-tir-reglages-v188.json).

- **Règle.** Une finition Field, Veteran ou Prototype prend toutes les caractéristiques de combat de son modèle de base, après le réglage du stand (cadence, chargeur, rechargement, pénétration) ; ses dégâts valent ceux du modèle **+5 %**, **+10 %** ou **+15 %** (arrondis). Code : `WEAPON_FINISH_BONUS_V188` et l'étape `finishDerivedV188`, après `rangeTunedV188` (`src/content-core-v50.js`). Identifiants, noms, rareté et autres champs inchangés ; les armes des lots B et C restent dans le tableau `WEAPONS`, avant les deux étapes ; rien n'est écrit dans une sauvegarde.
- **Plafond.** Le M56 Smartgun reste le plafond des armes tenues. Seules les armes lourdes, les lanceurs et les lance-flammes (`WEAPON_CEILING_EXEMPT_V188` : familles smart, flame, explosive, sentry et noms d'armes lourdes) peuvent le dépasser. M56 dans cette passe : **261,23** de DPS soutenu, **275,74** en rafale (268,48 et 290,25 au relevé du 23 : écart de répétition d'environ 3 %). Trois finitions dérivées le dépassaient et sont plafonnées (`WEAPON_FINISH_CEILING_CAP_V188`) : Sonic Harpoon — Veteran 79 → **74** de dégâts (271,44 → 252,27), Cryo Lance — Veteran 74 → **71** (262,74 → 251,24), F44AA — Prototype 35 → **33** (263,63 → 243,96). Arme tenue la plus forte après la passe : `weapon-074-sonic-harpoon-field` (259,94 soutenu) ; en rafale : `weapon-128-m39-submachine-gun-prototype` (264,62).
- **Avant.** 13 finitions dépassaient le M56 en DPS soutenu, dont 10 armes tenues (M41A — Field : 388,57 pour 84,64 au modèle de base). **Après : aucune arme tenue au-dessus du M56.**
- **Effet mesuré sur le guerrier blindé.** Le blindage retire une part fixe par impact : +5 % de dégâts donnent plus de +5 % de DPS. Rapport au modèle de base (DPS soutenu) : Field 1,04 / 1,06 / 1,13 (min / médiane / max) ; Veteran 1,03 / 1,12 / 1,2 ; Prototype 1,11 / 1,18 / 1,27. Toutes les finitions tuent le guerrier en moins de 5 s.
- **Modèles de base et ajouts.** Les 283 armes sont remesurées (113 + 64 modèles de base et ajouts des lots B et C, 106 finitions) ; aucun modèle de base ni ajout tenu ne dépasse le M56 ; les 64 ajouts n'avaient pas de relevé de départ et sont mesurés avant et après (aucun changement de leurs valeurs).
- **Prix d'armurerie.** La règle existante (`getProcurementQuote`, `src/save.js` : dégâts, chargeur, pénétration, rareté) n'est pas modifiée ; les finitions prenant le chargeur et la pénétration de leur modèle, **62** prix montent (au total +11380 crédits), **42** baissent (-7190 crédits), 2 restent égaux. Question LD-5.

| Finition | Modèle | Dégâts avant → après | Cadence avant → après | Chargeur avant → après | DPS soutenu avant → après | TTK guerrier avant → après | Prix avant → après |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `weapon-041-m41a-pulse-rifle-field` | `weapon-001-m41a-pulse-rifle` (+5 %) | 60 → 21 | 7,7 → 7,7 | 99 → 99 | 388,57 → 93,94 | 0,27 s → 1,35 s | 850 → 540 |
| `weapon-042-m41a2-pulse-rifle-field` | `weapon-002-m41a2-pulse-rifle` (+5 %) | 57 → 43 | 11,3 → 3,3 | 5 → 18 | 122,02 → 104,43 | 0,2 s → 1,01 s | 850 → 750 |
| `weapon-043-m4a3-service-pistol-field` | `weapon-003-m4a3-service-pistol` (+5 %) | 47 → 37 | 12,6 → 4,6 | 22 → 35 | 245,8 → 124,84 | 0,27 s → 0,91 s | 1120 → 1030 |
| `weapon-044-vp70-combat-pistol-field` | `weapon-004-vp70-combat-pistol` (+5 %) | 27 → 37 | 2,9 → 5,9 | 39 → 52 | 53,3 → 153,65 | 2,49 s → 0,74 s | 740 → 860 |
| `weapon-045-m56-smartgun-field` | `weapon-005-m56-smartgun` (+5 %) | 27 → 54 | 4,2 → 7,2 | 56 → 69 | 74,9 → 279,23 | 1,83 s → 0,34 s | 840 → 1120 |
| `weapon-046-m240-incinerator-unit-field` | `weapon-006-m240-incinerator-unit` (+5 %) | 15 → 62 | 5,5 → 8,5 | 73 → 86 | 24 → 180,5 | 5,07 s → 0,25 s | 440 → 840 |
| `weapon-047-m37a2-pump-shotgun-field` | `weapon-007-m37a2-pump-shotgun` (+5 %) | 49 → 60 | 6,8 → 9,8 | 90 → 4 | 8 → 54,94 | non tué en 20 s → 1,42 s | 980 → 880 |
| `weapon-048-m39-submachine-gun-field` | `weapon-008-m39-submachine-gun` (+5 %) | 26 → 32 | 8,1 → 11,1 | 8 → 21 | 47,49 → 123,02 | 0,97 s → 0,5 s | 810 → 920 |
| `weapon-049-m42a-scope-rifle-field` | `weapon-009-m42a-scope-rifle` (+5 %) | 55 → 66 | 9,4 → 2 | 25 → 38 | 312,07 → 115,62 | 0,27 s → 1,01 s | 960 → 1090 |
| `weapon-050-m6b-rocket-launcher-field` | `weapon-010-m6b-rocket-launcher` (+5 %) | 150 → 158 | 10,7 → 2,7 | 42 → 55 | 16,48 → 72,74 | 8,36 s → 0 s | 1940 → 2040 |
| `weapon-051-m83-sadar-field` | `weapon-011-m83-sadar` (+5 %) | 165 → 173 | 12 → 4 | 59 → 72 | 7,68 → 80,08 | non tué en 20 s → 0 s | 1610 → 1700 |
| `weapon-052-m5-rpg-field` | `weapon-012-m5-rpg` (+5 %) | 180 → 189 | 2,3 → 5,3 | 76 → 89 | 4,14 → 58,6 | non tué en 20 s → 0 s | 2220 → 2340 |
| `weapon-053-m94-impact-grenade-field` | `weapon-013-m94-impact-grenade` (+5 %) | 48 → 50 | 3,6 → 6,6 | 93 → 7 | 125,67 → 99,12 | 0,93 s → 0,88 s | 1350 → 1110 |
| `weapon-054-m40-hedp-grenade-field` | `weapon-014-m40-hedp-grenade` (+5 %) | 29 → 68 | 4,9 → 7,9 | 11 → 24 | 17,35 → 54,81 | 6,83 s → 1,56 s | 690 → 1080 |
| `weapon-055-ua-571-c-sentry-gun-field` | `weapon-015-ua-571-c-sentry-gun` (+5 %) | 28 → 46 | 6,2 → 9,2 | 28 → 41 | 94,99 → 262,1 | 1,02 s → 0,39 s | 780 → 980 |
| `weapon-056-heavy-pulse-rifle-field` | `weapon-016-heavy-pulse-rifle` (+5 %) | 38 → 32 | 7,5 → 10,5 | 45 → 58 | 203,7 → 230,16 | 0,58 s → 0,47 s | 570 → 550 |
| `weapon-057-f44aa-pulse-rifle-field` | `weapon-017-f44aa-pulse-rifle` (+5 %) | 34 → 32 | 8,8 → 11,8 | 62 → 75 | 202,18 → 234,13 | 0,64 s → 0,51 s | 770 → 780 |
| `weapon-058-type-88-heavy-assault-rifle-field` | `weapon-018-type-88-heavy-assault-rifle` (+5 %) | 54 → 48 | 10,1 → 2,1 | 79 → 92 | 458,1 → 79,62 | 0,23 s → 1,52 s | 1390 → 1350 |
| `weapon-059-ak-4047-pulse-rifle-field` | `weapon-019-ak-4047-pulse-rifle` (+5 %) | 54 → 48 | 11,4 → 3,4 | 96 → 10 | 442,83 → 86,26 | 0,18 s → 0,91 s | 1110 → 860 |
| `weapon-060-es-4-electroshock-pistol-field` | `weapon-020-es-4-electroshock-pistol` (+5 %) | 72 → 29 | 12,7 → 4,7 | 14 → 27 | 155,26 → 66,7 | 0,42 s → 1,16 s | 1160 → 790 |
| `weapon-061-357-magnum-revolver-field` | `weapon-021-357-magnum-revolver` (+5 %) | 53 → 30 | 3 → 6 | 31 → 44 | 97,09 → 76,34 | 1,07 s → 1,8 s | 660 → 500 |
| `weapon-062-bolt-gun-field` | `weapon-022-bolt-gun` (+5 %) | 26 → 40 | 4,3 → 7,3 | 48 → 61 | 68,27 → 121,94 | 1,82 s → 1,08 s | 650 → 820 |
| `weapon-063-compound-bow-field` | `weapon-023-compound-bow` (+5 %) | 57 → 51 | 5,6 → 8,6 | 65 → 78 | 65,08 → 57,08 | 1,57 s → 2,31 s | 1380 → 1340 |
| `weapon-064-harpoon-gun-field` | `weapon-024-harpoon-gun` (+5 %) | 34 → 48 | 6,9 → 9,9 | 82 → 95 | 98,94 → 152,6 | 1,29 s → 0,79 s | 900 → 1060 |
| `weapon-065-plasma-rifle-field` | `weapon-025-plasma-rifle` (+5 %) | 28 → 38 | 8,2 → 11,2 | 99 → 13 | 67,62 → 103,04 | 0,85 s → 0,41 s | 950 → 840 |
| `weapon-066-combi-stick-field` | `weapon-026-combi-stick` (+5 %) | 65 → 43 | 9,5 → 12,5 | 17 → 30 | 121,12 → 67,8 | 1,02 s → 2,02 s | 730 → 580 |
| `weapon-067-smart-disc-field` | `weapon-027-smart-disc` (+5 %) | 49 → 30 | 10,8 → 2,8 | 34 → 47 | 53,2 → 27,87 | 2,29 s → 4,58 s | 840 → 690 |
| `weapon-068-wrist-blades-field` | `weapon-028-wrist-blades` (+5 %) | 64 → 59 | 12,1 → 4,1 | 51 → 64 | 118,95 → 99,8 | 1,03 s → 1,04 s | 1420 → 1400 |
| `weapon-069-cutting-torch-field` | `weapon-029-cutting-torch` (+5 %) | 65 → 43 | 2,4 → 5,4 | 68 → 81 | 83,85 → 50,85 | 1,33 s → 2,72 s | 1150 → 980 |
| `weapon-070-maintenance-jack-field` | `weapon-030-maintenance-jack` (+5 %) | 54 → 82 | 3,7 → 6,7 | 85 → 98 | 97,28 → 145,8 | 1,5 s → 0,54 s | 1150 → 1440 |
| `weapon-071-fire-axe-field` | `weapon-031-fire-axe` (+5 %) | 48 → 48 | 5 → 8 | 3 → 16 | 84,28 → 77,8 | 1,5 s → 1,55 s | 560 → 590 |
| `weapon-072-combat-knife-field` | `weapon-032-combat-knife` (+5 %) | 42 → 53 | 6,3 → 9,3 | 20 → 33 | 71,28 → 87,8 | 2 s → 1,53 s | 740 → 880 |
| `weapon-073-stun-baton-field` | `weapon-033-stun-baton` (+5 %) | 44 → 76 | 7,6 → 10,6 | 37 → 50 | 52,35 → 100,35 | 2,02 s → 1,38 s | 1130 → 1570 |
| `weapon-074-sonic-harpoon-field` | `weapon-034-sonic-harpoon` (+5 %) | 44 → 76 | 8,9 → 11,9 | 54 → 67 | 137,27 → 259,94 | 0,75 s → 0,54 s | 930 → 1250 |
| `weapon-075-neuro-link-disruptor-field` | `weapon-035-neuro-link-disruptor` (+5 %) | 70 → 78 | 10,2 → 2,2 | 71 → 84 | 215,13 → 157,17 | 0,4 s → 0,47 s | 1270 → 1370 |
| `weapon-076-ripper-acid-projector-field` | `weapon-036-ripper-acid-projector` (+5 %) | 27 → 63 | 11,5 → 3,5 | 88 → 2 | 150,28 → 43,41 | 0,85 s → 3,5 s | 570 → 680 |
| `weapon-077-reef-caster-field` | `weapon-037-reef-caster` (+5 %) | 19 → 33 | 12,8 → 4,8 | 6 → 19 | 60,66 → 117,72 | 2,03 s → 0,91 s | 480 → 650 |
| `weapon-078-foundry-nailgun-field` | `weapon-038-foundry-nailgun` (+5 %) | 37 → 56 | 3,1 → 6,1 | 23 → 36 | 86,43 → 183,27 | 1,38 s → 0,54 s | 990 → 1280 |
| `weapon-079-cryo-lance-field` | `weapon-039-cryo-lance` (+5 %) | 63 → 70 | 4,4 → 4 | 40 → 53 | 239,75 → 247,4 | 0,48 s → 0,54 s | 1070 → 1160 |
| `weapon-080-pathogen-containment-projector-field` | `weapon-040-pathogen-containment-projector` (+5 %) | 34 → 32 | 5,7 → 8,7 | 57 → 70 | 151,62 → 163,24 | 0,79 s → 0,84 s | 910 → 920 |
| `weapon-081-m41a-pulse-rifle-veteran` | `weapon-001-m41a-pulse-rifle` (+10 %) | 61 → 22 | 7,7 → 7,7 | 99 → 99 | 387,27 → 101,27 | 0,27 s → 1,23 s | 860 → 550 |
| `weapon-082-m41a2-pulse-rifle-veteran` | `weapon-002-m41a2-pulse-rifle` (+10 %) | 50 → 45 | 8,3 → 3,3 | 91 → 18 | 299,64 → 110,43 | 0,4 s → 0,99 s | 990 → 770 |
| `weapon-083-m4a3-service-pistol-veteran` | `weapon-003-m4a3-service-pistol` (+10 %) | 30 → 39 | 9,6 → 4,6 | 9 → 35 | 65,43 → 133,51 | 0,76 s → 0,91 s | 860 → 1060 |
| `weapon-084-vp70-combat-pistol-veteran` | `weapon-004-vp70-combat-pistol` (+10 %) | 56 → 39 | 10,9 → 5,9 | 26 → 52 | 231,08 → 159,18 | 0,22 s → 0,76 s | 970 → 880 |
| `weapon-085-m56-smartgun-veteran` | `weapon-005-m56-smartgun` (+10 %) | 34 → 56 | 12,2 → 7,2 | 43 → 69 | 234,42 → 291,23 | 0,48 s → 0,3 s | 870 → 1140 |
| `weapon-086-m240-incinerator-unit-veteran` | `weapon-006-m240-incinerator-unit` (+10 %) | 26 → 65 | 2,5 → 8,5 | 60 → 86 | 60,5 → 190,5 | 0,79 s → 0,24 s | 500 → 870 |
| `weapon-087-m37a2-pump-shotgun-veteran` | `weapon-007-m37a2-pump-shotgun` (+10 %) | 22 → 63 | 3,8 → 9,8 | 77 → 4 | 8 → 58,15 | non tué en 20 s → 1,35 s | 680 → 910 |
| `weapon-088-m39-submachine-gun-veteran` | `weapon-008-m39-submachine-gun` (+10 %) | 35 → 33 | 5,1 → 11,1 | 94 → 21 | 129,58 → 128,18 | 1,03 s → 0,51 s | 1190 → 940 |
| `weapon-089-m42a-scope-rifle-veteran` | `weapon-009-m42a-scope-rifle` (+10 %) | 68 → 69 | 6,4 → 2 | 12 → 38 | 249,21 → 121,62 | 0,37 s → 1,03 s | 1050 → 1120 |
| `weapon-090-m6b-rocket-launcher-veteran` | `weapon-010-m6b-rocket-launcher` (+10 %) | 150 → 165 | 7,7 → 2,7 | 29 → 55 | 29,69 → 76,16 | 4,11 s → 0 s | 1910 → 2110 |
| `weapon-091-m83-sadar-veteran` | `weapon-011-m83-sadar` (+10 %) | 165 → 182 | 9 → 4 | 46 → 72 | 9,15 → 84,48 | 19,4 s → 0 s | 1590 → 1770 |
| `weapon-092-m5-rpg-veteran` | `weapon-012-m5-rpg` (+10 %) | 180 → 198 | 10,3 → 5,3 | 63 → 89 | 9,03 → 61,54 | 17,43 s → 0 s | 2190 → 2430 |
| `weapon-093-m94-impact-grenade-veteran` | `weapon-013-m94-impact-grenade` (+10 %) | 29 → 53 | 11,6 → 6,6 | 80 → 7 | 63,92 → 99,34 | 2,14 s → 0,9 s | 1070 → 1150 |
| `weapon-094-m40-hedp-grenade-veteran` | `weapon-014-m40-hedp-grenade` (+10 %) | 58 → 72 | 12,9 → 7,9 | 97 → 24 | 45,16 → 58,52 | 2,3 s → 1,49 s | 1150 → 1110 |
| `weapon-095-ua-571-c-sentry-gun-veteran` | `weapon-015-ua-571-c-sentry-gun` (+10 %) | 53 → 48 | 3,2 → 9,2 | 15 → 41 | 113,39 → 275,77 | 1,02 s → 0,4 s | 980 → 1000 |
| `weapon-096-heavy-pulse-rifle-veteran` | `weapon-016-heavy-pulse-rifle` (+10 %) | 35 → 33 | 4,5 → 10,5 | 32 → 58 | 111,71 → 239,83 | 1,21 s → 0,51 s | 520 → 550 |
| `weapon-097-f44aa-pulse-rifle-veteran` | `weapon-017-f44aa-pulse-rifle` (+10 %) | 69 → 33 | 5,8 → 11,8 | 49 → 75 | 314,18 → 243,96 | 0,4 s → 0,55 s | 1070 → 790 |
| `weapon-098-type-88-heavy-assault-rifle-veteran` | `weapon-018-type-88-heavy-assault-rifle` (+10 %) | 71 → 51 | 7,1 → 2,1 | 66 → 92 | 387,33 → 85,62 | 0,34 s → 1,52 s | 1560 → 1390 |
| `weapon-099-ak-4047-pulse-rifle-veteran` | `weapon-019-ak-4047-pulse-rifle` (+10 %) | 25 → 51 | 8,4 → 3,4 | 83 → 10 | 123,27 → 92,75 | 1,16 s → 0,91 s | 820 → 890 |
| `weapon-100-es-4-electroshock-pistol-veteran` | `weapon-020-es-4-electroshock-pistol` (+10 %) | 33 → 31 | 9,7 → 4,7 | 1 → 27 | 9,18 → 76,62 | 12,51 s → 1,17 s | 770 → 810 |
| `weapon-101-357-magnum-revolver-veteran` | `weapon-021-357-magnum-revolver` (+10 %) | 64 → 32 | 11 → 6 | 18 → 44 | 241,84 → 83,34 | 0,23 s → 0,81 s | 720 → 520 |
| `weapon-102-bolt-gun-veteran` | `weapon-022-bolt-gun` (+10 %) | 69 → 42 | 12,3 → 7,3 | 35 → 61 | 243,24 → 129,6 | 0,5 s → 1,07 s | 1040 → 840 |
| `weapon-103-compound-bow-veteran` | `weapon-023-compound-bow` (+10 %) | 56 → 54 | 2,6 → 8,6 | 52 → 78 | 63,75 → 61,08 | 1,52 s → 1,55 s | 1330 → 1380 |
| `weapon-104-harpoon-gun-veteran` | `weapon-024-harpoon-gun` (+10 %) | 33 → 51 | 3,9 → 9,9 | 69 → 95 | 90,97 → 164,1 | 1,42 s → 0,81 s | 860 → 1080 |
| `weapon-105-plasma-rifle-veteran` | `weapon-025-plasma-rifle` (+10 %) | 33 → 40 | 5,2 → 11,2 | 86 → 13 | 87,21 → 109,38 | 0,83 s → 0,34 s | 960 → 860 |
| `weapon-106-combi-stick-veteran` | `weapon-026-combi-stick` (+10 %) | 16 → 45 | 6,5 → 12,5 | 4 → 30 | 14,95 → 71,8 | 9,41 s → 1,55 s | 310 → 590 |
| `weapon-107-smart-disc-veteran` | `weapon-027-smart-disc` (+10 %) | 66 → 32 | 7,8 → 2,8 | 21 → 47 | 75,87 → 30,53 | 1,51 s → 3,77 s | 980 → 710 |
| `weapon-108-wrist-blades-veteran` | `weapon-028-wrist-blades` (+10 %) | 65 → 62 | 9,1 → 4,1 | 38 → 64 | 121,12 → 105,8 | 1,04 s → 1,04 s | 1400 → 1440 |
| `weapon-109-cutting-torch-veteran` | `weapon-029-cutting-torch` (+10 %) | 66 → 45 | 10,4 → 5,4 | 55 → 81 | 94,83 → 53,85 | 1,35 s → 2,04 s | 1130 → 1000 |
| `weapon-110-maintenance-jack-veteran` | `weapon-030-maintenance-jack` (+10 %) | 51 → 86 | 11,7 → 6,7 | 72 → 98 | 90,78 → 153,8 | 1,52 s → 0,54 s | 1100 → 1480 |
| `weapon-111-fire-axe-veteran` | `weapon-031-fire-axe` (+10 %) | 57 → 51 | 2 → 8 | 89 → 16 | 103,78 → 83,8 | 1,02 s → 1,55 s | 810 → 610 |
| `weapon-112-combat-knife-veteran` | `weapon-032-combat-knife` (+10 %) | 45 → 55 | 3,3 → 9,3 | 7 → 33 | 77,78 → 91,8 | 1,54 s → 1,03 s | 740 → 900 |
| `weapon-113-stun-baton-veteran` | `weapon-033-stun-baton` (+10 %) | 57 → 79 | 4,6 → 10,6 | 24 → 50 | 79,83 → 104,85 | 1,36 s → 0,71 s | 1250 → 1610 |
| `weapon-114-sonic-harpoon-veteran` (plafonnée) | `weapon-034-sonic-harpoon` (+10 %) | 75 → 74 | 5,9 → 11,9 | 41 → 67 | 256,1 → 252,27 | 0,54 s → 0,54 s | 1180 → 1230 |
| `weapon-115-neuro-link-disruptor-veteran` | `weapon-035-neuro-link-disruptor` (+10 %) | 47 → 81 | 7,2 → 2,2 | 58 → 84 | 131,54 → 163,67 | 0,62 s → 0,47 s | 1030 → 1400 |
| `weapon-116-ripper-acid-projector-veteran` | `weapon-036-ripper-acid-projector` (+10 %) | 66 → 66 | 8,5 → 3,5 | 75 → 2 | 377,78 → 45,41 | 0,37 s → 3,23 s | 850 → 710 |
| `weapon-117-reef-caster-veteran` | `weapon-037-reef-caster` (+10 %) | 40 → 34 | 9,8 → 4,8 | 92 → 19 | 226,11 → 121,39 | 0,51 s → 0,93 s | 900 → 660 |
| `weapon-118-foundry-nailgun-veteran` | `weapon-038-foundry-nailgun` (+10 %) | 52 → 58 | 11,1 → 6,1 | 10 → 36 | 131,43 → 190,94 | 0,75 s → 0,54 s | 1140 → 1300 |
| `weapon-119-cryo-lance-veteran` (plafonnée) | `weapon-039-cryo-lance` (+10 %) | 48 → 71 | 12,4 → 4 | 27 → 53 | 191,43 → 251,24 | 0,58 s → 0,52 s | 900 → 1170 |
| `weapon-120-pathogen-containment-projector-veteran` | `weapon-040-pathogen-containment-projector` (+10 %) | 39 → 33 | 2,7 → 8,7 | 44 → 70 | 93,44 → 169,24 | 1,15 s → 0,67 s | 920 → 930 |
| `weapon-121-m41a-pulse-rifle-prototype` | `weapon-001-m41a-pulse-rifle` (+15 %) | 46 → 23 | 7,7 → 7,7 | 99 → 99 | 277,27 → 108,61 | 0,41 s → 1,21 s | 740 → 560 |
| `weapon-122-m41a2-pulse-rifle-prototype` | `weapon-002-m41a2-pulse-rifle` (+15 %) | 27 → 47 | 5,3 → 3,3 | 78 → 18 | 90,92 → 116,43 | 1,46 s → 0,98 s | 740 → 780 |
| `weapon-123-m4a3-service-pistol-prototype` | `weapon-003-m4a3-service-pistol` (+15 %) | 57 → 40 | 6,6 → 4,6 | 95 → 35 | 284,72 → 137,84 | 0,35 s → 0,92 s | 1470 → 1070 |
| `weapon-124-vp70-combat-pistol-prototype` | `weapon-004-vp70-combat-pistol` (+15 %) | 41 → 40 | 7,9 → 5,9 | 13 → 52 | 125,77 → 164,35 | 0,53 s → 0,74 s | 800 → 880 |
| `weapon-125-m56-smartgun-prototype` | `weapon-005-m56-smartgun` (+15 %) | 69 → 59 | 9,2 → 7,2 | 30 → 69 | 430,77 → 309,23 | 0,25 s → 0,34 s | 1170 → 1160 |
| `weapon-126-m240-incinerator-unit-prototype` | `weapon-006-m240-incinerator-unit` (+15 %) | 25 → 68 | 10,5 → 8,5 | 47 → 86 | 57,17 → 200,5 | 0,86 s → 0,27 s | 470 → 890 |
| `weapon-127-m37a2-pump-shotgun-prototype` | `weapon-007-m37a2-pump-shotgun` (+15 %) | 51 → 66 | 11,8 → 9,8 | 64 → 4 | 8 → 61,48 | non tué en 20 s → 0,98 s | 940 → 940 |
| `weapon-128-m39-submachine-gun-prototype` | `weapon-008-m39-submachine-gun` (+15 %) | 36 → 35 | 2,1 → 11,1 | 81 → 21 | 60,26 → 138,52 | 1,94 s → 0,47 s | 1160 → 960 |
| `weapon-129-m42a-scope-rifle-prototype` | `weapon-009-m42a-scope-rifle` (+15 %) | 61 → 72 | 3,4 → 2 | 98 → 38 | 176,03 → 127,62 | 0,6 s → 1,01 s | 1180 → 1150 |
| `weapon-130-m6b-rocket-launcher-prototype` | `weapon-010-m6b-rocket-launcher` (+15 %) | 150 → 173 | 4,7 → 2,7 | 16 → 55 | 19,42 → 80,08 | 6,2 s → 0 s | 1880 → 2180 |
| `weapon-131-m83-sadar-prototype` | `weapon-011-m83-sadar` (+15 %) | 165 → 190 | 6 → 4 | 33 → 72 | 8,66 → 88,39 | 19,49 s → 0 s | 1560 → 1840 |
| `weapon-132-m5-rpg-prototype` | `weapon-012-m5-rpg` (+15 %) | 180 → 207 | 7,3 → 5,3 | 50 → 89 | 13,92 → 64,47 | 10,38 s → 0 s | 2160 → 2520 |
| `weapon-133-m94-impact-grenade-prototype` | `weapon-013-m94-impact-grenade` (+15 %) | 30 → 55 | 8,6 → 6,6 | 67 → 7 | 67,17 → 111,31 | 1,86 s → 0,88 s | 1040 → 1170 |
| `weapon-134-m40-hedp-grenade-prototype` | `weapon-014-m40-hedp-grenade` (+15 %) | 35 → 75 | 9,9 → 7,9 | 84 → 24 | 23,06 → 61,59 | 4,58 s → 1,54 s | 910 → 1140 |
| `weapon-135-ua-571-c-sentry-gun-prototype` | `weapon-015-ua-571-c-sentry-gun` (+15 %) | 46 → 51 | 11,2 → 9,2 | 2 → 41 | 12,79 → 296,27 | non tué en 20 s → 0,4 s | 890 → 1030 |
| `weapon-136-heavy-pulse-rifle-prototype` | `weapon-016-heavy-pulse-rifle` (+15 %) | 16 → 35 | 12,5 → 10,5 | 19 → 58 | 41,65 → 259,16 | 1,6 s → 0,51 s | 340 → 570 |
| `weapon-137-f44aa-pulse-rifle-prototype` (plafonnée) | `weapon-017-f44aa-pulse-rifle` (+15 %) | 64 → 33 | 2,8 → 11,8 | 36 → 75 | 148,83 → 243,96 | 0,77 s → 0,51 s | 990 → 790 |
| `weapon-138-type-88-heavy-assault-rifle-prototype` | `weapon-018-type-88-heavy-assault-rifle` (+15 %) | 72 → 53 | 4,1 → 2,1 | 53 → 92 | 244,6 → 89,62 | 0,52 s → 1,52 s | 1530 → 1410 |
| `weapon-139-ak-4047-pulse-rifle-prototype` | `weapon-019-ak-4047-pulse-rifle` (+15 %) | 68 → 53 | 5,4 → 3,4 | 70 → 10 | 299,05 → 97,09 | 0,4 s → 0,91 s | 1180 → 910 |
| `weapon-140-es-4-electroshock-pistol-prototype` | `weapon-020-es-4-electroshock-pistol` (+15 %) | 30 → 32 | 6,7 → 4,7 | 87 → 27 | 77,71 → 75,2 | 1,12 s → 1,18 s | 940 → 820 |
| `weapon-141-357-magnum-revolver-prototype` | `weapon-021-357-magnum-revolver` (+15 %) | 43 → 33 | 8 → 6 | 5 → 44 | 133,44 → 86,84 | 0,38 s → 0,81 s | 530 → 530 |
| `weapon-142-bolt-gun-prototype` | `weapon-022-bolt-gun` (+15 %) | 40 → 44 | 9,3 → 7,3 | 22 → 61 | 116,64 → 137,27 | 1,05 s → 0,81 s | 730 → 860 |
| `weapon-143-compound-bow-prototype` | `weapon-023-compound-bow` (+15 %) | 71 → 56 | 10,6 → 8,6 | 39 → 78 | 83,75 → 63,75 | 1,56 s → 1,56 s | 1470 → 1410 |
| `weapon-144-harpoon-gun-prototype` | `weapon-024-harpoon-gun` (+15 %) | 24 → 53 | 11,9 → 9,9 | 56 → 95 | 60,61 → 171,77 | 2,09 s → 0,81 s | 750 → 1100 |
| `weapon-145-plasma-rifle-prototype` | `weapon-025-plasma-rifle` (+15 %) | 74 → 41 | 2,2 → 11,2 | 73 → 13 | 148,5 → 112,54 | 0,48 s → 0,31 s | 1310 → 870 |
| `weapon-146-combi-stick-prototype` | `weapon-026-combi-stick` (+15 %) | 23 → 47 | 3,5 → 12,5 | 90 → 30 | 30,12 → 75,8 | 4,49 s → 1,55 s | 540 → 610 |

Limites : une cible (guerrier, 137 PV, blindage 26) à une distance par arme ; une mesure par arme, le M56 mesuré deux fois dans la passe (261,23 les deux fois) ; le plafond est jugé sur le DPS soutenu et la rafale de ce même relevé.

## Prix des finitions (LD-5) — décision du propriétaire du 29 novembre 2026

Décision LD-5 → B. Valeurs **[PROPOSÉ]** ; données : `finishesV188.pricesLd5V188` dans [`stand-de-tir-reglages-v188.json`](stand-de-tir-reglages-v188.json) (et `price.lotD` / `price.after` de chaque ligne de finition).

- **Règle.** Le prix d'armurerie d'une finition est celui de son modèle de base (même règle `getProcurementQuote`, `src/save.js` : dégâts, chargeur, pénétration et **rareté du modèle**) majoré de **10 %** (Field), **20 %** (Veteran) ou **30 %** (Prototype), arrondi à la dizaine supérieure ; la remise de la recherche « logistique du vaisseau » s'applique comme avant. Code : `WEAPON_FINISH_PRICE_BONUS_V188` (`src/content-core-v50.js`). Les statistiques de combat ne changent pas (passe du 28 novembre).
- **Changement par rapport à la règle du lot D** (prix calculé sur la finition elle-même, colonne « Prix » du tableau ci-dessus) : **106 hausses**, au total **+14 630 crédits** ; **aucune baisse**, aucun prix égal. Par finition, somme des prix : Field 41 610 → 44 570 (40 armes), Veteran 42 660 → 48 640 (40), Prototype 28 150 → 33 840 (26). Raison : chaque finition a la même rareté que son modèle et en prend le chargeur et la pénétration ; seuls ses dégâts (+5 / +10 / +15 %) pesaient dans l'ancien prix, soit quelques pour cent de plus que le modèle, alors que la nouvelle majoration est de 10 à 30 %.
- **Inchangés** : les 113 modèles de base et les 64 ajouts des lots B et C.

| Finition | Marque | Prix du modèle | Prix lot D | Prix LD-5 | Écart |
| --- | --- | --- | --- | --- | --- |
| `weapon-041-m41a-pulse-rifle-field` | Field | 530 | 540 | 590 | +50 |
| `weapon-042-m41a2-pulse-rifle-field` | Field | 730 | 750 | 800 | +50 |
| `weapon-043-m4a3-service-pistol-field` | Field | 1010 | 1030 | 1110 | +80 |
| `weapon-044-vp70-combat-pistol-field` | Field | 840 | 860 | 920 | +60 |
| `weapon-045-m56-smartgun-field` | Field | 1090 | 1120 | 1200 | +80 |
| `weapon-046-m240-incinerator-unit-field` | Field | 820 | 840 | 900 | +60 |
| `weapon-047-m37a2-pump-shotgun-field` | Field | 850 | 880 | 930 | +50 |
| `weapon-048-m39-submachine-gun-field` | Field | 900 | 920 | 990 | +70 |
| `weapon-049-m42a-scope-rifle-field` | Field | 1060 | 1090 | 1170 | +80 |
| `weapon-050-m6b-rocket-launcher-field` | Field | 1970 | 2040 | 2170 | +130 |
| `weapon-051-m83-sadar-field` | Field | 1640 | 1700 | 1800 | +100 |
| `weapon-052-m5-rpg-field` | Field | 2260 | 2340 | 2480 | +140 |
| `weapon-053-m94-impact-grenade-field` | Field | 1080 | 1110 | 1190 | +80 |
| `weapon-054-m40-hedp-grenade-field` | Field | 1050 | 1080 | 1150 | +70 |
| `weapon-055-ua-571-c-sentry-gun-field` | Field | 960 | 980 | 1060 | +80 |
| `weapon-056-heavy-pulse-rifle-field` | Field | 530 | 550 | 580 | +30 |
| `weapon-057-f44aa-pulse-rifle-field` | Field | 760 | 780 | 830 | +50 |
| `weapon-058-type-88-heavy-assault-rifle-field` | Field | 1330 | 1350 | 1460 | +110 |
| `weapon-059-ak-4047-pulse-rifle-field` | Field | 840 | 860 | 930 | +70 |
| `weapon-060-es-4-electroshock-pistol-field` | Field | 780 | 790 | 860 | +70 |
| `weapon-061-357-magnum-revolver-field` | Field | 490 | 500 | 540 | +40 |
| `weapon-062-bolt-gun-field` | Field | 800 | 820 | 880 | +60 |
| `weapon-063-compound-bow-field` | Field | 1320 | 1340 | 1450 | +110 |
| `weapon-064-harpoon-gun-field` | Field | 1040 | 1060 | 1140 | +80 |
| `weapon-065-plasma-rifle-field` | Field | 820 | 840 | 910 | +70 |
| `weapon-066-combi-stick-field` | Field | 560 | 580 | 620 | +40 |
| `weapon-067-smart-disc-field` | Field | 680 | 690 | 750 | +60 |
| `weapon-068-wrist-blades-field` | Field | 1360 | 1400 | 1500 | +100 |
| `weapon-069-cutting-torch-field` | Field | 960 | 980 | 1060 | +80 |
| `weapon-070-maintenance-jack-field` | Field | 1410 | 1440 | 1550 | +110 |
| `weapon-071-fire-axe-field` | Field | 570 | 590 | 630 | +40 |
| `weapon-072-combat-knife-field` | Field | 850 | 880 | 940 | +60 |
| `weapon-073-stun-baton-field` | Field | 1520 | 1570 | 1670 | +100 |
| `weapon-074-sonic-harpoon-field` | Field | 1210 | 1250 | 1330 | +80 |
| `weapon-075-neuro-link-disruptor-field` | Field | 1340 | 1370 | 1470 | +100 |
| `weapon-076-ripper-acid-projector-field` | Field | 660 | 680 | 720 | +40 |
| `weapon-077-reef-caster-field` | Field | 630 | 650 | 690 | +40 |
| `weapon-078-foundry-nailgun-field` | Field | 1240 | 1280 | 1360 | +80 |
| `weapon-079-cryo-lance-field` | Field | 1140 | 1160 | 1250 | +90 |
| `weapon-080-pathogen-containment-projector-field` | Field | 900 | 920 | 990 | +70 |
| `weapon-081-m41a-pulse-rifle-veteran` | Veteran | 530 | 550 | 640 | +90 |
| `weapon-082-m41a2-pulse-rifle-veteran` | Veteran | 730 | 770 | 870 | +100 |
| `weapon-083-m4a3-service-pistol-veteran` | Veteran | 1010 | 1060 | 1210 | +150 |
| `weapon-084-vp70-combat-pistol-veteran` | Veteran | 840 | 880 | 1010 | +130 |
| `weapon-085-m56-smartgun-veteran` | Veteran | 1090 | 1140 | 1310 | +170 |
| `weapon-086-m240-incinerator-unit-veteran` | Veteran | 820 | 870 | 980 | +110 |
| `weapon-087-m37a2-pump-shotgun-veteran` | Veteran | 850 | 910 | 1020 | +110 |
| `weapon-088-m39-submachine-gun-veteran` | Veteran | 900 | 940 | 1080 | +140 |
| `weapon-089-m42a-scope-rifle-veteran` | Veteran | 1060 | 1120 | 1280 | +160 |
| `weapon-090-m6b-rocket-launcher-veteran` | Veteran | 1970 | 2110 | 2360 | +250 |
| `weapon-091-m83-sadar-veteran` | Veteran | 1640 | 1770 | 1970 | +200 |
| `weapon-092-m5-rpg-veteran` | Veteran | 2260 | 2430 | 2710 | +280 |
| `weapon-093-m94-impact-grenade-veteran` | Veteran | 1080 | 1150 | 1300 | +150 |
| `weapon-094-m40-hedp-grenade-veteran` | Veteran | 1050 | 1110 | 1260 | +150 |
| `weapon-095-ua-571-c-sentry-gun-veteran` | Veteran | 960 | 1000 | 1150 | +150 |
| `weapon-096-heavy-pulse-rifle-veteran` | Veteran | 530 | 550 | 640 | +90 |
| `weapon-097-f44aa-pulse-rifle-veteran` | Veteran | 760 | 790 | 910 | +120 |
| `weapon-098-type-88-heavy-assault-rifle-veteran` | Veteran | 1330 | 1390 | 1590 | +200 |
| `weapon-099-ak-4047-pulse-rifle-veteran` | Veteran | 840 | 890 | 1010 | +120 |
| `weapon-100-es-4-electroshock-pistol-veteran` | Veteran | 780 | 810 | 940 | +130 |
| `weapon-101-357-magnum-revolver-veteran` | Veteran | 490 | 520 | 590 | +70 |
| `weapon-102-bolt-gun-veteran` | Veteran | 800 | 840 | 960 | +120 |
| `weapon-103-compound-bow-veteran` | Veteran | 1320 | 1380 | 1580 | +200 |
| `weapon-104-harpoon-gun-veteran` | Veteran | 1040 | 1080 | 1250 | +170 |
| `weapon-105-plasma-rifle-veteran` | Veteran | 820 | 860 | 990 | +130 |
| `weapon-106-combi-stick-veteran` | Veteran | 560 | 590 | 670 | +80 |
| `weapon-107-smart-disc-veteran` | Veteran | 680 | 710 | 810 | +100 |
| `weapon-108-wrist-blades-veteran` | Veteran | 1360 | 1440 | 1640 | +200 |
| `weapon-109-cutting-torch-veteran` | Veteran | 960 | 1000 | 1150 | +150 |
| `weapon-110-maintenance-jack-veteran` | Veteran | 1410 | 1480 | 1690 | +210 |
| `weapon-111-fire-axe-veteran` | Veteran | 570 | 610 | 690 | +80 |
| `weapon-112-combat-knife-veteran` | Veteran | 850 | 900 | 1020 | +120 |
| `weapon-113-stun-baton-veteran` | Veteran | 1520 | 1610 | 1830 | +220 |
| `weapon-114-sonic-harpoon-veteran` | Veteran | 1210 | 1230 | 1460 | +230 |
| `weapon-115-neuro-link-disruptor-veteran` | Veteran | 1340 | 1400 | 1600 | +200 |
| `weapon-116-ripper-acid-projector-veteran` | Veteran | 660 | 710 | 790 | +80 |
| `weapon-117-reef-caster-veteran` | Veteran | 630 | 660 | 760 | +100 |
| `weapon-118-foundry-nailgun-veteran` | Veteran | 1240 | 1300 | 1480 | +180 |
| `weapon-119-cryo-lance-veteran` | Veteran | 1140 | 1170 | 1360 | +190 |
| `weapon-120-pathogen-containment-projector-veteran` | Veteran | 900 | 930 | 1080 | +150 |
| `weapon-121-m41a-pulse-rifle-prototype` | Prototype | 530 | 560 | 690 | +130 |
| `weapon-122-m41a2-pulse-rifle-prototype` | Prototype | 730 | 780 | 940 | +160 |
| `weapon-123-m4a3-service-pistol-prototype` | Prototype | 1010 | 1070 | 1310 | +240 |
| `weapon-124-vp70-combat-pistol-prototype` | Prototype | 840 | 880 | 1090 | +210 |
| `weapon-125-m56-smartgun-prototype` | Prototype | 1090 | 1160 | 1420 | +260 |
| `weapon-126-m240-incinerator-unit-prototype` | Prototype | 820 | 890 | 1060 | +170 |
| `weapon-127-m37a2-pump-shotgun-prototype` | Prototype | 850 | 940 | 1100 | +160 |
| `weapon-128-m39-submachine-gun-prototype` | Prototype | 900 | 960 | 1170 | +210 |
| `weapon-129-m42a-scope-rifle-prototype` | Prototype | 1060 | 1150 | 1380 | +230 |
| `weapon-130-m6b-rocket-launcher-prototype` | Prototype | 1970 | 2180 | 2560 | +380 |
| `weapon-131-m83-sadar-prototype` | Prototype | 1640 | 1840 | 2130 | +290 |
| `weapon-132-m5-rpg-prototype` | Prototype | 2260 | 2520 | 2930 | +410 |
| `weapon-133-m94-impact-grenade-prototype` | Prototype | 1080 | 1170 | 1410 | +240 |
| `weapon-134-m40-hedp-grenade-prototype` | Prototype | 1050 | 1140 | 1360 | +220 |
| `weapon-135-ua-571-c-sentry-gun-prototype` | Prototype | 960 | 1030 | 1250 | +220 |
| `weapon-136-heavy-pulse-rifle-prototype` | Prototype | 530 | 570 | 690 | +120 |
| `weapon-137-f44aa-pulse-rifle-prototype` | Prototype | 760 | 790 | 980 | +190 |
| `weapon-138-type-88-heavy-assault-rifle-prototype` | Prototype | 1330 | 1410 | 1720 | +310 |
| `weapon-139-ak-4047-pulse-rifle-prototype` | Prototype | 840 | 910 | 1090 | +180 |
| `weapon-140-es-4-electroshock-pistol-prototype` | Prototype | 780 | 820 | 1020 | +200 |
| `weapon-141-357-magnum-revolver-prototype` | Prototype | 490 | 530 | 640 | +110 |
| `weapon-142-bolt-gun-prototype` | Prototype | 800 | 860 | 1040 | +180 |
| `weapon-143-compound-bow-prototype` | Prototype | 1320 | 1410 | 1710 | +300 |
| `weapon-144-harpoon-gun-prototype` | Prototype | 1040 | 1100 | 1350 | +250 |
| `weapon-145-plasma-rifle-prototype` | Prototype | 820 | 870 | 1070 | +200 |
| `weapon-146-combi-stick-prototype` | Prototype | 560 | 610 | 730 | +120 |

## Chargeurs publiés (spec 022, 22 décembre 2026)

Huit modèles et leurs 24 finitions portent le chargeur publié pour l’arme (`src/weapons-v188.js`, sources dans `specs/022-chiffres-des-armes/spec.md`, toutes secondaires). Dégâts, cadence et rechargement sont ajustés [PROPOSÉ] pour garder une puissance voisine. Mêmes conditions qu’au-dessus : 6 s de tir tenu sur une cible de 5 000 points, puis un Guerrier. Les lignes plus anciennes de ce document décrivent l’état d’avant. Le M56 reste le plafond des armes tenues en main ; ses finitions, l’incinérateur et la sentinelle en sont exemptés.

| Arme | Dégâts | Chargeur | DPS tenu avant | DPS tenu après | Rafale | Guerrier (s) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `weapon-002-m41a2-pulse-rifle` | 21 | 69 | 98,43 | 93,94 | 98,21 | 1,36 |
| `weapon-003-m4a3-service-pistol` | 41 | 12 | 116,18 | 103,9 | 137,86 | 0,95 |
| `weapon-005-m56-smartgun` | 36 | 200 | 261,23 | 280,62 | 285,38 | 0,41 |
| `weapon-006-m240-incinerator-unit` | 56 | 200 | 170,5 | 160,5 | 191,6 | 0,2 |
| `weapon-008-m39-submachine-gun` | 23 | 48 | 109,05 | 108,61 | 113,54 | 1,22 |
| `weapon-009-m42a-scope-rifle` | 68 | 15 | 109,62 | 119,62 | 119,62 | 1,02 |
| `weapon-015-ua-571-c-sentry-gun` | 32 | 500 | 248,43 | 239,5 | 243,56 | 0,51 |
| `weapon-017-f44aa-pulse-rifle` | 29 | 400 | 214,46 | 204,63 | 208,1 | 0,61 |
| `weapon-042-m41a2-pulse-rifle-field` | 22 | 69 | 104,43 | 101,27 | 105,88 | 1,22 |
| `weapon-043-m4a3-service-pistol-field` | 43 | 12 | 124,84 | 110,23 | 146,26 | 0,71 |
| `weapon-045-m56-smartgun-field` | 38 | 200 | 279,23 | 300,29 | 305,38 | 0,41 |
| `weapon-046-m240-incinerator-unit-field` | 59 | 200 | 180,5 | 170,5 | 203,6 | 0,2 |
| `weapon-048-m39-submachine-gun-field` | 24 | 48 | 123,02 | 115,94 | 121,21 | 1,09 |
| `weapon-049-m42a-scope-rifle-field` | 71 | 15 | 115,62 | 125,62 | 125,62 | 1,02 |
| `weapon-055-ua-571-c-sentry-gun-field` | 34 | 500 | 262,1 | 259,17 | 263,56 | 0,51 |
| `weapon-057-f44aa-pulse-rifle-field` | 30 | 400 | 234,13 | 214,46 | 218,1 | 0,61 |
| `weapon-082-m41a2-pulse-rifle-veteran` | 23 | 69 | 110,43 | 108,61 | 113,54 | 1,22 |
| `weapon-083-m4a3-service-pistol-veteran` | 45 | 12 | 133,51 | 116,56 | 154,66 | 0,71 |
| `weapon-085-m56-smartgun-veteran` | 40 | 200 | 291,23 | 319,96 | 325,38 | 0,41 |
| `weapon-086-m240-incinerator-unit-veteran` | 62 | 200 | 190,5 | 180,5 | 215,6 | 0,2 |
| `weapon-088-m39-submachine-gun-veteran` | 25 | 48 | 128,18 | 123,27 | 128,88 | 1,09 |
| `weapon-089-m42a-scope-rifle-veteran` | 75 | 15 | 121,62 | 133,62 | 133,62 | 1,02 |
| `weapon-095-ua-571-c-sentry-gun-veteran` | 35 | 500 | 275,77 | 269 | 273,56 | 0,51 |
| `weapon-097-f44aa-pulse-rifle-veteran` | 32 | 400 | 243,96 | 234,13 | 238,1 | 0,51 |
| `weapon-122-m41a2-pulse-rifle-prototype` | 24 | 69 | 116,43 | 115,94 | 121,21 | 1,09 |
| `weapon-123-m4a3-service-pistol-prototype` | 47 | 12 | 137,84 | 122,9 | 163,07 | 0,71 |
| `weapon-125-m56-smartgun-prototype` | 41 | 200 | 309,23 | 329,79 | 335,38 | 0,41 |
| `weapon-126-m240-incinerator-unit-prototype` | 64 | 200 | 200,5 | 187,17 | 223,6 | 0,2 |
| `weapon-128-m39-submachine-gun-prototype` | 26 | 48 | 138,52 | 130,61 | 136,54 | 0,95 |
| `weapon-129-m42a-scope-rifle-prototype` | 78 | 15 | 127,62 | 139,62 | 139,62 | 0,51 |
| `weapon-135-ua-571-c-sentry-gun-prototype` | 37 | 500 | 296,27 | 288,67 | 293,56 | 0,41 |
| `weapon-137-f44aa-pulse-rifle-prototype` | 33 | 400 | 243,96 | 243,96 | 248,1 | 0,51 |

## Lot D : les 25 armes ajoutées (spec 023, 22 décembre 2026)

Mêmes conditions : tir tenu de 6 s sur une cible de 5 000 points, puis un Guerrier. Valeurs [PROPOSÉ]. Le M56 reste le plafond des armes tenues en main (280,62 DPS tenus).

| Arme | Dégâts | Chargeur | DPS tenu | Rafale | Guerrier (s) |
| --- | ---: | ---: | ---: | ---: | ---: |
| `weapon-302-m41ae2-heavy-pulse-rifle` | 24 | 300 | 155,46 | 163,37 | 0,82 |
| `weapon-303-m78-pig-plasma-rifle` | 190 | 30 | 61,51 | — | 0 |
| `weapon-304-m83a2-sadar` | 150 | 1 | 45,88 | 94,15 | 0 |
| `weapon-305-m38-smartgun` | 27 | 200 | 137,94 | 144,21 | 0,95 |
| `weapon-306-ua-571-d-laser-sentry` | 78 | 120 | 114,83 | 160,77 | 0,17 |
| `weapon-307-ua-571-f-grenade-sentry` | 52 | 24 | 69,33 | 69,33 | 1,94 |
| `weapon-308-harrington-automatic-rifle` | 27 | 30 | 94,05 | 144,21 | 0,95 |
| `weapon-309-weyland-storm-rifle` | 26 | 40 | 118,73 | 136,54 | 0,95 |
| `weapon-310-m41-darnall-prototype` | 35 | 60 | 160,86 | 160,86 | 0,85 |
| `weapon-311-m41a-mk2-pulse-rifle` | 22 | 60 | 101,27 | 105,88 | 1,22 |
| `weapon-312-m41e-pulse-rifle` | 21 | 60 | 93,94 | 98,21 | 1,36 |
| `weapon-313-ripley-pulse-rifle-mark-2` | 23 | 95 | 145,63 | 148,1 | 0,92 |
| `weapon-314-f44a-pulse-rifle` | 20 | 120 | 116,13 | 118,1 | 1,12 |
| `weapon-315-l36-halberd-mk2` | 17 | 45 | 66,08 | 88,1 | 1,53 |
| `weapon-316-ev-87-zvezda-mk2` | 29 | 40 | 78,47 | 94,16 | 0,85 |
| `weapon-317-bd-14-gecho` | 25 | 36 | 100,86 | 128,88 | 1,09 |
| `weapon-318-type-102-directed-force-sniper` | 98 | 6 | 89,81 | 89,81 | 1,02 |
| `weapon-319-m39a2-smg` | 16 | 48 | 62,48 | 78,1 | 1,73 |
| `weapon-320-bd-21-khokosh-smg` | 21 | 40 | 85,4 | 98,21 | 1,36 |
| `weapon-321-x43a-barrage-flechette-smg` | 18 | 42 | 68,67 | 101,37 | 1,33 |
| `weapon-322-m4-service-pistol` | 27 | 15 | 59,57 | 81,51 | 1,67 |
| `weapon-323-p649-hel-mk2` | 115 | 12 | 73,03 | — | 1,84 |
| `weapon-324-skeeter-launcher` | 92 | 5 | 67,17 | 80,6 | 1,12 |
| `weapon-325-mega-grenade` | 105 | 2 | 96,51 | 82,72 | 0,78 |
| `weapon-326-pulse-bomb` | 160 | 1 | 89,79 | 0 | 0,78 |

## VP70 et armes à projectile unique (23 décembre 2026)

Décisions RN-9 et RN-12 du propriétaire : VP70 à 18 coups ; bolt gun, arc, harpon et harpon sonique chargés d'un projectile à la fois. Dégâts, cadence et rechargement [PROPOSÉ]. Mêmes conditions qu'au-dessus. Aucune de ces armes ne dépasse le M56.

| Arme | Dégâts | Chargeur | DPS tenu avant | DPS tenu après | Rafale | Guerrier (s) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `weapon-004-vp70-combat-pistol` | 39 | 18 | 147,45 | 138,64 | 184,86 | 0,68 |
| `weapon-022-bolt-gun` | 150 | 1 | 114,27 | 94,54 | 189,59 | 0 |
| `weapon-023-compound-bow` | 95 | 1 | 54,41 | 57,87 | — | 1,6 |
| `weapon-024-harpoon-gun` | 170 | 1 | 144,94 | 80,91 | 216,32 | 0 |
| `weapon-034-sonic-harpoon` | 165 | 1 | 244,6 | 104,54 | 209,64 | 0 |
| `weapon-044-vp70-combat-pistol-field` | 41 | 18 | 153,65 | 147,64 | 196,86 | 0,68 |
| `weapon-062-bolt-gun-field` | 158 | 1 | 121,94 | 99,87 | 200,28 | 0 |
| `weapon-063-compound-bow-field` | 100 | 1 | 57,08 | 61,21 | — | 1,6 |
| `weapon-064-harpoon-gun-field` | 179 | 1 | 152,6 | 85,41 | 228,36 | 0 |
| `weapon-074-sonic-harpoon-field` | 173 | 1 | 259,94 | 109,87 | 220,33 | 0 |
| `weapon-084-vp70-combat-pistol-veteran` | 43 | 18 | 159,18 | 156,64 | 208,86 | 0,51 |
| `weapon-102-bolt-gun-veteran` | 165 | 1 | 129,6 | 104,54 | 209,64 | 0 |
| `weapon-103-compound-bow-veteran` | 105 | 1 | 61,08 | 64,54 | — | 1,6 |
| `weapon-104-harpoon-gun-veteran` | 187 | 1 | 164,1 | 89,41 | 239,05 | 0 |
| `weapon-114-sonic-harpoon-veteran` | 182 | 1 | 252,27 | 115,87 | 232,37 | 0 |
| `weapon-124-vp70-combat-pistol-prototype` | 45 | 18 | 164,35 | 165,64 | 220,86 | 0,51 |
| `weapon-142-bolt-gun-prototype` | 173 | 1 | 137,27 | 109,87 | 220,33 | 0 |
| `weapon-143-compound-bow-prototype` | 109 | 1 | 63,75 | 67,21 | — | 1,6 |
| `weapon-144-harpoon-gun-prototype` | 195 | 1 | 171,77 | 93,41 | 249,75 | 0 |
