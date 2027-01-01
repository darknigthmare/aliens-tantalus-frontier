// Original quiet grazers. Each knee follows a two-segment leg, with the
// planted foot sampled on the same ramp or rock as the moving body.
import {repeated} from './planet-gallery-view.mjs';
function leg(K,g,skin,hoof,side,front){
 const {T,cyl,ball}=K,up=new T.Vector3(0,1,0),dv=new T.Vector3();
 const hip=new T.Vector3(),knee=new T.Vector3(),foot=new T.Vector3();
 function joint(r){
  const bone=cyl(g,skin,r,1,0,0,0);
  return (a,b)=>{
   dv.subVectors(b,a);bone.position.lerpVectors(a,b,.5);bone.scale.y=dv.length();
   bone.quaternion.setFromUnitVectors(up,dv.normalize());
  };
 }
 const thigh=joint(.096),calf=joint(.069),ankle=ball(g,hoof,.092,.073,.135,0,0,0);
 const patella=ball(g,skin,.092,.098,.102,0,0,0);
 return (m,floor,bodyHeight)=>{
  const phase=m.phase+Math.PI*(side===front?1:0),moving=Math.min(1,m.speed*1.41);
  const x=side*.311,z=front*.449-Math.cos(phase)*moving*.27;
  const rx=m.x+x*Math.cos(m.yaw)+z*Math.sin(m.yaw),rz=m.z+z*Math.cos(m.yaw)-x*Math.sin(m.yaw);
  const h=floor(rx,rz)-m.y+.08+Math.max(0,Math.sin(phase))*moving*.141;
  hip.set(x,bodyHeight-.09,front*.419);foot.set(x,h,z);
  knee.lerpVectors(hip,foot,.47);
  knee.z+=front*Math.sqrt(Math.max(.003,.39**2-.25*hip.distanceToSquared(foot)));
  ankle.position.copy(foot);patella.position.copy(knee);thigh(hip,knee);calf(knee,foot);
 };
}
export function grazer(K,root,site,m,contact){
 const {node,metal,ball,rod}=K,g=node(root,'grazer-'+m.id),back=node(g,'shell'),neck=node(back,'neck',0,.01,.58);
 const shell=metal([0x826b4b,0x554b39,0x8b7b62][m.id],.82,.14),soft=metal(0x5a4a3e,.86,.06);
 const eye=metal(0x0b1009,.31,.05),horn=metal(0xc9bd8f),dark=metal(0x242525);
 const shadow=contact(K,root,site,1.93,2.38);
 ball(back,soft,.414,.376,.78,0,-.038,0);
 const armour=[];
 for(let i=0;i<6;i++)armour.push([0,.086+(i<4?.1:.019),(i-2.5)*.212,.431,.265,.263,
  i%2===0?0xc1bba4:0xf1eddc,0,.19,0]);
 repeated(K,back,K.orb,shell,armour,'plates');
 ball(neck,soft,.198,.211,.326,0,-.039,.26);
 ball(neck,shell,.219,.138,.242,0,.076,.24);
 ball(neck,dark,.161,.079,.159,0,-.073,.483);
 rod(back,soft,[0,0,-.45],[0,-.28,-.919],.049);
 const limbs=[];
 for(const a of [-1,1]){
  ball(neck,eye,.043,.039,.037,.173*a,.053,.382);
  rod(neck,horn,[.114*a,.159,.219],[.28*a,.285,.109],.039);
  for(const b of [-1,1])limbs.push(leg(K,g,soft,dark,a,b));
 }
 return (actor,time)=>{
  const distance=Math.hypot(m.x-actor.x,m.z-actor.z);
  g.visible=distance<98;shadow(m,distance<38);
  if(!g.visible)return;
  g.position.set(m.x,m.y,m.z);g.rotation.y=m.yaw;
  const y=.804+.029*Math.sin(m.phase*2)*Math.min(1,m.speed);
  back.position.y=y;back.rotation.z=Math.sin(m.phase)*.033;
  neck.rotation.x=m.fear?-.42:m.speed<.24?.96+.11*Math.cos(time*2.7):.12;
  neck.rotation.y=Math.sin(time*1.2+m.id)*.21;
  for(const move of limbs)move(m,site.land.ground,y);
 };
}
