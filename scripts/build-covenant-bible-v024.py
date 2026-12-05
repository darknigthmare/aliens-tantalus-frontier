"""Reproduce the V024 Weyland addendum from intact originals and native QA."""
from copy import deepcopy
import hashlib
import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOC = ROOT / 'docs/covenant'
sha = lambda path: hashlib.sha256((ROOT / path).read_bytes()).hexdigest()
load = lambda path: json.loads((ROOT / path).read_text())


def main():
    previous_path = 'docs/covenant/BIBLE_COVENANT_V023.json'
    assert sha(previous_path) == '5a643b0c4d2cc8a0a0698ad799070d4a04d66de0bf0e19efe00819d3a690941e'
    previous = load(previous_path)
    source_path = 'assets/openai/sprites/alien-covenant-v024/manifest.json'
    source = load(source_path)
    review_path = 'docs/covenant/NPC_WALK_ADMISSIONS_V024.json'
    review = load(review_path)
    runtime_path = 'dlc/covenant/sprites-v011.json'
    runtime = load(runtime_path)
    evidence_path = 'docs/covenant/qa/v024/browser.json'
    evidence = load(evidence_path)
    assert review['sourceManifestSha256'] == sha(source_path)
    assert len(source['assets']) == 8 and len(source['cycles']) == 1
    assert runtime['release'] == '0.24.0' and len(runtime['assets']) == 131 and len(runtime['cycles']) == 12
    assert sum(len(row['frames']) for row in runtime['cycles']) == 96
    assert evidence['ok'] and len(evidence['checks']) == 46 and all(row['ok'] for row in evidence['checks'])
    assert evidence['sourceBefore'] == evidence['sourceAfter'] and not evidence['errors']
    index = deepcopy(previous['assetIndex'])
    for row in source['assets']:
        index.append({key: row[key] for key in ('id', 'path', 'width', 'height', 'bytes', 'sha256')}
                     | dict(title='Weyland — ' + row['phaseName'], sourceManifest=source_path,
                            verified1to1=False, exact=False, currentAdmission='runtime'))
    assert len(index) == 187 and sum(row['currentAdmission'] == 'runtime' for row in index) == 131
    summary = {**previous['summary'], 'pngs': 187, 'productionPngs': 187, 'newPngs': 8,
               'runtimePngs': 131, 'catalogueOnlyPngs': 56, 'currentRuntimeVersion': '0.24.0',
               'newRuntimeAdmissions': 8, 'newRuntimePropOccurrences': 0, 'servedCycles': 12,
               'npcWalkCycles': 8, 'animationPhases': 96, 'publishedWalkCycles': 12,
               'publishedAnimationPhases': 96, 'animationImagesIncludingIncomplete': 101,
               'movingNpcProfilesWithoutWalkPng': 8, 'movingNpcProfilesWithoutPublishedWalkPng': 8,
               'movingNpcProfilesWithoutIntegratedWalkPng': 8, 'newPrimaryReferenceImages': 0,
               'filmReferenceImagesReinspected': 2, 'primaryReferenceImagesReinspected': 0}
    remaining = [item.replace('Neuf profils PNJ mobiles', 'Huit profils PNJ mobiles')
                 for item in previous['remainingWork']]
    remaining.insert(0, 'Weyland possède huit phases adaptées à sa route du tableau indépendant ; chaussures, bas du costume, vue inverse, mouvement et visage restent non certifiés au film.')
    native_draws = evidence['contexts'][0]['observation']['draws']
    assert len(native_draws) == 16 and {row['facing'] for row in native_draws} == {-1, 1}
    bible = dict(schemaVersion=1, title='Alien: Covenant — V024 : marche de Weyland',
        version='0.24.0', date='2026-12-03', documentKind='focused-continuation-addendum',
        baselineCommit='73aab3334cdc56cc72138ec155cc91938c5981ef', exact=False, verified1to1=False,
        inherits=dict(path=previous_path, sha256=sha(previous_path),
                      scope='Bibles V017–V023, contextes historiques et QA conservés.'),
        summary=summary, coverage={**previous['coverage'], 'historicalProductionPngs': 179,
            'newProductionPngs': 8, 'productionPngs': 187, 'cumulativeProductionPngs': 187,
            'runtimePngs': 131, 'catalogueOnlyProductionPngs': 56, 'runtimePromotions': 0,
            'newNativePropOccurrences': 0}, assetIndex=index, newAssets=source['assets'],
        runtimePromotions=[], newCycle=source['cycles'][0],
        productionManifest=dict(path=source_path, sha256=sha(source_path)),
        admissionReview=dict(path=review_path, sha256=sha(review_path)),
        runtimeManifest=dict(path=runtime_path, sha256=sha(runtime_path)),
        historicalRuntime=dict(path='docs/covenant/history/RUNTIME_V023.json',
            sha256=sha('docs/covenant/history/RUNTIME_V023.json'), images=123, cycles=11),
        referenceImages=source['sourceReferences'],
        poseReview=dict(status='Illustrated phases inspected; native isolated-scene loop observed; independent review recorded separately.',
            distinctPassingAndToeOff=True, discardedCandidatesInProduction=False,
            discardedCandidateCount=source['discardedCandidateCount'],
            limits='Suit lower tailoring, footwear, camera, reverse view and face are adapted; no filmed gait or1:1 certification.'),
        nativeConsumer=source['nativeConsumer'],
        scope=dict(nativeSimulationChanged=False, actorRouteChanged=False, actorSpeedChanged=False,
            retirementRuleChanged=False, noRetirementRuleInvented=True, isolatedTableau=True, campaignSaveWritesAdded=False, historicalPngPixelsChanged=False, newPngPixelsRetouched=False,
            saveFormatChanged=False, connections=67, thresholds=134, propInstances=630,
            scalePolicy=source['scalePolicy'], pixelsToWorldScale=source['pixelsToWorldScale'],
            admission='Only the complete Weyland cycle, exact whiteroom actor weyland-opening/profile and actual observed displacement; native fallback otherwise.'),
        evidence=dict(node=dict(command='node --test modules/covenant/qa/sprite-v011.test.cjs',
            tests=79, passed=79, failed=0, newTests=5,
            scope='Canvas/Image doubles; unchanged native independent-tableau patrol, eight phases both ways, pause, scope/state/airborne rejection, archive resumption, scene exit scope and failed-phase isolation.'),
            browser=dict(path=evidence_path, sha256=sha(evidence_path), checks=46, passed=46,
                contexts=4, decodedOriginalPngs=8, nativeDirectionalPhaseCombinations=16, pageErrors=0,
                fixture=evidence['fixture'], limitations=evidence['limitations'],
                sourceHashes=evidence['sourceBefore'])),
        movingNpcProfilesWithoutWalkIds=['walter-injured', 'david', 'lope', 'rosenthal', 'hallett',
                                        'ledward', 'ankor', 'cole'],
        remainingWork=remaining,
        certification='Huit nouveaux originaux forment une marche adaptée, consommée par le vrai acteur Weyland. Aucune fidélité1:1 au film ni capture de mouvement certifiée.')
    (DOC / 'BIBLE_COVENANT_V024.json').write_text(json.dumps(bible, ensure_ascii=False, indent=2) + '\n')
    md = '''# Alien: Covenant — V024 : Weyland marche dans la pièce blanche

**Huit nouveaux PNG originaux** forment un cycle complet de Weyland, consommé par l’acteur existant `weyland-opening` du tableau indépendant `whiteroom`. Les onze cycles précédents sont conservés. **187 images uniques : 131 dans le rendu, 56 au catalogue ; 12 cycles et 96 phases**, dont huit marches PNJ. Huit profils mobiles restent sans marche intégrée.

Cette annexe hérite de la [bible V023](BIBLE_COVENANT_V023.md). Les bibles V017–V023, leurs QA, leurs contextes historiques et les PNG antérieurs gardent leurs octets. [Inventaire JSON](BIBLE_COVENANT_V024.json) · [Lecture visuelle](BIBLE_COVENANT_V024.html).

## Références et production

Les [huit originaux V024](../../assets/openai/sprites/alien-covenant-v024/manifest.json) conservent leurs dimensions natives1024×1536 et leurs octets ImageGen, sans découpe, recoloration ni redimensionnement. Deux premiers candidats de qualité insuffisante ont été écartés hors production : attribution du contact opposé05, puis transfert04 trop proche du contact. Leurs empreintes et raisons restent documentées ; ils ne sont pas ajoutés aux187 originaux. Aucun refus de modération historique n’est relancé ou contourné.

Deux photogrammes du prologue, republiés par AvP Central et crédités au film, ont été téléchargés et inspectés : gros plan de Weyland et vue du piano où il se tient debout à l’arrière-plan. Le personnage en blanc au premier plan est David. **Weyland porte un costume vert forêt sombre, une chemise presque noire et un bouton de veste clair**, avec les mains derrière le dos. Le vieux résumé procédural « tenue claire » ne constitue pas une mesure du costume filmique. L’idle V011 intact guide la continuité d’identité et de proportions.

Les chaussures, le bas des jambes occulté par le piano, le dos, la vue inversée et les phases de marche restent des reconstructions. La ressemblance faciale, les fines coutures et les petites variations de caméra ne sont pas certifiées. Les images du film sont hébergées par une source secondaire ; aucune nouvelle photographie d’éditeur primaire n’est revendiquée. **Aucune fidélité1:1 ni capture de mouvement filmique n’est certifiée.**

Les contacts01/05, compressions02/06, passages03/07 sous le bassin et transferts04/08 ont des rôles distincts. La marche calme conserve les mains derrière le dos ; elle ne crée aucun dialogue, événement ou nouvel arc.

## Consommateur natif et isolement

Weyland suit sa route native x1520→1590/z0,68 à22 unités/s ; la tolérance d’arrivée du moteur explique une amplitude observée d’environ1520→1578,3 avant le retour. Le tableau n’a aucune sortie physique vers le Covenant. **Aucun acteur, parcours, solide, raccord campagne ou critère de retrait n’est ajouté.** Weyland n’a pas de règle `untilVisited` ; quitter le tableau et reprendre la campagne ne le transforme pas en présence de campagne.

Le rendu exige l’acteur, le profil et la salle exacts, des mains libres, une position au sol et un déplacement consécutif réellement observé. La pause fige la dernière phase observée ; un blocage, une position aérienne, un autre profil ou une autre salle conservent le repli natif. Une phase indisponible retire tout le cycle de Weyland ; les autres costumes restent disponibles.

Bornes alpha mesurées à32, échelle pixels/monde commune et hauteur maximale122 unités, comme l’idle historique. Le pivot horizontal utilise la médiane des centres de la plus large plage alpha continue dans la bande52–55% de hauteur visible du tronc. L’ancrage vertical reste le bas alpha mesuré et la projection native du sol. Aucun pixel n’est retouché ; les faibles résidus d’alpha des bords restent déclarés.

## Vérification

- **79/79 tests sprites Node**, dont cinq nouveaux : préservation des123 admissions et11 cycles, périmètre strict, huit phases dans les deux sens, pause, états incompatibles/aériens, export/import, portée de scène et défaillance d’une phase. Aucune condition de retrait n’est inventée.
- **46/46 contrôles Chromium**, quatre contextes : bureau et mobile émulé, normaux et requête de `weyland-walk-04.png` interrompue. Huit originaux décodés et16 combinaisons phase/direction observées ; appuis au sol, pause exacte et état du moteur préservé. Zéro erreur de page.
- [Reçu navigateur](qa/v024/browser.json), [rendu bureau](qa/v024/desktop-normal.png), [repli bureau](qa/v024/desktop-failed-weyland-phase.png), [rendu mobile émulé](qa/v024/mobile-normal.png), [repli mobile](qa/v024/mobile-failed-weyland-phase.png).
- Le parcours utilise les vrais boutons : nouvelle campagne, pause/menu, Prologue, déplacement clavier ou commande tactile émulée jusqu’àx≥1320, sortie du tableau puis Reprendre. Aucune position de joueur/acteur, route, vitesse, phase, direction ou horloge n’est affectée par le test. L’instrumentation du renderer lit les projections ; un export/import explicite de la scène vérifie la reprise. Les octets de l’archive campagne sont inchangés pendant la visite et sa sortie, puis la reprise retrouve sa progression antérieure sans Weyland.
- Ce parcours ciblé ne remplace ni une campagne entière ni un test sur téléphone physique. L’export de scène reste distinct de l’archive de campagne.
- `--verify-history v023` reconstruit les trois formats V023 dans un contexte isolé123 images/11 cycles. Les modes V017–V022 restent stricts ; le runtime131 courant n’est jamais remplacé.

```sh
python3 -B scripts/sync-covenant-sprites-v011.py
node --test modules/covenant/qa/sprite-v011.test.cjs
python3 -B scripts/qa-covenant-npc-v024.py --output /tmp/covenant-npc-v024-recette
python3 -B scripts/build-covenant-bible-v019.py --verify-history v023
python3 -B scripts/build-covenant-bible-v024.py
```

## Manques conservés

''' + '\n'.join('- ' + item for item in remaining) + '\n'
    for before, after in [('natives1024','natives 1024'),('opposé05','opposé 05'),('transfert04','transfert 04'),
                          ('aux187','aux 187'),('fidélité1:1','fidélité 1:1'),('contacts01','contacts 01'),
                          ('compressions02','compressions 02'),('passages03','passages 03'),('transferts04','transferts 04'),
                          ('à22','à 22'),('environ1520','environ 1520'),('à32','à 32'),('maximale122','maximale 122'),
                          ('bande52','bande 52'),('des123','des 123'),('et11','et 11'),('et16','et 16'),
                          ('jusqu’àx','jusqu’à x'),('isolé123','isolé 123'),('runtime131','runtime 131')]:
        md = md.replace(before, after)
    (DOC / 'BIBLE_COVENANT_V024.md').write_text(md)
    frames = [row['path'] for row in source['assets']]
    figures = ''.join('<figure><img src="qa/v024/' + name + '.png" alt="' + label + '"><figcaption>' + label + '</figcaption></figure>'
        for name, label in [('desktop-normal', 'Bureau : route native Weyland dans le tableau indépendant'),
                            ('desktop-failed-weyland-phase', 'Bureau : phase indisponible, repli natif'),
                            ('mobile-normal', 'Mobile émulé : route native Weyland'),
                            ('mobile-failed-weyland-phase', 'Mobile émulé : phase indisponible, repli natif')])
    page = '''<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Covenant — V024 Weyland</title><style>body{margin:0;background:#101b20;color:#e5eee7;font:17px/1.6 system-ui,sans-serif}main{max-width:1200px;padding:32px 20px;margin:auto}a{color:#a7ddd0}h1{font-size:clamp(28px,5vw,46px);line-height:1.15}figure{margin:0 0 24px;padding:16px;background:#1a2c31;border:1px solid #345658}figure img{display:block;width:100%;height:auto}.preview{height:470px;display:grid;place-items:center;background:#304341}.preview img{height:450px;max-width:100%;object-fit:contain}button{padding:10px;font:inherit;color:inherit;background:#203c40;border:1px solid #759b90}.note{border-left:4px solid #d5bd79;padding-left:16px}nav{display:flex;gap:20px;flex-wrap:wrap}</style><main><nav><a href="BIBLE_COVENANT_V024.md">Bible Markdown</a><a href="BIBLE_COVENANT_V024.json">Inventaire JSON</a><a href="BIBLE_COVENANT_V023.html">V023 préservée</a><a href="qa/v024/browser.json">Preuve Chromium</a></nav><h1>Weyland marche dans la pièce blanche</h1><p>8 nouveaux originaux ·187 PNG au total ·131 dans le rendu ·56 au catalogue ·12 cycles ·96 phases</p><p>La route existante du tableau indépendant consomme le cycle. Huit profils mobiles restent sans marche intégrée. Aucun corridor, récit ou critère de retrait n’est créé.</p><p class="note">Les photogrammes documentent visage, costume vert et posture ; chaussures, vues absentes et mouvement restent adaptés. Aucune fidélité1:1 certifiée.</p><button id="toggle">Mettre l’aperçu en pause</button><div class="preview"><img id="walk" alt="Aperçu de catalogue du cycle Weyland" src="../../''' + frames[0] + '''"></div><p>L’aperçu montre les huit fichiers originaux ; captures et reçu vérifient séparément le parcours natif, les appuis, la pause, les replis et l’isolement de l’archive campagne. 79 tests sprites et46 contrôles Chromium réussis par les boutons et commandes réels.</p>''' + figures + '<h2>Manques conservés</h2><ul>' + ''.join('<li>' + html.escape(item) + '</li>' for item in remaining) + '''</ul></main><script>const frames=FRAMES,img=document.querySelector('#walk'),button=document.querySelector('#toggle');let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,time=0,last=performance.now();function label(){button.textContent=playing?'Mettre l’aperçu en pause':'Lire l’aperçu';button.setAttribute('aria-pressed',String(playing))}button.onclick=()=>{playing=!playing;label()};label();function tick(now){if(playing)time+=Math.max(0,Math.min(.1,(now-last)/1000));last=now;let src='../../'+frames[Math.floor((time*2.1/(2*Math.PI)%1)*8)];if(img.getAttribute('src')!==src)img.src=src;requestAnimationFrame(tick)}requestAnimationFrame(tick);</script></html>'''
    page = page.replace('FRAMES', json.dumps(frames)).replace('fidélité1:1','fidélité 1:1').replace('et46','et 46')
    (DOC / 'BIBLE_COVENANT_V024.html').write_text(page)
    print(json.dumps(dict(originals=187, runtime=131, catalogue=56, newOriginalPngs=8,
                          cycles=12, phases=96, bibleSha256=sha('docs/covenant/BIBLE_COVENANT_V024.json'))))


if __name__ == '__main__':
    main()
