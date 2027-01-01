// Fictional access panels. A shift card shows the assigned digits. The service
// coupler uses a short signal-matching drill, available only at compatible sockets.
import {fitMechanism,hasPressure,motionRecord,restoreMotion,gripController} from './bulkheads.mjs';
export const KEY_ORDER=Object.freeze(['1','2','3','4','5','6','7','8','9','erase','0','accept']);
export const LOCK_SECONDS=12,LINK_SECONDS=.88,AUTH_SECONDS=1.65;
const damp=(n,dt)=>Math.max(0,n-dt);
const ok=(more={})=>({ok:true,...more}),fail=reason=>({ok:false,reason});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const digits=(key,day)=>{
 // An inventory label for the shift, not a credential outside the fiction.
 let n=(2184+day*131)%10000;
 for(const ch of key)n=(n*31+ch.charCodeAt(0))%10000;
 return String(n).padStart(4,'0');
};
function station(id,kind,label,number,coupler){
 const sequence=number.slice(0,3).split('').map((d,i)=>String(1+(Number(d)+i*2)%9));
 return {id,kind,label,number,sequence,coupler,lock:0,errors:0,granted:0,ring:0,notice:'ready',lamp:0,button:'',hold:0};
}
export function attachAccess(site,{devices=[],aboard=false,mission=null,enabled=true,technician=false,shift=0,
 saved=null,signal=()=>{},clearance=()=>true,power=()=>true}={}){
 const byId=new Map(),mechanical=[],terminals=[];
 let current=null,result=null,charge=technician?3:1;
 const grip=gripController(site.doors,(door,what)=>signal('grip',{what,x:door.x,z:door.z}));
 function mount(owner,id,kind,label,coupler=false){
  if(byId.has(id))throw Error('Duplicate control plate');
  const pad=owner.pad=station(id,kind,label,digits(site.id+'/'+id,shift),coupler);
  const rec={owner,pad};byId.set(id,rec);terminals.push(rec);
 }
 if(enabled){
  let panels=0;
  for(const d of site.doors){
   if(!d.mode||mission&&(mission.archiveIsolated||mission.kind==='homage'||mission.kind==='archive'||mission.homageSite)||['hive','ruin'].includes(site.env))continue;
   const rooms=[d.a,d.b],swing=aboard&&site.deck==='B'&&rooms.includes('mess')&&rooms.includes('quarters');
   fitMechanism(d,{swing,jammed:swing,open:swing?.29:d.open});mechanical.push(d);
   if(d.mode!=='panel')continue;
   const ward=rooms.includes('quarantine'),secured=aboard?ward||rooms.includes('armory'):++panels>1;
   if(secured)mount(d,'door/'+d.id,'door',ward?'QUARANTINE':rooms.includes('armory')?'C-02':d.id.toUpperCase(),!ward);
  }
  for(const dev of devices)if(dev.kind==='keypad'){
   const label=aboard?({flightDeck:'C-03',stores:'C-02','squad-recovery':'B · MED',sleep1:'CRYO 01',sleep5:'CRYO 05'}[dev.id]??dev.id):'OPS '+(1+dev.index);
   const name=mission?.objectives?.[dev.index]?.stage??'';
   mount(dev,'post/'+(aboard?dev.id:dev.index),aboard?'fixture':'objective',label,!aboard&&!/airlock|pressure|quarantine/i.test(name));
  }
 }
 if(saved){
  if(saved.version!==1||saved.id!==site.id||!Number.isInteger(saved.charge)||saved.charge<0||saved.charge>3||
   !Array.isArray(saved.doors)||!Array.isArray(saved.pads))throw Error('Invalid control checkpoint');
  const seen=new Set();
  for(const q of saved.doors){
   const d=mechanical.find(d=>d.id===q?.id);
   if(!d||seen.has(q.id))throw Error('Missing door');
   seen.add(q.id);restoreMotion(d,q);
  }
  for(const q of saved.pads){
   const pad=byId.get(q?.id)?.pad;
   if(!pad&&aboard&&site.deck==='B'&&q?.id==='post/sleep5')continue;
   if(!pad||seen.has(q.id)||!Number.isInteger(q.errors)||q.errors<0||q.errors>2||
    !Number.isFinite(q.lock)||q.lock<0||q.lock>LOCK_SECONDS)throw Error('Invalid console timer');
   seen.add(q.id);pad.errors=q.errors;pad.lock=q.lock;if(q.lock)pad.notice='locked';
  }
  // An unplugged cable and an unfinished entry never restore a grant.
  if(saved.shift===shift)charge=Math.min(saved.charge,charge);
 }
 const denied=(rec,tool=false)=>{
  const d=rec.owner,k=rec.pad;
  if(!clearance(k,d)||d.sealed||d.welded||d.welding||hasPressure(d))return 'sealed';
  if(!power(k,d))return 'dark';
  if(tool&&!k.coupler)return 'incompatible';
  if(tool&&charge===0&&current?.mode!=='sequence'&&current?.mode!=='verifying')return 'spent';
  return null;
 };
 function tell(what){
  if(!current)return;
  signal('keypad',{what,id:current.id,x:current.at.x,z:current.at.z});
 }
 function blink(notice,good=false){
  const k=current.pad;
  k.notice=notice;k.lamp=good?.63:.94;k.ring=good?1:-1;tell(notice);
 }
 function start(owner,at=owner,p=null){
  const rec=byId.get(owner?.pad?.id);if(!rec||rec.owner!==owner||!at)return fail('station');
  if(current||result)return fail('busy');
  if(p&&(dist(p,at)>2.8||p.vehicle||p.loader||p.latched||p.carry))return fail('reach');
  const pad=rec.pad;pad.notice=pad.lock?'locked':'ready';
  current={...rec,id:pad.id,at,mode:'entry',entry:'',progress:0,elapsed:0,age:0,selected:0,health:p?.health??100};
  tell('start');return ok();
 }
 function cancel(){
  if(!current)return false;
  tell('disconnect');current.pad.notice=current.pad.lock?'locked':'ready';
  current=null;return true;
 }
 function reject(){
  const c=current,k=c.pad;
  k.errors++;c.entry='';c.mode='entry';c.progress=0;c.elapsed=0;
  if(k.errors>=3){k.lock=LOCK_SECONDS;k.errors=0;blink('locked');return fail('locked');}
  blink('denied');return fail('denied');
 }
 function releaseDoor(d){
  d.held=6;d.motion.jammed=false;d.motion.released=true;
 }
 function admitCrew(d,member,dt){
  const rec=byId.get(d.pad?.id);
  if(!rec||rec.owner!==d||member.down||member.aboard||dist(member,d)>1.67||d.held>0||d.open>.55||
   current?.owner===d||d.pad.lock||denied(rec))return false;
  const m=d.motion;
  if(m.badge!==member.id&&m.wait>0)return true;
  m.badge=member.id;m.wait=(m.wait??0)+dt;
  d.pad.lamp=.14;d.pad.notice='verifying';
  if(m.wait>.98/Math.max(.5,member.work??1)){
   releaseDoor(d);m.wait=0;d.pad.notice='accepted';d.pad.lamp=.6;d.pad.ring=1;
   signal('panel',{what:'badge',x:d.x,z:d.z});
  }
  return true;
 }
 function grant(){
  const c=current,k=c.pad,why=denied(c,c.mode==='verifying');
  if(why){blink(why);return fail(why);}
  c.mode='accepted';c.elapsed=0;c.progress=1;k.errors=k.lock=0;
  blink('accepted',true);return ok({accepted:true});
 }
 function press(key){
  const c=current;
  if(!c)return fail('station');
  if(key==='cancel'){cancel();return ok();}
  if(c.mode==='accepted')return fail('busy');
  const k=c.pad;
  if(!KEY_ORDER.includes(key)&&key!=='opener')return fail('key');
  const why=denied(c,key==='opener');
  if(why){blink(why);return fail(why);}
  if(key==='opener'){
   if(c.mode!=='entry')return fail('busy');
   c.mode='plug';c.entry='';c.elapsed=c.progress=0;tell('plug');return ok();
  }
  if(c.mode==='entry'&&k.lock){blink('locked');return fail('locked');}
  if(!['sequence','entry'].includes(c.mode))return fail('busy');
  k.button=key;k.hold=.156;c.selected=KEY_ORDER.indexOf(key);tell('tap');
  if(c.mode==='sequence'){
   if(key!==k.sequence[c.entry.length])return reject();
   c.entry+=key;
   if(c.entry.length===k.sequence.length){c.mode='verifying';c.elapsed=c.progress=0;tell('verify');}
  }else if(key==='erase')c.entry=c.entry.slice(0,-1);
  else if(key==='accept')return c.entry===k.number?grant():reject();
  else if(c.entry.length<4)c.entry+=key;
  k.notice='ready';return ok();
 }
 function step(p,dt){
  for(const {pad:k,owner} of terminals){
   if(owner.motion?.wait&&k.lamp<=0)owner.motion.wait=0;
   k.hold=damp(k.hold,dt);k.lamp=damp(k.lamp,dt);k.lock=damp(k.lock,dt);k.granted=damp(k.granted,dt);
   if(!k.lamp){k.ring=0;k.notice=k.lock?'locked':'ready';}
  }
  if(!current)return;
  const c=current,k=c.pad;
  if(p&&(dist(p,c.at)>2.95||p.vehicle||p.loader||p.latched||p.carry||p.down>0||p.health<c.health-.05)){cancel();return;}
  c.age+=dt;c.elapsed+=dt;
  const service=c.mode!=='entry'&&c.mode!=='accepted';
  if(c.mode!=='entry'&&denied(c,service)){cancel();return;}
  if(c.mode==='plug'){
   c.progress=Math.min(1,c.elapsed/LINK_SECONDS);
   if(c.progress>=1){charge--;c.mode='sequence';c.elapsed=0;c.progress=0;tell('linked');}
  }else if(c.mode==='sequence'){
   c.progress=1-Math.min(1,c.elapsed/14);
   if(!c.progress)reject();
  }else if(c.mode==='verifying'){
   c.progress=Math.min(1,c.elapsed/AUTH_SECONDS);
   if(c.progress>=1)grant();
  }else if(c.mode==='accepted'&&c.elapsed>.42){
   if(k.kind==='door'){
    releaseDoor(c.owner);
   }else if(k.kind==='objective')k.granted=4;
   else result=c.owner;
   tell('release');current=null;
  }
 }
 return {
  site,terminals,grip,start,press,cancel,step,admitCrew,
  get charge(){return charge;},get active(){return current;},
  get present(){return !!(terminals.length||mechanical.length);},
  take(){const r=result;result=null;return r;},
  checkpoint(){
   return {id:site.id,version:1,shift,charge,doors:mechanical.map(motionRecord),pads:terminals.map(({pad})=>({id:pad.id,errors:pad.errors,lock:pad.lock}))};
  }
 };
}
