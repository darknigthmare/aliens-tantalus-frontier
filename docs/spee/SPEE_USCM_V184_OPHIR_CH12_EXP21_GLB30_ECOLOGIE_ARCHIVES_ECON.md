# V184 — Marche d'Ophir Ch. 09–12 & 21 Expéditions, M314/IA Traqueur 3D, Écologie/Combat 3D, 30 Actifs GLB PBR Normal/Dégâts, Archives 3D & AVP 3D, Économie V105–V109 & Import 2D — USCM : THE PERPETUAL CONQUEST

Statut : addendum documentaire (`UNASSESSED`), hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) (720 IDs). Complète [V105](SPEE_USCM_V105_INDUSTRIE.md), [V106](SPEE_USCM_V106_TERRAFORMAGE.md), [V107](SPEE_USCM_V107_ADMINISTRATION.md), [V109](SPEE_USCM_V109_COMMERCE.md), [V146](SPEE_USCM_V146_CHRONOLOGIE_CONTINUITES.md), [V149](SPEE_USCM_V149_BIOLOGIE_PATHOGENE_ECOLOGIE.md), [V158](SPEE_USCM_V158_ARCHIVES_HISTORIQUES_AVP_NMS.md), [V160](SPEE_USCM_V160_VAISSEAUX_VEHICULES_PLANS_1TO1.md), [V161](SPEE_USCM_V161_ARSENAL_EVA_PROPS_1TO1.md), [V162](SPEE_USCM_V162_BESTIAIRE_ANATOMIE_COMPORTEMENT_1TO1.md), [V168](SPEE_USCM_V168_FIL_ROUGE_QUETES_EXPEDITIONS.md), [V170](SPEE_USCM_V170_AUDIO_TRACKER_LUMIERE_UI_DIEGETIQUE.md), [V175](SPEE_USCM_V175_IA_ADAPTATIVE_ENNEMIS_ENVIRONNEMENTS_HOSTILES.md) et [V182](SPEE_USCM_V182_TEXTURES_PBR_OPHIR_CH08_GUERRE_AVP_LANCEUR.md).

Légende : `[ATTESTÉ]` (films/jeux *Alien*) · `[UE/RPG]` (*CMTM* / *Alien RPG*) · `[ORIGINAL/SPEE]` (raccord au plus proche du 1:1) · `[À VÉRIFIER]`.

---

## 1. Fil rouge *Marche d'Ophir* Ch. 09–12 (`OR-41`) + `21` Expéditions USCM `[ORIGINAL/SPEE]`
- [`src/spee/core/campaign-ophir.mjs`](../../src/spee/core/campaign-ophir.mjs) : ajout de `OPHIR_CHAPTERS_01_12` (`12/12` chapitres sur mondes originaux `OR-11..OR-41`, `homageSite: false`), `OPHIR_EPILOGUES` (`4` épilogues persistants sur les 3 axes [V151](SPEE_USCM_V151_TON_HORREUR_PONT_TANTALUS.md) débloquant `perpetualCareerUnlocked: true`) et `createOphirCompleteCampaignSession` (checkpoint `v3`), en préservant `v1` et `v2`.
- [`src/spee/core/expeditions.mjs`](../../src/spee/core/expeditions.mjs) : catalogue exécutable des **`21` expéditions USCM (`E01`–`E21`)** couvrant les `4` rôles narratifs (`main`, `major_side`, `contract_bounty`, `dynamic_event`) × `6` mécaniques (`fetch_delivery`, `clear_secure`, `escort_protect`, `investigate_track`, `stealth_infiltrate`, `diegetic_puzzle`), toutes sur mondes originaux `OR-*`, rejouables sans FOMO avec archivage des runs et récompense unique non dupliquée.

---

## 2. Intégration 3D Infiltration, *Motion Tracker M314*, Torches/Soudeuses & IA Traqueur `[ATTESTÉ]`
- [`src/spee/rendering/deck-view.mjs`](../../src/spee/rendering/deck-view.mjs) (`createSixSectorDeckView`) intègre directement en 3D : faisceau directionnel `SpotLight` de torche consommable, blips 3D *M314* strictement mouvement-seul (+ faux positif vapeur), trappes de conduits plafond réagissant en direct au contournement du Traqueur adaptatif *Alien: Isolation* (`stalker.mode.includes('vent') || stalkerRoute.usedVent`), portes soudées 3D et actif GLB 2.0 `working-joe-frame`.

