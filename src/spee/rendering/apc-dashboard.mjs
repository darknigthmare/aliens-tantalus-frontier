// M577 patrol interior. Every control is a member of the vehicle scene.
// Outside cameras never see the cockpit or their own display.
import {DRIVER_SWITCHES} from '../game/apc-driver.mjs';
import {wheelContacts} from '../game/apc-ground.mjs';
import {captureHelmetFeed,HELMET_VIDEO_FRAGMENT} from './camera-view.mjs';
import {projectMap} from './apc-command-display.mjs';
const ink='#deecda',gold='#ffd07e',green='#88f0b4',muted='#87b1a7',red='#ff825f',dark='#04110f';
const names={
 cabWalk:['Cabine','Cabin'],cabCommand:['Ordres','Orders'],ignition:['Contact','Power'],park:['Frein','Park'],low:['Courte','Low'],traction:['Grip','Grip'],lights:['Phares','Lights'],
 wash:['Laver','Wash'],rear:['Recul','Rear'],hatch:['Porte','Door'],display:['État','Status'],relief:['Relève','Relief'],nav:['Cap','Nav'],go:['Auto','Auto'],
 engine:['Moteur','Engine'],tyres:['Pneus','Tyres'],radio:['Systèmes','Systems'],hull:['Coque','Hull'],fuel:['Carb.','Fuel'],
 sensors:['Capteurs','Sensors'],glass:['Vitre','Glass'],kits:['Pièces','Spares'],wet:['Humide','Wet'],dry:['Sec','Dry'],mud:['Boue','Mud'],water:['Eau','Water'],
 rearBlind:['Recul indisponible','Rear offline'],shut:['Coupé','Off'],range:['But','Goal'],stop:['Arrêt','Stop'],scan:['Contact','Contact'],
 ahead:['Avant','Front'],back:['Arrière','Rear'],manual:['Manuel','Manual'],slip:['Patinage','Slip'],out:['Panne','Fault']
};
export const driverWord=(id,lang='fr')=>names[id]?.[+(lang==='en')]??id;
const pct=n=>Math.round(n)+' %';
const color=n=>n<25?red:n<50?gold:green;
const marker=(q,x,y,text,fg=ink,size=20,width=256,align='left')=>{
 q.fillStyle=fg;q.font='bold '+size+'px monospace';q.textAlign=align;q.fillText(String(text),x,y,width);
};
function fill(q,x,y,w,h,paint){q.fillStyle=paint;q.fillRect(x,y,w,h);}
function line(q,x,y,X,Y,paint,width=2){q.strokeStyle=paint;q.lineWidth=width;q.beginPath();q.moveTo(x,y);q.lineTo(X,Y);q.stroke();}
function start(panel,w,h){
 const q=panel.q;q.save();q.scale(panel.c.width/w,panel.c.height/h);fill(q,0,0,w,h,dark);return q;
}
function end(panel){panel.q.restore();panel.t.needsUpdate=true;}
export const switchOn=(id,r)=>({ignition:r.ignition,park:r.park,low:r.low,traction:r.tractionOn,lights:r.lights,
 wash:r.wash>0,rear:r.rear,hatch:r.doorOpen,go:r.automatic,relief:!!r.pilot})[id]??false;

