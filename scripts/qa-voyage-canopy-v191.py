"""Voyage canopy QA: source renderer fixtures, then native pod journeys.

The first 148 checks use a private source fixture server; only the final
12 journey checks use --base. Fixture screenshots are not native campaign scenes.

The optional baseline is an immutable externally supplied old voyage module.
Fixture canvases set declared times/progress; the native page uses real D/E,
Space/Escape, menu and reload inputs, with one disclosed initial profile.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = '/assets/story/voyage-v190/cryopod-base.png'
CANOPY = '/assets/story/voyage-v191/cryopod-canopy-rim.png'
SHIP = '/assets/openai/ui/title/v79/orbitals/orbitals-01-tantalus-transport.png'
CRYO = '/assets/openai/hub/rooms/command-cryo.png'
sha = lambda blob: hashlib.sha256(blob).hexdigest()
PATHS = ['src/voyage-art-v190.js', 'src/voyage-cinematics-v188.js', 'src/story-cinematics-v188.js',
         'scripts/qa-voyage-canopy-v191.py', BASE[1:], SHIP[1:], CRYO[1:],
         'src/voyage-canopy-art-v191.js', CANOPY[1:]]

HTML = '''<!doctype html><meta charset="utf-8"><title>Voyage art fixture</title>
<style>body{margin:0;background:#081015;color:#dbe8df;font:16px sans-serif}button{padding:18px}canvas{display:block;width:100%;height:auto}#pair{display:none}</style>
<button id="full">Native full sequence</button><button id="short">Native short sequence</button>
<div id="pair"><canvas id="old" width="1280" height="720"></canvas><canvas id="new" width="1280" height="720"></canvas><canvas id="loaded" width="1280" height="720"></canvas></div>
<script type="module" src="/fixture.mjs"></script>'''

JS = r'''import {drawVoyageShotV188 as current} from '/src/voyage-cinematics-v188.js';
import {drawVoyageShotV188 as original} from '/baseline/voyage-cinematics-v188.js';
import {CinematicPlayerV188} from '/src/story-cinematics-v188.js';
import {WORLDS} from '/src/content-core-v50.js';
const CANOPY='/assets/story/voyage-v191/cryopod-canopy-rim.png',BASE='/assets/story/voyage-v190/cryopod-base.png',SHIP='/assets/openai/ui/title/v79/orbitals/orbitals-01-tantalus-transport.png',CRYO='/assets/openai/hub/rooms/command-cryo.png';
const mode=new URL(location.href).searchParams.get('mode'),cache={},requests=[];window.requests=requests;
class TrackedImage extends Image {set src(value){requests.push(value);super.src=value;}get src(){return super.src;}}
window.player=new CinematicPlayerV188({ImageCtor:TrackedImage});
document.querySelector('#full').onclick=()=>window.player.play('cin-voyage-full');
document.querySelector('#short').onclick=()=>window.player.play('cin-voyage-short');
if(mode!=='player'){
  document.querySelector('#pair').style.display='block';
  for(const path of [BASE,SHIP,CRYO,CANOPY]){const image=new Image();image.src=path;await image.decode();cache[path]=image;}
  const trip={voyage:{origin:'Cocyte',destination:'Nacre-7',ly:7.6,days:11,depart:1,arrive:12,spent:5,
    originWorld:WORLDS.find(x=>x.id==='world-05-lethe'),destinationWorld:WORLDS.find(x=>x.id==='world-31-nacre-7')}};
  window.renderCase=({scene,p=.6,lang='fr',reduced=false})=>{
    const state=JSON.stringify(trip),rows=[];
    for(const [id,painter,images]of [['old',original,{[CRYO]:cache[CRYO]}],['new',current,{[CRYO]:cache[CRYO]}],['loaded',current,cache]]){
      const canvas=document.getElementById(id),ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,1280,720);
      const captions=[];painter(ctx,{kind:'voyage-shot',scene,caption:{fr:'PLAN NATIF',en:'NATIVE SHOT'},detail:{fr:'{origin} → {destination} · {days} jours',en:'{origin} → {destination} · {days} days'}},
        {images,ImageCtor:null,progress:p,local:1.2,lang,reducedMotion:reduced,context:trip,caption:(...x)=>captions.push(x)});
      rows.push({id,pixels:ctx.getImageData(0,0,1280,720).data,captions});
    }
    return{fallbackEqual:rows[0].pixels.every((v,i)=>v===rows[1].pixels[i]),loadedEqual:rows[0].pixels.every((v,i)=>v===rows[2].pixels[i]),
      captionsEqual:JSON.stringify(rows[0].captions)===JSON.stringify(rows[2].captions),stateUnchanged:state===JSON.stringify(trip)};
  };
}
window.fixtureReady=true;'''


def fixture_profile():
    code = """import {createDefaultSave}from'./src/save.js';import{CINEMATIC_IDS_V188}from'./src/story-cinematics-v188.js';
