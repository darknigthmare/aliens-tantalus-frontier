// Real-Time 3D USCM Fireteam Cooperation Runtime (4 Marines + ALDEN-3 Synthetic) (V176/V190).
// Bridges squad.mjs tactical orders, individual stress/panic, Lindholm leadership stabilization, ALDEN-3 immunity, and 3D formation positions.
import {createSquad,recruit,setFormation,formationSlots,TACTICAL_ORDERS,issueTacticalOrder,stepSquadStress,triggerSquadCallout,stressCategory,RALLY,activeLeader,nearMember} from './squad.mjs';

export const USCM_FIRETEAM_ROSTER_V190=Object.freeze([
 {id:'lindholm',name:'Sgt. A. Lindholm',kit:'gunner',rank:'sergeant',role:'leader',synthetic:false,colorHex:0x3f7a56},
 {id:'zielinski',name:'Cpl. M. Zielinski',kit:'demolisher',rank:'corporal',role:'smartgunner',synthetic:false,colorHex:0x6a7842},
 {id:'marceau',name:'Pfc. C. Marceau',kit:'technician',rank:'private',role:'welder_tech',synthetic:false,colorHex:0x78623a},
 {id:'deshmukh',name:'Cpl. R. Deshmukh',kit:'doc',rank:'corporal',role:'medic',synthetic:false,colorHex:0x4a7b8c},
 {id:'alden3',name:'ALDEN-3 (Hyperdyne 120-A/2)',kit:'recon',rank:'specialist',role:'synthetic',synthetic:true,colorHex:0x42b8d4}
].map(Object.freeze));

const ORDER_ANCHORS=Object.freeze({
 cover_rear:[0,0,-6.2],
 weld_airlock:[0,0,-2.6],
 deploy_turret:[-1.8,0,-2.8],
 escort_civilian:[2.4,0,-3.5],
 hold_lz:[0,0,-4.5]
});

