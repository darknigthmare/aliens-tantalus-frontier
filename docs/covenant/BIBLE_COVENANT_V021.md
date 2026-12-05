# Alien: Covenant — V021 : Faris marche dans le cockpit

**Huit nouveaux PNG originaux** forment un cycle complet de Faris, raccordé à sa présence existante `faris-cockpit`. Les huit cycles précédents étaient déjà intégrés ; ce neuvième cycle est une nouvelle production. **163 images uniques : 107 dans le rendu, 56 au catalogue ; 9 cycles et 72 phases**, dont cinq marches de PNJ. Onze profils PNJ mobiles restent sans marche PNG intégrée.

Cette annexe hérite de la [bible V020](BIBLE_COVENANT_V020.md). Les bibles V017/V018/V019/V020, les manifestes et PNG historiques gardent leurs octets. [Inventaire JSON](BIBLE_COVENANT_V021.json) · [Lecture visuelle](BIBLE_COVENANT_V021.html).

## Production et consommateur réel

Les [huit originaux V021](../../assets/openai/sprites/alien-covenant-v021/manifest.json) conservent leurs dimensions natives 1024×1536 et leurs octets ImageGen, sans découpe, recoloration ou redimensionnement. Alpha, bornes et appuis sont mesurés sur chaque PNG ; une même échelle pixels/monde conserve la variation verticale des poses. Les [admissions strictes](NPC_WALK_ADMISSIONS_V021.json) imposent le cycle complet et l’acteur exact.

Faris suit sa route native x580→650/z0,5 à22 unités/s dans `landercockpit`, cadence2,1rad/s. Elle quitte cette présence après la visite de `burning`. La marche requiert son profil, les mains libres, les pieds au sol et un vrai déplacement observé entre deux instants consécutifs. Pause, blocage, changement de profil/salle/instance, arme, saut ou départ conservent les règles de repli du renderer. Une seule image indisponible retire tout le cycle de Faris. Les autres costumes restent disponibles. Aucun renderer ne simule son déplacement ni ne modifie les sauvegardes.

## Références, corrections et limites

Le still de production de la scène médicale documente Faris, la femme à gauche ; la photographie individuellement légendée Amy Seimetz de Benjamin Rigby confirme le visage et la tenue. Les deux fichiers ont été téléchargés et inspectés pendant cette passe, avec empreintes et liens dans le manifeste. Le sprite idle V011 intact guide la continuité d’identité et de caméra. Les gants médicaux sont omis pour le profil de patrouille du cockpit.

Les premiers candidats 03/07 ne montraient pas un passage suffisant du pied sous le bassin ; 03/07 et 04/08 ont été régénérés après revue indépendante. Les passages présentent désormais un genou fléchi près de la jambe d’appui et les poses hautes une levée distincte. Les candidats écartés restent hors production et hors des 163 originaux.

**L’amplitude des genoux reste stylisée. Les jambes, les chaussures, la vue inversée et le mouvement sont des reconstructions. Aucun mouvement filmique, aucune capture de mouvement ni fidélité 1:1 n’est certifié.**

## Vérification

- **65/65 tests sprites Node**, dont quatre nouveaux : conservation des 99 admissions et 8 cycles précédents, périmètre strict, vraie patrouille inchangée, huit phases dans les deux sens, pause, états incompatibles, présence retirée et repli complet après échec.
- **12/12 contrôles Chromium**, deux contextes : normal et requête de `faris-walk-04.png` interrompue. Huit originaux décodés et 16 combinaisons phase/direction observées sur la locomotion native. Les appuis rejoignent le sol natif à moins de 0,01pixel ; la pause garde la même phase et l’état exact. Zéro erreur de page.
- [Reçu navigateur](qa/v021/browser.json), [rendu natif](qa/v021/normal.png), [repli natif après échec](qa/v021/failed-faris-phase.png).
- Fixture déclarée : `go('landercockpit',true)` et joueur placé à x1000/z0,92 ; ensuite RAF, acteur, route, vitesse, phases et directions sont natifs. Ce contrôle préparé ne constitue pas un parcours de campagne ni une recette humaine.
- `--verify-history v020` reconstruit les trois formats V020 contre le snapshot isolé 99 images/8 cycles ; les modes V017/V018/V019 restent disponibles. Le runtime 107 courant n’est jamais remplacé.

```sh
python3 -B scripts/sync-covenant-sprites-v011.py
node --test modules/covenant/qa/sprite-v011.test.cjs
python3 -B scripts/qa-covenant-npc-v021.py --output /tmp/covenant-npc-v021-recette
python3 -B scripts/build-covenant-bible-v019.py --verify-history v020
python3 -B scripts/build-covenant-bible-v021.py
```

## Manques conservés

- Faris dispose de huit phases illustrées adaptées ; précision anatomique du cycle, amplitude des genoux, jambes, chaussures et vue inversée restent des reconstructions non certifiées au film.
- Les quatre sièges ont un habillage immobile ; états occupés, ancrages cachés, variante finale du décor et fidélité au film restent non vérifiés.
- Les quatre autres meubles V015 (deux consoles, table du pont et table médicale) restent au catalogue. Les écrans actifs et les actions natives ne sont pas remplacés.
- Onze profils PNJ mobiles restent sans cycle de marche publié et intégré ; les trois profils sans consommateur mobile restent distincts.
- Les cinq poses de David ne forment pas un cycle complet et ne sont pas promues.
- Les quatre profils joueurs restent sans cycle de course PNG.
- Reprendre les proportions et la distribution du graphisme rouge de la grande porte ; le candidat reste hors production.
- Documenter séparément tout état fermé du sas latéral ou ouvert de la grande porte avant de produire un autre état.
- Valider un consommateur existant, la projection, le passage, les collisions et les interactions avant une admission dans le rendu.
- Les trois états intermédiaires de l’iris du Juggernaut restent manquants ; les deux vues historiques sont conservées.