import{confirmVoyageV188}from'./src/voyage-v188.js';import{WORLDS}from'./src/content-core-v50.js';
const s=createDefaultSave();s.needsPlayerCreationV84=false;s.scene='hub';s.statistics.playSeconds=600;
s.worldId='world-05-lethe';s.galaxy.shipWorldIdV116=s.worldId;s.galaxy.unlockedWorldIds=[...new Set([...s.galaxy.unlockedWorldIds,'world-31-nacre-7'])];
s.storyCampaignV188.cinematicsSeen=[...CINEMATIC_IDS_V188];Object.assign(s.hub,{deck:0,roomId:'cryo-bay',positionX:4500,facing:1});
s.portMeridienV90={schema:90,phase:'complete',revision:9,freight:'medical',x:2310,y:532,facing:1,climbing:false,z:0,civiliansX:[2100,2155,2210],following:false,receipt:'port-meridien:quai-des-vivants:v90'};
confirmVoyageV188(s,WORLDS.find(x=>x.id==='world-31-nacre-7'));console.log(JSON.stringify(s));"""
    return json.loads(subprocess.check_output(['node', '--input-type=module', '-e', code], cwd=ROOT, text=True))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--base', default='http://127.0.0.1:4173')
    parser.add_argument('--baseline', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--chromium', default=os.environ.get('ATF_CHROMIUM_EXECUTABLE', '/usr/bin/chromium'))
    args = parser.parse_args()
    output = args.output.resolve()
    if output == ROOT or ROOT in output.parents:
        parser.error('Evidence must remain outside source')
    output.mkdir(parents=True, exist_ok=True)
    baseline = args.baseline.read_bytes()
    report = {'status': 'running', 'checks': [], 'captures': [], 'pageErrors': [], 'requestFailures': [], 'httpErrors': [],
              'baselineSha256': sha(baseline), 'sourceBefore': {p: sha((ROOT / p).read_bytes()) for p in PATHS},
              'scope': 'Source-only fixed-time renderer fixtures (144 comparisons) and source player lifecycle fixture (4 checks), followed by two native journeys at --base (12 checks). The latter use a preconfirmed initial profile, real D/E/Space/Escape/menu/reload; no live actor/clock/result writes.', 'nativeBase': args.base,
              'limits': ['Automated Chromium: source fixtures and native application journeys are explicitly separate; no human 1:1 approval.', 'Cinematic wall-clock continues while the native hub simulation is paused.']}

    def check(label, condition, evidence=None):
        report['checks'].append({'label': label, 'passed': bool(condition), 'evidence': evidence})
        if not condition:
            raise AssertionError(label)

    class Handler(SimpleHTTPRequestHandler):
        def __init__(self, *values, **options):
            super().__init__(*values, directory=str(ROOT), **options)

        def do_GET(self):
            path = urlparse(self.path).path
            data, kind = (HTML.encode(), 'text/html') if path == '/' else (JS.encode(), 'text/javascript') if path == '/fixture.mjs' else (baseline, 'text/javascript') if path == '/baseline/voyage-cinematics-v188.js' else (None, None)
            if data is not None:
                self.send_response(200)
                self.send_header('Content-Type', kind)
                self.send_header('Content-Length', str(len(data)))
                self.end_headers()
                self.wfile.write(data)
            else:
                if path.startswith('/baseline/'):
                    self.path = '/src/' + path[len('/baseline/'):]
                super().do_GET()

        def log_message(self, *_):
            pass

    server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = 'http://127.0.0.1:' + str(server.server_port)
    profile = fixture_profile()
    raw_profile = json.dumps(profile, separators=(',', ':'), ensure_ascii=False)
    (output / 'initial-profile.json').write_text(raw_profile)
    report['profileSha256'] = sha(raw_profile.encode())
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(headless=True, executable_path=args.chromium)
            report['browser'] = browser.version
            try:
                for mobile in [False, True]:
                    label = 'mobile' if mobile else 'desktop'
                    viewport = {'width': 390, 'height': 844} if mobile else {'width': 1440, 'height': 900}
                    context = browser.new_context(viewport=viewport, has_touch=mobile, is_mobile=mobile, service_workers='block')
                    page = context.new_page()
                    page.on('pageerror', lambda e: report['pageErrors'].append(str(e)))
                    page.goto(url)
                    page.wait_for_function('()=>window.fixtureReady===true')
                    for scene in ['pods-walk', 'hypersleep', 'departure', 'crossing', 'wake', 'alarm-wake']:
                        for lang in ['fr', 'en']:
                            for reduced in [False, True]:
                                for progress in [0, .6, 1]:
                                    result = page.evaluate('x=>window.renderCase(x)', {'scene': scene, 'p': progress, 'lang': lang, 'reduced': reduced})
                                    check(label + '/' + scene + '/' + lang + '/' + str(reduced) + '/' + str(progress) + ': native fallback pixels/captions/state',
                                          result['fallbackEqual'] and result['captionsEqual'] and result['stateUnchanged'], result)
                        if scene in ['hypersleep', 'departure', 'crossing', 'wake']:
                            page.evaluate('x=>window.renderCase(x)', {'scene': scene})
                            file = label + '-' + scene + '-fixture.png'
                            page.locator('#loaded').screenshot(path=str(output / file))
                            report['captures'].append(file)
                    context.close()

                context = browser.new_context(viewport={'width': 1280, 'height': 800}, service_workers='block')
                page = context.new_page()
                page.on('pageerror', lambda e: report['pageErrors'].append(str(e)))
                held = []
                page.route('**/assets/story/voyage-v191/cryopod-canopy-rim.png', lambda route: held.append(route))
                page.goto(url + '/?mode=player')
                page.wait_for_function('()=>window.fixtureReady===true')
                page.locator('#full').click()
                check('actual player initially requests only its historical cryo room', page.evaluate('()=>window.requests') == [CRYO])
                page.keyboard.press('Space')
                page.wait_for_function('()=>window.requests.some(x=>x.endsWith("cryopod-canopy-rim.png"))')
                check('pod phase requests its source without requesting the ship early', page.evaluate('()=>window.requests') == [CRYO, BASE, CANOPY])
                page.keyboard.press('Escape')
                page.locator('#short').click()
                page.wait_for_function('()=>window.requests.some(x=>x.includes("orbitals-01-tantalus"))')
                for route in held:
                    route.fulfill(status=200, content_type='image/png', body=(ROOT / CANOPY[1:]).read_bytes())
                page.wait_for_timeout(250)
                check('late old pod decode leaves one replacement cinematic active', page.locator('.cinematic-v188').count() == 1
                      and page.locator('.cinematic-v188').get_attribute('aria-label') == 'Le saut (court)')
                page.keyboard.press('Escape')
                check('actual Escape removes the replacement normally', page.locator('.cinematic-v188').count() == 0)
                context.close()

                for mobile in [False, True]:
                    label = 'mobile' if mobile else 'desktop'
                    context = browser.new_context(viewport={'width': 390, 'height': 844} if mobile else {'width': 1440, 'height': 900}, has_touch=mobile, is_mobile=mobile, service_workers='block')
                    page = context.new_page()
                    page.set_default_timeout(90000)
                    page.on('pageerror', lambda e: report['pageErrors'].append(str(e)))
                    page.on('requestfailed', lambda req: report['requestFailures'].append({'url': req.url, 'failure': req.failure}))
                    page.on('response', lambda response: report['httpErrors'].append({'url': response.url, 'status': response.status}) if response.status >= 400 else None)
                    seed = '''value=>{if(!sessionStorage.getItem('voyage-v191-seeded')){localStorage.setItem('atf-v47-profile-1',value);sessionStorage.setItem('voyage-v191-seeded','1')}}'''
                    page.add_init_script('(' + seed + ')(' + json.dumps(raw_profile) + ');')
                    page.add_init_script('''window.__VOYAGE_ART_OBSERVATIONS__=[];
                    const native=CanvasRenderingContext2D.prototype.drawImage;
                    CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
                      const path=image?.currentSrc||image?.src||'';
                      if(this.canvas.closest?.('.cinematic-v188')&&(path.includes('cryopod-base.png')||path.includes('cryopod-canopy-rim.png')||path.includes('orbitals-01-tantalus'))){
                        const m=this.getTransform();window.__VOYAGE_ART_OBSERVATIONS__.push({path,args,transform:[m.a,m.b,m.c,m.d,m.e,m.f]});
                        const rows=window.__VOYAGE_ART_OBSERVATIONS__;
                        if(rows.filter(row=>row.path===path).length>8)rows.splice(rows.findIndex(row=>row.path===path),1);
                      }
                      return native.call(this,image,...args);
                    };''')
                    page.goto(args.base)
                    page.locator('#title-start').click()
                    page.locator('#title-continue').click()
                    page.wait_for_function('()=>window.__ATF_HUB__?.running&&window.__ATF_HUB__.currentRoom?.()?.id==="cryo-bay"')
                    start_x = page.evaluate('()=>__ATF_HUB__.player.x')
                    page.keyboard.down('KeyD')
                    page.wait_for_function('()=>__ATF_HUB__.voyageContactV188?.()?.action==="voyage:pod"')
                    page.keyboard.up('KeyD')
                    check(label + ': real keyboard travel reaches the native pending-pod contact', page.evaluate('()=>__ATF_HUB__.player.x') > start_x)
                    page.keyboard.press('KeyE')
                    page.wait_for_function('()=>!!document.querySelector(".cinematic-v188")')
                    check(label + ': actual pod action starts the full native sequence', page.locator('.cinematic-v188').get_attribute('aria-label') == 'Le saut')
                    paused = page.evaluate('()=>({running:__ATF_HUB__.running,x:__ATF_HUB__.player.x,y:__ATF_HUB__.player.y})')
                    page.wait_for_timeout(400)
                    check(label + ': native cinematic pauses hub simulation and actor position', not paused['running'] and paused == page.evaluate('()=>({running:__ATF_HUB__.running,x:__ATF_HUB__.player.x,y:__ATF_HUB__.player.y})'))
                    for scene in ['hypersleep', 'departure', 'crossing', 'wake']:
                        page.keyboard.press('Space')
                        page.wait_for_timeout(3500 if scene == 'hypersleep' else 700)
                        file = label + '-' + scene + '-native.png'
                        page.locator('.cinematic-v188').screenshot(path=str(output / file))
                        report['captures'].append(file)
                    draws = page.evaluate('()=>window.__VOYAGE_ART_OBSERVATIONS__')
                    check(label + ': all three exact PNG sources actually draw through the native cinematic canvas',
                          any(BASE in row['path'] for row in draws) and any(SHIP in row['path'] for row in draws) and any(CANOPY in row['path'] for row in draws), draws)
                    page.keyboard.press('Escape')
                    page.wait_for_function('()=>!document.querySelector(".cinematic-v188")&&!__ATF_HUB__.podPoseStateV188?.()')
                    page.wait_for_function('()=>JSON.parse(localStorage.getItem("atf-v47-profile-1")).galaxy.shipWorldIdV116==="world-31-nacre-7"')
                    arrived = page.evaluate('()=>JSON.parse(localStorage.getItem("atf-v47-profile-1"))')
                    check(label + ': fuel/date/supplies settle once and native pod position remains in the cryo bay',
                          arrived['voyageV188']['jumps'] == 1 and arrived['clock']['day'] == profile['clock']['day'] + 11
                          and arrived['galaxy']['resources']['fuel'] == profile['galaxy']['resources']['fuel'] - 4
                          and arrived['hub']['systems']['supplies'] == profile['hub']['systems']['supplies'] - 2
                          and arrived['hub']['roomId'] == 'cryo-bay')
                    page.reload(wait_until='domcontentloaded')
                    page.locator('#title-start').click()
                    page.locator('#title-continue').click()
                    page.wait_for_function('()=>!!window.__ATF_V51__')
                    restored = page.evaluate('()=>JSON.parse(localStorage.getItem("atf-v47-profile-1"))')
                    check(label + ': reload/Continue retain the settled trip without a second debit',
                          restored['voyageV188']['jumps'] == 1 and restored['galaxy']['shipWorldIdV116'] == arrived['galaxy']['shipWorldIdV116']
                          and restored['galaxy']['resources']['fuel'] == arrived['galaxy']['resources']['fuel']
                          and restored['clock']['day'] == arrived['clock']['day'])
                    context.close()
                check('all browser fixtures and native journeys have no script error', not report['pageErrors'])
                check('native journeys have no failed request or HTTP error', not report['requestFailures'] and not report['httpErrors'])
                report['sourceAfter'] = {p: sha((ROOT / p).read_bytes()) for p in PATHS}
                check('observed source and original PNG bytes remain unchanged throughout QA', report['sourceBefore'] == report['sourceAfter'])
                report['status'] = 'passed'
            except Exception:
                if 'page' in locals() and not page.is_closed():
                    try:
                        page.screenshot(path=str(output / 'failure.png'), full_page=True)
                    except Exception:
                        pass
                raise
            finally:
                browser.close()
    except Exception as error:
        report['status'] = 'failed'
        report['error'] = repr(error)
        raise
    finally:
        server.shutdown()
        (output / 'report.json').write_text(json.dumps(report, indent=2) + '\n')
        print(json.dumps({'status': report['status'], 'checks': len(report['checks']), 'captures': len(report['captures'])}))


if __name__ == '__main__':
    main()
