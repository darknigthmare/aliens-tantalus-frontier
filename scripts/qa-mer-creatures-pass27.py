#!/usr/bin/env python3
"""Observe live campaign actors on the visual edition's Canvas.

Approach saves are replayed with no further input. The continuous campaign
driver supplies transitions that cannot be replayed from a final save alone.
Only the opt-in test bridge is used. Screenshots stay outside the repository.
"""
import argparse
import base64
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import subprocess
from threading import Thread

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
VISUAL = 'sea-of-sorrows-visual'
SIZES = [(1366, 768), (390, 844), (844, 390)]
# Use the same driver in Chromium, with its existing observe callback. Only the
# constructor for the main traversal resolves to the page's initialized game.
DRIVER = """process.stdout.write(require('./dlc/sea-of-sorrows/qa/tactical.cjs').traverse.toString())"""

OBSERVE = r"""() => {
  const {game:g, renderer:r} = __sos, c=r.ctx;
  const image=c.drawImage.bind(c), alien=r.alien.bind(r), corpse=r.corpse.bind(r);
  const round=n=>Math.round(n*1000)/1000;
  let target, active=false, bodies, foam;
  r.alien=function(e,t){
    active=e===target;
    try{return alien(e,t)}finally{active=false}
  };
  r.corpse=function(e){
    active=target?.hp===0 && e.x===target.x && e.z===target.z && e.kind===target.kind;
    try{return corpse(e)}finally{active=false}
  };
  c.drawImage=(png,...args)=>{
    const result=image(png,...args);
    if(!active)return result;
    const id=png.src?.split('/sprites/')[1]?.replace(/\.png$/,'');
    if(!id)return result;
    if(id.startsWith('effects/foam'))foam=id;
    const [group,key]=id.split('/');
    if(!['creatures','corpses'].includes(group))return result;
    const entry=SoSArtPack.assets[group][key], [u,v]=entry.pivot;
    const [l,t,w,h,x,y,dw,dh]=args, m=c.getTransform();
    const a=m.transformPoint({x,y}), b=m.transformPoint({x:x+dw,y:y+dh});
    const p=m.transformPoint({x:x+dw*(u-l)/w,y:y+dh*(v-t)/h});
    const floor=r.pos(target.x,g.zFor(target));
    const error=Math.hypot(p.x-floor.x*r.canvas.width/r.W,p.y-floor.y*r.canvas.height/r.H);
    const flip=Math.sign(m.a);
    if(error>.01 || entry.facing!=='none' && flip!==target.facing) throw Error('Bad pivot or facing '+id);
    bodies.push({asset:id,pivot:[round(p.x),round(p.y)],error:round(error),flip,
      edges:[Math.min(a.x,b.x),a.y,r.canvas.width-Math.max(a.x,b.x),r.canvas.height-b.y].map(round)});
    return result;
  };
  window.installSave=(save,id)=>{
    __sos.closeAll(); __sos.freeze(); g.importSave(save); g.drainEvents();
    target=g.rs.enemies.find(e=>e.id===id);
    if(!target || !g.validate(g.state))throw Error('Invalid source save for '+id);
    r.resize();
  };
  window.selectActor=e=>{target=e};
  window.beginView=(kind,source)=>({mode:g.state.presentation,width:innerWidth,height:innerHeight,kind,source,
    observed:0,frames:[],clipped:0,pauses:0});
  window.observeActor=(view,clock=g.time)=>{
    const save=g.exportSave(), e=target;
    bodies=[];foam=null;
    r.draw(clock,0);
    if(save!==g.exportSave() || !g.validate(g.state))throw Error('State changed at '+e.id);
    const absent=e.mode==='captured';
    if(bodies.length!==(absent?0:1))throw Error('Unexpected body count '+e.id+' '+JSON.stringify(bodies));
    const body=bodies[0], phase=absent?'captured':e.hp<=0?(body.asset.startsWith('corpses/')?'ground':'fall'):
      e.mode==='stunned'||e.foam>=.95?'held':e.attack?(e.attack.remaining<=e.attack.duration*.25?'reach':'prepare'):
      e.cooldown>0?'recover':e.moving?'walk':e.mode;
    const row={room:g.room.id,id:e.id,elapsed:round(g.state.stats.time),phase,
      asset:null,facing:e.facing,moving:e.moving,foam,...body};
    if(view){
      view.observed++;
      if(body && Math.min(...body.edges)<-.01)view.clipped++;
      const prev=view.frames.at(-1);
      if(!prev || ['asset','phase','facing','foam','id'].some(k=>prev[k]!==row[k]))view.frames.push(row);
    }
    return row;
  };
  window.checkPause=(view,frame)=>{
    const again=observeActor(null,g.time+10000);
    if(again.asset!==frame.asset || again.foam!==frame.foam || again.elapsed!==frame.elapsed)
      throw Error('Pose advanced without simulation '+frame.id);
    view.pauses++;
  };
  window.captureActor=(shots,view,frame)=>{
    if(!shots || !frame.asset || Math.min(...frame.edges)<-.01)return;
    const key=frame.asset.split('/')[1];
    const suffix=frame.phase==='ground'?'ground':frame.phase==='held'?'held':
      frame.phase==='fall'?'fall':key.startsWith('queen-')?key.slice(6):key.split('-').slice(1).join('-');
    if(!suffix)return;
    const name=['creatures',view.mode,view.width,view.kind,suffix].join('-')+'.png';
    if(!shots[name])shots[name]=r.canvas.toDataURL('image/png').split(',')[1];
  };
}"""

