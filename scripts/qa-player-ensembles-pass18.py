"""Exercise the named uniforms in an isolated local mission and on neutral pose canvases.
The source shell uses the project's developer bootstrap. Each roster of four uses
the real squad renderer. The formation follows a staged 90 px/s path. It is not an AI navigation test.
"""
import argparse
import base64
import hashlib
import json
import subprocess
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

repo = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--output', type=Path, required=True)
args = parser.parse_args()
out = args.output.resolve()
if out == repo or repo in out.parents or out.exists() and any(out.iterdir()):
    parser.error('Choose an empty output directory outside the repository.')
out.mkdir(parents=True, exist_ok=True)
shell = subprocess.check_output(['node', '--input-type=module', '-e', """
import { readFile } from 'node:fs/promises';
import { createDevShellStamperV188 } from './scripts/dev-tools-server-v188.mjs';
const stamp = await createDevShellStamperV188(process.cwd());
process.stdout.write(stamp(await readFile('index.html','utf8')));
"""], cwd=repo)
report = {'groups': [], 'errors': [], 'captures': {}, 'loaded': [],
          'fixture': 'Source launcher, four named mates per formation, no enemies. Motion observers and renderer on a staged path (90 px/s). Poses in isolated canvases use the same skeleton with empty hands.'}


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if urlsplit(self.path).path in ('/', '/index.html'):
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(len(shell)))
            self.end_headers()
            self.wfile.write(shell)
        else:
            super().do_GET()

    def log_message(self, *args):
        pass


def capture(name, data):
    png = base64.b64decode(data, validate=True)
    assert png.startswith(b'\x89PNG\r\n\x1a\n')
    key = name + '.png'
    (out / key).write_bytes(png)
    report['captures'][key] = hashlib.sha256(png).hexdigest()


