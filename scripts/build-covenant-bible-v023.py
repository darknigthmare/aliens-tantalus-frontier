"""Reproduce the V023 Tennessee EVA addendum from intact originals and native QA."""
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
    previous_path = 'docs/covenant/BIBLE_COVENANT_V022.json'
    assert sha(previous_path) == '2c0add1ee755e9d307ddb0839b2f0639897ca92b3b6108de89c0bff7b4c27a49'
    previous = load(previous_path)
    source_path = 'assets/openai/sprites/alien-covenant-v023/manifest.json'
    source = load(source_path)
    review_path = 'docs/covenant/NPC_WALK_ADMISSIONS_V023.json'
    review = load(review_path)
    runtime_path = 'dlc/covenant/sprites-v011.json'
    runtime = load(runtime_path)
    evidence_path = 'docs/covenant/qa/v023/browser.json'
    evidence = load(evidence_path)
    assert review['sourceManifestSha256'] == sha(source_path)
    assert len(source['assets']) == 8 and len(source['cycles']) == 1
    assert runtime['release'] == '0.23.0' and len(runtime['assets']) == 123 and len(runtime['cycles']) == 11
    assert sum(len(row['frames']) for row in runtime['cycles']) == 88
    assert evidence['ok'] and len(evidence['checks']) == 30 and all(row['ok'] for row in evidence['checks'])
    assert evidence['sourceBefore'] == evidence['sourceAfter'] and not evidence['errors']
    index = deepcopy(previous['assetIndex'])
    for row in source['assets']:
        index.append({key: row[key] for key in ('id', 'path', 'width', 'height', 'bytes', 'sha256')}
                     | dict(title='Tennessee EVA — ' + row['phaseName'], sourceManifest=source_path,
                            verified1to1=False, exact=False, currentAdmission='runtime'))
    assert len(index) == 179 and sum(row['currentAdmission'] == 'runtime' for row in index) == 123
    summary = {**previous['summary'], 'pngs': 179, 'productionPngs': 179, 'newPngs': 8,
               'runtimePngs': 123, 'catalogueOnlyPngs': 56, 'currentRuntimeVersion': '0.23.0',
               'newRuntimeAdmissions': 8, 'newRuntimePropOccurrences': 0, 'servedCycles': 11,
               'npcWalkCycles': 7, 'animationPhases': 88, 'publishedWalkCycles': 11,
               'publishedAnimationPhases': 88, 'animationImagesIncludingIncomplete': 93,
               'movingNpcProfilesWithoutWalkPng': 9, 'movingNpcProfilesWithoutPublishedWalkPng': 9,
               'movingNpcProfilesWithoutIntegratedWalkPng': 9, 'newPrimaryReferenceImages': 0,
               'filmReferenceImagesReinspected': 2, 'primaryReferenceImagesReinspected': 3}
    remaining = [item.replace('Dix profils PNJ mobiles', 'Neuf profils PNJ mobiles')
                 for item in previous['remainingWork']]
    remaining.insert(0, 'Tennessee EVA possède huit phases adaptées au parcours au sol du jeu ; articulation mécanique, détails des bottes, typographie, visage, variations de caméra et vue inversée restent non certifiés au film.')
    native_draws = evidence['contexts'][0]['observation']['draws']
    assert len(native_draws) == 16 and {row['facing'] for row in native_draws} == {-1, 1}
    bible = dict(schemaVersion=1, title='Alien: Covenant — V023 : marche de Tennessee EVA',
        version='0.23.0', date='2026-12-03', documentKind='focused-continuation-addendum',
        baselineCommit='ad140b3aad99bdf37313a1e7b2d94d4b2c504cb6', exact=False, verified1to1=False,
        inherits=dict(path=previous_path, sha256=sha(previous_path),
                      scope='Bibles V017–V022, contextes historiques et QA conservés.'),
        summary=summary, coverage={**previous['coverage'], 'historicalProductionPngs': 171,
            'newProductionPngs': 8, 'productionPngs': 179, 'cumulativeProductionPngs': 179,
            'runtimePngs': 123, 'catalogueOnlyProductionPngs': 56, 'runtimePromotions': 0,
            'newNativePropOccurrences': 0}, assetIndex=index, newAssets=source['assets'],
        runtimePromotions=[], newCycle=source['cycles'][0],
        productionManifest=dict(path=source_path, sha256=sha(source_path)),
        admissionReview=dict(path=review_path, sha256=sha(review_path)),
        runtimeManifest=dict(path=runtime_path, sha256=sha(runtime_path)),
        historicalRuntime=dict(path='docs/covenant/history/RUNTIME_V022.json',
            sha256=sha('docs/covenant/history/RUNTIME_V022.json'), images=115, cycles=10),
        referenceImages=source['sourceReferences'],
        poseReview=dict(status='Independent board review accepted as documented adaptation; native loop observed.',
            distinctPassingAndToeOff=True, discardedCandidatesInProduction=False,
            discardedCandidateCount=source['discardedCandidateCount'],
            limits='Hard-shell gait, camera, lettering and face are adapted; no filmed motion or1:1 certification.'),
        nativeConsumer=source['nativeConsumer'],
        scope=dict(nativeSimulationChanged=False, actorRouteChanged=False, actorSpeedChanged=False,
            retirementRuleChanged=False, historicalPngPixelsChanged=False, newPngPixelsRetouched=False,
            saveFormatChanged=False, connections=67, thresholds=134, propInstances=630,
            scalePolicy=source['scalePolicy'], pixelsToWorldScale=source['pixelsToWorldScale'],
            admission='Only the complete Tennessee EVA cycle, exact sailaccess actor/profile and actual observed displacement; native fallback otherwise.'),
        evidence=dict(node=dict(command='node --test modules/covenant/qa/sprite-v011.test.cjs',
            tests=74, passed=74, failed=0, newTests=5,
            scope='Canvas/Image doubles; unchanged native patrol, eight phases both ways, pause, scope/state/airborne rejection, archive resumption, chronological retirement and failed-phase isolation.'),
            browser=dict(path=evidence_path, sha256=sha(evidence_path), checks=30, passed=30,
                contexts=4, decodedOriginalPngs=8, nativeDirectionalPhaseCombinations=16, pageErrors=0,
                fixture=evidence['fixture'], limitations=evidence['limitations'],
                sourceHashes=evidence['sourceBefore'])),
        movingNpcProfilesWithoutWalkIds=['walter-injured', 'david', 'lope', 'rosenthal', 'hallett',
                                        'ledward', 'ankor', 'cole', 'weyland'],
        remainingWork=remaining,
        certification='Huit nouveaux originaux forment une marche adaptée, consommée par le vrai acteur Tennessee EVA. Aucune fidélité1:1 au film ni capture de mouvement certifiée.')
    (DOC / 'BIBLE_COVENANT_V023.json').write_text(json.dumps(bible, ensure_ascii=False, indent=2) + '\n')
    md = '''# Alien: Covenant — V023 : Tennessee EVA marche sur le pont d’entretien

**Huit nouveaux PNG originaux** forment un cycle complet de Tennessee dans Big Yellow. Le consommateur existe déjà : `tennessee-eva`, dans `sailaccess`. Les dix cycles précédents sont conservés. **179 images uniques : 123 dans le rendu, 56 au catalogue ; 11 cycles et 88 phases**, dont sept marches PNJ. Neuf profils PNJ mobiles restent sans marche intégrée.

Cette annexe hérite de la [bible V022](BIBLE_COVENANT_V022.md). Les bibles V017–V022, leurs QA et les PNG historiques gardent leurs octets. [Inventaire JSON](BIBLE_COVENANT_V023.json) · [Lecture visuelle](BIBLE_COVENANT_V023.html).

## Production et référence

Les [huit originaux V023](../../assets/openai/sprites/alien-covenant-v023/manifest.json) conservent leurs dimensions natives1024×1536 et leurs octets ImageGen, sans découpe, recoloration ni redimensionnement. Trois candidats antérieurs trop proches du même demi-pas ou d’un passage ont été écartés hors production. Leurs empreintes et raisons restent documentées ; ils ne sont pas ajoutés aux179 originaux.

Trois images primaires FBFX ont été réinspectées : vue filmique du Big Yellow en extérieur, casque/torse et combinaison en atelier. La personne de l’atelier ne sert pas d’identité à Tennessee. Les deux premières images et l’idle V011 intact ont guidé la génération. Le portrait promotionnel YouTube n’a pas pu être téléchargé pendant cette passe (403) ; aucune nouvelle vérification primaire du visage n’est revendiquée.

Les contacts01/05, compressions02/06, passages03/07 sous le bassin et transferts04/08 se distinguent. Les variantes retenues alternent réellement les jambes et les bras. Les références filmiques ne documentent pas cette marche au sol ; les articulations rigides, les jambes et bottes peu lisibles, la vue inversée, la typographie, le visage et de faibles variations de caméra restent adaptés. **Aucune fidélité1:1 ni chorégraphie EVA filmique n’est certifiée.**

## Raccordement réel

La route native est x1160→1230/z0,5 à22 unités/s ; la tolérance d’arrivée du moteur explique que l’observation atteigne environ1218,3 avant le retour. Tennessee quitte cette présence après la visite de `landing`. Aucun acteur, solide, passage, comportement ou format de sauvegarde n’est ajouté ou modifié.

Le rendu exige le profil, l’acteur et la salle exacts, des mains libres, une position au sol et un déplacement consécutif réellement observé. Pause, blocage, chute/position aérienne, autre profil ou départ ne forcent pas une marche PNG. Une phase manquante retire tout ce cycle, avec repli natif visible ; les autres costumes restent disponibles.

Les bornes alpha sont mesurées à32. L’échelle pixels/monde est commune ; la hauteur maximale139 unités correspond à l’idle Tennessee historique. Le pivot horizontal utilise la médiane des centres de la plus large plage alpha continue dans la bande52–55% de hauteur visible du tronc, plutôt que d’alterner entre les centres des bottes. L’ancrage vertical reste le bas alpha mesuré et la projection du sol native. Aucun pixel source n’est modifié ; des résidus d’alpha≤1 sur les bords restent déclarés.

## Vérification

- **74/74 tests sprites Node**, dont cinq nouveaux : préservation des115 admissions et10 cycles, périmètre strict, huit phases dans les deux sens, pause, états incompatibles/aériens, export/import, retrait chronologique et défaillance d’une phase.
- **30/30 contrôles Chromium**, quatre contextes : bureau et mobile émulé, normaux et requête de `tennessee-eva-walk-04.png` interrompue. Huit originaux décodés et16 combinaisons phase/direction observées. Appuis sur le sol natif à moins de0,01pixel, pause exacte et état du moteur préservé. Zéro erreur de page.
- [Reçu navigateur](qa/v023/browser.json), [rendu bureau](qa/v023/desktop-normal.png), [repli bureau](qa/v023/desktop-failed-tennessee-phase.png), [rendu mobile émulé](qa/v023/mobile-normal.png), [repli mobile](qa/v023/mobile-failed-tennessee-phase.png).
- Fixtures déclarées : `go('sailaccess',true)`, joueur àx940/z0,92 ; ensuite RAF et patrouille native. Export/import du cœur, puis visites préparées `landing`/`sailaccess` sans reset vérifient le retrait. Aucune écriture d’acteur, vitesse, route, phase ou horloge. Ce contrôle n’est pas un parcours complet de campagne ni un test sur téléphone physique.
- Le mode `--verify-history v022` reconstruit les trois formats V022 dans un contexte isolé115 images/10 cycles. Les modes V017–V021 restent stricts ; le runtime123 courant n’est jamais remplacé.

```sh
python3 -B scripts/sync-covenant-sprites-v011.py
node --test modules/covenant/qa/sprite-v011.test.cjs
python3 -B scripts/qa-covenant-npc-v023.py --output /tmp/covenant-npc-v023-recette
python3 -B scripts/build-covenant-bible-v019.py --verify-history v022
python3 -B scripts/build-covenant-bible-v023.py
```

## Manques conservés

''' + '\n'.join('- ' + item for item in remaining) + '\n'
    for before, after in [('natives1024','natives 1024'),('aux179','aux 179'),('fidélité1:1','fidélité 1:1'),
                          ('contacts01','contacts 01'),('compressions02','compressions 02'),('passages03','passages 03'),
                          ('transferts04','transferts 04'),('à22','à 22'),('environ1218','environ 1218'),('à32','à 32'),
                          ('maximale139','maximale 139'),('bande52','bande 52'),('des115','des 115'),('et10','et 10'),
                          ('et16','et 16'),('de0,01pixel','de 0,01 pixel'),('àx940','à x940'),('isolé115','isolé 115'),
                          ('runtime123','runtime 123')]:
        md = md.replace(before, after)
    (DOC / 'BIBLE_COVENANT_V023.md').write_text(md)
    frames = [row['path'] for row in source['assets']]
    figures = ''.join('<figure><img src="qa/v023/' + name + '.png" alt="' + label + '"><figcaption>' + label + '</figcaption></figure>'
        for name, label in [('desktop-normal', 'Bureau : patrouille native Tennessee EVA'),
                            ('desktop-failed-tennessee-phase', 'Bureau : phase indisponible, repli natif'),
                            ('mobile-normal', 'Mobile émulé : patrouille native Tennessee EVA'),
                            ('mobile-failed-tennessee-phase', 'Mobile émulé : phase indisponible, repli natif')])
    page = '''<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Covenant — V023 Tennessee EVA</title><style>body{margin:0;background:#101b20;color:#e5eee7;font:17px/1.6 system-ui,sans-serif}main{max-width:1200px;padding:32px 20px;margin:auto}a{color:#a7ddd0}h1{font-size:clamp(28px,5vw,46px);line-height:1.15}figure{margin:0 0 24px;padding:16px;background:#1a2c31;border:1px solid #345658}figure img{display:block;width:100%;height:auto}.preview{height:470px;display:grid;place-items:center;background:#304341}.preview img{height:450px;max-width:100%;object-fit:contain}button{padding:10px;font:inherit;color:inherit;background:#203c40;border:1px solid #759b90}.note{border-left:4px solid #d5bd79;padding-left:16px}nav{display:flex;gap:20px;flex-wrap:wrap}</style><main><nav><a href="BIBLE_COVENANT_V023.md">Bible Markdown</a><a href="BIBLE_COVENANT_V023.json">Inventaire JSON</a><a href="BIBLE_COVENANT_V022.html">V022 préservée</a><a href="qa/v023/browser.json">Preuve Chromium</a></nav><h1>Tennessee EVA marche sur le pont d’entretien</h1><p>8 nouveaux originaux ·179 PNG au total ·123 dans le rendu ·56 au catalogue ·11 cycles ·88 phases</p><p>Le parcours réel Tennessee EVA consomme ce cycle. Neuf profils PNJ mobiles restent sans marche intégrée. Les routes et règles de mission restent natives.</p><p class="note">Big Yellow est documenté par FBFX ; marche au sol, articulations, caméra, visage et typographie restent des adaptations. Aucune fidélité1:1 certifiée.</p><button id="toggle">Mettre l’aperçu en pause</button><div class="preview"><img id="walk" alt="Aperçu de catalogue du cycle Tennessee EVA" src="../../''' + frames[0] + '''"></div><p>L’aperçu montre les huit fichiers originaux ; les captures et le reçu vérifient séparément la locomotion native, les appuis, la pause, les replis et la reprise. 74 tests sprites et30 contrôles Chromium réussis, avec préparations de salle déclarées.</p>''' + figures + '<h2>Manques conservés</h2><ul>' + ''.join('<li>' + html.escape(item) + '</li>' for item in remaining) + '''</ul></main><script>const frames=FRAMES,img=document.querySelector('#walk'),button=document.querySelector('#toggle');let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,time=0,last=performance.now();function label(){button.textContent=playing?'Mettre l’aperçu en pause':'Lire l’aperçu';button.setAttribute('aria-pressed',String(playing))}button.onclick=()=>{playing=!playing;label()};label();function tick(now){if(playing)time+=Math.max(0,Math.min(.1,(now-last)/1000));last=now;let src='../../'+frames[Math.floor((time*2.1/(2*Math.PI)%1)*8)];if(img.getAttribute('src')!==src)img.src=src;requestAnimationFrame(tick)}requestAnimationFrame(tick);</script></html>'''
    page = page.replace('FRAMES', json.dumps(frames)).replace('fidélité1:1','fidélité 1:1').replace('et30','et 30')
    (DOC / 'BIBLE_COVENANT_V023.html').write_text(page)
    print(json.dumps(dict(originals=179, runtime=123, catalogue=56, newOriginalPngs=8,
                          cycles=11, phases=88, bibleSha256=sha('docs/covenant/BIBLE_COVENANT_V023.json'))))


if __name__ == '__main__':
    main()
