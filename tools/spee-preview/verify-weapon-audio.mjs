import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ARMORY} from '../../src/spee/core/armory.mjs';
import {createFieldOperation} from '../../src/spee/game/field-sim.mjs';
import {loanGun,rangeOptions} from '../../src/spee/game/firing-range.mjs';
import {signatureOf} from '../../src/spee/rendering/weapon-signatures.mjs';
import {soundField,soundPath,roomResponse,contactMaterial} from '../../src/spee/rendering/weapon-acoustics.mjs';
import {makeCue,cueBank} from '../../src/spee/rendering/weapon-timbres.mjs';
import {createWeaponAudio,ACTION_LIMIT,LOOP_LIMIT} from '../../src/spee/rendering/weapon-audio.mjs';
import {shotAudio} from './field-readings.mjs';

const id=n=>ARMORY.find(p=>p.n===n).id;
const range=(n,parts={})=>createFieldOperation(rangeOptions(loanGun(typeof n==='string'?n:id(n),{parts},{crossover:true}),{}));
const blank=()=>({site:{doors:[],boxes:[],ground:()=>0},player:{x:0,y:0,z:0,yaw:0},time:0});
const shot=(n=1,extra={})=>({type:'shot',weapon:id(n),...extra});
const parameter=()=>({value:0,events:[],cancelScheduledValues(t){this.events=this.events.filter(a=>a.t<t);},
 setTargetAtTime(value,t,tau){this.events.push({value,t,tau});this.value=value;}});
const node=()=>({connect(n){this.next=n;},disconnect(){this.next=null;}});
function desk(){
 const fx=node(),sources=[];
 const c={currentTime:0,createGain:()=>({...node(),gain:parameter()}),createStereoPanner:()=>({...node(),pan:parameter()}),
  createBiquadFilter:()=>({...node(),frequency:parameter(),Q:parameter()}),
  createBuffer(channels,length,hz){
   const data=new Float32Array(length);
   return {getChannelData:()=>data,length,duration:length/hz};
  },
  createBufferSource(){
   const src={...node(),playbackRate:parameter(),start(t){this.startTime=t;},stop(t){this.stopped=true;this.end=t;}};
   sources.push(src);return src;
  }
 };
 const bus={c,fx};
 const weapons=createWeaponAudio(()=>bus);
 const play=(op,events,options)=>shotAudio({weapons},op,events,options);
 const step=(op,dt,input={},options)=>{
  op.step(dt,input);c.currentTime+=dt;
  const events=op.drain();play(op,events,options);return events;
 };
 return {c,fx,play,step,sources,weapons};
}
const trace=(src,key)=>{
 const actual=src.buffer.getChannelData(0),expected=makeCue(key);
 assert.equal(actual.length,expected.length,key);assert.ok(actual.every((x,i)=>x===expected[i]),key);
};
const gain=src=>src.next.next.gain.value;
const filter=src=>src.next.frequency.value;

test('Every real first action reaches the FX bus, with strict silence on the non-emitting cannon',()=>{
 const d=desk(),families=new Set();
 for(const p of ARMORY){
  const op=range(p.id),from=d.sources.length;
  op.step(.027,{fire:true});const events=op.drain();
  assert.ok(events.some(e=>['shot','turret','grenadeLaunch'].includes(e.type)),p.id);
  const state=JSON.stringify(op.checkpoint());
  d.play(op,events);
  assert.equal(JSON.stringify(op.checkpoint()),state,p.id);
  const fresh=d.sources.slice(from);
  assert.equal(fresh.length===0,p.base===298,p.id);
  families.add(signatureOf(p));
  for(const s of fresh){
   assert.equal(s.next.next.next.next,d.fx);
   assert.ok(Number.isFinite(s.playbackRate.value)&&s.playbackRate.value>0,p.id);
   assert.ok(Number.isFinite(filter(s))&&filter(s)>0,p.id);
   assert.ok(Number.isFinite(gain(s)),p.id);
   assert.ok(s.buffer.getChannelData(0).every(Number.isFinite));
  }
 }
 assert.equal(families.size,40);
 const peaks=new Set();
 for(const k of families){
  const samples=makeCue('fire.'+k);
  assert.ok(samples.some(x=>Math.abs(x)>.12),k);
  assert.ok(samples.every(x=>Math.abs(x)<.94),k);
  peaks.add(samples.reduce((m,x)=>Math.max(m,x),0));
 }
 assert.equal(peaks.size,families.size);
 assert.ok(d.weapons.stats.bytes<5*1024*1024);
});

