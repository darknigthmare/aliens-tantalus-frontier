// V225 — Everything that lives and moves around the player on the real Earth, stepped together and in a fixed order.
import {createStreets} from './lanes.mjs';
import {createTraffic} from './traffic.mjs';
import {createMovers} from './movers.mjs';
import {createPeople} from './people.mjs';
// How busy a place is, from the hour and the weather: 0 to 1.
export const bustle=(hour,weather='clear')=>{const h=((hour%24)+24)%24,day=h<5?.16:h<7?.16+(h-5)*.3:h<19?.9+.1*Math.cos((h-12.5)*.9):h<23?.9-(h-19)*.15:.3-(h-23)*.14;return Math.max(.12,Math.min(1,day))*({rain:.8,storm:.6,snow:.6}[weather]??1);};
export const darkness=elevation=>Math.max(0,Math.min(1,(3-elevation)/9));

export function createLife(zone,{traffic=22,people=40,slots=12,fleet={},ground=null,settle=null,hour=12,weather='clear',elevation=40}={}){
 const streets=createStreets(zone),kerb=at=>(zone.parked??[]).filter(p=>!at||Math.abs(p.x-at.x)<260&&Math.abs(p.z-at.z)<260).map(p=>({x:p.x,z:p.z,r:Math.min(1.15,Math.max(.4,p.size[0]/2))})),statics=kerb(),cars=createTraffic(zone,streets,{count:traffic,seed:Math.round(Math.abs(zone.lat*997+zone.lon*331))+1,statics}),share=bustle(hour,weather),night=darkness(elevation),events=[],movers=createMovers(zone,{...fleet,seed:Math.round(Math.abs(zone.lat*443+zone.lon*127))+9}),crowd=createPeople(zone,streets,cars,{count:people,slots,share,settle,rain:weather==='rain'||weather==='storm',night,ground:ground??((x,z)=>zone.land(x,z)),seed:Math.round(Math.abs(zone.lat*613+zone.lon*89))+5}),body={health:100,calm:99,falls:0};
 let look=1,count=zone.parked?.length??0,spot={x:0,z:0};
 return{streets,cars,crowd,movers,ground:(x,z)=>zone.land(x,z),night,share,hour,weather,events,body,ride:null,driving:false,
  // What the first step would otherwise work out at once.
  *prepare(at){yield* streets.prepare(at.x,at.z);yield;yield* movers.prepare(at);},
  // One step. `player` is the walker's body, `people` the others on foot.
  step(dt,player,people=[]){events.length=0;if((look-=dt)<0){look=1;const n=zone.parked?.length??0;if(n!==count||Math.hypot(player.x-spot.x,player.z-spot.z)>40){count=n;spot={x:player.x,z:player.z};cars.park(kerb(player));}}const fresh=streets.follow(player.x,player.z,1),soft=[{x:player.x,z:player.z,r:.35,vx:player.vx,vz:player.vz,player:true,ride:this.driving}];if(this.driving)soft.length=0;if(this.ride)for(const d of this.ride)soft.push({...d,player:this.driving,ride:true});
   for(const p of crowd.people)if((p.link?.cross||p.fear>0)&&p.moving>0||p.link?.cross&&p.clear)soft.push({x:p.x,z:p.z,r:.3,vx:p.vx,vz:p.vz});
   for(const p of people)if(!p.crowd&&Math.abs(p.x-player.x)+Math.abs(p.z-player.z)<260)soft.push({x:p.x,z:p.z,r:.3,vx:p.vx,vz:p.vz});
   const moved=movers.step(dt,player,this.driving?{x:1e6,z:1e6}:player);for(const g of movers.gates)soft.push(g);
   for(const e of [...moved,...cars.step(dt,player,{soft,share,fresh:fresh&&cars.stats.spawned>0})]){events.push(e);if(e.type==='hit'){const h=e.train?62:Math.min(38,6+e.speed*3.4);body.health=Math.max(0,body.health-h);body.calm=0;e.harm=h;player.vx=e.vx*.8-e.vz*.25*e.side;player.vz=e.vz*.8+e.vx*.25*e.side;player.reel=.7;if(body.health<=0){body.falls++;events.push({type:'fall'});}}}
   for(const e of crowd.step(dt,player,{fresh,armed:Boolean(player.armed),ride:this.driving?this.ride:null}))events.push(e);
   body.calm+=dt;if(body.calm>7)body.health=Math.min(100,body.health+dt*5);
   if(!this.driving){cars.push(player,.34);movers.push(player,.34);}}
 };
}
