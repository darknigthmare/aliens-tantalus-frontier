#!/usr/bin/env python3
"""Measure original delivered PNGs and rebuild the exact runtime admission list.

This script never edits, crops, recolors, resizes or synthesizes imagery.
Optional provenance rows can provide reviewed anchor/grip/room overrides.
"""
import hashlib
import json
import pathlib
import re
import subprocess
import sys

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
ASSETS = ROOT / 'assets/openai/sprites/alien-covenant-v011'
ASSETS_V012 = ROOT / 'assets/openai/sprites/alien-covenant-v012'
ASSETS_V013 = ROOT / 'assets/openai/sprites/alien-covenant-v013'
ASSETS_V014 = ROOT / 'assets/openai/sprites/alien-covenant-v014'
ASSETS_V015 = ROOT / 'assets/openai/sprites/alien-covenant-v015'
ASSETS_V016 = ROOT / 'assets/openai/sprites/alien-covenant-v016'
ASSETS_V017 = ROOT / 'assets/openai/sprites/alien-covenant-v017'
LEGACY_BINDINGS_SHA256 = '883270a99e8da81eced7bbd848d46133dd6647ac9fb3f46bb14ace4f2b3b8bc0'
CUMULATIVE_BINDINGS_SHA256_V012 = '57ac46b9d02623da13d0064792af862189fac9da1698be5c6229ba2e4922383f'
CUMULATIVE_BINDINGS_SHA256_V013 = '92e49e5dfb5b7ff435272af996d479d8482179ea27c94db7850ae386805061bf'
CUMULATIVE_BINDINGS_SHA256_V014 = '4b8de98270f6ca3d6805a3f3e85b5a5e038a2ef30d6f8e0853ca90c252f0a9d2'
CUMULATIVE_CYCLES_SHA256_V014 = '3a8b96d053d38e84dc8dd60aa211706769deba4364dde57106f75e58d3266226'
INVENTORY = ROOT / 'docs/covenant/INVENTORY_V011.json'
PROVENANCE = ASSETS / 'manifest.json'
OVERRIDES = ROOT / 'docs/covenant/SPRITE_PROVENANCE_V011.json'
TARGET = ROOT / 'dlc/covenant/sprites-v011.json'


def measured_continuation(source, file, kind, key, state):
    raw = file.read_bytes()
    expected = source.get('sha256', source.get('alphaQA', {}).get('sha256'))
    if not expected or hashlib.sha256(raw).hexdigest() != expected:
        raise ValueError('Continuation image differs from its reviewed provenance: ' + file.stem)
    with Image.open(file) as original:
        background = kind == 'background'
        if not background and 'A' not in original.getbands() and 'transparency' not in original.info:
            raise ValueError('Missing continuation transparency: ' + file.stem)
        image = original.convert('RGBA')
        alpha = image.getchannel('A')
        if background and alpha.getextrema() != (255, 255):
            raise ValueError('Distant background must be fully opaque: ' + file.stem)
        if not background and alpha.getextrema()[0] != 0:
            raise ValueError('No transparent continuation background: ' + file.stem)
        bounds = alpha.point(lambda value: 255 if value >= 32 else 0).getbbox()
        if bounds is None:
            raise ValueError('Empty continuation sprite: ' + file.stem)
        left, top, right, bottom = bounds
        if kind == 'human' and ('anchor' not in source or 'logicalHeight' not in source):
            raise ValueError('Walk frames require reviewed pivots and scale: ' + file.stem)
        entry = {
            'id': file.stem, 'kind': kind, 'key': key, 'state': state,
            'path': '/assets/openai/sprites/' + file.parent.name + '/' + file.name,
            'width': image.width, 'height': image.height, 'bytes': len(raw),
            'sha256': expected, 'alphaBounds': list(bounds), 'alphaThreshold': 0 if background else 32,
            'anchor': source.get('anchor', [(left + right) / 2, bottom]),
            'logicalHeight': source.get('logicalHeight', 100),
            'sourceFacing': source.get('sourceFacing', 1), 'verified1to1': False,
            'note': 'Generated pose; only the declared state and consumer are available. Film fidelity is not certified.',
            'rooms': source['rooms']
        }
        for name in ('actors', 'imagePolicy', 'renderLayer', 'backgroundFit'):
            if name in source:
                entry[name] = source[name]
        if background:
            entry['note'] = 'Generated distant scenery, limited to the sky layer; native playable geometry is unchanged. Film fidelity is not certified.'
        return entry


