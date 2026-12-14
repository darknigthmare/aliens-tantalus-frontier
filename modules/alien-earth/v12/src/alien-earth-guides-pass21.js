import { EARTH_SPEAKERS_V18 } from './alien-earth-gestures-pass18.js';
import { EarthEngine, ROOM_BY_ID, advanceBody, blocked, clone, near, sanitizeSave, visible } from './alien-earth-core.js';
import { EARTH_FIELD_RECORDS_V12 } from './alien-earth-records-pass12.js';

// Authored campaign interventions. A terminal portrait alone never creates a
// character, a second copy of the player, a survivor or a new story reward.
const directions=[
 ['R02','kirsh','Accès au jardin au fond de la galerie. Passez devant les sièges puis remontez vers la commande.','The garden control is at the back of the gallery. Pass in front of the seats, then move back.'],
 ['R06','siberian','Traversez la brèche au premier plan. Remontez vers le passage du Maginot pour examiner les débris.','Cross the breach in the foreground. Move back towards the Maginot passage to examine the debris.'],
 ['R09','curly','La piste des secours traverse le couloir. Cherchez les bagages sur le plan du milieu.','The rescue trail crosses the corridor. Look for luggage in the middle lane.'],
 ['R10','nibs','Le reflet ne mène nulle part. Visez la commande de service au fond de la pièce.','The reflection leads nowhere. Find the service control at the back of the room.'],
 ['R11','smee','Joe est dans le conteneur. Restez près de lui et maintenez E pour le dégager.','Joe is inside the container. Stay close and hold E to free him.'],
 ['R12','slightly','Revenez au milieu du quai. Maintenez E au point d’embarquement pour finir la récupération.','Return to the middle of the dock. Hold E at the boarding point to complete the recovery.'],
 ['R17','clem','Les secours dépendent de la commande centrale, à droite des couchettes.','The emergency systems depend on the central control, to the right of the bunks.'],
 ['R18','teng','Le manifeste se lit au fond du Zoo. Ne confondez pas les cylindres avec la borne.','Read the manifest at the back of the Zoo. The cylinders and the terminal are separate.'],
 ['R19','petrovich','Suivez le câblage jusqu’à la dérivation centrale. La vanne se trouve avant le raccord.','Follow the wiring to the central junction. You will pass the valve first.'],
 ['R20','morrow'],
 ['R31','yutani','La liaison prend fin ici. Rejoignez Kavalier au premier plan pour les derniers verrous.','The transmission ends here. Reach Kavalier in the foreground for the last locks.'],
 ['R35','rashidi','Leïla attend au fond du poste. Maintenez E près d’elle avant le retour vers les secours.','Leïla is at the back of the station. Hold E near her before heading back to the rescue team.'],
 ['R57','tootles','Chaque lit a son nom. Maintenez E au registre du milieu pour les relever.','Each bed has a name. Hold E at the central register to record them.'],
 ['R59','rahim','Le journal de navigation est au centre de la passerelle. Restez à la console pendant la lecture.','The navigation log is on the middle deck. Stay by the console until you finish reading.'],
 ['R60','chibuzo','La table du bord est juste derrière moi. Maintenez E pour en examiner le contenu.','The mess table is just behind me. Hold E to inspect what was left there.'],
 ['R61','sullivan','Restez près de l’interface centrale pour consulter le journal du Maginot.','Stay by the central interface to read the Maginot log.'],
 ['R63','zaveri','La quarantaine se vérifie ici, au milieu de Medbay One. Restez près du poste.','Check quarantine here, in the middle of Medbay One. Stay close to the station.'],
 ['R64','shmuel','Le transfert des fonctions se lit entre le moteur et les auxiliaires. Maintenez E au repère.','Trace the transfer between the engine and the auxiliaries. Hold E at the marker.'],
 ['R65','malachite','Inspectez les chaînes dans cette chambre. Le Zoo a son propre registre.','Inspect the chains in this chamber. The Zoo has a separate register.'],
 ['R68','atom','Rejoignez le poste au milieu de la salle pour consigner l’entretien de Dame Sylvia.','Reach the station in the middle of the room to log Dame Sylvia’s interview.']
];