def run(page, base):
    page.on('pageerror', lambda e: report['errors'].append(str(e)))
    page.on('response', lambda r: report['loaded'].append([urlsplit(r.url).path, r.status])
            if '/ensembles-pass18/' in r.url else None)
    print('opening the developer launcher', flush=True)
    page.goto(base + '/devtools/', wait_until='domcontentloaded')
    page.wait_for_function('()=>window.__ATF_DEV_LAUNCHER_V188__')
    page.fill('[data-dev-search]', 'range')
    page.locator('[data-dev-launch="range"]').click()
    page.wait_for_url('**/*atf-dev=v188*', wait_until='commit')
    page.wait_for_function("()=>['ready','error'].includes(window.__ATF_DEV_V188__?.status)", timeout=180000)
    assert page.evaluate('()=>__ATF_DEV_V188__.status') == 'ready', page.evaluate('()=>__ATF_DEV_V188__.snapshot()')
    page.evaluate("""async()=>{
      const {CREW}=await import('/src/content.js');
      const {squadCrewIdentityPainterV188,squadCrewLikenessV188}=await import('/src/squad-crew-likeness-v188.js');
      const {squadRigAppearanceV188}=await import('/src/squad-motion-rig-v188.js');
      const {drawPlayerModularRigV126}=await import('/src/player-modular-rig-v126.js');
      const game=window.__ATF_V51__.engine, session=window.__ATF_DEV_V188__;
      session.setPause(true);
      game.enemies=[];
      game.player.operatorId='player-echo9';
      game.playerIdentityV84={...game.playerIdentityV84,id:'player-echo9'};
      game.player.x=900;
      window.install=start=>{
        const group=CREW.slice(start,start+4).map(m=>({...m}));
        game.crewRuntime=[{id:'player-echo9',status:'active'},...group];
        game.configureMissionSquad();
        if(game.activeSquadActors().length!==4)throw Error('Expected a four-member squad');
        return group.map(m=>m.id);
      };
      window.setup=sign=>{
        game.player.x=900; game.player.vx=0; game.keys.clear();
        for(const [i,member] of game.activeSquadActors().entries()){
          Object.assign(member,{x:900-sign*(95+i*72),y:game.player.y+game.player.h-member.h,
            facing:sign,vx:0,vy:0,grounded:true});
        }
      };
      window.inspectGroup=(sign,walk)=>{
        setup(sign);
        // The four followers would otherwise settle on their formation spots
        // immediately. Feed exactly 24 steps to the game's motion observers.
        for (let i=0;i<=24;i++){
          game.animationTime+=1/60;
          for (const member of game.activeSquadActors()){
            member.vx=walk && i ? sign*90 : 0;
            member.x+=member.vx/60;
            game.observeSquadRigV188(member);
          }
        }
        game.draw();
        const members=game.activeSquadActors(), rows=[];
        const canvas=document.createElement('canvas');canvas.width=1120;canvas.height=450;
        const ctx=canvas.getContext('2d');
        ctx.fillStyle='#233037';ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.fillStyle='#131c20';ctx.fillRect(0,402,canvas.width,48);
        for(const [i,member] of members.entries()){
          const rig=game.resolveSquadRigBodyV188(member);
          if(!rig?.bodyRig?.ready)throw Error('no body '+member.crewId);
          const painter=squadCrewIdentityPainterV188(squadCrewLikenessV188(member));
          ctx.save();ctx.translate(140+i*280,402);ctx.scale(4,4);
          ctx.translate(-(member.x+member.w/2),-(member.y+member.h));
          const drawn=drawPlayerModularRigV126(ctx,{bodyRig:rig.bodyRig,images:game.images,
            appearance:squadRigAppearanceV188(member),identityV188:painter});
          ctx.restore();
          if(!drawn.drawn)throw Error(member.crewId+': '+drawn.reason);
          ctx.fillStyle='#d7ece4';ctx.font='16px sans-serif';ctx.textAlign='center';
          ctx.fillText(member.name,140+i*280,432);
          const actual=member.squadRigVisualV188;
          rows.push({id:member.crewId,drawn:painter.images,mission:actual?.likeness?.images,
                     facing:rig.bodyRig.facing,vx:member.vx,frame:actual?.frame});
        }
        return {rows,pose:canvas.toDataURL().split(',')[1],
          scene:document.querySelector('#game-canvas').toDataURL().split(',')[1]};
      };
    }""")
    for group in range(4):
        ids = page.evaluate('start=>install(start)', group*4)
        print(group+1, ids, flush=True)
        for sign, direction in [(1, 'right'), (-1, 'left')]:
            page.evaluate('s=>setup(s)', sign)
            page.wait_for_function("""()=>{const e=window.__ATF_V51__.engine;window.__ATF_DEV_V188__.frameStep(3);
                return e.activeSquadActors().every(m=>['head','torso'].every(k=>m.squadRigVisualV188?.likeness?.images?.[k]))}""",
                                   polling=160, timeout=75000)
            for walk in (False, True):
                result = page.evaluate('([s,w])=>inspectGroup(s,w)', [sign, walk])
                rows = result['rows']
                print(direction, 'walk' if walk else 'idle', [(r['facing'], r['vx']) for r in rows], flush=True)
                assert all(r['facing'] == sign and r['vx'] == (90 * sign if walk else 0) for r in rows)
                assert {r['id'] for r in rows} == set(ids)
                assert all({k:r['mission'][k] for k in ('head','torso')} == {k:r['drawn'][k] for k in ('head','torso')} == {
                    'head': f'squad-pass18:crew-0{group+1}', 'torso': f'squad-pass18:jackets-0{group+1}'} for r in rows)
                key = f'group-0{group+1}-{direction}-' + ('walk' if walk else 'idle')
                capture(key, result['pose'])
                if walk:
                    capture(key + '-mission', result['scene'])
                report['groups'].append({'key': key, 'expectedDirection': sign, 'members': rows})
    assert len(report['captures']) == 24
    for key, digest in report['captures'].items():
        if key.endswith('-idle.png'):
            assert report['captures'][key.replace('-idle.png', '-walk.png')] != digest
    assert len({path for path, status in report['loaded'] if status == 200}) == 8


class Server(ThreadingHTTPServer):
    request_queue_size = 128


with Server(('127.0.0.1', 0), partial(Handler, directory=str(repo))) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    report['chromium'] = browser.version
    page = browser.new_page(service_workers='block', viewport={'width': 1366, 'height': 768})
    page.set_default_timeout(90000)
    try:
        run(page, f'http://127.0.0.1:{server.server_port}')
        assert not report['errors'], report['errors']
        report['passed'] = True
    finally:
        (out / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
        browser.close()
        server.shutdown()
