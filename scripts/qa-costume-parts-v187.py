"""V187 documented garment-pieces/equipment UI and actions, with separately labelled source fixtures.

The existing editor imports are disclosed QA floors, not new Forge features.
Evaluations read live state/canvases or render isolated source-image fixtures;
they never set an actor, equipment, action clock, projectile or game geometry.
"""
import argparse
import base64
import hashlib
import json
import os
from pathlib import Path
import subprocess
import urllib.request
from playwright.sync_api import sync_playwright

parser=argparse.ArgumentParser()
parser.add_argument('--base',default='http://127.0.0.1:4173')
parser.add_argument('--output',type=Path,required=True)
parser.add_argument('--source-tree',action='store_true',help='Explicitly label a working-tree dev-server observation; never a built release.')
parser.add_argument('--expect-source',help='Required full served source commit for a built observation.')
parser.add_argument('--expect-build-id',help='Required served build ID for a built observation.')
parser.add_argument('--expect-build-info-sha',help='Required SHA256 of exact served build-info bytes.')
parser.add_argument('--expect-manifest',help='Required content-manifest SHA256 from served build-info.')
parser.add_argument('--costumes',nargs='+',help='Optional exact costume IDs; all admitted outfits run by default.')
args=parser.parse_args()
if not args.source_tree and not all([args.expect_source,args.expect_build_id,args.expect_build_info_sha,args.expect_manifest]):
 parser.error('Built QA requires --expect-source, --expect-build-id, --expect-build-info-sha and --expect-manifest; use --source-tree only for an explicitly labelled dev-server observation.')
repo=Path(__file__).resolve().parents[1];output=args.output.resolve()
if output==repo or repo in output.parents:raise SystemExit('Keep QA artifacts outside the repository.')
output.mkdir(parents=True,exist_ok=True)
if (output/'report.json').exists():raise SystemExit('Preserve an existing QA observation; use a new output folder.')
sha=lambda raw:hashlib.sha256(raw).hexdigest()
git=lambda *a:subprocess.check_output(['git',*a],cwd=repo,text=True).strip()


identity_calls=0
def identity():
 global identity_calls
 if args.source_tree:
  return {'mode':'current-working-tree-source-dev-server','base':args.base,'gitHead':git('rev-parse','HEAD')}
 request=urllib.request.Request(args.base.rstrip('/')+'/build-info.json',headers={'Cache-Control':'no-cache'})
 with urllib.request.urlopen(request,timeout=30) as response:raw=response.read()
 data=json.loads(raw);digest=sha(raw)
 assert data['sourceCommit']==args.expect_source,('Unexpected served source',data.get('sourceCommit'))
 assert data['buildId']==args.expect_build_id,('Unexpected served build',data.get('buildId'))
 assert digest==args.expect_build_info_sha,('Unexpected build-info bytes',digest)
 assert data['manifestSha256']==args.expect_manifest,('Unexpected manifest',data.get('manifestSha256'))
 assert git('rev-parse','HEAD')==args.expect_source,'Local fixture/modules must match the served frozen source.'
 identity_calls+=1;(output/('served-build-info-'+str(identity_calls)+'.json')).write_bytes(raw)
 return {'mode':'immutable-built-artifact','base':args.base,'sourceCommit':data['sourceCommit'],
  'buildId':data['buildId'],'buildInfoSha256':digest,'manifestSha256':data['manifestSha256'],
  'localFrozenHead':git('rev-parse','HEAD')}


def served_pipeline():
 names=['src/player-costume-parts-v187.js','src/player-costume-parts-v165.js','src/franchise-costumes-v119.js',
  'src/player-costume-outfits-v165.js','src/player-appearance-v126.js',
  'src/player-modular-rig-v126.js','src/costume-ui-v119.js']
 result={}
 for name in names:
  request=urllib.request.Request(args.base.rstrip('/')+'/'+name,headers={'Cache-Control':'no-cache'})
  with urllib.request.urlopen(request,timeout=30) as response:raw=response.read()
  digest=sha(raw);assert digest==sha((repo/name).read_bytes()),('Served pipeline differs from local source',name)
  result[name]=digest
 return result


