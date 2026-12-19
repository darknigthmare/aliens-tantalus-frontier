"""Derive V019 admissions and evidence without rewriting historical bibles or art."""
from copy import deepcopy
import argparse
from contextlib import redirect_stdout
import hashlib
import html
import importlib.util
import io
import json
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

sys.dont_write_bytecode = True

ROOT = Path(__file__).resolve().parents[1]
DOC = ROOT / 'docs/covenant'
sha = lambda raw: hashlib.sha256(raw).hexdigest()
load = lambda name: json.loads((ROOT / name).read_text())


def verify_history(version, tables_out=None, package_output=None):
    """Rebuild an archived bible with its explicitly declared runtime fixture.

    The historical generators remain unchanged. All their outputs and the
    historical runtime live in a disposable copied context; the real current
    cumulative runtime is read only and is never replaced, even temporarily.
    """
    snapshot_release = {'v019': '019', 'v020': '020', 'v021': '021', 'v022': '022', 'v023': '023', 'v024': '024', 'v025': '025'}.get(version, '017')
    snapshot_path = f'docs/covenant/history/RUNTIME_V{snapshot_release}.json'
    snapshot = (ROOT / snapshot_path).read_bytes()
    expected_snapshot, expected_count, expected_cycles = (
        ('e06d710e4fce1853ca61c14b8f6d495adb9d9df2a0de398211a62da56f76a99d', 147, 14)
        if version == 'v025' else
        ('82fdcc062e1f36738e71819108cc9e985f7d3bb9cac272d6f221d2e21e88de41', 131, 12)
        if version == 'v024' else
        ('4cc6e525434da906af77beaafda3cac3b74f6ffe06ae0e9ae765991024fda41b', 123, 11)
        if version == 'v023' else
        ('ab18bf4b597d38b479c7af8eba3f71bae27e78a08d08f69b9fea2e6a6e980a2d', 115, 10)
        if version == 'v022' else
        ('e3e1b01c45e8ddf3c4f6fece498f7cb47bdcbdf728efecf644c176ec605b6f65', 107, 9)
        if version == 'v021' else
        ('ba095183218a5e0714702c2d900c094dcc37f042a9415f80b9b88b1c05fd3123', 99, 8)
        if version == 'v020' else
        ('6fddef724b7e743b3a36f19a09696cb1c6e018b7e56fe01a880dd1a0e5caca57', 97, 8)
        if version == 'v019' else
        ('f43305542a68190d5f44b53305612e58664ddc556ee89e264735e5af9ec1046d', 81, 6))
    if sha(snapshot) != expected_snapshot:
        raise ValueError('Historical runtime fixture differs from the frozen V' + snapshot_release + ' snapshot')
    historical = json.loads(snapshot)
    runtime_path = 'dlc/covenant/sprites-v011.json'
    current = load(runtime_path)
    if (historical.get('release') != '0.' + str(int(snapshot_release)) + '.0'
            or len(historical.get('assets', [])) != expected_count
            or len(historical.get('cycles', [])) != expected_cycles):
        raise ValueError('Expected the archived V' + snapshot_release + ' runtime')
    for field in ('assets', 'cycles'):
        current_by_id = {row['id']: row for row in current[field]}
        for row in historical[field]:
            if current_by_id.get(row['id']) != row:
                raise ValueError('Historical runtime binding changed: ' + row['id'])

    frozen_documents = [f'docs/covenant/BIBLE_COVENANT_V{release}.{ext}'
                        for release in ('017', '018', '019', '020', '021', '022', '023', '024', '025') for ext in ('json', 'md', 'html')]
    frozen_documents.append('docs/covenant/BIBLE_COVENANT_V017.xlsx')
    frozen_builders = [f'scripts/build-covenant-bible-v{release}.py'
                       for release in ('014', '016', '017', '018', '020', '021', '022', '023', '024', '025')]
    protected = [runtime_path, snapshot_path, *frozen_documents, *frozen_builders,
                 'scripts/package-covenant-sprites-v017.py']
    original_hashes = {path: sha((ROOT / path).read_bytes()) for path in protected}
    source_inputs = {}
    compared = {}
    try:
        with TemporaryDirectory(prefix='covenant-history-') as directory:
            context = Path(directory)

            def copied(path):
                source = ROOT / path
                target = context / path
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(source, target)
                source_inputs[path] = sha(source.read_bytes())
                if sha(target.read_bytes()) != source_inputs[path]:
                    raise ValueError('Historical input copy differs: ' + path)

            # V017 reads and hashes every production PNG. V018 reads their
            # manifests only; the workflow's separate alpha/original audits
            # still verify its original PNGs directly in the current checkout.
            for release in range(11, 18 if version == 'v017' else 19 if version == 'v018' else 11):
                manifest_path = f'assets/openai/sprites/alien-covenant-v{release:03}/manifest.json'
                copied(manifest_path)
                if version == 'v017':
                    for asset in load(manifest_path)['assets']:
                        copied(asset['path'])
            if version == 'v017':
                for release in ('015', '016'):
                    copied(f'docs/covenant/BIBLE_COVENANT_V{release}.json')
                copied('modules/covenant/dlc/covenant/content.js')
            elif version == 'v018':
                copied('docs/covenant/BIBLE_COVENANT_V017.json')
            elif version == 'v019':
                for path in ('docs/covenant/BIBLE_COVENANT_V018.json',
                             'docs/covenant/NPC_WALK_ADMISSIONS_V019.json',
                             'docs/covenant/qa/v019/browser.json'):
                    copied(path)
            elif version == 'v020':
                for path in ('docs/covenant/BIBLE_COVENANT_V019.json',
                             'docs/covenant/PROP_ADMISSIONS_V020.json',
                             'docs/covenant/qa/v020/browser.json',
                             'assets/openai/sprites/alien-covenant-v015/manifest.json'):
                    copied(path)
            elif version == 'v021':
                for path in ('docs/covenant/BIBLE_COVENANT_V020.json',
                             'docs/covenant/NPC_WALK_ADMISSIONS_V021.json',
                             'docs/covenant/qa/v021/browser.json',
                             'assets/openai/sprites/alien-covenant-v021/manifest.json'):
                    copied(path)
            elif version == 'v022':
                for path in ('docs/covenant/BIBLE_COVENANT_V021.json',
                             'docs/covenant/NPC_WALK_ADMISSIONS_V022.json',
                             'docs/covenant/qa/v022/browser.json',
                             'assets/openai/sprites/alien-covenant-v022/manifest.json'):
                    copied(path)
            elif version == 'v023':
                for path in ('docs/covenant/BIBLE_COVENANT_V022.json',
                             'docs/covenant/history/RUNTIME_V022.json',
                             'docs/covenant/NPC_WALK_ADMISSIONS_V023.json',
                             'docs/covenant/qa/v023/browser.json',
                             'assets/openai/sprites/alien-covenant-v023/manifest.json'):
                    copied(path)
            elif version == 'v025':
                manifest = 'assets/openai/sprites/alien-covenant-v025/manifest.json'
                for path in ('docs/covenant/BIBLE_COVENANT_V024.json',
                             'docs/covenant/history/RUNTIME_V024.json',
                             'docs/covenant/NPC_WALK_ADMISSIONS_V025.json',
                             'docs/covenant/qa/v025/browser.json', manifest,
                             'modules/covenant/dlc/covenant/content.js',
                             'modules/covenant/dlc/covenant/fidelity.js'):
                    copied(path)
                for asset in load(manifest)['assets']:
                    copied(asset['path'])
            else:
                for path in ('docs/covenant/BIBLE_COVENANT_V023.json',
                             'docs/covenant/history/RUNTIME_V023.json',
                             'docs/covenant/NPC_WALK_ADMISSIONS_V024.json',
                             'docs/covenant/qa/v024/browser.json',
                             'assets/openai/sprites/alien-covenant-v024/manifest.json'):
                    copied(path)
            target_runtime = context / runtime_path
            target_runtime.parent.mkdir(parents=True, exist_ok=True)
            target_runtime.write_bytes(snapshot)
            output = context / 'docs/covenant'
            output.mkdir(parents=True, exist_ok=True)
            if version == 'v017':
                command = [sys.executable, '-B', str(ROOT / 'scripts/build-covenant-bible-v017.py'),
                           '--root', str(context)]
                if tables_out:
                    command.extend(['--tables-out', str(tables_out.resolve())])
                result = subprocess.run(command, cwd=ROOT, text=True, capture_output=True)
                if result.returncode:
                    raise RuntimeError('Frozen V017 generator failed in historical context: ' + result.stderr)
            else:
                spec = importlib.util.spec_from_file_location('covenant_historical_v018',
                    ROOT / f'scripts/build-covenant-bible-{version}.py')
                builder = importlib.util.module_from_spec(spec)
                spec.loader.exec_module(builder)
                builder.ROOT, builder.DOC = context, output
                with redirect_stdout(io.StringIO()):
                    builder.main()
            for ext in ('json', 'md', 'html'):
                path = f'docs/covenant/BIBLE_COVENANT_{version.upper()}.{ext}'
                generated = (context / path).read_bytes()
                archived = (ROOT / path).read_bytes()
                if generated != archived:
                    raise ValueError('Historical document is not byte reproducible: ' + path)
                compared[path] = dict(sha256=sha(generated), bytes=len(generated))
            if package_output:
                # The V017 catalogue describes its six historical cycles, not
                # the current runtime's later promotions. Run its unchanged
                # packager against the same pinned fixture as its bible.
                copied('docs/covenant/PROVENANCE_V017.json')
                copied('docs/covenant/BIBLE_COVENANT_V017.xlsx')
                copied('docs/covenant/SPRITES_V017_STATUS.md')
                command = [sys.executable, '-B', str(ROOT / 'scripts/package-covenant-sprites-v017.py'),
                           '--root', str(context), '--output', str(package_output.resolve())]
                result = subprocess.run(command, cwd=ROOT, text=True, capture_output=True)
                if result.returncode:
                    raise RuntimeError('Frozen V017 packager failed in historical context: ' + result.stderr)
                print(result.stdout.strip())
    finally:
        for path, digest in {**original_hashes, **source_inputs}.items():
            if sha((ROOT / path).read_bytes()) != digest:
                raise ValueError('Historical verification changed a current source: ' + path)
    print(json.dumps(dict(ok=True, verifiedHistory=version,
        fixture=f'Isolated copied inputs with the pinned V{snapshot_release} {expected_count}-image/{expected_cycles}-cycle runtime snapshot; not a current runtime rebuild.',
        currentRuntimeImages=len(current['assets']), historicalRuntimeImages=expected_count,
        historicalRuntimeCycles=expected_cycles, currentRuntimeUnchanged=True,
        protectedCurrentHashes=original_hashes, comparedDocuments=compared,
        historicalPackageOutput=str(package_output.resolve()) if package_output else None), indent=2))


