"""Six prepared native-texture comparisons, then three real CPU receptions with the V163 atlas deliberately unavailable.
No actor/HP/position/attack/result/RNG field is injected. The public pause API
freezes the first observed receipt for inspection; browser RAF is unchanged.
This isolated host bypasses unlock menus and proves no canonical or full pin art.
"""
import argparse, base64, hashlib, json, os
from pathlib import Path
from playwright.sync_api import sync_playwright
p = argparse.ArgumentParser()
p.add_argument('--base', default=os.environ.get('ATF_BASE_URL', 'http://127.0.0.1:4173'))
p.add_argument('--output', type=Path, required=True)
p.add_argument('--fixtures-only', action='store_true')
a = p.parse_args()
out = a.output.resolve()
repo = Path(__file__).resolve().parents[1]
if out == repo or repo in out.parents:
    raise SystemExit('Evidence must be outside the repository')
out.mkdir(parents=True, exist_ok=True)
report = {'status': 'running', 'checks': [], 'captures': [], 'pageErrors': [], 'requestFailures': [], 'httpErrors': [],
          'scope': 'Six explicit before/after render fixtures on the three exact native sources, four reception beats, both facings; then three native CPU contacts and guard escapes on real browser RAF.',
          'limits': ['Original simulation choreography; no canonical timings or frame1:1 approval.',
                     'No full prone body, floor pin, new painted frame, or substitute identity.',
                     'Isolated controller host bypasses menus/unlocks/rewards; not human gameplay QA.',
                     'V163 atlas decode is deliberately rejected locally: this is the supported historical fallback, not the new full pin validation.',
                     'The public pause API freezes the first real reception and the settled hold; no scheduler or engine field is rewritten.']}
def check(label, ok, evidence=None):
    assert ok, label
    report['checks'].append({'label': label, 'evidence': evidence})
def capture(name, value, scope):
    image = base64.b64decode(value.pop('png').split(',')[1])
    (out / name).write_bytes(image)
    report['captures'].append({'file': name, 'sha256': hashlib.sha256(image).hexdigest(), 'scope': scope, 'data': value})
