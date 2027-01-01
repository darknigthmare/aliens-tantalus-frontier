// These are isolated activities of the C-02 simulator, with real field
// controls. No posting, requisitions, crew, permanent medals or career loot.
const exercise=(id,fr,en,hintFr,hintEn,seconds,goal)=>Object.freeze({id,fr,en,hintFr,hintEn,seconds,goal});
export const COURSES=Object.freeze([
 exercise('line','Réglage libre','Open range',
  'Six cibles, de 4 à 40 m. Comparer les groupements et le recul.',
  'Six targets, 4 to 40 m. Compare grouping and recoil.',0,6),
 exercise('select','Tir sélectif','Target identification',
  'Six silhouettes mobiles. Épargner les deux plaques bleues avec une croix blanche.',
  'Six moving silhouettes. Spare the two blue plates bearing a white cross.',48,6),
 exercise('contact','Au contact','Close quarters',
  'Neutraliser cinq mannequins qui chargent. Préparer une sentinelle ou une arme de contact.',
  'Stop five charging dummies. Try a sentry or a close combat weapon.',70,5),
 exercise('blackout','Perte secteur','Blackout',
  'Quatre synthétiques en approche dans le noir. Lampe, M314 et outils de reconnaissance autorisés.',
  'Four synthetics closing in the dark. Use a lamp, M314 and recon equipment.',115,4),
 exercise('drift','En dérive','Free fall',
  'Six cibles flottantes. Monter avec Saut, descendre en s’accroupissant. Tester les projectiles sans pesanteur.',
  'Six floating targets. Jump to ascend and crouch to descend. Test projectile travel in zero gravity.',85,6),
 exercise('recovery','Secours industriel','Industrial rescue',
  'Franchir deux portes, contenir une fuite, condamner le fond du couloir puis évacuer un captif. Cinq outils prêtés.',
  'Pass two doors, contain a spill, seal the far end of the hall and evacuate a captive. Five loan tools.',210,6)
]);
export const courseById=id=>COURSES.find(c=>c.id===id);
export const ISSUE=Object.freeze([29,30,39,38,32]);
const jobs=[
 ['Découper la soudure','Cut the weld',29],
 ['Débloquer la deuxième porte','Free the second door',30],
 ['Geler la flaque au sol','Freeze the spill on the floor',39],
 ['Clouer la porte du fond','Brace the far door',38],
 ['Couper les liens du captif','Cut the captive free',32],
 ['Ramener le civil au départ','Bring the civilian to the start',0]
];
export function courseMission(base,id){
 const q=courseById(id);if(!q)throw Error('Unknown simulator exercise');
 if(id==='line')return base;
 return {...base,course:id,zeroG:id==='drift',fr:'C-02 · '+q.fr,en:'C-02 · '+q.en,
  briefFr:q.hintFr,briefEn:q.hintEn,
  objectives:[{...base.objectives[0],fr:q.fr,en:q.en,count:q.goal,
   type:id==='recovery'?'rescue':'clear',enemy:id==='blackout'?'joe':'merc'}]};
}

export function prepareLane(site,course){
 if(course==='recovery'){
  // Preserve the bulkhead locations and collision shapes in the site.
  const [cut,jack,brace]=site.doors;
  cut.mode='auto';cut.welded=true;jack.mode='crank';brace.mode='auto';
  site.breakers={cut,jack,brace};
  site.points[0]={x:0,z:5,room:'lane0'};
 }else if(course==='blackout'){
  site.dark=true;site.points[0]={x:0,z:20,room:'lane2'};
  site.drones=[[-2,11],[3.1,17],[.4,29],[-1.2,38]];
 }else if(course==='select'){
  // The protected targets are live obstacles for the same projectiles.
  site.lanes=[[-1.8,5,.9],[1.7,7,1.3,1],[.3,10,1.45],[1,15,2.1],[-1.65,19,1.7],
   [-1.4,24,1.6,1],[1.2,29,1.7],[.3,38,2.5]];
 }else if(course==='contact'){
  site.lanes=[[0,5,0],[2.25,8,0],[-2,11,0],[-1,15,0],[.4,20,0]];
 }
}