test('Stereo, height, acoustic travel, shut doors, obstacles and distance',()=>{
 const op=blank(),field=soundField(op);
 const left=soundPath(field,[12,1.6,0]),right=soundPath(field,[-12,1.6,0]);
 assert.ok(left.pan<0&&right.pan>0);
 assert.equal(left.delay,12/343);
 assert.ok(soundPath(field,[0,16,0]).gain<left.gain);
 assert.ok(soundPath(field,[0,1.6,40]).cutoff<left.cutoff);
 assert.ok(soundPath(field,[0,1.6,-12]).cutoff<left.cutoff);
 const gate={axis:'x',width:3,x:6,z:0,open:0};op.site.doors.push(gate);
 const closed=soundPath(field,[12,1.6,0]);
 assert.ok(closed.blocked&&closed.gain<left.gain*.25&&closed.cutoff<1000);
 gate.open=1;assert.deepEqual(soundPath(field,[12,1.6,0]),left);
 op.site.boxes.push({min:[5,0,-1],max:[6,5,1]});
 assert.ok(soundPath(field,[12,1.6,0]).blocked);
 assert.equal(soundPath(field,[5,1.6,0]).blocked,false);
 op.player.yaw=Math.PI;assert.ok(soundPath(soundField(op),[12,1.6,0]).pan>0);
});

test('A closed helmet filters air, water transmits pressure, vacuum transmits no external action',()=>{
 const op=blank(),d=desk();
 const clear=soundPath(soundField(op)),helmet=soundPath(soundField(op,{sealed:true}));
 assert.ok(helmet.gain<clear.gain&&helmet.cutoff<clear.cutoff);
 op.site.underwater=true;
 const water=soundPath(soundField(op),[0,1.6,11]);
 assert.equal(water.delay,11/1480);
 assert.ok(water.cutoff<helmet.cutoff&&water.gain>0);
 op.site.airless=true;op.site.underwater=false;op.body={synthetic:true};
 const f=soundField(op);
 assert.equal(soundPath(f,[0,1.6,1]),null);
 assert.ok(soundPath(f).gain<.1&&soundPath(f).cutoff<300);
 const away={x:1,y:1,z:2};
 d.play(op,[{type:'blast',...away},{type:'allyShot',from:[1,1,1]},{type:'enemyShot',from:[2,1,3]},
  {type:'grenadeBounce',...away},{type:'boltImpact',hit:true,end:[1,1,1]}]);
 assert.equal(d.sources.length,0);
 d.play(op,[shot(1,{hit:true,end:[1,1,1]})]);assert.equal(d.sources.length,1);
 op.body={s:{breath:.7}};
 op.time=.4;d.play(op,[]);assert.equal(d.weapons.stats.loops,1);
 trace(d.sources[1],'loop.mask');
});

test('Only closed interiors reflect. Large halls retain a longer, delayed pressure tail',()=>{
 const d=desk(),op=blank();
 assert.equal(roomResponse(soundField(op)),null);
 op.site.indoor=true;op.site.ray=()=>2;
 assert.equal(roomResponse(soundField(op)).key,'corridor');
 d.play(op,[shot()]);trace(d.sources[1],'hit.corridor');
 assert.ok(d.sources[1].startTime>d.sources[0].startTime);
 op.site.ray=()=>15;
 d.play(op,[shot()]);trace(d.sources[3],'hit.hangar');
 assert.ok(d.sources[3].buffer.duration>d.sources[1].buffer.duration);
 assert.ok(d.sources[3].startTime>d.sources[1].startTime);
 op.site.roomAt=()=>({open:true});assert.equal(roomResponse(soundField(op)),null);
});

