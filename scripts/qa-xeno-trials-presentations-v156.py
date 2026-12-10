"""Three explicitly separate scopes: twenty declared render fixtures, a real
CPU/keyboard controller duel including the V157 spatial exit, and a deterministic engine-only draw fixture.
No actor, HP, result, position, timer, meter or RNG is rewritten after creation.
No menu/unlock/save journey or canonical 1:1 animation is claimed.
"""
import argparse, base64, json, os
from pathlib import Path
from playwright.sync_api import sync_playwright

p = argparse.ArgumentParser()
p.add_argument('--base', default=os.environ.get('ATF_BASE_URL', 'http://127.0.0.1:4173'))
p.add_argument('--output', type=Path, required=True)
a = p.parse_args()
out = a.output.resolve()
repo = Path(__file__).resolve().parents[1]
if out == repo or repo in out.parents:
    raise SystemExit('Evidence must be outside the repository')
out.mkdir(parents=True, exist_ok=True)
report = {'status': 'running', 'checks': [], 'captures': [], 'pageErrors': [], 'requestFailures': [], 'httpErrors': [],
          'scope': '20 exact-source presentation definitions plus 16 V157 exit-step render fixtures; native CPU/keyboard duel with finite spatial exit plus separate seed20 native aerial result/landing; separately declared engine-only draw fixture.',
          'limitations': ['Four admitted source plates only; zero canonical or artistic completion certification.',
                         'Native duels use ordinary 1 HP rules selected at construction. Separate seed20 CPU ticket verifies the actual airborne verdict and render-only landing. No cloud reward or menu journey.',
                         'Draw is an engine-only deterministic no-input fixture, not an asserted native CPU outcome.',
                         'V157 exit is a bounded native-mesh adaptation, not complete locomotion. Prowler steps only the rear supports; turning is a stationary facing cross-dissolve.']}


def check(label, ok, evidence=None):
    assert ok, label
    report['checks'].append({'label': label, 'evidence': evidence})


def capture(name, frame, scope):
    (out / name).write_bytes(base64.b64decode(frame.pop('png').split(',')[1]))
    report['captures'].append({'file': name, 'scope': scope, 'state': frame})


HOST = '''<!doctype html><html lang="fr"><meta charset="utf-8"><title>Trials V156 review</title>
<style>body{margin:0;background:#071119;color:#deeceb;font:16px monospace}canvas{display:block;max-width:100%;height:auto}button{min-height:44px;padding:12px;margin:10px}#review[hidden]{display:none}</style>
<canvas id="review" width="720" height="620" hidden></canvas><canvas id="arena" width="1000" height="560"></canvas>
<button data-xt="pause" id="pause">Pause</button><button data-xt="resume-overlay" id="resume">Reprendre</button>
<button data-xt="skip-sequence" id="skip">Passer</button><button data-xt="taunt" id="taunt">T · Défi</button><button id="stop">Fermer</button></html>'''

