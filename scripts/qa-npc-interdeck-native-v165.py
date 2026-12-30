"""Real browser controls for four V165 passenger/annex circuits.
Only the disclosed initial05h Save fixture is authored. Runtime evaluations
observe engine/canvas or store a QA-only observer; every gameplay action uses
native buttons, keyboard, docking UI and Save import/reload. Root executes.
"""
import argparse
import base64
import datetime
import hashlib
import importlib.metadata
import json
import os
from pathlib import Path
import subprocess
import time
import urllib.request
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('--base', default=os.environ.get('ATF_BASE_URL', 'http://127.0.0.1:4173'))
parser.add_argument('--output', type=Path, required=True)
parser.add_argument('--route', choices=['all', 'david-durandal', 'inez-civil', 'maksim-cockpit', 'jun-sanitary'], default='all')
parser.add_argument('--fixture-dir', type=Path)
parser.add_argument('--expect-build')
parser.add_argument('--expect-harness')
parser.add_argument('--comparison-stage', choices=['before', 'after'], default='after')
parser.add_argument('--occupied-lift-arrival', action='store_true', help='Observe the real origin, then travel natively to the destination before the watch; occupy the NPC cabin arrival and capture its opening after stepping clear.')
parser.add_argument('--journey-wall-seconds', type=int, default=1200)
args = parser.parse_args()
repo = Path(__file__).resolve().parents[1]
output = args.output.resolve()
if output == repo or repo in output.parents:
    raise SystemExit('Evidence must remain outside the repository.')
output.mkdir(parents=True, exist_ok=True)
report = {'schema': 165, 'status': 'running', 'startedAt': datetime.datetime.now(datetime.timezone.utc).isoformat(),
          'comparisonStage': args.comparison_stage, 'occupiedLiftArrival': args.occupied_lift_arrival, 'checks': [], 'captures': [], 'routes': [],
          'pageErrors': [], 'requestFailures': [], 'httpErrors': [],
          'method': 'Disclosed native05h Save imports, real3h reconnaissance commands, native docking, walking/lifts/E, native exit/reload and full physical return; runtime reads only.',
          'limits': ['Automated native controls; no human participation or canonical1:1 art approval.',
                     'Initial05h positions are declared initial conditions; no pre-load travel is claimed.',
                     'Off-screen actor traces are labeled separately from visible canvas evidence.',
                     'Strategic hours and opaque chart changes are not walking distance.']}


def check(label, value):
    if not value:
        raise AssertionError(label)
    report['checks'].append(label)
    print('PASS ' + label, flush=True)


def phase(label):
    report['phase'] = label
    print('STEP ' + label, flush=True)


def identity():
    with urllib.request.urlopen(args.base.rstrip('/') + '/build-info.json', timeout=20) as response:
        raw = response.read()
    value = json.loads(raw)
    return {'sourceCommit': value['sourceCommit'], 'buildId': value['buildId'],
            'buildInfoSha256': hashlib.sha256(raw).hexdigest()}


def manifest():
    files = [*repo.glob('src/**/*.js'), *repo.glob('*.css'), *repo.glob('assets/openai/sprites/npcs/rig-v165/*.png'), repo / 'index.html', repo / 'sw.js', repo / 'package.json', repo / 'package-lock.json', Path(__file__).resolve()]
    return {str(p.relative_to(repo)): hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(files)}


def artifact(name, value):
    (output / name).write_text(json.dumps(value, indent=2, ensure_ascii=False) + '\n')


def png(name, raw, observation=None):
    path = output / name
    path.write_bytes(raw)
    item = {'file': name, 'sha256': hashlib.sha256(raw).hexdigest()}
    if observation is not None:
        item['observation'] = observation
    report['captures'].append(item)


CONFIG_SCRIPT = r'''import {NPC_INTERDECK_DEFINITIONS_V165 as defs,getNpcInterdeckGeometryV165} from './src/npc-interdeck-routes-v165.js';
import {HUB_DECKS,HUB_WORLD} from './src/hub-game.js';import {npcLiftSocketV165} from './src/npc-lift-transit-v165.js';
console.log(JSON.stringify(defs.map(d=>{const g=getNpcInterdeckGeometryV165(d.id),origin=d.origins[0],room=HUB_DECKS[d.nativeDeck].rooms.find(r=>r.id===origin),lift=npcLiftSocketV165(d.nativeDeck,d.shaftId);
return{...d,origin,worldWidth:HUB_WORLD.width,floorY:HUB_WORLD.floorY,player:['jun-sanitary','inez-civil'].includes(d.id)?room.xEnd-140:room.xStart+96,cabinX:lift.x-22,sourceLiftRoom:lift.roomId,
parentX:g.faces.parent.opening.x+(g.faces.parent.opening.w-44)/2,annexX:g.faces.local.opening.x+(g.faces.local.opening.w-44)/2,
post:g.post.x,ladders:g.ladders,watchHour:d.id==='david-durandal'?11:d.id==='inez-civil'?20:d.id==='jun-sanitary'?17:8,
returnHour:d.id==='david-durandal'?14:d.id==='inez-civil'?23:d.id==='jun-sanitary'?20:11};})));'''
configs = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', CONFIG_SCRIPT], cwd=repo, text=True))


