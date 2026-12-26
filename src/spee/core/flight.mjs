// Fictional local flight model in SI units, no FTL or real spacecraft certification.
const vec=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
export function createShip(id,{mass=10000,fuel=1000,thrust=20000}={}){if(typeof id!=='string'||!id||![mass,fuel,thrust].every(Number.isFinite)||mass<=0||fuel<0||thrust<0)throw Error('Invalid ship');return {id,mass,fuel,thrust,position:[0,0,0],velocity:[0,0,0],integrity:100,mode:'free'};}
export function stepFlight(s,dt,command=[0,0,0],gravity=[0,0,0]){
 if(!Number.isFinite(dt)||dt<=0||dt>.1||!vec(command)||!vec(gravity))throw Error('Invalid flight step');if(s.mode!=='free')return s;
 const n=Math.max(1,Math.hypot(...command)),requested=Math.hypot(...command)/n*dt*.2,used=Math.min(s.fuel,requested),factor=requested?used/requested:0;
 const velocity=s.velocity.map((v,i)=>v+(gravity[i]+command[i]/n*s.thrust/s.mass*factor*s.integrity/100)*dt);
 return {...s,fuel:s.fuel-used,velocity,position:s.position.map((v,i)=>v+velocity[i]*dt)};
}
export function damageShip(s,amount){if(!Number.isFinite(amount)||amount<0)throw Error('Invalid damage');return {...s,integrity:Math.max(0,s.integrity-amount)};}
export function dock(s,port,{maxDistance=5,maxSpeed=1}={}){if(s.mode!=='free'||!vec(port.position)||!vec(port.velocity)||typeof port.id!=='string'||!port.id||!Number.isFinite(maxDistance)||maxDistance<0||!Number.isFinite(maxSpeed)||maxSpeed<0)throw Error('Invalid docking');if(Math.hypot(...s.position.map((v,i)=>v-port.position[i]))>maxDistance||Math.hypot(...s.velocity.map((v,i)=>v-port.velocity[i]))>maxSpeed)throw Error('Docking conditions unmet');return {...s,mode:'docked',portId:port.id,position:[...port.position],velocity:[...port.velocity]};}
export function undock(s){if(s.mode!=='docked')throw Error('Not docked');const {portId,...rest}=s;return {...rest,mode:'free'};}
