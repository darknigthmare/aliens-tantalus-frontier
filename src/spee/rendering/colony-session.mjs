import {createColonyDeck,createSilentColonySixSectorDeck,moveBody} from '../core/collision.mjs';
import {createSilentColonySixSectorNetwork,requestColonyPortal,tickColonyPortals,setCircuit,roomLighting} from '../core/compartments.mjs';
import {createMarine,stepMarine} from '../core/marine.mjs';
import {createScenario,advanceScenario,deployScenario,survey,engage,finishScenario,saveScenario,loadScenario} from '../core/scenario.mjs';
import {createCreature,stepCreature,tensionStep} from '../core/xeno-ai.mjs';
import {createDeckSession} from './deck-session.mjs';
const TERMINALS=Object.freeze([{id:'arrival-power',x:-2,z:-3,source:'a',target:'b'},{id:'maintenance-power',x:-2,z:3,source:'b',target:'a'}].map(Object.freeze));
export function createColonySession(checkpoint=null){if(checkpoint!==null&&(checkpoint?.version!==1||typeof checkpoint.operation!=='string'||!checkpoint.deck))throw Error('Invalid colony checkpoint');let operation=checkpoint===null?deployScenario(advanceScenario(createScenario(),2).state):loadScenario(checkpoint.operation);if(!['surface','extracted'].includes(operation.world.phase))throw Error('Invalid colony phase');const deck=createDeckSession(checkpoint?.deck??null,createColonyDeck);return {deck,get terminals(){return TERMINALS.map(t=>({...t}));},useTerminal(id){const t=TERMINALS.find(x=>x.id===id);if(!t||operation.world.phase!=='surface')return false;const p=deck.state.marine;if(Math.hypot(p.x-t.x,p.z-t.z)>1.5||!deck.power.circuits[t.source])return false;deck.setSectorPower(t.target,!deck.power.circuits[t.target]);return true;},checkpoint(){return {version:1,operation:saveScenario(operation),deck:deck.state};},get operation(){return structuredClone(operation);},interact(){if(operation.world.phase!=='surface')return false;const p=deck.state.marine;if(Math.hypot(p.x,p.z-3)>1.5)return false;if(operation.world.mission.objectives[0].status!=='pending')return false;operation=survey(operation);return true;},attack(){if(operation.world.phase!=='surface'||operation.world.contact.health<=0||operation.world.mission.objectives[0].status!=='complete')return false;const p=deck.state.marine;if(Math.hypot(p.x,p.z-7)>3||!deck.state.open)return false;operation=engage(operation);return true;},extract(){const p=deck.state.marine;if(operation.world.phase!=='surface'||Math.hypot(p.x,p.z+5)>1.5)return false;operation=finishScenario(operation);return true;}};}

const POSTURE_SPECS=Object.freeze({standing:{height:1.8,speed:1},crouched:{height:1.2,speed:.55},prone:{height:.65,speed:.3}});
const SIX_TERMINALS=Object.freeze([
 {id:'arrival-power',sector:'S1',x:-5,z:-12,circuit:'a',action:'toggle_circuit',target:'b'},
 {id:'admin-log',sector:'S2',x:-5,z:-5,circuit:'a',action:'read_log'},
 {id:'maintenance-power',sector:'S4',x:-5,z:5,circuit:'b',action:'toggle_circuit',target:'c'},
 {id:'med-survey',sector:'S5',x:5,z:5,circuit:'c',action:'survey'},
 {id:'extract-beacon',sector:'S6',x:0,z:14,circuit:'c',action:'extract'}
].map(Object.freeze));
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

