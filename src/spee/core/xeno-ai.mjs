// Fictional creature AI. Sensors supplied by game simulation, never by renderer.
export function createCreature(id,caste='drone'){if(typeof id!=='string'||!id||!['drone','warrior','runner','queen'].includes(caste))throw Error('Invalid creature');return {id,caste,mode:'patrol',memory:null,age:0};}
export function stepCreature(s,dt,{visibleTarget=null,audibleTarget=null,atMemory=false,nearTarget=false}={}){
 if(!Number.isFinite(dt)||dt<=0||dt>1)throw Error('Invalid timestep');
 for(const p of [visibleTarget,audibleTarget])if(p!==null&&(!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)))throw Error('Invalid sensor');
 let memory=s.memory,age=s.age+dt,mode=s.mode;
 if(visibleTarget){memory=[...visibleTarget];age=0;mode=nearTarget?'engage':'pursue';}
 else if(audibleTarget){memory=[...audibleTarget];age=0;mode='investigate';}
 else if(memory&&age<12){mode=atMemory?'search':'investigate';}
 else{memory=null;mode='patrol';}
 return {...s,mode,memory,age};
}
export function surfaceRoute(nodes,edges,start,goal,allowed=['floor','wall','ceiling','vent']){
 const map=new Map(nodes.map(n=>[n.id,n]));if(!map.has(start)||!map.has(goal)||![start,goal].every(id=>allowed.includes(map.get(id).surface)))return null;
 const q=[start],prev=new Map([[start,null]]);while(q.length){const a=q.shift();if(a===goal){const path=[];for(let p=a;p!==null;p=prev.get(p))path.push(p);return path.reverse();}for(const e of edges){if(e.open===false)continue;const b=e.a===a?e.b:e.b===a?e.a:null;if(b!==null&&map.has(b)&&allowed.includes(map.get(b).surface)&&!prev.has(b)){prev.set(b,a);q.push(b);}}}return null;
}
export function tensionStep(value,dt,{encounter=false,safe=false}={}){if(!Number.isFinite(value)||value<0||value>1||!Number.isFinite(dt)||dt<0||dt>1)throw Error('Invalid tension');return Math.max(0,Math.min(1,value+dt*(encounter?.12:safe?-.08:-.015)));}

// Two-tier adaptive Xenomorph AI (V175): special Stalker (Isolation-style) vs smart classic Swarm + varied enemies.
export function createAdaptiveXenomorph(id,{caste='drone',tier='stalker'}={}){
 if(typeof id!=='string'||!id||!['drone','warrior','runner','praetorian','queen'].includes(caste)||!['stalker','swarm'].includes(tier))throw Error('Invalid adaptive xenomorph');
 return {
  id,caste,tier,
  mode:tier==='stalker'?'stalk_vent':'patrol',
  memory:null,age:0,
  fireExposure:0,
  ambushCooldown:0,
  adaptation:{turret:0,flare:0,weld:0,fire:0},
  avoidedEdges:[]
 };
}

export function stepAdaptiveXenomorph(s,dt,{visibleTarget=null,audibleTarget=null,nearTarget=false,flamethrowerActive=false,turretDetected=false,turretEdgeId=null,flareThrown=false,doorWelded=false,underHeavyFire=false,alliesNearby=0,ventAvailable=true}={}){
 if(!Number.isFinite(dt)||dt<=0||dt>1)throw Error('Invalid timestep');
 for(const p of [visibleTarget,audibleTarget])if(p!==null&&(!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)))throw Error('Invalid sensor');
 const adaptation={...s.adaptation};
 const avoidedEdges=new Set(s.avoidedEdges);
 if(turretDetected){adaptation.turret+=1;if(typeof turretEdgeId==='string'&&turretEdgeId)avoidedEdges.add(turretEdgeId);}
 if(flareThrown)adaptation.flare+=1;
 if(doorWelded)adaptation.weld+=1;
 if(flamethrowerActive)adaptation.fire+=1;
 let memory=s.memory,age=s.age+dt,mode=s.mode,fireExposure=Math.max(0,s.fireExposure-dt*0.35);
 let ambushCooldown=Math.max(0,s.ambushCooldown-dt);

 if(s.tier==='stalker'){
  // Special Xenomorph: never dumb frontal rush; flees flamethrower, uses vents, sets ambushes, adapts to turrets/welds/flares.
  if(flamethrowerActive){
   fireExposure=Math.min(2,fireExposure+dt*1.8);
   const fleeThreshold=Math.min(1.1,0.45+adaptation.fire*0.08);
   mode=fireExposure>=fleeThreshold?(ventAvailable?'flee_vent':'flee_fire'):'cautious_circle';
  }else if(turretDetected&&adaptation.turret>=2){
   mode=ventAvailable?'reroute_vent':'flank_cover';
  }else if(doorWelded){
   mode=ventAvailable?'reroute_vent':'search_bypass';
  }else if(visibleTarget){
   memory=[...visibleTarget];age=0;
   if(nearTarget){mode='ambush_strike';}
   else if(underHeavyFire&&ventAvailable){mode='flee_vent';}
   else{mode=ventAvailable&&ambushCooldown===0?'stalk_vent':'flank_cover';}
  }else if(flareThrown&&adaptation.flare>=3){
   // Adapted to flare spam: ignores decoy and hunts thrower instead.
   mode='hunt_source';age=0;
  }else if(audibleTarget){
   memory=[...audibleTarget];age=0;
   mode=ambushCooldown===0&&ventAvailable?'ambush':'investigate';
   if(mode==='ambush')ambushCooldown=6;
  }else if(memory&&age<14){
   mode=ventAvailable?'stalk_vent':'search';
  }else{
   memory=null;mode=ventAvailable?'stalk_vent':'patrol';
  }
  return {...s,mode,memory,age,fireExposure:Math.round(fireExposure*100)/100,ambushCooldown:Math.round(ambushCooldown*100)/100,adaptation,avoidedEdges:[...avoidedEdges]};
 }

 // Classic Swarm Xenomorph: expendable in groups, but still smart (flanks, uses walls/vents, retreats if isolated under fire).
 if(flamethrowerActive&&alliesNearby===0){mode='retreat_regroup';}
 else if(underHeavyFire&&alliesNearby===0){mode=ventAvailable?'retreat_regroup':'flank';}
 else if(visibleTarget){
  memory=[...visibleTarget];age=0;
  mode=nearTarget?'engage':alliesNearby>=2?'pack_rush':'flank';
 }else if(audibleTarget){
  memory=[...audibleTarget];age=0;mode='flank';
 }else if(memory&&age<10){
  mode='search';
 }else{
  memory=null;mode='patrol';
 }
 return {...s,mode,memory,age,fireExposure:Math.round(fireExposure*100)/100,ambushCooldown:0,adaptation,avoidedEdges:[...avoidedEdges]};
}

