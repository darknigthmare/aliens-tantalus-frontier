"""Native Blackout inspection/save controls plus independent same-source renderer comparisons.

Inspection is the prototype's public F9 tool, not campaign progression. Renderer
fixtures use a separate engine and never assign the live engine's state or clock.
"""
import argparse
import base64
from datetime import datetime, timezone
import hashlib
import json
import os
from pathlib import Path
from urllib.request import urlopen
from playwright.sync_api import sync_playwright

PROBE = """(() => {const old=CanvasRenderingContext2D.prototype.drawImage;
 globalThis.__blackoutArtQA={draws:[],ready:false};
 CanvasRenderingContext2D.prototype.drawImage=function(im,...args){const result=old.call(this,im,...args);
 const src=String(im?.currentSrc||im?.src||'');if(src.includes('/art-pass8/screenwide.png')||(globalThis.BO_ASSETS&&src==='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(BO_ASSETS.screenwide))){
 __blackoutArtQA.draws.push({canvas:this.canvas.id,kind:src.includes('/art-pass8/')?'raster':'native',args});
 if(__blackoutArtQA.draws.length>200)__blackoutArtQA.draws.shift();}return result;};})();"""
FIXTURE = """async () => {await BO_RENDER.ready;const before=JSON.stringify(blackout.snapshot()),storage=JSON.stringify({...localStorage});
 const e=new BO.BlackoutEngine({seed:26319});e.loadSector(2,false);e.paused=true;e.cameraTo('transit-2');if(e.v4)e.v4.cameraDelay=0;
 const c=document.createElement('canvas');c.width=1000;c.height=560;c.id='pass8-renderer-fixture';BO_RENDER.drawScene(c,e);
 const d=c.getContext('2d').getImageData(0,0,1000,560).data;let bin='';for(let i=0;i<d.length;i+=16000)bin+=String.fromCharCode(...d.subarray(i,i+16000));
 return {pixels:btoa(bin),png:c.toDataURL('image/png'),camera:e.camera,draws:__blackoutArtQA.draws.filter(x=>x.canvas===c.id),liveUnchanged:before===JSON.stringify(blackout.snapshot())&&storage===JSON.stringify({...localStorage})};}"""

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--root',type=Path,required=True);p.add_argument('--base',required=True);p.add_argument('--output',type=Path,required=True);a=p.parse_args()
    root=a.root.resolve();out=a.output.resolve();base=a.base.rstrip('/')
    if out==root or root in out.parents:p.error('Evidence must stay outside the checkout')
    out.mkdir(parents=True,exist_ok=True)
    paths=['dlc/alien-blackout/index.html','dlc/alien-blackout/expedition.html','dlc/alien-blackout/visual-pass8.html','dlc/alien-blackout/visual-pass8-en.html','dlc/alien-blackout/art-pass8/screenwide.png','dlc/expedition-voice/alien-blackout-en.html','dlc/expedition-voice/index.html','src/dlc-voice-v188.js','src/dlc-voice-texts-v188.js']
    pins={path:hashlib.sha256((root/path).read_bytes()).hexdigest() for path in paths}
    report={'startedAt':datetime.now(timezone.utc).isoformat(),'checks':[],'captures':[],'pageErrors':[],'intentionalFailedRequests':[],'sourceSha256':pins,
      'scope':'Real native start, pause, save/export/reload-resume and F9 inspection on1440/390; separate FR/EN renderer fixtures; missing/delayed raster. No complete campaign or 1:1 canon claim.'}
    def flush():(out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    def check(name,ok,details=None):
        report['checks'].append({'name':name,'ok':bool(ok),'details':details});flush();print(('PASS ' if ok else 'FAIL ')+name,flush=True)
        if not ok:raise AssertionError(name)
    def capture(page,name):
        path=out/(name+'.png');page.screenshot(path=str(path));report['captures'].append({'name':name,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()});flush()
    def ready(frame):frame.evaluate('BO_RENDER.ready.then(()=>{__blackoutArtQA.ready=true})');frame.wait_for_function('__blackoutArtQA.ready')
    def fixture(frame):return frame.evaluate(FIXTURE)
    def compare(ref,current):
        left=base64.b64decode(ref['pixels']);right=base64.b64decode(current['pixels']);changed=outside=0
        for i in range(0,len(left),4):
            if left[i:i+4]!=right[i:i+4]:
                changed+=1;x=(i//4)%1000;y=(i//4)//1000
                if not(704<=x<752 and 200<=y<260):outside+=1
        return {'changedPixels':changed,'outsideNativePropEnvelope':outside}
    try:
        for path,sha in pins.items():check('Served bytes match '+path,hashlib.sha256(urlopen(base+'/'+path).read()).hexdigest()==sha)
        with sync_playwright() as pw:
            browser=pw.chromium.launch(headless=True,executable_path=os.environ.get('ATF_CHROMIUM_EXECUTABLE','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage']);report['browserVersion']=browser.version
            native=browser.new_context();native.add_init_script(PROBE);page=native.new_page();page.goto(base+'/dlc/alien-blackout/index.html');ready(page);ref=fixture(page);reference_page=page
            check('Independent baseline fixture leaves live engine/save unchanged',ref['liveUnchanged'] and ref['camera']=='transit-2')
            for width in [1440,390]:
                context=browser.new_context(viewport={'width':width,'height':1000},is_mobile=width<500,has_touch=True,accept_downloads=True);context.add_init_script(PROBE);page=context.new_page();page.on('pageerror',lambda e:report['pageErrors'].append(str(e)))
                page.goto(base+'/dlc/alien-blackout/expedition.html');f=page.locator('#alien-blackout-game').element_handle().content_frame();ready(f)
                check('Host opens derived FR page '+str(width),f.url.endswith('/visual-pass8.html'))
                f.locator('#difficulty').select_option('recit');f.locator('#start').click();f.wait_for_function("blackout.status==='playing'");f.locator('#pause').click();f.wait_for_function('blackout.paused');f.locator('#system-open').click();f.locator('#save').click()
                saved=f.evaluate("localStorage.getItem('tantalus.dlc.blackout.save.v7')");check('Native save is written '+str(width),bool(saved))
                with page.expect_download() as downloaded:f.locator('#export').click()
                path=out/('native-export-'+str(width)+'.json');downloaded.value.save_as(str(path));check('Native public export equals checkpoint '+str(width),json.loads(path.read_text())==json.loads(saved))
                page.reload();f=page.locator('#alien-blackout-game').element_handle().content_frame();ready(f);f.locator('#resume').click();f.wait_for_function("blackout.status==='playing'")
                expected=reference_page.evaluate('payload=>{const e=new BO.BlackoutEngine();e.restore(payload);return {crew:e.snapshot().state.crew,energy:e.energy}}',json.loads(saved))
                check('Native reload/resume matches original restore semantics '+str(width),f.evaluate('({crew:blackout.snapshot().state.crew,energy:blackout.energy})')==expected)
                page.keyboard.press('F9');f.locator('#inspect-sector').select_option('2');f.locator('#inspect-room').select_option('transit-2');f.locator('#inspect-enter').click();f.wait_for_function("app.inspection&&blackout.camera==='transit-2'")
                f.wait_for_function("__blackoutArtQA.draws.some(x=>x.canvas==='scene'&&x.kind==='raster')");check('Native F9 inspection consumes raster in exact48×60 envelope '+str(width),f.evaluate("__blackoutArtQA.draws.some(x=>x.canvas==='scene'&&x.kind==='raster'&&JSON.stringify(x.args)==='[704,200,48,60]')"));capture(page,'native-inspection-'+str(width))
                check('Inspection cannot overwrite saved campaign '+str(width),f.evaluate("saved=>app.save(true)===false&&localStorage.getItem('tantalus.dlc.blackout.save.v7')===saved",saved))
                current=fixture(f);delta=compare(ref,current);check('Only existing prop pixels change '+str(width),current['liveUnchanged'] and delta['changedPixels']>0 and delta['outsideNativePropEnvelope']==0,delta);context.close()
            en=browser.new_context();en.add_init_script(PROBE);en.add_init_script("localStorage.setItem('atf-language-v185','en')");page=en.new_page();page.goto(base+'/dlc/expedition-voice/?x=alien-blackout');outer=page.locator('#expedition-voice-frame').element_handle().content_frame();outer.wait_for_function("document.querySelector('#alien-blackout-game')?.src.endsWith('/visual-pass8-en.html')");f=outer.locator('#alien-blackout-game').element_handle().content_frame();ready(f);f.wait_for_function("performance.getEntriesByType('resource').some(r=>r.name.endsWith('/screenwide.png'))");page.wait_for_timeout(100);current=fixture(f)
            check('English voice host opens exact derived route',f.url.endswith('/dlc/alien-blackout/visual-pass8-en.html'))
            check('English derivative consumes same raster with native English UI',f.evaluate("document.documentElement.lang==='en'") and any(d['kind']=='raster' for d in current['draws']));capture(page,'english-voice-host');en.close()
            failed=browser.new_context();failed.add_init_script(PROBE);failed.route('**/art-pass8/screenwide.png',lambda r:r.abort());page=failed.new_page();page.on('requestfailed',lambda r:report['intentionalFailedRequests'].append({'url':r.url,'error':r.failure}));page.goto(base+'/dlc/alien-blackout/visual-pass8.html');ready(page);current=fixture(page);delta=compare(ref,current)
            check('Missing PNG keeps native SVG call-for-call pixels',delta['changedPixels']==0 and current['liveUnchanged'] and any(d['kind']=='native' for d in current['draws']),delta);failed.close()
            delayed=browser.new_context();delayed.add_init_script(PROBE);held=[];delayed.route('**/art-pass8/screenwide.png',lambda r:held.append(r));page=delayed.new_page();page.goto(base+'/dlc/alien-blackout/visual-pass8.html',wait_until='domcontentloaded');ready(page)
            check('Pending PNG does not block native ready',bool(held));current=fixture(page);check('Pending image retains SVG pixels',compare(ref,current)['changedPixels']==0)
            page.locator('#difficulty').select_option('recit');page.locator('#start').click();before=page.evaluate('blackout.t');page.wait_for_function('before=>blackout.t>before',arg=before);page.wait_for_timeout(700);after=page.evaluate('blackout.t');check('Real native clock advances before any raster fulfillment',after>before,{'nativeSeconds':after-before,'wallObservationMilliseconds':700,'note':'The existing native loop caps per-frame dt; no assertion equates simulation time to wall time.'})
            held.pop().fulfill(path=str(root/'dlc/alien-blackout/art-pass8/screenwide.png'));page.wait_for_timeout(150);current=fixture(page);check('Late PNG decode becomes visible through native rendering',any(d['kind']=='raster' for d in current['draws']) and current['liveUnchanged']);delayed.close();native.close();browser.close()
        check('No page error',not report['pageErrors']);check('Only declared fallback request fails',len(report['intentionalFailedRequests'])==1 and report['intentionalFailedRequests'][0]['url'].endswith('/screenwide.png'))
        check('Pinned source bytes remain unchanged',pins=={path:hashlib.sha256((root/path).read_bytes()).hexdigest() for path in paths});report['ok']=True
    except Exception as error:report['ok']=False;report['error']=str(error);raise
    finally:report['finishedAt']=datetime.now(timezone.utc).isoformat();flush()

if __name__=='__main__':main()
