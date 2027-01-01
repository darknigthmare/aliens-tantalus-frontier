import {CARRIER} from '../game/patrol-chart.mjs';
import {createNearbyAir} from './nearby-air.mjs';
import {sampleMotor,patrolAir,sat} from './patrol-signals.mjs';

// The landscape supplies extinction at long range. This second, short segment scatters
// actual work lights, dust lifted by the driver, spray and the residual air in the cabin.
export function patrolMedium(sim,stage,eye,focus,sample,interior){
 const {chart}=sim;
 const {air,hangar,bank}=patrolAir(chart,focus);
 if(hangar)return {kind:'bay',floorY:CARRIER.y,density:.0052+.003*sample.launch,
  reach:42,colour:0x394659,sun:0,continuous:true};
 if(air<.012){
  if(!interior)return null;
  return {kind:'cabin',floorY:eye.y-1.6,density:.0102,reach:5.5,colour:0x302e28,sun:0};
 }
 if(chart.ocean&&eye.y<-.3)return {kind:'sea',floorY:eye.y,density:.021,
  reach:18,colour:0x11495e,sun:.056,continuous:true};
 const {ground,sky,wet,water,weather,slip,rolling,ratio,lift,clearance,pad,gust,entry}=sample;
 const rollingDust=ground&&rolling?(ratio*.37+slip*.63)*(pad?.36:1):0;
 const mist=water?ratio*.88:wet?rollingDust:0;
 const wash=sky?lift*sat(1-clearance/15):0;
 const dust=sat(rollingDust+wash);
 const colour=bank>.24?0x9ca8b8:wet?0x668494:dust>.04?0xa2856a:0x607079;
 const groundY=sky&&clearance>25?eye.y-1.8:stage.surfaceHeight(focus.x,focus.z);
 const reach=interior?(sample.v.lights?34:14):44;
 const density=air*(.0011+weather*.0011+bank*.0096+mist*.004+dust*.0063+entry*.007+gust*.001);
 return {kind:bank>.24?'cloud':mist>.16?'spray':dust>.04?'dust':'surface',
  density,floorY:groundY,reach,colour,sun:interior?.028:.081,continuous:bank>.08||entry>.08||dust>.14||mist>.2};
}

export function createPatrolAir(T,sim,stage,lamps,bridges,stores,main,quality){
 const room=createNearbyAir(T,quality),cabins=[];
 for(const {root,panels=[]} of bridges.values()){
  const lights=[];
  root.traverse(o=>{if(o.isPointLight||o.isSpotLight)lights.push(o);});
  cabins.push({root,lights,panels});
 }
 let sample=null,medium=null,cabin=null;
 function begin(camera,focus){
  sample=medium=cabin=null;
  if(!room.limit)return;
  for(const item of cabins)if(item.root.visible){cabin=item;break;}
  sample=sampleMotor(sim,sim.active());
  medium=patrolMedium(sim,stage,camera.position,focus,sample,!!cabin);
  if(!medium){room.reset();return;}
  if(!room.begin(camera,medium.density,medium.floorY,medium.reach,medium.colour))return;
  room.data.kind=medium.kind;
  if(medium.sun){room.data.sun=stage.sun;room.data.sunPower=medium.sun;}
 }
 function jet(point,colour,power,reach,tag){
  if(room.active&&!cabin)room.add(tag,point,colour,power,reach,tag==='turret'?2.8:1);
 }
 function finish(foot,muzzle,spill){
  if(cabin&&medium?.kind==='cabin'&&spill&&spill.intensity===0){
   // The auxiliary spill is idle inside a cruiser. Bounce instrument light under the dashboard.
   const radar=cabin.panels.find(o=>o.kind==='radar')?.plane;
   if(radar?.visible){
    radar.localToWorld(spill.position.set(0,.068,.27));
    spill.color.setHex(0x8bfcc2);spill.distance=2.1;spill.intensity=.34;
   }
  }
  if(!room.active)return;
  if(cabin){
   for(const lamp of cabin.lights)room.light('cabin',lamp,1,1.66);
   // A cruiser pilot can be beyond the central lamp's throw. Use the actual phosphor screens.
   for(const {kind,plane} of cabin.panels){
    if(kind==='combiner')continue;
    const alert=kind==='machinery'&&(sample.damage>.6||sample.v.fuel<sample.spec.tank*.16);
    const hue=alert?0xff6542:kind==='machinery'?0xffc767:0x74ffaf;
    room.marker('console',plane,alert?12.4:7.8,1.72,.16,hue);
   }
  }
  if(medium.kind!=='cabin'){
   for(const lamp of lamps)room.light('headlight',lamp,2.4);
   if(medium.kind==='bay')for(const lamp of stage.hangarLights)room.light('overhead',lamp,1.75);
   if(foot?.root.visible){
    room.data.torch=foot.air.torch;
    room.data.heated=foot.air.heated;
    for(const glow of foot.air.lights)room.light('weapon',glow,2.84);
   }
   if(!cabin){
    room.light('mount',muzzle,2.3);
    if(stores&&(sim.cargo.present||sim.cargo.state.locked)&&(!sim.s.main.airborne||medium.kind==='bay')){
     for(const c of stores.clamps)room.marker('clamp',c.indicator,6.8,2.4,.74);
    }
    for(const {p,led,g} of stage.probes){
     if(!g.visible)continue;
     const colour=sim.s.surveyed.includes(p.id)?0x63c4ff:led.material===stage.colors.red?0xff392a:0xffe6c6;
     room.marker('probe',led,room.calm?8:14,4.7,1,colour);
    }
   }
   if(sim.loader?.jet)room.marker('welder',main.parts.linkage.flame.spark,room.calm?12:26,3.8,2.55,0xff963e);
  }
  room.finish(medium.continuous);
 }
 return {get current(){return room.current;},get sample(){return sample;},get active(){return room.active;},
  begin,jet,finish,volumeLevel:room.volumeLevel,reset:room.reset};
}
