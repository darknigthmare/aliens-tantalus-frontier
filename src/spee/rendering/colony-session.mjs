import {createColonyDeck,createSilentColonySixSectorDeck,moveBody} from '../core/collision.mjs';
import {createSilentColonySixSectorNetwork,requestColonyPortal,tickColonyPortals,setCircuit,roomLighting} from '../core/compartments.mjs';
import {createMarine,stepMarine,cameraPose} from '../core/marine.mjs';
import {createScenario,advanceScenario,deployScenario,survey,engage,finishScenario,saveScenario,loadScenario} from '../core/scenario.mjs';
import {createCreature,stepCreature,tensionStep,createAdaptiveXenomorph,stepAdaptiveXenomorph,routeAroundTurrets,createEnemyUnit,stepEnemyUnit} from '../core/xeno-ai.mjs';
import {createFieldGear,scanMotionTracker,stepTorch,consumeAmmo,useFlamethrower,weldDoor,cutWeld,createHostileEnvironment,stepHostileEnvironment} from '../core/field-gear.mjs';
import {createSquad,recruit,triggerSquadCallout,issueTacticalOrder,stepSquadStress} from '../core/squad.mjs';
import {generateDistressMission,advanceDistressPhase} from '../core/quests.mjs';
import {createDeckSession} from './deck-session.mjs';
const TERMINALS=Object.freeze([{id:'arrival-power',x:-2,z:-3,source:'a',target:'b'},{id:'maintenance-power',x:-2,z:3,source:'b',target:'a'}].map(Object.freeze));
export function createColonySession(checkpoint=null){if(checkpoint!==null&&(checkpoint?.version!==1||typeof checkpoint.operation!=='string'||!checkpoint.deck))throw Error('Invalid colony checkpoint');let operation=checkpoint===null?deployScenario(advanceScenario(createScenario(),2).state):loadScenario(checkpoint.operation);if(!['surface','extracted'].includes(operation.world.phase))throw Error('Invalid colony phase');const deck=createDeckSession(checkpoint?.deck??null,createColonyDeck);return {deck,get terminals(){return TERMINALS.map(t=>({...t}));},useTerminal(id){const t=TERMINALS.find(x=>x.id===id);if(!t||operation.world.phase!=='surface')return false;const p=deck.state.marine;if(Math.hypot(p.x-t.x,p.z-t.z)>1.5||!deck.power.circuits[t.source])return false;deck.setSectorPower(t.target,!deck.power.circuits[t.target]);return true;},checkpoint(){return {version:1,operation:saveScenario(operation),deck:deck.state};},get operation(){return structuredClone(operation);},interact(){if(operation.world.phase!=='surface')return false;const p=deck.state.marine;if(Math.hypot(p.x,p.z-3)>1.5)return false;if(operation.world.mission.objectives[0].status!=='pending')return false;operation=survey(operation);return true;},attack(){if(operation.world.phase!=='surface'||operation.world.contact.health<=0||operation.world.mission.objectives[0].status!=='complete')return false;const p=deck.state.marine;if(Math.hypot(p.x,p.z-7)>3||!deck.state.open)return false;operation=engage(operation);return true;},extract(){const p=deck.state.marine;if(operation.world.phase!=='surface'||Math.hypot(p.x,p.z+5)>1.5)return false;operation=finishScenario(operation);return true;}};}