def fixture(c):
    name = c['id'] + '-disclosed-native0500.json'
    if args.fixture_dir:
        raw = (args.fixture_dir / name).read_bytes()
    else:
        script = r'''import {createDefaultSave} from './src/save.js';const c=JSON.parse(process.argv[1]),s=createDefaultSave();
s.needsPlayerCreationV84=false;if(s.onboardingV84)s.onboardingV84.phase='complete';s.scene='hub';s.player.name='QA native interdeck V165';s.clock.hour=5;s.settings.reducedMotion=false;
Object.assign(s.hub,{deck:c.nativeDeck,roomId:c.origin,positionX:c.player,positionY:532});
Object.assign(s.hub.systems,{hull:100,power:100,oxygen:100,quarantine:100});console.log(JSON.stringify(s));'''
        raw = subprocess.check_output(['node', '--input-type=module', '-e', script, json.dumps(c)], cwd=repo)
    (output / name).write_bytes(raw)
    report.setdefault('fixtures', []).append({'file': name, 'sha256': hashlib.sha256(raw).hexdigest(), 'declaredHour': 5})
    return raw


READ = r'''c=>{const h=__ATF_HUB__,s=h.getSnapshot(),e=s.npcInterdeckRoutesV165?.routes?.[c.id]||null,
all=h.currentAnnexV71?.()?h.activeAnnexNpcsV141():h.npcs,
a=h.getNpcInterdeckActorsV165?.().find(a=>a.crewId===c.crewId)||all.find(a=>a.crewId===c.crewId)||null;
return{route:e?structuredClone(e):null,deck:h.state.deck,roomId:h.state.roomId,annex:h.currentAnnexV71?.()?.id||null,
running:h.running,player:{x:h.player.x,y:h.player.y,w:h.player.w,h:h.player.h,vx:h.player.vx,grounded:h.player.grounded,climbing:h.player.climbing},
actualActor:a?{crewId:a.crewId,x:a.x,y:a.y,w:a.w,h:a.h,roomId:a.roomId,vx:a.vx}:null,
visibleCount:all.filter(n=>n.crewId===c.crewId).length,visibleSingleton:all.filter(n=>n.crewId===c.crewId).every(n=>n===a),
clock:structuredClone(h.npcRoutineContextV62.clock),camera:{...h.camera},prompt:h.statusPrompt(),
playerTrip:structuredClone(h.hubLiftTransitV163?.trip||null),port:structuredClone(__ATF_V51__.saveSystem.data.shipPortV1),
traffic:structuredClone(s.npcServiceTrafficV163),interaction:structuredClone(h.hubNpcInteractions[c.crewId]||null)};}'''


def observed(page, c):
    return page.evaluate(READ, c)


def open_view(page, view):
    menu = page.locator('#menu-toggle')
    if menu.is_visible() and 'open' not in (page.locator('.rail').get_attribute('class') or '').split():
        menu.click()
    page.locator('[data-view="' + view + '"]').click()


def open_hub(page):
    open_view(page, 'hub')
    page.wait_for_function('()=>__ATF_HUB__?.running', timeout=90000)
    page.locator('#hub-canvas').focus()


def walk_to(page, c, x, timeout=120):
    deadline = time.monotonic() + timeout
    page.locator('#hub-canvas').focus()
    while time.monotonic() < deadline:
        p = observed(page, c)['player']
        distance = x - p['x']
        if abs(distance) <= 7 and abs(p['vx']) < 1:
            return
        # Let native inertia settle once inside the existing arrival tolerance.
        if abs(distance) <= 7:
            page.wait_for_timeout(60)
            continue
        key = 'KeyD' if distance > 0 else 'KeyA'
        page.keyboard.press(key, delay=max(16, min(160, abs(distance) * 3)))
        page.wait_for_timeout(60)
    raise AssertionError('Native walking did not reach ' + str(x))


NATIVE_LIFT_CLEARANCE_V165 = r'''function planOccupiedLiftClearanceV165(c,p,t){
 const fail=reason=>({ok:false,reason}),finite=Number.isFinite;
 if(!c||!p||!t||![c.worldWidth,c.floorY,c.cabinX,p.w,p.h,p.y,t.cabinX,t.exitX].every(finite)
   ||p.w!==44||p.h!==92||p.y+p.h!==c.floorY||t.schema!==165||t.phase!=='travel'
   ||t.cabinX!==c.cabinX||t.fromDeck!==c.nativeDeck||t.toDeck!==c.deck
   ||Math.abs(t.exitX-t.cabinX)!==96)return fail('invalid-native-lift-geometry');
 const bounds={min:24,max:c.worldWidth-p.w-24},tolerance=7,margin=12;
 if(bounds.max<bounds.min||t.cabinX<bounds.min||t.cabinX>bounds.max
   ||t.exitX<bounds.min||t.exitX>bounds.max)return fail('invalid-native-lift-geometry');
 const lane={left:Math.min(t.cabinX,t.exitX),right:Math.max(t.cabinX,t.exitX)+44};
 const nominalX=c.cabinX+160;
 const choices=[Math.min(bounds.max,nominalX),Math.max(bounds.min,c.cabinX-160)];
 const targetX=choices.find(x=>x>=bounds.min&&x<=bounds.max
   &&(x-tolerance>=lane.right+margin||x+tolerance+p.w<=lane.left-margin));
 return finite(targetX)?{ok:true,targetX,nominalX,bounds,lane,tolerance,margin}
   :fail('no-supported-clearance-outside-arrival-lane');
}'''