AIR_EXIT_ADMISSION_JS = r"""async ({state=null,fighterIds,prepare=false})=>{
 const [D,R,Q,P,V,A,B,C,S]=await Promise.all([import('/src/xeno-trials-data-v96.js'),import('/src/xeno-trials-rig-v154.js'),
  import('/src/xeno-trials-sequences-v155.js'),import('/src/xeno-trials-pilot-sequences-v197.js'),import('/src/xeno-trials-presentation-v230.js'),
  import('/src/xeno-trials-sprite-atlas-v188.js'),import('/src/xeno-trials-sprite-atlas-v189.js'),import('/src/xeno-trials-sprite-atlas-v191.js'),import('/src/xeno-trials-scale-v110.js')]);
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),fail=reason=>({ok:false,reason});
 if(!Array.isArray(fighterIds)||fighterIds.length!==2||new Set(fighterIds).size!==2||fighterIds[1]!=='prowler')return fail('Exact selected two identities required');
 const key=fighterIds.join('::');
 if(prepare){
  const images=new Map(),bindings=new Map();
  for(const id of fighterIds){
   const definition=D.getXenoTrialsFighterV96(id),art=definition&&D.getXenoTrialsArtV96(id,null),rig=art&&R.getXenoTrialsRigV154(definition,art);
   if(!definition||!art||!rig||rig.path!==art.path||!/^[a-f0-9]{64}$/.test(rig.sourceSha256))return fail('Historical fixture source identity not admitted');
   const actor={id,variant:null,hp:1,x:0,y:0,vy:0,facing:1};
   const textures=[{path:art.path,sha256:rig.sourceSha256,width:art.sourceWidth,height:art.sourceHeight},
    ...[A.getXenoTrialsSpriteAtlasV188(actor,art),B.getXenoTrialsSpriteAtlasV189(actor,art),C.getXenoTrialsRuntimeSpriteAtlas(actor,art)].filter(Boolean).map(x=>x.texture)];
   for(const texture of textures){
    if(!texture||!/^[a-f0-9]{64}$/.test(texture.sha256))return fail('Served factory texture lacks exact source hash');
    if(bindings.has(texture.path)){if(!same(bindings.get(texture.path),texture))return fail('Conflicting native texture binding');continue;}
    const response=await fetch(texture.path,{cache:'no-store'});if(!response.ok||new URL(response.url).origin!==location.origin)return fail('Native texture is not served by the same build');
    const raw=await response.arrayBuffer(),digest=[...new Uint8Array(await crypto.subtle.digest('SHA-256',raw))].map(n=>n.toString(16).padStart(2,'0')).join('');
    if(digest!==texture.sha256)return fail('Native texture SHA mismatch');
    const image=new Image(),url=URL.createObjectURL(new Blob([raw],{type:'image/png'}));
    try{image.src=url;await image.decode();if(image.naturalWidth!==texture.width||image.naturalHeight!==texture.height)return fail('Native texture dimensions mismatch');}
    finally{URL.revokeObjectURL(url);}
    images.set(texture.path,image);bindings.set(texture.path,texture);
   }
  }
  window.__ATF_QA_NATIVE_EXIT_CACHE__??=new Map();window.__ATF_QA_NATIVE_EXIT_CACHE__.set(key,{images,bindings});
  return{ok:true,bindings:[...bindings.values()]};
 }
 const cache=window.__ATF_QA_NATIVE_EXIT_CACHE__?.get(key),match=state,images=cache?.images,result=match?.result;
 if(!cache||match.phase!=='match-over'||result?.completed!==true||!['player','opponent'].includes(result.winner)
  ||result.matchId!==match.config?.matchId||result.durationTicks!==match.tick||result.seed!==match.config.seed||result.stageId!==match.config.stageId
  ||!same(result.wins,match.wins)||match.fighters.length!==2||match.paused!==false)return fail('Native completed result, unpaused clock or constructor identity mismatch');
 for(const [index,actor]of match.fighters.entries())if(actor.side!==['player','opponent'][index]||actor.id!==fighterIds[index]||actor.variant!==null
  ||result[actor.side+'Id']!==actor.id||result[actor.side+'Variant']!==actor.variant||![actor.x,actor.y,actor.vy,actor.hp].every(Number.isFinite))return fail('Native result participant identity mismatch');
 const complete=clock=>clock&&{...clock,phase:'complete',elapsedMs:clock.durationMs,paused:false};
 let outro=P.createXenoTrialsPilotOutroV197(match,Q.createXenoTrialsOutroV155(match,false,images),false);
 outro=V.createXenoTrialsVictoryClockV230(match,outro,images,false);outro=complete(outro);
 const terminal=complete(P.createXenoTrialsPilotReturnV212(match,Q.createXenoTrialsTerminalV156(match,'outro',false,outro,images),outro,images));
 const landing=complete(Q.createXenoTrialsLandingV157(match,false,images,true));
 if(!same(match.outroV155,outro)||!same(match.terminalV156,terminal)||!same(match.landingV157,landing))return fail('Exact canonical completed verdict/return/landing clocks mismatch');
 const c=match.cameraV119;if(!c||![c.zoom,c.center,c.pixelsPerMeter].every(Number.isFinite)||c.zoom<=0||c.pixelsPerMeter!==90*c.zoom)return fail('Frozen native camera mismatch');
 // Validate the actual unpaused clocks above, then reconstruct the same
 // completed inputs used when the native exit was created.
 const expected=Q.createXenoTrialsExitV157(match,terminal&&{...terminal,paused:false},{translateX:500-c.center*c.zoom,zoom:c.zoom},false,landing&&{...landing,paused:false},images),actual=match.exitV157;
 if(!expected||!actual||actual.phase!=='playing'||actual.paused!==false||actual.skipped||actual.reducedMotion||!Number.isFinite(actual.elapsedMs)||actual.elapsedMs<0||actual.elapsedMs>=actual.durationMs)return fail('No current finite native spatial exit');
 const signed={...expected,elapsedMs:actual.elapsedMs,paused:false};if(!same(actual,signed))return fail('Exact served exit constructor or native clock mismatch');
 const selected=expected.participants.map(p=>p.fighterId),winner=match.fighters.find(f=>f.side===result.winner),loser=match.fighters.find(f=>f.side!==result.winner);
 let branch;
 // Preserve the historical two-identity branch. The only additional branch is
 // the factory's signed airborne living winner after its exact V224 landing.
 if(selected.length===2&&new Set(selected).size===2&&fighterIds.every(id=>selected.includes(id)))branch='historical-two-identity-exit';
 else if(selected.length===1&&selected[0]===winner.id&&winner.hp>0&&winner.y>0&&loser.hp===0
  &&landing?.participants.some(p=>p.side===winner.side&&p.fighterId===winner.id&&p.airAtlasPathV224)
  &&expected.participants[0].kind==='winner'&&same(expected.participants[0].fromLandingV224,{y:winner.y,vy:winner.vy}))branch='exact-airborne-winner-v224';
 else return fail('Native participant cardinality has no exact admitted historical or V224 branch');
 const views=match.fighters.map(f=>Q.getXenoTrialsExitViewV157(match,f,actual,false)).filter(Boolean);
 if(!same(match.exitViewsV157,views)||views.length!==selected.length)return fail('Exact current exit views differ from served view factory');
 for(const view of views){
  const receipts=match.rigViewsV154.filter(r=>r.side===view.side&&r.drawn&&r.exitV157?.stepped);
  if(receipts.length!==1)return fail('One actual native stepped render receipt required per admitted participant');
  const receipt=receipts[0];if(!Object.keys(view).every(k=>same(receipt.exitV157[k],view[k])))return fail('Rendered exit receipt differs from exact current native view');
  if(view.atlasPathV220){const binding=cache.bindings.get(view.atlasPathV220),atlas=receipt.spriteAtlasV189;
   if(!binding||atlas?.fighterId!==view.fighterId||atlas.path!==binding.path||atlas.sha256!==binding.sha256||atlas.kind!=='motion'||!atlas.grounded)return fail('Exact stepped atlas source identity mismatch');
   const fighter=match.fighters.find(f=>f.side===view.side&&f.id===view.fighterId),art=D.getXenoTrialsArtV96(fighter.id,fighter.variant);
   const visual={...fighter,y:0,attack:null,hitFlash:0,guard:false,stun:0};
   const metrics=S.getXenoTrialsRenderMetricsV110(fighter.id,fighter.variant,S.getXenoTrialsDisplayScaleV110(match.fighters));
   const source=B.getXenoTrialsSpriteAtlasV189(visual,art),options={metrics,x:view.x,y:view.ground,facing:view.direction,moving:true,distance:view.distance};
   const selected=source&&B.sampleXenoTrialsSpriteAtlasV189(source,visual,options);
   const layout=selected?.frame&&B.getXenoTrialsSpriteLayoutV189(source,selected.frame,metrics,{x:view.x,y:view.ground,facing:view.direction});
   if(!selected||!layout||view.turn!==1)return fail('Exact native stepped atlas sample/layout is absent');
   const expectedReceipt={side:view.side,drawn:true,animation:'drawn-sprite-atlas-v189',bounds:layout.bounds,supports:layout.supports,
    spriteAtlasV189:{fighterId:fighter.id,profileId:source.profileId,kind:source.kind,frameId:selected.frame.id,phase:selected.phase,
     path:source.texture.path,sha256:source.texture.sha256,scale:layout.scale,grounded:visual.y===0,canonExact:false,fullLocomotion:false,
     fullProne:selected.frame.id==='ko-ground',movementCoverage:source.movementCoverage,primaryAction:source.primaryAction,reducedMotion:selected.reducedMotion},
    exitV157:{...view,stepped:true,pose:null}};
   if(!same(receipt,JSON.parse(JSON.stringify(expectedReceipt))))return fail('Exact native atlas frame/phase/scale/bounds/support receipt mismatch');}
  else if(receipt.rigId!==view.rigId)return fail('Exact historical stepped rig identity mismatch');
 }
 return{ok:true,branch,expectedParticipantIds:selected,participants:expected.participants,sourceBindings:[...cache.bindings.values()],nativeClock:{matchId:actual.matchId,terminalTick:actual.terminalTick,phase:actual.phase,elapsedMs:actual.elapsedMs,durationMs:actual.durationMs},canonicalClocks:{outro,terminal,landing}};
}"""