REDUCED_RECEPTION_CAPTURE = '''()=>{
  const before=r.getState(),hold=before.grappleV153;
  const age=hold?before.tick-hold.bornTick:null;
  const player=before.fighters.find(f=>f.side==='player');
  const reception=before.rigViewsV154.find(v=>v.side==='player')?.captureReceptionV158;
  if(!before.paused||!hold||hold.target!=='player'||!player||!(age>0&&age<43)||!reception
    ||Math.abs(reception.seconds-age/120)>1e-7)throw Error('Reduced-motion reception window missed');
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)throw Error('Reduced-motion preference is not active');
  // Public APIs only. One synchronous task prevents RAF from advancing between
  // the observed reception, pause's render(), and the captured framebuffer.
  if(!r.resume()||!r.pause())throw Error('Reduced-motion atomic public pause failed');
  const after=r.getState();
  if(!after.paused||after.tick!==before.tick||after.grappleV153?.id!==hold.id
    ||after.grappleV153?.bornTick!==hold.bornTick||!after.fighters.some(f=>f.side==='player'&&f.id===player.id)
    ||after.rigViewsV154.some(v=>v.captureReceptionV158))throw Error('Reduced-motion reception did not redraw at the same native tick');
  // Reduced native art uses the static draw fallback and legitimately emits
  // no rig receipt; continuity belongs to the physical fighter and hold.
  return{...frame(),reducedMotionObservationV158:{beforeTick:before.tick,grappleId:hold.id,bornTick:hold.bornTick,
    fighterId:player.id,grappleAgeTicks:age,mediaMatches:true,publicApis:['resume','pause']}};
}'''
HOST = '''<!doctype html><html lang="fr"><meta charset="utf-8"><title>V158 native reception review</title>
<style>body{margin:0;background:#071119;color:#dcebe9;font:16px monospace}canvas{display:block;max-width:100%;height:auto}button{padding:14px;margin:10px;min-height:44px}</style>
<canvas id="review" width="2240" height="1280"></canvas><canvas id="arena" width="1000" height="560"></canvas><button id="stop">Fermer</button></html>'''
with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, **({'executable_path': os.environ['ATF_CHROMIUM_EXECUTABLE']} if os.environ.get('ATF_CHROMIUM_EXECUTABLE') else {}))
    context = browser.new_context(viewport={'width': 2240, 'height': 1000}, service_workers='block')
    page = context.new_page()
    page.set_default_timeout(20000)
    page.on('pageerror', lambda e: report['pageErrors'].append(str(e)))
    page.on('requestfailed', lambda r: report['requestFailures'].append({'url': r.url, 'failure': r.failure}))
    page.on('response', lambda r: report['httpErrors'].append({'url': r.url, 'status': r.status}) if r.status >= 400 else None)
    try:
        page.route(a.base.rstrip('/') + '/', lambda route: route.fulfill(status=200, content_type='text/html', body=HOST))
        page.goto(a.base.rstrip('/') + '/', wait_until='domcontentloaded')
        targets = page.evaluate('''async()=>{
          window.R=await import('/src/xeno-trials-rig-v154.js');window.M=await import('/src/xeno-trials-scale-v110.js');window.C=await import('/src/xeno-trials-capture-reception-v158.js');window.sources=new Map();
          for(const r of R.XENO_TRIALS_RIGS_V154){const image=new Image();image.src=r.path;await image.decode();sources.set(r.id,image);}
          window.reviewReception=({id,facing})=>{
            const r=R.XENO_TRIALS_RIGS_V154.find(r=>r.fighterId===id),image=sources.get(r.id),canvas=document.querySelector('#review'),ctx=canvas.getContext('2d'),native=M.getXenoTrialsRenderMetricsV110(id);
            const height=540,width=height*r.sourceWidth/r.sourceHeight,metrics={width,height,pivotX:native.pivotX,bottom:native.bottom};
            ctx.fillStyle='#071119';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.font='17px monospace';const frames=[];
            for(const [index,seconds]of [.025,.095,.19,.295].entries()){
              const x=280+index*560,cue={clip:'restraint',elapsed:seconds,progress:0,role:'captive',contactDirectionV158:1,facingV158:facing};
              const samples=[R.sampleXenoTrialsRigV154(r,{...cue,contactDirectionV158:undefined}),R.sampleXenoTrialsRigV154(r,cue)];
              const pixels=[],receipts=[];
              for(const [row,frame]of samples.entries()){
                const y=615+row*625;ctx.fillStyle='#8faaa1';ctx.fillRect(x-270,y,540,2);ctx.fillStyle='#dbece7';ctx.fillText((row?'Réception V158 · ':'Base V156 · ')+C.XENO_TRIALS_CAPTURE_RECEPTION_V158.phases[index].id,x-270,row?665:40);
                receipts.push(R.drawXenoTrialsRigV154(ctx,r,image,frame,metrics,x,y,facing));
                pixels.push(ctx.getImageData(index*560,row*625+70,560,550).data);
              }
              let changed=0;for(let i=0;i<pixels[0].length;i+=4)if(pixels[0][i]!==pixels[1][i]||pixels[0][i+1]!==pixels[1][i+1]||pixels[0][i+2]!==pixels[1][i+2]||pixels[0][i+3]!==pixels[1][i+3])changed++;
              frames.push({seconds,phase:samples[1].captureReceptionV158?.phase,changed,baseline:receipts[0],reception:receipts[1]});
            }
            return{fighterId:id,facing,sourcePath:r.path,sourceSha256:r.sourceSha256,frames,png:canvas.toDataURL('image/png')};
          };
          window.frame=()=>({state:r.getState(),png:document.querySelector('#arena').toDataURL('image/png')});
          return C.XENO_TRIALS_CAPTURE_RECEPTION_V158.targets;
        }''')
        check('Exactly the three original target identities and task IDs are admitted', len(targets) == 3 and sorted(t['taskId'] for t in targets) == ['ART153-10', 'ART153-17', 'ART153-24'])
        source_hashes = {}
        for t in targets:
            for facing in [-1, 1]:
                fixture = page.evaluate('x=>reviewReception(x)', {'id': t['fighterId'], 'facing': facing})
                source_hashes[t['fighterId']] = fixture['sourceSha256']
                check(t['fighterId'] + '/' + str(facing) + ': four actual before/after textured beats draw', [v['phase'] for v in fixture['frames']] == ['prise', 'absorption', 'appuis', 'raccord'] and all(v['reception'] and v['reception']['captureReceptionV158']['taskId'] == t['taskId'] for v in fixture['frames']))
                check(t['fighterId'] + '/' + str(facing) + ': every prepared beat changes visible native pixels', all(v['changed'] > 50 for v in fixture['frames']), [v['changed'] for v in fixture['frames']])
                capture(t['fighterId'] + '-comparison-' + str(facing) + '.png', fixture, 'Explicit render fixture: same native image, camera and source hashes; four base-V156/reception-V158 comparisons. Not a claimed gameplay contact.')
        for index, t in enumerate([] if a.fixtures_only else targets):
            started = page.evaluate('''async id=>{
              const {createXenoTrialsRuntimeV96}=await import('/src/xeno-trials-runtime-v96.js');window.receipts={};window.results=[];
              window.r=createXenoTrialsRuntimeV96({canvas:document.querySelector('#arena'),loadImage:async path=>{if(path.includes('/trials-v163/'))throw Error('Declared legacy fallback: V163 atlas deliberately unavailable');const image=new Image();image.src=path;await image.decode();return image;},config:{playerId:id,opponentId:'prowler',seed:1,difficulty:'hard',roundSeconds:120},onResult:result=>results.push(structuredClone(result))});
              // onState is a throttled HUD notification. Observe each presented
              // canvas directly during the 0.36 s reception, including renders
              // between notifications. No frame or simulation clock is replaced.
              let raf;
              function observe(){
                const s=r.getState(),v=s.rigViewsV154.find(v=>v.side==='player');
                if(!s.paused&&s.grappleV153&&v?.captureReceptionV158&&!receipts.reception){
                  receipts.reception=frame();
                  r.pause();
                }
                const observedHold=receipts.reception?.state.grappleV153;
                if(!s.paused&&observedHold&&s.grappleV153?.id===observedHold.id
                  &&s.tick-observedHold.bornTick>=48&&!receipts.settled){
                  receipts.settled=frame();
                  r.pause();
                }
                const releaseEnd=[...(s.events||[])].reverse().find(e=>e.type==='grapple-end-v153'&&[e.side,e.attacker].includes('player'));
                if(v?.clip==='release'&&!receipts.release&&observedHold?.target==='player'
                  &&Number.isSafeInteger(observedHold.id)&&Number.isSafeInteger(observedHold.bornTick)
                  &&releaseEnd?.grappleId===observedHold.id&&releaseEnd.reason==='escaped'&&releaseEnd.side==='player'
                  &&releaseEnd.attacker===observedHold.attacker&&releaseEnd.tick>=observedHold.bornTick&&releaseEnd.tick<=s.tick
                  &&s.fighters[0].side==='player'&&s.fighters[0].id===id&&s.fighters[0].stats.grappleEscapesV153===1&&!s.grappleV153){
                  receipts.release={...frame(),guardEscapeV153:{holdId:observedHold.id,bornTick:observedHold.bornTick,fighterId:id,event:{...releaseEnd}}};
                }
                if(!receipts.release&&!s.result)raf=requestAnimationFrame(observe);
              }
              document.querySelector('#stop').onclick=()=>{cancelAnimationFrame(raf);r.stop();};
              const ready=await r.start();
              if(ready)raf=requestAnimationFrame(observe);
              return ready;
            }''', t['fighterId'])
            check(t['fighterId'] + ': real CPU controller starts with ordinary health and source images', started)
            first = page.wait_for_function('()=>receipts.reception', polling='raf', timeout=60000).json_value()
            state = first['state']
            view = next(v for v in state['rigViewsV154'] if v['side'] == 'player')
            check(t['fighterId'] + ': actual CPU contact drives the original reception through the real grapple age', bool(state.get('grappleV153')) and abs(view['captureReceptionV158']['seconds'] - (state['tick'] - state['grappleV153']['bornTick']) / 120) < 1e-7 and view['sourceSha256'] == source_hashes[t['fighterId']] and view['captureReceptionV158']['taskId'] == t['taskId'])
            capture(t['fighterId'] + '-native-reception.png', first, 'Actual CPU contact, native browser RAF, ordinary health; public pause API called after this already-rendered receipt.')
            frozen = page.evaluate('()=>r.getState()')
            page.wait_for_timeout(200)
            check(t['fighterId'] + ': pause freezes the reception mesh, joints and authoritative match', frozen['paused'] and page.evaluate('()=>r.getState()') == frozen)
            if index == 0:
                page.emulate_media(reduced_motion='reduce')
                page.locator('#arena').focus()
                reduced = page.evaluate(REDUCED_RECEPTION_CAPTURE)
                rs, observation = reduced['state'], reduced['reducedMotionObservationV158']
                rh = rs.get('grappleV153')
                check('Live reduced motion keeps the real hold while removing reception deformation before reception expiry',
                      rs['paused'] and bool(rh) and 0 < rs['tick'] - rh['bornTick'] < 43
                      and rs['tick'] == observation['beforeTick'] and rh['id'] == observation['grappleId']
                      and rh['bornTick'] == observation['bornTick'] and observation['mediaMatches']
                      and any(f['side'] == 'player' and f['id'] == observation['fighterId'] for f in rs['fighters'])
                      and not any(v.get('captureReceptionV158') for v in rs['rigViewsV154']), observation)
                capture('native-reception-reduced-motion.png', reduced, 'Actual browser motion preference, same native hold and tick before reception expiry; public resume/pause APIs synchronously redraw and capture. No actor, result, position, HP or clock rewrite.')
                page.emulate_media(reduced_motion='no-preference')
            page.locator('#arena').focus()
            page.keyboard.press('KeyP')
            settled = page.wait_for_function('()=>receipts.settled', polling='raf').json_value()
            assert page.evaluate('()=>r.getState().paused')
            assert settled['state']['grappleV153']['id'] == state['grappleV153']['id']
            assert settled['state']['tick'] - state['grappleV153']['bornTick'] >= 48
            check(t['fighterId'] + ': finite reception joins the existing supported hold without a lingering clip', not any(v.get('captureReceptionV158') for v in settled['state']['rigViewsV154']) and any(v.get('restraintPoseV156') for v in settled['state']['rigViewsV154']))
            capture(t['fighterId'] + '-native-settled-hold.png', settled, 'Native contact beyond the finite reception; unchanged V156 hold.')
            page.keyboard.press('KeyP')
            page.keyboard.down('KeyS')
            page.wait_for_function('()=>Boolean(receipts.release)&&r.getState().fighters[0].stats.grappleEscapesV153===1', polling='raf')
            page.keyboard.up('KeyS')
            release = page.evaluate('()=>receipts.release')
            guard_receipt = release['guardEscapeV153']
            check(t['fighterId'] + ': ordinary guard escape drives the native release once', release['state']['fighters'][0]['stats']['grappleEscapesV153'] == 1 and not release['state'].get('grappleV153')
                  and release['state']['fighters'][0]['id'] == t['fighterId'] and guard_receipt['fighterId'] == t['fighterId']
                  and guard_receipt['holdId'] == state['grappleV153']['id'] and guard_receipt['bornTick'] == state['grappleV153']['bornTick']
                  and guard_receipt['event']['grappleId'] == guard_receipt['holdId'] and guard_receipt['event']['reason'] == 'escaped'
                  and guard_receipt['event']['side'] == 'player' and guard_receipt['event']['attacker'] == state['grappleV153']['attacker']
                  and guard_receipt['bornTick'] <= guard_receipt['event']['tick'] <= release['state']['tick']
                  and guard_receipt['event'] in release['state']['events']
                  and any(v['side'] == 'player' and v.get('clip') == 'release' and v['sourceSha256'] == source_hashes[t['fighterId']] for v in release['state']['rigViewsV154']))
            capture(t['fighterId'] + '-native-release.png', release, 'Actual guard escape; no synthetic result or capture event.')
            page.locator('#stop').click()
            stopped = page.evaluate('()=>r.getState()')
            page.wait_for_timeout(100)
            check(t['fighterId'] + ': stop clears receipts and cannot leave a reception running', not stopped['rigViewsV154'] and page.evaluate('()=>r.getState()') == stopped)
        check('No browser exception, failed request or HTTP error', not (report['pageErrors'] or report['requestFailures'] or report['httpErrors']))
        report['status'] = 'passed'
    except Exception as error:
        report['status'] = 'failed'
        report['error'] = str(error)
        try:
            report['failureState'] = page.evaluate('()=>window.r?.getState()')
            page.screenshot(path=str(out / 'failure.png'))
        except Exception:
            pass
    finally:
        (out / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
        browser.close()
print(json.dumps({'status': report['status'], 'checks': len(report['checks']), 'captures': len(report['captures']), 'report': str(out / 'report.json')}))
raise SystemExit(0 if report['status'] == 'passed' else 1)