def source_map():
 tracked=git('ls-files').splitlines()
 names=[name for name in tracked if name.startswith(('src/player-','assets/openai/sprites/player/costume'))
        or name in ['src/franchise-costumes-v119.js','src/costume-ui-v119.js','src/save.js']]
 names+=['src/player-costume-parts-v187.js','scripts/qa-costume-parts-v187.py',
         'scripts/verify-costume-parts-v187.mjs']
 files=[repo/name for name in set(names)]
 files.extend((repo/'assets/openai/sprites/player/costume-parts-v187').rglob('*.png'))
 return {str(path.relative_to(repo)):sha(path.read_bytes()) for path in files if path.is_file()}


report={'schema':187,'status':'running','checks':[],'captures':[],'nativeGarments':[],
 'pageErrors':[],'httpErrors':[],'requestFailures':[],'dialogs':[],
 'method':'Native Save import and costume/equipment buttons, physical hub walking, real preview controls and keyboard/mouse actions on disclosed editor floors. Separate original-image fixtures on light/dark backgrounds.',
 'limitations':['Automated Chromium, no human participants or canonical1:1 certification.',
  'Source stability receipt covers the costume/player pipeline and original pixels, not parallel unrelated workstreams.',
  'Two documented garment kits are observed; complete franchise-uniform count remains27/31. Lancer is not relabelled Specialist. No complete source1:1 approval.',
  'The14armory preview modes are presentation observations, separate from native mission actions.',
  'Walter supplies upper pieces only. Lancer preserves the documented production-sculpt visualization; final skin colors remain unverified.',
  'The imported QA floor and enemy encounter use the existing editor. They are not campaign or Forge feature completion.']}


def check(label,condition):
 if not condition:raise AssertionError(label)
 report['checks'].append(label);print('PASS '+label,flush=True)


def open_view(page,view):
 if view!='hub' and page.locator('#exit-hub').is_visible():page.locator('#exit-hub').click()
 menu=page.locator('#menu-toggle')
 if menu.is_visible() and 'open' not in (page.locator('.rail').get_attribute('class') or '').split():menu.click()
 page.locator('[data-view="'+view+'"]').click()


def save_png(name,data,kind,state=None):
 raw=base64.b64decode(data.split(',',1)[1]);assert raw[:8]==b'\x89PNG\r\n\x1a\n'
 path=output/name;assert not path.exists();path.write_bytes(raw)
 report['captures'].append({'file':name,'kind':kind,'sha256':sha(raw),**({'state':state} if state is not None else {})})


def screenshot(page,selector,name,kind):
 path=output/name;page.locator(selector).screenshot(path=str(path))
 report['captures'].append({'file':name,'kind':kind,'sha256':sha(path.read_bytes())})


def inventory(page):
 return page.evaluate('''()=>{const s=__ATF_V51__.saveSystem.data;return {
 resources:structuredClone(s.galaxy.resources),weaponIds:[...s.player.weaponIds],equipmentIds:[...s.player.equipmentIds],
 ammo:structuredClone(s.player.ammo),userEquipment:structuredClone(s.player.userEquipmentV95),
 identity:structuredClone(s.onboardingV84?.identity),coopAppearance:structuredClone(s.player.coopAppearanceV126)};}''')


def native_state(page,hub=False):
 return page.evaluate('''hub=>{const e=hub?__ATF_HUB__:__ATF_GAME__,p=e.player;
 return {running:e.running,paused:e.paused,player:{x:p.x,y:p.y,w:p.w,h:p.h,vx:p.vx,vy:p.vy,facing:p.facing,
 grounded:p.grounded,costumeId:p.costumeId,shots:p.shots,ammo:p.ammo,ammoReserve:p.ammoReserve,
 reloading:p.reloading,toolUseClock:p.toolUseClock,interactionClock:p.interactionClock,meleeClock:p.meleeClock},
 appearance:structuredClone(p.playerAppearanceVisualV126),action:structuredClone(p.playerActionVisualV127),
 weapon:structuredClone(p.heldWeaponVisualV125),visual:structuredClone(p.playerVisualV81)};}''',hub)


