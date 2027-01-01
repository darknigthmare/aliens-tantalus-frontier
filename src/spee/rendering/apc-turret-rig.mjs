// Split the *existing* mesh at the two M577 trunnions. Imported geometries
// and materials are shared by other instances, so never edit them in place.
import {APC_MOUNTS} from '../game/apc-turret.mjs';

export function rigApcTurrets({node,keep},body,turret){
 const rigs={};
 for(const id of ['roof','nose']){
  const base=body.userData[id==='roof'?'turret':'front'];
  if(!base)continue;
  const m=APC_MOUNTS[id],original=[...base.children];
  const cradle=node(base,'apc-'+id+'-elevation',0,m.h,m.hinge);
  const pivot=node(cradle,'apc-'+id+'-shield',0,-m.h,-m.hinge);
  const tubes=[0,1].map(n=>node(pivot,'apc-'+id+'-barrel-'+n));
  const tips=tubes.map((b,n)=>node(b,'apc-'+id+'-muzzle-'+n,n?-m.width:m.width,m.h,m.tip));
  rigs[id]={base,cradle,tubes,tips};
  for(const mesh of original){
   if(!mesh.isMesh)continue;
   const slot=mesh.userData.surface;
   if(!slot){
    // In the primitive fallback each barrel component already has its own mesh.
    if(mesh.position.z>(id==='roof'?1.1:.25))tubes[mesh.position.x<0?1:0].add(mesh);
    continue;
   }
   const shape=mesh.geometry,attrs=shape.attributes.position,index=shape.index;
   const groups=[[],[],[],[]],parents=[base,pivot,...tubes];
   if(!index||!attrs)continue;
   for(let j=0;j<index.count;j+=3){
    const a=index.getX(j),b=index.getX(j+1),c=index.getX(j+2);
    const minZ=Math.min(attrs.getZ(a),attrs.getZ(b),attrs.getZ(c));
    const maxZ=Math.max(attrs.getZ(a),attrs.getZ(b),attrs.getZ(c));
    const pos=attrs.getX(a)+attrs.getX(b)+attrs.getX(c);
    let at=0;
    if(id==='roof'){
     if(minZ>1.12)at=pos>0?2:3;
     else if(slot==='hull'&&minZ>.65)at=1;
    }else{
     const minY=Math.min(attrs.getY(a),attrs.getY(b),attrs.getY(c));
     const maxY=Math.max(attrs.getY(a),attrs.getY(b),attrs.getY(c));
     if(minZ>.19&&minY>.29&&maxY<.46)at=minZ<.215||maxZ>.54?(pos>0?2:3):1;
    }
    groups[at].push(a,b,c);
   }
   if(groups[0].length===index.count)continue;
   base.remove(mesh);
   for(const [k,part] of groups.entries()){
    if(!part.length)continue;
    const clone=mesh.clone();
    if(part.length!==index.count){
     clone.geometry=keep(shape.clone());
     clone.geometry.setIndex(part);
    }
    parents[k].add(clone);
   }
  }
 }
 return {rigs,update(deployed){
  for(const [id,g] of Object.entries(rigs)){
   const state=deployed?turret.pose(id):null;
   g.base.rotation.y=state?.yaw??0;
   g.cradle.rotation.x=-(state?.aim??0);
   for(const [i,tube] of g.tubes.entries()){
    const k=state?.barrel===i?Math.min(1,state.kick):0;
    tube.position.z=-APC_MOUNTS[id].kick*k*k;
   }
  }
 }};
}
