import {createTrainingDeck,moveBody} from '../core/collision.mjs';
import {createMarine,stepMarine,cameraPose} from '../core/marine.mjs';
export function createDeckSession(snapshot=null){
 let open=false,deck=createTrainingDeck(),marine={...createMarine(),z:-5},mode='fps',pitch=0;
 if(snapshot!==null){
  const m=snapshot?.marine;
  if(!m||typeof snapshot.open!=='boolean'||!['fps','tps'].includes(snapshot.mode)||typeof m.grounded!=='boolean'||![m.x,m.y,m.z,m.vy,m.yaw].every(Number.isFinite)||Math.abs(m.x)>5.38||Math.abs(m.z)>11.38||m.y<0||m.y>1.2||Math.abs(m.vy)>20)throw Error('Invalid deck checkpoint');
  if(!Number.isFinite(snapshot.pitch??0)||Math.abs(snapshot.pitch??0)>1.4)throw Error('Invalid camera pitch');pitch=snapshot.pitch??0;
  const candidate=createTrainingDeck(snapshot.open);
  if(candidate.obstacles.some(b=>[m.x-.32,m.y,m.z-.32].every((v,i)=>v<b.max[i]-1e-8)&&[m.x+.32,m.y+1.8,m.z+.32].every((v,i)=>v>b.min[i]+1e-8)))throw Error('Checkpoint intersects obstacle');
  open=snapshot.open;mode=snapshot.mode;deck=candidate;marine={x:m.x,y:m.y,z:m.z,vy:m.vy,yaw:m.yaw,grounded:m.grounded};
 }
 return {get state(){return {marine:{...marine},open,mode,pitch};},get deck(){return createTrainingDeck(open);},toggleDoor(){if(Math.abs(marine.z)<.6)return false;open=!open;deck=createTrainingDeck(open);return true;},setMode(v){if(!['fps','tps'].includes(v))throw Error('Invalid mode');mode=v;},turn(delta){if(!Number.isFinite(delta))throw Error('Invalid turn');marine.yaw+=delta;},look(delta){if(!Number.isFinite(delta))throw Error('Invalid look');pitch=Math.max(-1.4,Math.min(1.4,pitch+delta));},step(input,dt){const next=stepMarine(marine,input,dt);const p=[marine.x,marine.y,marine.z];const result=moveBody(p,[next.x-p[0],next.y-p[1],next.z-p[2]],deck.obstacles);marine={...next,x:result.position[0],y:result.position[1],z:result.position[2],vy:result.blocked[1]?0:next.vy,grounded:result.grounded||next.grounded};return this.state;},camera(){const pose=cameraPose(marine,mode);if(mode==='fps'){pose.target=[pose.position[0]+Math.sin(marine.yaw)*Math.cos(pitch),pose.position[1]+Math.sin(pitch),pose.position[2]+Math.cos(marine.yaw)*Math.cos(pitch)];}if(mode==='tps'){const d=pose.position.map((v,i)=>v-pose.target[i]);const r=moveBody(pose.target,d,deck.obstacles,{radius:.1,height:.2});pose.position=r.position;}return pose;}};
}