test('A sight lock is heard only after acquisition and never through a wall',()=>{
 const d=desk(),op={...blank(),arsenal:{active:id(5)},hms:true,smartgun:{targetId:1,phase:'acquiring'}};
 d.play(op,[]);assert.equal(d.sources.length,0);
 op.smartgun.phase='locked';d.play(op,[]);trace(d.sources[0],'move.lock');
 d.play(op,[]);assert.equal(d.sources.length,1);
 op.hms=false;op.smartgun.targetId=2;d.play(op,[]);assert.equal(d.sources.length,1);
});

test('The seven launch tubes, paired M240, 313 burner and alternate cartridge controls use accepted receipts',()=>{
 for(const n of [1,202,212,227,308,310,312,313,266,225,226]){
  const d=desk(),op=range(n);
  const actions=d.step(op,.037,{secondary:true,grenade:true});
  assert.ok(actions.some(q=>['shot','grenadeLaunch'].includes(q.type)),n);
  trace(d.sources[0],n===225?'fire.pistol':n===226?'fire.shotgun':n===266||n===313?'fire.flame':'fire.launcher');
  if(n===226)assert.equal(d.sources.filter(s=>s.buffer===d.sources[0].buffer).length,2);
  if(n===313||n===266)assert.ok(d.sources.some(s=>s.loop));
 }
});

test('Flight is distinct from impact. Piercing, buckshot and the instantaneous SADAR are bounded',()=>{
 const d=desk(),op=blank(),e={end:[0,1.45,3],hit:true,target:true};
 d.play(op,[shot(23,{...e,flight:true})]);assert.equal(d.sources.length,1);
 d.play(op,[{...e,type:'boltImpact',weapon:id(23)}]);assert.equal(d.sources.length,2);
 trace(d.sources[1],'hit.plate');
 const buck=desk();
 buck.play(op,[shot(7,{pellets:Array.from({length:18},()=>e)})]);
 assert.equal(buck.sources.filter(s=>s.buffer.duration===makeCue('hit.plate').length/32000).length,3);
 const through=desk();
 through.play(op,[shot(271,{impacts:[e,{...e,end:[0,1,7]}]})]);
 const plates=through.sources.filter(s=>s.buffer.length===makeCue('hit.plate').length);
 assert.equal(plates.length,2);trace(plates[0],'hit.plate');trace(plates[1],'hit.plate');
 assert.ok(plates[1].startTime>plates[0].startTime);
 const f=desk();
 f.play(op,[{type:'rocket',weapon:id(11)},{type:'blast',x:0,y:1,z:5},shot(11,e)]);
 assert.equal(f.sources.length,2);trace(f.sources[0],'hit.blast');trace(f.sources[1],'fire.rocket');
});

test('Different materials, seven detonation types and persistent sources resolve to finite samples',()=>{
 const {site}=blank(),end=[0,0,1],impact={end,wall:true};
 assert.equal(contactMaterial(site,impact),'soil');
 site.underwater=true;assert.equal(contactMaterial(site,impact),'water');site.underwater=false;
 const wall={min:[0,0,1],max:[1,2,2]};site.boxes.push(wall);site.props=[{x:0,z:1,kind:'resin'}];
 for(const [mat,key] of [['wall','metal'],['stone','rock'],['prop','resin'],['bound',null]]){
  wall.mat=mat;assert.equal(contactMaterial(site,impact),key);assert.deepEqual(end,[0,0,1]);
 }
 for(const [kind,key] of [['merc','cloth'],['joe','synthetic'],['drone','chitin']]){
  assert.equal(contactMaterial(site,{kind,hit:true}),key);
 }
 for(const effect of ['blast','emp','incendiary','shock','sonic','flash','pulse']){
  const d=desk();d.play(blank(),[{type:'blast',effect,x:2,y:1.55,z:0}]);
  trace(d.sources[0],'hit.'+effect);assert.ok(d.sources[0].next.next.next.pan.value<0);
 }
 const d=desk(),op=blank();
 const source={x:0,y:1,z:6,life:5,ttl:3,vx:0,vy:0,vz:-4};
 op.ordnance={zones:[],bolts:[]};
 for(const k of ['acid','frost','emp','foam','incendiary']){
  op.ordnance.zones=[{...source,kind:k,id:k}];d.play(op,[]);
  assert.equal(d.weapons.stats.loops,1);
 }
 op.ordnance.zones=[];op.ordnance.bolts=[{...source,id:'m',kind:'disc'}];d.play(op,[]);
 trace(d.sources.at(-1),'loop.saw');op.ordnance.bolts=[];d.play(op,[]);
 assert.equal(d.weapons.stats.loops,0);
});

