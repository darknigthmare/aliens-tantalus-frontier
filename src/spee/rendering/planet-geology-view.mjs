import {makeYardSet} from './motor-forms.mjs';
import {surfacePatch,galleryView,repeated} from './planet-gallery-view.mjs';
import {grazer} from './planet-grazers.mjs';
import {createEffectBatch,SHAPE as S} from './effect-batch.mjs';
import {duration} from '../game/planet-earthworks.mjs';
import {rockColors} from '../game/planet-scatter.mjs';
const {sin,cos,PI}=Math;
function station(K,group,work,row){
 const {node,metal,box,cyl,rod,stencil}=K;
 const rig=node(group,'field-receiver',work.x,work.y,work.z);
 const iron=metal(0x474e51,.53,.42),dark=metal(0x1d2121),orange=metal(0xb96423);
 const powered=metal(0x59aba7,.5,.21,0x52ead2,1.08),off=metal(0x3f4649),steel=metal(0xb8babc,.47,.69);
 box(rig,dark,1.25,.126,1.25,0,.048,0);
 const spindle=node(rig,'receiver-mast',0,1.934,0),lamps=[];
 cyl(rig,iron,.144,1.69,0,1.12,0);
 box(rig,iron,.346,.215,.39,0,1.48,0);
 cyl(rig,steel,.26,.081,0,1.74,0);
 for(const side of [-1,1]){
  box(spindle,orange,.227,.232,.321,side*.294,.06,0);
  if(side>0)box(spindle,dark,.91,.048,.314,0,.189,0);
  box(rig,orange,.44,.74,.57,.317*side,.507,0);
  cyl(rig,steel,.101,.72,.437*side,.539,.412*side);
  box(rig,dark,.61,.27,.078,0,.581,.298*side);
  lamps.push(box(rig,powered,.531,.069,.081,0,.504,.298*side));
  stencil(rig,'P-06',.37,.094,0,.651,side*.34,side===1?0:PI);
  for(const z of [-1,1]){
   rod(rig,steel,[side*.49,.076,z*.496],[0,1.55,0],.039);
   box(rig,orange,.198,.121,.198,side*.529,.15,z*.529);
  }
  lamps.push(box(spindle,powered,.09,.118,.324,side*.294,.065,0));
 }
 return time=>{
  spindle.rotation.y=row.air>0?time*1.04:0;
  for(const led of lamps)led.material=row.air>0?powered:off;
 };
}
function deltaView(T,parent,g){
 const K=makeYardSet(T),group=K.node(parent,'terrain-works');
 const detail=[];
 for(const a of g.changes){
  const item=K.node(group,'plot-'+a.id);
  surfacePatch(K,item,a.patch,a.mineral);
  const border=[];
  for(let i=0;i<4;i++)for(let j=0;j<14;j++){
   const k=j*.185-1.19,sign=i%2?1:-1,x=a.x+(i<2?k:sign*1.301),z=a.z+(i<2?sign*1.301:k);
   border.push([x,a.patch.floor(x,z)+.02,z,.181,.027,.059,j%2?0x2a2926:0xd19a48,i<2?0:PI/2]);
  }
  repeated(K,item,K.unit,K.metal(0xffffff,.74,.19),border,'work-limit');
  if(a.collider){
   const run=station(K,item,a,g.row(a.id));detail.push({a,item,run});
  }else{
   const material=K.metal(rockColors[a.mineral][2],.57,.14);
   for(let i=0;i<6;i++){
    const x=a.x+.427*cos(i*4.53),z=a.z+.432*sin(i*4.53),y=a.patch.floor(x,z);
    K.box(item,material,.141,.064,.186,x,y+.012,z,.51,i,.04);
   }
   detail.push({a,item});
  }
 }
 return {id:g.revision,update(q,time){
  for(const {a,item,run} of detail){
   item.visible=Math.hypot(a.x-q.x,a.z-q.z)<220;
   if(item.visible)run?.(time);
  }
 },dispose(){group.removeFromParent();K.drop();}};
}
export function createGeologyView(K,parent,site,contact){
 const geo=site.geology,g=geo?.plan;
 if(!g?.live)return null;
 const {node,T,keep,mesh}=K,root=node(parent,'geology'),s=site.state;
 const suites=g.rooms.map(q=>{
  const b=geo.region(q);return galleryView(K,root,site,q,b.dominant,b.growth>.25);
 });
 const animals=(geo.herd?.members??[]).map(a=>grazer(K,root,site,a,contact));
 const guide=mesh(root,keep(new T.OctahedronGeometry(.169)),keep(new T.MeshBasicMaterial({color:0x9fe5dc,toneMapped:false})));
 guide.name='survey-guide';
 const local=new T.PointLight(0xffedc4,0,14,2);local.name='gallery-lamp';root.add(local);
 const batch=createEffectBatch(T,30),up=new T.Vector3(0,1,0),v=new T.Vector3();
 batch.mesh.name='dig-particles';root.add(batch.mesh);
 let deltas=null;
 function update(f){
  const actor=s.role==='marine'?s.player:s.role==='apc'?s.apc:s.main;
  const t=s.time,state=s.geology;
  for(const fn of suites)fn(actor);
  for(const fn of animals)fn(actor,t);
  if(g.revision!==deltas?.id){deltas?.dispose();deltas=deltaView(T,root,g);}
  deltas.update(actor,t);
  const a=g.contains(actor.x,actor.z);
  local.intensity=0;
  if(a){
   const u=actor.z-a.z;
   const built=a.kind==='ruin';
   local.color.setHex(built?0xb7e1fb:0xffe6c6);
   local.intensity=Math.max(0,Math.min(1,(u+12)/8))*(built&&state.powered?22:17);
   local.position.set(a.x,a.y+2.831,a.z+Math.min(10,Math.max(-2,u+1)));
  }
  batch.begin();guide.visible=false;
  if(state.target){
   const q=geo.read(actor),b=q.step;
   if(b){
    const rising=b.part==='entrance'||b.part==='hall'||b.part==='arch';
    const y=b.y+(rising?1.39:q.stage==='built'?2.37:q.target==='drill'?1.11:1.88);
    guide.position.set(b.x,y+(f.calm?0:sin(t*2.7)*.109),b.z);
    const scale=Math.min(5,.59+b.distance*.022);
    guide.visible=b.distance>2.61&&b.distance<166;guide.scale.setScalar(scale);guide.rotation.y=t*.69;
    if(b.distance<12){
     v.set(b.x,b.y+.065,b.z);batch.draw(S.ring,v,up,rising?.72:.83,0x7de6cc,.63);
    }
    if(q.working){
     const u=1-q.working.left/duration[q.working.action],deep=q.working.action==='geologyExtract';
     v.set(b.x,b.y+1.4*u+.14,b.z);
     batch.draw(S.ring,v,up,.49+.41*u,deep?0xf9bd6c:0x6eedcd,.79);
     if(!f.calm&&deep)for(let i=0;i<9;i++){
      const phase=(u*4+i*.109)%1;
      v.set(b.x+phase*cos(i*4.65),b.y+Math.sin(phase*PI)*.6,b.z+phase*sin(i*4.65));
      batch.draw(S.vapour,v,null,.16+.31*phase,0xc0ad8e,.47*(1-phase),i,t,phase);
     }
    }
   }
  }
  batch.end();
 }
 return {update,dispose(){batch.dispose();deltas?.dispose();local.dispose();root.removeFromParent();}};
}