const POSTURE_SPECS=Object.freeze({standing:{height:1.8,eye:1.65,speed:1},crouched:{height:1.2,eye:1.05,speed:.55},prone:{height:.65,eye:.45,speed:.3}});
const SIX_TERMINALS=Object.freeze([
 {id:'arrival-power',sector:'S1',x:-5,z:-12,circuit:'a',action:'toggle_circuit',target:'b'},
 {id:'admin-log',sector:'S2',x:-5,z:-5,circuit:'a',action:'read_log'},
 {id:'maintenance-power',sector:'S4',x:-5,z:5,circuit:'b',action:'toggle_circuit',target:'c'},
 {id:'med-survey',sector:'S5',x:5,z:5,circuit:'c',action:'survey'},
 {id:'extract-beacon',sector:'S6',x:0,z:14,circuit:'c',action:'extract'}
].map(Object.freeze));
const SIX_DOOR_ANCHORS=Object.freeze([
 {id:'airlock-north-outer',doorId:'airlock-north',x:-5,z:-10},
 {id:'admin-habitat',doorId:'admin-habitat',x:0,z:-5},
 {id:'admin-service',doorId:'admin-service',x:-5,z:0},
 {id:'habitat-research',doorId:'habitat-research',x:5,z:0},
 {id:'service-research',doorId:'service-research',x:0,z:5},
 {id:'extract-west',doorId:'extract-west',x:-5,z:10},
 {id:'extract-east',doorId:'extract-east',x:5,z:10}
].map(Object.freeze));
const SIX_NAV_NODES=Object.freeze([
 {id:'S1',surface:'floor'},{id:'S2',surface:'floor'},{id:'S3',surface:'floor'},
 {id:'S4',surface:'floor'},{id:'S5',surface:'floor'},{id:'S6',surface:'floor'},
 {id:'vent-s1-s4',surface:'vent'}
]);
function sixSectorOf(x,z){if(z<-10)return 'S1';if(z>=10)return 'S6';return z<0?(x<0?'S2':'S3'):(x<0?'S4':'S5');}
function openPortalMap(net){
 const byId=new Map(net.portals.map(p=>[p.id,p]));
 return {
  'airlock-north':Boolean(byId.get('airlock-north-outer')?.open||byId.get('airlock-north-inner')?.open),
  'admin-habitat':Boolean(byId.get('admin-habitat')?.open),
  'admin-service':Boolean(byId.get('admin-service')?.open),
  'habitat-research':Boolean(byId.get('habitat-research')?.open),
  'service-research':Boolean(byId.get('service-research')?.open),
  'extract-west':Boolean(byId.get('extract-west')?.open),
  'extract-east':Boolean(byId.get('extract-east')?.open)
 };
}
function overlapsObstacles(m,deck,height){return deck.obstacles.some(b=>[m.x-.32,m.y,m.z-.32].every((v,i)=>v<b.max[i]-1e-8)&&[m.x+.32,m.y+height,m.z+.32].every((v,i)=>v>b.min[i]+1e-8));}
function buildDefaultFireteam(){
 let sq=createSquad('fireteam-ophir-1',4);
 sq=recruit(sq,{id:'lindholm',name:'Sgt. Henrik Lindholm',kit:'gunner',rank:'sergeant',role:'leader'});
 sq=recruit(sq,{id:'zielinski',name:'Cpl. Tomasz Zielinski',kit:'recon',rank:'corporal',role:'rifleman'});
 sq=recruit(sq,{id:'alden3',name:'ALDEN-3',kit:'technician',rank:'synthetic',role:'synthetic'});
 return sq;
}