---

## 3. Écologie biologique & Combat 3D multi-factions (`?mission=tactical-ecology`) `[ATTESTÉ]` / `[ORIGINAL/SPEE]`
- [`src/spee/core/tactical-ecology.mjs`](../../src/spee/core/tactical-ecology.mjs) + [`createTacticalEcologyView`](../../src/spee/rendering/special-views.mjs) unifient en 3D :
  - Cycle biologique `XX121` (`Ovomorph` -> `Facehugger` -> `Chestburster` -> `Drone`/`Warrior`/`Runner`/`Queen`) **strictement séparé** du Pathogène `A0-3959X.91-15` (*Neomorph* / spores).
  - *Working Joes* Seegson à fluide synthétique blanc (`white_synthetic`) et **immunité non-hôte** face aux *Facehuggers* (`rejected_synthetic_non_host`).
  - Mercenaires WY / sécurité Seegson (couvert/suppression), pluie acide corrosive hors abri et tempête EMP brouillant le *M314* et étourdissant les synthétiques.

---

## 4. Normal maps PBR tangentes, dégradations dynamiques & `30` actifs GLB 2.0 `[ATTESTÉ]` / `[ORIGINAL/SPEE]`
- [`src/spee/rendering/cassette-textures.mjs`](../../src/spee/rendering/cassette-textures.mjs) génère désormais des cartes **normal map tangentes** déterministes (dérivées du champ de hauteur) + `4` états de dégradation dynamique `WEATHERING_OVERLAYS` (`none`, `acid_etch`, `soot_scorch`, `cryo_frost`), attachés (`map` + `roughnessMap` + `normalMap`) et libérés automatiquement dans [`glb-loader.mjs`](../../src/spee/rendering/glb-loader.mjs).
- [`src/spee/core/glb-builder.mjs`](../../src/spee/core/glb-builder.mjs) étend le catalogue à **`30` actifs GLB 2.0 canoniques (`CANONICAL_ASSET_SPECS_V184`)** : `15` V180 + `15` nouveaux (*USS Sulaco*, *USCSS Nostromo*, *Narcissus*, *USM Auriga*, *USS Otago*, *Working Joe*, *Facehugger*, *Queen XX121*, *M56 Smartgun*, *M37A2 Shotgun*, *Sas Sevastopol*, *Processeur atmosphérique*, *MU/TH/UR 6000*, *Urne Pathogène LV-223*, *Chalumeau soudeur*), tous dotés de `TEXCOORD_0` et d'un `textureProfile`.

---

## 5. Archives Historiques 3D (`2122`/`2179`/`2198`) & Escarmouche 3D *AVP* Opt-In `[ATTESTÉ]` / `[UE/RPG]`
- [`src/spee/core/historical-archives.mjs`](../../src/spee/core/historical-archives.mjs) + [`createHistoricalArchiveView`](../../src/spee/rendering/special-views.mjs) livrent `3` Archives d'époque strictement isolées (`archiveIsolated: true`, `mainCampaignAllowed: false`, `avpAllowed: false`, verrous `CanonLockRule`) :
  - *USCSS Nostromo* (`?mission=archive-nostromo`, `2122_ALIEN` — interdit `m41a_pulse_rifle`, *MU/TH/UR* Ordre 937 -> autodestruction -> *Narcissus*).
  - *USS Sulaco* (`?mission=archive-sulaco`, `2179_ALIENS` — *P-5000 Power Loader* -> *Queen* -> dépressurisation sas).
  - *USS Otago / Lethe* (`?mission=archive-otago`, `2198_DARK_DESCENT` — abri soudé/stress -> *Dead Hills* -> *Protocole Cerberus*).
- [`createAvpSkirmishView`](../../src/spee/rendering/special-views.mjs) (`?mission=avp-skirmish`) rend jouable en 3D l'escarmouche *AVP* opt-in (`OFF` par défaut, protection `pure_alien_campaign_protected`, vision thermique, rupture camouflage eau/EMP, code d'honneur *Yautja*).

### Actualisation du 29 décembre 2026 — rencontre du Sulaco dans le runtime de terrain

