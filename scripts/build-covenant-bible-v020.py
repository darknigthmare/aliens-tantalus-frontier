"""Derive a deterministic V020 addendum without changing historical bibles or PNGs."""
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
    previous_path = 'docs/covenant/BIBLE_COVENANT_V019.json'
    previous = load(previous_path)
    assert sha(previous_path) == 'add0d154ae2f52276db1937f542542d4aed0a2d15f8b29e0b019037f9b5ff300'
    review_path = 'docs/covenant/PROP_ADMISSIONS_V020.json'
    review = load(review_path)
    runtime_path = 'dlc/covenant/sprites-v011.json'
    runtime = load(runtime_path)
    source = load(review['sourceManifest'])
    evidence_path = 'docs/covenant/qa/v020/browser.json'
    evidence = load(evidence_path)
    assert runtime['release'] == '0.20.0' and len(runtime['assets']) == 99 and len(runtime['cycles']) == 8
    assert evidence['ok'] and len(evidence['checks']) == 18 and all(row['ok'] for row in evidence['checks'])
    assert evidence['sourceBefore'] == evidence['sourceAfter'] and not evidence['errors']
    ids = {row['id'] for row in review['promotions']}
    promotions = [row for row in runtime['assets'] if row['id'] in ids]
    assert len(promotions) == 2 and sum(len(row['instances']) for row in promotions) == 4
    index = deepcopy(previous['assetIndex'])
    active = {row['id'] for row in runtime['assets']}
    for row in index:
        row['currentAdmission'] = 'runtime' if row['id'] in active else 'catalogue-only'
    assert len(index) == 155 and sum(row['currentAdmission'] == 'runtime' for row in index) == 99
    originals = [row for row in source['assets'] if row['id'] in ids]
    reference = originals[0]['inputReferences'][0]
    assert originals[1]['inputReferences'][0] == reference
    summary = {**previous['summary'], 'newPngs': 0, 'runtimePngs': 99, 'catalogueOnlyPngs': 56,
               'currentRuntimeVersion': '0.20.0', 'newRuntimeAdmissions': 2,
               'newRuntimePropOccurrences': 4, 'newPrimaryReferenceImages': 0}
    remaining = [
        'Les quatre sièges ont un habillage immobile ; états occupés, ancrages cachés, variante finale du décor et fidélité au film restent non vérifiés.',
        'Les quatre autres meubles V015 (deux consoles, table du pont et table médicale) restent au catalogue. Les écrans actifs et les actions natives ne sont pas remplacés.',
        *previous['remainingWork']]
    bible = dict(schemaVersion=1, title='Alien: Covenant — continuation V020 : sièges du pont et du lander',
        version='0.20.0', date='2026-12-02', documentKind='focused-continuation-addendum',
        baselineCommit='2b45e222', verified1to1=False,
        inherits=dict(path=previous_path, sha256=sha(previous_path), scope='V017, V018 et V019 restent inchangées.'),
        summary=summary, coverage={**previous['coverage'], 'historicalProductionPngs': 155,
            'newProductionPngs': 0, 'runtimePngs': 99, 'catalogueOnlyProductionPngs': 56,
            'runtimePromotions': 2, 'newNativePropOccurrences': 4},
        assetIndex=index, newAssets=[], runtimePromotions=promotions,
        runtimeManifest=dict(path=runtime_path, sha256=sha(runtime_path)),
        admissionReview=dict(path=review_path, sha256=sha(review_path)),
        originalSourceManifest=dict(path=review['sourceManifest'], sha256=sha(review['sourceManifest'])),
        primaryProductionReference=reference,
        referenceLimitations=['Historical V015 provenance preserves the reference URL, credit and original reference hash.',
            'The primary CDN returned HTTP403 during this pass; the source plate was not independently re-downloaded or compared pixel by pixel.',
            'The original generated PNGs were inspected directly and measured without editing. They remain production-concept reconstructions.',
            'Independent review accepted the cleared doorway and floor-contact shadows as a partial adaptation; the exact lander support and final-set architecture remain open.'],
        scope=dict(uniquePromotedPngs=2, nativeDecorativeOccurrences=4, originalPngPixelsChanged=False,
            nativeSimulationChanged=False, nativePropsChanged=False, collisionsChanged=False,
            connections=67, thresholds=134, propInstances=630, saveFormatChanged=False,
            presentationOffsets=review['presentationOffsets'],
            contactShadow=review['contactShadow'],
            controls='All live consoles and navigationdisplay remain native. No seating interaction is added.',
            geometry='Original alpha bounds fit each existing width/height; the anchor stays on propPoint ground. One PNG is shared by the three bridge occurrences.'),
        evidence=dict(node=dict(command='node --test modules/covenant/qa/sprite-v011.test.cjs', tests=61,
            passed=61, failed=0, newTests=4, scope='Canvas/Image doubles; exact occurrences, unchanged historical bindings, geometry, controls and failed-image fallback.'),
            browser=dict(path=evidence_path, sha256=sha(evidence_path), checks=18, passed=18,
                contexts=4, pageErrors=0, uniqueOriginalPngsDecoded=2, nativeOccurrencesObserved=4,
                fixture=evidence['fixture'], limitations=evidence['limitations'],
                testedSourceHashes=evidence['sourceBefore'])),
        remainingWork=remaining,
        certification='Aucune fidélité 1:1 certifiée. Deux images existantes servent quatre occurrences décoratives ; les ancrages mécaniques et états occupés restent ouverts.')
    (DOC / 'BIBLE_COVENANT_V020.json').write_text(json.dumps(bible, ensure_ascii=False, indent=2) + '\n')
    rows = '\n'.join('| `' + row['id'] + '` | ' + ', '.join('`' + key + '`' for key in row['instances'])
                     + ' | `' + row['rooms'][0] + '` |' for row in promotions)
    md = f'''# Alien: Covenant — continuation V020 : sièges du pont et du lander

**Deux PNG originaux V015** habillent désormais **quatre occurrences décoratives existantes** : trois sièges du pont et le siège jaune du lander. Aucun PNG nouveau, aucune retouche et aucun objet de simulation supplémentaire. La production conserve **155 images uniques : 99 admises au rendu et 56 au catalogue**, avec **8 cycles et 64 phases** inchangés.

Cette annexe hérite de la [bible V019](BIBLE_COVENANT_V019.md). Les bibles V017, V018 et V019 gardent leurs octets. [Inventaire JSON](BIBLE_COVENANT_V020.json) · [Lecture visuelle](BIBLE_COVENANT_V020.html).

| Original unique | Occurrences natives | Salle |
| --- | --- | --- |
{rows}

Les [admissions V020](PROP_ADMISSIONS_V020.json) épinglent la géométrie, le type et le caractère non solide de chaque support. Le registre accepte uniquement ces deux identités et ces quatre occurrences. Les trois sièges du pont partagent une seule image décodée. Le dessin conserve le ratio des originaux, tient dans la largeur et la hauteur natives et rejoint leur point de support `propPoint`. Le premier siège du pont reçoit un décalage de présentation x+60 (580→640), uniquement dans le renderer, afin de dégager l’enveloppe visible du seuil avec une marge de 16 unités. Une ombre de contact est dessinée au point de sol partagé par le PNG et le repli procédural pour les quatre occurrences. Aucun piédestal n’est inventé ; les coordonnées de simulation et le tri en profondeur restent inchangés. La revue indépendante accepte le dégagement et les ombres comme adaptation partielle. L’architecture, le support mécanique exact du lander et les fixations cachées restent ouverts.

Les consoles et l’affichage de navigation restent dessinés par leurs consommateurs actifs. Leurs commandes, les quatre autres meubles V015, les états occupés, les collisions, les 67 liaisons, les 134 seuils, les 630 props et les sauvegardes ne sont pas modifiés.

## Références et limites

Référence primaire : [{reference['credit']}]({reference['sourcePage']}), planche des sièges Covenant/Lander, image 6053496. Le manifeste V015 conserve l’URL exacte et l’empreinte de la planche téléchargée historiquement. Son CDN renvoie HTTP403 pendant cette passe : aucune nouvelle comparaison pixel par pixel avec cette planche n’est revendiquée. Les deux originaux générés sont inspectés et mesurés directement. Une proposition de production ne certifie pas la variante du décor final. **La fidélité 1:1, les fixations mécaniques et les états occupés restent non vérifiés.**

## Vérification

- **61/61 tests sprites Node**, dont quatre nouveaux : conservation des 97 admissions V019 et des 8 cycles, refus d’occurrences arbitraires, quatre supports exacts, contrôles actifs, image partagée et repli natif après échec.
- **18/18 contrôles Chromium**, quatre scènes préparées : les deux salles avec leurs PNG, puis les mêmes avec les deux requêtes interrompues. Deux originaux décodés, quatre occurrences observées, empreintes avant/après identiques et zéro erreur de page. La tolérance de contact est de 0,01pixel ; l’écart mesuré est inférieur à 0,00001pixel.
- [Reçu navigateur](qa/v020/browser.json). Les entrées de salle et la position du joueur sont préparées ; la simulation est en pause. Ce contrôle de rendu ne constitue pas un parcours de campagne.
- Le pack historique V017 utilise son contexte isolé 81 images/6 cycles ; le catalogue conserve ses 154 originaux et 112 contrôles réussis. Les trois formats des bibles V017/V018/V019 se reproduisent contre leur snapshot déclaré ; le runtime 99 courant reste intact.

```sh
python3 -B scripts/sync-covenant-sprites-v011.py
node --test modules/covenant/qa/sprite-v011.test.cjs
python3 -B scripts/qa-covenant-props-v020.py --output /tmp/covenant-props-v020-nouvelle-recette
python3 -B scripts/build-covenant-bible-v019.py --package-history v017 --output /tmp/covenant-v017-pack
python3 -B scripts/build-covenant-bible-v019.py --verify-history v019
python3 -B scripts/build-covenant-bible-v020.py
```

## Manques conservés

''' + '\n'.join('- ' + item for item in remaining) + '\n'
    (DOC / 'BIBLE_COVENANT_V020.md').write_text(md)
    figures = ''.join('<figure><img src="qa/v020/' + name + '.png" alt="' + label + '"><figcaption>' + label + '</figcaption></figure>'
        for name, label in [('bridge-normal', 'Passerelle : trois occurrences, un original'),
                            ('bridge-fallback', 'Passerelle : repli procédural après échec du PNG'),
                            ('landercockpit-normal', 'Cockpit du lander : original jaune sur son support natif'),
                            ('landercockpit-fallback', 'Cockpit du lander : repli procédural après échec du PNG')])
    page = '''<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Covenant — continuation V020</title><style>body{margin:0;background:#101b20;color:#e5eee7;font:17px/1.6 system-ui,sans-serif}main{max-width:1280px;padding:32px 20px;margin:auto}a{color:#a7ddd0}h1{font-size:clamp(28px,5vw,46px);line-height:1.15}figure{margin:0 0 24px;padding:16px;background:#1a2c31;border:1px solid #345658}figure img{display:block;width:100%;height:auto}figcaption{padding-top:10px;color:#b9ccc5}.counts{font-size:21px;color:#c5d9bb}.note{border-left:4px solid #d5bd79;padding-left:16px}nav{display:flex;gap:20px;flex-wrap:wrap}</style><main><nav><a href="BIBLE_COVENANT_V020.md">Bible Markdown</a><a href="BIBLE_COVENANT_V020.json">Inventaire JSON</a><a href="BIBLE_COVENANT_V019.html">V019 préservée</a><a href="qa/v020/browser.json">Preuve Chromium</a></nav><h1>Sièges du pont et du lander</h1><p class="counts">2 PNG promus · 4 occurrences natives · 155 originaux au total · 99 admis au rendu · 56 au catalogue</p><p>Les deux sièges V015 utilisent leurs supports décoratifs existants. Trois sièges du pont partagent un même original ; le siège jaune du lander utilise le second. Les consoles actives et les règles de jeu conservent leurs consommateurs natifs.</p><p class="note">Reconstitutions issues d’une planche de production Jeremy Love. Le CDN primaire renvoie 403 pendant cette passe. Variante finale du décor, fixations cachées et états occupés non vérifiés ; aucune fidélité 1:1 certifiée.</p><p>61 tests sprites Node et 18 contrôles Chromium réussis. Salles et position initiale préparées, simulation en pause : ce contrôle de rendu ne constitue pas une campagne parcourue. Les bibles historiques restent inchangées.</p>''' + figures + '<h2>Manques conservés</h2><ul>' + ''.join('<li>' + html.escape(item) + '</li>' for item in remaining) + '</ul></main></html>'
    (DOC / 'BIBLE_COVENANT_V020.html').write_text(page)
    print(json.dumps(dict(originals=155, runtime=99, catalogue=56, promotedUniquePngs=2,
                          nativeOccurrences=4, bibleSha256=sha('docs/covenant/BIBLE_COVENANT_V020.json'))))


if __name__ == '__main__':
    main()
