// Poses are evaluated in the grip frame in metres and radians. Repainted
// examples use the same lever arms. The loaded hardware can move them.
const unit=x=>Math.max(0,Math.min(x,1));
const ease=x=>unit(x)**2*(3-2*unit(x));
const fade=(t,a,b,c,d)=>ease((t-a)/(b-a))*ease((d-t)/(d-c));

// Yaw to show either side, roll, sweep, distance to eye, grip height,
// low-ready angle and operation to dwell on in the middle of the check.
const POSES={
 counter:[.964,-.674,.421,.213,.453,-.031,.22,'display'],
 belt:[.648,-.324,.286,.187,.510,-.065,.105,'links'],
 flame:[.934,-.579,.644,.207,.486,-.006,.25,'gauge'],
 cell:[.911,-.728,.727,.189,.429,-.014,.204,'charge'],
 ordnance:[.627,-.448,.284,.212,.551,-.103,.162,'breech'],
 compact:[1.025,-.919,.752,.104,.334,-.019,.348,'slide'],
 wheel:[1.094,-.789,.524,.116,.341,-.032,.324,'cylinder'],
 slide:[.917,-.654,.481,.184,.441,-.017,.222,'gate'],
 rifle:[.899,-.729,.630,.185,.448,-.031,.219,'magazine'],
 marksman:[.878,-.575,.366,.203,.491,-.070,.172,'glass'],
 carbine:[.928,-.811,.588,.164,.405,-.014,.282,'stock'],
 dart:[.822,-.493,.442,.166,.437,-.024,.193,'channel'],
 string:[.927,-.586,.556,.183,.501,-.058,.151,'string'],
 stream:[.863,-.667,.539,.171,.457,-.037,.205,'valve'],
 cutter:[.985,-.796,.462,.119,.342,-.031,.338,'nozzle'],
 thrown:[1.241,-1.052,.722,.111,.297,-.013,.387,'safety'],
 disc:[.724,-.661,.870,.126,.315,-.009,.279,'rim'],
 shield:[.389,-.484,.162,.148,.512,-.071,.082,'visor'],
 blade:[.627,-.891,.304,.106,.347,-.169,.311,'edge'],
 sentry:[.762,-.539,.397,.183,.481,-.094,.139,'sensor'],
 heavy:[.718,-.484,.436,.191,.499,-.042,.149,'frame']
};

export function routine(p,u={}){
 if(p.smart)return 'belt';
 if(p.hasLedCounter)return 'counter';
 if(p.kind==='sentry'||p.kind==='shield'||p.kind==='disc')return p.kind;
 if(p.kind==='melee')return 'blade';
 if(p.kind==='torch')return 'cutter';
 if(['Thrown device','Grenade','Thrown'].includes(p.role))return 'thrown';
 if(p.feed==='cylinder')return 'wheel';
 if(p.role==='SMG')return 'carbine';
 if(p.short||u.pistol)return 'compact';
 if(['Launcher','Grenade launcher'].includes(p.role))return 'ordnance';
 if(p.feed==='tank')return p.kind==='stream'?'flame':'stream';
 if(p.feed==='tube')return 'slide';
 if(p.role==='Bow')return 'string';
 if(['bolt','arrow','flechette'].includes(p.kind))return 'dart';
 if(p.feed==='cell')return 'cell';
 if(p.heavy||u.hip||p.feed==='belt')return 'heavy';
 if(p.sniper)return 'marksman';
 return 'rifle';
}

export function describeArm(p,u={},mass=p.weightKg){
 const form=routine(p,u);
 const [first,other,roll,sweep,distance,height,lower,reading]=POSES[form];
 const length=Math.max(.15,(u.muzzle?.[2]??.5)-(u.butt?.[2]??-.1));
 const reach=u.fore?.[2]??.3;
 const load=Math.min(1.6,Math.max(.35,Math.sqrt(Math.max(.05,mass)/4)));
 const glass=Boolean(u.parts?.optic),extended=Boolean(u.parts?.barrel);
 const mount=Boolean(u.mount);
 // Cool electronic optics are checked from above. Receivers with multiple
 // supplies are tilted further to expose the underside in one movement.
 const second=Boolean(u.glMuzzle||u.flameMuzzle||u.parts?.underbarrel);
 return Object.freeze({form,first,other,reading,mount,mass,
  roll:roll+(second?.163:0)-(glass?.074:0),
  height:height-(u.top>.16?.034:0)-(glass?.021:0),
  z:distance+.018*(load-1)+.028*Math.max(0,length-.9),
  sweep:sweep+.046*(reach-.36)+(extended?.016:0),
  load,lower,stow:Math.max(.65,Math.min(.97,.57+.194*load+.08*length)),
  glass,second,turn:Math.min(.137,.012*load+.06*length),
  tempo:(1.05-.21*load)/(1+length*.115),
  phase:Math.min(1,Math.max(.01,(p.handling?.[0]??1)/5))
 });
}

