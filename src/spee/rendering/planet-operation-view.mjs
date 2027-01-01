// Temporary cargo, thermal valve, relay and personnel, all in metres.
import {makeYardSet} from './motor-forms.mjs';
import {createEffectBatch,SHAPE as S} from './effect-batch.mjs';
import {buildHuman,animateHuman,initFigures} from './figures.mjs';
import {VACUUM_LOOK} from '../game/wardrobe.mjs';
import {at} from '../game/patrol-chart.mjs';
import {aperture,compartments} from '../game/patrol-surface.mjs';
import {POST_WORK} from '../game/planet-dispatch.mjs';
import {localAnimal} from './planet-fauna.mjs';
const half=Math.PI/2;
function kit(K){
 const m=K.metal;
 return {dark:m(0x252c2e),black:m(0x161b1f),shell:m(0x737961),rubber:m(0x323837,.9,.09),white:m(0xe4ddbb),
  steel:m(0x94a29f,.42,.71),trim:m(0xde7a29,.73,.19),bright:m(0xd59f31,.45,.17,0xf79d18,1.14),
  red:m(0xa73529,.64,.2,0xed3f19,.85),blue:m(0x394857),good:m(0x43c599,.55,.23,0x24eeac,1.07)};
}
function caseModel(K,parent,m){
 const {node,box,rod,stencil}=K;
 const g=node(parent,'post-case');
 box(g,m.black,.49,.28,.325,0,.172,0);
 box(g,m.trim,.452,.236,.34,0,.173,0);
 box(g,m.steel,.478,.045,.36,0,.319,0);
 box(g,m.dark,.48,.034,.357,0,.05,0);
 box(g,m.black,.256,.004,.079,0,.344,.105);
 for(let i=0;i<5;i++)box(g,i===4?m.good:m.steel,.027,.005,.028,(i-2)*.047,.346,.105);
 for(const side of [-1,1]){
  box(g,m.rubber,.062,.36,.359,side*.206,.184,0);
  box(g,m.steel,.055,.07,.372,side*.157,.303,0);
  box(g,m.bright,.062,.021,.365,side*.206,.109,0);
  rod(g,m.black,[side*.087,.336,0],[side*.087,.406,0],.014);
 }
 rod(g,m.black,[-.087,.406,0],[.087,.406,0],.016);
 box(g,m.black,.279,.122,.347,0,.173,0);
 for(const side of [-1,1])stencil(g,'S6   02',.24,.058,0,.172,side*.175,side>0?0:Math.PI);
 return g;
}
function carriage(K,eye,m){
 const {node,box,rod}=K,o=node(eye,'case-first-person');
 const g=caseModel(K,o,m);g.rotation.x=.027;
 for(const side of [-1,1]){
  rod(o,m.shell,[side*.239,.049,.389],[side*.248,.148,.156],.052);
  box(o,m.rubber,.077,.089,.129,side*.24,.155,.135,.145,0,-.041*side);
  box(o,m.dark,.058,.056,.091,side*.193,.206,.183,0,.09*side,.44*side);
  for(let i=0;i<4;i++)box(o,m.rubber,.025,.048,.048,side*.246,.19,.145-i*.044);
 }
 return o;
}
function relay(K,g,m){
 const {node,box,cyl,rod,stencil}=K;
 box(g,m.dark,.76,.14,.67,0,.096,0);
 box(g,m.blue,.66,.784,.57,0,.552,0);
 for(const side of [-1,1]){
  box(g,m.trim,.098,.886,.627,side*.312,.564,0);
  for(let i=0;i<8;i++)box(g,m.steel,.06,.021,.33,side*.37,.38+i*.048,0);
  cyl(g,m.steel,.023,.8,side*.264,1.221,.015);
  cyl(g,m.dark,.014,.61,side*.264,1.85,.015);
  rod(g,m.steel,[side*.26,1.58,0],[side*.05,1.37,0],.012);
  box(g,m.dark,.483,.57,.036,0,.634,.276*side);
  stencil(g,'OPHIR   /   TX',.365,.068,0,.844,.299*side,side===1?0:Math.PI);
 }
 const bands=[];
 for(let i=0;i<5;i++)bands.push(box(g,m.good,.061,.14,.61,(i-2)*.082,.646,0));
 for(let i=0;i<4;i++)box(g,m.steel,.335,.014,.613,0,.411+i*.028,0);
 cyl(g,m.steel,.123,.23,0,1.004,0);
 const dish=node(g,'dish',0,1.283,0);
 cyl(dish,m.white,.185,.054,0,0,0,half+.28);
 rod(dish,m.dark,[0,0,0],[0,.06,.2],.013);
 box(dish,m.dark,.059,.059,.054,0,.06,.2);
 const beacon=cyl(g,m.bright,.042,.08,.264,2.184,.015);
 return (a,time)=>{
  for(let i=0;i<bands.length;i++)bands[i].material=i<a.hp/20?(a.hp>36?m.good:m.bright):m.red;
  dish.rotation.y=time*.67;beacon.material=time%1<.52?m.bright:m.trim;
 };
}
function valve(K,g,m){
 const {node,box,cyl,rod,mesh,keep,T}=K;
 box(g,m.dark,.76,.135,.68,0,.097,0);
 for(const s of [-1,1]){
  cyl(g,m.steel,.129,.905,s*.242,.514,0);
  cyl(g,m.trim,.143,.087,s*.242,.723,0);
  cyl(g,m.black,.148,.078,s*.242,.187,0);
  box(g,m.steel,.024,.401,.024,0,1.23,s*.145);
 }
 cyl(g,m.blue,.155,.707,0,.954,0,0,0,half);
 cyl(g,m.steel,.063,.361,0,1.213,0);
 const wheel=node(g,'pressure-wheel',0,1.366,0);
 mesh(wheel,keep(new T.TorusGeometry(.24,.029,9,24)),m.red,0,0,0,half);
 for(let i=0;i<3;i++)rod(wheel,m.trim,[0,0,0],[.24*Math.sin(i*2.094),0,.24*Math.cos(i*2.094)],.014);
 const led=box(g,m.red,.151,.062,.062,0,1.04,-.137);
 return a=>{
  const closed=a.stage==='seal';
  wheel.rotation.y=closed?4:a.work?4*(1-a.work.left/POST_WORK.postIsolate.duration):0;
  led.material=closed?m.good:m.red;
 };
}
function transit(site,a){
 const w=a.work,b=a.subject;
 if(!w?.unit)return b;
 const v=site.state[w.unit],model=w.unit==='main'?site.ship:site.apc;
 const edge=aperture(model),inside=at(v,edge.x*.34,compartments(model).deck,edge.z);
 const out=w.action==='postUnload';
 const t=Math.max(0,Math.min(1,1-w.left/POST_WORK[w.action].duration)),u=out?1-t:t,k=u*u*(3-2*u);
 const from=out?site.motors.door('apc'):b;
 const lerp=key=>from[key]+(inside[key]-from[key])*k;
 return {x:lerp('x'),y:lerp('y'),z:lerp('z'),yaw:v.yaw+(out?-1:1)*half};
}
function session(T,parent,site,a,contact,eye){
 const K=makeYardSet(T),m=kit(K),s=site.state,root=K.node(parent,'post-incident');
 const g=K.node(root,'post-'+a.task),marker=K.node(root,'post-marker');
 const carried=a.task==='recover'?carriage(K,eye,m):null;
 if(carried)caseModel(K,g,m);
 let operator=null;
 if(a.task==='evacuate'){
  initFigures(T);
  operator=buildHuman({outfit:'tech',seed:25,skin:3,hair:2,weapon:null,
   look:site.chart.site.airless?{...VACUUM_LOOK,armor:0xdb8034}:null});
  g.add(operator.root);operator.root.name='post-technician';
 }
 const indicator=K.keep(new T.MeshBasicMaterial({color:0xffc362,toneMapped:false}));
 K.mesh(marker,K.keep(new T.OctahedronGeometry(.098)),indicator);
 const radio=a.task==='defend'?relay(K,g,m):a.task==='seal'?valve(K,g,m):null;
 const shadow=contact(K,root,site,1.34,1.16);
 const actors=a.foes.map(e=>localAnimal(K,root,site,e,contact));
 const batch=createEffectBatch(T,30),up=new T.Vector3(0,1,0),point=new T.Vector3();root.add(batch.mesh);
 function update(dt,calm){
  const time=s.time,pos=transit(site,a);
  const docked=a.stage==='transit',held=a.stage==='held',loading=a.work?.unit;
  const observer=s.role==='ship'?s.main:s.role==='apc'?s.apc:s.player;
  const d=Math.hypot(pos.x-observer.x,pos.z-observer.z);
  g.visible=d<175&&(!docked&&!held||!!loading);
  g.position.set(pos.x,pos.y+.032,pos.z);g.rotation.y=pos.yaw;
  shadow(pos,g.visible&&!loading&&d<38);
  if(carried){
   carried.visible=held&&!loading;
   if(held){
    const rifle=eye.getObjectByName('player-held');if(rifle)rifle.visible=false;
    const stride=calm?0:Math.min(1,s.player.moving);
    carried.position.set(stride*Math.sin(time*5.7)*.006,-.469+stride*Math.cos(time*7)*.006,-.629);
    carried.rotation.z=stride*Math.cos(time*5.7)*.031;
   }
  }
  if(operator&&g.visible)animateHuman(operator,dt,{speed:loading?2.36:a.subject.moving,aim:0,hurt:a.hp<45});
  if(radio&&g.visible)radio(a,time);
  for(const actor of actors)actor.update(a,observer);
  const mast=a.task==='defend'?2.51:operator?2.17:a.task==='seal'?1.65:.83;
  marker.visible=g.visible&&!loading&&a.stage!=='seal'&&d>2.66;
  marker.position.set(pos.x,pos.y+mast+(calm?0:Math.sin(time*2.25)*.051),pos.z);
  marker.rotation.y=time*.492;marker.scale.setScalar(Math.min(5.5,.9+d/20));
  batch.begin();
  if(g.visible&&!loading&&a.stage!=='seal'){
   point.set(pos.x,pos.y+.061,pos.z);batch.draw(S.ring,point,up,operator?.58:.78,0xffcb71,.57);
   if(a.stage==='isolate'){
    for(let i=0;i<9;i++){
     const u=(time*1.63+i*.245)%1;
     point.set(pos.x+.22+u*.36,pos.y+.98+u*.91,pos.z+.1*u*Math.sin(i));
     batch.draw(S.vapour,point,null,.093+u*.51,0xefecdc,(1-u)*.74,i,time*.8,u);
    }
   }
  }
  for(const e of a.foes)if(!e.hidden){
   const passed=time-(e.hurtAt??-5);
   if(passed<.22){point.set(e.x,e.mid,e.z);batch.draw(S.glow,point,null,.54,0xff9643,(1-passed/.22)*.69);}
   const age=a.elapsed-e.wake;
   if(age>0&&age<.91){
    point.set(e.x,e.y+.08+age*.29,e.z);batch.draw(S.vapour,point,null,.73+age,0x967447,.79*(1-age),1,time,age);
   }
  }
  batch.end();
 }
 function dispose(){
  operator?.root.traverse(o=>{if(o.isSkinnedMesh)o.skeleton?.dispose();});
  batch.dispose();root.removeFromParent();carried?.removeFromParent();K.drop();
 }
 return {id:a.serial,update,dispose};
}
export function createOperationView(T,parent,site,contact,eye){
 if(!site.operations)return null;
 let active=null;
 return {update(dt,calm){
  const a=site.state.post.active;
  if(active&&active.id!==a?.serial){active.dispose();active=null;}
  if(a&&!active)active=session(T,parent,site,a,contact,eye);
  active?.update(dt,calm);
 },dispose(){active?.dispose();active=null;}};
}