def continuation_assets(folder, version):
    file = folder / 'manifest.json'
    if not file.exists():
        return [], [], False
    source = json.loads(file.read_text())
    if source.get('schemaVersion') != 1 or not isinstance(source.get('assets'), list):
        raise ValueError('Invalid continuation production manifest: ' + version)
    content = (ROOT / 'modules/covenant/dlc/covenant/content.js').read_text()
    prefix = '(function(root){const data='
    data = json.loads(content[len(prefix):content.rfind(';if(typeof module')])
    props = {prop['id']: room['id'] for room in data['rooms'] for prop in room['props']}
    # Execute the real costume selector, without constructing or mutating a game.
    # Ducts are intentionally absent: their movement is crawling, not walking.
    consumers = json.loads(subprocess.run(['node', '-e',
        "const data=require('./modules/covenant/dlc/covenant/content.js');"
        "const {appearance}=require('./modules/covenant/dlc/covenant/fidelity.js');"
        "const rooms={};for(const room of data.rooms){if(room.crawl)continue;"
        "const key=appearance({room,data,actorDefs:new Map()},{},'daniels').id;"
        "(rooms[key]??=[]).push(room.id);}process.stdout.write(JSON.stringify(rooms));"],
        text=True, capture_output=True, cwd=ROOT, check=True).stdout)
    admitted_profiles = ({'daniels-work'} if version == '0.12.0' else
                         {'daniels', 'daniels-eva', 'david-young'} if version == '0.13.0' else set())
    npc_consumers = {}
    if version in ('0.14.0', '0.17.0'):
        npc_consumers = json.loads(subprocess.run(['node', '-e',
            "const data=require('./modules/covenant/dlc/covenant/content.js');"
            "const {appearance}=require('./modules/covenant/dlc/covenant/fidelity.js');"
            "const actorDefs=new Map(data.actors.map(a=>[a.id,a]));"
            "process.stdout.write(JSON.stringify(Object.fromEntries(data.actors.map(actor=>"
            "[actor.id,{room:actor.room,role:actor.role,speed:actor.speed,route:actor.route,"
            "profile:appearance({data,actorDefs,room:data.rooms.find(r=>r.id===actor.room)},actor,actor.role)}]))));"],
            text=True, capture_output=True, cwd=ROOT, check=True).stdout)
    entries, identities = [], set()
    for row in sorted(source['assets'], key=lambda item: item['id']):
        identity = row['id']
        if not re.fullmatch(r'[a-z][a-zA-Z0-9-]{0,79}', identity) or identity in identities:
            raise ValueError('Invalid or duplicate continuation sprite ID: ' + identity)
        identities.add(identity)
        expected_path = 'assets/openai/sprites/' + folder.name + '/' + identity + '.png'
        if row.get('path', '').lstrip('/') != expected_path:
            raise ValueError('Invalid continuation production path: ' + identity)
        admission = row.get('runtimeAdmission')
        if admission == 'catalogue-only':
            continue
        rooms = row.get('rooms')
        if not isinstance(rooms, list) or not rooms or len(set(rooms)) != len(rooms):
            raise ValueError('Continuation runtime images require explicit rooms: ' + identity)
        if admission == 'instance-scoped':
            key = row.get('instance')
            if row.get('kind') != 'prop' or key not in props or rooms != [props[key]]:
                raise ValueError('Continuation prop does not match its exact existing instance: ' + identity)
            kind, state = 'prop', 'idle'
        elif admission == 'cycle-frame':
            key, kind, state = row.get('rendererKey'), row.get('kind'), row.get('state')
            if (kind != 'human' or key not in admitted_profiles or state != 'walk'
                    or set(rooms) != set(consumers.get(key, []))):
                raise ValueError('Walk frame does not match the exact existing player consumer: ' + identity)
        elif admission == 'npc-cycle-frame':
            key, kind, state = row.get('rendererKey'), row.get('kind'), row.get('state')
            expected = {
                '0.14.0': ('walter', 'walter-cryo', 'cryo', 26, [{'x': 450, 'z': .5}, {'x': 535, 'z': .5}]),
                '0.17.0': ('upworth', 'upworth-comms', 'comms', 22, [{'x': 1050, 'z': .5}, {'x': 1120, 'z': .5}])
            }.get(version)
            if expected is None:
                raise ValueError('Unreviewed NPC continuation version: ' + version)
            profile_id, actor_id, room_id, speed, route = expected
            native = npc_consumers.get(actor_id, {})
            if (kind != 'human' or key != profile_id or state != 'walk'
                    or rooms != [room_id] or row.get('actors') != [actor_id]
                    or native.get('room') != room_id or native.get('role') != profile_id
                    or native.get('speed') != speed
                    or native.get('profile', {}).get('id') != key or native.get('profile', {}).get('gun')
                    or native.get('route') != route):
                raise ValueError('NPC walk frame does not match its exact existing actor: ' + identity)
        elif admission == 'room-background':
            key, kind, state = row.get('rendererKey'), row.get('kind'), row.get('state')
            if (version != '0.14.0' or identity != 'background-planet4-lake'
                    or kind != 'background' or key != 'landing' or state != 'idle' or rooms != ['landing']
                    or row.get('imagePolicy') != 'opaque-background' or row.get('renderLayer') != 'sky'
                    or row.get('backgroundFit') != 'cover-bottom' or row.get('logicalHeight') != 555):
                raise ValueError('Background does not match the reviewed sky layer: ' + identity)
        else:
            raise ValueError('Unreviewed continuation runtime admission: ' + identity)
        entries.append(measured_continuation(row, folder / (identity + '.png'), kind, key, state))
    cycles = source.get('cycles', [])
    return entries, cycles, True


def reviewed_v017_promotions():
    """Apply an explicit reviewed occurrence without editing its historical manifest."""
    file = ASSETS_V017 / 'manifest.json'
    if not file.exists():
        return []
    source = json.loads(file.read_text())
    promotions = source.get('runtimePromotions', [])
    if not isinstance(promotions, list) or len(promotions) > 1:
        raise ValueError('Invalid V017 runtime promotions')
    entries = []
    for promotion in promotions:
        if (promotion.get('assetId') != 'world-planet4-shore-rock'
                or promotion.get('sourceManifest') != 'assets/openai/sprites/alien-covenant-v016/manifest.json'
                or promotion.get('instance') != 'landing-light2' or promotion.get('rooms') != ['landing']
                or promotion.get('runtimeAdmission') != 'instance-scoped'):
            raise ValueError('Unreviewed V017 promotion target')
        historical_bytes = (ASSETS_V016 / 'manifest.json').read_bytes()
        if hashlib.sha256(historical_bytes).hexdigest() != '6e166985008494e08f2b528368d0ffa53ae299f59634f91a7b0e9941df607c6a':
            raise ValueError('The V016 production manifest must remain byte-identical')
        historical = json.loads(historical_bytes)
        original = next(row for row in historical['assets'] if row['id'] == promotion['assetId'])
        content = (ROOT / 'modules/covenant/dlc/covenant/content.js').read_text()
        data = json.loads(content[len('(function(root){const data='):content.rfind(';if(typeof module')])
        room = next(row for row in data['rooms'] if row['id'] == 'landing')
        occurrence = next(row for row in room['props'] if row['id'] == 'landing-light2')
        expected = {'id': 'landing-light2', 'kind': 'rock', 'x': 1750, 'z': .02, 'w': 110, 'h': 65}
        if any(occurrence.get(key) != value for key, value in expected.items()) or occurrence.get('solid'):
            raise ValueError('The reviewed shore occurrence changed')
        reviewed = {**original, 'rooms': ['landing']}
        entry = measured_continuation(reviewed, ASSETS_V016 / (original['id'] + '.png'), 'prop', 'landing-light2', 'idle')
        entry['note'] = 'V017 promotion of the unchanged V016 shore rock; exact non-solid landing-light2 occurrence only. No film scale or 1:1 fidelity certified.'
        entries.append(entry)
    return entries