def capture_native(page,name,hub=False):
 frame=page.evaluate('''hub=>{const e=hub?__ATF_HUB__:__ATF_GAME__,p=e.player;
 return {png:document.querySelector(hub?'#hub-canvas':'#game-canvas').toDataURL('image/png'),
 state:{running:e.running,paused:e.paused,player:{x:p.x,y:p.y,w:p.w,h:p.h,vx:p.vx,vy:p.vy,facing:p.facing,
 grounded:p.grounded,costumeId:p.costumeId,shots:p.shots,ammo:p.ammo,reloading:p.reloading},
 appearance:structuredClone(p.playerAppearanceVisualV126),action:structuredClone(p.playerActionVisualV127),
 weapon:structuredClone(p.heldWeaponVisualV125)}};}''',hub)
 save_png(name,frame['png'],'native-hub' if hub else 'native-mission',frame['state']);return frame['state']


def observe_action(page,condition):
 page.evaluate('''condition=>{window.__COSTUME_V165_OBSERVER__=new Promise((resolve,reject)=>{
 const started=performance.now();const ready=new Function('e','p','return ('+condition+')');
 function tick(){try{const e=globalThis.__ATF_GAME__,p=e?.player;
  if(e&&p&&p.playerAppearanceVisualV126?.drawn&&ready(e,p)){
   resolve({png:document.querySelector('#game-canvas').toDataURL('image/png'),state:{
    player:{x:p.x,y:p.y,w:p.w,h:p.h,facing:p.facing,grounded:p.grounded,costumeId:p.costumeId,
     shots:p.shots,ammo:p.ammo,ammoReserve:p.ammoReserve,reloading:p.reloading,
     interactionClock:p.interactionClock,interactionKind:p.interactionKind},
    appearance:structuredClone(p.playerAppearanceVisualV126),action:structuredClone(p.playerActionVisualV127),
    weapon:structuredClone(p.heldWeaponVisualV125),terminal:structuredClone(e.powerNode),
    powerObjective:e.mission?.objectives?.power,roomId:e.forgeActiveRoomIdV141}});return;}
  if(performance.now()-started>15000){reject(Error('Native costume action was not observed: '+condition));return;}
  requestAnimationFrame(tick);
 }catch(error){reject(error);}
 }requestAnimationFrame(tick);});window.__COSTUME_V165_OBSERVER__.catch(()=>{});}''',condition)


def finish_action(page,name):
 frame=page.evaluate('()=>window.__COSTUME_V165_OBSERVER__')
 save_png(name,frame['png'],'native-mission-action',frame['state']);return frame['state']


# The renderer stamps this receipt after drawing the body and held weapon.
# It has no `visible` flag. Require the current frame and accepted-shot serial
# so a shot between animation frames cannot reuse the previous framebuffer.
NATIVE_HELD_WEAPON_FRAME_V165 = '''p.heldWeaponVisualV125?.schema===125
 &&p.heldWeaponVisualV125.shotSerial===p.shots
 &&p.heldWeaponVisualV125.timeSeconds===e.animationTime
 &&p.playerAppearanceVisualV126?.drawn
 &&p.playerAppearanceVisualV126.layers?.some(layer=>layer.slot==='weapon'
  &&layer.itemId===p.heldWeaponVisualV125.weaponId)'''


# Read the compiled terminal, then keep its room/cell/geometry bound to the
# native E action. The Forge dispatcher owns reach and obstacle admission.
NATIVE_TERMINAL_V165 = '''(e,expected=null)=>{
 const p=e?.player,t=e?.powerNode;
 const box=a=>a&&['x','y','w','h'].every(k=>Number.isFinite(a[k]))&&a.w>0&&a.h>0;
 if(!box(p)||!box(t)||t.id!=='editor-power'||!t.forgeCellIdV141||!e.forgeActiveRoomIdV141)
  throw Error('Native costume terminal is missing or invalid');
 const target={id:t.id,cellId:t.forgeCellIdV141,roomId:e.forgeActiveRoomIdV141,
  x:t.x,y:t.y,w:t.w,h:t.h};
 if(expected&&Object.keys(target).some(k=>target[k]!==expected[k]))
  throw Error('Native costume terminal changed during approach or observation');
 const active=t.active===true,power=e.mission?.objectives?.power===true;
 const playable=e.running&&!e.paused&&e.mission?.state==='active'&&p.alive&&!p.downed;
 return {target,active,power,
  x:p.x+p.w/2<t.x+t.w/2?t.x-p.w-12:t.x+t.w+12,
  ready:Boolean(playable&&!active&&!power&&p.grounded&&Math.abs(p.vx)<1
   &&e.canPerformGameplayAction(p)&&e.forgePendingTerminalV156(p)===t),
  drawn:Boolean(playable&&active&&power&&p.interactionClock>0&&p.interactionKind==='control-use'
   &&p.playerActionVisualV127?.kind==='control-use'&&p.playerActionVisualV127.drawn
   &&p.playerAppearanceVisualV126?.drawn&&p.playerAppearanceVisualV126.sampledAt===e.animationTime)};
}'''