REPLAY = r"""({encounters,capture,blocked})=>{
  const {game:g,renderer:r}=__sos, views=[], shots=capture?{}:null;
  for(const {kind,enemyId,save,frames} of encounters){
    installSave(save,enemyId);
    const view=beginView(kind,'approach');
    let recovery=false,contact;
    for(let i=0;i<=frames;i++){
      if(i){g.step(1/30,{});g.drainEvents()}
      const e=g.rs.enemies.find(a=>a.id===enemyId);
      if(i%2 && !e.attack && i!==frames)continue;
      const frame=observeActor(view);
      if(frame.phase==='reach' && !contact){
        contact=g.exportSave();checkPause(view,frame);
      }
      if(contact && !e.attack && e.cooldown>0)recovery=true;
      captureActor(shots,view,frame);
    }
    if(!contact || !recovery)throw Error('No complete contact '+enemyId);
    installSave(contact,enemyId);
    view.reloaded=observeActor(null).asset;
    r.reduced=true;
    try{view.reduced=observeActor(null).asset}finally{r.reduced=false}
    const base='creatures/'+(kind==='captureAdult'?'adult':kind);
    if(view.reduced!==base || view.reloaded!==(blocked?base:base+'-reach'))
      throw Error('Incorrect load or reduced pose: '+kind+' '+view.reloaded+' '+view.reduced);
    views.push(view);
  }
  return {views,shots};
}"""

