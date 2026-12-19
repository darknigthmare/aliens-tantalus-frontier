#!/usr/bin/env python3
"""Scoped real Chromium evidence for four Earth creature PNGs and closed packaging.

Declared initial save fixtures select existing native rooms/encounters and modes.
After navigation this driver only reads the QA observer; actual buttons and keys
perform play, pause, save and reload. Detached Canvas previews are labelled.
"""
import argparse, base64, functools, hashlib, http.server, json, os
from pathlib import Path
import shutil, subprocess, threading, time, traceback
from playwright.sync_api import sync_playwright

SAVE_KEY = 'atf.dlc.alien-earth.s1.profile-1'
IDS = ['facehugger-rest', 'fly-hover', 'orchid-closed', 'orchid-open']

def make_fixtures(root):
    js = """
const {EarthEngine,newState,ROOM_BY_ID,blocked}=await import(process.argv[2]);
const {EARTH_DATA}=await import(process.argv[3]);const fixtures=[];
for(const [roomId,id,mode,asset] of [['R24','EN-24','cooldown','facehugger-rest'],['R12','EN-12','cooldown','fly-hover'],['R26','EN-26','patrol','orchid-closed'],['R45','EN-45','windup','orchid-open']]){
 const s=newState(),r=ROOM_BY_ID[roomId],def=r.enemies.find(e=>e.id===id);
 s.chapter=EARTH_DATA.chapters.findIndex(c=>c.id===r.chapter);s.room=roomId;s.visited=[roomId];
 s.completed=EARTH_DATA.chapters.slice(0,s.chapter).flatMap(c=>c.goals);s.player.x=def.x-280;s.player.z=def.z;
 if(blocked(r,s.player.x,s.player.z))throw Error('fixture player collides');
 const engine=new EarthEngine(s),enemy=engine.enemies.find(e=>e.id===id);
 // The first .44 s of an orchid windup now displays the separate opening
 // pose. Start this original open-pose fixture inside the remaining interval.
 enemy.mode=mode;enemy.facing=1;enemy.timer=mode==='cooldown'?(enemy.kind==='fly'?1.1:1.6):mode==='windup' ? .6 : 0;
 if(mode==='windup')enemy.target={x:engine.player.x,z:engine.player.z};
 fixtures.push({room:roomId,id,mode,asset,save:JSON.stringify(engine.snapshot())});
}
process.stdout.write(JSON.stringify({fixtures,declaration:'Four independent initial saved-state fixtures: R24/EN-24 recovery facing right, R12/EN-12 right-facing cooldown (native 1.1 seconds), R26/EN-26 closed patrol, R45/EN-45 windup with 0.6 seconds left. Only earlier chapter goals are complete for access. Player starts 280 world units left of the existing creature at its existing depth, collision checked; timer/target/mode are declared prepared initial conditions, not a played campaign. All later simulation uses actual UI and keyboard. Opposite views are checked separately in PASS12. Complete animations remain unprovided.'}));
"""
    result = subprocess.run([shutil.which('node') or 'node', '--input-type=module', '-',
        (root/'modules/alien-earth/v12/src/alien-earth-core.js').as_uri(),
        (root/'modules/alien-earth/v12/src/alien-earth-data.js').as_uri()], input=js, text=True, capture_output=True, check=True)
    return json.loads(result.stdout)

def read_state(page):
    return page.evaluate('()=>window.__EARTH_QA.state()')

