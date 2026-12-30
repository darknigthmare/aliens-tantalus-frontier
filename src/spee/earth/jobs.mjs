// V225 — Work spread over frames. A job is a generator that hands back control often; `run` spends a few milliseconds and stops.
// jobs.add(generator,{rank,key}) : lowest rank first; `rank` may be a function, asked again at every run. A key already waiting is refused.
export function createJobs({now=()=>performance.now()}={}){
 const list=[],keys=new Set(),stats={worst:0,worstJob:'',frame:0,steps:0,done:0,failed:0};
 const rank=j=>typeof j.rank==='function'?j.rank():j.rank,close=j=>{keys.delete(j.key);const i=list.indexOf(j);if(i>=0)list.splice(i,1);};
 return {stats,get size(){return list.length;},has:key=>keys.has(key),
  add(gen,{rank=0,key=null,then=null}={}){if(key!==null){if(keys.has(key))return false;keys.add(key);}list.push({gen,rank,key,then});return true;},
  cancel(key){const j=list.find(q=>q.key===key);if(j){j.gen.return?.();close(j);}},
  clear(){for(const j of list)j.gen.return?.();list.length=0;keys.clear();},
  run(budget=3){if(!list.length)return 0;const start=now();let t=start,j=null;stats.frame=0;
   do{if(!j){let best=Infinity;for(const q of list){const r=rank(q);if(r<best){best=r;j=q;}}if(!j)break;}
    let r;try{r=j.gen.next();}catch(e){close(j);j=null;stats.failed++;console.error(e);t=now();continue;}const u=now(),took=u-t;t=u;stats.steps++;if(took>stats.worst){stats.worst=took;stats.worstJob=String(j.key);}if(r.done){close(j);stats.done++;j.then?.(r.value);j=null;}
   }while(t-start<budget&&list.length);
   return stats.frame=t-start;}
 };
}