def reviewed_v019_npc_promotions():
    """Promote only two complete historical cycles to their existing native actors.

    Original V015 metadata and PNG bytes remain untouched. This explicit
    continuation does not admit any other V015 image or incomplete sequence.
    """
    review = json.loads((ROOT / 'docs/covenant/NPC_WALK_ADMISSIONS_V019.json').read_text())
    original_bytes = (ASSETS_V015 / 'manifest.json').read_bytes()
    if (review.get('schemaVersion') != 1 or review.get('release') != '0.19.0'
            or review.get('sourceManifest') != 'assets/openai/sprites/alien-covenant-v015/manifest.json'
            or review.get('sourceManifestSha256') != '0b6679217b73a5c07c43e7384ada3a31f080bbb33d618f61c74331a46c9ddb62'
            or hashlib.sha256(original_bytes).hexdigest() != review['sourceManifestSha256']
            or review.get('verified1to1') is not False):
        raise ValueError('Invalid V019 NPC promotion provenance')
    source = json.loads(original_bytes)
    originals = {row['id']: row for row in source['assets']}
    native = json.loads(subprocess.run(['node', '-e',
        "const data=require('./modules/covenant/dlc/covenant/content.js');"
        "const {appearance}=require('./modules/covenant/dlc/covenant/fidelity.js');"
        "const actorDefs=new Map(data.actors.map(a=>[a.id,a]));"
        "process.stdout.write(JSON.stringify(data.actors.map(a=>({...a,"
        "profile:appearance({data,actorDefs,room:data.rooms.find(r=>r.id===a.room)},a,a.role)}))));"],
        text=True, capture_output=True, cwd=ROOT, check=True).stdout)
    actors = {row['id']: row for row in native}
    expected = {
        'ricks': ('ricks-bridge', 'infirmary', 22, [{'x': 1800, 'z': .5}, {'x': 1870, 'z': .5}], 1.8),
        'oram': ('oram-bridge', 'landing', 26, [{'x': 1150, 'z': .5}, {'x': 1320, 'z': .5}], 2.1)
    }
    if [cycle.get('key') for cycle in review.get('cycles', [])] != list(expected):
        raise ValueError('V019 must contain exactly the Ricks and Oram cycles')
    entries, cycles = [], []
    for cycle in review['cycles']:
        key = cycle['key']
        actor_id, until, speed, route, frequency = expected[key]
        actor = actors[actor_id]
        frames = [key + '-walk-' + str(index + 1).zfill(2) for index in range(8)]
        expected_cycle = dict(id=key + '-walk', kind='human', key=key, state='walk', consumer='npc',
                              actors=[actor_id], rooms=['bridge'], angularFrequency=frequency,
                              frames=frames, untilVisited=until)
        if (cycle != expected_cycle or actor['room'] != 'bridge' or actor['role'] != key
                or actor['speed'] != speed or actor['route'] != route or actor['untilVisited'] != until
                or actor['profile']['id'] != key or actor['profile'].get('gun')):
            raise ValueError('V019 promotion differs from the reviewed native actor: ' + key)
        for identity in frames:
            row = originals[identity]
            binding = row['proposedRuntimeBinding']
            if (row['kind'] != 'human' or row['runtimeAdmission'] != 'catalogue-only'
                    or binding['kind'] != 'human' or binding['key'] != key or binding['state'] != 'walk'
                    or binding['actors'] != [actor_id] or binding['rooms'] != ['bridge']
                    or binding['consumer'] != 'npc' or binding['angularFrequency'] != frequency
                    or row['path'] != 'assets/openai/sprites/alien-covenant-v015/' + identity + '.png'):
                raise ValueError('V019 promotion differs from its historical proposal: ' + identity)
            reviewed = {**row, 'rooms': ['bridge'], 'actors': [actor_id]}
            entry = measured_continuation(reviewed, ASSETS_V015 / (identity + '.png'), 'human', key, 'walk')
            entry['note'] = 'V019 promotion of unchanged V015 cycle; exact native onboard actor only. Generated game motion, not certified film likeness or motion.'
            entries.append(entry)
        cycles.append({name: value for name, value in cycle.items() if name not in ('rooms', 'untilVisited')})
    return entries, cycles


