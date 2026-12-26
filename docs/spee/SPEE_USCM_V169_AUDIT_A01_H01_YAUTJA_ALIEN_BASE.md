# V169 — Reçu d'audit A01 / H01 : Yautja_Base, Alien_Base, Vite, Chromium & Prototype 6 secteurs — USCM : THE PERPETUAL CONQUEST

Statut : reçu factuel de vérifications réellement exécutées le **2026-12-25** sur `docs/spee-uscm-foundation` (base `27269913`). N'accorde aucune certification globale `VERIFIED_1TO1` et ne clôture pas l'intégralité d'H01 tant que le dépôt privé `darknigthmare/alien_base` n'est pas directement accessible depuis l'environnement d'exécution.

## 1. Inspection réelle de `darknigthmare/Yautja_Base` (dépôt public)
- **Révision relue** : `main` @ **`ae297941f0e024cc35bf3a0bd21f1b2886815920`** (push `2026-12-25T02:41:43Z`, PR #12 *Audit: traceable customisation consolidation review*).
- **Métriques relues (`README.md`)** : `1 473` fiches documentaires (`513` `verified`, `274` `partial`, `686` `to_verify`), `261` œuvres/éditions, `360` sources, `130` correspondances jeux, **`33` liens publics vers des IDs `Alien_Base`**, `0` actif certifié 1:1.
- **Politique fédérée vérifiée (`docs/ALIEN_BASE_FEDERATION_POLICY.md`, 18 déc. 2026)** :
  - `Alien_Base` est le référentiel propriétaire des entités exclusivement *Alien* (organismes, castes, Ingénieurs, synthétiques, USCM, équipements, armes, véhicules, lieux, organisations, technologies).
  - `Yautja_Base` conserve les entités *Yautja* et les références contextuelles *AVP*, sans dupliquer les identités biologiques centrales *Alien* ; tout jeu consomme des snapshots autorisés et jamais un dépôt privé au runtime.
- **Preuves concrètes extraites des crosswalks publics de `Yautja_Base`** (`data/research/alien-base-*.json`, `catalog/species.md`, blob cible `darknigthmare/alien_base:data/entities.v1.json` = `393e88526dd16cd67c730761f23f68c4d8b97145`) :
  1. **Résolution définitive `Kalisk` (`BIO68-12`)** : `yautja-film-kalisk` provient officiellement de ***Predator: Badlands*** (`licensed · Predator: Badlands`, `partial`). **Exclu de la continuité *Alien* standard et confiné à `avp-opt-in`** (mis à jour dans [V162](SPEE_USCM_V162_BESTIAIRE_ANATOMIE_COMPORTEMENT_1TO1.md)).
  2. **Identifiants maîtres `Alien_Base` confirmés publiquement** : `bio.xenomorph.drone`, `bio.xenomorph.warrior`, `bio.xenomorph.runner`, `bio.xenomorph.crusher`, `bio.xenomorph.queen`, `bio.xenomorph.predalien`, `bio.synthetic.combat-synthetic`, `faction.uscm`, `faction.weyland-yutani`, `item.m41a-pulse-rifle`, `item.m56-smartgun`, `vehicle.p-5000-powered-work-loader`, `vehicle.combat-power-loader`, `vehicle.ud-4l-cheyenne-dropship`.
  3. **Frontières strictes *AVP* / *Badlands* confirmées** : `yautja-film-weyland`, `yautja-game-2010-character-karl-bishop-weyland`, `yautja-film-avpr-detail-ms-yutani`, `yautja-film-weyland-yutani-badlands` et `yautja-toy-prime1-thia-uniform` sont explicitement séparés (`exact_identity_verified: false`, `preserve_local_id: true`), confirmant l'isolation `avp-opt-in` de [V146](SPEE_USCM_V146_CHRONOLOGIE_CONTINUITES.md) et [V158](SPEE_USCM_V158_ARCHIVES_HISTORIQUES_AVP_NMS.md).
  4. **Faux positifs écartés documentés** : `yautja-film-falconer-drone` exclu de `bio.xenomorph.drone`, `yautja-toy-hiya-avp-warrior-revised-armor` exclu de `bio.xenomorph.warrior`.

## 2. Inspection réelle d'`Alien_Base` (frontière privée + projections autorisées)
- **Accès API dépôt privé `darknigthmare/alien_base`** : bloqué par le scope du jeton GitHub de cette VM (`GraphQL: Resource not accessible by integration (repository)`). Conformément aux règles de sécurité, aucun contournement n'est tenté et aucune donnée privée brute n'est exposée.
- **Projections publiques autorisées et relues localement dans ce dépôt** :
  - [`src/alien-base-snapshot-v1.js`](../../src/alien-base-snapshot-v1.js) (commit amont `284e9da402b5be0da3f561459ea96224e9d59b6c`, PR9) : `46` dossiers `ab:*`, `200` fiches d'armes (dont `129` `proposed-*` `research-only`), `84` entités maîtres, `45` propositions `source-version-review-pending` (non activées automatiquement).
  - [`docs/development/data/ALIEN_BASE_PR7_REGISTRY_V1.json`](../development/data/ALIEN_BASE_PR7_REGISTRY_V1.json) (`v0.1.1`) : `88` fiches, `22` sources (a permis de détecter et d'écarter la collision `Kestrel` dans [V163](SPEE_USCM_V163_SILENT_COLONY_UNIFORMES_1TO1.md)).
  - [`docs/development/ALIEN_BASE_SYNC.md`](../development/ALIEN_BASE_SYNC.md) : empreintes SHA-256 des 4 fichiers sources et règles de non-fusion par nom.
- **Conséquence H01** : pour dépouiller les `791` notices filtrées complètes d'`Alien_Base` (`ELEMENTS.md` / `data/entities.v1.json`) au-delà de la projection publique, rattacher le dépôt privé aux ressources du projet ou exécuter `scripts/sync-alien-base-v1.mjs` en environnement autorisé.

## 3. Preuves techniques A01 exécutées le 2026-12-25
### A. Build Vite `tools/spee-preview`
- **Commande** : `npm --prefix tools/spee-preview install --no-package-lock --ignore-scripts --no-audit --no-fund && npm --prefix tools/spee-preview run build` (`vite 7.2.2`, `three 0.180.0`).
- **Résultat** : **PASS** (`✓ 28 modules transformed`, `✓ built in 4.39s`) :
  - `dist/index.html` (`0.85 kB`), `dist/deck.html` (`1.39 kB`)
  - `dist/assets/orbit-Dw8lS1zv.js` (`5.03 kB`), `dist/assets/deck-BLUSdJU3.js` (`28.08 kB`), `dist/assets/three.module-CRlHEUdh.js` (`704.26 kB` / gzip `181.45 kB`, avertissement Rollup chunk > 500 kB attendu pour Three.js).
- **Nettoyage** : `tools/spee-preview/node_modules` et `tools/spee-preview/dist` supprimés après QA navigateur afin de maintenir l'arbre propre pour `verify-public-release-v86.mjs`.

### B. QA navigateur Playwright Chromium headless (WebGL SwiftShader)
Test exécuté sur le build Vite servi en HTTP statique local (`127.0.0.1`, viewport `1280×720`) :
| Parcours | HTTP | Canvas | État observé | Erreurs console / page |
|---|---:|---|---|---|
| `/index.html` (orbit) | `200` | Oui | `"Prototype orbital — 6 tuiles"` | `0` / `0` |
| `/deck.html` (pont) | `200` | Oui | `"FPS · Debout · Porte fermée"`, `hudVisible: false`, 6 contrôles actifs | `0` / `0` |
| `/deck.html?mission=silent-colony` | `200` | Oui | `hudVisible: true`, `"Phase : surface ·"`, 10 contrôles actifs | `0` / `0` |
| Sauvegarde & reprise `?mission=silent-colony&resume=1` | `200` | Oui | Posture `Accroupi` restaurée (`"FPS · Accroupi · Porte fermée"`), clé `uscm.spee.silent-colony.checkpoint.v1` créée, **sentinelle 2D `atf_sentinel_v1` intacte** | `0` / `0` |

### C. Suite logique SPEE + Prototype 6 secteurs *Silent Colony* (`S1..S6`)
- **Modules étendus (non destructifs)** :
  - [`src/spee/core/collision.mjs`](../../src/spee/core/collision.mjs) : ajout de `createSilentColonySixSectorDeck()` (6 secteurs `S1..S6` à boucles, 7 portes commandables, conduit de maintenance bas `prone` `y=0.8 m` reliant `S1 <-> S4`).
  - [`src/spee/core/compartments.mjs`](../../src/spee/core/compartments.mjs) : ajout de `createSilentColonySixSectorNetwork()` (7 pièces dont chambre sas nord, 3 circuits `a`/`b`/`c`, interlock `airlock-north`, `duct-s1-s4`).
  - [`src/spee/rendering/colony-session.mjs`](../../src/spee/rendering/colony-session.mjs) : ajout de `createSilentColonySixSectorSession()` intégrant postures, circuits, terminaux de proximité (`arrival-power`, `admin-log`, `maintenance-power`, `med-survey`, `extract-beacon`), IA prédatrice non omnisciente (`xeno-ai.mjs` : ignore un Marine accroupi silencieux en `S1`, enquête sur sprint, engage à vue en `S5`), jauge `tension`, et checkpoint `version: 2`.
- **Résultat `node --test scripts/verify-spee-*.mjs`** : **`147/147 pass`, `0 fail`** (`1784.23 ms`).

### D. Baseline non-régression 2D ([V138](SPEE_USCM_V138_NON_REGRESSION_2D.md))
- Suites Node 2D exécutées et vérifiées à **100 % PASS (`692/692`, `0` échec)** :
  - `npm run test:alien-base` : `49/49` (`2 076 ms`)
  - `npm run test:audit` : `134/134` (`7 320 ms`)
  - `npm run test:player` : `294/294` (`57 477 ms`)
  - `npm run test:ship` : `86/86` (`161 956 ms`)
  - `npm run test:tantalus` : `129/129` (`25 994 ms`)
- Admission de distribution publique (`npm run check` -> `node scripts/verify-public-release-v86.mjs`) : **PASS** (`0` document privé, toutes annexes SPEE exclues du build public).

## 4. Reste à exécuter pour clore définitivement A01 / H01
1. Rattacher `darknigthmare/alien_base` (ou exécuter `sync-alien-base-v1.mjs` hors ligne) pour lever les marqueurs `[À VÉRIFIER]` restants des 8 lots `H01-VER-01..08` ([V164](SPEE_USCM_V164_AUDIT_VERIFICATION_DEDUPLICATION.md)).
2. Raccorder `createSilentColonySixSectorSession()` au rendu `deck-view.mjs` / `deck-main.mjs` (avec page/mode 6 secteurs et test navigateur Chromium complet du parcours `S1 -> S6`).
3. Exécuter la suite complète `npm run test:all` + `npm run build` + `npm run check:built` + profilage mémoire/FPS GPU réel ([V06](SPEE_USCM_V06_ENGINE_FLEET.md)).
