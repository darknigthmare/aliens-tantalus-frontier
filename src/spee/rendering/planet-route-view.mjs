// Cues are in the same tangent as the observer. They sit on the current
// surface and depth-test against terrain, vehicles and buildings.
import {serviceView} from './planet-service-view.mjs';
import {makeYardSet} from './motor-forms.mjs';
import {createFacilityView} from './planet-facilities-view.mjs';
import {createOperationView} from './planet-operation-view.mjs';

export function movingPlaces(T,parent,site,lang,cast,eye){
 let shift=-1,offices=null,incidents=null,parts=null;
 function clear(){
  incidents?.dispose();offices?.dispose();parts?.drop();
  incidents=offices=parts=null;
 }
 function update(dt,calm){
  if(shift!==site.state.traverse.shift){
   clear();shift=site.state.traverse.shift;parts=makeYardSet(T);
   offices=createFacilityView(parts,parent,site,lang);
   incidents=createOperationView(T,parent,site,cast,eye);
  }
  offices?.update();incidents?.update(dt,calm);
 }
 return {update,dispose:clear};
}

export function createRouteView(K,parent,site){
 const {node,mesh,keep,T}=K;
 const group=node(parent,'surface-bearing'),road=serviceView(K,parent,site);
 const ink=keep(new T.MeshBasicMaterial({color:0x96eddf,transparent:true,opacity:.8,depthWrite:false,
  toneMapped:false,side:T.DoubleSide}));
 const pin=mesh(group,keep(new T.TorusGeometry(.68,.023,7,48)),ink);
 const g=keep(new T.BufferGeometry());
 g.setAttribute('position',new T.Float32BufferAttribute([
  -.45,0,-.17,0,0,.24,.45,0,-.17,
  -.45,0,-.17,-.38,0,-.26,0,0,.11,
  .45,0,-.17,.38,0,-.26,0,0,.11
 ],3));
 const rows=Array.from({length:3},()=>mesh(group,g,ink));
 const {state:s,land}=site;
 return function update(calm){
  road();
  const route=site.destination;
  const walking=s.role==='marine';
  const visible=(walking||s.role==='apc'&&s.seat?.index===0)&&route&&!s.rescue&&!s.transfer&&!s.geology.open;
  group.visible=!!visible;if(!visible)return;
  const p=walking?site.field.player:s.apc;
  const dist=route.distance,yaw=route.localYaw,step=walking?3.7:9.4;
  const dx=Math.sin(yaw),dz=Math.cos(yaw);
  for(const [i,row] of rows.entries()){
   const d=step*(1+i)+(calm?0:.28*Math.sin(s.time*1.83));
   row.visible=d<dist-2.36;if(!row.visible)continue;
   const x=p.x+dx*d,z=p.z+dz*d;
   row.position.set(x,land.ground(x,z)+.081,z);
   row.rotation.y=yaw;row.scale.setScalar((walking?.6:1.55)*(1+i*.36));
  }
  pin.visible=dist<77&&dist>1.3;
  if(pin.visible){
   const b=land.current.project(route);
   pin.position.set(b.x,land.ground(b.x,b.z)+1.62+(calm?0:.08*Math.sin(s.time*1.8)),b.z);
   pin.rotation.y=yaw;pin.scale.setScalar(Math.max(.26,Math.min(1.63,dist*.046)));
  }
 };
}
