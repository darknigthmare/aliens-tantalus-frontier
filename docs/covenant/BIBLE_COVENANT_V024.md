# Alien: Covenant — V024 : Weyland marche dans la pièce blanche

**Huit nouveaux PNG originaux** forment un cycle complet de Weyland, consommé par l’acteur existant `weyland-opening` du tableau indépendant `whiteroom`. Les onze cycles précédents sont conservés. **187 images uniques : 131 dans le rendu, 56 au catalogue ; 12 cycles et 96 phases**, dont huit marches PNJ. Huit profils mobiles restent sans marche intégrée.

Cette annexe hérite de la [bible V023](BIBLE_COVENANT_V023.md). Les bibles V017–V023, leurs QA, leurs contextes historiques et les PNG antérieurs gardent leurs octets. [Inventaire JSON](BIBLE_COVENANT_V024.json) · [Lecture visuelle](BIBLE_COVENANT_V024.html).

## Références et production

Les [huit originaux V024](../../assets/openai/sprites/alien-covenant-v024/manifest.json) conservent leurs dimensions natives 1024×1536 et leurs octets ImageGen, sans découpe, recoloration ni redimensionnement. Deux premiers candidats de qualité insuffisante ont été écartés hors production : attribution du contact opposé 05, puis transfert 04 trop proche du contact. Leurs empreintes et raisons restent documentées ; ils ne sont pas ajoutés aux 187 originaux. Aucun refus de modération historique n’est relancé ou contourné.

Deux photogrammes du prologue, republiés par AvP Central et crédités au film, ont été téléchargés et inspectés : gros plan de Weyland et vue du piano où il se tient debout à l’arrière-plan. Le personnage en blanc au premier plan est David. **Weyland porte un costume vert forêt sombre, une chemise presque noire et un bouton de veste clair**, avec les mains derrière le dos. Le vieux résumé procédural « tenue claire » ne constitue pas une mesure du costume filmique. L’idle V011 intact guide la continuité d’identité et de proportions.

Les chaussures, le bas des jambes occulté par le piano, le dos, la vue inversée et les phases de marche restent des reconstructions. La ressemblance faciale, les fines coutures et les petites variations de caméra ne sont pas certifiées. Les images du film sont hébergées par une source secondaire ; aucune nouvelle photographie d’éditeur primaire n’est revendiquée. **Aucune fidélité 1:1 ni capture de mouvement filmique n’est certifiée.**

Les contacts 01/05, compressions 02/06, passages 03/07 sous le bassin et transferts 04/08 ont des rôles distincts. La marche calme conserve les mains derrière le dos ; elle ne crée aucun dialogue, événement ou nouvel arc.

## Consommateur natif et isolement

Weyland suit sa route native x1520→1590/z0,68 à 22 unités/s ; la tolérance d’arrivée du moteur explique une amplitude observée d’environ 1520→1578,3 avant le retour. Le tableau n’a aucune sortie physique vers le Covenant. **Aucun acteur, parcours, solide, raccord campagne ou critère de retrait n’est ajouté.** Weyland n’a pas de règle `untilVisited` ; quitter le tableau et reprendre la campagne ne le transforme pas en présence de campagne.

Le rendu exige l’acteur, le profil et la salle exacts, des mains libres, une position au sol et un déplacement consécutif réellement observé. La pause fige la dernière phase observée ; un blocage, une position aérienne, un autre profil ou une autre salle conservent le repli natif. Une phase indisponible retire tout le cycle de Weyland ; les autres costumes restent disponibles.

Bornes alpha mesurées à 32, échelle pixels/monde commune et hauteur maximale 122 unités, comme l’idle historique. Le pivot horizontal utilise la médiane des centres de la plus large plage alpha continue dans la bande 52–55% de hauteur visible du tronc. L’ancrage vertical reste le bas alpha mesuré et la projection native du sol. Aucun pixel n’est retouché ; les faibles résidus d’alpha des bords restent déclarés.

## Vérification

