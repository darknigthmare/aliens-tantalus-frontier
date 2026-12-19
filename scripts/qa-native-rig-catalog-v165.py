"""Explicit native-art fixtures, all new controller intros and ten representative native results.
No menu/unlock journey, full walk, capture choreography or source-game1:1 claim.
The controller owns all RAF, actor, HP, result and presentation state.
"""
import argparse,base64,json,os,hashlib,subprocess,datetime
from pathlib import Path
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--base',default=os.environ.get('ATF_BASE_URL','http://127.0.0.1:4173'));p.add_argument('--output',type=Path,required=True);p.add_argument('--ids',nargs='+',help='Preview only: exact fighter IDs, space separated. Default executes every currently admitted V165 presentation rig. Subset reports are ineligible for final recipe evidence.');p.add_argument('--expect-build',help='Exact served source commit required for final evidence');p.add_argument('--expect-harness',help='Exact clean committed QA driver required for final evidence');p.add_argument('--comparison-stage',choices=['before','after'],default='after');args=p.parse_args()
out=args.output.resolve();repo=Path(__file__).resolve().parents[1]
if out==repo or repo in out.parents:raise SystemExit('Evidence must remain outside the repository')
out.mkdir(parents=True,exist_ok=True)
if (out/'report.json').exists():raise SystemExit('Preserve preceding QA report; use a fresh output directory')
report={'startedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'schema':165,'comparisonStage':args.comparison_stage,'status':'running','releaseEvidenceEligible':not bool(args.ids) and bool(args.expect_build and args.expect_harness),'selectedIds':args.ids,'scope':'All admitted V165 source-pixel presentation fixtures and current native controller introductions; render fixtures keep the same measured source plate while native introductions admit their exact current historical rig, V211 owner, native arrival atlas or separately registered painted plate. Ten explicitly selected native CPU outcomes use the public one-HP rule. No menu/unlock, complete walk, floor-capture or artistic1:1 certification.','limitations':['Before reads only local fixture identities and imports no V165 source module or new rig into the historical game. After observes the exact current articulated owner or historical V165 owner on the same measured source plate.','Native phase timing is observed, not forced to a pixel-identical clock. Fixture poses use their explicit fixed progress.','Native source rig pixels with small authored upper-body fixture poses; current native arrival atlases, V211 rig owners and painted intro plates are admitted separately by exact served factories, sources and V97 clock.','Hidden limbs, costume art and full walks are not reconstructed.','Fixture poses are separate from actual native RAF introductions and CPU outcomes.','Native introductions cover every selected new rig; only the ten listed representative identities run a native terminal duel. Render fixtures are not gameplay outcomes.','Canonical source-game1:1 remains unapproved.'],'profiles':[],'checks':[],'captures':[],'poseSamples':[],'nativeTerminals':[],'nativeIntros':[],'terminalSelection':['runner','rhino','queen','xenoborg','mecha-2','albino-combat-synth','import-engineer-ceremonialsuit','import-engineer-wararmor','afe2-engineer-hybrid','import-game-afe2-harbinger'],'pageErrors':[],'requestFailures':[],'httpErrors':[]}
# Native introduction ownership is reconstructed from exact served registries.
# Source rig render fixtures remain distinct from current painted intro plates.
INTRO_ADMISSION_JS = r"""async ({state=null,rig,prepare=false})=>{
 const [D,R,P,A,S,E,T,U,B,C,N,Q,L,G]=await Promise.all([import('/src/xeno-trials-data-v96.js'),import('/src/xeno-trials-rig-v154.js'),
  import('/src/xeno-trials-presentation-v230.js'),import('/src/xeno-trials-presentation-art-v230.js'),import('/src/xeno-trials-scale-v110.js'),
  import('/src/xeno-trials-painted-atlas-v240.js'),import('/src/xeno-trials-presentation-v97.js'),import('/src/xeno-trials-spatial-outro-v220.js'),
  import('/src/xeno-trials-sprite-atlas-v188.js'),import('/src/xeno-trials-sprite-atlas-v189.js'),import('/src/xeno-trials-presentation-v211.js'),
  import('/src/xeno-trials-sequences-v155.js'),import('/src/xeno-trials-pilot-sequences-v197.js'),import('/src/xeno-trials-engine-v96.js')]);
 const fail=reason=>({ok:false,reason}),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const equalFields=(actual,expected)=>actual&&expected&&Object.keys(expected).every(k=>same(actual[k],expected[k]));
 const definition=D.getXenoTrialsFighterV96(rig?.fighterId);
 const variant=definition&&G.createXenoTrialsMatchV96({playerId:definition.id,opponentId:'prowler',introSeconds:0}).config.playerVariant;
 const art=definition&&D.getXenoTrialsArtV96(definition.id,variant);
 const canonical=art&&(R.getXenoTrialsRuntimeArticulatedRig?.(definition,art)||R.getXenoTrialsRigV154(definition,art));
 if(!canonical||canonical.id!==rig.runtimeRigId||canonical.sourceSha256!==rig.sourceSha256||canonical.path!==art.path
  ||rig.runtimeSourceSha256!==rig.sourceSha256)return fail('Exact declared source rig fixture is not admitted');
 const plate=A.getXenoTrialsPresentationPlateV230('intro',definition.id,variant),key=rig.fighterId+'::'+rig.runtimeRigId;
 if(prepare){
  const images=new Map(),bindings=[];
  async function load(texture){
   if(!texture||!/^\/[a-z0-9/_.-]+\.png$/.test(texture.path)||!/^[a-f0-9]{64}$/.test(texture.sha256))throw Error('Exact native intro source texture binding absent');
   const previous=bindings.find(x=>x.path===texture.path),binding={path:texture.path,sha256:texture.sha256,width:texture.width,height:texture.height};
   if(previous){if(!same(previous,binding))throw Error('Conflicting intro source binding');return;}
   const response=await fetch(texture.path,{cache:'no-store'});if(!response.ok||new URL(response.url).origin!==location.origin)throw Error('Native intro source is not served by this build');
   const raw=await response.arrayBuffer(),digest=[...new Uint8Array(await crypto.subtle.digest('SHA-256',raw))].map(n=>n.toString(16).padStart(2,'0')).join('');
   if(digest!==texture.sha256)throw Error('Native intro source SHA mismatch');
   const image=new Image(),url=URL.createObjectURL(new Blob([raw],{type:'image/png'}));
   try{image.src=url;await image.decode();if(image.naturalWidth!==texture.width||image.naturalHeight!==texture.height)throw Error('Native intro source dimensions mismatch');}
   finally{URL.revokeObjectURL(url);}
   images.set(texture.path,image);bindings.push(binding);
  }
  await load({path:canonical.path,sha256:canonical.sourceSha256,width:canonical.sourceWidth,height:canonical.sourceHeight});
  const actor={id:definition.id,variant,hp:1,x:0,y:0,vy:0,facing:1};
  for(const atlas of[B.getXenoTrialsSpriteAtlasV188(actor,art),C.getXenoTrialsSpriteAtlasV189(actor,art)].filter(Boolean))await load(atlas.texture);
  if(plate){
   if(plate.kind!=='intro'||plate.fighterId!==definition.id||plate.variant!==variant)return fail('Exact intro plate registry identity absent');
   await load({path:plate.path,sha256:plate.sha256,width:plate.sourceWidth,height:plate.sourceHeight});
  }
  window.__ATF_QA_NATIVE_INTRO_CACHE__??=new Map();window.__ATF_QA_NATIVE_INTRO_CACHE__.set(key,{plate,variant,images,bindings});
  return{ok:true,fighterId:definition.id,variant,sourceRigId:canonical.id,sourceRigSha256:canonical.sourceSha256,bindings};
 }
 const binding=window.__ATF_QA_NATIVE_INTRO_CACHE__?.get(key),fighter=state?.fighters?.find(f=>f.side==='player'&&f.id===definition.id&&f.variant===variant),clock=state?.presentation;
 if(!binding||binding.variant!==variant||!fighter||state.phase!=='active'||state.round!==1||state.tick!==0||state.paused
  ||clock?.phase!=='intro-player'||clock.fighterSlot!==0||clock.blocksSimulation!==true||!Number.isFinite(clock.elapsedMs)||clock.elapsedMs<0
  ||!Number.isFinite(clock.durationMs)||clock.durationMs<=0||clock.elapsedMs>=clock.durationMs)return fail('No current native player introduction at its guarded clock');
 const nativeClock=T.getXenoPresentationViewV97({phase:'intro-player',elapsedMs:clock.elapsedMs,round:1});
 if(!equalFields(clock,nativeClock)||Object.keys(clock).length!==Object.keys(nativeClock).length||state.result!==null||state.fighters.length!==2
  ||state.fighters[0]!==fighter||state.fighters[1].side!=='opponent'||state.config?.playerId!==fighter.id||state.config.playerVariant!==fighter.variant
  ||state.config.opponentId!==state.fighters[1].id||state.config.opponentVariant!==state.fighters[1].variant)return fail('Exact served V97 clock or native constructor participant binding mismatch');
 const selected=state.rigViewsV154.filter(v=>v.side===fighter.side);if(selected.length!==1)return fail('Native intro receipt cardinality mismatch');
 const receipt=selected[0],view=P.getXenoTrialsPresentationViewV230(state,fighter,{presentation:clock,outro:state.outroV155},false);
 const metrics=S.getXenoTrialsRenderMetricsV110(fighter.id,fighter.variant,S.getXenoTrialsDisplayScaleV110(state.fighters));
 if(!view||view.kind!=='intro'||!metrics||!same(binding.plate,plate))return fail('Exact current intro view or prepared registry binding mismatch');
 const clockReceipt={phase:clock.phase,elapsedMs:clock.elapsedMs,durationMs:clock.durationMs,tick:state.tick};
 // Match the renderer's exact ownership order: painted stance, native arrival,
 // then historical/pilot/V211/articulated rig. No fighter whitelist grants entry.
 if(plate&&view.progress>=P.XENO_TRIALS_PAINTED_INTRO_V230.stanceStarts){
  const image=binding.images.get(plate.path),layout=P.getXenoTrialsPresentationPlateLayoutV230(plate,fighter,metrics,'intro');
  if(!image||!layout||image.naturalWidth!==plate.sourceWidth||image.naturalHeight!==plate.sourceHeight)return fail('Exact painted source dimensions/layout absent');
  const expected={...view,mode:'painted-intro',platePath:plate.path};
  if(!equalFields(receipt.presentationV230,expected)||Object.keys(receipt.presentationV230).length!==Object.keys(expected).length)return fail('Exact served painted presentation receipt mismatch');
  if(plate.sourceRect){const bounds=E.getXenoTrialsPaintedEnvelopeV240(plate,metrics.visibleHeight,fighter.facing),pose={fighterId:fighter.id,variant:fighter.variant,kind:plate.kind,path:plate.path,
   sourceRect:[...plate.sourceRect],support:[fighter.x,450],bounds:{left:fighter.x+bounds.left,right:fighter.x+bounds.right,top:450-bounds.top,bottom:450+bounds.bottom},canonExact:false};
   if(!equalFields(receipt.poseV240,pose)||Object.keys(receipt.poseV240).length!==Object.keys(pose).length)return fail('Exact painted crop/support/envelope mismatch');}
  return{ok:true,owner:'exact-painted-intro',fighterId:fighter.id,variant:fighter.variant,renderedRigId:null,nativeClock:clockReceipt,
   plate:{kind:plate.kind,path:plate.path,sha256:plate.sha256,sourceRect:plate.sourceRect||null},presentation:expected};
 }
 const arrivalClock=plate?{...clock,durationMs:clock.durationMs*P.XENO_TRIALS_PAINTED_INTRO_V230.walkDuration}:clock;
 const arrival=U.getXenoTrialsArrivalViewV221(state,fighter,arrivalClock,binding.images,false);
 if(arrival&&!arrival.waiting){
  if(!arrival.moving)return fail('Waiting for a current native arrival step');
  const atlas=C.getXenoTrialsSpriteAtlasV189(fighter,art),options={metrics,x:arrival.x,y:450,facing:fighter.facing,moving:true,distance:arrival.distance};
  const sample=atlas&&C.sampleXenoTrialsSpriteAtlasV189(atlas,fighter,options),layout=sample?.frame&&C.getXenoTrialsSpriteLayoutV189(atlas,sample.frame,metrics,options);
  if(!sample||!layout)return fail('Exact native arrival sample/layout absent');
  const expected={side:fighter.side,drawn:true,animation:'drawn-sprite-atlas-v189',bounds:layout.bounds,supports:layout.supports,
   spriteAtlasV189:{fighterId:fighter.id,profileId:atlas.profileId,kind:atlas.kind,frameId:sample.frame.id,phase:sample.phase,path:atlas.texture.path,sha256:atlas.texture.sha256,
    scale:layout.scale,grounded:fighter.y===0,canonExact:false,fullLocomotion:false,fullProne:sample.frame.id==='ko-ground',movementCoverage:atlas.movementCoverage,
    primaryAction:atlas.primaryAction,reducedMotion:sample.reducedMotion},arrivalV221:arrival,presentationV230:{...view,mode:'native-arrival'}};
  if(!same(receipt,JSON.parse(JSON.stringify(expected))))return fail('Exact native arrival source/frame/phase/scale/support receipt mismatch');
  return{ok:true,owner:'exact-native-arrival-v221',fighterId:fighter.id,variant:fighter.variant,renderedRigId:null,nativeClock:clockReceipt,arrival,source:{path:atlas.texture.path,sha256:atlas.texture.sha256,frameId:sample.frame.id}};
 }
 const historical=R.getXenoTrialsRigV154(definition,art),sequence=historical&&(Q.getXenoTrialsSequenceCueV156(historical,state,fighter,clock,state.terminalV156,state.tauntV156)
  ||Q.getXenoTrialsSequenceCueV155(historical,state,fighter,clock,state.outroV155));
 const pilot=!sequence&&L.getXenoTrialsPilotSequenceV197(historical,state,fighter,clock,state.outroV155,false,state.terminalV156);
 const current=!sequence&&!pilot&&N.getXenoTrialsPresentationRigV211(definition,art);
 const pose=current&&N.canDrawXenoTrialsPresentationV211(current,binding.images.get(art.path))
  &&N.getXenoTrialsPresentationPoseV211(current,state,fighter,{presentation:clock,outro:state.outroV155,terminal:state.terminalV156,taunt:state.tauntV156},false);
 if(pose&&current.id!==rig.runtimeRigId){
  if(current.sourceSha256!==rig.sourceSha256||pose.rigId!==current.id||pose.clip!=='intro'||pose.sequenceIdV211!==fighter.id+'::intro'
   ||receipt.rigId!==current.id||receipt.sourcePath!==current.path||receipt.sourceSha256!==current.sourceSha256||receipt.clip!=='intro'||!receipt.drawn
   ||receipt.animation!=='authored-native-sequence-v211'||receipt.sequenceIdV211!==pose.sequenceIdV211||receipt.beatV211!==pose.beatV211
   ||receipt.settledV211!==pose.settledV211||!equalFields(receipt.presentationV230,{...view,mode:'native-animation'})
   ||Object.keys(receipt.presentationV230).length!==Object.keys(view).length+1)return fail('Exact served V211 current intro owner/pose/source receipt mismatch');
  return{ok:true,owner:'exact-native-v211-rig',fighterId:fighter.id,variant:fighter.variant,renderedRigId:current.id,sourceSha256:current.sourceSha256,nativeClock:clockReceipt,sequenceId:pose.sequenceIdV211};
 }
 // The historical branch keeps the original exact rig/source/clip predicate.
 const ok=state.rigViewsV154.some(v=>v.side==='player'&&v.rigId===rig.runtimeRigId&&v.sourceSha256===rig.sourceSha256&&v.clip==='intro'&&v.drawn);
 return{ok,owner:'historical-source-rig',renderedRigId:ok?rig.runtimeRigId:null,sourceSha256:rig.sourceSha256,nativeClock:clockReceipt};
}"""
# Read-only diagnostic of the actual native terminal snapshot. Imports resolve to
# the served modules; no fighter whitelist, engine mutation or synthetic clock.
TERMINAL_ADMISSION_JS = r"""async ({state,fighterId,expected=null})=>{
 const checks=[];
 for(const key of ['outroV155','terminalV156','landingV157','exitV157']) {
  const phase=state?.[key], selected=phase?.participants?.filter(p=>p.fighterId===fighterId)||[];
  if(!selected.length){checks.push({key,accepted:true,reason:'no selected participant'});continue;}
  const p=selected[0];
  if(p.revision===211){
   // V211 joins the same guarded native clocks. Rebuild its participant from
   // the served owner; neither a revision label nor a rig ID grants admission.
   const [{createXenoTrialsOutroV155,createXenoTrialsTerminalV156},{getXenoTrialsPresentationRigV211,getXenoTrialsPresentationPoseV211},{getXenoTrialsFighterV96,getXenoTrialsArtV96}]=await Promise.all([
    import('/src/xeno-trials-sequences-v155.js'),import('/src/xeno-trials-presentation-v211.js'),import('/src/xeno-trials-data-v96.js')]);
   const fighter=state.fighters.find(f=>f.id===fighterId&&f.side===p.side);
   const rig=fighter&&getXenoTrialsPresentationRigV211(getXenoTrialsFighterV96(fighterId),getXenoTrialsArtV96(fighterId,fighter.variant));
   const sameParticipant=(a,b)=>Boolean(a&&b&&Object.keys(a).length===Object.keys(b).length&&Object.keys(b).every(k=>a[k]===b[k]));
   const sameClock=(clock,canonical)=>Boolean(clock&&canonical&&['matchId','terminalTick','durationMs','reducedMotion','kind','winner'].every(k=>clock[k]===canonical[k])
    &&Number.isFinite(clock.elapsedMs)&&clock.elapsedMs>=0&&clock.elapsedMs<=clock.durationMs&&typeof clock.paused==='boolean'&&typeof clock.skipped==='boolean'
    &&(clock.reducedMotion===true?clock.phase==='complete'&&clock.elapsedMs===0&&!clock.skipped
     :(clock.phase==='playing'&&clock.elapsedMs+1e-7<clock.durationMs&&!clock.skipped||clock.phase==='complete'&&clock.elapsedMs+1e-7>=clock.durationMs)));
   const canonicalOutro=createXenoTrialsOutroV155(state,phase.reducedMotion===true);
   const previous=state.outroV155,previousSelected=previous?.participants?.filter(x=>x.fighterId===fighterId&&x.side===p.side)||[];
   const previousCanonical=canonicalOutro?.participants?.find(x=>x.fighterId===fighterId&&x.side===p.side);
   const signedPrevious=key==='terminalV156'&&phase.kind==='outro'&&previous?.phase==='complete'
    &&sameClock(previous,canonicalOutro)&&previousSelected.length===1&&sameParticipant(previousSelected[0],previousCanonical)?previous:null;
   const canonicalClock=key==='outroV155'?canonicalOutro:key==='terminalV156'?createXenoTrialsTerminalV156(state,phase.kind,phase.reducedMotion===true,signedPrevious):null;
   const canonical=canonicalClock?.participants?.find(x=>x.fighterId===fighterId&&x.side===p.side);
   const exact=Boolean(selected.length===1&&fighter&&rig&&rig.id===p.rigId&&sameClock(phase,canonicalClock)&&sameParticipant(p,canonical));
   const pose=exact?getXenoTrialsPresentationPoseV211(rig,state,fighter,key==='outroV155'?{outro:phase}:{terminal:phase},phase.reducedMotion===true):null;
   // Reduced-motion living participants deliberately keep native static art.
   // The constructor receipt must still match exactly; no moving pose is claimed.
   const staticReduced=exact&&phase.reducedMotion===true&&fighter.hp>0;
   const accepted=Boolean(exact&&(staticReduced||pose?.rigId===p.rigId&&pose.sequenceIdV211===p.sequenceId));
   checks.push({key,accepted,pending:Boolean(exact&&!accepted&&phase.phase==='playing'&&phase.elapsedMs<phase.durationMs),reason:accepted?'exact served V211 admission and native presentation policy':'V211 participant or current native pose not admitted',participant:p,sequenceId:accepted?p.sequenceId:null,rigId:accepted?p.rigId:null});
   continue;
  }
  if(key!=='outroV155'||selected.length!==1||p.revision!==197||p.sequenceId!==`${fighterId}::${p.kind}::v197`){
   checks.push({key,accepted:false,reason:'unsupported historical or malformed participant'});continue;
  }
  const [{createXenoTrialsPilotOutroV197,getXenoTrialsPilotSequenceV197},{getXenoTrialsRigV154},{getXenoTrialsFighterV96,getXenoTrialsArtV96}]=await Promise.all([
   import('/src/xeno-trials-pilot-sequences-v197.js'),import('/src/xeno-trials-rig-v154.js'),import('/src/xeno-trials-data-v96.js')]);
  const fighter=state.fighters.find(f=>f.id===fighterId&&f.side===p.side),rig=getXenoTrialsRigV154(getXenoTrialsFighterV96(fighterId),getXenoTrialsArtV96(fighterId));
  const canonicalOutro=createXenoTrialsPilotOutroV197(state,null,phase.reducedMotion===true);
  const canonical=canonicalOutro?.participants?.find(x=>x.fighterId===fighterId&&x.side===p.side);
  const stableEnvelope=Boolean(canonicalOutro&&['matchId','terminalTick','winner','durationMs','reducedMotion'].every(k=>phase[k]===canonicalOutro[k]));
  const coherentClock=Boolean(stableEnvelope&&Number.isFinite(phase.elapsedMs)&&phase.elapsedMs>=0&&phase.elapsedMs<=phase.durationMs&&typeof phase.paused==='boolean'&&typeof phase.skipped==='boolean'&&((phase.phase==='playing'&&phase.elapsedMs+1e-7<phase.durationMs&&!phase.skipped&&!phase.reducedMotion)||(phase.phase==='complete'&&phase.elapsedMs+1e-7>=phase.durationMs)));
  const exact=Boolean(fighter&&canonical&&rig&&stableEnvelope&&coherentClock&&rig.id===p.rigId&&Object.keys(p).length===Object.keys(canonical).length&&Object.keys(canonical).every(k=>p[k]===canonical[k]));
  const pose=exact?getXenoTrialsPilotSequenceV197(rig,state,fighter,null,phase,phase.reducedMotion===true):null;
  const accepted=Boolean(exact&&pose?.rigId===p.rigId&&pose.sequenceIdV197===p.sequenceId);
  checks.push({key,accepted,pending:Boolean(exact&&!pose&&phase.phase==='playing'&&Number.isFinite(phase.elapsedMs)&&phase.elapsedMs>=0&&phase.elapsedMs<phase.durationMs),reason:accepted?'exact served V197 admission and sampled native sequence':'V197 participant or current native pose not admitted',participant:p,sequenceId:pose?.sequenceIdV197||null,rigId:pose?.rigId||null});
 }
 const observedExpected=!expected||checks.some(x=>x.key===(expected.key??'outroV155')&&x.accepted&&x.participant?.fighterId===expected.fighterId&&x.sequenceId===expected.sequenceId&&x.rigId===expected.rigId);
 return {ok:checks.every(x=>x.accepted)&&observedExpected,pending:checks.some(x=>x.pending),observedExpected,checks};
}"""
def check(label,ok,evidence=None):
 if not ok:raise AssertionError(label)
 report['checks'].append({'status':'passed','label':label,'evidence':evidence})
def capture(name,frame,scope):
 raw=base64.b64decode(frame['png'].split(',')[1],validate=True)
 if raw[:8]!=b'\x89PNG\r\n\x1a\n':raise AssertionError('Native capture is not a PNG')
 destination=out/name
 if destination.exists():raise AssertionError('Preserve preceding capture: '+str(destination))
 destination.write_bytes(raw);report['captures'].append({'file':name,'sha256':hashlib.sha256(raw).hexdigest(),'bytes':len(raw),'width':int.from_bytes(raw[16:20],'big'),'height':int.from_bytes(raw[20:24],'big'),'state':frame.get('state'),'scope':scope})
HOST='''<!doctype html><html lang="fr"><meta charset="utf-8"><title>V165 supported presentation rig review</title><style>body{margin:0;background:#071119;color:#deeceb;font:16px monospace}canvas{display:block;max-width:100%;height:auto}button{padding:16px;margin:10px}#review[hidden]{display:none}</style><canvas id="review" width="960" height="640" hidden></canvas><canvas id="arena" width="1000" height="560"></canvas><button id="pause">Pause</button><button id="resume">Reprendre</button><button id="next">Manche suivante</button><button id="stop">Fermer</button></html>'''
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,**({'executable_path':os.environ['ATF_CHROMIUM_EXECUTABLE']}if os.environ.get('ATF_CHROMIUM_EXECUTABLE')else{}))
 context=browser.new_context(viewport={'width':1200,'height':850},service_workers='block');page=context.new_page();page.set_default_timeout(20000)
 page.on('pageerror',lambda e:report['pageErrors'].append(str(e)));page.on('requestfailed',lambda r:report['requestFailures'].append({'url':r.url,'failure':r.failure}));page.on('response',lambda r:report['httpErrors'].append({'url':r.url,'status':r.status})if r.status>=400 else None)
 try:
  page.route(args.base.rstrip('/')+'/',lambda route:route.fulfill(status=200,content_type='text/html',body=HOST));page.goto(args.base.rstrip('/')+'/',wait_until='domcontentloaded')
  driver_head=subprocess.check_output(['git','rev-parse','HEAD'],cwd=repo,text=True).strip();driver_status=subprocess.check_output(['git','status','--porcelain'],cwd=repo,text=True)
  report['harnessCommit']=driver_head;report['harnessClean']=not bool(driver_status);report['driverSha256']=hashlib.sha256(Path(__file__).read_bytes()).hexdigest()
  if args.expect_harness:check('QA driver is the exact clean declared commit',driver_head==args.expect_harness and not driver_status)
  def identity():
   payload=page.evaluate("async()=>{const r=await fetch('/build-info.json',{cache:'no-store'});if(!r.ok)throw new Error('Missing build-info');const raw=await r.text();return {raw,info:JSON.parse(raw)}}");return {'sourceCommit':payload['info'].get('sourceCommit'),'buildId':payload['info'].get('buildId'),'buildInfoSha256':hashlib.sha256(payload['raw'].encode()).hexdigest()}
  report['identityBefore']=identity();report['sourceCommit']=report['identityBefore']['sourceCommit']
  if args.expect_build:check('Served build is the exact declared source commit',report['sourceCommit']==args.expect_build)
  metadata_path=repo/'src/xeno-trials-rig-data-v165.js';metadata_text=metadata_path.read_text();marker='export const XENO_TRIALS_RIG_DATA_V165 = freeze(';metadata_rows=json.loads(metadata_text.split(marker,1)[1].rsplit(');',1)[0])
  declared=[{**{key:r[key] for key in ['id','fighterId','profileId','path','sourceFacing','sourceWidth','sourceHeight','sourceSha256']},'clips':list(r['poses'])} for r in metadata_rows]
  report['fixtureMetadata']={'path':str(metadata_path),'sha256':hashlib.sha256(metadata_path.read_bytes()).hexdigest(),'identities':len(declared),'scope':'Identity, dimensions and clip labels only; no V165 code or rig is installed into the before game.'}
  inventory=page.evaluate('''async payload=>{
   window.R=await import('/src/xeno-trials-rig-v154.js');window.isRigBaseline=payload.stage==='before';
   window.C=isRigBaseline?{XENO_TRIALS_RIG_DATA_V165:payload.metadata}:await import('/src/xeno-trials-rig-data-v165.js');window.rigImages=new Map();
   const definitions=await import('/src/xeno-trials-data-v96.js');window.rigSourceBindings=[];
   if(C.XENO_TRIALS_RIG_DATA_V165.length!==payload.metadata.length)throw new Error('Served rig catalogue differs from declared harness identities');
   for(const r of C.XENO_TRIALS_RIG_DATA_V165){
    const declared=payload.metadata.find(x=>x.id===r.id),definition=definitions.XENO_TRIALS_FIGHTERS_V96.find(f=>f.id===r.fighterId),art=definitions.getXenoTrialsArtV96(r.fighterId);
    if(!declared||!definition||!art||['profileId','path','sourceFacing','sourceWidth','sourceHeight'].some(key=>art[key==='profileId'?'id':key]!==r[key])||declared.sourceSha256!==r.sourceSha256)throw new Error('Native identity/source metadata differs');
    const admitted=R.getXenoTrialsRigV154(definition,art);
    if(isRigBaseline?admitted!==null:admitted!==r)throw new Error('Wrong native rig admission for comparison stage');
   }
   window.prepareRigImage=async id=>{
    const r=C.XENO_TRIALS_RIG_DATA_V165.find(r=>r.id===id);
    rigImages.clear();
    const response=await fetch(r.path,{cache:'no-store'});if(!response.ok)throw new Error('Missing native source PNG');
    const bytes=await response.arrayBuffer(),digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
    if(digest!==r.sourceSha256)throw new Error('Served native source bytes differ');
    const image=new Image();image.src=r.path;await image.decode();
    if(image.naturalWidth!==r.sourceWidth||image.naturalHeight!==r.sourceHeight)throw new Error('Native image dimensions differ');
    rigImages.set(r.id,image);rigSourceBindings.push({fighterId:r.fighterId,path:r.path,sha256:digest,rigAdmitted:!isRigBaseline});
    return{width:image.naturalWidth,height:image.naturalHeight,retainedQaImageEntries:rigImages.size};
   };
   window.reviewPose=({id,clip,facing,reduced=false})=>{
    const r=C.XENO_TRIALS_RIG_DATA_V165.find(r=>r.id===id),image=rigImages.get(id),canvas=document.querySelector('#review'),ctx=canvas.getContext('2d');
    const height=Math.min(560,860*r.sourceHeight/r.sourceWidth),width=height*r.sourceWidth/r.sourceHeight,m={width,height,pivotX:.5,bottom:1};
    const native=()=>{ctx.clearRect(0,0,960,640);ctx.save();ctx.translate(480,610);ctx.scale(facing*r.sourceFacing,1);ctx.drawImage(image,-width*.5,-height,width,height);ctx.restore();};
    native();const before=ctx.getImageData(0,0,960,640).data;
    const baseline=canvas.toDataURL('image/png');ctx.clearRect(0,0,960,640);
    const f=isRigBaseline?null:R.sampleXenoTrialsRigV154(r,{clip,progress:.5,elapsed:.6},reduced),begin=performance.now();
    const receipt=R.drawXenoTrialsRigV154(ctx,r,image,f,m,480,610,facing),drawMs=performance.now()-begin;if(!receipt)native();
    const after=ctx.getImageData(0,0,960,640).data;let changed=0;
    for(let i=0;i<after.length;i+=4)if(after[i]!==before[i]||after[i+1]!==before[i+1]||after[i+2]!==before[i+2]||after[i+3]!==before[i+3])changed++;
    return{receipt,changed,drawMs,baseline,png:canvas.toDataURL('image/png')};
   };
   const D=await import('/src/xeno-trials-data-v96.js');
   return C.XENO_TRIALS_RIG_DATA_V165.map(r=>{
    const definition=D.getXenoTrialsFighterV96(r.fighterId),art=D.getXenoTrialsArtV96(r.fighterId);
    const runtime=R.getXenoTrialsRuntimeArticulatedRig?.(definition,art)||R.getXenoTrialsRigV154(definition,art);
    return{id:r.id,fighterId:r.fighterId,clips:r.clips||Object.keys(r.poses),sourceSha256:r.sourceSha256,
      runtimeRigId:runtime?.id,runtimeSourceSha256:runtime?.sourceSha256};
   });
  }''',{'stage':args.comparison_stage,'metadata':declared})
  check('At least40 exact new V165 presentation bindings are present',len(inventory)>=40)
  if args.ids:
   check('Preview subset uses exact, known and unique fighter IDs',len(set(args.ids))==len(args.ids)and set(args.ids)<=set(r['fighterId']for r in inventory),{'requestedIds':args.ids})
   inventory=[r for r in inventory if r['fighterId']in args.ids]
   report['scope']='PREVIEW SUBSET ONLY, ineligible for the final full-catalogue recipe. '+report['scope']
  for rig in inventory:
   prepared=page.evaluate('id=>prepareRigImage(id)',rig['id']);check(rig['fighterId']+': native image decoded with one retained QA image',prepared['retainedQaImageEntries']==1)
   profile='native-rig::'+rig['fighterId'];report['profiles'].append({'name':profile,'sourceSha256':rig['sourceSha256'],'fighterId':rig['fighterId']})
   for facing in [-1,1]:
    for clip in rig['clips']:
     frame=page.evaluate('x=>reviewPose(x)',{'id':rig['id'],'clip':clip,'facing':facing})
     if args.comparison_stage=='after':check(profile+'/'+clip+'/'+str(facing)+': visible, valid source-pixel mesh',bool(frame['receipt'])and frame['changed']>20 and frame['receipt']['sourceSha256']==rig['sourceSha256'])
     else:check(profile+'/'+clip+'/'+str(facing)+': historical source remains undeformed without a V165 rig',frame['receipt'] is None and frame['changed']==0)
     report['poseSamples'].append({'profile':profile,'facing':facing,'clip':clip,'changedPixels':frame['changed'],'drawMs':frame['drawMs']})
     if clip=='struggle'and facing==1:
      capture(rig['fighterId']+'-source.png',{'png':frame['baseline']},'Explicit undeformed source-art fixture, same source hash, camera and scale as the after fixture.')
      if args.comparison_stage=='after':capture(rig['fighterId']+'-struggle-fixture.png',frame,'Explicit authored source-pixel render fixture, not a gameplay capture event.')
   reduced=page.evaluate('x=>reviewPose(x)',{'id':rig['id'],'clip':'struggle','facing':1,'reduced':True});check(profile+': reduced motion restores exact native pixels',reduced['changed']==0 and reduced['receipt']is None)
   if args.comparison_stage=='after':
    intro_binding=page.evaluate(INTRO_ADMISSION_JS,{'rig':rig,'prepare':True})
    check(profile+': exact current intro source binding is verified before native start',intro_binding['ok'],intro_binding)
   ready=page.evaluate('''async id=>{
    window.rigRuntime?.stop();const {createXenoTrialsRuntimeV96}=await import('/src/xeno-trials-runtime-v96.js');
    const {normalizeXenoTrialsRulesV119}=await import('/src/xeno-trials-modes-v119.js');window.rigResults=[];
    window.rigRuntime=createXenoTrialsRuntimeV96({canvas:document.querySelector('#arena'),config:{playerId:id,opponentId:'prowler',difficulty:'hard',roundSeconds:15,roundsToWin:1,rulesV119:normalizeXenoTrialsRulesV119({initialHp:1}),seed:165},onResult:result=>rigResults.push(structuredClone(result))});
    document.querySelector('#pause').onclick=()=>rigRuntime.pause();document.querySelector('#resume').onclick=()=>rigRuntime.resume();document.querySelector('#next').onclick=()=>rigRuntime.nextRound();document.querySelector('#stop').onclick=()=>rigRuntime.stop();return await rigRuntime.start();
   }''',rig['fighterId']);check(profile+': actual native controller starts',ready)
   if args.comparison_stage=='after':
    check(profile+': current source rig fixture binding remains exact',bool(rig.get('runtimeRigId')) and rig.get('runtimeSourceSha256')==rig['sourceSha256'])
    page.wait_for_function('async r=>{const admit=('+INTRO_ADMISSION_JS+');return (await admit({state:rigRuntime.getState(),rig:r})).ok}',arg=rig,polling='raf')
   else:page.wait_for_function("()=>{const s=rigRuntime.getState();return s.presentation.fighterSlot===0&&s.presentation.blocksSimulation&&s.tick===0&&!s.rigViewsV154.some(v=>v.side==='player')}",polling='raf')
   frame=page.evaluate("()=>({state:rigRuntime.getState(),png:document.querySelector('#arena').toDataURL('image/png')})")
   check(profile+': actual intro blocks engine ticks without injected actor/HP/clock',frame['state']['tick']==0 and frame['state']['presentation']['blocksSimulation'])
   intro_admission=page.evaluate(INTRO_ADMISSION_JS,{'state':frame['state'],'rig':rig}) if args.comparison_stage=='after' else None
   check(profile+': actual intro uses its exact currently admitted render owner',intro_admission['ok'] if args.comparison_stage=='after' else not any(v['side']=='player' for v in frame['state']['rigViewsV154']),intro_admission)
   capture(rig['fighterId']+'-native-intro.png',frame,'Actual native controller and browser RAF; exact registered current intro source, ordinary rules and unmodified engine. Separate from historical source-rig render fixtures.')
   page.locator('#pause').click();frozen=page.evaluate('()=>rigRuntime.getState()');page.wait_for_timeout(80);check(profile+': native pause freezes snapshot',page.evaluate('()=>rigRuntime.getState()')==frozen)
   check(profile+': one-HP rule belongs to the normalized constructor configuration',frozen['config']['rulesV119']['initialHp']==1 and all(f['hp']==1 for f in frozen['fighters']))
   report['nativeIntros'].append({'fighterId':rig['fighterId'],'sourceSha256':rig['sourceSha256'],'tick':frozen['tick'],'nativePauseVerified':True,'comparisonStage':args.comparison_stage,'sourceRigFixtureAdmitted':args.comparison_stage=='after','rigAdmitted':bool(intro_admission and intro_admission['owner'] in ['historical-source-rig','exact-native-v211-rig']),'renderedRigId':intro_admission.get('renderedRigId') if intro_admission else None,'nativeIntroAdmission':intro_admission})
   if rig['fighterId'] not in report['terminalSelection']:
    page.locator('#stop').click();check(profile+': nonterminal intro stops and clears native rig receipts',not page.evaluate('()=>rigRuntime.getState().rigViewsV154'));continue
   page.locator('#resume').click();page.locator('#arena').focus()
   page.wait_for_function('()=>!rigRuntime.getState().presentation.blocksSimulation',polling='raf')
   # A genuine keyboard approach meets the native CPU. Public constructor rules
   # shorten the duel; no health, clock, position or result is assigned by QA.
   for round_attempt in range(3):
    page.keyboard.down('KeyD')
    page.wait_for_function("()=>['round-over','match-over'].includes(rigRuntime.getState().phase)",polling='raf',timeout=75000)
    page.keyboard.up('KeyD')
    if page.evaluate("()=>rigRuntime.getState().phase==='match-over'"):break
    # A legitimate draw can need another native round. This fixture's button
    # invokes the same public nextRound API; it does not replace match state.
    page.locator('#next').click();page.locator('#arena').focus()
    page.wait_for_function('()=>!rigRuntime.getState().presentation.blocksSimulation',polling='raf')
   page.wait_for_function("()=>rigRuntime.getState().phase==='match-over'&&rigResults.length===1",polling='raf')
   terminal=page.evaluate("()=>({state:rigRuntime.getState(),results:structuredClone(rigResults),png:document.querySelector('#arena').toDataURL('image/png')})")
   check(profile+': native CPU result reaches its callback exactly once',terminal['state']['result']['completed'] and len(terminal['results'])==1)
   admission=page.evaluate(TERMINAL_ADMISSION_JS,{'state':terminal['state'],'fighterId':rig['fighterId']})
   if admission['pending']:
    # The first result callback can precede the first non-neutral RAF. Observe
    # the next actual native pose; never assign an outro clock or engine state.
    awaiting=next(x for x in admission['checks'] if x.get('pending'))
    participant=awaiting['participant']
    expected={key:participant[key] for key in ['fighterId','sequenceId','rigId']}
    expected['key']=awaiting['key']
    page.wait_for_function('async expected=>{const oracle=('+TERMINAL_ADMISSION_JS+');return (await oracle({state:rigRuntime.getState(),fighterId:expected.fighterId,expected})).ok}',arg=expected,polling='raf',timeout=25000)
    terminal=page.evaluate("()=>({state:rigRuntime.getState(),results:structuredClone(rigResults),png:document.querySelector('#arena').toDataURL('image/png')})")
    admission=page.evaluate(TERMINAL_ADMISSION_JS,{'state':terminal['state'],'fighterId':rig['fighterId'],'expected':expected})
   report.setdefault('nativeTerminalAdmissions',[]).append({'profile':profile,**admission})
   check(profile+': exact terminal admission and any awaited participant remain observed',admission['ok'],admission)
   for evidence in admission['checks']:
    check(profile+': no unsupported historical '+evidence['key'],evidence['accepted'],evidence)
   capture(rig['fighterId']+'-native-terminal.png',terminal,'Actual native CPU outcome after keyboard approach and normalized public one-HP rule. No match state or result injection; any historical Prowler sequence remains separately admitted.')
   report['nativeTerminals'].append({'profile':profile,'winner':terminal['state']['result']['winner'],'tick':terminal['state']['tick'],'resultCallbacks':len(terminal['results'])})
   page.wait_for_function("()=>{const s=rigRuntime.getState();return ![s.outroV155,s.terminalV156,s.landingV157,s.exitV157].some(v=>v?.phase==='playing')}",polling='raf',timeout=25000)
   final=page.evaluate('()=>rigRuntime.getState()');page.keyboard.press('KeyJ');page.wait_for_timeout(80)
   check(profile+': terminal controls cannot replay a result or reopen combat',page.evaluate('()=>rigResults.length')==1 and page.evaluate('()=>rigRuntime.getState().tick')==final['tick'])
   page.locator('#stop').click();stopped=page.evaluate('()=>rigRuntime.getState()');check(profile+': native stop clears rig receipts',not stopped['rigViewsV154'])
  report['sourceBindings']=page.evaluate('()=>structuredClone(rigSourceBindings)')
  check('Every observed identity retains original served PNG bytes and expected stage admission',len(report['sourceBindings'])==len(inventory) and all(x['rigAdmitted']==(args.comparison_stage=='after') for x in report['sourceBindings']))
  report['identityAfter']=identity();check('Same served build before and after every observation',report['identityAfter']==report['identityBefore'])
  if args.expect_harness:check('QA source remained at its exact clean commit',subprocess.check_output(['git','rev-parse','HEAD'],cwd=repo,text=True).strip()==driver_head and not subprocess.check_output(['git','status','--porcelain'],cwd=repo,text=True))
  report['finishedAt']=datetime.datetime.now(datetime.timezone.utc).isoformat()
  check('No browser exception, failed request or HTTP error',not(report['pageErrors']or report['requestFailures']or report['httpErrors']));report['status']='passed' if report['releaseEvidenceEligible'] else 'passed-preview'
 except Exception as e:
  report['status']='failed';report['error']=str(e)
  try:report['failureState']=page.evaluate('()=>window.rigRuntime?.getState()');page.screenshot(path=str(out/'failure.png'))
  except Exception:pass
 finally:
  (out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');browser.close()
print(json.dumps({'status':report['status'],'checks':len(report['checks']),'profiles':len(report['profiles']),'report':str(out/'report.json')}))
raise SystemExit(0 if report['status']in['passed','passed-preview']else 1)