export function createSilentColonySixSectorSession(checkpoint=null,{distressSeed=null}={}){
 let operation=deployScenario(advanceScenario(createScenario(),2).state);
 let network=createSilentColonySixSectorNetwork();
 let marine={...createMarine(),x:-5,z:-14};
 let posture='standing';
 let mode='fps';
 let pitch=0;
 let adminLogRead=false;
 let creature=createCreature('silent-colony-contact-1','drone');
 let stalker=createAdaptiveXenomorph('silent-colony-stalker',{caste:'drone',tier:'stalker'});
 let gear=createFieldGear();
 let environment=createHostileEnvironment('clear',0);
 let turrets=[];
 let enemies=[
  {...createEnemyUnit('working-joe-s4','working_joe'),sector:'S4',position:[-6.5,0,5.5]},
  {...createEnemyUnit('wy-merc-s3','wy_mercenary'),sector:'S3',position:[6.2,0,-5.2]}
 ];
 let stalkerRoute={path:['S5','S4','S2','S1'],rerouted:false,usedVent:false};
 let squad=buildDefaultFireteam();
 let squadPositions={lindholm:[-3.6,0,-14.6],zielinski:[-6.4,0,-14.6],alden3:[-5,0,-15.6]};
 let lastCallout=null;
 let distress=null;
 let extractionElapsedSec=0;
 if(Number.isSafeInteger(distressSeed)){
  let d=generateDistressMission(distressSeed);
  d=advanceDistressPhase(d,{accepted:true});
  d=advanceDistressPhase(d,{landed:true});
  distress=d;
  environment=createHostileEnvironment(d.hazard,d.hazard==='clear'?0:0.8);
 }
 let tension=.15;
 let stalkerPos=[7,0,7];
 let clockSec=0;
 if(checkpoint!==null){
  if(checkpoint?.version!==2||typeof checkpoint.operation!=='string'||!checkpoint.marine||!Array.isArray(checkpoint.network?.portals)||!checkpoint.network?.circuits||!checkpoint.creature||typeof checkpoint.creature.mode!=='string'||!Object.hasOwn(POSTURE_SPECS,checkpoint.posture)||!Number.isFinite(checkpoint.tension)||checkpoint.tension<0||checkpoint.tension>1)throw Error('Invalid 6-sector checkpoint');
  operation=loadScenario(checkpoint.operation);
  if(!['surface','extracted'].includes(operation.world.phase))throw Error('Invalid colony phase');
  const m=checkpoint.marine;
  if(typeof m.grounded!=='boolean'||![m.x,m.y,m.z,m.vy,m.yaw].every(Number.isFinite)||Math.abs(m.x)>11.38||Math.abs(m.z)>17.38||m.y<0||m.y>1.2)throw Error('Invalid 6-sector marine pose');
  if(checkpoint.mode!==undefined&&!['fps','tps'].includes(checkpoint.mode))throw Error('Invalid 6-sector mode');
  if(checkpoint.pitch!==undefined&&(!Number.isFinite(checkpoint.pitch)||Math.abs(checkpoint.pitch)>1.4))throw Error('Invalid 6-sector pitch');
  network=structuredClone(checkpoint.network);
  posture=checkpoint.posture;
  mode=checkpoint.mode??'fps';
  pitch=checkpoint.pitch??0;
  adminLogRead=Boolean(checkpoint.adminLogRead);
  creature=structuredClone(checkpoint.creature);
  if(checkpoint.stalker)stalker=structuredClone(checkpoint.stalker);
  if(checkpoint.gear)gear=structuredClone(checkpoint.gear);
  if(checkpoint.environment)environment=createHostileEnvironment(checkpoint.environment.kind,checkpoint.environment.intensity);
  if(Array.isArray(checkpoint.turrets))turrets=structuredClone(checkpoint.turrets);
  if(Array.isArray(checkpoint.enemies))enemies=structuredClone(checkpoint.enemies);
  if(checkpoint.stalkerRoute)stalkerRoute=structuredClone(checkpoint.stalkerRoute);
  if(checkpoint.squad)squad=structuredClone(checkpoint.squad);
  if(checkpoint.squadPositions)squadPositions=structuredClone(checkpoint.squadPositions);
  if(checkpoint.distress)distress=structuredClone(checkpoint.distress);
  if(Number.isFinite(checkpoint.extractionElapsedSec))extractionElapsedSec=checkpoint.extractionElapsedSec;
  if(checkpoint.lastCallout)lastCallout=structuredClone(checkpoint.lastCallout);
  tension=checkpoint.tension;
  const candidate=createSilentColonySixSectorDeck(openPortalMap(network));
  if(overlapsObstacles(m,candidate,POSTURE_SPECS[posture].height))throw Error('Checkpoint intersects obstacle');
  marine={x:m.x,y:m.y,z:m.z,vy:m.vy,yaw:m.yaw,grounded:m.grounded};
 }
 const currentDeck=()=>createSilentColonySixSectorDeck(openPortalMap(network));
 const nearestDoor=()=>{
  let best=null,bestD=Infinity;
  for(const a of SIX_DOOR_ANCHORS){const d=Math.hypot(marine.x-a.x,marine.z-a.z);if(d<bestD){bestD=d;best=a;}}
  return bestD<=2.8?best:null;
 };
 const recomputeStalkerRoute=()=>{
  const turretSectors=new Set(turrets.filter(t=>t.ammo>0&&!environment.turretsDisrupted).map(t=>t.sector));
  const edges=[
   {id:'e-s5-s4',a:'S5',b:'S4',open:true,turretGuarded:turretSectors.has('S4')||turretSectors.has('S5')},
   {id:'e-s4-s2',a:'S4',b:'S2',open:true,welded:(gear.doorSeals['admin-service']??0)>=25,turretGuarded:turretSectors.has('S2')},
   {id:'e-s2-s1',a:'S2',b:'S1',open:true,welded:(gear.doorSeals['airlock-north-outer']??0)>=25,turretGuarded:turretSectors.has('S1')||turretSectors.has('S2')},
   {id:'e-s5-s3',a:'S5',b:'S3',open:true,turretGuarded:turretSectors.has('S3')},
   {id:'e-s3-s2',a:'S3',b:'S2',open:true,turretGuarded:turretSectors.has('S2')},
   {id:'e-s4-vent',a:'S4',b:'vent-s1-s4',open:true},
   {id:'e-vent-s1',a:'vent-s1-s4',b:'S1',open:true}
  ];
  stalkerRoute=routeAroundTurrets(SIX_NAV_NODES,edges,'S5','S1',stalker)??{path:['S5'],rerouted:false,usedVent:false};
  return stalkerRoute;
 };
 const scanTracker=()=>{
  const stalkerMoving=operation.world.contact.health>0&&!['ambush','patrol'].includes(stalker.mode);
  const contacts=[
   {id:'steam-pipe-s4',position:[-7,1.4,4],speed:network.circuits.b?0.75:0,kind:'false_positive',falsePositive:true},
   {id:stalker.id,position:stalkerPos,speed:stalkerMoving?2.2:0,kind:'hostile'}
  ];
  for(const e of enemies){
   const moving=e.hp>0&&e.mode!=='emp_stunned'&&e.mode!=='take_cover'&&e.mode!=='incapacitated';
   contacts.push({id:e.id,position:e.position,speed:moving?e.speed:0,kind:e.archetype});
  }
  return scanMotionTracker([marine.x,marine.y,marine.z],contacts,{empInterference:environment.empInterference,ambientNoise:environment.ambientNoise});
 };
 return {
  get deck(){return currentDeck();},
  get terminals(){return SIX_TERMINALS.map(t=>({...t}));},
  get doorAnchors(){return SIX_DOOR_ANCHORS.map(d=>({...d}));},
  get power(){return structuredClone(network);},
  get state(){
   const tracker=scanTracker();
   return {
    marine:{...marine},
    sector:sixSectorOf(marine.x,marine.z),
    posture,mode,pitch,
    open:Object.values(openPortalMap(network)).some(Boolean),
    adminLogRead,
    network:structuredClone(network),
    lighting:Object.fromEntries(['S1','S2','S3','S4','S5','S6'].map(id=>[id,roomLighting(network,id)])),
    creature:structuredClone(creature),
    stalker:structuredClone(stalker),
    stalkerPos:[...stalkerPos],
    stalkerRoute:structuredClone(stalkerRoute),
    turrets:structuredClone(turrets),
    enemies:structuredClone(enemies),
    squad:structuredClone(squad),
    squadPositions:structuredClone(squadPositions),
    gear:structuredClone(gear),
    environment:structuredClone(environment),
    distress:structuredClone(distress),
    extractionRemainingSec:distress?.phase==='pressured_extraction'?Math.max(0,Math.round((distress.extractionTimerSec-extractionElapsedSec)*10)/10):null,
    lastCallout:structuredClone(lastCallout),
    tracker,
    tension
   };
  },
  get operation(){return structuredClone(operation);},
  setMode(v){if(!['fps','tps'].includes(v))throw Error('Invalid mode');mode=v;},
  turn(delta){if(!Number.isFinite(delta))throw Error('Invalid turn');marine.yaw+=delta;},
  look(delta){if(!Number.isFinite(delta))throw Error('Invalid look');pitch=Math.max(-1.4,Math.min(1.4,pitch+delta));},
  setPosture(v){if(!Object.hasOwn(POSTURE_SPECS,v))throw Error('Invalid posture');if(!marine.grounded||overlapsObstacles(marine,currentDeck(),POSTURE_SPECS[v].height))return false;posture=v;return true;},
  setLighting(m){if(!['normal','emergency','dark'].includes(m))throw Error('Invalid lighting');network={...network,emergency:m!=='dark',circuits:{a:m==='normal',b:m==='normal',c:m==='normal'}};},
  setEnvironment(kind,intensity=0.8){
   environment=createHostileEnvironment(kind,intensity);
   if(kind==='emp_storm'){
    lastCallout=triggerSquadCallout(squad,'emp_jam');
    enemies=enemies.map(e=>({...stepEnemyUnit(e,0.5,{empPulse:true}),sector:e.sector,position:e.position}));
   }
   return structuredClone(environment);
  },
  toggleTorch(){gear={...gear,torchOn:!gear.torchOn&&gear.torchBattery>0};return gear.torchOn;},
  issueSquadOrder(type,assigneeId=null){
   const r=issueTacticalOrder(squad,{type,assigneeId,position:[marine.x,0,marine.z]});
   if(!r.accepted)return {ok:false,reason:r.reason};
   squad=r.squad;
   const targetId=assigneeId??(type==='weld_airlock'?'alden3':type==='cover_rear'?'zielinski':'lindholm');
   if(type==='cover_rear')squadPositions[targetId]=[marine.x-1.2,0,Math.max(-16.5,marine.z-1.6)];
   else if(type==='hold_lz'){squadPositions.lindholm=[-1.5,0,13.5];squadPositions.zielinski=[1.5,0,13.5];squadPositions.alden3=[0,0,15];lastCallout=triggerSquadCallout(squad,'extraction_countdown');}
   else if(type==='weld_airlock'){
    const door=nearestDoor()??SIX_DOOR_ANCHORS[0];
    squadPositions[targetId]=[door.x,0,door.z-1.2];
    const w=weldDoor(gear,door.id,1.2);gear=w.gear;
    if(w.sealed){this.requestPortal(door.id,false);recomputeStalkerRoute();lastCallout=triggerSquadCallout(squad,'door_welded');}
   }else if(type==='deploy_turret'){
    squadPositions[targetId]=[marine.x+1.1,0,marine.z];
    this.deployTurret();
   }
   return {ok:true,order:structuredClone(squad.tacticalOrder),squadPositions:structuredClone(squadPositions)};
  },
  deployTurret(){
   if(turrets.length>=2)return {ok:false,reason:'max_turrets'};
   const sector=sixSectorOf(marine.x,marine.z);
   const turret={id:'ua571-'+(turrets.length+1),sector,position:[marine.x,0,marine.z],ammo:200,disrupted:environment.turretsDisrupted};
   turrets=[...turrets,turret];
   stalker=stepAdaptiveXenomorph(stalker,0.5,{turretDetected:true,turretEdgeId:sector==='S2'||sector==='S1'?'e-s2-s1':'e-s4-s2',ventAvailable:true});
   recomputeStalkerRoute();
   if(stalker.adaptation.turret>=2)lastCallout=triggerSquadCallout(squad,'turret_bypassed');
   return {ok:true,turret:structuredClone(turret),stalkerRoute:structuredClone(stalkerRoute)};
  },
  triggerEmpPulse(){
   enemies=enemies.map(e=>({...stepEnemyUnit(e,0.5,{empPulse:true}),sector:e.sector,position:e.position}));
   turrets=turrets.map(t=>({...t,disrupted:true}));
   lastCallout=triggerSquadCallout(squad,'emp_jam');
   return {ok:true,stunnedIds:enemies.filter(e=>e.mode==='emp_stunned').map(e=>e.id)};
  },
  requestPortal(id,open){
   if(open&&(gear.doorSeals[id]??0)>=25)return {accepted:false,reason:'welded'};
   const r=requestColonyPortal(network,id,open);
   if(r.accepted)network=r.state;
   return r.accepted?{accepted:true}:{accepted:false,reason:r.reason};
  },
  toggleNearbyDoor(){
   const a=nearestDoor();
   if(!a)return {accepted:false,reason:'no_door_nearby'};
   const p=network.portals.find(x=>x.id===a.id);
   return this.requestPortal(a.id,!(p?.target===1||p?.open));
  },
  weldNearbyDoor(dt=1.2){
   const a=nearestDoor();
   if(!a)return {ok:false,reason:'no_door_nearby'};
   this.requestPortal(a.id,false);
   const res=weldDoor(gear,a.id,dt);
   gear=res.gear;
   if(res.noiseEmitted){
    stalker=stepAdaptiveXenomorph(stalker,0.5,{audibleTarget:[marine.x,marine.y,marine.z],doorWelded:res.sealed,ventAvailable:true});
    recomputeStalkerRoute();
    lastCallout=triggerSquadCallout(squad,'door_welded');
   }
   return {ok:res.sealed,portalId:a.id,integrity:res.integrity,reason:res.reason??null};
  },
  cutNearbyDoor(dt=1.2){
   const a=nearestDoor();
   if(!a)return {ok:false,reason:'no_door_nearby'};
   const res=cutWeld(gear,a.id,dt);
   gear=res.gear;
   recomputeStalkerRoute();
   return {ok:res.cleared,portalId:a.id,integrity:res.integrity,reason:res.reason??null};
  },
  fireFlamethrower(dt=0.5){
   const f=useFlamethrower(gear,dt);
   gear=f.gear;
   if(!f.active)return {ok:false,reason:f.reason};
   stalker=stepAdaptiveXenomorph(stalker,0.5,{visibleTarget:[marine.x,marine.y,marine.z],flamethrowerActive:true,ventAvailable:true});
   lastCallout=triggerSquadCallout(squad,'stalker_vent');
   return {ok:true,stalkerMode:stalker.mode,fuel:gear.flamethrowerFuel};
  },
  setSectorPower(circuit,on){network=setCircuit(network,circuit,on);},
  scanTracker,
  camera(){
   const deck=currentDeck();
   const pose=cameraPose(marine,mode);
   const offset=POSTURE_SPECS[posture].eye-1.65;
   pose.position[1]+=offset;pose.target[1]+=offset;
   if(mode==='fps'){pose.target=[pose.position[0]+Math.sin(marine.yaw)*Math.cos(pitch),pose.position[1]+Math.sin(pitch),pose.position[2]+Math.cos(marine.yaw)*Math.cos(pitch)];}
   if(mode==='tps'){const d=pose.position.map((v,i)=>v-pose.target[i]);const r=moveBody(pose.target,d,deck.obstacles,{radius:.1,height:.2});pose.position=r.position;}
   return pose;
  },
  step(input,dt){
   clockSec+=dt;
   const spec=POSTURE_SPECS[posture];
   network=tickColonyPortals(network,dt);
   const deck=currentDeck();
   const next=stepMarine(marine,{...input,forward:input.forward*spec.speed,side:input.side*spec.speed,sprint:posture==='standing'&&Boolean(input.sprint),jump:posture==='standing'&&Boolean(input.jump)},dt);
   const r=moveBody([marine.x,marine.y,marine.z],[next.x-marine.x,next.y-marine.y,next.z-marine.z],deck.obstacles,{radius:.32,height:spec.height});
   marine={...next,x:r.position[0],y:r.position[1],z:r.position[2],vy:r.blocked[1]?0:next.vy,grounded:r.grounded||next.grounded};
   const sector=sixSectorOf(marine.x,marine.z);
   const torchStep=stepTorch(gear,gear.torchOn,dt,{empInterference:environment.empInterference});
   gear=torchStep.gear;
   const envStep=stepHostileEnvironment(environment,gear,dt,{sheltered:sector!=='S1'&&sector!=='S6'});
   gear=envStep.gear;
   turrets=turrets.map(t=>({...t,disrupted:environment.turretsDisrupted}));
   enemies=enemies.map(e=>({...stepEnemyUnit(e,dt,{visibleTarget:sector===e.sector,empPulse:environment.synthDisrupted&&e.empVulnerable,coverAvailable:true}),sector:e.sector,position:e.position}));
   squad=stepSquadStress(squad,dt,{threatLevel:tension,darkness:roomLighting(network,sector)==='dark'&&!gear.torchOn,empJammed:environment.empInterference>=0.75,safeZone:sector==='S1'||sector==='S6'});
   if(distress?.phase==='pressured_extraction')extractionElapsedSec+=dt;
   const noisy=posture==='standing'&&Boolean(input.sprint)&&(Math.abs(input.forward)+Math.abs(input.side)>0);
   const s5Lit=roomLighting(network,'S5')!=='dark'||gear.torchOn;
   const visible=sector==='S5'&&operation.world.contact.health>0&&s5Lit;
   creature=stepCreature(creature,dt,{visibleTarget:visible?[marine.x,marine.y,marine.z]:null,audibleTarget:noisy?[marine.x,marine.y,marine.z]:null,nearTarget:visible&&Math.hypot(marine.x-7,marine.z-7)<3});
   stalker=stepAdaptiveXenomorph(stalker,dt,{visibleTarget:visible?[marine.x,marine.y,marine.z]:null,audibleTarget:noisy?[marine.x,marine.y,marine.z]:null,nearTarget:visible&&Math.hypot(marine.x-7,marine.z-7)<3,ventAvailable:true});
   stalkerPos=[7+Math.sin(clockSec*0.7)*1.8,0,6.5+Math.cos(clockSec*0.5)*1.5];
   tension=tensionStep(tension,dt,{encounter:creature.mode==='pursue'||creature.mode==='engage'||stalker.mode==='ambush_strike'||distress?.phase==='pressured_extraction',safe:sector==='S1'||sector==='S6'});
   return this.state;
  },
  useNearestTerminal(){
   for(const t of SIX_TERMINALS){
    if(Math.hypot(marine.x-t.x,marine.z-t.z)<=1.8){
     const ok=this.useTerminal(t.id);
     return {ok,terminalId:t.id};
    }
   }
   return {ok:false,terminalId:null};
  },
  useTerminal(id){
   const t=SIX_TERMINALS.find(x=>x.id===id);
   if(!t||operation.world.phase!=='surface')return false;
   if(Math.hypot(marine.x-t.x,marine.z-t.z)>1.8||!network.circuits[t.circuit])return false;
   if(t.action==='toggle_circuit'){network=setCircuit(network,t.target,!network.circuits[t.target]);return true;}
   if(t.action==='read_log'){adminLogRead=true;return true;}
   if(t.action==='survey'){
    if(operation.world.mission.objectives[0].status!=='pending')return false;
    operation=survey(operation);
    if(distress?.phase==='complex_exploration'){
     distress=advanceDistressPhase(distress,{objectiveCompleted:true});
     lastCallout=triggerSquadCallout(squad,'extraction_countdown');
    }
    return true;
   }
   if(t.action==='extract'){
    if(distress?.phase==='complex_exploration')distress=advanceDistressPhase(distress,{emergencyAbort:true});
    if(distress?.phase==='pressured_extraction')distress=advanceDistressPhase(distress,{boardedDropship:true,elapsedSec:extractionElapsedSec});
    operation=finishScenario(operation);
    return true;
   }
   return false;
  },
  attack(){
   if(operation.world.phase!=='surface'||operation.world.contact.health<=0||operation.world.mission.objectives[0].status!=='complete')return false;
   if(sixSectorOf(marine.x,marine.z)!=='S5'||Math.hypot(marine.x-7,marine.z-7)>3.5)return false;
   const shot=consumeAmmo(gear,4);
   if(!shot.fired)return false;
   gear=shot.gear;
   operation=engage(operation);
   return true;
  },
  checkpoint(){return {version:2,operation:saveScenario(operation),marine:{...marine},posture,mode,pitch,adminLogRead,network:structuredClone(network),creature:structuredClone(creature),stalker:structuredClone(stalker),stalkerRoute:structuredClone(stalkerRoute),turrets:structuredClone(turrets),enemies:structuredClone(enemies),squad:structuredClone(squad),squadPositions:structuredClone(squadPositions),gear:structuredClone(gear),environment:structuredClone(environment),distress:structuredClone(distress),extractionElapsedSec,lastCallout:structuredClone(lastCallout),tension};}
 };
}



