# Classes de missions V188 — Archives MIRE et annexes

Document de développement, source seulement (admis par chemin exact dans `scripts/verify-public-release-v86.mjs`, exclu du build public). Décision du propriétaire du **2026-11-28** (décision A). Bible : §21.2, règle 5 (amendée), §22 à §26, §35. Code : `src/mission-classes-v188.js`. Suite : `scripts/verify-mission-classes-v188.mjs`.

## Règle

| Classe | Définition | Où elle se joue | Effet sur la campagne |
| --- | --- | --- | --- |
| **Archive MIRE** (`mire-faithful`) | Rejoue une œuvre connue (film, bande dessinée, jeu vidéo, roman) au plus près, avec ses personnages | À part, comme aujourd'hui (voir « Ce qui existe en code ») | **Une récompense, une seule fois**, à la première réussite ; rien d'autre n'est importé |
| **Annexe · Héritage** (`annex-heritage`) | Personnages originaux, après l'œuvre (visite en 2204 d'un lieu dont l'œuvre est passée) | Campagne réelle | Conséquences ordinaires |
| **Annexe · Préquelle** (`annex-prequel`) | Personnages originaux, avant l'œuvre (œuvre postérieure à 2204) | Campagne réelle | Conséquences ordinaires |
| **Annexe · ancienne archive originale** (`annex-archive`) | Anciennes « archives MIRE originales » : reconstitutions avec des personnages originaux (l'escouade du joueur), avant ou après l'œuvre | Campagne réelle | Conséquences ordinaires (inchangées : elles s'appliquaient déjà) |
| Campagne (`campaign`) | Aucun lien franchise (mondes et sources du projet) | Campagne réelle | Inchangé |

La classe est **dérivée à la lecture** (`classifyMissionV188`) : aucun identifiant de contenu, aucun mode (`MIRE`, `FRONTIER`…) et aucune sauvegarde ne change. Une opération en cours, terminée ou à reprendre garde son enregistrement.

**Règles de classement, dans l'ordre :**

1. Les reconstitutions fidèles du catalogue : `mire-fidele-acheron-1` à `-6` (*Aliens*, spec 021 ; récompense au dernier chapitre, comme pour les suivantes), `mire-fidele-sevastopol-1` à `-6`, `mire-fidele-renaissance-`, `-lv223-`, `-katanga-` et `-auriga-1` à `-5`, `special-alien3-fiorina-161` (*Alien 3*, Ripley jouée) et `special-nostromo-v131` (*Alien*, Mire Archive 001, l'équipage du Nostromo).
2. Mode `MIRE` (206 reconstitutions générées `pair-NNN-mire`) : `contentStatusV143.cast = 'player-loadout'`, histoire non écrite → personnages originaux → `annex-archive`.
3. Échos `pair-NNN-frontier` : œuvre postérieure à 2204 (*Alien Resurrection*, 2381) → `annex-prequel` ; sinon `annex-heritage`. Une œuvre sans date confirmée n'en reçoit pas (§21.2 règle 6) : héritage par défaut **[PROPOSÉ]**.
4. Monde de la franchise (`screen-canon`, `licensed-continuity`) : LV-1201 (2230) et USM Auriga (2381) → préquelle ; les autres → héritage. Les mondes sous licence sans événement d'œuvre (§23 : Ceto, New Galveston, New Albion, Capua VII, Korari) sont classés héritage avec la règle `licensed-world-no-event`.
5. Site frontalier (§25, `frontier-adaptation`) nommé d'après un monde de la franchise → classe de ce monde.
6. Sinon : `campaign`.

Années des œuvres : §21.3 de la bible pour celles qui y figurent ; *Alien: Covenant* (2104), *Alien: Earth* (2120), *Aliens: Colonial Marines* (2179) et *Aliens: Dark Descent* (2198) viennent des œuvres elles-mêmes **[À VÉRIFIER]** ; elles ne changent aucune classe (toutes antérieures à 2204).

## Récompense d'une archive MIRE [PROPOSÉ]

- **Quand :** première réussite d'une archive `mire-faithful`, une seule fois (`storyCampaignV188.mireArchivesV188[campaignId]`, champ additif absent des anciennes sauvegardes).
- **Quoi :** +300 crédits, +6 recherche, et la **fiche d'archive** (« Archive MIRE versée au dossier… », FR/EN, montrée au compte rendu ; le plan d'opération dit si elle est déjà versée).
- **Rien d'autre :** pas de conséquence sur le monde hôte (stabilité, infestation), pas de chantier de Port-Méridien, pas de composant de quête d'équipage (`finalizeOperation` : `mireArchiveIsolatedV188`). La paie propre de l'opération (récompense du briefing, reçu natif du chapitre) reste ce qu'elle était.
- **Déblocage** : non construit. Les protocoles MIRE du §26.9 n'existent pas en code ; la question est posée au propriétaire (MC-2).

## Ce qui existe en code (et ce qui n'existe pas)

- La bible parle de « sauvegarde isolée ». **Le code n'a pas d'emplacement de sauvegarde séparé** pour les archives : Fiorina et le Nostromo se lancent depuis la sauvegarde réelle, en solo, sans escouade, sans véhicule ni dotation (Fiorina : outils de la prison), et leur opération se clôt dans cette sauvegarde. Avant la décision, Fiorina appliquait en plus la conséquence de campagne de son monde porteur (`world-05-lethe`, Cocyte) et pouvait valider un chantier de Port-Méridien ou rapporter un composant de quête : c'est ce que la décision A coupe.
- Aucune « archive originale » ne s'est jamais jouée dans une sauvegarde isolée : les 206 reconstitutions générées se jouaient déjà dans la campagne réelle. Leur reprise est donc inchangée ; rien à fermer.
- Les étiquettes : la carte de chaque mission affiche sa classe (« ARCHIVE MIRE », « ANNEXE · HÉRITAGE »…) à la place du mode ; le filtre des opérations garde ses valeurs, « MIRE » liste désormais les archives fidèles et un groupe « Annexes » est ajouté. Les **noms** générés (« … — Adaptation MIRE 001 ») restent dans le catalogue ; depuis la décision MC-1 du 2026-11-29, le joueur voit un nom d'annexe propre (voir ci-dessous).

## Noms des annexes (décision MC-1 du 2026-11-29)

Code : `src/annex-mission-names-v188.js` ; suite : `scripts/verify-annex-names-v188.mjs`. Les 206 `pair-NNN-mire` (classe `annex-archive`) sont renommés **à l'affichage** (couche par identifiant ; la déclaration du catalogue, épinglée par le reçu Fiorina, et les sauvegardes ne changent pas). Nom = lieu (monde porteur sans suffixe de site, et un site de son premier biome) · titre selon l'objectif (16 types, trois variantes, choix par empreinte stable de l'identifiant) · époque mesurée depuis 2204 (« 82 ans après », « 177 ans avant », rien pour une œuvre non datée). FR et EN, 206 noms uniques, aucun titre d'œuvre, de scène ni de personnage. Exemples : `pair-001-mire` « USCSS Nostromo · Personne ne répond à l'anneau extérieur, 82 ans après » ; `pair-171-mire` « Fiorina 161 · Le confinement de la fonderie, 25 ans après » ; `pair-018-mire` « New Galveston · Les filtres de la fonderie ». Lu par les cartes d'opération, la liste du Commandement, le plan d'opération, le titre de mission et le journal stratégique. Les échos `pair-NNN-frontier` gardent leur nom (question MC-1b). Tous les noms sont **[PROPOSÉ]**.

## Noms des échos (décision MC-1b du 2026-11-29)

Même couche et même code que les annexes (`buildEchoMissionNamesV188`, `src/annex-mission-names-v188.js`) : les 206 `pair-NNN-frontier` (« <monde> — Écho NNN » au catalogue, déclaration inchangée) s'affichent sous un nom propre FR/EN formé du **lieu** (leur monde porteur et un site de son biome), du **type** (l'objectif) et de l'**époque** (l'œuvre dont ils sont l'écho, mesurée depuis 2204). Les noms d'annexes sont construits d'abord et ne bougent pas ; un écho dont la variante est prise passe à la suivante, puis au second biome, puis aux titres génériques (« L'opération … »). 206 noms uniques, jamais identiques à un nom d'annexe ; suite : `scripts/verify-owner-decisions-20261129b-v188.mjs`.

## Tableau

| Classe | Missions | Jouée dans |
| --- | --- | --- |
| `mire-faithful` — ARCHIVE MIRE | 2 | À part (opération solo, sans conséquence de campagne) ; récompense unique |
| `annex-heritage` — ANNEXE · HÉRITAGE | 264 | Campagne réelle |
| `annex-prequel` — ANNEXE · PRÉQUELLE | 16 | Campagne réelle |
| `annex-archive` — ANNEXE · ARCHIVE ORIGINALE | 231 (206 générées + 25 archives de la bible §26) | Campagne réelle (déjà le cas avant la décision) |
| `campaign` — CAMPAGNE | 261 | Campagne réelle (hors lien franchise) |
| **Total** | **774** | |

### Missions nommées (hors paires générées)

| Identifiant | Nom | Monde | Classe | Règle | Œuvre / lieu | Année |
| --- | --- | --- | --- | --- | --- | --- |
| `signature-01` | Tantalus: Sevastopol | `world-04-sevastopol` | `annex-heritage` | franchise-world | Sevastopol | avant 2204 (§21.3) |
| `signature-02` | Echo-9: Purdan | `world-09-purdan` | `annex-heritage` | franchise-world | Purdan | avant 2204 (§21.3) |
| `signature-03` | Apex: USM Auriga | `world-14-usm-auriga` | `annex-prequel` | franchise-world | USM Auriga | 2381 |
| `signature-04` | Crucible: New Albion | `world-19-new-albion` | `annex-heritage` | licensed-world-no-event | New Albion | non confirmée |
| `signature-05` | Neuro-Xeno: Korari | `world-24-korari` | `annex-heritage` | licensed-world-no-event | Korari | non confirmée |
| `signature-07` | Tantalus: LV-223 — Reach | `world-34-lv-223-reach` | `annex-heritage` | frontier-site | LV-223 | avant 2204 (§21.3) |
| `signature-08` | Echo-9: Katanga — Depths | `world-39-katanga-depths` | `annex-heritage` | frontier-site | Katanga | avant 2204 (§21.3) |
| `signature-09` | Apex: Jackson’s Star — Drift | `world-44-jackson-s-star-drift` | `annex-heritage` | frontier-site | Jackson’s Star | avant 2204 (§21.3) |
| `signature-10` | Crucible: Gateway Station — Prime | `world-49-gateway-station-prime` | `annex-heritage` | frontier-site | Gateway Station | avant 2204 (§21.3) |
| `signature-15` | Apex: Ceto | `world-10-ceto` | `annex-heritage` | licensed-world-no-event | Ceto | non confirmée |
| `signature-16` | Crucible: USCSS Nostromo | `world-15-uscss-nostromo` | `annex-heritage` | franchise-world | USCSS Nostromo | avant 2204 (§21.3) |
| `signature-17` | Neuro-Xeno: LV-1201 | `world-20-lv-1201` | `annex-prequel` | franchise-world | LV-1201 | 2230 |
| `signature-18` | Red Hive: LV-742 | `world-25-lv-742` | `annex-heritage` | franchise-world | LV-742 | avant 2204 (§21.3) |
| `signature-20` | Echo-9: Fiorina 161 — Basin | `world-35-fiorina-161-basin` | `annex-heritage` | frontier-site | Fiorina 161 | avant 2204 (§21.3) |
| `signature-22` | Crucible: Renaissance Station — Station | `world-45-renaissance-station-station` | `annex-heritage` | frontier-site | Renaissance Station | avant 2204 (§21.3) |
| `signature-24` | Red Hive: Ryushi — Depths | `world-55-ryushi-depths` | `annex-heritage` | frontier-site | Ryushi | avant 2204 (§21.3) |
| `special-nostromo-v131` | MIRE · NOSTROMO | `world-15-uscss-nostromo` | `mire-faithful` | faithful-reconstruction | Alien (1979) | 2122 |
| `special-alien3-fiorina-161` | MIRE · FIORINA 161 | `world-05-lethe` | `mire-faithful` | faithful-reconstruction | Alien 3 (1992) | 2179 |

### Paires générées par œuvre (`pair-001` à `pair-206`)

| Œuvre (`source`) | Année | Reconstitutions `pair-NNN-mire` | Classe | Échos `pair-NNN-frontier` | Classe |
| --- | --- | --- | --- | --- | --- |
| Alien 1979 | 2122 | 8 | `annex-archive` | 8 | `annex-heritage` |
| Aliens 1986 | 2179 | 8 | `annex-archive` | 8 | `annex-heritage` |
| Alien 3 | 2179 | 8 | `annex-archive` | 8 | `annex-heritage` |
| Alien Resurrection | 2381 | 8 | `annex-archive` | 8 | `annex-prequel` |
| Prometheus | 2093 | 8 | `annex-archive` | 8 | `annex-heritage` |
| Alien Covenant | 2104 | 8 | `annex-archive` | 8 | `annex-heritage` |
| Alien Romulus | 2142 | 8 | `annex-archive` | 8 | `annex-heritage` |
| Alien Earth | 2120 | 8 | `annex-archive` | 8 | `annex-heritage` |
| Alien Isolation | 2137 | 8 | `annex-archive` | 8 | `annex-heritage` |
| Aliens Colonial Marines | 2179 | 8 | `annex-archive` | 8 | `annex-heritage` |
| Aliens Dark Descent | 2198 | 7 | `annex-archive` | 7 | `annex-heritage` |
| Aliens Fireteam Elite | 2202 | 7 | `annex-archive` | 7 | `annex-heritage` |
| Aliens Rogue Incursion | non confirmée | 7 | `annex-archive` | 7 | `annex-heritage` |
| AVP 2000 | non confirmée | 7 | `annex-archive` | 7 | `annex-heritage` |
| AVP 2010 | non confirmée | 7 | `annex-archive` | 7 | `annex-heritage` |
| AVP Jaguar | non confirmée | 7 | `annex-archive` | 7 | `annex-heritage` |
| AVP Arcade | non confirmée | 7 | `annex-archive` | 7 | `annex-heritage` |
| Aliens Armageddon | non confirmée | 7 | `annex-archive` | 7 | `annex-heritage` |
| Alien Infestation | non confirmée | 7 | `annex-archive` | 7 | `annex-heritage` |
| Alien RPG | non confirmée | 7 | `annex-archive` | 7 | `annex-heritage` |
| Dark Horse | non confirmée | 7 | `annex-archive` | 7 | `annex-heritage` |
| Fire and Stone | non confirmée | 7 | `annex-archive` | 7 | `annex-heritage` |
| Kenner | non confirmée | 7 | `annex-archive` | 7 | `annex-heritage` |
| NECA | non confirmée | 7 | `annex-archive` | 7 | `annex-heritage` |
| Alien Crucible | non confirmée | 7 | `annex-archive` | 7 | `annex-heritage` |
| William Gibson Alien III | non confirmée | 7 | `annex-archive` | 7 | `annex-heritage` |
| Official Shorts | non confirmée | 7 | `annex-archive` | 7 | `annex-heritage` |
| Alien 5 archives | non confirmée | 7 | `annex-archive` | 7 | `annex-heritage` |

### Missions de campagne sans lien franchise

109 missions (campagne principale, Port-Méridien, Asphodèle, Acte V, « La Saison des Reines », Arbiter, opérations spéciales sur des mondes du projet, signatures sur des mondes du projet) : `signature-06`, `signature-11`, `signature-12`, `signature-13`, `signature-14`, `signature-19`, `signature-21`, `signature-23`, `special-narrative-qz17`, `special-alpha-bravo-doctrine`, `special-alien-survival-systems`, `special-cargo-brutal`, `special-black-cocoon`, `special-apc-convoy`, `special-c12-horde`, `special-archive-relay`, `special-jeri-v131`, `special-atax-v131`, `special-eloise-v131`, `special-titan-v131`, `special-z110-v131`, `special-queen-mother-v131`, `special-hive-world-v131`, `special-pangaea-v131`, `special-black-abyss-v131`, `special-broodstorm-v131`, `station-s1`, `station-s2`, `station-s3`, `station-s4`, `station-a-echo8`, `station-a-grue`, `station-a-journaux`, `station-a-hydro`, `station-a-sonde`, `station-a-cassius`, `station-a-bishop`, `station-c-conduits`, `station-c-relais`, `station-c-epave`, `station-c-pression`, `station-c-nid`, `station-c-synthetique`, `orig-asphodele-2`, `act5-last-run`, `act5-depot-queen`, `act5-port-walls`, `act5-evacuation`, `colony-c1`, `colony-c2`, `colony-c3`, `colony-c4`, `colony-a-quai`, `colony-a-ferro`, `colony-a-abri`, `colony-a-seegson`, `colony-a-balise`, `colony-a-crucible`, `colony-a-converti`, `colony-l-reservoir`, `colony-l-moissonneurs`, `colony-l-murs`, `colony-l-filtres`, `colony-l-peripherie`, `colony-l-disparus`, `colony-l-chargeur`, `colony-l-ouverture`, `special-arbiter-01-freight`, `special-arbiter-02-gallery`, `special-arbiter-03-custody`, `special-arbiter-04-arbitration`, `special-arbiter-05-isolation`, `special-arbiter-06-local`, `queens-1-1-quai`, `queens-1-2-bassins`, `queens-1-5-rask`, `queens-a-navarre`, `queens-a-filets`, `queens-a-phare`, `queens-l-bassin`, `queens-l-canots`, `queens-l-boites`, `queens-2-1-relais`, `queens-2-2-sol`, `queens-2-4-aire`, `queens-2-5-carte`, `queens-a-mineurs`, `queens-a-rask`, `queens-a-sorensen`, `queens-a-grue`, `queens-l-galerie`, `queens-l-falaise`, `queens-l-chargeur`, `queens-3-1-peau`, `queens-3-2-ombelle`, `queens-a-ombelle`, `queens-a-echantillon`, `story-quai-nord`, `story-route-depot`, `story-moyeu`, `story-recuperation`, `colony-a-ecole`, `colony-a-pluie`, `colony-a-registre`, `colony-a-ferme`, `station-a-kessler`, `station-a-ivarsson`, `station-a-anneau`, `station-a-sas`.
