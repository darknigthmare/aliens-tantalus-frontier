"""Declared native-render fixtures, not a played campaign journey.

Real production Engine.start/buildEcosystemMission and its native target are
used. Only pause and camera framing are assigned; damage uses native collision.
No profile is read: the exact development URL isolates storage before boot.
"""
import argparse,base64,json,pathlib
from playwright.sync_api import sync_playwright

parser=argparse.ArgumentParser()
parser.add_argument('--url',default='http://127.0.0.1:4173/')
parser.add_argument('--out',default='/workspace/work/pass8-bestiary/qa')
args=parser.parse_args();out=pathlib.Path(args.out);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1360,'height':820},device_scale_factor=1)
    errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(args.url.rstrip('/')+'/?atf-dev=v188',wait_until='networkidle')
    init=page.evaluate('''async()=>{
      const {GameEngine}=await import('/src/game-production-runtime.js');
      const {ENEMIES,WORLDS,WEAPONS,LEVEL_SEEDS}=await import('/src/content-core-v50.js');
      const eco=await import('/src/ecosystem-missions-v131.js');
      const art=await import('/src/hive-world-ganglion-art-pass8.js');
      const Engine=eco.withEcosystemMissionsV131(GameEngine);
      const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=720;canvas.id='ganglion-native-qa';
      Object.assign(canvas.style,{position:'fixed',left:'20px',top:'20px',zIndex:'2147483647',width:'1280px',height:'720px'});
      document.body.append(canvas);const engine=new Engine(canvas);
      const campaign=eco.ECOSYSTEM_CAMPAIGNS_V131.find(c=>c.id==='special-hive-world-v131');
      const options={world:WORLDS.find(w=>w.id==='world-65-tr-0'),campaign,weapon:WEAPONS[0],enemyCatalog:ENEMIES.slice(0,6),equipment:[],crew:[],levelSeeds:LEVEL_SEEDS,seed:426};
      options.missionLevel=eco.buildEcosystemMissionV131(options);engine.start(options);
      engine.paused=true;engine.camera.x=2020;engine.camera.y=0;
      const actor=engine.ecosystemActorV131('eco131-target-2');
      window.ganglionQA={engine,actor,art,canvas,eco,options};
      return {id:actor.id,name:actor.name,descriptor:actor.ecosystemActorV131,worldId:engine.world.id,campaignId:engine.campaign.id,x:actor.x,y:actor.y,w:actor.w,h:actor.h,health:actor.health,maxHealth:actor.maxHealth,phase:engine.ecosystemV131.phase};
    }''')
    assert init['campaignId']=='special-hive-world-v131' and init['worldId']=='world-65-tr-0'
    assert [init[k]for k in ['x','y','w','h','health','maxHealth']]==[2460,265,66,90,110,110]
    page.wait_for_function('window.ganglionQA.art.hiveWorldGanglionArtReadyPass8(window.ganglionQA.engine.images)',timeout=20000)
    intact=page.evaluate('''()=>{
      const {engine,actor,canvas,art}=window.ganglionQA;
      const before=JSON.stringify(engine.captureResumeState()),ctx=canvas.getContext('2d'),original=ctx.drawImage.bind(ctx),draws=[];
      ctx.drawImage=(image,...args)=>{if(image?.src?.endsWith(art.HIVE_WORLD_GANGLION_ART_PASS8.path))draws.push(args);return original(image,...args);};
      engine.paused=false;engine.draw();const capture=canvas.toDataURL('image/png');engine.paused=true;ctx.drawImage=original;
      return {admitted:art.hiveWorldGanglionPresencePass8(engine,actor),draws,saveUnchanged:before===JSON.stringify(engine.captureResumeState()),capture};
    }''')
    assert intact['admitted'] and len(intact['draws'])==1 and intact['saveUnchanged']
    (out/'intact-native-render.png').write_bytes(base64.b64decode(intact.pop('capture').split(',')[1]))
    injury=page.evaluate('''()=>{
      const {engine,actor,art}=window.ganglionQA;
      engine.paused=false;
      engine.bullets.push({x:actor.x-15,y:actor.y+40,w:8,h:4,vx:1800,vy:0,life:1,damage:12,owner:engine.player,kind:'rifle',hit:false});
      engine.updateBullets(.1);engine.draw();const capture=window.ganglionQA.canvas.toDataURL('image/png');engine.paused=true;
      window.ganglionQA.save=engine.captureResumeState();
      return {health:actor.health,admitted:art.hiveWorldGanglionPresencePass8(engine,actor),saveValid:engine.validateEcosystemResumeV131(window.ganglionQA.save).valid,capture};
    }''')
    assert injury['health']==98 and not injury['admitted'] and injury['saveValid']
    (out/'injury-native-fallback.png').write_bytes(base64.b64decode(injury.pop('capture').split(',')[1]))
    resume=page.evaluate('''()=>{
      const {engine,actor,art,options,save}=window.ganglionQA;
      engine.start({...options,resumeState:save});engine.paused=true;engine.camera.x=2020;engine.camera.y=0;
      const current=engine.ecosystemActorV131('eco131-target-2');engine.draw();
      const result={applied:engine.lastResumeResult.applied,health:current.health,clonedOldRejected:!art.isHiveWorldGanglionArtOwnerPass8(engine,actor),admitted:art.hiveWorldGanglionPresencePass8(engine,current)};
      engine.stop();result.stoppedRejected=!art.isHiveWorldGanglionArtOwnerPass8(engine,current);return result;
    }''')
    assert resume=={'applied':True,'health':98,'clonedOldRejected':True,'admitted':False,'stoppedRejected':True}
    assert not errors,errors
    result={'method':'Real production Engine.start and native target with declared pause/camera framing fixture. Simulation stays paused between synchronous native draws; canvas PNG captures one unpaused draw without a simulation step or pause overlay. Native collision injury and resume. No played campaign journey claimed.','url':args.url,'viewport':[1360,820],'initialActor':init,'intact':intact,'injury':injury,'resume':resume,'pageErrors':errors}
    (out/'results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    browser.close();print(json.dumps(result,ensure_ascii=False))