- **79/79 tests sprites Node**, dont cinq nouveaux : préservation des 123 admissions et 11 cycles, périmètre strict, huit phases dans les deux sens, pause, états incompatibles/aériens, export/import, portée de scène et défaillance d’une phase. Aucune condition de retrait n’est inventée.
- **46/46 contrôles Chromium**, quatre contextes : bureau et mobile émulé, normaux et requête de `weyland-walk-04.png` interrompue. Huit originaux décodés et 16 combinaisons phase/direction observées ; appuis au sol, pause exacte et état du moteur préservé. Zéro erreur de page.
- [Reçu navigateur](qa/v024/browser.json), [rendu bureau](qa/v024/desktop-normal.png), [repli bureau](qa/v024/desktop-failed-weyland-phase.png), [rendu mobile émulé](qa/v024/mobile-normal.png), [repli mobile](qa/v024/mobile-failed-weyland-phase.png).
- Le parcours utilise les vrais boutons : nouvelle campagne, pause/menu, Prologue, déplacement clavier ou commande tactile émulée jusqu’à x≥1320, sortie du tableau puis Reprendre. Aucune position de joueur/acteur, route, vitesse, phase, direction ou horloge n’est affectée par le test. L’instrumentation du renderer lit les projections ; un export/import explicite de la scène vérifie la reprise. Les octets de l’archive campagne sont inchangés pendant la visite et sa sortie, puis la reprise retrouve sa progression antérieure sans Weyland.
- Ce parcours ciblé ne remplace ni une campagne entière ni un test sur téléphone physique. L’export de scène reste distinct de l’archive de campagne.
- `--verify-history v023` reconstruit les trois formats V023 dans un contexte isolé 123 images/11 cycles. Les modes V017–V022 restent stricts ; le runtime 131 courant n’est jamais remplacé.

```sh
python3 -B scripts/sync-covenant-sprites-v011.py
node --test modules/covenant/qa/sprite-v011.test.cjs
python3 -B scripts/qa-covenant-npc-v024.py --output /tmp/covenant-npc-v024-recette
python3 -B scripts/build-covenant-bible-v019.py --verify-history v023
python3 -B scripts/build-covenant-bible-v024.py
```

## Manques conservés

- Weyland possède huit phases adaptées à sa route du tableau indépendant ; chaussures, bas du costume, vue inverse, mouvement et visage restent non certifiés au film.
- Tennessee EVA possède huit phases adaptées au parcours au sol du jeu ; articulation mécanique, détails des bottes, typographie, visage, variations de caméra et vue inversée restent non certifiés au film.
- Karine dispose de huit phases illustrées adaptées ; précision anatomique du cycle, amplitude des genoux, jambes, chaussures et vue inversée restent des reconstructions non certifiées au film.
- Faris dispose de huit phases illustrées adaptées ; précision anatomique du cycle, amplitude des genoux, jambes, chaussures et vue inversée restent des reconstructions non certifiées au film.
- Les quatre sièges ont un habillage immobile ; états occupés, ancrages cachés, variante finale du décor et fidélité au film restent non vérifiés.
- Les quatre autres meubles V015 (deux consoles, table du pont et table médicale) restent au catalogue. Les écrans actifs et les actions natives ne sont pas remplacés.
- Huit profils PNJ mobiles restent sans cycle de marche publié et intégré ; les trois profils sans consommateur mobile restent distincts.
- Les cinq poses de David ne forment pas un cycle complet et ne sont pas promues.
- Les quatre profils joueurs restent sans cycle de course PNG.
- Reprendre les proportions et la distribution du graphisme rouge de la grande porte ; le candidat reste hors production.
- Documenter séparément tout état fermé du sas latéral ou ouvert de la grande porte avant de produire un autre état.
- Valider un consommateur existant, la projection, le passage, les collisions et les interactions avant une admission dans le rendu.
- Les trois états intermédiaires de l’iris du Juggernaut restent manquants ; les deux vues historiques sont conservées.
