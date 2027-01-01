// A field weapon has one location. The original serial (the issued weapon
// id) indexes the same service record and ammunition ledger on and off body.
const valid=p=>p&&[p.x,p.y,p.z,p.yaw,p.time].every(n=>Number.isFinite(n)&&Math.abs(n)<1e6)&&p.time>=0;
export function createGroundWeapons(saved,spec,carried,loaded){
 const items=new Map();
 let serial=saved?.serial??0,generation=0;
 const read=saved?.items??[];
 if(!Number.isSafeInteger(serial)||serial<0||serial>=Number.MAX_SAFE_INTEGER-1||!Array.isArray(read))
  throw Error('Invalid ground weapon ledger');
 const seen=new Set();
 for(const q of read){
  if(!valid(q)||!spec(q.weapon)||!Object.hasOwn(loaded,q.weapon)||carried.includes(q.weapon)||items.has(q.weapon)||
     !Number.isSafeInteger(q.id)||q.id<=0||q.id>serial||seen.has(q.id))throw Error('Invalid ground weapon');
  items.set(q.weapon,{...q});seen.add(q.id);
 }
 function place(weapon,p){
  if(!valid(p)||!carried.includes(weapon)||items.has(weapon)||serial>=Number.MAX_SAFE_INTEGER-2)return null;
  const {x,y,z,yaw,time}=p,q={id:++serial,weapon,x,y,z,yaw,time};
  items.set(weapon,q);carried.splice(carried.indexOf(weapon),1);generation++;
  return {...q};
 }
 function pick(weapon){
  const q=items.get(weapon);
  if(!q||carried.includes(weapon))return null;
  items.delete(weapon);carried.push(weapon);generation++;
  return {...q};
 }
 // A landing may replace its tangent plane. Project copies, then publish
 // all new poses at once. The projector cannot change serials or payload.
 function project(projector){
  if(typeof projector!=='function')throw Error('Invalid weapon projection');
  const staged=[];
  for(const a of items.values()){
   const q=projector({...a});
   const pose={x:q?.x,y:q?.y,z:q?.z,yaw:q?.yaw};
   if(!valid({...pose,time:a.time}))throw Error('Invalid weapon projection');
   staged.push([a,pose]);
  }
  for(const [a,pose] of staged)Object.assign(a,pose);
  if(staged.length)generation++;
 }
 return {
  place,pick,project,has:id=>items.has(id),
  get generation(){return generation;},get size(){return items.size;},
  get ids(){return [...items.keys()];},
  get list(){return [...items.values()].map(q=>({...q}));},
  checkpoint(){return items.size?{serial,items:this.list}:undefined;}
 };
}
