"""Native loot/hiding/export journeys for the nine existing image admissions.

No live position, progression, clock, RNG or input state is assigned. A read-only
Canvas provenance observer identifies the images actually drawn by the game.
The longer canonical fidelity QA separately covers every placement and dossier.
"""
import argparse
from datetime import datetime, timezone
import hashlib
import importlib.util
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

PROBE = """(() => {
 const state=globalThis.__isolationPass8={draws:[],sources:new WeakMap(),nativeCase:null};
 const original=CanvasRenderingContext2D.prototype.drawImage;
 CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
  const result=original.call(this,image,...args),src=String(image?.currentSrc||image?.src||'');
  const tag=src.includes('/fidelity/assets/')?new URL(src,location.href).pathname.split('/').pop():state.sources.get(image);
  if(tag)state.sources.set(this.canvas,tag);
  if(this.canvas.id==='game'&&(tag||image===state.nativeCase))state.draws.push({tag:tag||null,nativeCase:image===state.nativeCase,at:performance.now()});
  if(state.draws.length>2000)state.draws.splice(0,1000);return result;
 };
})();"""

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root',type=Path,default=Path(__file__).resolve().parent.parent)
    parser.add_argument('--base')
    parser.add_argument('--output',type=Path,required=True)
    args=parser.parse_args();root=args.root.resolve();output=args.output.resolve()
    if output==root or root in output.parents:parser.error('Evidence must stay outside the checkout')
    output.mkdir(parents=True,exist_ok=True)
    spec=importlib.util.spec_from_file_location('isolation_helpers',Path(__file__).with_name('qa-alien-isolation-integration.py'))
    helpers=importlib.util.module_from_spec(spec);spec.loader.exec_module(helpers)
    report={'schema':8,'startedAt':datetime.now(timezone.utc).isoformat(),'checks':[],'captures':[],'pageErrors':[],'requestFailures':[],
      'scope':'Real first-room keyboard loot, hide/unhide, save-station, public export/import and reload/Continue; no native state or clock assignments. Separate failed-open-image context.',
      'observer':'Read-only drawImage provenance through normalized canvases; original method, arguments and return retained.',
      'limits':['Not a complete Isolation campaign or franchise1:1 approval','No new locker-open state is invented']}
    def flush():(output/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    def check(name,ok,detail=None):
        report['checks'].append({'name':name,'ok':bool(ok),'detail':detail});flush();print(('PASS ' if ok else 'FAIL ')+name,flush=True)
        if not ok:raise AssertionError(name)
    def frame(page):
        f=page.locator('#isolation-game').element_handle().content_frame();f.locator('body[data-ready="true"]').wait_for(state='attached');f.wait_for_function("['ready','partial'].includes(document.body.dataset.visualPack)");return f
    def walk(page,f,x,y):
        for _ in range(90):
            pos=f.evaluate('({x:__isolation.engine.s.x,y:__isolation.engine.s.y})');dx=x-pos['x'];dy=y-pos['y']
            if abs(dx)<6 and abs(dy)<6:return
            horizontal=abs(dx)>=abs(dy);key=('d' if dx>0 else 'a') if horizontal else ('s' if dy>0 else 'w');distance=abs(dx) if horizontal else abs(dy)
            try:page.keyboard.down(key);page.wait_for_timeout(min(160,max(30,distance/205*1000)))
            finally:page.keyboard.up(key)
        raise AssertionError('Physical first-room route did not reach waypoint')
    def approach(page,f,p):
        walk(page,f,f.evaluate('__isolation.engine.s.x'),250);walk(page,f,p['x'],250);walk(page,f,p['x'],p['y'])
    def hold(page,f,predicate):
        try:page.keyboard.down('e');f.wait_for_function(predicate)
        finally:page.keyboard.up('e')
    def capture(page,name):
        p=output/(name+'.png');page.screenshot(path=str(p));report['captures'].append({'name':name,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()});flush()
    try:
        with helpers.static_site(root,args.base) as base,sync_playwright() as pw:
            browser=pw.chromium.launch(headless=True,executable_path=os.environ.get('ATF_CHROMIUM_EXECUTABLE','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
            report['browserVersion']=browser.version
            for width in [1440,390]:
                context=browser.new_context(viewport={'width':width,'height':1000},has_touch=True,is_mobile=width<500,accept_downloads=True)
                context.add_init_script(PROBE);page=context.new_page();page.set_default_timeout(30000)
                page.on('pageerror',lambda e:report['pageErrors'].append(str(e)))
                page.goto(base+'/dlc/alien-isolation/index.html',wait_until='load');f=frame(page)
                check('All38 images load '+str(width),f.evaluate('__isolationVisualV1.snapshot().loaded.length===38 && !__isolationVisualV1.snapshot().failed.length'))
                f.locator('#difficulty').select_option('recit');f.locator('#newGame').click();f.wait_for_function('__isolation.started')
                props=f.evaluate("Object.fromEntries(['loot','hide','save'].map(kind=>[kind,__isolation.engine.room.props.find(p=>p.interactive===kind)]))")
                f.evaluate("__isolationPass8.nativeCase=__isolation.renderer.images['props/case.svg'];__isolationPass8.draws=[]")
                before=f.evaluate('({...__isolation.engine.s.inventory})');approach(page,f,props['loot'])
                hold(page,f,'__isolation.engine.s.opened.includes('+json.dumps(props['loot']['id'])+')')
                f.wait_for_function("__isolationPass8.draws.some(x=>x.tag==='supply-case-open.png')")
                after=f.evaluate('({...__isolation.engine.s.inventory})')
                check('Real loot owns its opened art and exact resources '+str(width),all(after[k]==before[k]+n for k,n in [('scrap',2),('chemical',1),('battery',1)]),{'before':before,'after':after,'prop':props['loot']['id']});capture(page,'loot-open-'+str(width))
                approach(page,f,props['hide']);hold(page,f,'__isolation.engine.s.hidden==='+json.dumps(props['hide']['id']))
                check('Real hiding keeps the closed locker and native breathing overlay '+str(width),f.evaluate("__isolationPass8.draws.some(x=>x.tag==='locker-closed.png')&&!__isolation.engine.s.opened.includes(__isolation.engine.s.hidden)"));capture(page,'locker-hidden-'+str(width))
                hold(page,f,'__isolation.engine.s.hidden===null');check('Real unhide releases the operator '+str(width),f.evaluate('__isolation.engine.s.hidden===null'))
                approach(page,f,props['save']);old=f.evaluate('localStorage.getItem(__isolation.CONTENT.meta.saveKey)')
                try:page.keyboard.down('e');f.wait_for_function('old=>localStorage.getItem(__isolation.CONTENT.meta.saveKey)!==old',arg=old)
                finally:page.keyboard.up('e')
                saved=f.evaluate('localStorage.getItem(__isolation.CONTENT.meta.saveKey)');check('Native station saves the opened case '+str(width),props['loot']['id'] in json.loads(saved)['state']['opened'])
                f.locator('[data-panel="pause"]').click()
                with page.expect_download() as downloaded:f.locator('[data-action="export"]').click()
                export=output/('native-export-'+str(width)+'.json');downloaded.value.save_as(str(export));check('Public export is the exact native checkpoint '+str(width),export.read_text()==saved)
                page.reload(wait_until='load');f=frame(page);f.locator('#continueGame').click();f.wait_for_function('__isolation.started')
                check('Reload/Continue retain real inventory and opened case '+str(width),f.evaluate('({opened:__isolation.engine.s.opened,inventory:__isolation.engine.s.inventory})')=={'opened':json.loads(saved)['state']['opened'],'inventory':json.loads(saved)['state']['inventory']})
                f.locator('[data-panel="pause"]').click();page.on('dialog',lambda d:d.accept());f.locator('#importSave').set_input_files(str(export));f.wait_for_function("getComputedStyle(document.querySelector('#modal')).display==='none'")
                check('Public import retains the native case state '+str(width),f.evaluate('__isolation.engine.s.opened.includes('+json.dumps(props['loot']['id'])+')'));capture(page,'native-import-'+str(width));context.close()
            context=browser.new_context(viewport={'width':1440,'height':1000});context.add_init_script(PROBE)
            context.route('**/fidelity/assets/supply-case-open.png',lambda route:route.abort());page=context.new_page();page.set_default_timeout(30000)
            page.on('requestfailed',lambda q:report['requestFailures'].append({'url':q.url,'error':q.failure}));page.goto(base+'/dlc/alien-isolation/index.html',wait_until='load');f=frame(page);f.locator('#difficulty').select_option('recit');f.locator('#newGame').click();f.wait_for_function('__isolation.started')
            loot=f.evaluate("__isolation.engine.room.props.find(p=>p.interactive==='loot')");f.evaluate("__isolationPass8.nativeCase=__isolation.renderer.images['props/case.svg'];__isolationPass8.draws=[]")
            approach(page,f,loot);hold(page,f,'__isolation.engine.s.opened.includes('+json.dumps(loot['id'])+')');f.wait_for_function('__isolationPass8.draws.some(x=>x.nativeCase)')
            check('Missing open PNG preserves real loot and native SVG',f.evaluate("__isolationVisualV1.snapshot().failed.some(x=>x.id==='supply-case-open')&&!__isolationPass8.draws.some(x=>x.tag==='supply-case-open.png')"));capture(page,'missing-open-image-fallback');context.close();browser.close()
        check('No page error',not report['pageErrors'],report['pageErrors']);check('Only the declared image request fails',bool(report['requestFailures']) and all('/supply-case-open.png' in x['url'] for x in report['requestFailures']),report['requestFailures']);report['ok']=True
    except Exception as error:report['ok']=False;report['error']=str(error);raise
    finally:report['finishedAt']=datetime.now(timezone.utc).isoformat();flush()

if __name__=='__main__':main()
