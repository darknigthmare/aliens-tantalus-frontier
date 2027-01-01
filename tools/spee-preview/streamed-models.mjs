// A scene reserves only its model groups. Data already decoded by the game
// can be shared by all other scenes; the queue never owns their geometry.
const groups={
 title:[],
 locker:['crew','arsenal'],
 range:['crew','arsenal','training'],
 flight:['crew','arsenal','vehicles','training','fieldKit'],
 patrol:['crew','arsenal','vehicles','training','fieldKit','fleet','hangar','quarter','landscape'],
 decks:['crew','arsenal','vehicles','training','fieldKit','fleet','hangar','quarter','furniture','landscape'],
 field:['crew','arsenal','vehicles','training','fieldKit','fleet','hangar','quarter','furniture','organisms','landscape'],
 earth:['crew','arsenal','vehicles','training','fieldKit','furniture','landscape'],
 archive:['crew','arsenal','vehicles','training','fieldKit','fleet','hangar','quarter','furniture','organisms','landscape','archives']
};
export const SCENES=Object.freeze(Object.keys(groups).concat('all'));
export function modelGroup(id){
 if(id==='crew')return 'crew';
 if(id.startsWith('xeno-'))return 'organisms';
 if(/^(m41a_|m56_|m240_|m314_|m37a2_|m83_|vp70_|m4a3_|uscm_hand_welder|ua571c)/.test(id))return 'arsenal';
 if(/^(ud4l|m577|p5000)/.test(id))return 'vehicles';
 if(/^(intercom|cable_tray|extinguisher|colony_corridor|colony_door|barrel|barricade|beacon_lamp|crate_uscm|locker|medlab_table|mesh_|sulaco_armory_|weapon_rack|workbench)/.test(id))return 'training';
 if(/^(colony_|floor_grating|flood_mast|catwalk|pad_marker|storage_rack|uplink_dish|vehicle_gate|vent_duct|wall_terminal)/.test(id))return 'fieldKit';
 if(/^(uss_|uscss_|derelict_hull|narcissus|eev_)/.test(id))return 'fleet';
 if(/^sulaco_(hangar|catwalk|bay_|deck_|dropship|bomb_|chain_|missile_|floodlight|power_|crate)/.test(id))return 'hangar';
 if(id.startsWith('sulaco_'))return 'quarter';
 if(/^(nostromo_|derelict_|hh_)/.test(id))return 'archives';
 if(/(_tank|_rover|_launcher|_howitzer|_interceptor|_drill|_lifter|_tractor|_carrier|_hauler|_excavator|_forklift|_gunship)$/.test(id)&&!/^(fuel|medlab)_/.test(id))return 'landscape';
 return id.startsWith('hive_')?'organisms':'furniture';
}
export function modelPlan(ids,scene){
 if(!SCENES.includes(scene))throw Error('Unknown asset group');
 const take=scene==='all'?groups.archive:groups[scene];
 return ids.filter(id=>take.includes(modelGroup(id))).sort((a,b)=>take.indexOf(modelGroup(a))-take.indexOf(modelGroup(b)));
}

// Limit *individual* reads including the two crew rigs and their six face
// maps. A failed parse always releases its place in the queue.
export function createModelStream(ids,load,{limit=5}={}){
 if(!Number.isInteger(limit)||limit<1||limit>16||new Set(ids).size!==ids.length)throw Error('Invalid model queue');
 const incoming=[],pending=new Map(),loaded=new Set(),failed=new Set(),plans=new Map();
 let active=0,peak=0,cancelled=0,reads=0,requested=0;
 const plan=scene=>{
  if(!plans.has(scene))plans.set(scene,modelPlan(ids,scene));
  return plans.get(scene);
 };
 const stats=()=>({active,peak,limit,reads,requested,cancelled,queued:incoming.length,pending:pending.size,
  loaded:loaded.size,failed:failed.size,missing:[...failed]});
 function pump(){
  while(active<limit&&incoming.length){
   // A selected scene takes priority over a prediction from the menu.
   const i=Math.max(0,incoming.findIndex(t=>!t.owner.speculative));
   const [job]=incoming.splice(i,1);job.owner.started=true;
   active++;reads++;peak=Math.max(peak,active);
   Promise.resolve().then(job.work).then(job.resolve,job.reject).finally(()=>{active--;pump();});
  }
 }
 function submit(id,speculative){
  if(loaded.has(id))return Promise.resolve(true);
  let owner=pending.get(id);
  if(owner){
   if(!speculative)owner.speculative=false;
   return owner.done;
  }
  owner={id,speculative,skipped:false,started:false};pending.set(id,owner);requested++;
  const batch=[];
  const read=work=>{
   const promise=new Promise((resolve,reject)=>{
    if(owner.skipped){reject(Error('Superseded prediction'));return;}
    incoming.push({owner,work,resolve,reject});pump();
   });
   batch.push(promise);
   return promise;
  };
  const result=ok=>{
   if(pending.get(id)===owner)pending.delete(id);
   if(ok){failed.delete(id);loaded.add(id);}
   else if(!owner.skipped)failed.add(id);
   return ok;
  };
  owner.done=Promise.resolve().then(async()=>{
   if(owner.skipped)return result(false);
   try{return result((await load(id,read))!==false);}
   catch{
    // One face texture may fail before the other reads in the crew batch.
    // Wait for those before releasing this group for a possible retry.
    await Promise.allSettled(batch);
    return result(false);
   }
  });
  return owner.done;
 }
 function discard(needed){
  for(const owner of pending.values()){
   if(!owner.speculative||owner.started||needed.has(owner.id))continue;
   owner.skipped=true;pending.delete(owner.id);cancelled++;
  }
  for(let i=incoming.length-1;i>=0;i--){
   if(incoming[i].owner.skipped)incoming.splice(i,1)[0].reject(Error('Superseded prediction'));
  }
 }
 async function request(scene,onProgress){
  const targets=plan(scene);
  discard(new Set(targets));
  let done=0,bad=0;
  const report=()=>onProgress?.({scene,done,total:targets.length,failed:bad});
  report();
  await Promise.all(targets.map(async id=>{
   if(!await submit(id,false))bad++;
   done++;report();
  }));
  return {scene,done,failed:bad};
 }
 function predict(scene){
  // Warm only a few small mechanical assemblies until the user commits
  // to a scene. Large figures, creature sets and locations wait for entry.
  const hints={locker:['m41a_pulse_rifle','m56_smartgun','vp70_pistol'],decks:['sulaco_cryopod','sulaco_corridor','sulaco_corridor_door'],
   flight:['ud4l_cockpit','ud4l','m577'],patrol:['m577','ud4l','p5000'],field:['colony_door','colony_corridor','ua571c']};
  const items=(hints[scene]??[]).filter(k=>plan(scene).includes(k));
  discard(new Set(items));
  return Promise.all(items.map(k=>submit(k,true)));
 }
 return {request,predict,stats,ready:id=>loaded.has(id),size:scene=>plan(scene).length};
}
