# V151 — Doctrine narrative, ton horrifique, campagne étoffée et pont avec Tantalus Frontier 2D — USCM : THE PERPETUAL CONQUEST

Statut : addendum documentaire (`UNASSESSED`), hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) (720 IDs). Approfondit [V101](SPEE_USCM_V101_IDENTITE_CAMPAGNE_CITYBUILDER.md), [V113](SPEE_USCM_V113_CAMPAGNE_PROLOGUE.md) et [V114](SPEE_USCM_V114_GUERRE_DYNAMIQUE.md), et formalise le pont éditorial strict avec [CAMPAGNE_PRINCIPALE.md](../narrative/CAMPAGNE_PRINCIPALE.md) et [DLC_INDEX_20261126.md](../narrative/DLC_INDEX_20261126.md).

## 1. Les trois piliers tonaux de la franchise *Alien*
*USCM : The Perpetual Conquest* alterne consciemment trois registres tonaux selon le lieu, l'escouade et le type de mission, sans jamais basculer dans l'action super-héroïque :

1. **Horreur industrielle et claustrophobie** (*Alien* 1979, *Isolation*, *Romulus*) : silence mécanique, lampes de secours, bips du détecteur de mouvement, traces d'acide et de résine avant le premier contact. Domine le prologue, les épaves, les stations isolées et les reconnaissances solitaires.
2. **Tension militaire, camaraderie et défaillance du commandement** (*Aliens* 1986, *Dark Descent*, *Fireteam Elite*) : professionnels fatigués, humour sec, matériel lourd mais daté, ordres ambigus arrivant en retard, dilemmes entre mission et survie de l'escouade. Domine les interventions tactiques, escortes, extractions et crises coloniales.
3. **Mystère cosmique, hubris corporative et indifférence de l'univers** (*Prometheus*, *Covenant*, *Alien³*) : découvertes dépassant l'échelle humaine, contrats froids et clauses sacrificielles, arrogance institutionnelle face à des forces qu'elle ne maîtrise pas. Domine les ruines extraterrestres, enquêtes corporatives et décisions administratives de haut niveau.

## 2. Neuf règles d'écriture SPEE (alignées sur Tantalus 2D)
Adaptées de la charte déjà vérifiée dans [CAMPAGNE_PRINCIPALE.md](../narrative/CAMPAGNE_PRINCIPALE.md) §1.3 pour préserver une identité cohérente entre les deux jeux du lanceur :
1. **Isolement et lenteur** : aucun appel instantané entre systèmes ; les ordres distants arrivent datés et parfois dépassés.
2. **Hypersommeil** : toute relève se réveille désorientée et en retard d'information.
3. **La Compagnie cite, elle ne caricature pas** : Weyland-Yutani (ou tout contractant corporatif) s'exprime par procédures, assurances et clauses contractuelles, rarement par méchanceté gratuite.
4. **Les synthétiques ne trahissent pas par caprice** : ils arbitrent des priorités écrites par autrui (*qui a écrit quelle directive ?*).
5. **Le cycle biologique reste une menace de chaque instant** : un retour d'opération et un passage de sas ne sont jamais une formalité.
6. **Les Marines sont vulnérables** : munitions comptées, fatigue, stress, pertes irréversibles en mode dédié, solidarité de terrain.
7. **Technologie usée et physique** : écrans monochromes, sas lourds, soudure, câbles, bruit des ventilateurs.
8. **L'horreur précède l'action** : montrer les conséquences et les indices avant la créature.
9. **Une preuve n'est pas une accusation** : dans les journaux et débriefings, distinguer le fait établi, la pièce manquante et l'hypothèse.

## 3. Architecture narrative étoffée des 12 chapitres ([V113](SPEE_USCM_V113_CAMPAGNE_PROLOGUE.md))
Les chapitres 01–03 forment le **prologue jouable** ; les chapitres 04–12 structurent la campagne principale ouverte. Tous les personnages nommés créés pour ce scénario sont **[ORIGINAL/SPEE]** et doivent être choisis **sans collision** avec les personnages canoniques ni avec ceux de *Tantalus Frontier* 2D (*Inez Harlow*, *ARGOS*, *Solène Ivarsson*, *Dario Kessler*, *BISHOP-9*, *DAVID-8R*, *ECHO-A*).