Le runtime [`field-sim.mjs`](../../src/spee/game/field-sim.mjs) réemploie `createSulacoArchiveSession` pour l'archive `archive-sulaco`. Après la montée dans le P-5000, les coups du chargeur accumulent un effort de prise et repoussent la reine vers le sas. La capture exige une ligne dégagée entre le joueur et la reine, ainsi qu'une distance maximale de **3,5 m entre la reine et le centre du puits**. La reine reste vivante : cette prise ne réduit pas ses points de vie et ne produit ni mort par dégâts, ni flaque acide, ni point de kill. Une arme à feu ne remplace pas le chargeur dans cette rencontre.

La reine captive descend ensuite dans le puits du modèle existant. L'action du dernier objectif ouvre réellement les deux pièces `leaf_l` et `leaf_r` de `sulaco_airlock.glb`, puis éjecte la reine et le P-5000. Le chargeur est ancré dans l'espace du hangar ; ses pinces réagissent aux coups et à la prise, tandis que la caméra peut regarder indépendamment du châssis. Le chargeur garé disparaît à l'embarquement pour éviter un doublon. Ces raccordements passent par [`site.mjs`](../../src/spee/game/site.mjs), [`site-view.mjs`](../../src/spee/rendering/site-view.mjs) et [`game-view.mjs`](../../src/spee/rendering/game-view.mjs).

Le champ facultatif `sulaco` du checkpoint conserve l'effort de prise, la position de la reine, son état captif et la phase d'ouverture. Une reprise pendant l'ouverture retrouve la même phase ; une reprise ancienne à l'objectif du sas retrouve une reine captive vivante. Les nouveaux champs numériques invalides sont refusés. L'archive conserve son isolation de la carrière et des équipements de campagne.