NATIVE_RETURN_RECEIPT_V165 = r'''function validateNativeReturnReceiptV165(c,origin,done){
 const fail=reason=>({ok:false,reason}),finite=Number.isFinite;
 if(!c||!['david-durandal','inez-civil','maksim-cockpit','jun-sanitary'].includes(c.id)
   ||!Number.isInteger(c.nativeDeck)||c.nativeDeck<0||c.nativeDeck>3
   ||![c.worldWidth,c.floorY].every(finite))return fail('invalid-route-definition');
 if(!origin||origin.crewId!==c.crewId||origin.deck!==c.nativeDeck||origin.roomId!==c.origin
   ||!['native-observed-body','legacy-physical-owner'].includes(origin.source)
   ||![origin.x,origin.y].every(finite)||origin.x<24||origin.x>c.worldWidth-68
   ||origin.y!==c.floorY-92)return fail('invalid-observed-origin');
 if(!done||done.observedTravel!==true||done.crewId!==c.crewId
   ||done.deck!==origin.deck||done.roomId!==origin.roomId
   ||done.x!==origin.x||done.y!==origin.y)return fail('physical-bookmark-mismatch');
 if(done.liftJourneys!==2||done.crossings!==2)return fail('incomplete-roundtrip');
 if(![done.distance,done.verticalDistance].every(finite)||done.distance<=0||done.distance>1e9
   ||done.verticalDistance<0||done.verticalDistance>1e9)return fail('invalid-measured-distance');
 const expectedVertical=c.id==='jun-sanitary'?496:0;
 if(Math.abs(done.verticalDistance-expectedVertical)>.001)return fail('incorrect-vertical-roundtrip');
 return{ok:true,bookmark:{crewId:done.crewId,deck:done.deck,roomId:done.roomId,x:done.x,y:done.y},
   liftJourneys:done.liftJourneys,crossings:done.crossings,verticalDistance:done.verticalDistance};
}'''


NATIVE_INEZ_DEPARTURE_V165 = r'''function validateInezPriorDepartureV165(c,before,departure,normalize,pose){
 const fail=reason=>({ok:false,reason}),finite=Number.isFinite;
 if(c?.id!=='inez-civil'||c.nativeDeck!==2||c.deck!==3||c.shaftId!=='hub-midship-lift'
   ||![c.cabinX,c.floorY].every(finite))return fail('invalid-inez-route');
 const b=before?.route?.actor,a=departure?.observation?.route?.actor,
 origin=before?.route?.origin,afterOrigin=departure?.observation?.route?.origin,
 actual=departure?.observation?.actualActor,t=a?.lift,p=departure?.observation?.player,
 crew='crew-08-maksim-orlov';
 if(!b||b.crewId!==crew||b.deck!==3||b.direction!=='outbound'||b.lift
   ||!['walking-lift','waiting-lift'].includes(b.stage)||!origin||origin.crewId!==crew||origin.deck!==3
   ||before.actualActor?.crewId!==crew||before.actualActor.x!==b.x||before.actualActor.y!==b.y
   ||before.actualActor.roomId!==b.roomId)return fail('unobserved-prior-departure');
 if(!p||departure.observation.deck!==c.deck||departure.observation.annex!==null
   ||p.w!==44||p.h!==92||p.y+p.h!==c.floorY||!p.grounded||p.climbing||!finite(p.vx)||Math.abs(p.vx)>=1
   ||!finite(p.x)||p.x<c.cabinX+96+44+12)return fail('observer-still-occupies-departure-bays');
 if(departure.sameBody!==true||departure.physicalBodyCount!==1||!actual||actual.crewId!==crew
   ||actual.w!==44||actual.h!==92||actual.x!==a?.x||actual.y!==a?.y||actual.roomId!==a?.roomId)
   return fail('different-or-missing-physical-passenger');
 if(!a||a.crewId!==crew||a.deck!==0||a.roomId!=='briefing'||a.stage!=='lift'||a.direction!=='outbound'
   ||a.y!==c.floorY-92||!t||t.schema!==165||t.crewId!==crew||t.shaftId!==c.shaftId
   ||t.fromDeck!==3||t.toDeck!==0||!['opening','exiting'].includes(t.phase)||t.cabinX!==c.cabinX
   ||![t.originX,t.exitX,t.carriageSeconds,a.time,a.distance,b.time,b.distance].every(finite)
   ||Math.abs(t.originX-t.cabinX)!==96||Math.abs(t.exitX-t.cabinX)!==96||t.carriageSeconds<=0
   ||a.time<=b.time||a.distance<=b.distance||a.liftJourneys!==b.liftJourneys+1)
   return fail('no-real-covered-source-to-destination-handoff');
 const native=typeof normalize==='function'&&normalize(t),physical=native&&typeof pose==='function'&&pose(native);
 if(!physical||physical.deck!==a.deck||physical.x!==a.x||physical.y!==a.y)
   return fail('invalid-native-trip-or-pose');
 if(!afterOrigin||['crewId','deck','roomId','x','y','source'].some(k=>afterOrigin[k]!==origin[k]))
   return fail('changed-observed-origin');
 return{ok:true,crewId:crew,fromDeck:3,toDeck:0,phase:t.phase,liftJourneys:a.liftJourneys,
   distance:a.distance-before.route.actor.distance,playerX:p.x};
}'''