def reviewed_v020_seat_promotions():
    review = json.loads((ROOT / 'docs/covenant/PROP_ADMISSIONS_V020.json').read_text())
    source_path = ASSETS_V015 / 'manifest.json'
    source_digest = hashlib.sha256(source_path.read_bytes()).hexdigest()
    if (review.get('schemaVersion') != 1 or review.get('release') != '0.20.0'
            or review.get('sourceManifest') != str(source_path.relative_to(ROOT))
            or source_digest != '0b6679217b73a5c07c43e7384ada3a31f080bbb33d618f61c74331a46c9ddb62'
            or review.get('sourceManifestSha256') != source_digest
            or review.get('presentationOffsets') != {'bridge-detail-1': {'x': 60}}
            or review.get('nativeSimulationUnchanged') is not True
            or review.get('verified1to1') is not False):
        raise ValueError('Invalid V020 seat promotion provenance')
    source = json.loads(source_path.read_text())
    content = (ROOT / 'modules/covenant/dlc/covenant/content.js').read_text()
    data = json.loads(content[len('(function(root){const data='):content.rfind(';if(typeof module')])
    expected = {
        'prop-seat-covenant-bridge': ('bridge', ['bridge-detail-1', 'bridge-detail-2', 'bridge-detail-3'], 'seat'),
        'prop-seat-lander': ('landercockpit', ['landercockpit-f10-0'], 'chair')
    }
    if len(review['promotions']) != 2 or {row['id'] for row in review['promotions']} != set(expected):
        raise ValueError('V020 must promote exactly two original seat PNGs')
    entries = []
    for row in review['promotions']:
        room_id, instances, kind = expected[row['id']]
        room = next(room for room in data['rooms'] if room['id'] == room_id)
        props = [prop for prop in room['props'] if prop['id'] in instances]
        if (row['kind'] != 'prop' or row['key'] != instances[0] or row['state'] != 'idle'
                or row['rooms'] != [room_id] or row['instances'] != instances
                or row['expectedProps'] != props or len(props) != len(instances)
                or any(prop['kind'] != kind or prop.get('solid') is not False for prop in props)):
            raise ValueError('V020 must retain the exact native decorative seat occurrences')
        original = next(asset for asset in source['assets'] if asset['id'] == row['id'])
        if original['runtimeAdmission'] != 'catalogue-only' or original['category'] != 'prop':
            raise ValueError('V020 original seat provenance changed')
        entry = measured_continuation({**original, 'rooms': [room_id], 'imagePolicy': 'transparent-sprite'},
                                     ROOT / original['path'], 'prop', instances[0], 'idle')
        entry['instances'] = instances
        entry['note'] = 'V020: unchanged V015 production-concept seat at exact inert native occurrences. Final-film variant and 1:1 fidelity are not certified.'
        entries.append(entry)
    return entries


def reviewed_v021_faris_cycle():
    folder = ROOT / 'assets/openai/sprites/alien-covenant-v021'
    source = json.loads((folder / 'manifest.json').read_text())
    review = json.loads((ROOT / 'docs/covenant/NPC_WALK_ADMISSIONS_V021.json').read_text())
    expected_actor = dict(id='faris-cockpit', room='landercockpit', role='faris', profile='faris', speed=22,
                          route=[dict(x=580, z=.5), dict(x=650, z=.5)], untilVisited='burning')
    frames = ['faris-walk-' + str(index).zfill(2) for index in range(1, 9)]
    cycle = dict(id='faris-walk', kind='human', key='faris', state='walk', consumer='npc',
                 actors=['faris-cockpit'], angularFrequency=2.1, frames=frames)
    if (review.get('schemaVersion') != 1 or review.get('release') != '0.21.0'
            or review.get('sourceManifest') != str((folder / 'manifest.json').relative_to(ROOT))
            or review.get('sourceManifestSha256') != hashlib.sha256((folder / 'manifest.json').read_bytes()).hexdigest()
            or review.get('consumer') != expected_actor or review.get('cycle') != cycle
            or review.get('nativeSimulationUnchanged') is not True
            or review.get('newOriginalPngs') != 8 or review.get('exact') is not False):
        raise ValueError('V021 admission review must match its exact source and native consumer')
    if (source.get('schemaVersion') != 1 or source.get('release') != '0.21.0'
            or source.get('verified1to1') is not False or source.get('exact') is not False
            or source.get('nativeConsumer') != expected_actor or source.get('cycles') != [cycle]
            or [row['id'] for row in source['assets']] != frames):
        raise ValueError('V021 requires eight original Faris phases and the exact native consumer')
    native = json.loads(subprocess.run(['node', '-e',
        "const data=require('./modules/covenant/dlc/covenant/content.js');"
        "const {appearance}=require('./modules/covenant/dlc/covenant/fidelity.js');"
        "const a=data.actors.find(a=>a.id==='faris-cockpit');"
        "const profile=appearance({data,actorDefs:new Map(data.actors.map(x=>[x.id,x])),room:data.rooms.find(r=>r.id===a.room)},a,a.role);"
        "process.stdout.write(JSON.stringify({id:a.id,room:a.room,role:a.role,profile:profile.id,speed:a.speed,route:a.route,untilVisited:a.untilVisited,gun:profile.gun||null}));"],
        text=True, capture_output=True, cwd=ROOT, check=True).stdout)
    if native != {**expected_actor, 'gun': None}:
        raise ValueError('V021 Faris consumer changed from the reviewed unarmed native patrol')
    entries = []
    for row in source['assets']:
        if (row['kind'] != 'human' or row['rendererKey'] != 'faris' or row['state'] != 'walk'
                or row['rooms'] != ['landercockpit'] or row['actors'] != ['faris-cockpit']
                or row['runtimeAdmission'] != 'npc-cycle-frame'
                or row['path'] != str((folder / (row['id'] + '.png')).relative_to(ROOT))):
            raise ValueError('V021 frame must belong only to its exact Faris cycle')
        entries.append(measured_continuation(row, ROOT / row['path'], 'human', 'faris', 'walk'))
    return entries, [cycle]


