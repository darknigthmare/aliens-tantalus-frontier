// Full-scale cargo frame and wheel-supported V195 audit poses; rates are project rules.
import {HANGAR_C,HANGAR_CARGO_APC_POSE,HANGAR_MODEL_PARTS} from './aboard-plan.mjs';
import {carries} from './vehicles.mjs';
const f=Object.freeze,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),copy=v=>structuredClone(v),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const CARGO_PHASES=f(['parked','loading','lifting','secured','transit','lowering','unloading','deployed']);
export const CARGO_FRAME=f({width:3.8,length:9.2,centerZ:.15,openRear:.72,openFront:.10,closedDeck:2.10});
export const CARGO_RULES=f({driveSpeed:1.2,liftSeconds:5,lockSeconds:1.5,hangarStageZ:20,surfaceStageZ:9,wheelRadius:.671925,supportTolerance:.015});
const phases=new Set(CARGO_PHASES),finite=v=>Number.isFinite(v),near=(a,b)=>Math.abs(a-b)<1e-6;
export const cargoCompatible=m=>m?.env==='surface'&&!m.zeroG&&carries(m);
export function cargoWorldPose(p,a){const c=Math.cos(a.yaw),s=Math.sin(a.yaw);return{x:a.x+p.x*c+p.z*s,y:a.y+p.y,z:a.z-p.x*s+p.z*c,yaw:wrap(a.yaw+(p.yaw??0)),pitch:p.pitch??0};}
export function cargoLocalPose(p,a){const x=p.x-a.x,z=p.z-a.z,c=Math.cos(a.yaw),s=Math.sin(a.yaw);return{x:x*c-z*s,y:p.y-a.y,z:x*s+z*c,yaw:wrap(p.yaw-a.yaw),pitch:p.pitch??0};}
const readPose=p=>{if(!p||!['x','z','yaw'].every(k=>finite(p[k]))||p.y!==undefined&&!finite(p.y)||p.pitch!==undefined&&!finite(p.pitch)||['x','y','z'].some(k=>Math.abs(p[k]??0)>1e6))throw Error('Invalid cargo pose');return{x:p.x,y:p.y??0,z:p.z,yaw:wrap(p.yaw),pitch:p.pitch??0};};
// The two wheel/lip transitions were resampled every 2 mm on the shipped GLBs,
// then reduced with combined vertical/axle pitch error below 0.5 mm.
const ENTRY=[[14,0.014925,0],[13.650927,0.014925,0],[13.301854,0.014925,0],[12.95278,0.014925,0],[12.603707,0.014925,0],[12.254634,0.014925,0],[11.905561,0.014925,0],[11.556488,0.014925,0],[11.207415,0.014925,0],[10.858341,0.014925,0],[10.509268,0.014925,0],[10.160195,0.014925,0],[9.811122,0.014925,0],[9.462049,0.014925,0],[9.112976,0.014925,0],[8.763902,0.014925,0],[8.414829,0.014925,0],[8.065756,0.014925,0],[7.716683,0.014925,0],[7.6,0.014925,0],[7.244,0.014925,0],[7.242,0.040955,0.012085],[7.24,0.041207,0.012202],[7.236,0.041466,0.012322],[7.234,0.040929,0.012073],[6.866,0.064423,0.022944],[6.858,0.065978,0.023662],[6.798,0.067992,0.024592],[6.796,0.08024,0.030243],[6.794,0.08051,0.030368],[6.792,0.08022,0.030234],[6.75,0.08185,0.030985],[6.748,0.075667,0.028134],[6.7,0.07728,0.028878],[6.669463,0.078307,0.029352],[6.32039,0.096312,0.037646],[5.971317,0.101812,0.040176],[5.622244,0.119669,0.048378],[5.273171,0.125386,0.051],[4.924098,0.137198,0.056413],[4.575024,0.155336,0.06471],[4.225951,0.160876,0.067241],[3.876878,0.17274,0.072656],[3.527805,0.190957,0.080958],[3.4,0.195315,0.082942],[3.378,0.196065,0.083284],[3.376,0.189795,0.080429],[3.278,0.193136,0.08195],[3.276,0.199343,0.084775],[3.274,0.198925,0.084585],[3.272,0.199682,0.084929],[3.232,0.201047,0.08555],[3.23,0.200949,0.085505],[3.228,0.194841,0.082726],[3.128,0.198167,0.08424],[3.126,0.204556,0.087146],[3.084,0.2061,0.087848],[3.082,0.199822,0.084993],[2.982,0.203152,0.086507],[2.98,0.209392,0.089344],[2.944,0.210883,0.090022],[2.938,0.211088,0.090115],[2.936,0.204805,0.087259],[2.9,0.206035,0.087818],[2.898,0.231808,0.075866],[2.846,0.236846,0.075077],[2.844,0.243353,0.077924],[2.83,0.244829,0.07777],[2.804,0.247383,0.077396],[2.802,0.241344,0.074439],[2.704,0.250811,0.073037],[2.702,0.256871,0.075681],[2.7,0.257604,0.075901],[2.66,0.261536,0.075326],[2.658,0.2555,0.072369],[2.56,0.264964,0.070967],[2.558,0.271404,0.073786],[2.538,0.273527,0.073572],[2.532,0.27519,0.072987],[2.518,0.276134,0.072987],[2.516,0.269996,0.07008],[2.5,0.271074,0.07008],[2.480585,0.272382,0.07008],[2.131512,0.301918,0.06729],[1.782439,0.325443,0.06729],[1.433366,0.355234,0.064383],[1.084293,0.378759,0.070197],[0.73522,0.402283,0.064383],[0.386146,0.425808,0.070197],[0.037073,0.443065,0.06729],[-0.312,0.472857,0.064383]],LIFT=[[0,0.472857,0.064383],[0.08333333333333333,0.611322,0.058775],[0.16666666666666666,0.749755,0.053174],[0.25,0.882019,0.050474],[0.3333333333333333,1.020345,0.04486],[0.4166666666666667,1.158736,0.039252],[0.5,1.302954,0.036337],[0.5833333333333334,1.441687,0.030931],[0.6666666666666666,1.580047,0.025337],[0.75,1.71836,0.01973],[0.8333333333333334,1.856652,0.014122],[0.9166666666666666,1.994925,0.008515],[1,2.133178,0.002907]];
function sample(list,value,reverse=false){
 if(reverse&&value>=list[0][0]||!reverse&&value<=list[0][0])return{y:list[0][1],pitch:list[0][2]};
 for(let i=1;i<list.length;i++)if(reverse?value>=list[i][0]:value<=list[i][0]){const a=list[i-1],b=list[i],t=clamp((value-a[0])/(b[0]-a[0]),0,1);return{y:a[1]+(b[1]-a[1])*t,pitch:a[2]+(b[2]-a[2])*t};}
 const q=list.at(-1);return{y:q[1],pitch:q[2]};
}
function localPose(s){
 if(s.phase==='deployed'&&s.deployedPose)return cargoLocalPose(s.deployedPose,s.anchor);
 if(['secured','transit','lifting','lowering'].includes(s.phase))return{x:0,z:HANGAR_CARGO_APC_POSE.translation[2],yaw:0,...(s.lift===1?{y:HANGAR_CARGO_APC_POSE.translation[1],pitch:HANGAR_CARGO_APC_POSE.pitch}:sample(LIFT,s.lift))};
 const z=s.phase==='loading'?s.startZ+(HANGAR_CARGO_APC_POSE.translation[2]-s.startZ)*s.progress:s.phase==='unloading'?HANGAR_CARGO_APC_POSE.translation[2]+(s.stageZ-HANGAR_CARGO_APC_POSE.translation[2])*s.progress:s.stageZ;
 const base={x:0,z,yaw:0,...sample(ENTRY,z,true)};
 if(s.phase==='loading'&&s.startPose){const t=clamp((s.startZ-z)/2,0,1);for(const k of ['x','yaw','y','pitch'])base[k]=s.startPose[k]+(base[k]-s.startPose[k])*t;}return base;
}
const vertex=(p,x,y,z)=>{const c=Math.cos(p.pitch),s=Math.sin(p.pitch),yy=y*c-z*s,zz=y*s+z*c,a=Math.cos(p.yaw),b=Math.sin(p.yaw);return[p.x+x*a+zz*b,p.y+yy,p.z-x*b+zz*a];};
export function cargoPartBounds(pose){return HANGAR_MODEL_PARTS.m577.map(([id,x0,y0,z0,x1,y1,z1])=>{const v=[x0,x1].flatMap(x=>[y0,y1].flatMap(y=>[z0,z1].map(z=>vertex(pose,x,y,z))));return{id,min:[0,1,2].map(i=>Math.min(...v.map(q=>q[i]))),max:[0,1,2].map(i=>Math.max(...v.map(q=>q[i])))};});}
export function cargoWheelPoints(pose){return [['wheel_fl',1.22,2.15],['wheel_fr',-1.22,2.15],['wheel_rl',1.22,-2.15],['wheel_rr',-1.22,-2.15]].map(([id,x,z])=>{const q=vertex(pose,x,.66,z);return{id,x:q[0],y:q[1],z:q[2],radius:CARGO_RULES.wheelRadius,tolerance:CARGO_RULES.supportTolerance};});}
const active=s=>['loading','lifting','lowering','unloading'].includes(s.phase);
function validate(s){
 s.lockProgress??=s.locked?1:0;s.securing??=false;
 if(!finite(s.lockProgress)||s.lockProgress<0||s.lockProgress>1||typeof s.securing!=='boolean'||s.securing&&(s.phase!=='lifting'||s.lift!==1)||s.locked&&s.lockProgress!==1)throw Error('Invalid cargo locks');
 if(s?.version!==1||!phases.has(s.phase)||!finite(s.progress)||s.progress<0||s.progress>1||!finite(s.lift)||s.lift<0||s.lift>1||!finite(s.startZ)||s.startZ<8.5||s.startZ>24||!finite(s.stageZ)||s.stageZ<8.5||s.stageZ>24||!['hangar','surface'].includes(s.location)||typeof s.locked!=='boolean'||typeof s.paused!=='boolean'||!finite(s.vehicle?.hp)||s.vehicle.hp<0||s.vehicle.hp>300||!finite(s.vehicle.speed??0))throw Error('Invalid cargo checkpoint');
 s.anchor=readPose(s.anchor);if(s.startPose)s.startPose=readPose(s.startPose);if(s.deployedPose)s.deployedPose=readPose(s.deployedPose);if(s.phase==='deployed'&&!s.deployedPose)throw Error('Missing deployed cargo pose');
 if(['parked','loading','unloading','deployed'].includes(s.phase)&&(!near(s.lift,0)||s.locked)||s.phase==='lifting'&&(!near(s.lift,s.progress)||s.locked)||s.phase==='lowering'&&(!near(s.lift,1-s.progress)||s.locked)||['secured','transit'].includes(s.phase)&&(!near(s.lift,1)||!s.locked))throw Error('Inconsistent cargo checkpoint');
 if(typeof s.siteId!=='string'||!s.siteId||s.siteId.length>80)throw Error('Invalid cargo site');return s;
}
export function createDropshipCargo(checkpoint=null){
 let s=checkpoint===null?{version:1,phase:'parked',progress:0,lift:0,locked:false,paused:false,anchor:readPose(HANGAR_C.ship),stageZ:CARGO_RULES.hangarStageZ,startZ:CARGO_RULES.hangarStageZ,location:'hangar',siteId:'vesta6-C',vehicle:{hp:300},deployedPose:null,lockProgress:0,securing:false}:validate(copy(checkpoint));
 let blocked=null;
 const view=(q=s)=>{const local=localPose(q),world=cargoWorldPose(local,q.anchor),nextAction=q.phase==='parked'?'load':q.phase==='deployed'?'recover':q.phase==='secured'?'unload':q.phase==='lifting'&&q.lift===1&&!q.securing?'secure':active(q)?'resume':null;return{...copy(q),local,world,blocked,nextAction,controlled:active(q),canDepart:q.phase==='secured'&&q.locked,landed:q.phase!=='transit'};};
 const refusal=reason=>({ok:false,reason,phase:s.phase});
 function clearance(from,to,check){
  if(typeof check!=='function')return 'clearance_required';
  const a=cargoPartBounds(from.world),b=cargoPartBounds(to.world),angle=Math.abs(to.world.pitch-from.world.pitch),padding=4.6*(1-Math.cos(angle/2))+.00001;
  const sweep=a.map((q,i)=>({id:q.id,min:q.min.map((v,k)=>Math.min(v,b[i].min[k])-padding),max:q.max.map((v,k)=>Math.max(v,b[i].max[k])+padding)}));
  try{const r=check({from,to,phase:to.phase,lift:to.lift,parts:b,sweep,wheels:cargoWheelPoints(to.world),excludeIds:['hangar:m577','cargo:m577','cargo-apc']});if(r?.clear!==true)return r?.reason??'obstacle';if(r.supported!==true&&!(Array.isArray(r.supports)&&r.supports.length===4&&r.supports.every(q=>q===true||q?.supported===true)))return 'wheel_support';return null;}catch{return 'clearance_error';}
 }
 const api={
  get state(){return view();},get pose(){return view().world;},
  updateVehicle(v,siteId=s.siteId){
   if(s.phase!=='deployed'||siteId!==s.siteId)return refusal('not_deployed');const p=readPose(v);
   if(!finite(v.hp)||v.hp<0||v.hp>300||!finite(v.speed??0))return refusal('vehicle');s.deployedPose=p;s.vehicle={hp:v.hp,speed:v.speed??0};return{ok:true,phase:s.phase};
  },
  fieldVehicle(){const q=view();return{...q.world,hp:s.vehicle.hp,transportLocked:s.phase!=='deployed',cargoSecured:s.locked,phase:s.phase,siteId:s.siteId};},
  // A sealed sortie owns the trolley until it is back at C. The receipt
  // is consumed once. Surface poses must never be copied into hangar space.
  takeBack(receipt){
   if(s.phase!=='transit'||s.location!=='hangar'||!s.locked)return refusal('not_transit');
   if(receipt?.lostAPC===true){
    // A tug recovers an empty chassis. It cannot be driven before refit.
    const empty=createDropshipCargo().checkpoint();
    empty.vehicle.hp=0;s=empty;blocked=null;
    return {ok:true,phase:s.phase};
   }
   if(!receipt?.cargo||!receipt?.apc)return refusal('vehicle');
   const q=validate(copy(receipt.cargo));
   if(q.phase!=='transit'||!q.locked||q.vehicle.hp!==receipt.apc?.hp||q.vehicle.hp<=0)return refusal('vehicle');
   s.vehicle={hp:q.vehicle.hp,speed:0};
   return api.command('land',{anchor:s.anchor,siteId:s.siteId,location:'hangar',stageZ:s.stageZ});
  },
  command(action,options={}){
   if(action==='pause'){if(!active(s))return refusal('idle');s.paused=true;return{ok:true,phase:s.phase};}
   if(action==='resume'){s.paused=false;return{ok:true,phase:s.phase};}
   if(action==='abandon'){if(s.phase!=='deployed'||s.vehicle.hp>0)return refusal('not_lost');return{ok:true,phase:s.phase};}
   if(action==='workshop'){
    if(s.location!=='hangar'||!['parked','secured'].includes(s.phase))return refusal('busy');
    s.vehicle.hp=300;s.vehicle.speed=0;return {ok:true,phase:s.phase};
   }
   if(action==='tender'){
    // Explicit recovery after a failed patrol. The career charges the tow and advances its clock.
    const recovery=options.evacuated===true&&(active(s)||s.phase==='secured');
    if(s.location!=='surface'||s.phase!=='deployed'&&!recovery||!s.siteId.startsWith('patrol-')||options.receipt!==s.siteId)return refusal('destination');
    const fresh=createDropshipCargo().checkpoint();fresh.vehicle.hp=s.vehicle.hp;s=fresh;blocked=null;
    return {ok:true,phase:s.phase};
   }
   if(action==='load'||action==='recover'){
    if(!['parked','deployed'].includes(s.phase))return refusal('busy');
    if(s.phase==='parked'&&s.vehicle.hp<=0)return refusal('vehicle');
    let start=s.stageZ,startPose=null;
    if(s.phase==='deployed'){
     const v=options.vehicle??{...view().world,...s.vehicle},p=cargoLocalPose(readPose(v),s.anchor);
     if(!finite(v.hp)||v.hp<=0||v.hp>300)return refusal('vehicle');
     if(Math.abs(p.x)>.2||Math.abs(p.yaw)>.08||p.z<8.5||p.z>24||Math.abs(v.speed??0)>.1||Math.abs(p.y-sample(ENTRY,p.z,true).y)>.04||Math.abs(p.pitch)>.08)return refusal('align');
     start=p.z;startPose=p;s.vehicle={hp:v.hp,speed:0};
    }
    s={...s,phase:'loading',progress:0,lift:0,locked:false,paused:false,startZ:start,startPose,deployedPose:null,lockProgress:0,securing:false};blocked=null;return{ok:true,phase:s.phase};
   }
   if(action==='secure'){
    if(s.phase!=='lifting'||s.lift<1)return refusal('not_raised');const why=clearance(view(),view(),options.check);if(why){blocked=why;return refusal(why);}s.securing=true;s.paused=false;blocked=null;return{ok:true,phase:s.phase};
   }
   if(action==='depart'){
    if(s.phase!=='secured'||!s.locked)return refusal(active(s)?'busy':'not_secured');s.phase='transit';blocked=null;return{ok:true,phase:s.phase};
   }
   if(action==='land'){
    if(s.phase!=='transit')return refusal('not_transit');
    const anchor=readPose({yaw:0,...options.anchor}),siteId=options.siteId,location=options.location??(siteId==='vesta6-C'?'hangar':'surface'),stageZ=options.stageZ??(location==='hangar'?CARGO_RULES.hangarStageZ:CARGO_RULES.surfaceStageZ);
    if(!['hangar','surface'].includes(location)||!finite(stageZ)||stageZ<8.5||stageZ>24||typeof siteId!=='string'||!siteId||siteId.length>80)return refusal('destination');
    s={...s,phase:'secured',anchor,location,stageZ,startZ:stageZ,siteId};return{ok:true,phase:s.phase};
   }
   // A Cheyenne returning empty to the same operating area may offer its lift
   // at a different pad. Only the empty bay moves. The APC stays in world space.
   if(action==='rendezvous'){
    if(s.phase!=='deployed'||s.location!=='surface'||s.siteId!==options.siteId||!options.anchor)return refusal('destination');
    const anchor=readPose(options.anchor);
    if(Math.hypot(anchor.x-s.deployedPose.x,anchor.z-s.deployedPose.z)<8.4)return refusal('obstacle');
    s.anchor=anchor;blocked=null;return{ok:true,phase:s.phase};
   }
   if(action==='unload'){
    if(s.phase!=='secured'||!s.locked)return refusal('not_secured');
    const why=clearance(view(),view(),options.check);if(why){blocked=why;return refusal(why);}s={...s,phase:'lowering',progress:0,locked:false,paused:false,lockProgress:0,securing:false};blocked=null;return{ok:true,phase:s.phase};
   }
   return refusal('unknown_command');
  },
  step(dt,{check}={}){
   if(!finite(dt)||dt<=0||dt>.1)throw Error('Invalid cargo step');
   if(!active(s))return{ok:true,moved:false,phase:s.phase};if(s.paused)return refusal('paused');
   const steps=Math.ceil(dt/.05),d=dt/steps;let moved=false;
   for(let i=0;i<steps;i++){
    let next=copy(s);const locking=s.phase==='lifting'&&s.lift===1&&s.securing;
    if(s.phase==='lifting'&&s.lift===1&&!s.securing)return{ok:true,moved,phase:s.phase};
    if(locking)next.lockProgress=clamp(s.lockProgress+d/CARGO_RULES.lockSeconds,0,1);
    else if(s.phase==='loading'||s.phase==='unloading'){
     const length=s.phase==='loading'?s.startZ-HANGAR_CARGO_APC_POSE.translation[2]:s.stageZ-HANGAR_CARGO_APC_POSE.translation[2];next.progress=clamp(s.progress+CARGO_RULES.driveSpeed*d/length,0,1);
    }else{next.progress=clamp(s.progress+d/CARGO_RULES.liftSeconds,0,1);next.lift=s.phase==='lifting'?next.progress:1-next.progress;}
    const why=clearance(view(),view(next),check);if(why){blocked=why;return{...refusal(why),moved};}
    moved ||= next.progress!==s.progress||next.lockProgress!==s.lockProgress;s=next;blocked=null;
    if(locking){if(s.lockProgress===1){s.phase='secured';s.locked=true;s.securing=false;s.paused=false;}continue;}
    if(s.progress===1){if(s.phase==='loading'){s.phase='lifting';s.progress=0;s.paused=true;}else if(s.phase==='lowering'){s.phase='unloading';s.progress=0;s.paused=true;}else if(s.phase==='unloading'){const world=view().world;s.phase=s.location==='hangar'?'parked':'deployed';s.deployedPose=s.phase==='deployed'?world:null;s.progress=0;s.paused=false;}else if(s.phase==='lifting')s.paused=true;return{ok:true,moved,phase:s.phase};}
   }
   return{ok:true,moved,phase:s.phase};
  },
  checkpoint(){return copy(s);}
 };
 return api;
}