const alive=e=>!e.hidden&&!e.gone&&e.hp>0;
const copyTag=o=>({clock:o.clock,score:o.score,strikes:o.strikes,gold:o.gold,errors:o.errors});
export function createCourse({mission,player,site,gun,enemies,pools,civilians,cocoons,emit,now},saved){
 if(mission.id!=='training-arsenal')return null;
 const spec=courseById(mission.course??'line');
 if(!spec)throw Error('Unknown course');
 const id=spec.id,service=id==='recovery';
 let start=null,score=0,strikes=0,gold=0,errors=0;
 let spill=null,pod=null,atEnd=null;
 const marks=[];
 if(saved){
  const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e7;
  if(saved.id!==id||![saved.score,saved.strikes,saved.gold,saved.errors].every(valid)||
   saved.gold>saved.strikes||saved.errors>2||
   saved.clock!==null&&(!Number.isFinite(saved.clock)||saved.clock<0||saved.clock>now()+.001))
   throw Error('Invalid exercise record');
  ({score,strikes,gold,errors}=saved);
  if(saved.clock!==null)start=now()-saved.clock;
 }
 if(service){
  pod={id:'k0',x:3.98,z:21.6,y:0,yaw:-Math.PI/2,state:'held',infected:false,left:120,look:5};
  cocoons.push(pod);
  spill={x:-1.72,y:0,z:18.65,r:.96,tick:0,until:now()+1200};
  if(!saved?.contained)pools.push(spill);
  if(saved?.jacked){site.breakers.jack.jacked=true;site.breakers.jack.crank=1;}
 }
 const begin=()=>{start??=now();};
 function setup(e,i){
  const [x,z,travel,protectedPlate]=site.lanes[i];
  const hp=id==='select'?32:id==='contact'?74:60;
  Object.assign(e,{x,z,range:{x,z,travel,index:i,holdFire:!!protectedPlate,
   drift:id==='drift',pursue:id==='contact',marks:[]},hp,max:hp,mid:1.29,yaw:Math.PI});
 }
 function move(e,dt,hurt){
  const r=e.range,t=now(),i=r.index;
  e.mid=e.y+1.29;e.moving=0;
  if(id==='contact'){
   if(start===null||t-start<i*1.83)return;
   const x=player.x-e.x,z=player.z-e.z,d=Math.hypot(x,z);
   e.yaw=Math.atan2(x,z);
   if(d<1.17){
    if(e.cool<=0){e.cool=1.6;r.impact=t;hurt(11,'blunt',e);}
   }else{
    const s=Math.min(d-1.08,(1.27+i*.19)*dt);
    e.x+=s*x/d;e.z+=s*z/d;
   }
   return;
  }
  e.x=r.x+Math.sin(t*(1+i*.17))*r.travel;
  if(id==='drift'){
   e.y=site.zeroG?.91+.86*Math.sin(t*.91+i*1.34):Math.max(0,e.y-2*dt);
   e.z=r.z+(site.zeroG?.86*Math.cos(t*.75+i*.7):0);
   e.mid=e.y+1.29;
  }
 }
 function hit(e,amount){
  if(e.range?.holdFire){
   if(!e.range.flagged){errors++;e.range.flagged=true;emit('rangeFault');}
   return;
  }
  if(amount>0&&e.range)score+=Math.round(Math.min(amount,e.hp));
 }
 // The regular field save starts at an objective boundary. Timed lanes
 // instead keep the same dummies, shot counters and position, so a pause
 // cannot provide fresh targets to farm the same points twice.
 const pose=q=>({x:q.x,y:q.y,z:q.z,yaw:q.yaw});
 const inRoom=q=>q&&['x','y','z','yaw'].every(k=>Number.isFinite(q[k]))&&
  Math.abs(q.x)<=5&&q.z>=-5&&q.z<=45&&q.y>=-.01&&q.y<=site.height;
 function keepState(){
  return {id,...copyTag({...read(),score}),
   log:marks.map(q=>({...q})),
   shooter:{...pose(player),pitch:player.pitch,shots:player.shots,hits:player.hits},
   plates:enemies.filter(e=>e.tag==='obj0').map(e=>({...pose(e),id:e.id,hp:e.hp,cool:e.cool,
    ...(e.range?.flagged?{flagged:true}:{})})),
   ...(service?{contained:!pools.includes(spill),jacked:!!site.breakers.jack.jacked}:{})};
 }
 function restore(){
  if(!saved)return;
  const {log,shooter:p,plates}=saved;
  const bad=()=>{throw Error('Invalid simulator targets');};
  if(!inRoom(p)||!Number.isFinite(p.pitch)||![p.hits,p.shots].every(n=>Number.isSafeInteger(n)&&n>=0)||
    !Array.isArray(log)||log.length>Math.min(strikes,90)||!Array.isArray(plates)||
    plates.length>spec.goal+2||service&&![saved.contained,saved.jacked].every(b=>typeof b==='boolean'))bad();
  Object.assign(player,pose(p),{pitch:p.pitch,shots:p.shots,hits:p.hits});
  const targets=enemies.filter(e=>e.tag==='obj0');
  // After completion the open range may already have switched to extraction.
  if(targets.length!==plates.length&&!(id==='line'&&!targets.length&&plates.every(q=>q?.hp===0)))bad();
  for(const [i,t] of targets.entries()){
   const q=plates[i];
   if(!inRoom(q)||q.id!==t.id||!Number.isFinite(q.hp)||q.hp<0||q.hp>t.max||!Number.isFinite(q.cool)||
     q.flagged!==undefined&&(!t.range?.holdFire||q.flagged!==true))bad();
   Object.assign(t,pose(q),{hp:q.hp,cool:q.cool,mid:t.mid+q.y-t.y});
   if(!q.hp)t.diedAt=now()-.32;
   if(t.ai&&!t.range)t.ai.hp=q.hp;
   if(q.flagged)t.range.flagged=true;
  }
  if(targets.filter(e=>e.range?.flagged).length!==errors)bad();
  for(const point of log){
   if(!point||![10,7,4,1].includes(point.grade)||!Number.isFinite(point.x)||!Number.isFinite(point.y)||
     !Number.isInteger(point.plate)||!site.lanes?.[point.plate]||site.lanes[point.plate][3]||
     point.head!==(point.y>.39)||Math.abs(point.x)>.30||Math.abs(point.y)>.56)bad();
   record(targets[point.plate]?.range,{...point});
  }
 }
 function record(r,mark){
  if(r&&Math.abs(mark.x)<.292&&mark.y>-.5&&mark.y<.56){
   const list=r.marks;list.push(mark);if(list.length>16)list.shift();
  }
  marks.push(mark);if(marks.length>90)marks.shift();
 }
 function punch(point,name){
  if(!point||!name)return;
  const e=enemies.find(q=>q.id===name);if(!e?.range||e.range.holdFire)return;
  // Transform the actual impact point to the moving face. The paper is
  // attached to the target, so prior holes travel with the carriage.
  const dx=point[0]-e.x,dz=point[2]-e.z,y=point[1]-e.y-1.29;
  const x=dx*Math.cos(e.yaw)-dz*Math.sin(e.yaw);
  if(Math.abs(x)>.30||Math.abs(y)>.56)return;
  const head=y>.39,dist=Math.hypot(x,y-(head?.439:0));
  const ring=dist/(head?.141:.26);
  const grade=ring<.24?10:ring<.51?7:ring<.82?4:1;
  strikes++;if(grade===10)gold++;score+=grade;
  const mark={x,y,grade,plate:e.range.index,head};
  record(e.range,mark);
 }
 function event(e){
  if(atEnd!==null)return;
  if(e.type==='shot'){
   begin();
   if(e.pellets?.length)for(const h of e.pellets)punch(h.end,h.targetId);
   else if(e.impacts?.length)for(const h of e.impacts)punch(h.end,h.targetId);
   else if(e.halfAngle===undefined)punch(e.end,e.targetId);
  }
  if(e.type==='boltImpact')punch(e.end,e.targetId);
  if(e.type==='tool'&&e.done||e.type==='turret'||e.type==='grenadeLaunch')begin();
 }
 function recovery(){
  const {cut,jack,brace}=site.breakers,freed=pod.state==='free';
  const victim=civilians.find(q=>q.id==='r'+pod.id);
  const delivered=!!victim&&victim.hp>0&&Math.hypot(player.x-site.exit.x,player.z-site.exit.z)<3.35&&
    Math.hypot(victim.x-site.exit.x,victim.z-site.exit.z)<6;
  const flags=[!cut.welded,jack.jacked,!pools.includes(spill),brace.welded,freed,delivered];
  const n=flags.findIndex(q=>!q),done=flags.filter(Boolean).length;
  const target=[cut,jack,spill,brace,pod,site.exit][n]??site.exit;
  const [fr,en,base]=jobs[n]??jobs.at(-1);
  return {target,fr,en,base,done,dead:!!victim&&victim.hp<=0};
 }
 function read(){
  const job=service?recovery():null;
  const left=enemies.filter(q=>q.tag==='obj0'&&!q.range?.holdFire&&alive(q)).length;
  const done=job?.done??Math.max(0,spec.goal-left);
  const clock=start===null?null:Math.max(0,(atEnd??now())-start);
  const seconds=spec.seconds?Math.max(0,spec.seconds-(clock??0)):null;
  const value=service?done*100:id==='blackout'?done*120:score;
  return {id,spec,job,done,goal:spec.goal,active:start!==null,clock,seconds,
   score:Math.max(0,value-errors*125),strikes,gold,errors};
 }
 function advance(){
  if(atEnd!==null)return null;
  if(start===null&&(id==='blackout'||player.z>.18||player.shots>0||player.moving>.3))begin();
  const r=read();
  if(r.job?.dead){atEnd=now();return 'casualty';}
  if(r.done===spec.goal){
   if(id!=='line')atEnd=now();
   return 'passed';
  }
  if(r.seconds!==null&&r.seconds<=0){atEnd=now();return 'timeout';}
  return null;
 }
 return {id,setup,move,hit,event,advance,read,get target(){return service?recovery().target:null;},
  summary:()=>({...read(),marks:marks.map(q=>({...q})),damage:100-player.health,
   timeBonus:start===null?0:Math.ceil(read().seconds??0)}),
  restore,checkpoint:keepState};
}
