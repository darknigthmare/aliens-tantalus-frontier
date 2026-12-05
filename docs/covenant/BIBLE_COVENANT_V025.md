# Alien: Covenant — V025 : Walter blessé sans miroir

**16 nouveaux PNG originaux ; 203 au total, 147 dans le rendu, 56 au catalogue.** Le runtime contient 14 objets de cycle et 112 images de phase : les deux séries directionnelles de Walter représentent un seul profil et un seul groupe de marche supplémentaires. Il existe 13 groupes, dont 4 joueurs et 9 profils PNJ. Sept profils mobiles restent sans marche intégrée : ankor, cole, david, hallett, ledward, lope, rosenthal.

## Consommateurs et anatomie

Les deux patrouilles préexistantes, `walter-nave` dans `nave` (1920→2050, z=0,12) et `synthetic-return` dans `returncryo` (1630→1710, z=0,5), conservent leurs routes et leur vitesse 26. Aucun corps, déplacement, arc narratif ou critère de retrait n’est ajouté. La révélation finale conserve le rôle et la tenue natifs ; elle ne crée pas une identité Walter supplémentaire.

Huit originaux regardent à droite, huit autres à gauche. La main **gauche** est absente et terminée par le capuchon synthétique fermé déjà présent dans le jeu ; le gant droit reste intact. Le garde contre l’inversion anatomique est conservé. Un PNG indisponible invalide les deux directions. Autres profils, arme, attaque, état en l’air ou absence de déplacement confirmé utilisent le repli natif.

## Références réellement vues et limites

L’entretien du superviseur VFX [Anthony Smith / Rising Sun Pictures](https://www.artofvfx.com/alien-covenant-anthony-smith-vfx-supervisor-rising-sun-pictures/) fournit deux plaques avant/après du **même point de vue**, établissant le côté gauche. La version finale est une preuve de latéralité, pas une entrée ImageGen ; la plaque originale 01B guide l’adaptation non graphique avec l’ancien sprite. Le [photogramme de production Mark Rogers / Fox publié par GQ](https://www.gq.com/story/alien-franchise-has-a-badass-new-look) documente la tenue de terrain et les bottes. Trois fichiers primaires ne constituent que deux vues indépendantes. Les mêmes versions GQ/Dazed ne sont pas comptées comme deux prises.

Les 16 poses ont été inspectées et relues indépendamment ; le premier contact gauche ipsilatéral a été écarté et reste hors production. Contact, compression, passage sous le bassin et levée sont distincts. Visage, typographie, détails de chaussures, caméra et marche restent des adaptations. **Aucune image n’est certifiée 1:1 ; `exact:false`.** Les originaux ImageGen sont copiés à l’octet près, sans retouche, miroir, redimensionnement ou découpe. L’échelle commune vaut 0.080315997367, pour une hauteur maximale de 122 unités ; seuls les ancrages de rendu sont mesurés.

Lope demeure un manque : le refus outil d’une correction a arrêté tout le lot, sans promotion partielle. Ses treize candidats et sept rejets qualité donnent zéro crédit. Le refus historique de David et ses cinq poses incomplètes restent distincts. L’audit borné des huit refus historiques (137 contenus JSON uniques, versions des manifestes et métadonnées des deux ZIP locaux) n’a pas retrouvé les prompts exacts et listes ordonnées de références d’invocation. Cela ne prouve pas une absence universelle ; les poses voisines de David ne permettent pas de reconstruire son refus phase 03 à l’identique. Aucun faux retry n’a été fabriqué.

## Vérification

85 tests sprites couvrent les vrais ticks/routes avec des doubles Canvas/images et les contrôles négatifs. Le reçu [Chromium](qa/v025/browser.json) contient 94 contrôles réussis dans huit contextes : deux salles, bureau/mobile émulé, normal/une phase gauche indisponible. Des archives de salle préparées par le vrai moteur sont importées par le bouton public ; elles sont explicitement des fixtures de scène, sans revendiquer une traversée complète de campagne. Les déplacements clavier/tactiles, première action locale, boucle native, pieds, pause, sauvegarde/export/import/reprise et sortie de salle sont exercés sans affecter route, vitesse, acteur, direction ou horloge. Les empreintes source avant/après sont identiques.

La recette Covenant complète (88 contrôles attendus) est rapportée séparément. Le mode historique V024 isole le runtime 131 images/12 cycles et compare ses trois formats exacts ; les anciens générateurs restent figés et le runtime courant de 147 images n’est jamais remplacé.

```sh
python3 -B scripts/sync-covenant-sprites-v011.py
node --test modules/covenant/qa/sprite-v011.test.cjs
python3 -B scripts/qa-covenant-npc-v025.py --output /tmp/covenant-v025-qa
python3 -B scripts/build-covenant-bible-v019.py --verify-history v024
python3 -B scripts/build-covenant-bible-v025.py
```

## Manques conservés

- Walter blessé dispose de deux séries directionnelles indépendantes ; visage, typographie, détails des bottes, caméra et marche restent adaptés. La main gauche absente et le gant droit ne sont jamais inversés.
- Lope reste sans cycle admis : tous les candidats de cette passe sont hors production après un refus outil ; aucune admission partielle ni autre essai ne produit du crédit.
- Weyland possède huit phases adaptées à sa route du tableau indépendant ; chaussures, bas du costume, vue inverse, mouvement et visage restent non certifiés au film.
- Tennessee EVA possède huit phases adaptées au parcours au sol du jeu ; articulation mécanique, détails des bottes, typographie, visage, variations de caméra et vue inversée restent non certifiés au film.
- Karine dispose de huit phases illustrées adaptées ; précision anatomique du cycle, amplitude des genoux, jambes, chaussures et vue inversée restent des reconstructions non certifiées au film.
- Faris dispose de huit phases illustrées adaptées ; précision anatomique du cycle, amplitude des genoux, jambes, chaussures et vue inversée restent des reconstructions non certifiées au film.
- Les quatre sièges ont un habillage immobile ; états occupés, ancrages cachés, variante finale du décor et fidélité au film restent non vérifiés.
- Les quatre autres meubles V015 (deux consoles, table du pont et table médicale) restent au catalogue. Les écrans actifs et les actions natives ne sont pas remplacés.
- Sept profils PNJ mobiles restent sans cycle de marche publié et intégré ; les trois profils sans consommateur mobile restent distincts.
- Les cinq poses de David ne forment pas un cycle complet et ne sont pas promues.
- Les quatre profils joueurs restent sans cycle de course PNG.
- Reprendre les proportions et la distribution du graphisme rouge de la grande porte ; le candidat reste hors production.
- Documenter séparément tout état fermé du sas latéral ou ouvert de la grande porte avant de produire un autre état.
- Valider un consommateur existant, la projection, le passage, les collisions et les interactions avant une admission dans le rendu.
- Les trois états intermédiaires de l’iris du Juggernaut restent manquants ; les deux vues historiques sont conservées.
