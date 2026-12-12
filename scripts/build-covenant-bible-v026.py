"""Reconcile the frozen V017 sheets, the V025 index, V026 artwork and browser traces."""
import argparse
from hashlib import sha256
from html import escape
import json
from pathlib import Path
import subprocess

from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parents[1]
DOC = ROOT / 'docs/covenant'
PRIOR = 'docs/covenant/BIBLE_COVENANT_V025.json'
HISTORY = 'docs/covenant/history/RUNTIME_V025.json'
SOURCE = 'assets/openai/sprites/alien-covenant-v026/manifest.json'
RUNTIME = 'dlc/covenant/sprites-v011.json'
PROOF = 'docs/covenant/qa/v026/browser.json'
FIELDS = ('id', 'kind', 'room', 'x', 'z', 'w', 'h', 'solid')


def digest(path):
    return sha256((ROOT / path).read_bytes()).hexdigest()


def record(path):
    return dict(path=path, sha256=digest(path))


def reconcile(source, rooms):
    book = source['sourceWorkbook']
    assert digest(book['path']) == book['sha256']
    wb = load_workbook(ROOT / book['path'], read_only=True)
    try:
        labels = dict(enumerate(wb['Props'].values, 1))
        rows = dict(enumerate(wb['Occurrences'].values, 1))
    finally:
        wb.close()
    props = {p['id']: {**p, 'room': room['id']} for room in rooms for p in room['props']}
    assert len(rooms) == 57 and len(props) == 630
    kinds = {a['propKind']: a['excelPropsRow'] for a in source['assets']}
    assert kinds == dict(cargoCrate=18, fern=49, fieldradio=51, log=73)
    selected = {}
    for asset in source['assets']:
        assert [p['id'] for p in asset['nativeOccurrences']] == asset['instances']
        assert [p['room'] for p in asset['nativeOccurrences']] == asset['rooms']
        for p in asset['nativeOccurrences']:
            row = rows[p['excelRow']]
            assert p['id'] not in selected and p['solid'] is False
            assert p['kind'] == asset['propKind'] and tuple(p[k] for k in FIELDS) == row[:8]
            selected[p['id']] = asset['id']
    assert len(selected) == 17
    families = []
    for kind, i in sorted(kinds.items(), key=lambda pair: pair[1]):
        assert labels[i][0] == kind
        occurrences = []
        for j, row in rows.items():
            if row[1] != kind:
                continue
            assert row[8] is None and row[9] == 'no-matching-png'
            assert tuple(props[row[0]][k] for k in FIELDS) == row[:8]
            occurrences.append(dict(excelRow=j, id=row[0], room=row[2], solid=row[7], sprite=selected.get(row[0])))
        count = sum(bool(o['sprite']) for o in occurrences)
        families.append(dict(kind=kind, title=labels[i][1], excelPropsRow=i, mapped=count,
                             nativeOnly=len(occurrences) - count, occurrences=occurrences))
    assert [(f['mapped'], f['nativeOnly']) for f in families] == [(1, 5), (10, 7), (1, 0), (5, 3)]
    return families, set(selected)