export function createSquad3dRuntime(checkpoint=null){
 let squad=createSquad('uscm-alpha-3d',5);
 for(const r of USCM_FIRETEAM_ROSTER_V190){
  squad=recruit(squad,{id:r.id,name:r.name,kit:r.kit,rank:r.rank,role:r.role});
 }
 squad={
  ...squad,
  members:squad.members.map(m=>{
   const def=USCM_FIRETEAM_ROSTER_V190.find(r=>r.id===m.id);
   return {...m,synthetic:Boolean(def?.synthetic),nonHost:Boolean(def?.synthetic),colorHex:def?.colorHex??0x447766,stressState:'steady'};
  })
 };
 squad=setFormation(squad,'wedge');
 let activeOrder='hold_lz',rallyLeft=0;
 let lastCallout=null;
 let suppressionActive=false;
 let anchor=[...ORDER_ANCHORS.hold_lz];

 const syncPositions=()=>{
  const slots=formationSlots(squad,1.8);
  const slotMap=new Map(slots.map(sl=>[sl.id,sl.offset]));
  squad={
   ...squad,
   members:squad.members.map(m=>{
    const off=slotMap.get(m.id)??[0,0,0];
    return {...m,position:[
     Math.round((anchor[0]+off[0])*100)/100,
     0,
     Math.round((anchor[2]+off[2])*100)/100
    ]};
   })
  };
 };
 syncPositions();

 if(checkpoint!==null){
  if(checkpoint?.version!==1||!checkpoint.squad||!Array.isArray(checkpoint.squad.members))throw Error('Invalid squad-3d checkpoint');
  if(checkpoint.rallyLeft!==undefined){
   if(!Number.isFinite(checkpoint.rallyLeft)||checkpoint.rallyLeft<0||checkpoint.rallyLeft>RALLY.seconds)throw Error('Invalid squad rally');
   rallyLeft=checkpoint.rallyLeft;
  }
  squad=structuredClone(checkpoint.squad);
  activeOrder=TACTICAL_ORDERS.includes(checkpoint.activeOrder)?checkpoint.activeOrder:'hold_lz';
  lastCallout=checkpoint.lastCallout?structuredClone(checkpoint.lastCallout):null;
  suppressionActive=Boolean(checkpoint.suppressionActive);
  if(Array.isArray(checkpoint.anchor)&&checkpoint.anchor.length===3)anchor=[...checkpoint.anchor];
 }

 return {
  orders:TACTICAL_ORDERS,
  get state(){
   return {
    activeOrder,rallyLeft,
    formation:squad.formation,
    suppressionActive,
    anchor:[...anchor],
    lastCallout:lastCallout?structuredClone(lastCallout):null,
    members:squad.members.map(m=>({
     id:m.id,name:m.name,role:m.role,synthetic:Boolean(m.synthetic),nonHost:Boolean(m.nonHost),
     colorHex:m.colorHex,status:m.status,health:m.vitals.health,stress:m.vitals.stress,
     stressState:stressCategory(m.vitals.stress),position:[...m.position]
    })),
    panickedCount:squad.members.filter(m=>!m.synthetic&&stressCategory(m.vitals.stress)==='panicked').length,
    aldenStress:squad.members.find(m=>m.id==='alden3')?.vitals.stress??0
   };
  },
  commandOrder(orderType,{assigneeId=null,formation=null}={}){
   if(!TACTICAL_ORDERS.includes(orderType))throw Error('Invalid USCM tactical order: '+orderType);
   const res=issueTacticalOrder(squad,{type:orderType,assigneeId,position:ORDER_ANCHORS[orderType]});
   if(!res.accepted)return {ok:false,reason:res.reason,activeOrder};
   squad=res.squad;
   activeOrder=orderType;
   anchor=[...ORDER_ANCHORS[orderType]];
   suppressionActive=(orderType==='cover_rear'||orderType==='deploy_turret'||orderType==='hold_lz');
   const nextForm=formation??(orderType==='cover_rear'?'line':orderType==='weld_airlock'?'column':'wedge');
   squad=setFormation(squad,nextForm);
   syncPositions();
   const trig=orderType==='weld_airlock'?'door_welded':orderType==='deploy_turret'?'turret_bypassed':orderType==='hold_lz'?'extraction_countdown':'stalker_vent';
   lastCallout=triggerSquadCallout(squad,trig);
   return {ok:true,activeOrder,formation:squad.formation,suppressionActive,callout:lastCallout};
  },
  stepPressure(dt=1,{threatLevel=0.75,darkness=false,empJammed=false,safeZone=false}={}){
   squad=stepSquadStress(squad,dt,{threatLevel,darkness,empJammed,safeZone});
   rallyLeft=rallyLeft<=dt+1e-7?0:rallyLeft-dt;
   if(empJammed)lastCallout=triggerSquadCallout(squad,'emp_jam');
   else if(threatLevel>=0.7)lastCallout=triggerSquadCallout(squad,'stalker_vent');
   return this.state;
  },
  stabilizeSquadByLeader(){
   // A distressed leader can still call the unit back, but gives no passive bonus.
   const leader=squad.members.find(activeLeader);
   if(!leader)return {ok:false,reason:'leader'};
   if(rallyLeft>0)return {ok:false,reason:'cooldown',remaining:rallyLeft};
   const reachable=m=>m.status==='active'&&m.vitals.health>0&&!m.synthetic&&nearMember(leader,m,RALLY.range);
   if(!squad.members.some(m=>reachable(m)&&m.vitals.stress>0))return {ok:false,reason:'steady'};
   rallyLeft=RALLY.seconds;
   squad={
    ...squad,
    members:squad.members.map(m=>{
     if(m.synthetic)return {...m,vitals:{...m.vitals,stress:0},stressState:'steady'};
     if(!reachable(m))return m;
     const nextStress=Math.max(0,Math.round((m.vitals.stress-RALLY.recovery)*100)/100);
     return {...m,vitals:{...m.vitals,stress:nextStress},stressState:stressCategory(nextStress)};
    })
   };
   lastCallout={memberId:leader.id,memberName:leader.name,trigger:'leader_rally',text:'Du calme les gars ! Vérifiez vos secteurs, on tient la ligne !'};
   return {ok:true,callout:lastCallout,panickedCount:this.state.panickedCount};
  },
  checkpoint(){
   return {version:1,...(rallyLeft?{rallyLeft}:{}),squad:structuredClone(squad),activeOrder,lastCallout:lastCallout?structuredClone(lastCallout):null,suppressionActive,anchor:[...anchor]};
  }
 };
}
