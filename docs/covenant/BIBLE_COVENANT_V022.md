# Alien: Covenant — V022 : Karine marche dans la soute

**Huit nouveaux PNG originaux** forment un cycle complet de Karine, raccordé à sa présence existante `karine-hold`. Les neuf cycles précédents étaient déjà intégrés ; ce dixième cycle est une nouvelle production. **171 images uniques : 115 dans le rendu, 56 au catalogue ; 10 cycles et 80 phases**, dont six marches de PNJ. Dix profils PNJ mobiles restent sans marche PNG intégrée.

Cette annexe hérite de la [bible V021](BIBLE_COVENANT_V021.md). Les bibles V017/V018/V019/V020/V021, les manifestes et PNG historiques gardent leurs octets. [Inventaire JSON](BIBLE_COVENANT_V022.json) · [Lecture visuelle](BIBLE_COVENANT_V022.html).

## Production et consommateur réel

Les [huit originaux V022](../../assets/openai/sprites/alien-covenant-v022/manifest.json) conservent leurs dimensions natives 1024×1536 et leurs octets ImageGen, sans découpe, recoloration ou redimensionnement. Alpha, bornes et appuis sont mesurés sur chaque PNG ; une même échelle pixels/monde conserve la variation verticale des poses. Les [admissions strictes](NPC_WALK_ADMISSIONS_V022.json) imposent le cycle complet et l’acteur exact.

Karine suit sa route native x350→420/z0,5 à 22 unités/s dans `landerhold`, cadence 2,1rad/s. Elle quitte cette présence après la visite de `medlander`. La marche requiert son profil, les mains libres, les pieds au sol et un vrai déplacement observé entre deux instants consécutifs. Pause, blocage, changement de profil/salle/instance, arme, saut ou départ conservent les règles de repli du renderer. Une seule image indisponible retire tout le cycle de Karine. Les autres costumes restent disponibles. Aucun renderer ne simule son déplacement ni ne modifie les sauvegardes.

## Références, corrections et limites

Deux photogrammes filmiques montrent Karine Oram, interprétée par Carmen Ejogo, à gauche de Ledward : son visage, sa coiffe matelassée, son anorak beige, son écharpe et son équipement y sont documentés. Les deux fichiers ont été téléchargés et inspectés pendant cette passe, avec empreintes et liens dans le manifeste. Le sprite idle V011 intact guide la continuité d’identité, de tenue et de caméra. Les gants de terrain sont conservés ; aucun état médical ou récit supplémentaire n’est créé.

Les poses 03/07 montrent un passage avec le pied près de la jambe d’appui ; 04/08 distinguent la levée du contact initial. Les huit phases gardent une échelle commune et des appuis mesurés. Les cinq poses historiques de David restent un cycle incomplet : son refus de génération phase03 demeure consigné, sans relance ni crédit de production.

**L’amplitude des genoux reste stylisée. Les jambes, les chaussures, la vue inversée et le mouvement sont des reconstructions. Aucun mouvement filmique, aucune capture de mouvement ni fidélité 1:1 n’est certifié.**

## Vérification

- **69/69 tests sprites Node**, dont quatre nouveaux : conservation des 107 admissions et 9 cycles précédents, périmètre strict, vraie patrouille inchangée, huit phases dans les deux sens, pause, états incompatibles, présence retirée et repli complet après échec.
- **22/22 contrôles Chromium**, quatre contextes : bureau et mobile émulé, normaux et requête de `karine-walk-04.png` interrompue. Huit originaux décodés et 16 combinaisons phase/direction observées sur la locomotion native. Les appuis rejoignent le sol natif à moins de 0,01pixel ; la pause garde la même phase et l’état exact. Zéro erreur de page.
- [Reçu navigateur](qa/v022/browser.json), [rendu bureau](qa/v022/desktop-normal.png), [repli bureau](qa/v022/desktop-failed-karine-phase.png), [rendu mobile émulé](qa/v022/mobile-normal.png), [repli mobile](qa/v022/mobile-failed-karine-phase.png).
- Fixture déclarée : `go('landerhold',true)` et joueur placé à x120/z0,92 ; ensuite RAF, acteur, route, vitesse, phases et directions sont natifs. Ce contrôle préparé ne constitue pas un parcours de campagne ni une recette humaine.
- `--verify-history v021` reconstruit les trois formats V021 contre le snapshot isolé 107 images/9 cycles ; les modes V017/V018/V019/V020 restent disponibles. Le runtime 115 courant n’est jamais remplacé.

```sh
python3 -B scripts/sync-covenant-sprites-v011.py
node --test modules/covenant/qa/sprite-v011.test.cjs
python3 -B scripts/qa-covenant-npc-v022.py --output /tmp/covenant-npc-v022-recette
python3 -B scripts/build-covenant-bible-v019.py --verify-history v021
python3 -B scripts/build-covenant-bible-v022.py
```

## Manques conservés

- Karine dispose de huit phases illustrées adaptées ; précision anatomique du cycle, amplitude des genoux, jambes, chaussures et vue inversée restent des reconstructions non certifiées au film.
- Faris dispose de huit phases illustrées adaptées ; précision anatomique du cycle, amplitude des genoux, jambes, chaussures et vue inversée restent des reconstructions non certifiées au film.
- Les quatre sièges ont un habillage immobile ; états occupés, ancrages cachés, variante finale du décor et fidélité au film restent non vérifiés.
- Les quatre autres meubles V015 (deux consoles, table du pont et table médicale) restent au catalogue. Les écrans actifs et les actions natives ne sont pas remplacés.
- Dix profils PNJ mobiles restent sans cycle de marche publié et intégré ; les trois profils sans consommateur mobile restent distincts.
- Les cinq poses de David ne forment pas un cycle complet et ne sont pas promues.
- Les quatre profils joueurs restent sans cycle de course PNG.
- Reprendre les proportions et la distribution du graphisme rouge de la grande porte ; le candidat reste hors production.
- Documenter séparément tout état fermé du sas latéral ou ouvert de la grande porte avant de produire un autre état.
- Valider un consommateur existant, la projection, le passage, les collisions et les interactions avant une admission dans le rendu.
- Les trois états intermédiaires de l’iris du Juggernaut restent manquants ; les deux vues historiques sont conservées.