def prepare_inez_occupied_arrival(page, c, deadline):
    # The player must not occupy Cal's real courtesy bays while Maksim walks
    # out of the destination deck. Observe that actual prior passenger instead
    # of inferring departure from a queue counter or moving any NPC.
    phase(c['id'] + ': actual prior departure before occupying the destination cabin')
    prior = next(value for value in configs if value['id'] == 'maksim-cockpit')
    before = observed(page, prior)
    artifact(c['id'] + '-prior-before.json', before)
    page.evaluate('''()=>{const h=__ATF_HUB__,b=h.getNpcInterdeckActorsV165().filter(a=>a.crewId==='crew-08-maksim-orlov');
window.__NPC_INEZ_PRIOR_BODY_QA__=b.length===1?b[0]:null;}''')
    departed = follow_floor_actor(page, prior, lambda r: bool(
        (r['route'] or {}).get('actor', {}).get('deck') == prior['deck']
        and (r['route']['actor'].get('lift') or {}).get('phase') in ['opening', 'exiting']),
        timeout=max(.001, deadline - time.monotonic()))
    physical = page.evaluate('''()=>{const b=__ATF_HUB__.getNpcInterdeckActorsV165().filter(a=>a.crewId==='crew-08-maksim-orlov');
return{sameBody:b.length===1&&b[0]===window.__NPC_INEZ_PRIOR_BODY_QA__,physicalBodyCount:b.length};}''')
    receipt = {'observation': departed, **physical}
    validation = page.evaluate('async o=>{const m=await import("./src/npc-lift-transit-v165.js");return ('
                               + NATIVE_INEZ_DEPARTURE_V165
                               + ')(o.config,o.before,o.departure,m.normalizeNpcLiftTransitV165,m.npcLiftPoseV165);}',
                               {'config': c, 'before': before, 'departure': receipt})
    artifact(c['id'] + '-prior-physical-departure.json', {'before': before, 'departure': receipt, 'validation': validation})
    check(c['id'] + ': the same prior physical passenger clears deck3 through its real covered carriage', validation['ok'])
    report.setdefault('priorPhysicalDepartures', {})[c['id']] = validation
    walk_to(page, c, c['cabinX'])
    if time.monotonic() >= deadline:
        raise AssertionError('Native journey wall budget exhausted')


def clear_occupied_lift_arrival(page, c, held):
    plan = page.evaluate('o=>(' + NATIVE_LIFT_CLEARANCE_V165 + ')(o.config,o.player,o.trip)',
                         {'config': c, 'player': held['player'], 'trip': held['route']['actor']['lift']})
    check(c['id'] + ': clearance target fits the native world and the whole arrival lane', plan['ok'])
    walk_to(page, c, plan['targetX'])
    after = observed(page, c)
    p, lane = after['player'], plan['lane']
    check(c['id'] + ': real keyboard clearance leaves the whole destination lane free',
          abs(p['x'] - plan['targetX']) <= plan['tolerance'] and abs(p['vx']) < 1
          and p['y'] + p['h'] == c['floorY'] and not after['annex'] and after['deck'] == c['deck']
          and (p['x'] >= lane['right'] + plan['margin'] or p['x'] + p['w'] <= lane['left'] - plan['margin']))
    report.setdefault('occupiedLiftClearance', {})[c['id']] = {'plan': plan, 'before': held, 'after': after}


NATIVE_SERVICE_SPEAKER_V165 = r'''c=>{const h=__ATF_HUB__,p=h.player,
all=h.activeAnnexNpcsV141?.()||[],matches=all.filter(n=>n.crewId===c.crewId),
n=h.nearestAnnexNpcV141?.();
return h.running&&h.currentAnnexV71?.()?.id===c.annexRoomId
&&!h.annexTransitionV71&&!h.hubDoorClosingV142&&!h.hubDoorBlockedV142&&!h.annexStateReadOnlyV87
&&p.alive&&p.grounded&&!p.climbing&&Math.abs(p.vx)<1
&&matches.length===1&&n===matches[0]&&n.alive!==false
&&h.statusPrompt()===`E — ${n.interaction.label} · ${n.name}`;}'''


def approach_service_dialogue(page, c):
    if c['id'] not in ['inez-civil', 'jun-sanitary']:
        walk_to(page, c, c['post'] - 84)
        return
    # The counter wins at post-84; Mica wins at post+84. Approach the right
    # edge of the actual speaker. The existing7px walk tolerance remains in
    # Inez's native speaking zone; the real selector is checked before E.
    # Jun's sanitary station extends to x981 with a72px interaction margin;
    # his right-side84px approach stays outside it and inside speaking range.
    service = observed(page, c)
    actor = service['actualActor']
    check(c['id'] + ': approach retains the actual visible service singleton',
          service['annex'] == c['annexRoomId'] and service['visibleCount'] == 1
          and service['visibleSingleton'] and actor and actor['crewId'] == c['crewId'])
    walk_to(page, c, actor['x'] + 84 if c['id'] == 'jun-sanitary' else actor['x'] + actor['w'] - 7)


def open_service_dialogue(page, c):
    if c['id'] not in ['inez-civil', 'jun-sanitary']:
        page.keyboard.press('KeyE')
        page.locator('#hub-dialogue').wait_for(state='visible')
        return
    # Selection and opening share the original45s dialogue budget. A visible
    # shop/animal/station prompt or another crew member must never count as success.
    deadline = time.monotonic() + 45
    before = (observed(page, c)['interaction'] or {}).get('count', 0)
    page.wait_for_function(NATIVE_SERVICE_SPEAKER_V165, arg=c,
                           timeout=max(1, int((deadline - time.monotonic()) * 1000)))
    page.keyboard.press('KeyE')
    page.locator('#hub-dialogue').wait_for(state='visible',
                                         timeout=max(1, int((deadline - time.monotonic()) * 1000)))
    opened = observed(page, c)
    check(c['id'] + ': native E records exactly the requested crew interaction',
          not opened['running'] and (opened['interaction'] or {}).get('count') == before + 1)


