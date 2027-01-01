// Original burrowing and intertidal animals. Joint positions are solved
// against the same tangent floor as the Marine, even on a sloping approach.
import {POST_WILDLIFE} from '../game/planet-defence.mjs';
const {sin,cos,PI}=Math;
function joint(K,g,material,r){
 const v=new K.T.Vector3(),up=new K.T.Vector3(0,1,0);
 const limb=K.cyl(g,material,r,1,0,0,0);
 return (a,b)=>{
  v.subVectors(b,a);limb.position.lerpVectors(a,b,.5);limb.scale.y=v.length();
  limb.quaternion.setFromUnitVectors(up,v.normalize());
 };
}
function leg(K,g,crab,side,i,skin){
 const {T,ball}=K;
 const shoulder=new T.Vector3(),knee=new T.Vector3(),foot=new T.Vector3();
 const upper=joint(K,g,skin.edge,.051),lower=joint(K,g,skin.dark,.034);
 const knuckle=ball(g,skin.shell,.088,.09,.11,0,0,0),tip=ball(g,skin.tip,.041,.045,.086,0,0,0);
 const shift=(i+(side>0?1:0))*PI;
 const offset=(i-(crab?1.5:1))*(crab?.29:.46);
 return (e,floor,phase,gait,y,fall)=>{
  const turn=phase+shift,lift=Math.max(0,sin(turn))*gait;
  const x=side*((crab?.806:.636)-fall*.29+sin(turn)*gait*.041);
  const z=offset*1.17-.173*cos(turn)*gait;
  const wx=e.x+x*cos(e.yaw)+z*sin(e.yaw),wz=e.z+z*cos(e.yaw)-x*sin(e.yaw);
  const h=Math.max(-.32,Math.min(.32,floor(wx,wz)-e.y));
  shoulder.set(side*(crab?.39:.254),y-.1,offset);
  foot.set(x,.04+h+lift*.183+fall*.11,z);
  knee.lerpVectors(shoulder,foot,.58);
  knee.y+=.36+lift*.043-fall*.19;knee.x+=side*(crab?.13:.084);
  upper(shoulder,knee);lower(knee,foot);knuckle.position.copy(knee);tip.position.copy(foot);
 };
}
export function localAnimal(K,parent,site,e,contact){
 const {node,ball,rod,metal}=K;
 const crab=e.kind==='levee_crab',height=POST_WILDLIFE[e.kind].height;
 const root=node(parent,'animal-'+e.id),torso=node(root,'carapace');
 const skin={
  shell:metal(crab?0x53675e:0x9c5635,.68,.12),edge:metal(crab?0x7d9280:0xc98650,.76,.11),
  dark:metal(crab?0x242f2d:0x462e26,.73,.11),tip:metal(crab?0xd4b26d:0xc8a27a,.65,.16)
 };
 const eye=metal(0x151815,.18,.16),mouth=node(torso,'mouth',0,-.061,crab?.47:.64);
 const shadow=contact(K,parent,site,crab?2.16:1.55,crab?1.57:2.06);
 const limbs=[],claws=[];
 if(crab){
  ball(torso,skin.dark,.54,.253,.57,0,-.081,0);
  ball(torso,skin.shell,.674,.337,.578,0,.053,-.03);
  for(let i=-2;i<=2;i++){
   const k=i*.178;
   ball(torso,skin.edge,.082,.08,.431-Math.abs(k)*.32,k,.31-Math.abs(k)*.54,-.04,.25,k*.29,0);
  }
 }else{
  ball(torso,skin.dark,.322,.24,.714,0,-.058,-.04);
  for(let i=0;i<5;i++){
   const r=.36-Math.abs(i-2)*.036;
   ball(torso,i%2?skin.edge:skin.shell,r,.252,.31,0,.047-Math.abs(i-2)*.024,.43-i*.268,-.24,0,0);
  }
  ball(torso,skin.dark,.254,.198,.221,0,-.034,.594);
 }
 for(const s of [-1,1]){
  const arm=node(mouth,'mandible',s*(crab?.44:.172),0,0);
  if(crab){
   rod(torso,skin.dark,[s*.22,.15,.389],[s*.269,.446,.423],.036);
   ball(torso,eye,.071,.085,.084,s*.269,.451,.423);
   ball(arm,skin.edge,.14,.192,.25,s*.11,-.11,.102,.41,s*.4,0);
   rod(arm,skin.tip,[s*.15,-.14,.18],[s*.01,-.21,.41],.043);
   rod(arm,skin.tip,[s*.13,-.11,.22],[s*.136,-.205,.39],.035);
  }else{
   ball(arm,skin.shell,.131,.148,.212,s*.066,-.03,.099,-.2,s*.54,0);
   rod(arm,skin.tip,[s*.12,-.055,.15],[-s*.075,-.15,.33],.048);
   for(let i=0;i<3;i++)rod(torso,skin.tip,[s*.23,-.032,.57-i*.091],[s*(.45+i*.034),.148,.73-i*.083],.018);
  }
  claws.push({arm,s});
  for(let i=0;i<(crab?4:3);i++)limbs.push(leg(K,root,crab,s,i,skin));
 }
 function update(a,eye){
  const age=a.elapsed-e.wake,down=e.hp<=0;
  const visible=!e.hidden&&Math.hypot(eye.x-e.x,eye.z-e.z)<141&&(!down||site.field.time-e.diedAt<9);
  root.visible=visible;shadow(e,visible);if(!visible)return;
  const phase=e.stride??0,gait=down?0:Math.min(1,e.moving/2),fall=down?Math.min(1,(site.field.time-e.diedAt)*3.2):0;
  const bite=down?0:sin(PI*Math.min(1,e.attack/.62));
  const hurt=down?0:Math.max(0,1-(site.field.time-(e.hurtAt??-1))/.29);
  const rise=Math.min(1,Math.max(0,age/.34));
  const y=height*(.516-fall*.309)+sin(phase*2)*.028*gait+.023*sin(age*2.7)-bite*.078;
  root.position.set(e.x,e.y-(1-rise)*height,e.z);root.rotation.y=e.yaw;
  torso.position.set(0,y,-.066*hurt+.128*bite);
  torso.rotation.set(.073*sin(phase)*gait-.185*bite-.127*hurt,0,.049*cos(phase)*gait+.49*fall);
  for(const {arm,s} of claws)arm.rotation.y=s*(.038*sin(age*3)+.26-.62*bite-.38*fall);
  for(const solve of limbs)solve(e,site.land.ground,phase,gait,y,fall);
 }
 return {root,update};
}