# The installed Playwright poller does not await Promise predicates. Keep its
# predicate synchronous and serialize the existing read-only async oracle.
RESOLVED_TRUTHY_PROBE_PASS8 = r"""({namespace, expression, argument}) => {
  const s = globalThis[namespace];
  if (!s || s.cancelled) throw new Error('Missing or cancelled QA resolved probe');
  if (s.error) throw new Error(s.error);
  if (s.ready) return s.value;
  if (s.pending) return false;
  s.pending = true; s.inFlight++;
  s.maximumConcurrent = Math.max(s.maximumConcurrent, s.inFlight);
  const number = ++s.started, startedAt = performance.now();
  Promise.resolve().then(async () => {
    const oracle = (0, eval)(expression);
    return await (typeof oracle === 'function' ? oracle(argument) : oracle);
  }).then(value => {
    s.inFlight--; s.pending = false;
    if (s.cancelled) return;
    s.settled++; s.ready = Boolean(value); s.value = value;
    if (s.ready) s.truthy++; else s.falsy++;
    s.observations.push({number, startedAt, settledAt:performance.now(), truthy:s.ready,
      resolvedType:value === null ? 'null' : typeof value});
  }, error => {
    s.inFlight--; s.pending = false;
    if (!s.cancelled) s.error = String(error?.stack || error);
  });
  return false;
}"""

