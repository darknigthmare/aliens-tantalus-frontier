// A read-only sample of the same machinery drives the exterior and its sound.
// The APC may be travelling through the air despite being a surface machine.
import {treadAt} from '../game/apc-ground.mjs';
import {clamp,planar,windAt,CARRIER} from '../game/patrol-chart.mjs';
export const sat=x=>clamp(x,0,1);
export function patrolAir(chart,p){
 const altitude=chart.space?900:chart.air?p.y:0;
 const space=sat((altitude-220)/438);
 const bank=chart.air?sat(1-Math.abs(altitude-257)/84):0;
 const hangar=chart.nested&&p.y>762&&planar(p,CARRIER)<42;
 return {altitude,space,bank,hangar,air:hangar?1:1-space};
}

export function entryHeat(v,spec){
 return v.airborne?sat(1-Math.abs(v.y-387)/166)*sat(.58*sat(Math.abs(v.speed)/Math.max(.1,spec.top))+Math.abs(v.vy)/66):0;
}
export function sampleMotor(sim,unit='main'){
 const {chart,s,cargo}=sim,v=s[unit],spec=sim.spec(unit);
 const {shape,family,envelope}=spec,sky=envelope==='sky',ground=envelope==='land';
 const ship=envelope==='orbit',water=envelope==='ocean',rail=family==='rail';
 const tracked=['tank','battery','drill','crawler'].includes(shape);
 const held=unit==='apc'&&!cargo?.ready,travelling=held&&cargo?.state.locked;
 const pilot=s.seat?.unit===unit,inside=pilot&&s.camera==='cockpit'&&!spec.remote;
 const launch=sky&&s.launch>0?sat(1-s.launch/1.86):0;
 const {bank,hangar,space,air}=patrolAir(chart,v);
 const speed=held?0:Math.abs(v.speed),ratio=sat(speed/Math.max(.1,spec.top));
 const on=!travelling&&!v.lost&&v.fuel>0&&(v.on||launch>0)&&v.engine>6;
 const output=on?sat(v.burn*(sky||ship?1.84:5.7)):0;
 const thrust=on?s.launch&&sky?launch*.78:.13+.87*sat(.79*output+.4*ratio):0;
 const lift=sky?on?launch||sat(.68-.53*ratio+v.vy*.012+.28*v.load):0:shape==='hover'?thrust:0;
 const clearance=sky?Math.max(0,v.y-chart.surface(v)):0;
 const weather=sat(s.weather*(.5+s.difficulty*.5)),wind=windAt(v,s.time);
 const gust=sky&&v.airborne&&!hangar?weather*air*sat(clearance/42):0;
 const turbulence=gust*(.32+.68*bank)*(.5+.5*Math.abs(wind.y));
 const entry=sky&&!hangar?entryHeat(v,spec):0;
 const pad=(sky||ground)&&!hangar&&chart.landPads.some(p=>planar(v,p)<19.8);
 const tread=!hangar&&!pad&&clearance<18&&!ship&&!rail?treadAt(chart,v.x,v.z):null;
 const wet=water||tread?.kind==='water'||tread?.kind==='mud';
 const puddle=water?1:sat((tread?.depth??0)/.17);
 const submerged=water&&v.y<-.3,rolling=!held&&speed>.18;
 const gear=sky&&v.gear>0&&v.gear<1&&v.systems.gear>6;
 const brake=rolling&&(s.brake&&pilot||Math.sign(v.speed)*v.accel< -2);
 const slip=ground?sat(Math.abs(v.slip)*.24+Math.abs(v.steer)*ratio*.52+(brake?.36:0)):0;
 const damage=sat(1-Math.min(v.systems.hull,v.systems.port,v.systems.starboard)*.01);
 const rumble=sky?v.stress*.32+launch*.43+entry*.63+turbulence*.48+(gear?.09:0)
  :ground?(pad?.11:wet?.25:.38)*ratio+.34*slip+Math.abs(v.rv)*.056
  :water?ratio*(submerged?.07:.31):rail?ratio*.14:.1*thrust;
 return {v,spec,unit,shape,family,sky,ground,ship,water,rail,tracked,held,travelling,pilot,inside,
  launch,bank,hangar,space,air,speed,ratio,on,output,thrust,lift,clearance,weather,wind,gust,turbulence,
  entry,pad,wet,puddle,submerged,rolling,gear,brake,slip,damage,rumble:sat(rumble+v.hit*.69)};
}

// Same vertices and triangle split as PlaneGeometry rotated to the horizontal.
// Tyre and foam ribbons sit on the visible surface even on a coarse terrain mesh.
export function planeHeight(mesh,span,n){
 const points=mesh.geometry.attributes.position;
 return (x,z)=>{
  const u=clamp(.5+x/span,0,1)*n,v=clamp(.5+z/span,0,1)*n;
  const i=Math.min(n-1,Math.floor(u)),j=Math.min(n-1,Math.floor(v)),k=i+j*(n+1);
  const a=u-i,b=v-j,e=points.getY(k+1),f=points.getY(k+n+1);
  return mesh.position.y+(a+b<=1?points.getY(k)*(1-a-b)+e*a+f*b
   :points.getY(k+n+2)*(a+b-1)+e*(1-b)+f*(1-a));
 };
}
