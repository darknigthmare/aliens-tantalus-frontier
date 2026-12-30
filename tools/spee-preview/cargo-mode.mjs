// Browser bridge: one persistent M577, the accepted cargo kernel, and the actual scene vehicles.
import {createDropshipCargoView} from '../../src/spee/rendering/dropship-cargo-view.mjs';
import {createDevicesView} from '../../src/spee/rendering/devices-view.mjs';
import {aimedFixture,createHold} from '../../src/spee/game/aboard.mjs';
import {rayDistance} from '../../src/spee/game/site.mjs';
import {HANGAR_C} from '../../src/spee/game/aboard-plan.mjs';
import {cargoPartBounds,cargoWorldPose} from '../../src/spee/game/dropship-cargo.mjs';
import {ENEMIES} from '../../src/spee/game/field-sim.mjs';

export function createCargoMode({T,G,FIG,scene,L,persist=()=>{},audio,say}){
 let site=null,walker=null,op=null,model=null,devices=null,panel=null,ownApc=null,kind=null,focused=false,saveTime=0,previousPhase=null,hold=createHold();
 const kernel=()=>G.career?.apcCargo,state=()=>kernel()?.state,removeBoxes=(s,owner)=>{if(s?.boxes)for(let i=s.boxes.length;i--;)if(s.boxes[i].owner===owner)s.boxes.splice(i,1);};
 const phrase=key=>{const id='cg_'+key,text=L(id);return text===id?L('cg_blocked'):text;};
 const overlap=(a,b)=>[0,1,2].every(k=>a.min[k]<b.max[k]-1e-5&&a.max[k]>b.min[k]+1e-5);
 function ground(x,z){const b=site?.bounds;if(!b||x<b.minX||x>b.maxX||z<b.minZ||z>b.maxZ)return undefined;if(site.indoor&&site.rooms?.length&&!site.rooms.some(r=>Math.abs(x-r.x)<=5&&Math.abs(z-r.z)<=5))return undefined;const y=site.ground(x,z);return Number.isFinite(y)?y:undefined;}
 function actors(){
  const list=op?[op.player,...op.mates,...op.civilians,...op.enemies]:walker?[walker.player,...walker.npcs]:[];
  return list.filter(p=>p&&(p.hp??1)>0&&(p.health??1)>0&&!p.dead&&!p.hidden&&!p.safe&&!p.aboard&&!p.vehicle).map(p=>{const h=ENEMIES[p.kind]?.height??(p.crouch?1.15:1.8),r=p.kind==='queen'?1.3:p.kind==='praetorian'?.8:.4,y=p.y??ground(p.x,p.z)??0;return{min:[p.x-r,y,p.z-r],max:[p.x+r,y+h,p.z+r]};});
 }
 function check(q){
  if(!site||!model)return{clear:false,reason:'site'};
  const fixed=site.boxes.filter(b=>b.owner!=='cargo-apc'&&!String(b.id).startsWith('cargo-apc:')&&!String(b.id).startsWith('hangar:m577:')&&!String(b.id).startsWith('hangar:ud4l:'));
  for(const d of site.doors??[])if(d.open<.5){const [x,z]=d.axis==='x'?[.12,d.width/2]:[d.width/2,.12];fixed.push({min:[d.x-x,0,d.z-z],max:[d.x+x,2.5,d.z+z]});}
  if(q.sweep.some(a=>fixed.some(b=>overlap(a,b))))return{clear:false,reason:'obstacle'};
  const bodies=actors();if(q.sweep.some(a=>bodies.some(b=>overlap(a,b))))return{clear:false,reason:'actor'};
  return{clear:true,supports:model.supportCheck({...q,anchor:q.to.anchor},ground)};
 }
 function syncVehicle(){
  const s=state();if(!op?.vehicle||!s)return;
  if(s.phase==='deployed'){if(op.vehicle.phase!=='deployed')Object.assign(op.vehicle,kernel().fieldVehicle(),{speed:0,steer:0});op.vehicle.transportLocked=false;op.vehicle.cargoSecured=false;kernel().updateVehicle(op.vehicle,op.site.id);op.syncM577Cargo?.();}
  else{Object.assign(op.vehicle,kernel().fieldVehicle(),{speed:0,steer:0});if(op.player.vehicle)Object.assign(op.player,{x:op.vehicle.x,y:op.vehicle.y,z:op.vehicle.z});op.syncM577Cargo?.();}
 }
 function save(){syncVehicle();if(op?.checkpoint)G.career.recordCheckpoint?.(op.checkpoint());persist();saveTime=0;}
 function physicalPanel(s,p){
  if(!p)return null;const fx={id:'apc-cargo-panel',kind:'lever',act:['apcCargo'],hold:.15,free:true,r:.33,reach:2.7,index:'cargo',value:'cargo',state:()=>state()?.locked?'done':'next',...p};
  if(!s.boxes.some(b=>b.owner==='cargo-console'))s.boxes.push({id:'cargo-console',owner:'cargo-console',mat:'prop',min:[fx.x-.27,(s.ground(fx.x,fx.z)??0),fx.z-.27],max:[fx.x+.27,(s.ground(fx.x,fx.z)??0)+1.4,fx.z+.27]});return fx;
 }
 function focus(){
  const p=op?.player??walker?.player;if(!p||!panel||p.vehicle||p.loader||p.choosing||!(p.health??100))return false;
  if(!aimedFixture([panel],p))return false;const a=[p.x,(p.y??0)+1.66,p.z],d=[panel.x-a[0],panel.y-a[1],panel.z-a[2]],n=Math.hypot(...d),filtered={...site,boxes:site.boxes.filter(b=>b.owner!=='cargo-console')};return rayDistance(filtered,a,d.map(v=>v/n),n)>=n-.03;
 }
 function action(){return state()?.nextAction??null;}
 function press(){
  if(!kernel()||!model||!focus())return{ok:false,reason:'focus'};const s=state(),a=action();if(!a||kind==='hub'&&s.location!=='hangar')return{ok:false,reason:'remote'};
  const r=kernel().command(a,{check,vehicle:op?.vehicle});if(r.ok){audio?.play?.('panel',panel);save();}else{audio?.play?.('refuse',panel);say?.(null,phrase(r.reason),2.5);}return r;
 }
 function step(dt,i,{field=false}={}){
  if(!model||!kernel())return false;focused=focus();const held=Boolean(focused&&i.use),s=state();
  if(field){const done=hold.step(focused?panel:null,{held,pressed:Boolean(i.usePressed&&focused),dt});if(done)press();}
  if(s.controlled&&!held&&!s.paused){kernel().command('pause');save();}
  const before=state();if(held&&before.controlled&&!before.paused){const r=kernel().step(Math.max(.001,Math.min(.1,dt)),{check});saveTime+=dt;if(!r.ok&&r.reason!=='paused'){audio?.play?.('refuse',panel);if(!before.blocked)say?.(null,phrase(r.reason),2.5);}}
  const after=state();if(after.phase!==previousPhase||after.paused!==before.paused||saveTime>=1){save();previousPhase=after.phase;}
  syncVehicle();if(field&&focused){i.use=i.usePressed=false;i.fire=false;}return focused;
 }
 function clear(){
  model?.dispose();devices?.dispose();if(ownApc)ownApc.removeFromParent();removeBoxes(site,'cargo-console');if(kind==='hub')removeBoxes(site,'cargo-apc');site=walker=op=model=devices=panel=ownApc=kind=null;focused=false;saveTime=0;previousPhase=null;hold=createHold();
 }
 function sync(){
  if(!model||!state())return;syncVehicle();const s=state();model.update(s);
  if(kind==='hub'){removeBoxes(site,'cargo-apc');for(const b of cargoPartBounds(s.world))site.boxes.push({...b,id:'cargo-apc:'+b.id,owner:'cargo-apc',mat:'prop'});}
  devices?.update(.05,G.time??0,{aimed:focused?panel:null,use:s.securing?s.lockProgress:s.progress});
 }
 return {clear,
  prepare(s){if(s.deck!=='C'||!kernel())return;for(let i=s.boxes.length;i--;)if(String(s.boxes[i].id).startsWith('hangar:m577:'))s.boxes.splice(i,1);},
  fixtures(s){return s.deck==='C'&&kernel()&&s.cargoPanel?[physicalPanel(s,s.cargoPanel)]:[];},
  enterHub(s,w,v){
   if(s.deck!=='C'||!kernel())return;const handles=v.site?.root?.userData.hangarVehicles;if(!handles?.dropship||!handles.apc)return;
   if(state().phase==='transit')kernel().command('land',{anchor:{...HANGAR_C.ship,y:0},siteId:s.id,location:'hangar'});
   if(state().location!=='hangar'){handles.apc.visible=false;return;}
   site=s;walker=w;kind='hub';panel=w.fixtures?.find(f=>f.act?.[0]==='apcCargo')??physicalPanel(s,s.cargoPanel);model=createDropshipCargoView(T,{dropship:handles.dropship,apc:handles.apc});previousPhase=state().phase;sync();
  },
  enterField(o,v,opts={}){
   if(!opts.m577Cargo&&!opts.resume?.m577Cargo)return;const dropship=v.site?.root?.userData.arrivalDropship;if(!kernel()||!dropship||!v.apc)return;
   site=o.site;op=o;kind='field';
   if(state().phase==='transit'){dropship.updateWorldMatrix(true,false);const p=dropship.getWorldPosition(new T.Vector3()),e=new T.Euler().setFromQuaternion(dropship.getWorldQuaternion(new T.Quaternion()),'YXZ');kernel().command('land',{anchor:{x:p.x,y:p.y,z:p.z,yaw:e.y},siteId:site.id,location:'surface'});}
   model=createDropshipCargoView(T,{dropship,apc:v.apc});panel=physicalPanel(site,cargoWorldPose({x:3.8,y:1.2,z:8.5,yaw:0},state().anchor));devices=createDevicesView(T,{...site,doors:[],stations:[]},{devices:[panel]});scene.add(devices.root);previousPhase=state().phase;sync();save();
  },
  startFlight(flight,opts={}){
   if(!opts.m577Cargo||!kernel())return;if(state().phase==='secured'&&state().locked)kernel().command('depart');if(state().phase!=='transit')return;
   kind='flight';ownApc=FIG.buildApc();scene.add(ownApc);model=createDropshipCargoView(T,{dropship:flight.root,apc:ownApc});sync();persist();
  },
  hub(dt,i,w){if(kind==='hub'&&w===walker)return step(dt,i);return false;},
  field(dt,i){if(kind==='field')return step(dt,i,{field:true});return false;},sync,press,
  prompt(){if(!model||!focus())return null;const s=state();return{text:phrase(s.blocked??(s.securing?'securing':action()??s.phase)),point:{x:panel.x,y:panel.y,z:panel.z},progress:s.securing?s.lockProgress:s.controlled?s.progress:0};},
  facts(){const s=state();return{can:Boolean(s&&model&&s.nextAction),state:s?.blocked??s?.phase??'idle',why:s?.blocked,progress:s?.securing?s.lockProgress:s?.progress??0};},
  verb(){return phrase(!model?'unavailable':state()?.securing?'securing':action()??state()?.phase??'idle');},
  plate(){const s=state();return{tone:s?.blocked?'no':s?.locked?'go':'ask',top:.06,lines:[[L('cg_title'),.22,'b'],[phrase(s?.phase??'idle'),.18],[phrase(!model?'unavailable':s?.securing?'securing':action()??s?.phase??'idle'),.15,'dim']]};},
  finish(o){if(!kernel())return;if(state().phase==='deployed'&&o?.vehicle)kernel().updateVehicle(o.vehicle,o.site.id);if(state().phase==='secured'&&state().locked)kernel().command('depart');persist();}
 };
}
