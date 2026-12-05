"""Native Save imports and Command details for the eight-piece QZ17 dossier.

Initial acquired clues/decisions are declared fixtures, not campaign wins. The
browser never writes the live save. Both-flags ambiguity is tested in Node;
native import normalises such flags from its one recorded route decision.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import traceback
from urllib.parse import urlparse
from urllib.request import urlopen
from playwright.sync_api import sync_playwright

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base',default=os.environ.get('ATF_BASE_URL','http://127.0.0.1:4190'))
parser.add_argument('--output',type=Path,required=True)
args=parser.parse_args()
repo=Path(__file__).resolve().parents[1];output=args.output.resolve()
if output==repo or repo in output.parents or output.exists() and any(output.iterdir()):
    parser.error('Use a new evidence directory outside the checkout.')
output.mkdir(parents=True,exist_ok=True)
provenance=json.loads((repo/'docs/development/QZ17_DOSSIER_ILLUSTRATIONS_V189_20261202.json').read_text())
paths={a['path'] for a in provenance['assets']}
new_paths={'/assets/story/qz17-v189/pda-email.png','/assets/story/qz17-v189/written-order.png'}
ids=['pda-email','seal-or-cradle','priority-1843','bishop-directive','depot-cradles','cassius-orders','wren-testimony','written-order']
report={'ok':False,'checks':[],'captures':[],'pageErrors':[],'unexpectedResourceErrors':[],
    'expectedImageErrors':[],'imageRequests':[],'fixtures':[],
    'method':'Native Save import, Command navigation, acquired details by pointer and keyboard, settings language control, mobile viewport and real profile reload. Browser evaluation reads evidence only.',
    'limits':['Acquired pieces and route decisions are declared initial fixtures, never rewards created by viewing artwork.',
        'Other native consumers may already request reused Wren/CASSIUS/route images; only the two new originals are asserted globally unrequested before opening.',
        'Both-flags ambiguity is covered by Node. Native import derives one flag from the declared decision; no live profile or migration is altered.',
        'The existing page-unload handler credits session playSeconds on reload; evidence and all other tracked counters must remain unchanged.',
        'CASSIUS alone uses the documented native 640x280 cover crop and existing directive painter; other images remain complete.',
        'Automated UI observations are not campaign completion or human/franchise 1:1 approval.']}
source_paths=['src/story-dossier-illustrations-v188.js','src/story-dossier-illustrations-v189.js','src/story-dossier-v188.js',
    'src/content-gap-slots-v188.js','src/app.js','styles.css',*[p.lstrip('/') for p in sorted(paths)]]

def digests():
    return {p:hashlib.sha256((repo/p).read_bytes()).hexdigest() for p in source_paths}

def passed(name,**details):
    report['checks'].append({'name':name,'ok':True,**details});print('PASS '+name,flush=True)

def open_view(page,view):
    target=page.locator(f'[data-panel="{view}"].active')
    if target.is_visible():return
    if page.locator('#exit-hub').is_visible():
        page.locator('#exit-hub').click();page.wait_for_function('()=>!document.documentElement.classList.contains("hub-mode")')
        if target.is_visible():return
    if page.locator('#menu-toggle').is_visible() and 'open' not in (page.locator('.rail').get_attribute('class') or '').split():page.locator('#menu-toggle').click()
    page.locator(f'#nav [data-view="{view}"]').click();target.wait_for(state='visible')

def evidence(page):
    return page.evaluate("""async()=>{
      const s=globalThis.__ATF_V51__.saveSystem.data;
      const {storyDossierV188,finalChoiceOptionsV188}=await import('/src/story-dossier-v188.js');
      return {dossier:storyDossierV188(s),options:finalChoiceOptionsV188(s),archives:s.narrativeArchives,
        relay:s.archiveRelayArchivesV122,story:s.storyCampaignV188,completed:s.galaxy.completedCampaignIds,
        resources:s.galaxy.resources,statistics:s.statistics};
    }""")

def fixture(mode):
    code="""