def reviewed_v022_karine_cycle():
    folder = ROOT / 'assets/openai/sprites/alien-covenant-v022'
    source = json.loads((folder / 'manifest.json').read_text())
    review = json.loads((ROOT / 'docs/covenant/NPC_WALK_ADMISSIONS_V022.json').read_text())
    expected_actor = dict(id='karine-hold', room='landerhold', role='karine', profile='karine', speed=22,
                          route=[dict(x=350, z=.5), dict(x=420, z=.5)], untilVisited='medlander')
    frames = ['karine-walk-' + str(index).zfill(2) for index in range(1, 9)]
    cycle = dict(id='karine-walk', kind='human', key='karine', state='walk', consumer='npc',
                 actors=['karine-hold'], angularFrequency=2.1, frames=frames)
    if (review.get('schemaVersion') != 1 or review.get('release') != '0.22.0'
            or review.get('sourceManifest') != str((folder / 'manifest.json').relative_to(ROOT))
            or review.get('sourceManifestSha256') != hashlib.sha256((folder / 'manifest.json').read_bytes()).hexdigest()
            or review.get('consumer') != expected_actor or review.get('cycle') != cycle
            or review.get('nativeSimulationUnchanged') is not True
            or review.get('newOriginalPngs') != 8 or review.get('exact') is not False):
        raise ValueError('V022 admission review must match its exact source and native consumer')
    if (source.get('schemaVersion') != 1 or source.get('release') != '0.22.0'
            or source.get('verified1to1') is not False or source.get('exact') is not False
            or source.get('nativeConsumer') != expected_actor or source.get('cycles') != [cycle]
            or [row['id'] for row in source['assets']] != frames):
        raise ValueError('V022 requires eight original Karine phases and the exact native consumer')
    native = json.loads(subprocess.run(['node', '-e',
        "const data=require('./modules/covenant/dlc/covenant/content.js');"
        "const {appearance}=require('./modules/covenant/dlc/covenant/fidelity.js');"
        "const a=data.actors.find(a=>a.id==='karine-hold');"
        "const profile=appearance({data,actorDefs:new Map(data.actors.map(x=>[x.id,x])),room:data.rooms.find(r=>r.id===a.room)},a,a.role);"
        "process.stdout.write(JSON.stringify({id:a.id,room:a.room,role:a.role,profile:profile.id,speed:a.speed,route:a.route,untilVisited:a.untilVisited,gun:profile.gun||null}));"],
        text=True, capture_output=True, cwd=ROOT, check=True).stdout)
    if native != {**expected_actor, 'gun': None}:
        raise ValueError('V022 Karine consumer changed from the reviewed unarmed native patrol')
    entries = []
    for row in source['assets']:
        if (row['kind'] != 'human' or row['rendererKey'] != 'karine' or row['state'] != 'walk'
                or row['rooms'] != ['landerhold'] or row['actors'] != ['karine-hold']
                or row['runtimeAdmission'] != 'npc-cycle-frame'
                or row['path'] != str((folder / (row['id'] + '.png')).relative_to(ROOT))):
            raise ValueError('V022 frame must belong only to its exact Karine cycle')
        entries.append(measured_continuation(row, ROOT / row['path'], 'human', 'karine', 'walk'))
    return entries, [cycle]


def reviewed_v023_tennessee_cycle():
    folder = ROOT / 'assets/openai/sprites/alien-covenant-v023'
    source = json.loads((folder / 'manifest.json').read_text())
    review = json.loads((ROOT / 'docs/covenant/NPC_WALK_ADMISSIONS_V023.json').read_text())
    expected_actor = dict(id='tennessee-eva', room='sailaccess', role='tennessee-eva', profile='tennessee-eva', speed=22,
                          route=[dict(x=1160, z=.5), dict(x=1230, z=.5)], untilVisited='landing')
    frames = ['tennessee-eva-walk-' + str(index).zfill(2) for index in range(1, 9)]
    cycle = dict(id='tennessee-eva-walk', kind='human', key='tennessee-eva', state='walk', consumer='npc',
                 actors=['tennessee-eva'], angularFrequency=2.1, frames=frames)
    if (review.get('schemaVersion') != 1 or review.get('release') != '0.23.0'
            or review.get('sourceManifest') != str((folder / 'manifest.json').relative_to(ROOT))
            or review.get('sourceManifestSha256') != hashlib.sha256((folder / 'manifest.json').read_bytes()).hexdigest()
            or review.get('consumer') != expected_actor or review.get('cycle') != cycle
            or review.get('nativeSimulationUnchanged') is not True
            or review.get('newOriginalPngs') != 8 or review.get('exact') is not False):
        raise ValueError('V023 admission review must match its exact source and native consumer')
    if (source.get('schemaVersion') != 1 or source.get('release') != '0.23.0'
            or source.get('verified1to1') is not False or source.get('exact') is not False
            or source.get('nativeConsumer') != expected_actor or source.get('cycles') != [cycle]
            or [row['id'] for row in source['assets']] != frames):
        raise ValueError('V023 requires eight original Tennessee EVA phases and the exact native consumer')
    native = json.loads(subprocess.run(['node', '-e',
        "const data=require('./modules/covenant/dlc/covenant/content.js');"
        "const {appearance}=require('./modules/covenant/dlc/covenant/fidelity.js');"
        "const a=data.actors.find(a=>a.id==='tennessee-eva');"
        "const profile=appearance({data,actorDefs:new Map(data.actors.map(x=>[x.id,x])),room:data.rooms.find(r=>r.id===a.room)},a,a.role);"
        "process.stdout.write(JSON.stringify({id:a.id,room:a.room,role:a.role,profile:profile.id,speed:a.speed,route:a.route,untilVisited:a.untilVisited,gun:profile.gun||null}));"],
        text=True, capture_output=True, cwd=ROOT, check=True).stdout)
    if native != {**expected_actor, 'gun': None}:
        raise ValueError('V023 Tennessee EVA consumer changed from the reviewed unarmed native patrol')
    entries = []
    for row in source['assets']:
        if (row['kind'] != 'human' or row['rendererKey'] != 'tennessee-eva' or row['state'] != 'walk'
                or row['rooms'] != ['sailaccess'] or row['actors'] != ['tennessee-eva']
                or row['runtimeAdmission'] != 'npc-cycle-frame'
                or row['path'] != str((folder / (row['id'] + '.png')).relative_to(ROOT))):
            raise ValueError('V023 frame must belong only to its exact Tennessee EVA cycle')
        entries.append(measured_continuation(row, ROOT / row['path'], 'human', 'tennessee-eva', 'walk'))
    return entries, [cycle]