def commands_to(page, c, hour):
    page.locator('#exit-hub').click()
    open_view(page, 'command')
    while page.evaluate('()=>__ATF_V51__.saveSystem.data.clock.hour') != hour:
        before = page.evaluate('()=>__ATF_V51__.saveSystem.data.clock.hour')
        page.locator('[data-strategy-action="frontier-recon"]').click()
        page.wait_for_function('before=>__ATF_V51__.saveSystem.data.clock.hour!==before', arg=before)
        after = page.evaluate('()=>__ATF_V51__.saveSystem.data.clock.hour')
        check(c['id'] + ': native reconnaissance advances exactly3h', abs((after - before) % 24 - 3) < .0001)
    open_hub(page)


def install_observer(page, c, session):
    page.evaluate(r'''opts=>{const read=(''' + READ + r'''),frames=[],shots={},ids=new WeakMap();let serial=0,lastKey='',lastAt=0;
const q={frames,shots,stopped:false};window.__NPC_INTERDECK_NATIVE_QA__=q;
function loop(){if(q.stopped)return;const now=performance.now();if(now-lastAt>=75){const r=read(opts.c),a=r.route?.actor,
h=__ATF_HUB__,body=h.getNpcInterdeckActorsV165?.().find(a=>a.crewId===opts.c.crewId);
if(body&&!ids.has(body))ids.set(body,++serial);const key=a?a.stage+(a.lift?':'+a.lift.phase:'')+':'+a.direction:'returned';
const sameChart=!!a&&(a.roomId===opts.c.annexRoomId?r.annex===a.roomId:!r.annex&&r.deck===a.deck),
visible=!!a&&sameChart&&a.x+44>h.camera.x&&a.x<h.camera.x+1280;
frames.push({monotonic:now/1000,sessionId:opts.session,bodyId:body?ids.get(body):null,visibleCount:r.visibleCount,
route:r.route,deck:r.deck,roomId:r.roomId,annex:r.annex,player:r.player,actorChartVisible:sameChart,actorWithinCamera:visible});
if(visible&&key!==lastKey&&!shots[key])shots[key]={png:document.querySelector('#hub-canvas').toDataURL('image/png'),
observation:{phase:key,actorChartVisible:sameChart,actorWithinCamera:true,deck:r.deck,roomId:r.roomId,annex:r.annex,actor:a}};
lastAt=now;lastKey=key;}requestAnimationFrame(loop);}requestAnimationFrame(loop);}''', {'c': c, 'session': session})


def collect_observer(page, c, session, all_frames):
    result = page.evaluate('()=>{const q=window.__NPC_INTERDECK_NATIVE_QA__;if(!q)return{frames:[],shots:{}};q.stopped=true;return{frames:q.frames,shots:q.shots};}')
    all_frames.extend(result['frames'])
    for index, (key, shot) in enumerate(result['shots'].items()):
        name = c['id'] + '-' + session + '-' + str(index).zfill(2) + '-' + key.replace(':', '-') + '.png'
        png(name, base64.b64decode(shot['png'].split(',', 1)[1]), shot['observation'])
    return result


def follow_floor_actor(page, c, stop, timeout=None):
    deadline = time.monotonic() + (timeout or args.journey_wall_seconds)
    last_progress = time.monotonic()
    previous = None
    while time.monotonic() < deadline:
        r = observed(page, c)
        if stop(r):
            page.keyboard.up('KeyA')
            page.keyboard.up('KeyD')
            return r
        a = (r['route'] or {}).get('actor')
        if not a:
            raise AssertionError('Physical owner disappeared before the requested stage')
        key = (a['x'], a['y'], a['stage'], a.get('lift', {}).get('phase') if a.get('lift') else None, a['doorProgress'])
        if key != previous:
            last_progress = time.monotonic()
            previous = key
        if time.monotonic() - last_progress > 90:
            raise AssertionError('No actual physical phase/position progress for90wall seconds: ' + json.dumps(r))
        if c['id'] == 'jun-sanitary' and a['stage'] == 'vertical' and a.get('vertical', {}).get('ladderId') == 'quarters-tier' and r['player']['y'] < 300 and r['player']['x'] < 880:
            walk_to(page, c, 892)
        if not r['annex'] and r['deck'] == a['deck'] and a['y'] == r['player']['y'] and not a.get('lift'):
            dx = a['x'] - r['player']['x']
            goal = c['cabinX'] if a['stage'] in ['walking-lift', 'waiting-lift'] else c['parentX'] if a['stage'] == 'walking-portal' else (r['route'].get('origin') or {}).get('x', a['x'])
            direction = 1 if goal > a['x'] else -1
            if direction * dx > 165:
                page.keyboard.press('KeyD' if dx > 0 else 'KeyA', delay=100)
        page.wait_for_timeout(80)
    raise AssertionError('Native journey wall budget exhausted')