// Hold the mark before changing side. At either endpoint there are zero
// offsets and zero velocity, even on a partial cancel.
export function inspectPose(q,t){
 const rise=fade(t,0,.205,.817,1);
 const glance=fade(t,.224,.348,.417,.541);
 const cross=ease((t-.404)/(.207+.016*q.load));
 const settle=fade(t,.612,.692,.738,.916);
 const drop=q.form==='blade'?.122:q.form==='shield'?.038:0;
 const device=q.form==='cutter'||q.form==='disc'||q.form==='thrown';
 const x=q.mount?.222:device?.066:Math.min(.154,q.sweep*.586);
 const lift=q.glass||q.reading==='glass'?-.019:.018;
 const pitch=q.form==='blade'?.18:q.form==='disc'?.71:.04;
 return {rise,x:x-q.sweep*cross+.017*glance,y:q.height-.026*glance+lift*settle,
  z:-q.z-.024*glance+.013*settle,
  yaw:q.first+(q.other-q.first)*cross+glance*q.turn-.036*settle,
  pitch:-pitch-(q.second?.213:.11)*cross+drop*settle,
  roll:.174-q.roll*glance-.105*cross+settle*q.roll*.39};
}

export function createWatchPosture(){
 let current=null,last=0,alarm=-10,shock=0,rest=0,clock=0,phase=0,jerk=0;
 function event(e,player,time){
  if(e.type==='hurt'||e.type==='blast'){
   if(e.type==='blast'&&Math.hypot(e.x-player.x,e.z-player.z)>13)return;
   alarm=last=time;shock=e.type==='hurt'?1:.86;
  }else if(e.type==='enemyShot'||e.type==='trackerPing'||e.type==='ram'){
   if(e.from&&Math.hypot(e.from[0]-player.x,e.from[2]-player.z)>16)return;
   if(e.type==='ram'&&Math.hypot(e.x-player.x,e.z-player.z)>16)return;
   alarm=last=time;shock=e.type==='trackerPing'?.26:.48;
  }else if(e.type==='shot'){last=time;jerk=1;}
 }
 // Sound can bring the muzzle up. It never gives away a source direction
 // or modifies the camera, sight ray, aim lock or trigger timing.
 function step(q,id,dt,p,time,{action,aim=0,blocked=false,tired=0,calm=false}={}){
  if(!q||!id){current=null;return null;}
  if(current!==id||time<clock){
   current=id;rest=0;last=clock=time;phase=q.phase;jerk=0;
  }
  clock=time;
  const moving=unit((p.moving??0)*1.3);
  const busy=blocked||!!action||aim>.03||p.firing||p.running||p.reloading>.01;
  if(moving>.42||busy)last=time;
  const idle=Math.max(0,time-last),start=4.2+q.tempo*1.6-1.6*tired;
  const easeUp=busy?21:8;
  rest+=(ease((idle-start)*.59)*(1-moving)-rest)*(1-Math.exp(-dt*easeUp));
  phase+=dt*(q.tempo*1.68+tired*.39);
  // Aim and actions blend over the low ready pose. Only an external
  // constraint or live shot takes the weapon completely out of this arc.
  const weight=(1-aim)*(blocked||p.firing?0:1)*(calm?.17:1);
  // A pair of breathing cycles makes a small, irregular adjustment to
  // the support hand instead of replaying one whole idle animation.
  const shift=Math.sin(phase*.387)+.36*Math.sin(phase*.972+.6);
  const grip=rest*ease((shift-.53)*2.65)*weight;
  const tension=Math.max(0,time-alarm);
  const impact=shock*Math.exp(-tension*5.7)*Math.sin(tension*22)*weight;
  jerk*=Math.exp(-dt*19);
  const relax=rest*weight;
  return {relax,grip,turn:shift*.052*relax,impact,
   drop:q.lower*relax+(p.crouch?.029:0)*weight,
   lift:(.006+.012*q.load)*relax,jerk:jerk*weight*q.turn};
 }
 return {event,step};
}

export function posturalOffset(group,v,third=false){
 if(!v)return;
 const x=(third?-1:1)*(.021*v.grip-.008*v.impact);
 group.position.x+=x;
 group.position.y+=-.032*v.relax+.007*v.grip+.019*v.impact;
 group.position.z+=(third?-1:1)*(v.lift+.022*v.grip+.041*v.impact);
 group.rotateX((third?.56:1)*(v.drop-.054*v.impact-.053*v.grip));
 group.rotateY(v.turn+v.jerk*.24);
 group.rotateZ((third?-1:1)*(.071*v.grip+v.turn*.52-.059*v.impact+v.jerk*.34));
}
