// Deterministic bounded world scheduler. Reducers must be pure and synchronous.
export function createClock(world={}){return {tick:0,world:structuredClone(world),pending:[],processed:[]};}
export function schedule(s,event){if(typeof event.id!=='string'||!event.id||typeof event.type!=='string'||!event.type||!Number.isSafeInteger(event.tick)||event.tick<=s.tick||s.pending.length>=4096||s.pending.some(e=>e.id===event.id)||s.processed.includes(event.id))throw Error('Invalid event');return {...s,pending:[...s.pending,structuredClone(event)]};}
export function advanceWorld(s,ticks,reducers,{maxTicks=128,maxEvents=256}={}){
 if(![ticks,maxTicks,maxEvents].every(Number.isSafeInteger)||ticks<0||maxTicks<1||maxEvents<1)throw Error('Invalid budget');
 let next=structuredClone(s),done=0,events=0;
 while(done<Math.min(ticks,maxTicks)){
 const tick=next.tick+1,due=next.pending.filter(e=>e.tick===tick).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
 if(events+due.length>maxEvents||next.processed.length+due.length>16384)break;
 let world=next.world;
 for(const e of due){if(!Object.hasOwn(reducers,e.type)||typeof reducers[e.type]!=='function')throw Error('Unknown reducer');world=reducers[e.type](world,e);if(!world||typeof world!=='object'||typeof world.then==='function')throw Error('Invalid reducer output');}
 next={...next,tick,world,pending:next.pending.filter(e=>e.tick!==tick),processed:[...next.processed,...due.map(e=>e.id)]};done++;events+=due.length;
 }return {state:next,advanced:done,remaining:ticks-done,events};
}
export function simulationBand(distance,{near=100,mid=1000}={}){if(![distance,near,mid].every(Number.isFinite)||distance<0||near<0||mid<near)throw Error('Invalid distance');return distance<=near?'detailed':distance<=mid?'simplified':'aggregate';}