export function routeAroundTurrets(nodes,edges,start,goal,creature){
 const avoidTurrets=Boolean(creature&&(creature.adaptation?.turret>=2||creature.avoidedEdges?.length));
 const blockedSet=new Set(creature?.avoidedEdges??[]);
 const allowed=creature?.tier==='stalker'?['vent','ceiling','wall','floor']:['floor','wall','ceiling','vent'];
 const filteredEdges=edges.filter(e=>{
  if(e.open===false)return false;
  if(e.welded===true)return false;
  if(avoidTurrets&&(e.turretGuarded===true||blockedSet.has(e.id)))return false;
  return true;
 });
 const safeRoute=surfaceRoute(nodes,filteredEdges,start,goal,allowed);
 if(safeRoute)return {path:safeRoute,rerouted:avoidTurrets,usedVent:safeRoute.some(id=>nodes.find(n=>n.id===id)?.surface==='vent')};
 // Fallback only if no bypass exists.
 const direct=surfaceRoute(nodes,edges.filter(e=>e.open!==false&&e.welded!==true),start,goal,allowed);
 return direct?{path:direct,rerouted:false,usedVent:direct.some(id=>nodes.find(n=>n.id===id)?.surface==='vent')}:null;
}

const ENEMY_PROFILES=Object.freeze({
 working_joe:{hp:160,ballisticArmor:0.65,speed:1.1,immuneGas:true,empVulnerable:true,faction:'seegson'},
 wy_mercenary:{hp:100,ballisticArmor:0.25,speed:2.6,immuneGas:false,empVulnerable:false,faction:'weyland_yutani'},
 seegson_security:{hp:85,ballisticArmor:0.15,speed:2.4,immuneGas:false,empVulnerable:false,faction:'seegson'}
});

export function createEnemyUnit(id,archetype){
 if(typeof id!=='string'||!id||!Object.hasOwn(ENEMY_PROFILES,archetype))throw Error('Invalid enemy unit');
 const p=ENEMY_PROFILES[archetype];
 return {id,archetype,faction:p.faction,hp:p.hp,maxHp:p.hp,ballisticArmor:p.ballisticArmor,speed:p.speed,immuneGas:p.immuneGas,empVulnerable:p.empVulnerable,mode:'patrol',empStunSec:0,morale:1,inCover:false};
}

export function stepEnemyUnit(u,dt,{visibleTarget=false,incomingDamage=0,damageKind='ballistic',empPulse=false,outnumbered=false,coverAvailable=true}={}){
 if(!Number.isFinite(dt)||dt<=0||dt>1||!Number.isFinite(incomingDamage)||incomingDamage<0)throw Error('Invalid enemy step');
 let empStunSec=Math.max(0,u.empStunSec-dt);
 if(empPulse&&u.empVulnerable)empStunSec=Math.max(empStunSec,5);
 const effectiveDmg=damageKind==='gas'&&u.immuneGas?0:damageKind==='ballistic'?incomingDamage*(1-u.ballisticArmor):incomingDamage;
 const hp=Math.max(0,Math.round((u.hp-effectiveDmg)*100)/100);
 if(hp<=0)return {...u,hp:0,mode:'incapacitated',empStunSec:0,inCover:false};
 if(empStunSec>0)return {...u,hp,mode:'emp_stunned',empStunSec:Math.round(empStunSec*100)/100,inCover:false};

 if(u.archetype==='working_joe'){
  // Relentless slow synthetic: ignores morale/cover, advances steadily if target spotted.
  return {...u,hp,mode:visibleTarget?'advance_relentless':'patrol',empStunSec:0,inCover:false};
 }
 // Corporate mercenaries & security: tactical cover, suppression, morale & non-lethal retreat/surrender.
 const moraleLoss=(incomingDamage>0?0.22:0)+(outnumbered?dt*0.25:0);
 const morale=Math.max(0,Math.min(1,Math.round((u.morale-moraleLoss+(visibleTarget?0:dt*0.05))*100)/100));
 let mode='patrol',inCover=false;
 if(morale<=0.2){mode='retreat_surrender';}
 else if(visibleTarget){
  if((incomingDamage>0||hp<u.maxHp*0.65)&&coverAvailable){mode='take_cover';inCover=true;}
  else{mode='suppress';}
 }
 return {...u,hp,mode,morale,inCover,empStunSec:0};
}