| Ch. | Titre (V113) | Pilier tonal dominant | Enjeu dramatique & dilemme moral | État persistant produit |
|---|---|---|---|---|
| 01 | **Réveil** | Horreur industrielle | Création du Marine, sortie de cryo en retard sur une alerte technique ; première décision de signalement ou de discrétion | Identité, `CryoPodState` libéré, accès hub |
| 02 | **Première affectation** | Tension militaire | Qualification au pas de tir/sas, rencontre de l'escouade et du synthétique de soutien ; tensions entre vétérans et bureau des opérations | `QualificationGate`, cohésion initiale escouade |
| 03 | **Silent Colony** | Horreur industrielle -> Tension | Colonie originale silencieuse (6 secteurs [V143](SPEE_USCM_V143_VERTICAL_SLICE.md)) ; enquête, premier contact fictif, choix sauvetage prioritaire vs récupération de données | Rapport, blessures, première réputation locale |
| 04 | **Les routes du vide** | Horreur industrielle | Cargo dérivant sans signal ; choix d'abordage immédiat vs mise en quarantaine stricte ([V122](SPEE_USCM_V122_MEDECINE_SURVIE_CRYOGENIE.md)) | Statut du cargo, stock récupéré ou perdu |
| 05 | **Frontière contestée** | Tension militaire | Crise humaine/UPP ou indépendante sans Xénomorphe ; médiation, escorte civile ou démonstration de force | Relations directionnelles UA/UPP/colons ([V147](SPEE_USCM_V147_GEOPOLITIQUE_FACTIONS.md)) |
| 06 | **Machines silencieuses** | Mystère / Bureaucratie | Incident impliquant un synthétique aux directives contradictoires ; transparent envers l'équipage vs exécution discrète de la clause | État et loyauté du compagnon synthétique |
| 07 | **Monde vivant** | Mystère cosmique | Exploration d'une planète à écologie native riche (non xénomorphe) ; préservation scientifique vs autorisation d'exploitation | `SurveyRecord`, statut écologique du site |
| 08 | **Vestiges** | Mystère cosmique | Découverte d'une ruine Ingénieur (selon continuité active) ; confinement du site vs rapport complet aux autorités | Verrouillage/accès site, tension WY/CMISRS |
| 09 | **Le premier avant-poste** | Tension + Gestion | Obtention d'un mandat civil/militaire distinct ; fondation et survie énergétique/atmosphérique de la colonie | Première colonie RTS active ([V102](SPEE_USCM_V102_CITYBUILDER.md)) |
| 10 | **Une colonie prend vie** | Gestion + Humain | Arrivée des familles, équilibre des quarts, griefs ouvriers ; arbitrage contrat corporatif vs bien-être colonial | Stabilité sociale, cohortes persistantes ([V104](SPEE_USCM_V104_POPULATION.md)) |
| 11 | **Réseau fragile** | Tension + Crise | Rupture de relais de communication et pénurie vitale ; rationnement, réquisition USCM ou déroute commerciale | Résilience des routes ([V109](SPEE_USCM_V109_COMMERCE.md)), pertes durables |
| 12 | **La longue frontière** | Synthèse | Coordination multicolonies et flotte face à une crise majeure ; transition vers la **carrière ouverte** sans fin forcée | Épilogue variable + sauvegarde carrière libre |

### Fins et conséquences (sans *game over* narratif bloquant la 2D)
Les fins reflètent trois axes cumulatifs suivis dans le dossier de service :
- **Axe Équipage / Civils** : vies préservées, confiance de l'escouade et des colons.
- **Axe Institution / Contrats** : respect des mandats UA/USCM/WY, accès logistiques et promotions.
- **Axe Confinement / Vérité** : niveau de transparence des rapports, maîtrise des quarantaines et protection des sites sensibles.

