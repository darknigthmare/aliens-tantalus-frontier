// Physical landing site. The entire local simulation, including its particles,
// is transformed once from the original landing tangent into the current one.
import {makeYardSet,buildMotor} from './motor-forms.mjs';
import {rigApcTurrets} from './apc-turret-rig.mjs';
import {suspension} from './apc-dashboard.mjs';
import {createDropshipCargoView} from './dropship-cargo-view.mjs';
import {createGameView} from './game-view.mjs';
import {createPlanetCabinView} from './planet-cabin-view.mjs';
import {createSurfaceTeamView} from './planet-team-view.mjs';
import {createGeologyView} from './planet-geology-view.mjs';
import {createOperationView} from './planet-operation-view.mjs';
import {createFacilityView} from './planet-facilities-view.mjs';
import {createPlanetScatterView} from './planet-scatter-view.mjs';
import {createEffectBatch,SHAPE as S} from './effect-batch.mjs';
import {shared} from './surface-maps.mjs';
import {at} from '../game/patrol-chart.mjs';
import {footLight,actorShade} from './planet-shadows.mjs';

function surfaceEffects(K,parent,site){
 const {T}=K,batch=createEffectBatch(T,120),items=[],up=new T.Vector3(0,1,0),point=new T.Vector3();
 batch.mesh.name='landed-fx';parent.add(batch.mesh);
 function event(e){
  if(e.key==='mountShot'&&e.from&&e.end)items.push({...e,life:.36});
  if(e.key==='survey'&&e.action==='scan'){
   const {x,y,z}=site.field.player;items.push({...e,x,y:y+.07,z,life:.88});
  }
  if(items.length>16)items.shift();
 }
 function update(calm){
  const s=site.state;
  batch.begin();
  for(let i=items.length-1;i>=0;i--){
   const e=items[i],t=s.time-e.t,f=t/e.life;
   if(f>=1){items.splice(i,1);continue;}
   if(e.key==='survey'){
    batch.draw(S.ring,e,up,.05+f*16,0x71edcc,(1-f)*(calm?.12:.49));continue;
   }
   const k=Math.max(0,1-t/.11),roof=e.turret==='roof';
   if(k>0){
    batch.draw(S.line,e.from,e.end,roof?.032:.019,0xffc674,k*(calm?.19:.89));
    batch.draw(S.glow,e.from,null,roof?1.13:.72,0xff9a47,k*(calm?.1:.79));
   }
   if(e.hit||e.wall){
    batch.draw(S.glow,e.end,null,.31+f*.42,0xffc972,(1-f)**3);
    for(let n=0;n<6;n++){
     const a=n*2.39+e.t;
     point.set(e.end.x+f*Math.sin(a),e.end.y+Math.sin(f*Math.PI)*.52,e.end.z+f*Math.cos(a));
     batch.draw(S.glow,point,null,.042,0xffd294,(1-f)*.82);
    }
   }
  }
  const task=s.survey.work;
  if(task?.kind==='sample'){
   const a=site.scatter.resources.get(task.id);
   if(a){
    point.set(a.x,a.y+a.height*.88,a.z);
    batch.draw(S.ring,point,up,a.radius*(.85+task.time*.41),0xffbd3d,.78);
   }
  }
  batch.end();
 }
 return {event,update,dispose:batch.dispose};
}

