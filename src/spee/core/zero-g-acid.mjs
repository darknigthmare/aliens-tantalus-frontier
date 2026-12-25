// Switchable 0-G / 1-G corridor & floating molecular acid hazard (V165 Alien: Romulus & V168 Ch. 04 USCSS Alcor OR-14).
export function createZeroGCompartment(checkpoint=null){
 let gravityActive=false;
 let cycleIntervalSec=12;
 let cycleElapsed=0;
 let hullIntegrity=100;
 let suitIntegrity=100;
 let marinePos=[0,1.2,-7];
 let marineVel=[0,0,0];
 let droplets=[
  {id:'acid-1',pos:[-1.2,1.5,-2],vel:[0.18,0.06,0.05],radius:0.42},
  {id:'acid-2',pos:[1.1,1.9,1.2],vel:[-0.14,-0.08,0.08],radius:0.48},
  {id:'acid-3',pos:[0.2,1.1,3.5],vel:[0.1,0.09,-0.12],radius:0.44}
 ];
 if(checkpoint!==null){
  if(checkpoint?.version!==1||typeof checkpoint.gravityActive!=='boolean'||!Array.isArray(checkpoint.marinePos)||!Array.isArray(checkpoint.droplets))throw Error('Invalid 0-G checkpoint');
  gravityActive=checkpoint.gravityActive;
  cycleIntervalSec=checkpoint.cycleIntervalSec??12;
  cycleElapsed=checkpoint.cycleElapsed??0;
  hullIntegrity=checkpoint.hullIntegrity??100;
  suitIntegrity=checkpoint.suitIntegrity??100;
  marinePos=[...checkpoint.marinePos];
  marineVel=[...(checkpoint.marineVel??[0,0,0])];
  droplets=structuredClone(checkpoint.droplets);
 }
 return {
  get state(){
   return {
    gravityActive,cycleIntervalSec,
    nextFlipSec:Math.max(0,Math.round((cycleIntervalSec-cycleElapsed)*10)/10),
    hullIntegrity:Math.round(hullIntegrity*100)/100,
    suitIntegrity:Math.round(suitIntegrity*100)/100,
    marinePos:[...marinePos],
    marineVel:[...marineVel],
    droplets:structuredClone(droplets),
    reachedAirlock:marinePos[2]>=6.5
   };
  },
  toggleGravity(on=null){
   gravityActive=on===null?!gravityActive:Boolean(on);
   cycleElapsed=0;
   return gravityActive;
  },
  spawnAcidCloud(origin,count=2){
   if(!Array.isArray(origin)||origin.length!==3||!origin.every(Number.isFinite)||!Number.isSafeInteger(count)||count<1||count>12)throw Error('Invalid acid cloud');
   for(let i=0;i<count;i++){
    const angle=(i/count)*Math.PI*2;
    droplets.push({
     id:'acid-'+(droplets.length+1),
     pos:[origin[0]+Math.cos(angle)*0.4,Math.max(0.4,origin[1]),origin[2]+Math.sin(angle)*0.4],
     vel:[Math.cos(angle)*0.22,0.08,Math.sin(angle)*0.22],
     radius:0.42
    });
   }
   return droplets.length;
  },
  step(dt,{thrust=[0,0,0],autoCycle=true}={}){
   if(!Number.isFinite(dt)||dt<=0||dt>0.5||!Array.isArray(thrust)||thrust.length!==3||!thrust.every(Number.isFinite))throw Error('Invalid 0-G step');
   if(autoCycle){
    cycleElapsed+=dt;
    if(cycleElapsed>=cycleIntervalSec){gravityActive=!gravityActive;cycleElapsed=0;}
   }
   // Marine 6DOF drift in 0-G vs floor-clamped walk in 1-G
   if(gravityActive){
    marineVel=[thrust[0]*2.4,0,thrust[2]*2.4];
    marinePos=[
     Math.max(-3.2,Math.min(3.2,marinePos[0]+marineVel[0]*dt)),
     0,
     Math.max(-8,Math.min(8,marinePos[2]+marineVel[2]*dt))
    ];
   }else{
    marineVel=[
     Math.max(-2.5,Math.min(2.5,marineVel[0]+thrust[0]*1.8*dt))*Math.exp(-dt*0.25),
     Math.max(-1.8,Math.min(1.8,marineVel[1]+thrust[1]*1.8*dt))*Math.exp(-dt*0.25),
     Math.max(-2.5,Math.min(2.5,marineVel[2]+thrust[2]*1.8*dt))*Math.exp(-dt*0.25)
    ];
    marinePos=[
     Math.max(-3.2,Math.min(3.2,marinePos[0]+marineVel[0]*dt)),
     Math.max(0.3,Math.min(2.7,marinePos[1]+marineVel[1]*dt)),
     Math.max(-8,Math.min(8,marinePos[2]+marineVel[2]*dt))
    ];
   }
   // Acid globules float in 3D during 0-G (lethal corridor obstacle) and drop onto hull in 1-G (hull corrosion)
   let acidHit=false;
   for(const d of droplets){
    if(gravityActive){
     d.pos[1]=Math.max(0.08,d.pos[1]-4.5*dt);
     if(d.pos[1]<=0.1)hullIntegrity=Math.max(0,hullIntegrity-0.65*dt);
    }else{
     for(let axis=0;axis<3;axis++){
      d.pos[axis]+=d.vel[axis]*dt;
      const lo=axis===0?-3.2:axis===1?0.35:-6.5;
      const hi=axis===0?3.2:axis===1?2.65:6.5;
      if(d.pos[axis]<lo||d.pos[axis]>hi){d.vel[axis]=-d.vel[axis];d.pos[axis]=Math.max(lo,Math.min(hi,d.pos[axis]));}
     }
    }
    const dist=Math.hypot(marinePos[0]-d.pos[0],(marinePos[1]+0.7)-d.pos[1],marinePos[2]-d.pos[2]);
    if(dist<d.radius+0.35){suitIntegrity=Math.max(0,suitIntegrity-24*dt);acidHit=true;}
   }
   return {...this.state,acidHit};
  },
  checkpoint(){
   return {version:1,gravityActive,cycleIntervalSec,cycleElapsed,hullIntegrity,suitIntegrity,marinePos:[...marinePos],marineVel:[...marineVel],droplets:structuredClone(droplets)};
  }
 };
}