// Preserve imported pivot identities. On the lift their transforms return to
// the measured cargo pose, leaving the lift kernel in charge of wheel spin.
const rest=new WeakMap();
export function suspension(root,v,chart,deployed=true){
 const measured=deployed?wheelContacts(v,chart):[];
 for(const wheel of root.userData.wheels??[]){
  if(!rest.has(wheel))rest.set(wheel,{y:wheel.position.y,order:wheel.rotation.order});
  const base=rest.get(wheel),t=measured.find(a=>a.id===wheel.name);
  wheel.position.y=base.y+(t?.travel??0);
  wheel.rotation.order=t?'YXZ':base.order;
  wheel.rotation.y=t&&wheel.name.includes('_f')?v.steer:0;
 }
}
export function sideDoor(T,{B,C,g,hull,dark,steel,pad,yl}){
 const start=g.children.length;
 // The clear opening is 1.28 m along Z, centred at .22 just like the exterior leaf.
 B(.066,1.52,1.285,hull,-1.34,1.265,.22);
 B(.042,.85,1.02,pad,-1.295,1.34,.22);
 for(const z of [-.29,.73])B(.052,1.22,.036,dark,-1.267,1.26,z);
 for(const y of [.7,1.86])B(.045,.037,1.04,steel,-1.265,y,.22);
 C(.022,.24,yl,-1.196,1.25,.62);
 for(const y of [1.13,1.37])B(.11,.032,.04,steel,-1.236,y,.62);
 for(let i=0;i<5;i++)B(.025,.025,.78,steel,-1.245,.86+i*.077,.17);
 const leaf=new T.Group();leaf.name='apc-cabin-door';
 for(const item of g.children.slice(start))leaf.add(item);
 g.add(leaf);
 for(const z of [-.449,.889])B(.11,1.5,.056,steel,-1.237,1.25,z);
 for(const y of [.59,1.95])B(.16,.05,1.48,dark,-1.22,y,.22);
 for(let i=0;i<9;i++)B(.16,.018,.062,yl,-1.2,.622,-.34+i*.14);
 return leaf;
}
function speedometer(panel,r,lang){
 const q=start(panel,360,156),t=k=>driverWord(k,lang);
 const speed=Math.round(Math.abs(r.speed)*3.6),rpm=Math.min(1,Math.abs(r.speed)/(r.low?7.5:38));
 marker(q,10,37,r.gear,r.park?gold:green,32);
 marker(q,352,28,r.automatic?'AUTO':t('manual').toUpperCase(),muted,22,121,'right');
 marker(q,59,80,String(speed).padStart(3,'0'),gold,78,156);
 marker(q,222,77,'KM/H',ink,25,79);
 for(let i=0;i<32;i++)fill(q,10+i*10.67,92,8,11,i/32<rpm?i>=28?red:green:'#193128');
 marker(q,10,138,t('hull').toUpperCase()+' '+pct(r.hp/r.max*100),color(r.hp/r.max*100),22,132);
 marker(q,350,138,t('fuel').toUpperCase()+' '+r.fuel.toFixed(1)+' L',color(r.fuel/r.tank*100),22,192,'right');
 end(panel);
}
function diagnostic(panel,r,lang){
 const q=start(panel,320,160),t=k=>driverWord(k,lang);
 marker(q,10,26,'› '+t(r.page).toUpperCase(),r.selected==='display'?gold:ink,22,170);
 marker(q,310,26,t(r.kind).toUpperCase(),r.kind==='dry'?muted:gold,21,106,'right');
 line(q,9,38,311,38,'#234b3c');
 if(r.page==='tyres'){
  r.wheels.forEach((w,i)=>{
   const x=10+i%2*157,y=71+Math.floor(i/2)*45;
   fill(q,x,y-18,16,24,color(w.condition));marker(q,x+23,y+2,Math.round(w.condition),ink,22,47);
   fill(q,x+78,y-11,62,7,'#437e62');fill(q,x+106+w.travel*114,y-17,6,19,gold);
  });
  const a=Math.round(r.grade*180/Math.PI),b=Math.round(r.camber*180/Math.PI);
  marker(q,11,151,'↗ '+a+'°   ↔ '+b+'°',ink,20);
  marker(q,310,151,pct(r.traction*100),green,20,71,'right');
 }else{
  const lines=r.page==='engine'?[[t('engine'),pct(r.engine)],['L/H',(r.burn*3600).toFixed(0)],[t('slip'),r.slip.toFixed(1)+' m/s']]:
   [[t('sensors'),r.sensors?pct(r.systems.sensors):t('out')],[t('glass'),pct(r.systems.glass)],[t('kits'),r.kits]];
  lines.forEach(([a,b],i)=>{marker(q,11,70+i*38,a,muted,22,151);marker(q,309,70+i*38,b,green,22,143,'right');});
 }
 end(panel);
}
function course(panel,r,op){
 const q=start(panel,320,280),v=op.vehicle,t=k=>driverWord(k,op.lang);
 const plot=b=>{const a=projectMap(v,b);return [160+(a.x-.5)*410,143+(a.y-.5)*410];};
 q.save();q.beginPath();q.rect(0,39,320,204);q.clip();
 for(let i=-4;i<=4;i++){line(q,160+i*42,0,160+i*42,280,'#113029');line(q,0,143+i*42,320,143+i*42,'#113029');}
 for(const b of op.site.boxes){
  const [x,,z]=b.min,[X,,Z]=b.max;if(b.mat==='bound'||x>v.x+83||X<v.x-83||z>v.z+83||Z<v.z-83)continue;
  q.fillStyle='#33614d';q.beginPath();for(const p of [{x,z},{x:X,z},{x:X,z:Z},{x,z:Z}])q.lineTo(...plot(p));q.closePath();q.fill();
 }
 if(r.sensors){
  for(const p of op.contacts){const [x,y]=plot(p);fill(q,x-3.5,y-3.5,7,7,ink);}
  for(const m of op.tracks??[])if(m.radio.online&&!m.aboard&&Math.hypot(m.x-v.x,m.z-v.z)<35){
   const [x,y]=plot(m);fill(q,x-4,y-4,8,8,green);
  }
  let x=160,y=143;
  for(const p of r.route){const [X,Y]=plot(p);line(q,x,y,X,Y,gold,3);x=X;y=Y;}
  const dx=-Math.sin(r.bearing),dy=-Math.cos(r.bearing),radius=Math.min(88,r.range*2.9);
  line(q,160,143,160+dx*radius,143+dy*radius,'#866737',2);
  q.save();q.translate(160+dx*radius,143+dy*radius);q.rotate(Math.PI*.25);
  q.strokeStyle=gold;q.lineWidth=3;q.strokeRect(-7,-7,14,14);q.restore();
  q.fillStyle=green;q.beginPath();q.moveTo(160,123);q.lineTo(170,154);q.lineTo(160,151);q.lineTo(150,154);q.fill();
 }else marker(q,160,151,t('out').toUpperCase(),red,25,250,'center');
 q.restore();
 marker(q,10,28,'› '+r.heading+'°',ink,24,106);marker(q,310,28,Math.round(r.range)+' m',gold,24,136,'right');
 const warning=r.front!==null&&r.front<8;
 marker(q,12,271,warning?t('ahead')+' '+r.front.toFixed(1)+' m':r.target[op.lang]??r.target.fr,warning?red:ink,23,294);
 end(panel);
}