def compile_bible():
    assert digest(PRIOR) == '0b435340283dd990de6034609b7a425f22985aaf904cec3e38397304ebd5ecee'
    assert digest(SOURCE) == '4465dc47659860a3f638390372896a90756416cc2e12167d7344e5f491970895'
    previous, history, source, live, qa = (json.loads((ROOT / p).read_text(encoding='utf-8'))
                                          for p in (PRIOR, HISTORY, SOURCE, RUNTIME, PROOF))
    assert digest(HISTORY) == previous['runtimeManifest']['sha256']
    assert source['release'] == live['release'] == '0.26.0'
    assert len(history['assets']) == 147 and len(live['assets']) == 152
    assert history['cycles'] == live['cycles'] and len(live['cycles']) == 14
    assert sum(len(c['frames']) for c in live['cycles']) == 112
    active = {a['id']: a for a in live['assets']}
    assert all(active[a['id']] == a for a in history['assets'])
    for ref in source['sourceReferences']:
        assert record(ref['path']) == ref
    rooms = json.loads(subprocess.check_output(['node', '-p',
        "JSON.stringify(require('./modules/covenant/dlc/covenant/content.js').rooms)"], cwd=ROOT))
    families, selected = reconcile(source, rooms)
    index = previous['assetIndex'].copy()
    for a in source['assets']:
        assert all(active[a['id']][key] == a[key] for key in ('rooms', 'instances', 'alphaBounds', 'width', 'height'))
        index.append({k: a[k] for k in ('id', 'title', 'path', 'width', 'height', 'bytes', 'sha256')}
                     | dict(sourceManifest=SOURCE, verified1to1=False, exact=False, currentAdmission='runtime'))
    assert len(index) == len({a['id'] for a in index}) == len({a['sha256'] for a in index}) == 208
    for a in index:
        assert digest(a['path']) == a['sha256'] and (ROOT / a['path']).stat().st_size == a['bytes']
        assert (a['id'] in active) == (a['currentAdmission'] == 'runtime')
        if a['id'] in active:
            served = active[a['id']]
            assert served['path'] == '/' + a['path'] and served['sha256'] == a['sha256']
    assert qa['ok'] and not qa['errors'] and len(qa['contexts']) == 32 and all(c['ok'] for c in qa['checks'])
    assert qa['sourceBefore'] == qa['sourceAfter'] == {p: digest(p) for p in qa['sourceBefore']}
    for screen in ('desktop', 'mobile'):
        normal = [c for c in qa['contexts'] if c['viewport'] == screen and not c['failed']]
        failed = [c for c in qa['contexts'] if c['viewport'] == screen and c['failed']]
        assert len(normal) == len(failed) == 8
        assert {d['id'] for c in normal for d in c['draws'] if d['visible']} == selected
        assert {pid for c in failed for pid in c['fallbacks']} == selected and all(not c['draws'] for c in failed)
    summary = dict(previous['summary'], pngs=208, productionPngs=208, newPngs=5, runtimePngs=152,
                   catalogueOnlyPngs=56, newRuntimeAdmissions=5, newRuntimePropOccurrences=17,
                   currentRuntimeVersion=live['release'], newPrimaryReferenceImages=0, newPrimaryIndependentViews=0,
                   newCompletedNpcWalkProfiles=0)
    coverage = dict(previous['coverage'], historicalProductionPngs=203, newProductionPngs=5,
                    cumulativeProductionPngs=208, productionPngs=208, runtimePngs=152, newNativePropOccurrences=17)
    locations = {room for a in source['assets'] for room in a['rooms']}
    assert len(locations) == 7
    return dict(schemaVersion=1, title='Alien: Covenant — Décors de la planète 4', version=live['release'],
                date=source['date'], documentKind='focused-continuation-addendum', baselineCommit=source['baselineCommit'],
                exact=False, verified1to1=False, inherits=record(PRIOR), summary=summary, coverage=coverage,
                assetIndex=index, newAssets=[{k: v for k, v in a.items() if k != 'prompt'} for a in source['assets']],
                runtimePromotions=[], newCycles=[], productionManifest=record(SOURCE), runtimeManifest=record(RUNTIME),
                historicalRuntime=dict(record(HISTORY), images=147, cycles=14), referenceImages=source['sourceReferences'],
                sourceWorkbook=source['sourceWorkbook'], propFamilies=families,
                rooms={r['id']: r['name'] for r in rooms if r['id'] in locations},
                remainingMobileProfiles=previous['remainingMobileProfiles'],
                remainingMobileConsumers=previous['remainingMobileConsumers'],
                countingPolicy='Cinq PNG distincts pour dix-sept objets existants. Une seconde fougère sert de variante graphique.',
                scope=dict(nativeSimulationChanged=False, actorRouteChanged=False, saveFormatChanged=False,
                           historicalPngPixelsChanged=False, newPngPixelsRetouched=False,
                           connections=67, thresholds=134, propInstances=630, sourceScope=source['referenceScope']),
                evidence=dict(record(PROOF), checks=len(qa['checks']), contexts=len(qa['contexts']),
                              desktop=True, mobileEmulated=True, preparedFixtures=True, campaignProof=False),
                remainingWork=['Quinze autres occurrences des quatre familles conservent le dessin natif.',
                               'Le modèle de la radio posée et son affichage fixe restent des adaptations.',
                               'Les essais interrompus de Lope et de la course de Daniels restent hors production.',
                               *previous['remainingWork']])