def approach_terminal(page):
 state=page.evaluate('()=>('+NATIVE_TERMINAL_V165+')(__ATF_GAME__)')
 if state['active'] or state['power']:raise AssertionError('Native costume terminal must start inactive')
 walk_to(page,state['x'])
 reached=page.evaluate('target=>('+NATIVE_TERMINAL_V165+')(__ATF_GAME__,target)',state['target'])
 if not reached['ready']:raise AssertionError('Native costume terminal is not physically reachable: '+json.dumps(reached))
 return state['target']


def walk_to(page,target,hub=False):
 accessor='__ATF_HUB__' if hub else '__ATF_GAME__'
 current=page.evaluate('()=>'+accessor+'.player.x');key='KeyD' if target>current else 'KeyA'
 page.locator('#hub-canvas' if hub else '#game-canvas').focus();page.keyboard.down(key)
 try:page.wait_for_function('c=>c.right?'+accessor+'.player.x>=c.x:'+accessor+'.player.x<=c.x',arg={'x':target,'right':target>current},timeout=30000)
 finally:page.keyboard.up(key)
 page.wait_for_function('()=>Math.abs('+accessor+'.player.vx)<1')


def fixture():
 script="""import{createDefaultSave}from'./src/save.js';
import{createPlayerOnboardingV84,normalizePlayerOnboardingV84}from'./src/player-onboarding-v84.js';
const s=createDefaultSave();s.needsPlayerCreationV84=false;s.scene='hub';s.player.name='QA Costumes V165';
s.onboardingV84=normalizePlayerOnboardingV84({...createPlayerOnboardingV84({name:s.player.name,callsign:'COST165'}),phase:'complete'});
s.player.weaponIds=['weapon-001-m41a-pulse-rifle'];s.settings.reducedMotion=false;s.settings.coop=false;
console.log(JSON.stringify(s));"""
 raw=subprocess.check_output(['node','--input-type=module','-e',script],cwd=repo)
 path=output/'disclosed-native-setup.json';path.write_bytes(raw)
 report['initialFixture']={'file':path.name,'sha256':sha(raw),
  'scope':'Default resources/owned inventory; completed Echo9 onboarding, selected native M41A, coop disabled. M37 acquisition later uses real cost/button.'}
 return raw


def import_plan(page,plan,name):
 (output/name).write_text(json.dumps(plan,ensure_ascii=False,indent=2)+'\n')
 page.locator('#editor-import').set_input_files({'name':name,'mimeType':'application/json','buffer':json.dumps(plan).encode()})
 page.wait_for_function("()=>document.querySelector('#editor-import').value===''")
 page.locator('#editor-play').click()
 page.wait_for_function('()=>__ATF_GAME__?.running&&__ATF_GAME__.player?.grounded&&__ATF_GAME__.player.playerAppearanceVisualV126?.drawn',timeout=90000)


