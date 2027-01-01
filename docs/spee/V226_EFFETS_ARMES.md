# V226 · Effets des armes et outils dans SPEE

Dans `game.html`, le terrain et le pas de tir C-02 utilisent les mêmes effets en vue subjective et à l’épaule. Les 342 fiches de [l’armurerie](../../src/spee/core/armory.mjs) se répartissent entre 308 références numérotées et 34 propositions non numérotées. Le registre de [40 signatures](../../src/spee/rendering/weapon-signatures.mjs) attribue une réponse à chaque mécanisme. Les variantes partagent le comportement de leur base.

| Familles | Fiches | Repères visibles |
| --- | ---: | --- |
| Impulsion, fusil, lourd, pistolet, revolver, PM, rafale et précision | 123 | Cône, évents du revolver, départ bref du projectile, vapeur et éclairage du canon |
| Pompe et fléchettes | 28 | Départs et contacts par projectile ou traversée fournie par la simulation |
| Smartgun, rotatif et sentinelle | 15 | Trace lumineuse, évents latéraux, rotation réelle des six tubes et prérotation du M-90 |
| Roquettes, lance-grenades, lancers, mines et gel | 46 | Vol, armement, rebond, retardateur, direction de détection et effet propre à la charge |
| Incinérateur et chalumeau | 19 | Veilleuse, jet M240 conservé, brûleur secondaire 313, soudure et découpe |
| Arc, harpon, cloueur, disque et filet | 27 | Trait qui quitte son support, graduations du câble pendant la traction, filet déployé, vol retour et récupération |
| Laser, HEL, rail, électricité, force dirigée et sonique | 22 | Faisceau, charge, spirale, décharges, fronts de pression. Le 298 émet une onde sans flash |
| Plasma, Zvezda et lanceur à énergie | 20 | Traits colorés, halo de départ, sillage et ionisation |
| Acide, confinement et cryogénie | 13 | Gouttes, bulles, cristaux, brouillard et films au sol |
| Corps à corps, étourdissement et bouclier | 29 | Reflet suivant le déplacement de la pointe, arc de contact et onde au blocage |

## Raccords au jeu

- [La vue](../../src/spee/rendering/game-view.mjs) transmet les tirs autorisés à [l’affichage des armes](../../src/spee/rendering/weapon-fx.mjs). Le départ est calculé après la pose des mains, depuis la pièce installée ou le tube secondaire. Le cache-flamme, le réducteur et les pointes modifient le rendu. Un blocage du segment œil–bouche coupe le départ visuel. La simulation décide seule des dégâts.
- [Les munitions en vol](../../src/spee/rendering/ordnance-view.mjs) suivent les coordonnées de terrain jusqu’à l’impact. Le M83 SADAR conserve son impact immédiat et son sillage est visuel. Les objets lancés quittent la paume et les doigts s’ouvrent. Le disque reste absent pendant le retour ou s’il attend au sol. Une reprise reconstruit les objets persistants depuis la simulation, sans rejouer le départ.
- La cible du C-02 entraîne les marques dans son repère mobile. Les murs, sols, roches, eau, résine, tissus organiques et synthétiques ont des réactions distinctes. Les faces incertaines reçoivent des projections sans trou suspendu. Les plaques restent exemptes de sang.
- Le contact de découpe, de levier, de fermeture, de brèche, de libération et de confinement suit le travail actif. Survoler la cible ne déclenche aucun de ces gestes. La jauge de charge, les états thermiques, la durée de combustion, le filet et les zones dépendent du jeu.
- [Le lot instancié](../../src/spee/rendering/effect-batch.mjs) occupe un appel de dessin par passage lorsqu’il est visible. Les trois qualités plafonnent ce lot à 224, 386 et 560 éléments. Les objets physiques, projections existantes et [sept lobes de combustion](../../src/spee/rendering/blast-cloud.mjs) d’une détonation restent séparés. Les effets transitoires et les marques les plus anciens sont recyclés. L’option de confort atténue les éclats et supprime des étincelles. Les réglages de secousses et de sang restent indépendants.

## Vérification

Depuis la racine du dépôt, avec Node 22 ou plus récent et les dépendances de `tools/spee-preview` en place.

```sh
node --test tools/spee-preview/verify-weapon-fx.mjs tools/spee-preview/verify-iconic-hands.mjs tools/spee-preview/verify-iconic-equipment.mjs
npm --prefix tools/spee-preview run dev
```

Dans un second terminal, adapter `BASE_URL` au port Vite et, si nécessaire, `CHROMIUM` et `PLAYWRIGHT_MODULE` à l’installation locale.

```sh
BASE_URL=http://127.0.0.1:5173/ node tools/spee-preview/verify-weapon-fx-browser.mjs
BASE_URL=http://127.0.0.1:5173/ node tools/spee-preview/verify-grenades-browser.mjs
BASE_URL=http://127.0.0.1:5173/ node tools/spee-preview/verify-incinerator-browser.mjs
```

Le contrôle Node déclenche les 342 fiches avec les modèles disponibles et vérifie que le rendu ne modifie pas le point de reprise. Les 17 essais dédiés et les 12 contrôles historiques des mains et équipements passent. Les essais ciblés emploient une plaque articulée, un alignement de cibles, des obstacles, une porte, un cocon et un œuf ajoutés à la ligne de tir. La passe Chromium entre par l’armurerie et tire au clic réel. Elle a validé 50 vues, dont au moins une par signature. Les vues suivantes emploient des armes prêtées, un pas de temps imposé et, pour le confinement, un œuf ajouté au C-02. Le script compare également les pixels avec et sans le lot d’effets sur une sélection de vues. Les passes historiques de grenade et d’incinérateur ont réussi dans Chromium avec le rendu logiciel SwiftShader.

Les [bruitages associés](V226_SONS_ARMES.md) utilisent les mêmes tirs et contacts. Les [effets de patrouille](V226_EFFETS_PATROUILLE.md) complètent le rendu des postes embarqués.

## Sources et limites

[Guide V124](SPEE_USCM_V124_ANIMATIONS_VFX_SFX.md), [fiches V161](SPEE_USCM_V161_ARSENAL_EVA_PROPS_1TO1.md), [registre V188](SPEE_USCM_V188_STUDIO_1TO1_TRAQUEUR3D_INTERIEURS_ARSENAL_EXP21_MAIN.md), [mesures V195](SPEE_USCM_V195_MODELES_REFERENCES.md) et [suivi des animations et véhicules](https://github.com/darknigthmare/aliens-tantalus-frontier/issues/99). L’orientation de la main avant du SADAR suit la poignée verticale de la géométrie fournie. Couleurs, durées, formes des projectiles et shaders sont des adaptations originales de jeu. Les impacts exploitent les volumes de collision disponibles. Les cartes de fumée et de fluide donnent une indication locale de durée et de matière. Ces essais ne mesurent ni le débit d’images sur machine cible ni la fidélité à une prise de vue.
