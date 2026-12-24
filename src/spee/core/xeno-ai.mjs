// Fictional creature AI. Sensors supplied by game simulation, never by renderer.
export function createCreature(id,caste='drone'){if(typeof id!=='string'||!id||!['drone','warrior','runner','queen'].includes(caste))throw Error('Invalid creature');return {id,caste,mode:'patrol',memory:null,age:0};}
export function stepCreature(s,dt,{visibleTarget=null,audibleTarget=null,atMemory=false,nearTarget=false}={}){
 if(!Number.isFinite(dt)||dt<=0||dt>1)throw Error('Invalid timestep');
 for(const p of [visibleTarget,audibleTarget])if(p!==null&&(!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)))throw Error('Invalid sensor');
 let memory=s.memory,age=s.age+dt,mode=s.mode;
 if(visibleTarget){memory=[...visibleTarget];age=0;mode=nearTarget?'engage':'pursue';}
 else if(audibleTarget){memory=[...audibleTarget];age=0;mode='investigate';}
 else if(memory&&age<12){mode=atMemory?'search':'investigate';}
 else{memory=null;mode='patrol';}
 return {...s,mode,memory,age};
}
export function surfaceRoute(nodes,edges,start,goal,allowed=['floor','wall','ceiling','vent']){
 const map=new Map(nodes.map(n=>[n.id,n]));if(!map.has(start)||!map.has(goal)||![start,goal].every(id=>allowed.includes(map.get(id).surface)))return null;
 const q=[start],prev=new Map([[start,null]]);while(q.length){const a=q.shift();if(a===goal){const path=[];for(let p=a;p!==null;p=prev.get(p))path.push(p);return path.reverse();}for(const e of edges){if(e.open===false)continue;const b=e.a===a?e.b:e.b===a?e.a:null;if(b!==null&&map.has(b)&&allowed.includes(map.get(b).surface)&&!prev.has(b)){prev.set(b,a);q.push(b);}}}return null;
}
export function tensionStep(value,dt,{encounter=false,safe=false}={}){if(!Number.isFinite(value)||value<0||value>1||!Number.isFinite(dt)||dt<0||dt>1)throw Error('Invalid tension');return Math.max(0,Math.min(1,value+dt*(encounter?.12:safe?-.08:-.015)));}