**Références et adaptations.** Les photographies de la [page officielle d'*Aliens* chez 20th Century Studios](https://www.20thcenturystudios.com/movies/aliens) montrent Ripley dans le chargeur face à la reine. La [réplique sous licence HCG / Sideshow](https://www.sideshow.com/collectibles/aliens-alien-power-loader-hollywood-collectibles-group-905765) sert de référence d'apparence du P-5000 ; ses dimensions de statue ne sont pas converties en cotes du vaisseau. L'effort de prise, la poussée orientée vers le sas, la portée de capture, les durées et les trajectoires d'éjection sont des adaptations du projet. Le plan du hangar reste celui de l'archive jouable, sans certification architecturale 1:1.

Le puits garde un volume de protection pour le parcours du joueur, ajusté à l'ouverture du modèle existant. Il n'est pas traversable par le joueur ; la descente de Ripley, sa remontée par l'échelle et la lutte exacte avec le harnais restent à produire. L'ouverture animée du sas ne constitue pas une simulation complète de la pression du hangar.

**Vérifications.** `node --test scripts/verify-spee-historical-archives-v184.mjs` passe désormais **10/10**, dont cinq cas ajoutés pour cette rencontre et les trois cas Nostromo décrits ci-dessous. Trois parcours complets du Sulaco utilisent le pilote de déplacement et de combat, sans immortalité, sur les graines 1, 77 et 2179. Les tests couvrent aussi les gardes de portée et de cloison, le refus du fusil, les reprises avant et après capture, l'ouverture partielle, l'ancienne reprise et les données corrompues. Le contrôle WebGL du lot reste une preuve distincte des assertions Node ; voir le [suivi des modèles et de la recette](SPEE_USCM_V195_MODELES_REFERENCES.md).

### Raccordement du Narcissus — quai d'embarquement du Nostromo

Dans `archive-nostromo`, `no_narcissus` et le point d'extraction conduisent désormais au seuil d'un quai accessible depuis `lock`, au-delà de la porte physique `d16`. L'ancien point devant le mur ne permet plus de terminer l'objectif. Les pièces et les portes précédentes gardent leurs identifiants ; le quai `shuttle-dock` est ajouté à leur graphe de navigation. La porte statique décorative à cet emplacement cède la place à l'accès actionné par la simulation, avec le modèle de porte commun aux intérieurs du jeu.

Le véritable fichier existant `narcissus.glb` apparaît dans le groupe de rendu **`narcissus-berth`**, à son échelle native, dans le berceau adjacent. Son origine centrale est relevée de 1,83 m et le quai monte à 6,4 m pour dégager la coque. Une ouverture visuelle sur le berceau permet de voir le vaisseau depuis le seuil. Une enveloppe de collision conservatrice englobe le GLB transformé et empêche le joueur de traverser sa coque ; le point d'embarquement reste à l'extérieur de cette enveloppe. Les paramètres sont exposés dans `site.shuttle` et `site.boarding` pour la vérification du rendu et du parcours.

Le raccordement, le quai, sa hauteur et le berceau sont **`[ORIGINAL/SPEE]`**. Ils ne constituent pas une restitution du plan de tournage. La longueur choisie dans `build_ships.py` reste une valeur du projet ; une échelle de rendu de 1 ne certifie pas cette longueur comme mesure canonique. Le [dyeline externe conservé par Propstore](https://propstore.com/product/alien-1979/narcissus-external-full-external-of-narcissus-production-dyeline/) est bien identifié comme document de production d'*Alien* (1979), mais sa notice précise que son dessin diffère du vaisseau à l'écran : il n'est pas employé comme plan exact du quai. Les références du [film chez 20th Century Studios](https://www.20thcenturystudios.com/movies/alien) n'apportent pas non plus de cotes architecturales à ce raccord.

La mission se termine au seuil d'embarquement. La cabine du Narcissus n'est pas visitable dans ce lot ; aucun lancement physique, arrimage ni départ cinématique n'est ajouté. Le checkpoint générique de mission conserve son schéma : les reprises à l'objectif final reconstruisent le même quai, la même coque et le même point de sortie.

**Vérifications Nostromo.** Trois nouveaux tests de la suite V184 contrôlent l'accès au-delà du mur, le verrouillage puis le franchissement de la porte, la collision avec la coque réelle, le dégagement vertical et la reprise de l'objectif final. Les bornes des primitives du GLB sont transformées pour vérifier qu'elles restent dans l'enveloppe de collision. Trois parcours complets et leurs reprises utilisent les graines 1, 77 et 2179 avec le pilote et une immortalité déclarée ; ils valident la route et les objectifs, pas l'équilibrage du Traqueur.

---

## 6. Économie multi-colonies `V105`–`V109`, Import 2D lecture seule & Re-vérification `H01` `[ORIGINAL/SPEE]`
- [`src/spee/core/frontier-war.mjs`](../../src/spee/core/frontier-war.mjs) intègre les chaînes industrielles (`ore` -> `alloy` -> `parts`), l'indice de terraformage (`0..100 %`, `suitRequired = terraformingPct < 75`), les routes de fret rémunérées en `civilCredits` avec droits de douane, et les `4` juridictions (`ua_charter`, `wy_concession`, `seegson_budget`, `independent_free`).
- [`bridge-2d-3d.mjs`](../../src/spee/core/bridge-2d-3d.mjs) (`parseTantalus2dSaveReadOnly`, `importTantalus2dProfileToCodex`) et [`launcher.html`](../../tools/spee-preview/launcher.html) permettent d'importer en **lecture seule** un fichier/JSON réel *Tantalus Frontier* (`schemaVersion: 52`) pour débloquer codex et distinctions dans `uscm.spee.*` sans jamais écrire hors `uscm.spee.*`.
- Re-vérification `darknigthmare/alien_base` via `gh api` : toujours `HTTP 403` (non contourné) ; harnais [`audit-spee-h01-alien-base-v180.mjs`](../../scripts/audit-spee-h01-alien-base-v180.mjs) réexécuté (`134` marqueurs, `0` `VERIFIED_1TO1`, prêt pour `--alien-base-dir`).

---

## 7. Prompts addenda (`FIN184-01` à `FIN184-12`)
Addenda documentaires (`UNASSESSED`, hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) de 720 IDs) rattachables à `IND105`–`COM109`, `ARC158`, `QST168`, `AUD170`, `AIA175` et `WAR182`.

| ID | Objet | Preuve attendue |
|---|---|---|
| FIN184-01 | Fil rouge *Marche d'Ophir* Ch. 09–12 (`OR-41`), `4` épilogues & carrière perpétuelle | Tests `OPHIR_CHAPTERS_01_12` + checkpoint `v3` dans `verify-spee-campaign-ophir-v180.mjs` |
| FIN184-02 | Catalogue exécutable des `21` expéditions USCM (`4` rôles × `6` mécaniques, zéro FOMO) | Tests `verify-spee-expeditions-v184.mjs` (`21/21`, récompense unique) |
| FIN184-03 | Intégration 3D `SpotLight` torche, blips *M314* et conduits plafond Traqueur | QA Chromium `silent-colony-6` + vérification `deck-view.mjs` |
| FIN184-04 | Moteur Écologie & Combat 3D (`XX121` vs `A0-3959X.91-15`, *Working Joe* non-hôte, mercenaires) | Tests `verify-spee-tactical-ecology-v184.mjs` + QA Chromium `tactical-ecology` |
| FIN184-05 | Normal maps tangentes PBR & `4` états de dégradation dynamique (`acid_etch`/`soot_scorch`/`cryo_frost`) | Tests `verify-spee-cassette-textures-v182.mjs` (`3` textures libérées/GLB) |
| FIN184-06 | Extension à `30` actifs GLB 2.0 canoniques (`CANONICAL_ASSET_SPECS_V184`, `TEXCOORD_0`) | Tests `30/30` valides + vérification Hub `VESTA-6` |
| FIN184-07 | Archives Historiques 3D *Nostromo 2122*, *Sulaco 2179*, *Otago 2198* (`CanonLockRule`) | Tests `verify-spee-historical-archives-v184.mjs` + QA Chromium `3` archives |
| FIN184-08 | Escarmouche 3D *AVP* Opt-In (`OFF` défaut, vision thermique, rupture cloak, honneur *Yautja*) | QA Chromium `avp-skirmish` + protection `pure_alien_campaign_protected` |
| FIN184-09 | Économie multi-colonies `V105`–`V109` (industrie, terraformage, fret, juridictions) | Tests `verify-spee-frontier-war-v182.mjs` + QA Chromium `frontier-war` |
| FIN184-10 | Import lecture seule d'une sauvegarde 2D `schemaVersion: 52` dans `launcher.html` | Tests `parseTantalus2dSaveReadOnly` + QA Chromium `launcher.html` (`atf_sentinel_v1` intact) |
| FIN184-11 | Re-vérification `H01` `Alien_Base` sans contournement `HTTP 403` | Exécution `audit-spee-h01-alien-base-v180.mjs` consignée en `V185` |
| FIN184-12 | Gate complet `43` parcours Chromium, `npm run build`, `check:built` et `check` | Reçu `V185`, `ZERO_SPEE_LEAK_IN_BUILT_DIST`, `privateDocuments: 0` |

## 8. Limites
- Les `30` actifs GLB 2.0 et leurs normal maps/dégradations procédurales (`64×64`) constituent un socle calibré (`0` `VERIFIED_1TO1`) : les maillages artistiques haute densité et textures peintes finales relèvent de la phase de production artistique.
- `darknigthmare/alien_base` demeure `HTTP 403` hors périmètre du jeton VM (non contourné).

## 9. Audit du Narcissus et préparation de la cabine — 29 décembre 2026

Base examinée : `ee3c7cc8`. **Décision : conserver le seuil d'embarquement actuel. Aucun intérieur ni trou dans la coque n'est ajouté par cet audit.** Les sources repérées permettent de préparer plusieurs pièces, mais ne suffisent pas à certifier un raccord complet entre le décor de tournage de 1979 et le modèle extérieur du projet.

### 9.1 Asset et raccord existants

| Élément inspecté | Constat mesuré ou lu dans les fichiers | Conséquence |
|---|---|---|
| `tools/spee-assets/models/narcissus.glb` | Un nœud `narcissus`, un mesh, six primitives de matériaux ; aucune animation ni métadonnée de porte/cabine. | Pas de porte articulable ou de passage intérieur prêt à raccorder. |
| Bornes du GLB, transformation de nœud appliquée | X `[-7.841797 ; 7.841797]`, Y `[-1.820314 ; 3.265627]`, Z `[-9.849611 ; 8.949220]` m ; dimensions `15.683594 × 5.085941 × 18.798831` m. | Mesures du fichier, **pas cotes canoniques**. Les « 18 m » du commentaire du générateur restent un choix de conception arrondi. |
| `tools/spee-assets/build_ships.py`, `narcissus()` | Solides convexes `H(...)`, panneaux et vitrages rapportés, puis fusion par `finish()`. Le helper `hull()` de `build_apc.py` construit des convex hulls fermés. | L'intérieur n'est pas modélisé. Cacher une plaque ne crée pas une ouverture à travers les solides restants. |
| Vitrages | Le commentaire initial annonce cinq fenêtres ; la boucle construit sept baies dont le centre opaque, donc six baies vitrées. | Incohérence documentaire interne à relever ; le nombre conforme au film reste à valider sur une référence d'écran, sans déduire le canon du commentaire. |
| `src/spee/core/glb-builder.mjs`, `narcissus-shuttle` | Autre représentation, en boîtes, avec `sizeM: [16.2, 6.4, 15.6]`. | Ce descripteur ne donne pas les dimensions du GLB utilisé sur le terrain. Ne pas employer ses cotes pour ouvrir ce dernier. |
| `src/spee/game/site.mjs`, archive Nostromo | Modèle à `(-23.5, 1.83, 60)`, lacet `-π/2`, échelle `1`. Proxy plein `[-32.5, 0, 52.1]` à `[-13.6, 5.2, 67.9]`. Seuil à `(-12.25, 60)`, porte d'accès au quai `d16`, plafond du quai à `6.4` m. | Le seuil est à l'extérieur du proxy, à `1.35` m de sa face proche ; il ne désigne pas une trappe identifiée sur le vaisseau. L'origine du modèle n'est pas son plancher. |
| Navigation | Bornes du site : X `[-25 ; 25]`, Z `[-5 ; 65]`. Une partie du vaisseau et de son proxy dépasse ces bornes. | Ajouter une cabine demanderait aussi un domaine navigable et une architecture de collision adaptés ; supprimer le proxy seul serait insuffisant. |

Le quai et son altitude demeurent `ORIGINAL/SPEE`. L'audit technique emploie la géométrie décodée du GLB et son générateur ; il ne constitue pas une nouvelle recette WebGL de l'extérieur ni une certification de ses proportions.

### 9.2 Références primaires et statut des éditions

Les notices Propstore décrivent des documents de production conservés, et leurs galeries ont été inspectées en résolution native disponible. Les photographies restent des références temporaires ; aucune n'est copiée dans le dépôt. La provenance d'un dessin ne garantit pas que sa révision soit celle finalement filmée.

| Source | Identification utile | Usage et limite |
|---|---|---|
| [Porte extérieure, dessin 293](https://propstore.com/product/alien-1979/narcissus-internal-detail-external-door-production-dyeline/) | Cartouche photographié : `INT. NARCISSUS`, set `526`, J.M., `3-8-78`, échelle `1″ = 1′`, annule le dessin `289`. | Référence de production pour le sas incliné et ses sections. Des annotations d'ouvertures concernent plusieurs faces : les réconcilier avant d'en faire un collider. |
| [Paroi et console, dessin 281](https://propstore.com/product/alien-1979/narcissus-internal-detail-wall-console-detail-production-dyeline/) | Benjamin Fernandez ; élévation et section avec lit, rembourrage, console et écran. | Cotes lisibles du dessin : panneau d'élévation `10′0″` = `3.048` m ; section du lit `2′6″` = `0.762` m ; écran indiqué `13″` nominal. Ce ne sont ni la largeur complète de cabine ni un relevé de l'accessoire final. |
| [Plafond, dessin 284](https://propstore.com/product/alien-1979/narcissus-internal-detail-ceiling-detail-production-dyeline/) | Benjamin Fernandez, `Int. Narcissus`. | Périmètre et nervures de plafond exploitables pour comparaison ; ne remplace pas un plan de sol et ses altitudes. |
| [Architrave, dessin 298](https://propstore.com/product/alien-1979/narcissus-internal-detail-architrave-opening-detail-production-dyeline/) | J.M., élévation et section d'une ouverture. | Détail de raccord de menuiserie ; pas un plan global d'implantation dans la coque. |
| [Extérieur, dessin 287](https://propstore.com/product/alien-1979/narcissus-external-full-external-of-narcissus-production-dyeline/) | La notice signale explicitement une différence avec le vaisseau à l'écran. | **Variante de production**, pas gabarit final 1:1 de la coque ou du quai. |
| [Ancienne porte, dessin 289](https://propstore.com/product/alien-1979/narcissus-internal-detail-slighting-door-section-production-dyeline/) | Notice signalant des différences avec la porte filmée ; remplacée par 293 selon le cartouche de ce dernier. | Ne pas mélanger ses détails avec 293 sans traiter la succession de révisions. |
| [Opening Detail Number 6, dessin 276](https://propstore.com/product/alien-1979/narcissus-internal-detail-opening-detail-number-6-production-dyeline/) | En-tête de page `ALIEN (1979)`, mais description attribuée à *Aliens* (1986). | **Attribution conflictuelle** à résoudre par le cartouche et le document lui-même ; l'étiquette web seule ne permet pas de choisir une édition. |
| [Floor Plan 23, lot 95](https://ukm.propstoreauction.com/lot-details/index/catalog/232/lot/56624?url=%2Fauctions%2Fcatalog%2Fid%2F232%3Fpage%3D4) | Dennis Bosher ; notice d'enchères associée à la production d'*Aliens*. | Référence de la reconstruction de **1986**, à conserver séparée du Narcissus de 1979. Aucun relevé métrique de cette feuille n'est revendiqué ici. |
| [*Alien: The Blueprints*, Titan Books](https://titanbooks.com/9152-alien-the-blueprints/) | Graham Langridge, ISBN `9781785654954`, édition de 2019. L'éditeur décrit une reconstruction à partir de concepts, décors et photographies. | Source éditoriale officielle à consulter dans une copie autorisée ; ses planches ne sont pas assimilées à des plans de tournage originaux et n'ont pas été mesurées pendant cet audit. |
| [*Alien*, 20th Century Studios](https://www.20thcenturystudios.com/movies/alien) | Film de Ridley Scott, sortie de 1979. | Identifie l'œuvre de référence ; la page promotionnelle ne fournit pas de plan architectural ni de cote de cabine. |

Les dimensions commerciales des feuilles de papier figurant dans les notices ne sont pas celles du sas. Les valeurs en pouces ci-dessus sont des annotations lues dans les photographies des dessins, non des mesures obtenues en étalonnant les pixels de ces photographies.

La formulation `FILM_1TO1` de la cabine dans V160 constitue un objectif documentaire à vérifier. Elle ne prouve ni l'emplacement du sas, ni un second caisson dédié à Jones, ni la présence de ces équipements dans les assets jouables. Le plan global, le plancher, la position du portail sur la coque et la correspondance avec les séquences du film restent ouverts.

### 9.3 Prompt de travail pour une prochaine passe

```text
Travailler depuis la dernière tête de la PR SPEE et lire AGENTS.md, ce V184,
V160 et le suivi V195. Objectif : préparer puis réaliser, si les preuves le
permettent, l'embarquement physique et la cabine du Narcissus d'Alien (1979).

1. Fixer la référence d'écran : film, montage, support et timecodes d'une copie
   autorisée. Séparer 1979, reconstruction d'Aliens (1986), concepts et plans
   éditoriaux ultérieurs. Associer chaque pièce à sa source et à sa révision.
2. Réconcilier plans, vues du film et GLB existant : repère +Z, unité, altitude
   du plancher, contour du sas, épaisseur de coque, trajectoire de porte et
   raccord au quai. Ne pas prendre 18 m ou les boîtes du catalogue pour des
   dimensions attestées. Publier les divergences au lieu de choisir en silence.
3. Définir les pièces séparées nécessaires : coque avec vraie ouverture,
   cadre et vantail du sas, cabine et vitrages. Aucun trou masqué par un écran
   noir ni traversée d'une coque toujours fermée. Conserver l'extérieur actuel
   intact tant que l'ouverture n'a pas une implantation vérifiable.
4. Résoudre ensemble rendu, collisions et navigation : accès avec marges pour
   le marine, plancher continu ou connecteur déclaré ORIGINAL, volumes minces
   autour de la cabine, porte fermée réellement solide et domaine navigable
   couvrant le vaisseau. Ne pas retirer simplement le proxy plein existant.
5. Modéliser seulement les équipements et liaisons attestés. Qualifier les
   compléments manquants ; ne pas recycler une salle générique du Nostromo
   ou une cabine de 1986 en la déclarant 1979 exacte.
6. Définir le contrat de sauvegarde avant le raccord : identifiants stables,
   reprise au seuil et en cabine, état de la porte, déclencheur d'embarquement,
   distinction entre embarquer et lancer. Préserver les checkpoints historiques
   et ne pas convertir rétroactivement une archive terminée en nouvel état.
7. Vérifier depuis les commandes réelles : arrivée au quai, entrée dans le sas,
   fermeture et réouverture, aller-retour, accès aux postes, collisions,
   sauvegarde/reprise et extraction unique. Examiner les vrais GLB à l'extérieur
   et à l'intérieur, porte ouverte et fermée, dans la même configuration.

Si l'implantation de l'entrée ou le plan as-built restent insuffisants, livrer
le dossier de références et les écarts ; conserver le seuil jouable existant.
Aucun lancement physique ni aucune fidélité globale 1:1 ne sont déduits d'un
simple écran de transition, d'un catalogue ou de la présence du modèle extérieur.
```
