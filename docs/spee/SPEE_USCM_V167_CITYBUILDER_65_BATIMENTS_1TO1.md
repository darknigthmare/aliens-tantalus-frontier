# V167 — Catalogue détaillé 1:1 / au plus proche du 1:1 des 65 structures du City Builder — USCM : THE PERPETUAL CONQUEST

Statut : addendum documentaire (`UNASSESSED`), hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) (720 IDs). Remplace les lignes génériques des **`65` bâtiments** de [V102](SPEE_USCM_V102_CITYBUILDER.md) (10 catégories) par des fiches de conception complètes, calibrées sur la **trame modulaire `5 m × 5 m`** issue de *Hadley's Hope* ([V159](SPEE_USCM_V159_HADLEYS_HOPE_PROCESSEUR_1TO1.md)), avec intérieurs visitables en FPS/TPS, réseaux physiques (Énergie `E`, Oxygène `O₂`, Eau `H₂O`, Chaleur `TH`, Données `NET`, Routes/Sas), paliers de progression `P1–P5` et **3 kits visuels cohérents au lore Alien** :
- **Kit WY (*Hadley's Hope* 1:1)** : modules trapézoïdaux préfabriqués gris-bleu/sable, volets anti-tempête, écrans ambre/vert.
- **Kit Seegson (*Sevastopol* 1:1)** : modules économiques beige/orange, maintenance plus fréquente, coût initial réduit.
- **Kit Indépendant / Frontière (`NEAR_1TO1`)** : caissons industriels soudés gris foncé/rouille, renforts apparents, bricolages fiables.

Légende : `1TO1_DERIVED` (dérivé direct d'une structure attestée *Hadley's Hope* / *Sevastopol* / *Jackson's Star* / *Aliens*) · `NEAR_1TO1` (`[ORIGINAL/SPEE]` au plus proche du 1:1 industriel *Alien*). Coûts et durées sont des classes relatives de jeu (`S`/`M`/`L`/`XL`), jamais des données canon.

## 1. Administration (`6` structures)
| ID | Bâtiment | Fidélité | Emprise (m) | Palier | Intérieur FPS | Réseaux & personnel | Rôle gameplay & lore |
|---|---|---|---|---|---|---|---|
| `CB-ADM-01` | **Centre administratif** | `1TO1_DERIVED` (`HH103-10`) | `15×15` | P2 | Oui (hall + bureau + console RTS) | `E`, `O₂`, `H₂O`, `TH`, `NET` · 4–8 civils | Siège civil, chartes ECA, console de gestion coloniale incarnée |
| `CB-ADM-02` | **Bureau du gouverneur** | `NEAR_1TO1` | `15×10` | P4 | Oui (bureau + salle conseil) | `E`, `O₂`, `H₂O`, `TH`, `NET` · 3–5 civils | Délégation régionale ([V110](SPEE_USCM_V110_MULTICOLONIES.md)), politiques de quartier, diplomatie |
| `CB-ADM-03` | **Salle de commandement** | `1TO1_DERIVED` (`HH103-01`) | `20×15` | P3 | Oui (plan lumineux + CRT + faux-plafond) | `E` prioritaire, `O₂`, `NET` · 4–6 ops | Supervision des crises, alertes, tourelles, liaison USCM |
| `CB-ADM-04` | **Tribunal / Bureau Marshal** | `1TO1_DERIVED` (*Sevastopol* CMB) | `15×10` | P3 | Oui (guichet + salle audience + 2 cellules) | `E`, `O₂`, `NET` · 3–4 Marshals | Juridiction civile CMB/ICC, médiation des grèves et litiges ([V156](SPEE_USCM_V156_SOCIETE_COLONIALE_ECONOMIE_FRONTIERE.md)) |
| `CB-ADM-05` | **Archives / Mainframe** | `1TO1_DERIVED` (`HH103-26`) | `10×10` | P3 | Oui (baies magnétiques ventilées) | `E`, `TH` (refroid.), `NET` · 2 tech | Stockage dossiers, preuves d'enquête, contrôle d'accès réseau |
| `CB-ADM-06` | **Centre de communications** | `1TO1_DERIVED` (`HH103-23`) | `10×15` | P2 | Oui (poste radio + tour parabole) | `E`, `NET` · 2–3 opérateurs | Relie la colonie à *The Network* (réduit délais ordres/courrier) |

## 2. Habitat (`6` structures)
| ID | Bâtiment | Fidélité | Emprise (m) | Palier | Intérieur FPS | Réseaux & capacité | Rôle gameplay & lore |
|---|---|---|---|---|---|---|---|
| `CB-HAB-01` | **Abri préfabriqué** | `1TO1_DERIVED` | `10×5` | P1 | Oui (4 couchettes + casiers) | `E`, `O₂`, `TH` · 4 hab. | Logement pionnier d'urgence posé dès l'atterrissage |
| `CB-HAB-02` | **Dortoir ouvrier** | `1TO1_DERIVED` (*Jackson's Star*) | `15×10` | P2 | Oui (travées couchettes + sanitaires) | `E`, `O₂`, `H₂O`, `TH` · 16 hab. | Logement dense pour mineurs/techniciens (moral modéré) |
| `CB-HAB-03` | **Logement familial** | `1TO1_DERIVED` (`HH103-16`) | `15×10` | P2 | Oui (3 modules familiaux + couloir) | `E`, `O₂`, `H₂O`, `TH`, `NET` · 12 hab. | Accueille familles et enfants non combattants ([V104](SPEE_USCM_V104_POPULATION.md)) |
| `CB-HAB-04` | **Immeuble pressurisé** | `NEAR_1TO1` | `20×15` (2–3 niv.) | P4 | Oui (hall + palier type + ascenseur) | `E`, `O₂`, `H₂O`, `TH`, `NET` · 48 hab. | Haute densité urbaine pour colonies établies (P4+) |
| `CB-HAB-05` | **Quartier résidentiel** | `1TO1_DERIVED` (`HH103-02/16`) | `30×20` | P4 | Oui (galerie couverte + logements) | Tous réseaux · 64 hab. | Bloc communautaire inspiré du Concourse de *Hadley's Hope* |
| `CB-HAB-06` | **Refuge / Abri tempête** | `NEAR_1TO1` | `10×10` | P1 | Oui (sas renforcé + bancs + réserves) | `E` secours, `O₂` autonome · 20 places | Survie temporaire en panne atmosphérique ou tempête extrême |

## 3. Support vital (`8` structures)
| ID | Bâtiment | Fidélité | Emprise (m) | Palier | Intérieur FPS | Flux & personnel | Rôle gameplay & lore |
|---|---|---|---|---|---|---|---|
| `CB-SUP-01` | **Générateur (réacteur local)** | `1TO1_DERIVED` (`HH103-20`) | `15×10` | P1 | Oui (salle turbines + disjoncteurs) | Produit `E` · 2–3 tech | Alimente les circuits ; cible critique en crise (panne/incendie) |
| `CB-SUP-02` | **Accumulateur (batteries)** | `NEAR_1TO1` | `10×5` | P1 | Non (panneau de contrôle ext.) | Stocke `E` · 0–1 tech | Tampon d'urgence maintenant sas/cryo/éclairage secours lors de pics |
| `CB-SUP-03` | **Station oxygène (MOX/scrubber)** | `1TO1_DERIVED` | `10×10` | P2 | Oui (compresseurs + filtres) | Consomme `E`, produit `O₂` · 2 tech | Indispensable sur mondes sans air respirable avant terraformation |
| `CB-SUP-04` | **Réservoir pressurisé** | `1TO1_DERIVED` (`HH103-22`) | `10×10` | P1 | Non (vannes externes) | Stocke `O₂` / `H₂O` / carburant · 0 | Réserve vitale tampon ; **risque de rupture** si tirs lourds |
| `CB-SUP-05` | **Station eau (extracteur/condenseur)** | `NEAR_1TO1` | `10×10` | P2 | Oui (pompes + cuves filtration) | Consomme `E`, produit `H₂O` · 2 tech | Alimente habitats, serres, infirmerie et refroidissement |
| `CB-SUP-06` | **Recyclage vital (air/eau)** | `1TO1_DERIVED` | `10×10` | P3 | Oui (filtres bio-mécaniques) | Consomme `E`, récupère `H₂O`/`O₂` · 2 tech | Rendement borné (pas de création gratuite) réduisant les besoins nets |
| `CB-SUP-07` | **Station de chauffage / thermique** | `1TO1_DERIVED` (`HH103-20`) | `10×10` | P1 | Oui (chaudière + échangeurs) | Consomme `E`, produit `TH` · 1–2 tech | Vitale sur lunes glacées (*LV-426* / mondes froids) ; vapeur ambiante |
| `CB-SUP-08` | **Sas étanche modulaire** | `1TO1_DERIVED` (`HH103-05..08`) | `5×10` | P1 | Oui (double porte + interlock) | `E`, `O₂` · 0 | Jonction extérieur <-> intérieur ; raccord direct `compartments.mjs` |

## 4. Industrie (`7` structures)
| ID | Bâtiment | Fidélité | Emprise (m) | Palier | Intérieur FPS | Chaîne [V105](SPEE_USCM_V105_INDUSTRIE.md) & personnel | Rôle gameplay & lore |
|---|---|---|---|---|---|---|---|
| `CB-IND-01` | **Mine / Extracteur** | `1TO1_DERIVED` (*Jackson's Star*) | `20×15` | P2 | Oui (puits + quai chargement) | `E` -> minerai brut · 6–12 mineurs | Implantée sur gisement réel scanné ; forte pénibilité sociale |
| `CB-IND-02` | **Raffinerie** | `1TO1_DERIVED` (*Nostromo* / WY) | `25×20` | P3 | Oui (salle contrôle + passerelles) | minerai + `E` -> métal/carburant · 6 tech | Transforme les minerais bruts en ressources industrielles et carburant |
| `CB-IND-03` | **Fonderie** | `1TO1_DERIVED` (*Fiorina 161* ext.) | `25×20` | P3 | Oui (halle four + pont roulant) | métal + `E` -> alliages lourds · 8 ouvriers | Produit plaques de blindage/coque pour chantiers lourds |
| `CB-IND-04` | **Atelier d'ingénierie** | `1TO1_DERIVED` (`HH103-24`) | `15×10` | P2 | Oui (établis + baie *P-5000*) | pièces + `E` -> maintenance/outils · 4 tech | Répare véhicules, combinaisons EVA, synthétiques et modules |
| `CB-IND-05` | **Usine modulaire** | `NEAR_1TO1` | `20×15` | P3 | Oui (ligne d'assemblage + robots) | alliages + `E` -> modules préfab · 6–8 | Fabrique les kits préfabriqués pour l'expansion coloniale |
| `CB-IND-06` | **Dépôt / Entrepôt** | `1TO1_DERIVED` (`HH103-13`) | `15×15` | P1 | Oui (rayonnages + zone *P-5000*) | `E` · 2 logisticiens | Stockage physique des `ResourceLot` (aucun stockage magique) |
| `CB-IND-07` | **Centre de recyclage déchets** | `NEAR_1TO1` | `15×10` | P3 | Oui (aire de tri + compacteur) | déchets + `E` -> matériaux sec. · 3 ouvriers | Récupère une fraction bornée de métaux/composites |

## 5. Logistique (`8` structures)
| ID | Bâtiment | Fidélité | Emprise (m) | Palier | Intérieur FPS | Capacité & personnel | Rôle gameplay & lore |
|---|---|---|---|---|---|---|---|
| `CB-LOG-01` | **Route / Chaussée compactée** | `1TO1_DERIVED` | `5×5` (tuile) | P1 | Extérieur | Véhicules *M577*/*Terra-Truck* · 0 | Accélère convois et chantiers sur terrain accidenté |
| `CB-LOG-02` | **Tunnel pressurisé** | `1TO1_DERIVED` (`HH103-30`) | `5×5` (segment) | P2 | Oui (galerie fermée + conduits) | `E`, `O₂`, `TH` · piétons/chariots | Relie bâtiments sans sortir en EVA ; couloirs soudables en crise |
| `CB-LOG-03` | **Gare / Station Transit interne** | `1TO1_DERIVED` (*Sevastopol* Transit) | `20×10` | P4 | Oui (quai + voiture sur rail) | `E`, `O₂`, `NET` · 2 agents | Transport rapide intra-colonie entre quartiers éloignés |
| `CB-LOG-04` | **Terminal cargo** | `1TO1_DERIVED` (`HH103-22`) | `25×20` | P3 | Oui (bureau fret + quai grues) | `E`, `NET` · 4–6 dockers | Interface physique des contrats commerciaux [V109](SPEE_USCM_V109_COMMERCE.md) |
| `CB-LOG-05` | **Hangar véhicules / Garage** | `1TO1_DERIVED` (`HH103-18`) | `20×15` | P2 | Oui (baie volet + fosse + *P-5000*) | `E`, `TH` · 3 mécaniciens | Abri et maintenance pour *M577*, *RT01*, *Terra-Truck* et *P-5000* |
| `CB-LOG-06` | **Plateforme dropship** | `1TO1_DERIVED` (`HH103-21`) | `25×25` | P1 | Extérieur (aire balisée + tour) | `E` (feux/balise) · 1–2 ATC | Atterrissage *UD-4L Cheyenne*, *Skycrane* et navettes légères |
| `CB-LOG-07` | **Spatioport commercial** | `NEAR_1TO1` | `45×35` | P4 | Oui (tour ATC + hall + 2 pads) | `E`, `O₂`, `NET` · 8–12 personnel | Accueille cargos interstellaires lourds et flux migratoires civils |
| `CB-LOG-08` | **Hub drones / Logistique auto** | `NEAR_1TO1` | `10×10` | P2 | Oui (baie recharge + console) | `E`, `NET` · 1 opérateur | Déploie drones porteurs et maintenance sur zone de couverture locale |

## 6. Agriculture (`5` structures)
| ID | Bâtiment | Fidélité | Emprise (m) | Palier | Intérieur FPS | Flux & personnel | Rôle gameplay & lore |
|---|---|---|---|---|---|---|---|
| `CB-AGR-01` | **Serre pressurisée** | `NEAR_1TO1` | `20×15` | P2 | Oui (allées vitrées + bacs) | `E`, `H₂O`, `O₂`, `TH` -> nourriture · 3–4 | Cultures vivrières fraîches (fort impact moral + oxygène d'appoint) |
| `CB-AGR-02` | **Unité hydroponique** | `1TO1_DERIVED` | `15×10` | P3 | Oui (racks LED verticaux) | `E`, `H₂O` -> rations végétales · 2–3 | Production compacte indépendante du soleil (vital sur mondes sombres) |
| `CB-AGR-03` | **Ferme fongique / protéique fictive** | `NEAR_1TO1` | `15×10` | P2 | Oui (cuves sombres ventilées) | `E`, `H₂O`, recyclats -> protéines · 2 | Base réaliste des rations coloniales sur mondes hostiles |
| `CB-AGR-04` | **Cuisine centrale / Rations** | `1TO1_DERIVED` | `10×10` | P2 | Oui (inox + préparateurs) | produits bruts + `E` -> repas · 2–3 | Transforme les récoltes en rations consommables pour mess/habitations |
| `CB-AGR-05` | **Entrepôt alimentaire réfrigéré** | `NEAR_1TO1` | `10×10` | P2 | Oui (chambres froides) | `E` continu · 1 agent | Préserve les stocks de nourriture ; perte progressive si coupure de courant |

## 7. Services (`8` structures)
| ID | Bâtiment | Fidélité | Emprise (m) | Palier | Intérieur FPS | Capacité & personnel | Rôle gameplay & lore |
|---|---|---|---|---|---|---|---|
| `CB-SRV-01` | **Infirmerie coloniale** | `1TO1_DERIVED` (`HH103-17/27`) | `15×10` | P2 | Oui (accueil + lits + gicleurs) | `E`, `O₂`, `H₂O`, `NET` · 2–4 soignants | Soins 6 zones, triage civil/Marine, dossiers cliniques ([V122](SPEE_USCM_V122_MEDECINE_SURVIE_CRYOGENIE.md)) |
| `CB-SRV-02` | **Hôpital colonial** | `1TO1_DERIVED` (*San Cristobal*) | `25×20` | P4 | Oui (urgences + blocs + isolement) | Tous réseaux · 10–14 soignants | Traite traumatismes lourds, épidémies fictives et convalescences |
| `CB-SRV-03` | **École coloniale** | `1TO1_DERIVED` (`HH103-16`) | `15×10` | P3 | Oui (salles de classe + dessins) | `E`, `O₂`, `TH`, `NET` · 2–3 enseignants | Obligatoire pour familles stables ; priorité absolue d'évacuation |
| `CB-SRV-04` | **Mess / Cantine ouvrière** | `1TO1_DERIVED` (*Sulaco* / *Nostromo*) | `15×10` | P2 | Oui (tables métal + comptoir) | `E`, `O₂`, `H₂O`, `TH` · 2 personnel | Repas quotidiens, rumeurs de colonie, récupération fatigue/stress |
| `CB-SRV-05` | **Bar ouvrier** | `1TO1_DERIVED` (`HH103-11` *Billy's Bar*) | `10×10` | P3 | Oui (comptoir + tabourets + néon) | `E`, `O₂`, `TH` · 1–2 personnel | Détente sociale, lieu d'écoute des griefs civils et de contrats informels |
| `CB-SRV-06` | **Centre sportif / Gymnase** | `NEAR_1TO1` | `15×15` | P3 | Oui (salle + vestiaires) | `E`, `O₂`, `H₂O`, `TH` · 1–2 | Maintien condition physique en gravité faible/forte, réduction stress |
| `CB-SRV-07` | **Commerce / Économat** | `1TO1_DERIVED` (`HH103-14`) | `15×10` | P3 | Oui (rayons + guichet parts) | `E`, `O₂`, `NET` · 2–3 commerçants | Distribution biens de consommation aux ménages (impact moral/contrats) |
| `CB-SRV-08` | **Centre culturel / Détente** | `1TO1_DERIVED` (`HH103-15/16`) | `15×15` | P4 | Oui (salle projection + bibliothèque) | `E`, `O₂`, `TH`, `NET` · 2 personnel | Cohésion communautaire sur colonies isolées longue durée |

## 8. Science (`6` structures)
| ID | Bâtiment | Fidélité | Emprise (m) | Palier | Intérieur FPS | Flux & personnel | Rôle gameplay & lore |
|---|---|---|---|---|---|---|---|
| `CB-SCI-01` | **Laboratoire colonial** | `1TO1_DERIVED` (`HH103-19`) | `15×10` | P3 | Oui (paillasses + cuves vitrées) | `E`, `O₂`, `H₂O`, `NET` · 3–4 chercheurs | Analyse géologique, botanique et d'échantillons abstraits |
| `CB-SCI-02` | **Observatoire / Capteurs orbitaux** | `NEAR_1TO1` | `15×15` | P3 | Oui (poste optique + dôme) | `E`, `NET` · 2 astronomes | Détecte trafic orbital, débris, épaves dérivantes et signaux SOS |
| `CB-SCI-03` | **Centre cartographique** | `NEAR_1TO1` | `15×10` | P2 | Oui (table holo/CRT + relevés) | `E`, `NET` · 2 cartographes | Compile `SurveyRecord`, gisements et cartes de biome locales |
| `CB-SCI-04` | **Unité de quarantaine fictive** | `1TO1_DERIVED` | `15×10` | P3 | Oui (sas décon + cellules vitrées) | `E` autonome, `O₂` isolé · 2–3 | Confinement strict ([V122](SPEE_USCM_V122_MEDECINE_SURVIE_CRYOGENIE.md)), bloque propagation d'incidents |
| `CB-SCI-05` | **Station météo** | `NEAR_1TO1` | `10×10` | P2 | Oui (local capteurs + mât) | `E`, `NET` · 1 météorologue | Anticipe tempêtes de silice/froid, sécurise fenêtres dropship |
| `CB-SCI-06` | **Processeur atmosphérique** | `1TO1_DERIVED` (`HH103-04`) | `40×40` (tour) | P4 | Oui (coursives + échangeur + ascenseur) | `E` massif, `H₂O` · 12–20 ingénieurs | Cœur du terraformage [V106](SPEE_USCM_V106_TERRAFORMAGE.md) ; zone de tir restreint en cas d'intrusion |

## 9. Sécurité (`6` structures)
| ID | Bâtiment | Fidélité | Emprise (m) | Palier | Intérieur FPS | Capacité & personnel | Rôle gameplay & lore |
|---|---|---|---|---|---|---|---|
| `CB-SEC-01` | **Poste de sécurité civile** | `1TO1_DERIVED` (*Sevastopol*) | `10×10` | P2 | Oui (écrans caméras + bureau) | `E`, `NET` · 3–4 agents civils | Surveillance périmètre, caméras de secteurs, gestion des alertes |
| `CB-SEC-02` | **Caserne / Garnison USCM** | `NEAR_1TO1` | `20×15` | P3 | Oui (dortoirs + briefing + casiers) | Tous réseaux · 8–16 Marines | Héberge détachement USCM mandaté (ne confère pas pouvoir civil) |
| `CB-SEC-03` | **Armurerie coloniale / USCM** | `1TO1_DERIVED` (`HH103-28`) | `10×10` | P3 | Oui (racks verrouillés + comptoir) | `E`, `NET` · 1–2 armuriers | Stocke dotations autorisées selon juridiction (civile vs USCM) |
| `CB-SEC-04` | **Abri d'urgence blindé** | `NEAR_1TO1` | `15×15` (souterrain) | P2 | Oui (sas lourd + réserve 72 h) | `E` secours, `O₂` fermé · 40 civils | Évacuation civile prioritaire (enfants/familles) en crise majeure |
| `CB-SEC-05` | **Centre de secours / Incendie** | `NEAR_1TO1` | `15×10` | P2 | Oui (baie équipement + véhicule) | `E`, `H₂O`, `NET` · 4–6 secouristes | Intervention incendie fictif, dépressurisation, sauvetage minier |
| `CB-SEC-06` | **Poste de contrôle d'accès / Mur** | `1TO1_DERIVED` (`HH103-03`) | `10×5` + murs | P2 | Oui (guérite + barrière) | `E`, `NET` · 1–2 gardes | Filtre véhicules/visiteurs, supporte brise-tempête et points tourelles |

## 10. Expansion (`5` structures)
| ID | Bâtiment | Fidélité | Emprise (m) | Palier | Intérieur FPS | Flux & personnel | Rôle gameplay & lore |
|---|---|---|---|---|---|---|---|
| `CB-EXP-01` | **Avant-poste pionnier** | `NEAR_1TO1` | `15×15` | P1 | Oui (module tout-en-un minimal) | Autonome court terme · 2–4 | Tête de pont de fondation d'un nouveau site colonial ([V112](SPEE_USCM_V112_EXPANSION_GALACTIQUE.md)) |
| `CB-EXP-02` | **Chantier orbital** | `NEAR_1TO1` | Orbital | P5 | Oui (passerelle + baie assemblage) | Alliages + `E` + fret · 20–40 | Répare, aménage et assemble vaisseaux civils/mandatés ([V111](SPEE_USCM_V111_FLOTTES.md)) |
| `CB-EXP-03` | **Station relais stellaire** | `1TO1_DERIVED` (*Tantalus* QZ concept) | Orbital / crête | P4 | Oui (salle noyau + sas EVA) | `E`, `NET` · 2–4 (ou synthétiques) | Étend *The Network* et sécurise les routes inter-systèmes |
| `CB-EXP-04` | **Terminal intercolonial** | `NEAR_1TO1` | `30×20` | P5 | Oui (hall passagers + douane ICC) | Tous réseaux · 10–15 | Coordonne allocations multicolonies et échanges commerciaux [V110](SPEE_USCM_V110_MULTICOLONIES.md) |
| `CB-EXP-05` | **Centre de recherche avancée** | `NEAR_1TO1` | `25×20` | P5 | Oui (labos isolés + salle analyse) | Tous réseaux + `CB-SCI-04` · 10–16 | Étude de haut niveau (archéologie Ingénieur, xéno-confinement abstrait) |

## 11. Cycle de chantier animé & états visuels communs (toutes les 65 structures)
Chaque `BuildJob` ([V102](SPEE_USCM_V102_CITYBUILDER.md), [V133](SPEE_USCM_V133_AUDIT_CITYBUILDER.md)) traverse 6 états visibles en RTS **et** en visite à pied FPS/TPS :
`0. Dalle / Marquage` -> `1. Fondations & ancrage` -> `2. Ossature métallique & échafaudages` -> `3. Pose panneaux & réseaux (E/O₂/H₂O)` -> `4. Finitions, sas & inspection` -> `5. Opérationnel` (+ états `Endommagé`, `Hors tension / Secours`, `Infesté / Résine`).

## 12. Prompts addenda (`BLD167-01` à `BLD167-12`)
Addenda documentaires (`UNASSESSED`, hors snapshot gelé V135 de 720 IDs) rattachables à `CB102-01..12`, `BLD`, `G02` et `3D83`.

| ID | Objet | Preuve attendue |
|---|---|---|
| BLD167-01 | Schéma JSON des 65 fiches `CB-*` validé sur grille 5 m | Validation unicité des 65 IDs |
| BLD167-02 | Kits visuels WY (*Hadley*), Seegson (*Sevastopol*) et Indépendant (`NEAR_1TO1`) | Planches matériaux PBR + coût/maintenance différenciés |
| BLD167-03 | Lots Administration (`6`) + Habitat (`6`) visitables FPS/RTS | Tests collision, capacité et logement unique |
| BLD167-04 | Lot Support vital (`8`) + graphe multi-réseaux (`E`/`O₂`/`H₂O`/`TH`/`NET`) | Tests panne, tampon batterie et sas interlock |
| BLD167-05 | Lot Industrie (`7`) raccordé aux chaînes [V105](SPEE_USCM_V105_INDUSTRIE.md) | Tests réservation atomique et stocks physiques |
| BLD167-06 | Lot Logistique (`8`) incluant *Transit*, pads dropship et spatioport | Tests trajectoires véhicules et fret sans téléportation |
| BLD167-07 | Lots Agriculture (`5`) + Services (`8`) et besoins population [V104](SPEE_USCM_V104_POPULATION.md) | Tests coupure froid entrepôt et moral/école |
| BLD167-08 | Lot Science (`6`) dont *Processeur atmosphérique* (`CB-SCI-06`) | Tests zone tir restreint et climat [V106](SPEE_USCM_V106_TERRAFORMAGE.md) |
| BLD167-09 | Lots Sécurité (`6`) + Expansion (`5`) incluant abri souterrain et chantier orbital | Tests évacuation prioritaire et séparation USCM/civil |
| BLD167-10 | Pipeline de chantier progressif 6 états synchronisé aux événements `BuildJob` | Tests annulation, remboursement non consommé et reprise |
| BLD167-11 | États d'avarie, coupure circuit et invasion résine sur les 65 structures | Cohérence RTS <-> FPS sans duplication |
| BLD167-12 | QA croisée instancing/HLOD V06, sauvegardes en chantier et non-régression 2D | Mesures réelles + isolation Tantalus 2D |

## 13. Limites
- Les 65 structures constituent un catalogue complet de conception (`100 %` `UNASSESSED`) ; `0` bâtiment 3D finalisé n'est encore produit, et `src/spee/core/construction.mjs` ne gère actuellement que des empreintes rectangulaires sans chantier temporisé ni réseaux spatiaux ([V133](SPEE_USCM_V133_AUDIT_CITYBUILDER.md)).
