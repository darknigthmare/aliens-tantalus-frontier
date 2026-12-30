// Isothermal ideal-gas compartment prototype; SI, oxygen + inert gas.
const R=8.314462618,T=293.15;
export function room(id,volume,pressure=101325,oxygen=.21){if(typeof id!=='string'||!id||![volume,pressure,oxygen].every(Number.isFinite)||volume<=0||pressure<0||oxygen<0||oxygen>1)throw Error('Invalid room');const n=pressure*volume/(R*T);return {id,volume,o2:n*oxygen,inert:n*(1-oxygen)};}
export function atmosphere(r){const n=r.o2+r.inert;return {pressurePa:n*R*T/r.volume,oxygenFraction:n?r.o2/n:0,oxygenPartialPa:r.o2*R*T/r.volume};}
export function stepAtmosphere(rooms,links,dt){if(!Number.isFinite(dt)||dt<=0||dt>.1)throw Error('Invalid timestep');const map=new Map();for(const r of rooms){if(map.has(r.id)||!Number.isFinite(r.volume)||r.volume<=0||![r.o2,r.inert].every(n=>Number.isFinite(n)&&n>=0))throw Error('Invalid room');map.set(r.id,{...r});}
 const flows=[],out=new Map();
 for(const l of links){if(!map.has(l.a)||(l.b!==null&&!map.has(l.b))||l.a===l.b||!Number.isFinite(l.conductance)||l.conductance<0)throw Error('Invalid link');if(!l.open)continue;const a=map.get(l.a),b=map.get(l.b),pa=atmosphere(a).pressurePa,pb=b?atmosphere(b).pressurePa:0;const from=pa>=pb?a:b,to=pa>=pb?b:a;if(!from)continue;const n=Math.abs(pa-pb)*l.conductance*dt;flows.push({from,to,n});out.set(from.id,(out.get(from.id)||0)+n);}
 const delta=new Map([...map.keys()].map(k=>[k,[0,0]]));
 for(const {from,to,n} of flows){const total=from.o2+from.inert;if(!total)continue;const amount=n*Math.min(1,total/(out.get(from.id)||1)),o=amount*from.o2/total,i=amount-o;const d=delta.get(from.id);d[0]-=o;d[1]-=i;if(to){const q=delta.get(to.id);q[0]+=o;q[1]+=i;}}
 return [...map.values()].map(r=>({...r,o2:Math.max(0,r.o2+delta.get(r.id)[0]),inert:Math.max(0,r.inert+delta.get(r.id)[1])}));}
export function exposure(r,suit){const a=atmosphere(r);return {lowPressure:a.pressurePa<60000,lowOxygen:a.oxygenPartialPa<16000,protected:!!suit?.sealed&&Number.isFinite(suit.oxygenSeconds)&&suit.oxygenSeconds>0};}