def reviewed_v024_weyland_cycle():
    folder = ROOT / 'assets/openai/sprites/alien-covenant-v024'
    source = json.loads((folder / 'manifest.json').read_text())
    review = json.loads((ROOT / 'docs/covenant/NPC_WALK_ADMISSIONS_V024.json').read_text())
    expected_actor = dict(id='weyland-opening', room='whiteroom', role='weyland', profile='weyland', speed=22,
                          route=[dict(x=1520, z=.68), dict(x=1590, z=.68)], untilVisited=None)
    frames = ['weyland-walk-' + str(index).zfill(2) for index in range(1, 9)]
    cycle = dict(id='weyland-walk', kind='human', key='weyland', state='walk', consumer='npc',
                 actors=['weyland-opening'], angularFrequency=2.1, frames=frames)
    if (review.get('schemaVersion') != 1 or review.get('release') != '0.24.0'
            or review.get('sourceManifest') != str((folder / 'manifest.json').relative_to(ROOT))
            or review.get('sourceManifestSha256') != hashlib.sha256((folder / 'manifest.json').read_bytes()).hexdigest()
            or review.get('consumer') != expected_actor or review.get('cycle') != cycle
            or review.get('isolatedTableauUnchanged') is not True
            or review.get('nativeSimulationUnchanged') is not True
            or review.get('newOriginalPngs') != 8 or review.get('exact') is not False):
        raise ValueError('V024 admission review must match its exact source and native consumer')
    if (source.get('schemaVersion') != 1 or source.get('release') != '0.24.0'
            or source.get('verified1to1') is not False or source.get('exact') is not False
            or source.get('nativeConsumer') != expected_actor or source.get('cycles') != [cycle]
            or [row['id'] for row in source['assets']] != frames):
        raise ValueError('V024 requires eight original Weyland phases and the exact native consumer')
    native = json.loads(subprocess.run(['node', '-e',
        "const data=require('./modules/covenant/dlc/covenant/content.js');"
        "const {appearance}=require('./modules/covenant/dlc/covenant/fidelity.js');"
        "const a=data.actors.find(a=>a.id==='weyland-opening');"
        "const profile=appearance({data,actorDefs:new Map(data.actors.map(x=>[x.id,x])),room:data.rooms.find(r=>r.id===a.room)},a,a.role);"
        "process.stdout.write(JSON.stringify({id:a.id,room:a.room,role:a.role,profile:profile.id,speed:a.speed,route:a.route,untilVisited:a.untilVisited||null,gun:profile.gun||null,tableau:data.rooms.find(r=>r.id===a.room).tableau===true,exitCount:data.rooms.find(r=>r.id===a.room).exits.length}));"],
        text=True, capture_output=True, cwd=ROOT, check=True).stdout)
    if native != {**expected_actor, 'gun': None, 'tableau': True, 'exitCount': 0}:
        raise ValueError('V024 Weyland consumer changed from the reviewed unarmed native patrol')
    entries = []
    for row in source['assets']:
        if (row['kind'] != 'human' or row['rendererKey'] != 'weyland' or row['state'] != 'walk'
                or row['rooms'] != ['whiteroom'] or row['actors'] != ['weyland-opening']
                or row['runtimeAdmission'] != 'npc-cycle-frame'
                or row['path'] != str((folder / (row['id'] + '.png')).relative_to(ROOT))):
            raise ValueError('V024 frame must belong only to its exact Weyland cycle')
        entries.append(measured_continuation(row, ROOT / row['path'], 'human', 'weyland', 'walk'))
    return entries, [cycle]


def reviewed_v025_directional_walter_cycles():
    """One existing asymmetric profile, two independently drawn directions.

    The aliases never create actors. Both consumers and their room pairing are
    checked against the unchanged native content and appearance selector.
    """
    folder = ROOT / 'assets/openai/sprites/alien-covenant-v025'
    source = json.loads((folder / 'manifest.json').read_text())
    review = json.loads((ROOT / 'docs/covenant/NPC_WALK_ADMISSIONS_V025.json').read_text())
    consumers = [dict(id='walter-nave', room='nave', role='walter', profile='walter-injured', speed=26,
                      route=[dict(x=1920, z=.12), dict(x=2050, z=.12)], untilVisited=None),
                 dict(id='synthetic-return', room='returncryo', role='walter', profile='walter-injured', speed=26,
                      route=[dict(x=1630, z=.5), dict(x=1710, z=.5)], untilVisited=None)]
    cycles = [dict(id='walter-injured-' + side + '-walk', kind='human', key='walter-injured-' + side,
                   state='walk', consumer='npc', actors=[a['id'] for a in consumers], angularFrequency=2.1,
                   frames=['walter-injured-' + side + '-walk-' + str(i).zfill(2) for i in range(1, 9)])
              for side in ['right', 'left']]
    if (review.get('schemaVersion') != 1 or review.get('release') != '0.25.0'
            or review.get('sourceManifest') != str((folder / 'manifest.json').relative_to(ROOT))
            or review.get('sourceManifestSha256') != hashlib.sha256((folder / 'manifest.json').read_bytes()).hexdigest()
            or review.get('consumers') != consumers or review.get('cycles') != cycles
            or review.get('actualProfile') != 'walter-injured' or review.get('pairedDirectionsRequired') is not True
            or review.get('nativeSimulationUnchanged') is not True
            or review.get('newOriginalPngs') != 16 or review.get('exact') is not False):
        raise ValueError('V025 requires the exact paired-direction Walter admission review')
    if (source.get('schemaVersion') != 1 or source.get('release') != '0.25.0'
            or source.get('verified1to1') is not False or source.get('exact') is not False
            or source.get('nativeConsumers') != consumers or source.get('cycles') != cycles
            or [a['id'] for a in source.get('assets', [])] != [f for c in cycles for f in c['frames']]):
        raise ValueError('V025 requires sixteen originals and the two exact native consumers')
    native = json.loads(subprocess.run(['node', '-e',
        "const data=require('./modules/covenant/dlc/covenant/content.js');"
        "const {appearance}=require('./modules/covenant/dlc/covenant/fidelity.js');"
        "const defs=new Map(data.actors.map(x=>[x.id,x]));"
        "process.stdout.write(JSON.stringify(['walter-nave','synthetic-return'].map(id=>{const a=defs.get(id);"
        "const p=appearance({data,actorDefs:defs,room:data.rooms.find(r=>r.id===a.room)},a,a.role);"
        "return {id:a.id,room:a.room,role:a.role,profile:p.id,speed:a.speed,route:a.route,untilVisited:a.untilVisited||null,gun:p.gun||null};})));"],
        text=True, capture_output=True, cwd=ROOT, check=True).stdout)
    if native != [{**a, 'gun': None} for a in consumers]:
        raise ValueError('V025 consumers changed from the existing unarmed injured-Walter patrols')
    entries = []
    for row in source['assets']:
        side = 1 if row['rendererKey'] == 'walter-injured-right' else -1
        if (row['kind'] != 'human' or row['rendererKey'] not in [c['key'] for c in cycles]
                or row['profile'] != 'walter-injured' or row['state'] != 'walk'
                or row['rooms'] != ['nave', 'returncryo'] or row['actors'] != [a['id'] for a in consumers]
                or row['sourceFacing'] != side or row['runtimeAdmission'] != 'npc-cycle-frame'
                or row['path'] != str((folder / (row['id'] + '.png')).relative_to(ROOT))):
            raise ValueError('V025 frame must keep its exact actor pair, room scope and independently drawn side')
        entries.append(measured_continuation(row, ROOT / row['path'], 'human', row['rendererKey'], 'walk'))
    return entries, cycles