def reference_fixtures(page,slug):
 rows=page.evaluate('''async slug=>{
  const {getPlayerCostumePreviewSkinV165}=await import('/src/player-costume-atlases-v165.js');
  const {PLAYER_COSTUME_PARTS_V187:PLAYER_COSTUME_PARTS_V165}=await import('/src/player-costume-parts-v187.js');
  const {getCostumeOutfitV165}=await import('/src/player-costume-outfits-v165.js');
  const {PLAYER_COLONIAL_RIG_ASSETS_V129,getPlayerColonialHelmetV129}=await import('/src/player-colonial-art-v129.js');
  const skin=getPlayerCostumePreviewSkinV165('franchise-'+slug),kit=PLAYER_COSTUME_PARTS_V165[slug];
  const helmetId=getCostumeOutfitV165('franchise-'+slug)?.slots.helmet;
  const inheritedHelmets=[-1,1].map(facing=>getPlayerColonialHelmetV129(helmetId,facing)?.asset).filter(Boolean);
  const sources=kit?[...(skin?.atlases||[]),kit.upperAsset,...(kit.legAsset?[kit.legAsset]:[]),...Object.values(kit.helmet||{}).map(row=>row.asset),...inheritedHelmets]:PLAYER_COLONIAL_RIG_ASSETS_V129;
  const unique=new Map(sources.map(a=>[a.path,a]));
  const result=[];
  for(const asset of unique.values()){
   const response=await fetch(asset.path);if(!response.ok)throw Error('Missing costume fixture '+asset.path);
   const raw=await response.arrayBuffer(),digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw))).map(n=>n.toString(16).padStart(2,'0')).join('');
   if(digest!==asset.sha256)throw Error('Served costume bytes differ: '+asset.path);
   const image=new Image();image.src=asset.path;await image.decode();
   if(image.naturalWidth!==asset.sourceWidth||image.naturalHeight!==asset.sourceHeight)throw Error('Wrong costume dimensions');
   for(const [background,color]of[['dark','#0b1215'],['light','#e6e2d7']]){
    const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
    const ctx=canvas.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0);
    result.push({path:asset.path,kind:asset.kind,background,sha256:digest,width:canvas.width,height:canvas.height,
     role:asset.frames?'reference-board-not-live-animation':'separated-live-parts',png:canvas.toDataURL('image/png')});
   }
  }return result;
 }''',slug)
 for row in rows:
  png=row.pop('png');kind=row['kind'].replace('costume-','').replace('-parts','')
  save_png(slug+'-'+kind+'-'+row['background']+'-source-fixture.png',png,'source-composition-fixture',row)
 expected=2 if slug=='walter-board-upper' else 4
 check(slug+': declared source art keeps exact served bytes on light/dark fixtures',len(rows)==expected)


