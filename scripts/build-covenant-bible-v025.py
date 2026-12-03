"""Reproduce V025 from intact directional originals and native browser evidence."""
from copy import deepcopy
import hashlib
import html
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
DOC = ROOT / 'docs/covenant'
sha = lambda p: hashlib.sha256((ROOT / p).read_bytes()).hexdigest()
load = lambda p: json.loads((ROOT / p).read_text())


def main():
    prior = 'docs/covenant/BIBLE_COVENANT_V024.json'
    assert sha(prior) == 'dde542db5d79ba6df2c38a1d242d680e8c8a778fc92f2c146c7c7c8f1bfa9099'
    previous = load(prior)
    source_path = 'assets/openai/sprites/alien-covenant-v025/manifest.json'
    review_path = 'docs/covenant/NPC_WALK_ADMISSIONS_V025.json'
    runtime_path = 'dlc/covenant/sprites-v011.json'
    evidence_path = 'docs/covenant/qa/v025/browser.json'
    source, review, runtime, evidence = [load(p) for p in (source_path, review_path, runtime_path, evidence_path)]
    assert review['sourceManifestSha256'] == sha(source_path)
    assert len(source['assets']) == 16 and len(source['cycles']) == 2
    assert len({a['sha256'] for a in source['assets']}) == 16
    assert runtime['release'] == '0.25.0' and len(runtime['assets']) == 147 and len(runtime['cycles']) == 14
    assert sum(len(c['frames']) for c in runtime['cycles']) == 112
    assert evidence['ok'] and len(evidence['contexts']) == 8 and len(evidence['checks']) == 94 and all(c['ok'] for c in evidence['checks'])
    assert evidence['sourceBefore'] == evidence['sourceAfter'] and not evidence['errors']
    historical_path = 'docs/covenant/history/RUNTIME_V024.json'
    assert sha(historical_path) == '82fdcc062e1f36738e71819108cc9e985f7d3bb9cac272d6f221d2e21e88de41'
    historical = load(historical_path)
    for field in ('assets', 'cycles'):
        current = {row['id']: row for row in runtime[field]}
        assert all(current[row['id']] == row for row in historical[field])
    # Derive the remaining debt from real native moving actors, not a target total.
    native = json.loads(subprocess.run(['node', '-e',
        "const d=require('./modules/covenant/dlc/covenant/content.js'),"
        "{appearance}=require('./modules/covenant/dlc/covenant/fidelity.js'),defs=new Map(d.actors.map(x=>[x.id,x]));"
        "process.stdout.write(JSON.stringify(d.actors.filter(a=>a.route?.length>1&&a.speed>0).map(a=>"
        "({id:a.id,room:a.room,role:a.role,speed:a.speed,route:a.route,profile:appearance({data:d,actorDefs:defs,room:d.rooms.find(r=>r.id===a.room)},a,a.role).id}))));"],
        cwd=ROOT, text=True, capture_output=True, check=True).stdout)
    profiles = {c['key'].replace('walter-injured-right', 'walter-injured').replace('walter-injured-left', 'walter-injured')
                for c in runtime['cycles'] if c.get('consumer') == 'npc'}
    missing = [a for a in native if a['profile'] not in profiles]
    missing_profiles = sorted({a['profile'] for a in missing})
    assert missing_profiles == ['ankor', 'cole', 'david', 'hallett', 'ledward', 'lope', 'rosenthal']
    index = deepcopy(previous['assetIndex'])
    for row in source['assets']:
        assert sha(row['path']) == row['sha256']
        index.append({k: row[k] for k in ('id', 'path', 'width', 'height', 'bytes', 'sha256')}
            | dict(title='Walter blessé — '+row['phaseName']+' — '+str(row['sourceFacing']),
                   sourceManifest=source_path, verified1to1=False, exact=False, currentAdmission='runtime'))
    assert len(index) == 203 and sum(a['currentAdmission'] == 'runtime' for a in index) == 147
    summary = {**previous['summary'], 'pngs':203, 'productionPngs':203, 'newPngs':16,
        'runtimePngs':147, 'catalogueOnlyPngs':56, 'currentRuntimeVersion':'0.25.0',
        'newRuntimeAdmissions':16, 'servedCycles':14, 'npcWalkCycles':10, 'distinctNpcWalkProfiles':9,
        'distinctWalkGroups':13, 'directionalCycleObjects':2, 'newCompletedNpcWalkProfiles':1,
        'animationPhases':112, 'publishedWalkCycles':14, 'publishedAnimationPhases':112,
        'animationImagesIncludingIncomplete':117, 'movingNpcProfilesWithoutWalkPng':7,
        'movingNpcProfilesWithoutPublishedWalkPng':7, 'movingNpcProfilesWithoutIntegratedWalkPng':7,
        'newPrimaryReferenceImages':3, 'newPrimaryIndependentViews':2,
        'filmReferenceImagesReinspected':0, 'primaryReferenceImagesReinspected':0}
    remaining = [s.replace('Huit profils PNJ mobiles', 'Sept profils PNJ mobiles') for s in previous['remainingWork']]
    remaining.insert(0, 'Walter blessé dispose de deux séries directionnelles indépendantes ; visage, typographie, détails des bottes, caméra et marche restent adaptés. La main gauche absente et le gant droit ne sont jamais inversés.')
    remaining.insert(1, 'Lope reste sans cycle admis : tous les candidats de cette passe sont hors production après un refus outil ; aucune admission partielle ni autre essai ne produit du crédit.')
    bible = dict(schemaVersion=1,title='Alien: Covenant — V025 : Walter blessé, deux directions sans miroir',
        version='0.25.0',date='2026-12-03',documentKind='focused-continuation-addendum',
        baselineCommit='a2066f8015412aee1cf33b98c02e26e300399d1c',exact=False,verified1to1=False,
        inherits=dict(path=prior,sha256=sha(prior),scope='Bibles V017–V024, originaux, QA et contextes historiques conservés.'),
        summary=summary,coverage={**previous['coverage'],'historicalProductionPngs':187,'newProductionPngs':16,
            'productionPngs':203,'cumulativeProductionPngs':203,'runtimePngs':147,'catalogueOnlyProductionPngs':56,
            'runtimePromotions':0,'newNativePropOccurrences':0},
        assetIndex=index,newAssets=source['assets'],runtimePromotions=[],newCycles=source['cycles'],
        productionManifest=dict(path=source_path,sha256=sha(source_path)),admissionReview=dict(path=review_path,sha256=sha(review_path)),
        runtimeManifest=dict(path=runtime_path,sha256=sha(runtime_path)),historicalRuntime=dict(path=historical_path,sha256=sha(historical_path),images=131,cycles=12),
        referenceImages=source['sourceReferences'],nativeConsumers=source['nativeConsumers'],
        remainingMobileProfiles=missing_profiles,remainingMobileConsumers=missing,
        countingPolicy='One existing profile and two existing actors. Two independently drawn directional cycle objects, sixteen original phase images, one completed profile/group. No actor, route or additional identity invented.',
        poseReview=dict(all16VisuallyInspected=True,independentlyReviewed=True,
            independentWorkReceiptSha256='abf23c70a516110e4b4e80256d822c03fc52fe9a047f98e48b3822804ef4bdc1',
            discardedCandidatesInProduction=False,discardedCandidateCount=1,distinctPassingAndToeOff=True,
            limits='Illustrated anatomy and gait adapted; neither image review nor native decoding certifies filmed 1:1 motion.'),
        generationStops=dict(lope=dict(inProduction=False,runtimeCredit=0,cycleCredit=0,toolRefusalPreserved=True,
            stoppedReceiptSha256='7a0e95ad0ddaf7cfb638c15503f713d3063a4e01c880531074fced4fd464eeff',
            note='Thirteen PNG candidates, seven quality rejections. Phase04 tool refusal stopped the subject; phase05 was already dispatched in parallel.'),
            historical=dict(retried=False,
                boundedAuditSha256='b7d3c1bfa6c2ab154c5a2e98a6a13febbd9d13e9c17182530bef83cd4f99f22c',
                scope='137 unique JSON contents, 130 current Covenant paths, twelve historical V011/V016 manifest versions and two local ZIP metadata sets.',
                reason='Exact refused invocation prompts and ordered reference sets were not recovered in this bounded audit. This does not prove universal absence. Neighbouring successful David poses cannot reconstruct refused phase03 identically; no invented retry.')),
        scope=dict(nativeSimulationChanged=False,actorRouteChanged=False,actorSpeedChanged=False,
            retirementRuleChanged=False,noRetirementRuleInvented=True,historicalPngPixelsChanged=False,newPngPixelsRetouched=False,
            saveFormatChanged=False,connections=67,thresholds=134,propInstances=630,
            scalePolicy=source['scalePolicy'],pixelsToWorldScale=source['pixelsToWorldScale'],
            admission='Exact unarmed walter-nave/nave and synthetic-return/returncryo actor pairs. Direction-specific complete paired views require actual grounded displacement. Any unavailable phase disables both views.'),
        evidence=dict(node=dict(command='node --test modules/covenant/qa/sprite-v011.test.cjs',tests=85,
                scope='Canvas/image doubles, actual native engine routes/tick, strict negative guards and intact published PNG hashing; browser decoding separately.'),
            native=dict(path=evidence_path,sha256=sha(evidence_path),checks=len(evidence['checks']),contexts=8,
                sourceUnchanged=evidence['sourceBefore']==evidence['sourceAfter'],fixture=evidence['fixture'],limitations=evidence['limitations']),
            completeNative=dict(command='python3 -B scripts/qa-covenant-v011.py',expectedChecks=88,receiptReportedSeparately=True),
            historical=dict(command='python3 -B scripts/build-covenant-bible-v019.py --verify-history v024',
                scope='Pinned isolated 131-image/12-cycle snapshot; three frozen formats compared byte for byte. Current 147-image runtime is never replaced.')),
        remainingWork=remaining)
    (DOC/'BIBLE_COVENANT_V025.json').write_text(json.dumps(bible,ensure_ascii=False,indent=2)+'\n')
    md = f'''# Alien: Covenant — V025 : Walter blessé sans miroir

**16 nouveaux PNG originaux ; 203 au total, 147 dans le rendu, 56 au catalogue.** Le runtime contient 14 objets de cycle et 112 images de phase : les deux séries directionnelles de Walter représentent un seul profil et un seul groupe de marche supplémentaires. Il existe 13 groupes, dont 4 joueurs et 9 profils PNJ. Sept profils mobiles restent sans marche intégrée : {', '.join(missing_profiles)}.

## Consommateurs et anatomie

Les deux patrouilles préexistantes, `walter-nave` dans `nave` (1920→2050, z=0,12) et `synthetic-return` dans `returncryo` (1630→1710, z=0,5), conservent leurs routes et leur vitesse 26. Aucun corps, déplacement, arc narratif ou critère de retrait n’est ajouté. La révélation finale conserve le rôle et la tenue natifs ; elle ne crée pas une identité Walter supplémentaire.

Huit originaux regardent à droite, huit autres à gauche. La main **gauche** est absente et terminée par le capuchon synthétique fermé déjà présent dans le jeu ; le gant droit reste intact. Le garde contre l’inversion anatomique est conservé. Un PNG indisponible invalide les deux directions. Autres profils, arme, attaque, état en l’air ou absence de déplacement confirmé utilisent le repli natif.

## Références réellement vues et limites

L’entretien du superviseur VFX [Anthony Smith / Rising Sun Pictures](https://www.artofvfx.com/alien-covenant-anthony-smith-vfx-supervisor-rising-sun-pictures/) fournit deux plaques avant/après du **même point de vue**, établissant le côté gauche. La version finale est une preuve de latéralité, pas une entrée ImageGen ; la plaque originale 01B guide l’adaptation non graphique avec l’ancien sprite. Le [photogramme de production Mark Rogers / Fox publié par GQ](https://www.gq.com/story/alien-franchise-has-a-badass-new-look) documente la tenue de terrain et les bottes. Trois fichiers primaires ne constituent que deux vues indépendantes. Les mêmes versions GQ/Dazed ne sont pas comptées comme deux prises.

Les 16 poses ont été inspectées et relues indépendamment ; le premier contact gauche ipsilatéral a été écarté et reste hors production. Contact, compression, passage sous le bassin et levée sont distincts. Visage, typographie, détails de chaussures, caméra et marche restent des adaptations. **Aucune image n’est certifiée 1:1 ; `exact:false`.** Les originaux ImageGen sont copiés à l’octet près, sans retouche, miroir, redimensionnement ou découpe. L’échelle commune vaut {source['pixelsToWorldScale']:.12f}, pour une hauteur maximale de 122 unités ; seuls les ancrages de rendu sont mesurés.

Lope demeure un manque : le refus outil d’une correction a arrêté tout le lot, sans promotion partielle. Ses treize candidats et sept rejets qualité donnent zéro crédit. Le refus historique de David et ses cinq poses incomplètes restent distincts. L’audit borné des huit refus historiques (137 contenus JSON uniques, versions des manifestes et métadonnées des deux ZIP locaux) n’a pas retrouvé les prompts exacts et listes ordonnées de références d’invocation. Cela ne prouve pas une absence universelle ; les poses voisines de David ne permettent pas de reconstruire son refus phase 03 à l’identique. Aucun faux retry n’a été fabriqué.

## Vérification

85 tests sprites couvrent les vrais ticks/routes avec des doubles Canvas/images et les contrôles négatifs. Le reçu [Chromium](qa/v025/browser.json) contient {len(evidence['checks'])} contrôles réussis dans huit contextes : deux salles, bureau/mobile émulé, normal/une phase gauche indisponible. Des archives de salle préparées par le vrai moteur sont importées par le bouton public ; elles sont explicitement des fixtures de scène, sans revendiquer une traversée complète de campagne. Les déplacements clavier/tactiles, première action locale, boucle native, pieds, pause, sauvegarde/export/import/reprise et sortie de salle sont exercés sans affecter route, vitesse, acteur, direction ou horloge. Les empreintes source avant/après sont identiques.

La recette Covenant complète (88 contrôles attendus) est rapportée séparément. Le mode historique V024 isole le runtime 131 images/12 cycles et compare ses trois formats exacts ; les anciens générateurs restent figés et le runtime courant de 147 images n’est jamais remplacé.

```sh
python3 -B scripts/sync-covenant-sprites-v011.py
node --test modules/covenant/qa/sprite-v011.test.cjs
python3 -B scripts/qa-covenant-npc-v025.py --output /tmp/covenant-v025-qa
python3 -B scripts/build-covenant-bible-v019.py --verify-history v024
python3 -B scripts/build-covenant-bible-v025.py
```

## Manques conservés

''' + '\n'.join('- '+s for s in remaining)+'\n'
    (DOC/'BIBLE_COVENANT_V025.md').write_text(md)
    pictures = ''.join('<figure><img src="qa/v025/'+c['mode']+'.png" alt="'+html.escape(c['mode'])+'"><figcaption>'+html.escape(c['mode'])+'</figcaption></figure>' for c in evidence['contexts'])
    page = '''<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Covenant — V025 Walter</title><style>body{margin:0;background:#101b20;color:#e5eee7;font:17px/1.6 system-ui,sans-serif}main{max-width:1200px;padding:32px 20px;margin:auto}a{color:#a7ddd0}h1{font-size:clamp(28px,5vw,46px);line-height:1.15}figure{margin:0 0 24px;padding:16px;background:#1a2c31;border:1px solid #345658}figure img{display:block;width:100%;height:auto}.preview{height:470px;display:grid;place-items:center;background:#304341}.preview img{height:450px;max-width:100%;object-fit:contain}button,select{padding:10px;font:inherit;color:inherit;background:#203c40;border:1px solid #759b90}.note{border-left:4px solid #d5bd79;padding-left:16px}nav{display:flex;gap:20px;flex-wrap:wrap}</style><main><nav><a href="BIBLE_COVENANT_V025.md">Bible Markdown</a><a href="BIBLE_COVENANT_V025.json">Inventaire JSON</a><a href="BIBLE_COVENANT_V024.html">V024 préservée</a><a href="qa/v025/browser.json">Preuve Chromium</a></nav><h1>Walter : deux directions, aucune main inversée</h1><p>16 nouveaux originaux · 203 PNG au total · 147 dans le rendu · 56 au catalogue · 14 objets de cycle · 112 phases</p><p>Un seul profil de marche complété, deux vues indépendantes pour ses deux patrouilles existantes. Sept profils mobiles restent sans marche intégrée. Aucun trajet ou récit ajouté.</p><p class="note">Les références VFX et costume établissent la tenue et la main gauche absente. Les détails et le mouvement restent adaptés ; aucune fidélité 1:1 certifiée.</p><label>Direction <select id="direction"><option value="right">Droite</option><option value="left">Gauche</option></select></label> <button id="toggle">Mettre l’aperçu en pause</button><div class="preview"><img id="walk" alt="Aperçu de catalogue Walter, direction droite" src="../../FIRST"></div><p>L’aperçu utilise les seize originaux sans miroir. Les captures et le reçu vérifient séparément le rendu natif, les appuis, la pause, les replis et les archives. Cet aperçu ne certifie pas une marche filmée.</p>''' + pictures + '<h2>Manques conservés</h2><ul>' + ''.join('<li>'+html.escape(s)+'</li>' for s in remaining) + '''</ul></main><script>const frames=FRAMES,img=document.querySelector('#walk'),button=document.querySelector('#toggle'),direction=document.querySelector('#direction');let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,time=0,last=performance.now();function label(){button.textContent=playing?'Mettre l’aperçu en pause':'Lire l’aperçu';button.setAttribute('aria-pressed',String(playing))}button.onclick=()=>{playing=!playing;label()};direction.onchange=()=>{img.alt='Aperçu de catalogue Walter, direction '+(direction.value==='left'?'gauche':'droite');draw()};function draw(){const side=direction.value;let src='../../'+frames[side][Math.floor((time*2.1/(2*Math.PI)%1)*8)];if(img.getAttribute('src')!==src)img.src=src}label();function tick(now){if(playing)time+=Math.max(0,Math.min(.1,(now-last)/1000));last=now;draw();requestAnimationFrame(tick)}requestAnimationFrame(tick);</script></html>'''
    frames = {side:[a['path'] for a in source['assets'] if a['sourceFacing']==facing] for side,facing in [('right',1),('left',-1)]}
    page = page.replace('FIRST',frames['right'][0]).replace('FRAMES',json.dumps(frames))
    (DOC/'BIBLE_COVENANT_V025.html').write_text(page)
    print(json.dumps(dict(originals=203,runtime=147,catalogue=56,newOriginalPngs=16,
        cycles=14,distinctGroups=13,phases=112,bibleSha256=sha('docs/covenant/BIBLE_COVENANT_V025.json'))))


if __name__ == '__main__':
    main()
