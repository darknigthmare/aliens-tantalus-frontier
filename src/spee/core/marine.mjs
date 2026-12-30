// Local ENU frame: x east, y up, z north. Fixed-step kinematic prototype.
export function createMarine(){return {x:0,y:0,z:0,vy:0,grounded:true,yaw:0};}
export function stepMarine(s,input,dt,{gravity=9.80665,ground=()=>0}={}){
 if(!s||![s.x,s.y,s.z,s.vy,s.yaw,dt,gravity,input.forward,input.side].every(Number.isFinite)||dt<=0||dt>0.05||gravity<0)throw Error('Invalid marine step');
 const n=Math.max(1,Math.hypot(input.forward,input.side)),speed=input.sprint?6:3;
 const f=input.forward/n*speed,l=input.side/n*speed;
 const x=s.x+(Math.sin(s.yaw)*f+Math.cos(s.yaw)*l)*dt,z=s.z+(Math.cos(s.yaw)*f-Math.sin(s.yaw)*l)*dt;
 const floor=ground(x,z);if(!Number.isFinite(floor))throw Error('Invalid ground');
 let vy=(input.jump&&s.grounded?4.5:s.vy)-gravity*dt,y=s.y+vy*dt;
 const grounded=y<=floor;if(grounded){y=floor;vy=0;}
 return {...s,x,y,z,vy,grounded};
}
export function cameraPose(s,mode='fps'){if(!['fps','tps'].includes(mode))throw Error('Invalid camera');const eye=[s.x,s.y+1.65,s.z],forward=[Math.sin(s.yaw),0,Math.cos(s.yaw)];return {position:mode==='fps'?eye:[eye[0]-forward[0]*4,eye[1]+1,eye[2]-forward[2]*4],target:mode==='fps'?eye.map((v,i)=>v+forward[i]):eye};}