test('Suppression changes the report before the bus. A silent magazine mount only damps the handling markers',()=>{
 const levels=[],bands=[];
 for(const parts of [{},{muzzle:'sound-suppressed'},{muzzle:'muzzle-suppressor'}]){
  const d=desk(),op=range(3,parts);
  d.step(op,.02,{fire:true});levels.push(gain(d.sources[0]));bands.push(filter(d.sources[0]));
 }
 assert.ok(levels[2]<levels[1]&&levels[1]<levels[0]);
 assert.ok(bands[2]<bands[1]&&bands[1]<bands[0]);
 const d=desk(),op=blank();
 for(const quiet of [false,true])d.play(op,[{type:'magIn',weapon:id(1),quiet}]);
 assert.ok(gain(d.sources[1])<gain(d.sources[0])*.48);
});

test('Interruptions do not create an insertion. Discarded magazines and dropped weapons hit after falling',()=>{
 const d=desk(),op=blank();
 d.play(op,[{type:'reload',weapon:id(1)},{type:'handlingInterrupted',weapon:id(1)}]);
 assert.equal(d.sources.length,1);trace(d.sources[0],'move.start');
 d.play(op,[{type:'magOut',weapon:id(1),drop:true,height:1.2,x:0,y:0,z:1}]);
 trace(d.sources[1],'move.release');trace(d.sources[2],'move.clatter');
 assert.ok(d.sources[2].startTime>=Math.sqrt(2*1.2/9.81));
 d.play(op,[{type:'weaponDrop',weapon:id(5),x:0,y:0,z:.6}]);
 trace(d.sources[4],'move.clatter');assert.ok(d.sources[4].startTime>.43);
 d.play(op,[{type:'weaponRecovered',weapon:id(5)}]);trace(d.sources[5],'move.swipe');
 d.play(op,[{type:'magSeated',weapon:id(5)}]);trace(d.sources[7],'move.clamp');
});

test('Charged mechanisms, pre-spin and the held torch release without invented fire',()=>{
 for(const n of [23,166,235,271,303,323]){
  const d=desk(),op=range(n);
  for(let i=0;i<20;i++)d.step(op,.036,n===235?{secondary:true}:{aim:true});
  assert.equal(d.weapons.stats.loops,1,String(n));assert.equal(op.player.shots,0);
  const voice=d.sources.find(s=>s.loop);
  trace(voice,'loop.'+(n===23?'draw':n===235?'windup':'charge'));
  const params=voice.playbackRate.events;assert.ok(params.at(-1).value>params[0].value);
  for(let i=0;i<14;i++)d.step(op,.03);
  assert.equal(d.weapons.stats.loops,0);
  assert.ok(voice.stopped);
 }
 const d=desk(),op=range(6);
 for(let i=0;i<24;i++)d.step(op,.035,{fire:true});
 assert.equal(d.sources.filter(q=>q.loop).length,1);
 assert.equal(d.weapons.stats.loops,1);
 for(let i=0;i<8;i++)d.step(op,.035);
 assert.equal(d.weapons.stats.loops,0);trace(d.sources.at(-1),'move.valve');
});

test('Six practical jobs stay quiet on hover. Only accepted actions make sound',()=>{
 for(const [n,kind] of [[29,'cut'],[30,'jack'],[31,'breach'],[38,'brace'],[32,'free'],[39,'contain'],[40,'contain'],[165,'breach']]){
  const d=desk(),op=range(n),p=op.player;
  if(n===32){
   op.cocoons.push({id:'cocoon',x:p.x,y:0,z:p.z+1.5,state:'held',left:99});p.pitch=-.21;
  }else if(n===39||n===40){
   op.eggs.push({id:'egg',state:'closed',x:p.x,y:0,z:p.z+1.6,hp:3});p.pitch=-.62;
  }else op.site.doors.push({id:'head',x:p.x,z:p.z+1.65,width:2.5,axis:'z',mode:n===30?'crank':'auto',
   open:0,crank:0,held:0,welded:n!==30&&n!==38});
  d.step(op,.025);assert.equal(d.sources.length,0,String(n));
  const events=[];
  // A nearby automatic leaf can open on hover. The brace waits for closure.
  for(let i=0;i<6&&!events.length;i++)events.push(...d.step(op,.04,{fire:true}).filter(e=>e.type==='tool'));
  assert.ok(events.some(e=>e.kind===kind),String(n));
  assert.ok(d.sources.length>0,kind);
  d.step(op,.03);assert.equal(d.weapons.stats.loops,0);
 }
});