export const EARTH_GUIDES_V21=Object.freeze(directions.map(([room,role,fr,en])=>{
  const r=ROOM_BY_ID[room],record=EARTH_FIELD_RECORDS_V12.find(a=>a.room===room&&a.role===role);
  const mode=role==='yutani'?'transmission':role==='morrow'?'player':'companion';
  const meet=r.archive.x+(room==='R02'?80:44);
  return Object.freeze({room,role,mode,archive:record.archive,name:record.name,task:r.task.id,
    sheet:role+'-relay',fr,en,meet,start:meet+212,end:r.task.x-106,z:170});
}));
const byRoom=new Map(EARTH_GUIDES_V21.map(g=>[g.room,g]));
const validPhases=new Set(['approach','meeting','lead','arrival','charted']);

// A confirmed conversation releases the existing speaker for one walk. These
// short, clear lanes stop before the adjacent doors and foreground cabinets.
// Turn on the side away from the player, look back, then return to the mark.
export const EARTH_SPEAKER_WALKS_V22=Object.freeze([
  ['sylvia',210,210,108,.54],
  ['arthur',180,150,128,.72],
  ['curly',180,180,144,.42],
  ['boy',210,240,120,.65]
].map(([role,left,right,speed,look])=>{
  const speaker=EARTH_SPEAKERS_V18[role],t=ROOM_BY_ID[speaker.room].task;
  return Object.freeze({...speaker,role,sheet:speaker.costume+'-relay',x:t.x,z:t.z,left,right,speed,look});
}));
const walkByRoom=new Map(EARTH_SPEAKER_WALKS_V22.map(route=>[route.room,route]));

function speakerPose(state){
  const step=state.speakerWalkV22,route=walkByRoom.get(state.room);
  if(!step||!route||step.task!==route.task||state.chapter!==route.chapter||
     !state.completed.includes(route.task)||!Object.hasOwn(state.choices,route.task)||
     ![-1,1].includes(step.facing)||!Number.isFinite(step.elapsed)||step.elapsed<0)return null;
  const {facing,elapsed}=step,{x,z,left,right,speed,look,costume}=route;
  const span=facing===1?right:left,turn=span/speed,back=turn+look;
  if(elapsed>=back+turn)return null;
  const distance=elapsed<turn?elapsed*speed:Math.max(0,elapsed-back)*speed;
  return {costume,x:x+facing*(elapsed<turn?distance:span-distance),z,
    facing:elapsed<turn?facing:-facing,moving:elapsed<turn||elapsed>=back,distance};
}

// This is an optional V11 field. Old V11 campaigns need no migration. Reject
// corrupt positions instead of accepting an arbitrary actor, reward or room.
function hydrate(state,raw){
  if(typeof raw==='string')raw=JSON.parse(raw);
  if(raw?.schema!==11)return state;
  if(Object.hasOwn(raw,'speakerWalkV22')){
    const row=raw.speakerWalkV22;
    const actor=speakerPose({...state,speakerWalkV22:row});
    if(!actor||blocked(ROOM_BY_ID[state.room],actor.x,actor.z))throw new Error('Marche de dialogue invalide.');
    state.speakerWalkV22={task:row.task,facing:row.facing,elapsed:row.elapsed};
  }
  if(!Object.hasOwn(raw,'guidesV21'))return state;
  const rows=raw.guidesV21;
  const invalid=()=>{throw new Error('Progression des accompagnateurs invalide.');};
  if(!rows||typeof rows!=='object'||Array.isArray(rows))invalid();
  const restored={};
  for(const [id,row] of Object.entries(rows)){
    const g=byRoom.get(id);
    if(!g||g.mode==='player'||!state.archives.includes(g.archive)||!state.visited.includes(id)||
       !row||!validPhases.has(row.phase)||!Number.isFinite(row.x))invalid();
    const {x,phase}=row;
    if(blocked(ROOM_BY_ID[id],x,g.z)||x<g.meet||x>(phase==='approach'?g.start:g.end)||
       phase==='meeting'&&x!==g.meet||['arrival','charted'].includes(phase)&&x!==g.end)invalid();
    restored[id]={phase,x};
  }
  state.guidesV21=restored;
  return state;
}
export function sanitizeGuidedSaveV21(raw){return hydrate(sanitizeSave(raw),raw);}

