// The audio clock advances in real seconds. FIRE and ability timing belong to
// the simulation. No poll here can fire, reload or finish a tool operation.
import {armProfile} from '../core/armory.mjs';
import {signatureOf} from './weapon-signatures.mjs';
import {isMissile} from '../game/ordnance.mjs';
import {coords,soundField,soundPath,roomResponse,contactMaterial} from './weapon-acoustics.mjs';
import {cueBank} from './weapon-timbres.mjs';

export const ACTION_LIMIT=36,LOOP_LIMIT=9;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
const voices=new Set(['shot','allyShot','enemyShot','mountShot','grenadeLaunch','boltImpact','arc','blast','grenadeBounce','mineSet',
 'hurt','guard','tool','spin','boltRecovered','reel','turret','sentryService','sentryControl','weaponBlocked','empty',
 'brace','weaponDrop','weaponRecovered','magRecovered','handle','handleDone','reload','reloaded','magOut','magIn','magSeated','cycle']);
const surfaceEffect={acid:'sizzle',cryo:'freeze',chemical:'contain',electric:'arc',stun:'arc',plasma:'arc',caster:'arc',zvezda:'arc'};
const stepped=(param,value,time,smooth=.038)=>{
 param.cancelScheduledValues(time);
 param.setTargetAtTime(value,time,smooth);
};
const pitch=p=>!p?1:clamp((3.72/Math.max(.5,p.weightKg))**.094,.84,1.14)*
 (1+((p.base??0)%13-6)*.0053);
const feedKey={tank:'valve',belt:'belt',tube:'shell',drum:'drum',cylinder:'drum',cell:'cell',single:'insert'};

// Spatial route shared by impulses and moving emitters. A stopped playback
// node releases its filters too, including a contact scheduled in the future.
function pool({c,fx}){
 const bank=cueBank(c),shots=new Set(),loops=new Map(),retiring=new Set();
 function connect(key){
  const src=c.createBufferSource(),low=c.createBiquadFilter(),amp=c.createGain(),pan=c.createStereoPanner?.();
  src.buffer=bank.get(key);
  low.type='lowpass';low.Q.value=-2;
  src.connect(low);low.connect(amp);
  if(pan){amp.connect(pan);pan.connect(fx);}else amp.connect(fx);
  function cleanup(){
   src.onended=null;src.disconnect();low.disconnect();amp.disconnect();pan?.disconnect();
   shots.delete(v);retiring.delete(v);
   if(v.id&&loops.get(v.id)===v)loops.delete(v.id);
  }
  const v={key,src,amp:amp.gain,low:low.frequency,pan:pan?.pan,cleanup};
  src.onended=cleanup;return v;
 }
 function stop(v){v.src.stop();v.cleanup();}
 function strike(key,path,k,rate,t,priority){
  if(k<.0005)return false;
  const now=c.currentTime;
  for(const s of shots)if(s.until<now)s.cleanup();
  if(shots.size>=ACTION_LIMIT){
   let victim=null;
   for(const s of shots)if(s.priority<priority&&(!victim||s.priority<victim.priority))victim=s;
   if(!victim)return false;
   stop(victim);
  }
  const v=connect(key);
  v.amp.value=k;v.src.playbackRate.value=rate;
  v.low.value=path.cutoff;
  if(v.pan)v.pan.value=path.pan;
  const start=Math.max(now,t);
  v.priority=priority;v.until=start+v.src.buffer.duration/rate+.026;
  shots.add(v);v.src.start(start);
  return true;
 }
 function engage(id,key,path,level,rate){
  const now=c.currentTime;
  let v=loops.get(id);
  if(v?.key!==key&&v){stop(v);v=null;}
  if(!v){
   if(loops.size>=LOOP_LIMIT)return;
   v=connect(key);v.id=id;v.src.loop=true;v.amp.value=0;
   v.low.value=path.cutoff;v.src.playbackRate.value=rate;
   if(v.pan)v.pan.value=path.pan;
   v.src.start(now);loops.set(id,v);
  }
  stepped(v.src.playbackRate,rate,now,.057);
  stepped(v.low,path.cutoff,now);
  if(v.pan)stepped(v.pan,path.pan,now);
  stepped(v.amp,level*path.gain,now);
  // A modal pause stops supplying frames. The last envelope releases even if
  // requestAnimationFrame stops entirely. Resume uses the current level.
  v.amp.setTargetAtTime(0,now+.22,.053);
  v.seen=true;
 }
 function end(){
  for(const [id,v] of loops){
   if(v.seen){v.seen=false;continue;}
   if(retiring.size>=LOOP_LIMIT)stop(retiring.values().next().value);
   loops.delete(id);retiring.add(v);
   const now=c.currentTime;
   stepped(v.amp,0,now,.024);v.src.stop(now+.15);
  }
 }
 return {strike,engage,end,reset(){
  for(const v of [...shots,...loops.values(),...retiring])stop(v);
 },get stats(){return {shots:shots.size,loops:loops.size,retiring:retiring.size,bytes:bank.bytes};}};
}

