# Alien: Covenant — V023 : Tennessee EVA marche sur le pont d’entretien

**Huit nouveaux PNG originaux** forment un cycle complet de Tennessee dans Big Yellow. Le consommateur existe déjà : `tennessee-eva`, dans `sailaccess`. Les dix cycles précédents sont conservés. **179 images uniques : 123 dans le rendu, 56 au catalogue ; 11 cycles et 88 phases**, dont sept marches PNJ. Neuf profils PNJ mobiles restent sans marche intégrée.

Cette annexe hérite de la [bible V022](BIBLE_COVENANT_V022.md). Les bibles V017–V022, leurs QA et les PNG historiques gardent leurs octets. [Inventaire JSON](BIBLE_COVENANT_V023.json) · [Lecture visuelle](BIBLE_COVENANT_V023.html).

## Production et référence

Les [huit originaux V023](../../assets/openai/sprites/alien-covenant-v023/manifest.json) conservent leurs dimensions natives 1024×1536 et leurs octets ImageGen, sans découpe, recoloration ni redimensionnement. Trois candidats antérieurs trop proches du même demi-pas ou d’un passage ont été écartés hors production. Leurs empreintes et raisons restent documentées ; ils ne sont pas ajoutés aux 179 originaux.

Trois images primaires FBFX ont été réinspectées : vue filmique du Big Yellow en extérieur, casque/torse et combinaison en atelier. La personne de l’atelier ne sert pas d’identité à Tennessee. Les deux premières images et l’idle V011 intact ont guidé la génération. Le portrait promotionnel YouTube n’a pas pu être téléchargé pendant cette passe (403) ; aucune nouvelle vérification primaire du visage n’est revendiquée.

Les contacts 01/05, compressions 02/06, passages 03/07 sous le bassin et transferts 04/08 se distinguent. Les variantes retenues alternent réellement les jambes et les bras. Les références filmiques ne documentent pas cette marche au sol ; les articulations rigides, les jambes et bottes peu lisibles, la vue inversée, la typographie, le visage et de faibles variations de caméra restent adaptés. **Aucune fidélité 1:1 ni chorégraphie EVA filmique n’est certifiée.**

## Raccordement réel

La route native est x1160→1230/z0,5 à 22 unités/s ; la tolérance d’arrivée du moteur explique que l’observation atteigne environ 1218,3 avant le retour. Tennessee quitte cette présence après la visite de `landing`. Aucun acteur, solide, passage, comportement ou format de sauvegarde n’est ajouté ou modifié.

Le rendu exige le profil, l’acteur et la salle exacts, des mains libres, une position au sol et un déplacement consécutif réellement observé. Pause, blocage, chute/position aérienne, autre profil ou départ ne forcent pas une marche PNG. Une phase manquante retire tout ce cycle, avec repli natif visible ; les autres costumes restent disponibles.

Les bornes alpha sont mesurées à 32. L’échelle pixels/monde est commune ; la hauteur maximale 139 unités correspond à l’idle Tennessee historique. Le pivot horizontal utilise la médiane des centres de la plus large plage alpha continue dans la bande 52–55% de hauteur visible du tronc, plutôt que d’alterner entre les centres des bottes. L’ancrage vertical reste le bas alpha mesuré et la projection du sol native. Aucun pixel source n’est modifié ; des résidus d’alpha≤1 sur les bords restent déclarés.

## Vérification

- **74/74 tests sprites Node**, dont cinq nouveaux : préservation des 115 admissions et 10 cycles, périmètre strict, huit phases dans les deux sens, pause, états incompatibles/aériens, export/import, retrait chronologique et défaillance d’une phase.
- **30/30 contrôles Chromium**, quatre contextes : bureau et mobile émulé, normaux et requête de `tennessee-eva-walk-04.png` interrompue. Huit originaux décodés et 16 combinaisons phase/direction observées. Appuis sur le sol natif à moins de 0,01 pixel, pause exacte et état du moteur préservé. Zéro erreur de page.
- [Reçu navigateur](qa/v023/browser.json), [rendu bureau](qa/v023/desktop-normal.png), [repli bureau](qa/v023/desktop-failed-tennessee-phase.png), [rendu mobile émulé](qa/v023/mobile-normal.png), [repli mobile](qa/v023/mobile-failed-tennessee-phase.png).
- Fixtures déclarées : `go('sailaccess',true)`, joueur à x940/z0,92 ; ensuite RAF et patrouille native. Export/import du cœur, puis visites préparées `landing`/`sailaccess` sans reset vérifient le retrait. Aucune écriture d’acteur, vitesse, route, phase ou horloge. Ce contrôle n’est pas un parcours complet de campagne ni un test sur téléphone physique.
- Le mode `--verify-history v022` reconstruit les trois formats V022 dans un contexte isolé 115 images/10 cycles. Les modes V017–V021 restent stricts ; le runtime 123 courant n’est jamais remplacé.

```sh
python3 -B scripts/sync-covenant-sprites-v011.py
node --test modules/covenant/qa/sprite-v011.test.cjs
python3 -B scripts/qa-covenant-npc-v023.py --output /tmp/covenant-npc-v023-recette
python3 -B scripts/build-covenant-bible-v019.py --verify-history v022
python3 -B scripts/build-covenant-bible-v023.py
```

## Manques conservés

- Tennessee EVA possède huit phases adaptées au parcours au sol du jeu ; articulation mécanique, détails des bottes, typographie, visage, variations de caméra et vue inversée restent non certifiés au film.
- Karine dispose de huit phases illustrées adaptées ; précision anatomique du cycle, amplitude des genoux, jambes, chaussures et vue inversée restent des reconstructions non certifiées au film.
- Faris dispose de huit phases illustrées adaptées ; précision anatomique du cycle, amplitude des genoux, jambes, chaussures et vue inversée restent des reconstructions non certifiées au film.
- Les quatre sièges ont un habillage immobile ; états occupés, ancrages cachés, variante finale du décor et fidélité au film restent non vérifiés.
- Les quatre autres meubles V015 (deux consoles, table du pont et table médicale) restent au catalogue. Les écrans actifs et les actions natives ne sont pas remplacés.
- Neuf profils PNJ mobiles restent sans cycle de marche publié et intégré ; les trois profils sans consommateur mobile restent distincts.
- Les cinq poses de David ne forment pas un cycle complet et ne sont pas promues.
- Les quatre profils joueurs restent sans cycle de course PNG.
- Reprendre les proportions et la distribution du graphisme rouge de la grande porte ; le candidat reste hors production.
- Documenter séparément tout état fermé du sas latéral ou ouvert de la grande porte avant de produire un autre état.
- Valider un consommateur existant, la projection, le passage, les collisions et les interactions avant une admission dans le rendu.
- Les trois états intermédiaires de l’iris du Juggernaut restent manquants ; les deux vues historiques sont conservées.
