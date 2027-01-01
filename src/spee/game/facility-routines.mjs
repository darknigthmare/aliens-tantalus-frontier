// A named colonist keeps the job and shift of colony-population. Arrival
// and departure use the same metre-scale navigation as the player.
const rota={
 administrator:['administration'],hydroponics:['agriculture','life_support'],
 miner_tech:['industry','life_support'],medic:['science_medical','habitat'],
 maintenance_synth:['logistics','industry','life_support'],
 child_family:['social','habitat','science_medical'],
 quarters_rest:['habitat','social'],mess_hall:['social','agriculture','habitat'],
 infirmary:['science_medical','habitat']
};
export function assignPosts(plans,nav,npcs,view,assembly){
 if(!nav)return;
 const active=new Set(view.grid.structures.filter(b=>b.enabled).map(b=>b.instanceId));
 const open=[...plans.values()].filter(q=>q.profile.fpsInterior&&active.has(q.b.id));
 const count=new Map(),cache=new Map();
 for(const actor of npcs){
  if(!actor.job&&!/^s\d+$/.test(actor.id))continue;
  delete actor.shift;
  const {x,z}=actor;
  if(!nav.free(nav.cell(x,z))){
   const at=nav.snap(x,z);if(at>=0)Object.assign(actor,nav.center(at));
  }
  const prefer=actor.child?rota.child_family:rota[actor.routine]??rota[actor.job];
  const options=prefer?.map(k=>open.filter(q=>q.profile.category===k)).find(q=>q.length)??(actor.child?[]:open);
  const post=options[actor.i%options.length];
  if(!post){
   // During a complete habitat outage, gather at the reserved service
   // strip by the council board. Keep the child out of industrial aisles.
   if(actor.child&&assembly){
    const goal=nav.snap(assembly.x+2.25,assembly.z-.75);
    if(goal>=0){
     const end=nav.center(goal);
     Object.assign(actor,end,{safePost:null,home:end,goal:null,field:null,wait:1e9});
    }
   }
   continue;
  }
  const index=count.get(post.b.id)??0;
  count.set(post.b.id,index+1);
  // Stay to the right of the operator. Nobody needs to cross a control
  // or stand in front of it for the player to use the room.
  const goal=nav.snap(post.b.x+.72,post.b.z+((index%3)-1)*Math.min(.95,post.b.d*.17));
  if(goal<0)continue;
  const end=nav.center(goal);
  if(!cache.has(goal))cache.set(goal,nav.field(end.x,end.z));
  const field=cache.get(goal);
  if(!actor.child&&!(field[nav.snap(actor.x,actor.z)]>=0))continue;
  actor.shift={...end,station:post.b.id};
  if(actor.child){
   // Children never wander between work sites. They are placed in
   // protected living space whenever a colony visit starts.
   if(actor.safePost!==post.b.id)Object.assign(actor,end);
   actor.safePost=post.b.id;actor.home=end;actor.goal=null;actor.wait=1e9;
  }else if(!actor.job){
   actor.wait=Math.min(actor.wait,4+actor.i*1.35);
  }else{
   actor.goal=end;actor.field=field;actor.limit=150;
  }
 }
}
// A pump is shared by the two leaves, including a door leading into a
// connected room. Never leave a valve on the far side of the occupant.
export function stepInterlocks(doors,locks,dt,p,npcs=[]){
 const groups=new Map();
 for(const d of doors)if(d.lock){
  if(!groups.has(d.lock))groups.set(d.lock,[]);
  groups.get(d.lock).push(d);
 }
 for(const id of locks.keys())if(!groups.has(id))locks.delete(id);
 for(const [id,pair] of groups){
  if(pair.length<2)continue;
  const ref=pair[0],x=ref.cx,z=ref.cz,w=ref.halfW??2.5,h=ref.halfD??2.5;
  let q=locks.get(id);if(!q)locks.set(id,q={outer:true,pump:0,in:false});
  const near=a=>Math.max(Math.abs(a.x-x)-w,Math.abs(a.z-z)-h);
  const visitor=near(p)<1.9?p:npcs.reduce((a,b)=>near(a)<near(b)?a:b,p);
  const inside=near(visitor)<-.46;
  const dist=d=>Math.hypot(d.x-visitor.x,d.z-visitor.z);
  const side=pair.reduce((a,b)=>dist(a)<dist(b)?a:b);
  if(!q.pump){
   if(!inside&&!q.in)q.outer=side.outer;
   if(inside&&!q.in){q.pump=1.5;q.to=!q.outer;q.time=0;}
   else if(inside&&side.outer!==q.outer&&dist(side)<1.55){
    q.time=(q.time??0)+dt;
    if(q.time>1.3){q.pump=1.5;q.to=!q.outer;q.time=0;}
   }else q.time=0;
  }
  q.in=inside;q.local=visitor===p;
  for(const d of pair)if(q.pump>0||d.outer!==q.outer)d.open=Math.max(0,d.open-dt*4.8);
  const shut=pair.every(d=>d.open<.02);
  if(q.pump>0&&shut){
   q.pump=Math.max(0,q.pump-dt);
   if(!q.pump&&inside)q.outer=q.to;
  }
  q.busy=q.pump>0;
  for(const d of pair){
   d.busy=q.busy;
   d.interlocked=q.busy||d.outer!==q.outer||pair.some(o=>o.outer!==d.outer&&o.open>.02);
  }
 }
}