TOUR = r"""({mode,capture,warm})=>{
  const {game:g,renderer:r}=__sos;
  document.getElementById('difficulty').value='exploration';
  document.getElementById('presentation').value=mode;
  document.getElementById('newBtn').click();
  document.getElementById('confirmNew')?.click();
  __sos.closeAll();__sos.freeze();r.resize();
  let first=true;
  const C={...SoSCore,Game:function(opts){
    if(!first)return new SoSCore.Game(opts);
    first=false;
    if(opts.presentation!==mode || g.state.presentation!==mode || g.state.stats.time!==0)
      throw Error('Wrong live profile');
    return g;
  }};
  const traverse=__DRIVER__;
  const subjects={s29:'s29-e1',s50:'s50-crawler',s33:'s33-e0',s37:'s37-e0'};
  const views=new Map(),shots=capture?{}:null, restored=[];
  let tick=0;
  const seen=new Set();
  const run=traverse(mode,false,'exploration',{
    fullTour:true, defensive:true, fieldFeatures:true, pursuitTour:true,
    sensorTour:true, lightingTour:true, storageTour:true,
    observe(game){
      if(game!==g || r.game!==g)throw Error('Unexpected page game');
      tick++;
      const id=subjects[g.room.id];
      if(!id)return;
      const e=g.rs.enemies.find(a=>a.id===id);
      if(!e)return;
      if(warm){
        if(!seen.has(id)){seen.add(id);selectActor(null);r.draw(g.time,0)}
        return;
      }
      let view=views.get(id);
      if(!view){view=beginView(e.kind,'tour');views.set(id,view)}
      const prev=view.frames.at(-1);
      if(prev?.phase==='ground' || prev?.phase==='captured')return;
      if(e.kind==='captureAdult'){
        if(e.mode==='stunned' && prev?.phase==='held')return;
        if(e.mode!=='stunned' && !e.attack && e.mode!=='captured' && tick%3)return;
      }else{
        if(e.hp>0 && Math.abs(e.x-g.p.x)>460)return;
        if(e.kind==='queen' && e.hp>0 && tick%4)return;
      }
      selectActor(e);
      const frame=observeActor(view);
      if(['fall','held'].includes(frame.phase) && prev?.phase!==frame.phase){
        checkPause(view,frame);
        restored.push({id,phase:frame.phase,save:g.exportSave(),kind:e.kind});
      }
      captureActor(shots,view,frame);
    }
  });
  if(!run.passed || run.rooms.length!==50 || run.objectives!==33 || tick!==run.ticks)
    throw Error('Incomplete campaign');
  if(warm)return;
  const checks=restored.map(({id,phase,save,kind})=>{
    installSave(save,id);
    const after=observeActor(null);
    if(phase==='fall' && after.phase!=='ground' || phase==='held' && after.phase!=='held')
      throw Error('Unexpected replay on restore '+id);
    return {id,kind,phase,after:after.asset};
  });
  return {views:[...views.values()],shots,tour:{mode,rooms:run.rooms.length,objectives:run.objectives,tick,checks}};
}"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--built', action='store_true')
    parser.add_argument('--chromium', default='/usr/bin/chromium')
    args = parser.parse_args()
    out = args.output.resolve()
    if ROOT in (out, *out.parents) or out.exists() and any(out.iterdir()):
        parser.error('Choose an empty output directory outside the repository.')
    out.mkdir(exist_ok=True, parents=True)
    web = Path(os.environ.get('ATF_BUILD_OUTPUT', ROOT / 'dist')).resolve() if args.built else ROOT
    encounters = json.loads(subprocess.check_output(['node', 'scripts/mer-encounters-pass27.cjs'], cwd=ROOT))
    driver = subprocess.check_output(['node', '-e', DRIVER], cwd=ROOT, text=True)
    tour = TOUR.replace('__DRIVER__', driver)
    report = dict(views=[], tours=[], captures={}, errors=[], blocked=[], fallback=[],
                  saveSources={mode: {a['kind']: sha256(a['save'].encode()).hexdigest()
                                      for a in scenarios} for mode, scenarios in encounters.items()})

    def record(result):
        report['views'].extend(result['views'])
        if result.get('tour'):
            report['tours'].append(result['tour'])
        for name, data in (result.get('shots') or {}).items():
            if name in report['captures']:
                continue
            png = base64.b64decode(data, validate=True)
            (out / name).write_bytes(png)
            report['captures'][name] = sha256(png).hexdigest()

    class Server(SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Server, directory=str(web / 'dlc'))) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=args.chromium, args=['--disable-gpu'])
        url = f'http://127.0.0.1:{server.server_port}/{VISUAL}/'
        report['chromium'] = browser.version

        def start(block=False):
            p = browser.new_page(viewport=dict(width=1366, height=768), device_scale_factor=1)
            p.on('pageerror', lambda error: report['errors'].append(str(error)))
            p.on('response', lambda r: report['errors'].append(r.url) if r.status >= 400 else None)
            p.on('requestfailed', lambda r: (report['blocked'] if block and r.url.endswith('-reach.png')
                 else report['errors']).append(r.url.rsplit('/', 1)[-1]))
            p.clock.install(time='2026-12-15T05:00:00Z')
            p.clock.pause_at('2026-12-15T05:00:01Z')
            if block:
                p.route('**/sprites/creatures/*-reach.png', lambda route: route.abort())
            p.goto(url+'?qa', wait_until='load')
            p.evaluate(OBSERVE)
            p.evaluate("SoSPngRenderer.preload(['creatures','corpses','effects'])")
            return p

        p = start()
        p.evaluate(tour, dict(mode='HYBRID', warm=True))
        p.evaluate("""actors=>{for(const {save,enemyId} of actors){installSave(save,enemyId);observeActor(null)}}""",
                   encounters['HYBRID'])
        p.wait_for_load_state('networkidle')
        for mode, scenarios in encounters.items():
            for width, height in SIZES:
                p.set_viewport_size(dict(width=width, height=height))
                capture = (width == 1366 and mode == 'HYBRID') or (width == 390 and mode == 'CLASSIC')
                record(p.evaluate(REPLAY, dict(encounters=scenarios, capture=capture, blocked=False)))
                if capture:
                    record(p.evaluate(tour, dict(mode=mode, capture=True)))
                print(mode, width, 'ok', flush=True)
        p.close()
        p = start(block=True)
        result = p.evaluate(REPLAY, dict(encounters=encounters['HYBRID'], capture=False, blocked=True))
        report['fallback'] = result['views']
        p.close()
        browser.close()
        server.shutdown()
    assert sorted(report['blocked']) == ['adult-reach.png', 'facehugger-reach.png', 'queen-reach.png']
    assert not report['errors'], report['errors']
    (out / 'creatures.json').write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n')
    print('PASS', len(report['views']), 'samples,', len(report['captures']), 'screenshots')


if __name__ == '__main__':
    main()
