# Arsenal — complétion V188 (spec 014, lot A du 22 novembre 2026, lots B et C du 23 novembre 2026)

Document de développement **source uniquement** (admission exacte dans
`scripts/verify-public-release-v86.mjs`, exclu du build public). Il répond à la
demande du propriétaire « fidélité 1:1 comme le reste : améliorer et compléter
toutes les armes disponibles et manquantes, avec leurs chargeurs, VFX, etc. »
selon la règle du projet : **aucune arme n’est déclarée fidèle 1:1**. Chaque
valeur est rangée en trois statuts :

- **documenté** : relevé dans une source citée — alimentation et munition de la
  colonne `Alimentation` / `Munition / calibre` de
  `docs/arsenal/data/tantalus_arsenal_master_v1.csv` (recopiée telle quelle dans
  `src/weapon-arsenal-v188.js` et recontrôlée contre le CSV par le test), reçus
  de munition V124 (M41A 10 × 24 mm sans étui, M56 M250 sans étui), admission
  V193 (chargeur détachable seulement pour les quatre M41A) ;
- **adapté [PROPOSÉ]** : capacités, cadences, temps et temps forts de
  rechargement, choix VFX et sons — réglages de jeu Tantalus ;
- **à définir [À DÉFINIR] / [À VÉRIFIER]** : ce que les sources ne tranchent pas.

## Ce qui est livré dans le code

| Domaine | Réalisation | Limite |
| --- | --- | --- |
| Contrat lisible (stand de tir) | `src/weapon-arsenal-v188.js` : un profil gelé par arme du catalogue (219 au lot B, 283 au lot C, 308 depuis le lot D) — alimentation + source, capacité de jeu + source, modes/cadence, temps forts de rechargement, transaction, VFX (bouche, éjection, traceur, impact), sons, art tenu, points d’attache, emplacements de modules, maîtrise, fidélité. `getArsenalProfileV188(id)`, `listArsenalProfilesV188()`, et `engine.getArsenalStateV188(role)` pour l’état vivant | Données de jeu, pas mesures de source |
| Alimentations non détachables | `src/weapon-arsenal-runtime-v188.js` (couche `withArsenalFeedsV188`, juste sous `withMagazineRecoveryWorldV168`) : pont natif du contrat V171 pour **tube** (M37A2 + finitions, Hicks Ithaca 37, fusil de Sevastopol), **barillet** (.357 + finitions), **bande** (M56 + finitions), **réservoir** (M240 + finitions, lance-flammes de Sevastopol) et **tir unique** (M6B, M83, M5 + finitions) — 31 identifiants au lot A, 75 avec le lot B (cellules, réservoirs, bandes et barillets hors lot A : voir plus bas) | Le chronomètre et le transfert final restent ceux de V77 |
| Comportement | pompe obligatoire après chaque tir (0,4 s [PROPOSÉ]), étui éjecté au cycle (V124) ; tube rechargé cartouche par cartouche, interruption = cartouches déjà insérées conservées ; barillet : étuis retenus jusqu’au rechargement ; bande/réservoir : remplacement à 88 % du geste ; lanceur : **une** roquette dans le tube, le surplus du chiffre historique passe en réserve (somme conservée) ; .357 : 6 chambres (CSV « Capacité canon ») | Animations natives de pompe, barillet, bande et réservoir absentes |
| Chargeurs physiques | les quatre M41A (preuve V193) et, depuis le lot B (décision A6), les quatre VP70 (accessoire réel Heckler & Koch VP70) ont un chargeur détachable et le ramassage au sol V168 ; aucune autre arme ne reçoit de chargeur inventé | Les autres « box » restent sur le transfert numérique V77 jusqu’à preuve propre au modèle |
| VFX | tirs V131 (fusils à pompe, lance-flammes, roquettes, énergie) désormais envoyés au passage de bouche V188 ; traînée de fumée des roquettes ; étincelles/braises quand un projectile V131 frappe une surface ; explosion visible même sans cible touchée. Éclaboussure acide : inchangée, déterminée par la biologie de la cible (vfx-v188) | Aucun sprite nouveau ; primitives Canvas des emplacements nommés |
| Audio | indices existants (synthèse originale V188) choisis par profil : lance-flammes, lanceurs (`weapon-m41a-grenade`), smartgun, fusil à pompe, pistolet ; clac de pompe `weapon-dry-fire` | Aucun nouvel échantillon ; sons propres à chaque arme [À DÉFINIR] |
| Art tenu | 178 armes à plaque native inchangées ; les ajouts dessinent une silhouette Canvas derrière des emplacements nommés `held-weapon-placeholder-*` (fusil à pompe, lance-flammes, puis au lot B pistolet, fusil, pistolet-mitrailleur, précision, arme lourde, lanceur, énergie, aiguillon) | Plaques natives requises (pas de génération d’image) |
| Tir secondaire (lot C) | `src/weapon-secondary-fire-v188.js` : action réaffectable « Tir secondaire » (N), bouton tactile, manette ; lance-grenades 30 mm natif du M41A (contrat V174), combinaison M41A + M240 de Ripley, F90 + SL40, M41A/2, Draco, deux canons du ZX-76, coup par coup du VP78 ; second compteur du HUD ; reprise `player.secondaryFireV188` ; stand de tir | Joueur seulement ; valeurs [PROPOSÉ] ; voir la section « Lot C » |
| Engins lancés (lot C) | huit entrées portées par l’action de lancer V130 (admission exacte par champ et mécanisme), effet déclaré appliqué dans le rayon | Mines lancées, pas posées ; pas de feu persistant |
| Sauvegardes | état du pont sous `player/coop.arsenalFeedV188` (schéma 188) dans la reprise ; nombres de munitions conservés ; transaction en cours reprise avec son plan, sa progression et ses insertions V171 validés, puis appariée à l’horloge V77 restaurée par GameProduction ; option `arsenalFeedsV188: false` | Un crédit d’insertion partiel ou complété sans reçu valide est refusé sans bonus ; un ancien compteur V77 nul est récupéré seulement depuis une insertion V171 corroborée |

## Armes ajoutées (identifiants nouveaux, rien de renuméroté)

Trois dossiers P0/P1 de l’index de recherche V171 sont promus en entrées de
catalogue **sans plaque** (`src/weapon-catalog-additions-v188.js`). La règle
existante de l’armurerie (« PLAQUETTE DÉDIÉE REQUISE ») les rendait **non
achetables** tant qu’une plaque native admise n’existait pas. **Décision du
propriétaire du 2026-11-23** : ces trois identifiants sont achetables dès
maintenant derrière une **plaque provisoire dessinée** (Canvas, emplacement
nommé `armory-plaque-provisional-<id>`, `src/weapon-provisional-plaque-v188.js`),
au prix de la règle ordinaire de l’armurerie appliquée à leurs statistiques
[PROPOSÉ]. Elles portent la même admission que le lot B
(`admissionV188: 'provisional-plaque-purchasable'`) : une seule plaque et une
seule porte d’achat pour 194–235. La plaque provisoire n’est pas un art livré
et ne certifie aucune apparence ; une arme sans plaque et sans cette admission
garde la règle. Elles restent lisibles
par le stand de tir. Les numéros 194–196
évitent 191, réservé comme numéro inconnu par le test V124.

**Spec 022 (22 décembre 2026).** Les onze silhouettes de classe sont redessinées. En mission,
l’arme sans plaque est tenue avec la plaque de sa parente la plus proche
(`src/held-weapon-standins-v188.js`, correspondances [PROPOSÉ]) : une seule arme dans les
mains, au lieu du fusil intégré au corps sous une silhouette flottante. Nom, chiffres et sons
restent ceux de l’arme ; sa forme exacte reste à dessiner. Huit modèles de base et leurs
finitions portent les chargeurs publiés (`src/weapons-v188.js`).