browser=None
pw=None
try:
 report['gitHead']=git('rev-parse','HEAD');report['dirtyAtStart']=git('status','--porcelain');check('Source harness identifies the actual working tree',bool(report['gitHead']))
 report['identityBefore']=identity();check('Native QA records an explicit source scope or verifies the exact immutable served build',report['identityBefore']['mode']==('current-working-tree-source-dev-server' if args.source_tree else 'immutable-built-artifact'))
 report['servedPipelineBefore']=served_pipeline()
 report['sourceStart']=source_map();initial=fixture()
 outfits=json.loads(subprocess.check_output(['node','--input-type=module','-e',
  "import{COSTUME_DOCUMENTED_GARMENTS_V187 as g}from'./src/player-costume-parts-v187.js';import{createDefaultSave}from'./src/save.js';import{getPlayerAppearanceSelectionV126}from'./src/player-appearance-v126.js';const base=getPlayerAppearanceSelectionV126(createDefaultSave()).slots;console.log(JSON.stringify(g.map(x=>({...x,costumeId:x.costumeId,id:x.slug,slots:{...base,helmet:null,back:null,...x.items}}))))"],cwd=repo))
 if args.costumes:
  check('Requested costume IDs are exact admitted outfits',len(set(args.costumes))==len(args.costumes) and set(args.costumes)<={row['costumeId'] for row in outfits})
  outfits=[row for row in outfits if row['costumeId'] in args.costumes]
 report['declaredOutfits']=[row['costumeId'] for row in outfits]
 modes=['idle','walk','crouch','aim','reload','medical','deploy','interact','melee','climb-up','climb-down','downed','death','revive']
 pw=sync_playwright().start()
 browser=pw.chromium.launch(headless=True,executable_path=os.environ.get('ATF_CHROMIUM_EXECUTABLE','/usr/bin/chromium'))
 report['chromium']=browser.version
 for outfit in outfits:
  slug=outfit['slug'];report['phase']=slug+': import and real garment-piece buttons';print('STEP '+report['phase'],flush=True)
  context=browser.new_context(viewport={'width':1600,'height':1000},service_workers='block');page=context.new_page();page.set_default_timeout(45000)
  page.on('pageerror',lambda error:report['pageErrors'].append(str(error)))
  page.on('requestfailed',lambda request:report['requestFailures'].append({'url':request.url,'failure':request.failure}))
  page.on('response',lambda response:report['httpErrors'].append({'url':response.url,'status':response.status}) if response.status>=400 else None)
  page.on('dialog',lambda dialog:(report['dialogs'].append({'type':dialog.type,'message':dialog.message}),dialog.accept()))
  page.goto(args.base,wait_until='domcontentloaded');page.locator('#title-start').click();page.locator('#title-options').click()
  page.locator('#save-import').set_input_files({'name':'costumes-v165.json','mimeType':'application/json','buffer':initial})
  page.wait_for_function("()=>__ATF_V51__?.saveSystem.data.player.name==='QA Costumes V165'")
  before=inventory(page)
  if outfit['slug']=='walter-board-upper':
   open_view(page,'crew');card=page.locator('[data-archive-costume="franchise-walter"]')
   check(slug+': native archive exposes the top while keeping complete Walter uniform unavailable','HAUT DISPONIBLE' in card.inner_text() and 'UNIFORME COMPLET INDISPONIBLE' in card.inner_text())
   screenshot(page,'[data-archive-costume="franchise-walter"]',slug+'-native-archive-card.png','native-archive-ui')
  open_view(page,'armory')
  for slot in ['helmet','back']:
   page.locator('[data-appearance-owner-v126="player"][data-appearance-slot-v126="'+slot+'"][data-appearance-item-v126=""]').click()
  for slot,item in outfit['items'].items():
   page.locator('[data-appearance-owner-v126="player"][data-appearance-slot-v126="'+slot+'"][data-appearance-item-v126="'+item+'"]').click()
  page.wait_for_function('raw=>{const slots=__ATF_V51__.saveSystem.data.player.appearanceV126.slots;return Object.entries(JSON.parse(raw)).every(([k,v])=>slots[k]===v);}',arg=json.dumps(outfit['slots']))
  check(slug+': real individual garment buttons preserve identity/resources/issued gear/J2 and all unselected slots',inventory(page)==before)
  screenshot(page,'#player-appearance-preview-v126',slug+'-native-wardrobe-pieces.png','native-wardrobe-ui')
  open_view(page,'hub');page.wait_for_function('()=>__ATF_HUB__?.running&&__ATF_HUB__.player.playerAppearanceVisualV126?.drawn')
  start=native_state(page,True);capture_native(page,slug+'-native-hub-idle.png',True)
  walk_to(page,start['player']['x']+85,True);capture_native(page,slug+'-native-hub-right.png',True)
  walk_to(page,start['player']['x']+10,True);left=capture_native(page,slug+'-native-hub-left.png',True)
  check(slug+': native hub walking keeps the selected separate parts and no baked weapon',
   left['appearance']['selected']['slots']==outfit['slots'] and left['player']['w']==44 and left['player']['h']==92
   and not any(layer['slot']=='weapon' for layer in left['appearance']['layers']))
  open_view(page,'armory')
  for weapon_id,search in [('weapon-001-m41a-pulse-rifle','M41A Pulse Rifle'),('weapon-007-m37a2-pump-shotgun','M37A2 Pump Shotgun'),('weapon-003-m4a3-service-pistol','M4A3 Service Pistol')]:
   report['phase']=slug+': real equipment and14preview modes '+weapon_id;print('STEP '+report['phase'],flush=True)
   page.locator('#armory-kind').select_option('weapon');page.locator('#armory-search').fill(search)
   page.locator('[data-catalog-entry="'+weapon_id+'"]').click()
   buy=page.locator('#armory-catalog-detail [data-procure-id="'+weapon_id+'"]')
   if buy.count() and buy.is_enabled():buy.click()
   equip=page.locator('#armory-catalog-detail [data-equip-id="'+weapon_id+'"]')
   if equip.is_enabled():equip.click()
   page.wait_for_function('id=>__ATF_V51__.saveSystem.data.player.weaponIds.at(-1)===id',arg=weapon_id)
   for mode in modes:
    page.locator('#player-appearance-animation-v127').select_option(mode)
    page.wait_for_function("m=>{const c=document.querySelector('#player-appearance-preview-v126');return c?.dataset.appearanceReadyV126==='true'&&c.dataset.appearanceAnimationV127===m;}",arg=mode)
    for facing in [1,-1]:
     page.locator('[data-appearance-facing-v126="'+str(facing)+'"]').click()
     frame=page.locator('#player-appearance-preview-v126').evaluate('''c=>({png:c.toDataURL('image/png'),
      animation:c.dataset.appearanceAnimationV127,ready:c.dataset.appearanceReadyV126,
      selected:structuredClone(__ATF_V51__.saveSystem.data.player.appearanceV126),weapons:[...__ATF_V51__.saveSystem.data.player.weaponIds]})''')
     png=frame.pop('png');frame['facing']=facing
     save_png(slug+'-'+weapon_id+'-'+mode+('-right' if facing==1 else '-left')+'-armory-preview.png',png,'native-armory-preview',frame)
   check(slug+': all14real preview controls render both orientations with actual '+weapon_id,
    page.evaluate('()=>__ATF_V51__.saveSystem.data.player.appearanceV126.slots')==outfit['slots'])
  reference_fixtures(page,slug)
  report['phase']=slug+': native mission movement and tools';print('STEP '+report['phase'],flush=True)
  page.locator('#return-title').click();page.locator('#title-start').click();page.locator('#title-options').click()
  with page.expect_download() as downloaded:page.locator('#save-export').click()
  download=downloaded.value;export_path=output/(slug+'-native-export.json');download.save_as(str(export_path));exported=json.loads(export_path.read_text())
  def exported_player(value):
   if isinstance(value,dict):
    if isinstance(value.get('player'),dict) and 'appearanceV126' in value['player']:return value['player']
    for child in value.values():
     found=exported_player(child)
     if found:return found
   return None
  exported_player_data=exported_player(exported);check(slug+': native exported save retains the exact prepared garment slots',bool(exported_player_data) and exported_player_data['appearanceV126']['slots']==outfit['slots'])
  page.reload(wait_until='domcontentloaded');page.locator('#title-start').click();page.locator('#title-continue').click()
  page.wait_for_function('raw=>{const p=__ATF_V51__?.saveSystem.data.player;return p&&Object.entries(JSON.parse(raw)).every(([k,v])=>p.appearanceV126.slots[k]===v);}',arg=json.dumps(outfit['slots']))
  check(slug+': actual page reload and Continue restore selected garment pieces',page.evaluate('()=>__ATF_V51__.saveSystem.data.player.appearanceV126.slots')==outfit['slots'])
  open_view(page,'armory')
  page.locator('#return-title').click();page.locator('#title-start').click();page.locator('#title-forge').click()
  plan={'schema':2,'kind':'mission','name':'QA tenue modulaire V165','size':[48,18],
   'tiles':[{'position':str(x)+':16','type':'floor'} for x in range(48)]+[{'position':'2:15','type':'spawn'},{'position':'46:15','type':'objective'},{'position':'4:15','type':'terminal'}]}
  import_plan(page,plan,slug+'-disclosed-floor.json');canvas=page.locator('#game-canvas');capture_native(page,slug+'-native-mission-idle.png')
  p0=native_state(page);walk_to(page,p0['player']['x']+110);capture_native(page,slug+'-native-mission-walk.png')
  canvas.focus();page.mouse.move(1200,500);page.mouse.down(button='right');page.wait_for_function('()=>{const e=__ATF_GAME__,p=e.player;return p.aimingV124&&('+NATIVE_HELD_WEAPON_FRAME_V165+');}')
  capture_native(page,slug+'-native-mission-aim.png');shots=native_state(page)['player']['shots']
  observe_action(page,'p.shots>'+str(shots)+'&&('+NATIVE_HELD_WEAPON_FRAME_V165+')');page.mouse.down(button='left');fired=finish_action(page,slug+'-native-mission-fire.png');page.mouse.up(button='left');page.mouse.up(button='right')
  check(slug+': native firing uses the actual issued handgun and preserves all six selected cosmetic slots',
   fired['weapon']['weaponId']=='weapon-003-m4a3-service-pistol' and fired['appearance']['selected']['slots']==outfit['slots'])
  canvas.focus();observe_action(page,'p.reloading');page.keyboard.press('KeyR');finish_action(page,slug+'-native-mission-reload.png');page.wait_for_function('()=>!__ATF_GAME__.player.reloading')
  observe_action(page,"p.playerActionVisualV127?.kind==='motion-tracker'");page.keyboard.press('KeyQ');tracker=finish_action(page,slug+'-native-mission-tracker.png')
  check(slug+': real motion detector uses its own implement with the same clothing',tracker['appearance']['selected']['slots']==outfit['slots'] and any(prop['itemId']=='tool.motion-tracker' for prop in tracker['action']['props']))
  page.wait_for_function('()=>!(__ATF_GAME__.player.toolUseClock>0)')
  terminal=approach_terminal(page)
  observe_action(page,'('+NATIVE_TERMINAL_V165+')(e,'+json.dumps(terminal)+').drawn')
  page.keyboard.press('KeyE');interaction=finish_action(page,slug+'-native-mission-interaction.png')
  check(slug+': native E activates the approached terminal and draws its control action with the selected outfit',
   interaction['terminal']['id']==terminal['id'] and interaction['terminal']['forgeCellIdV141']==terminal['cellId']
   and interaction['roomId']==terminal['roomId'] and interaction['terminal']['active'] and interaction['powerObjective']
   and interaction['action']['kind']=='control-use' and interaction['action']['drawn']
   and interaction['appearance']['selected']['slots']==outfit['slots'])
  page.locator('#retreat-mission').click();page.locator('#editor-canvas').wait_for(state='visible')
  melee={**plan,'tiles':[tile for tile in plan['tiles'] if tile['type']!='terminal']+[{'position':'2:14','type':'enemy'}]}
  import_plan(page,melee,slug+'-disclosed-melee.json')
  page.wait_for_function('''()=>{const e=__ATF_GAME__,p=e.player;return e.canPerformGameplayAction(p)&&!p.reloading&&!(p.v52HurtClock>0)&&!(p.fireClock>0)&&e.enemies.some(n=>n.alive&&Math.abs(n.x+n.w/2-p.x-p.w/2)<90&&Math.abs(n.y+n.h/2-p.y-p.h/2)<94&&e.enemyMeleePathClearV64(p,n));}''',timeout=30000)
  observe_action(page,'p.meleeClock>0');canvas.click(button='middle',position={'x':24,'y':24});melee_frame=finish_action(page,slug+'-native-mission-melee.png')
  check(slug+': native CQC draws independent selected arms and keeps the outfit',melee_frame['appearance']['selected']['slots']==outfit['slots'])
  page.locator('#retreat-mission').click();report['nativeGarments'].append({'costumeId':outfit['costumeId'],'outfitId':outfit['id'],'slots':outfit['slots'],'nativeMissionWeapon':'weapon-003-m4a3-service-pistol','armoryWeapons':3,'previewModes':14,'facings':2})
  context.close()
 check('Both documented garment kits completed native piece UI/hub/mission observations',len(report['nativeGarments'])==len(outfits))
 check('No browser, asset or HTTP error',not report['pageErrors'] and not report['httpErrors'] and not [x for x in report['requestFailures'] if x['failure']!='net::ERR_ABORTED'])
 report['status']='passed'
except Exception as error:
 report['status']='failed';report['error']=str(error);raise
finally:
 if browser:browser.close()
 if pw:pw.stop()
 report['identityAfter']=identity();report['servedPipelineAfter']=served_pipeline();report['sourceEnd']=source_map();report['harnessSha256']=sha(Path(__file__).read_bytes())
 stable=report.get('identityBefore')==report['identityAfter'] and report.get('servedPipelineBefore')==report['servedPipelineAfter'] and report.get('sourceStart')==report['sourceEnd']
 report['sourceAndDistributionUnchanged']=stable
 if not stable:report['status']='failed';report['error']='Source or served build changed during observation.'
 (output/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
 if not stable:raise AssertionError(report['error'])
print(json.dumps({'status':report['status'],'checks':len(report['checks']),'captures':len(report['captures']),'nativeGarments':len(report['nativeGarments'])}))
