# Alien: Covenant — continuation V019 : Ricks et Oram

Les **16 images originales V015** des marches de Ricks et d’Oram sont maintenant reliées à leurs deux présences existantes sur la passerelle. Aucun nouveau PNG n’est produit. La production conserve **155 images : 97 dans le rendu et 58 au catalogue**. Le jeu sert **8 cycles complets et 64 phases**, dont quatre marches de PNJ. Les deux séries publiées mais non intégrées sont désormais raccordées ; les autres manques restent ouverts.

Cette annexe prolonge la [bible V018](BIBLE_COVENANT_V018.md), qui hérite de la bible exhaustive V017. Leurs documents, les manifestes historiques, les références et les PNG gardent leurs octets. [Inventaire et preuves structurés](BIBLE_COVENANT_V019.json) · [Lecture visuelle](BIBLE_COVENANT_V019.html).

## Admissions précises

| Cycle | Consommateur existant | Phases | Cadence | Retrait natif après visite |
| --- | --- | ---: | ---: | --- |
| `ricks-walk` | `ricks-bridge` · `bridge` | 8 | 1.8 rad/s | `infirmary` |
| `oram-walk` | `oram-bridge` · `bridge` | 8 | 2.1 rad/s | `landing` |

Les [promotions V019](NPC_WALK_ADMISSIONS_V019.json) référencent les propositions et les géométries du manifeste V015 inchangé. Les 16 PNG sont décodés et mesurés par le synchroniseur ; leur alpha, leurs pivots, leurs dimensions et leurs empreintes sont conservés. Aucun accessoire V015 ni aucune série incomplète n’est admis par extension de dossier.

La marche requiert le bon acteur, son profil, la passerelle, les mains libres et un déplacement effectivement observé entre deux instants consécutifs de la simulation. Une intention bloquée, un personnage en l’air, une arme, un changement de pièce ou une ancienne instance d’acteur gardent le rendu natif. L’observation appartient au renderer ; elle n’entre pas dans la sauvegarde. Des observations séparées permettent aux deux personnages de marcher dans la même pièce sans s’effacer mutuellement. Un état ou une horloge remplacés invalident ces observations. Le retrait d’Oram après `landing` et de Ricks après `infirmary` reste celui du moteur existant.

Les 67 connexions, 134 seuils, 630 occurrences de props, routes, vitesses, collisions, dialogues et règles de progression ne changent pas.

## Vérification de cette passe

- **55/55 tests Node**, dont cinq nouveaux : admissions strictes, deux vraies patrouilles observées ensemble, huit phases dans les deux sens, refus des états incompatibles, acteurs retirés et échec d’une phase. Canvas et Image utilisent des doubles déclarés ; le simulateur des patrouilles est le moteur existant.
- **10/10 contrôles Chromium**, dans deux contextes : normal et requête de `ricks-walk-04.png` interrompue volontairement. Les seize originaux sont décodés normalement ; les 32 combinaisons phase/direction des deux PNJ sont vues sur leurs déplacements natifs. L’échec d’une phase retire tout le cycle de Ricks, tandis qu’Oram conserve ses huit phases.
- La [preuve navigateur](qa/v019/browser.json) épingle les sources et les seize PNG ; leurs empreintes sont identiques avant/après observation. Le rendu ne modifie pas l’état de simulation. Zéro erreur de page.
- [Capture native normale](qa/v019/npc-bridge-normal.png) · [Capture du repli après échec](qa/v019/npc-bridge-failed-phase.png).

**Conditions déclarées :** entrée de test `go('bridge', true)` et position initiale du joueur x1505/z0,92 ; ensuite temps RAF réel, routes, vitesses, phases et sens natifs. Aucun acteur ni aucune horloge n’est affecté par l’observateur. Il s’agit d’un contrôle préparé de rendu et de mouvement, pas d’une campagne parcourue ni d’une recette humaine. Les résultats concernent les fichiers dont les empreintes sont dans le reçu ; ils ne valent pas une réussite CI distante.

Commandes reproductibles :

```sh
python3 scripts/sync-covenant-sprites-v011.py
node --test modules/covenant/qa/sprite-v011.test.cjs
python3 scripts/qa-covenant-npc-v019.py --output /tmp/covenant-npc-v019-nouvelle-recette
python3 scripts/build-covenant-bible-v019.py
```

## Fidélité et travail restant

Les photographies de référence et les limites propres aux deux personnages restent consignées dans le manifeste V015 : les habits supérieurs sont documentés, certaines jambes, chaussures, vues opposées et détails restent des reconstructions. Les mouvements générés adaptent la marche au jeu ; ils ne sont pas de la capture de mouvement du film. **Aucune fidélité 1:1 n’est certifiée.**

- Douze profils PNJ mobiles restent sans cycle de marche publié et intégré ; les trois profils sans consommateur mobile restent distincts.
- Les cinq poses de David ne forment pas un cycle complet et ne sont pas promues.
- Les quatre profils joueurs restent sans cycle de course PNG.
- Reprendre les proportions et la distribution du graphisme rouge de la grande porte ; le candidat reste hors production.
- Documenter séparément tout état fermé du sas latéral ou ouvert de la grande porte avant de produire un autre état.
- Valider un consommateur existant, la projection, le passage, les collisions et les interactions avant une admission dans le rendu.
- Les trois états intermédiaires de l’iris du Juggernaut restent manquants ; les deux vues historiques sont conservées.