| ID | Arme | Source citée | Documenté | Adapté [PROPOSÉ] | À définir |
| --- | --- | --- | --- | --- | --- |
| weapon-194-hicks-ithaca-37-shotgun | Hicks Ithaca 37 Shotgun | *Aliens* (1986) à l’écran ; identification de l’accessoire par l’IMFDB (https://www.imfdb.org/wiki/Aliens, https://www.imfdb.org/wiki/Ithaca_37_%22Stakeout%22) et le wiki AVP — sources **secondaires** | fusil à pompe, alimentation tube (mécanisme de l’arme réelle) | capacité 4, cadence 1,5/s, dégâts, rechargement 2,6 s | Stakeout d’usine ou modèle long recoupé (débattu) ; chambrage 12 ga [À VÉRIFIER] ; plaque native |
| weapon-195-sevastopol-pump-shotgun | Sevastopol Pump Shotgun | Manuel officiel Feral d’*Alien: Isolation* (https://www.feralinteractive.com/en/manuals/alienisolation/latest/steam/ : « Select shotgun ») ; [trois vues de production publiées par son créateur Jack Perry](https://sinhouse.artstation.com/projects/6l6XV?album_id=938880) | la classe « Shotgun » ; silhouette, carénage clair, zones noires et bandes rouges visibles sur les vues du créateur | tube et pompe, capacité 4, cadence 1,3/s | désignation « Model 37 12 Gauge » (wiki secondaire) ; munition ; plaque native toujours absente, production bloquée |
| weapon-196-sevastopol-flamethrower | Sevastopol Flamethrower | Même manuel (« Select flamethrower ») | la classe « Flamethrower » | réservoir 80 unités, débit, dégâts | contenance réelle, apparence ; plaque |

Les dossiers d’origine restent `RESEARCH_ONLY` dans l’index V171 ; la vue de
recherche affiche maintenant leur rapprochement exact (`promotedCatalogIdV188`,
par `researchId`, jamais par nom). Les dossiers V170 correspondants
(`proposed-model-37-12-gauge-pump-action`, `proposed-sevastopol-flamethrower`)
sont inchangés.

Mise à jour du 23 novembre 2026 : le paragraphe « Non ajoutées » du lot A est
remplacé par la section « Lot B » ci-dessous. L’achat des armes 194–196 est
ouvert par la même admission que le lot B (décisions du propriétaire du même jour).

## Lot B — armes de la franchise ajoutées (23 novembre 2026)

Demande du propriétaire : « ajouter toutes les armes manquantes de l’univers
Aliens, jouables, avec une fidélité 1:1 ». Règle du projet appliquée : **aucune
arme n’est déclarée fidèle 1:1** ; chaque valeur est documentée (source citée),
adaptée [PROPOSÉ] ou à définir. Le lot livre des **familles complètes dans
l’ordre de priorité** et liste le reste avec les sources déjà réunies :

1. **films** : *Alien* (1979), *Aliens* (1986), *Alien Resurrection* (1997),
   *Prometheus* (2012), *Alien: Covenant* (2017) — toutes les armes humaines
   portatives citées par les sources consultées ou par le suivi V170 ;
   *Alien 3* et *Alien: Romulus* n’apportent aucune arme nouvelle (voir plus bas) ;
2. **série** : *Alien: Earth* (2025) — armes identifiées par la presse spécialisée ;
3. **jeux dont la liste a pu être lue arme par arme** : *Aliens: Dark Descent*,
   *Aliens vs Predator* (2010) et *Aliens versus Predator 2* (2001), armes des
   marines seulement.

38 entrées de catalogue, identifiants **197 à 235** (`src/weapon-catalog-franchise-v188.js`),
ajoutées en fin de catalogue. Numéros sautés : **191** (réservé par le test V124)
et **216** (le résolveur visuel historique V112 ramène 216, 256, 296… sur la
plaque du Heavy Pulse Rifle par modulo : l’arme aurait emprunté un art qui n’est
pas le sien).

Chaque arme est **jouable** : entrée de catalogue, classe de tir existante
(balle, rafale de trois, gerbe, jet de flammes, grenade, plasma, laser, décharge
électrique, canons rotatifs, contact étourdissant), alimentation raccordée
(pont natif tube / bande / réservoir / cellule, ou transfert numérique V77 pour
un chargeur non documenté), rechargement, effets de bouche, d’éjection, de
traînée et d’impact des couches V188, indices sonores existants, profil tenu
avec points d’attache, emplacement Canvas nommé, maîtrise (carnet V167, tout
identifiant du catalogue), nom et description FR/EN. Chaque arme est
**achetable à l’armurerie avec une plaque provisoire dessinée**
(`src/weapon-provisional-plaque-v188.js` : cadre pointillé, silhouette de classe
en primitives Canvas, mention « PLAQUE PROVISOIRE · ILLUSTRATION À PRODUIRE » ;
aucune image n’est générée ni empruntée). Mécanisme partagé : toute entrée du
catalogue portant `admissionV188: 'provisional-plaque-purchasable'` l’obtient.

### Sources et accès (23 novembre 2026)

| Source | Nature | Accès pendant ce lot | Ce qu’elle appuie |
| --- | --- | --- | --- |
| IMFDB (pages *Alien*, *Aliens*, *Alien³*, *Alien: Resurrection*, *Prometheus*, *Alien: Covenant*, VP70, acteurs) | base d’accessoires, **secondaire** | pages en HTTP 403 ; contenu lu par extraits de recherche | identification des accessoires, armes réelles de base, porteurs |
| Prop Store (lance-flammes d’*Alien*, Draco Double Burner) | maison de ventes, **secondaire proche de l’accessoire** | extraits de recherche | fonctionnement à gaz et veilleuse ; fabrication de toutes pièces du Draco |
| Royal Armouries (M41A) | musée, **primaire pour l’accessoire** | déjà citée par V174 ; extrait de recherche | fusil 10 mm et lance-grenades 30 mm à pompe superposés |
| The Firearm Blog, Hook & Barrel (*Alien: Earth*, *Romulus*) | presse spécialisée, **secondaire** | extraits de recherche | Maxim 9, Kel-Tec KSG, Steyr AUG, KRISS Vector, fusils bullpup de Prodigy |
| AvPGalaxy (*Dark Descent*, *AvP 2010*, *AvP2*) | site de fans, **secondaire** | pages lues en entier (hors fin tronquée de *Dark Descent*) | listes d’armes, modes de tir, capacités quand elles sont données |
| Synthèses du *Colonial Marines Technical Manual* (AVP Central, wikis) | **secondaire** ; le manuel de 1995 lui-même **n’a pas été consulté** | extraits de recherche | 900 coups/min, 10×24 mm sans étui, chargeur de 99 (M41A) ; pistolet M4A3 de 12 coups |
| StrategyWiki (*Fireteam Elite*, *Colonial Marines*), GameWatcher, Fandom (*Isolation*, Xenopedia) | listes du suivi V170 | **HTTP 403 / 402** : non relues | rien dans ce lot — familles reportées |

### Registre de fidélité du lot B

Source unique : `WEAPON_FRANCHISE_LEDGER_V188` (même module), recontrôlé par
`scripts/verify-weapon-franchise-v188.mjs`. « Rien au-delà du nom » signifie que
le suivi V170 cite l’arme mais que sa page n’a pas pu être relue : l’arme est
jouable comme adaptation de classe, entièrement [PROPOSÉ].

| ID | Arme · œuvre | Sources (URL — nature) | Documenté | Adapté [PROPOSÉ] | À définir / à vérifier |
| --- | --- | --- | --- | --- | --- |
| weapon-197-nostromo-flamethrower | Nostromo Flamethrower · *Alien (1979)* | https://www.imfdb.org/wiki/Alien ; https://propstore.com/the-prop-store-collection/aliens/flamethrower/ — base d’accessoires de films (secondaire) | arme principale de l’équipage, assemblée par Parker (IMFDB) ; accessoire à gaz avec veilleuse (Prop Store) | dégâts 28 [PROPOSÉ] ; cadence 9/s [PROPOSÉ] ; rechargement 2.6 s [PROPOSÉ] ; capacité 60 [PROPOSÉ] ; alimentation de jeu « tank » [PROPOSÉ] | contenance ; désignation en univers ; plaque native |
| weapon-198-nostromo-electric-prod | Nostromo Electric Prod · *Alien (1979)* | https://en.wikipedia.org/wiki/Alien_(film) ; https://www.imfdb.org/wiki/Alien — résumé du film (secondaire) | Brett assemble une arme semblable à un aiguillon à bétail (résumé du film) ; accessoire visible sur une photo de plateau (IMFDB) | dégâts 18 [PROPOSÉ] ; cadence 2/s [PROPOSÉ] ; rechargement 1 s [PROPOSÉ] ; capacité 1 [PROPOSÉ] ; alimentation de jeu « none » [PROPOSÉ] | source d’énergie ; effet réel sur la créature ; plaque native |
| weapon-199-nostromo-laser-pistol | Nostromo Laser Pistol · *Alien (1979)* | https://www.imfdb.org/wiki/Alien ; https://alienanthology.fandom.com/wiki/RXF-M5_EVA_Pistol — base d’accessoires de films (secondaire) | accessoire construit sur un Rexim-Favor raccourci (IMFDB) ; jamais tiré dans le film ; « pistolet laser » selon la novélisation (IMFDB) | dégâts 22 [PROPOSÉ] ; cadence 2.2/s [PROPOSÉ] ; rechargement 2.2 s [PROPOSÉ] ; capacité 12 [PROPOSÉ] ; alimentation de jeu « cell » [PROPOSÉ] | désignation RXF-M5 (wiki secondaire) ; tout comportement de tir ; plaque native |
| weapon-200-vasquez-sw-model-39 | Vasquez S&W Model 39 · *Aliens (1986)* | https://www.imfdb.org/wiki/Aliens ; https://www.imfdb.org/wiki/Jenette_Goldstein ; https://avp.fandom.com/wiki/Smith_%26_Wesson_Model_39 — base d’accessoires de films (secondaire) | arme de secours de Vasquez, distincte du VP70 (IMFDB, wiki AVP) | dégâts 24 [PROPOSÉ] ; cadence 3.2/s [PROPOSÉ] ; rechargement 1.6 s [PROPOSÉ] ; capacité 8 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | capacité et calibre de l’arme réelle ; plaque native |
| weapon-201-lacrima-99-shockrifle | Lacrima 99 Shockrifle · *Alien Resurrection (1997)* | https://www.imfdb.org/wiki/Alien:_Resurrection ; https://alienanthology.fandom.com/wiki/Lacrima_99_Shockrifle — base d’accessoires de films (secondaire) | fusil d’assaut réglementaire de l’USM, réglage principal à projectiles solides (IMFDB) ; accessoires fabriqués de toutes pièces (wiki Alien Anthology) | dégâts 27 [PROPOSÉ] ; cadence 8/s [PROPOSÉ] ; rechargement 2.1 s [PROPOSÉ] ; capacité 30 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | alimentation et capacité ; mode « choc » ; baïonnette (dossier séparé) ; plaque native |
| weapon-202-draco-double-burner | Draco Double Burner · *Alien Resurrection (1997)* | https://www.imfdb.org/wiki/Alien:_Resurrection ; https://propstore.com/product/alien-resurrection-1997/14-ellen-ripleys-sigourney-weaver-and-gary-christies-gary-dourdan-screen-and-photo-matched-light-up-draco-double-burner — base d’accessoires de films (secondaire) | modes fusil, lance-grenades et lance-flammes (IMFDB) ; conçu par Nigel Phelps, construit de toutes pièces (Prop Store) | dégâts 30 [PROPOSÉ] ; cadence 9/s [PROPOSÉ] ; rechargement 2.6 s [PROPOSÉ] ; capacité 70 [PROPOSÉ] ; alimentation de jeu « tank » [PROPOSÉ] | mode fusil non implémenté (lance-grenades : tir secondaire, lot C) ; contenance ; plaque native |
| weapon-203-usm-standard-sidearm | USM Standard Sidearm · *Alien Resurrection (1997)* | https://www.imfdb.org/wiki/Alien:_Resurrection — nom du suivi V170 seulement — page non relue (HTTP 403) | rien au-delà du nom | dégâts 22 [PROPOSÉ] ; cadence 3.4/s [PROPOSÉ] ; rechargement 1.7 s [PROPOSÉ] ; capacité 12 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | identité de l’accessoire ; alimentation ; plaque native |
| weapon-204-call-zip-gun | Call Zip Gun · *Alien Resurrection (1997)* | https://www.imfdb.org/wiki/Alien:_Resurrection — nom du suivi V170 seulement — page non relue (HTTP 403) | rien au-delà du nom | dégâts 20 [PROPOSÉ] ; cadence 2.4/s [PROPOSÉ] ; rechargement 1.5 s [PROPOSÉ] ; capacité 4 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | identité de l’accessoire ; alimentation ; plaque native |
| weapon-205-christie-wrist-pistols | Christie Wrist Pistols · *Alien Resurrection (1997)* | https://www.imfdb.org/wiki/Alien:_Resurrection — nom du suivi V170 seulement — page non relue (HTTP 403) | rien au-delà du nom | dégâts 21 [PROPOSÉ] ; cadence 4.6/s [PROPOSÉ] ; rechargement 1.9 s [PROPOSÉ] ; capacité 14 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | identité des accessoires ; mécanisme de manche ; alimentation ; plaque native |
| weapon-206-vriess-collapsible-shotgun | Vriess Collapsible Shotgun · *Alien Resurrection (1997)* | https://www.imfdb.org/wiki/Alien:_Resurrection — nom du suivi V170 seulement — page non relue (HTTP 403) | rien au-delà du nom | dégâts 40 [PROPOSÉ] ; cadence 1.4/s [PROPOSÉ] ; rechargement 2.4 s [PROPOSÉ] ; capacité 4 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | identité de l’accessoire ; mécanisme et capacité ; plaque native |
| weapon-207-usm-collapsible-grenade-launcher | USM Collapsible Grenade Launcher · *Alien Resurrection (1997)* | https://www.imfdb.org/wiki/Alien:_Resurrection — nom du suivi V170 seulement — page non relue (HTTP 403) | rien au-delà du nom | dégâts 58 [PROPOSÉ] ; cadence 1.2/s [PROPOSÉ] ; rechargement 3 s [PROPOSÉ] ; capacité 4 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | identité de l’accessoire ; mécanisme et capacité ; plaque native |
| weapon-208-okee-doke-corral-cowboy-pistol | Okee-Doke Corral Cowboy Pistol · *Alien Resurrection (1997)* | https://www.imfdb.org/wiki/Alien:_Resurrection — nom du suivi V170 seulement — page non relue (HTTP 403) | rien au-delà du nom | dégâts 30 [PROPOSÉ] ; cadence 2/s [PROPOSÉ] ; rechargement 2.2 s [PROPOSÉ] ; capacité 6 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | identité de l’accessoire ; porteur ; alimentation ; plaque native |
| weapon-209-es-7-supernova-shockgun | ES-7 Supernova Shockgun · *Prometheus (2012)* | https://www.imfdb.org/wiki/Prometheus ; https://avp.fandom.com/wiki/ES-7_Supernova_Electrostatic_Shockgun — base d’accessoires de films (secondaire) | accessoires construits sur le Benelli M3T Super 90 (IMFDB) | dégâts 34 [PROPOSÉ] ; cadence 1.6/s [PROPOSÉ] ; rechargement 2.4 s [PROPOSÉ] ; capacité 8 [PROPOSÉ] ; alimentation de jeu « cell » [PROPOSÉ] | désignation et munition en univers ; capacité ; plaque native |
| weapon-210-prometheus-flamethrower | Prometheus Flamethrower · *Prometheus (2012)* | https://www.imfdb.org/wiki/Prometheus ; https://avp.fandom.com/wiki/Category:Prometheus_(film)_weapons — base d’accessoires de films (secondaire) | lance-flammes illustré sur la page du film (IMFDB) | dégâts 29 [PROPOSÉ] ; cadence 9/s [PROPOSÉ] ; rechargement 2.5 s [PROPOSÉ] ; capacité 60 [PROPOSÉ] ; alimentation de jeu « tank » [PROPOSÉ] | désignation ; contenance ; plaque native |
| weapon-211-covenant-rmc-bullpup-rifle | RMC Bullpup Rifle · *Alien: Covenant (2017)* | https://www.imfdb.org/wiki/Alien:_Covenant ; https://avp.fandom.com/wiki/Category:Alien:_Covenant_weapons — base d’accessoires de films (secondaire) | fusils bullpup futuristes appelés RMC (IMFDB) | dégâts 26 [PROPOSÉ] ; cadence 7.5/s [PROPOSÉ] ; rechargement 2.2 s [PROPOSÉ] ; capacité 30 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | désignation F903WE ; alimentation et capacité ; plaque native |
| weapon-212-covenant-thales-f90-sl40 | Cole Thales F90 · *Alien: Covenant (2017)* | https://www.imfdb.org/wiki/Alien:_Covenant — base d’accessoires de films (secondaire) | Thales F90 avec Thales SL40 porté par Cole (IMFDB) | dégâts 25 [PROPOSÉ] ; cadence 8/s [PROPOSÉ] ; rechargement 2.2 s [PROPOSÉ] ; capacité 30 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | calibre et capacité du SL40 (tir secondaire à un coup proposé, lot C) ; capacité ; plaque native |
| weapon-213-covenant-beretta-92fs | Beretta 92FS Brigadier · *Alien: Covenant (2017)* | https://www.imfdb.org/wiki/Alien:_Covenant — base d’accessoires de films (secondaire) | Beretta 92FS Brigadier, 9x19 mm (IMFDB) | dégâts 23 [PROPOSÉ] ; cadence 3.6/s [PROPOSÉ] ; rechargement 1.7 s [PROPOSÉ] ; capacité 15 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | capacité de l’arme réelle ; plaque native |
| weapon-214-covenant-remington-870-short | Faris Shortened Remington 870 · *Alien: Covenant (2017)* | https://www.imfdb.org/wiki/Alien:_Covenant — base d’accessoires de films (secondaire) | Remington 870 raccourci et modifié (IMFDB) ; pompe et tube : mécanisme de l’arme réelle | dégâts 44 [PROPOSÉ] ; cadence 1.4/s [PROPOSÉ] ; rechargement 2.6 s [PROPOSÉ] ; capacité 4 [PROPOSÉ] ; alimentation de jeu « tube » [PROPOSÉ] | capacité du tube raccourci ; plaque native |
| weapon-215-covenant-security-ar-15 | Covenant Security AR-15 · *Alien: Covenant (2017)* | https://www.imfdb.org/wiki/Alien:_Covenant ; https://avp.fandom.com/wiki/Category:Alien:_Covenant_weapons — base d’accessoires de films (secondaire) | AR-15 personnalisé porté par un agent de sécurité (IMFDB) | dégâts 24 [PROPOSÉ] ; cadence 8.2/s [PROPOSÉ] ; rechargement 2.1 s [PROPOSÉ] ; capacité 30 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | désignation en univers ; capacité ; plaque native |
| weapon-217-prodigy-bullpup-rifle | Prodigy Bullpup Rifle · *Alien: Earth (2025)* | https://www.thefirearmblog.com/blog/the-guns-of-alien-earth-44823319 ; https://www.hookandbarrel.com/shooting/guns-of-alien-earth — presse spécialisée (secondaire) | fusils d’assaut bullpup des forces de sécurité (The Firearm Blog) | dégâts 25 [PROPOSÉ] ; cadence 8.5/s [PROPOSÉ] ; rechargement 2.2 s [PROPOSÉ] ; capacité 40 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | identité de l’accessoire (sources divergentes) ; alimentation ; plaque native |
| weapon-218-prodigy-maxim-9-pistol | Prodigy Maxim 9 Pistol · *Alien: Earth (2025)* | https://www.thefirearmblog.com/blog/the-guns-of-alien-earth-44823319 ; https://www.hookandbarrel.com/shooting/guns-of-alien-earth — presse spécialisée (secondaire) | SilencerCo Maxim 9 porté par la sécurité de Prodigy (The Firearm Blog, Hook & Barrel) | dégâts 22 [PROPOSÉ] ; cadence 3.4/s [PROPOSÉ] ; rechargement 1.7 s [PROPOSÉ] ; capacité 15 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | capacité de l’arme réelle ; plaque native |
| weapon-219-morrow-kel-tec-ksg | Morrow Kel-Tec KSG · *Alien: Earth (2025)* | https://www.thefirearmblog.com/blog/the-guns-of-alien-earth-44823319 — presse spécialisée (secondaire) | Kel-Tec KSG utilisé par Morrow (The Firearm Blog) ; pompe et tubes : mécanisme de l’arme réelle | dégâts 42 [PROPOSÉ] ; cadence 1.5/s [PROPOSÉ] ; rechargement 2.8 s [PROPOSÉ] ; capacité 7 [PROPOSÉ] ; alimentation de jeu « tube » [PROPOSÉ] | capacité des tubes ; sélection des deux tubes non simulée ; plaque native |
| weapon-220-alien-earth-steyr-aug | Steyr AUG · *Alien: Earth (2025)* | https://www.hookandbarrel.com/shooting/guns-of-alien-earth — presse spécialisée (secondaire) | Steyr AUG présent dans la série (Hook & Barrel) | dégâts 24 [PROPOSÉ] ; cadence 8/s [PROPOSÉ] ; rechargement 2.1 s [PROPOSÉ] ; capacité 30 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | porteur et épisode ; capacité ; plaque native |
| weapon-221-alien-earth-kriss-vector | KRISS Vector · *Alien: Earth (2025)* | https://www.hookandbarrel.com/shooting/guns-of-alien-earth — presse spécialisée (secondaire) | KRISS Vector présent dans la série (Hook & Barrel) | dégâts 17 [PROPOSÉ] ; cadence 12/s [PROPOSÉ] ; rechargement 2 s [PROPOSÉ] ; capacité 25 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | porteur et épisode ; capacité ; plaque native |
| weapon-222-m39-u-submachine-gun | M39-U Submachine Gun · *Aliens: Dark Descent* | https://www.avpgalaxy.net/games/aliens-dark-descent/weapons/ — liste d’armes du jeu, lue arme par arme (secondaire) | chargeur de 48 coups, rechargement 2 s, tir automatique (liste AvPGalaxy) ; capacité 48 (https://www.avpgalaxy.net/games/aliens-dark-descent/weapons/ · « 48-round clip ») | dégâts 15 [PROPOSÉ] ; cadence 11/s [PROPOSÉ] ; rechargement 2 s [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | calibre ; plaque native |
| weapon-223-xm99a1-phased-plasma-pulse-rifle | XM99A1 Phased Plasma Pulse Rifle · *Aliens: Dark Descent* | https://www.avpgalaxy.net/games/aliens-dark-descent/weapons/ — liste d’armes du jeu, lue arme par arme (secondaire) | capacité 100, rechargement 3 s, rafale plasma (liste AvPGalaxy) ; capacité 100 (https://www.avpgalaxy.net/games/aliens-dark-descent/weapons/ · « 100-round clip ») | dégâts 30 [PROPOSÉ] ; cadence 5/s [PROPOSÉ] ; rechargement 3 s [PROPOSÉ] ; alimentation de jeu « cell » [PROPOSÉ] | surcharge optionnelle non implémentée ; forme de la cellule ; plaque native |
| weapon-224-m42a3-sniper-rifle | M42A3 Sniper Rifle · *Aliens: Dark Descent* | https://www.avpgalaxy.net/games/aliens-dark-descent/weapons/ ; https://strategywiki.org/wiki/Aliens:_Fireteam_Elite/Weapons — liste d’armes du jeu, lue arme par arme (secondaire) | fusil à verrou, coup par coup, fort recul (liste AvPGalaxy) | dégâts 68 [PROPOSÉ] ; cadence 0.8/s [PROPOSÉ] ; rechargement 3 s [PROPOSÉ] ; capacité 5 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | capacité ; silencieux optionnel non implémenté ; plaque native |
| weapon-225-vp78-pistol | VP78 Pistol · *Aliens vs Predator (2010)* | https://www.avpgalaxy.net/games/aliens-vs-predator-2010/marine-weapons-equipment/ — liste d’armes du jeu, lue arme par arme (secondaire) | coup par coup ou rafale de trois, 9 mm « squash-head », munitions illimitées (liste AvPGalaxy) | dégâts 16 [PROPOSÉ] ; cadence 2.6/s [PROPOSÉ] ; rechargement 1.6 s [PROPOSÉ] ; capacité 18 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | sélecteur de tir du jeu d’origine (ici : rafale au tir principal, coup par coup au tir secondaire, lot C) ; plaque native |
| weapon-226-zx-76-shotgun | ZX-76 Shotgun · *Aliens vs Predator (2010)* | https://www.avpgalaxy.net/games/aliens-vs-predator-2010/marine-weapons-equipment/ — liste d’armes du jeu, lue arme par arme (secondaire) | tir secondaire des deux canons, peu de cartouches, rechargement long (liste AvPGalaxy) | dégâts 46 [PROPOSÉ] ; cadence 1.3/s [PROPOSÉ] ; rechargement 3.2 s [PROPOSÉ] ; capacité 6 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | capacité ; mécanisme d’alimentation ; plaque native |
| weapon-227-m41a-2-pulse-rifle | M41A/2 Pulse Rifle · *Aliens vs Predator (2010)* | https://www.avpgalaxy.net/games/aliens-vs-predator-2010/marine-weapons-equipment/ — liste d’armes du jeu, lue arme par arme (secondaire) | tir automatique en rafales courtes, lance-grenades secondaire (liste AvPGalaxy) | dégâts 22 [PROPOSÉ] ; cadence 9/s [PROPOSÉ] ; rechargement 1.8 s [PROPOSÉ] ; capacité 99 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | capacité ; capacité du lance-grenades (quatre grenades proposées, lot C) ; plaque native |
| weapon-228-m59-b-smartgun | M59/B Smartgun · *Aliens vs Predator (2010)* | https://www.avpgalaxy.net/games/aliens-vs-predator-2010/marine-weapons-equipment/ — liste d’armes du jeu, lue arme par arme (secondaire) | visée automatique ou tir libre, porteur ralenti (liste AvPGalaxy) | dégâts 19 [PROPOSÉ] ; cadence 10/s [PROPOSÉ] ; rechargement 3.6 s [PROPOSÉ] ; capacité 150 [PROPOSÉ] ; alimentation de jeu « belt » [PROPOSÉ] | alimentation ; visée automatique non implémentée ; plaque native |
| weapon-229-m260b-flamethrower | M260B Flamethrower · *Aliens vs Predator (2010)* | https://www.avpgalaxy.net/games/aliens-vs-predator-2010/marine-weapons-equipment/ — liste d’armes du jeu, lue arme par arme (secondaire) | jet soutenu ; tir secondaire projetant du carburant (liste AvPGalaxy) | dégâts 26 [PROPOSÉ] ; cadence 9/s [PROPOSÉ] ; rechargement 2.5 s [PROPOSÉ] ; capacité 80 [PROPOSÉ] ; alimentation de jeu « tank » [PROPOSÉ] | contenance ; projection de carburant non implémentée ; plaque native |
| weapon-230-m42c-scoped-rifle | M42C Scoped Rifle · *Aliens vs Predator (2010)* | https://www.avpgalaxy.net/games/aliens-vs-predator-2010/marine-weapons-equipment/ — liste d’armes du jeu, lue arme par arme (secondaire) | arme longue portée à lunette (liste AvPGalaxy) | dégâts 64 [PROPOSÉ] ; cadence 0.9/s [PROPOSÉ] ; rechargement 2.8 s [PROPOSÉ] ; capacité 6 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | capacité ; lunette spéciale non implémentée ; plaque native |
| weapon-231-m-4a4-pistol | M-4A4 Pistol · *Aliens versus Predator 2 (2001)* | https://www.avpgalaxy.net/games/avp2/marine-weapons/ — liste d’armes du jeu, lue arme par arme (secondaire) | 12 coups par chargeur, tir coup par coup, deux types de balles (liste AvPGalaxy) ; capacité 12 (https://www.avpgalaxy.net/games/avp2/marine-weapons/ · « 12 rounds per clip ») | dégâts 21 [PROPOSÉ] ; cadence 3.4/s [PROPOSÉ] ; rechargement 1.6 s [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | balles perforantes non implémentées ; plaque native |
| weapon-232-m-240a1-flamethrower | M-240A1 Flamethrower · *Aliens versus Predator 2 (2001)* | https://www.avpgalaxy.net/games/avp2/marine-weapons/ — liste d’armes du jeu, lue arme par arme (secondaire) | flamme soutenue à la détente (liste AvPGalaxy) | dégâts 29 [PROPOSÉ] ; cadence 9/s [PROPOSÉ] ; rechargement 2.4 s [PROPOSÉ] ; capacité 80 [PROPOSÉ] ; alimentation de jeu « tank » [PROPOSÉ] | contenance ; plaque native |
| weapon-233-wy-102-sniper-rifle | WY-102 Sniper Rifle · *Aliens versus Predator 2 (2001)* | https://www.avpgalaxy.net/games/avp2/marine-weapons/ — liste d’armes du jeu, lue arme par arme (secondaire) | 30 coups, zoom à lunette (liste AvPGalaxy) ; capacité 30 (https://www.avpgalaxy.net/games/avp2/marine-weapons/ · « 30 rounds ») | dégâts 62 [PROPOSÉ] ; cadence 0.9/s [PROPOSÉ] ; rechargement 2.8 s [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | forme du chargeur ; plaque native |
| weapon-234-m-92-grenade-launcher | M-92 Grenade Launcher · *Aliens versus Predator 2 (2001)* | https://www.avpgalaxy.net/games/avp2/marine-weapons/ — liste d’armes du jeu, lue arme par arme (secondaire) | quatre types de grenades : à retardement, de proximité, intelligente, IEM (liste AvPGalaxy) | dégâts 56 [PROPOSÉ] ; cadence 1.3/s [PROPOSÉ] ; rechargement 3 s [PROPOSÉ] ; capacité 6 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | capacité ; types de grenades non implémentés ; plaque native |
| weapon-235-m-90-minigun | M-90 Minigun · *Aliens versus Predator 2 (2001)* | https://www.avpgalaxy.net/games/avp2/marine-weapons/ — liste d’armes du jeu, lue arme par arme (secondaire) | mise en rotation puis tir, 900 coups (liste AvPGalaxy) ; capacité 900 (https://www.avpgalaxy.net/games/avp2/marine-weapons/ · « 900 rounds per clip ») | dégâts 9 [PROPOSÉ] ; cadence 14/s [PROPOSÉ] ; rechargement 4 s [PROPOSÉ] ; alimentation de jeu « belt » [PROPOSÉ] | forme de l’alimentation ; rotation à vide secondaire non implémentée ; plaque native |

Fiches de recherche inscrites avec leur source avant la promotion (elles
n’existaient pas dans l’index V171 de 129 lignes, qui n’est pas réécrit) :

| Fiche | Arme | Œuvre | Source |
| --- | --- | --- | --- |
| proposed-v188-nostromo-flamethrower | Nostromo flamethrower | Alien (1979) | https://www.imfdb.org/wiki/Alien |
| proposed-v188-nostromo-electric-prod | Nostromo electric prod | Alien (1979) | https://en.wikipedia.org/wiki/Alien_(film) |
| proposed-v188-nostromo-laser-pistol | Nostromo laser pistol | Alien (1979) | https://www.imfdb.org/wiki/Alien |
| proposed-v188-covenant-thales-f90-sl40 | Thales F90 with SL40 (Cole) | Alien: Covenant (2017) | https://www.imfdb.org/wiki/Alien:_Covenant |
| proposed-v188-covenant-remington-870-short | Shortened Remington 870 (Faris) | Alien: Covenant (2017) | https://www.imfdb.org/wiki/Alien:_Covenant |
| proposed-v188-alien-earth-maxim-9 | SilencerCo Maxim 9 (Prodigy security) | Alien: Earth (2025) | https://www.thefirearmblog.com/blog/the-guns-of-alien-earth-44823319 |
| proposed-v188-alien-earth-kel-tec-ksg | Kel-Tec KSG (Morrow) | Alien: Earth (2025) | https://www.thefirearmblog.com/blog/the-guns-of-alien-earth-44823319 |
| proposed-v188-alien-earth-steyr-aug | Steyr AUG | Alien: Earth (2025) | https://www.hookandbarrel.com/shooting/guns-of-alien-earth |
| proposed-v188-alien-earth-kriss-vector | KRISS Vector | Alien: Earth (2025) | https://www.hookandbarrel.com/shooting/guns-of-alien-earth |

Cas sans arme nouvelle :

- ***Alien 3*** : les commandos de Weyland-Yutani portent le **M41A** peint en
  noir (IMFDB ; Royal Armouries : deux fusils supplémentaires construits pour la
  suite). C’est le modèle `weapon-001` ; aucune arme à feu nouvelle. Les armes
  de fortune des détenus (haches, torches) ne sont pas inscrites [À DÉFINIR].
- ***Alien: Romulus*** : seul le F44AA (`weapon-017`) est identifié. Sa capacité
  est donnée à 400 (Hook & Barrel) ou 450 coups (Popular Airsoft) : sources
  secondaires contradictoires, valeur de jeu inchangée [À VÉRIFIER].
- ***Alien: Isolation*** : le DV-303 Bolt Gun est le `weapon-022` déjà au
  catalogue (dossier de comparaison V170).
- ***Aliens: Dark Descent*** : le M41E3 lourd correspond au `weapon-016`, le
  SA .357 au `weapon-021` (rapprochements à vérifier, pas des preuves).

### Alimentations natives hors lot A (T104)

Le pont natif V188 couvre maintenant, **sans changer aucune capacité** :

| Alimentation | Armes (finitions comprises) | Comportement |
| --- | --- | --- |
| cellule | ES-4, Plasma Rifle, Neuro-Link Disruptor, N79 EVA Laser, EDS-93 Zadak, P.649 HEL, EVI-87 Zvezda ; lot B : pistolet laser du Nostromo, ES-7 Supernova, XM99A1 | la cellule est remplacée d’un bloc à 88 % du geste (même machine d’états que le réservoir) ; interruption = rien de perdu, rien de créé |
| réservoir | projecteurs Ripper, Reef Caster, Cryo Lance, Pathogen Containment, OCAP-91 Volcan, Type 99 ; lot B : six lance-flammes | idem |
| bande | L59 Minigun, Thunderbolt Mk.2 ; lot B : M59/B Smartgun, M-90 Minigun | idem |
| barillet | Frontier Revolver | étuis retenus jusqu’au rechargement |
| tube | lot B : Remington 870 raccourci (Faris), Kel-Tec KSG (Morrow) | pompe après chaque tir, cartouche par cartouche |

Volontairement **non raccordés** (`ARSENAL_UNBRIDGED_SPECIAL_FEEDS_V188`) : le bâton
étourdissant (action de contact V130, ne dépense aucune charge), le cutter
(outil V130), l’arc et le fusil-harpon (projectiles récupérables V131 tirés de la
réserve), le Bolt Gun et le harpon sonique (alimentation « single » du CSV : une
capacité de 1 changerait l’équilibrage — décision du propriétaire).

### Décisions du propriétaire du 23 novembre 2026

- **A9 — cadence du M41A** : la fiche d’armurerie cite « 900 coups/min selon les
  synthèses du *Colonial Marines Technical Manual* (1995), source secondaire »
  (`ARSENAL_DOCUMENTED_RATES_V188`, sources : https://www.avpcentral.com/aliens-colonial-marines-technical-manual
  et https://avpcentral.com/m41a-pulse-rifle-history-and-variants ; le manuel
  lui-même n’a pas été consulté). La cadence de jeu reste 7,7/s [PROPOSÉ] :
  aucun changement de jeu.
- **A6 — chargeurs physiques** : recherche d’une preuve propre au modèle.
  - **VP70 : admis.** L’accessoire de Gorman est un Heckler & Koch VP70 réel
    (https://www.imfdb.org/wiki/William_Hope), pistolet à chargeur amovible
    (https://www.imfdb.org/wiki/Heckler_%26_Koch_VP70 ; capacité réelle de
    18 coups, spécification générale). Les quatre identités VP70 reçoivent le
    chargeur physique et le ramassage au sol par `weapon-feed-admission-v193`
    (option existante des chargeurs physiques). La capacité de jeu (52 et
    finitions) reste [PROPOSÉ] : les 18 coups réels ne sont pas appliqués ; le
    chargeur de l’accessoire lui-même n’a pas été examiné.
  - **M4A3 : inchangé.** Trouvé : « 12-round clip, 1.5 s reload » (liste
    AvPGalaxy de *Dark Descent*), « 9mm automatic with a 12-round magazine »
    (synthèse du manuel, AVP Central), « replaceable magazines » (miroir de
    wiki de fans). Aucune de ces sources n’est le manuel ni une preuve propre à
    l’accessoire ; pas d’admission sans relecture du manuel [À VÉRIFIER].
  - **F44AA : inchangé.** Trouvé : « lengthy magazine size » (Wētā Workshop),
    400 ou 450 coups selon deux sites. Rien sur un chargeur amovible ni sur
    une scène de rechargement.

## Lot C — reste de la franchise et tir secondaire (23 novembre 2026)

Décisions du propriétaire du 2026-11-23 : (A) ajouter **maintenant** les armes de la
franchise que les lots A et B rangeaient dans « reste » — *Aliens: Fireteam Elite*,
*Aliens: Colonial Marines*, la liste d’*Aliens: Fireteam Elite 2*, *Alien RPG*, les
engins lancés d’*Alien: Isolation* si une classe peut les porter, le Lacrima A20 et la
GEM-80, comics, romans ; (B) un **tir secondaire** sur une action dédiée et
réaffectable, avec un second compteur, la reprise de mission et le stand de tir.
La règle du projet ne change pas : **aucune arme n’est déclarée fidèle 1:1**, chaque
valeur est documentée (source lue), adaptée [PROPOSÉ] ou à définir. Les armes des
Predators restent exclues. Les six armes d’*Alien Resurrection* 203–208 restent en
vente. Le VP70 reste à 52 coups en jeu ; les 18 coups de l’arme réelle sont déjà notés
dans son dossier (décision A6 plus haut, `WEAPON_FEED_EVIDENCE_V188`).

**64 entrées de catalogue, identifiants 236 à 301**
(`src/weapon-catalog-franchise-c-v188.js`, transformées par les constructeurs du lot B
dans `src/weapon-catalog-franchise-v188.js` : même admission
`provisional-plaque-purchasable`, même plaque provisoire dessinée, même registre
`WEAPON_FRANCHISE_LEDGER_V188`, colonne `lot`). Numéros sautés : **256** et **296**,
que le résolveur visuel historique V112 ramène par modulo sur la plaque du Heavy Pulse
Rifle, exactement comme 216 (contrôlé par le test). Le catalogue compte 283 armes.

### Sources et accès du lot C

| Source | Nature | Accès pendant ce lot | Ce qu’elle appuie |
| --- | --- | --- | --- |
| Sirus Gaming, guide « all weapons » d’*Aliens: Fireteam Elite* (https://sirusgaming.com/aliens-fireteam-elite-guide-all-weapons) | guide de presse, **secondaire** | page lue en entier | noms, classes et descriptions qualitatives de 26 armes ; **aucun chiffre** (ni chargeur, ni cadence) |
| AVP Central, armes d’*Aliens: Fireteam Elite 2* (https://www.avpcentral.com/aliens-fireteam-2-weapons) | site de fans, **secondaire**, bâti sur les fiches de collection du jeu, des vidéos de présentation et le premier jeu | page lue en entier | 34 armes : fabricant, classe, mode de tir ; une seule capacité chiffrée (M41A2) |
| AVP Central, arsenal des Colonial Marines (https://avpcentral.com/colonial-marine-weapons-uscm-arsenal) | site de fans, **secondaire** | page lue en entier | BD-48 : 200 coups ; VP70 = « Gorman’s Pistol » dans *Colonial Marines* ; M41A attaché au M240 ; armes de comics (*Aliens: Rogue*, *45 Seconds*, *Hive War*) |
| Gamepressure, armes légendaires d’*Aliens: Colonial Marines* (https://www.gamepressure.com/alienscolonialmarines/legendary-weapons/z54872) | guide, **secondaire** | page lue en entier | noms et missions des six armes légendaires ; aucune statistique |
| d-Infinity, « Explosive Weapons from Aliens: Colonial Marines » (https://d-infinity.net/game-content/explosive-weapons-aliens-colonial-marines) | article de fans, **secondaire** | page lue en entier | descriptions de la grenade G2, de l’U4 Firebomb et de la mine M20 (les blocs de règles d’un autre jeu ne sont pas repris) |
| AvPGalaxy, armes d’*Aliens: Dark Descent* (même URL qu’au lot B) | site de fans, **secondaire** | fin de page lue cette fois (décalage de lecture) | Lacrima A20, mine GEM-80, U1 à pompe de quatre coups, M41E3 de 125 coups |
| Wikipédia, *Alien: Isolation* (https://en.wikipedia.org/wiki/Alien:_Isolation) | encyclopédie, **secondaire** | début de l’article lu | objets fabriqués : « EMP detonators, noisemakers, molotov cocktails, and pipe bombs » |
| Wiki de fans « Weyland-Yutani corporation » (M4RA, NSG 23, pistolet, fusil) | wiki de fans | **HTTP 402** ; seuls des extraits de moteur de recherche ont été lus | 15, 30 et 27 coups ; modes de tir — marqués « extrait de recherche » |
| StrategyWiki (*Fireteam Elite*, *Colonial Marines*), Fandom (*Isolation*, catégories d’armes), pages de l’éditeur d’*AFE2*, Free League (*Alien RPG*) | listes du suivi V170 | **HTTP 403 / 402** ou page produit sans fiche d’arme : non relues | rien — les armes qu’elles seules citent sont inscrites « nom seul » |
| Comics, romans, *Colonial Marines Technical Manual* (1995) | œuvres elles-mêmes | **non consultés** | rien ; deux armes de comics et une de roman viennent de résumés de fans |

### Couverture par œuvre

| Œuvre | Entrées du lot C | dont nom seul |
| --- | --- | --- |
| Aliens: Fireteam Elite | 16 : 236 M41A3 Burst Rifle ; 237 L36 Halberd ; 238 Kramer Assault Rifle ; 239 M42A2 Scout Rifle ; 240 Twilight V.4 DMR ; 241 X46 Ballista Flechette Rifle ; 242 X43 Barrage Flechette SMG ; 243 DT-57 Medved ; 244 Heirloom Standoff ; 245 M37A3 Pump Shotgun ; 246 Armat M10 Auto Pistol ; 247 Type 78 Burst Pistol ; 248 Kramer .50 Magnum ; 249 Hyperdyne Twinhammer ; 250 M41E4 Heavy Pulse Rifle ; 251 M95 Grenade Launcher | 238, 250 |
| Aliens: Colonial Marines | 13 : 252 M4RA Battle Rifle ; 253 NSG 23 Assault Rifle ; 254 MK221 Tactical Shotgun ; 255 88 Mod 4 Combat Pistol ; 257 ID23 Incineration Unit ; 258 P9 Sonic Harpoon Artillery ; 259 XM99A Phased Plasma Pulse Rifle ; 260 M20 Claymore Mine ; 261 Hicks' Shotgun ; 262 Hudson's Pulse Rifle ; 263 Vasquez's Smartgun ; 264 Gorman's Pistol ; 265 Frost's Flamethrower | 257, 258, 259 |
| Aliens (1986) | 1 : 266 Ripley M41A + M240 Combination | — |
| Aliens: Fireteam Elite 2 | 16 : 267 L56A3 Smartgun ; 268 M12A1 Rocket Launcher ; 269 BD-48 Daittyo Heavy Rifle ; 270 HNT-1 El Alamein Revolver Rifle ; 271 BD-03 Djinn Personal Railgun ; 272 Type 111 Directed Particle Emitter ; 273 EDS-93 Zadak Plasma Discharger Mk.2 ; 274 SMB-94 Zephyr Plasma Emitter ; 275 Type 21 Tactical Shotgun Mk.2 ; 276 BD-55 Jokkh Burst Shotgun ; 277 Type 200 Cryo Gun ; 278 F44AR Pulse Rifle ; 279 BD-16 Begho ; 280 Ripley's Hive Exterminator Rifle ; 281 Rain's Jackson's Star Pulse Rifle ; 282 Mondo Heat 9000 | 277, 278, 280, 281, 282 |
| Alien RPG | 5 : 283 M56A2 Smart Gun ; 284 VP-70MA6 Pistol ; 285 G2 Electroshock Grenade ; 286 U4 Firebomb ; 287 ASSO-400 Harpoon Grappling Gun | 284, 287 |
| Alien: Isolation | 4 : 288 Sevastopol Molotov ; 289 Sevastopol Pipe Bomb ; 290 Sevastopol EMP Mine ; 291 Sevastopol Flashbang | 291 |
| Aliens: Dark Descent | 2 : 292 Lacrima A20 Carbine ; 293 GEM-80 Mine | — |
| Aliens versus Predator: Extinction | 2 : 294 MP9 Submachine Gun ; 295 Electroshock Missile Battery | 294, 295 |
| Aliens: Rogue (comics) | 2 : 297 Taser Web Rifle ; 298 Sound Cannon | — |
| Comics Dark Horse / Marvel | 1 : 299 Unidentified Comic Marine Sidearm | 299 |
| Aliens novels | 1 : 300 Unidentified Novel Security Firearm | 300 |
| Alien: Out of the Shadows (novel) | 1 : 301 Charge Thumper | — |

« Nom seul » = le suivi V170 cite l’arme et aucune page n’a pu être relue : la
fiche ne documente **rien**, la classe de jeu et toutes les valeurs sont [PROPOSÉ]
(`identityEvidence: 'index-name-only'`, 17 entrées). Deux d’entre elles gardent le
nom générique du suivi (« Unidentified Comic Marine Sidearm », « Unidentified Novel
Security Firearm ») : elles sont jouables et achetables comme demandé, mais ce sont des
emplacements à renommer dès qu’une arme précise est sourcée (question ouverte C-3).

Non ajoutés, avec la raison :

- **Type 95 Combat Pistol** (*Fireteam Elite*) : déjà `weapon-190` ;
  **M41AE3 / M41E3 Heavy Pulse Rifle** (*Dark Descent*) : rapproché de `weapon-016`
  (la liste lue donne 125 coups — valeur de jeu inchangée) ; **DV-303 Bolt Gun** :
  `weapon-022`.
- **« Ripley’s M41A/M240 combo (DLC) »** d’*Aliens: Colonial Marines* : même arme que la
  combinaison du film, une seule entrée (`weapon-266`).
- **U1 Grenade Launcher** : ce n’est pas une arme autonome ici, c’est le tir secondaire
  natif du M41A (ci-dessous).
- **« CR-553 Carbine »** (*Covenant*) : désignation non recoupée, peut désigner le F90.
- Trouvés pendant la lecture mais **hors du suivi et de la demande**, donc seulement
  notés : « Vasquez’s Pistol » (sixième arme légendaire citée par Gamepressure, à
  rapprocher de `weapon-200`), grenade B15 (*Colonial Marines*), Skeeter Launcher
  (*Aliens versus Predator* Gold), Pulse Bomb (*Aliens: 45 Seconds*), Mega Grenade
  (*Aliens: Hive War*), M39A2, BD-14 Gecho, BD-21 Khokosh, Type 102 et F44A d’*AFE2*.
- *Colonial Marines Technical Manual* : non consulté, aucune arme inscrite de ce chef.
- *AliensRL* (jeu de fans), armes de véhicules, tourelles, armes des Predators : exclus.

### Engins lancés (classe portée par l’action de lancer V130)

Huit entrées déclarent un engin lancé (`thrownDeviceV188` : rayon, délai, effet,
tous [PROPOSÉ]) : cocktail Molotov, bombe artisanale, mine IEM et grenade aveuglante
de Sevastopol, grenade G2, U4 Firebomb, mine M20 Claymore, mine GEM-80. L’action de
lancer de la grenade M40 (`src/weapon-actions-v130.js`) les porte : la touche de tir
lance un engin, un engin est dépensé par lancer, il explose au délai. L’admission reste
exacte : il faut **à la fois** le champ `thrownDeviceV188` et le mécanisme
`thrown-device-v188` de la fiche (un nom, une famille ou un champ seul n’ouvrent rien).
L’effet déclaré atteint les hostiles dans le rayon (`src/weapon-arsenal-runtime-v188.js`) :
brûlure (Molotov, U4), étourdissement (G2), ionisation (IEM), désorientation
(aveuglante). **Limites** : les mines sont lancées, pas posées (ni fil, ni proximité,
ni cône) ; pas de flaque de feu persistante ; l’effet réel de l’IEM sur les
synthétiques n’est pas simulé ; l’emplacement tenu est une silhouette Canvas
`held-weapon-placeholder-device`.

### Tir secondaire (T106, T107, T210)

Une action dédiée et réaffectable, **« Tir secondaire »** (`secondaryFire`, touche
par défaut **N**, `src/accessibility-v188.js` ; seizième action du tableau, N était
libre dans le tableau des touches). Bouton tactile `#mission-secondary-v188`
(« TIR 2 »), affiché seulement quand l’arme tenue a un tir secondaire. Manette :
pression du stick gauche (bouton 10 du gabarit standard) — quand le pilote des
chargeurs physiques est actif, ce bouton garde son rôle de modificateur de
rechargement rapide et le tir secondaire n’est pas disponible à la manette.
Code : `src/weapon-secondary-fire-v188.js` (couche `withSecondaryFireV188`, placée
juste au-dessus de `withArsenalFeedsV188`).

| Mode | Armes | Mécanisme · compteur | Sources | Documenté | Adapté [PROPOSÉ] | À définir |
| --- | --- | --- | --- | --- | --- | --- |
| `m41a-u1-30mm-pump` (T106) | weapon-001-m41a-pulse-rifle, weapon-041-m41a-pulse-rifle-field, weapon-081-m41a-pulse-rifle-veteran, weapon-121-m41a-pulse-rifle-prototype | grenade explosive, alimentation propre (contrat V174 : tube, chambre, pompe) · compteur « LG 30 MM chargé/réserve » | https://royalarmouries.org/objects-and-stories/stories/m-41a-aliens-pulse-rifle ; https://www.avpgalaxy.net/games/aliens-dark-descent/weapons/ ; https://www.avpcentral.com/aliens-fireteam-2-weapons | lance-grenades 30 mm à pompe superposé au fusil 10 mm (Royal Armouries, accessoire du film) ; U1 à pompe, magasin de quatre coups (liste AvPGalaxy d’Aliens: Dark Descent — valeur de jeu vidéo, source secondaire) | capacité 4 retenue comme valeur de jeu ; réserve 4 (8 au plus) ; dégâts 58, rayon 130 px ; pompe 0,5 s, cadence 0,9 s ; rechargement 0,7 s par grenade | types de grenades M40 ; étui de 30 mm (aucun étui n’apparaît) ; animation de pompe |
| `m41a2-avp2010-grenade` | weapon-227-m41a-2-pulse-rifle | grenade explosive, alimentation propre (tube générique) · compteur « LG chargé/réserve » | https://www.avpgalaxy.net/games/aliens-vs-predator-2010/marine-weapons-equipment/ | lance-grenades en tir secondaire (liste AvPGalaxy d’Aliens vs Predator 2010) | capacité 4, réserve 2 (6 au plus) ; dégâts 58, rayon 130 px ; cadence 0,9 s ; rechargement 0,7 s par grenade | capacité et rechargement du jeu d’origine ; pompe éventuelle |
| `f90-sl40-grenade` | weapon-212-covenant-thales-f90-sl40 | grenade explosive, alimentation propre (tube générique) · compteur « SL40 chargé/réserve » | https://www.imfdb.org/wiki/Alien:_Covenant | Thales F90 équipé d’un lance-grenades Thales SL40 (IMFDB, extrait de recherche) | un coup par chargement ; réserve 4 (6 au plus) ; dégâts 60, rayon 130 px ; rechargement 1,4 s | calibre et capacité de l’arme réelle non consultés [À VÉRIFIER] |
| `draco-grenade` | weapon-202-draco-double-burner | grenade explosive, alimentation propre (tube générique) · compteur « LG chargé/réserve » | https://www.imfdb.org/wiki/Alien:_Resurrection | le Draco Double Burner est vu en lance-flammes, en lance-grenades et en fusil (IMFDB, extrait de recherche) | capacité 3, réserve 3 (6 au plus) ; dégâts 56, rayon 130 px ; cadence 0,9 s ; rechargement 0,7 s par grenade | mode fusil non implémenté ; alimentation du lance-grenades |
| `ripley-m240-flame` (T107) | weapon-266-ripley-m41a-m240-combination | jet de flammes tenu, réservoir propre · compteur « M240 chargé/réserve » | https://avpcentral.com/colonial-marine-weapons-uscm-arsenal ; https://www.imfdb.org/wiki/Aliens | M41A attaché à un lance-flammes M240 (page AVP Central ; IMFDB cité par le suivi, non relu) | réservoir 40, réserve 40 (80 au plus) ; dégâts 30 par jet, portée 190 px ; remplacement du réservoir 2,4 s | lance-grenades du M41A non jouable sur la combinaison ; contenance réelle |
| `zx76-both-barrels` | weapon-226-zx-76-shotgun | 2 coup(s) de l’alimentation principale en une pression · compteur « 2 CANONS munitions/coût » | https://www.avpgalaxy.net/games/aliens-vs-predator-2010/marine-weapons-equipment/ | tir secondaire des deux canons (liste AvPGalaxy d’Aliens vs Predator 2010) | deux cartouches du chargeur principal en une pression ; récupération 1,1 s | recul et dispersion du jeu d’origine |
| `vp78-single-shot` | weapon-225-vp78-pistol | 1 coup(s) de l’alimentation principale en une pression · compteur « COUP/COUP munitions/coût » | https://www.avpgalaxy.net/games/aliens-vs-predator-2010/marine-weapons-equipment/ | coup par coup ou rafale de trois (liste AvPGalaxy d’Aliens vs Predator 2010) | un coup du chargeur principal par pression ; récupération 0,22 s | sélecteur de tir du jeu d’origine |

Comportement commun :

- **compteur propre** : un lance-grenades ou le M240 de Ripley ont leur alimentation
  (chargé / réserve), séparée de l’arme principale ; le tir secondaire ne consomme
  aucun numéro de tir de l’arme principale, donc ni ses munitions ni son pont natif ;
- **M41A** : le contrat pur V174 existant est maintenant natif — tube de quatre
  grenades, chambre, **pompe automatique après chaque tir** (0,5 s [PROPOSÉ]),
  rechargement grenade par grenade, interruption = grenades déjà insérées conservées ;
- **rechargement** : la même action, tube vide, recharge depuis la réserve ; tirer ou
  recharger l’arme principale l’interrompt sans rien perdre ;
- **ravitaillement** : une caisse de munitions ajoute une grenade (ou 20 unités de
  carburant) à la réserve secondaire, dans la limite du mode ;
- **second compteur du HUD** : à droite de la quatrième ligne du bloc d’état, texte
  « [N] LG 30 MM 4/4 · PRÊT » (touche, mode, chargé/réserve, état en toutes lettres :
  PRÊT, POMPE, RECHARGE, VIDE — jamais la couleur seule) ; en anglais quand la langue
  l’est ;
- **sauvegarde** : `player.secondaryFireV188` (schéma 188), ajouté à la reprise de
  mission sans toucher au validateur de `src/save.js` ; une sauvegarde antérieure
  démarre avec le secondaire plein ; un compteur falsifié (plus que le tube ou le
  plafond de réserve) est refusé et remplacé par les valeurs de départ du mode ;
  option `secondaryFireV188: false` de `engine.start` ;
- **stand de tir** : boutons « Tir secondaire » et « Tir sec. 2 s »,
  `__ATF_DEV_V188__.range.secondaryFire(secondes)`, bloc `secondary` des mesures
  (mode, compteurs, sources), trajectoire des grenades secondaires tracée.

Limites déclarées : le joueur seulement (ni le second joueur, ni l’escouade) ; la
pompe du lance-grenades est toujours automatique, même avec l’option de pompe
manuelle ; pas de recharge partielle (il faut vider le tube) ; les grenades ne
comptent ni dans la maîtrise ni dans le total de tirs ; le jet de flammes de la
combinaison de Ripley et sa brûlure sont comptabilisés sous l’identifiant du M240
(`weapon-006`), qui porte le profil de brûlure ; aucune animation ni son propre.
La touche N sert aussi à changer de recrue dans les missions de commandement de la
ruche : le tir secondaire y est neutralisé tant que l’opérateur peut commander.
Modes documentés **non** implémentés parce qu’ils relèvent d’un autre mécanisme :
visée automatique des smartguns, quatre grenades du M-92, balles perforantes du
M-4A4, projection de carburant du M260B, rotation à vide du M-90, surcharge du
XM99A1 et de l’EDS-93 Mk.2, tir chargé du BD-03 Djinn, mode « choc » du Lacrima 99,
armes sous canon du M4RA et du NSG 23 (sources contradictoires).

### Registre de fidélité du lot C

Source unique : `WEAPON_FRANCHISE_LEDGER_V188` (lignes `lot: 'C'`), recontrôlé par
`scripts/verify-weapon-franchise-lot-c-v188.mjs`.

| ID | Arme · œuvre | Sources (URL — nature) | Documenté | Adapté [PROPOSÉ] | À définir / à vérifier |
| --- | --- | --- | --- | --- | --- |
| weapon-236-m41a3-burst-rifle | M41A3 Burst Rifle · *Aliens: Fireteam Elite* | https://sirusgaming.com/aliens-fireteam-elite-guide-all-weapons ; https://strategywiki.org/wiki/Aliens:_Fireteam_Elite/Weapons — guide ou liste lue arme par arme (secondaire) | mode rafale permanent de quatre coups, dérivé du M41 automatique (guide Sirus Gaming) | dégâts 23 [PROPOSÉ] ; cadence 2.4/s [PROPOSÉ] ; rechargement 2.1 s [PROPOSÉ] ; capacité 60 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | rafale de quatre coups (trois ici) ; capacité ; plaque native |
| weapon-237-l36-halberd | L36 Halberd · *Aliens: Fireteam Elite* | https://sirusgaming.com/aliens-fireteam-elite-guide-all-weapons ; https://www.avpcentral.com/aliens-fireteam-2-weapons — guide ou liste lue arme par arme (secondaire) | l’un des fusils à la cadence la plus élevée, très précis, longue portée (guide Sirus Gaming) ; fabricant Weyland-Yutani, version Mk.2 dans la suite (page AVP Central) | dégâts 19 [PROPOSÉ] ; cadence 10.5/s [PROPOSÉ] ; rechargement 2.2 s [PROPOSÉ] ; capacité 50 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | capacité ; plaque native |
| weapon-238-kramer-assault-rifle | Kramer Assault Rifle · *Aliens: Fireteam Elite* | https://strategywiki.org/wiki/Aliens:_Fireteam_Elite/Weapons — nom du suivi V170 seulement — aucune page lisible | rien au-delà du nom | dégâts 27 [PROPOSÉ] ; cadence 6.5/s [PROPOSÉ] ; rechargement 2.2 s [PROPOSÉ] ; capacité 30 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | identité, classe et mécanisme (aucune source relue) ; plaque native |
| weapon-239-m42a2-scout-rifle | M42A2 Scout Rifle · *Aliens: Fireteam Elite* | https://sirusgaming.com/aliens-fireteam-elite-guide-all-weapons ; https://www.avpcentral.com/aliens-fireteam-2-weapons — guide ou liste lue arme par arme (secondaire) | arme de l’armurerie, classe fusil (guide Sirus Gaming) ; M41 modifié en fusil de précision, fabricant Armat (page AVP Central) | dégâts 46 [PROPOSÉ] ; cadence 2.2/s [PROPOSÉ] ; rechargement 2.4 s [PROPOSÉ] ; capacité 12 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | capacité ; mode de tir ; plaque native |
| weapon-240-twilight-v4-dmr | Twilight V.4 DMR · *Aliens: Fireteam Elite* | https://sirusgaming.com/aliens-fireteam-elite-guide-all-weapons ; https://strategywiki.org/wiki/Aliens:_Fireteam_Elite/Weapons — guide ou liste lue arme par arme (secondaire) | fusil de type DMR, portée proche du fusil de précision, tir plus rapide (guide Sirus Gaming) | dégâts 38 [PROPOSÉ] ; cadence 3/s [PROPOSÉ] ; rechargement 2.3 s [PROPOSÉ] ; capacité 15 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | capacité ; plaque native |
| weapon-241-x46-ballista-flechette-rifle | X46 Ballista Flechette Rifle · *Aliens: Fireteam Elite* | https://sirusgaming.com/aliens-fireteam-elite-guide-all-weapons ; https://strategywiki.org/wiki/Aliens:_Fireteam_Elite/Weapons — guide ou liste lue arme par arme (secondaire) | arme de l’armurerie, classe fusil (guide Sirus Gaming) | dégâts 28 [PROPOSÉ] ; cadence 5.5/s [PROPOSÉ] ; rechargement 2.3 s [PROPOSÉ] ; capacité 30 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | comportement des fléchettes ; capacité ; plaque native |
| weapon-242-x43-barrage-flechette-smg | X43 Barrage Flechette SMG · *Aliens: Fireteam Elite* | https://sirusgaming.com/aliens-fireteam-elite-guide-all-weapons ; https://www.avpcentral.com/aliens-fireteam-2-weapons — guide ou liste lue arme par arme (secondaire) | cadence « incroyablement élevée », l’un des pistolets-mitrailleurs les plus précis grâce aux fléchettes (guide Sirus Gaming) ; fabricant Armat (page AVP Central) | dégâts 13 [PROPOSÉ] ; cadence 13/s [PROPOSÉ] ; rechargement 2 s [PROPOSÉ] ; capacité 50 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | capacité ; plaque native |
| weapon-243-dt-57-medved | DT-57 Medved · *Aliens: Fireteam Elite* | https://sirusgaming.com/aliens-fireteam-elite-guide-all-weapons ; https://strategywiki.org/wiki/Aliens:_Fireteam_Elite/Weapons — guide ou liste lue arme par arme (secondaire) | arme de l’armurerie, classe combat rapproché (guide Sirus Gaming) | dégâts 52 [PROPOSÉ] ; cadence 1.2/s [PROPOSÉ] ; rechargement 2.4 s [PROPOSÉ] ; capacité 2 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | type exact (fusil à canons ?) ; capacité ; plaque native |
| weapon-244-heirloom-standoff | Heirloom Standoff · *Aliens: Fireteam Elite* | https://sirusgaming.com/aliens-fireteam-elite-guide-all-weapons ; https://strategywiki.org/wiki/Aliens:_Fireteam_Elite/Weapons — guide ou liste lue arme par arme (secondaire) | ancien fusil à pompe gardé par certains marines (guide Sirus Gaming) | dégâts 45 [PROPOSÉ] ; cadence 1.4/s [PROPOSÉ] ; rechargement 2.6 s [PROPOSÉ] ; capacité 4 [PROPOSÉ] ; alimentation de jeu « tube » [PROPOSÉ] | capacité du tube ; plaque native |
| weapon-245-m37a3-pump-shotgun | M37A3 Pump Shotgun · *Aliens: Fireteam Elite* | https://sirusgaming.com/aliens-fireteam-elite-guide-all-weapons ; https://www.avpcentral.com/aliens-fireteam-2-weapons — guide ou liste lue arme par arme (secondaire) | fusil à pompe à tube alimenté cartouche par cartouche (guide Sirus Gaming) ; fabricant Armat (page AVP Central) | dégâts 44 [PROPOSÉ] ; cadence 1.5/s [PROPOSÉ] ; rechargement 2.8 s [PROPOSÉ] ; capacité 6 [PROPOSÉ] ; alimentation de jeu « tube » [PROPOSÉ] | capacité du tube ; plaque native |
| weapon-246-armat-m10-auto-pistol | Armat M10 Auto Pistol · *Aliens: Fireteam Elite* | https://sirusgaming.com/aliens-fireteam-elite-guide-all-weapons ; https://www.avpcentral.com/aliens-fireteam-2-weapons — guide ou liste lue arme par arme (secondaire) | cadence élevée, courte portée, difficile à contrôler (guide Sirus Gaming) ; pistolet-mitrailleur Armat (page AVP Central) | dégâts 14 [PROPOSÉ] ; cadence 11/s [PROPOSÉ] ; rechargement 1.6 s [PROPOSÉ] ; capacité 24 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | capacité ; plaque native |
| weapon-247-type-78-burst-pistol | Type 78 Burst Pistol · *Aliens: Fireteam Elite* | https://sirusgaming.com/aliens-fireteam-elite-guide-all-weapons ; https://strategywiki.org/wiki/Aliens:_Fireteam_Elite/Weapons — guide ou liste lue arme par arme (secondaire) | pistolet plus efficace à distance que les autres pistolets-mitrailleurs (guide Sirus Gaming) | dégâts 17 [PROPOSÉ] ; cadence 2.8/s [PROPOSÉ] ; rechargement 1.7 s [PROPOSÉ] ; capacité 21 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | longueur de la rafale ; capacité ; plaque native |
| weapon-248-kramer-50-magnum | Kramer .50 Magnum · *Aliens: Fireteam Elite* | https://sirusgaming.com/aliens-fireteam-elite-guide-all-weapons ; https://strategywiki.org/wiki/Aliens:_Fireteam_Elite/Weapons — guide ou liste lue arme par arme (secondaire) | arme de poing de gros calibre à tir lent et fort recul (guide Sirus Gaming) | dégâts 48 [PROPOSÉ] ; cadence 1.6/s [PROPOSÉ] ; rechargement 2 s [PROPOSÉ] ; capacité 7 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | alimentation et capacité ; plaque native |
| weapon-249-hyperdyne-twinhammer | Hyperdyne Twinhammer · *Aliens: Fireteam Elite* | https://sirusgaming.com/aliens-fireteam-elite-guide-all-weapons ; https://strategywiki.org/wiki/Aliens:_Fireteam_Elite/Weapons — guide ou liste lue arme par arme (secondaire) | arme de l’armurerie, classe arme de poing (guide Sirus Gaming) | dégâts 34 [PROPOSÉ] ; cadence 2.6/s [PROPOSÉ] ; rechargement 1.8 s [PROPOSÉ] ; capacité 10 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | fabricant Hyperdyne (nom du suivi) ; mécanisme et capacité ; plaque native |
| weapon-250-m41e4-heavy-pulse-rifle | M41E4 Heavy Pulse Rifle · *Aliens: Fireteam Elite* | https://strategywiki.org/wiki/Aliens:_Fireteam_Elite/Weapons — nom du suivi V170 seulement — aucune page lisible | rien au-delà du nom | dégâts 22 [PROPOSÉ] ; cadence 9/s [PROPOSÉ] ; rechargement 3.4 s [PROPOSÉ] ; capacité 120 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | identité, classe et mécanisme (aucune source relue) ; plaque native |
| weapon-251-m95-grenade-launcher | M95 Grenade Launcher · *Aliens: Fireteam Elite* | https://sirusgaming.com/aliens-fireteam-elite-guide-all-weapons ; https://strategywiki.org/wiki/Aliens:_Fireteam_Elite/Weapons — guide ou liste lue arme par arme (secondaire) | grenades à retardement qui rebondissent (guide Sirus Gaming) | dégâts 54 [PROPOSÉ] ; cadence 1.3/s [PROPOSÉ] ; rechargement 3 s [PROPOSÉ] ; capacité 6 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | rebond et retard non implémentés ; capacité ; plaque native |
| weapon-252-m4ra-battle-rifle | M4RA Battle Rifle · *Aliens: Colonial Marines* | https://weyland.fandom.com/wiki/M4RA_Battle_Rifle ; https://strategywiki.org/wiki/Aliens:_Colonial_Marines/Weapons — extrait de recherche d’une page de fans non relue (secondaire) | chargeur dans la crosse (bullpup), rechargement plus lent que le NSG 23 (extrait de recherche, wiki de fans) ; capacité 15 (https://weyland.fandom.com/wiki/M4RA_Battle_Rifle · extrait de recherche « 15 rounds » (page en HTTP 402)) | dégâts 40 [PROPOSÉ] ; cadence 3.4/s [PROPOSÉ] ; rechargement 2.4 s [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | 500 coups/min de l’extrait non appliqués ; tir secondaire : fusil sous canon U7 selon l’extrait, contredit par une autre source — non implémenté [À VÉRIFIER] ; plaque native |
| weapon-253-nsg-23-assault-rifle | NSG 23 Assault Rifle · *Aliens: Colonial Marines* | https://weyland.fandom.com/wiki/NSG_23_Assault_Rifle ; https://strategywiki.org/wiki/Aliens:_Colonial_Marines/Weapons — extrait de recherche d’une page de fans non relue (secondaire) | accessoires : canon fileté, modification de tir en rafale (extrait de recherche, wiki de fans) ; capacité 30 (https://weyland.fandom.com/wiki/NSG_23_Assault_Rifle · extrait de recherche « 30 rounds » (page en HTTP 402)) | dégâts 25 [PROPOSÉ] ; cadence 8/s [PROPOSÉ] ; rechargement 2.1 s [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | 600 coups/min de l’extrait non appliqués ; armes sous canon (fusil, incinérateur) : sources contradictoires, non implémentées [À VÉRIFIER] ; plaque native |
| weapon-254-mk221-tactical-shotgun | MK221 Tactical Shotgun · *Aliens: Colonial Marines* | https://weyland.fandom.com/wiki/Shotgun ; https://strategywiki.org/wiki/Aliens:_Colonial_Marines/Weapons — extrait de recherche d’une page de fans non relue (secondaire) | tir semi-automatique, crosse à contrepoids hydraulique réduisant le recul (extrait de recherche, wiki de fans) | dégâts 38 [PROPOSÉ] ; cadence 2.2/s [PROPOSÉ] ; rechargement 2.6 s [PROPOSÉ] ; capacité 8 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | capacité et alimentation ; plaque native |
| weapon-255-88-mod-4-combat-pistol | 88 Mod 4 Combat Pistol · *Aliens: Colonial Marines* | https://weyland.fandom.com/wiki/Pistol ; https://strategywiki.org/wiki/Aliens:_Colonial_Marines/Weapons — extrait de recherche d’une page de fans non relue (secondaire) | mécanisme convertible du semi-automatique au tir automatique (extrait de recherche, wiki de fans) ; capacité 27 (https://weyland.fandom.com/wiki/Pistol · extrait de recherche « 27 rounds » (page en HTTP 402)) | dégâts 18 [PROPOSÉ] ; cadence 4.4/s [PROPOSÉ] ; rechargement 1.7 s [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | tir automatique non implémenté ; plaque native |
| weapon-257-id23-incineration-unit | ID23 Incineration Unit · *Aliens: Colonial Marines* | https://strategywiki.org/wiki/Aliens:_Colonial_Marines/Weapons — nom du suivi V170 seulement — aucune page lisible | rien au-delà du nom | dégâts 27 [PROPOSÉ] ; cadence 9/s [PROPOSÉ] ; rechargement 2.5 s [PROPOSÉ] ; capacité 70 [PROPOSÉ] ; alimentation de jeu « tank » [PROPOSÉ] | identité, classe et mécanisme (aucune source relue) ; arme autonome ou accessoire du NSG 23 (un extrait de recherche la cite comme accessoire) ; plaque native |
| weapon-258-p9-sonic-harpoon-artillery | P9 Sonic Harpoon Artillery · *Aliens: Colonial Marines* | https://strategywiki.org/wiki/Aliens:_Colonial_Marines/Weapons — nom du suivi V170 seulement — aucune page lisible | rien au-delà du nom | dégâts 60 [PROPOSÉ] ; cadence 1/s [PROPOSÉ] ; rechargement 3 s [PROPOSÉ] ; capacité 5 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | identité, classe et mécanisme (aucune source relue) ; plaque native |
| weapon-259-xm99a-phased-plasma-pulse-rifle | XM99A Phased Plasma Pulse Rifle · *Aliens: Colonial Marines* | https://strategywiki.org/wiki/Aliens:_Colonial_Marines/Weapons — nom du suivi V170 seulement — aucune page lisible | rien au-delà du nom | dégâts 70 [PROPOSÉ] ; cadence 0.9/s [PROPOSÉ] ; rechargement 3 s [PROPOSÉ] ; capacité 20 [PROPOSÉ] ; alimentation de jeu « cell » [PROPOSÉ] | identité, classe et mécanisme (aucune source relue) ; lien avec le XM99A1 de Dark Descent (weapon-223) ; plaque native |
| weapon-260-m20-claymore-mine | M20 Claymore Mine · *Aliens: Colonial Marines* | https://d-infinity.net/game-content/explosive-weapons-aliens-colonial-marines ; https://strategywiki.org/wiki/Aliens:_Colonial_Marines/Weapons — article de fans lu (secondaire) | mine directionnelle à billes, déclenchement par fil laser invisible sur les versions récentes (article d-Infinity) | dégâts 70 [PROPOSÉ] ; cadence 0.8/s [PROPOSÉ] ; rechargement 1.2 s [PROPOSÉ] ; capacité 2 [PROPOSÉ] ; alimentation de jeu « carried » [PROPOSÉ] ; rayon 150 px [PROPOSÉ] ; délai 1.4 s [PROPOSÉ] ; effet « souffle » [PROPOSÉ] | pose au sol et déclenchement par fil non implémentés ; cône directionnel non simulé ; plaque native |
| weapon-261-hicks-shotgun-legendary | Hicks' Shotgun · *Aliens: Colonial Marines* | https://www.gamepressure.com/alienscolonialmarines/legendary-weapons/z54872 ; https://strategywiki.org/wiki/Aliens:_Colonial_Marines/Weapons — guide ou liste lue arme par arme (secondaire) | arme légendaire « Hicks’ Shotgun », mission 1 (guide Gamepressure) | dégâts 48 [PROPOSÉ] ; cadence 1.5/s [PROPOSÉ] ; rechargement 2.6 s [PROPOSÉ] ; capacité 4 [PROPOSÉ] ; alimentation de jeu « tube » [PROPOSÉ] | statistiques propres à la version légendaire ; mécanisme et capacité ; plaque native |
| weapon-262-hudson-pulse-rifle-legendary | Hudson's Pulse Rifle · *Aliens: Colonial Marines* | https://www.gamepressure.com/alienscolonialmarines/legendary-weapons/z54872 ; https://strategywiki.org/wiki/Aliens:_Colonial_Marines/Weapons — guide ou liste lue arme par arme (secondaire) | arme légendaire « Hudson’s Pulse Rifle », mission 5 (guide Gamepressure) | dégâts 23 [PROPOSÉ] ; cadence 8/s [PROPOSÉ] ; rechargement 2 s [PROPOSÉ] ; capacité 99 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | statistiques propres à la version légendaire ; capacité ; lance-grenades non implémenté sur ce modèle ; plaque native |
| weapon-263-vasquez-smartgun-legendary | Vasquez's Smartgun · *Aliens: Colonial Marines* | https://www.gamepressure.com/alienscolonialmarines/legendary-weapons/z54872 ; https://strategywiki.org/wiki/Aliens:_Colonial_Marines/Weapons — guide ou liste lue arme par arme (secondaire) | arme légendaire « Vasquez’s Smart Gun », mission 6 (guide Gamepressure) | dégâts 20 [PROPOSÉ] ; cadence 9.5/s [PROPOSÉ] ; rechargement 3.6 s [PROPOSÉ] ; capacité 200 [PROPOSÉ] ; alimentation de jeu « belt » [PROPOSÉ] | statistiques propres à la version légendaire ; alimentation ; visée automatique non implémentée ; plaque native |
| weapon-264-gorman-pistol-legendary | Gorman's Pistol · *Aliens: Colonial Marines* | https://www.gamepressure.com/alienscolonialmarines/legendary-weapons/z54872 ; https://avpcentral.com/colonial-marine-weapons-uscm-arsenal ; https://strategywiki.org/wiki/Aliens:_Colonial_Marines/Weapons — guide ou liste lue arme par arme (secondaire) | arme légendaire « Gorman’s Pistol », mission 4 (guide Gamepressure) ; le VP70 du film reparaît dans le jeu sous ce nom (page AVP Central) | dégâts 24 [PROPOSÉ] ; cadence 3.4/s [PROPOSÉ] ; rechargement 1.7 s [PROPOSÉ] ; capacité 18 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | statistiques propres à la version légendaire ; capacité en jeu ; plaque native |
| weapon-265-frost-flamethrower-legendary | Frost's Flamethrower · *Aliens: Colonial Marines* | https://www.gamepressure.com/alienscolonialmarines/legendary-weapons/z54872 ; https://strategywiki.org/wiki/Aliens:_Colonial_Marines/Weapons — guide ou liste lue arme par arme (secondaire) | arme légendaire « Frost’s Flamethrower », mission 10 (guide Gamepressure) | dégâts 29 [PROPOSÉ] ; cadence 9/s [PROPOSÉ] ; rechargement 2.4 s [PROPOSÉ] ; capacité 80 [PROPOSÉ] ; alimentation de jeu « tank » [PROPOSÉ] | statistiques propres à la version légendaire ; contenance ; plaque native |
| weapon-266-ripley-m41a-m240-combination | Ripley M41A + M240 Combination · *Aliens (1986)* | https://avpcentral.com/colonial-marine-weapons-uscm-arsenal ; https://www.imfdb.org/wiki/Aliens ; https://strategywiki.org/wiki/Aliens:_Colonial_Marines/Weapons — guide ou liste lue arme par arme (secondaire) | M41A attaché à un lance-flammes M240 (page AVP Central ; suivi V170 : IMFDB, non relu) ; la même combinaison est citée comme contenu additionnel d’Aliens: Colonial Marines (suivi V170, non relu) | dégâts 24 [PROPOSÉ] ; cadence 7.7/s [PROPOSÉ] ; rechargement 2.4 s [PROPOSÉ] ; capacité 99 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | lance-grenades du M41A non jouable sur la combinaison (un seul tir secondaire : les flammes) ; contenance du réservoir ; plaque native |
| weapon-267-l56a3-smartgun | L56A3 Smartgun · *Aliens: Fireteam Elite 2* | https://www.avpcentral.com/aliens-fireteam-2-weapons ; https://sirusgaming.com/aliens-fireteam-elite-guide-all-weapons ; https://www.daybreakgames.com/press/afe2/article/dbg-afe2-now-live — guide ou liste lue arme par arme (secondaire) | smartgun Weyland-Yutani privilégiant mobilité et fiabilité (guide Sirus Gaming) ; smartgun à visée assistée, puissance moindre (page AVP Central) | dégâts 18 [PROPOSÉ] ; cadence 10/s [PROPOSÉ] ; rechargement 3.6 s [PROPOSÉ] ; capacité 180 [PROPOSÉ] ; alimentation de jeu « belt » [PROPOSÉ] | alimentation ; visée automatique non implémentée ; plaque native |
| weapon-268-m12a1-rocket-launcher | M12A1 Rocket Launcher · *Aliens: Fireteam Elite 2* | https://www.avpcentral.com/aliens-fireteam-2-weapons ; https://www.daybreakgames.com/press/afe2/article/dbg-afe2-now-live — guide ou liste lue arme par arme (secondaire) | lance-roquettes portatif Armat pour les dégâts de zone (page AVP Central) | dégâts 92 [PROPOSÉ] ; cadence 0.7/s [PROPOSÉ] ; rechargement 3.2 s [PROPOSÉ] ; capacité 1 [PROPOSÉ] ; alimentation de jeu « single » [PROPOSÉ] | capacité ; guidage éventuel ; plaque native |
| weapon-269-bd-48-daittyo-heavy-rifle | BD-48 Daittyo Heavy Rifle · *Aliens: Fireteam Elite 2* | https://www.avpcentral.com/aliens-fireteam-2-weapons ; https://avpcentral.com/colonial-marine-weapons-uscm-arsenal ; https://www.daybreakgames.com/press/afe2/article/dbg-afe2-now-live — guide ou liste lue arme par arme (secondaire) | fusil lourd automatique Pranali, tir soutenu (page AVP Central) ; orthographe « BD-48 » sur la fiche du jeu, « DB-48 » dans les vidéos (page AVP Central) ; capacité 200 (https://avpcentral.com/colonial-marine-weapons-uscm-arsenal · « 200-round ») | dégâts 21 [PROPOSÉ] ; cadence 9/s [PROPOSÉ] ; rechargement 3.4 s [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | forme de l’alimentation ; plaque native |
| weapon-270-hnt-1-el-alamein-revolver-rifle | HNT-1 El Alamein Revolver Rifle · *Aliens: Fireteam Elite 2* | https://www.avpcentral.com/aliens-fireteam-2-weapons ; https://www.daybreakgames.com/press/afe2/article/dbg-afe2-now-live — guide ou liste lue arme par arme (secondaire) | fusil de précision de type revolver, coup par coup, fort pouvoir d’arrêt (page AVP Central) | dégâts 58 [PROPOSÉ] ; cadence 1.4/s [PROPOSÉ] ; rechargement 2.8 s [PROPOSÉ] ; capacité 6 [PROPOSÉ] ; alimentation de jeu « cylinder » [PROPOSÉ] | nombre de chambres ; plaque native |
| weapon-271-bd-03-djinn-personal-railgun | BD-03 Djinn Personal Railgun · *Aliens: Fireteam Elite 2* | https://www.avpcentral.com/aliens-fireteam-2-weapons ; https://www.daybreakgames.com/press/afe2/article/dbg-afe2-now-live — guide ou liste lue arme par arme (secondaire) | premier railgun Pranali, coup par coup, tir chargé (page AVP Central) | dégâts 78 [PROPOSÉ] ; cadence 0.7/s [PROPOSÉ] ; rechargement 3 s [PROPOSÉ] ; capacité 5 [PROPOSÉ] ; alimentation de jeu « cell » [PROPOSÉ] | tir chargé non implémenté ; alimentation et capacité ; plaque native |
| weapon-272-type-111-directed-particle-emitter | Type 111 Directed Particle Emitter · *Aliens: Fireteam Elite 2* | https://www.avpcentral.com/aliens-fireteam-2-weapons ; https://avpcentral.com/colonial-marine-weapons-uscm-arsenal ; https://www.daybreakgames.com/press/afe2/article/dbg-afe2-now-live — guide ou liste lue arme par arme (secondaire) | canon à énergie dirigée pour achever les cibles immobilisées (page AVP Central) ; associé au BD-03 Djinn dans l’équipement du Chasseur (page AVP Central, arsenal) | dégâts 20 [PROPOSÉ] ; cadence 6/s [PROPOSÉ] ; rechargement 3 s [PROPOSÉ] ; capacité 60 [PROPOSÉ] ; alimentation de jeu « cell » [PROPOSÉ] | forme du tir ; alimentation ; plaque native |
| weapon-273-eds-93-zadak-plasma-discharger-mk2 | EDS-93 Zadak Plasma Discharger Mk.2 · *Aliens: Fireteam Elite 2* | https://www.avpcentral.com/aliens-fireteam-2-weapons ; https://www.daybreakgames.com/press/afe2/article/dbg-afe2-now-live — guide ou liste lue arme par arme (secondaire) | arme à plasma expérimentale, cadence semi-automatique, surcharge en maintenant la détente (page AVP Central) | dégâts 50 [PROPOSÉ] ; cadence 1.6/s [PROPOSÉ] ; rechargement 2.6 s [PROPOSÉ] ; capacité 10 [PROPOSÉ] ; alimentation de jeu « cell » [PROPOSÉ] | surcharge non implémentée ; lien avec l’EDS-93 du premier jeu (weapon-160) ; plaque native |
| weapon-274-smb-94-zephyr-plasma-emitter | SMB-94 Zephyr Plasma Emitter · *Aliens: Fireteam Elite 2* | https://www.avpcentral.com/aliens-fireteam-2-weapons ; https://www.daybreakgames.com/press/afe2/article/dbg-afe2-now-live — guide ou liste lue arme par arme (secondaire) | canon à plasma à cadence rapide et refroidissement lent (page AVP Central) | dégâts 17 [PROPOSÉ] ; cadence 9/s [PROPOSÉ] ; rechargement 3.4 s [PROPOSÉ] ; capacité 120 [PROPOSÉ] ; alimentation de jeu « cell » [PROPOSÉ] | fabricant ; alimentation ; plaque native |
| weapon-275-type-21-tactical-shotgun-mk2 | Type 21 Tactical Shotgun Mk.2 · *Aliens: Fireteam Elite 2* | https://www.avpcentral.com/aliens-fireteam-2-weapons ; https://sirusgaming.com/aliens-fireteam-elite-guide-all-weapons ; https://www.daybreakgames.com/press/afe2/article/dbg-afe2-now-live — guide ou liste lue arme par arme (secondaire) | fusil à chargeur (et non à tube), contrôle un peu plus serré (page AVP Central ; guide Sirus Gaming pour la première version) | dégâts 37 [PROPOSÉ] ; cadence 2.4/s [PROPOSÉ] ; rechargement 2.2 s [PROPOSÉ] ; capacité 8 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | capacité ; lien avec le Type 21 du premier jeu (weapon-156) ; plaque native |
| weapon-276-bd-55-jokkh-burst-shotgun | BD-55 Jokkh Burst Shotgun · *Aliens: Fireteam Elite 2* | https://www.avpcentral.com/aliens-fireteam-2-weapons ; https://www.daybreakgames.com/press/afe2/article/dbg-afe2-now-live — guide ou liste lue arme par arme (secondaire) | fusil à rafales Pranali pour les passages de porte (page AVP Central, orthographe « Jokk ») | dégâts 33 [PROPOSÉ] ; cadence 2.6/s [PROPOSÉ] ; rechargement 2.4 s [PROPOSÉ] ; capacité 9 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | rafale non implémentée ; capacité ; plaque native |
| weapon-277-type-200-cryo-gun | Type 200 Cryo Gun · *Aliens: Fireteam Elite 2* | https://www.daybreakgames.com/press/afe2/article/dbg-afe2-now-live — nom du suivi V170 seulement — aucune page lisible | rien au-delà du nom | dégâts 16 [PROPOSÉ] ; cadence 5/s [PROPOSÉ] ; rechargement 2.6 s [PROPOSÉ] ; capacité 60 [PROPOSÉ] ; alimentation de jeu « tank » [PROPOSÉ] | identité, classe et mécanisme (aucune source relue) ; plaque native |
| weapon-278-f44ar-pulse-rifle | F44AR Pulse Rifle · *Aliens: Fireteam Elite 2* | https://www.daybreakgames.com/press/afe2/article/dbg-afe2-now-live — nom du suivi V170 seulement — aucune page lisible | rien au-delà du nom | dégâts 22 [PROPOSÉ] ; cadence 8.5/s [PROPOSÉ] ; rechargement 2.2 s [PROPOSÉ] ; capacité 60 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | identité, classe et mécanisme (aucune source relue) ; la page lue pour la suite cite un « F44A Pulse Rifle », pas « F44AR » : désignation à recouper ; plaque native |
| weapon-279-bd-16-begho | BD-16 Begho · *Aliens: Fireteam Elite 2* | https://www.avpcentral.com/aliens-fireteam-2-weapons ; https://www.daybreakgames.com/press/afe2/article/dbg-afe2-now-live — guide ou liste lue arme par arme (secondaire) | fusil d’assaut Pranali à cadence variable (page AVP Central) | dégâts 24 [PROPOSÉ] ; cadence 7.5/s [PROPOSÉ] ; rechargement 2.2 s [PROPOSÉ] ; capacité 40 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | cadence réglable non implémentée ; capacité ; plaque native |
| weapon-280-ripley-hive-exterminator-rifle | Ripley's Hive Exterminator Rifle · *Aliens: Fireteam Elite 2* | https://www.daybreakgames.com/press/afe2/article/dbg-afe2-now-live — nom du suivi V170 seulement — aucune page lisible | rien au-delà du nom | dégâts 24 [PROPOSÉ] ; cadence 7.7/s [PROPOSÉ] ; rechargement 2.2 s [PROPOSÉ] ; capacité 60 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | identité, classe et mécanisme (aucune source relue) ; contenu additionnel : statut et conditions d’obtention ; lien avec la combinaison M41A + M240 (weapon-266) ; plaque native |
| weapon-281-rain-jacksons-star-pulse-rifle | Rain's Jackson's Star Pulse Rifle · *Aliens: Fireteam Elite 2* | https://www.daybreakgames.com/press/afe2/article/dbg-afe2-now-live — nom du suivi V170 seulement — aucune page lisible | rien au-delà du nom | dégâts 22 [PROPOSÉ] ; cadence 8.5/s [PROPOSÉ] ; rechargement 2.2 s [PROPOSÉ] ; capacité 60 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | identité, classe et mécanisme (aucune source relue) ; contenu additionnel : statut et conditions d’obtention ; lien avec le F44AA d’Alien: Romulus (weapon-017) ; plaque native |
| weapon-282-mondo-heat-9000 | Mondo Heat 9000 · *Aliens: Fireteam Elite 2* | https://www.daybreakgames.com/press/afe2/article/afe2-102226-patchnotes — nom du suivi V170 seulement — aucune page lisible | rien au-delà du nom | dégâts 31 [PROPOSÉ] ; cadence 9/s [PROPOSÉ] ; rechargement 2.8 s [PROPOSÉ] ; capacité 90 [PROPOSÉ] ; alimentation de jeu « tank » [PROPOSÉ] | identité, classe et mécanisme (aucune source relue) ; le dossier V170 évoque un effet chaud et froid non vérifié ; plaque native |
| weapon-283-m56a2-smart-gun | M56A2 Smart Gun · *Alien RPG* | https://www.avpcentral.com/alien-rpg ; https://freeleaguepublishing.com/games/alien/ — extrait de recherche d’une page de fans non relue (secondaire) | le Marine peut partir avec un « M56A2 Smart Gun » (résumé AVP Central, extrait de recherche) | dégâts 20 [PROPOSÉ] ; cadence 9.5/s [PROPOSÉ] ; rechargement 3.6 s [PROPOSÉ] ; capacité 200 [PROPOSÉ] ; alimentation de jeu « belt » [PROPOSÉ] | caractéristiques du jeu de rôle (fiche non lue) ; visée automatique non implémentée ; plaque native |
| weapon-284-vp-70ma6-pistol | VP-70MA6 Pistol · *Alien RPG* | https://freeleaguepublishing.com/games/alien/ — nom du suivi V170 seulement — aucune page lisible | rien au-delà du nom | dégâts 22 [PROPOSÉ] ; cadence 3.6/s [PROPOSÉ] ; rechargement 1.7 s [PROPOSÉ] ; capacité 18 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | identité, classe et mécanisme (aucune source relue) ; lien avec le VP70 du film (weapon-004) ; plaque native |
| weapon-285-g2-electroshock-grenade | G2 Electroshock Grenade · *Alien RPG* | https://d-infinity.net/game-content/explosive-weapons-aliens-colonial-marines ; https://www.avpcentral.com/alien-rpg ; https://freeleaguepublishing.com/games/alien/ — article de fans lu (secondaire) | grenade lancée rarement mortelle : décharge électrique et onde sonore sur environ trois mètres (article d-Infinity) ; grenades G2 dans l’équipement du Marine (résumé AVP Central, extrait de recherche) | dégâts 12 [PROPOSÉ] ; cadence 0.9/s [PROPOSÉ] ; rechargement 1.2 s [PROPOSÉ] ; capacité 3 [PROPOSÉ] ; alimentation de jeu « carried » [PROPOSÉ] ; rayon 150 px [PROPOSÉ] ; délai 1.3 s [PROPOSÉ] ; effet « stun » [PROPOSÉ] | bond avant détonation, piège de proximité non implémentés ; plaque native |
| weapon-286-u4-firebomb | U4 Firebomb · *Alien RPG* | https://d-infinity.net/game-content/explosive-weapons-aliens-colonial-marines ; https://freeleaguepublishing.com/games/alien/ — article de fans lu (secondaire) | engin incendiaire portatif au napalm B, rayon d’environ six mètres, pour nettoyer une position (article d-Infinity) | dégâts 44 [PROPOSÉ] ; cadence 0.8/s [PROPOSÉ] ; rechargement 1.2 s [PROPOSÉ] ; capacité 2 [PROPOSÉ] ; alimentation de jeu « carried » [PROPOSÉ] ; rayon 170 px [PROPOSÉ] ; délai 1.4 s [PROPOSÉ] ; effet « burn » [PROPOSÉ] | œuvre d’origine (jeu de rôle ou Colonial Marines) ; feu persistant au sol non implémenté ; plaque native |
| weapon-287-asso-400-harpoon-grappling-gun | ASSO-400 Harpoon Grappling Gun · *Alien RPG* | https://freeleaguepublishing.com/games/alien/ — nom du suivi V170 seulement — aucune page lisible | rien au-delà du nom | dégâts 50 [PROPOSÉ] ; cadence 0.8/s [PROPOSÉ] ; rechargement 2.4 s [PROPOSÉ] ; capacité 1 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | identité, classe et mécanisme (aucune source relue) ; fonction de grappin non implémentée ; lien avec le fusil-harpon d’Alien (weapon-024) ; plaque native |
| weapon-288-sevastopol-molotov | Sevastopol Molotov · *Alien: Isolation* | https://en.wikipedia.org/wiki/Alien:_Isolation ; https://alienisolation.fandom.com/wiki/Items — guide ou liste lue arme par arme (secondaire) | « molotov cocktails » parmi les objets que le joueur fabrique (article Wikipédia) | dégâts 30 [PROPOSÉ] ; cadence 0.9/s [PROPOSÉ] ; rechargement 1.2 s [PROPOSÉ] ; capacité 3 [PROPOSÉ] ; alimentation de jeu « carried » [PROPOSÉ] ; rayon 120 px [PROPOSÉ] ; délai 1.2 s [PROPOSÉ] ; effet « burn » [PROPOSÉ] | flaque de feu persistante non implémentée ; plaque native |
| weapon-289-sevastopol-pipe-bomb | Sevastopol Pipe Bomb · *Alien: Isolation* | https://en.wikipedia.org/wiki/Alien:_Isolation ; https://alienisolation.fandom.com/wiki/Items — guide ou liste lue arme par arme (secondaire) | « pipe bombs » parmi les objets que le joueur fabrique (article Wikipédia) | dégâts 64 [PROPOSÉ] ; cadence 0.8/s [PROPOSÉ] ; rechargement 1.2 s [PROPOSÉ] ; capacité 2 [PROPOSÉ] ; alimentation de jeu « carried » [PROPOSÉ] ; rayon 150 px [PROPOSÉ] ; délai 1.6 s [PROPOSÉ] ; effet « souffle » [PROPOSÉ] | délai et rayon réels ; plaque native |
| weapon-290-sevastopol-emp-mine | Sevastopol EMP Mine · *Alien: Isolation* | https://en.wikipedia.org/wiki/Alien:_Isolation ; https://alienisolation.fandom.com/wiki/Items — guide ou liste lue arme par arme (secondaire) | « EMP detonators » parmi les objets que le joueur fabrique (article Wikipédia) | dégâts 8 [PROPOSÉ] ; cadence 0.8/s [PROPOSÉ] ; rechargement 1.2 s [PROPOSÉ] ; capacité 2 [PROPOSÉ] ; alimentation de jeu « carried » [PROPOSÉ] ; rayon 160 px [PROPOSÉ] ; délai 1.3 s [PROPOSÉ] ; effet « ionized » [PROPOSÉ] | nom exact (mine ou détonateur) ; effet réel sur les synthétiques non simulé ; pose au sol non implémentée ; plaque native |
| weapon-291-sevastopol-flashbang | Sevastopol Flashbang · *Alien: Isolation* | https://alienisolation.fandom.com/wiki/Items — nom du suivi V170 seulement — aucune page lisible | rien au-delà du nom | dégâts 4 [PROPOSÉ] ; cadence 0.9/s [PROPOSÉ] ; rechargement 1.2 s [PROPOSÉ] ; capacité 3 [PROPOSÉ] ; alimentation de jeu « carried » [PROPOSÉ] ; rayon 170 px [PROPOSÉ] ; délai 1.1 s [PROPOSÉ] ; effet « disoriented » [PROPOSÉ] | identité, classe et mécanisme (aucune source relue) ; l’article Wikipédia lu ne la cite pas ; plaque native |
| weapon-292-lacrima-a20-carbine | Lacrima A20 Carbine · *Aliens: Dark Descent* | https://www.avpgalaxy.net/games/aliens-dark-descent/weapons/ — guide ou liste lue arme par arme (secondaire) | carabine semi-automatique, action à impulsions et munitions à étui, moins puissante, facile à entretenir (liste AvPGalaxy) | dégâts 30 [PROPOSÉ] ; cadence 4/s [PROPOSÉ] ; rechargement 2 s [PROPOSÉ] ; capacité 20 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | capacité et rechargement (non listés) ; plaque native |
| weapon-293-gem-80-mine | GEM-80 Mine · *Aliens: Dark Descent* | https://www.avpgalaxy.net/games/aliens-dark-descent/weapons/ — guide ou liste lue arme par arme (secondaire) | mine antipersonnel à déclenchement laser, activation à 2,5 m, souffle intérieur 0–3 m et extérieur 3–6 m (liste AvPGalaxy) | dégâts 66 [PROPOSÉ] ; cadence 0.8/s [PROPOSÉ] ; rechargement 1.2 s [PROPOSÉ] ; capacité 2 [PROPOSÉ] ; alimentation de jeu « carried » [PROPOSÉ] ; rayon 150 px [PROPOSÉ] ; délai 1.4 s [PROPOSÉ] ; effet « souffle » [PROPOSÉ] | pose au sol et déclenchement de proximité non implémentés ; rayon de jeu (150 px) proposé ; plaque native |
| weapon-294-mp9-submachine-gun | MP9 Submachine Gun · *Aliens versus Predator: Extinction* | https://avp.fandom.com/wiki/Category:Aliens_versus_Predator:_Extinction_weapons — nom du suivi V170 seulement — aucune page lisible | rien au-delà du nom | dégâts 15 [PROPOSÉ] ; cadence 11/s [PROPOSÉ] ; rechargement 1.9 s [PROPOSÉ] ; capacité 30 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | identité, classe et mécanisme (aucune source relue) ; plaque native |
| weapon-295-electroshock-missile-battery | Electroshock Missile Battery · *Aliens versus Predator: Extinction* | https://avp.fandom.com/wiki/Category:Aliens_versus_Predator:_Extinction_weapons — nom du suivi V170 seulement — aucune page lisible | rien au-delà du nom | dégâts 48 [PROPOSÉ] ; cadence 1.1/s [PROPOSÉ] ; rechargement 3.2 s [PROPOSÉ] ; capacité 4 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | identité, classe et mécanisme (aucune source relue) ; arme portative ou d’unité (jeu de stratégie) ; effet électrique non implémenté ; plaque native |
| weapon-297-taser-web-rifle | Taser Web Rifle · *Aliens: Rogue (comics)* | https://avpcentral.com/colonial-marine-weapons-uscm-arsenal — résumé de fans d’un comics (secondaire) | tire un filet électrifié (résumé AVP Central du comics Aliens: Rogue) | dégâts 22 [PROPOSÉ] ; cadence 1.4/s [PROPOSÉ] ; rechargement 2.4 s [PROPOSÉ] ; capacité 6 [PROPOSÉ] ; alimentation de jeu « cell » [PROPOSÉ] | filet et immobilisation non implémentés ; alimentation ; plaque native |
| weapon-298-sound-cannon | Sound Cannon · *Aliens: Rogue (comics)* | https://avpcentral.com/colonial-marine-weapons-uscm-arsenal — résumé de fans d’un comics (secondaire) | faisceau d’ultrasons dirigé, sans bruit, recul ni flamme de bouche, sujet à la surcharge (résumé AVP Central du comics Aliens: Rogue) | dégâts 19 [PROPOSÉ] ; cadence 5/s [PROPOSÉ] ; rechargement 2.8 s [PROPOSÉ] ; capacité 40 [PROPOSÉ] ; alimentation de jeu « cell » [PROPOSÉ] | effet sonore propre non implémenté (faisceau à énergie) ; alimentation ; plaque native |
| weapon-299-comic-marine-sidearm | Unidentified Comic Marine Sidearm · *Comics Dark Horse / Marvel* | https://avp.fandom.com/wiki/Category:Weapons — nom du suivi V170 seulement — aucune page lisible | rien au-delà du nom | dégâts 21 [PROPOSÉ] ; cadence 3.4/s [PROPOSÉ] ; rechargement 1.7 s [PROPOSÉ] ; capacité 12 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | identité, classe et mécanisme (aucune source relue) ; comics, numéro et case où l’arme apparaît ; plaque native |
| weapon-300-novel-security-firearm | Unidentified Novel Security Firearm · *Aliens novels* | https://avp.fandom.com/wiki/Category:Weapons — nom du suivi V170 seulement — aucune page lisible | rien au-delà du nom | dégâts 23 [PROPOSÉ] ; cadence 7/s [PROPOSÉ] ; rechargement 2.2 s [PROPOSÉ] ; capacité 30 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | identité, classe et mécanisme (aucune source relue) ; roman et passage où l’arme apparaît ; plaque native |
| weapon-301-charge-thumper | Charge Thumper · *Alien: Out of the Shadows (novel)* | https://www.avpcentral.com/dsmo-marion ; https://en.wikipedia.org/wiki/Alien:_Out_of_the_Shadows — extrait de recherche d’une page de fans non relue (secondaire) | une caisse de « charge-thumper bolts » explose dans la soute 2 du Marion (extrait de recherche, page AVP Central au texte altéré) | dégâts 52 [PROPOSÉ] ; cadence 1/s [PROPOSÉ] ; rechargement 3 s [PROPOSÉ] ; capacité 4 [PROPOSÉ] ; alimentation de jeu « box » [PROPOSÉ] | forme et fonctionnement de l’outil (roman non consulté) ; capacité ; plaque native |

## Lot D — les 25 armes manquantes (spec 023, 22 décembre 2026)

Numéros 302 à 326, `src/weapon-catalog-lot-d-v188.js`. Le catalogue compte **308 armes**. Toutes les pages lues sont des pages de fans : source secondaire. Aucune fidélité « 1:1 » n'est annoncée.
Écartés : mortier M402 (servi par une équipe), armes de tourelle et de véhicule, armes de jeux de fans, armes Yautja.

| Arme | Nom · œuvre | Page | Documenté | Adapté | À définir |
| --- | --- | --- | --- | --- | --- |
| weapon-302-m41ae2-heavy-pulse-rifle | M41AE2 Heavy Pulse Rifle · *Colonial Marines Technical Manual (1995)* | https://www.avpcentral.com/aliens-colonial-marines-technical-manual | chargeur en L de 300 coups en option (page AVP Central) ; canon allongé de 8 cm, bipied, lance-grenades retiré (page AVP Central) | dégâts 24 [PROPOSÉ] ; cadence 11/s [PROPOSÉ] ; rechargement 2.8 s [PROPOSÉ] ; pénétration 36 [PROPOSÉ] | cadence ; effet du bipied ; plaque native |
| weapon-303-m78-pig-plasma-rifle | M78 PIG · *Colonial Marines Technical Manual (1995)* | https://www.avpcentral.com/aliens-colonial-marines-technical-manual | 15,2 kg (page AVP Central) ; alimentation de 30 coups (page AVP Central) ; charge de trois secondes, blindage percé à 1 000 m (page AVP Central) | dégâts 190 [PROPOSÉ] ; cadence 0.33/s [PROPOSÉ] ; rechargement 3.4 s [PROPOSÉ] ; pénétration 90 [PROPOSÉ] | temps de charge à l’écran (0,55 s, puis attente entre deux tirs) ; plaque native |
| weapon-304-m83a2-sadar | M83A2 SADAR · *Colonial Marines Technical Manual (1995)* | https://www.avpcentral.com/aliens-colonial-marines-technical-manual | un seul coup, tube jetable (page AVP Central) ; 3,1 kg ; 64 cm replié, 90 cm déployé (page AVP Central) ; tir non guidé utile à moins de 200 m environ (page AVP Central) | dégâts 150 [PROPOSÉ] ; cadence 0.7/s [PROPOSÉ] ; rechargement 3 s [PROPOSÉ] ; pénétration 80 [PROPOSÉ] | autodirecteur non simulé ; plaque native |
| weapon-305-m38-smartgun | M38 Smartgun · *Colonial Marines Technical Manual (1995)* | https://www.avpcentral.com/aliens-colonial-marines-technical-manual | ancien modèle conservé comme arme de secours (page AVP Central) | dégâts 27 [PROPOSÉ] ; cadence 9/s [PROPOSÉ] ; rechargement 3 s [PROPOSÉ] ; pénétration 32 [PROPOSÉ] ; capacité 200 [PROPOSÉ] | capacité et cadence (aucun chiffre sur la page) ; plaque native |
| weapon-306-ua-571-d-laser-sentry | UA 571-D Laser Sentry · *Colonial Marines Technical Manual (1995)* | https://www.avpcentral.com/aliens-colonial-marines-technical-manual | modèle laser de la famille UA 571 (page AVP Central) | dégâts 78 [PROPOSÉ] ; cadence 6/s [PROPOSÉ] ; rechargement 3.6 s [PROPOSÉ] ; pénétration 45 [PROPOSÉ] ; capacité 120 [PROPOSÉ] | capacité et cadence (aucun chiffre sur la page) ; pose au sol ; plaque native |
| weapon-307-ua-571-f-grenade-sentry | UA 571-F Grenade Sentry · *Colonial Marines Technical Manual (1995)* | https://www.avpcentral.com/aliens-colonial-marines-technical-manual | modèle à grenades de 40 mm de la famille UA 571 (page AVP Central) | dégâts 52 [PROPOSÉ] ; cadence 1.6/s [PROPOSÉ] ; rechargement 3.6 s [PROPOSÉ] ; pénétration 25 [PROPOSÉ] ; capacité 24 [PROPOSÉ] | capacité et cadence (aucun chiffre sur la page) ; pose au sol ; plaque native |
| weapon-308-harrington-automatic-rifle | Harrington Automatic Rifle · *Aliens: Bug Hunt (nouvelles)* | https://avpcentral.com/m41a-pulse-rifle-history-and-variants | munition de 6,8 mm perforante (page AVP Central) ; lance-grenades à pompe superposé (page AVP Central) | dégâts 27 [PROPOSÉ] ; cadence 8/s [PROPOSÉ] ; rechargement 2.1 s [PROPOSÉ] ; pénétration 38 [PROPOSÉ] ; capacité 30 [PROPOSÉ] | capacité et cadence (aucun chiffre sur la page) ; plaque native |
| weapon-309-weyland-storm-rifle | Weyland Storm Rifle · *Prometheus (promotion)* | https://avpcentral.com/m41a-pulse-rifle-history-and-variants | suivi de cible annoncé à plus de 500 km (argument publicitaire) (page AVP Central) | dégâts 26 [PROPOSÉ] ; cadence 8.5/s [PROPOSÉ] ; rechargement 2 s [PROPOSÉ] ; pénétration 34 [PROPOSÉ] ; capacité 40 [PROPOSÉ] | capacité et cadence (aucun chiffre sur la page) ; suivi de cible non simulé ; plaque native |
| weapon-310-m41-darnall-prototype | M41 Darnall Prototype · *Aliens: Bug Hunt (nouvelles)* | https://avpcentral.com/m41a-pulse-rifle-history-and-variants | 12 mm Darnall sans étui (page AVP Central) ; chargeur en U (page AVP Central) ; lance-grenades à pompe (page AVP Central) | dégâts 35 [PROPOSÉ] ; cadence 7/s [PROPOSÉ] ; rechargement 2.4 s [PROPOSÉ] ; pénétration 40 [PROPOSÉ] ; capacité 60 [PROPOSÉ] | capacité et cadence (aucun chiffre sur la page) ; plaque native |
| weapon-311-m41a-mk2-pulse-rifle | M41A MK2 Pulse Rifle · *Aliens: Colonial Marines* | https://avpcentral.com/m41a-pulse-rifle-history-and-variants | munition de 10 × 24 mm sans étui (page AVP Central) | dégâts 22 [PROPOSÉ] ; cadence 9.5/s [PROPOSÉ] ; rechargement 1.9 s [PROPOSÉ] ; pénétration 30 [PROPOSÉ] ; capacité 60 [PROPOSÉ] | capacité et cadence (aucun chiffre sur la page) ; plaque native |
| weapon-312-m41e-pulse-rifle | M41E Pulse Rifle · *Aliens: Nightmare Asylum (comics)* | https://avpcentral.com/m41a-pulse-rifle-history-and-variants | portée d’environ 500 m (page AVP Central) ; lance-grenades limité à 100 m (page AVP Central) | dégâts 21 [PROPOSÉ] ; cadence 9.5/s [PROPOSÉ] ; rechargement 1.7 s [PROPOSÉ] ; pénétration 28 [PROPOSÉ] ; capacité 60 [PROPOSÉ] | capacité et cadence (aucun chiffre sur la page) ; plaque native |
| weapon-313-ripley-pulse-rifle-mark-2 | Ripley’s Pulse Rifle Mark 2 · *Aliens: Nightmare Asylum (comics)* | https://avpcentral.com/m41a-pulse-rifle-history-and-variants | M41A assemblé avec un lance-flammes et un lance-roquettes (page AVP Central) | dégâts 23 [PROPOSÉ] ; cadence 10/s [PROPOSÉ] ; rechargement 2.3 s [PROPOSÉ] ; pénétration 32 [PROPOSÉ] ; capacité 95 [PROPOSÉ] | capacité et cadence (aucun chiffre sur la page) ; lance-roquettes non jouable ; plaque native |
| weapon-314-f44a-pulse-rifle | F44A Pulse Rifle · *Aliens: Fireteam Elite 2* | https://www.avpcentral.com/aliens-fireteam-2-weapons | grand chargeur, aide à la visée sommaire (page AVP Central) | dégâts 20 [PROPOSÉ] ; cadence 10.5/s [PROPOSÉ] ; rechargement 2.2 s [PROPOSÉ] ; pénétration 28 [PROPOSÉ] ; capacité 120 [PROPOSÉ] | capacité et cadence (aucun chiffre sur la page) ; plaque native |
| weapon-315-l36-halberd-mk2 | L36 Halberd Mk.2 · *Aliens: Fireteam Elite 2* | https://www.avpcentral.com/aliens-fireteam-2-weapons | l’un des fusils les plus rapides en service courant (page AVP Central) | dégâts 17 [PROPOSÉ] ; cadence 13/s [PROPOSÉ] ; rechargement 1.9 s [PROPOSÉ] ; pénétration 25 [PROPOSÉ] ; capacité 45 [PROPOSÉ] | capacité et cadence (aucun chiffre sur la page) ; plaque native |
| weapon-316-ev-87-zvezda-mk2 | EV-87 Zvezda Plasma Rifle Mk.2 · *Aliens: Fireteam Elite 2* | https://www.avpcentral.com/aliens-fireteam-2-weapons | automatique, faible recul (page AVP Central) ; courte à moyenne portée, système de chaleur (page AVP Central) | dégâts 29 [PROPOSÉ] ; cadence 6/s [PROPOSÉ] ; rechargement 2.2 s [PROPOSÉ] ; pénétration 30 [PROPOSÉ] ; capacité 40 [PROPOSÉ] | surchauffe non simulée ; capacité et cadence (aucun chiffre sur la page) ; plaque native |
| weapon-317-bd-14-gecho | BD-14 Gecho · *Aliens: Fireteam Elite 2* | https://www.avpcentral.com/aliens-fireteam-2-weapons | fusil de taille standard du fabricant Pranali (page AVP Central) | dégâts 25 [PROPOSÉ] ; cadence 8/s [PROPOSÉ] ; rechargement 2 s [PROPOSÉ] ; pénétration 30 [PROPOSÉ] ; capacité 36 [PROPOSÉ] | capacité et cadence (aucun chiffre sur la page) ; plaque native |
| weapon-318-type-102-directed-force-sniper | Type 102 Directed Force Sniper · *Aliens: Fireteam Elite 2* | https://www.avpcentral.com/aliens-fireteam-2-weapons | balles chargées électriquement (page AVP Central) | dégâts 98 [PROPOSÉ] ; cadence 1/s [PROPOSÉ] ; rechargement 2.4 s [PROPOSÉ] ; pénétration 68 [PROPOSÉ] ; capacité 6 [PROPOSÉ] | capacité et cadence (aucun chiffre sur la page) ; effet électrique non simulé ; plaque native |
| weapon-319-m39a2-smg | M39A2 SMG · *Aliens: Fireteam Elite 2* | https://www.avpcentral.com/aliens-fireteam-2-weapons | pistolet-mitrailleur de combat rapproché (page AVP Central) | dégâts 16 [PROPOSÉ] ; cadence 13/s [PROPOSÉ] ; rechargement 1.6 s [PROPOSÉ] ; pénétration 18 [PROPOSÉ] ; capacité 48 [PROPOSÉ] | capacité et cadence (aucun chiffre sur la page) ; plaque native |
| weapon-320-bd-21-khokosh-smg | BD-21 Khokosh SMG · *Aliens: Fireteam Elite 2* | https://www.avpcentral.com/aliens-fireteam-2-weapons | cadence de base plus faible que la plupart des SMG, option de cadence variable (page AVP Central) | dégâts 21 [PROPOSÉ] ; cadence 8/s [PROPOSÉ] ; rechargement 1.7 s [PROPOSÉ] ; pénétration 22 [PROPOSÉ] ; capacité 40 [PROPOSÉ] | capacité et cadence (aucun chiffre sur la page) ; cadence variable non simulée ; plaque native |
| weapon-321-x43a-barrage-flechette-smg | X43A Barrage Flechette SMG · *Aliens: Fireteam Elite 2* | https://www.avpcentral.com/aliens-fireteam-2-weapons | tire des fléchettes (page AVP Central) | dégâts 18 [PROPOSÉ] ; cadence 10/s [PROPOSÉ] ; rechargement 1.8 s [PROPOSÉ] ; pénétration 40 [PROPOSÉ] ; capacité 42 [PROPOSÉ] | capacité et cadence (aucun chiffre sur la page) ; plaque native |
| weapon-322-m4-service-pistol | M4 Service Pistol · *Aliens: Fireteam Elite 2* | https://www.avpcentral.com/aliens-fireteam-2-weapons | 9 mm, fabrication américaine (page AVP Central) ; distinct du M4A3 (page AVP Central) | dégâts 27 [PROPOSÉ] ; cadence 4.4/s [PROPOSÉ] ; rechargement 1.5 s [PROPOSÉ] ; pénétration 22 [PROPOSÉ] ; capacité 15 [PROPOSÉ] | capacité et cadence (aucun chiffre sur la page) ; plaque native |
| weapon-323-p649-hel-mk2 | P.649 Hel Mk.2 · *Aliens: Fireteam Elite 2* | https://www.avpcentral.com/aliens-fireteam-2-weapons | arme à énergie à charge variable (page AVP Central) | dégâts 115 [PROPOSÉ] ; cadence 0.8/s [PROPOSÉ] ; rechargement 2.8 s [PROPOSÉ] ; pénétration 70 [PROPOSÉ] ; capacité 12 [PROPOSÉ] | capacité et cadence (aucun chiffre sur la page) ; charge variable non simulée ; plaque native |
| weapon-324-skeeter-launcher | Skeeter Launcher · *Aliens versus Predator Gold Edition* | https://avpcentral.com/colonial-marine-weapons-uscm-arsenal | missile antichar qui peut rebondir avant d’exploser (page AVP Central) | dégâts 92 [PROPOSÉ] ; cadence 0.9/s [PROPOSÉ] ; rechargement 3 s [PROPOSÉ] ; pénétration 55 [PROPOSÉ] ; capacité 5 [PROPOSÉ] | capacité et cadence (aucun chiffre sur la page) ; rebond non simulé ; plaque native |
| weapon-325-mega-grenade | Mega Grenade · *Aliens: Hive War (comics)* | https://avpcentral.com/colonial-marine-weapons-uscm-arsenal | explosif lancé à la main (page AVP Central) | dégâts 105 [PROPOSÉ] ; cadence 0.7/s [PROPOSÉ] ; rechargement 1.4 s [PROPOSÉ] ; pénétration 40 [PROPOSÉ] ; capacité 2 [PROPOSÉ] ; rayon 210 px [PROPOSÉ] ; délai 1.5 s [PROPOSÉ] | puissance et retard ; plaque native |
| weapon-326-pulse-bomb | Pulse Bomb · *Aliens: 45 Seconds (comics)* | https://avpcentral.com/colonial-marine-weapons-uscm-arsenal | minuterie de quarante-cinq secondes (page AVP Central) | dégâts 160 [PROPOSÉ] ; cadence 0.5/s [PROPOSÉ] ; rechargement 1.6 s [PROPOSÉ] ; pénétration 60 [PROPOSÉ] ; capacité 1 [PROPOSÉ] ; rayon 260 px [PROPOSÉ] ; délai 4 s [PROPOSÉ] | puissance et principe ; minuterie de 45 s non reprise ; plaque native |

## Inventaire — catalogue jusqu'au lot C (177 identités, 283 identifiants)

Colonnes : alimentation et munition documentées (CSV maître ou fiche V188) ;
capacité du jeu et sa source ; modes et cadence ([PROPOSÉ], catalogue/V131) ;
transaction de rechargement et durée ([PROPOSÉ]) ; VFX : lumière de bouche,
politique d’éjection, traceur, impact ; son de tir et de cycle (indices V188
existants) ; art tenu (plaque native ou emplacement Canvas) et points
d’attache V125 ; chargeur ramassable au sol ; statut de fidélité. Les
variantes de finition (Field, Veteran, Prototype) partagent le mécanisme de leur
base par le générateur du catalogue ; pour un tube ou un barillet du lot A, elles
partagent aussi sa capacité (le chiffre historique d’une finition, p. ex. 90
cartouches, n’est pas un mécanisme). **Lot A** = armes vérifiées le 22 novembre ;
**lot B** = armes de la franchise ajoutées le 23 novembre ; **lot C** = reste de la franchise ajouté le même jour (lignes ajoutées en fin de table, lignes des armes à tir secondaire mises à jour).

| ID (variantes) | Modèle · rôle · lot | Alimentation (source) | Capacité jeu (source) | Modes · cadence [PROPOSÉ] | Rechargement | Bouche · éjection · traceur · impact | Audio (tir / cycle) | Art tenu · points d’attache | Chargeur au sol | Fidélité |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| weapon-001-m41a-pulse-rifle (041, 081, 121) | M41A Pulse Rifle · Rifle · **lot A** | box · 10x24 caseless (CSV maître) | 99 · [PROPOSÉ] | automatic, underbarrel-30mm-native-secondary-fire-v188 (tir secondaire m41a-u1-30mm-pump) · 7.7/s (cité : 900 c/min, source secondaire) | v167-physical-magazine-opt-in · 1.45 s | flash · none-caseless · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload | oui (V168) | identité documentée · Aliens (1986) |
| weapon-002-m41a2-pulse-rifle (042, 082, 122) | M41A2 Pulse Rifle · Rifle · **lot A** | box · 10mm caseless (to verify) (CSV maître) | 18 · [PROPOSÉ] | automatic · 3.3/s | v77-numeric-transfer · 1.5 s | flash · none-caseless · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-003-m4a3-service-pistol (043, 083, 123) | M4A3 Service Pistol · Pistol · **lot A** | box · 9mm (verify) (CSV maître) | 35 · [PROPOSÉ] | automatic · 4.6/s | v77-numeric-transfer · 2.2 s | flash · per-shot · none · spark | weapon-pistol | native-plaque · grip/muzzle/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Colonial Marines |
| weapon-004-vp70-combat-pistol (044, 084, 124) | VP70 Combat Pistol · Pistol · **lot A** | box · 9mm (prop real) (CSV maître) | 52 · [PROPOSÉ] | automatic · 5.9/s | v167-physical-magazine-opt-in · 2.9 s | flash · per-shot · none · spark | weapon-pistol | native-plaque · grip/muzzle/reload/ejection | oui (V168) | identité secondaire [À VÉRIFIER] · Aliens (1986) |
| weapon-005-m56-smartgun (045, 085, 125) | M56 Smartgun · Heavy · **lot A** | belt · M250 caseless (variant) (CSV maître) | 69 · [PROPOSÉ] | automatic · 7.2/s | pont natif belt · 0.8 s | flash · none-caseless · smartgun-tracer · spark | weapon-smartgun | native-plaque · grip/muzzle/support/reload | non | identité documentée · Aliens (1986) |
| weapon-006-m240-incinerator-unit (046, 086, 126) | M240 Incinerator Unit · Flamethrower · **lot A** | tank · incinerator fuel (CSV maître) | 86 · [PROPOSÉ] | continuous-stream · 10/s | pont natif tank · 1.5 s | flame · none · flame-stream · burn | weapon-flamethrower | native-plaque · grip/muzzle/support/reload | non | identité documentée · Aliens (1986) |
| weapon-007-m37a2-pump-shotgun (047, 087, 127) | M37A2 Pump Shotgun · Shotgun · **lot A** | tube · 12ga (verify) (CSV maître) | 4 · [PROPOSÉ] | pump-single · 2.222/s | pont natif tube · 2.2 s | flash · pump-cycle · none · spark | weapon-shotgun / weapon-dry-fire | native-plaque · grip/muzzle/support/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Colonial Marines |
| weapon-008-m39-submachine-gun (048, 088, 128) | M39 Submachine Gun · SMG · **lot A** | box · cased_ballistic (CSV maître) | 21 · [PROPOSÉ] | automatic · 11.1/s | v77-numeric-transfer · 2.9 s | flash · none · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload | non | identité secondaire [À VÉRIFIER] · Aliens: Colonial Marines |
| weapon-009-m42a-scope-rifle (049, 089, 129) | M42A Scope Rifle · Sniper · **lot A** | box · 10mm caseless (verify) (CSV maître) | 38 · [PROPOSÉ] | automatic · 12.4/s | v77-numeric-transfer · 0.8 s | flash · none · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload | non | identité secondaire [À VÉRIFIER] · Alien RPG / Colonial Marines |
| weapon-010-m6b-rocket-launcher (050, 090, 130) | M6B Rocket Launcher · Launcher · **lot A** | single · rocket_M6B (CSV maître) | 1 (catalogue 55) · mécanisme | single-projectile · 1.818/s | pont natif single · 1.5 s | flash · none · rocket-smoke-trail · explosion | weapon-m41a-grenade | native-plaque · grip/muzzle/support/reload | non | identité secondaire [À VÉRIFIER] · Aliens versus Predator 2 (2001) |
| weapon-011-m83-sadar (051, 091, 131) | M83 SADAR · Launcher · **lot A** | single · rocket_M83 (CSV maître) | 1 (catalogue 72) · mécanisme | single-projectile · 1.818/s | pont natif single · 2.2 s | flash · none · rocket-smoke-trail · explosion | weapon-m41a-grenade | native-plaque · grip/muzzle/support/reload | non | identité secondaire [À VÉRIFIER] · Aliens versus Predator: Extinction |
| weapon-012-m5-rpg (052, 092, 132) | M5 RPG · Launcher · **lot A** | single · rocket_M5 (CSV maître) | 1 (catalogue 89) · mécanisme | single-projectile · 1.818/s | pont natif single · 2.9 s | flash · none · rocket-smoke-trail · explosion | weapon-m41a-grenade | native-plaque · grip/muzzle/support/reload | non | identité secondaire [À VÉRIFIER] · Aliens: Colonial Marines |
| weapon-013-m94-impact-grenade (053, 093, 133) | M94 Impact Grenade · Grenade launcher · **lot A** | drum · impact_grenade (CSV maître) | 7 · [PROPOSÉ] | single-projectile · 3.333/s | v77-numeric-transfer · 0.8 s | flash · none · rocket-smoke-trail · explosion | weapon-m41a-grenade | native-plaque · grip/muzzle/support/reload | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-014-m40-hedp-grenade (054, 094, 134) | M40 HEDP Grenade · Grenade · **lot A** | single · 30mm_HE (CSV maître) | 24 · [PROPOSÉ] | grenade · 7.9/s | v77-numeric-transfer · 1.5 s | none · none · none · explosion | shot (historique) | native-plaque · grip/muzzle | non | identité documentée · Aliens (1986) |
| weapon-015-ua-571-c-sentry-gun (055, 095, 135) | UA 571-C Sentry Gun · Sentry · **lot A** | box · sentry_caseless (CSV maître) | 41 · [PROPOSÉ] | automatic · 9.2/s | v77-numeric-transfer · 2.2 s | flash · none · none · spark | shot (historique) | native-plaque · grip/muzzle/support | non | identité documentée · Aliens (1986) |
| weapon-016-heavy-pulse-rifle (056, 096, 136) | Heavy Pulse Rifle · Heavy · **lot A** | box · 10mm caseless (verify) (CSV maître) | 58 · [PROPOSÉ] | automatic · 10.5/s | v77-numeric-transfer · 2.9 s | flash · none-caseless · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload | non | identité secondaire [À VÉRIFIER] · Aliens: Dark Descent |
| weapon-017-f44aa-pulse-rifle (057, 097, 137) | F44AA Pulse Rifle · Rifle · **lot A** | box · unknown (film prop) (CSV maître) | 75 · [PROPOSÉ] | automatic · 11.8/s | v77-numeric-transfer · 0.8 s | flash · none-caseless · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload | non | identité documentée · Alien: Romulus (2024) |
| weapon-018-type-88-heavy-assault-rifle (058, 098, 138) | Type 88 Heavy Assault Rifle · Rifle | box · cased_ballistic (CSV maître) | 92 · [PROPOSÉ] | automatic · 2.1/s | v77-numeric-transfer · 1.5 s | flash · per-shot · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-019-ak-4047-pulse-rifle (059, 099, 139) | AK-4047 Pulse Rifle · Rifle | box · unknown (CSV maître) | 10 · [PROPOSÉ] | automatic · 3.4/s | v77-numeric-transfer · 2.2 s | flash · none-caseless · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload | non | identité secondaire [À VÉRIFIER] · Alien RPG / Colonial Marines |
| weapon-020-es-4-electroshock-pistol (060, 100, 140) | ES-4 Electroshock Pistol · Pistol | cell · charge_cell (CSV maître) | 27 · [PROPOSÉ] | automatic · 4.7/s | pont natif cell · 2.9 s | energy · none · energy-bolt · energy-scorch | weapon-pistol | native-plaque · grip/muzzle/reload | non | identité documentée · Prometheus (2012) |
| weapon-021-357-magnum-revolver (061, 101, 141) | .357 Magnum Revolver · Revolver · **lot A** | cylinder · .357 (CSV maître) | 6 (catalogue 44) · CSV « Capacité canon » | automatic · 6/s | pont natif cylinder · 0.8 s | flash · retained-until-reload · none · spark | weapon-pistol | native-plaque · grip/muzzle/reload/ejection | non | identité documentée · Alien: Isolation |
| weapon-022-bolt-gun (062, 102, 142) | Bolt Gun · Industrial | single · bolt (CSV maître) | 61 · [PROPOSÉ] | automatic · 4/s | v77-numeric-transfer · 1.5 s | none · none · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload | non | identité documentée · Alien: Isolation |
| weapon-023-compound-bow (063, 103, 143) | Compound Bow · Bow | single · arrow (CSV maître) | 78 · [PROPOSÉ] | automatic · 2.5/s | v77-numeric-transfer · 2.2 s | none · none · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload | non | création Tantalus · Tantalus original |
| weapon-024-harpoon-gun (064, 104, 144) | Harpoon Gun · Harpoon | single · harpoon (CSV maître) | 95 · [PROPOSÉ] | automatic · 4/s | v77-numeric-transfer · 2.9 s | none · none · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload | non | identité secondaire [À VÉRIFIER] · Alien (1979) |
| weapon-025-plasma-rifle (065, 105, 145) | Plasma Rifle · Energy | cell · plasma_cell (CSV maître) | 13 · [PROPOSÉ] | automatic · 11.2/s | pont natif cell · 0.8 s | energy · none · energy-bolt · energy-scorch | shot (historique) | native-plaque · grip/muzzle/support/reload | non | identité secondaire [À VÉRIFIER] · Aliens versus Predator (1999) |
| weapon-026-combi-stick (066, 106, 146) | Combi-Stick · Melee | none · none (CSV maître) | 30 · [PROPOSÉ] | melee · 12.5/s | none · 1.5 s | none · none · none · melee-contact | shot (historique) | native-plaque · grip/muzzle/support | non | identité documentée · Predator 2 (1990) |
| weapon-027-smart-disc (067, 107) | Smart Disc · Thrown | none · none (CSV maître) | 47 · [PROPOSÉ] | disc · 2.8/s | none · 2.2 s | none · none · none · melee-contact | shot (historique) | native-plaque · grip/muzzle | non | identité documentée · Predator 2 (1990) |
| weapon-028-wrist-blades (068, 108) | Wrist Blades · Melee | none · none (CSV maître) | 64 · [PROPOSÉ] | melee · 4.1/s | none · 2.9 s | none · none · none · melee-contact | shot (historique) | native-plaque · grip/muzzle | non | identité documentée · Predator (1987) |
| weapon-029-cutting-torch (069, 109) | Cutting Torch · Tool | tank · torch_fuel (CSV maître) | 81 · [PROPOSÉ] | torch · 5.4/s | v77-numeric-transfer · 0.8 s | flame · none · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload | non | identité secondaire [À VÉRIFIER] · Alien: Isolation |
| weapon-030-maintenance-jack (070, 110) | Maintenance Jack · Melee | none · none (CSV maître) | 98 · [PROPOSÉ] | melee · 6.7/s | none · 1.5 s | none · none · none · melee-contact | shot (historique) | native-plaque · grip/muzzle | non | identité documentée · Alien: Isolation |
| weapon-031-fire-axe (071, 111) | Fire Axe · Melee | none · none (CSV maître) | 16 · [PROPOSÉ] | melee · 8/s | none · 2.2 s | none · none · none · melee-contact | shot (historique) | native-plaque · grip/muzzle/support | non | identité secondaire [À VÉRIFIER] · Alien: Covenant (2017) |
| weapon-032-combat-knife (072, 112) | Combat Knife · Melee | none · none (CSV maître) | 33 · [PROPOSÉ] | melee · 9.3/s | none · 2.9 s | none · none · none · melee-contact | shot (historique) | native-plaque · grip/muzzle | non | identité secondaire [À VÉRIFIER] · Aliens versus Predator 2 (2001) |
| weapon-033-stun-baton (073, 113) | Stun Baton · Melee | cell · charge_cell (CSV maître) | 50 · [PROPOSÉ] | stun · 10.6/s | v77-numeric-transfer · 0.8 s | none · none · none · melee-contact | shot (historique) | native-plaque · grip/muzzle | non | identité documentée · Alien: Isolation |
| weapon-034-sonic-harpoon (074, 114) | Sonic Harpoon · Harpoon | single · sonic_bolt (CSV maître) | 67 · [PROPOSÉ] | automatic · 4/s | v77-numeric-transfer · 1.5 s | energy · none · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload | non | création Tantalus · Tantalus original |
| weapon-035-neuro-link-disruptor (075, 115) | Neuro-Link Disruptor · Energy | cell · charge_cell (CSV maître) | 84 · [PROPOSÉ] | automatic · 2.2/s | pont natif cell · 2.2 s | energy · none · energy-bolt · energy-scorch | weapon-pistol | native-plaque · grip/muzzle/reload | non | création Tantalus · Tantalus original |
| weapon-036-ripper-acid-projector (076, 116) | Ripper Acid Projector · Chemical | tank · acid_canister (CSV maître) | 2 · [PROPOSÉ] | automatic · 3.5/s | pont natif tank · 2.9 s | none · none · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload | non | création Tantalus · Tantalus original |
| weapon-037-reef-caster (077, 117) | Reef Caster · Chemical | tank · acid_canister (CSV maître) | 19 · [PROPOSÉ] | automatic · 4.8/s | pont natif tank · 0.8 s | none · none · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload | non | création Tantalus · Tantalus original |
| weapon-038-foundry-nailgun (078, 118) | Foundry Nailgun · Industrial | box · nail (CSV maître) | 36 · [PROPOSÉ] | automatic · 4/s | v77-numeric-transfer · 1.5 s | none · none · none · spark | weapon-pistol | native-plaque · grip/muzzle/reload | non | création Tantalus · Tantalus original |
| weapon-039-cryo-lance (079, 119) | Cryo Lance · Chemical | tank · cryo_canister (CSV maître) | 53 · [PROPOSÉ] | automatic · 6.25/s | pont natif tank · 2.2 s | none · none · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload | non | création Tantalus · Tantalus original |
| weapon-040-pathogen-containment-projector (080, 120) | Pathogen Containment Projector · Chemical | tank · quarantine_agent (CSV maître) | 70 · [PROPOSÉ] | automatic · 6.25/s | pont natif tank · 2.9 s | none · none · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload | non | création Tantalus · Tantalus original |
| weapon-147-ocap-91-volcan | OCAP-91 Volcan · Flamethrower | tank · fuel_canister (CSV maître) | 9 · [PROPOSÉ] | continuous-stream · 10/s | pont natif tank · 3.1 s | flame · none · flame-stream · burn | weapon-flamethrower | native-plaque · grip/muzzle/support/reload | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-148-type-76-auto-shotgun | Type 76 Auto Shotgun · Shotgun | box · shotgun_shell (CSV maître) | 8 · [PROPOSÉ] | semi-scatter · 2.5/s | v77-numeric-transfer · 2.5 s | flash · per-shot · none · spark | weapon-shotgun | native-plaque · grip/muzzle/support/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-149-m12-rpg | M12 RPG · Launcher | single · rocket_M12 (CSV maître) | 3 · [PROPOSÉ] | single-projectile · 0.6/s | v77-numeric-transfer · 3.5 s | flash · none · rocket-smoke-trail · explosion | weapon-m41a-grenade | native-plaque · grip/muzzle/support/reload | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-150-l59-minigun | L59 Minigun · Heavy | belt · cased_ballistic (CSV maître) | 120 · [PROPOSÉ] | automatic · 12/s | pont natif belt · 4 s | flash · per-shot · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-151-lem-mp11-stormsurge | LEM MP11 Stormsurge · SMG | box · cased_ballistic (CSV maître) | 32 · [PROPOSÉ] | automatic · 8.5/s | v77-numeric-transfer · 2 s | flash · per-shot · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-152-type-99-incinerator | Type 99 Incinerator · Flamethrower | tank · incinerator_fuel (CSV maître) | 100 · [PROPOSÉ] | continuous-stream · 10/s | pont natif tank · 3 s | flame · none · flame-stream · burn | weapon-flamethrower | native-plaque · grip/muzzle/support/reload | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-153-am-16-gruppa | AM-16 Gruppa · Rifle | box · cased_ballistic (CSV maître) | 24 · [PROPOSÉ] | burst-3 · 3.125/s | v77-numeric-transfer · 2.5 s | flash · per-shot · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-154-microburst | Microburst · Launcher | box · microgrenade (CSV maître) | 12 · [PROPOSÉ] | single-projectile · 3.2/s | v77-numeric-transfer · 3.2 s | flash · per-shot · rocket-smoke-trail · explosion | weapon-m41a-grenade | native-plaque · grip/muzzle/support/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-155-rapid-responder | Rapid Responder · Shotgun | box · shotgun_shell (CSV maître) | 32 · [PROPOSÉ] | automatic · 8/s | v77-numeric-transfer · 2 s | flash · per-shot · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-156-type-21-tactical-shotgun | Type 21 Tactical Shotgun · Shotgun | box · shotgun_shell (CSV maître) | 8 · [PROPOSÉ] | semi-scatter · 1.8/s | v77-numeric-transfer · 2.8 s | flash · per-shot · none · spark | weapon-shotgun | native-plaque · grip/muzzle/support/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-157-kramer-short-barrel | Kramer Short-Barrel · Shotgun | box · shotgun_shell (CSV maître) | 6 · [PROPOSÉ] | semi-scatter · 1.6/s | v77-numeric-transfer · 2.6 s | flash · per-shot · none · spark | weapon-shotgun | native-plaque · grip/muzzle/support/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-158-n79-eva-laser | N79 EVA Laser · Energy | cell · energy_cell (CSV maître) | 16 · [PROPOSÉ] | automatic · 2.3/s | pont natif cell · 2.5 s | energy · none · energy-bolt · energy-scorch | weapon-pistol | native-plaque · grip/muzzle/reload | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-159-l33-pike | L33 Pike · Sniper | box · cased_ballistic (CSV maître) | 8 · [PROPOSÉ] | automatic · 0.75/s | v77-numeric-transfer · 3 s | flash · per-shot · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-160-eds-93-zadak | EDS-93 Zadak Plasma Discharger · Shotgun | cell · plasma_cell (CSV maître) | 18 · [PROPOSÉ] | automatic · 2.1/s | pont natif cell · 3.2 s | energy · none · energy-bolt · energy-scorch | shot (historique) | native-plaque · grip/muzzle/support/reload | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-161-thunderbolt-mk2 | Thunderbolt Mk.2 Autocannon · Heavy | belt · cased_ballistic (CSV maître) | 24 · [PROPOSÉ] | automatic · 2.8/s | pont natif belt · 4 s | flash · per-shot · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-162-x45-bombard | X45 Bombard · Sniper | box · flechette (CSV maître) | 8 · [PROPOSÉ] | automatic · 0.85/s | v77-numeric-transfer · 3.2 s | flash · per-shot · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-163-svat-92-sokol | SVAT-92 Sokol · Sniper | box · cased_ballistic (CSV maître) | 26 · [PROPOSÉ] | burst-3 · 3.125/s | v77-numeric-transfer · 2.7 s | flash · per-shot · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-164-mark-7-mod2-cqb | Mark 7 Mod 2 CQB Pistol · Pistol | box · cased_ballistic (CSV maître) | 24 · [PROPOSÉ] | automatic · 7.5/s | v77-numeric-transfer · 1.8 s | flash · per-shot · none · spark | weapon-pistol | native-plaque · grip/muzzle/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-165-m51-breaching-scattergun | M51 Breaching Scattergun · Shotgun | box · shotgun_shell (CSV maître) | 6 · [PROPOSÉ] | semi-scatter · 1.4/s | v77-numeric-transfer · 2.7 s | flash · pump-cycle · none · spark | weapon-shotgun | native-plaque · grip/muzzle/support/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-166-p649-hel | P.649 HEL · Energy | cell · energy_cell (CSV maître) | 6 · [PROPOSÉ] | automatic · 0.7/s | pont natif cell · 3.4 s | energy · none · energy-bolt · energy-scorch | shot (historique) | native-plaque · grip/muzzle/support/reload | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-167-dkt-59-misha | DKT-59 Misha · Pistol | box · cased_ballistic (CSV maître) | 6 · [PROPOSÉ] | semi-scatter · 1.7/s | v77-numeric-transfer · 2.6 s | flash · per-shot · none · spark | weapon-shotgun | native-plaque · grip/muzzle/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-168-evi-87-zvezda | EVI-87 Zvezda Plasma Rifle · Energy | cell · plasma_cell (CSV maître) | 36 · [PROPOSÉ] | automatic · 7.8/s | pont natif cell · 2.7 s | energy · none · energy-bolt · energy-scorch | shot (historique) | native-plaque · grip/muzzle/support/reload | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-169-ppz-49-vol | PPZ-49 Vol · SMG | box · cased_ballistic (CSV maître) | 40 · [PROPOSÉ] | automatic · 8.2/s | v77-numeric-transfer · 2.5 s | flash · per-shot · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-170-frontier-revolver | Frontier Revolver · Revolver | cylinder · cased_ballistic (CSV maître) | 6 · [PROPOSÉ] | automatic · 1.2/s | pont natif cylinder · 3.1 s | flash · retained-until-reload · none · spark | weapon-pistol | native-plaque · grip/muzzle/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-190-type-95-combat-pistol | Type 95 Combat Pistol · ballistic | box · [À DÉFINIR] (fiche V188) | 16 · [PROPOSÉ] | automatic · 4/s | v77-numeric-transfer · 2 s | flash · per-shot · none · spark | weapon-pistol | native-plaque · grip/muzzle/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-171-x1-fireball | X1 Fireball · Launcher | box · gel_D17 (CSV maître) | 12 · [PROPOSÉ] | automatic · 1.8/s | v77-numeric-transfer · 3.3 s | flash · none · gel-arc · spark | weapon-m41a-grenade | native-plaque · grip/muzzle/support/reload | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite |
| weapon-172-lem-stg24-storm-rifle | LEM StG24 Storm Rifle · Rifle | box · cased_ballistic (CSV maître) | 36 · [PROPOSÉ] | automatic · 7.8/s | v77-numeric-transfer · 2.5 s | flash · per-shot · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite — Pathogen |
| weapon-173-u1a2-gl-conversion | U1A2 GL Conversion · Grenade launcher | box · grenade_40mm (CSV maître) | 5 · [PROPOSÉ] | single-projectile · 1.6/s | v77-numeric-transfer · 2.8 s | flash · per-shot · rocket-smoke-trail · explosion | weapon-m41a-grenade | native-plaque · grip/muzzle/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite — Pathogen |
| weapon-174-4c2-astra | 4C2 Astra · Rifle | box · cased_ballistic (CSV maître) | 42 · [PROPOSÉ] | burst-3 · 3.125/s | v77-numeric-transfer · 2.7 s | flash · per-shot · none · spark | shot (historique) | native-plaque · grip/muzzle/support/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite — Pathogen |
| weapon-175-2b1-vajra | 2B1 Vajra · Launcher | box · impact_grenade (CSV maître) | 7 · [PROPOSÉ] | single-projectile · 1.2/s | v77-numeric-transfer · 3.9 s | flash · per-shot · rocket-smoke-trail · explosion | weapon-m41a-grenade | native-plaque · grip/muzzle/support/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite — Pathogen |
| weapon-176-6a-jaipur-smg | 6A Jaipur Submachine Gun · SMG | box · flechette (CSV maître) | 44 · [PROPOSÉ] | semi-scatter · 10.5/s | v77-numeric-transfer · 2.3 s | flash · per-shot · none · spark | weapon-shotgun | native-plaque · grip/muzzle/support/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite — Pathogen |
| weapon-177-8a7-dambulla-machine-pistol | 8A7 Dambulla Machine Pistol · Pistol | box · cased_ballistic (CSV maître) | 28 · [PROPOSÉ] | automatic · 9.8/s | v77-numeric-transfer · 2.1 s | flash · per-shot · none · spark | weapon-pistol | native-plaque · grip/muzzle/reload/ejection | non | identité secondaire [À VÉRIFIER] · Aliens: Fireteam Elite — Pathogen |
| weapon-194-hicks-ithaca-37-shotgun | Hicks Ithaca 37 Shotgun · Shotgun · **lot A** | tube · 12 ga shotshell (chambrage de l’arme réelle) [À VÉRIFIER] (fiche V188) | 4 · [PROPOSÉ] | pump-single · 1.5/s | pont natif tube · 2.6 s | flash · pump-cycle · none · spark | weapon-shotgun / weapon-dry-fire | canvas-placeholder `held-weapon-placeholder-shotgun` · grip/muzzle/support/reload/ejection | non | identité citée, sans plaque · Aliens (1986) |
| weapon-195-sevastopol-pump-shotgun | Sevastopol Pump Shotgun · Shotgun · **lot A** | tube · shotshell [À DÉFINIR] (fiche V188) | 4 · [PROPOSÉ] | pump-single · 1.3/s | pont natif tube · 2.8 s | flash · pump-cycle · none · spark | weapon-shotgun / weapon-dry-fire | canvas-placeholder `held-weapon-placeholder-shotgun` · grip/muzzle/support/reload/ejection | non | identité citée, sans plaque · Alien: Isolation |
| weapon-196-sevastopol-flamethrower | Sevastopol Flamethrower · Flamethrower · **lot A** | tank · fuel [À DÉFINIR] (fiche V188) | 80 · [PROPOSÉ] | continuous-stream · 10/s | pont natif tank · 2.4 s | flame · none · flame-stream · burn | weapon-flamethrower | canvas-placeholder `held-weapon-placeholder-flamethrower` · grip/muzzle/support/reload | non | identité citée, sans plaque · Alien: Isolation |
| weapon-197-nostromo-flamethrower | Nostromo Flamethrower · Flamethrower · **lot B** | tank · fuel [À DÉFINIR] (fiche V188) | 60 · [PROPOSÉ] | continuous-stream · 10/s | pont natif tank · 2.6 s | flame · none · flame-stream · burn | weapon-flamethrower | canvas-placeholder `held-weapon-placeholder-flamethrower` · grip/muzzle/support/reload | non | identité citée, plaque provisoire · Alien (1979) |
| weapon-198-nostromo-electric-prod | Nostromo Electric Prod · Melee · **lot B** | none · none [À DÉFINIR] (fiche V188) | 1 · [PROPOSÉ] | stun · 2/s | none · 1 s | none · none · none · melee-contact | shot (historique) | canvas-placeholder `held-weapon-placeholder-prod` · grip/muzzle | non | identité citée, plaque provisoire · Alien (1979) |
| weapon-199-nostromo-laser-pistol | Nostromo Laser Pistol · Pistol · **lot B** | cell · energy cell [À DÉFINIR] (fiche V188) | 12 · [PROPOSÉ] | automatic · 2.2/s | pont natif cell · 2.2 s | energy · none · energy-bolt · energy-scorch | weapon-pistol | canvas-placeholder `held-weapon-placeholder-pistol` · grip/muzzle/reload | non | identité citée, plaque provisoire · Alien (1979) |
| weapon-200-vasquez-sw-model-39 | Vasquez S&W Model 39 · Pistol · **lot B** | box · 9 mm (arme réelle) [À VÉRIFIER] (fiche V188) | 8 · [PROPOSÉ] | automatic · 3.2/s | v77-numeric-transfer · 1.6 s | flash · per-shot · none · spark | weapon-pistol | canvas-placeholder `held-weapon-placeholder-pistol` · grip/muzzle/reload/ejection | non | identité citée, plaque provisoire · Aliens (1986) |
| weapon-201-lacrima-99-shockrifle | Lacrima 99 Shockrifle · Rifle · **lot B** | box · solid slugs (IMFDB) — calibre [À DÉFINIR] (fiche V188) | 30 · [PROPOSÉ] | automatic · 8/s | v77-numeric-transfer · 2.1 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-rifle` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Alien Resurrection (1997) |
| weapon-202-draco-double-burner | Draco Double Burner · Flamethrower · **lot B** | tank · fuel [À DÉFINIR] (fiche V188) | 70 · [PROPOSÉ] | continuous-stream, tir secondaire draco-grenade · 10/s | pont natif tank · 2.6 s | flame · none · flame-stream · burn | weapon-flamethrower | canvas-placeholder `held-weapon-placeholder-flamethrower` · grip/muzzle/support/reload | non | identité citée, plaque provisoire · Alien Resurrection (1997) |
| weapon-203-usm-standard-sidearm | USM Standard Sidearm · Pistol · **lot B** | box · [À DÉFINIR] (fiche V188) | 12 · [PROPOSÉ] | automatic · 3.4/s | v77-numeric-transfer · 1.7 s | flash · per-shot · none · spark | weapon-pistol | canvas-placeholder `held-weapon-placeholder-pistol` · grip/muzzle/reload/ejection | non | identité citée, plaque provisoire · Alien Resurrection (1997) |
| weapon-204-call-zip-gun | Call Zip Gun · Pistol · **lot B** | box · [À DÉFINIR] (fiche V188) | 4 · [PROPOSÉ] | automatic · 2.4/s | v77-numeric-transfer · 1.5 s | flash · per-shot · none · spark | weapon-pistol | canvas-placeholder `held-weapon-placeholder-pistol` · grip/muzzle/reload/ejection | non | identité citée, plaque provisoire · Alien Resurrection (1997) |
| weapon-205-christie-wrist-pistols | Christie Wrist Pistols · Pistol · **lot B** | box · [À DÉFINIR] (fiche V188) | 14 · [PROPOSÉ] | automatic · 4.6/s | v77-numeric-transfer · 1.9 s | flash · per-shot · none · spark | weapon-pistol | canvas-placeholder `held-weapon-placeholder-pistol` · grip/muzzle/reload/ejection | non | identité citée, plaque provisoire · Alien Resurrection (1997) |
| weapon-206-vriess-collapsible-shotgun | Vriess Collapsible Shotgun · Shotgun · **lot B** | box · shotshell [À DÉFINIR] (fiche V188) | 4 · [PROPOSÉ] | semi-scatter · 1.4/s | v77-numeric-transfer · 2.4 s | flash · per-shot · none · spark | weapon-shotgun | canvas-placeholder `held-weapon-placeholder-shotgun` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Alien Resurrection (1997) |
| weapon-207-usm-collapsible-grenade-launcher | USM Collapsible Grenade Launcher · Launcher · **lot B** | box · grenade [À DÉFINIR] (fiche V188) | 4 · [PROPOSÉ] | single-projectile · 1.2/s | v77-numeric-transfer · 3 s | flash · per-shot · rocket-smoke-trail · explosion | weapon-m41a-grenade | canvas-placeholder `held-weapon-placeholder-launcher` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Alien Resurrection (1997) |
| weapon-208-okee-doke-corral-cowboy-pistol | Okee-Doke Corral Cowboy Pistol · Pistol · **lot B** | box · [À DÉFINIR] (fiche V188) | 6 · [PROPOSÉ] | automatic · 2/s | v77-numeric-transfer · 2.2 s | flash · per-shot · none · spark | weapon-pistol | canvas-placeholder `held-weapon-placeholder-pistol` · grip/muzzle/reload/ejection | non | identité citée, plaque provisoire · Alien Resurrection (1997) |
| weapon-209-es-7-supernova-shockgun | ES-7 Supernova Shockgun · Shotgun · **lot B** | cell · charge [À DÉFINIR] (fiche V188) | 8 · [PROPOSÉ] | automatic · 1.6/s | pont natif cell · 2.4 s | energy · none · energy-bolt · energy-scorch | shot (historique) | canvas-placeholder `held-weapon-placeholder-shotgun` · grip/muzzle/support/reload | non | identité citée, plaque provisoire · Prometheus (2012) |
| weapon-210-prometheus-flamethrower | Prometheus Flamethrower · Flamethrower · **lot B** | tank · fuel [À DÉFINIR] (fiche V188) | 60 · [PROPOSÉ] | continuous-stream · 10/s | pont natif tank · 2.5 s | flame · none · flame-stream · burn | weapon-flamethrower | canvas-placeholder `held-weapon-placeholder-flamethrower` · grip/muzzle/support/reload | non | identité citée, plaque provisoire · Prometheus (2012) |
| weapon-211-covenant-rmc-bullpup-rifle | RMC Bullpup Rifle · Rifle · **lot B** | box · [À DÉFINIR] (fiche V188) | 30 · [PROPOSÉ] | automatic · 7.5/s | v77-numeric-transfer · 2.2 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-rifle` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Alien: Covenant (2017) |
| weapon-212-covenant-thales-f90-sl40 | Cole Thales F90 · Rifle · **lot B** | box · 5,56 mm (arme réelle) [À VÉRIFIER] (fiche V188) | 30 · [PROPOSÉ] | automatic, tir secondaire f90-sl40-grenade · 8/s | v77-numeric-transfer · 2.2 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-rifle` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Alien: Covenant (2017) |
| weapon-213-covenant-beretta-92fs | Beretta 92FS Brigadier · Pistol · **lot B** | box · 9x19 mm (IMFDB) (fiche V188) | 15 · [PROPOSÉ] | automatic · 3.6/s | v77-numeric-transfer · 1.7 s | flash · per-shot · none · spark | weapon-pistol | canvas-placeholder `held-weapon-placeholder-pistol` · grip/muzzle/reload/ejection | non | identité citée, plaque provisoire · Alien: Covenant (2017) |
| weapon-214-covenant-remington-870-short | Faris Shortened Remington 870 · Shotgun · **lot B** | tube · shotshell (arme réelle) [À VÉRIFIER] (fiche V188) | 4 · [PROPOSÉ] | pump-single · 1.4/s | pont natif tube · 2.6 s | flash · pump-cycle · none · spark | weapon-shotgun / weapon-dry-fire | canvas-placeholder `held-weapon-placeholder-shotgun` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Alien: Covenant (2017) |
| weapon-215-covenant-security-ar-15 | Covenant Security AR-15 · Rifle · **lot B** | box · [À VÉRIFIER] (fiche V188) | 30 · [PROPOSÉ] | automatic · 8.2/s | v77-numeric-transfer · 2.1 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-rifle` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Alien: Covenant (2017) |
| weapon-217-prodigy-bullpup-rifle | Prodigy Bullpup Rifle · Rifle · **lot B** | box · [À DÉFINIR] (fiche V188) | 40 · [PROPOSÉ] | automatic · 8.5/s | v77-numeric-transfer · 2.2 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-rifle` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Alien: Earth (2025) |
| weapon-218-prodigy-maxim-9-pistol | Prodigy Maxim 9 Pistol · Pistol · **lot B** | box · 9 mm (arme réelle) [À VÉRIFIER] (fiche V188) | 15 · [PROPOSÉ] | automatic · 3.4/s | v77-numeric-transfer · 1.7 s | flash · per-shot · none · spark | weapon-pistol | canvas-placeholder `held-weapon-placeholder-pistol` · grip/muzzle/reload/ejection | non | identité citée, plaque provisoire · Alien: Earth (2025) |
| weapon-219-morrow-kel-tec-ksg | Morrow Kel-Tec KSG · Shotgun · **lot B** | tube · shotshell (arme réelle) [À VÉRIFIER] (fiche V188) | 7 · [PROPOSÉ] | pump-single · 1.5/s | pont natif tube · 2.8 s | flash · pump-cycle · none · spark | weapon-shotgun / weapon-dry-fire | canvas-placeholder `held-weapon-placeholder-shotgun` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Alien: Earth (2025) |
| weapon-220-alien-earth-steyr-aug | Steyr AUG · Rifle · **lot B** | box · [À VÉRIFIER] (fiche V188) | 30 · [PROPOSÉ] | automatic · 8/s | v77-numeric-transfer · 2.1 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-rifle` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Alien: Earth (2025) |
| weapon-221-alien-earth-kriss-vector | KRISS Vector · SMG · **lot B** | box · [À VÉRIFIER] (fiche V188) | 25 · [PROPOSÉ] | automatic · 12/s | v77-numeric-transfer · 2 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-smg` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Alien: Earth (2025) |
| weapon-222-m39-u-submachine-gun | M39-U Submachine Gun · SMG · **lot B** | box · [À DÉFINIR] (fiche V188) | 48 · documenté (liste du jeu) | automatic · 11/s | v77-numeric-transfer · 2 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-smg` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Dark Descent |
| weapon-223-xm99a1-phased-plasma-pulse-rifle | XM99A1 Phased Plasma Pulse Rifle · Energy · **lot B** | cell · plasma [À DÉFINIR] (fiche V188) | 100 · documenté (liste du jeu) | automatic · 5/s | pont natif cell · 3 s | energy · none · energy-bolt · energy-scorch | shot (historique) | canvas-placeholder `held-weapon-placeholder-energy` · grip/muzzle/support/reload | non | identité citée, plaque provisoire · Aliens: Dark Descent |
| weapon-224-m42a3-sniper-rifle | M42A3 Sniper Rifle · Sniper · **lot B** | box · [À DÉFINIR] (fiche V188) | 5 · [PROPOSÉ] | automatic · 0.8/s | v77-numeric-transfer · 3 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-sniper` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Dark Descent |
| weapon-225-vp78-pistol | VP78 Pistol · Pistol · **lot B** | box · 9 mm « squash-head » (liste du jeu) (fiche V188) | 18 · [PROPOSÉ] | burst-3, tir secondaire vp78-single-shot · 2.6/s | v77-numeric-transfer · 1.6 s | flash · per-shot · none · spark | weapon-pistol | canvas-placeholder `held-weapon-placeholder-pistol` · grip/muzzle/reload/ejection | non | identité citée, plaque provisoire · Aliens vs Predator (2010) |
| weapon-226-zx-76-shotgun | ZX-76 Shotgun · Shotgun · **lot B** | box · shotshell [À DÉFINIR] (fiche V188) | 6 · [PROPOSÉ] | semi-scatter, tir secondaire zx76-both-barrels · 1.3/s | v77-numeric-transfer · 3.2 s | flash · per-shot · none · spark | weapon-shotgun | canvas-placeholder `held-weapon-placeholder-shotgun` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens vs Predator (2010) |
| weapon-227-m41a-2-pulse-rifle | M41A/2 Pulse Rifle · Rifle · **lot B** | box · [À DÉFINIR] (fiche V188) | 99 · [PROPOSÉ] | automatic, tir secondaire m41a2-avp2010-grenade · 9/s | v77-numeric-transfer · 1.8 s | flash · none-caseless · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-rifle` · grip/muzzle/support/reload | non | identité citée, plaque provisoire · Aliens vs Predator (2010) |
| weapon-228-m59-b-smartgun | M59/B Smartgun · Heavy · **lot B** | belt · [À DÉFINIR] (fiche V188) | 150 · [PROPOSÉ] | automatic · 10/s | pont natif belt · 3.6 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-heavy` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens vs Predator (2010) |
| weapon-229-m260b-flamethrower | M260B Flamethrower · Flamethrower · **lot B** | tank · fuel [À DÉFINIR] (fiche V188) | 80 · [PROPOSÉ] | continuous-stream · 10/s | pont natif tank · 2.5 s | flame · none · flame-stream · burn | weapon-flamethrower | canvas-placeholder `held-weapon-placeholder-flamethrower` · grip/muzzle/support/reload | non | identité citée, plaque provisoire · Aliens vs Predator (2010) |
| weapon-230-m42c-scoped-rifle | M42C Scoped Rifle · Sniper · **lot B** | box · [À DÉFINIR] (fiche V188) | 6 · [PROPOSÉ] | automatic · 0.9/s | v77-numeric-transfer · 2.8 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-sniper` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens vs Predator (2010) |
| weapon-231-m-4a4-pistol | M-4A4 Pistol · Pistol · **lot B** | box · balles dum-dum ou perforantes (liste du jeu) (fiche V188) | 12 · documenté (liste du jeu) | automatic · 3.4/s | v77-numeric-transfer · 1.6 s | flash · per-shot · none · spark | weapon-pistol | canvas-placeholder `held-weapon-placeholder-pistol` · grip/muzzle/reload/ejection | non | identité citée, plaque provisoire · Aliens versus Predator 2 (2001) |
| weapon-232-m-240a1-flamethrower | M-240A1 Flamethrower · Flamethrower · **lot B** | tank · fuel [À DÉFINIR] (fiche V188) | 80 · [PROPOSÉ] | continuous-stream · 10/s | pont natif tank · 2.4 s | flame · none · flame-stream · burn | weapon-flamethrower | canvas-placeholder `held-weapon-placeholder-flamethrower` · grip/muzzle/support/reload | non | identité citée, plaque provisoire · Aliens versus Predator 2 (2001) |
| weapon-233-wy-102-sniper-rifle | WY-102 Sniper Rifle · Sniper · **lot B** | box · [À DÉFINIR] (fiche V188) | 30 · documenté (liste du jeu) | automatic · 0.9/s | v77-numeric-transfer · 2.8 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-sniper` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens versus Predator 2 (2001) |
| weapon-234-m-92-grenade-launcher | M-92 Grenade Launcher · Launcher · **lot B** | box · grenades (quatre types dans le jeu d’origine) (fiche V188) | 6 · [PROPOSÉ] | single-projectile · 1.3/s | v77-numeric-transfer · 3 s | flash · per-shot · rocket-smoke-trail · explosion | weapon-m41a-grenade | canvas-placeholder `held-weapon-placeholder-launcher` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens versus Predator 2 (2001) |
| weapon-235-m-90-minigun | M-90 Minigun · Heavy · **lot B** | belt · [À DÉFINIR] (fiche V188) | 900 · documenté (liste du jeu) | automatic · 14/s | pont natif belt · 4 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-heavy` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens versus Predator 2 (2001) |
| weapon-236-m41a3-burst-rifle | M41A3 Burst Rifle · Rifle · **lot C** | box · [À DÉFINIR] (fiche V188) | 60 · [PROPOSÉ] | burst-3 · 2.4/s | v77-numeric-transfer · 2.1 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-rifle` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Fireteam Elite |
| weapon-237-l36-halberd | L36 Halberd · Rifle · **lot C** | box · [À DÉFINIR] (fiche V188) | 50 · [PROPOSÉ] | automatic · 10.5/s | v77-numeric-transfer · 2.2 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-rifle` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Fireteam Elite |
| weapon-238-kramer-assault-rifle | Kramer Assault Rifle · Rifle · **lot C** | box · [À DÉFINIR] (fiche V188) | 30 · [PROPOSÉ] | automatic · 6.5/s | v77-numeric-transfer · 2.2 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-rifle` · grip/muzzle/support/reload/ejection | non | nom du suivi seulement, plaque provisoire · Aliens: Fireteam Elite |
| weapon-239-m42a2-scout-rifle | M42A2 Scout Rifle · Sniper · **lot C** | box · [À DÉFINIR] (fiche V188) | 12 · [PROPOSÉ] | automatic · 2.2/s | v77-numeric-transfer · 2.4 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-sniper` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Fireteam Elite |
| weapon-240-twilight-v4-dmr | Twilight V.4 DMR · Sniper · **lot C** | box · [À DÉFINIR] (fiche V188) | 15 · [PROPOSÉ] | automatic · 3/s | v77-numeric-transfer · 2.3 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-sniper` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Fireteam Elite |
| weapon-241-x46-ballista-flechette-rifle | X46 Ballista Flechette Rifle · Rifle · **lot C** | box · fléchettes (nom de l’arme) (fiche V188) | 30 · [PROPOSÉ] | automatic · 5.5/s | v77-numeric-transfer · 2.3 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-rifle` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Fireteam Elite |
| weapon-242-x43-barrage-flechette-smg | X43 Barrage Flechette SMG · SMG · **lot C** | box · fléchettes (guide) (fiche V188) | 50 · [PROPOSÉ] | automatic · 13/s | v77-numeric-transfer · 2 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-smg` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Fireteam Elite |
| weapon-243-dt-57-medved | DT-57 Medved · Shotgun · **lot C** | box · [À DÉFINIR] (fiche V188) | 2 · [PROPOSÉ] | semi-scatter · 1.2/s | v77-numeric-transfer · 2.4 s | flash · per-shot · none · spark | weapon-shotgun | canvas-placeholder `held-weapon-placeholder-shotgun` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Fireteam Elite |
| weapon-244-heirloom-standoff | Heirloom Standoff · Shotgun · **lot C** | tube · shotshell [À DÉFINIR] (fiche V188) | 4 · [PROPOSÉ] | pump-single · 1.4/s | pont natif tube · 2.6 s | flash · pump-cycle · none · spark | weapon-shotgun / weapon-dry-fire | canvas-placeholder `held-weapon-placeholder-shotgun` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Fireteam Elite |
| weapon-245-m37a3-pump-shotgun | M37A3 Pump Shotgun · Shotgun · **lot C** | tube · shotshell [À DÉFINIR] (fiche V188) | 6 · [PROPOSÉ] | pump-single · 1.5/s | pont natif tube · 2.8 s | flash · pump-cycle · none · spark | weapon-shotgun / weapon-dry-fire | canvas-placeholder `held-weapon-placeholder-shotgun` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Fireteam Elite |
| weapon-246-armat-m10-auto-pistol | Armat M10 Auto Pistol · Pistol · **lot C** | box · [À DÉFINIR] (fiche V188) | 24 · [PROPOSÉ] | automatic · 11/s | v77-numeric-transfer · 1.6 s | flash · per-shot · none · spark | weapon-pistol | canvas-placeholder `held-weapon-placeholder-pistol` · grip/muzzle/reload/ejection | non | identité citée, plaque provisoire · Aliens: Fireteam Elite |
| weapon-247-type-78-burst-pistol | Type 78 Burst Pistol · Pistol · **lot C** | box · [À DÉFINIR] (fiche V188) | 21 · [PROPOSÉ] | burst-3 · 2.8/s | v77-numeric-transfer · 1.7 s | flash · per-shot · none · spark | weapon-pistol | canvas-placeholder `held-weapon-placeholder-pistol` · grip/muzzle/reload/ejection | non | identité citée, plaque provisoire · Aliens: Fireteam Elite |
| weapon-248-kramer-50-magnum | Kramer .50 Magnum · Pistol · **lot C** | box · .50 (nom de l’arme) (fiche V188) | 7 · [PROPOSÉ] | automatic · 1.6/s | v77-numeric-transfer · 2 s | flash · per-shot · none · spark | weapon-pistol | canvas-placeholder `held-weapon-placeholder-pistol` · grip/muzzle/reload/ejection | non | identité citée, plaque provisoire · Aliens: Fireteam Elite |
| weapon-249-hyperdyne-twinhammer | Hyperdyne Twinhammer · Pistol · **lot C** | box · [À DÉFINIR] (fiche V188) | 10 · [PROPOSÉ] | automatic · 2.6/s | v77-numeric-transfer · 1.8 s | flash · per-shot · none · spark | weapon-pistol | canvas-placeholder `held-weapon-placeholder-pistol` · grip/muzzle/reload/ejection | non | identité citée, plaque provisoire · Aliens: Fireteam Elite |
| weapon-250-m41e4-heavy-pulse-rifle | M41E4 Heavy Pulse Rifle · Heavy · **lot C** | box · [À DÉFINIR] (fiche V188) | 120 · [PROPOSÉ] | automatic · 9/s | v77-numeric-transfer · 3.4 s | flash · none-caseless · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-heavy` · grip/muzzle/support/reload | non | nom du suivi seulement, plaque provisoire · Aliens: Fireteam Elite |
| weapon-251-m95-grenade-launcher | M95 Grenade Launcher · Launcher · **lot C** | box · grenades à retardement (guide) (fiche V188) | 6 · [PROPOSÉ] | single-projectile · 1.3/s | v77-numeric-transfer · 3 s | flash · per-shot · rocket-smoke-trail · explosion | weapon-m41a-grenade | canvas-placeholder `held-weapon-placeholder-launcher` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Fireteam Elite |
| weapon-252-m4ra-battle-rifle | M4RA Battle Rifle · Rifle · **lot C** | box · [À DÉFINIR] (fiche V188) | 15 · documenté (source citée au registre) | automatic · 3.4/s | v77-numeric-transfer · 2.4 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-rifle` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Colonial Marines |
| weapon-253-nsg-23-assault-rifle | NSG 23 Assault Rifle · Rifle · **lot C** | box · [À DÉFINIR] (fiche V188) | 30 · documenté (source citée au registre) | automatic · 8/s | v77-numeric-transfer · 2.1 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-rifle` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Colonial Marines |
| weapon-254-mk221-tactical-shotgun | MK221 Tactical Shotgun · Shotgun · **lot C** | box · shotshell [À DÉFINIR] (fiche V188) | 8 · [PROPOSÉ] | semi-scatter · 2.2/s | v77-numeric-transfer · 2.6 s | flash · per-shot · none · spark | weapon-shotgun | canvas-placeholder `held-weapon-placeholder-shotgun` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Colonial Marines |
| weapon-255-88-mod-4-combat-pistol | 88 Mod 4 Combat Pistol · Pistol · **lot C** | box · [À DÉFINIR] (fiche V188) | 27 · documenté (source citée au registre) | automatic · 4.4/s | v77-numeric-transfer · 1.7 s | flash · per-shot · none · spark | weapon-pistol | canvas-placeholder `held-weapon-placeholder-pistol` · grip/muzzle/reload/ejection | non | identité citée, plaque provisoire · Aliens: Colonial Marines |
| weapon-257-id23-incineration-unit | ID23 Incineration Unit · Flamethrower · **lot C** | tank · fuel [À DÉFINIR] (fiche V188) | 70 · [PROPOSÉ] | continuous-stream · 10/s | pont natif tank · 2.5 s | flame · none · flame-stream · burn | weapon-flamethrower | canvas-placeholder `held-weapon-placeholder-flamethrower` · grip/muzzle/support/reload | non | nom du suivi seulement, plaque provisoire · Aliens: Colonial Marines |
| weapon-258-p9-sonic-harpoon-artillery | P9 Sonic Harpoon Artillery · Launcher · **lot C** | box · [À DÉFINIR] (fiche V188) | 5 · [PROPOSÉ] | single-projectile · 1/s | v77-numeric-transfer · 3 s | flash · per-shot · rocket-smoke-trail · explosion | weapon-m41a-grenade | canvas-placeholder `held-weapon-placeholder-launcher` · grip/muzzle/support/reload/ejection | non | nom du suivi seulement, plaque provisoire · Aliens: Colonial Marines |
| weapon-259-xm99a-phased-plasma-pulse-rifle | XM99A Phased Plasma Pulse Rifle · Energy · **lot C** | cell · plasma [À DÉFINIR] (fiche V188) | 20 · [PROPOSÉ] | automatic · 0.9/s | pont natif cell · 3 s | energy · none · energy-bolt · energy-scorch | shot (historique) | canvas-placeholder `held-weapon-placeholder-energy` · grip/muzzle/support/reload | non | nom du suivi seulement, plaque provisoire · Aliens: Colonial Marines |
| weapon-260-m20-claymore-mine | M20 Claymore Mine · Thrown device · **lot C** | carried · mines portées (fiche V188) | 2 · [PROPOSÉ] | grenade · 0.8/s | aucun (engins portés) | flash · per-shot · none · explosion | shot (historique) | canvas-placeholder `held-weapon-placeholder-device` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Colonial Marines |
| weapon-261-hicks-shotgun-legendary | Hicks' Shotgun · Shotgun · **lot C** | tube · shotshell [À DÉFINIR] (fiche V188) | 4 · [PROPOSÉ] | pump-single · 1.5/s | pont natif tube · 2.6 s | flash · pump-cycle · none · spark | weapon-shotgun / weapon-dry-fire | canvas-placeholder `held-weapon-placeholder-shotgun` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Colonial Marines |
| weapon-262-hudson-pulse-rifle-legendary | Hudson's Pulse Rifle · Rifle · **lot C** | box · [À DÉFINIR] (fiche V188) | 99 · [PROPOSÉ] | automatic · 8/s | v77-numeric-transfer · 2 s | flash · none-caseless · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-rifle` · grip/muzzle/support/reload | non | identité citée, plaque provisoire · Aliens: Colonial Marines |
| weapon-263-vasquez-smartgun-legendary | Vasquez's Smartgun · Heavy · **lot C** | belt · [À DÉFINIR] (fiche V188) | 200 · [PROPOSÉ] | automatic · 9.5/s | pont natif belt · 3.6 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-heavy` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Colonial Marines |
| weapon-264-gorman-pistol-legendary | Gorman's Pistol · Pistol · **lot C** | box · 9 mm (VP70 réel) [À VÉRIFIER] (fiche V188) | 18 · [PROPOSÉ] | automatic · 3.4/s | v77-numeric-transfer · 1.7 s | flash · per-shot · none · spark | weapon-pistol | canvas-placeholder `held-weapon-placeholder-pistol` · grip/muzzle/reload/ejection | non | identité citée, plaque provisoire · Aliens: Colonial Marines |
| weapon-265-frost-flamethrower-legendary | Frost's Flamethrower · Flamethrower · **lot C** | tank · fuel [À DÉFINIR] (fiche V188) | 80 · [PROPOSÉ] | continuous-stream · 10/s | pont natif tank · 2.4 s | flame · none · flame-stream · burn | weapon-flamethrower | canvas-placeholder `held-weapon-placeholder-flamethrower` · grip/muzzle/support/reload | non | identité citée, plaque provisoire · Aliens: Colonial Marines |
| weapon-266-ripley-m41a-m240-combination | Ripley M41A + M240 Combination · Rifle · **lot C** | box · 10 × 24 mm sans étui (M41A) ; carburant (M240) (fiche V188) | 99 · [PROPOSÉ] | automatic, tir secondaire ripley-m240-flame · 7.7/s | v77-numeric-transfer · 2.4 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-rifle` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens (1986) |
| weapon-267-l56a3-smartgun | L56A3 Smartgun · Heavy · **lot C** | belt · [À DÉFINIR] (fiche V188) | 180 · [PROPOSÉ] | automatic · 10/s | pont natif belt · 3.6 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-heavy` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Fireteam Elite 2 |
| weapon-268-m12a1-rocket-launcher | M12A1 Rocket Launcher · Launcher · **lot C** | single · roquette [À DÉFINIR] (fiche V188) | 1 · [PROPOSÉ] | single-projectile · 0.7/s | pont natif single · 3.2 s | flash · none · rocket-smoke-trail · explosion | weapon-m41a-grenade | canvas-placeholder `held-weapon-placeholder-launcher` · grip/muzzle/support/reload | non | identité citée, plaque provisoire · Aliens: Fireteam Elite 2 |
| weapon-269-bd-48-daittyo-heavy-rifle | BD-48 Daittyo Heavy Rifle · Heavy · **lot C** | box · [À DÉFINIR] (fiche V188) | 200 · documenté (source citée au registre) | automatic · 9/s | v77-numeric-transfer · 3.4 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-heavy` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Fireteam Elite 2 |
| weapon-270-hnt-1-el-alamein-revolver-rifle | HNT-1 El Alamein Revolver Rifle · Sniper · **lot C** | cylinder · [À DÉFINIR] (fiche V188) | 6 · [PROPOSÉ] | automatic · 1.4/s | pont natif cylinder · 2.8 s | flash · retained-until-reload · none · spark | weapon-pistol | canvas-placeholder `held-weapon-placeholder-sniper` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Fireteam Elite 2 |
| weapon-271-bd-03-djinn-personal-railgun | BD-03 Djinn Personal Railgun · Sniper · **lot C** | cell · charge [À DÉFINIR] (fiche V188) | 5 · [PROPOSÉ] | automatic · 0.7/s | pont natif cell · 3 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-sniper` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Fireteam Elite 2 |
| weapon-272-type-111-directed-particle-emitter | Type 111 Directed Particle Emitter · Energy · **lot C** | cell · cellule [À DÉFINIR] (fiche V188) | 60 · [PROPOSÉ] | automatic · 6/s | pont natif cell · 3 s | energy · none · energy-bolt · energy-scorch | shot (historique) | canvas-placeholder `held-weapon-placeholder-energy` · grip/muzzle/support/reload | non | identité citée, plaque provisoire · Aliens: Fireteam Elite 2 |
| weapon-273-eds-93-zadak-plasma-discharger-mk2 | EDS-93 Zadak Plasma Discharger Mk.2 · Energy · **lot C** | cell · plasma [À DÉFINIR] (fiche V188) | 10 · [PROPOSÉ] | automatic · 1.6/s | pont natif cell · 2.6 s | energy · none · energy-bolt · energy-scorch | shot (historique) | canvas-placeholder `held-weapon-placeholder-energy` · grip/muzzle/support/reload | non | identité citée, plaque provisoire · Aliens: Fireteam Elite 2 |
| weapon-274-smb-94-zephyr-plasma-emitter | SMB-94 Zephyr Plasma Emitter · Energy · **lot C** | cell · plasma [À DÉFINIR] (fiche V188) | 120 · [PROPOSÉ] | automatic · 9/s | pont natif cell · 3.4 s | energy · none · energy-bolt · energy-scorch | shot (historique) | canvas-placeholder `held-weapon-placeholder-energy` · grip/muzzle/support/reload | non | identité citée, plaque provisoire · Aliens: Fireteam Elite 2 |
| weapon-275-type-21-tactical-shotgun-mk2 | Type 21 Tactical Shotgun Mk.2 · Shotgun · **lot C** | box · shotshell [À DÉFINIR] (fiche V188) | 8 · [PROPOSÉ] | semi-scatter · 2.4/s | v77-numeric-transfer · 2.2 s | flash · per-shot · none · spark | weapon-shotgun | canvas-placeholder `held-weapon-placeholder-shotgun` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Fireteam Elite 2 |
| weapon-276-bd-55-jokkh-burst-shotgun | BD-55 Jokkh Burst Shotgun · Shotgun · **lot C** | box · shotshell [À DÉFINIR] (fiche V188) | 9 · [PROPOSÉ] | semi-scatter · 2.6/s | v77-numeric-transfer · 2.4 s | flash · per-shot · none · spark | weapon-shotgun | canvas-placeholder `held-weapon-placeholder-shotgun` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Fireteam Elite 2 |
| weapon-277-type-200-cryo-gun | Type 200 Cryo Gun · Energy · **lot C** | tank · agent cryogénique [À DÉFINIR] (fiche V188) | 60 · [PROPOSÉ] | automatic · 5/s | pont natif tank · 2.6 s | none · none · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-energy` · grip/muzzle/support/reload | non | nom du suivi seulement, plaque provisoire · Aliens: Fireteam Elite 2 |
| weapon-278-f44ar-pulse-rifle | F44AR Pulse Rifle · Rifle · **lot C** | box · [À DÉFINIR] (fiche V188) | 60 · [PROPOSÉ] | automatic · 8.5/s | v77-numeric-transfer · 2.2 s | flash · none-caseless · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-rifle` · grip/muzzle/support/reload | non | nom du suivi seulement, plaque provisoire · Aliens: Fireteam Elite 2 |
| weapon-279-bd-16-begho | BD-16 Begho · Rifle · **lot C** | box · [À DÉFINIR] (fiche V188) | 40 · [PROPOSÉ] | automatic · 7.5/s | v77-numeric-transfer · 2.2 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-rifle` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Fireteam Elite 2 |
| weapon-280-ripley-hive-exterminator-rifle | Ripley's Hive Exterminator Rifle · Rifle · **lot C** | box · [À DÉFINIR] (fiche V188) | 60 · [PROPOSÉ] | automatic · 7.7/s | v77-numeric-transfer · 2.2 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-rifle` · grip/muzzle/support/reload/ejection | non | nom du suivi seulement, plaque provisoire · Aliens: Fireteam Elite 2 |
| weapon-281-rain-jacksons-star-pulse-rifle | Rain's Jackson's Star Pulse Rifle · Rifle · **lot C** | box · [À DÉFINIR] (fiche V188) | 60 · [PROPOSÉ] | automatic · 8.5/s | v77-numeric-transfer · 2.2 s | flash · none-caseless · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-rifle` · grip/muzzle/support/reload | non | nom du suivi seulement, plaque provisoire · Aliens: Fireteam Elite 2 |
| weapon-282-mondo-heat-9000 | Mondo Heat 9000 · Flamethrower · **lot C** | tank · fuel [À DÉFINIR] (fiche V188) | 90 · [PROPOSÉ] | continuous-stream · 10/s | pont natif tank · 2.8 s | flame · none · flame-stream · burn | weapon-flamethrower | canvas-placeholder `held-weapon-placeholder-flamethrower` · grip/muzzle/support/reload | non | nom du suivi seulement, plaque provisoire · Aliens: Fireteam Elite 2 |
| weapon-283-m56a2-smart-gun | M56A2 Smart Gun · Heavy · **lot C** | belt · [À DÉFINIR] (fiche V188) | 200 · [PROPOSÉ] | automatic · 9.5/s | pont natif belt · 3.6 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-heavy` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Alien RPG |
| weapon-284-vp-70ma6-pistol | VP-70MA6 Pistol · Pistol · **lot C** | box · [À DÉFINIR] (fiche V188) | 18 · [PROPOSÉ] | automatic · 3.6/s | v77-numeric-transfer · 1.7 s | flash · per-shot · none · spark | weapon-pistol | canvas-placeholder `held-weapon-placeholder-pistol` · grip/muzzle/reload/ejection | non | nom du suivi seulement, plaque provisoire · Alien RPG |
| weapon-285-g2-electroshock-grenade | G2 Electroshock Grenade · Thrown device · **lot C** | carried · grenades portées (fiche V188) | 3 · [PROPOSÉ] | grenade · 0.9/s | aucun (engins portés) | flash · per-shot · none · explosion | shot (historique) | canvas-placeholder `held-weapon-placeholder-device` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Alien RPG |
| weapon-286-u4-firebomb | U4 Firebomb · Thrown device · **lot C** | carried · bombes portées (fiche V188) | 2 · [PROPOSÉ] | grenade · 0.8/s | aucun (engins portés) | flash · per-shot · none · explosion | shot (historique) | canvas-placeholder `held-weapon-placeholder-device` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Alien RPG |
| weapon-287-asso-400-harpoon-grappling-gun | ASSO-400 Harpoon Grappling Gun · Rifle · **lot C** | box · harpon [À DÉFINIR] (fiche V188) | 1 · [PROPOSÉ] | automatic · 0.8/s | v77-numeric-transfer · 2.4 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-rifle` · grip/muzzle/support/reload/ejection | non | nom du suivi seulement, plaque provisoire · Alien RPG |
| weapon-288-sevastopol-molotov | Sevastopol Molotov · Thrown device · **lot C** | carried · cocktails portés (fiche V188) | 3 · [PROPOSÉ] | grenade · 0.9/s | aucun (engins portés) | flash · per-shot · none · explosion | shot (historique) | canvas-placeholder `held-weapon-placeholder-device` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Alien: Isolation |
| weapon-289-sevastopol-pipe-bomb | Sevastopol Pipe Bomb · Thrown device · **lot C** | carried · bombes portées (fiche V188) | 2 · [PROPOSÉ] | grenade · 0.8/s | aucun (engins portés) | flash · per-shot · none · explosion | shot (historique) | canvas-placeholder `held-weapon-placeholder-device` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Alien: Isolation |
| weapon-290-sevastopol-emp-mine | Sevastopol EMP Mine · Thrown device · **lot C** | carried · engins portés (fiche V188) | 2 · [PROPOSÉ] | grenade · 0.8/s | aucun (engins portés) | flash · per-shot · none · explosion | shot (historique) | canvas-placeholder `held-weapon-placeholder-device` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Alien: Isolation |
| weapon-291-sevastopol-flashbang | Sevastopol Flashbang · Thrown device · **lot C** | carried · grenades portées (fiche V188) | 3 · [PROPOSÉ] | grenade · 0.9/s | aucun (engins portés) | flash · per-shot · none · explosion | shot (historique) | canvas-placeholder `held-weapon-placeholder-device` · grip/muzzle/support/reload/ejection | non | nom du suivi seulement, plaque provisoire · Alien: Isolation |
| weapon-292-lacrima-a20-carbine | Lacrima A20 Carbine · Rifle · **lot C** | box · munition à étui standard (liste du jeu) (fiche V188) | 20 · [PROPOSÉ] | automatic · 4/s | v77-numeric-transfer · 2 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-rifle` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Dark Descent |
| weapon-293-gem-80-mine | GEM-80 Mine · Thrown device · **lot C** | carried · mines portées (fiche V188) | 2 · [PROPOSÉ] | grenade · 0.8/s | aucun (engins portés) | flash · per-shot · none · explosion | shot (historique) | canvas-placeholder `held-weapon-placeholder-device` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Aliens: Dark Descent |
| weapon-294-mp9-submachine-gun | MP9 Submachine Gun · SMG · **lot C** | box · [À DÉFINIR] (fiche V188) | 30 · [PROPOSÉ] | automatic · 11/s | v77-numeric-transfer · 1.9 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-smg` · grip/muzzle/support/reload/ejection | non | nom du suivi seulement, plaque provisoire · Aliens versus Predator: Extinction |
| weapon-295-electroshock-missile-battery | Electroshock Missile Battery · Launcher · **lot C** | box · missiles [À DÉFINIR] (fiche V188) | 4 · [PROPOSÉ] | single-projectile · 1.1/s | v77-numeric-transfer · 3.2 s | flash · per-shot · rocket-smoke-trail · explosion | weapon-m41a-grenade | canvas-placeholder `held-weapon-placeholder-launcher` · grip/muzzle/support/reload/ejection | non | nom du suivi seulement, plaque provisoire · Aliens versus Predator: Extinction |
| weapon-297-taser-web-rifle | Taser Web Rifle · Energy · **lot C** | cell · charge [À DÉFINIR] (fiche V188) | 6 · [PROPOSÉ] | automatic · 1.4/s | pont natif cell · 2.4 s | energy · none · energy-bolt · energy-scorch | shot (historique) | canvas-placeholder `held-weapon-placeholder-energy` · grip/muzzle/support/reload | non | identité citée, plaque provisoire · Aliens: Rogue (comics) |
| weapon-298-sound-cannon | Sound Cannon · Energy · **lot C** | cell · cellule [À DÉFINIR] (fiche V188) | 40 · [PROPOSÉ] | automatic · 5/s | pont natif cell · 2.8 s | energy · none · energy-bolt · energy-scorch | shot (historique) | canvas-placeholder `held-weapon-placeholder-energy` · grip/muzzle/support/reload | non | identité citée, plaque provisoire · Aliens: Rogue (comics) |
| weapon-299-comic-marine-sidearm | Unidentified Comic Marine Sidearm · Pistol · **lot C** | box · [À DÉFINIR] (fiche V188) | 12 · [PROPOSÉ] | automatic · 3.4/s | v77-numeric-transfer · 1.7 s | flash · per-shot · none · spark | weapon-pistol | canvas-placeholder `held-weapon-placeholder-pistol` · grip/muzzle/reload/ejection | non | nom du suivi seulement, plaque provisoire · Comics Dark Horse / Marvel |
| weapon-300-novel-security-firearm | Unidentified Novel Security Firearm · Rifle · **lot C** | box · [À DÉFINIR] (fiche V188) | 30 · [PROPOSÉ] | automatic · 7/s | v77-numeric-transfer · 2.2 s | flash · per-shot · none · spark | shot (historique) | canvas-placeholder `held-weapon-placeholder-rifle` · grip/muzzle/support/reload/ejection | non | nom du suivi seulement, plaque provisoire · Aliens novels |
| weapon-301-charge-thumper | Charge Thumper · Launcher · **lot C** | box · charges de minage (« charge-thumper bolts ») (fiche V188) | 4 · [PROPOSÉ] | single-projectile · 1/s | v77-numeric-transfer · 3 s | flash · per-shot · rocket-smoke-trail · explosion | weapon-m41a-grenade | canvas-placeholder `held-weapon-placeholder-launcher` · grip/muzzle/support/reload/ejection | non | identité citée, plaque provisoire · Alien: Out of the Shadows (novel) |

## Inventaire — armes de la franchise absentes du catalogue

Source : index de recherche V171 (129 dossiers, `src/weapon-research-index-v171.js`,
issu de `docs/arsenal/data/tantalus_weapon_evidence_backlog_v170.csv`). Une flèche
indique une promotion V188 en catalogue (plaque provisoire dessinée : lots A, B et C) ; « ≈ » un nom identique
à une arme existante (rapprochement à vérifier, pas une preuve).

| Œuvre | Dossiers | Statut V188 |
| --- | --- | --- |
| Alien Resurrection (1997) | Lacrima 99 Shockrifle → **weapon-201-lacrima-99-shockrifle** [P2] ; Draco Double Burner → **weapon-202-draco-double-burner** [P2] ; USM Standard Sidearm → **weapon-203-usm-standard-sidearm** [P2] ; Call Zip Gun → **weapon-204-call-zip-gun** [P2] ; Christie wrist-mounted pistols → **weapon-205-christie-wrist-pistols** [P2] ; Vriess collapsible shotgun → **weapon-206-vriess-collapsible-shotgun** [P2] ; USM collapsible grenade launcher → **weapon-207-usm-collapsible-grenade-launcher** [P2] ; Okee-Doke Corral Cowboy Pistol → **weapon-208-okee-doke-corral-cowboy-pistol** [P2] ; Lacrima 99 bayonet assembly [P2] | promotion partielle, plaque provisoire |
| Alien RPG / Colonial Marines | M56A2 Smartgun → **weapon-283-m56a2-smart-gun** [P2] ; VP-70MA6 Pistol → **weapon-284-vp-70ma6-pistol** [P2] ; G2 Electroshock Grenade → **weapon-285-g2-electroshock-grenade** [P2] ; U4 Firebomb → **weapon-286-u4-firebomb** [P2] ; ASSO-400 Harpoon Grappling Gun → **weapon-287-asso-400-harpoon-grappling-gun** [P2] | promu, plaque provisoire |
| Alien: Covenant (2017) | RMC F903WE Assault Rifle → **weapon-211-covenant-rmc-bullpup-rifle** [P2] ; CR-553 Carbine [P2] ; M4-AR 556-45 → **weapon-215-covenant-security-ar-15** [P2] ; Beretta 92FS → **weapon-213-covenant-beretta-92fs** [P2] ; Alien Covenant emergency axe [P2] | promotion partielle, plaque provisoire |
| Alien: Earth (2025) | Unknown security carbine — Alien Earth → **weapon-217-prodigy-bullpup-rifle** [P2] | promu, plaque provisoire |
| Alien: Isolation | DV-303 Bolt Gun [P0] ; Model 37-12 Gauge Pump Action → **weapon-195-sevastopol-pump-shotgun** [P0] ; Sevastopol Flamethrower → **weapon-196-sevastopol-flamethrower** [P0] ; Molotov (Sevastopol) → **weapon-288-sevastopol-molotov** [P2] ; Pipe Bomb (Sevastopol) → **weapon-289-sevastopol-pipe-bomb** [P2] ; EMP Mine (Sevastopol) → **weapon-290-sevastopol-emp-mine** [P2] ; Flashbang (Sevastopol) → **weapon-291-sevastopol-flashbang** [P2] | promotion partielle, plaque provisoire |
| Aliens (1986) | U1 Grenade Launcher (tir secondaire natif de weapon-001, lot C) [P1] ; Ripley improvised M41A + M240 → **weapon-266-ripley-m41a-m240-combination** [P1] ; Hicks Ithaca 37 shotgun → **weapon-194-hicks-ithaca-37-shotgun** [P1] ; Vasquez service pistol → **weapon-200-vasquez-sw-model-39** [P1] | promu, plaque provisoire |
| Aliens novels | Unidentified novel security firearm → **weapon-300-novel-security-firearm** [P2] | promu, plaque provisoire |
| Aliens versus Predator 2 (2001) | M4A4 Pistol → **weapon-231-m-4a4-pistol** [P2] ; M240A1 Flamethrower → **weapon-232-m-240a1-flamethrower** [P2] ; WY-102 Sniper Rifle → **weapon-233-wy-102-sniper-rifle** [P2] ; M92 Grenade Launcher → **weapon-234-m-92-grenade-launcher** [P2] ; M90 Minigun → **weapon-235-m-90-minigun** [P2] ; Speargun (AVP2) [P2] ; Netgun (AVP2) [P2] ; Plasma Pistol (AVP2) [P2] | promotion partielle, plaque provisoire |
| Aliens versus Predator: Extinction | Predator Plasma Glaive [P2] ; Predator Plasma Scythe [P2] ; Predator Blazer [P2] ; Predator Pred-Gun [P2] ; Predator AURORA Weapon [P2] ; Predator Fireliner [P2] ; Electroshock Missile Battery → **weapon-295-electroshock-missile-battery** [P2] ; MP9 Submachine Gun → **weapon-294-mp9-submachine-gun** [P2] | promotion partielle, plaque provisoire |
| Aliens vs Predator (2010) | M41A/2 Pulse Rifle (AVP2010) → **weapon-227-m41a-2-pulse-rifle** [P2] ; VP78 Pistol → **weapon-225-vp78-pistol** [P2] ; ZX-76 Shotgun → **weapon-226-zx-76-shotgun** [P2] ; M59/B Smartgun → **weapon-228-m59-b-smartgun** [P2] ; M260B Flamethrower → **weapon-229-m260b-flamethrower** [P2] ; M42C Scoped Rifle → **weapon-230-m42c-scoped-rifle** [P2] | promu, plaque provisoire |
| Aliens: Colonial Marines | M4RA Battle Rifle → **weapon-252-m4ra-battle-rifle** [P2] ; NSG 23 Assault Rifle → **weapon-253-nsg-23-assault-rifle** [P2] ; MK221 Tactical Shotgun → **weapon-254-mk221-tactical-shotgun** [P2] ; 88 Mod 4 Combat Pistol → **weapon-255-88-mod-4-combat-pistol** [P2] ; ID23 Incineration Unit → **weapon-257-id23-incineration-unit** [P2] ; P9 Sonic Harpoon Artillery → **weapon-258-p9-sonic-harpoon-artillery** [P2] ; XM99A Phased Plasma Pulse Rifle → **weapon-259-xm99a-phased-plasma-pulse-rifle** [P2] ; M20 Claymore Mine → **weapon-260-m20-claymore-mine** [P2] | promu, plaque provisoire |
| Aliens: Colonial Marines — DLC | Hicks' Shotgun (legendary) → **weapon-261-hicks-shotgun-legendary** [P2] ; Hudson's Pulse Rifle (legendary) → **weapon-262-hudson-pulse-rifle-legendary** [P2] ; Vasquez's Smartgun (legendary) → **weapon-263-vasquez-smartgun-legendary** [P2] ; Gorman's Pistol (legendary) → **weapon-264-gorman-pistol-legendary** [P2] ; Frost's Flamethrower (legendary) → **weapon-265-frost-flamethrower-legendary** [P2] ; Ripley's M41A/M240 combo (DLC) (= **weapon-266-ripley-m41a-m240-combination**) [P2] | promu, plaque provisoire |
| Aliens: Dark Descent | M41AE3 Heavy Pulse Rifle [P2] ; M39-U Submachine Gun → **weapon-222-m39-u-submachine-gun** [P2] ; XM99A1 Phased Plasma Pulse Rifle → **weapon-223-xm99a1-phased-plasma-pulse-rifle** [P2] ; Lacrima A20 Carbine → **weapon-292-lacrima-a20-carbine** [P2] | promotion partielle, plaque provisoire |
| Aliens: Fireteam Elite | M41A3 Burst Rifle → **weapon-236-m41a3-burst-rifle** [P1] ; L36 Halberd → **weapon-237-l36-halberd** [P1] ; Kramer Assault Rifle → **weapon-238-kramer-assault-rifle** [P1] ; M42A2 Scout Rifle → **weapon-239-m42a2-scout-rifle** [P1] ; Twilight V.4 DMR → **weapon-240-twilight-v4-dmr** [P1] ; M42A3 Sniper Rifle → **weapon-224-m42a3-sniper-rifle** [P1] ; X46 Ballista Flechette Rifle → **weapon-241-x46-ballista-flechette-rifle** [P1] ; X43 Barrage Flechette SMG → **weapon-242-x43-barrage-flechette-smg** [P1] ; DT-57 Medved → **weapon-243-dt-57-medved** [P1] ; Heirloom Standoff → **weapon-244-heirloom-standoff** [P1] ; M37A3 Pump Shotgun → **weapon-245-m37a3-pump-shotgun** [P1] ; Armat M10 Auto Pistol → **weapon-246-armat-m10-auto-pistol** [P1] ; Type 78 Burst Pistol → **weapon-247-type-78-burst-pistol** [P1] ; Kramer .50 Magnum → **weapon-248-kramer-50-magnum** [P1] ; Hyperdyne Twinhammer → **weapon-249-hyperdyne-twinhammer** [P1] ; Type 95 Combat Pistol (≈ weapon-190-type-95-combat-pistol) [P1] ; M41E4 Heavy Pulse Rifle → **weapon-250-m41e4-heavy-pulse-rifle** [P0] ; M95 Grenade Launcher → **weapon-251-m95-grenade-launcher** [P1] | promu, plaque provisoire |
| Aliens: Fireteam Elite 2 — DLC/bonus | Ripley's Hive Exterminator Rifle → **weapon-280-ripley-hive-exterminator-rifle** [P1] ; Rain's Jackson's Star Pulse Rifle → **weapon-281-rain-jacksons-star-pulse-rifle** [P1] | promu, plaque provisoire |
| Aliens: Fireteam Elite 2 — Patch 2026 | Mondo Heat 9000 → **weapon-282-mondo-heat-9000** [P0] | promu, plaque provisoire |
| Aliens: Fireteam Elite 2 (2026) | L56A3 Smartgun → **weapon-267-l56a3-smartgun** [P0] ; M12A1 Rocket Launcher → **weapon-268-m12a1-rocket-launcher** [P0] ; DB-48 Daittyo Heavy Rifle → **weapon-269-bd-48-daittyo-heavy-rifle** [P0] ; HNT-1 El Alamein Revolver Rifle → **weapon-270-hnt-1-el-alamein-revolver-rifle** [P0] ; BD-03 Djinn Personal Railgun → **weapon-271-bd-03-djinn-personal-railgun** [P0] ; Type 111 Directed Particle Emitter → **weapon-272-type-111-directed-particle-emitter** [P0] ; EDS-93 Zadak Plasma Discharger Mk.2 → **weapon-273-eds-93-zadak-plasma-discharger-mk2** [P0] ; SMB-94 Zephyr Plasma Emitter → **weapon-274-smb-94-zephyr-plasma-emitter** [P0] ; Type 21 Tactical Shotgun Mk.2 → **weapon-275-type-21-tactical-shotgun-mk2** [P0] ; BD-55 Jokkh Burst Shotgun → **weapon-276-bd-55-jokkh-burst-shotgun** [P1] ; Type 200 Cryo Gun → **weapon-277-type-200-cryo-gun** [P1] ; F44AR Pulse Rifle → **weapon-278-f44ar-pulse-rifle** [P1] ; BD-16 Begho → **weapon-279-bd-16-begho** [P1] | promu, plaque provisoire |
| AliensRL | M4A5 Compact Pistol [P2] ; MK88 Combat Pistol [P2] ; M3A Submachine Gun [P2] ; M12 Beretta SMG [P2] | RESEARCH_ONLY |
| AVP (2004) | Predator Shuriken [P2] | RESEARCH_ONLY |
| AVP: Requiem (2007) | Predator Remote Mines [P2] ; Predator Plasma Pistol (Wolf) [P2] ; Predator Whip (Wolf) [P2] | RESEARCH_ONLY |
| AVP2: Primal Hunt | Energy Flechette (Primal Hunt) [P2] | RESEARCH_ONLY |
| Comics Dark Horse / Marvel | Unidentified comic marine sidearm → **weapon-299-comic-marine-sidearm** [P2] | promu, plaque provisoire |
| Predator (1987) | Shoulder Plasmacaster [P2] | RESEARCH_ONLY |
| Predator 2 (1990) | Predator Wristgun [P2] ; Predator Speargun [P2] ; Predator Netgun [P2] ; Predator Sword [P2] | RESEARCH_ONLY |
| Predators (2010) | Predator Axe [P2] | RESEARCH_ONLY |
| Prey (2022) | Predator Wrist Shield [P2] ; Predator Bow / Bolt Caster [P2] ; Predator Laser Discs [P2] | RESEARCH_ONLY |
| Prometheus (2012) | ES-7 Supernova Shockgun → **weapon-209-es-7-supernova-shockgun** [P2] ; Flammenwerfer 3 → **weapon-210-prometheus-flamethrower** [P2] | promu, plaque provisoire |
| The Predator (2018) | Predator Kujhad [P2] ; Predator Killer Suit [P2] | RESEARCH_ONLY |

Dossiers d’identification V170 (non achetables) :

| Dossier | Titre | Œuvre | Alimentation | Comparaison |
| --- | --- | --- | --- | --- |
| proposed-db-48-daittyo-heavy-rifle | DB-48 Daittyo Heavy Rifle | Aliens: Fireteam Elite 2 | unverified | — |
| proposed-l56a3-smartgun | L56A3 Smartgun | Aliens: Fireteam Elite 2 | belt-unverified | — |
| comparison-m41a2-afe2 | M41A2 Pulse Rifle — AFE2 appearance | Aliens: Fireteam Elite 2 | box-unverified | weapon-002-m41a2-pulse-rifle |
| proposed-hnt-1-el-alamein-revolver-rifle | HNT-1 El Alamein Revolver Rifle | Aliens: Fireteam Elite 2 | cylinder-unverified | — |
| proposed-bd-03-djinn-personal-railgun | BD-03 Djinn Personal Railgun | Aliens: Fireteam Elite 2 | charge-unverified | — |
| proposed-type-111-directed-particle-emitter | Type 111 Directed Particle Emitter | Aliens: Fireteam Elite 2 | cell-unverified | — |
| proposed-eds-93-zadak-plasma-discharger-mk-2 | EDS-93 Zadak Plasma Discharger Mk.2 | Aliens: Fireteam Elite 2 | cell-unverified | — |
| proposed-smb-94-zephyr-plasma-emitter | SMB-94 Zephyr Plasma Emitter | Aliens: Fireteam Elite 2 | cell-unverified | — |
| proposed-m12a1-rocket-launcher | M12A1 Rocket Launcher | Aliens: Fireteam Elite 2 | rocket-unverified | — |
| comparison-ocap91-afe2 | OCAP-91 Volcan — AFE2 appearance | Aliens: Fireteam Elite 2 | tank-unverified | weapon-147-ocap-91-volcan |
| proposed-type-21-tactical-shotgun-mk-2 | Type 21 Tactical Shotgun Mk.2 | Aliens: Fireteam Elite 2 | shell-unverified | — |
| comparison-x1-fireball-afe2 | X1 Fireball — AFE2 appearance | Aliens: Fireteam Elite 2 | projectile-unverified | weapon-171-x1-fireball |
| proposed-mondo-heat-9000 | Mondo Heat 9000 | Aliens: Fireteam Elite 2 — Patch 2026 | heat-and-cryo-augment-unverified | — |
| proposed-model-37-12-gauge-pump-action | Shotgun — Sevastopol | Alien: Isolation | tube-unverified | — |
| proposed-sevastopol-flamethrower | Flamethrower — Sevastopol | Alien: Isolation | tank-unverified | — |
| proposed-dv-303-bolt-gun | Bolt Gun — Sevastopol | Alien: Isolation | single-unverified | — |
| comparison-isolation-revolver | Revolver — Sevastopol | Alien: Isolation | cylinder-unverified | weapon-021-357-magnum-revolver |
| comparison-isolation-stun-baton | Stun Baton — Sevastopol | Alien: Isolation | energy-unverified | weapon-033-stun-baton |
| proposed-m41e4-heavy-pulse-rifle | M41E4 Heavy Pulse Rifle | Aliens: Fireteam Elite | unverified | — |

Médias demandés par le propriétaire, état de la couverture au 23 novembre 2026 :

| Œuvre | Au catalogue | Reste |
| --- | --- | --- |
| *Alien* (1979) | fusil-harpon (024) ; lot B : lance-flammes, aiguillon électrique, pistolet laser du Nostromo (197–199) | — |
| *Aliens* (1986, édition spéciale comprise) | M41A, M56, M240, VP70, M40, sentinelle UA 571-C, fusil de Hicks (194) ; lot B : pistolet de Vasquez (200) | — (lot C : lance-grenades U1 en tir secondaire natif du M41A ; combinaison de Ripley = `weapon-266`) |
| *Alien 3* | M41A noir des commandos = `weapon-001` | armes de fortune des détenus [À DÉFINIR] |
| *Alien Resurrection* | lot B : 8 armes (201–208) | baïonnette du Lacrima 99 (accessoire, pas une arme autonome) |
| *Prometheus* | ES-4 (020) ; lot B : ES-7 Supernova (209), lance-flammes (210) | « Storm Rifle » : non recoupé [À VÉRIFIER] |
| *Alien: Covenant* | hache (031) ; lot B : 5 armes (211–215) | « CR-553 Carbine » du suivi : désignation non recoupée (peut désigner le F90) |
| *Alien: Romulus* | F44AA (017) | aucune autre arme identifiée |
| *Alien: Earth* | lot B : 5 armes (217–221) | identité du fusil bullpup de Prodigy ; porteurs du Steyr AUG et du KRISS Vector |
| *Alien: Isolation* | revolver, bolt gun, bâton, cutter, fusil et lance-flammes (195, 196) | lot C : quatre engins lancés (288–291) ; la grenade aveuglante n’est citée que par le suivi ; pose des mines non simulée |
| *Aliens: Dark Descent* | lot B : M39-U, XM99A1, M42A3 (222–224) | lot C : Lacrima A20 (292), mine GEM-80 lancée (293) ; le M41E3 reste rapproché de `weapon-016` |
| *Aliens vs Predator* (2010) | lot B : 6 armes (225–230) | — (armes des marines) |
| *Aliens versus Predator 2* (2001) | M6B (010), couteau (032) ; lot B : 5 armes (231–235) | exosquelette et tourelles (véhicules, hors arsenal portatif) |
| *Aliens: Colonial Marines* (+ DLC) | M37A2, M39, M4A3, M5 | lot C : 13 armes (252–265, 256 sauté) dont 3 « nom seul » ; armes sous canon et statistiques des versions légendaires à sourcer |
| *Aliens: Fireteam Elite* / *Pathogen* | 32 armes (147–177, 190) | lot C : 16 armes (236–251) dont 2 « nom seul » ; aucun chiffre de capacité sourcé |
| *Aliens: Fireteam Elite 2* | lot C : 267–282 | lot C : 16 armes (267–282) dont 5 « nom seul » ; pages de l’éditeur non relues |
| *Alien: Rogue Incursion* | — | une critique (AIPT) cite un fusil automatique, un fusil à pompe et un revolver **sans désignation** : rien à inscrire tant qu’un nom n’est pas sourcé |
| *Alien RPG* (Free League) | M42A, AK-4047 | lot C : 5 entrées (283–287) dont 2 « nom seul » ; aucune fiche d’arme du jeu de rôle consultée |
| Comics (Dark Horse / Marvel), romans (Titan), *Colonial Marines Technical Manual* (1995) | lot C : Taser Web Rifle et Sound Cannon d’*Aliens: Rogue* (297, 298), charge thumper d’*Out of the Shadows* (301), deux emplacements « nom seul » (299, 300) | œuvres elles-mêmes non consultées (résumés de fans) ; *Technical Manual* : rien d’inscrit |

Classes **exclues** de ce lot, avec la raison :

- armes des Predators (*Predator*, *AVP*, *Prey*, *Extinction*, harpon, filet et
  pistolet plasma d’*AvP2*) : la demande porte sur les armes humaines ; 34 dossiers
  restent `RESEARCH_ONLY` ;
- *AliensRL* (4 dossiers) : jeu de fans, hors franchise ;
- armes de véhicules, tourelles fixes, exosquelettes : hors arsenal portatif ;
- mines et engins **posés** : toujours aucune classe de pose ; depuis le lot C les
  engins sont **lancés** par l’action V130 (huit fiches admises par champ et
  mécanisme exacts).

## Vérifications exécutées

- `node --test scripts/verify-weapon-arsenal-v188.mjs` (dans `npm run test:weapons`) :
  intégrité du catalogue (178 identifiants historiques intacts, 3 ajouts en fin),
  table source = CSV, profil pour chaque arme, politique d’alimentation (seuls les
  quatre M41A détachables), tube (pompe, rechargement interrompu), lanceur
  (capacité 1, total conservé, traînée, explosion), barillet/bande/réservoir
  (conservation à l’achèvement et à l’interruption), sauvegardes (reprise,
  alimentation falsifiée, ancienne sauvegarde), désactivation, VFX/audio/emplacement.
- `scripts/qa-arsenal-v188.mjs` (Chromium, port déclaré) : 20 armes du lot A
  tirées avec la touche F tenue et rechargées avec R dans une mission réelle,
  munitions conservées, 0 erreur de page et de console (fixtures et injections
  déclarées en tête du script).

Lot B (23 novembre 2026) :

- `node --test scripts/verify-weapon-franchise-v188.mjs` (dans `npm run test:weapons`) :
  38 entrées en fin de catalogue, numéros réservés, aucun art emprunté, registre
  à trois statuts (une capacité n’est « documentée » qu’avec sa source), textes
  FR/EN, plaque provisoire en primitives Canvas et achat par les fonctions de
  la sauvegarde, pont natif des 16 bases hors lot A (conservation à
  l’achèvement et à l’interruption), **chaque arme du lot B tirée et rechargée
  dans une mission** (munitions dépensées = tirs acceptés, rechargement
  conservatif), chargeur physique et ramassage du VP70 (A6), citation des
  900 coups/min (A9).
- `scripts/qa-arsenal-franchise-v188.mjs` (Chromium, port déclaré) : plaque
  provisoire des 38 armes dans l’armurerie, achat et dotation de la première par
  les vrais boutons, déploiement, puis 38 armes tirées (touche F tenue) et
  rechargées (R) en mission réelle, munitions conservées, 0 erreur de page et de
  console (fixtures et injections déclarées en tête du script).
- `scripts/qa-dev-tools-v188.mjs range-arsenal` : le stand de tir liste et tire
  les 20 armes du lot A et les 38 du lot B.

Lot C (23 novembre 2026) :

- `node --test scripts/verify-weapon-franchise-lot-c-v188.mjs` (dans `npm run test:weapons`) :
  64 entrées en fin de catalogue, 256 et 296 sautés (et la raison contrôlée), aucun
  art emprunté, lot B intact ; registre à trois statuts, « nom seul » = rien de
  documenté ; textes FR/EN ; plaque provisoire et achat par les fonctions de la
  sauvegarde ; engins lancés (admission exacte, un engin par lancer, explosion,
  effet) ; **chaque arme du lot C tirée et rechargée dans une mission** ; table des
  tirs secondaires (sources, statuts) ; M41A : quatre grenades, pompe, compteur,
  alimentation principale intacte, rechargement interrompu, ravitaillement ; touche N
  tenue (un tir par pression, pas de répétition, pas de tir en pause) ; Ripley,
  F90 + SL40, M41A/2, Draco, ZX-76, VP78 ; sauvegarde et reprise (exacte, falsifiée,
  ancienne, autre arme, option de désactivation) ; action réaffectable, bouton
  tactile, ordre de composition, stand de tir.
- `scripts/qa-arsenal-lot-c-v188.mjs` (Chromium, port déclaré) : action « Tir
  secondaire · KeyN » dans les réglages ; plaque provisoire des 64 armes dans
  l’armurerie ; achat et dotation de la première par les vrais boutons ; puis 70
  armes en mission réelle (les 64 du lot C et les 6 armes antérieures à tir
  secondaire) : tir principal F tenu et rechargement R (ou lancer), tir secondaire
  avec la touche N, second compteur, bouton tactile, 0 erreur de page et de console
  (fixtures et injections déclarées en tête du script).
- `scripts/qa-dev-tools-v188.mjs range-arsenal` : inchangé (lots A et B) ; le stand
  de tir liste aussi les armes du lot C (toutes les armes du catalogue).

## Reste à faire (précis)

1. Plaques natives (images admises) des armes 194–235 : la plaque provisoire
   dessinée n’est pas un art terminé ; puis admission V121/V122.
2. Animations natives : course de pompe, ouverture du barillet, changement de
   bande, de réservoir et de cellule, chambrage de roquette (le rig V125 garde
   la pose de rechargement partagée ; les armes sans plaque n’ont pas de pose).
3. Chargeurs physiques : M4A3 et F44AA sans preuve propre au modèle (décision
   A6 ci-dessus) ; autres armes « box » inchangées. Les armes du lot B restent
   sur le transfert numérique V77 quand leur chargeur n’est pas documenté.
4. Alimentation « single » du Bolt Gun et du harpon sonique (capacité 1 =
   changement d’équilibrage), arc et fusil-harpon (réserve récupérable V131).
5. **T106 — fait au lot C** (tir secondaire natif du M41A sur le contrat V174).
   Reste : types de grenades M40, étui de 30 mm, animation de pompe, pompe manuelle
   du lance-grenades, recharge partielle.
6. **T107 — fait au lot C** (`weapon-266`, flammes du M240 en tir secondaire).
   Reste : le lance-grenades du M41A n’est pas jouable sur la combinaison (un seul
   tir secondaire par arme).
7. Modes documentés encore non implémentés (autre mécanisme que le tir secondaire) :
   visée automatique des smartguns (M59/B, L56A3, M56A2, Vasquez), quatre grenades
   du M-92, balles perforantes du M-4A4, projection de carburant du M260B, rotation
   à vide du M-90, surcharge du XM99A1 et de l’EDS-93 Mk.2, tir chargé du BD-03
   Djinn, rafale du BD-55, cadence réglable du BD-16, mode « choc » du Lacrima 99,
   mode fusil du Draco, armes sous canon du M4RA et du NSG 23 (sources
   contradictoires), rebond des grenades du M95.
8. Lot C : 17 entrées « nom seul » à sourcer (238, 250, 257–259, 277, 278, 280–282,
   284, 287, 291, 294, 295, 299, 300) ; capacités à sourcer pour presque toutes les
   autres ; pose des mines (M20, GEM-80, IEM) ; tir secondaire du second joueur et
   de l’escouade ; armes notées hors suivi (Vasquez’s Pistol, B15, Skeeter Launcher,
   Pulse Bomb, Mega Grenade, armes d’*AFE2* absentes du suivi) ; *Technical Manual*.
9. Sons propres à chaque arme (aujourd’hui indices partagés), sprites d’impact
   et de douilles dédiés.
10. Coop : le pont suit le second joueur, non couvert par les parcours Chromium.
11. Questions propriétaire : voir `docs/development/QUESTIONS_PROPRIETAIRE_V188.md`
    (sections arsenal des 22 et 23 novembre 2026, dont le lot C : C-1 à C-8).

## Décisions du propriétaire du 2026-11-23

| Réf. | Décision | État |
| --- | --- | --- |
| A1 | 194–196 achetables à l’armurerie avec une plaque provisoire dessinée | Fait (même admission `provisional-plaque-purchasable` que le lot B, 197–235 ; prix par la règle de l’armurerie ; plaques natives toujours à produire) |
| A2 | Une roquette par tube | Conservé |
| A3 | 6 chambres pour le .357 | Conservé |
| A4 | Capacité du modèle de base pour les finitions | Conservé |
| A5 | Pompe automatique par défaut (0,4 s [PROPOSÉ]) ; pompe manuelle en option | Fait : réglage `pumpManualV188`, action « Pomper » réaffectable (B), bouton tactile, invite texte ; même délai minimal, aucun gain de cadence |

Tests : `scripts/verify-owner-decisions-20261123-v188.mjs`.

### Lot C (même jour)

| Réf. | Décision | État |
| --- | --- | --- |
| C-A | Ajouter maintenant le reste de la franchise (*Fireteam Elite*, *Colonial Marines*, *AFE2*, *Alien RPG*, engins d’*Isolation*, Lacrima A20 / GEM-80, comics, romans) | Fait : 64 entrées 236–301 (256 et 296 sautés), même admission et même plaque ; 17 « nom seul » ; Predators exclus ; 203–208 toujours en vente ; VP70 à 52 (18 réels notés) |
| C-B | Tir secondaire : action dédiée réaffectable, bouton tactile, manette, second compteur, reprise, stand de tir | Fait : touche N, sept modes sur dix armes (les quatre M41A comptent pour un mode) ; valeurs [PROPOSÉ] |
| C-C | Tests, QA navigateur, documents, i18n, cache, admissions | Fait : `scripts/verify-weapon-franchise-lot-c-v188.mjs`, `scripts/qa-arsenal-lot-c-v188.mjs` |

Hypothèses prises pour le lot C : voir les questions C-1 à C-8.

## Passe de réglage du stand de tir (2026-11-23)

Mesures de toutes les armes du catalogue (219) au stand de tir et réglages qui en découlent : `docs/development/STAND_DE_TIR_REGLAGES_V188.md`. Ce qui touche ce document :

- **Fusils à plombs** : les plombs d'une cartouche partagent une seule déduction de blindage (avant : 1 dégât par plomb sur un guerrier). Dégâts **[PROPOSÉ]** relevés pour 148, 167, 194, 195, 206 et 214.
- **Lanceurs à une roquette par tube** (décision A2) : dégâts **[PROPOSÉ]** 150 (M6B), 165 (M83 SADAR), 180 (M5 RPG), finitions comprises ; une roquette tue un guerrier.
- **Autres valeurs [PROPOSÉ]** : Type 99 (28), L59 (22), M-90 (20), Ripper (60), hache d'incendie (46), M39 (30), F44AA (30), cadence du M42A (2/s) et de la Cryo Lance (4/s).

Ces valeurs sont des réglages de jeu mesurés, pas des caractéristiques de la franchise ; `canonExact` reste faux partout.

## Comptage des insertions natives — passe du 2026-12-03

Le Ripper 036 insérait réellement sa recharge V171 à 88 % du geste, mais V77
ne comptait que le solde transféré à la fin : une insertion déjà effectuée
apparaissait donc comme `roundsLoaded: 0`, et un perfect perdait son bonus.
Le pont enregistre maintenant chaque transfert conservatif dans le compteur
V77. La fin n’ajoute que le solde et accorde au plus trois tirs perfect, dans
la limite du nombre réellement chargé. La pause ne progresse pas ; une
annulation conserve les unités déjà insérées et ne donne aucun bonus.

À la reprise, V188 valide le propriétaire, l’instance d’arme, les nombres et
la transaction V171 dans `super.applyResumeState`. GameProduction restaure
ensuite V77 et apparie l’horloge à ce reçu exact. Un crédit partiel ou complété
non corroboré est refusé sans changer les munitions. Un ancien compteur V77
nul est récupéré seulement depuis l’insertion V171 valide. Les alimentations
hors pont gardent la restauration historique stricte. Une capture exécutée
dans le callback de fin ou juste après annulation finalise une copie du reçu,
sans modifier l’alimentation vivante, l’inventaire ni les statistiques.

Validation ciblée : **97/97 tests Node**, couvrant tube, barillet, bande,
réservoir, cellule et vrai tir unique 011, transferts normal/perfect,
pause/annulation/reprise, sauvegardes anciennes et reçus absents, étrangers ou
incohérents. Le test du tir unique 011 part d’un tube vide : sa capacité 1
interdit une recharge tactique partielle. Le libellé historique `single` de
la QA de présentation désigne distinctement le cloueur 118 à boîte ; deux
probes EMPTY normal/perfect du vrai 011 s’ajoutent à la matrice.

Le prototype déclaré `working-tree-reload-prototype-f8841908c909` a passé
**2/2 cellules tank tactiques** (normal et perfect, premier essai) et une
vraie pause/sauvegarde/recharge de page/continuation après insertion :
23 contrôles, 12 captures, aucune erreur navigateur ou réseau, identité
servie inchangée. Temps muraux par cellule : 78,971 s et 70,381 s ; ils incluent
le parcours import/déploiement. Reçu :
`/workspace/work/pass4-reload/native-tank-corrected/report.json`.
Ce contrôle ciblé sur sources n’est pas le parcours du build final. Le premier
prototype est conservé comme **incomplet, 7 cellules terminées sur 18 prévues**.
La QA complète prévue comporte 64 cellules de présentation, deux probes EMPTY
011 et seulement les deux reprises natives box/tank réellement codées ; son
verdict doit provenir des reçus du build final. Aucun délai, seuil, budget de
munitions ou réglage d’arme n’a été augmenté pour cette correction. Aucune
nouvelle image ou fidélité 1:1 n’est revendiquée.

## Cinquième passe — référence acquise, production du sprite 195 bloquée

Le fusil à pompe de Sevastopol conserve sa plaque Canvas provisoire. Trois
vues publiées par **Jack Perry**, qui indique avoir conçu et modélisé ce
shotgun pour *Alien: Isolation*, ont été récupérées et inspectées : un profil
complet et deux vues de trois quarts. La [page du créateur](https://sinhouse.artstation.com/projects/6l6XV?album_id=938880)
documente le carénage gris clair, l’avant noir ajouré à deux bandes rouges
usées, la pompe nervurée, la poignée arrière et la crosse avec renfort.
Ces vues ne fournissent ni mesures physiques ni nouvel atlas d’actions ; elles
ne justifient aucune équivalence à un Ithaca ou à un autre modèle du catalogue.

**État : production bloquée.** L’outil de génération d’image a refusé la
création du sprite ; aucun PNG n’a été produit et aucune nouvelle tentative
ou substitution d’outil n’est effectuée. Aucun profil visuel vide, aucune
admission ni modification du résolveur n’est ajouté. Les statistiques,
états et rechargements restent inchangés. Le relevé de référence utilise la
composition de production QZ18, trois tirs réels par cas, les quatre résultats
de rechargement et une pause, annulation et reprise ; ses doubles de
DOM/images/RAF sont déclarés dans le reçu de travail.

Jusqu'au lot C, les 283 entrées conservent donc **178 plaques natives et 105 silhouettes
Canvas provisoires**. L’entrée `weapon-195-sevastopol-pump-shotgun` reste
ouverte et aucune fidélité 1:1 n’est certifiée. Les références et le reçu du
refus sont conservés séparément dans les preuves de travail.

### Sixième passe — réessai explicitement demandé

Le 3 décembre 2026, la demande du propriétaire de réessayer les refus entraîne
un unique nouvel appel pour l’entrée 195. Le prompt original, le même outil
ImageGen et les trois références du créateur restent identiques : aucune
reformulation ni autre voie de génération n’est utilisée. L’outil refuse de
nouveau la sortie avec `moderation_blocked` (HTTP 400, catégorie `illicit`).
Ce résultat décrit le filtre et ne constitue pas un jugement sur les références.

Aucun PNG n’est produit ; aucun profil, résolveur, paramètre ou rechargement
n’est modifié. Les compteurs restent **178 plaques natives et 105 silhouettes
Canvas provisoires**. L’entrée 195 reste ouverte. Le reçu distinct est conservé
dans `work/pass6-arsenal/retry-receipt.json` ; aucun autre essai ni changement
d’outil n’est engagé pour contourner ce refus.

### Septième passe — nouveau réessai à l’identique

La nouvelle demande explicite du 3 décembre 2026 entraîne un appel supplémentaire
pour l’entrée 195, avec le prompt original et les trois mêmes vues de Jack Perry
réinspectées. Le même outil ImageGen refuse encore la sortie : HTTP 400,
`moderation_blocked`, catégorie `illicit`. Cet essai ne produit aucun PNG.

Le reçu distinct est conservé dans `work/pass7-arsenal/retry-receipt.json`.
Aucune autre formulation, aucun autre modèle ni autre outil n’est essayé après
ce refus. Les **178 plaques natives et 105 silhouettes Canvas provisoires**,
les profils et les mécanismes de rechargement conservent leurs octets.