## 4. Rôles originaux du casting SPEE (noms à valider)
Les identités définitives (noms, visages, voix autorisées) restent à nommer et valider après A01 ; seuls les **rôles dramatiques** sont figés ici afin d'éviter toute collision :
- **Le / La Marine du joueur** : personnalisable ([V142](SPEE_USCM_V142_MARINE_MODULAIRE.md)), sans passé imposé empêchant le jeu de rôle.
- **Chef d'escouade vétéran** : pragmatique, protecteur mais usé par les ordres lointains.
- **Officier des opérations** : relais entre la passerelle, l'horloge des mandats et les demandes corporatives.
- **Pilote de dropship** : voix clé des insertions/extractions et des risques météo.
- **Médecin de bord** : garant de la quarantaine, contrepoids éthique face aux urgences tactiques.
- **Technicien / Ingénieur pont D** : gardien des circuits, des portes et de l'état du réacteur.
- **Administrateur colonial (Silent Colony)** : visage humain de la gestion civile et des dettes contractuelles.
- **Synthétique de soutien** : mémoire méthodique, loyauté cadrée par des directives pouvant diverger en chapitre 06.

## 5. Pont éditorial strict avec *Aliens: Tantalus Frontier* (2D) et ses DLC
Référence vérifiée dans le dépôt : [CAMPAGNE_PRINCIPALE.md](../narrative/CAMPAGNE_PRINCIPALE.md) et [DLC_INDEX_20261126.md](../narrative/DLC_INDEX_20261126.md) (18 familles DLC documentées : *Alien/MIRE Nostromo*, *Aliens 1986*, *Alien³*, *Resurrection*, *Covenant*, *Alien: Earth*, *Fleuve de la Douleur*, *Blackout*, *Hors des Ombres*, *La Mer des Chagrins*, *AVP 2004*, *Anthologie 40e*, *Prometheus*, *Romulus*, *Isolation*, *Alien 5 — Projet Lazare*, *Colonial Marines*, *AVP: Requiem*).

| Dimension | *Aliens: Tantalus Frontier* (2D) | *USCM : The Perpetual Conquest* (SPEE 3D) | Règle de frontière |
|---|---|---|---|
| **Rôle dans le lanceur** | Jeu complet existant (campagne *Cocyte*, hubs *Tantalus*/Port-Méridien, Forge, Xeno Trials) | Jeu 3D parallèle et indépendant | Égalité de rang dans le pré-menu ([V139](SPEE_USCM_V139_CONTRATS_LANCEUR.md)) |
| **Campagne principale** | Relève *Echo-9*, *USS Tantalus*, *Cocyte* (`TR-417` / `world-05-lethe`), *Port-Méridien*, *QZ-17/18*, *Asphodèle*, *Orphée* | *Silent Colony*, hub original 4 ponts, carrière ouverte multi-systèmes | **Zéro fusion** d'intrigue ou de personnages nommés |
| **Sauvegardes & clés** | Profils `save.js` / `localStorage` / `IndexedDB` existants | Namespace `uscm/profile/slot` ([V140](SPEE_USCM_V140_CONTRATS_SAUVEGARDES.md)) | Isolation absolue ; aucune mutation 2D |
| **Archives DLC** | 18 familles suivies dans [DLC_INDEX_20261126.md](../narrative/DLC_INDEX_20261126.md) | Mode « Archives historiques » isolé par continuité ([V146](SPEE_USCM_V146_CHRONOLOGIE_CONTINUITES.md)) | Un DLC 2D ne vaut **pas** asset 3D prêt ni certification 1:1 |
| **Esthétique & ton** | 9 règles §1.3 partagées | Mêmes 9 règles (§2 ci-dessus) | Cohérence de franchise sans uniformisation visuelle forcée |

