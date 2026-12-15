#!/usr/bin/env python3
"""Observe Decker crossing real portals in the previous and current visual adapters.

The campaign driver supplies validated approaches. The page receives the actual
E key. The observer reads drawn PNGs, projection and state without assigning
positions, timers, door counters, flags or an animation phase.
"""
import argparse
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import subprocess
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
WEB = 'dlc/sea-of-sorrows-visual/'
BASE = '6a34213d720a29b429d72488dee18e5fabbe63d1'
PATHS = [WEB+'src/'+s+'.js' for s in ('art-pack','png-renderer')]
MODES = ['HYBRID','CLASSIC']
SIZES = [(1366,768),(1024,576),(390,844),(320,568),(844,390)]
POSES = ['decker-cross-'+s for s in ('lift','stride','land')]
STEP = ['decker',*POSES,'decker']
MISSING = WEB+'sprites/characters/decker-cross-stride.png'
OBSERVE = r"""()=>{
  const {game:g,renderer:r}=__sos, c=r.ctx, draw=c.drawImage, human=r.human;
  const round=n=>Math.round(n*1000)/1000;
  let target=false, seen=[], start=0;
  r.human=function(actor,...args){
    target=actor===g.p;
    try{return human.call(this,actor,...args)}finally{target=false}
  };
  c.drawImage=function(image,...args){
    const result=draw.call(this,image,...args);
    const hit=target && image.src?.match(/\/characters\/(decker[^/]*?)\.png$/);
    if(!hit)return result;
    const pose=hit[1], entry=SoSArtPack.assets.characters[pose], m=this.getTransform();
    const [l,t,w,h,x,y,dw,dh]=args, [px,py]=entry.pivot;
    const foot=m.transformPoint({x:x+(px-l)*dw/w,y:y+(py-t)*dh/h});
    const q=r.pos(g.p.x,g.zFor(g.p)), error=Math.hypot(foot.x-q.x*r.canvas.width/r.W,
      foot.y-q.y*r.canvas.height/r.H);
    const a=m.transformPoint({x,y}), b=m.transformPoint({x:x+dw,y:y+dh});
    const margin=Math.min(...[a,b].flatMap(p=>[p.x,p.y,r.canvas.width-p.x,r.canvas.height-p.y]));
    seen.push({pose,margin:round(margin),error:round(error),facing:Math.sign(m.a),
      pivot:[round(foot.x),round(foot.y)]});
    return result;
  };
  window.sample=()=>{
    const before=g.exportSave();
    seen=[];
    r.draw(g.time,0);
    if(before!==g.exportSave() || !g.validate(g.state) || seen.length!==1)
      throw Error('Invalid render '+g.room.id+' '+JSON.stringify(seen));
    return {room:g.room.id,doors:g.state.stats.doors,time:round(g.state.stats.time-start),...seen[0]};
  };
  window.prepare=({save,id,reduced})=>{
    __sos.closeAll();__sos.freeze();
    if(r.reduced!==reduced){
      __sos.showOptions('display');
      document.getElementById('displayReduced').click();
    }
    __sos.closeAll();g.importSave(save);g.drainEvents();__sos.cueBus.reset();
    // Loading another approach in the same room keeps the camera. Draw
    // during the interaction cooldown so it can follow the saved position.
    __sos.updateHUD();r.resize();
    for(let i=0;i<10;i++){g.step(.05,{});r.draw(g.time,.05)}
    start=g.state.stats.time;
    if(__sos.isPaused() || r.reduced!==reduced || g.nearby()?.id!==id ||
        !g.doorStatus(g.nearby()).open || g.p.moving)throw Error('Bad approach '+id);
    return sample();
  };
  window.finish=async ()=>{
    const data=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(g.exportSave()));
    return [...new Uint8Array(data)].map(b=>b.toString(16).padStart(2,'0')).join('');
  };
  window.resume=()=>{
    const save=g.exportSave();
    g.importSave(save);g.drainEvents();
    return sample();
  };
}"""


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def open_page(browser, url, errors, older=None, blocked=None):
    page = browser.new_page(viewport={'width':1024,'height':576},device_scale_factor=1)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('response', lambda r: errors.append(r.url) if r.status>=400 else None)
    page.on('requestfailed', lambda r: errors.append(r.url) if r.url!=url+MISSING else None)
    for path,data in (older or {}).items():
        page.route(url+path, lambda route,request,body=data:
                   route.fulfill(body=body,content_type='text/javascript'))
    if blocked is not None:
        def reject(route):
            blocked.append(MISSING)
            route.abort()
        page.route(url+MISSING,reject)
    page.clock.install(time='2026-12-15T04:00:00Z')
    page.clock.pause_at('2026-12-15T04:00:01Z')
    page.goto(url+WEB+'?qa')
    page.evaluate("""async categories=>{
      document.getElementById('newBtn').click();
      __sos.closeAll();__sos.freeze();
      await SoSPngRenderer.preload(categories);
    }""", ['characters'] if older or blocked is not None else None)
    page.evaluate(OBSERVE)
    return page


def approach(page,row,reduced=False):
    first=page.evaluate('prepare',dict(save=row['save'],id=row['id'],reduced=reduced))
    assert first['room']==row['from'] and first['pose'] not in POSES
    assert first['error']<=.01 and first['margin']>=0, first
    page.keyboard.press('KeyE')
    return first


def ticks(page,n):
    for _ in range(n):
        page.clock.fast_forward(50)