def reviewed_v026_surface_props():
    """Only listed, inert placements can consume the new field artwork."""
    folder = ROOT / 'assets/openai/sprites/alien-covenant-v026'
    raw = (folder / 'manifest.json').read_bytes()
    if hashlib.sha256(raw).hexdigest() != '4465dc47659860a3f638390372896a90756416cc2e12167d7344e5f491970895':
        raise ValueError('Surface sprite provenance changed')
    source = json.loads(raw)
    content = (ROOT / 'modules/covenant/dlc/covenant/content.js').read_text()
    data = json.loads(content[len('(function(root){const data='):content.rfind(';if(typeof module')])
    props = {p['id']: (room['id'], p) for room in data['rooms'] for p in room['props']}
    entries = []
    for row in source['assets']:
        for occurrence in row['nativeOccurrences']:
            room, prop = props[occurrence['id']]
            if (room != occurrence['room'] or prop['kind'] != row['propKind'] or prop['solid'] is not False
                    or any(prop[k] != occurrence[k] for k in ('kind', 'x', 'z', 'w', 'h'))
                    or prop.get('renderSuppressedBy') or prop.get('renderSuppressedByExit')):
                raise ValueError('Native surface occurrence changed: ' + occurrence['id'])
        entry = measured_continuation(row, folder / (row['id'] + '.png'), 'prop', row['instances'][0], 'idle')
        if any(entry[k] != row[k] for k in ('width', 'height', 'bytes', 'alphaBounds', 'alphaThreshold')):
            raise ValueError('Surface image metrics changed: ' + row['id'])
        entry['instances'] = row['instances']
        entry['note'] = 'Project scenery, non-solid native occurrences only. Film fidelity is not certified.'
        entries.append(entry)
    return entries