def wait_resolved_truthy_probe_pass8(page, expression, *, arg=None, timeout, polling, label):
    namespace = '__ATF_QA_RESOLVED_TRUTHY_PROBE_PASS8__'
    page.evaluate("""({namespace,label}) => {
      if (globalThis[namespace]) throw new Error('Concurrent QA resolved probe');
      globalThis[namespace] = {label,pending:false,ready:false,value:null,cancelled:false,
        started:0,settled:0,inFlight:0,maximumConcurrent:0,truthy:0,falsy:0,
        observations:[],error:null};
    }""", {'namespace':namespace,'label':label})
    handle = None
    try:
        handle = page.wait_for_function(RESOLVED_TRUTHY_PROBE_PASS8,
            arg={'namespace':namespace,'expression':expression,'argument':arg},
            timeout=timeout, polling=polling)
        return handle.json_value()
    finally:
        if handle is not None:
            handle.dispose()
        try:
            probe = page.evaluate("""namespace => {
              const s = globalThis[namespace];
              if (!s) return {missingProbe:true};
              s.cancelled = true;
              const copy = {label:s.label,pending:s.pending,ready:s.ready,started:s.started,settled:s.settled,
                inFlight:s.inFlight,maximumConcurrent:s.maximumConcurrent,truthy:s.truthy,falsy:s.falsy,
                observations:s.observations,error:s.error};
              delete globalThis[namespace];
              return {...copy,namespaceRemoved:!Object.hasOwn(globalThis,namespace)};
            }""", namespace)
        except Exception as cleanup_error:
            probe = {'cleanupError':str(cleanup_error)}
        report.setdefault('resolvedWaitProbes', []).append({'label':label,'timeoutMs':timeout,
            'polling':polling,'probe':probe,'method':'synchronous predicate; one serialized read-only async oracle; original resolved truthy value returned'})