export function createSilentColonySixSectorSession(checkpoint=null){
 let operation=deployScenario(advanceScenario(createScenario(),2).state);
 let network=createSilentColonySixSectorNetwork();
 let marine={...createMarine(),x:-5,z:-14};
 let posture='standing';
 let adminLogRead=false;
 let creature=createCreature('silent-colony-contact-1','drone');
 let tension=.15;
 if(checkpoint!==null){
  if(checkpoint?.version!==2||typeof checkpoint.operation!=='string'||!checkpoint.marine||!Array.isArray(checkpoint.network?.portals)||!checkpoint.network?.circuits||!checkpoint.creature||typeof checkpoint.creature.mode!=='string'||!Object.hasOwn(POSTURE_SPECS,checkpoint.posture)||!Number.isFinite(checkpoint.tension)||checkpoint.tension<0||checkpoint.tension>1)throw Error('Invalid 6-sector checkpoint');
  operation=loadScenario(checkpoint.operation);
  if(!['surface','extracted'].includes(operation.world.phase))throw Error('Invalid colony phase');
  const m=checkpoint.marine;
  if(typeof m.grounded!=='boolean'||![m.x,m.y,m.z,m.vy,m.yaw].every(Number.isFinite)||Math.abs(m.x)>11.38||Math.abs(m.z)>17.38||m.y<0||m.y>1.2)throw Error('Invalid 6-sector marine pose');
  network=structuredClone(checkpoint.network);
  posture=checkpoint.posture;
  adminLogRead=Boolean(checkpoint.adminLogRead);
  creature=structuredClone(checkpoint.creature);
  tension=checkpoint.tension;
  const candidate=createSilentColonySixSectorDeck(openPortalMap(network));
  if(overlapsObstacles(m,candidate,POSTURE_SPECS[posture].height))throw Error('Checkpoint intersects obstacle');
  marine={x:m.x,y:m.y,z:m.z,vy:m.vy,yaw:m.yaw,grounded:m.grounded};
 }
 const currentDeck=()=>createSilentColonySixSectorDeck(openPortalMap(network));
 return {
  get deck(){return currentDeck();},
  get terminals(){return SIX_TERMINALS.map(t=>({...t}));},
  get state(){return {marine:{...marine},sector:sixSectorOf(marine.x,marine.z),posture,adminLogRead,network:structuredClone(network),lighting:Object.fromEntries(['S1','S2','S3','S4','S5','S6'].map(id=>[id,roomLighting(network,id)])),creature:structuredClone(creature),tension};},
  get operation(){return structuredClone(operation);},
  setPosture(v){if(!Object.hasOwn(POSTURE_SPECS,v))throw Error('Invalid posture');if(!marine.grounded||overlapsObstacles(marine,currentDeck(),POSTURE_SPECS[v].height))return false;posture=v;return true;},
  requestPortal(id,open){const r=requestColonyPortal(network,id,open);if(r.accepted)network=r.state;return r.accepted?{accepted:true}:{accepted:false,reason:r.reason};},
  setSectorPower(circuit,on){network=setCircuit(network,circuit,on);},
  step(input,dt){
   const spec=POSTURE_SPECS[posture];
   network=tickColonyPortals(network,dt);
   const deck=currentDeck();
   const next=stepMarine(marine,{...input,forward:input.forward*spec.speed,side:input.side*spec.speed,sprint:posture==='standing'&&Boolean(input.sprint),jump:posture==='standing'&&Boolean(input.jump)},dt);
   const r=moveBody([marine.x,marine.y,marine.z],[next.x-marine.x,next.y-marine.y,next.z-marine.z],deck.obstacles,{radius:.32,height:spec.height});
   marine={...next,x:r.position[0],y:r.position[1],z:r.position[2],vy:r.blocked[1]?0:next.vy,grounded:r.grounded||next.grounded};
   const sector=sixSectorOf(marine.x,marine.z);
   const noisy=posture==='standing'&&Boolean(input.sprint)&&(Math.abs(input.forward)+Math.abs(input.side)>0);
   const visible=sector==='S5'&&operation.world.contact.health>0&&roomLighting(network,'S5')!=='dark';
   creature=stepCreature(creature,dt,{visibleTarget:visible?[marine.x,marine.y,marine.z]:null,audibleTarget:noisy?[marine.x,marine.y,marine.z]:null,nearTarget:visible&&Math.hypot(marine.x-7,marine.z-7)<3});
   tension=tensionStep(tension,dt,{encounter:creature.mode==='pursue'||creature.mode==='engage',safe:sector==='S1'||sector==='S6'});
   return this.state;
  },
  useTerminal(id){
   const t=SIX_TERMINALS.find(x=>x.id===id);
   if(!t||operation.world.phase!=='surface')return false;
   if(Math.hypot(marine.x-t.x,marine.z-t.z)>1.8||!network.circuits[t.circuit])return false;
   if(t.action==='toggle_circuit'){network=setCircuit(network,t.target,!network.circuits[t.target]);return true;}
   if(t.action==='read_log'){adminLogRead=true;return true;}
   if(t.action==='survey'){if(operation.world.mission.objectives[0].status!=='pending')return false;operation=survey(operation);return true;}
   if(t.action==='extract'){operation=finishScenario(operation);return true;}
   return false;
  },
  attack(){
   if(operation.world.phase!=='surface'||operation.world.contact.health<=0||operation.world.mission.objectives[0].status!=='complete')return false;
   if(sixSectorOf(marine.x,marine.z)!=='S5'||Math.hypot(marine.x-7,marine.z-7)>3.5)return false;
   operation=engage(operation);
   return true;
  },
  checkpoint(){return {version:2,operation:saveScenario(operation),marine:{...marine},posture,adminLogRead,network:structuredClone(network),creature:structuredClone(creature),tension};}
 };
}