def render(b):
    lead = ('Cinq PNG illustrent dix-sept objets déjà placés dans sept salles. Les 203 images précédentes sont intactes. '
            'Le catalogue compte désormais 208 PNG, dont 152 dans le rendu et 56 réservés à la documentation.')
    scope = ('Le classeur V017 décrit les positions et les dimensions. Les dessins du module, la rive et le lac guident '
             'les silhouettes, les matières et la lumière. Aucune correspondance 1:1 au film n’est certifiée.')
    checks = (f"Les {b['evidence']['checks']} contrôles portent sur 32 vues préparées dans Chromium. "
              'Huit cadrages sont rejoués sur ordinateur et sur mobile émulé, avec les images puis avec leurs requêtes bloquées. '
              'Le dessin natif prend le relais au même emplacement. Les captures restent dans le dossier de contrôle externe.')
    todo = ('Quinze objets de ces familles gardent le rendu natif. Les autres caisses appartiennent à des scènes distinctes. '
            'Le tronc solide de l’abri conserve sa géométrie. Sept profils mobiles attendent une marche et quatre profils '
            'jouables une course. Les trois vues intermédiaires de l’iris restent ouvertes.')
    links = [('Classeur V017', 'BIBLE_COVENANT_V017.xlsx'), ('Annexe V025', 'BIBLE_COVENANT_V025.html'),
             ('Index complet', 'BIBLE_COVENANT_V026.json'), ('Contrôles', 'qa/v026/browser.json'),
             ('Manifeste des originaux', '../../' + SOURCE)]
    md = ['# ' + b['title'] + ' · V026', lead, scope, ' · '.join(f'[{k}]({url})' for k, url in links),
          '## Correspondances du classeur', '| Ligne Props | Famille | Avec PNG | Dessin natif |\n|---:|---|---:|---:|']
    rows, cards = [], []
    for f in b['propFamilies']:
        row = [str(f[k]) for k in ('excelPropsRow', 'title', 'mapped', 'nativeOnly')]
        md[-1] += '\n| ' + ' | '.join(row) + ' |'
        rows.append('<tr>' + ''.join('<td>' + escape(v) + '</td>' for v in row) + '</tr>')
    for a in b['newAssets']:
        places = ' · '.join(f"{b['rooms'][p['room']]} (ligne {p['excelRow']})" for p in a['nativeOccurrences'])
        path = '../../' + a['path']
        dimensions = f"{a['width']} × {a['height']} px"
        md.extend([f"## [{a['title']}]({path})", dimensions + ' · Occurrences · ' + places, a['review']])
        label = escape(a['title'])
        cards.append(f'<article><a href="{path}"><img width="{a["width"]}" height="{a["height"]}" src="{path}" alt="{label}"></a>'
                     f'<small>{dimensions} · Props {a["excelPropsRow"]}</small><h2>{label}</h2><p>{escape(a["review"])}</p>'
                     f'<p class="meta">Occurrences · {escape(places)}</p></article>')
    md.extend(['## Vérification en jeu', checks, '## Suite', todo])
    nav = ''.join(f'<a href="{url}">{label}</a>' for label, url in links)
    page = f"""<!doctype html>
<html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{b['title']} · V026</title>
<style>
*{{box-sizing:border-box}}body{{margin:0 auto;padding:clamp(1rem,4vw,4rem);max-width:1180px;background:#0a1718;color:#e3e9de;font:1rem/1.6 system-ui,sans-serif}}
nav{{display:flex;flex-wrap:wrap;gap:.45rem 1.25rem}}a,small,.meta{{color:#abd3c9}}small{{text-transform:uppercase;letter-spacing:.1em}}
h1,h2{{line-height:1.13}}h1{{font-size:clamp(2rem,4vw,3rem)}}h2{{margin:.4em 0}}p{{max-width:74ch}}
section{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,25rem),1fr));gap:1rem;margin:2rem 0}}
article{{background:#132728;padding:1.2rem;border:1px solid #24423e;border-radius:.6rem;overflow-wrap:anywhere}}
img{{width:100%;height:15rem;object-fit:contain;background:radial-gradient(#9aafa0,#58716a);display:block;margin-bottom:1rem;border-radius:.3rem}}
table{{border-collapse:collapse;width:100%;font-size:.94rem;margin-top:2rem}}th,td{{text-align:left;padding:.6rem .25rem;border-bottom:1px solid #39524f}}.meta{{font-size:.92em}}
@media(max-width:390px){{table{{font-size:.8rem}}}}
</style>
<main><small>Annexe V026 · 12 décembre 2026</small><h1>{b['title']}</h1><p>{lead}</p><p>{scope}</p><nav>{nav}</nav>
<table><thead><tr><th>Ligne Props</th><th>Famille</th><th>Avec PNG</th><th>Dessin natif</th></tr></thead><tbody>{''.join(rows)}</tbody></table>
<section>{''.join(cards)}</section><h2>Vérification en jeu</h2><p>{checks}</p><h2>Suite</h2><p>{todo}</p></main></html>
"""
    return dict(json=json.dumps(b, indent=2, ensure_ascii=False) + '\n', md='\n\n'.join(md) + '\n', html=page)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Verify generated documents without changing them')
    args = parser.parse_args()
    for ext, text in render(compile_bible()).items():
        dest = DOC / ('BIBLE_COVENANT_V026.' + ext)
        if args.check:
            if dest.read_bytes() != text.encode('utf-8'):
                raise ValueError(f'Stale {dest.name}')
        else:
            dest.write_bytes(text.encode('utf-8'))
        print(dest.name, digest(dest))