def follow_jun_parent(page, c, stop, clear_before=False):
    # The real quarters vent begins at x888. Walking upright stops at x844,
    # short of the existing892px observation bay beyond Jun's portal arrival.
    # Hold the native crouch control only for this high-landing observation,
    # then walk back out of the duct before standing; never move Jun or geometry.
    phase(c['id'] + ': native crouched high-landing observation and standing return')
    before = observed(page, c)
    check(c['id'] + ': clearance starts on the real upper parent landing',
          c['id'] == 'jun-sanitary' and not before['annex'] and before['deck'] == c['deck']
          and before['player']['grounded'] and not before['player']['climbing']
          and abs(before['player']['y'] + before['player']['h'] - c['ladders'][-1]['top']) < .1)
    page.locator('#hub-canvas').focus()
    page.keyboard.down('KeyC')
    try:
        if clear_before:
            walk_to(page, c, 892)
        follow_floor_actor(page, c, stop)
        # The native socket lies west of the vent; its normal7px walk tolerance
        # leaves the entire44px body clear of the x888 standing collider.
        walk_to(page, c, c['parentX'])
    finally:
        page.keyboard.up('KeyC')
    page.wait_for_function('()=>!__ATF_HUB__.keys.has("KeyC")&&!__ATF_HUB__.player.crouching'
                           '&&__ATF_HUB__.player.grounded&&!__ATF_HUB__.player.climbing', timeout=45000)
    result = observed(page, c)
    check(c['id'] + ': native observer leaves the duct with the requested route state',
          not result['annex'] and result['deck'] == c['deck']
          and abs(result['player']['x'] - c['parentX']) <= 7
          and result['player']['x'] + result['player']['w'] <= 888 and stop(result))
    return result


def reload_travel(page, c, all_frames, deadline=None):
    phase(c['id'] + ': real exit/reload during closed carriage')
    follow_floor_actor(page, c, lambda r: bool((r['route'] or {}).get('actor', {}).get('lift') and r['route']['actor']['lift']['phase'] == 'travel' and (r['route']['actor']['lift']['elapsed'] >= .12 or args.occupied_lift_arrival)),
                       timeout=max(.001, deadline - time.monotonic()) if deadline is not None else None)
    page.locator('#exit-hub').click()
    stopped = observed(page, c)
    durable = page.evaluate('id=>JSON.parse(localStorage.getItem("atf-v47-profile-1")).hub.npcInterdeckRoutesV165.routes[id]', c['id'])
    artifact(c['id'] + '-durable-travel.json', durable)
    check(c['id'] + ': native exit saves exact closed passenger phase', durable['actor'] == stopped['route']['actor'] and not stopped['running'])
    collect_observer(page, c, 'outbound-before-reload', all_frames)
    page.wait_for_timeout(300)
    check(c['id'] + ': paused cabin does not advance', observed(page, c)['route']['actor'] == durable['actor'])
    page.reload(wait_until='domcontentloaded')
    page.locator('#title-start').click(timeout=45000)
    page.locator('#title-options').click()
    page.evaluate(r'''c=>{document.addEventListener('click',function first(e){if(e.target.closest('[data-view]')?.dataset.view!=='hub')return;
document.removeEventListener('click',first);queueMicrotask(()=>{window.__NPC_INTERDECK_FIRST_RESUME__=(''' + READ + r''')(c);});});}''', c)
    open_hub(page)
    first = page.evaluate('()=>window.__NPC_INTERDECK_FIRST_RESUME__')
    artifact(c['id'] + '-first-resume.json', first)
    check(c['id'] + ': first resumed native frame preserves exact passenger/chart', first['route']['actor'] == durable['actor'])
    install_observer(page, c, 'outbound-after-reload')


def player_lift_to(page, c, deck):
    page.wait_for_function('shaft=>!__ATF_HUB__.npcLiftCabinReservationV165?.(shaft)', arg=c['shaftId'], timeout=args.journey_wall_seconds * 1000)
    walk_to(page, c, c['cabinX'])
    for _ in range(4):
        r = observed(page, c)
        if r['deck'] == deck:
            return
        before = r['deck']
        page.locator('#hub-canvas').focus()
        # Native W decreases the deck index; S increases it.
        page.keyboard.press('KeyS' if deck > before else 'KeyW')
        page.wait_for_function('before=>__ATF_HUB__.hubLiftTransitV163?.trip||__ATF_HUB__.state.deck!==before', arg=before)
        page.wait_for_function('before=>__ATF_HUB__.state.deck!==before&&!__ATF_HUB__.hubLiftTransitV163?.trip', arg=before, timeout=90000)
    raise AssertionError('Native player lift did not reach destination')


def climb_parent(page, c):
    for ladder in c['ladders']:
        walk_to(page, c, ladder['x'] - 22)
        page.keyboard.down('KeyW')
        try:
            # Keep climbing until the native endpoint releases the ladder and
            # the platform supports the player; reaching its height is earlier.
            page.wait_for_function('top=>__ATF_HUB__.player.y+__ATF_HUB__.player.h<=top+.1&&__ATF_HUB__.player.grounded&&!__ATF_HUB__.player.climbing', arg=ladder['top'], timeout=90000)
        finally:
            page.keyboard.up('KeyW')
        page.wait_for_function('()=>__ATF_HUB__.player.grounded&&!__ATF_HUB__.player.climbing', timeout=45000)
    walk_to(page, c, 700)


def dock_native(page, c):
    phase(c['id'] + ': native hangar terminal authorization and actual docking')
    player_lift_to(page, c, 3)
    walk_to(page, c, 18)
    page.keyboard.press('KeyE')
    page.locator('dialog.ship-port-v87').wait_for(state='visible')
    page.locator('[data-port-action="dock"]').click()
    # An accepted terminal action closes its dialog and resumes the real hub.
    page.locator('dialog.ship-port-v87').wait_for(state='hidden')
    page.wait_for_function('()=>__ATF_HUB__.running')
    page.wait_for_function('()=>__ATF_V51__.saveSystem.data.shipPortV1.phase==="docked"', timeout=90000)
    check(c['id'] + ': real terminal completes the local docking period', observed(page, c)['port']['phase'] == 'docked')
    png(c['id'] + '-native-docked-terminal.png', page.screenshot())
    # Return the observer to the origin deck using its own native lift.
    player_lift_to(page, c, c['nativeDeck'])
    walk_to(page, c, c['cabinX'] + 220)


