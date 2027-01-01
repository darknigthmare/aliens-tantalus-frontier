// The numeric v1 reserve includes partially filled containers on the belt. Loose rounds are
// reserve minus those containers. An ejected magazine is either on the belt OR on the floor.
const detachable=new Set(['box','drum','cell','tank']);
const count=n=>Number.isSafeInteger(n)&&n>=0;
const validPoint=p=>p&&[p.x,p.y,p.z,p.yaw].every(n=>Number.isFinite(n)&&Math.abs(n)<1e6);
export function createFeeds(raw,profile,spec,loaded,reserve,capacity=w=>spec(w)?.magCapacity){
 const records=new Map(),world=new Map();
 let serial=raw?.serial??0;
 if(!count(serial)||serial>Number.MAX_SAFE_INTEGER-10000)throw Error('Invalid magazine sequence');
 const used=new Set();
 const read=(id,rounds,weapon,limit=capacity(weapon))=>{
  if(!id||!count(id)||id>serial||used.has(id)||!spec(weapon)||!count(rounds)||rounds>limit)throw Error('Invalid magazine');
  used.add(id);
 };
 for(const [w,r] of Object.entries(raw?.weapons??{})){
  if(!detachable.has(profile(w)?.feed)||!Array.isArray(r.belt)||!count(loaded[w])||!count(reserve[w]??0))throw Error('Invalid feed');
  if(r.mounted!==null)read(r.mounted,loaded[w],w);
  if(![0,1].includes(r.chamber)||r.chamber&&profile(w).feed!=='box'||r.chamber>loaded[w]||r.mounted===null&&loaded[w]!==r.chamber)throw Error('Invalid chamber');
  let sum=0;for(const m of r.belt){read(m.id,m.rounds,w);sum+=m.rounds;}
  if(sum>(reserve[w]??0))throw Error('Unbalanced reserve');
  records.set(w,structuredClone(r));
 }
 for(const m of raw?.ground??[]){
  const standard=spec(m.weapon)?.magCapacity,limit=m.capacity??standard;
  if(!count(limit)||limit<standard||limit>Math.round(standard*1.65))throw Error('Invalid magazine capacity');
  read(m.id,m.rounds,m.weapon,limit);
  if(!validPoint(m)||!detachable.has(profile(m.weapon).feed))throw Error('Invalid pickup');
  world.set(m.id,{...m});
 }
 const chambered=(w,n)=>profile(w).feed==='box'&&n>0?1:0;
 const ensure=w=>{
  if(!records.has(w))records.set(w,{mounted:++serial,chamber:chambered(w,loaded[w]),belt:[]});
  return records.get(w);
 };
 const loose=(w,r)=>(reserve[w]??0)-r.belt.reduce((n,m)=>n+m.rounds,0);
 // Preview the physical magazine that will come up in the support hand.
 // Any loose stock is already accounted for in reserve. Assign a new
 // identifier only at insertion, keeping an interrupted draw reversible.
 function draw(w,r){
  if(!r||r.mounted!==null||!(reserve[w]>0))return null;
  const spare=loose(w,r),cap=capacity(w)-r.chamber;
  let best=null;for(const m of r.belt)if(!best||m.rounds>best.rounds)best=m;
  if(best&&spare>=cap&&best.rounds<cap)best=null;
  return {id:best?.id??null,rounds:Math.min(cap,spare+(best?.rounds??0))};
 }
 const consume=(w,n)=>{
  const r=records.get(w);if(!r)return;
  let left=Math.max(0,n-loose(w,r));
  while(left&&r.belt.length){const m=r.belt.at(-1),q=Math.min(m.rounds,left);m.rounds-=q;left-=q;if(!m.rounds)r.belt.pop();}
 };
 return {
  detachable:w=>detachable.has(profile(w)?.feed),
  absent(w){return records.get(w)?.mounted===null;},
  draw(w){return draw(w,records.get(w));},
  inspect(w){const r=records.get(w);return r?structuredClone(r):null;},
  get ground(){return [...world.values()].map(m=>({...m}));},
  get size(){return world.size;},
  fired(w){const r=records.get(w);if(r)r.chamber=chambered(w,loaded[w]);},
  consume,
  // At the bench, excess from a mounted feed goes back to loose stock.
  // Excess from the belt was already counted there. Nothing on the ground
  // is affected by refitting the weapon or is teleported into the pack.
  resize(w){
   if(!this.detachable(w))return;
   const limit=capacity(w),r=records.get(w);
   if(loaded[w]>limit){
    reserve[w]=(reserve[w]??0)+loaded[w]-limit;
    loaded[w]=limit;
   }
   if(r)for(const m of r.belt)m.rounds=Math.min(m.rounds,limit);
  },
  eject(w,drop,point){
   if(!this.detachable(w)||!count(loaded[w])||drop&&!validPoint(point))return null;
   const r=ensure(w);if(r.mounted===null)return null;
   const m={id:r.mounted,rounds:loaded[w]-r.chamber};
   r.mounted=null;loaded[w]=r.chamber;
   if(drop)world.set(m.id,{...m,weapon:w,...(capacity(w)>spec(w).magCapacity?{capacity:capacity(w)}:{}),x:point.x,y:point.y,z:point.z,yaw:point.yaw});
   else if(m.rounds){r.belt.push(m);reserve[w]=(reserve[w]??0)+m.rounds;}
   return {...m,drop};
  },
  insert(w){
   if(!this.detachable(w)||!count(loaded[w]))return false;
   const r=ensure(w);
   const item=draw(w,r);
   if(!item||!item.rounds)return false;
   if(item.id)r.belt.splice(r.belt.findIndex(m=>m.id===item.id),1);
   r.mounted=item.id??++serial;
   reserve[w]-=item.rounds;loaded[w]+=item.rounds;
   return true;
  },
  seat(w){const r=records.get(w);if(r)r.chamber=chambered(w,loaded[w]);},
  recover(id){
   const m=world.get(id);if(!m)return null;
   const w=m.weapon;if(m.rounds){ensure(w).belt.push({id:m.id,rounds:Math.min(m.rounds,capacity(w))});reserve[w]=(reserve[w]??0)+m.rounds;}
   world.delete(id);return {...m};
  },
  fill(w){const r=records.get(w);if(r){r.mounted??=++serial;r.chamber=chambered(w,loaded[w]);}},
  checkpoint({leaveGround=false}={}){
   if(!serial)return undefined;
   return {serial,weapons:structuredClone(Object.fromEntries(records)),ground:leaveGround?[]:this.ground};
  }
 };
}