def main():
    inventory = json.loads(INVENTORY.read_text())
    profiles = {row['id']: row for row in inventory['profiles']}
    families = {row['id']: row for row in inventory['propFamilies']}
    references = {}
    for provenance_file in (PROVENANCE, OVERRIDES):
        if provenance_file.exists():
            source = json.loads(provenance_file.read_text())
            rows = source.get('assets', source.get('sprites', [])) if isinstance(source, dict) else source
            for row in rows:
                references[row['id']] = {**references.get(row['id'], {}), **row}
    assets = []
    for file in sorted(ASSETS.glob('*.png')):
        identity = file.stem
        if not re.fullmatch(r'[a-z][a-zA-Z0-9-]{0,79}', identity):
            raise ValueError('Invalid sprite ID: ' + identity)
        source = references.get(identity, {})
        if source.get('runtimeAdmission') == 'catalogue-only':
            continue
        state = 'idle'
        key = identity
        if identity in profiles:
            kind = 'human'
            logical_height = profiles[identity]['logicalHeight']
        elif identity.removesuffix('-attack') in ('neomorph', 'xenomorph', 'facehugger'):
            kind = 'creature'
            key = identity.removesuffix('-attack')
            state = 'attack' if identity.endswith('-attack') else 'idle'
            logical_height = {'neomorph': 176, 'xenomorph': 195, 'facehugger': 42}[key]
        elif identity.startswith('weapon-'):
            kind, key, logical_height = 'weapon', identity[7:], 36
        elif identity.startswith('prop-'):
            kind, key, logical_height = 'prop', identity[5:], 100
            camel = {re.sub(r'([a-z])([A-Z])', r'\1-\2', key).lower(): key for key in families}
            key = camel.get(key, key)
        else:
            raise ValueError('Sprite has no recognized runtime category: ' + identity)
        if source.get('kind'):
            kind = source['kind']
        key = source.get('rendererKey', source.get('key', key))
        state = source.get('state', state)
        raw = file.read_bytes()
        with Image.open(file) as original:
            if 'A' not in original.getbands() and 'transparency' not in original.info:
                raise ValueError('Missing transparency: ' + identity)
            image = original.convert('RGBA')
            alpha = image.getchannel('A')
            if alpha.getextrema()[0] != 0:
                raise ValueError('No fully transparent background: ' + identity)
            mask = alpha.point(lambda value: 255 if value >= 32 else 0)
            bounds = mask.getbbox()
            if bounds is None:
                raise ValueError('Empty sprite: ' + identity)
            left, top, right, bottom = bounds
            # Find the support band, not the centre of a tail-heavy full canvas.
            band_top = max(top, bottom - max(3, round((bottom - top) * .035)))
            support = mask.crop((left, band_top, right, bottom)).getbbox()
            anchor_x = left + (support[0] + support[2]) / 2 if support else (left + right) / 2
            if kind in ('weapon', 'prop'):
                anchor_x = (left + right) / 2
            row = {
                'id': identity, 'kind': kind, 'key': key, 'state': state,
                'path': '/assets/openai/sprites/alien-covenant-v011/' + file.name,
                'width': image.width, 'height': image.height, 'bytes': len(raw),
                'sha256': hashlib.sha256(raw).hexdigest(), 'alphaBounds': list(bounds),
                'alphaThreshold': 32, 'anchor': source.get('anchor', [anchor_x, bottom]),
                'logicalHeight': source.get('logicalHeight', logical_height),
                'sourceFacing': source.get('sourceFacing', 1), 'verified1to1': False,
                'note': 'Generated pose; only the declared state is available. Film fidelity is not certified.'
            }
            for name in ('grip', 'muzzle', 'heldGrip', 'heldAngle', 'rooms'):
                if name in source:
                    row[name] = source[name]
            if key == 'console' and 'rooms' not in row:
                row['rooms'] = ['bridge', 'comms', 'landercockpit']
            if key == 'cryopod' and 'rooms' not in row:
                row['rooms'] = ['cryo']
            if key == 'cargoLifter' and 'rooms' not in row:
                row['rooms'] = ['plaza']
            assets.append(row)
    manifest = {'schemaVersion': 1, 'release': '0.11.0', 'sourceModuleVersion': '0.10.0',
                'verified1to1': False, 'assets': assets}
    legacy = (json.dumps(manifest, ensure_ascii=False, indent=2) + '\n').encode()
    if hashlib.sha256(legacy).hexdigest() != LEGACY_BINDINGS_SHA256:
        raise ValueError('The 29 reviewed V011 bindings must remain byte-identical')
    cycles = []
    for folder, version in [(ASSETS_V012, '0.12.0'), (ASSETS_V013, '0.13.0'), (ASSETS_V014, '0.14.0'), (ASSETS_V017, '0.17.0')]:
        additions, new_cycles, continuation = continuation_assets(folder, version)
        if continuation:
            if version == '0.13.0':
                previous = json.dumps(manifest['assets'], ensure_ascii=False, separators=(',', ':')).encode()
                if hashlib.sha256(previous).hexdigest() != CUMULATIVE_BINDINGS_SHA256_V012:
                    raise ValueError('The 39 reviewed V012 bindings must remain byte-identical')
            if version == '0.14.0':
                previous = json.dumps(manifest['assets'], ensure_ascii=False, separators=(',', ':')).encode()
                if hashlib.sha256(previous).hexdigest() != CUMULATIVE_BINDINGS_SHA256_V013:
                    raise ValueError('The 63 reviewed V013 bindings must remain byte-identical')
            if version == '0.17.0':
                previous = json.dumps(manifest['assets'], ensure_ascii=False, separators=(',', ':')).encode()
                prior_cycles = json.dumps(cycles, ensure_ascii=False, separators=(',', ':')).encode()
                if (hashlib.sha256(previous).hexdigest() != CUMULATIVE_BINDINGS_SHA256_V014
                        or hashlib.sha256(prior_cycles).hexdigest() != CUMULATIVE_CYCLES_SHA256_V014):
                    raise ValueError('The 72 reviewed V014 bindings and five cycles must remain byte-identical')
                additions += reviewed_v017_promotions()
            manifest['release'] = version
            manifest['assets'] = manifest['assets'] + additions
            cycles += new_cycles
            manifest['cycles'] = cycles
    additions, npc_cycles = reviewed_v019_npc_promotions()
    manifest['release'] = '0.19.0'
    manifest['assets'] += additions
    cycles += npc_cycles
    manifest['cycles'] = cycles
    manifest['release'] = '0.20.0'
    manifest['assets'] += reviewed_v020_seat_promotions()
    additions, faris_cycle = reviewed_v021_faris_cycle()
    manifest['release'] = '0.21.0'
    manifest['assets'] += additions
    manifest['cycles'] += faris_cycle
    additions, karine_cycle = reviewed_v022_karine_cycle()
    manifest['release'] = '0.22.0'
    manifest['assets'] += additions
    manifest['cycles'] += karine_cycle
    additions, tennessee_cycle = reviewed_v023_tennessee_cycle()
    manifest['release'] = '0.23.0'
    manifest['assets'] += additions
    manifest['cycles'] += tennessee_cycle
    additions, weyland_cycle = reviewed_v024_weyland_cycle()
    manifest['release'] = '0.24.0'
    manifest['assets'] += additions
    manifest['cycles'] += weyland_cycle
    additions, injured_walter_cycles = reviewed_v025_directional_walter_cycles()
    manifest['release'] = '0.25.0'
    manifest['assets'] += additions
    manifest['cycles'] += injured_walter_cycles
    previous = (json.dumps(manifest, ensure_ascii=False, indent=2) + '\n').encode()
    if hashlib.sha256(previous).hexdigest() != 'e06d710e4fce1853ca61c14b8f6d495adb9d9df2a0de398211a62da56f76a99d':
        raise ValueError('The 147 V025 bindings and 14 cycles must remain byte-identical')
    manifest['release'] = '0.26.0'
    manifest['assets'] += reviewed_v026_surface_props()
    serialized = json.dumps(manifest, ensure_ascii=False, indent=2) + '\n'
    # Validate the complete candidate before replacing the last working registry.
    subprocess.run(['node', '-e',
                    "const {compileManifest}=require('./modules/covenant/dlc/covenant/sprite-registry-v011.js');"
                    "compileManifest(JSON.parse(require('node:fs').readFileSync(0,'utf8')));"],
                   input=serialized, text=True, cwd=ROOT, check=True)
    TARGET.parent.mkdir(parents=True, exist_ok=True)
    TARGET.write_text(serialized)
    subprocess.run(['node', str(ROOT / 'scripts/build-covenant-v011.mjs')], cwd=ROOT, check=True)
    print(json.dumps({'sprites': len(manifest['assets']), 'legacyBindings': len(assets),
                      'cycles': len(cycles), 'manifest': str(TARGET)}))


if __name__ == '__main__':
    main()
