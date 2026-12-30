# V139 — Contrats techniques A02 lanceur indépendant
Sources: V132/V138; vercel.json c45840d, manifest.webmanifest 4586e16, sw.js 8a36ea1 (extrait), build-release-v143.mjs c62609c (extrait). Racine actuelle ATF, rewrite catch-all vers index.html, PWA start_url /, build stamp exige ancres ATF uniques. Ne pas remplacer index sans adapter distribution et tests. 
## Architecture proposée
Pré-menu neutre /, entrée historique /tantalus, entrée /uscm, routes exactes à valider; conserver liens historiques et xeno-trials/depth-lab. Documents séparés recommandés pour isolation et déchargement, pas deux moteurs simultanés. Route inconnue et offline explicites. PWA historique à préserver via stratégie migration validée; caches distincts, pas suppression globale. 
## Prompts atomiques (subdivisions A02, pas nouveaux IDs admis)
1. Audit route/build/PWA: lire fichiers complets et QA, établir baseline et table URL->document; proposer patch minimal et rollback. Preuve build et routes historiques.
2. Pré-menu: deux titres exacts, cartes égales, clavier/tactile, FR/EN, reduced motion; aucun import moteur avant choix. Preuve réseau et captures.
3. Entrée ATF: préserver intro, ancres de version, menu, profils, DLC et liens. Preuve tests V138.
4. Entrée USCM: intro indépendante skip/replay, menu continuer/nouvelle campagne/charger/carrière/archives/extensions/options/crédits/retour; désactiver fonctions indisponibles avec explication. Preuve navigation et accessibilité.
5. Lifecycle: disposer GPU/audio/listeners, annuler streaming, sauvegarde cohérente, retour explicite; ne pas écraser ATF. Preuve 20 alternances et traces ressources.
6. Distribution: intégrer build Vite sans casser dist historique, hashes/sourceCommit, routes et SW scope, cache versionné, offline et update. Preuve check/build/check:built, QA PWA.
7. Certification: baseline vs candidat, mobile/desktop, clavier, focus, back/reload/deep links, WebGL indisponible, erreurs, sauvegardes fixtures inchangées. Aucun PASS sans logs.
A01 doit être validé avant implémentation. Aucun runtime, build, test ou déploiement effectué. V122 absent et liens Bible V105+ en attente.
