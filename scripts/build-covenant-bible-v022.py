"""Derive the V022 Karine addendum from original production and native QA receipts."""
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
    previous_path = 'docs/covenant/BIBLE_COVENANT_V021.json'
    assert sha(previous_path) == '0798a0f4e48081e168e2d31cc4e24e2081a0392e2f0fb5604fed86bad6e8d85d'
    previous = load(previous_path)
    source_path = 'assets/openai/sprites/alien-covenant-v022/manifest.json'
    source = load(source_path)
    review_path = 'docs/covenant/NPC_WALK_ADMISSIONS_V022.json'
    review = load(review_path)
    runtime_path = 'dlc/covenant/sprites-v011.json'
    runtime = load(runtime_path)
    evidence_path = 'docs/covenant/qa/v022/browser.json'
    evidence = load(evidence_path)
    assert review['sourceManifestSha256'] == sha(source_path)
    assert len(source['assets']) == 8 and len(source['cycles']) == 1
    assert runtime['release'] == '0.22.0' and len(runtime['assets']) == 115 and len(runtime['cycles']) == 10
    assert sum(len(row['frames']) for row in runtime['cycles']) == 80
    assert evidence['ok'] and len(evidence['checks']) == 22 and all(row['ok'] for row in evidence['checks'])
    assert evidence['sourceBefore'] == evidence['sourceAfter'] and not evidence['errors']
    index = deepcopy(previous['assetIndex'])
    for row in source['assets']:
        index.append({key: row[key] for key in ('id', 'path', 'width', 'height', 'bytes', 'sha256')}
                     | dict(title='Karine — ' + row['phaseName'], sourceManifest=source_path,
                            verified1to1=False, exact=False, currentAdmission='runtime'))
    assert len(index) == 171 and sum(row['currentAdmission'] == 'runtime' for row in index) == 115
    summary = {**previous['summary'], 'pngs': 171, 'productionPngs': 171, 'newPngs': 8, 'runtimePngs': 115,
               'catalogueOnlyPngs': 56, 'currentRuntimeVersion': '0.22.0', 'newRuntimeAdmissions': 8,
               'newRuntimePropOccurrences': 0, 'servedCycles': 10, 'npcWalkCycles': 6,
               'animationPhases': 80, 'publishedWalkCycles': 10, 'publishedAnimationPhases': 80,
               'animationImagesIncludingIncomplete': 85, 'movingNpcProfilesWithoutWalkPng': 10,
               'movingNpcProfilesWithoutPublishedWalkPng': 10,
               'movingNpcProfilesWithoutIntegratedWalkPng': 10, 'newPrimaryReferenceImages': 0,
               'filmReferenceImagesReinspected': 2}
    remaining = [item.replace('Onze profils PNJ mobiles', 'Dix profils PNJ mobiles') for item in previous['remainingWork']]
    remaining.insert(0, 'Karine dispose de huit phases illustrées adaptées ; précision anatomique du cycle, amplitude des genoux, jambes, chaussures et vue inversée restent des reconstructions non certifiées au film.')
    native_draws = evidence['contexts'][0]['observation']['draws']
    assert len(native_draws) == 16 and {row['facing'] for row in native_draws} == {-1, 1}
    bible = dict(schemaVersion=1, title='Alien: Covenant — V022 : marche de Karine', version='0.22.0',
        date='2026-12-03', documentKind='focused-continuation-addendum', baselineCommit='cea3d4ba',
        exact=False, verified1to1=False,
        inherits=dict(path=previous_path, sha256=sha(previous_path), scope='Bibles V017/V018/V019/V020/V021 et leurs contextes conservés.'),
        summary=summary, coverage={**previous['coverage'], 'historicalProductionPngs': 163,
            'newProductionPngs': 8, 'productionPngs': 171, 'cumulativeProductionPngs': 171, 'runtimePngs': 115,
            'catalogueOnlyProductionPngs': 56, 'runtimePromotions': 0, 'newNativePropOccurrences': 0},
        assetIndex=index, newAssets=source['assets'], runtimePromotions=[], newCycle=source['cycles'][0],
        productionManifest=dict(path=source_path, sha256=sha(source_path)),
        admissionReview=dict(path=review_path, sha256=sha(review_path)),
        runtimeManifest=dict(path=runtime_path, sha256=sha(runtime_path)),
        referenceImages=source['sourceReferences'],
        poseReview=dict(status='Eight original illustrated poses inspected: distinct contact, passing and toe-off.',
            distinctPassingAndToeOff=True,
            discardedCandidatesInProduction=False,
            limits='Knee amplitude remains stylized. Anatomical perfection and filmed gait are not certified.'),
        nativeConsumer=source['nativeConsumer'],
        scope=dict(nativeSimulationChanged=False, actorRouteChanged=False, actorSpeedChanged=False,
            retirementRuleChanged=False, historicalPngPixelsChanged=False, newPngPixelsRetouched=False,
            saveFormatChanged=False, connections=67, thresholds=134, propInstances=630,
            scalePolicy=source['scalePolicy'], pixelsToWorldScale=source['pixelsToWorldScale'],
            admission='Only the complete Karine cycle, exact actor, lander hold, appearance and actual observed displacement; native fallback otherwise.'),
        evidence=dict(node=dict(command='node --test modules/covenant/qa/sprite-v011.test.cjs', tests=69,
            passed=69, failed=0, newTests=4,
            scope='Canvas/Image doubles; native unchanged Karine patrol; eight phases each way, pause, scope/state rejection, departure and failed-phase isolation.'),
            browser=dict(path=evidence_path, sha256=sha(evidence_path), checks=22, passed=22,
                contexts=4, decodedOriginalPngs=8, nativeDirectionalPhaseCombinations=16, pageErrors=0,
                fixture=evidence['fixture'], limitations=evidence['limitations'],
                sourceHashes=evidence['sourceBefore'])),
        remainingWork=remaining,
        certification='Huit nouveaux originaux forment une marche illustrée consommée par Karine. Aucune fidélité 1:1 au film ni capture de mouvement certifiée.')
    (DOC / 'BIBLE_COVENANT_V022.json').write_text(json.dumps(bible, ensure_ascii=False, indent=2) + '\n')
    md = '''# Alien: Covenant — V022 : Karine marche dans la soute

**Huit nouveaux PNG originaux** forment un cycle complet de Karine, raccordé à sa présence existante `karine-hold`. Les neuf cycles précédents étaient déjà intégrés ; ce dixième cycle est une nouvelle production. **171 images uniques : 115 dans le rendu, 56 au catalogue ; 10 cycles et 80 phases**, dont six marches de PNJ. Dix profils PNJ mobiles restent sans marche PNG intégrée.

Cette annexe hérite de la [bible V021](BIBLE_COVENANT_V021.md). Les bibles V017/V018/V019/V020/V021, les manifestes et PNG historiques gardent leurs octets. [Inventaire JSON](BIBLE_COVENANT_V022.json) · [Lecture visuelle](BIBLE_COVENANT_V022.html).

## Production et consommateur réel

Les [huit originaux V022](../../assets/openai/sprites/alien-covenant-v022/manifest.json) conservent leurs dimensions natives1024×1536 et leurs octets ImageGen, sans découpe, recoloration ou redimensionnement. Alpha, bornes et appuis sont mesurés sur chaque PNG ; une même échelle pixels/monde conserve la variation verticale des poses. Les [admissions strictes](NPC_WALK_ADMISSIONS_V022.json) imposent le cycle complet et l’acteur exact.

Karine suit sa route native x350→420/z0,5 à22 unités/s dans `landerhold`, cadence2,1rad/s. Elle quitte cette présence après la visite de `medlander`. La marche requiert son profil, les mains libres, les pieds au sol et un vrai déplacement observé entre deux instants consécutifs. Pause, blocage, changement de profil/salle/instance, arme, saut ou départ conservent les règles de repli du renderer. Une seule image indisponible retire tout le cycle de Karine. Les autres costumes restent disponibles. Aucun renderer ne simule son déplacement ni ne modifie les sauvegardes.

## Références, corrections et limites

Deux photogrammes filmiques montrent Karine Oram, interprétée par Carmen Ejogo, à gauche de Ledward : son visage, sa coiffe matelassée, son anorak beige, son écharpe et son équipement y sont documentés. Les deux fichiers ont été téléchargés et inspectés pendant cette passe, avec empreintes et liens dans le manifeste. Le sprite idle V011 intact guide la continuité d’identité, de tenue et de caméra. Les gants de terrain sont conservés ; aucun état médical ou récit supplémentaire n’est créé.

Les poses03/07 montrent un passage avec le pied près de la jambe d’appui ;04/08 distinguent la levée du contact initial. Les huit phases gardent une échelle commune et des appuis mesurés. Les cinq poses historiques de David restent un cycle incomplet : son refus de génération phase03 demeure consigné, sans relance ni crédit de production.

**L’amplitude des genoux reste stylisée. Les jambes, les chaussures, la vue inversée et le mouvement sont des reconstructions. Aucun mouvement filmique, aucune capture de mouvement ni fidélité1:1 n’est certifié.**

## Vérification

- **69/69 tests sprites Node**, dont quatre nouveaux : conservation des107 admissions et9 cycles précédents, périmètre strict, vraie patrouille inchangée, huit phases dans les deux sens, pause, états incompatibles, présence retirée et repli complet après échec.
- **22/22 contrôles Chromium**, quatre contextes : bureau et mobile émulé, normaux et requête de `karine-walk-04.png` interrompue. Huit originaux décodés et16 combinaisons phase/direction observées sur la locomotion native. Les appuis rejoignent le sol natif à moins de0,01pixel ; la pause garde la même phase et l’état exact. Zéro erreur de page.
- [Reçu navigateur](qa/v022/browser.json), [rendu bureau](qa/v022/desktop-normal.png), [repli bureau](qa/v022/desktop-failed-karine-phase.png), [rendu mobile émulé](qa/v022/mobile-normal.png), [repli mobile](qa/v022/mobile-failed-karine-phase.png).
- Fixture déclarée : `go('landerhold',true)` et joueur placé àx120/z0,92 ; ensuite RAF, acteur, route, vitesse, phases et directions sont natifs. Ce contrôle préparé ne constitue pas un parcours de campagne ni une recette humaine.
- `--verify-history v021` reconstruit les trois formats V021 contre le snapshot isolé107 images/9 cycles ; les modes V017/V018/V019/V020 restent disponibles. Le runtime115 courant n’est jamais remplacé.

```sh
python3 -B scripts/sync-covenant-sprites-v011.py
node --test modules/covenant/qa/sprite-v011.test.cjs
python3 -B scripts/qa-covenant-npc-v022.py --output /tmp/covenant-npc-v022-recette
python3 -B scripts/build-covenant-bible-v019.py --verify-history v021
python3 -B scripts/build-covenant-bible-v022.py
```

## Manques conservés

''' + '\n'.join('- ' + item for item in remaining) + '\n'
    for before, after in [('natives1024','natives 1024'),('candidats03','candidats 03'),(';03','; 03'),('et04','et 04'),('des163','des 163'),('fidélité1:1','fidélité 1:1'),('des107','des 107'),('et9','et 9'),('et16','et 16'),('de0,01','de 0,01'),('àx120','à x120'),('isolé107','isolé 107'),('runtime115','runtime 115'),('poses03/07','poses 03/07'),(';04/08','; 04/08'),('à22','à 22'),('cadence2,1','cadence 2,1'),('àx120','à x120')]:
        md = md.replace(before, after)
    (DOC / 'BIBLE_COVENANT_V022.md').write_text(md)
    frames = [row['path'] for row in source['assets']]
    figures = ''.join('<figure><img src="qa/v022/' + name + '.png" alt="' + label + '"><figcaption>' + label + '</figcaption></figure>'
        for name, label in [('desktop-normal', 'Bureau : patrouille native de Karine'),
                            ('desktop-failed-karine-phase', 'Bureau : phase indisponible, repli natif'),
                            ('mobile-normal', 'Mobile émulé : patrouille native de Karine'),
                            ('mobile-failed-karine-phase', 'Mobile émulé : phase indisponible, repli natif')])
    page = '''<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Covenant — V022 Karine</title><style>body{margin:0;background:#101b20;color:#e5eee7;font:17px/1.6 system-ui,sans-serif}main{max-width:1200px;padding:32px 20px;margin:auto}a{color:#a7ddd0}h1{font-size:clamp(28px,5vw,46px);line-height:1.15}figure{margin:0 0 24px;padding:16px;background:#1a2c31;border:1px solid #345658}figure img{display:block;width:100%;height:auto}.preview{height:470px;display:grid;place-items:center;background:#304341}.preview img{height:450px;max-width:100%;object-fit:contain}button{padding:10px;font:inherit;color:inherit;background:#203c40;border:1px solid #759b90}.note{border-left:4px solid #d5bd79;padding-left:16px}nav{display:flex;gap:20px;flex-wrap:wrap}</style><main><nav><a href="BIBLE_COVENANT_V022.md">Bible Markdown</a><a href="BIBLE_COVENANT_V022.json">Inventaire JSON</a><a href="BIBLE_COVENANT_V021.html">V021 préservée</a><a href="qa/v022/browser.json">Preuve Chromium</a></nav><h1>Karine marche dans la soute</h1><p>8 nouveaux originaux · 171 PNG au total · 115 dans le rendu · 56 au catalogue · 10 cycles · 80 phases</p><p>La présence existante de Karine utilise un nouveau cycle de huit phases. Dix profils PNJ mobiles restent sans marche intégrée. Route, vitesse, collisions, progression et sauvegardes sont inchangées.</p><p class="note">Cycle illustré adapté avec passages et levées distincts. Amplitude des genoux stylisée ; jambes, chaussures et vue inversée reconstruites. Aucune fidélité1:1 au film certifiée.</p><button id="toggle">Mettre l’aperçu en pause</button><div class="preview"><img id="walk" alt="Aperçu de catalogue du cycle Karine" src="../../''' + frames[0] + '''"></div><p>L’aperçu de catalogue montre les huit fichiers ; les captures et la preuve ci-dessous vérifient séparément la locomotion native. 69 tests sprites et22 contrôles Chromium réussis. L’entrée de pièce et la position initiale du joueur sont préparées.</p>''' + figures + '<h2>Manques conservés</h2><ul>' + ''.join('<li>' + html.escape(item) + '</li>' for item in remaining) + '''</ul></main><script>const frames=FRAMES,img=document.querySelector('#walk'),button=document.querySelector('#toggle');let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,time=0,last=performance.now();function label(){button.textContent=playing?'Mettre l’aperçu en pause':'Lire l’aperçu';button.setAttribute('aria-pressed',String(playing))}button.onclick=()=>{playing=!playing;label()};label();function tick(now){if(playing)time+=Math.max(0,Math.min(.1,(now-last)/1000));last=now;let src='../../'+frames[Math.floor((time*2.1/(2*Math.PI)%1)*8)];if(img.getAttribute('src')!==src)img.src=src;requestAnimationFrame(tick)}requestAnimationFrame(tick);</script></html>'''
    page = page.replace('FRAMES', json.dumps(frames)).replace('fidélité1:1', 'fidélité 1:1').replace('et22', 'et 22')
    (DOC / 'BIBLE_COVENANT_V022.html').write_text(page)
    print(json.dumps(dict(originals=171, runtime=115, catalogue=56, newOriginalPngs=8,
                          cycles=10, phases=80, bibleSha256=sha('docs/covenant/BIBLE_COVENANT_V022.json'))))


if __name__ == '__main__':
    main()
