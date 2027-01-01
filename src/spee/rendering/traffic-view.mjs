// GAL-05/06 near pass. All matrices here are local (max. 17.4 km) and
// independent of the depth range used by the planet and its neighbours.
import {buildOrbitalContact} from './orbit-view.mjs';
import {createFleetView} from './fleet-view.mjs';
import {makeTrafficRoom} from './traffic-room.mjs';
import {walkOrigin} from '../game/orbital-walk.mjs';
import {randomSky} from '../core/cosmic-grid.mjs';
export const TRAFFIC_BUDGET=Object.freeze({rows:10,detail:[2,4,6],extent:17400});

function release(root){
 if(!root)return;
 const drop=new Set(root.userData.owned??[]);
 root.traverse(o=>{
  if(o.geometry)drop.add(o.geometry);
  if(o.isInstancedMesh||o.isLight)drop.add(o);
  if(o.name==='orbital-decal')drop.add(o.material.map);
  if(o.material)drop.add(o.material);
 });
 for(const o of drop)o.dispose();
 root.removeFromParent();
}
// V211 assets have individual panels for the close fly-by. Merge their
// immobile, opaque triangles by material once. Keep the wheel and dish
// independent. Shared textures stay with the common surface library.
function rigid(T,root,exclude){
 root.updateWorldMatrix(true,true);
 const back=root.matrixWorld.clone().invert(),local=new T.Matrix4(),batches=new Map();
 function add(o){
  if(exclude?.has(o))return;
  if(o.isMesh&&!o.isInstancedMesh&&!o.material.transparent&&o.geometry.attributes.uv){
   if(!batches.has(o.material))batches.set(o.material,[]);
   batches.get(o.material).push(o);
  }
  for(const c of o.children)add(c);
 }
 add(root);
 const old=new Set(),normal=new T.Matrix3(),v=new T.Vector3();
 for(const [material,list] of batches){
  if(list.length<3||list.some(a=>a.children.length))continue;
  const n=list.reduce((s,o)=>s+o.geometry.attributes.position.count,0);
  const k=list.reduce((s,o)=>s+(o.geometry.index?.count??o.geometry.attributes.position.count),0);
  const p=new Float32Array(3*n),uv=new Float32Array(2*n),nn=new Float32Array(3*n);
  const ix=new (n>65535?Uint32Array:Uint16Array)(k);
  let a=0,b=0;
  for(const o of list){
   local.multiplyMatrices(back,o.matrixWorld);
   normal.getNormalMatrix(local);
   const geo=o.geometry,g=geo.attributes,start=a;
   for(let j=0;j<g.position.count;j++,a++){
    v.fromBufferAttribute(g.position,j).applyMatrix4(local).toArray(p,a*3);
    v.fromBufferAttribute(g.normal,j).applyNormalMatrix(normal).toArray(nn,a*3);
    uv[a*2]=g.uv.getX(j);uv[a*2+1]=g.uv.getY(j);
   }
   for(let j=0;j<(geo.index?.count??g.position.count);j++)ix[b++]=start+(geo.index?geo.index.getX(j):j);
   o.removeFromParent();old.add(geo);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(p,3));geo.setAttribute('normal',new T.BufferAttribute(nn,3));
  geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setIndex(new T.BufferAttribute(ix,1));
  root.add(new T.Mesh(geo,material));
 }
 for(const g of old)g.dispose();
}
function plasma(T,q,low){
 const g=new T.Group(),r=randomSky(q.address),a=[],b=[];
 const n=low?100:1600;
 for(let j=0;j<n;j++){
  const t=r()*Math.PI*2,u=r()*Math.PI*2,sp=4.5*r(),d=14.5+Math.cos(u)*sp;
  const h=7*Math.cos(t*2)+Math.sin(u)*sp;
  a.push(h,Math.cos(t)*d,Math.sin(t)*d);
  if(j%5)b.push(.12,.42+.45*r(),.92);else b.push(.95,.61,.27);
 }
 const cloud=new T.BufferGeometry();
 cloud.setAttribute('position',new T.Float32BufferAttribute(a,3));
 cloud.setAttribute('color',new T.Float32BufferAttribute(b,3));
 g.add(new T.Points(cloud,new T.PointsMaterial({vertexColors:true,size:low?2.1:.78,transparent:true,
  opacity:.86,depthWrite:false,blending:T.AdditiveBlending})));
 if(!low)for(let j=0;j<4;j++){
  const m=new T.MeshBasicMaterial({color:j?0x3da9e8:0xffae68,transparent:true,opacity:.37,blending:T.AdditiveBlending,depthWrite:false});
  const o=new T.Mesh(new T.TorusGeometry(6+j*3,.13,5,80,5.5),m);
  o.rotation.set(.7*j,Math.PI*.5+.34*j,-.5*j);g.add(o);
 }
 return g;
}
function icon(T,q){
 if(q.kind==='anomaly')return plasma(T,q,true);
 const g=new T.Group(),port=q.kind==='port',large=q.skin==='haven',wreck=q.kind==='wreck',ship=q.kind==='fleet';
 const hull=new T.MeshStandardMaterial({color:wreck?0x905e43:0x819398,emissive:0x14292d,metalness:.4,roughness:.6});
 const body=port?new T.CylinderGeometry(8,9,92,10).rotateZ(Math.PI/2):
  new T.BoxGeometry(wreck?19:ship?12:5,wreck?12:6,wreck?80:ship?52:16);
 g.add(new T.Mesh(body,hull));
 if(port){
  const ring=new T.Mesh(new T.TorusGeometry(large?150:46,large?11:5,5,40,large?3.9:Math.PI*2),hull);
  ring.rotation.set(-1.95,Math.PI/2,0);g.add(ring);
  if(large)g.add(new T.Mesh(new T.CylinderGeometry(8.4,8.4,296,8),hull));
 }
 const lit=new T.MeshBasicMaterial({color:q.kind==='rescue'||wreck?0xff9556:0x98efe1,toneMapped:false});
 const lamp=new T.Mesh(new T.SphereGeometry(port?3.2:1.55,5,4),lit);
 lamp.position.y=large?152:port?46:wreck?7:4;g.add(lamp);
 return g;
}
function wreckSleeve(T,o,q){
 // A salvage team brought a short pressure sleeve to the reachable flank.
 const cuff=new T.Mesh(new T.CylinderGeometry(2.35,2.77,11,24),new T.MeshStandardMaterial({color:0x5b4e43,metalness:.6,roughness:.6}));
 cuff.rotation.z=Math.PI/2;cuff.position.x=-q.endM+5.5;o.add(cuff);
 const lamp=new T.MeshBasicMaterial({color:0xff9f49,toneMapped:false});
 for(let i=0;i<2;i++){
  const ring=new T.Mesh(new T.TorusGeometry(2.25,.085,6,36),lamp);
  ring.rotation.y=Math.PI/2;ring.position.x=-q.endM+.06+i*.43;o.add(ring);
 }
}
function createHoist(T){
 const cylinder=new T.CylinderGeometry(.067,.067,1,7);
 const rope=new T.MeshStandardMaterial({color:0xe9a34b,roughness:.53,metalness:.45,emissive:0x3c2406});
 const cables=new T.InstancedMesh(cylinder,rope,10);
 cables.name='rescue-hoist';cables.frustumCulled=false;
 const a=new T.Vector3(),b=new T.Vector3(),axis=new T.Vector3(0,1,0),d=new T.Vector3();
 const local=new T.Object3D();
 function rod(index){
  d.subVectors(b,a);local.scale.y=Math.max(.001,d.length());
  local.position.lerpVectors(a,b,.5);local.quaternion.setFromUnitVectors(axis,d.normalize());
  local.updateMatrix();cables.setMatrixAt(index,local.matrix);
 }
 function update(ship,pod){
  let i=0;
  for(const z of [-2.4,2.4]){
   // The underside of the loaded UD-4L is 2.00 m above the local zero.
   // Terminate on the flat bay rails and on two rigid transverse yokes.
   for(const x of [-1,1]){
    a.set(x*1.62,2.035,Math.sign(z)*1.55-2.25).applyQuaternion(ship.quaternion).add(ship.position);
    b.set(x*1.68,2.43,z).applyQuaternion(pod.quaternion).add(pod.position);
    rod(i++);
    a.set(x*1.68,1.62,z).applyQuaternion(pod.quaternion).add(pod.position);
    rod(i++);
   }
   a.set(-1.68,2.43,z).applyQuaternion(pod.quaternion).add(pod.position);
   rod(i++);
  }
  cables.instanceMatrix.needsUpdate=true;
 }
 return {cables,update};
}
function contact(T,q,detail){
 const o=detail?q.kind==='anomaly'?plasma(T,q,false):buildOrbitalContact(T,q):icon(T,q);
 o.name='orbit-'+q.id;
 const {blink,wheel,dish=o.userData.panel}=o.userData;
 if(q.kind==='wreck'&&detail)wreckSleeve(T,o,q);
 if(detail&&q.kind!=='anomaly'){
  const keep=new Set([blink,wheel,dish]);
  for(const n of [...o.userData.eng??[],...o.userData.nozzles??[]])keep.add(n);
  rigid(T,o,keep);
  if(wheel)rigid(T,wheel);
 }
 return {o,detail,blink,wheel,dish,id:q.id};
}
export function createTrafficView(T,scene,options={}){
 const group=new T.Group();group.name='traffic-local';scene.add(group);
 const buffers=new Map(),basis=new T.Matrix4(),v=new T.Vector3(),a=new T.Vector3();
 const r=new T.Quaternion(),m=new T.Matrix4(),e=new T.Euler(0,0,0,'YXZ');
 let closed=false,where=null,room=null,roomKey=null,count=0,hoist=null,military=null;
 function clear(){
  military?.dispose();military=null;
  for(const data of buffers.values())release(data.o);
  buffers.clear();release(hoist?.cables);hoist=null;release(room?.group);room=null;roomKey=where=null;count=0;
 }
 function eye(f,cameraLocal,cameraAngles){
  const u=f.traffic,w=u.walk,k=u.axes;
  if(w.military)basis.makeBasis(k.x,k.y,k.z);
  else basis.makeBasis(a.copy(k.z).negate(),k.y,k.x);
  cameraLocal.setFromRotationMatrix(basis).multiply(r.setFromEuler(e.set(w.pitch,Math.PI+w.yaw,0,'YXZ')));
  cameraAngles.setFromQuaternion(cameraLocal,'YXZ');
 }
 function update(f,offset,ship){
  if(closed)return;
  const u=f.traffic;
  if(!u){if(where)clear();return;}
  if(where!==u.key){clear();where=u.key;}
  const t=f.stamp,w=u.walk,k=u.axes;
  basis.makeBasis(k.x,k.y,k.z);r.setFromRotationMatrix(basis);
  if(u.fleet?.length){
   military??=createFleetView(T,group,options);
   military.update(f,offset,r);
  }else if(military){military.dispose();military=null;}
  const rows=u.contacts.slice().sort((x,y)=>Number(y.id===u.active)-Number(x.id===u.active)||x.distanceM-y.distanceM);
  const pod=u.tow!==null;
  if(pod)rows.unshift({id:'rescue',kind:'rescue',skin:'distress',distanceM:0,towed:true});
  count=Math.min(rows.length,TRAFFIC_BUDGET.rows);
  const visible=new Set();
  const budget=TRAFFIC_BUDGET.detail[f.quality]??4;
  let high=0,pulling=false;
  for(let n=0;n<count;n++){
   const q=rows[n];
   if(q.id===u.active&&w)continue;
   if(visible.has(q.id))continue;
   visible.add(q.id);
   let data=buffers.get(q.id);
   const closer=q.distanceM<(q.kind==='port'?2100:680)*(data?.detail?1.25:1);
   const detail=(q.id===u.active||closer||q.towed)&&high<budget;
   if(detail)high++;
   if(!data||detail!==data.detail){
    release(data?.o);data=contact(T,q,!!detail);buffers.set(q.id,data);group.add(data.o);
   }
   const o=data.o;
   if(q.towed){
    o.position.copy(ship.position).add(v.set(0,-5.7,-2.25).applyQuaternion(ship.quaternion));
    o.quaternion.copy(ship.quaternion);
   }else{
    o.position.copy(q.vector).sub(offset);o.quaternion.copy(r);
    if(q.velocity&&Math.hypot(q.velocity.x,q.velocity.y,q.velocity.z)>.1){
     const n=q.velocity;
     o.rotateY(Math.atan2(n.x,n.z));o.rotateX(-Math.atan2(n.y,Math.hypot(n.x,n.z)));
    }
    if(q.kind==='rescue'&&u.status?.phase==='recoverPod'){
     const x=u.status.elapsed/u.status.durationS,p=x*x*(3-2*x);
     // Descend clear of the nose before hauling the pod into its cradle.
     o.position.lerp(a.copy(ship.position).add(v.set(0,-5.7,-2.25).applyQuaternion(ship.quaternion)),p);
     o.position.add(v.set(0,-5*Math.sin(Math.PI*p),0).applyQuaternion(ship.quaternion));
     o.quaternion.slerp(ship.quaternion,p);
    }
   }
   if(q.kind==='rescue'&&(q.towed||u.status?.phase==='recoverPod')){
    pulling=true;
    if(!hoist){hoist=createHoist(T);group.add(hoist.cables);}
    hoist.update(ship,o);
   }
   if(data.wheel)data.wheel.rotation.x=t*.043%(Math.PI*2);
   if(data.blink)data.blink.visible=!q.done&&Math.sin(6*t)>.1;
   if(data.dish)data.dish.rotation.y=q.done?0:.7*Math.sin(t*.23);
   if(q.kind==='anomaly')o.rotateX(t*.09%(Math.PI*2));
  }
  if(!pulling&&hoist){release(hoist.cables);hoist=null;}
  for(const [id,d] of buffers)if(!visible.has(id)){release(d.o);buffers.delete(id);}
  const lang=options.lang?.()??'fr',key=w&&!w.military?u.key+'/'+u.active+'/'+lang:null;
  if(roomKey!==key){
   release(room?.group);room=null;roomKey=key;
   if(key){
    room=makeTrafficRoom(T,u.contacts.find(q=>q.id===u.active),lang);
    group.add(room.group);
   }
  }
  if(room){
   const q=u.contacts.find(x=>x.id===u.active);
   room.group.position.copy(q.vector).sub(offset).add(v.copy(walkOrigin(q)).sub(q.pos).applyQuaternion(r));
   m.makeBasis(a.copy(k.z).negate(),k.y,k.x);
   room.group.quaternion.setFromRotationMatrix(m);
   room.update(w,t);
  }
 }
 return {group,eye,update,get room(){return room;},stats:()=>({resident:buffers.size,
  detail:[...buffers.values()].filter(q=>q.detail).length,area:where,room:roomKey,closed,...(military?{fleet:military.stats()}:{})}),
  dispose(){if(!closed){clear();group.removeFromParent();closed=true;}}};
}
