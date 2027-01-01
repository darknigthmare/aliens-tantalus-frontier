// V175. Sight range follows the simulation. The same visor cannot be
// projected into a remote feed, a floor reflection or a third-person view.
import {rng} from '../game/site.mjs';
import {createEffectBatch,SHAPE as S} from './effect-batch.mjs';
import {visorWet} from './visor-wet.mjs';

const vertex=`
varying vec2 view;
void main(){
 view=position.xy;
 gl_Position=vec4(position.xy,0.,1.);
}`;
const fragment=`
varying vec2 view;
uniform float time,rate,aspect,wet,snow,staticLevel,dust,warn,leak;
uniform vec3 tint;
${visorWet}
float grain(vec2 xy){
 vec2 p=floor(xy),q=fract(xy);
 q*=q*(3.-2.*q);
 return mix(mix(noise(p),noise(p+vec2(1.,0.)),q.x),
   mix(noise(p+vec2(0.,1.)),noise(p+1.),q.x),q.y);
}
void main(){
 vec2 v=abs(view);
 float edge=smoothstep(.47,1.18,length(view*vec2(1.,.92)));
 if(edge<.003)discard;
 vec2 p=view*vec2(aspect,1.);
 float opacity=.0;
 vec3 colour=tint;
 if(wet>.01){
  vec2 bead=drops(p*8.5+.2)+.55*drops(p*21.);
  float film=.065+.05*sin(p.x*11.+sin(p.y*6.));
  opacity+=wet*(film+.33*bead.x+.57*bead.y);
  colour*=.6+.34*sin(p.y*3.)+.8*bead.y;
 }
 if(snow>.01){
  // Finer veins extend out of the rim as the seal cools.
  vec2 h=p*vec2(21.,16.);
  float branch=grain(h)+.52*grain(h*3.3)+.21*grain(h*9.7);
  float mask=smoothstep(1.02,1.25,branch+edge*1.26+snow*.55-.68);
  opacity+=snow*mask*(.24+.52*abs(branch-.43));
  colour+=vec3(.19,.28,.36)*mask;
 }
 if(staticLevel>.01){
  float n=noise(floor(view*vec2(410.,196.))+floor(time*8.));
  float strip=noise(vec2(floor(view.y*44.),floor(time*4.)));
  opacity+=staticLevel*(.035+.17*n*n+.073*step(.91,strip));
 }
 if(dust>.01){
  float grit=grain(p*vec2(17.,76.)-vec2(time*9.,0.));
  opacity+=dust*(.076+.28*grit*grit);
 }
 if(leak>.01){
  float vapour=grain(p*4.+vec2(.1*time,.23*time));
  float plume=smoothstep(.15,.83,view.x+.32*view.y);
  opacity+=leak*plume*(.09+.38*vapour);
  colour=mix(colour,vec3(.7,.82,.89),plume*.65);
 }
 if(warn>.01){
  float band=smoothstep(.84,1.,v.x);
  opacity+=warn*band*.21;
  colour=mix(colour,vec3(.84,.24,.048),band*.88);
 }
 gl_FragColor=vec4(colour,min(.57,opacity*edge));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
const tint={acid_rain:0xa2c980,cryo_squall:0xbadceb,emp_storm:0x9cc9fb,
 silica:0xcfab87,spores:0x91acaf,abyssal_pressure:0x81d0ed,zero_g_vacuum:0x89b2cd};
const skinLayer=14;
function createVisor(T,camera,kind){
 const values={wet:0,snow:0,staticLevel:0,dust:0,warn:0,leak:0,aspect:1,time:0,rate:0};
 const u=Object.fromEntries(Object.entries(values).map(([k,value])=>[k,{value}]));
 u.tint={value:new T.Color(tint[kind])};
 const m=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:u,
   transparent:true,depthWrite:false,depthTest:false});
 const glass=new T.Mesh(new T.PlaneGeometry(2,2),m);
 glass.name='environment-visor';glass.frustumCulled=false;glass.renderOrder=18;
 const enabled=camera.layers.isEnabled(skinLayer);
 glass.layers.set(skinLayer);camera.layers.enable(skinLayer);
 glass.visible=false;
 return {
  mesh:glass,
  update(dt,e,p,third,calm){
   const wet=e.sheltered?0:kind==='acid_rain'?e.kit==='shutters'?.4:.9:kind==='spores'?.66:
    kind==='abyssal_pressure'?.36:0;
   u.wet.value+=(wet-u.wet.value)*(1-Math.exp(-dt*(wet>u.wet.value?3:.82)));
   u.snow.value=kind==='cryo_squall'?.14*(e.sheltered?0:1)+.86*(1-p.suit/100):0;
   u.staticLevel.value=e.empInterference*(calm?.35:1);
   u.dust.value=kind==='silica'&&!e.sheltered?(calm?.38:1):0;
   u.warn.value=e.warning?.87:0;
   u.leak.value=e.leak?.9:0;
   u.aspect.value=camera.aspect;
   if(!calm)u.time.value+=dt;
   u.rate.value=calm?0:Math.min(1,.41+(p.moving??0)*.35);
   glass.visible=!third&&(u.wet.value+u.snow.value+u.staticLevel.value+
    u.dust.value+u.warn.value+u.leak.value)>.02;
  },
  dispose(){
   if(!enabled)camera.layers.disable(skinLayer);
   glass.removeFromParent();glass.geometry.dispose();m.dispose();
  }
 };
}

const sat=n=>Math.min(1,Math.max(0,n)),turn=2*Math.PI;
const wrap=(v,length)=>v-length*Math.floor(v/length);
const shelterKinds=['acid_rain','spores','cryo_squall','abyssal_pressure'];

export function createFieldWeatherView(T,{op,scene,camera,quality=1,air,view}){
 const e=op?.environment;
 if(!e||e.kind==='clear')return null;
 const {kind}=e,{site,player:p}=op,root=new T.Group();
 root.name='field-weather';
 const visor=createVisor(T,camera,kind),batch=createEffectBatch(T,quality>.8?324:quality>.5?232:132);
 batch.mesh.name='field-weather-fx';root.add(visor.mesh,batch.mesh);
 const precip=view.precipitation,opacity=precip?.material.opacity,count=precip?.geometry.attributes.position.count;
 const fog=scene.fog,original=fog?.clone(),colour=air.colour.clone(),density=air.density;
 const light=new T.Color(tint[kind]),murk=light.clone().multiplyScalar(kind==='silica'?.43:.34);
 const q=new T.Vector3(),v=new T.Vector3(),up=new T.Vector3(0,1,0),eye=camera.position;
 const r=rng(site.seed+'-weather'),seeds=Array.from({length:quality>.8?92:quality>.5?63:36},
  ()=>({x:r(),y:r(),z:r(),phase:turn*r(),s:.5+r()}));
 const stations=[];
 if(!site.indoor&&shelterKinds.includes(kind)){
  for(const centre of e.stations){
   const {radius}=centre;
   for(let i=0;i<12;i++){
    const a=turn*i/12,x=centre.x+Math.sin(a)*radius,z=centre.z+Math.cos(a)*radius;
    stations.push({x,y:site.ground(x,z)+.04,z});
   }
  }
 }
 // Low hazard markers are physical lights, not a circle on the HUD.
 const guides=[];
 if(kind==='silica')for(const door of site.doors){
  if(!site.rooms.some(m=>m.open&&(door.a===m.id||door.b===m.id)))continue;
  const centre=site.rooms.find(m=>m.open&&(door.a===m.id||door.b===m.id));
  const x=door.x+.36*Math.sign(centre.x-door.x),z=door.z+.36*Math.sign(centre.z-door.z);
  for(const sign of [-1,1])guides.push({x:x+(door.axis==='z'?1.25*sign:0),y:1.04,z:z+(door.axis==='x'?1.25*sign:0)});
 }
 const poles=[...stations,...guides];
 let posts=null;
 if(poles.length){
  const geo=new T.CylinderGeometry(.026,.046,.33,5);
  const marker=new T.MeshBasicMaterial({color:0x47e8a9,toneMapped:false});
  posts=new T.InstancedMesh(geo,marker,poles.length);
  posts.name='shelter-guides';
  const matrix=new T.Matrix4();
  poles.forEach((at,i)=>posts.setMatrixAt(i,matrix.makeTranslation(at.x,at.y+.165,at.z)));
  root.add(posts);
 }
 let elapsed=0;
 function stationLights(){
  for(const at of guides){
   const d=eye.distanceTo(at);if(d>9)continue;
   q.set(at.x,at.y+.24,at.z);
   batch.draw(S.glow,q,null,.36,0x04f0a3,.57*sat((9-d)*.27));
   batch.draw(S.line,at,q,.024,0x0aeeb0,.53*sat((9-d)*.27));
  }
  for(const at of stations){
   const d=eye.distanceTo(at);if(d>e.sightRange||d>26)continue;
   const level=.76*sat((Math.min(26,e.sightRange)-d)*.19);
   q.set(at.x,at.y+.34,at.z);
   batch.draw(S.glow,q,null,.28,0x03e780,level*.67);
  }
 }
 function sparks(at,y,gain,i){
  const phase=i+elapsed;
  q.set(at.x,at.y+y,at.z).lerp(eye,.08);
  batch.draw(S.glow,q,null,.35,0x75b9ff,.59*gain);
  for(let j=0;j<4;j++){
   v.copy(q);q.x+=.16*Math.sin(phase*12+j*4.8);q.y+=.23*Math.cos(j+phase*6);q.z+=.12*Math.cos(j+phase*4.5);
   batch.draw(S.line,v,q,.014,0x98caff,gain);
  }
 }
 function storm(calm){
  if(e.kind!=='emp_storm'||!e.turretsDisrupted)return;
  const gain=calm?.18:.61;
  let j=0;
  for(const t of op.turrets)if(t.enabled&&eye.distanceTo(t)<18)sparks(t,.97,gain,++j);
  for(const a of op.enemies)if(a.kind==='joe'&&a.stun>0&&!a.hidden&&a.hp>0&&eye.distanceTo(a)<18)sparks(a,1.73,gain,++j);
  for(const a of op.devices)if(a.circuit&&a.first&&Math.hypot(a.x-p.x,a.z-p.z)<8)
   sparks({x:a.x,y:site.ground(a.x,a.z),z:a.z},1.17,gain,++j);
 }
 function nearby(calm){
  if(e.cover==='inside'||!e.tank&&kind==='zero_g_vacuum'||kind==='emp_storm')return;
  const time=elapsed,acid=kind==='acid_rain',blizzard=kind==='cryo_squall',
   silica=kind==='silica',bio=kind==='spores',wet=site.underwater;
  const size=silica?9:wet||site.zeroG?8:20,half=size*.5;
  for(let i=0;i<seeds.length;i++){
   if(calm&&i%3!==0)continue;
   const a=seeds[i],drift=(silica?7.2:blizzard?2.45:wet?.17:bio?.29:.04)*a.s;
   // Wrap the seed bank around the eye, keeping the particles anchored
   // in the world while the marine turns, strafes or boards a vehicle.
   const x=eye.x+wrap(a.x*size-eye.x+half+time*drift,size)-half;
   const z=eye.z+wrap(a.z*size-eye.z+half+time*drift*.29,size)-half;
   const d=Math.hypot(x-eye.x,z-eye.z);
   if(d<.58||d>half||e.sheltered&&d<3.6)continue;
   const fade=sat((half-d)*.61)*sat((d-.4)*1.6);
   const y=site.ground(x,z)+.04;
   if(acid){
    const t=wrap(time*.93+a.y,1);
    q.set(x,y,z);
    if(t<.47)batch.draw(S.ring,q,up,.06+t*.58,0xb7d377,.41*fade*(1-t*1.7),0,a.phase);
    q.y+=t*.5;
    batch.draw(S.vapour,q,null,(.21+t*.44)*a.s,0xabbb73,.35*fade*(1-t),a.phase,a.phase,t);
    q.y+=wrap(6*(a.x-time*.79),5.5);v.copy(q);v.x+=.09;v.y-=.53;
    batch.draw(S.streak,q,v,.022,0xd7e9a1,.47*fade);
   }else if(blizzard||silica){
    const t=wrap(a.y*3.1-time*(blizzard?.63:.05),3);
    q.set(x,y+t,z);
    if(!calm&&silica){
     v.copy(q);v.x+=.37;v.y-=.018;v.z+=.13;
     batch.draw(S.streak,q,v,.009,0xe3cdab,.43*fade);
    }else batch.draw(S.crystals,q,null,.19*a.s,blizzard?0xe5faff:0xe8cda7,.51*fade,a.phase+time,a.phase);
    if(silica&&i%3===0)batch.draw(S.vapour,q,null,a.s*1.35,
      i%2?0xa5805e:0xd9b481,.38*fade,a.phase,a.phase,time*.43);
    if(i%4===0){
     q.y=y+.2+.3*a.s;
     batch.draw(S.vapour,q,null,a.s*1.34,blizzard?0xbad1d9:0xad8a64,.45*fade,a.phase,a.phase,t);
    }
   }else if(bio){
    if(i%3!==0)continue;
    q.set(x,y+.35+.25*Math.sin(a.phase+time*.42),z);
    batch.draw(S.vapour,q,null,a.s*2.35,0x899f9d,.19*fade,a.phase,a.phase,time*.12);
   }else if(wet||site.zeroG){
    q.set(x,y+wrap(a.y*3+time*(wet?.34:.017)*a.s,3),z);
    batch.draw(wet?S.bubbles:S.crystals,q,null,(wet?.19:.105)*a.s,wet?0x9be1ec:0xcbdae7,
     (wet?.38:.5)*fade,a.phase+time*.24,a.phase);
   }
  }
  if(e.leak){
   q.set(p.x-.33*Math.cos(p.yaw),p.y+1.1,p.z+.33*Math.sin(p.yaw));
   for(let j=0;j<7;j++){
    const age=wrap(time*.85+j*.16,1);
    v.copy(q);v.y+=age*(wet?1.32:.58);v.x-=age*Math.cos(p.yaw)*.47;v.z+=age*Math.sin(p.yaw)*.47;
    batch.draw(wet?S.bubbles:S.vapour,v,null,.08+age*.16,0xc0e5ef,.5*(1-age),j,j,age);
   }
  }
 }
 function update(dt,{third=false,calm=false}={}){
  elapsed+=dt*(calm?.17:1);
  if(fog&&original){
   const ratio=sat(1-e.visibilityFactor);
   fog.near=Math.min(original.near,e.sightRange*.16);
   fog.far=Math.min(original.far,e.sightRange);
   fog.color.copy(original.color).lerp(murk,ratio*(kind==='emp_storm'?.2:.7));
   air.colour.copy(colour).lerp(murk,.32*ratio);
   air.density=density+ratio*(kind==='silica'?.078:kind==='emp_storm'?.004:.019);
  }
  if(precip){
   const n=Math.floor(count*(calm?.34:1));
   precip.geometry.setDrawRange(0,precip.isLineSegments?n-n%2:n);
   precip.material.opacity=opacity*(calm?.65:1)*(e.sheltered?.79:1);
  }
  visor.update(dt,e,p,third,calm);
  batch.begin();stationLights();storm(calm);nearby(calm);batch.end();
 }
 return {root,update,visor:visor.mesh,get count(){return batch.count;},
  get dry(){return e.cover==='shelter'||e.cover==='pad'?3.6:0;},
  dispose(){
   if(posts){posts.removeFromParent();posts.geometry.dispose();posts.material.dispose();posts.dispose();}
   visor.dispose();batch.dispose();root.removeFromParent();
   if(original&&fog===scene.fog){fog.near=original.near;fog.far=original.far;fog.color.copy(original.color);}
   if(precip){precip.geometry.setDrawRange(0,count);precip.material.opacity=opacity;}
   air.colour.copy(colour);air.density=density;
  }};
}