## 6. Lexique bilingue FR / EN et conventions terminologiques
| Terme FR (SPEE) | Terme EN (franchise) | Règle d'usage |
|---|---|---|
| Hypersommeil / cryostase | *Hypersleep / Cryostasis* | Préférer « hypersommeil » en récit, « cryostase » en contexte technique |
| Synthétique / personne artificielle | *Synthetic / Artificial Person* | Éviter « robot » pour les androïdes humanoïdes avancés (*Working Joes* = androïdes industriels) |
| Détecteur de mouvement | *Motion Tracker* | Règle d'usage `M314` à confirmer sur fiche source ([V117](SPEE_USCM_V117_ARMES_EQUIPEMENTS.md)) |
| Sas / cloison étanche | *Airlock / Bulkhead* | Cohérent avec l'état de pression et d'interlock |
| La Compagnie | *The Company* | Terme courant des colons et Marines pour Weyland-Yutani (ou concessionnaire local) |
| « Chasse aux cafards » | *Bug hunt* | Argot USCM (à doser avec retenue) |
| Colonie « clé en main » | *Shake 'n' Bake colony* | Argot colonial désignant les colonies de terraformation récentes |
| La Frontière / le Voile Extérieur | *The Frontier / Outer Veil* | Respecter la distinction avec les *Core Systems* ([V148](SPEE_USCM_V148_ATLAS_SECTEURS_LIEUX.md)) |
| Directive spéciale | *Special Order* | Ordre confidentiel prioritaire (ex. `937`) |
| Soutes / baie de chargement | *Cargo Bay / Hangar Bay* | Distinguer fret commercial (`cargo`) et appareil embarqué (`hangar`) |

## 7. Prompts addenda (`NAR151-01` à `NAR151-12`)
Addenda documentaires (`UNASSESSED`, hors snapshot gelé V135 de 720 IDs) rattachables à `CAM113-01..12`, `MIS`, `M01` et `A02`.

| ID | Objet | Preuve attendue |
|---|---|---|
| NAR151-01 | Charte éditoriale des 3 piliers tonaux et transitions musicales/visuelles | Guide validé aligné sur [V124](SPEE_USCM_V124_ANIMATIONS_VFX_SFX.md) |
| NAR151-02 | Attribution et validation des noms du casting original SPEE | Liste vérifiée zéro collision canon / Tantalus 2D |
| NAR151-03 | Script de dialogue original du prologue (Chapitres 01–03) | FR/EN, embranchements, sous-titres, zéro copie de film |
| NAR151-04 | Conception des journaux de bord, emails datés et preuves (règle n°9) | Schéma de distinction fait / manque / hypothèse |
| NAR151-05 | Écritures des chapitres 04–08 (vide, frontière, synthétiques, écologie, ruines) | Préconditions, alternatives non létales, conséquences |
| NAR151-06 | Écritures des chapitres 09–12 (avant-poste, société, crise, longue frontière) | Couplage RTS/FPS et passage en carrière ouverte |
| NAR151-07 | Conception des 3 axes d'épilogue et conséquences de fin | Matrice état -> fin sans blocage |
| NAR151-08 | Événements et rumeurs du mess / vie à bord entre deux missions | Boucles narratives bornées sans répétition mécanique |
| NAR151-09 | Modèle de conflits éthiques (mandat corporatif vs quarantaine vs sauvetage) | Journal de décisions et impact relations directionnelles |
| NAR151-10 | Raccord éditorial du lexique FR/EN avec la table i18n | Glossaire versionné réutilisable par l'UI [V123](SPEE_USCM_V123_INTERFACES_TERMINAUX.md) |
| NAR151-11 | Vérification de non-confusion *Tantalus 2D* vs *SPEE 3D* dans les menus | Audits textes lanceur, écrans et archives |
| NAR151-12 | QA narrative, accessibilité des sous-titres et non-régression 2D | Revue FR/EN, lisibilité, isolation sauvegardes |

## 8. Limites
- Les dialogues, noms définitifs des 8 rôles originaux et scripts détaillés des chapitres 01–12 restent à rédiger dans la phase de production narrative après validation A01.
- Le tableau des 18 DLC provient de [DLC_INDEX_20261126.md](../narrative/DLC_INDEX_20261126.md) ; les statuts de branches individuelles (PR #54 à #74) doivent être relus si ce document sert à planifier une intégration.
