import {buildMany,machineReady} from './machine-models.mjs';
import {HIVE_FRAME,hiveArchY,hiveArchPlacements} from '../game/hive-layout.mjs';
// Keep the traversable mouth at the model's original size. Only the upper
// crown follows the room ceiling. Clones are owned by this site, never cached
// over the shared decoded GLB or another room height.
export function buildHiveArches(T,site,owned){
 const root=new T.Group();root.name='hive_arch';
 if(!machineReady('hive_arch')||!machineReady('hive_wall_a'))return root;
 const heights=new Map();for(const q of hiveArchPlacements(site)){if(!heights.has(q.height))heights.set(q.height,[]);heights.get(q.height).push(q);}
 for(const [height,places]of heights){
  const group=buildMany('hive_arch',places.map(q=>({x:q.x,y:q.y,z:q.z,yaw:q.yaw,s:1,sx:1,sz:1})));group.name='hive_arch:height:'+height;
  const scale=(height-HIVE_FRAME.fixedPortalTop)/(HIVE_FRAME.sourceHeight-HIVE_FRAME.fixedPortalTop);
  group.traverse(o=>{if(!o.isMesh)return;const geometry=o.geometry.clone(),p=geometry.attributes.position,n=geometry.attributes.normal;
   for(let i=0;i<p.count;i++){const y=p.getY(i);p.setY(i,hiveArchY(y,height));if(n&&y>HIVE_FRAME.fixedPortalTop){const x=n.getX(i),ny=n.getY(i)/scale,z=n.getZ(i),L=Math.hypot(x,ny,z)||1;n.setXYZ(i,x/L,ny/L,z/L);}}
   p.needsUpdate=true;if(n)n.needsUpdate=true;geometry.computeBoundingBox();geometry.computeBoundingSphere();owned.push(geometry);o.geometry=geometry;o.computeBoundingSphere?.();
  });
  group.userData.hiveHeightFit={height,fixedPortalTop:HIVE_FRAME.fixedPortalTop,sourceHeight:HIVE_FRAME.sourceHeight};root.add(group);
 }
 return root;
}