function rearLegend(panel,r,lang){
 const q=panel.q,{width:w,height:h}=panel.c;q.clearRect(0,0,w,h);
 fill(q,0,0,w,33,'#02110ed1');fill(q,0,h-31,w,32,'#02110ed1');
 marker(q,10,24,driverWord('rear',lang).toUpperCase(),gold,21,w*.48);
 marker(q,w-10,24,r.back?r.back.toFixed(1)+' m':'—',r.back&&r.back<3?red:green,22,w*.47,'right');
 if(!r.sensors)marker(q,w*.5,h*.51,driverWord('rearBlind',lang),red,20,w*.94,'center');
 else{
  for(const a of [-1,1])for(let i=0;i<3;i++){
   const x=w*(.5+a*(.12+i*.055)),y=h*(.47+i*.12),c=[green,gold,red][i];
   line(q,x,y,x+a*.052*w,y+.105*h,c,3);line(q,x,y,x-a*.046*w,y,c,2);
  }
  marker(q,w*.5,h-8,Math.abs(r.speed*3.6).toFixed(1)+' KM/H',ink,21,w*.7,'center');
 }
 panel.t.needsUpdate=true;
}
function makeGlass(T,{add,keep}){
 const c=document.createElement('canvas');c.width=768;c.height=216;
 const map=keep(new T.CanvasTexture(c));map.colorSpace=T.SRGBColorSpace;
 const m=keep(new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.95}));
 const glass=add(new T.PlaneGeometry(1.15,.332),m,.29,1.72,2.351,0,Math.PI);
 glass.name='apc-windscreen';glass.renderOrder=2;
 let key='';
 return r=>{
  const k=[Math.round(r.soil*75),Math.round(r.systems.glass),Math.floor(r.wash*25)].join('/');
  if(k===key)return;
  key=k;const q=c.getContext('2d');q.clearRect(0,0,c.width,c.height);
  const smear=1-r.systems.glass/100;
  let seed=2179;
  const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<r.soil*260;i++){
   const x=rng()*768,y=rng()*216,d=2+rng()*9;
   q.fillStyle=i%3?'#3e2e2185':'#97704470';
   q.beginPath();q.ellipse(x,y,d,d*(.7+rng()*.54),0,0,Math.PI*2);q.fill();
  }
  if(r.wash>0){
   const angle=Math.PI*(.134+.73*Math.sin(Math.PI*r.wash/1.65));
   line(q,384,262,384+250*Math.cos(angle),262-250*Math.sin(angle),'#1c241e',5);
   line(q,384+97*Math.cos(angle),262-97*Math.sin(angle),384+245*Math.cos(angle),262-245*Math.sin(angle),'#07110e',10);
  }
  seed=849;
  for(let i=0;i<Math.floor(smear*7);i++){
   const x=i%2?70+rng()*170:508+rng()*188,y=22+rng()*160;
   for(let j=0;j<7;j++){
    const a=2*Math.PI*j/7+rng()*.33,r=18+rng()*43;
    line(q,x,y,x+Math.cos(a)*r,y+Math.sin(a)*r,'#e6fbffab',1.25);
   }
  }
  glass.visible=r.soil>.006||r.wash>0||smear>1/7;
  map.needsUpdate=true;
 };
}
export function createApcDashboard(T,kit){
 const {face,B,plain,keep,map,gauge,renderer,scene,quality,g}=kit;
 const buttons=new Map(),plates=[],ray=new T.Raycaster(),metal=plain(0x263230,.65,.16),rubber=plain(0x0e1816,.78,.07);
 const glass=makeGlass(T,kit);
 const control=(p,id)=>{
  p.screen.name='apc-drive-'+id;p.screen.userData.control=id;
  buttons.set(id,p.screen);plates.push(p.screen);return p;
 };
 const framed=(w,h,x,y,z,id)=>{
  B(w+.013,h+.012,.022,metal,x,y,z+.013);
  B(w+.004,h+.004,.01,rubber,x,y,z+.004);
  return control(face(w,h,x,y,z-.002,Math.PI,320),id);
 };
 const tyres=framed(.247,.127,.724,1.43,2.19,'display');
 control(map,'nav');
 for(const p of [map,gauge]){
  const o=p.screen.position,{width:w,height:h}=p.screen.geometry.parameters;
  B(w+.012,h+.012,.026,metal,o.x,o.y,o.z+.015);
 }
 const switches=[];
 function toggle(id,x,y,w=.089,h=.044){
  const panel=framed(w,h,x,y,2.158,id);switches.push({id,panel,key:''});
 }
 DRIVER_SWITCHES.slice(0,8).forEach((id,i)=>toggle(id,.804-i*.097,1.528));
 toggle('go',.162,1.464,.118,.05);
 toggle('relief',.162,1.398,.118,.05);
 const rt=renderer?keep(new T.WebGLRenderTarget(quality>.5?360:240,quality>.5?315:210,{type:T.HalfFloatType})):null;
 const cam=new T.PerspectiveCamera(73,8/7,.13,180);cam.name='apc-reversing-camera';cam.layers.enable(2);
 const mapMaterial=map.screen.material;
 const rear=keep(new T.ShaderMaterial({uniforms:{feed:{value:rt?.texture??map.t},words:{value:map.t},mode:{value:1},strength:{value:1},time:{value:0}},
  vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:HELMET_VIDEO_FRAGMENT}));
 let tick=0,lastReading=null,live=false;
 function update(op,hide,clock,useDriver){
  const r=op.drive;
  if(!r){map.screen.material=mapMaterial;live=false;return;}
  lastReading=r;glass(r);diagnostic(tyres,r,op.lang);speedometer(gauge,r,op.lang);
  for(const k of switches){
   const id=r.siteDeck&&k.id==='go'?'cabCommand':r.siteDeck&&k.id==='relief'?'cabWalk':k.id;
   k.panel.screen.userData.control=id;
   const active=switchOn(id,r),chosen=id===r.selected;
   const sig=[op.lang,chosen,active].join('/');
   if(k.key===sig)continue;
   k.key=sig;
   const q=start(k.panel,180,83);
   fill(q,0,0,180,83,chosen?'#f0c77e':active?'#214437':'#15211e');
   fill(q,10,8,160,8,active?green:chosen?'#735532':'#405650');
   marker(q,90,64,driverWord(id,op.lang).toUpperCase(),chosen?'#141c16':active?green:ink,42,158,'center');end(k.panel);
  }
  if(!r.rear||!useDriver){
   map.screen.material=mapMaterial;live=false;course(map,r,op);return;
  }
  map.screen.material=rear;rearLegend(map,r,op.lang);
  if(!r.sensors)live=false;
  if(rt&&scene&&r.sensors&&(!live||tick++%(quality>.5?2:4)===0)){
   g.updateWorldMatrix(true,false);
   cam.position.set(0,1.85,-3.06).applyMatrix4(g.matrixWorld);
   cam.lookAt(new T.Vector3(0,.18,-9).applyMatrix4(g.matrixWorld));cam.updateMatrixWorld(true);
   try{captureHelmetFeed(T,renderer,scene,cam,rt,[g,...hide],[],kit.withCameraLighting);live=true;}
   catch{live=false;}
  }
  rear.uniforms.time.value=clock%100;rear.uniforms.mode.value=live?2:1;
  rear.uniforms.strength.value=clampSignal(r.systems.sensors);
 }
 function pick(camera,x,y){
  ray.setFromCamera({x:x*2-1,y:1-y*2},camera);
  return ray.intersectObjects(plates,false)[0]?.object.userData.control??null;
 }
 return {update,pick,buttons,get liveRear(){return live;},get reading(){return lastReading;}};
}
const clampSignal=n=>Math.min(1,Math.max(0,n*.01));

export function driverLens(aspect,fov){
 const width=2*Math.atan(1.34/Math.max(.35,aspect))*180/Math.PI;
 return {wheel:true,yaw:0,pitch:-.17,fov:Math.min(139,Math.max(fov,79,width))};
}