report['identityBefore'] = identity()
report['sourceCommit'] = report['identityBefore']['sourceCommit']
report['harnessSha256'] = hashlib.sha256(Path(__file__).read_bytes()).hexdigest()
report['harnessCommit'] = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=repo, text=True).strip()
if args.expect_build and report['sourceCommit'] != args.expect_build:
    raise SystemExit('Served build differs from expected source commit.')
if args.expect_harness and (report['harnessCommit'] != args.expect_harness or subprocess.check_output(['git', 'status', '--porcelain'], cwd=repo, text=True).strip()):
    raise SystemExit('QA harness is not the declared exact clean commit.')
source_start = manifest()
artifact('source-start.json', source_start)
with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, **({'executable_path': os.environ['ATF_CHROMIUM_EXECUTABLE']} if os.environ.get('ATF_CHROMIUM_EXECUTABLE') else {}))
    report['tooling'] = {'playwright': importlib.metadata.version('playwright'), 'chromium': browser.version}
    try:
        for c in configs:
            if args.route not in ['all', c['id']]:
                continue
            phase(c['id'] + ': disclosed native05h origin')
            frames = []
            context = browser.new_context(viewport={'width': 1600, 'height': 1000}, service_workers='block')
            page = context.new_page()
            page.set_default_timeout(45000)
            page.on('pageerror', lambda error: report['pageErrors'].append(str(error)))
            page.on('requestfailed', lambda request: report['requestFailures'].append({'url': request.url, 'failure': request.failure}))
            page.on('response', lambda response: report['httpErrors'].append({'url': response.url, 'status': response.status}) if response.status >= 400 else None)
            page.on('dialog', lambda dialog: dialog.accept())
            page.goto(args.base.rstrip('/') + '/tantalus/', wait_until='domcontentloaded')
            page.locator('#title-start').click(timeout=45000)
            page.locator('#title-options').click()
            page.locator('#save-import').set_input_files({'name': c['id'] + '.json', 'mimeType': 'application/json', 'buffer': fixture(c)})
            page.wait_for_function('()=>__ATF_V51__?.saveSystem.data.player.name==="QA native interdeck V165"')
            open_hub(page)
            initial = observed(page, c)
            check(c['id'] + ': initial body is real, unique and floor-supported in its station', initial['visibleCount'] == 1 and initial['visibleSingleton'] and initial['actualActor']['roomId'] == c['origin'] and initial['actualActor']['y'] == 532)
            png(c['id'] + '-native-origin0500.png', page.locator('#hub-canvas').screenshot(), initial)
            if c['id'] == 'inez-civil':
                dock_native(page, c)
            if args.occupied_lift_arrival:
                player_lift_to(page, c, c['deck'])
                walk_to(page, c, c['cabinX'] + 160 if c['id'] == 'inez-civil' else c['cabinX'])
            commands_to(page, c, c['watchHour'])
            if args.comparison_stage == 'before':
                before = observed(page, c)
                artifact(c['id'] + '-before-native-watch.json', before)
                png(c['id'] + '-before-native-watch.png', page.locator('#hub-canvas').screenshot(), before)
                report['routes'].append({'id': c['id'], 'status': 'baseline-observed', 'npcJourneyEstablished': False})
                context.close()
                continue
            start = observed(page, c)
            check(c['id'] + ': strategy Save boundary preserves observed station bookmark', start['route']['origin']['roomId'] == c['origin'] and start['route']['actor']['crossings'] == 0 and start['route']['actor']['liftJourneys'] == 0)
            install_observer(page, c, 'outbound-before-reload')
            outbound_deadline = None
            if args.occupied_lift_arrival and c['id'] == 'inez-civil':
                outbound_deadline = time.monotonic() + args.journey_wall_seconds
                prepare_inez_occupied_arrival(page, c, outbound_deadline)
            reload_travel(page, c, frames, deadline=outbound_deadline)
            if args.occupied_lift_arrival:
                held_lift = observed(page, c)
                check(c['id'] + ': actual destination player holds the source-chart closed cabin', held_lift['route']['actor']['lift']['phase'] == 'travel' and held_lift['route']['actor']['deck'] == c['nativeDeck'] and held_lift['deck'] == c['deck'])
                page.wait_for_timeout(180)
                still_held = observed(page, c)
                before_actor, after_actor = held_lift['route']['actor'], still_held['route']['actor']
                check(c['id'] + ': destination occupation holds the unchanged closed trip while simulation advances',
                      after_actor['reason'] == 'occupied' and after_actor['lift'] == before_actor['lift']
                      and after_actor['deck'] == c['nativeDeck'] and after_actor['time'] > before_actor['time']
                      and after_actor['distance'] == before_actor['distance']
                      and still_held['player']['x'] == held_lift['player']['x'])
                report.setdefault('occupiedLiftHolds', {})[c['id']] = {'before': held_lift, 'after': still_held}
                png(c['id'] + '-occupied-lift-arrival.png', page.locator('#hub-canvas').screenshot(), held_lift)
                clear_occupied_lift_arrival(page, c, still_held)
            else:
                player_lift_to(page, c, c['deck'])
            if c['id'] == 'jun-sanitary':
                climb_parent(page, c)
            observe_service = lambda r: (r['route'] or {}).get('actor', {}).get('stage') == 'service'
            arrived = follow_jun_parent(page, c, observe_service) if c['id'] == 'jun-sanitary' else follow_floor_actor(page, c, observe_service)
            collect_observer(page, c, 'outbound-after-reload', frames)
            check(c['id'] + ': timed real passenger arrives through one paired annex portal', arrived['route']['actor']['roomId'] == c['annexRoomId'] and arrived['route']['actor']['crossings'] == 1 and arrived['route']['actor']['liftJourneys'] == 1)
            if c['id'] == 'jun-sanitary':
                check(c['id'] + ': two real ladders spend248vertical pixels', abs(arrived['route']['actor']['verticalDistance'] - 248) < .001)
            walk_to(page, c, c['parentX'])
            page.keyboard.press('KeyE')
            page.wait_for_function('id=>__ATF_HUB__.currentAnnexV71?.()?.id===id&&!__ATF_HUB__.annexTransitionV71', arg=c['annexRoomId'])
            approach_service_dialogue(page, c)
            service = observed(page, c)
            check(c['id'] + ': actual player entry sees the same singleton at the service post', service['visibleCount'] == 1 and service['visibleSingleton'])
            png(c['id'] + '-visible-annex-service.png', page.locator('#hub-canvas').screenshot(), service)
            open_service_dialogue(page, c)
            check(c['id'] + ': native E opens crew dialogue and pauses physical movement', not observed(page, c)['running'])
            png(c['id'] + '-native-dialogue.png', page.locator('#hub-canvas').screenshot())
            page.locator('[data-npc-dialogue-choice]:not([disabled])').first.click()
            page.locator('#hub-dialogue-continue').click()
            page.wait_for_function('()=>__ATF_HUB__.running')
            walk_to(page, c, c['annexX'])
            page.keyboard.press('KeyE')
            page.wait_for_function('()=>!__ATF_HUB__.currentAnnexV71?.()&&!__ATF_HUB__.annexTransitionV71')
            commands_to(page, c, c['returnHour'])
            install_observer(page, c, 'return')
            # Staying at the actual parent socket deliberately occupies the
            # returning NPC arrival, including Jun's real high landing.
            held = follow_floor_actor(page, c, lambda r: (r['route'] or {}).get('actor', {}).get('reason') == 'occupied', timeout=180)
            check(c['id'] + ': real player body holds the occupied parent arrival', held['route']['actor']['roomId'] == c['annexRoomId'] and held['route']['actor']['crossings'] == 1)
            png(c['id'] + '-actual-occupied-return.png', page.locator('#hub-canvas').screenshot(), held)
            observe_return = lambda r: bool((r['route'] or {}).get('returned'))
            if c['id'] == 'jun-sanitary':
                returned = follow_jun_parent(page, c, observe_return, clear_before=True)
            else:
                clear = max(24, c['parentX'] - 150) if c['cabinX'] > c['parentX'] else c['parentX'] + 150
                walk_to(page, c, clear)
                returned = follow_floor_actor(page, c, observe_return)
            collect_observer(page, c, 'return', frames)
            done = returned['route']['returned']
            validation = page.evaluate('o=>(' + NATIVE_RETURN_RECEIPT_V165 + ')(o.config,o.origin,o.returned)',
                                       {'config': c, 'origin': start['route']['origin'], 'returned': done})
            artifact(c['id'] + '-return-validation.json', validation)
            check(c['id'] + ': full native roundtrip reaches the exact physical bookmark', validation['ok'])
            trace = {'schema': 165, 'routeId': c['id'], 'build': report['identityBefore'], 'frames': frames}
            artifact(c['id'] + '-native-trace.json', trace)
            artifact(c['id'] + '-native-return.json', returned)
            check(c['id'] + ': trace includes all five real cabin phases', all(any((f.get('route') or {}).get('actor', {}).get('lift', {}).get('phase') == p for f in frames if (f.get('route') or {}).get('actor') and (f['route']['actor'].get('lift'))) for p in ['boarding', 'closing', 'travel', 'opening', 'exiting']))
            report['routes'].append({'id': c['id'], 'status': 'passed', 'nativeRoundTrip': True, 'initialOriginDeclared': True, 'preLoadTravelObserved': False})
            context.close()
        check('browser pages/assets have no runtime, HTTP or request failures', not report['pageErrors'] and not report['httpErrors'] and not report['requestFailures'])
        report['identityAfter'] = identity()
        check('same served build before and after native observations', report['identityBefore'] == report['identityAfter'])
        report['status'] = 'passed'
    except Exception as error:
        report['status'] = 'failed'
        report['error'] = str(error)
        try:
            png('failure.png', page.screenshot(full_page=True))
            report['failureState'] = observed(page, c)
            if args.comparison_stage == 'after':
                collect_observer(page, c, 'failure', frames)
                artifact(c['id'] + '-failed-native-trace.json', {'schema': 165, 'routeId': c['id'], 'build': report['identityBefore'], 'frames': frames})
        except Exception as failure:
            report['captureError'] = str(failure)
        raise
    finally:
        browser.close()
        try:
            report['identityAfter'] = identity()
        except Exception as error:
            report['identityError'] = str(error)
            report['status'] = 'failed'
        source_end = manifest()
        artifact('source-end.json', source_end)
        report['sourceUnchanged'] = source_start == source_end
        if not report['sourceUnchanged']:
            report['status'] = 'failed'
        report['nativeRoundTripsObserved'] = sum(row.get('nativeRoundTrip') is True for row in report['routes'])
        report['preLoadTravelObserved'] = False
        report['canonicalExact'] = False
        report['finishedAt'] = datetime.datetime.now(datetime.timezone.utc).isoformat()
        artifact('report.json', report)
if report['status'] != 'passed':
    raise SystemExit(1)