with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, **({'executable_path': os.environ['ATF_CHROMIUM_EXECUTABLE']} if os.environ.get('ATF_CHROMIUM_EXECUTABLE') else {}))
    context = browser.new_context(viewport={'width': 1200, 'height': 850}, service_workers='block')
    page = context.new_page()
    page.set_default_timeout(20000)
    page.on('pageerror', lambda e: report['pageErrors'].append(str(e)))
    page.on('requestfailed', lambda r: report['requestFailures'].append({'url': r.url, 'failure': r.failure}))
    page.on('response', lambda r: report['httpErrors'].append({'url': r.url, 'status': r.status}) if r.status >= 400 else None)
    try:
        page.route(a.base.rstrip('/') + '/', lambda route: route.fulfill(status=200, content_type='text/html', body=HOST))
        page.goto(a.base.rstrip('/') + '/', wait_until='domcontentloaded')
        entries = page.evaluate('''async()=>{
          window.S=await import('/src/xeno-trials-sequences-v155.js');window.R=await import('/src/xeno-trials-rig-v154.js');window.M=await import('/src/xeno-trials-scale-v110.js');window.images=new Map();
          for(const r of R.XENO_TRIALS_RIGS_V154){const image=new Image();image.src=r.path;await image.decode();images.set(r.id,image);}
          window.review=({id,progress,facing,reduced=false,cue=null})=>{
            const s=S.XENO_TRIALS_SEQUENCES_V156.find(s=>s.id===id),r=R.XENO_TRIALS_RIGS_V154.find(r=>r.id===s.rigId),image=images.get(r.id),canvas=document.querySelector('#review'),ctx=canvas.getContext('2d');
            const height=r.fighterId==='prowler'?400:560,width=height*r.sourceWidth/r.sourceHeight,m={width,height,pivotX:.5,bottom:1};
            const native=()=>{ctx.clearRect(0,0,720,620);ctx.save();ctx.translate(360,590);ctx.scale(facing*r.sourceFacing,1);ctx.drawImage(image,-width*.5,-height,width,height);ctx.restore();};
            native();const baseline=ctx.getImageData(0,0,720,620).data;ctx.clearRect(0,0,720,620);
            const sampled=cue||{clip:s.kind,progress,elapsed:progress*s.durationMs/1000,opponentFamily:'human'};
            const frame=S.sampleXenoTrialsSequenceV155(r,sampled,reduced);
            const receipt=R.drawXenoTrialsRigV154(ctx,r,image,frame,m,360,590,facing);if(!receipt)native();
            const after=ctx.getImageData(0,0,720,620).data;let changed=0;for(let i=0;i<after.length;i+=4)if(after[i]!==baseline[i]||after[i+1]!==baseline[i+1]||after[i+2]!==baseline[i+2]||after[i+3]!==baseline[i+3])changed++;
            return{png:canvas.toDataURL('image/png'),receipt,changed,sequence:id,beat:frame.beatV155,progress:sampled.progress,facing};
          };
          window.reviewExit=({id,direction,distance})=>{
            const rig=R.XENO_TRIALS_RIGS_V154.find(r=>r.fighterId===id),image=images.get(rig.id),canvas=document.querySelector('#review'),ctx=canvas.getContext('2d');
            const native=M.getXenoTrialsRenderMetricsV110(id),height=rig.fighterId==='prowler'?400:560,width=height*rig.sourceWidth/rig.sourceHeight,m={width,height,pivotX:native.pivotX,bottom:native.bottom};
            const view={rigId:rig.id,distance,stride:id==='prowler'?20:40,footLift:id==='prowler'?2:3.2};
            const pose=R.sampleXenoTrialsExitPoseV157(rig,view,m);
            ctx.clearRect(0,0,720,620);ctx.fillStyle='#071119';ctx.fillRect(0,0,720,620);ctx.fillStyle='#8baa9b';ctx.fillRect(0,590,720,2);
            const receipt=R.drawXenoTrialsRigV154(ctx,rig,image,pose,m,360+direction*distance,590,direction);
            return{png:canvas.toDataURL('image/png'),fighterId:id,direction,distance,receipt,pose:pose?.exitPoseV157,canonExact:false,fullLocomotion:false};
          };
          window.frame=()=>({state:r.getState(),results:structuredClone(results),png:document.querySelector('#arena').toDataURL('image/png')});
          window.physical=s=>JSON.stringify({tick:s.tick,time:s.timeRemaining,result:s.result,fighters:s.fighters,events:s.events,wins:s.wins,rng:s.rng,projectiles:s.projectiles});
          return S.XENO_TRIALS_ADDED_SEQUENCES_V156.map(s=>({id:s.id,kind:s.kind}));
        }''')
        check('Prepared fixture scope: exactly20 newly admitted exact-identity definitions', len(entries) == 20)
        for seq in entries:
            for face in [-1, 1]:
                start = page.evaluate('x=>review(x)', {'id': seq['id'], 'progress': 0, 'facing': face})
                mid = page.evaluate('x=>review(x)', {'id': seq['id'], 'progress': .47, 'facing': face})
                end = page.evaluate('x=>review(x)', {'id': seq['id'], 'progress': 1, 'facing': face})
                initial_ok = start['changed'] > 50 if seq['kind'] == 'outro' else start['changed'] == 0
                check(seq['id'] + '/' + str(face) + ': prepared keyed movement and neutral endpoint', initial_ok and mid['changed'] > 50 and bool(mid['receipt']) and end['changed'] == 0)
                if face == 1:
                    capture(seq['id'].replace('::', '-') + '.png', mid, 'Prepared sequence render fixture; not a gameplay event')
            reduced = page.evaluate('x=>review(x)', {'id': seq['id'], 'progress': .47, 'facing': 1, 'reduced': True})
            check(seq['id'] + ': reduced fixture restores exact native pixels', reduced['changed'] == 0 and reduced['receipt'] is None)

        for rig_id in ['prowler', 'dd-darwin-era-cultist', 'import-game-dd-wy-commando', 'import-game-dd-guardian']:
            stride = 20 if rig_id == 'prowler' else 40
            for direction in [-1, 1]:
                for beat, fraction in [('stance', .12), ('swing', .4)]:
                    stepped = page.evaluate('x=>reviewExit(x)', {'id': rig_id, 'direction': direction, 'distance': stride * fraction})
                    check(rig_id + '/' + str(direction) + '/' + beat + ': exact native mesh draws bounded exit step', bool(stepped['receipt']) and stepped['receipt']['clip'] == 'spatial-exit-v157' and stepped['pose']['bodyDrop'] <= 1.51)
                    capture('fixture-exit-v157-' + rig_id + '-' + str(direction) + '-' + beat + '.png', stepped, 'Prepared exact-source V157 exit render fixture; not a combat outcome or full locomotion certification')

        ready = page.evaluate('''async()=>{
          const {createXenoTrialsRuntimeV96}=await import('/src/xeno-trials-runtime-v96.js');window.results=[];window.firstTerminalPhysical=null;
          window.r=createXenoTrialsRuntimeV96({canvas:document.querySelector('#arena'),config:{playerId:'dd-darwin-era-cultist',opponentId:'prowler',seed:155,difficulty:'hard',rulesV119:{initialHp:1},roundSeconds:30},
            onState:s=>{if(s.phase==='match-over'&&!firstTerminalPhysical)firstTerminalPhysical=physical(s);},onResult:x=>results.push(structuredClone(x))});
          for(const [id,method] of [['pause','pause'],['resume','resume'],['skip','skipSequence'],['taunt','taunt'],['stop','stop']])document.querySelector('#'+id).onclick=()=>r[method]();
          return await r.start();
        }''')
        check('Native controller scope: ordinary1HP ticket starts with real source images', ready)
        rival = page.wait_for_function("()=>r.getState().rigViewsV154.some(v=>v.sequenceIdV156?.endsWith('::intro-rival'))?frame():null", polling='raf').json_value()
        check('Native responding rig uses the actual opponent introduction', rival['state']['presentation']['fighterSlot'] == 0 and rival['state']['tick'] == 0)
        capture('native-intro-rival-v156.png', rival, 'Native CPU controller initial introduction; PNG and state captured in one browser task')
        page.locator('#skip').click()
        page.locator('#skip').click()
        check('Skipping both entries preserves the mandatory countdown', page.evaluate("()=>r.getState().presentation.phase==='countdown'&&r.getState().tick===0"))
        page.wait_for_function('()=>r.getState().canTauntV156', polling='raf')
        page.locator('#arena').focus()
        page.keyboard.press('KeyT')
        challenged = page.wait_for_function("()=>{const s=r.getState();return s.tauntV156?.phase==='playing'&&s.tauntV156.elapsedMs>=100&&s.rigViewsV154.some(v=>v.sequenceIdV156?.endsWith('::taunt'))?frame():null}", polling='raf').json_value()
        check('Real keyboardT drives the admitted player sequence while combat ticks continue', challenged['state']['tick'] > 0 and challenged['state']['tauntV156']['elapsedMs'] >= 100)
        capture('native-taunt-keyboard-v156.png', challenged, 'Native keyboard commandT; combat remains active')
        page.keyboard.press('KeyP')
        paused = page.evaluate('()=>frame()')
        check('Keyboard pause occurs during the real taunt', paused['state']['paused'] and paused['state']['tauntV156']['phase'] == 'playing')
        frozen = paused['state']
        capture('native-taunt-paused-v156.png', paused, 'Native keyboardP duringT; one-task PNG/state receipt')
        page.wait_for_timeout(250)
        check('Pause freezes both physical combat and the independent taunt clock', page.evaluate('()=>r.getState()') == frozen)
        page.keyboard.press('KeyP')
        page.emulate_media(reduced_motion='reduce')
        page.wait_for_function("()=>r.getState().tauntV156?.reducedMotion&&r.getState().tauntV156.phase==='complete'", polling='raf')
        reduced = page.evaluate('()=>frame()')
        check('Live reduced-motion preference ends the taunt without stopping active combat', reduced['state']['phase'] == 'active' and not any(v.get('sequenceIdV156', '').endswith('::taunt') for v in reduced['state']['rigViewsV154']))
        capture('native-taunt-reduced-v156.png', reduced, 'Native browser reduced-motion preference; no pose injection')
        page.emulate_media(reduced_motion='no-preference')
        check('Restoring motion does not resurrect the completed taunt', page.evaluate("()=>r.getState().tauntV156.phase==='complete'"))
        page.wait_for_function('()=>r.getState().canTauntV156', polling='raf')
        page.locator('#taunt').click()
        check('The explicit button invokes the same real presentation command', page.evaluate("()=>r.getState().tauntV156.phase==='playing'"))
        page.locator('#arena').focus()
        page.keyboard.down('ArrowRight')
        cancelled = page.wait_for_function("()=>r.getState().tauntV156?.phase==='cancelled'?frame():null", polling='raf').json_value()
        page.keyboard.up('ArrowRight')
        check('A real movement press cancels the visual challenge', cancelled['state']['tauntV156']['phase'] == 'cancelled' and cancelled['state']['fighters'][0]['previousInput']['right'])
        capture('native-taunt-movement-cancel-v156.png', cancelled, 'Native ArrowRight cancelsT; no actor displacement injection')
        rematch = page.wait_for_function("()=>r.getState().rigViewsV154.some(v=>v.sequenceIdV156?.endsWith('::rematch'))?frame():null", polling='raf', timeout=60000).json_value()
        check('A real completed round resets the engine then presents the next-round countdown', rematch['state']['round'] >= 2 and rematch['state']['presentation']['phase'] == 'countdown')
        capture('native-rematch-v156.png', rematch, 'Actual CPU round outcome and engine-owned next round')
        exit_frame = page.wait_for_function("()=>{const s=r.getState();return s.terminalV156?.kind==='outro'&&s.terminalV156.phase==='playing'&&s.terminalV156.elapsedMs>=60&&s.rigViewsV154.some(v=>v.sequenceIdV156?.endsWith('::outro'))?frame():null}", polling='raf', timeout=60000).json_value()
        check('The native terminal exit follows a delivered result without changing the completed engine', len(exit_frame['results']) == 1 and page.evaluate('()=>physical(r.getState())===firstTerminalPhysical'))
        capture('native-outro-v156.png', exit_frame, 'Actual CPU final result; short exit observed atomically from state and canvas')
        spatial = page.wait_for_function("()=>{const s=r.getState();return s.exitV157?.phase==='playing'&&s.exitViewsV157.some(v=>v.distance>20)&&s.rigViewsV154.some(v=>v.exitV157?.stepped)?frame():null}", polling='raf', timeout=30000).json_value()
        check('V157 native CPU result leads to real render travel with fixed engine coordinates and a single result', len(spatial['results']) == 1 and page.evaluate('()=>physical(r.getState())===firstTerminalPhysical') and any(abs(v['x'] - v['startX']) > 20 for v in spatial['state']['exitViewsV157']))
        capture('native-spatial-exit-v157.png', spatial, 'Native CPU result; detached render travel; no actor, HP, outcome or RNG write')
        page.locator('#arena').focus()
        page.keyboard.press('KeyP')
        paused_exit = page.evaluate('()=>frame()')
        frozen_exit = paused_exit['state']
        check('Native P pauses the actual spatial exit', frozen_exit['paused'] and frozen_exit['exitV157']['phase'] == 'playing')
        capture('native-spatial-exit-paused-v157.png', paused_exit, 'Native keyboard pause during real render travel')
        page.wait_for_timeout(250)
        check('Paused native exit retains the exact camera, support coordinates, engine and result', page.evaluate('()=>r.getState()') == frozen_exit)
        page.keyboard.press('KeyP')
        page.wait_for_function("()=>r.getState().exitV157?.phase==='complete'", polling='raf', timeout=30000)
        ended = page.evaluate('()=>r.getState()')
        check('All admitted native participants reach offscreen and leave no standing rendered sprite', all(not v['visible'] for v in ended['exitViewsV157']) and not ended['rigViewsV154'])
        end_capture = page.evaluate('()=>frame()')
        capture('native-spatial-exit-complete-v157.png', end_capture, 'Native finite exit endpoint; empty arena and one engine-owned verdict')
        page.wait_for_timeout(250)
        check('Finite exit stops all further frames and cannot emit a second result', page.evaluate('()=>r.getState()') == ended and page.evaluate('()=>results.length===1&&r.resume()===false&&physical(r.getState())===firstTerminalPhysical'))
        page.locator('#stop').click()
        check('Closing clears taunt, terminal presentation and rendered receipts', page.evaluate('()=>r.getState().tauntV156===null&&r.getState().terminalV156===null&&r.getState().exitV157===null&&r.getState().rigViewsV154.length===0'))

        # Separate native CPU ticket: seed20 naturally finishes with the
        # Prowler airborne on each tested frame cadence. No HP, y/vy, result,
        # participant or RNG injection is used. RAF remains the browser clock.
        air_source_binding = page.evaluate(AIR_EXIT_ADMISSION_JS, {'fighterIds': ['dd-darwin-era-cultist', 'prowler'], 'prepare': True})
        check('Separate airborne ticket has exact current native source bindings before start', air_source_binding['ok'])
        native_air_started = page.evaluate('''async()=>{
          const {createXenoTrialsRuntimeV96}=await import('/src/xeno-trials-runtime-v96.js');
          window.results=[];window.nativeLandingAdmission=null;window.nativeLandingSettled=null;window.firstTerminalPhysical=null;
          window.r=createXenoTrialsRuntimeV96({canvas:document.querySelector('#arena'),config:{playerId:'dd-darwin-era-cultist',opponentId:'prowler',seed:20,difficulty:'hard',rulesV119:{initialHp:1},roundSeconds:30},
            onState:s=>{
              if(s.phase==='match-over'&&!firstTerminalPhysical)firstTerminalPhysical=physical(s);
              if(s.landingV157?.phase==='playing'&&!nativeLandingAdmission)nativeLandingAdmission=frame();
              if(s.landingV157?.phase==='complete'&&!nativeLandingSettled)nativeLandingSettled=frame();
            },onResult:x=>results.push(structuredClone(x))});
          return await r.start();
        }''')
        check('Separate native seed20 ticket starts on real source images and browser RAF', native_air_started)
        page.locator('#skip').click()
        page.locator('#skip').click()
        admitted_air = page.wait_for_function('()=>nativeLandingAdmission', polling='raf', timeout=60000).json_value()
        air_state = admitted_air['state']
        air_fighters = [f for f in air_state['fighters'] if f['y'] > 0]
        check('Native CPU really delivers an airborne verdict and creates landingV157 immediately', len(air_fighters) == 1 and air_fighters[0]['id'] == 'prowler' and air_state['landingV157']['elapsedMs'] == 0)
        landing_view = air_state['landingViewsV157'][0]
        check('First landing frame preserves the actual terminal height and the historical grounded-only participants', abs(landing_view['renderY'] - air_fighters[0]['y']) < 1e-6 and abs(landing_view['ground'] - (450 - air_fighters[0]['y'])) < 1e-6 and all(p['side'] != air_fighters[0]['side'] for p in air_state['outroV155']['participants']))
        capture('native-cpu-airborne-admission-v157.png', admitted_air, 'Actual native CPU seed20 verdict; first render frame retains terminal y; no rewritten actors or clock')
        landed_air = page.wait_for_function('()=>nativeLandingSettled', polling='raf', timeout=15000).json_value()
        check('Native render landing completes within600ms at the ground while physical y/vy remain airborne', landed_air['state']['landingV157']['durationMs'] <= 600 and all(v['renderY'] == 0 and v['ground'] == 450 for v in landed_air['state']['landingViewsV157']) and page.evaluate('()=>physical(r.getState())===firstTerminalPhysical'))
        capture('native-cpu-airborne-landed-v157.png', landed_air, 'Actual native CPU outcome after bounded render-only landing; raw engine y/vy remain terminal values')
        air_exit = wait_resolved_truthy_probe_pass8(page, 'async()=>{const admit=('+AIR_EXIT_ADMISSION_JS+');return (await admit({state:r.getState(),fighterIds:["dd-darwin-era-cultist","prowler"]})).ok?frame():null}', polling='raf', timeout=15000, label='exact native airborne spatial exit')
        air_admission = page.evaluate(AIR_EXIT_ADMISSION_JS, {'state': air_exit['state'], 'fighterIds': ['dd-darwin-era-cultist', 'prowler']})
        historical_pair = len(air_exit['state']['exitV157']['participants']) == 2
        check('Every exactly admitted CPU finalist enters the V157 spatial exit after the airborne plate settles', air_admission['ok'] and (historical_pair or air_admission['branch'] == 'exact-airborne-winner-v224') and len(air_exit['results']) == 1 and page.evaluate('()=>physical(r.getState())===firstTerminalPhysical'))
        report['nativeAirExitAdmission'] = air_admission
        capture('native-cpu-airborne-exit-admitted-v157.png', air_exit, 'Exact factory-admitted native CPU spatial exit participants after real landing; no fake historical participant or terminal')
        page.wait_for_function("()=>r.getState().exitV157?.phase==='complete'", polling='raf', timeout=30000)
        check('Native airborne verdict still ends with no remaining rig and a single result', page.evaluate('()=>results.length===1&&r.getState().rigViewsV154.length===0&&physical(r.getState())===firstTerminalPhysical'))
        page.locator('#stop').click()
        check('Closing the airborne ticket also clears the separate landing owner', page.evaluate('()=>r.getState().landingV157===null&&r.getState().landingViewsV157.length===0'))

        draws = page.evaluate('''async()=>{
          const E=await import('/src/xeno-trials-engine-v96.js');
          const m=E.createXenoTrialsMatchV96({playerId:'dd-darwin-era-cultist',opponentId:'prowler',introSeconds:0,roundSeconds:15,roundsToWin:1,holdRoundTransition:true,seed:156});
          const observations=[];let roundFrame=null;
          for(let round=1;round<=3;round++){
            for(let i=0;i<2000&&m.phase==='active';i++)E.stepXenoTrialsMatchV96(m,.1,{},{});
            observations.push({round:m.round,phase:m.phase,winner:m.roundWinner,reason:m.roundReason,wins:{...m.wins},tick:m.tick});
            if(m.phase==='round-over'){
              E.stepXenoTrialsMatchV96(m,.4,{},{});
              if(!roundFrame){const r=R.XENO_TRIALS_RIGS_V154.find(r=>r.fighterId===m.fighters[0].id),cue=S.getXenoTrialsSequenceCueV156(r,m,m.fighters[0],null);roundFrame={...review({id:r.fighterId+'::draw',facing:1,cue}),engine:E.getXenoTrialsSnapshotV96(m)};}
              if(!E.nextXenoTrialsRoundV96(m))throw new Error('Real drawn round failed to reset');
            }
          }
          if(m.phase!=='match-over'||m.result?.winner!=='draw')throw new Error('No natural engine-only draw');
          const before=JSON.stringify(m);let t=S.createXenoTrialsTerminalV156(m,'draw');t=S.advanceXenoTrialsOutroV155(t,100);t=S.advanceXenoTrialsOutroV155(t,100);
          const r=R.XENO_TRIALS_RIGS_V154.find(r=>r.fighterId===m.fighters[0].id),cue=S.getXenoTrialsSequenceCueV156(r,m,m.fighters[0],null,t);
          const terminalFrame={...review({id:r.fighterId+'::draw',facing:1,cue}),engine:E.getXenoTrialsSnapshotV96(m),terminal:t};
          return{observations,roundFrame,terminalFrame,physicalUnchanged:JSON.stringify(m)===before};
        }''')
        check('Declared engine-only fixture yields three real time-limit draws with no winner points', len(draws['observations']) == 3 and all(v['winner'] == 'draw' and v['reason'] == 'time' and v['wins'] == {'player': 0, 'opponent': 0} for v in draws['observations']))
        check('Engine-only round draw actually selects the draw sequence', bool(draws['roundFrame']['receipt']) and draws['roundFrame']['receipt']['clip'] == 'draw')
        capture('fixture-engine-round-draw-v156.png', draws['roundFrame'], 'Declared deterministic engine-only fixture: neutral inputs for both sides; no CPU/menu journey')
        check('Engine-only terminal recovery preserves the true completed draw and all physical data', draws['physicalUnchanged'] and bool(draws['terminalFrame']['receipt']) and draws['terminalFrame']['engine']['result']['winner'] == 'draw')
        capture('fixture-engine-terminal-draw-v156.png', draws['terminalFrame'], 'Declared engine-only final draw; unchanged engine sampled into the presentation renderer')
        check('No browser exception, failed request or HTTP error', not (report['pageErrors'] or report['requestFailures'] or report['httpErrors']))
        report['status'] = 'passed'
    except Exception as e:
        report['status'] = 'failed'
        report['error'] = str(e)
        try:
            report['failureState'] = page.evaluate('()=>window.r?.getState()')
            page.screenshot(path=str(out / 'failure.png'))
        except Exception:
            pass
    finally:
        (out / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
        browser.close()
print(json.dumps({'status': report['status'], 'checks': len(report['checks']), 'report': str(out / 'report.json')}))
raise SystemExit(0 if report['status'] == 'passed' else 1)