// A soft contact shadow drapes over the actual tread surface. This pass is
// independent of optional shadow maps used for directional light.
function contact(K,root,site,width,length,light=null){
 const {T,keep}=K,n=light?6:10,d=light?8:16;
 const g=keep(new T.PlaneGeometry(width,length,n,d)),p=g.attributes.position;
 const colors=new Float32Array(p.count*4);
 for(let i=0;i<p.count;i++){
  const radius=Math.hypot(p.getX(i)*2/width,p.getY(i)*2/length);
  colors[4*i+3]=Math.min(.62,Math.max(0,1-radius)*1.44);
 }
 g.setAttribute('color',new T.BufferAttribute(colors,4));
 const m=keep(new T.MeshBasicMaterial({color:0,depthWrite:false,vertexColors:true,transparent:true,side:T.DoubleSide}));
 const shape=K.mesh(root,g,m);shape.renderOrder=1;shape.name='hold-contact';
 let ox,oz,angle,deck,projection;
 return (v,visible=true)=>{
  shape.visible=visible;
  if(!visible)return;
  const {yaw,reach}=actorShade(v,light,length);
  m.opacity=light?1-.36*reach/(reach+length):.78;
  if(ox===v.x&&oz===v.z&&angle===yaw&&projection===reach&&deck===site.land.deck.active)return;
  ox=v.x;oz=v.z;angle=yaw;projection=reach;deck=site.land.deck.active;
  const anchor={x:ox,y:v.y,z:oz,yaw};
  for(let i=0;i<p.count;i++){
   const u=i%(n+1)/n,t=Math.floor(i/(n+1))/d;
   const q=at(anchor,(u-.5)*width,0,(t-.5)*length+t*reach);
   p.setXYZ(i,q.x,site.land.ground(q.x,q.z)+.037,q.z);
  }
  p.needsUpdate=true;g.computeBoundingSphere();
 };
}
function pads(K,root,site){
 const {node,metal,cyl,box}=K,base=node(root,'landing-pads');
 const shoe=metal(0x454947),leg=metal(0x8b9086,.45,.67);
 const points=[[-2.02,6.45],[2.02,6.45],[0,-5.62]];
 const parts=points.map(()=>node(base,'pad-foot'));
 for(const [i,o] of parts.entries()){
  const [x,z]=points[i],p=at(site.state.main,x,0,z),y=site.land.sample(p.x,p.z).y;
  const h=site.land.deck.y-y;
  o.position.set(p.x,y,p.z);o.rotation.y=site.state.main.yaw;
  box(o,shoe,i===2?.99:.83,.126,i===2?3.81:1.75,0,.048,0);
  if(h>.06)cyl(o,leg,.143,h,.0,h*.5,0);
 }
 return ()=>{base.visible=site.ship.shape==='drop';};
}
function activeView(T,scene,site,frame,options){
 shared.planarMatrix.value??=new T.Matrix4();
 const K=makeYardSet(T),s=site.state;
 const root=K.node(scene,'planet-away-party'),eye=new T.PerspectiveCamera(),inv=new T.Matrix4();
 root.matrixAutoUpdate=false;root.add(eye);
 const main=buildMotor(K,site.ship,null,site.paint),apc=site.apc?buildMotor(K,site.apc,null,site.apcPaint):null;
 root.add(main.root);if(apc)root.add(apc.root);
 const stores=apc?createDropshipCargoView(T,{dropship:main.root,apc:apc.root}):null;
 const turretRig=apc?rigApcTurrets(K,apc.root,site.turret):null;
 const scatter=createPlanetScatterView(K,root,site),effects=surfaceEffects(K,root,site);
 const shadow=contact(K,root,site,8,22),under=apc?contact(K,root,site,4.52,10.6):null,feet=pads(K,root,site);
 const ambient=scene.children.find(o=>o.isHemisphereLight)??{color:new T.Color(0xd0d0e0),intensity:.35};
 const sun=scene.children.find(o=>o.isDirectionalLight);
 const stage={ambient,sun,air:{lights:[]},update(){},reflect(){},dispose(){}};
 const quality=frame.quality===0?.34:frame.quality===1?.64:1;
 const lang=typeof options.lang==='function'?options.lang:()=>options.lang??'fr';
 const offices=createFacilityView(K,root,site,lang);
 const light=new T.Vector3(),basis=new T.Matrix3(),toFrame=new T.Matrix4();
 const cast=(...args)=>contact(...args,light);
 const cabin=createPlanetCabinView(K,scene,root,site,{renderer:options.renderer,quality,lang,main,apc,stores});
 const marines=createSurfaceTeamView(K,root,site,cast,eye);
 const incidents=createOperationView(T,root,site,cast,eye);
 const geology=createGeologyView(K,root,site,cast);
 let oldTime=s.time,foot=null;
 function update(f){
  const dt=Math.max(.0001,Math.min(.1,s.time-oldTime));oldTime=s.time;root.visible=true;
  const walking=s.role==='marine'&&!site.cabin?.active,c=site.motors.liftState;
  cabin?.restore();
  // The bay and firearm rigs use local-world probes. Solve those in the
  // original frame, then hand the transformed hierarchy to the renderer.
  toFrame.set(...site.land.relative(f));
  footLight(light,f,basis.setFromMatrix4(toFrame).transpose());
  root.matrix.identity();root.updateMatrixWorld(true);
  main.update(s.main,dt,s.time,{cargo:!!c});
  if(apc){
   const loose=c.phase==='deployed';
   stores.update({...c,world:s.apc});
   if(loose)apc.update(s.apc,dt,s.time);
   suspension(apc.root,s.apc,site.chart,loose);
   turretRig.update(loose);
   apc.root.visible=!site.turret.active;
   under(s.apc,!c.locked&&!site.turret.active);
  }
  const bridge=cabin?.begin();
  feet();shadow(s.main);
  if(walking&&!foot)foot=createGameView(T,root,eye,site.field.site,{stage,quality,renderer:options.renderer,
   op:site.field,profile:site.profile,wardrobe:site.wardrobe,lang});
  for(const e of site.visuals()){
   if(e.type)foot?.event(e);
   if(e.key)effects.event(e);
  }
  eye.visible=walking;
  const camera=f.camera;
  if(foot){
   eye.aspect=camera.aspect;eye.near=camera.near;eye.far=camera.far;
   foot.update(dt,{aim:s.aim,fov:64,third:false,time:s.time,calmOn:!!f.calm,shakeOn:!f.calm,goreOn:options.gore!==false});
  }
  scatter.update(s.time,eye);offices?.update();marines?.update(dt,bridge);incidents?.update(dt,!!f.calm);geology?.update(f);effects.update(f.calm);
  root.matrix.copy(toFrame);
  if(walking){
   // f.camera remains owned by the flight controller, including its FOV,
   // zoom and floating origin. Match the firearm and optic axes to it.
   camera.updateMatrixWorld(true);
   inv.copy(root.matrix).invert().multiply(camera.matrixWorld);
   inv.decompose(eye.position,eye.quaternion,eye.scale);
   eye.fov=camera.fov;eye.updateProjectionMatrix();
  }
  root.updateMatrixWorld(true);
  cabin?.instruments(f,dt);
 }
 function dispose(){
  cabin?.dispose();
  stores?.dispose();offices?.dispose();marines?.dispose();incidents?.dispose();geology?.dispose();foot?.dispose();effects.dispose();root.removeFromParent();K.drop();
 }
 return {site,root,update,dispose,cabin,get foot(){return foot;},main,apc};
}
export function createPlanetSiteView(T,scene,options={}){
 let view=null;
 function clear(){view?.dispose();view=null;}
 function update(frame,site){
  if(view&&site!==view.site)clear();
  if(!site||!frame?.camera||site.body.id!==frame.body?.id){if(view)view.root.visible=false;return false;}
  view??=activeView(T,scene,site,frame,options);
  view.update(frame);return true;
 }
 return {update,dispose:clear,get root(){return view?.root??null;},get main(){return view?.main??null;},
  get apc(){return view?.apc??null;},get cabin(){return view?.cabin??null;},get foot(){return view?.foot??null;}};
}