def cycle(page,row,old=False,reduced=False,capture=None):
    frames=[approach(page,row,reduced)]
    # The page refreshes the room title at 90 ms. Keep the first screenshot
    # inside the lifting phase, after that native refresh.
    for i,n in enumerate([2,3,3,2]):
        ticks(page,n)
        frame=page.evaluate('sample()')
        assert frame['room']==row['to'] and frame['doors']==frames[0]['doors']+1, frame
        assert frame['error']<=.01 and frame['margin']>=0 and frame['facing']==row['facing'], frame
        expected='decker' if old or reduced else STEP[i+1]
        assert frame['pose']==expected and frame['time']==[.1,.25,.4,.5][i], (row['id'],frame)
        frames.append(frame)
        if capture and frame['pose'] in POSES:
            capture(frame['pose'])
    return frames,page.evaluate('finish()')


def cases(page,rows,old=False):
    result=[]
    for row in rows:
        if row['to']=='s03':
            continue
        frames,digest=cycle(page,row,old=old)
        details={k:v for k,v in row.items() if k!='save'}
        result.append(dict(**details,width=1024,height=576,frames=frames,
                           saveSha256=sha256(row['save'].encode()).hexdigest(),stateSha256=digest))
    return result


def interrupt(page,row):
    approach(page,row)
    ticks(page,4)
    before=page.evaluate('sample()')
    page.keyboard.press('Escape')
    assert page.evaluate('__sos.isPaused()')
    page.clock.fast_forward(1500)
    frozen=page.evaluate('sample()')
    assert before==frozen and frozen['pose']==POSES[1]
    page.keyboard.press('Escape')
    assert not page.evaluate('__sos.isPaused()')
    ticks(page,3)
    after=page.evaluate('sample()')
    assert after['pose']==POSES[2]
    restored=page.evaluate('resume()')
    assert restored['pose']=='decker'
    approach(page,row)
    direction='ArrowLeft' if row['facing']==-1 else 'ArrowRight'
    page.keyboard.down(direction)
    ticks(page,1)
    moving=page.evaluate('sample()')
    page.keyboard.up(direction)
    ticks(page,1)
    stopped=page.evaluate('sample()')
    assert moving['pose'].startswith('decker-walk-') and stopped['pose']=='decker'
    return dict(mode=row['mode'],id=row['id'],before=before,frozen=frozen,after=after,
                restored=restored,moving=moving,stopped=stopped)


def main(args):
    out=args.output
    out.mkdir(parents=True,exist_ok=True)
    rows=json.loads(subprocess.check_output(['node','scripts/verify-mer-cross-pass29.mjs','--saves'],cwd=ROOT))
    older={path:subprocess.check_output(['git','show',BASE+':'+path],cwd=ROOT) for path in PATHS}
    errors,captures,views,blocked,interrupted,medical=[],{},[],[],[],[]
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT)) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=args.chromium,args=['--disable-gpu'])
        url=f'http://127.0.0.1:{server.server_port}/'
        page=open_page(browser,url,errors,older=older)
        prior=cases(page,rows,old=True)
        print('Référence',len(prior),flush=True)
        page.close()
        page=open_page(browser,url,errors)
        current=cases(page,rows)
        print('Arrivées',len(current),flush=True)
        for a,b in zip(prior,current,strict=True):
            for key in ('id','mode','stateSha256','saveSha256'):
                assert a[key]==b[key],(key,b['id'])
            b['before']=[f['pose'] for f in a['frames']]
        for row in rows:
            if row['to']=='s03':
                approach(page,row)
                ticks(page,1)
                frame=page.evaluate('sample()')
                assert frame['room']=='s03' and frame['pose']=='decker-medical-seated'
                medical.append(dict(mode=row['mode'],frame=frame))
            if row['pair']=='link-01':
                interrupted.append(interrupt(page,row))
        for width,height in SIZES:
            page.set_viewport_size(dict(width=width,height=height))
            for row in rows:
                if row['pair']!='link-01':
                    continue
                def capture(pose):
                    name=f"cross-{row['mode']}-{row['id']}-{width}-{pose.rsplit('-',1)[-1]}.png"
                    image=page.screenshot(path=out/name)
                    captures[name]=sha256(image).hexdigest()
                active=None
                for reduced in [False,True]:
                    shoot=capture if width in (1366,390) and not reduced else None
                    frames,digest=cycle(page,row,reduced=reduced,capture=shoot)
                    if not reduced:
                        active=digest
                    assert digest==active
                    views.append(dict(mode=row['mode'],id=row['id'],width=width,height=height,
                                      reduced=reduced,frames=frames,stateSha256=digest))
            print('Format',width,height,flush=True)
        page.close()
        page=open_page(browser,url,errors,blocked=blocked)
        fallback,digest=cycle(page,rows[0],reduced=False,old=True)
        assert blocked==[MISSING] and digest==current[0]['stateSha256']
        version=browser.version
        browser.close()
        server.shutdown()
    assert not errors,errors
    coverage=dict(before=sum(any(id in POSES for id in case['before']) for case in current),
                  after=sum([f['pose'] for f in case['frames'][1:]]==STEP[1:] for case in current),
                  total=len(current))
    receipt=dict(baseline=BASE,chromium=version,coverage=coverage,cases=current,views=views,
                 beforeFiles={p:sha256(data).hexdigest() for p,data in older.items()},
                 afterFiles={p:sha256((ROOT/p).read_bytes()).hexdigest() for p in PATHS},
                 medical=medical,interrupted=interrupted,blocked=blocked,fallback=fallback,
                 errors=errors,captures=captures)
    (out/'cross.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+'\n')
    print(coverage,len(captures),'captures',len(views),'vues',flush=True)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output',type=Path,required=True)
    parser.add_argument('--chromium',default='/usr/bin/chromium')
    main(parser.parse_args())