export class EarthGuidedEngineV21 extends EarthEngine{
  constructor(raw=null){
    super(raw);
    if(raw)hydrate(this.state,raw);
    if(this.state.guidesV21||this.state.speakerWalkV22)this.checkpoint=this.snapshot();
  }
  restartCheckpoint(){
    const keep=this.state.guidesV21&&clone(this.state.guidesV21);
    const step=this.state.speakerWalkV22;
    super.restartCheckpoint();
    if(keep)this.state.guidesV21=keep;
    if(step&&step.task===this.room.task.id)this.state.speakerWalkV22=step;
  }
  loadRoom(id){
    super.loadRoom(id);
    // Do not replay an old conversation on a later visit.
    delete this.state.speakerWalkV22;
  }
  get speakerActor(){return speakerPose(this.state);}
  resolveDialog(choice=0){
    if(!super.resolveDialog(choice))return false;
    const route=walkByRoom.get(this.state.room);
    if(route&&route.task===this.room.task.id){
      this.state.speakerWalkV22={task:route.task,facing:this.player.x<=route.x?1:-1,elapsed:0};
    }
    return true;
  }
  get localGuide(){
    const g=byRoom.get(this.state.room);
    if(!g||g.mode==='player'||this.state.finished||this.state.completed.includes(g.task)||
       !this.state.archives.includes(g.archive))return null;
    return g;
  }
  get guideStep(){return this.localGuide&&this.state.guidesV21?.[this.state.room]||null;}
  get guideActor(){
    const g=this.localGuide,s=this.guideStep;
    if(!s||s.phase==='charted')return null;
    const inbound=s.phase==='approach',outbound=s.phase==='lead';
    return {x:s.x,z:g.z,facing:inbound?-1:outbound?1:this.player.x<s.x?-1:1,
      moving:inbound||outbound&&s.x<this.player.x+230,
      distance:inbound?g.start-s.x:s.x-g.meet};
  }
  canCallGuide(archive){
    const g=this.localGuide;
    return !!g&&g.archive===archive&&!this.guideStep&&!this.dead&&!this.pending&&!this.hidden&&
      !this.hold&&!this.serviceAction&&!this.carrying&&near(this.player,this.room.archive)&&
      visible(this.room,this.player,this.room.archive);
  }
  callGuide(archive){
    if(!this.canCallGuide(archive))return false;
    const g=this.localGuide;
    this.state.guidesV21??={};
    this.state.guidesV21[g.room]={phase:'approach',x:g.start};
    this.emit('save');return true;
  }
  get guideAction(){
    const g=this.localGuide,s=this.guideStep;
    // An existing door, supply, companion, console or task always has priority.
    if(!g||this.dead||this.pending||this.hidden||this.hold||this.serviceAction||this.carrying||
       this.nearestInteraction())return null;
    if(!s)return this.canCallGuide(g.archive)?'call':null;
    if(!['meeting','arrival'].includes(s.phase))return null;
    const a=this.guideActor;
    return near(this.player,a,76,46)&&visible(this.room,this.player,a)?s.phase:null;
  }
  interact(){
    const action=this.guideAction;
    if(!action)return super.interact();
    const g=this.localGuide;
    if(action==='call')return this.callGuide(g.archive);
    if(action==='meeting')this.guideStep.phase='lead';
    else{
      this.guideStep.phase='charted';
      this.log(g.name+' · '+this.room.task.label,'guide');
      this.emit('guideNote',{guide:g});
    }
    this.emit('save');return true;
  }
  update(dt,input={}){
    const before=this.state.playSeconds;
    super.update(dt,input);
    const elapsed=this.state.playSeconds-before,g=this.localGuide,s=this.guideStep;
    const step=this.state.speakerWalkV22;
    if(step&&elapsed>0&&!this.dead&&!this.pending){
      step.elapsed+=elapsed;
      const actor=this.speakerActor;
      if(!actor||blocked(this.room,actor.x,actor.z)){
        delete this.state.speakerWalkV22;
        this.emit('save');
      }
    }
    if(!s||elapsed<=0||this.dead||this.pending||!['approach','lead'].includes(s.phase))return;
    const inbound=s.phase==='approach',destination=inbound?g.meet:g.end;
    // Wait if the player falls behind. Never jump through furniture or drag
    // the player forward. The projection follows the same visible walkway.
    const goal=inbound?destination:Math.min(destination,Math.max(s.x,this.player.x+230));
    const body={x:s.x,z:g.z},dx=goal-s.x;
    advanceBody(this.room,body,Math.sign(dx)*Math.min(Math.abs(dx),elapsed*164),0);
    s.x=body.x;
    if(Math.abs(s.x-destination)<.001){
      s.x=destination;s.phase=inbound?'meeting':'arrival';this.emit('save');
    }
  }
}