test('The inactive desk is inert and saturation preserves the player, with a bounded bank and full teardown',()=>{
 const off=createWeaponAudio(()=>null),op=blank();
 shotAudio({weapons:off},op,[shot()]);assert.equal(off.stats.bytes,0);
 const d=desk(),bank=cueBank(d.c,2);bank.get('fire.pistol');bank.get('fire.rocket');bank.get('hit.blast');
 assert.equal(bank.size,2);
 const a={type:'enemyShot',from:[0,1.4,2]};
 d.play(op,Array.from({length:500},()=>a));assert.equal(d.weapons.stats.shots,ACTION_LIMIT);
 d.play(op,[shot()]);trace(d.sources.at(-1),'fire.pulse');assert.equal(d.weapons.stats.shots,ACTION_LIMIT);
 op.ordnance={bolts:[],zones:[]};
 for(let i=0;i<30;i++){
  op.ordnance.zones=[{id:i,kind:'acid',x:1,y:0,z:1,ttl:.8}];
  d.play(op,[]);assert.ok(d.weapons.stats.retiring<=LOOP_LIMIT);
 }
 d.weapons.reset();
 assert.equal(d.weapons.stats.loops+d.weapons.stats.shots+d.weapons.stats.retiring,0);
 assert.ok(d.sources.every(s=>s.stopped&&!s.next));
});

test('Only armour which actually intercepted damage adds a local response',()=>{
 const d=desk(),op=blank(),impact={before:23,absorb:9,damage:'ballistic',channel:'front'};
 d.play(op,[{type:'hurt'},{type:'hurt',impact:{...impact,absorb:0}},{type:'hurt',impact:{...impact,before:0}}]);
 assert.equal(d.sources.length,0);
 d.play(op,[{type:'hurt',impact:{...impact,after:13}}]);trace(d.sources[0],'hit.metal');
 d.play(op,[{type:'hurt',impact:{...impact,damage:'acid',after:0}}]);
 trace(d.sources[1],'hit.sizzle');trace(d.sources[2],'move.clatter');
});

test('Crew reports, confirmed drone hits and both paired APC guns keep their original acoustic positions',()=>{
 const d=desk(),op=blank(),end={x:-3,y:1.42,z:16},from={x:3,y:1.5,z:0};
 d.play(op,[{type:'allyShot',weapon:id(1),from,end,hit:true}]);
 trace(d.sources[0],'fire.pulse');trace(d.sources[1],'hit.plate');
 assert.ok(d.sources[0].next.next.next.pan.value<0&&d.sources[1].next.next.next.pan.value>0);
 const weapons=desk();
 for(const turret of ['roof','nose'])for(const barrel of [0,1]){
  weapons.play(op,[{type:'mountShot',turret,barrel,from,end}],{cabin:true});
  const source=weapons.sources.at(-1);
  trace(source,'fire.'+turret);assert.equal(filter(source),2280);
  assert.equal(source.next.next.next.pan.value>0,!!barrel);
 }
});

test('Winch audio requires an accepted pull and stops when the secondary is released',()=>{
 for(const n of [24,287]){
  const d=desk(),op=range(n),p=op.player;
  p.yaw=.38;p.pitch=-.4;
  d.step(op,.03,{fire:true});
  for(let i=0;i<80;i++)d.step(op,.03);
  assert.equal(d.weapons.stats.loops,0);
  d.step(op,.03,{forward:1});assert.equal(d.weapons.stats.loops,0);
  d.step(op,.03,{secondary:true});assert.equal(d.weapons.stats.loops,1);
  trace(d.sources.at(-1),'loop.winch');
  d.step(op,.03);assert.equal(d.weapons.stats.loops,0);
 }
});
