// The terrain is selected before the M577's video pass. Supply exact lens
// frusta in the same tangent frame now. No second stream or extra leaf pool.
import {helmetFeed} from './camera-view.mjs';
export function createRelayViews(T){
 const frames=[],live=[];
 const world=new T.Matrix4(),local=new T.Matrix4(),q=new T.Quaternion(),m=new T.Matrix4(),aim=new T.Vector3(),e=new T.Euler();
 function lens(i,rear){
  const k=rear?4:i;
  return frames[k]??={camera:rear?new T.PerspectiveCamera(73,8/7,.13,180):new T.PerspectiveCamera(66,4/3,.12,160),
   frustum:new T.Frustum(),height:rear?224:192};
 }
 function finish(v){
  v.camera.updateMatrixWorld(true);
  m.multiplyMatrices(v.camera.projectionMatrix,v.camera.matrixWorldInverse);
  v.frustum.setFromProjectionMatrix(m);live.push(v);
 }
 return function update(f,site){
  live.length=0;
  if(!site?.state?.apc||!site.cabin||!['driver','command'].includes(f.station))return live;
  const s=site.state;
  world.set(...site.land.relative(f));
  if(f.station==='driver'){
   if(!s.apcDrive?.rear||!site.cabin.stations.driver.read().sensors)return live;
   const v=lens(4,true),a=s.apc;
   local.makeRotationFromEuler(e.set(a.pitch,a.yaw,a.roll,'YXZ')).setPosition(a.x,a.y,a.z);
   local.premultiply(world);
   v.camera.position.set(0,1.85,-3.06).applyMatrix4(local);
   v.camera.lookAt(aim.set(0,.18,-9).applyMatrix4(local));
   finish(v);
  }else{
   const source={mates:s.crew},post=site.cabin.stations.post;
   q.setFromRotationMatrix(world);
   for(let i=0;i<Math.min(4,s.crew.length);i++){
    const p=helmetFeed(source,i);
    if(!p||!post.link(s.crew[i]).video)continue;
    const v=lens(i,false);
    v.camera.position.set(...p.position);v.camera.lookAt(...p.target);
    v.camera.position.applyMatrix4(world);
    v.camera.quaternion.premultiply(q);
    finish(v);
   }
  }
  return live;
 };
}