// Morrow already occupies the player slot. Attach his walk only during a
// regular upright step and clear accumulated movement after a discontinuity.
export function earthMorrowStepV21(tracks,engine,reduced){
  if(engine.character.id!=='morrow'||engine.state.chapter!==4)return null;
  const p=engine.player,{x,z}=p,t=engine.state.playSeconds,room=engine.room.id;
  const prev=tracks.get(p),now={x,z,t,room,distance:0,facing:p.facing,moving:false};
  tracks.set(p,now);
  if(reduced||engine.dead||!engine.moving||engine.hidden||engine.carrying||engine.crouching||
     engine.room.duct||!prev||prev.room!==room)return null;
  const dt=t-prev.t,d=Math.hypot(x-prev.x,(z-prev.z)/.48);
  if(dt===0&&d===0){tracks.set(p,prev);return prev.moving?prev:null;}
  if(!(dt>0&&dt<=.051&&d>0&&d<=engine.character.speed*dt*1.02))return null;
  now.distance=prev.distance+d;now.moving=true;
  return now;
}

export function guideCaptionV21(engine,english){
  const g=engine.localGuide,s=engine.guideStep;
  if(!g)return '';
  const action=engine.guideAction;
  const name=g.mode==='transmission'?(english?'Transmission · ':'Liaison · ')+g.name:g.name;
  if(!s)return action==='call'?'E · '+(english?'Request guidance · ':'Demander un guide · ')+name:'';
  const destination=s.phase==='charted'?engine.room.task:engine.guideActor;
  const dx=destination.x-engine.player.x,dz=destination.z-engine.player.z;
  const arrow=(Math.abs(dx)>54?(dx<0?'← ':'→ '):'')+(Math.abs(dz)>30?(dz<0?'↑ ':'↓ '):'');
  if(s.phase==='charted')return arrow+(english?'Objective':'Objectif')+' · '+g.task;
  if(action)return 'E · '+name+' · '+(action==='meeting'?(english?'Follow':'Suivre'):(english?'Locate objective':'Repérer l’objectif'));
  if(s.phase==='approach')return name+' · '+(english?'Approaching':'En approche');
  return arrow+name+' · '+(s.phase==='lead'?(english?'Follow':'Suivre'):(english?'Move closer':'Approchez'));
}