def wait_asset(page, asset, status, drawn=False):
    # Resolve each import/diagnostic value before testing it; no Promise truthiness.
    deadline = time.monotonic() + 10
    while time.monotonic() < deadline:
        row = page.evaluate("""async id=>(await import('./src/alien-earth-raster-v12.js')).getEarthRasterDiagnosticsV12().assets.find(a=>a.id===id)""", asset)
        if row['status'] == status and (not drawn or row['draws'] > 0):
            return row
        if status == 'ready' and row['status'] in ['error', 'unavailable']:
            raise AssertionError('Asset rejected: ' + json.dumps(row))
        page.wait_for_timeout(50)
    raise AssertionError('Asset diagnostic timeout: ' + json.dumps(row))

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--root',type=Path,required=True);ap.add_argument('--source-root',type=Path,required=True)
    ap.add_argument('--standalone',type=Path,required=True);ap.add_argument('--output',type=Path,required=True);args=ap.parse_args()
    root=args.root.resolve();source=args.source_root.resolve();portable=args.standalone.resolve();out=args.output.resolve();out.mkdir(parents=True,exist_ok=True)
    fixture=make_fixtures(source);(out/'fixtures.json').write_text(json.dumps(fixture,ensure_ascii=False,indent=2)+'\n')
    class Handler(http.server.SimpleHTTPRequestHandler):
        def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
        def log_message(self,*a):pass
        def translate_path(self,path):
            if path.split('?')[0]=='/portable.html':return str(portable)
            return super().translate_path(path)
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start()
    origin=f'http://127.0.0.1:{server.server_port}';url=origin+'/dlc/alien-earth/v12/index.html?qa=1'
    report={'ok':False,'fixtureDeclaration':fixture['declaration'],'baseline':'982c2ded572e8d64decf3190c9b6442ec5317fb1','checks':[], 'pageErrors':[], 'resourceErrors':[], 'expectedFaults':[], 'world':[], 'portableScope':'Exact standalone HTML served by HTTP; file:// separately attempted by canonical QA and blocked by administrator before JavaScript. No file:// success claimed.'}
    def passed(name,**data):report['checks'].append({'name':name,'ok':True,**data});print('PASS '+name,flush=True)
    status=1
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=os.environ.get('ATF_CHROMIUM_EXECUTABLE') or shutil.which('chromium'),headless=True,args=['--no-sandbox'],ignore_default_args=['--disable-dev-shm-usage'])
            report['browser']=browser.version
            def context(save=None,language='fr',fault=False):
                entries=[{'name':'atf-language-v185','value':language}]
                if save is not None:entries.append({'name':SAVE_KEY,'value':save})
                ctx=browser.new_context(viewport={'width':1440,'height':900},storage_state={'cookies':[],'origins':[{'origin':origin,'localStorage':entries}]})
                pg=ctx.new_page();pg.on('pageerror',lambda e:report['pageErrors'].append(str(e)))
                def response(res):
                    if res.status>=400:
                        row={'url':res.url,'status':res.status}
                        if fault and res.status==503 and any(res.url.endswith('/'+x+'.png') for x in IDS):report['expectedFaults'].append(row)
                        else:report['resourceErrors'].append(row)
                pg.on('response',response);pg.on('requestfailed',lambda req:report['resourceErrors'].append({'url':req.url,'failure':req.failure}))
                return ctx,pg
            for row in fixture['fixtures']:
                ctx,page=context(row['save']);page.goto(url,wait_until='networkidle');page.locator('#shell[data-state="title"]').wait_for()
                assert page.evaluate('(k)=>localStorage.getItem(k)',SAVE_KEY)==row['save']
                page.locator('#panel [data-act="continue"]').click();page.keyboard.press('Escape');page.locator('#shell[data-state="pause"]').wait_for()
                wait_asset(page, row['asset'], 'ready', drawn=True)
                before=read_state(page);page.wait_for_timeout(120);assert read_state(page)==before,'paused engine state changed'
                page.screenshot(path=str(out/(row['asset']+'-native-room.png')))
                native_canvas = page.locator('#game').evaluate("canvas=>canvas.toDataURL('image/png')")
                (out/(row['asset']+'-native-canvas-paused.png')).write_bytes(base64.b64decode(native_canvas.split(',',1)[1]))
                diagnostic=page.evaluate("""async id=>(await import('./src/alien-earth-raster-v12.js')).getEarthRasterDiagnosticsV12().assets.find(a=>a.id===id)""",row['asset'])
                assert diagnostic['lastDraw']['facing']==1
                page.locator('#panel [data-act="resume"]').click();page.keyboard.down('ArrowRight');page.wait_for_timeout(180);page.keyboard.up('ArrowRight');page.keyboard.press('Escape')
                after=read_state(page);assert after['player']['x']>before['player']['x']+8;assert after['completed']==before['completed']
                page.locator('#panel [data-act="title"]').click();saved=page.evaluate('(k)=>localStorage.getItem(k)',SAVE_KEY);assert saved
                page.reload(wait_until='networkidle');page.locator('#panel [data-act="continue"]').wait_for();assert page.evaluate('(k)=>localStorage.getItem(k)',SAVE_KEY)==saved
                page.locator('#panel [data-act="continue"]').click();page.keyboard.press('Escape');resumed=read_state(page)
                assert abs(resumed['player']['x']-json.loads(saved)['player']['x'])<.001;assert resumed['completed']==before['completed']
                report['world'].append({'asset':row['asset'],'room':row['room'],'initialMode':row['mode'],'diagnostic':diagnostic,'beforeX':before['player']['x'],'afterX':after['player']['x'],'saveReloadPreserved':True,'pauseFrozen':True})
                passed(row['asset']+' uses its existing native encounter; keyboard, pause and save/reload preserved');ctx.close()
            ctx,page=context();page.goto(url,wait_until='networkidle')
            atlas=page.evaluate("""async ids=>{
              const r=await import('./src/alien-earth-raster-v12.js');r.preloadEarthRasterV12();
              const canvas=document.createElement('canvas');canvas.width=1120;canvas.height=600;const c=canvas.getContext('2d');const rows=[];
              for(let i=0;i<ids.length;i++){
                const id=ids[i],spec=r.EARTH_RASTER_ASSETS_V12[id],image=new Image();image.src=r.resolveEarthRasterURLV12(id);await image.decode();
                const probe=document.createElement('canvas');probe.width=image.naturalWidth;probe.height=image.naturalHeight;const p=probe.getContext('2d');p.drawImage(image,0,0);
                const corners=[[0,0],[probe.width-1,0],[0,probe.height-1],[probe.width-1,probe.height-1]].map(([x,y])=>Array.from(p.getImageData(x,y,1,1).data));
                for(let bg=0;bg<2;bg++){
                  const x=i*280,y=bg*300;c.fillStyle=bg?'#f0e9dc':'#142724';c.fillRect(x,y,280,300);c.fillStyle=bg?'#111':'#fff';c.font='15px sans-serif';c.fillText(id+' / '+(bg?'light':'dark'),x+10,y+22);
                  const f=Math.min(245/spec.bounds[2],240/spec.bounds[3]);c.drawImage(image,spec.source[0],spec.source[1],spec.source[2],spec.source[3],x+140+(spec.source[0]-spec.pivot[0])*f,y+278+(spec.source[1]-spec.pivot[1])*f,spec.source[2]*f,spec.source[3]*f);
                }
                rows.push({id,actual:[image.naturalWidth,image.naturalHeight],expected:[spec.width,spec.height],cornerPixels:corners});
              }
              return {declaration:'Detached enlarged alpha/material previews on dark and light backgrounds, not a native room or a full animation.',rows,image:canvas.toDataURL('image/png')};
            }""",IDS)
            (out/'creatures-light-dark-atlas.png').write_bytes(base64.b64decode(atlas.pop('image').split(',',1)[1]));report['atlas']=atlas
            assert all(x['actual']==x['expected'] and all(p[3]<=3 for p in x['cornerPixels']) for x in atlas['rows'])
            passed('all four originals decode; transparent corners verified by real Canvas on light and dark previews');ctx.close()
            # Exact, deliberately returned 503 responses are the fault model, not ignored errors.
            row=fixture['fixtures'][0];ctx,page=context(row['save'],fault=True)
            page.route('**/assets/raster-v12/facehugger-rest.png',lambda route:route.fulfill(status=503,content_type='text/plain',body='declared PNG failure fixture'))
            page.goto(url,wait_until='networkidle');page.locator('#panel [data-act="continue"]').click();page.keyboard.press('Escape')
            wait_asset(page, 'facehugger-rest', 'error')
            fault=page.evaluate("""async()=>{const r=await import('./src/alien-earth-raster-v12.js'),enemy=window.__EARTH_QA.engine().enemies.find(e=>e.id==='EN-24');const cv=document.createElement('canvas'),c=cv.getContext('2d');return {diagnostic:r.getEarthRasterDiagnosticsV12().assets.find(a=>a.id==='facehugger-rest'),drawReturn:r.drawEarthRasterCreatureV12(c,120,100,enemy,0,1)};}""")
            assert fault['drawReturn'] is False and fault['diagnostic']['status']=='error' and fault['diagnostic']['draws']==0;assert len(report['expectedFaults'])==1
            page.screenshot(path=str(out/'facehugger-native-fallback-503.png'));before=read_state(page);page.locator('#panel [data-act="resume"]').click();page.keyboard.down('ArrowRight');page.wait_for_timeout(180);page.keyboard.up('ArrowRight');page.keyboard.press('Escape');assert read_state(page)['player']['x']>before['player']['x']+8
            report['fallback']=fault;passed('declared HTTP 503 rejected by loader; native room remains playable and PNG hook returns false');ctx.close()
            for language in ['fr','en']:
                ctx,page=context(language=language);requests=[];page.on('request',lambda req:requests.append(req.url));page.goto(origin+'/portable.html?qa=1',wait_until='networkidle')
                title=page.locator('#panel').inner_text();expected='TANTALUS FRONTIER · PRODIGY ARCHIVES' if language=='en' else 'TANTALUS FRONTIER · ARCHIVES PRODIGY'
                assert expected in title;assert ('Credits · fan work after season 1 of Alien: Earth' if language=='en' else 'Crédits · œuvre de fan d’après la saison 1 d’Alien: Earth') in title
                page.locator('#panel [data-act="new"]').click();page.locator('#panel [data-act="start"]').click();first=read_state(page);page.keyboard.down('ArrowRight');page.wait_for_timeout(180);page.keyboard.up('ArrowRight');page.keyboard.press('Escape');assert read_state(page)['player']['x']>first['player']['x']+8
                decoded=page.evaluate("""async ids=>Promise.all(ids.map(async id=>{const source=globalThis.EARTH_RASTER_INLINE_V12['assets/raster-v12/'+id+'.png'];const image=new Image();image.src=source;await image.decode();return {id,width:image.naturalWidth,height:image.naturalHeight};}))""",IDS)
                assert len(requests)==1 and requests[0]==origin+'/portable.html?qa=1',requests
                passed('exact portable HTML runs via HTTP with '+language+' voice/credit, keyboard and four embedded creature images',decoded=decoded,requests=requests);ctx.close()
            assert not report['pageErrors'] and not report['resourceErrors'],report
            browser.close();report['ok']=True;status=0
    except Exception as e:
        report['error']=str(e);report['traceback']=traceback.format_exc();traceback.print_exc()
    finally:
        server.shutdown();(out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({'ok':report['ok'],'checks':len(report['checks']),'report':str(out/'report.json')}));return status
if __name__=='__main__':raise SystemExit(main())