export function createWeaponAudio(bench){
 let op,field,mixer,ctx,stamp=0,seed=917,room,helm=0;
 const prior={};
 function reset(){
  mixer?.reset();field=op=null;room=undefined;stamp=0;helm=0;
  for(const k of Object.keys(prior))delete prior[k];
 }
 function listen(next,options){
  if(next!==op)reset();
  if(!next)return false;
  const bus=bench();
  if(!bus)return false;
  if(ctx!==bus.c){reset();ctx=bus.c;mixer=pool(bus);}
  const fresh=soundField(next,options);
  if(field&&field.cabin!==fresh.cabin)for(const k of Object.keys(prior))delete prior[k];
  op=next;field=fresh;room=undefined;
  stamp=ctx.currentTime;
  return true;
 }
 function impulse(key,level,{point,rate=1,delay=0,priority=point?1:3,echo=0,filter=16000,pan}={}){
  const path=soundPath(field,point);
  if(!path)return false;
  path.cutoff=Math.min(filter,path.cutoff);
  if(pan!=null)path.pan=pan;
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const speed=clamp(rate*(.971+.058*seed/4294967296),.42,2.4);
  const t=stamp+delay+path.delay,g=path.gain*level;
  const heard=mixer.strike(key,path,g,speed,t,priority);
  if(heard&&echo){
   if(room===undefined)room=roomResponse(field);
   if(room){
    const reflected={...path,pan:-path.pan*.44,cutoff:Math.min(3800,path.cutoff)};
    mixer.strike('hit.'+room.key,reflected,g*echo*room.gain,room.rate,t+room.delay,0);
   }
  }
  return heard;
 }
 function sustain(id,key,level,rate=1,point){
  const path=soundPath(field,point);
  if(path)mixer.engage(id,'loop.'+key,path,level,rate);
 }
 function contact(e,style,scale,tip,index=0){
  const hit=contactMaterial(field.site,e);
  if(!hit||!e.end||style==='flame'||style==='rocket')return;
  const point=e.end;
  // A projectile arriving in a later step has already flown. For instant
  // simulation shots add just its outward flight before sound propagates back.
  const path=soundPath(field,point);
  if(!path)return;
  const delay=e.type==='boltImpact'?0:Math.min(.146,path.d/870)+index*.011;
  impulse('hit.'+hit,.53*scale,{point,delay});
  const effect=tip==='projectile-shock'?'arc':tip==='projectile-incendiary'?'sizzle':surfaceEffect[style];
  if(effect&&!index)impulse('hit.'+effect,.38*scale,{point,delay:delay+.008});
 }
 function discharge(e){
  const other=e.type==='allyShot'||e.type==='enemyShot',weapon=armProfile(e.weapon);
  const tube=e.type==='grenadeLaunch'&&weapon?.kind!=='explosive';
  const base=weapon?.base;
  // 298 has no report or simulated impact cue. No flash, AI noise or recoil.
  if(base===298)return;
  let style=tube?'launcher':e.secondary===313?'flame':e.secondary===225?'pistol':signatureOf(weapon);
  if(!style&&other)style=e.source==='sentry'?'sentry':e.type==='enemyShot'?'rifle':'pulse';
  if(!style)return;
  const mod=other||tube?{}:op.arsenal?.modFor?.(e.weapon)??{};
  const noise=mod.noise??1,rate=tube?1:pitch(weapon);
  const point=other?e.from:null;
  const focus=prior.weapon===e.weapon?prior.focus:0;
  const power=focus?.91+.26*focus:1;
  const suppressed=noise<.77;
  const filter=suppressed?920+noise*1600:mod.flash===.9?9500:16000;
  const rapid=['pulse','smg','smart','burst','rotary','sentry'].includes(style);
  const low=['arrow','thrown','melee','shield','mine','disc','net','torch','chemical','cryo','acid'].includes(style);
  const level=(other?.46:rapid?.52:low?.49:.68)*noise*power;
  const repeating=style==='flame'&&prior.flame===weapon.id;
  const options={point,rate,priority:other?2:3,echo:low?.16:.71*Math.min(1,noise**1.25),filter};
  if(!repeating)impulse('fire.'+style,level,options);
  if(other){
   // An AI aim line is not a recorded hit. The patrol crew explicitly
   // reports a confirmed impact on its exercise drone.
   if(e.hit&&e.end)contact({...e,target:true},style,.72);
   return;
  }
  if(style==='flame')return;
  if(e.secondary===226)impulse('fire.shotgun',level*.8,{...options,delay:.007,rate:rate*.89});
  if(weapon?.id===prior.weapon&&prior.focus>0)prior.focus=0;
  if(suppressed)impulse('move.trip',.24,{rate,delay:.017});
  if(!tube&&weapon?.eject==='pump-cycle')impulse('move.pump',.49,{rate,delay:.39,priority:1});
  if(!tube&&(weapon?.eject==='per-shot'||weapon?.eject==='pump-cycle')&&!field.vacuum){
   const [x,y,z]=field.eye,a=field.yaw;
   const at=[x-Math.cos(a)*.71,field.site.ground?.(x,z)??y-1.6,z+Math.sin(a)*.71];
   const flight=Math.sqrt(2*Math.max(.2,y-at[1]-.25)/9.81);
   impulse('move.case',field.site.indoor?.25:.095,{point:at,rate,delay:flight+(weapon.eject==='pump-cycle'?.41:0),priority:0});
  }
  if(e.flight||tube||weapon?.kind==='explosive')return;
  const landed=e.impacts??e.pellets;
  if(!landed){contact(e,style,1,mod.tip);return;}
  // Keep the strongest three contacts, even in a two-barrel discharge.
  let index=0;
  for(const q of [...landed].sort((a,b)=>Number(b.hit)-Number(a.hit))){
   if(!q.hit&&!q.wall)continue;
   contact(q,style,e.pellets?.59:.84,mod.tip,index++);
   if(index===3)break;
  }
 }

 function manipulation(e,p){
  const k=(e.quiet?.39:1),rate=pitch(p),feed=feedKey[p?.feed];
  const move=(key,g=.46,opts={})=>impulse('move.'+key,k*g,{rate,...opts});
  switch(e.type){
   case 'empty':return move(p?.feed==='tank'?'valve':p?.feed==='cell'?'cell':'trip',.63);
   case 'weaponBlocked':return move(e.reason==='hot'?'hot':'safety');
   case 'magOut':case 'weaponDrop':{
    const whole=e.type==='weaponDrop';
    move(whole?'swipe':'release',.49);
    if(whole||e.drop){
     const height=e.height??field.eye[1]-(e.y??0)-.46;
     const delay=Math.sqrt(2*Math.max(.06,height)/9.81);
     if(!field.vacuum)move('clatter',whole?.72:.49,{point:e,delay,rate:rate*(whole?.67:1.04)});
    }
    break;
   }
   case 'weaponRecovered':case 'magRecovered':move('swipe');move('seat',.31,{delay:.09});break;
   case 'magIn':return move(p?.feed==='tank'?'seal':'insert');
   case 'magSeated':return move(feed==='belt'?'clamp':'seat');
   case 'cycle':return move('shell',.52);
   case 'reload':
    move('start',.42);
    if(feed&&feed!=='insert')move(feed,.4,{delay:.014});
    if(p?.eject==='retained-until-reload')move('case',.29,{delay:.07});
    break;
   case 'reloaded':return move(p?.feed==='tank'?'seal':'seat',op.arsenal?.modFor?.(p?.id)?.quiet?.11:.26);
   case 'handle':
    move(e.action==='check'?'trip':e.action==='holster'?'fold':'swipe',.39);
    break;
   case 'handleDone':return move(e.action==='check'?'toggle':'seat',.29);
   case 'brace':return move(e.tight?'fold':'servo',.59);
   case 'spin':if(!prior.spin)move('toggle',.26);break;
   case 'hurt':{
    const hit=e.impact;
    if(!(hit?.before>0&&hit.absorb>0))break;
    const material={acid:'sizzle',blunt:'cloth',claw:'synthetic',ballistic:'metal'}[hit.damage];
    const g=clamp(.17+.023*hit.absorb,.19,.52);
    const rate=hit.channel==='head'?1.26:hit.channel==='back'?.74:hit.channel==='front'?.82:1.04;
    impulse('hit.'+material,g,{rate,filter:hit.damage==='claw'?1490:7900});
    if(!hit.after)move('clatter',.34,{rate:.82,delay:.061});
    break;
   }
   case 'guard':move('clamp',.71);impulse('hit.metal',.56,{point:e.at});break;
   case 'reel':return sustain('reel','winch',.32,e.rescue?.8:1);
   case 'boltRecovered':return move('seal',.41);
   case 'mineSet':move('clamp',.49,{point:e});move('toggle',.35,{point:e,delay:.089});break;
   case 'turret':case 'sentryService':case 'sentryControl':{
    const source=op.turrets?.find(t=>t.id===e.id);
    const key=e.type==='turret'?'clamp':e.kind==='reload'?'belt':e.kind==='orient'?'servo':'toggle';
    move(key,e.type==='sentryControl'?.34:.53,{point:source});
    break;
   }
   case 'tool':{
    const point=e.at;
    if(e.kind==='contain'){
     impulse(p?.base===39?'hit.freeze':'hit.contain',e.done?.59:.31,{point});break;
    }
    if(e.kind==='breach'&&e.done){
     if(p?.base===165)discharge({type:'shot',weapon:e.weapon});
     impulse('hit.metal',.83,{point,echo:1.2});break;
    }
    const key={cut:'scar',jack:'jack',free:'snip',breach:'swipe'}[e.kind];
    if(e.done)move('seat',.47);
    else if(e.kind==='brace')impulse('fire.nail',.48,{point,echo:.46});
    else if(key)move(key,.44,{point});
    break;
   }
  }
 }
 function event(e){
  if(!field||!voices.has(e.type))return;
  switch(e.type){
   case 'shot':case 'enemyShot':case 'allyShot':case 'grenadeLaunch':return discharge(e);
   case 'mountShot':{
    const roof=e.turret==='roof',level=roof?.74:.57;
    const pan=(e.barrel?1:-1)*(roof?.23:.155);
    impulse(roof?'fire.roof':'fire.nose',level,{pan,filter:field.cabin?2280:15000});
    if(e.hit)contact({...e,target:true},'heavy',1.17);
    else if(e.wall&&e.end){
     const surface=contactMaterial(field.site,e);
     if(surface)impulse('hit.'+surface,.66,{point:e.end});
    }
    break;
   }
   case 'arc':return impulse('hit.arc',.57,{point:e.to});
   case 'blast':{
    const strength=clamp((e.radius??5)/5,.7,1.3);
    return impulse('hit.'+(e.effect??'blast'),.89*strength,{point:e,rate:1.03/strength,priority:3,echo:1.28});
   }
   case 'boltImpact':{
    const p=armProfile(e.weapon);
    if(p?.base!==298)contact(e,signatureOf(p),1,op.arsenal?.modFor?.(e.weapon)?.tip);
    break;
   }
   case 'grenadeBounce':return impulse('hit.bounce',.58,{point:e.at??e});
   default:manipulation(e,armProfile(e.weapon??op.arsenal?.active));
  }
 }
 function hands(gun){
  const p=op.player,weapon=armProfile(gun.active),key=signatureOf(weapon);
  const ready=!!weapon&&gun.mods?.selector!=='fc-safe'&&!p.holstered&&!p.unarmed&&!p.vehicle&&!p.loader&&!p.down&&!p.reloading;
  const same=weapon?.id===prior.weapon;
  const flame=op.flameContact;
  if(flame){
   const mod=gun.modFor(flame.weapon);
   sustain('burner','fuel',.62*mod.noise,flame.secondary===313?1.32:mod.tank?.86:1);
  }else if(prior.flame)impulse('move.valve',.38);
  prior.flame=flame?.weapon;
  const spin=ready&&key==='rotary'?(weapon.base===235?(op.altFire?.count??0)/100:
   clamp((same?prior.spin??0:0)+((p.firing?1:-2.75)*Math.max(0,op.time-prior.time||0)),0,1)):0;
  if(spin>.012)sustain('rotor','windup',.08+.43*spin,.41+spin*1.52);
  if(!spin&&prior.spin>.01&&same)impulse('move.trip',.37,{rate:.63});
  const focus=ready?op.weaponFocus??0:0;
  if(focus){
   const draw=weapon.role==='Bow';
   sustain('tension',draw?'draw':'charge',(.14+.29*focus)*(draw?.64:1),.59+focus*(draw?.64:1.19));
   if(focus===1&&prior.focus!==1)impulse('move.lock',.31);
  }
  if(ready&&weapon.base!==298&&weapon.thermal&&gun.hot)sustain('vent','spray',.18,.73);
  const weld=p.use>0&&['weld','weldDoor','cut'].includes(p.prompt);
  const task=op.tool;
  if(weld||task?.active&&task.kind==='cut')sustain('welder','weld',.32,p.prompt==='cut'||task?.kind==='cut'?1.09:.94);
  if(prior.weld&&!weld)impulse('move.valve',.25);
  prior.weld=weld;
  const sight=ready&&weapon.smart&&op.hms?op.smartgun:null;
  const lock=ready?op.assistedTarget??(sight?.phase==='locked'?sight.targetId:null):null;
  if(lock!=null&&lock!==prior.lock)impulse('move.lock',.32);
  Object.assign(prior,{spin,weapon:weapon?.id,focus,time:op.time,lock});
 }

 function world(){
  if(field.vacuum||!op.projectiles?.length&&!op.ordnance?.bolts?.length&&!op.ordnance?.zones?.length)return;
  const [x,y,z]=field.eye;
  // Reserve capacity for the player's own mechanisms in dense ordnance fields.
  const range=q=>Math.hypot(x-q.x,y-q.y,z-q.z);
  const nearest=(a,n)=>a.filter(q=>range(q)<62).sort((a,b)=>range(a)-range(b)).slice(0,n);
  const projectiles=op.projectiles?.filter(q=>!q.planted&&!q.resting)??[];
  const bolts=op.ordnance?.bolts??[];
  const tone={disc:'saw',plasma:'plasma',fluid:'spray',gel:'spray',net:'windup'};
  for(const q of nearest([...projectiles,...bolts],3)){
   const moving=q.vx*(x-q.x)+q.vy*(y-q.y)+q.vz*(z-q.z);
   const closing=clamp(moving/Math.max(1,range(q))/field.speed,-.36,.36);
   const key=isMissile(armProfile(q.weapon))?'jet':tone[q.kind]??'flight';
   sustain('flight'+q.kind+q.id,key,key==='jet'?.51:key==='flight'?.14:.29,
    (q.returning?1.32:1)/(1-closing),q);
  }
  for(const q of nearest(op.ordnance?.zones??[],2)){
   const key={incendiary:'fire',emp:'current',acid:'fizz',foam:'spray',frost:'spray'}[q.kind];
   if(key)sustain('zone'+q.id,key,(key==='fire'?.36:.21)*Math.min(1,q.ttl*1.6),q.kind==='frost'?1.31:.84,q);
  }
 }
 function update(){
  if(!field)return;
  const p=op.player;
  if(op.arsenal&&!field.cabin)hands(op.arsenal);
  if(field.helmet&&!op.body?.synthetic&&!p.down&&!field.cabin){
   const stress=clamp((op.body?.s?.breath??0)+(p.oxygen<25?.5:0),0,1);
   helm=(helm+clamp((op.time??0)-(prior.helmTime??0),0,.1)*(.31+stress*.21))%1;
   prior.helmTime=op.time;
   const inhale=helm<.42,phase=inhale?helm/.42:(helm-.42)/.58;
   const level=(.027+stress*.035)*(inhale?1:.64)*Math.sin(phase*Math.PI)**2;
   // This is on the inside of the visor. Never route it through a world source.
   mixer.engage('breath','loop.mask',{cutoff:1540,pan:0,gain:1},level,inhale?1.12:.74);
  }
  world();mixer.end();
 }
 return {listen,event,update,reset,get stats(){return mixer?.stats??{shots:0,loops:0,retiring:0,bytes:0};}};
}