def main():
    previous_path = 'docs/covenant/BIBLE_COVENANT_V018.json'
    previous = load(previous_path)
    runtime_path = 'dlc/covenant/sprites-v011.json'
    runtime = load(runtime_path)
    review_path = 'docs/covenant/NPC_WALK_ADMISSIONS_V019.json'
    review = load(review_path)
    evidence_path = 'docs/covenant/qa/v019/browser.json'
    evidence = load(evidence_path)
    ids = {identity for cycle in review['cycles'] for identity in cycle['frames']}
    promotions = [row for row in runtime['assets'] if row['id'] in ids]
    assert runtime['release'] == '0.19.0' and len(promotions) == 16
    assert len(runtime['assets']) == 97 and len(runtime['cycles']) == 8
    assert sum(len(c['frames']) for c in runtime['cycles']) == 64
    assert evidence['ok'] and len(evidence['checks']) == 10 and all(c['ok'] for c in evidence['checks'])
    assert evidence['sourceBefore'] == evidence['sourceAfter']
    index = deepcopy(previous['assetIndex'])
    active = {row['id'] for row in runtime['assets']}
    for row in index:
        row['currentAdmission'] = 'runtime' if row['id'] in active else 'catalogue-only'
    assert len(index) == 155 and sum(r['currentAdmission'] == 'runtime' for r in index) == 97
    summary = {**previous['summary'], 'newPngs': 0, 'runtimePngs': 97, 'catalogueOnlyPngs': 58,
               'npcWalkCycles': 4, 'animationPhases': 64, 'movingNpcProfilesWithoutWalkPng': 12,
               'currentRuntimeVersion': '0.19.0', 'newRuntimeAdmissions': 16, 'servedCycles': 8,
               'availableUnintegratedNpcCycles': 0, 'availableUnintegratedNpcPhases': 0,
               'movingNpcProfilesWithoutIntegratedWalkPng': 12, 'newPrimaryReferenceImages': 0}
    remaining = [
        'Douze profils PNJ mobiles restent sans cycle de marche publié et intégré ; les trois profils sans consommateur mobile restent distincts.',
        'Les cinq poses de David ne forment pas un cycle complet et ne sont pas promues.',
        'Les quatre profils joueurs restent sans cycle de course PNG.',
        *previous['remainingWork']]
    bible = dict(schemaVersion=1, title='Alien: Covenant — continuation V019 : marches de Ricks et Oram',
                 version='0.19.0', date='2026-12-02', documentKind='focused-continuation-addendum',
                 baselineCommit='9ea42ab0f83e7a1c896bccc1f7d1e767502c42b4', verified1to1=False,
                 inherits=dict(path=previous_path, sha256=sha((ROOT/previous_path).read_bytes()),
                               scope='V018 et la bible exhaustive V017 restent conservées. Seules les admissions de deux marches changent ici.'),
                 summary=summary, coverage={**previous['coverage'], 'historicalProductionPngs': 155,
                    'newProductionPngs': 0, 'runtimePngs': 97, 'catalogueOnlyProductionPngs': 58,
                    'runtimePromotions': 16}, assetIndex=index,
                 runtimeManifest=dict(path=runtime_path, sha256=sha((ROOT/runtime_path).read_bytes())),
                 admissionReview=dict(path=review_path, sha256=sha((ROOT/review_path).read_bytes())),
                 historicalSourceManifest=dict(path=review['sourceManifest'], sha256=review['sourceManifestSha256']),
                 newAssets=[], runtimePromotions=promotions, promotedCycles=review['cycles'],
                 scope=dict(nativeSimulationChanged=False, actorRoutesChanged=False, pngPixelsChanged=False,
                            preservedConnections=67, preservedThresholds=134, preservedPropInstances=630,
                            observation='Per-actor observed displacement; native walk intent alone is insufficient.',
                            invalidation='Changed state, room, actor instance, backwards clock, stale observation, stopped displacement, weapon, airborne or departed actor uses native fallback.'),
                 evidence=dict(node=dict(command='node --test modules/covenant/qa/sprite-v011.test.cjs',
                              tests=55, passed=55, failed=0, newTests=5,
                              scope='Canvas/Image doubles; native unchanged patrol simulation for both bridge actors and original Walter/Upworth tests.'),
                              browser=dict(path=evidence_path, sha256=sha((ROOT/evidence_path).read_bytes()),
                              checks=10, passed=10, contexts=2, pageErrors=0,
                              originalPngsDecoded=16, nativeDirectionalPhaseCombinations=32,
                              scope=evidence['fixture'], limitations=evidence['limitations'],
                              testedSourceHashes=evidence['sourceBefore'])),
                 documentaryCandidates=deepcopy(previous['documentaryCandidates']),
                 roomUpdates=deepcopy(previous['roomUpdates']), missingWorkUpdates=deepcopy(previous['missingWorkUpdates']),
                 remainingWork=remaining,
                 certification='Aucune fidélité 1:1 au film ni mouvement filmique identique certifié. Seuls deux cycles existants sont raccordés à leur consommateur natif.')
    (DOC/'BIBLE_COVENANT_V019.json').write_text(json.dumps(bible,ensure_ascii=False,indent=2)+'\n')
    rows = '\n'.join(f"| `{c['id']}` | `{c['actors'][0]}` · `bridge` | 8 | {c['angularFrequency']} rad/s | `{c['untilVisited']}` |" for c in review['cycles'])
    md = f'''# Alien: Covenant — continuation V019 : Ricks et Oram

Les **16 images originales V015** des marches de Ricks et d’Oram sont maintenant reliées à leurs deux présences existantes sur la passerelle. Aucun nouveau PNG n’est produit. La production conserve **155 images : 97 dans le rendu et 58 au catalogue**. Le jeu sert **8 cycles complets et 64 phases**, dont quatre marches de PNJ. Les deux séries publiées mais non intégrées sont désormais raccordées ; les autres manques restent ouverts.

Cette annexe prolonge la [bible V018](BIBLE_COVENANT_V018.md), qui hérite de la bible exhaustive V017. Leurs documents, les manifestes historiques, les références et les PNG gardent leurs octets. [Inventaire et preuves structurés](BIBLE_COVENANT_V019.json) · [Lecture visuelle](BIBLE_COVENANT_V019.html).

## Admissions précises

| Cycle | Consommateur existant | Phases | Cadence | Retrait natif après visite |
| --- | --- | ---: | ---: | --- |
{rows}

Les [promotions V019](NPC_WALK_ADMISSIONS_V019.json) référencent les propositions et les géométries du manifeste V015 inchangé. Les 16 PNG sont décodés et mesurés par le synchroniseur ; leur alpha, leurs pivots, leurs dimensions et leurs empreintes sont conservés. Aucun accessoire V015 ni aucune série incomplète n’est admis par extension de dossier.

La marche requiert le bon acteur, son profil, la passerelle, les mains libres et un déplacement effectivement observé entre deux instants consécutifs de la simulation. Une intention bloquée, un personnage en l’air, une arme, un changement de pièce ou une ancienne instance d’acteur gardent le rendu natif. L’observation appartient au renderer ; elle n’entre pas dans la sauvegarde. Des observations séparées permettent aux deux personnages de marcher dans la même pièce sans s’effacer mutuellement. Un état ou une horloge remplacés invalident ces observations. Le retrait d’Oram après `landing` et de Ricks après `infirmary` reste celui du moteur existant.

Les 67 connexions, 134 seuils, 630 occurrences de props, routes, vitesses, collisions, dialogues et règles de progression ne changent pas.

## Vérification de cette passe

- **55/55 tests Node**, dont cinq nouveaux : admissions strictes, deux vraies patrouilles observées ensemble, huit phases dans les deux sens, refus des états incompatibles, acteurs retirés et échec d’une phase. Canvas et Image utilisent des doubles déclarés ; le simulateur des patrouilles est le moteur existant.
- **10/10 contrôles Chromium**, dans deux contextes : normal et requête de `ricks-walk-04.png` interrompue volontairement. Les seize originaux sont décodés normalement ; les 32 combinaisons phase/direction des deux PNJ sont vues sur leurs déplacements natifs. L’échec d’une phase retire tout le cycle de Ricks, tandis qu’Oram conserve ses huit phases.
- La [preuve navigateur](qa/v019/browser.json) épingle les sources et les seize PNG ; leurs empreintes sont identiques avant/après observation. Le rendu ne modifie pas l’état de simulation. Zéro erreur de page.
- [Capture native normale](qa/v019/npc-bridge-normal.png) · [Capture du repli après échec](qa/v019/npc-bridge-failed-phase.png).

**Conditions déclarées :** entrée de test `go('bridge', true)` et position initiale du joueur x1505/z0,92 ; ensuite temps RAF réel, routes, vitesses, phases et sens natifs. Aucun acteur ni aucune horloge n’est affecté par l’observateur. Il s’agit d’un contrôle préparé de rendu et de mouvement, pas d’une campagne parcourue ni d’une recette humaine. Les résultats concernent les fichiers dont les empreintes sont dans le reçu ; ils ne valent pas une réussite CI distante.

Commandes reproductibles :

```sh
python3 scripts/sync-covenant-sprites-v011.py
node --test modules/covenant/qa/sprite-v011.test.cjs
python3 scripts/qa-covenant-npc-v019.py --output /tmp/covenant-npc-v019-nouvelle-recette
python3 scripts/build-covenant-bible-v019.py
```

## Fidélité et travail restant

Les photographies de référence et les limites propres aux deux personnages restent consignées dans le manifeste V015 : les habits supérieurs sont documentés, certaines jambes, chaussures, vues opposées et détails restent des reconstructions. Les mouvements générés adaptent la marche au jeu ; ils ne sont pas de la capture de mouvement du film. **Aucune fidélité 1:1 n’est certifiée.**

''' + '\n'.join('- '+item for item in remaining) + '\n'
    (DOC/'BIBLE_COVENANT_V019.md').write_text(md)
    cards=''.join(f'<figure><img src="qa/v019/{name}.png" alt="{label}" loading="lazy"><figcaption>{label}</figcaption></figure>' for name,label in [('npc-bridge-normal','Capture native : deux présences sur leurs patrouilles'),('npc-bridge-failed-phase','Phase de Ricks indisponible : repli natif, Oram disponible')])
    preview=''
    for c in review['cycles']:
        framepaths=[next(row['path'] for row in promotions if row['id']==identity) for identity in c['frames']]
        preview+=f'<article><h2>{html.escape(c["key"].capitalize())}</h2><p>Cycle de catalogue : huit originaux, {c["angularFrequency"]} rad/s. Le mouvement dans le jeu est vérifié séparément ci-dessous.</p><div class="sprite"><img data-cycle="{html.escape(json.dumps(framepaths))}" data-frequency="{c["angularFrequency"]}" src="../../{framepaths[0]}" alt="Marche de {html.escape(c["key"])}"></div></article>'
    page='''<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Covenant — continuation V019</title><style>body{margin:0;background:#101b20;color:#e5eee7;font:17px/1.6 system-ui,sans-serif}main{max-width:1120px;padding:32px 20px;margin:auto}a{color:#a7ddd0}h1{font-size:clamp(28px,5vw,46px);line-height:1.15}button{padding:10px 18px;font:inherit;background:#203c40;color:inherit;border:1px solid #6b8c85;border-radius:4px}button:focus-visible,a:focus-visible{outline:3px solid #e8c572;outline-offset:3px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:22px}article,figure{margin:0 0 24px;padding:20px;background:#1a2c31;border:1px solid #345658;border-radius:8px}.sprite{height:440px;background:repeating-conic-gradient(#d2d7d1 0% 25%,#a7b3af 0% 50%) 0 0/24px 24px;display:grid;place-items:center;overflow:hidden}.sprite img{height:420px;max-width:100%;object-fit:contain}figure img{display:block;width:100%;height:auto}figcaption{padding-top:10px;color:#b9ccc5}.counts{font-size:21px;color:#c5d9bb}.note{border-left:4px solid #d5bd79;padding-left:16px}nav{display:flex;gap:20px;flex-wrap:wrap}</style><main><nav><a href="BIBLE_COVENANT_V019.md">Bible Markdown</a><a href="BIBLE_COVENANT_V019.json">Inventaire JSON</a><a href="BIBLE_COVENANT_V018.html">V018 préservée</a><a href="qa/v019/browser.json">Preuve Chromium</a></nav><h1>Covenant : Ricks et Oram marchent sur la passerelle</h1><p class="counts">155 PNG originaux · 97 dans le rendu · 58 au catalogue · 8 cycles · 64 phases</p><p>Seize originaux V015 sont reliés à leurs deux consommateurs existants. Aucun nouveau pixel ni aucune nouvelle règle de simulation. La bible exhaustive et les autres manques sont conservés dans les documents liés.</p><p class="note">Les silhouettes et mouvements restent des reconstructions guidées par les références. Aucune fidélité 1:1 au film n’est certifiée.</p><p><button id="toggle">Mettre les aperçus en pause</button></p><section class="grid">'''+preview+'''</section><h2>Rendu natif vérifié</h2><p>55 tests Node et 10 contrôles Chromium réussis. L’entrée de pièce et la position du joueur sont préparées ; les deux patrouilles utilisent ensuite le temps RAF, les routes, les vitesses et les phases existants. Ce contrôle n’est pas une campagne parcourue.</p>'''+cards+'''<h2>Manques conservés</h2><ul>'''+''.join('<li>'+html.escape(item)+'</li>' for item in remaining)+'''</ul></main><script>let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;const images=[...document.querySelectorAll('[data-cycle]')].map(img=>({img,frames:JSON.parse(img.dataset.cycle),frequency:Number(img.dataset.frequency)}));let seconds=0,last=performance.now();const button=document.querySelector('#toggle');function label(){button.textContent=playing?'Mettre les aperçus en pause':'Lire les aperçus';button.setAttribute('aria-pressed',String(playing))}button.onclick=()=>{playing=!playing;label()};label();function draw(now){if(playing)seconds+=Math.min(.1,(now-last)/1000);last=now;for(const row of images){const phase=Math.floor((seconds*row.frequency/(2*Math.PI)%1)*row.frames.length);const path='../../'+row.frames[phase];if(row.img.getAttribute('src')!==path)row.img.src=path}requestAnimationFrame(draw)}requestAnimationFrame(draw);</script></html>'''
    (DOC/'BIBLE_COVENANT_V019.html').write_text(page)
    print(json.dumps(dict(pngs=len(index),runtime=97,catalogue=58,cycles=8,phases=64,
                         bibleSha256=sha((DOC/'BIBLE_COVENANT_V019.json').read_bytes())),indent=2))
if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--verify-history', choices=('v017', 'v018', 'v019', 'v020', 'v021', 'v022', 'v023', 'v024', 'v025'),
                        help='Verify frozen documents in an isolated historical runtime context')
    parser.add_argument('--package-history', choices=('v017',),
                        help='Reproduce the frozen V017 bible and pack in the isolated 81-image context')
    parser.add_argument('--output', type=Path, help='External destination for --package-history')
    parser.add_argument('--tables-out', type=Path, help='Optional V017 historical table export')
    args = parser.parse_args()
    if args.package_history:
        if args.verify_history or args.tables_out or not args.output:
            parser.error('--package-history requires --output and excludes --verify-history/--tables-out')
        if args.output.resolve() == ROOT or ROOT in args.output.resolve().parents:
            parser.error('--package-history output must remain outside the source checkout')
        verify_history(args.package_history, package_output=args.output)
        sys.exit(0)
    if args.output:
        parser.error('--output requires --package-history')
    if args.tables_out and args.verify_history != 'v017':
        parser.error('--tables-out requires --verify-history v017')
    if args.verify_history:
        verify_history(args.verify_history, args.tables_out)
    else:
        main()