import {createDefaultSave,migrateSave} from './src/save.js';
import {CINEMATIC_IDS_V188} from './src/story-cinematics-v188.js';
import {ARCHIVE_RELAY_DOCUMENT_IDS_V122} from './src/archive-relay-state-v122.js';
import {NARRATIVE_COLLECTABLES_V68} from './src/narrative-collectables-v68.js';
import {storyDossierV188} from './src/story-dossier-v188.js';
import {chooseCassiusV188} from './src/station-asphodele-v188.js';
const mode=process.argv[1],s=createDefaultSave(),held=!['empty','partial'].includes(mode);
s.needsPlayerCreationV84=false;s.player.name='QA QZ17 V189 '+mode;s.scene='hub';s.settings.language='fr';s.settings.reducedMotion=true;
s.storyCampaignV188.cinematicsSeen=[...CINEMATIC_IDS_V188];
if(mode==='partial')s.narrativeArchives.discovered['qz17-pda-loading-chief']=true;
if(held){
 for(const d of NARRATIVE_COLLECTABLES_V68)s.narrativeArchives.discovered[d.id]=true;
 s.narrativeArchives.decisions['qz17-route-verdict']=mode==='cradle'?'follow-maintenance-trace':'secure-quarantine-evidence';
 s.archiveRelayArchivesV122={schema:122,case:{id:'qz18-last-relay',operationId:'operation-1-special-archive-relay',verdict:'delayed-distress',documentIds:[...ARCHIVE_RELAY_DOCUMENT_IDS_V122],completedDay:1,completedHour:18}};
 s.storyCampaignV188.interlude={phase:'resolved',crisisId:'qa-art',outcome:'captured'};
 s.galaxy.completedCampaignIds.push('special-black-cocoon','station-s2','colony-a-quai');
 s.storyCampaignV188.addedMissionsV188={'story-recuperation':{intel:['order'],spotted:false}};
 // A declared earlier native decision prevents its mandatory return dialog
 // from interrupting later language/reload checks. Viewing artwork never
 // takes or changes this decision.
 if(!chooseCassiusV188(s,'restrain'))throw Error('Prior CASSIUS decision was not admissible');
}
const migrated=migrateSave(s);
if(storyDossierV188(migrated).count!==(held?8:0))throw Error('Acquired fixture did not survive native migration');
if(mode==='both')migrated.narrativeArchives.unlockedFlags.push('qz17-maintenance-bypass');
process.stdout.write(JSON.stringify(migrated));
"""
    raw=subprocess.run(['node','--input-type=module','-e',code,mode],cwd=repo,capture_output=True,check=True).stdout
    path=output/(mode+'-fixture.json');path.write_bytes(raw)
    report['fixtures'].append({'mode':mode,'file':path.name,'sha256':hashlib.sha256(raw).hexdigest(),
        'declaration':'No clue' if mode=='empty' else 'One PDA document; no contradiction' if mode=='partial' else 'Eight previously acquired native pieces, one declared QZ17 route decision and a prior native restrain-CASSIUS decision; no campaign is played in this fixture.',
        'bothFlagsInput':mode=='both'})
    return raw

def import_fixture(page,mode):
    raw=fixtures[mode];page.goto(args.base,wait_until='domcontentloaded');page.locator('#title-start').click(timeout=45000)
    page.locator('#title-options').click();page.locator('#save-import').set_input_files({'name':'qz17-v189.json','mimeType':'application/json','buffer':raw})
    page.wait_for_function('name=>globalThis.__ATF_V51__?.saveSystem.data.player.name===name',arg='QA QZ17 V189 '+mode)
    open_view(page,'command');page.locator('#story-dossier-v188').wait_for(state='visible')

def capture(page,name,selector='#story-dossier-v188'):
    page.locator(selector).screenshot(path=str(output/name));report['captures'].append(name)

def detail(page,piece):return page.locator(f'#story-dossier-v188 details[data-piece="{piece}"]')

def opened_visual(page,piece):
    row=detail(page,piece);summary=row.locator('summary')
    if piece=='written-order':summary.focus();summary.press('Enter')
    else:summary.click()
    visual=row.locator('canvas' if piece=='cassius-orders' else 'img')
    visual.wait_for(state='visible')
    if piece!='cassius-orders':visual.evaluate('(img)=>img.decode()')
    return row,visual

start=digests();report['sourceSha256Before']=start
fixtures={mode:fixture(mode) for mode in ['empty','partial','seal','cradle','both']}
try:
    report['httpSourceIdentity']={}
    for path in ['src/story-dossier-illustrations-v188.js','src/story-dossier-illustrations-v189.js']:
        remote=hashlib.sha256(urlopen(args.base+'/'+path).read()).hexdigest()
        assert remote==start[path];report['httpSourceIdentity'][path]=remote
    passed('served V188 and V189 module bytes match this checkout')
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True,executable_path=os.environ.get('ATF_CHROMIUM_EXECUTABLE','/usr/bin/chromium'),args=['--no-sandbox'])
        def new_page(label,failed=None):
            context=browser.new_context(viewport={'width':1440,'height':1000},service_workers='block');page=context.new_page()
            page.on('pageerror',lambda error:report['pageErrors'].append(str(error)))
            page.on('request',lambda request:report['imageRequests'].append({'scenario':label,'path':urlparse(request.url).path}) if urlparse(request.url).path in paths else None)
            def response(response):
                path=urlparse(response.url).path
                if response.status>=400 and path!='/favicon.ico':
                    (report['expectedImageErrors'] if path==failed else report['unexpectedResourceErrors']).append({'scenario':label,'path':path,'status':response.status})
            page.on('response',response)
            if failed:page.route('**'+failed,lambda route:route.fulfill(status=404,content_type='text/plain',body='Declared image failure'))
            page.add_init_script("""(()=>{
              const paint=CanvasRenderingContext2D.prototype.fillText;
              CanvasRenderingContext2D.prototype.fillText=function(...args){
                if(this.canvas.dataset.nativeEvidence==='cassius-core'){
                  const key=this.canvas;key.__nativeTexts||=[];key.__nativeTexts.push(args[0]);}
                return paint.apply(this,args);};
            })()""")
            return context,page

        for mode in ['empty','partial']:
            context,page=new_page(mode);import_fixture(page,mode);page.wait_for_timeout(120)
            assert page.locator('#story-dossier-v188 li').count()==8
            assert page.locator('#story-dossier-v188 details, #story-dossier-v188 img, #story-dossier-v188 canvas').count()==0
            assert not [r for r in report['imageRequests'] if r['scenario']==mode and r['path'] in new_paths]
            assert evidence(page)['dossier']['count']==0
            passed(mode+' profile creates no acquired illustration DOM or new-original request');context.close()

        context,page=new_page('all-eight-seal');import_fixture(page,'seal');before=evidence(page)
        assert before['dossier']['count']==8 and page.locator('#story-dossier-v188 details').count()==8
        assert page.locator('#story-dossier-v188 img, #story-dossier-v188 canvas').count()==0
        assert not [r for r in report['imageRequests'] if r['scenario']=='all-eight-seal' and r['path'] in new_paths]
        assert detail(page,'seal-or-cradle').get_attribute('data-variant')=='seal-fragment'
        passed('eight acquired rows expose collapsed details without requesting the two new originals')
        for piece in ids:
            row,visual=opened_visual(page,piece)
            metrics=visual.evaluate('(e)=>({w:e.clientWidth,h:e.clientHeight,nw:e.naturalWidth||e.width,nh:e.naturalHeight||e.height,alt:e.alt||e.getAttribute("aria-label")})')
            assert metrics['w']>0 and metrics['h']>0 and len(metrics['alt'])>50
            assert abs(metrics['w']/metrics['h']-metrics['nw']/metrics['nh'])<.025
            if piece=='cassius-orders':
                assert (metrics['nw'],metrics['nh'])==(640,280)
                texts=visual.evaluate('(c)=>c.__nativeTexts')
                assert texts==['SEEGSON · CASSIUS','CONSIGNES ARCHIVÉES','1 · QUARANTAINE · STATION ET COCYTE','2 · PRIORITÉ CARGAISON','3 · PRÉSERVATION DES ACTIFS']
                report['cassiusFrenchTexts']=texts
            assert evidence(page)==before
            passed('owned '+piece+' reaches its exact source or native composite without changing evidence',dimensions=metrics)
            if piece in ['pda-email','seal-or-cradle','cassius-orders','wren-testimony','written-order']:capture(page,piece+'-desktop.png',f'#story-dossier-v188 details[data-piece="{piece}"]')
        assert detail(page,'wren-testimony').locator('figcaption').inner_text()=='Tomas Wren · témoin du quai'
        page.set_viewport_size({'width':390,'height':844})
        for piece in ids:
            row=detail(page,piece);row.scroll_into_view_if_needed();visual=row.locator('canvas' if piece=='cassius-orders' else 'img')
            m=visual.evaluate('(e)=>({w:e.clientWidth,h:e.clientHeight,right:e.getBoundingClientRect().right,nw:e.naturalWidth||e.width,nh:e.naturalHeight||e.height})')
            assert m['right']<=390.5 and abs(m['w']/m['h']-m['nw']/m['nh'])<.025
        capture(page,'cassius-mobile.png','#story-dossier-v188 details[data-piece="cassius-orders"]')
        passed('all eight visuals retain their complete-source ratio or native CASSIUS ratio at 390px')
        open_view(page,'settings');page.locator('#language-select-v185').select_option('en');open_view(page,'command')
        row,canvas=opened_visual(page,'cassius-orders')
        texts=canvas.evaluate('(c)=>c.__nativeTexts')
        assert texts==['SEEGSON · CASSIUS','ARCHIVED DIRECTIVES','1 · QUARANTINE · STATION AND COCYTE','2 · CARGO PRIORITY','3 · ASSET PRESERVATION']
        assert row.locator('figcaption').inner_text()=='Reconstruction';report['cassiusEnglishTexts']=texts
        row,wren=opened_visual(page,'wren-testimony');assert row.locator('figcaption').inner_text()=='Tomas Wren · quay witness'
        assert 'witness' in wren.get_attribute('alt');assert evidence(page)==before
        passed('native language control translates evidence, captions and witness identity without adding directives')
        page.reload(wait_until='domcontentloaded');page.locator('#title-start').click(timeout=45000);page.locator('#title-continue').click();open_view(page,'command')
        after_reload=evidence(page)
        report['reloadEvidenceBefore']=before;report['reloadEvidenceAfter']=after_reload
        assert after_reload['statistics']['playSeconds']>=before['statistics']['playSeconds']
        expected_reload=json.loads(json.dumps(before))
        expected_reload['statistics']['playSeconds']=after_reload['statistics']['playSeconds']
        assert after_reload==expected_reload and page.locator('#story-dossier-v188 details').count()==8
        assert page.locator('#story-dossier-v188 img, #story-dossier-v188 canvas').count()==0
        opened_visual(page,'written-order');passed('real profile reload preserves eight clues and resets all lazy details',
            nativePlaySecondsBefore=before['statistics']['playSeconds'],nativePlaySecondsAfter=after_reload['statistics']['playSeconds']);context.close()

        for mode,variant in [('cradle','opened-cradle'),('both','seal-fragment')]:
            context,page=new_page(mode);import_fixture(page,mode);before=evidence(page)
            assert before['dossier']['count']==8 and detail(page,'seal-or-cradle').get_attribute('data-variant')==variant
            if mode=='both':
                assert 'qz17-maintenance-bypass' not in before['archives']['unlockedFlags']
                assert 'qz17-quarantine-lock' in before['archives']['unlockedFlags']
                passed('both-flags input is normalised from its one native route decision; ambiguity is not injected')
            row,image=opened_visual(page,'seal-or-cradle');assert image.get_attribute('src').endswith('qz17-cradle-breached.png' if mode=='cradle' else 'seal-fragment.png')
            assert evidence(page)==before;capture(page,mode+'-route.png','#story-dossier-v188 details[data-piece="seal-or-cradle"]')
            passed(mode+' declared route selects only its native object');context.close()

        for piece,path in [('written-order','/assets/story/qz17-v189/written-order.png'),('cassius-orders','/assets/content/v188/cassius-core.png')]:
            context,page=new_page('failure-'+piece,path);import_fixture(page,'seal');before=evidence(page)
            row=detail(page,piece);row.locator('summary').click();row.locator('.story-dossier-illustration-v188__unavailable').wait_for(state='visible')
            assert row.locator('img,canvas,figure').count()==0 and evidence(page)==before
            capture(page,'failure-'+piece+'.png',f'#story-dossier-v188 details[data-piece="{piece}"]')
            passed('declared '+piece+' 404 retains acquired text with no broken visual');context.close()
        browser.close()
    assert not report['pageErrors'] and not report['unexpectedResourceErrors']
    assert {e['path'] for e in report['expectedImageErrors']}=={'/assets/story/qz17-v189/written-order.png','/assets/content/v188/cassius-core.png'}
    report['sourceSha256After']=digests();assert report['sourceSha256After']==start
    passed('source and image bytes remain unchanged with no unexpected application errors');report['ok']=True
except Exception as error:
    report['error']=str(error);report['traceback']=traceback.format_exc()
finally:
    (output/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({'ok':report['ok'],'checks':len(report['checks']),'report':str(output/'report.json')}))
if not report['ok']:raise SystemExit(1)
